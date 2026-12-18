from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database.db import get_db
from backend.models.models import Category
from backend.models.schemas import CategoryOut

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.get("", response_model=List[CategoryOut])
def list_categories(section: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Category)
    if section:
        query = query.filter(Category.section == section)
    return query.order_by(Category.id.asc()).all()
