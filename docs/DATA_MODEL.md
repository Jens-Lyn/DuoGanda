# DuoGanda — Data Model & Project Rules

## 1. Entity Relationship Diagram

```
┌──────────┐     ┌──────────────┐     ┌───────────┐
│   User   │────<│ UserProgress │>────│   Unit    │
└──────────┘     └──────────────┘     └───────────┘
      │                                    │
      │                                    │
      ▼                                    ▼
┌──────────┐     ┌──────────────┐     ┌───────────┐
│UserWord  │     │   Lesson     │>────│  Word     │
│  (SRS)   │     └──────────────┘     └───────────┘
└──────────┘            │                    │
                        ▼                    │
                 ┌──────────────┐            │
                 │  Exercise    │────────────┘
                 └──────────────┘
                        │
                        ▼
                 ┌──────────────┐
                 │UserExercise  │
                 │  (attempt)   │
                 └──────────────┘
```

## 2. Database Schema (Prisma)

### 2.1 User & Auth

```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  passwordHash  String
  displayName   String
  avatarEmoji   String   @default("😀")
  dailyGoalXp   Int      @default(20)
  soundEnabled  Boolean  @default(true)
  role          Role     @default(LEARNER)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  progress      UserProgress[]
  wordProgress  UserWord[]
  exerciseAttempts UserExercise[]
  streak        Streak?
}

enum Role {
  LEARNER
  ADMIN
}

model Streak {
  id            String   @id @default(cuid())
  userId        String   @unique
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  currentStreak Int      @default(0)
  longestStreak Int      @default(0)
  lastPracticeDate DateTime?
  totalXp       Int      @default(0)
}
```

### 2.2 Learning Content

```prisma
model Unit {
  id          String   @id @default(cuid())
  title       String   // e.g., "Greetings"
  description String
  slug        String   @unique
  order       Int      // Display order in path
  iconEmoji   String   @default("📚")
  colorHex    String   @default("#4CAF50")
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
  id          String   @id @default(cuid())
  unitId      String
  unit        Unit     @relation(fields: [unitId], references: [id], onDelete: Cascade)
  luganda     String   // e.g., "Webale"
  english     String   // e.g., "Thank you"
  partOfSpeech String? // e.g., "phrase", "noun", "verb"
  nounClass   String?  // e.g., "1/2", "3/4" (Luganda noun class)
  audioUrl    String?
  exampleSentence String?
  createdAt   DateTime @default(now())

  exercises   ExerciseWord[]
  userProgress UserWord[]
}

model Exercise {
  id          String   @id @default(cuid())
  lessonId    String
  lesson      Lesson   @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  type        ExerciseType
  prompt      String   // The question/instruction
  order       Int
  createdAt   DateTime @default(now())

  words       ExerciseWord[]
  options     ExerciseOption[]
  attempts    UserExercise[]
}

enum ExerciseType {
  MULTIPLE_CHOICE
  TRANSLATE_TO_LUGANDA
  TRANSLATE_TO_ENGLISH
  LISTENING
  MATCHING
  FILL_BLANK
  FLASHCARD
}

model ExerciseWord {
  exerciseId String
  wordId     String
  exercise   Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  word       Word     @relation(fields: [wordId], references: [id], onDelete: Cascade)

  @@id([exerciseId, wordId])
}

model ExerciseOption {
  id          String   @id @default(cuid())
  exerciseId  String
  exercise    Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  text        String
  isCorrect   Boolean  @default(false)
  order       Int
}
```

### 2.3 Progress & SRS

```prisma
model UserProgress {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  unitId      String
  unit        Unit     @relation(fields: [unitId], references: [id], onDelete: Cascade)
  lessonId    String?
  lesson      Lesson?  @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  completed   Boolean  @default(false)
  score       Int?     // Percentage score
  xpEarned    Int      @default(0)
  completedAt DateTime?
  createdAt   DateTime @default(now())

  @@unique([userId, lessonId])
}

model UserWord {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  wordId        String
  word          Word     @relation(fields: [wordId], references: [id], onDelete: Cascade)
  strength      Int      @default(0) // 0-5 scale
  lastReviewed  DateTime?
  nextReview    DateTime?
  reviewCount   Int      @default(0)
  correctCount  Int      @default(0)
  incorrectCount Int     @default(0)
  createdAt     DateTime @default(now())

  @@unique([userId, wordId])
}

model UserExercise {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  exerciseId  String
  exercise    Exercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  isCorrect   Boolean
  response    String?  // User's answer for translation exercises
  createdAt   DateTime @default(now())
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
| 1/2   | omu-       | aba-        | omuntu     | abantu     | person/people |
| 3/4   | omu-       | emi-        | omuti      | emiti      | tree/trees |
| 5/6   | eri-       | ama-        | eryinja    | amatinja   | egg/eggs |
| 7/8   | ekí-       | ebi-        | ekintu     | ebintu     | thing/things |
| 9/10  | en-        | en-         | entu       | entu       | cow/cows |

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
- **E2E tests:** Playwright for critical flows (signup → lesson → review)
- **Coverage target:** 70%+ for business logic

### 5.5 Security
- Passwords hashed with bcrypt (12 rounds)
- JWT in httpOnly cookies, 7-day expiry
- Rate limiting on auth endpoints
- Input validation with Zod on all API routes
- CORS restricted to frontend domain

### 5.6 Environment Variables

```bash
# .env.example
DATABASE_URL="postgresql://user:pass@localhost:5432/duoganda"
JWT_SECRET="change-me-in-production"
JWT_EXPIRES_IN="7d"
NODE_ENV="development"
PORT=3001
CLIENT_URL="http://localhost:5173"
```

## 6. Seed Data — Unit 1: Greetings

```
Unit: Greetings (Embuga)
├── Lesson 1: Basic Greetings
│   ├── Words: Wasuze otya (Good morning), Oli otya (How are you),
│   │         Nkolima (I'm fine), Webale (Thank you)
│   └── Exercises: 4 MC, 2 Translation, 1 Matching
├── Lesson 2: Introductions
│   ├── Words: Nze... (My name is...), Nnyonnyola (Explain),
│   │         Onooze... (I am from...)
│   └── Exercises: 3 MC, 2 Translation, 1 Fill-blank
└── Lesson 3: Unit Test
    └── Exercises: 5 mixed from Lessons 1-2
```
