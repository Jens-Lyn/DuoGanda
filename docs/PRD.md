# DuoGanda — Product Requirements Document

## 1. Vision

A DuoLingo-style language learning app for **Luganda** (Oluganda), the most widely spoken language in Uganda. DuoGanda makes learning Luganda fun, bite-sized, and habit-forming through gamified lessons, spaced repetition, and practical vocabulary.

**Target user:** English speakers (beginners) who want to learn Luganda for travel, family, heritage, or personal enrichment.

## 2. Goals & Non-Goals

### Goals
- Teach practical, everyday Luganda vocabulary and phrases
- Build a habit loop (streaks, XP, levels) that keeps users coming back
- Cover core grammar: noun classes, verb conjugation, sentence structure
- Work seamlessly on mobile (primary) and desktop (secondary)
- Support offline-to-online sync for learning on the go

### Non-Goals (v1)
- Speech recognition / pronunciation scoring
- Social features (leaderboards, friends, chat)
- Advanced literacy (reading news, literature)
- Multiple source languages (English → Luganda only)

## 3. Core Features (v1)

### 3.1 Learning Path
- Skills organized into **units** (e.g., "Greetings", "Family", "Food & Drink", "Numbers", "Getting Around")
- Each unit contains **lessons** (5–10 min each)
- Visual path/map showing progress (locked, available, completed)
- Lessons unlock sequentially

### 3.2 Exercise Types
| Type | Description |
|------|-------------|
| Multiple Choice | Pick the correct translation |
| Translation | Type the Luganda/English translation |
| Listening | Hear a word/phrase, select what you heard |
| Matching | Match Luganda words to English meanings |
| Fill in the Blank | Complete a sentence with the right word |
| Flashcard | Flip card to reveal meaning (review) |

### 3.3 Gamification
- **XP** earned per lesson (10 XP base + bonus for perfect scores)
- **Streaks** — consecutive days of practice
- **Levels** — based on total XP (Beginner → Intermediate → Advanced)
- **Hearts** — 5 hearts, lose one per wrong answer, recharged by practice or time
- **Daily goal** — customizable (e.g., 20 XP/day)

### 3.4 Review System
- Spaced repetition for vocabulary (similar to DuoLingo's "Practice" hub)
- Words due for review surface in a "Review" section
- Strength meter per word (0–5)

### 3.5 User Profile
- Display name, avatar (emoji picker)
- Stats: total XP, streak, words learned, lessons completed
- Settings: daily goal, sound on/off, reset progress

### 3.6 Phrasebook
- Searchable dictionary of all learned words/phrases
- Filter by unit/category
- Audio pronunciation (TTS or recorded)

## 4. User Roles

| Role | Description | Permissions |
|------|-------------|-------------|
| **Learner** | End user learning Luganda | Take lessons, earn XP, manage own profile |
| **Admin** | Content creator / maintainer | CRUD on units, lessons, vocabulary, exercises |

For v1, admin functionality can be handled via direct database seeding/scripts rather than a full admin UI.

## 5. Technical Requirements

### 5.1 Stack
- **Frontend:** React 18 + Vite + TypeScript, Tailwind CSS, React Router
- **Backend:** Node.js + Express + TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** JWT-based (email/password), httpOnly cookies
- **PWA:** Service worker for offline shell, manifest for installability
- **Deployment:** Docker-ready, environment-based config

### 5.2 Platforms
- Mobile-first responsive design (320px–768px primary)
- Desktop layout (768px+) with sidebar navigation
- Installable as PWA on iOS/Android/Desktop

### 5.3 Performance
- First load < 3s on 4G
- Lesson interactions < 200ms response time
- Offline support for active lesson content

## 6. Success Metrics
- User completes first lesson within 2 minutes of signup
- 40%+ day-7 retention
- Average session length > 5 minutes
- 80%+ lesson completion rate (started → finished)

## 7. Future Considerations (v2+)
- Speech recognition for pronunciation practice
- Story mode (interactive narratives)
- League/leaderboard system
- More source languages (Luganda → English, Swahili → Luganda)
- Community-contributed content
