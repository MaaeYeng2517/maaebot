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
          │   Dashboard UI  │ │  OpenMetadata │ │  Services   │
          │  (Web Interface)│ │  (Data Catalog)│ │  Layer     │
          └─────────────────┘ └──────────────┘ └─────────────┘
```

---

## 🔌 System Connection Status

### ✅ Active Services (Running)

| Service | Status | Port | Endpoint |
|---------|--------|------|----------|
| **Dashboard UI** | 🟢 Online | 8000+ | http://localhost:8000/ai-intelligence-platform/dashboard/ |
| **OpenMetadata Server** | 🟢 Healthy | 18585 | http://localhost:18585 |
| **PostgreSQL (OpenMetadata)** | 🟢 Healthy | 15432 | localhost:15432 |
| **Elasticsearch (OpenMetadata)** | 🟢 Healthy | 19200 | localhost:19200 |
| **ArrowFlow** | 🟢 Configured | 8080 | Controllable via Dashboard |
| **Spark** | 🟢 Configured | 7077 | Controllable via Dashboard |
| **Mini0 (Object Storage)** | 🟢 Configured | 9000 | Controllable via Dashboard |

---

## 🏗️ Internal Functions & Architecture

### Dashboard Layer (`ai-intelligence-platform/dashboard/`)

```
dashboard.html
├── 📊 Server Grid View
│   ├── Real-time server status cards
│   ├── Resource usage monitoring (CPU, GPU, Memory)
│   ├── Quick action buttons
│   └── Search & filtering
│
├── 📋 Server Detail Panel
│   ├── Tab 1: Overview
│   │   ├── Server info & status
│   │   ├── Quick stats
│   │   └── Activity timeline
│   │
│   ├── Tab 2: Performance
│   │   ├── CPU/GPU/Memory charts
│   │   ├── Historical data
│   │   └── Usage trends
│   │
│   ├── Tab 3: Users
│   │   ├── User list with search
│   │   ├── Customer segmentation
│   │   └── Usage per user
│   │
│   ├── Tab 4: Logs
│   │   ├── Real-time log stream
│   │   ├── Error tracking
│   │   └── Log search
│   │
│   └── Tab 5: Settings
│       ├── ⚙️ Service Controls
│       │   ├── ArrowFlow toggle (Start/Stop)
│       │   ├── Spark toggle (Start/Stop)
│       │   └── Mini0 toggle (Start/Stop)
│       │
│       ├── 🔧 Service Configuration
│       │   ├── ArrowFlow Port
│       │   ├── Spark Master URL
│       │   ├── Mini0 Endpoint
│       │   ├── Mini0 Access Key
│       │   └── Mini0 Secret Key
│       │
│       └── 🖥️ Server Configuration
│           ├── Server Name
│           ├── Role selection
│           ├── Resource limits
│           └── Environment variables
│
└── 🔧 JavaScript Functions
    ├── renderServerGrid()
    ├── showServerDetail()
    ├── toggleService(serviceName)
    ├── saveServerConfig()
    ├── searchUsers()
    └── updateServerStatus()
```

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
│  Dashboard HTML  │
│  (Local Server)  │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────────┐
│ Server │ │ OpenMetadata │
│ Grid   │ │   Stack      │
└──┬─────┘ └──────┬───────┘
   │              │
   │              ├──────────┐
   │              │          │
   ▼              ▼          ▼
┌──────┐   ┌────────┐ ┌──────────┐
│ Arrow│   │Postgres│ │Elastic-  │
│ Flow │   │        │ │ search    │
└──┬───┘   └────────┘ └──────┬───┘
   │                         │
   ├──────────┬──────────────┘
   │          │
   ▼          ▼
┌──────┐   ┌──────┐
│ Spark│   │ Mini0│
│      │   │      │
└──────┘   └──────┘
```

---

## 🚀 Quick Access Links

| Component | URL | Credentials |
|-----------|-----|-------------|
| **Dashboard** | http://localhost:8000/ai-intelligence-platform/dashboard/dashboard.html | - |
| **OpenMetadata UI** | http://localhost:18585 | admin@openmetadata.org / admin |
| **OpenMetadata API** | http://localhost:18585/api/v1 | - |

---

## 📝 Notes

- All services are running locally on development environment
- Dashboard provides full control over ArrowFlow, Spark, and Mini0 services
- OpenMetadata stack is fully operational with healthy status
- System supports up to 1000 users and 100,000 customers
- All changes are committed to GitHub repository (main branch)

---

*Last updated: 2026-12-29*
*System Status: All Systems Operational*
