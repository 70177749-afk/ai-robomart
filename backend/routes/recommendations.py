from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from backend.ai.recommender import recommend_products
from backend.database.db import get_db
from backend.models.models import Product, RecommendationLog, User
from backend.models.schemas import RecommendationRequest, RecommendationResponse
from backend.services.auth_service import get_optional_user

router = APIRouter(prefix="/api/recommendations", tags=["AI Recommendations"])


@router.post("", response_model=RecommendationResponse)
def generate_recommendations(
    payload: RecommendationRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    products = db.query(Product).options(joinedload(Product.category)).all()
    result = recommend_products(products, payload, top_k=3)

    log = RecommendationLog(
        user_id=current_user.id if current_user else None,
        budget_pkr=payload.budget_pkr,
        project_type=payload.resolved_robot_type() or payload.resolved_purpose(),
        required_functionality=payload.resolved_functionality_text(),
        experience_level=payload.experience_level,
        preferred_components=payload.resolved_features(),
        top_product_ids=[rec.product.id for rec in result.recommendations],
    )
    db.add(log)
    db.commit()

    return result


@router.get("/history")
def recommendation_history(db: Session = Depends(get_db)):
    rows = db.query(RecommendationLog).order_by(RecommendationLog.id.desc()).limit(10).all()
    return [
        {
            "id": r.id,
            "budget_pkr": r.budget_pkr,
            "project_type": r.project_type,
            "required_functionality": r.required_functionality,
            "experience_level": r.experience_level,
            "preferred_components": r.preferred_components,
            "top_product_ids": r.top_product_ids,
            "created_at": r.created_at,
        }
        for r in rows
    ]
