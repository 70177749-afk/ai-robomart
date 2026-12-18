import base64
import re
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from backend.app.config import ASSETS_DIR
from backend.database.db import get_db
from backend.models.models import (
    Category,
    Inquiry,
    NewsletterSubscriber,
    Product,
    StudentProject,
    User,
)
from backend.models.schemas import (
    CategoryCreate,
    CategoryOut,
    InquiryOut,
    InquiryStatusUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
    ProjectCreate,
    ProjectImageUpload,
    ProjectOut,
    ProjectStatusUpdate,
    ProjectUpdate,
    UserOut,
    UserRoleUpdate,
)
from backend.services.auth_service import require_admin
from backend.services.product_service import make_slug, product_to_out
from backend.services.project_service import create_project_record, normalize_project_payload

router = APIRouter(prefix="/api/admin", tags=["Admin"], dependencies=[Depends(require_admin)])


@router.get("/stats")
def admin_stats(db: Session = Depends(get_db)):
    cat_counts = (
        db.query(Category.name, func.count(Product.id))
        .outerjoin(Product, Category.id == Product.category_id)
        .group_by(Category.id)
        .all()
    )
    return {
        "total_products": db.query(Product).count(),
        "total_categories": db.query(Category).count(),
        "total_projects": db.query(StudentProject).count(),
        "total_inquiries": db.query(Inquiry).count(),
        "total_users": db.query(User).count(),
        "total_subscribers": db.query(NewsletterSubscriber).count(),
        "products_by_category": [
            {"category": name, "count": count} for name, count in cat_counts if count > 0
        ],
    }


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    base_slug = make_slug(payload.name)
    slug = base_slug
    counter = 1
    while db.query(Product).filter(Product.slug == slug).first():
        counter += 1
        slug = f"{base_slug}-{counter}"

    main_img = payload.image_url or "/assets/images/robot-obstacle-1.jpg"
    gallery = list(payload.gallery_images or [])
    if main_img not in gallery:
        gallery = [main_img] + gallery

    product = Product(
        name=payload.name.strip(),
        slug=slug,
        category_id=payload.category_id,
        product_type=payload.product_type,
        price_pkr=payload.price_pkr,
        discount_percent=payload.discount_percent,
        stock_count=payload.stock_count,
        short_description=payload.short_description,
        description=payload.description,
        availability=payload.availability,
        difficulty_level=payload.difficulty_level,
        microcontroller=payload.microcontroller,
        motors=payload.motors,
        sensors=payload.sensors,
        power_requirements=payload.power_requirements,
        features=payload.features,
        applications=payload.applications,
        tags=payload.tags,
        image_url=main_img,
        gallery_images=gallery,
        is_featured=payload.is_featured,
        is_bestseller=payload.is_bestseller,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    prod_loaded = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id == product.id)
        .first()
    )
    return product_to_out(prod_loaded)


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    for field, value in payload.model_dump().items():
        setattr(product, field, value)

    db.commit()
    prod_loaded = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id == product_id)
        .first()
    )
    return product_to_out(prod_loaded)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    if db.query(Category).filter(Category.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Category with this slug already exists")
    cat = Category(
        name=payload.name.strip(),
        slug=payload.slug.strip(),
        section=payload.section,
        description=payload.description.strip(),
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.put("/categories/{category_id}", response_model=CategoryOut)
def update_category(category_id: int, payload: CategoryCreate, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    slug_taken = (
        db.query(Category)
        .filter(Category.slug == payload.slug.strip(), Category.id != category_id)
        .first()
    )
    if slug_taken:
        raise HTTPException(status_code=400, detail="Another category already uses this slug")
    cat.name = payload.name.strip()
    cat.slug = payload.slug.strip()
    cat.section = payload.section
    cat.description = payload.description.strip()
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    if db.query(Product).filter(Product.category_id == category_id).first():
        raise HTTPException(
            status_code=400,
            detail="Cannot delete category that still contains products.",
        )
    db.delete(cat)
    db.commit()


@router.get("/projects", response_model=List[ProjectOut])
def admin_list_projects(db: Session = Depends(get_db)):
    return db.query(StudentProject).order_by(StudentProject.id.desc()).all()


@router.post("/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def admin_create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    return create_project_record(db, payload, default_status=payload.status or "Approved")


@router.put("/projects/{project_id}", response_model=ProjectOut)
def admin_update_project(
    project_id: int, payload: ProjectUpdate, db: Session = Depends(get_db)
):
    proj = db.query(StudentProject).filter(StudentProject.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    data = normalize_project_payload(payload)
    for field, value in data.items():
        setattr(proj, field, value)
    if payload.status:
        proj.status = payload.status
    db.commit()
    db.refresh(proj)
    return proj


@router.post("/projects/upload-image")
def admin_upload_project_image(payload: ProjectImageUpload):
    match = re.match(
        r"^data:image/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$",
        payload.data_url.strip(),
        flags=re.IGNORECASE | re.DOTALL,
    )
    if not match:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image format. Please upload PNG, JPG, WEBP, or SVG.",
        )

    fmt = match.group(1).lower()
    ext = {"jpeg": "jpg", "svg+xml": "svg"}.get(fmt, fmt)
    try:
        raw_bytes = base64.b64decode(match.group(2), validate=True)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image data.")

    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image exceeds 5 MB limit.")

    uploads_dir = ASSETS_DIR / "uploads"
    uploads_dir.mkdir(parents=True, exist_ok=True)
    safe_stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", payload.filename.rsplit(".", 1)[0]).strip("-") or "project"
    out_name = f"{safe_stem[:32]}-{uuid.uuid4().hex[:8]}.{ext}"
    (uploads_dir / out_name).write_bytes(raw_bytes)
    return {"image_url": f"/assets/uploads/{out_name}"}


@router.put("/projects/{project_id}/status", response_model=ProjectOut)
def review_project(
    project_id: int, payload: ProjectStatusUpdate, db: Session = Depends(get_db)
):
    proj = db.query(StudentProject).filter(StudentProject.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    proj.status = payload.status
    db.commit()
    db.refresh(proj)
    return proj


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    proj = db.query(StudentProject).filter(StudentProject.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(proj)
    db.commit()


@router.get("/inquiries", response_model=List[InquiryOut])
def admin_list_inquiries(db: Session = Depends(get_db)):
    return db.query(Inquiry).order_by(Inquiry.id.desc()).all()


@router.put("/inquiries/{inquiry_id}/status", response_model=InquiryOut)
def update_inquiry_status(
    inquiry_id: int, payload: InquiryStatusUpdate, db: Session = Depends(get_db)
):
    inq = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
    if not inq:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    inq.status = payload.status
    db.commit()
    db.refresh(inq)
    return inq


@router.get("/users", response_model=List[UserOut])
def admin_list_users(db: Session = Depends(get_db)):
    return db.query(User).order_by(User.id.asc()).all()


@router.put("/users/{user_id}/role", response_model=UserOut)
def admin_update_user_role(
    user_id: int,
    payload: UserRoleUpdate,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_admin.id and payload.role != "admin":
        raise HTTPException(status_code=400, detail="Cannot remove your own admin role.")
    user.role = payload.role
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_user(
    user_id: int,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own active admin account.")
    db.delete(user)
    db.commit()
