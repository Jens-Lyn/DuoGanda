export const STRENGTH_INTERVALS_HOURS = [0, 4, 24, 72, 168, 336]

export const STRENGTH_LABELS = [
  'New',
  'Learning',
  'Familiar',
  'Good',
  'Strong',
  'Mastered',
] as const

export function getNextReviewDate(strength: number, from: Date): Date {
  const clamped = Math.max(0, Math.min(5, strength))
  const hours = STRENGTH_INTERVALS_HOURS[clamped]
  return new Date(from.getTime() + hours * 3600000)
}

export function getStrengthLabel(strength: number): string {
  const clamped = Math.max(0, Math.min(5, strength))
  return STRENGTH_LABELS[clamped]
}

export function isDue(nextReview: Date | null, now: Date): boolean {
  if (!nextReview) return true
  return nextReview.getTime() <= now.getTime()
}

export function calculateStrength(current: number, correct: boolean): number {
  if (correct) return Math.min(5, current + 1)
  return Math.max(0, current - 1)
}
