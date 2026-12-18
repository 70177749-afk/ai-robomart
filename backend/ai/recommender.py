"""
RoboMart AI Robot Finder & Recommendation Engine (scikit-learn)
---------------------------------------------------------------
Implements a transparent Hybrid Content-Based Filtering engine combining:
1. Constraint filtering by effective PKR budget (with graceful fallback if budget is tight).
2. TF-IDF Vectorization (TfidfVectorizer with unigrams + bigrams) & Cosine Similarity
   between the user's purpose/features/robot-type profile and each product's corpus.
3. MinMaxScaler-normalized numerical budget fit score.
4. Domain alignment scores: Robot Type / Purpose match, Required Features & Component overlap,
   and Experience Level ordinal distance.
5. Explicit weighted linear combination with human-readable explanations for the Top 3 results.
"""

from typing import List, Optional, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler

from backend.models.models import Product
from backend.models.schemas import (
    RecommendationRequest,
    RecommendationResponse,
    RecommendedProductOut,
    ScoreBreakdown,
)
from backend.services.product_service import effective_price, product_to_out

DIFFICULTY_MAP = {
    "beginner": 1,
    "intermediate": 2,
    "advanced": 3,
}

WEIGHT_TFIDF = 0.32
WEIGHT_BUDGET = 0.25
WEIGHT_PROJECT_TYPE = 0.18
WEIGHT_COMPONENTS = 0.15
WEIGHT_EXPERIENCE = 0.10


def _build_product_corpus(product: Product) -> str:
    category_name = product.category.name if product.category else ""
    features_str = " ".join(product.features or [])
    apps_str = " ".join(product.applications or [])
    tags_str = " ".join(product.tags or [])
    return " ".join(
        [
            product.name or "",
            category_name,
            product.product_type or "",
            product.short_description or "",
            product.description or "",
            product.microcontroller or "",
            product.motors or "",
            product.sensors or "",
            product.power_requirements or "",
            features_str,
            apps_str,
            tags_str,
            product.difficulty_level or "",
        ]
    ).lower()


def _build_user_query_text(req: RecommendationRequest) -> str:
    parts = [
        req.resolved_purpose(),
        req.resolved_robot_type(),
        req.resolved_functionality_text(),
        " ".join(req.resolved_features()),
        req.experience_level,
    ]
    return " ".join(p for p in parts if p).lower()


def _compute_budget_scores(prices: List[int], budget_pkr: int) -> np.ndarray:
    arr = np.array(prices, dtype=float).reshape(-1, 1)
    if len(arr) > 1 and np.ptp(arr) > 0:
        scaled_prices = MinMaxScaler().fit_transform(arr).flatten()
    else:
        scaled_prices = np.zeros(len(prices), dtype=float)

    scores = []
    for idx, price in enumerate(prices):
        if price <= budget_pkr:
            utilization = price / max(budget_pkr, 1)
            fit = 0.70 + 0.30 * utilization - 0.05 * scaled_prices[idx]
            scores.append(float(np.clip(fit, 0.55, 1.0)))
        else:
            over_ratio = (price - budget_pkr) / max(budget_pkr, 1)
            fit = max(0.0, 0.50 - over_ratio * 0.65)
            scores.append(float(fit))
    return np.array(scores, dtype=float)


def _compute_type_and_purpose_score(
    product: Product, robot_type: str, purpose: str
) -> Tuple[float, bool]:
    corpus = _build_product_corpus(product)
    combined = f"{robot_type} {purpose}".lower().replace("&", " ")
    tokens = [t for t in combined.split() if len(t) > 2]
    if not tokens:
        return 0.5, False
    hits = sum(1 for tok in tokens if tok in corpus)
    ratio = hits / len(tokens)
    cat_name = (product.category.name if product.category else "").lower()
    rt_tokens = [t for t in robot_type.lower().split() if len(t) > 2]
    if any(tok in cat_name for tok in rt_tokens):
        ratio = min(1.0, ratio + 0.40)
    return float(ratio), hits > 0


def _compute_feature_overlap(
    product: Product, desired_features: List[str]
) -> Tuple[float, List[str]]:
    if not desired_features:
        return 0.75, []
    corpus = _build_product_corpus(product)
    matched = []
    for feat in desired_features:
        f_low = feat.lower().strip()
        core_tokens = [w for w in f_low.split() if len(w) > 2]
        if f_low in corpus or (core_tokens and all(w in corpus for w in core_tokens)):
            matched.append(feat)
    score = len(matched) / len(desired_features)
    return float(score), matched


def _compute_experience_score(product_level: str, user_level: str) -> float:
    p_val = DIFFICULTY_MAP.get((product_level or "intermediate").lower(), 2)
    u_val = DIFFICULTY_MAP.get((user_level or "intermediate").lower(), 2)
    diff = abs(p_val - u_val)
    if diff == 0:
        return 1.0
    if diff == 1:
        return 0.65
    return 0.25


