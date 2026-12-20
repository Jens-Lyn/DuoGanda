import { describe, expect, it } from 'vitest'

import {
  calculateStrength,
  getNextReviewDate,
  getStrengthLabel,
  isDue,
  STRENGTH_INTERVALS_HOURS,
} from './srs'

describe('getNextReviewDate', () => {
  const now = new Date('2025-01-15T12:00:00Z')

  it('returns now for strength 0 (new)', () => {
    const result = getNextReviewDate(0, now)
    expect(result.getTime()).toBe(now.getTime())
  })

  it('returns +4 hours for strength 1 (learning)', () => {
    const result = getNextReviewDate(1, now)
    expect(result.getTime()).toBe(now.getTime() + 4 * 3600000)
  })

  it('returns +24 hours for strength 2 (familiar)', () => {
    const result = getNextReviewDate(2, now)
    expect(result.getTime()).toBe(now.getTime() + 24 * 3600000)
  })

  it('returns +72 hours for strength 3 (good)', () => {
    const result = getNextReviewDate(3, now)
    expect(result.getTime()).toBe(now.getTime() + 72 * 3600000)
  })

  it('returns +168 hours for strength 4 (strong)', () => {
    const result = getNextReviewDate(4, now)
    expect(result.getTime()).toBe(now.getTime() + 168 * 3600000)
  })

  it('returns +336 hours for strength 5 (mastered)', () => {
    const result = getNextReviewDate(5, now)
    expect(result.getTime()).toBe(now.getTime() + 336 * 3600000)
  })

  it('clamps negative strength to 0', () => {
    const result = getNextReviewDate(-1, now)
    expect(result.getTime()).toBe(now.getTime())
  })

  it('clamps strength above 5 to 5', () => {
    const result = getNextReviewDate(10, now)
    expect(result.getTime()).toBe(now.getTime() + 336 * 3600000)
  })

  it('has correct interval values', () => {
    expect(STRENGTH_INTERVALS_HOURS).toEqual([0, 4, 24, 72, 168, 336])
  })
})

describe('getStrengthLabel', () => {
  it('returns correct labels for each strength', () => {
    expect(getStrengthLabel(0)).toBe('New')
    expect(getStrengthLabel(1)).toBe('Learning')
    expect(getStrengthLabel(2)).toBe('Familiar')
    expect(getStrengthLabel(3)).toBe('Good')
    expect(getStrengthLabel(4)).toBe('Strong')
    expect(getStrengthLabel(5)).toBe('Mastered')
  })

  it('clamps out-of-range values', () => {
    expect(getStrengthLabel(-1)).toBe('New')
    expect(getStrengthLabel(10)).toBe('Mastered')
  })
})

describe('isDue', () => {
  const now = new Date('2025-01-15T12:00:00Z')

  it('returns true for null nextReview', () => {
    expect(isDue(null, now)).toBe(true)
  })

  it('returns true when nextReview is in the past', () => {
    const past = new Date('2025-01-15T11:00:00Z')
    expect(isDue(past, now)).toBe(true)
  })

  it('returns true when nextReview equals now', () => {
    expect(isDue(now, now)).toBe(true)
  })

  it('returns false when nextReview is in the future', () => {
    const future = new Date('2025-01-15T13:00:00Z')
    expect(isDue(future, now)).toBe(false)
  })
})

describe('calculateStrength', () => {
  it('increments on correct answer', () => {
    expect(calculateStrength(0, true)).toBe(1)
    expect(calculateStrength(3, true)).toBe(4)
  })

  it('decrements on incorrect answer', () => {
    expect(calculateStrength(3, false)).toBe(2)
    expect(calculateStrength(1, false)).toBe(0)
  })

  it('caps at 5 on correct', () => {
    expect(calculateStrength(5, true)).toBe(5)
    expect(calculateStrength(4, true)).toBe(5)
  })

  it('floors at 0 on incorrect', () => {
    expect(calculateStrength(0, false)).toBe(0)
  })
})
