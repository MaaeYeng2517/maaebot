# OpenWeight: สถาปัตยกรรมระบบ

## เป้าหมายและขอบเขต

OpenWeight เป็นเว็บแอปสำหรับผู้ใช้บันทึกน้ำหนัก ติดตามแนวโน้ม และตั้งเป้าหมายส่วนตัว สถาปัตยกรรมเป้าหมายใช้ **modular monolith**: frontend และ backend แยก deploy ได้ แต่ backend ยังเป็นบริการเดียว แบ่งโค้ดตามความรับผิดชอบ ไม่เพิ่ม microservices จนกว่าจะมีความจำเป็นจริง

## ภาพรวม

```mermaid
flowchart LR
    U[ผู้ใช้] -->|HTTPS| FE[React + TypeScript<br/>Web Frontend]
    FE -->|JSON API + Bearer token| API[Express API<br/>Auth · Weight Records · Goals]
    API --> AUTH[Authentication module]
    API --> WEIGHT[Weight Records module]
    API --> GOALS[Goals module]
    AUTH --> DB[(Database)]
    WEIGHT --> DB
    GOALS --> DB
```

Frontend รับผิดชอบการแสดงผลและสถานะหน้าจอ Backend ตรวจข้อมูล ยืนยันตัวตน และบังคับสิทธิ์ ส่วนฐานข้อมูลเก็บข้อมูลผู้ใช้และข้อมูลสุขภาพของแต่ละบัญชี

## องค์ประกอบ

| องค์ประกอบ | หน้าที่ | เทคโนโลยี/แนวทาง |
|---|---|---|
| Web Frontend | Login, Register, Dashboard, ฟอร์มบันทึก, กราฟ และประวัติ | React, TypeScript, Vite |
| API | HTTP endpoints, validation, authentication และ orchestration | Express บน Node.js |
| Auth module | สมัคร/เข้าสู่ระบบ, hash รหัสผ่าน, ออกและตรวจ token | bcrypt และ JWT หรือ session ที่มีอายุจำกัด |
| Weight Records module | เพิ่ม อ่าน และลบรายการน้ำหนัก | ตรวจ input และจำกัดข้อมูลด้วย `user_id` |
| Goals module | ตั้งเป้าหมายและอ่านเป้าหมายล่าสุด | เก็บประวัติเป้าหมายและสถานะ active |
| Database | เก็บ users, weight records และ goals | SQLite สำหรับ local/single instance; PostgreSQL เมื่อ deploy หลาย instance |

## โครงสร้าง backend ที่แนะนำ

```text
openweight/
├── frontend/
│   └── src/
│       ├── app/             # router และ auth state
│       ├── pages/           # Login, Register, Dashboard
│       ├── components/      # form, card, chart, layout
│       ├── services/        # client สำหรับเรียก API
│       └── types/           # DTO และ frontend models
├── src/
│   ├── app.js               # ตั้ง Express, middleware และ routes
│   ├── config/              # env และค่าการเชื่อมต่อ
│   ├── db/                  # connection และ migrations
│   ├── middleware/          # auth, error handling
│   └── modules/
│       ├── auth/            # routes, service, repository
│       ├── records/         # routes, service, repository
│       └── goals/           # routes, service, repository
├── server.js                # entry point
└── ARCHITECTURE.md
```

โครงสร้างนี้เป็นเป้าหมายสำหรับการแยกโค้ดจาก `server.js` ปัจจุบัน ไม่จำเป็นต้องย้ายทุกไฟล์พร้อมกัน

## ข้อมูลหลัก

```mermaid
erDiagram
    USERS ||--o{ WEIGHT_RECORDS : owns
    USERS ||--o{ WEIGHT_GOALS : owns
    USERS {
        int id PK
        string username UK
        string email UK
        string password_hash
        datetime created_at
    }
    WEIGHT_RECORDS {
        int id PK
        int user_id FK
        decimal weight
        date recorded_on
        string notes
        datetime created_at
    }
    WEIGHT_GOALS {
        int id PK
        int user_id FK
        decimal start_weight
        decimal target_weight
        date start_date
        date target_date
        boolean is_active
        datetime created_at
    }
```

ข้อกำหนดสำคัญ:

- ทุก record และ goal ต้องมี foreign key ไปยังเจ้าของ
- ทุก query ที่อ่าน แก้ หรือลบข้อมูลต้องกรองด้วย `user_id` จาก token ฝั่ง server
- ควรมี unique constraint สำหรับ username/email และ index ที่ `(user_id, recorded_on)`
- กำหนดน้ำหนักเป็นค่าบวกและวันที่เป็นรูปแบบที่ถูกต้องก่อนบันทึก
- ตั้งเป้าหมายใหม่ให้ปิดสถานะ active ของเป้าหมายก่อนหน้าภายใน transaction

## API ที่ frontend ใช้

ใช้ prefix `/api/v1` และ JSON เป็นรูปแบบข้อมูลหลัก

