import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockPrisma, mockStreak } = vi.hoisted(() => {
  const mockStreak = {
    id: 'default',
    currentStreak: 0,
    longestStreak: 0,
    lastPracticeDate: null,
    totalXp: 0,
    dailyGoalXp: 20,
    hearts: 5,
    maxHearts: 5,
    heartsUpdatedAt: new Date(),
    avatarEmoji: '😀',
    displayName: 'Learner',
  }

  const mockPrisma = {
    streak: {
      upsert: vi.fn().mockResolvedValue(mockStreak),
      update: vi.fn().mockResolvedValue(mockStreak),
      findUnique: vi.fn().mockResolvedValue(mockStreak),
    },
  }

  return { mockPrisma, mockStreak }
})

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    streak = mockPrisma.streak
  },
}))

import { getStateWithRegen, hasHearts, loseHeart } from './hearts'

describe('hearts regeneration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns current state when hearts are full', async () => {
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 5,
      maxHearts: 5,
      heartsUpdatedAt: new Date(),
    })

    const state = await getStateWithRegen()
    expect(state.hearts).toBe(5)
    expect(mockPrisma.streak.update).not.toHaveBeenCalled()
  })

  it('regenerates 1 heart after 30 minutes', async () => {
    const thirtyOneMinsAgo = new Date(Date.now() - 31 * 60000)
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 3,
      maxHearts: 5,
      heartsUpdatedAt: thirtyOneMinsAgo,
    })
    mockPrisma.streak.update.mockResolvedValue({
      ...mockStreak,
      hearts: 4,
      maxHearts: 5,
    })

    const state = await getStateWithRegen()
    expect(mockPrisma.streak.update).toHaveBeenCalled()
    expect(state.hearts).toBe(4)
  })

  it('regenerates multiple hearts after long absence', async () => {
    const twoHoursAgo = new Date(Date.now() - 120 * 60000)
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 1,
      maxHearts: 5,
      heartsUpdatedAt: twoHoursAgo,
    })
    mockPrisma.streak.update.mockResolvedValue({
      ...mockStreak,
      hearts: 5,
      maxHearts: 5,
    })

    const state = await getStateWithRegen()
    expect(mockPrisma.streak.update).toHaveBeenCalled()
    expect(state.hearts).toBe(5)
  })

  it('caps regeneration at maxHearts', async () => {
    const longAgo = new Date(Date.now() - 600 * 60000)
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 4,
      maxHearts: 5,
      heartsUpdatedAt: longAgo,
    })
    mockPrisma.streak.update.mockResolvedValue({
      ...mockStreak,
      hearts: 5,
      maxHearts: 5,
    })

    const state = await getStateWithRegen()
    expect(state.hearts).toBe(5)
  })

  it('does not regenerate when hearts are full', async () => {
    const longAgo = new Date(Date.now() - 600 * 60000)
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 5,
      maxHearts: 5,
      heartsUpdatedAt: longAgo,
    })

    await getStateWithRegen()
    expect(mockPrisma.streak.update).not.toHaveBeenCalled()
  })
})

describe('loseHeart', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('decrements hearts by 1', async () => {
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 3,
      heartsUpdatedAt: new Date(),
    })
    mockPrisma.streak.update.mockResolvedValue({
      ...mockStreak,
      hearts: 2,
    })

    const result = await loseHeart()
    expect(result).toBe(2)
  })

  it('returns 0 when already at 0 hearts', async () => {
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 0,
      heartsUpdatedAt: new Date(),
    })

    const result = await loseHeart()
    expect(result).toBe(0)
    expect(mockPrisma.streak.update).not.toHaveBeenCalled()
  })
})

describe('hasHearts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns true when hearts > 0', async () => {
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 3,
      heartsUpdatedAt: new Date(),
    })

    expect(await hasHearts()).toBe(true)
  })

  it('returns false when hearts = 0', async () => {
    mockPrisma.streak.upsert.mockResolvedValue({
      ...mockStreak,
      hearts: 0,
      heartsUpdatedAt: new Date(),
    })

    expect(await hasHearts()).toBe(false)
  })
})
