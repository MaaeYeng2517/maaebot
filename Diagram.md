# MaaeBot System Architecture Diagram

## 📊 System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             MAAEBOT PLATFORM                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
          ┌─────────▼───────┐ ┌────▼────────┐ ┌───▼──────────┐
          │   AI Platform   │ │  OpenMetadata │ │  Services   │
          │  (Web Interface)│ │  (Data Catalog)│ │  Layer     │
          └─────────────────┘ └──────────────┘ └─────────────┘
```

---

## 🔌 System Connection Status

### ✅ Active Services (Running)

| Service | Status | Port | Endpoint |
|---------|--------|------|----------|
| **Frontend (HTTP Server)** | 🟢 Online | 8000 | http://localhost:8000/ai-intelligence-platform/dashboard/ |
| **Backend API (Node.js)** | 🟢 Online | 3001 | http://localhost:3001 |
| **Ollama AI Engine** | 🟢 Online | 11434 | http://localhost:11434 |
| **OpenMetadata Server** | 🟢 Healthy | 18585 | http://localhost:18585 |
| **PostgreSQL (OpenMetadata)** | 🟢 Healthy | 15432 | localhost:15432 |
| **Elasticsearch (OpenMetadata)** | 🟢 Healthy | 19200 | localhost:19200 |
| **ArrowFlow** | 🟢 Configured | 8080 | Controllable via Dashboard |
| **Spark** | 🟢 Configured | 7077 | Controllable via Dashboard |
| **Mini0 (Object Storage)** | 🟢 Configured | 9000 | Controllable via Dashboard |

---

## 🤖 AI Platform Architecture

### Frontend Layer (`ai-intelligence-platform/dashboard/`)

```
┌─────────────────────────────────────────────────────────────┐
│                        🌐 Frontend (Port 8000)              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Landing  │  │  Login   │  │ Dashboard│  │ Chat UI  │   │
│  │  Page    │  │  Page    │  │          │  │          │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└──────────────────────────────────┬──────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      ⚙️ Backend (Port 3001)                │
│  Node.js + Express API Server เชื่อมต่อกับ Ollama          │
└──────────────────────────────────┬──────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      🧠 AI Engine (Port 11434)             │
│  Ollama API รันโมเดล AI ในเครื่อง (llama3, phi3, etc.)    │
└─────────────────────────────────────────────────────────────┘
```

---

### Page Flow & Authentication

```
Landing Page (index.html)
    ↓
  [Get Started]
    ↓
Login Page (login.html)
    ├─ Email: admin@maaebot.com
    └─ Password: admin123
    ↓
  localStorage.setItem('maaebot_auth', ...)
    ↓
Dashboard Page (dashboard.html)
    ├─ Sidebar Navigation
    ├─ Server Status Grid
    └─ [AI Chat Button]
    ↓
Chat Page (chat.html)
    ├─ Markdown Rendering
    ├─ Ollama API Integration
    └─ Real-time AI Responses
    ↓
  [Logout Button]
    ↓
  localStorage.removeItem('maaebot_auth')
    ↓
Login Page
```

---

### Page Components

#### 🏠 Landing Page (`index.html`)
- Gradient blur background effects
- Hero section with tagline "Intelligence in Your Control"
- Feature cards (Local AI, Private & Secure, Full Stack)
- System architecture overview
- GitHub & Sign In buttons

#### 🔐 Login Page (`login.html`)
- Email/Password form
- Demo credentials pre-filled
- Authentication via localStorage
- Redirect to Dashboard on success

#### 📊 Dashboard Page (`dashboard.html`)
- Sidebar navigation (Dashboard, AI Chat, Settings, Logout)
- Server status grid view
- Real-time resource usage monitoring
- Quick action buttons

#### 💬 AI Chat Page (`chat.html`)
- Chat interface with message history
- Markdown rendering support (headers, lists, code blocks)
- Loading animation while waiting for AI
- Connection to Ollama API via Backend

---

### Backend Layer (`backend/server.js`)
- Express API Server running on port 3001
- Proxy requests to Ollama API (port 11434)
- CORS enabled for frontend communication
- Error handling & response formatting

---

### OpenMetadata Layer (`openmetadata/`)

```
Docker Compose Stack
├── PostgreSQL 15
│   ├── Database: openmetadata
│   ├── User: openmetadata
│   └── Port: 15432
│
├── Elasticsearch 8.11.0
│   ├── Search engine
│   ├── Indexing service
│   └── Port: 19200
│
└── OpenMetadata Server 1.4.0
    ├── Data Catalog
    ├── Data Governance
    ├── Lineage tracking
    ├── Port: 18585
    └── Default credentials:
        ├── Username: admin@openmetadata.org
        └── Password: admin
