# SentinelAI

**Transform Policies into Continuous Trust**

AI-powered Continuous Trust Platform for Governance, Risk, and Compliance (GRC).

## Monorepo Structure

```
SentinelAI/
├── frontend/          Next.js + TypeScript + Tailwind + shadcn/ui
├── backend/           FastAPI + SQLAlchemy + PostgreSQL
├── docs/              Documentation
├── docker-compose.yml PostgreSQL
└── .env.example       Environment template
```

## Prerequisites

- Node.js 20+
- Python 3.11+
- Docker & Docker Compose

## Quick Start

### 1. Environment

```bash
cp .env.example .env
```

### 2. PostgreSQL

```bash
docker compose up -d
```

### 3. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Health Check

- Backend: `GET http://localhost:8000/api/health`
- Frontend utility: `lib/api/health.ts`

## Phase 1 Status

Foundation only — no AI, GitHub, Trust Score, or policy processing yet.
