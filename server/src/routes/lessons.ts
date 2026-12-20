import { PrismaClient } from '@prisma/client'

import { Router } from 'express'

import { getLevel, getLevelUp } from '../../../shared/src/levels'
import { calculateStrength, getNextReviewDate } from '../../../shared/src/srs'

import { getStateWithRegen, hasHearts, loseHeart } from '../lib/hearts'

const prisma = new PrismaClient()
export const lessonsRouter = Router()
export const exercisesRouter = Router()

// GET /api/v1/lessons/:slug/exercises — get lesson with exercises (answers stripped)
lessonsRouter.get('/:slug/exercises', async (req, res) => {
  try {
    const { slug } = req.params

    const canPlay = await hasHearts()
    if (!canPlay) {
      res.status(403).json({ error: 'No hearts remaining', code: 'NO_HEARTS' })
      return
    }

    const lesson = await prisma.lesson.findUnique({
      where: { slug },
      include: {
        unit: true,
        exercises: {
          orderBy: { order: 'asc' },
          include: {
            options: { orderBy: { order: 'asc' } },
          },
        },
      },
    })

    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found', code: 'NOT_FOUND' })
      return
    }

    const state = await getStateWithRegen()

    res.json({
      data: {
        lesson: {
          id: lesson.id,
          title: lesson.title,
          slug: lesson.slug,
          xpReward: lesson.xpReward,
          lessonType: lesson.lessonType,
          unit: {
            title: lesson.unit.title,
            colorHex: lesson.unit.colorHex,
          },
        },
        exercises: lesson.exercises.map((ex) => ({
          id: ex.id,
          lessonId: ex.lessonId,
          type: ex.type,
          prompt: ex.prompt,
          order: ex.order,
          options: ex.options.map((opt) => ({
            id: opt.id,
            text: opt.text,
            order: opt.order,
            pairId: opt.pairId,
            matchSide: opt.matchSide,
          })),
        })),
        hearts: state.hearts,
        maxHearts: state.maxHearts,
      },
    })
  } catch (error) {
    console.error('Error fetching lesson exercises:', error)
    res.status(500).json({ error: 'Failed to fetch exercises', code: 'INTERNAL_ERROR' })
  }
})

// POST /api/v1/exercises/:id/attempt — submit an answer
exercisesRouter.post('/:id/attempt', async (req, res) => {
  try {
    const { id } = req.params
    const { response } = req.body as { response: string | string[] }

    const exercise = await prisma.exercise.findUnique({
      where: { id },
      include: {
        options: { orderBy: { order: 'asc' } },
        words: { include: { word: true } },
      },
    })

    if (!exercise) {
      res.status(404).json({ error: 'Exercise not found', code: 'NOT_FOUND' })
      return
    }

    let isCorrect = false
    let correctAnswer: string | null = null

    switch (exercise.type) {
      case 'MULTIPLE_CHOICE':
      case 'FILL_BLANK':
      case 'NOUN_CLASS_AGREEMENT': {
        const correct = exercise.options.find((o) => o.isCorrect)
        correctAnswer = correct?.text ?? null
        isCorrect =
          typeof response === 'string' &&
          response.trim().toLowerCase() === (correct?.text ?? '').trim().toLowerCase()
        break
      }

      case 'TRANSLATE_TO_LUGANDA':
      case 'TRANSLATE_TO_ENGLISH': {
        const correct = exercise.options.find((o) => o.isCorrect)
        correctAnswer = correct?.text ?? null
        isCorrect =
          typeof response === 'string' &&
          response.trim().toLowerCase() === (correct?.text ?? '').trim().toLowerCase()
        break
      }

      case 'MATCHING': {
        if (!Array.isArray(response)) {
          isCorrect = false
          break
        }
        // response is array of { sourceId: string, targetId: string }
        // We receive pairId mappings: [{ pairId: 'p1', matched: true }, ...]
        // Simpler: client sends array of "sourceText|targetText" strings
        const pairs = exercise.options.reduce<
          Record<string, { source: string; target: string }>
        >((acc, opt) => {
          if (!opt.pairId) return acc
          if (!acc[opt.pairId]) acc[opt.pairId] = { source: '', target: '' }
          if (opt.matchSide === 'source') acc[opt.pairId].source = opt.text
          if (opt.matchSide === 'target') acc[opt.pairId].target = opt.text
          return acc
        }, {})

        const expectedPairs = Object.values(pairs).map(
          (p) => `${p.source}|||${p.target}`,
        )
        const userPairs = (response as string[]).map((r) => r.trim())
        isCorrect =
          userPairs.length === expectedPairs.length &&
          expectedPairs.every((ep) => userPairs.includes(ep))
        correctAnswer = expectedPairs.join(', ')
        break
      }

      default:
        isCorrect = false
    }

    // Record the attempt
    await prisma.userExercise.create({
      data: {
        exerciseId: id,
        isCorrect,
        response: typeof response === 'string' ? response : JSON.stringify(response),
      },
    })

    // Update SRS for linked words
    const now = new Date()
    for (const ew of exercise.words) {
      const existing = await prisma.userWord.findUnique({
        where: { wordId: ew.wordId },
      })
      const currentStrength = existing?.strength ?? 0
      const newStrength = calculateStrength(currentStrength, isCorrect)
      const nextReview = getNextReviewDate(newStrength, now)

      await prisma.userWord.upsert({
        where: { wordId: ew.wordId },
        update: {
          strength: newStrength,
          lastReviewed: now,
          nextReview,
          reviewCount: { increment: 1 },
          correctCount: isCorrect ? { increment: 1 } : undefined,
          incorrectCount: !isCorrect ? { increment: 1 } : undefined,
        },
        create: {
          wordId: ew.wordId,
          strength: newStrength,
          lastReviewed: now,
          nextReview,
          reviewCount: 1,
          correctCount: isCorrect ? 1 : 0,
          incorrectCount: isCorrect ? 0 : 1,
        },
      })
    }

    // Lose a heart on wrong answer
    let heartsRemaining = (await getStateWithRegen()).hearts
    if (!isCorrect) {
      heartsRemaining = await loseHeart()
    }

    res.json({
      data: {
        correct: isCorrect,
        correctAnswer: isCorrect ? null : correctAnswer,
        heartsRemaining,
      },
    })
  } catch (error) {
    console.error('Error processing attempt:', error)
    res.status(500).json({ error: 'Failed to process attempt', code: 'INTERNAL_ERROR' })
  }
})

