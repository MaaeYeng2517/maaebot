# สถาปัตยกรรมแยก process ตามกระบวนการ

## เป้าหมาย

แยกแต่ละกระบวนการเป็น service/container ที่ deploy, health check, scale และ restart ได้อิสระ ใช้ PostgreSQL เป็นแหล่งข้อมูลถาวร ใช้ Redis เป็น queue/cache และใช้ Dashboard เป็น control center ผ่าน Control Plane ที่รับเฉพาะคำสั่ง allowlist

## ภาพรวมเป้าหมาย

```mermaid
flowchart TB
    OPS[ผู้ดูแล] --> DASH[Operations Dashboard]
    DASH --> CP[Control Plane บน host]
    CP --> DOCKER[Docker Compose / Docker Engine]

    USER[ผู้ใช้ OpenWeight] --> OW_WEB[OpenWeight Web]
    OW_WEB --> OW_API[OpenWeight API]
    OW_API --> OW_DB[(SQLite volume หรือ PostgreSQL)]

    SCHED[Ingestion Scheduler] -->|ingest jobs| Q[(Redis queues)]
    Q --> COL[Collector Workers]
    COL -->|raw article jobs| Q
    Q --> PROC[Processing Workers]
    PROC -->|normalized, classified, summarized| PG[(PostgreSQL)]

    DASH -->|read| INT_API[Intelligence API]
    INT_API --> PG
    INT_API --> Q

    DASH -->|submit analysis job| AGENT_API[Agent API]
    AGENT_API -->|analysis jobs| Q
    Q --> AGENT_WORKER[Agent Workers]
    AGENT_WORKER --> INT_API
    AGENT_WORKER --> PG

    PG -->|notification outbox| Q
    Q --> NOTIFY[Notification Worker]
    NOTIFY --> TG[Telegram]
```

Dashboard เป็นส่วนควบคุม ไม่เป็น worker ของงานข่าว/AI ส่วน Control Plane ทำงานบน host เพื่อเรียก Docker CLI โดยไม่ต้อง mount Docker socket เข้า container

## Runtime service inventory

| ID | Process/Service | งานเดียวที่รับผิดชอบ | ตัวรับ/ตัวส่ง | สถานะโค้ดปัจจุบัน |
|---|---|---|---|---|
| `ops-dashboard` | Operations Dashboard | แสดงสถานะและสั่ง lifecycle service | Control Plane API | มีหน้า Dashboard, Servers, AI Platform และ Settings |
| `control-plane` | Control Plane | allowlist start/stop/restart และอ่านสถานะ container | Docker Compose CLI | มีแล้ว; ปัจจุบันจัดการ OpenWeight, Server A, Server B |
| `openweight-web` | OpenWeight Web | UI บันทึกน้ำหนัก | OpenWeight API | มี React/Vite แต่ยังไม่อยู่ใน AI Compose |
| `openweight-api` | OpenWeight API | auth, weight records, goals | SQLite เดิม/API JSON | มี Express API แยกโมดูลและ Dockerfile |
| `ingestion-scheduler` | Ingestion Scheduler | กำหนดเวลาและ enqueue งานดึงข้อมูล | Redis queue | มี `JobManager` loop ใน Server B แต่ยังไม่แยก process/เริ่มจาก lifecycle |
| `collector-worker` | Collector Worker | อ่าน RSS/news/economy sources แล้วส่ง raw item เข้า queue | Redis queue | มี collector classes; ยังไม่มี worker consumer และ queue contract |
| `processing-worker` | Processing Worker | normalize, deduplicate, classify, summarize และ persist | Redis + PostgreSQL | มี processor classes ใน Server B; ยังไม่ persist ผ่าน worker process |
| `intelligence-api` | Intelligence API | read/search articles, alerts และ health | PostgreSQL; enqueue jobs | มี routes ใน Server B; ปัจจุบัน API กับโค้ด pipeline อยู่ repo/service เดียว |
| `agent-api` | Agent API | validate request และ enqueue งานวิเคราะห์ | Redis queue | Server A มี FastAPI health แต่ยังไม่มี task endpoint |
| `agent-worker` | Agent Worker | consume งานวิเคราะห์และเรียก agent เฉพาะทาง | Redis, Intelligence API, PostgreSQL | มี Master/Research/Analyst classes; ยังไม่แยก worker หรือรับงานจาก queue |
| `notification-worker` | Notification Worker | consume notification outbox แล้วส่ง Telegram | Redis + Telegram API | มี Telegram sender/bot code; ยังไม่แยก lifecycle และ queue consumer |
| `postgres` | PostgreSQL | เก็บ articles, analysis, alerts และ metadata | DB connections | มีใน Compose |
| `redis` | Redis | queue สำหรับงานเบื้องหลังและ cache | Redis protocol | มีใน Compose; ยังไม่มี queue contract ในโค้ด |

