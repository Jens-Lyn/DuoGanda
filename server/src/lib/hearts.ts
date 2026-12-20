import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const REGEN_MINUTES_PER_HEART = 30

export interface HeartsState {
  hearts: number
  maxHearts: number
  totalXp: number
  currentStreak: number
  longestStreak: number
  dailyGoalXp: number
  avatarEmoji: string
  displayName: string
}

export async function getStateWithRegen(): Promise<HeartsState> {
  const streak = await prisma.streak.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' },
  })

  const now = new Date()
  const msSinceUpdate = now.getTime() - streak.heartsUpdatedAt.getTime()
  const minutesSinceUpdate = Math.floor(msSinceUpdate / 60000)
  const heartsToRegen = Math.floor(minutesSinceUpdate / REGEN_MINUTES_PER_HEART)

  if (heartsToRegen > 0 && streak.hearts < streak.maxHearts) {
    const newHearts = Math.min(streak.hearts + heartsToRegen, streak.maxHearts)
    const updated = await prisma.streak.update({
      where: { id: 'default' },
      data: {
        hearts: newHearts,
        heartsUpdatedAt: now,
      },
    })
    return {
      hearts: updated.hearts,
      maxHearts: updated.maxHearts,
      totalXp: updated.totalXp,
      currentStreak: updated.currentStreak,
      longestStreak: updated.longestStreak,
      dailyGoalXp: updated.dailyGoalXp,
      avatarEmoji: updated.avatarEmoji,
      displayName: updated.displayName,
    }
  }

  return {
    hearts: streak.hearts,
    maxHearts: streak.maxHearts,
    totalXp: streak.totalXp,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    dailyGoalXp: streak.dailyGoalXp,
    avatarEmoji: streak.avatarEmoji,
    displayName: streak.displayName,
  }
}

export async function loseHeart(): Promise<number> {
  const state = await getStateWithRegen()
  if (state.hearts <= 0) return 0

  const updated = await prisma.streak.update({
    where: { id: 'default' },
    data: {
      hearts: state.hearts - 1,
      heartsUpdatedAt: new Date(),
    },
  })
  return updated.hearts
}

export async function hasHearts(): Promise<boolean> {
  const state = await getStateWithRegen()
  return state.hearts > 0
}
