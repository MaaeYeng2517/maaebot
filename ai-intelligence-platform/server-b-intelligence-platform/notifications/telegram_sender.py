import httpx
from typing import Optional
import logging

logger = logging.getLogger(__name__)

class TelegramNotificationSender:
    def __init__(self, bot_token: Optional[str] = None):
        self.bot_token = bot_token
        self.base_url = f"https://api.telegram.org/bot{bot_token}" if bot_token else None
    
    async def send_message(self, chat_id: str, text: str) -> bool:
        if not self.bot_token:
            logger.warning("Telegram bot token not configured")
            return False
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/sendMessage",
                    json={"chat_id": chat_id, "text": text, "parse_mode": "Markdown"}
                )
                response.raise_for_status()
                logger.info(f"✅ Telegram message sent to {chat_id}")
                return True
            except Exception as e:
                logger.error(f"Failed to send Telegram message: {str(e)}")
                return False
    
    async def send_alert(self, chat_id: str, alert_data: dict) -> bool:
        message = f"""
🚨 **ALERT: {alert_data.get('title')}**

Severity: {alert_data.get('severity', 'INFO')}
{alert_data.get('message', '')}
"""
        return await self.send_message(chat_id, message)