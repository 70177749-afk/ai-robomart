from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from backend.database.db import get_db
from backend.models.models import Category, Product
from backend.models.schemas import ProductOut
from backend.services.product_service import product_to_out

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.get("", response_model=List[ProductOut])
def list_products(
    product_type: Optional[str] = None,
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    featured: Optional[str] = None,
    bestseller: Optional[str] = None,
    min_price: Optional[int] = Query(default=None, ge=0),
    max_price: Optional[int] = Query(default=None, ge=0),
    q: Optional[str] = None,
    sort: Optional[str] = "featured",
    limit: int = Query(default=100, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(Product).options(joinedload(Product.category))

    if product_type:
        query = query.filter(Product.product_type == product_type)

    if category:
        query = query.join(Category).filter(
            or_(Category.slug == category, Category.name.ilike(category))
        )

    if difficulty:
        query = query.filter(Product.difficulty_level.ilike(difficulty))

    if featured and featured.lower() == "true":
        query = query.filter(Product.is_featured.is_(True))

    if bestseller and bestseller.lower() == "true":
        query = query.filter(Product.is_bestseller.is_(True))

    if min_price is not None:
        query = query.filter(Product.price_pkr >= min_price)

    if max_price is not None:
        query = query.filter(Product.price_pkr <= max_price)

    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(pattern),
                Product.short_description.ilike(pattern),
                Product.description.ilike(pattern),
                Product.microcontroller.ilike(pattern),
                Product.sensors.ilike(pattern),
                Product.motors.ilike(pattern),
            )
        )

    if sort == "price_asc":
        query = query.order_by(Product.price_pkr.asc())
    elif sort == "price_desc":
        query = query.order_by(Product.price_pkr.desc())
    elif sort == "rating":
        query = query.order_by(Product.rating.desc())
    elif sort == "name_asc":
        query = query.order_by(Product.name.asc())
    else:
        query = query.order_by(Product.is_featured.desc(), Product.id.asc())

    items = query.limit(limit).all()
    return [product_to_out(p) for p in items]


@router.get("/compare", response_model=List[ProductOut])
def compare_products(ids: str, db: Session = Depends(get_db)):
    try:
        id_list = [int(x.strip()) for x in ids.split(",") if x.strip()]
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid product IDs")

    if not id_list or len(id_list) > 3:
        raise HTTPException(status_code=400, detail="Provide between 1 and 3 product IDs")

    items = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id.in_(id_list))
        .all()
    )
    return [product_to_out(p) for p in items]


@router.get("/{product_id}/related", response_model=List[ProductOut])
def get_related_products(product_id: int, db: Session = Depends(get_db)):
    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    same_cat = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id != product_id, Product.category_id == prod.category_id)
        .limit(4)
        .all()
    )
    if len(same_cat) < 4:
        existing_ids = {product_id} | {p.id for p in same_cat}
        more = (
            db.query(Product)
            .options(joinedload(Product.category))
            .filter(Product.id.notin_(existing_ids), Product.product_type == prod.product_type)
            .order_by(Product.rating.desc())
            .limit(4 - len(same_cat))
            .all()
        )
        same_cat.extend(more)
    return [product_to_out(p) for p in same_cat]


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    prod = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id == product_id)
        .first()
    )
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_to_out(prod)
