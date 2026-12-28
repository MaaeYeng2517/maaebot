from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    APP_NAME: str = "Intelligence Monitoring Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/intelligence_db"
    REDIS_URL: str = "redis://localhost:6379/0"
    
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    API_RELOAD: bool = True
    
    SERVER_A_API_URL: str = "http://localhost:8001"
    SERVER_A_API_KEY: str = "secret-api-key-change-in-production"
    
    TELEGRAM_BOT_TOKEN: Optional[str] = None
    TELEGRAM_CHAT_ID: Optional[str] = None
    
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"
    
    RSS_FETCH_INTERVAL: int = 300
    ANALYSIS_INTERVAL: int = 600
    
    MAX_ARTICLES_PER_FETCH: int = 50
    ARTICLE_AGE_DAYS: int = 30
    
    LOG_LEVEL: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()