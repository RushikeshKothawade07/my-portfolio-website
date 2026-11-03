import os
import json
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Union

class Settings(BaseSettings):
    PROJECT_NAME: str = "Rushikesh Kothawade - AI Engineer Portfolio API"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    
    # Database (supports Neon PostgreSQL & SQLite)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./portfolio.db")
    
    # Admin access secret key
    ADMIN_SECRET_KEY: str = os.getenv("ADMIN_SECRET_KEY", "rushikesh-admin-2026")
    
    # Vercel Blob Token for persistent cloud uploads
    BLOB_READ_WRITE_TOKEN: str = os.getenv("BLOB_READ_WRITE_TOKEN", "")
    
    # CORS: Accepts JSON string, comma-separated string, or list
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://*.vercel.app",
    ]
    
    # AI Chatbot configuration
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "auto") # "gemini", "openai", "auto", or "grounded"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    
    # Rate Limiting
    CHAT_RATE_LIMIT_PER_MINUTE: int = int(os.getenv("CHAT_RATE_LIMIT_PER_MINUTE", "60"))
    CONTACT_RATE_LIMIT_PER_MINUTE: int = int(os.getenv("CONTACT_RATE_LIMIT_PER_MINUTE", "10"))

    def get_cors_origins(self) -> List[str]:
        raw = self.CORS_ORIGINS
        if isinstance(raw, list):
            return raw
        if isinstance(raw, str):
            raw_str = raw.strip()
            if raw_str.startswith("[") and raw_str.endswith("]"):
                try:
                    return json.loads(raw_str)
                except Exception:
                    pass
            if "," in raw_str:
                return [o.strip() for o in raw_str.split(",") if o.strip()]
            if raw_str:
                return [raw_str]
        return ["*"]

    model_config = SettingsConfigDict(env_file=".env", extra="allow")

settings = Settings()