def recommend_products(
    products: List[Product], req: RecommendationRequest, top_k: int = 3
) -> RecommendationResponse:
    purpose = req.resolved_purpose()
    robot_type = req.resolved_robot_type()
    desired_features = req.resolved_features()
    func_text = req.resolved_functionality_text()

    query_summary = {
        "budget_pkr": req.budget_pkr,
        "project_purpose": purpose,
        "robot_type": robot_type or "Any Robotics Platform",
        "experience_level": req.experience_level,
        "required_features": desired_features,
        "required_functionality": func_text,
    }

    if not products:
        return RecommendationResponse(
            query_summary=query_summary,
            total_candidates_evaluated=0,
            within_budget_count=0,
            budget_note="No products are currently in the catalog.",
            recommendations=[],
        )

    def eff_p(p: Product) -> int:
        return effective_price(p.price_pkr, int(p.discount_percent or 0))

    within_budget = [p for p in products if eff_p(p) <= req.budget_pkr]
    budget_note: Optional[str] = None

    if len(within_budget) >= top_k:
        candidates = within_budget
    elif len(within_budget) > 0:
        near_budget = [p for p in products if eff_p(p) <= int(req.budget_pkr * 1.35)]
        candidates = near_budget if len(near_budget) >= top_k else products
        budget_note = (
            f"Only {len(within_budget)} item(s) fell strictly under PKR {req.budget_pkr:,}; "
            f"evaluated {len(candidates)} closest items with budget proximity weighting."
        )
    else:
        candidates = products
        budget_note = (
            f"No catalog items are priced under PKR {req.budget_pkr:,}. "
            "Showing closest affordable options ranked with budget proximity scoring."
        )

    corpus_docs = [_build_product_corpus(p) for p in candidates]
    user_doc = _build_user_query_text(req)

    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform(corpus_docs + [user_doc])
    product_vectors = tfidf_matrix[:-1]
    user_vector = tfidf_matrix[-1]
    raw_cosine = cosine_similarity(product_vectors, user_vector).flatten()

    if len(raw_cosine) > 1 and np.ptp(raw_cosine) > 1e-6:
        scaled_tfidf = 0.25 * raw_cosine + 0.75 * MinMaxScaler().fit_transform(
            raw_cosine.reshape(-1, 1)
        ).flatten()
    else:
        scaled_tfidf = raw_cosine

    candidate_prices = [eff_p(p) for p in candidates]
    budget_scores = _compute_budget_scores(candidate_prices, req.budget_pkr)

    ranked_items: List[RecommendedProductOut] = []
    for idx, prod in enumerate(candidates):
        price = candidate_prices[idx]
        tfidf_score = float(np.clip(scaled_tfidf[idx], 0.0, 1.0))
        b_score = float(budget_scores[idx])
        pt_score, pt_matched = _compute_type_and_purpose_score(prod, robot_type, purpose)
        comp_score, matched_feats = _compute_feature_overlap(prod, desired_features)
        exp_score = _compute_experience_score(prod.difficulty_level, req.experience_level)

        total_score = (
            WEIGHT_TFIDF * tfidf_score
            + WEIGHT_BUDGET * b_score
            + WEIGHT_PROJECT_TYPE * pt_score
            + WEIGHT_COMPONENTS * comp_score
            + WEIGHT_EXPERIENCE * exp_score
        )

        explanations: List[str] = []
        if price <= req.budget_pkr:
            savings = req.budget_pkr - price
            explanations.append(
                f"Within your PKR {req.budget_pkr:,} budget at PKR {price:,} "
                f"(PKR {savings:,} budget headroom remaining)."
            )
        else:
            over = price - req.budget_pkr
            explanations.append(
                f"Priced PKR {over:,} above target budget (PKR {price:,}), "
                "ranked due to strong feature and domain alignment."
            )

        explanations.append(
            f"TF-IDF cosine similarity scored {round(tfidf_score * 100)}% for your "
            f"'{purpose}' goal and feature profile."
        )

        if matched_feats:
            explanations.append(
                f"Supports required features/hardware: {', '.join(matched_feats)}."
            )
        elif desired_features:
            explanations.append(
                f"Equipped with {prod.microcontroller or 'programmable MCU'} and "
                f"{prod.sensors or 'integrated sensors'} as a practical alternative."
            )

        if pt_matched:
            explanations.append(
                f"Category ({prod.category.name if prod.category else prod.product_type}) directly fits "
                f"'{robot_type or purpose}'."
            )

        if exp_score >= 0.99:
            explanations.append(
                f"Matches your '{req.experience_level}' skill level for reliable setup."
            )
        else:
            explanations.append(
                f"Rated '{prod.difficulty_level}' difficulty (vs. your '{req.experience_level}' selection)."
            )

        ranked_items.append(
            RecommendedProductOut(
                product=product_to_out(prod),
                total_score=round(float(total_score), 4),
                score_breakdown=ScoreBreakdown(
                    tfidf_similarity=round(tfidf_score, 4),
                    budget_fit=round(b_score, 4),
                    project_type_match=round(pt_score, 4),
                    component_match=round(comp_score, 4),
                    experience_match=round(exp_score, 4),
                ),
                explanations=explanations,
            )
        )

    ranked_items.sort(key=lambda x: x.total_score, reverse=True)

    return RecommendationResponse(
        query_summary=query_summary,
        total_candidates_evaluated=len(candidates),
        within_budget_count=len(within_budget),
        budget_note=budget_note,
        recommendations=ranked_items[:top_k],
    )
