import re
from typing import List, Optional
from sqlalchemy.orm import Session

from groq import Groq
from groq import (
    APIConnectionError,
    APIStatusError,
    AuthenticationError,
    PermissionDeniedError,
    RateLimitError,
)

from backend.app.config import GROQ_MODEL, get_groq_api_key
from backend.models.schemas import ChatHistoryItem
from backend.services.chat_context import (
    AIChatServiceError,
    build_chat_response,
    build_system_instruction,
    rank_projects_and_products,
)


def _clean_model_reply(text: str) -> str:
    """Strip hidden <think>...</think> reasoning tags if emitted by a model."""
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", text or "", flags=re.IGNORECASE).strip()
    return cleaned or (text or "").strip()


def chat_with_groq(
    db: Session,
    message: str,
    history: Optional[List[ChatHistoryItem]] = None,
) -> dict:
    api_key = get_groq_api_key()
    if not api_key:
        raise AIChatServiceError(
            503,
            "GROQ_API_KEY is not configured on the backend. Set GROQ_API_KEY in backend/.env and restart the server.",
        )

    history_items = history or []
    combined_query = " ".join([m.content for m in history_items[-2:]] + [message])
    all_projects, all_products, matched_projects, matched_products = rank_projects_and_products(
        db, combined_query
    )
    system_instruction = build_system_instruction(
        all_projects, all_products, matched_projects, matched_products
    )

    messages = [{"role": "system", "content": system_instruction}]
    for item in history_items[-8:]:
        role = "assistant" if item.role in ("assistant", "model") else "user"
        messages.append({"role": role, "content": item.content})
    messages.append({"role": "user", "content": message})

    client = Groq(api_key=api_key, timeout=45.0)

    candidate_models = []
    for m in (GROQ_MODEL, "openai/gpt-oss-120b", "openai/gpt-oss-20b"):
        if m and m not in candidate_models:
            candidate_models.append(m)

    completion = None
    last_rate_err = None
    try:
        for model_id in candidate_models:
            try:
                completion = client.chat.completions.create(
                    model=model_id,
                    messages=messages,
                    temperature=0.6,
                    max_tokens=1536,
                )
                break
            except RateLimitError as exc:
                last_rate_err = exc
                continue
        if completion is None and last_rate_err is not None:
            raise last_rate_err
    except AuthenticationError as exc:
        raise AIChatServiceError(
            401,
            "Groq API rejected the GROQ_API_KEY (401). Please verify your key in backend/.env.",
        ) from exc
    except PermissionDeniedError as exc:
        raise AIChatServiceError(
            403,
            f"Groq API permission denied (403): {str(exc)[:240]}",
        ) from exc
    except RateLimitError as exc:
        raise AIChatServiceError(
            429,
            "Groq API rate limit or quota exceeded (429). Please wait a moment and try again.",
        ) from exc
    except APIConnectionError as exc:
        raise AIChatServiceError(
            502,
            f"Could not connect to Groq API: {str(exc)[:240]}",
        ) from exc
    except APIStatusError as exc:
        raise AIChatServiceError(
            502,
            f"Groq API error ({exc.status_code}): {str(exc)[:240]}",
        ) from exc
    except Exception as exc:
        raise AIChatServiceError(
            502, f"Unexpected error calling Groq API: {str(exc)[:240]}"
        ) from exc

    raw_content = ""
    if getattr(completion, "choices", None):
        raw_content = completion.choices[0].message.content or ""

    reply_text = _clean_model_reply(raw_content)
    if not reply_text:
        raise AIChatServiceError(
            502, "Groq API returned an empty response. Please try rephrasing."
        )

    usage_dict = None
    if getattr(completion, "usage", None) is not None:
        usage_dict = {
            "input_tokens": getattr(completion.usage, "prompt_tokens", None),
            "output_tokens": getattr(completion.usage, "completion_tokens", None),
            "total_tokens": getattr(completion.usage, "total_tokens", None),
        }

    return build_chat_response(
        reply_text=reply_text,
        provider="groq",
        model=getattr(completion, "model", None) or GROQ_MODEL,
        all_projects=all_projects,
        all_products=all_products,
        matched_projects=matched_projects,
        matched_products=matched_products,
        usage_dict=usage_dict,
        interaction_id=getattr(completion, "id", None),
    )
