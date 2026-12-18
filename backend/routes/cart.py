from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from backend.database.db import get_db
from backend.models.models import CartItem, Product, User
from backend.models.schemas import CartAdd, CartItemOut, CartResponse, CartUpdate
from backend.services.auth_service import get_current_user
from backend.services.product_service import effective_price, product_to_out

router = APIRouter(prefix="/api/cart", tags=["Cart"])


def _serialize_cart(user_id: int, db: Session) -> CartResponse:
    rows = (
        db.query(CartItem)
        .options(joinedload(CartItem.product).joinedload(Product.category))
        .filter(CartItem.user_id == user_id)
        .all()
    )
    items = []
    total_pkr = 0
    for r in rows:
        if r.product:
            unit = effective_price(r.product.price_pkr, int(r.product.discount_percent or 0))
            total_pkr += unit * r.quantity
            items.append(
                CartItemOut(
                    id=r.id,
                    quantity=r.quantity,
                    product=product_to_out(r.product),
                )
            )
    return CartResponse(items=items, total_pkr=total_pkr)


@router.get("", response_model=CartResponse)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _serialize_cart(current_user.id, db)


@router.post("", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    payload: CartAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id, CartItem.product_id == payload.product_id)
        .first()
    )
    if existing:
        existing.quantity += payload.quantity
    else:
        db.add(
            CartItem(
                user_id=current_user.id,
                product_id=payload.product_id,
                quantity=payload.quantity,
            )
        )
    db.commit()
    return _serialize_cart(current_user.id, db)


@router.put("/{item_id}", response_model=CartResponse)
def update_cart_item(
    item_id: int,
    payload: CartUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.id == item_id, CartItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    item.quantity = payload.quantity
    db.commit()
    return _serialize_cart(current_user.id, db)


@router.delete("/{item_id}", response_model=CartResponse)
def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.id == item_id, CartItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    return _serialize_cart(current_user.id, db)


@router.delete("", response_model=CartResponse)
def clear_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return CartResponse(items=[], total_pkr=0)
