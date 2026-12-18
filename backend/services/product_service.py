import re
from backend.models.models import Product
from backend.models.schemas import ProductOut


def make_slug(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower().strip()).strip("-")
    return slug or "item"


def effective_price(price_pkr: int, discount_percent: int = 0) -> int:
    if discount_percent and 0 < discount_percent <= 80:
        return int(round(price_pkr * (100 - discount_percent) / 100))
    return price_pkr


def product_to_out(product: Product) -> ProductOut:
    disc = int(product.discount_percent or 0)
    final_price = effective_price(product.price_pkr, disc)
    gallery = list(product.gallery_images or [])
    main_img = product.image_url or "/assets/images/robot-obstacle-1.jpg"
    if main_img not in gallery:
        gallery = [main_img] + gallery

    return ProductOut(
        id=product.id,
        name=product.name,
        slug=product.slug,
        category_id=product.category_id,
        category_name=product.category.name if product.category else "",
        category_slug=product.category.slug if product.category else "",
        product_type=product.product_type,
        price_pkr=product.price_pkr,
        discount_percent=disc,
        discounted_price_pkr=final_price,
        stock_count=int(product.stock_count if product.stock_count is not None else 12),
        short_description=product.short_description,
        description=product.description,
        availability=product.availability,
        difficulty_level=product.difficulty_level,
        microcontroller=product.microcontroller or "",
        motors=product.motors or "",
        sensors=product.sensors or "",
        power_requirements=product.power_requirements or "",
        features=product.features or [],
        applications=product.applications or [],
        tags=product.tags or [],
        image_url=main_img,
        gallery_images=gallery,
        rating=product.rating or 4.6,
        review_count=product.review_count or 10,
        is_featured=bool(product.is_featured),
        is_bestseller=bool(product.is_bestseller),
    )