// POST /api/v1/lessons/:slug/complete — mark lesson complete, award XP
lessonsRouter.post('/:slug/complete', async (req, res) => {
  try {
    const { slug } = req.params
    const { correctCount, totalCount } = req.body as {
      correctCount: number
      totalCount: number
    }

    const lesson = await prisma.lesson.findUnique({
      where: { slug },
      include: { unit: true },
    })

    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found', code: 'NOT_FOUND' })
      return
    }

    const state = await getStateWithRegen()
    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0

    // XP: base reward + 2 per remaining heart + 5 bonus for perfect score
    const heartBonus = state.hearts * 2
    const perfectBonus = correctCount === totalCount ? 5 : 0
    const xpEarned = lesson.xpReward + heartBonus + perfectBonus

    // Update or create progress
    await prisma.userProgress.upsert({
      where: { lessonId: lesson.id },
      update: {
        completed: true,
        score,
        xpEarned,
        completedAt: new Date(),
      },
      create: {
        unitId: lesson.unitId,
        lessonId: lesson.id,
        completed: true,
        score,
        xpEarned,
        completedAt: new Date(),
      },
    })

    // Update streak and XP
    const now = new Date()
    const lastPractice = state.currentStreak > 0
      ? await prisma.streak.findUnique({ where: { id: 'default' } })
      : null

    let newStreak = 1
    if (lastPractice?.lastPracticeDate) {
      const daysSinceLastPractice = Math.floor(
        (now.getTime() - lastPractice.lastPracticeDate.getTime()) / 86400000,
      )
      if (daysSinceLastPractice === 0) {
        newStreak = lastPractice.currentStreak // same day, keep streak
      } else if (daysSinceLastPractice === 1) {
        newStreak = lastPractice.currentStreak + 1 // consecutive day
      } else {
        newStreak = 1 // streak broken
      }
    }

    const updatedStreak = await prisma.streak.update({
      where: { id: 'default' },
      data: {
        totalXp: state.totalXp + xpEarned,
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, state.longestStreak),
        lastPracticeDate: now,
      },
    })

    const levelUp = getLevelUp(state.totalXp, updatedStreak.totalXp)
    const newLevelInfo = levelUp.leveledUp ? getLevel(updatedStreak.totalXp) : null

    res.json({
      data: {
        xpEarned,
        totalXp: updatedStreak.totalXp,
        currentStreak: updatedStreak.currentStreak,
        heartsRemaining: updatedStreak.hearts,
        score,
        leveledUp: levelUp.leveledUp,
        newLevel: newLevelInfo?.level ?? null,
        newLevelTitle: newLevelInfo?.title ?? null,
      },
    })
  } catch (error) {
    console.error('Error completing lesson:', error)
    res.status(500).json({ error: 'Failed to complete lesson', code: 'INTERNAL_ERROR' })
  }
})
