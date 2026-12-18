import re
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session, joinedload

from backend.models.models import Product, StudentProject


class AIChatServiceError(Exception):
    """Structured exception for AI provider configuration, quota, and transport errors."""

    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def tokenize(text: str) -> set[str]:
    return {
        tok
        for tok in re.findall(r"[a-zA-Z0-9]+", (text or "").lower())
        if len(tok) >= 2
    }


def rank_projects_and_products(
    db: Session, query_text: str
) -> Tuple[List[StudentProject], List[Product], List[StudentProject], List[Product]]:
    """Fetch all approved projects & products, returning full sets plus top query-matched items."""
    all_projects = (
        db.query(StudentProject)
        .filter(StudentProject.status != "Rejected")
        .order_by(StudentProject.popularity_score.desc(), StudentProject.id.asc())
        .all()
    )
    all_products = (
        db.query(Product)
        .options(joinedload(Product.category))
        .order_by(Product.is_featured.desc(), Product.id.asc())
        .all()
    )

    tokens = tokenize(query_text)

    def score_project(p: StudentProject) -> int:
        if not tokens:
            return p.popularity_score or 0
        hay = " ".join(
            [
                p.title or "",
                p.short_description or "",
                " ".join(p.categories or []),
                " ".join(p.components_used or []),
                p.ai_technology or "",
                p.difficulty_level or "",
            ]
        ).lower()
        hits = sum(3 if t in (p.title or "").lower() else 1 for t in tokens if t in hay)
        return hits * 100 + (p.popularity_score or 0)

    def score_product(prod: Product) -> int:
        if not tokens:
            return 10 if prod.is_featured else 0
        hay = " ".join(
            [
                prod.name or "",
                prod.short_description or "",
                prod.category.name if prod.category else "",
                prod.microcontroller or "",
                prod.sensors or "",
                prod.motors or "",
                " ".join(prod.tags or []),
            ]
        ).lower()
        hits = sum(3 if t in (prod.name or "").lower() else 1 for t in tokens if t in hay)
        return hits * 100 + (10 if prod.is_featured else 0)

    matched_projects = [
        p
        for p in sorted(all_projects, key=score_project, reverse=True)
        if score_project(p) >= 100
    ][:4]
    matched_products = [
        prod
        for prod in sorted(all_products, key=score_product, reverse=True)
        if score_product(prod) >= 100
    ][:4]

    return all_projects, all_products, matched_projects, matched_products


def build_system_instruction(
    all_projects: List[StudentProject],
    all_products: List[Product],
    matched_projects: Optional[List[StudentProject]] = None,
    matched_products: Optional[List[Product]] = None,
) -> str:
    top_projs = (matched_projects or [])[:4] or all_projects[:6]
    top_prods = (matched_products or [])[:4] or all_products[:6]

    project_lines = [
        f"- #{p.id} {p.title} ({p.difficulty_level}, PKR {p.estimated_budget_pkr}) [{', '.join((p.components_used or [])[:4])}] -> /student-projects/{p.id}"
        for p in top_projs
    ]
    all_proj_titles = ", ".join(f"{p.title} (#{p.id})" for p in all_projects[:22])

    product_lines = [
        f"- #{prod.id} {prod.name} (PKR {prod.price_pkr}) -> /products/{prod.id}"
        for prod in top_prods
    ]

    return (
        "You are RoboMart AI Mentor, an expert university-level Robotics, AI, Embedded Systems, "
        "Electronics, Programming, and Engineering assistant inside RoboMart – AI & Robotics Hub.\n"
        "LANGUAGE POLICY:\n"
        "- Reply in the student's language & script: English for English, Urdu script (اردو) for Urdu, "
        "and natural Roman Urdu (Latin/English letters, NEVER Devanagari/Hindi) for Roman Urdu.\n"
        "- Answer ANY question on robotics, AI/ML, electronics, Arduino/ESP32/Raspberry Pi, coding, or studies.\n"
        "ROBOMART CATALOG GROUNDING:\n"
        "- When relevant, recommend real RoboMart projects & store parts below with PKR price and route (`/student-projects/<id>` or `/products/<id>`). Never invent fake RoboMart listings.\n"
        "- Format code inside fenced Markdown blocks (```cpp, ```python).\n\n"
        f"ALL ROBOMART PROJECTS: {all_proj_titles}\n"
        "TOP MATCHED PROJECTS:\n"
        + "\n".join(project_lines)
        + "\nTOP MATCHED STORE PARTS:\n"
        + "\n".join(product_lines)
    )


def build_chat_response(
    reply_text: str,
    provider: str,
    model: str,
    all_projects: List[StudentProject],
    all_products: List[Product],
    matched_projects: List[StudentProject],
    matched_products: List[Product],
    usage_dict: Optional[dict] = None,
    interaction_id: Optional[str] = None,
) -> dict:
    reply_lower = reply_text.lower()
    if len(matched_projects) < 3:
        for p in all_projects:
            if p not in matched_projects and p.title.lower() in reply_lower:
                matched_projects.append(p)
            if len(matched_projects) >= 3:
                break
    if len(matched_products) < 3:
        for prod in all_products:
            if prod not in matched_products and prod.name.lower() in reply_lower:
                matched_products.append(prod)
            if len(matched_products) >= 3:
                break

    return {
        "reply": reply_text,
        "interaction_id": interaction_id,
        "provider": provider,
        "model": model,
        "usage": usage_dict,
        "recommended_projects": [
            {
                "id": p.id,
                "title": p.title,
                "difficulty_level": p.difficulty_level,
                "estimated_budget_pkr": p.estimated_budget_pkr or 15000,
                "image_url": p.image_url,
                "categories": p.categories or [],
            }
            for p in matched_projects[:3]
        ],
        "recommended_products": [
            {
                "id": prod.id,
                "name": prod.name,
                "product_type": prod.product_type,
                "category_name": prod.category.name if prod.category else "",
                "price_pkr": prod.price_pkr,
                "image_url": prod.image_url,
                "availability": prod.availability,
            }
            for prod in matched_products[:3]
        ],
    }
