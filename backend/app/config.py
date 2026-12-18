import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
BACKEND_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = BASE_DIR / "assets"
DB_PATH = BACKEND_DIR / "database" / "robomart.db"
BACKEND_ENV_PATH = BACKEND_DIR / ".env"
ROOT_ENV_PATH = BASE_DIR / ".env"


def _load_env_files() -> None:
    """Load .env files from backend and project root using absolute paths without overwriting existing env vars."""
    if BACKEND_ENV_PATH.exists():
        load_dotenv(dotenv_path=BACKEND_ENV_PATH, override=False)
    if ROOT_ENV_PATH.exists():
        load_dotenv(dotenv_path=ROOT_ENV_PATH, override=False)


_load_env_files()

DATABASE_URL = os.getenv("ROBOMART_DATABASE_URL", f"sqlite:///{DB_PATH}")
JWT_SECRET = os.getenv("ROBOMART_JWT_SECRET", "robomart-dev-secret-key-change-in-prod-2026")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
GROQ_MODEL = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b")
DEFAULT_AI_PROVIDER = (os.getenv("AI_CHAT_PROVIDER", "groq") or "groq").strip().lower()

_default_cors = ["http://localhost:5173", "http://127.0.0.1:5173"]
_extra_cors = [
    origin.strip().rstrip("/")
    for origin in os.getenv("ROBOMART_CORS_ORIGINS", "").split(",")
    if origin.strip()
]
CORS_ORIGINS = list(dict.fromkeys(_default_cors + _extra_cors))
CORS_ORIGIN_REGEX = os.getenv("ROBOMART_CORS_ORIGIN_REGEX", r"^https://.*\.vercel\.app$")


def get_gemini_api_key() -> str:
    """Read GEMINI_API_KEY from environment or backend/root .env securely without exposing it."""
    _load_env_files()
    key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not key or key == "your_google_ai_studio_api_key_here":
        return ""
    return key


def get_groq_api_key() -> str:
    """Read GROQ_API_KEY from environment or backend/root .env securely without exposing it."""
    _load_env_files()
    key = (os.getenv("GROQ_API_KEY") or "").strip()
    if not key or key == "your_groq_api_key_here":
        return ""
    return key