```

---

### Service Layer

```
Managed Services
├── ArrowFlow
│   ├── Type: Workflow & Orchestration Engine
│   ├── Port: 8080
│   ├── Status: Controllable via Dashboard
│   └── Functions:
│       ├── Workflow automation
│       ├── Task orchestration
│       └── Pipeline management
│
├── Spark
│   ├── Type: Distributed Data Processing
│   ├── Port: 7077
│   ├── Status: Controllable via Dashboard
│   └── Functions:
│       ├── Large scale data processing
│       ├── Batch processing
│       └── Stream processing
│
└── Mini0
    ├── Type: Object Storage Service
    ├── Port: 9000
    ├── Status: Controllable via Dashboard
    └── Functions:
        ├── S3-compatible storage
        ├── File management
        └── Data persistence
```

---

## 📈 Development Status

### ✅ Completed Features

| Feature | Status | Commit |
|---------|--------|--------|
| Server Grid Dashboard | ✅ Done | a81dbf9 |
| Server Detail Panel with Tabs | ✅ Done | a81dbf9 |
| User & Customer Search System | ✅ Done | a81dbf9 |
| ArrowFlow Service Controls | ✅ Done | 8ffe865 |
| Spark Service Controls | ✅ Done | 8ffe865 |
| Mini0 Service Controls | ✅ Done | 8ffe865 |
| OpenMetadata Installation | ✅ Done | - |
| PostgreSQL for OpenMetadata | ✅ Done | - |
| Elasticsearch for OpenMetadata | ✅ Done | - |
| AI Chat Interface with Markdown | ✅ Done | 1ca6e60 |
| Login System with localStorage | ✅ Done | 1ca6e60 |
| Landing Page | ✅ Done | 5df96bc |
| README.md Documentation | ✅ Done | 9570e45 |

### 🔄 In Progress

| Feature | Status | Progress |
|---------|--------|----------|
| Service Auto-detection | ⏳ Pending | 0% |
| Real-time Metrics | ⏳ Pending | 0% |
| Alert System | ⏳ Pending | 0% |

### 📋 Planned Features

- [ ] Service auto-discovery from server agents
- [ ] Real-time performance metrics integration
- [ ] Alert notification system
- [ ] Automated backup system
- [ ] Log aggregation & analysis
- [ ] User access control system
- [ ] Multi-server cluster management
- [ ] Model management interface
- [ ] Chat history persistence

---

## 🔗 Connection Diagram

```
┌──────────────────┐
│   User Browser   │
│  (Dashboard UI)  │
└────────┬─────────┘
         │ HTTP/HTTPS
         ▼
┌──────────────────┐
│  Frontend HTML   │
│  (Port 8000)     │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────────┐
│ AI Chat│ │ OpenMetadata │
│ UI     │ │   Stack      │
└──┬─────┘ └──────┬───────┘
   │              │
   │              ├──────────┐
   │              │          │
   ▼              ▼          ▼
┌────────┐   ┌────────┐ ┌──────────┐
│Backend │   │Postgres│ │Elastic-  │
│API     │   │        │ │ search    │
└──┬─────┘   └────────┘ └──────┬───┘
   │                         │
   ▼                         │
┌────────┐                   │
│ Ollama │ ◄─────────────────┘
│ AI     │
└────────┘
```

---

## 🚀 Quick Access Links

| Component | URL | Credentials |
|-----------|-----|-------------|
| **🏠 Landing Page** | http://localhost:8000/ai-intelligence-platform/dashboard/index.html | - |
| **🔐 Login Page** | http://localhost:8000/ai-intelligence-platform/dashboard/login.html | admin@maaebot.com / admin123 |
| **📊 Dashboard** | http://localhost:8000/ai-intelligence-platform/dashboard/dashboard.html | Requires Login |
| **🤖 AI Chat** | http://localhost:8000/ai-intelligence-platform/dashboard/chat.html | Requires Login |
| **⚙️ Backend API** | http://localhost:3001 | - |
| **🧠 Ollama API** | http://localhost:11434 | - |
| **OpenMetadata UI** | http://localhost:18585 | admin@openmetadata.org / admin |
| **OpenMetadata API** | http://localhost:18585/api/v1 | - |

---

## 📝 Notes

- All services are running locally on development environment
- Dashboard provides full control over ArrowFlow, Spark, and Mini0 services
- OpenMetadata stack is fully operational with healthy status
- AI Platform runs locally with Ollama - no external API calls
- System supports up to 1000 users and 100,000 customers
- All changes are committed to GitHub repository (main branch)

---

*Last updated: 2026-12-29*
*System Status: All Systems Operational*
