# 🤖 MaaeBot AI Intelligence Monitoring System

ระบบเฝ้าดูและวิเคราะห์ข้อมูลอัจฉริยะ ทำงานอัตโนมัติ 24 ชั่วโมง

## ✨ คุณสมบัติหลัก

- 🔍 **รวบรวมข้อมูลอัตโนมัติ** จาก RSS Feed และแหล่งข้อมูลออนไลน์
- 🧠 **วิเคราะห์ด้วย AI** จัดหมวดหมู่ ประเมินความสำคัญ และสรุปเนื้อหา
- 📊 **ระบบรายงานอัตโนมัติ** รายงานประจำวัน สัปดาห์ เดือน
- 📱 **Telegram Bot Interface** ควบคุมระบบผ่านแชท
- ⏰ **Scheduler อัตโนมัติ** ทำงานตามกำหนดเวลา
- 🔔 **แจ้งเตือนอัตโนมัติ** เมื่อพบเหตุการณ์สำคัญ

## 🚀 การติดตั้งด้วยตัวเอง

### ขั้นตอนที่ 1: ติดตั้ง Dependencies

```bash
pip install -r requirements.txt
```

### ขั้นตอนที่ 2: ตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` เป็น `.env` แล้วแก้ไขค่า:

```bash
cp .env.example .env
```

แก้ไขค่าในไฟล์ `.env`:
- `OPENAI_API_KEY` - API Key จาก OpenAI
- `TELEGRAM_BOT_TOKEN` - Token จาก @BotFather
- `ADMIN_CHAT_IDS` - Chat ID ของผู้ดูแลระบบ

### ขั้นตอนที่ 3: รันระบบ

```bash
python main.py
```

## 🐳 การติดตั้งด้วย Docker

```bash
docker-compose up -d
```

## 📱 คำสั่ง Telegram Bot

| คำสั่ง | คำอธิบาย |
|--------|-----------|
| `/start` | เริ่มต้นใช้งานระบบ |
| `/help` | แสดงคำสั่งทั้งหมด |
| `/status` | สถานะการทำงานของระบบ |
| `/news` | แสดงข่าวล่าสุด |
| `/report` | รายงานประจำวัน |
| `/run` | เรียกรันการรวบรวมข้อมูลทันที |

## 📁 โครงสร้างโปรเจกต์

```
maaebot/
├── main.py              # Entry point หลักของระบบ
├── database.py          # Database Schema และ Models
├── collector.py         # Data Collection Engine
├── analyzer.py          # AI Analysis Engine
├── telegram_bot.py      # Telegram Bot Interface
├── scheduler.py         # Task Scheduler
├── requirements.txt     # Python Dependencies
├── .env.example         # ตัวอย่างการตั้งค่า
├── Dockerfile           # Docker Image
└── docker-compose.yml   # Docker Compose Configuration
```

## 🛠 เทคโนโลยีที่ใช้

- **Python 3.12+** - ภาษาโปรแกรมหลัก
- **SQLAlchemy** - ORM สำหรับฐานข้อมูล
- **OpenAI GPT-4o-mini** - AI วิเคราะห์ข้อมูล
- **aiogram 3.x** - Telegram Bot Framework
- **APScheduler** - ระบบตารางเวลา
- **SQLite/PostgreSQL** - ฐานข้อมูล

## ⏰ ตารางเวลาการทำงานเริ่มต้น

- **ทุก 15 นาที** - รวบรวมข่าวใหม่จากแหล่งข้อมูล
- **ทุก 20 นาที** - ประมวลผลและวิเคราะห์บทความด้วย AI
- **08:00 น.** - ส่งรายงานประจำเช้า
- **12:00 น.** - ส่งรายงานกลางวัน
- **18:00 น.** - ส่งรายงานประจำเย็น

## 🔒 ความปลอดภัย

- เก็บ Secrets ใน Environment Variables เท่านั้น
- จำกัดสิทธิ์ผู้ใช้ Telegram
- มีระบบป้องกันการแจ้งเตือนซ้ำ
- ตรวจสอบข้อมูลนำเข้าทุกครั้ง

## 📝 หมายเหตุ

ระบบนี้ออกแบบมาสำหรับการเฝ้าดูข้อมูลและวิเคราะห์เหตุการณ์แบบอัตโนมัติ โปรดใช้งานอย่างมีความรับผิดชอบและเคารพกฎหมายเกี่ยวกับการเข้าถึงข้อมูลสาธารณะ