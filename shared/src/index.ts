export type ExerciseType =
  | 'MULTIPLE_CHOICE'
  | 'TRANSLATE_TO_LUGANDA'
  | 'TRANSLATE_TO_ENGLISH'
  | 'MATCHING'
  | 'FILL_BLANK'
  | 'FLASHCARD'
  | 'NOUN_CLASS_AGREEMENT'

export type LessonType = 'STANDARD' | 'UNIT_TEST' | 'REVIEW'

export interface Word {
  id: string
  luganda: string
  english: string
  partOfSpeech: string | null
  nounClass: string | null
  pluralForm: string | null
  verbStem: string | null
  exampleSentence: string | null
}

export interface Unit {
  id: string
  title: string
  description: string
  slug: string
  order: number
  iconEmoji: string
  colorHex: string
}

export interface Lesson {
  id: string
  unitId: string
  title: string
  slug: string
  order: number
  xpReward: number
  lessonType: LessonType
}

export interface LessonWithProgress extends Lesson {
  completed: boolean
  score: number | null
  locked: boolean
}

export interface UnitWithProgress extends Unit {
  lessons: LessonWithProgress[]
  totalLessons: number
  completedLessons: number
}

export interface ApiResponse<T> {
  data: T
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  hasMore: boolean
}

export interface ExerciseOption {
  id: string
  text: string
  order: number
  pairId: string | null
  matchSide: string | null
}

export interface Exercise {
  id: string
  lessonId: string
  type: ExerciseType
  prompt: string
  order: number
  options: ExerciseOption[]
}

export interface LessonWithExercises extends Lesson {
  exercises: Exercise[]
}

export interface AttemptResult {
  correct: boolean
  correctAnswer: string | null
  heartsRemaining: number
}

export interface LessonCompleteResult {
  xpEarned: number
  totalXp: number
  currentStreak: number
  heartsRemaining: number
  score: number
  leveledUp: boolean
  newLevel: number | null
  newLevelTitle: string | null
}

export interface UserState {
  totalXp: number
  currentStreak: number
  longestStreak: number
  hearts: number
  maxHearts: number
  dailyGoalXp: number
  xpToday: number
  dailyGoalProgress: number
  level: number
  levelTitle: string
  levelTitleEnglish: string
  levelProgress: number
  xpIntoLevel: number
  xpForNextLevel: number
  avatarEmoji: string
  displayName: string
  wordsLearned: number
  lessonsCompleted: number
}

export interface ReviewWord {
  id: string
  wordId: string
  luganda: string
  english: string
  partOfSpeech: string | null
  nounClass: string | null
  pluralForm: string | null
  exampleSentence: string | null
  strength: number
  strengthLabel: string
  lastReviewed: string | null
  nextReview: string | null
  reviewCount: number
  correctCount: number
  incorrectCount: number
  unitTitle: string
  unitColorHex: string
}

export interface ReviewStats {
  totalWords: number
  dueCount: number
  masteredCount: number
  averageStrength: number
  units: {
    unitId: string
    unitTitle: string
    unitColorHex: string
    words: ReviewWord[]
  }[]
}

export interface ReviewResult {
  newStrength: number
  strengthLabel: string
  nextReview: string
}

export interface PhrasebookWord {
  id: string
  luganda: string
  english: string
  partOfSpeech: string | null
  nounClass: string | null
  pluralForm: string | null
  verbStem: string | null
  exampleSentence: string | null
  strength: number
  strengthLabel: string
  reviewCount: number
  correctCount: number
  incorrectCount: number
  unitTitle: string
  unitColorHex: string
  unitSlug: string
}

export interface PhrasebookResponse {
  words: PhrasebookWord[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

export interface UnitFilter {
  slug: string
  title: string
  colorHex: string
}
