import { PrismaClient } from '@prisma/client'

import { Router } from 'express'

import {
  calculateStrength,
  getNextReviewDate,
  getStrengthLabel,
} from '../../../shared/src/srs'

const prisma = new PrismaClient()
export const reviewRouter = Router()

function toReviewWord(uw: {
  id: string
  wordId: string
  strength: number
  lastReviewed: Date | null
  nextReview: Date | null
  reviewCount: number
  correctCount: number
  incorrectCount: number
  word: {
    luganda: string
    english: string
    partOfSpeech: string | null
    nounClass: string | null
    pluralForm: string | null
    exampleSentence: string | null
    unit: { title: string; colorHex: string }
  }
}) {
  return {
    id: uw.id,
    wordId: uw.wordId,
    luganda: uw.word.luganda,
    english: uw.word.english,
    partOfSpeech: uw.word.partOfSpeech,
    nounClass: uw.word.nounClass,
    pluralForm: uw.word.pluralForm,
    exampleSentence: uw.word.exampleSentence,
    strength: uw.strength,
    strengthLabel: getStrengthLabel(uw.strength),
    lastReviewed: uw.lastReviewed?.toISOString() ?? null,
    nextReview: uw.nextReview?.toISOString() ?? null,
    reviewCount: uw.reviewCount,
    correctCount: uw.correctCount,
    incorrectCount: uw.incorrectCount,
    unitTitle: uw.word.unit.title,
    unitColorHex: uw.word.unit.colorHex,
  }
}

// GET /api/v1/review/due — words due for review
reviewRouter.get('/due', async (_req, res) => {
  try {
    const now = new Date()
    const dueWords = await prisma.userWord.findMany({
      where: {
        OR: [
          { nextReview: { lte: now } },
          { nextReview: null, strength: { gt: 0 } },
        ],
      },
      include: {
        word: { include: { unit: true } },
      },
      orderBy: [{ strength: 'asc' }, { nextReview: 'asc' }],
    })

    res.json({ data: dueWords.map(toReviewWord) })
  } catch (error) {
    console.error('Error fetching due words:', error)
    res.status(500).json({ error: 'Failed to fetch due words', code: 'INTERNAL_ERROR' })
  }
})

// GET /api/v1/review/stats — strength breakdown per unit
reviewRouter.get('/stats', async (_req, res) => {
  try {
    const now = new Date()
    const allWords = await prisma.userWord.findMany({
      include: {
        word: { include: { unit: true } },
      },
      orderBy: { strength: 'asc' },
    })

    const dueCount = allWords.filter(
      (uw) =>
        !uw.nextReview ||
        uw.nextReview.getTime() <= now.getTime(),
    ).length

    const masteredCount = allWords.filter((uw) => uw.strength >= 5).length
    const averageStrength =
      allWords.length > 0
        ? allWords.reduce((sum, uw) => sum + uw.strength, 0) / allWords.length
        : 0

    // Group by unit
    const unitMap = new Map<string, {
      unitId: string
      unitTitle: string
      unitColorHex: string
      words: ReturnType<typeof toReviewWord>[]
    }>()

    for (const uw of allWords) {
      const unit = uw.word.unit
      if (!unitMap.has(unit.title)) {
        unitMap.set(unit.title, {
          unitId: unit.title,
          unitTitle: unit.title,
          unitColorHex: unit.colorHex,
          words: [],
        })
      }
      unitMap.get(unit.title)!.words.push(toReviewWord(uw))
    }

    res.json({
      data: {
        totalWords: allWords.length,
        dueCount,
        masteredCount,
        averageStrength: Math.round(averageStrength * 10) / 10,
        units: Array.from(unitMap.values()),
      },
    })
  } catch (error) {
    console.error('Error fetching review stats:', error)
    res.status(500).json({ error: 'Failed to fetch review stats', code: 'INTERNAL_ERROR' })
  }
})

// POST /api/v1/review/:wordId — submit review result (heart-free)
reviewRouter.post('/:wordId', async (req, res) => {
  try {
    const { wordId } = req.params
    const { correct } = req.body as { correct: boolean }

    const userWord = await prisma.userWord.findUnique({
      where: { wordId },
    })

    if (!userWord) {
      res.status(404).json({ error: 'Word not in learning queue', code: 'NOT_FOUND' })
      return
    }

    const now = new Date()
    const newStrength = calculateStrength(userWord.strength, correct)
    const nextReview = getNextReviewDate(newStrength, now)

    const updated = await prisma.userWord.update({
      where: { wordId },
      data: {
        strength: newStrength,
        lastReviewed: now,
        nextReview,
        reviewCount: { increment: 1 },
        correctCount: correct ? { increment: 1 } : undefined,
        incorrectCount: !correct ? { increment: 1 } : undefined,
      },
    })

    res.json({
      data: {
        newStrength: updated.strength,
        strengthLabel: getStrengthLabel(updated.strength),
        nextReview: updated.nextReview?.toISOString() ?? null,
      },
    })
  } catch (error) {
    console.error('Error processing review:', error)
    res.status(500).json({ error: 'Failed to process review', code: 'INTERNAL_ERROR' })
  }
})
