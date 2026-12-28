import os
import asyncio
from typing import List, Optional
from loguru import logger
from aiogram import Bot, Dispatcher, types
from aiogram.filters import Command
from sqlalchemy.orm import Session
from database import get_db, Article, ImportanceLevel, Report
from analyzer import generate_report
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
ADMIN_CHAT_IDS = list(map(int, os.getenv("ADMIN_CHAT_IDS", "").split(","))) if os.getenv("ADMIN_CHAT_IDS") else []

bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()

async def send_message(chat_id: int, text: str):
    try:
        await bot.send_message(chat_id=chat_id, text=text, parse_mode="Markdown")
        logger.info(f"Message sent to {chat_id}")
    except Exception as e:
        logger.error(f"Error sending message: {e}")

async def broadcast_message(text: str):
    for chat_id in ADMIN_CHAT_IDS:
        await send_message(chat_id, text)

@dp.message(Command("start"))
async def cmd_start(message: types.Message):
    await message.answer("""🤖 MaaeBot AI Intelligence Monitoring System

ยินดีต้อนรับสู่ระบบเฝ้าดูข้อมูลอัจฉริยะ!

คำสั่งที่ใช้ได้:
/help - แสดงคำสั่งทั้งหมด
/status - สถานะระบบ
/news - ข่าวล่าสุด
/report - รายงานประจำวัน
/run - เรียกรันการรวบรวมข้อมูลทันที
""")

@dp.message(Command("help"))
async def cmd_help(message: types.Message):
    await message.answer("""📋 คำสั่งทั้งหมดของระบบ:

/start - เริ่มต้นใช้งาน
/help - แสดงคำสั่งทั้งหมด
/status - สถานะการทำงานของระบบ
/news - แสดงข่าวล่าสุด
/economy - ข้อมูลเศรษฐกิจ
/tech - ข่าวเทคโนโลยี
/report - รายงานประจำวัน
/daily - รายงานประจำวัน
/weekly - รายงานประจำสัปดาห์
/run - เรียกรันการรวบรวมข้อมูลทันที
/schedule - แสดงตารางเวลาทำงาน
""")

@dp.message(Command("status"))
async def cmd_status(message: types.Message):
    db: Session = next(get_db())
    total_articles = db.query(Article).count()
    pending = db.query(Article).filter(Article.status == "pending").count()
    analyzed = db.query(Article).filter(Article.status == "analyzed").count()
    await message.answer(f"""📊 สถานะระบบ MaaeBot

📝 บทความทั้งหมด: {total_articles} รายการ
⏳ รอวิเคราะห์: {pending} รายการ
✅ วิเคราะห์แล้ว: {analyzed} รายการ
🕒 เวลาปัจจุบัน: {datetime.now().strftime('%d/%m/%Y %H:%M')}
""")

@dp.message(Command("news"))
async def cmd_news(message: types.Message):
    db: Session = next(get_db())
    articles = db.query(Article).filter(Article.status == "analyzed").order_by(Article.importance.desc(), Article.fetched_at.desc()).limit(10).all()
    if not articles:
        await message.answer("ไม่พบข่าวล่าสุด")
        return
    text = "📰 ข่าวล่าสุด 10 รายการ:\n\n"
    for a in articles:
        icon = "🔴" if a.importance == ImportanceLevel.CRITICAL else "🟠" if a.importance == ImportanceLevel.HIGH else "🟡"
        text += f"{icon} {a.title}\n{a.url}\n"
    await message.answer(text[:4096])

@dp.message(Command("report"))
async def cmd_report(message: types.Message):
    db: Session = next(get_db())
    report = generate_report(db, "daily")
    await message.answer(report["content"][:4096])

async def run_bot():
    logger.info("Starting Telegram Bot...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(run_bot())