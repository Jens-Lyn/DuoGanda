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
