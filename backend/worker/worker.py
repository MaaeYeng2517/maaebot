#!/usr/bin/env python3
import asyncio
from loguru import logger
from database import get_db
from collector import fetch_all_feeds
from analyzer import process_pending_articles

class Worker:
    def __init__(self):
        self.running = False
        self.tasks = []

    async def collect_news_task(self):
        logger.info("📡 Worker: Collecting news from RSS feeds")
        db = next(get_db())
        try:
            new_articles = fetch_all_feeds(db)
            logger.info(f"✅ Worker: Collected {new_articles} new articles")
        except Exception as e:
            logger.error(f"❌ Worker: Error collecting news - {e}")

    async def analyze_articles_task(self):
        logger.info("🔍 Worker: Analyzing pending articles")
        db = next(get_db())
        try:
            processed = process_pending_articles(db)
            logger.info(f"✅ Worker: Processed {processed} articles")
        except Exception as e:
            logger.error(f"❌ Worker: Error analyzing articles - {e}")

    async def run(self):
        self.running = True
        logger.info("🤖 Worker started")
        while self.running:
            await self.collect_news_task()
            await asyncio.sleep(60)
            await self.analyze_articles_task()
            await asyncio.sleep(60)

    def stop(self):
        self.running = False
        logger.info("🛑 Worker stopped")

async def main():
    worker = Worker()
    try:
        await worker.run()
    except KeyboardInterrupt:
        worker.stop()

if __name__ == "__main__":
    asyncio.run(main())