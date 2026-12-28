from aiogram import Bot, Dispatcher
from aiogram.types import Message
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class TelegramBot:
    def __init__(self):
        self.bot = Bot(token=settings.TELEGRAM_BOT_TOKEN)
        self.dp = Dispatcher()
        self._register_handlers()
    
    def _register_handlers(self):
        @self.dp.message(lambda message: message.text == "/start")
        async def start_handler(message: Message):
            await message.answer("🤖 AI Intelligence Platform is online!")
        
        @self.dp.message(lambda message: message.text == "/status")
        async def status_handler(message: Message):
            await message.answer("✅ All systems operational")
    
    async def start(self):
        logger.info("🤖 Starting Telegram Bot...")
        await self.dp.start_polling(self.bot)
    
    async def send_alert(self, chat_id: str, message: str):
        await self.bot.send_message(chat_id=chat_id, text=message)