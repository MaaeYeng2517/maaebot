# AI-INTELLIGENCE-PLATFORM

AI Intelligence Monitoring Platform - Multi-Server Architecture

## Architecture Overview

```
AI-INTELLIGENCE-PLATFORM/
├── server-a-agent-platform/      # AI Orchestration & Agent Platform
├── server-b-intelligence-platform/  # Data Collection & Intelligence Platform
├── shared-contracts/             # Shared API schemas
├── deployment/                   # Deployment configurations
└── documentation/                # Project documentation
```

## Server A - AI Agent Platform (Port 8001)

- AI Orchestration Engine
- Multiple Specialized Agents
- Telegram Bot Interface
- Analysis & Reporting

## Server B - Intelligence Platform (Port 8000)

- RSS & Data Collectors
- Article Processing Pipeline
- Database Storage
- REST API Endpoints
- Scheduled Jobs

## Quick Start

1. Start Server B first:
```bash
cd server-b-intelligence-platform
pip install -r requirements.txt
python -m app.main
```

2. Start Server A:
```bash
cd server-a-agent-platform
pip install -r requirements.txt
python -m app.main
```

## MVP Features

- [x] Server B Base Structure
- [x] Database Models
- [x] RSS Collectors
- [x] Article Processing Pipeline
- [x] Server A Base Structure
- [x] Agent Orchestration
- [x] Research Agents
- [x] Analysis Agents
- [x] Telegram Bot Integration
- [x] Cross-server API Communication
- [x] Docker Deployment

## Quick Start with Docker

```bash
cd ai-intelligence-platform/deployment
docker-compose up -d
```

This will start:
- PostgreSQL database (port 5432)
- Redis cache (port 6379)
- Server B - Intelligence Platform (port 8000)
- Server A - Agent Platform (port 8001)