import { describe, expect, it } from 'vitest'

import { getLevel, getLevelUp, LEVEL_THRESHOLDS } from './levels'

describe('getLevel', () => {
  it('returns level 1 (Omutandisi) for 0 XP', () => {
    const result = getLevel(0)
    expect(result.level).toBe(1)
    expect(result.title).toBe('Omutandisi')
    expect(result.titleEnglish).toBe('Beginner')
    expect(result.xpIntoLevel).toBe(0)
    expect(result.xpForNextLevel).toBe(100)
    expect(result.progress).toBe(0)
  })

  it('returns level 1 for 99 XP (just before threshold)', () => {
    const result = getLevel(99)
    expect(result.level).toBe(1)
    expect(result.progress).toBeCloseTo(0.99)
  })

  it('returns level 2 (Omuyizi) at 100 XP', () => {
    const result = getLevel(100)
    expect(result.level).toBe(2)
    expect(result.title).toBe('Omuyizi')
    expect(result.xpIntoLevel).toBe(0)
    expect(result.xpForNextLevel).toBe(150)
  })

  it('returns level 3 (Omukugu) at 250 XP', () => {
    const result = getLevel(250)
    expect(result.level).toBe(3)
    expect(result.title).toBe('Omukugu')
    expect(result.titleEnglish).toBe('Skilled')
  })

  it('returns level 4 (Omukulu) at 500 XP', () => {
    const result = getLevel(500)
    expect(result.level).toBe(4)
    expect(result.title).toBe('Omukulu')
    expect(result.titleEnglish).toBe('Advanced')
  })

  it('returns level 5 (Mujjuvu) at 1000 XP', () => {
    const result = getLevel(1000)
    expect(result.level).toBe(5)
    expect(result.title).toBe('Mujjuvu')
    expect(result.titleEnglish).toBe('Expert')
    expect(result.xpForNextLevel).toBe(0)
    expect(result.progress).toBe(1)
  })

  it('stays at level 5 for XP above 1000', () => {
    const result = getLevel(5000)
    expect(result.level).toBe(5)
    expect(result.progress).toBe(1)
  })

  it('calculates progress correctly within a level', () => {
    const result = getLevel(175) // 75 XP into level 2 (100-250 range)
    expect(result.level).toBe(2)
    expect(result.xpIntoLevel).toBe(75)
    expect(result.xpForNextLevel).toBe(150)
    expect(result.progress).toBeCloseTo(0.5)
  })

  it('has correct threshold structure', () => {
    expect(LEVEL_THRESHOLDS).toHaveLength(5)
    expect(LEVEL_THRESHOLDS[0].minXp).toBe(0)
    expect(LEVEL_THRESHOLDS[4].minXp).toBe(1000)
  })
})

describe('getLevelUp', () => {
  it('detects level up from 1 to 2', () => {
    const result = getLevelUp(99, 100)
    expect(result.leveledUp).toBe(true)
    expect(result.newLevel?.level).toBe(2)
    expect(result.newLevel?.title).toBe('Omuyizi')
  })

  it('detects level up from 1 to 3 (big XP jump)', () => {
    const result = getLevelUp(50, 300)
    expect(result.leveledUp).toBe(true)
    expect(result.newLevel?.level).toBe(3)
  })

  it('returns false when staying in same level', () => {
    const result = getLevelUp(10, 50)
    expect(result.leveledUp).toBe(false)
    expect(result.newLevel).toBeNull()
  })

  it('returns false at max level', () => {
    const result = getLevelUp(1000, 2000)
    expect(result.leveledUp).toBe(false)
  })

  it('handles zero XP gain', () => {
    const result = getLevelUp(100, 100)
    expect(result.leveledUp).toBe(false)
  })
})
