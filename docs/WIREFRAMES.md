# DuoGanda — Wireframes & User Flows

## 1. App Navigation Structure

```
┌─────────────────────────────────────┐
│           DuoGanda                    │
├──────────┬──────────┬───────────────┤
│  Learn   │  Review  │   Phrasebook  │  ← Bottom nav (mobile) / Sidebar (desktop)
│   (path) │  (SRS)   │   (dictionary)│
├──────────┴──────────┴───────────────┤
│              Profile                  │
└─────────────────────────────────────┘
```

## 2. Screen Wireframes

### 2.1 Onboarding / Auth
```
┌─────────────────────────┐
│                         │
│      🦜 DuoGanda        │
│   Learn Luganda,        │
│   one lesson at a time  │
│                         │
│  ┌───────────────────┐  │
│  │  Get Started      │  │
│  └───────────────────┘  │
│                         │
│  Already have account?  │
│       Log in            │
│                         │
└─────────────────────────┘
```

### 2.2 Learn Path (Home)
```
Mobile:                    Desktop:
┌─────────────┐           ┌──────┬──────────────────────┐
│ 🔥 7  💎500 │           │ 🔥7  │  UNIT 1: Greetings   │
│             │           │ 💎500│                      │
│  UNIT 1     │           │      │   ○────○────●        │
│ Greetings   │           │      │   │    │    │        │
│             │           │      │   ○    ○    ★        │
│  ○──○──●    │           │      │  Lesson Lesson Unit  │
│  │  │  │    │           │      │   1     2    Test    │
│  ○  ○  ★   │           │      │                      │
│ L1 L2 Test │           ├──────┼──────────────────────┤
│             │           │Learn │  UNIT 2: Family      │
│  UNIT 2     │           │Review│                      │
│  Family     │           │Phrase│   ○────○             │
│  🔒         │           │file  │   │    │             │
│             │           │      │   ○    🔒            │
├─────────────┤           │      │                      │
│Learn Rev Ph │           └──────┴──────────────────────┘
└─────────────┘
○ = completed  ● = current  ★ = unit test  🔒 = locked
```

### 2.3 Lesson Screen (Exercise)
```
┌─────────────────────────┐
│ ✕  ▮▮▮▮▮▮▯▯  ❤️❤️❤️🤍🤍 │  ← Progress bar + hearts
├─────────────────────────┤
│                         │
│  How do you say         │
│  "Good morning"         │
│  in Luganda?            │
│                         │
│  ┌───────────────────┐  │
│  │  Wasuze otya      │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │  Oli otya         │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │  Webale           │  │
│  └───────────────────┘  │
│                         │
├─────────────────────────┤
│                         │
│  ┌───────────────────┐  │
│  │     CHECK         │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

### 2.4 Lesson Complete
```
┌─────────────────────────┐
│                         │
│       🎉                │
│   Lesson Complete!      │
│                         │
│   ┌─────────────────┐   │
│   │  +10 XP         │   │
│   │  🔥 Streak: 8   │   │
│   │  ✅ 5/5 correct │   │
│   └─────────────────┘   │
│                         │
│  ┌───────────────────┐  │
│  │    CONTINUE       │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

### 2.5 Review Hub
```
┌─────────────────────────┐
│  Review                 │
│                         │
│  ┌───────────────────┐  │
│  │  📚 12 words due  │  │
│  │     for review    │  │
│  │                   │  │
│  │  [ Start Review ] │  │
│  └───────────────────┘  │
│                         │
│  Word Strength          │
│  ┌───────────────────┐  │
│  │ Greetings    ▮▮▮▮▯│  │
│  │ Family       ▮▮▮▯▯│  │
│  │ Numbers      ▮▮▯▯▯│  │
│  │ Food         ▮▯▯▯▯│  │
│  └───────────────────┘  │
│                         │
├─────────────────────────┤
│Learn  Review  Phrase  Me│
└─────────────────────────┘
```

### 2.6 Phrasebook
```
┌─────────────────────────┐
│  Phrasebook       🔍    │
│  ┌───────────────────┐  │
│  │ Search words...   │  │
│  └───────────────────┘  │
│                         │
│  Filter: [All ▾]        │
│                         │
│  ┌───────────────────┐  │
│  │ 🔊 Webale         │  │
│  │    Thank you      │  │
│  │    Greetings · ▮▮▮▮│  │
│  ├───────────────────┤  │
│  │ 🔊 Oli otya       │  │
│  │    How are you    │  │
│  │    Greetings · ▮▮▮│  │
│  ├───────────────────┤  │
│  │ 🔊 Erwaaliro      │  │
│  │    Kitchen        │  │
│  │    Home · ▮▮      │  │
│  └───────────────────┘  │
│                         │
├─────────────────────────┤
│Learn  Review  Phrase  Me│
└─────────────────────────┘
```

### 2.7 Profile
```
┌─────────────────────────┐
│  Profile                │
│                         │
│       ┌─────┐           │
│       │ 😀  │  Jens     │
│       └─────┘  Level 3  │
│                         │
│  ┌────┬────┬────┬────┐  │
│  │ 500│ 7  │ 23 │ 45 │  │
│  │ XP │Day │Wrd │Lsn │  │
│  └────┴────┴────┴────┘  │
│                         │
│  Daily Goal: 20 XP  [Edit]│
│  Sound:        [ON ▾]  │
│                         │
│  ┌───────────────────┐  │
│  │   Log Out         │  │
│  └───────────────────┘  │
│                         │
├─────────────────────────┤
│Learn  Review  Phrase  Me│
└─────────────────────────┘
```

## 3. User Flows

### 3.1 First-Time User
```
Splash → Sign Up → Pick Daily Goal → Placement (optional skip)
  → Unit 1 Lesson 1 → Lesson Complete → Back to Path
```

### 3.2 Daily Practice Loop
```
Open App → See Streak Reminder → Learn Tab
  → Next Available Lesson → Complete Exercises
  → Earn XP → Streak Updated → Return to Path
```

### 3.3 Review Loop
```
Open App → Review Tab → See Due Words
  → Start Review → Flashcard/MC Exercises
  → Strength Updated → Next Review Date Set
```

### 3.4 Wrong Answer Flow
```
Exercise → Select Wrong Answer → Heart Lost ❤️→🤍
  → Show Correct Answer → Continue
  → (If 0 hearts) → Out of Hearts Screen
  → Practice to Earn Back or Wait
```

## 4. Design Principles

- **Mobile-first:** All screens designed for 375px width first, then expanded
- **Thumb zone:** Primary actions in bottom third of mobile screens
- **One-handed use:** Bottom navigation, large tap targets (min 44px)
- **Feedback:** Immediate visual feedback on every interaction
- **Progress visibility:** Always show where the user is and what's next
- **Luganda aesthetic:** Warm colors inspired by Ugandan landscape (greens, earth tones, sunset oranges)