OpenWeight ใช้ SQLite ได้สำหรับ local/single instance; ถ้าต้องการหลาย replica ให้ย้ายข้อมูลไป PostgreSQL และกำหนด tenant/ownership ให้ชัดก่อน

## ขอบเขตและสัญญาระหว่าง process

1. **Scheduler → Collector**: ส่ง `ingest.requested` พร้อม source IDs, time window และ correlation ID
2. **Collector → Processor**: ส่ง `article.raw` ที่มี URL, source, title, content, published time และ collected time
3. **Processor → PostgreSQL**: upsert article ด้วย canonical URL/hash เพื่อกันข้อมูลซ้ำ; ส่ง `article.processed` หลัง commit
4. **Dashboard → Intelligence API**: ใช้ REST สำหรับค้น/อ่าน/แจ้งเตือน ไม่อ่านฐานข้อมูลโดยตรง
5. **Dashboard/ผู้เรียก → Agent API → Agent Worker**: API คืน `job_id` และ worker เขียนสถานะ/ผลลัพธ์เพื่อให้ API อ่านกลับ
6. **Processor/Agent → Notification Worker**: เขียน notification outbox event; worker ส่ง Telegram และ mark delivered/retry

ทุก event ควรมี `event_id`, `correlation_id`, `created_at`, `schema_version` และ payload ที่ versioned ใน `shared-contracts/`

## Control Plane และ Dashboard

- Control Plane bind ที่ `127.0.0.1:8100` เป็นค่าเริ่มต้น ตรวจ Bearer token และรับเฉพาะ service ID/action ที่กำหนด
- Dashboard ใช้ `GET /api/services` และ `POST /api/services/:id/{start|stop|restart}`
- service API ใช้ HTTP health endpoint; worker/queue service ต้องมี Docker healthcheck หรือ Control Plane ต้องอ่าน `docker compose ps` state เพิ่ม
- ห้ามรับ command, compose service name หรือ shell arguments จาก client โดยตรง
- การหยุด service ต้องไม่ลบ volume; คำสั่งลบ data/volume ไม่อยู่ใน dashboard
- dependency เช่น PostgreSQL/Redis เริ่มตาม `depends_on` เมื่อ start service ที่ต้องใช้ แต่แสดง dependency health แยกบน Dashboard

## แนวทาง deploy และ scale

- ทุก process มี image/command, environment, health check, resource limits และ restart policy ของตัวเอง
- scale `collector-worker`, `processing-worker`, `agent-worker` แยกตาม backlog/CPU; API scale ตาม request rate
- ใช้ Redis consumer group/queue semantics ที่ตกลงไว้ และทำ handler ให้ idempotent เพื่อรองรับ retry
- secrets อยู่ใน environment/secret store ไม่ commit `.env`
- Dashboard บอก container state และ application health แยกกัน ไม่ใช้ค่า uptime/version ที่ hard-code

## ลำดับแยกจากโค้ดเดิม

| เฟส | งาน | ผลที่ได้ |
|---|---|---|
| 1 | แยก server B API ให้เป็น `intelligence-api` และทำ health/readiness จริง | API ตรวจ PostgreSQL/Redis ได้ |
| 2 | เพิ่ม shared event schema และ Redis queue abstraction | process ส่งงานกันได้โดยไม่ import code ข้าม service |
| 3 | ย้าย collector loop ไป `ingestion-scheduler` และ `collector-worker` | ดึงแหล่งข้อมูลโดยไม่ผูกกับ API process |
| 4 | ย้าย normalize/dedupe/classify/summarize ไป `processing-worker` และ persist/upsert | ข่าวที่ประมวลผลแล้วอ่านจาก API ได้ |
| 5 | เพิ่ม `agent-api` job endpoint และ `agent-worker` consumer | สั่งงาน/ดูผล/ retry ได้ผ่าน API |
| 6 | ย้าย Telegram delivery ไป `notification-worker` พร้อม outbox/retry | การส่งแจ้งเตือนไม่บล็อก API/worker หลัก |
| 7 | เพิ่มแต่ละ process ใน Compose และ Control Plane registry | ควบคุม service ครบจาก Dashboard |
| 8 | แยก OpenWeight Web และเชื่อม deployment config | UI และ API ปล่อย/ขยายแยกกันได้ |

## ข้อจำกัดปัจจุบัน

ตอนนี้มีการแยก container สำหรับ OpenWeight API, Server B และ Server A แล้ว และ Dashboard ควบคุมสาม service นี้ได้ แต่ collector, processor, scheduler, agent worker และ notification worker ยังเป็นโค้ด/แนวคิดใน process เดิม ไม่ควรแสดงว่าเป็น service ที่รันและควบคุมได้จนกว่าจะมี entrypoint, queue contract, healthcheck และ Compose service จริง
