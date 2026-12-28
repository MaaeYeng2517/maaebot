import time
import asyncio
from datetime import datetime
from loguru import logger
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from pytz import timezone
from sqlalchemy.orm import Session
from database import get_db, Schedule
from collector import fetch_all_feeds
from analyzer import process_pending_articles, generate_report
from telegram_bot import broadcast_message

BANGKOK_TZ = timezone("Asia/Bangkok")

DEFAULT_SCHEDULE = [
    {"job_name": "fetch_news", "cron": "*/15 * * * *", "description": "รวบรวมข่าวทุก 15 นาที"},
    {"job_name": "process_articles", "cron": "*/20 * * * *", "description": "ประมวลผลบทความทุก 20 นาที"},
    {"job_name": "morning_report", "cron": "0 8 * * *", "description": "รายงานประจำเช้า 08:00"},
    {"job_name": "noon_report", "cron": "0 12 * * *", "description": "รายงานกลางวัน 12:00"},
    {"job_name": "evening_report", "cron": "0 18 * * *", "description": "รายงานประจำเย็น 18:00"},
]

async def fetch_news_job():
    logger.info("Running fetch_news job...")
    db: Session = next(get_db())
    try:
        new_articles = fetch_all_feeds(db)
        if new_articles:
            await broadcast_message(f"📰 พบข่าวใหม่ {len(new_articles)} รายการ")
    except Exception as e:
        logger.error(f"Error in fetch_news_job: {e}")

async def process_articles_job():
    logger.info("Running process_articles job...")
    db: Session = next(get_db())
    try:
        processed = process_pending_articles(db)
        if processed:
            critical = [a for a in processed if a.importance.value == "CRITICAL"]
            for a in critical:
                await broadcast_message(f"⚠️ เหตุการณ์สำคัญ: {a.title}\n{a.url}")
    except Exception as e:
        logger.error(f"Error in process_articles_job: {e}")

async def generate_daily_report_job():
    logger.info("Running generate_daily_report job...")
    db: Session = next(get_db())
    try:
        report = generate_report(db, "daily")
        await broadcast_message(report["content"])
    except Exception as e:
        logger.error(f"Error in generate_daily_report_job: {e}")

def init_scheduler():
    scheduler = AsyncIOScheduler(timezone=BANGKOK_TZ)
    for job_config in DEFAULT_SCHEDULE:
        trigger = CronTrigger.from_crontab(job_config["cron"], timezone=BANGKOK_TZ)
        if job_config["job_name"] == "fetch_news":
            scheduler.add_job(fetch_news_job, trigger=trigger, id=job_config["job_name"])
        elif job_config["job_name"] == "process_articles":
            scheduler.add_job(process_articles_job, trigger=trigger, id=job_config["job_name"])
        elif "report" in job_config["job_name"]:
            scheduler.add_job(generate_daily_report_job, trigger=trigger, id=job_config["job_name"])
        logger.info(f"Added job: {job_config['job_name']} - {job_config['description']}")
    return scheduler

async def run_scheduler():
    scheduler = init_scheduler()
    scheduler.start()
    logger.info("Scheduler started successfully")
    try:
        while True:
            await asyncio.sleep(3600)
    except (KeyboardInterrupt, SystemExit):
        scheduler.shutdown()

if __name__ == "__main__":
    asyncio.run(run_scheduler())