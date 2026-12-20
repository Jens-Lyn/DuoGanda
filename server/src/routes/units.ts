import { PrismaClient } from '@prisma/client'

import { Router } from 'express'

const prisma = new PrismaClient()
export const unitsRouter = Router()

// GET /api/v1/units — list all units with lesson progress
unitsRouter.get('/', async (_req, res) => {
  try {
    const units = await prisma.unit.findMany({
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          include: {
            progress: true,
          },
        },
      },
    })

    const result = units.map((unit) => {
      const lessons = unit.lessons.map((lesson, index) => {
        const progress = lesson.progress[0]
        const completed = progress?.completed ?? false
        // A lesson is locked if the previous lesson in the unit is not completed
        const prevLesson = index > 0 ? unit.lessons[index - 1] : null
        const prevCompleted = prevLesson
          ? (prevLesson.progress[0]?.completed ?? false)
          : true
        const locked = !completed && !prevCompleted

        return {
          id: lesson.id,
          unitId: lesson.unitId,
          title: lesson.title,
          slug: lesson.slug,
          order: lesson.order,
          xpReward: lesson.xpReward,
          lessonType: lesson.lessonType,
          completed,
          score: progress?.score ?? null,
          locked,
        }
      })

      const completedLessons = lessons.filter((l) => l.completed).length

      return {
        id: unit.id,
        title: unit.title,
        description: unit.description,
        slug: unit.slug,
        order: unit.order,
        iconEmoji: unit.iconEmoji,
        colorHex: unit.colorHex,
        lessons,
        totalLessons: lessons.length,
        completedLessons,
      }
    })

    res.json({ data: result })
  } catch (error) {
    console.error('Error fetching units:', error)
    res.status(500).json({ error: 'Failed to fetch units', code: 'INTERNAL_ERROR' })
  }
})

// GET /api/v1/units/:slug/lessons — list lessons for a specific unit
unitsRouter.get('/:slug/lessons', async (req, res) => {
  try {
    const { slug } = req.params

    const unit = await prisma.unit.findUnique({
      where: { slug },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          include: {
            progress: true,
          },
        },
      },
    })

    if (!unit) {
      res.status(404).json({ error: 'Unit not found', code: 'NOT_FOUND' })
      return
    }

    const lessons = unit.lessons.map((lesson, index) => {
      const progress = lesson.progress[0]
      const completed = progress?.completed ?? false
      const prevLesson = index > 0 ? unit.lessons[index - 1] : null
      const prevCompleted = prevLesson
        ? (prevLesson.progress[0]?.completed ?? false)
        : true
      const locked = !completed && !prevCompleted

      return {
        id: lesson.id,
        unitId: lesson.unitId,
        title: lesson.title,
        slug: lesson.slug,
        order: lesson.order,
        xpReward: lesson.xpReward,
        lessonType: lesson.lessonType,
        completed,
        score: progress?.score ?? null,
        locked,
      }
    })

    res.json({
      data: {
        unit: {
          id: unit.id,
          title: unit.title,
          description: unit.description,
          slug: unit.slug,
          order: unit.order,
          iconEmoji: unit.iconEmoji,
          colorHex: unit.colorHex,
        },
        lessons,
      },
    })
  } catch (error) {
    console.error('Error fetching unit lessons:', error)
    res.status(500).json({ error: 'Failed to fetch lessons', code: 'INTERNAL_ERROR' })
  }
})
