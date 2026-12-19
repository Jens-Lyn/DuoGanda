# DuoGanda — Project Rules

> These rules govern all contributions. Read before writing code.

## Code Style

- **TypeScript strict mode** — no `any` without explicit justification comment
- **Functional components** — React hooks only, no class components
- **Naming:** camelCase (variables/functions), PascalCase (components/types/interfaces), UPPER_SNAKE_CASE (constants)
- **Files:** kebab-case for utilities (`.ts`), PascalCase for components (`.tsx`)
- **Imports:** use `@/` alias for absolute imports within each workspace
- **No comments** unless the code is genuinely non-obvious — prefer self-documenting code

## Git Workflow

- **Branch naming:** `feat/<description>`, `fix/<description>`, `chore/<description>`, `docs/<description>`
- **Commits:** Conventional Commits — `feat: add listening exercise type`, `fix: correct streak calculation`
- **PRs:** Required for all changes to `main`. One feature/fix per PR. Keep PRs under 500 lines when possible.
- **CI must pass** before merging

## API Conventions

- REST endpoints under `/api/v1/`
- Success response: `{ "data": T }`
- Error response: `{ "error": "message", "code": "ERROR_CODE" }` with appropriate HTTP status
- Pagination: `?page=1&limit=20` → `{ "data": T[], "total": number, "page": number, "hasMore": boolean }`
- All inputs validated with Zod schemas

## Testing

- **Unit tests:** Vitest — utilities, SRS algorithm, helpers
- **Component tests:** React Testing Library
- **E2E tests:** Playwright — critical user flows
- **Coverage target:** 70%+ on business logic (SRS, progress, gamification)

## Security

- Passwords: bcrypt, 12 rounds minimum
- JWT: httpOnly cookies, 7-day expiry, secret from env
- Rate limiting on `/api/v1/auth/*` endpoints
- CORS restricted to `CLIENT_URL`
- All user input validated and sanitized
- No secrets in code — use `.env` (never committed)

## Database

- All schema changes via Prisma migrations — never manual SQL
- Seed data in `prisma/seed.ts` — idempotent (safe to re-run)
- Use transactions for operations spanning multiple tables

## Definition of Done

- [ ] Tests written and passing
- [ ] No TypeScript errors (`npm run typecheck`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] CI green
- [ ] Feature demo-able
