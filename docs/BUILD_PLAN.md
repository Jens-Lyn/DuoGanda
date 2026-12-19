# DuoGanda — Build Plan

## Overview

The build is broken into **8 phases**, each delivering working software. Every phase has a clear deliverable, verification steps, and acceptance criteria. Phases build on each other — don't skip ahead.

**Total estimated scope:** ~15-20 focused PRs

---

## Phase 0: Project Setup

**Goal:** Development environment running, CI passing, foundation committed.

### Tasks
1. Initialize monorepo structure (`client/` + `server/` + `shared/`)
2. Set up Vite + React + TypeScript in `client/`
3. Set up Express + TypeScript in `server/`
4. Configure Tailwind CSS
5. Set up Prisma with PostgreSQL (Docker Compose for local DB)
6. Configure ESLint + Prettier
7. Set up GitHub Actions CI (lint, typecheck, test)
8. Create `.env.example`, update `.gitignore`

### Deliverable
- `npm run dev` starts both client (`:5173`) and server (`:3001`)
- `npm run test` passes
- CI green on first PR

### Verification
- [ ] Client renders "Hello DuoGanda" at `localhost:5173`
- [ ] Server responds at `localhost:3001/api/v1/health`
- [ ] Database migration runs clean
- [ ] CI passes on PR

---

## Phase 1: Auth & User Foundation

**Goal:** Users can sign up, log in, and log out. JWT sessions work.

