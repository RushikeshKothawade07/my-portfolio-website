import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "Rushikesh Kothawade - AI Engineer Portfolio API"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./portfolio.db")
    
    # Admin Key for the management UI (User can change this in .env)
    ADMIN_SECRET_KEY: str = os.getenv("ADMIN_SECRET_KEY", "rushikesh-admin-2026")
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*"
    ]
    
    # AI Chatbot configuration
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "auto") # "gemini", "openai", "auto", or "grounded"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    
    # Rate Limiting
    CHAT_RATE_LIMIT_PER_MINUTE: int = int(os.getenv("CHAT_RATE_LIMIT_PER_MINUTE", "20"))
    CONTACT_RATE_LIMIT_PER_MINUTE: int = int(os.getenv("CONTACT_RATE_LIMIT_PER_MINUTE", "5"))

    model_config = SettingsConfigDict(env_file=".env", extra="allow")

settings = Settings()
