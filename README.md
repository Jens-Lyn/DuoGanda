# DuoGanda

A DuoLingo-style language learning app for **Luganda** (Oluganda), built as a mobile-first responsive PWA.

## Docs

- [PRD](docs/PRD.md) — Product requirements, features, success metrics
- [Wireframes](docs/WIREFRAMES.md) — Screen layouts and user flows
- [Data Model](docs/DATA_MODEL.md) — Database schema, SRS algorithm, project rules
- [Build Plan](docs/BUILD_PLAN.md) — 8-phase implementation roadmap

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (httpOnly cookies) |
| PWA | Service worker + Web manifest |

## Quick Start

```bash
# Prerequisites: Node 20+, Docker

# Start database
docker compose up -d

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Run migrations & seed
npm run db:migrate
npm run db:seed

# Start development servers
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:3001

## Project Structure

```
duoganda/
├── client/          # React PWA frontend
├── server/          # Express API backend
├── shared/          # Shared types & utilities
├── docs/            # Planning documents
├── prisma/          # Database schema & seeds
└── docker-compose.yml
```

## Development Phases

See [BUILD_PLAN.md](docs/BUILD_PLAN.md) for the full roadmap. Current status: **Phase 0 — Project Setup**.