### Tasks
1. Prisma schema: `User`, `Streak` models
2. Auth routes: `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
3. Password hashing with bcrypt
4. JWT sign/verify middleware
5. React: Auth context, login/signup forms
6. Protected route wrapper
7. Logout flow

### Deliverable
- User can create account with email/password
- User stays logged in across page refreshes
- Protected routes redirect to login

### Verification
- [ ] Sign up with new email → redirects to app
- [ ] Log out → redirects to login
- [ ] Log in with same credentials → back in
- [ ] Refresh page while logged in → stays logged in
- [ ] Access protected route while logged out → redirected

---

## Phase 2: Learning Path (Units & Lessons)

**Goal:** Users see the learning path with units and lessons. Content is seeded.

### Tasks
1. Prisma schema: `Unit`, `Lesson`, `Word` models
2. Seed script with Unit 1 "Greetings" content (3 lessons, ~10 words)
3. API: `GET /api/v1/units` (with user progress), `GET /api/v1/units/:slug/lessons`
4. React: Learn path screen (mobile + desktop layouts)
5. React: Unit header, lesson nodes (locked/available/completed states)
6. Progress calculation logic

### Deliverable
- Learn tab shows visual path with Unit 1
- Lessons show correct lock/unlock state based on progress
- Tapping a lesson navigates to lesson screen (placeholder)

### Verification
- [ ] Path renders on mobile (375px) and desktop (1280px)
- [ ] First lesson is unlocked, rest are locked
- [ ] Completing a lesson (manually in DB) unlocks the next
- [ ] Unit header shows title, description, progress ring

---

## Phase 3: Exercise Engine

**Goal:** Users can complete a full lesson with multiple exercise types.

### Tasks
1. Prisma schema: `Exercise`, `ExerciseOption`, `ExerciseWord` models
2. Seed exercises for Unit 1 Lesson 1
3. API: `GET /api/v1/lessons/:slug/exercises`, `POST /api/v1/exercises/:id/attempt`
4. React: Lesson player component (progress bar, hearts, exercise renderer)
5. Exercise types: Multiple Choice, Translation (text input), Matching
6. Answer checking logic (client + server validation)
7. Lesson complete screen with XP earned

### Deliverable
- User can complete Lesson 1 from start to finish
- Hearts decrease on wrong answers
- XP awarded on completion
- Progress saved to database

### Verification
- [ ] Complete all exercises → see completion screen
- [ ] Wrong answer → lose heart, see correct answer
- [ ] Correct answer → green feedback, advance
- [ ] Progress bar updates correctly
- [ ] XP added to user total
- [ ] Lesson marked complete in DB

---

## Phase 4: Progress & Gamification

**Goal:** XP, streaks, and levels are tracked and displayed.

### Tasks
1. Prisma schema: `UserProgress`, `UserExercise` models
2. Streak calculation logic (daily check-in)
3. Level system (XP thresholds)
4. API: `GET /api/v1/users/me/stats`
5. React: Profile screen with stats
6. React: Streak flame in header
7. React: XP gain animation on lesson complete
8. Daily goal tracking

### Deliverable
- Profile shows total XP, current streak, words learned, lessons completed
- Streak increments on consecutive daily practice
- Level updates based on XP thresholds

### Verification
- [ ] Complete lesson → XP increases, visible in header
- [ ] Practice on consecutive days → streak increments
- [ ] Skip a day → streak resets to 0
- [ ] Level up triggers visual celebration
- [ ] Daily goal progress ring updates

---

## Phase 5: Spaced Repetition Review

**Goal:** Words are tracked with SRS, review sessions work.

### Tasks
1. Prisma schema: `UserWord` model
2. SRS algorithm implementation (SM-2 variant)
3. API: `GET /api/v1/review/due`, `POST /api/v1/review/:wordId`
4. Auto-enroll words in SRS when first encountered in lessons
5. React: Review hub screen (due count, strength meters)
6. React: Review session player (flashcard + MC exercises)
7. Strength update on review completion

### Deliverable
- Words appear in review queue after being learned
- Review session presents due words
- Correct/incorrect answers update strength and next review date

### Verification
- [ ] Complete a lesson → its words appear in review queue
- [ ] Review due words → strength updates
- [ ] Word strength 0 → appears again soon
- [ ] Word strength 5 → doesn't appear for 14 days
- [ ] Review hub shows accurate due count

---

## Phase 6: Phrasebook

**Goal:** Searchable dictionary of all learned words.

### Tasks
1. API: `GET /api/v1/words?search=&unit=&limit=` (paginated)
2. React: Phrasebook screen with search
3. React: Word card with audio button, strength indicator
4. React: Filter by unit
5. TTS integration for pronunciation (Web Speech API)

### Deliverable
- Phrasebook lists all words from completed lessons
- Search filters by Luganda or English
- Tap speaker icon → hear pronunciation
- Filter by unit dropdown

### Verification
- [ ] Search "webale" → shows "Thank you"
- [ ] Search "thank" → shows "Webale"
- [ ] Filter by "Greetings" → only greeting words
- [ ] Audio button speaks the word
- [ ] Pagination works with 20+ words

---

## Phase 7: PWA & Polish

**Goal:** Installable PWA, offline support, responsive refinement.

### Tasks
1. PWA manifest (icons, theme color, display mode)
2. Service worker for app shell caching
3. Offline detection + banner
4. Responsive audit (320px → 1920px)
5. Loading states and skeletons
6. Error boundaries
7. Empty states
8. Accessibility audit (focus management, ARIA labels, color contrast)
9. Performance optimization (code splitting, lazy loading)

### Deliverable
- App installable on mobile and desktop
- Basic offline support (app shell loads)
- Smooth experience across all screen sizes
- Lighthouse score 90+ on all metrics

### Verification
- [ ] "Add to Home Screen" prompt appears on mobile
- [ ] App opens standalone (no browser chrome)
- [ ] Offline banner shows when connection lost
- [ ] All screens work at 320px, 768px, 1280px, 1920px
- [ ] Lighthouse: Performance 90+, Accessibility 90+

---

## Phase 8: Testing & Launch Prep

**Goal:** Comprehensive test coverage, production deployment ready.

### Tasks
1. Unit tests for SRS algorithm, progress calculation, level thresholds
2. Component tests for exercise renderer, path UI
3. E2E tests: signup → lesson → review flow (Playwright)
4. API integration tests
5. Docker production build
6. Deployment documentation
7. Seed data for additional units (Family, Numbers, Food)
8. Security audit (dependencies, OWASP checklist)

### Deliverable
- 70%+ test coverage on business logic
- E2E tests pass in CI
- Production Docker image builds
- Deployment guide written

### Verification
- [ ] `npm run test` passes with coverage report
- [ ] `npm run test:e2e` passes
- [ ] Docker image builds and runs
- [ ] Security audit: no critical vulnerabilities

---

## Dependency Graph

```
Phase 0 (Setup)
    │
    ▼
Phase 1 (Auth) ──────────────────┐
    │                             │
    ▼                             │
Phase 2 (Path) ───────────┐       │
    │                     │       │
    ▼                     ▼       │
Phase 3 (Exercises) ──→ Phase 4 (Gamification)
    │                     │       │
    ▼                     ▼       │
Phase 5 (SRS Review) ─────┘       │
    │                             │
    ▼                             │
Phase 6 (Phrasebook) ─────────────┘
    │
    ▼
Phase 7 (PWA) ──→ Phase 8 (Testing)
```

## Definition of Done (Every Phase)

- [ ] Code reviewed (self-review at minimum)
- [ ] Tests written and passing
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] CI green
- [ ] PR merged to `main`
- [ ] Phase demo-able: show the working feature
