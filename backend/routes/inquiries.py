from typing import List, Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from backend.database.db import get_db
from backend.models.models import Inquiry, User
from backend.models.schemas import InquiryCreate, InquiryOut
from backend.services.auth_service import get_current_user, get_optional_user

router = APIRouter(prefix="/api/inquiries", tags=["Inquiries"])


@router.post("", response_model=InquiryOut, status_code=status.HTTP_201_CREATED)
def submit_inquiry(
    payload: InquiryCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    inquiry = Inquiry(
        user_id=current_user.id if current_user else None,
        contact_name=payload.contact_name.strip(),
        contact_email=payload.contact_email.strip(),
        contact_phone=payload.contact_phone.strip(),
        message=payload.message.strip(),
        items=[it.model_dump() for it in payload.items],
        total_pkr=payload.total_pkr,
        status="Pending",
    )
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry


@router.get("/mine", response_model=List[InquiryOut])
def my_inquiries(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Inquiry)
        .filter(Inquiry.user_id == current_user.id)
        .order_by(Inquiry.id.desc())
        .all()
    )
