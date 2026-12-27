"""Application configuration and environment settings."""
import os
from pathlib import Path
from pydantic import BaseModel
from dotenv import load_dotenv

# Load backend/.env reliably regardless of working directory, then root .env if present
_BACKEND_ENV = Path(__file__).resolve().parents[1] / ".env"
_ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(_BACKEND_ENV)
load_dotenv(_ROOT_ENV)

class Settings(BaseModel):
    PROJECT_NAME: str = "Arcana - Interactive Tarot Reading Application"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./arcana.db")
    
    # Tarot Shuffling & Reversal Rules
    # Reversal probability: 0.0 (no reversals) to 1.0 (all reversed). Traditional standard is ~0.33 to 0.50.
    REVERSAL_PROBABILITY: float = float(os.getenv("REVERSAL_PROBABILITY", "0.35"))
    ALLOW_REVERSALS: bool = os.getenv("ALLOW_REVERSALS", "true").lower() in ("true", "1", "yes")
    
    # AI / LLM Configuration
    # Supports "gemini", "openai", "claude", or "mock" / "fallback"
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "gemini")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gemini-1.5-flash")
    
    # CORS (explicit local origins so allow_credentials=True stays valid)
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ]

settings = Settings()
