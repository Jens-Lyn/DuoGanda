# DuoGanda — Deployment Guide

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (for containerized deployment)
- PostgreSQL 16+ (for manual deployment)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://duoganda:duoganda@localhost:5432/duoganda` |
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3001` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |

## Option A: Docker (Recommended)

```bash
# Build and start everything
docker compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker compose -f docker-compose.prod.yml exec app npx prisma migrate deploy --schema=server/prisma/schema.prisma

# Seed data
docker compose -f docker-compose.prod.yml exec app npx tsx server/prisma/seed.ts

# Access at http://localhost:3001
```

## Option B: Manual Deployment

```bash
# 1. Install dependencies
npm ci

# 2. Set up environment
cp .env.example .env
# Edit .env with your production values

# 3. Build all workspaces
npm run build

# 4. Run database migrations
npx prisma migrate deploy --schema=server/prisma/schema.prisma

# 5. Seed data
npx tsx server/prisma/seed.ts

# 6. Start server (serves API + static client)
NODE_ENV=production node server/dist/index.js
```

## Database Management

```bash
# Create a new migration
npx prisma migrate dev --schema=server/prisma/schema.prisma --name <name>

# Apply migrations (production)
npx prisma migrate deploy --schema=server/prisma/schema.prisma

# Open Prisma Studio (GUI)
npx prisma studio --schema=server/prisma/schema.prisma

# Reset database (DANGER: deletes all data)
npx prisma migrate reset --schema=server/prisma/schema.prisma
```

## Running Tests

```bash
# All unit + component tests
npm run test

# Specific workspace
npm run test --workspace=shared
npm run test --workspace=server
npm run test --workspace=client

# E2E tests (requires Playwright browsers)
cd client
npx playwright install chromium
npx playwright test

# Type checking
npm run typecheck
```

## Project Structure

```
duoganda/
├── client/          # React PWA (Vite + Tailwind)
│   ├── src/
│   │   ├── pages/       # Route pages
│   │   ├── components/  # UI components
│   │   └── lib/         # Utilities
│   ├── public/          # Static assets (icons, manifest, sw.js)
│   └── e2e/             # Playwright E2E tests
├── server/          # Express API
│   ├── src/
│   │   ├── routes/      # API route handlers
│   │   └── lib/         # Business logic (hearts, etc.)
│   └── prisma/          # Schema, migrations, seed
├── shared/          # Shared types & utilities
│   └── src/
│       ├── index.ts     # Types
│       ├── levels.ts    # Level system
│       └── srs.ts       # Spaced repetition algorithm
└── docs/            # Documentation
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/units` | List units with progress |
| GET | `/api/v1/units/:slug/lessons` | Lessons for a unit |
| GET | `/api/v1/lessons/:slug/exercises` | Lesson exercises (answers stripped) |
| POST | `/api/v1/exercises/:id/attempt` | Submit answer |
| POST | `/api/v1/lessons/:slug/complete` | Complete lesson, award XP |
| GET | `/api/v1/state` | User state (XP, hearts, level, stats) |
| PATCH | `/api/v1/state` | Update settings |
| POST | `/api/v1/state/reset` | Reset all progress |
| GET | `/api/v1/review/due` | Words due for review |
| GET | `/api/v1/review/stats` | Review statistics |
| POST | `/api/v1/review/:wordId` | Submit review result |
| GET | `/api/v1/words` | Search/filter words |
| GET | `/api/v1/words/filters` | Available filter options |
| GET | `/api/v1/words/:id` | Word detail |

## Troubleshooting

### "Cannot connect to database"
- Verify PostgreSQL is running: `docker ps` or `pg_isready`
- Check `DATABASE_URL` in `.env`
- Ensure database exists: `createdb duoganda`

### "Prisma client not generated"
- Run: `npx prisma generate --schema=server/prisma/schema.prisma`

### "Port already in use"
- Change `PORT` in `.env`
- Or kill the process: `lsof -i :3001` then `kill <pid>`

### PWA not installing
- Ensure HTTPS (required for service workers, except localhost)
- Check manifest.json is accessible at `/manifest.json`
- Verify icons exist at `/icons/`

### Tests failing
- Ensure database is running for server tests
- Run `npm install` to ensure all dependencies are installed
- For E2E: `npx playwright install chromium`
