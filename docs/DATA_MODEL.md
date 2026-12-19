# DuoGanda — Data Model & Project Rules

## 1. Entity Relationship Diagram

```
┌───────────┐     ┌──────────────┐     ┌──────────┐
│   Unit    │────<│   Lesson     │>────│  Word    │
└───────────┘     └──────────────┘     └──────────┘
      │                  │                   │
      │                  ▼                   │
      │           ┌──────────────┐           │
      └──────────>│  Exercise    │───────────┘
                  └──────────────┘
                         │
                         ▼
                  ┌──────────────┐     ┌──────────┐
                  │UserExercise  │────<│  Streak  │
                  │  (attempt)   │     └──────────┘
                  └──────────────┘
                         │
                         ▼
                  ┌──────────────┐
                  │  UserWord    │
                  │   (SRS)      │
                  └──────────────┘
```

> **Single-user mode:** No `User` table. Progress, streaks, and SRS data are stored as singleton records (one row per table). No auth, no accounts, no personal data.

## 2. Database Schema (Prisma)

### 2.1 Learning Content

```prisma
model Unit {
  id          String   @id @default(cuid())
  title       String   // e.g., "Greetings"
  description String
  slug        String   @unique
  order       Int      // Display order in path
  iconEmoji   String   @default("📚")
  colorHex    String   @default("#D90000") // Ugandan flag red
  createdAt   DateTime @default(now())

  lessons     Lesson[]
  words       Word[]
  progress    UserProgress[]
}

model Lesson {
  id          String   @id @default(cuid())
  unitId      String
  unit        Unit     @relation(fields: [unitId], references: [id], onDelete: Cascade)
  title       String
  slug        String   @unique
  order       Int      // Order within unit
  xpReward    Int      @default(10)
  lessonType  LessonType @default(STANDARD)
  createdAt   DateTime @default(now())

  exercises   Exercise[]
  progress    UserProgress[]
}

enum LessonType {
  STANDARD
  UNIT_TEST
  REVIEW
}

model Word {
  id              String   @id @default(cuid())
  unitId          String
  unit            Unit     @relation(fields: [unitId], references: [id], onDelete: Cascade)
  luganda         String   // e.g., "Webale"
  english         String   // e.g., "Thank you"
  partOfSpeech    String?  // e.g., "phrase", "noun", "verb"
  nounClass       String?  // e.g., "I/II", "IV" (Luganda noun class)
  pluralForm      String?  // e.g., "abantu" (plural of "omuntu")
  verbStem        String?  // e.g., "-samba" (stem of "okusamba")
  exampleSentence String?
  createdAt       DateTime @default(now())

  exercises       ExerciseWord[]
  userProgress    UserWord[]
}

model Exercise {
  id        String       @id @default(cuid())
  lessonId  String
  lesson    Lesson       @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  type      ExerciseType
  prompt    String       // The question/instruction
  order     Int
  createdAt DateTime     @default(now())

  words     ExerciseWord[]
  options   ExerciseOption[]
  attempts  UserExercise[]
}

enum ExerciseType {
  MULTIPLE_CHOICE
  TRANSLATE_TO_LUGANDA
  TRANSLATE_TO_ENGLISH
  MATCHING
  FILL_BLANK
  FLASHCARD
  NOUN_CLASS_AGREEMENT
}

model ExerciseWord {
  exerciseId String
  wordId     String
  exercise   Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  word       Word     @relation(fields: [wordId], references: [id], onDelete: Cascade)

  @@id([exerciseId, wordId])
}

model ExerciseOption {
  id         String   @id @default(cuid())
  exerciseId String
  exercise   Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  text       String
  isCorrect  Boolean  @default(false)
  order      Int
}
```

### 2.2 Progress & SRS (Single-User)

```prisma
model UserProgress {
  id          String    @id @default(cuid())
  unitId      String
  unit        Unit      @relation(fields: [unitId], references: [id], onDelete: Cascade)
  lessonId    String?   @unique
  lesson      Lesson?   @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  completed   Boolean   @default(false)
  score       Int?      // Percentage score
  xpEarned    Int       @default(0)
  completedAt DateTime?
  createdAt   DateTime  @default(now())
}

model UserWord {
  id            String    @id @default(cuid())
  wordId        String    @unique
  word          Word      @relation(fields: [wordId], references: [id], onDelete: Cascade)
  strength      Int       @default(0) // 0-5 scale
  lastReviewed  DateTime?
  nextReview    DateTime?
  reviewCount   Int       @default(0)
  correctCount  Int       @default(0)
  incorrectCount Int      @default(0)
  createdAt     DateTime  @default(now())
}

model UserExercise {
  id         String   @id @default(cuid())
  exerciseId String
  exercise   Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  isCorrect  Boolean
  response   String?  // User's answer for translation exercises
  createdAt  DateTime @default(now())
}

model Streak {
  id               String    @id @default(cuid())
  currentStreak    Int       @default(0)
  longestStreak    Int       @default(0)
  lastPracticeDate DateTime?
  totalXp          Int       @default(0)
  dailyGoalXp      Int       @default(20)
}
```