| Method | Endpoint | สิทธิ์ | ผลลัพธ์ |
|---|---|---|---|
| POST | `/auth/register` | สาธารณะ | สร้างบัญชีและคืน access token กับ user profile |
| POST | `/auth/login` | สาธารณะ | ตรวจข้อมูลเข้าสู่ระบบและคืน access token |
| GET | `/auth/me` | ต้องเข้าสู่ระบบ | คืน profile ของบัญชีปัจจุบัน |
| GET | `/weight/records?limit=30` | ต้องเข้าสู่ระบบ | คืนรายการของผู้ใช้ เรียงวันที่ล่าสุดก่อน |
| POST | `/weight/records` | ต้องเข้าสู่ระบบ | เพิ่ม `{ weight, date, notes }` |
| DELETE | `/weight/records/:id` | ต้องเข้าสู่ระบบ | ลบรายการของผู้ใช้ปัจจุบัน |
| GET | `/weight/goals` | ต้องเข้าสู่ระบบ | คืนรายการเป้าหมายของผู้ใช้ |
| POST | `/weight/goals` | ต้องเข้าสู่ระบบ | สร้างเป้าหมายใหม่และตั้งเป็น active |
| GET | `/health` | สาธารณะ | ตรวจว่า API พร้อมให้บริการ |

API ควรคืน status code ที่สื่อความหมาย (`400` ข้อมูลไม่ถูกต้อง, `401` ไม่มี/หมดอายุ token, `404` ไม่พบข้อมูลของผู้ใช้, `500` ข้อผิดพลาดภายใน) และใช้รูป error รูปแบบเดียวกัน

## ลำดับการทำงาน

### เข้าสู่ระบบ

```mermaid
sequenceDiagram
    actor User as ผู้ใช้
    participant FE as Frontend
    participant API as Express API
    participant DB as Database
    User->>FE: กรอกอีเมลและรหัสผ่าน
    FE->>API: POST /api/v1/auth/login
    API->>DB: ค้นหาผู้ใช้ด้วยอีเมล
    DB-->>API: password hash และ profile
    API->>API: เปรียบเทียบรหัสผ่านและออก token
    API-->>FE: token และ profile
    FE->>FE: เก็บ token และเปิด Dashboard
```

### บันทึกน้ำหนัก

Frontend ส่ง token ใน `Authorization: Bearer <token>`. Middleware ตรวจ token แล้วส่ง `user_id` ที่เชื่อถือได้ให้ service; service ตรวจข้อมูลและบันทึก record โดยใช้ `user_id` นี้ ไม่รับ owner id จาก request body

## การตั้งค่าและการ deploy

- Frontend dev server: Vite (ปกติพอร์ต `5173`)
- Backend: พอร์ตจาก `PORT` (ปัจจุบันค่าเริ่มต้น `3002`)
- Frontend ใช้ `VITE_API_BASE_URL` เป็น base URL แทนการเขียน host ซ้ำในแต่ละหน้า
- Backend อ่าน `JWT_SECRET`, `DATABASE_PATH`, `PORT` และ CORS origins จาก environment; ห้ามเก็บ secret ใน source control
- Production ควรใช้ HTTPS, จำกัด CORS เป็น domain ของ frontend, ปิด debug และสำรองฐานข้อมูล
- หากใช้หลาย backend instances หรือมีการ deploy แยกเครื่อง ให้ย้ายจาก SQLite ไป PostgreSQL และใช้ migration ที่ตรวจสอบย้อนหลังได้

## สถานะระบบเดิมและลำดับปรับปรุง

| ลำดับ | งาน | เหตุผล |
|---|---|---|
| 1 | ย้าย URL API ไป environment config และตั้ง CORS origins | ลดการผูกกับ localhost และแยก dev/production |
| 2 | ย้าย JWT secret และค่าเริ่มต้นอื่นไป environment | ป้องกัน secret อยู่ใน source code |
| 3 | แยก route, validation, service และ database access ตาม module | ทำให้แก้และตรวจแต่ละส่วนได้ง่าย |
| 4 | เพิ่ม validation/error handling และ migration | ป้องกันข้อมูลผิดรูปและ schema drift |
| 5 | เพิ่ม `/auth/me` และตรวจ token จาก API ตอนเปิดแอป | สถานะ login ใน localStorage อย่างเดียวไม่ได้ยืนยันตัวตน |
| 6 | เพิ่ม pagination และ index เมื่อข้อมูลโตขึ้น | ควบคุมเวลา query และปริมาณข้อมูลที่ส่ง |
| 7 | ย้ายไป PostgreSQL เมื่อมีหลาย instance/การใช้งานจริงจัง | รองรับ concurrent writes และ deployment ที่ขยายได้ |

## ขอบเขตที่ยังไม่รวม

สถาปัตยกรรมนี้ครอบคลุมเฉพาะ OpenWeight ไม่รวม AI Intelligence Platform, Telegram, nutrition/activity tracking หรือการวินิจฉัยสุขภาพ ซึ่งควรเป็นขอบเขตใหม่ที่ต้องกำหนดข้อมูลและ API เพิ่มเติมก่อนเชื่อมเข้าระบบ
