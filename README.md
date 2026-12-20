# DuoGanda

A DuoLingo-style language learning app for **Luganda** (Oluganda), built as a mobile-first responsive PWA. Styled with the colors of the Ugandan flag.

## Docs

- [PRD](docs/PRD.md) — Product requirements, features, success metrics
- [Wireframes](docs/WIREFRAMES.md) — Screen layouts and user flows
- [Data Model](docs/DATA_MODEL.md) — Database schema, SRS algorithm, noun classes
- [Build Plan](docs/BUILD_PLAN.md) — 7-phase implementation roadmap

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | None (single-user) |
| PWA | Service worker + Web manifest (Phase 6) |

## Design

Ugandan flag color scheme:
- **Red** `#D90000` — primary actions, headers
- **Black** `#000000` — text, borders
- **Yellow** `#FCDC04` — highlights, streaks, rewards
- **White** `#FFFFFF` — backgrounds, cards
- **Grey** `#9E9E9E` — secondary text, dividers

## Quick Start

```bash
# Prerequisites: Node 20+, Docker

# Start database
docker compose up -d

# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Generate Prisma client & run migrations
npm run db:generate
npm run db:migrate

# Start development servers
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:3001/api/v1/health

## Project Structure

```
duoganda/
├── client/          # React PWA frontend (Vite + Tailwind)
├── server/          # Express API backend (Prisma + PostgreSQL)
├── shared/          # Shared types & utilities
├── docs/            # Planning documents
└── docker-compose.yml
```

## Development Phases

See [BUILD_PLAN.md](docs/BUILD_PLAN.md) for the full roadmap. Current status: **Phase 0 — Project Setup** (in progress).

| Phase | Status | Description |
|-------|--------|-------------|
| 0 | 🟡 In progress | Project setup, CI, Ugandan flag theme |
| 1 | ⚪ Pending | Learning path (units & lessons) |
| 2 | ⚪ Pending | Exercise engine |
| 3 | ⚪ Pending | Progress & gamification |
| 4 | ⚪ Pending | Spaced repetition review |
| 5 | ⚪ Pending | Phrasebook |
| 6 | ⚪ Pending | PWA & polish |
| 7 | ⚪ Pending | Testing & launch prep |

## Content Sources

- **Grammar:** Sternefeld & Nickshere, "A Luganda Grammar" (2015)
- **Vocabulary:** Sternefeld & Nickshere, "Luganda-English Dictionary" (2015)
- **Orthography:** Kitching & Blackledge, "A Luganda-English Dictionary" (1952)