## 3. Spaced Repetition Algorithm

Simple SM-2 variant optimized for mobile language learning:

```
Strength 0 (new):      Review after 1 lesson completion
Strength 1 (learning):  Review in 4 hours
Strength 2 (familiar):  Review in 1 day
Strength 3 (good):      Review in 3 days
Strength 4 (strong):    Review in 7 days
Strength 5 (mastered):  Review in 14 days

Correct answer:   strength +1 (max 5)
Incorrect answer: strength -1 (min 0), resets to "learning" interval
```

## 4. Luganda Noun Classes Reference

Luganda has 10 noun classes (paired singular/plural). Critical for grammar exercises:

| Class | Prefix (Sg) | Prefix (Pl) | Example Sg | Example Pl | Meaning |
|-------|------------|-------------|------------|------------|---------|
| I/II  | (o)mu-     | (a)ba-      | omuntu     | abantu     | person/people |
| III/IV| (o)mu-     | (e)mi-      | omuti      | emiti      | tree/trees |
| V/VI  | (e)n-      | (e)n-       | ente       | ente       | cow/cows |
| VII/VIII| (e)ki-    | (e)bi-      | ekitabo    | ebitabo    | book/books |
| IX/X  | (e)ri-     | (a)ma-      | ettooke    | amatooke   | banana/bananas |
| XI/XII| (a)ka-     | (o)bu-      | akatunda   | obutunda   | passion fruit |
| XIII/XIV| (o)lu-    | (e)n-       | olulimi    | enimi      | language/languages |
| XV/XVI| (o)ku-     | (a)ma-      | okutu      | amatu      | ear/ears |
| XVII  | (o)tu-     | —           | otuulo     | —          | sleep |

> Source: Sternefeld & Nickshere, "A Luganda Grammar" (2015), pages 13-23

## 5. Project Rules

### 5.1 Code Style
- **TypeScript strict mode** — no `any` without explicit justification
- **Functional components** — React hooks only, no class components
- **Naming:** camelCase (variables/functions), PascalCase (components/types), UPPER_SNAKE (constants)
- **Files:** kebab-case for utilities, PascalCase for components
- **Imports:** absolute imports using `@/` alias

### 5.2 Git Workflow
- **Branch naming:** `feat/`, `fix/`, `chore/`, `docs/` prefixes
- **Commits:** Conventional Commits format (`feat: add listening exercise type`)
- **PRs:** Required for all changes to `main`, must pass CI
- **Small PRs:** One feature/fix per PR, < 500 lines changed when possible

### 5.3 API Conventions
- **REST** endpoints under `/api/v1/`
- **Response format:** `{ data: T, error?: string }`
- **Pagination:** `?page=1&limit=20` with `{ data: T[], total: number, page: number }`
- **Errors:** HTTP status codes + `{ error: string, code: string }`

### 5.4 Testing Strategy
- **Unit tests:** Vitest for utilities, helpers, SRS algorithm
- **Component tests:** React Testing Library for UI components
- **E2E tests:** Playwright for critical flows (lesson → review)
- **Coverage target:** 70%+ for business logic

### 5.5 Design System — Ugandan Flag

| Color | Hex | Usage |
|-------|-----|-------|
| Red | `#D90000` | Primary actions, headers, XP, errors |
| Black | `#000000` | Text, borders, dark surfaces |
| Yellow | `#FCDC04` | Highlights, streaks, rewards, CTAs |
| White | `#FFFFFF` | Backgrounds, cards, clean surfaces |
| Grey | `#9E9E9E` | Secondary text, dividers |
| Light Grey | `#F5F5F5` | Disabled states, subtle backgrounds |

### 5.6 Environment Variables

```bash
# .env.example
DATABASE_URL="postgresql://duoganda:duoganda@localhost:5432/duoganda"
NODE_ENV="development"
PORT=3001
CLIENT_URL="http://localhost:5173"
```

## 6. Seed Data — Unit 1: Greetings

Source: Sternefeld & Nickshere Luganda-English Dictionary (2015) + A Luganda Grammar (2015)

```
Unit: Greetings (Empisa)
├── Lesson 1: Basic Greetings
│   ├── Words:
│   │   ├── Wasuze otya (Good morning) — phrase
│   │   ├── Oli otya (How are you) — phrase
│   │   ├── Nkolima (I'm fine) — phrase
│   │   ├── Webale (Thank you) — phrase
│   │   ├── Ssebo (Sir/Mr.) — noun, Class I
│   │   └── Nnyabo (Madam/Mrs.) — noun, Class I
│   └── Exercises: 4 MC, 2 Translation, 1 Matching, 1 Noun Class
├── Lesson 2: Introductions
│   ├── Words:
│   │   ├── Nze... (My name is...) — phrase
│   │   ├── Nnyonnyola (Explain) — verb, stem: -nyonnyola
│   │   └── Onooze... (I am from...) — phrase
│   └── Exercises: 3 MC, 2 Translation, 1 Fill-blank
└── Lesson 3: Unit Test
    └── Exercises: 5 mixed from Lessons 1-2
