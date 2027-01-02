# MaaeBot: แพลตฟอร์มแยกบริการตามหน้าที่

ระบบแบ่ง backend ตามขอบเขตงาน และใช้ Dashboard กลางเป็นจุดดูสถานะ/สั่ง lifecycle ของบริการใน Docker Compose

สถาปัตยกรรมเป้าหมายแบบแยกทุก process และแผนย้ายจากโค้ดเดิมอยู่ที่ [SERVICE_ARCHITECTURE.md](SERVICE_ARCHITECTURE.md)

## สถาปัตยกรรม

```mermaid
flowchart TB
    OP[ผู้ดูแลระบบ] --> UI[React Control Dashboard]
    UI -->|token + status/actions| CP[Local Control Plane :8100]
    CP -->|allowlisted Docker Compose commands| DOCKER[Docker Engine]

    DOCKER --> OW[OpenWeight API :3002]
    DOCKER --> B[Server B · Intelligence Data :8000]
    DOCKER --> A[Server A · AI Agent :8001]
    B --> PG[(PostgreSQL)]
    B --> RD[(Redis)]
    A -->|article/search API| B

    OW --> OWDB[(SQLite volume)]
```

## บริการ

| บริการ | หน้าที่ | พอร์ต | ควบคุมจาก Dashboard |
|---|---|---:|---|
| OpenWeight API | บัญชีผู้ใช้ บันทึกน้ำหนัก และเป้าหมาย | 3002 | เริ่ม / หยุด / รีสตาร์ต / health |
| Server B · Intelligence Data | collectors, processing, article/search/alert API | 8000 | เริ่ม / หยุด / รีสตาร์ต / health |
| Server A · AI Agent | orchestration และ agent งานข่าว เศรษฐกิจ เทคโนโลยี และวิเคราะห์ | 8001 | เริ่ม / หยุด / รีสตาร์ต / health |
| PostgreSQL, Redis | dependency ของ Intelligence Data | 5432, 6379 | Compose เริ่มพร้อม Server B |
| Control Plane | API บน host ที่อนุญาตคำสั่ง Compose เฉพาะ service ที่กำหนด | 8100 | เป็นผู้รับคำสั่งจาก Dashboard |
| Dashboard | ดูสถานะและเรียก action ของ service | 5173 | หน้าหลักสำหรับผู้ดูแล |

Agent เฉพาะทางเป็นโมดูลภายใน Server A ในระยะนี้ ไม่ได้รันเป็น container แยก เพราะยังไม่มีเหตุผลให้แยก process และ lifecycle ของแต่ละ agent

## เปิดระบบในเครื่องพัฒนา

### 1. เปิด Control Plane บน host

ต้องมี Docker Engine/Desktop, Docker Compose และ Node.js 20 ขึ้นไป

ตั้งค่าตัวแปรของ Compose ก่อนสั่ง start service:

```bash
cd ai-intelligence-platform/deployment
cp .env.example .env
```

แก้ค่า password และ `OPENWEIGHT_JWT_SECRET` ใน `deployment/.env` แล้วเปิด Control Plane:

```bash
cd ../control-plane
cp .env.example .env
```

ตั้ง `CONTROL_PLANE_TOKEN` ใน `.env` ให้เป็นค่าสุ่มยาว แล้วติดตั้งและเริ่ม control plane:

```bash
npm install
npm start
```

Control Plane bind ที่ `127.0.0.1:8100` และรับคำสั่งเฉพาะ `openweight`, `server-a`, `server-b` โดยเรียก Docker CLI ด้วย argument แบบ allowlist ไม่รับคำสั่ง shell จาก request

### 2. เปิด Dashboard ใน terminal อีกหน้าต่าง

```bash
cd ai-intelligence-platform/dashboard
cp .env.example .env
npm install
npm run dev
```

เปิด URL ที่ Vite แสดง (ค่าเริ่มต้น `http://localhost:5173`) ไปหน้า **Servers** แล้วกรอก control token จาก control-plane `.env`

### 3. สั่งเริ่มบริการ

กด **เริ่ม** บนการ์ดบริการ Dashboard จะสั่ง Control Plane ซึ่งเรียก `docker compose up -d <service>` จาก `deployment/docker-compose.yml` โดย Server B จะพา PostgreSQL และ Redis เริ่มตาม dependency ส่วน Server A รอ Server B ตาม compose dependency

## การตั้งค่า

- Control Plane: `PORT`, `HOST`, `CONTROL_PLANE_TOKEN`, `DASHBOARD_ORIGIN` ใน `control-plane/.env`
- Dashboard: `VITE_CONTROL_PLANE_URL` ใน `dashboard/.env` หรือปรับที่หน้า Settings
- OpenWeight: `OPENWEIGHT_JWT_SECRET` และ `OPENWEIGHT_CORS_ORIGINS` ใน environment ของ Compose
- API ของ Server A/B ยังตั้งค่าใน `.env` ของแต่ละ server ตาม `app/config.py`

## ขอบเขตความปลอดภัย

Control Plane มีอำนาจสั่ง Docker บน host จึง bind เฉพาะ loopback เป็นค่าเริ่มต้น ใช้ access token และเปิด CORS ให้ origin ของ Dashboard เท่านั้น อย่าเปิดพอร์ต Control Plane สู่เครือข่ายสาธารณะโดยตรง หากต้องใช้ข้ามเครื่อง ให้เพิ่ม reverse proxy, HTTPS และ authentication สำหรับผู้ดูแลก่อน

## สถานะส่วนประกอบ

- Compose แยก service หลักตามหน้าที่และ Dashboard มีปุ่มควบคุมผ่าน Control Plane
- Control Plane ตรวจสถานะด้วย health endpoints; ต้องมี Docker ทำงานและรัน Control Plane บน host ก่อนใช้ปุ่ม
- Server B มี API และ pipeline modules แต่การเริ่ม scheduler และการ persist ผล collector ยังเป็นงานพัฒนาต่อ
- Server A มี agent/orchestrator modules แต่ยังต้องเพิ่ม API endpoint ที่เรียก orchestration จริง
- shared-contracts ยังเป็นเอกสารเริ่มต้น ควรเพิ่ม schema ของ API เมื่อเชื่อม Server A/B ให้ครบ
