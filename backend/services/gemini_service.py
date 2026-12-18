from typing import List, Optional
from sqlalchemy.orm import Session

from google import genai
from google.genai import errors as genai_errors

from backend.app.config import GEMINI_MODEL, get_gemini_api_key
from backend.models.schemas import ChatHistoryItem
from backend.services.chat_context import (
    AIChatServiceError,
    build_chat_response,
    build_system_instruction,
    rank_projects_and_products,
)

GeminiServiceError = AIChatServiceError


def _history_to_steps(history: List[ChatHistoryItem], current_message: str) -> list:
    steps = []
    for item in history[-16:]:
        role = "model_output" if item.role in ("assistant", "model") else "user_input"
        steps.append(
            {
                "type": role,
                "content": [{"type": "text", "text": item.content}],
            }
        )
    steps.append(
        {
            "type": "user_input",
            "content": [{"type": "text", "text": current_message}],
        }
    )
    return steps


def _extract_status_code(exc: Exception) -> int:
    for attr in ("status_code", "code"):
        val = getattr(exc, attr, None)
        if isinstance(val, int) and 100 <= val < 600:
            return val
    raw = getattr(exc, "raw_response", None)
    if raw is not None and getattr(raw, "status_code", None):
        return int(raw.status_code)
    msg = str(exc).lower()
    if "429" in msg or "resource_exhausted" in msg or "quota" in msg or "rate" in msg:
        return 429
    if "403" in msg or "permission_denied" in msg or "free tier" in msg or "billing" in msg:
        return 403
    if "401" in msg or "api key" in msg or "unauthenticated" in msg:
        return 401
    if "400" in msg or "404" in msg or "not found" in msg:
        return 400
    return 502


def _map_genai_error(exc: Exception) -> GeminiServiceError:
    code = _extract_status_code(exc)
    detail = str(exc)
    if code == 429:
        return GeminiServiceError(
            429,
            "Gemini API rate limit or quota exceeded. Please wait a moment and try again.",
        )
    if code == 403:
        if "free tier" in detail.lower() or "billing" in detail.lower():
            return GeminiServiceError(
                403,
                "Google Gemini API returned 403 PERMISSION_DENIED: The Gemini API free tier is not available for this Google AI Studio project. Enable billing at https://aistudio.google.com/billing or use a key from an eligible project.",
            )
        return GeminiServiceError(
            403,
            f"Google Gemini API permission denied (403): {detail[:260]}",
        )
    if code == 401:
        return GeminiServiceError(
            401,
            "Google Gemini API rejected the GEMINI_API_KEY (401). Please verify your Google AI Studio key.",
        )
    return GeminiServiceError(
        502,
        f"Gemini API error: {detail[:300]}",
    )


def chat_with_gemini(
    db: Session,
    message: str,
    history: Optional[List[ChatHistoryItem]] = None,
    previous_interaction_id: Optional[str] = None,
) -> dict:
    api_key = get_gemini_api_key()
    if not api_key:
        raise GeminiServiceError(
            503,
            "GEMINI_API_KEY is not configured on the backend. Set GEMINI_API_KEY in backend/.env using a Google AI Studio key.",
        )

    history_items = history or []
    combined_query = " ".join([m.content for m in history_items[-2:]] + [message])
    all_projects, all_products, matched_projects, matched_products = rank_projects_and_products(
        db, combined_query
    )
    system_instruction = build_system_instruction(
        all_projects, all_products, matched_projects, matched_products
    )

    client = genai.Client(api_key=api_key)

    interaction = None
    try:
        if previous_interaction_id:
            try:
                interaction = client.interactions.create(
                    model=GEMINI_MODEL,
                    system_instruction=system_instruction,
                    input=message,
                    previous_interaction_id=previous_interaction_id,
                )
            except Exception as exc:
                if _extract_status_code(exc) in (400, 404):
                    interaction = None
                else:
                    raise

        if interaction is None:
            payload_input = (
                _history_to_steps(history_items, message) if history_items else message
            )
            interaction = client.interactions.create(
                model=GEMINI_MODEL,
                system_instruction=system_instruction,
                input=payload_input,
            )
    except (
        genai_errors.APIError,
        genai_errors.ClientError,
        genai_errors.ServerError,
    ) as exc:
        raise _map_genai_error(exc) from exc
    except Exception as exc:
        if hasattr(exc, "raw_response") or hasattr(exc, "status_code"):
            raise _map_genai_error(exc) from exc
        raise GeminiServiceError(502, f"Failed to reach Google Gemini API: {exc}") from exc

    reply_text = (interaction.output_text or "").strip()
    if not reply_text:
        raise GeminiServiceError(
            502, "Google Gemini API returned an empty response. Please try rephrasing."
        )

    usage_dict = None
    if getattr(interaction, "usage", None) is not None:
        usage_obj = interaction.usage
        usage_dict = {
            "input_tokens": getattr(usage_obj, "total_input_tokens", None)
            or getattr(usage_obj, "input_tokens", None),
            "output_tokens": getattr(usage_obj, "total_output_tokens", None)
            or getattr(usage_obj, "output_tokens", None),
            "total_tokens": getattr(usage_obj, "total_tokens", None),
        }

    return build_chat_response(
        reply_text=reply_text,
        provider="gemini",
        model=GEMINI_MODEL,
        all_projects=all_projects,
        all_products=all_products,
        matched_projects=matched_projects,
        matched_products=matched_products,
        usage_dict=usage_dict,
        interaction_id=getattr(interaction, "id", None),
    )
