import asyncio
import signal
import sys
from loguru import logger
from database import init_db
from scheduler import init_scheduler
from telegram_bot import dp, bot
from collector import fetch_all_feeds
from analyzer import process_pending_articles
from sqlalchemy.orm import Session
from database import get_db

class MaaeBot:
    def __init__(self):
        self.scheduler = None
        self.running = False

    async def init_database(self):
        logger.info("Initializing database...")
        init_db()
        logger.info("Database initialized successfully")

    async def run_initial_tasks(self):
        logger.info("Running initial tasks...")
        db: Session = next(get_db())
        try:
            fetch_all_feeds(db)
            process_pending_articles(db)
        except Exception as e:
            logger.error(f"Error in initial tasks: {e}")

    async def start_scheduler(self):
        logger.info("Starting scheduler...")
        self.scheduler = init_scheduler()
        self.scheduler.start()
        logger.info("Scheduler started")

    async def start_bot(self):
        logger.info("Starting Telegram bot...")
        await dp.start_polling(bot)

    async def run(self):
        self.running = True
        await self.init_database()
        await self.run_initial_tasks()
        await self.start_scheduler()
        logger.info("MaaeBot system started successfully!")
        await self.start_bot()

    def stop(self):
        logger.info("Shutting down MaaeBot...")
        self.running = False
        if self.scheduler:
            self.scheduler.shutdown()
        logger.info("MaaeBot shutdown complete")

async def main():
    bot = MaaeBot()
    for sig in [signal.SIGINT, signal.SIGTERM]:
        signal.signal(sig, lambda s, f: bot.stop())
    try:
        await bot.run()
    except Exception as e:
        logger.error(f"Error running bot: {e}")
        bot.stop()
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())