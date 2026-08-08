# SentinelAI Architecture

Phase 1 foundation only. See root README for setup instructions.

## Structure

```
SentinelAI/
├── frontend/     Next.js application
├── backend/      FastAPI application
├── docs/         Documentation
└── docker-compose.yml
```

## Approved Workspaces

1. Mission Control
2. Policy Intelligence (Policies)
3. Risk Operations (Risk Center)
4. AI Copilot
5. Audit Center (Reports)
6. Settings

## Phase 1 Scope

- Application shell (sidebar, top bar, drawer/modal layers)
- Landing page
- Mission Control visual shell with empty states
- Backend health endpoint with PostgreSQL connectivity check
- No AI, GitHub, Trust Score, or business logic yet
