import { PrismaClient } from '@prisma/client'

import { Router } from 'express'

import { getLevel } from '../../../shared/src/levels'

import { getStateWithRegen } from '../lib/hearts'

const prisma = new PrismaClient()
export const stateRouter = Router()

// GET /api/v1/state — full user state with level, daily progress, stats
stateRouter.get('/', async (_req, res) => {
  try {
    const state = await getStateWithRegen()
    const levelInfo = getLevel(state.totalXp)

    // XP earned today
    const startOfToday = new Date()
    startOfToday.setHours(0, 0, 0, 0)
    const todayProgress = await prisma.userProgress.findMany({
      where: {
        completedAt: { gte: startOfToday },
        completed: true,
      },
      select: { xpEarned: true },
    })
    const xpToday = todayProgress.reduce((sum, p) => sum + p.xpEarned, 0)

    // Stats
    const [wordsLearned, lessonsCompleted] = await Promise.all([
      prisma.userWord.count({ where: { strength: { gt: 0 } } }),
      prisma.userProgress.count({ where: { completed: true } }),
    ])

    res.json({
      data: {
        ...state,
        xpToday,
        dailyGoalProgress: Math.min(xpToday / state.dailyGoalXp, 1),
        level: levelInfo.level,
        levelTitle: levelInfo.title,
        levelTitleEnglish: levelInfo.titleEnglish,
        levelProgress: levelInfo.progress,
        xpIntoLevel: levelInfo.xpIntoLevel,
        xpForNextLevel: levelInfo.xpForNextLevel,
        wordsLearned,
        lessonsCompleted,
      },
    })
  } catch (error) {
    console.error('Error fetching state:', error)
    res.status(500).json({ error: 'Failed to fetch state', code: 'INTERNAL_ERROR' })
  }
})

// PATCH /api/v1/state — update profile settings
stateRouter.patch('/', async (req, res) => {
  try {
    const { dailyGoalXp, avatarEmoji, displayName } = req.body as {
      dailyGoalXp?: number
      avatarEmoji?: string
      displayName?: string
    }

    const data: Record<string, unknown> = {}
    if (typeof dailyGoalXp === 'number' && dailyGoalXp > 0) {
      data.dailyGoalXp = dailyGoalXp
    }
    if (typeof avatarEmoji === 'string' && avatarEmoji.length > 0) {
      data.avatarEmoji = avatarEmoji
    }
    if (typeof displayName === 'string' && displayName.trim().length > 0) {
      data.displayName = displayName.trim()
    }

    const updated = await prisma.streak.update({
      where: { id: 'default' },
      data,
    })

    res.json({
      data: {
        dailyGoalXp: updated.dailyGoalXp,
        avatarEmoji: updated.avatarEmoji,
        displayName: updated.displayName,
      },
    })
  } catch (error) {
    console.error('Error updating state:', error)
    res.status(500).json({ error: 'Failed to update state', code: 'INTERNAL_ERROR' })
  }
})

// POST /api/v1/state/reset — reset all progress (danger zone)
stateRouter.post('/reset', async (_req, res) => {
  try {
    await prisma.$transaction([
      prisma.userExercise.deleteMany(),
      prisma.userWord.deleteMany(),
      prisma.userProgress.deleteMany(),
      prisma.streak.update({
        where: { id: 'default' },
        data: {
          currentStreak: 0,
          longestStreak: 0,
          lastPracticeDate: null,
          totalXp: 0,
          hearts: 5,
          heartsUpdatedAt: new Date(),
        },
      }),
    ])

    res.json({ data: { reset: true } })
  } catch (error) {
    console.error('Error resetting progress:', error)
    res.status(500).json({ error: 'Failed to reset progress', code: 'INTERNAL_ERROR' })
  }
})
