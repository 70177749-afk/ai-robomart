from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.database.db import get_db
from backend.models.models import NewsletterSubscriber
from backend.models.schemas import NewsletterOut, NewsletterSubscribe

router = APIRouter(prefix="/api/newsletter", tags=["Newsletter"])


@router.post("/subscribe", response_model=NewsletterOut, status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(payload: NewsletterSubscribe, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == email).first()
    if existing:
        total = db.query(NewsletterSubscriber).count()
        return NewsletterOut(
            message="You are already subscribed to RoboMart Robotics Updates!",
            email=email,
            total_subscribers=total,
        )

    db.add(NewsletterSubscriber(email=email))
    db.commit()
    total = db.query(NewsletterSubscriber).count()
    return NewsletterOut(
        message="Subscribed to RoboMart Robotics & AI updates!",
        email=email,
        total_subscribers=total,
    )
