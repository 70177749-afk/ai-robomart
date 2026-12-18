from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.config import (
    DEFAULT_AI_PROVIDER,
    GEMINI_MODEL,
    GROQ_MODEL,
    get_gemini_api_key,
    get_groq_api_key,
)
from backend.database.db import get_db
from backend.models.models import Product, StudentProject
from backend.models.schemas import GeminiChatRequest, GeminiChatResponse
from backend.services.chat_context import AIChatServiceError
from backend.services.gemini_service import chat_with_gemini
from backend.services.groq_service import chat_with_groq

router = APIRouter(prefix="/api/chat", tags=["AI Mentor Chat"])


@router.get("/status")
def ai_chat_status(db: Session = Depends(get_db)):
    """Report backend AI provider readiness (Groq default + Gemini preserved) without exposing secrets."""
    groq_ok = bool(get_groq_api_key())
    gemini_ok = bool(get_gemini_api_key())
    default_provider = DEFAULT_AI_PROVIDER if DEFAULT_AI_PROVIDER in ("groq", "gemini") else "groq"
    active_configured = groq_ok if default_provider == "groq" else gemini_ok
    active_model = GROQ_MODEL if default_provider == "groq" else GEMINI_MODEL

    return {
        "configured": active_configured,
        "provider": default_provider,
        "model": active_model,
        "providers": {
            "groq": {"configured": groq_ok, "model": GROQ_MODEL},
            "gemini": {"configured": gemini_ok, "model": GEMINI_MODEL},
        },
        "projects_indexed": db.query(StudentProject)
        .filter(StudentProject.status != "Rejected")
        .count(),
        "products_indexed": db.query(Product).count(),
    }


@router.post("", response_model=GeminiChatResponse)
def ai_chat(payload: GeminiChatRequest, db: Session = Depends(get_db)):
    """Send student message & conversation history to the configured AI provider (Groq default)."""
    msg = payload.message.strip()
    if not msg:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    provider = (payload.provider or DEFAULT_AI_PROVIDER or "groq").strip().lower()
    try:
        if provider == "gemini":
            return chat_with_gemini(
                db=db,
                message=msg,
                history=payload.history,
                previous_interaction_id=payload.previous_interaction_id,
            )
        return chat_with_groq(
            db=db,
            message=msg,
            history=payload.history,
        )
    except AIChatServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
