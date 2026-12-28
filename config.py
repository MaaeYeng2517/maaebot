import os
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import Optional

load_dotenv()

class BotConfig(BaseModel):
    bot_name: str = os.getenv("BOT_NAME", "MaaeBot")
    bot_version: str = os.getenv("BOT_VERSION", "1.0.0")
    search_engine: str = os.getenv("SEARCH_ENGINE", "duckduckgo")
    max_search_results: int = int(os.getenv("MAX_SEARCH_RESULTS", "10"))
    timezone: str = os.getenv("TIMEZONE", "Asia/Bangkok")
    
    slack_webhook_url: Optional[str] = os.getenv("SLACK_WEBHOOK_URL")
    discord_webhook_url: Optional[str] = os.getenv("DISCORD_WEBHOOK_URL")
    telegram_bot_token: Optional[str] = os.getenv("TELEGRAM_BOT_TOKEN")
    telegram_chat_id: Optional[str] = os.getenv("TELEGRAM_CHAT_ID")
    
    openai_api_key: Optional[str] = os.getenv("OPENAI_API_KEY")
    google_api_key: Optional[str] = os.getenv("GOOGLE_API_KEY")
    google_cse_id: Optional[str] = os.getenv("GOOGLE_CSE_ID")

config = BotConfig()