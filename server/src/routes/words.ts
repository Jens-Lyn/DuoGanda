import { PrismaClient } from '@prisma/client'

import { Router } from 'express'

import { getStrengthLabel } from '../../../shared/src/srs'

const prisma = new PrismaClient()
export const wordsRouter = Router()

// GET /api/v1/words — list words with search, filter, pagination
wordsRouter.get('/', async (req, res) => {
  try {
    const search = (req.query.search as string | undefined)?.trim() ?? ''
    const unit = (req.query.unit as string | undefined)?.trim() ?? ''
    const strength = (req.query.strength as string | undefined)?.trim() ?? ''
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1', 10))
    const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) ?? '20', 10)))
    const skip = (page - 1) * limit

    // Build where clause
    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { luganda: { contains: search, mode: 'insensitive' } },
        { english: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (unit) {
      where.unit = { slug: unit }
    }

    // Strength filter applies to UserWord relation
    if (strength) {
      const strengthWhere: Record<string, unknown> = {}
      if (strength === 'low') strengthWhere.strength = { lte: 2 }
      if (strength === 'medium') strengthWhere.strength = { gte: 3, lte: 4 }
      if (strength === 'high') strengthWhere.strength = { gte: 5 }
      where.userProgress = { some: strengthWhere }
    }

    const [words, total] = await Promise.all([
      prisma.word.findMany({
        where,
        include: {
          unit: true,
          userProgress: true,
        },
        orderBy: [{ unit: { order: 'asc' } }, { luganda: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.word.count({ where }),
    ])

    const result = words.map((w) => {
      const uw = w.userProgress[0]
      return {
        id: w.id,
        luganda: w.luganda,
        english: w.english,
        partOfSpeech: w.partOfSpeech,
        nounClass: w.nounClass,
        pluralForm: w.pluralForm,
        verbStem: w.verbStem,
        exampleSentence: w.exampleSentence,
        strength: uw?.strength ?? 0,
        strengthLabel: getStrengthLabel(uw?.strength ?? 0),
        reviewCount: uw?.reviewCount ?? 0,
        correctCount: uw?.correctCount ?? 0,
        incorrectCount: uw?.incorrectCount ?? 0,
        unitTitle: w.unit.title,
        unitColorHex: w.unit.colorHex,
        unitSlug: w.unit.slug,
      }
    })

    res.json({
      data: {
        words: result,
        total,
        page,
        limit,
        hasMore: skip + words.length < total,
      },
    })
  } catch (error) {
    console.error('Error fetching words:', error)
    res.status(500).json({ error: 'Failed to fetch words', code: 'INTERNAL_ERROR' })
  }
})

// GET /api/v1/words/filters — available units for filter dropdown
wordsRouter.get('/filters', async (_req, res) => {
  try {
    const units = await prisma.unit.findMany({
      orderBy: { order: 'asc' },
      select: { slug: true, title: true, colorHex: true },
    })
    res.json({ data: units })
  } catch (error) {
    console.error('Error fetching filters:', error)
    res.status(500).json({ error: 'Failed to fetch filters', code: 'INTERNAL_ERROR' })
  }
})

// GET /api/v1/words/:id — single word detail
wordsRouter.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const word = await prisma.word.findUnique({
      where: { id },
      include: {
        unit: true,
        userProgress: true,
      },
    })

    if (!word) {
      res.status(404).json({ error: 'Word not found', code: 'NOT_FOUND' })
      return
    }

    const uw = word.userProgress[0]
    res.json({
      data: {
        id: word.id,
        luganda: word.luganda,
        english: word.english,
        partOfSpeech: word.partOfSpeech,
        nounClass: word.nounClass,
        pluralForm: word.pluralForm,
        verbStem: word.verbStem,
        exampleSentence: word.exampleSentence,
        strength: uw?.strength ?? 0,
        strengthLabel: getStrengthLabel(uw?.strength ?? 0),
        reviewCount: uw?.reviewCount ?? 0,
        correctCount: uw?.correctCount ?? 0,
        incorrectCount: uw?.incorrectCount ?? 0,
        lastReviewed: uw?.lastReviewed?.toISOString() ?? null,
        nextReview: uw?.nextReview?.toISOString() ?? null,
        unitTitle: word.unit.title,
        unitColorHex: word.unit.colorHex,
        unitSlug: word.unit.slug,
      },
    })
  } catch (error) {
    console.error('Error fetching word:', error)
    res.status(500).json({ error: 'Failed to fetch word', code: 'INTERNAL_ERROR' })
  }
})
