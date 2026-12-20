import { render, screen } from '@testing-library/react'

import { describe, expect, it } from 'vitest'

import type { LessonWithProgress } from '@shared/index'

import { LessonNode } from './LessonNode'

function makeLesson(overrides: Partial<LessonWithProgress> = {}): LessonWithProgress {
  return {
    id: 'test-lesson',
    unitId: 'test-unit',
    title: 'Test Lesson',
    slug: 'test-lesson',
    order: 1,
    xpReward: 10,
    lessonType: 'STANDARD',
    completed: false,
    score: null,
    locked: false,
    ...overrides,
  }
}

describe('LessonNode', () => {
  it('renders locked state with lock icon', () => {
    const lesson = makeLesson({ locked: true })
    render(<LessonNode lesson={lesson} />)
    expect(screen.getByText('🔒')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('renders available state with play icon', () => {
    const lesson = makeLesson({ locked: false, completed: false })
    render(<LessonNode lesson={lesson} />)
    expect(screen.getByText('▶')).toBeInTheDocument()
    expect(screen.getByRole('button')).not.toBeDisabled()
  })

  it('renders completed state with check icon', () => {
    const lesson = makeLesson({ completed: true, locked: false })
    render(<LessonNode lesson={lesson} />)
    expect(screen.getByText('✓')).toBeInTheDocument()
  })

  it('renders unit test with trophy icon when available', () => {
    const lesson = makeLesson({ lessonType: 'UNIT_TEST', locked: false, completed: false })
    render(<LessonNode lesson={lesson} />)
    expect(screen.getByText('🏆')).toBeInTheDocument()
  })

  it('renders unit test with trophy icon when completed', () => {
    const lesson = makeLesson({ lessonType: 'UNIT_TEST', completed: true })
    render(<LessonNode lesson={lesson} />)
    expect(screen.getByText('🏆')).toBeInTheDocument()
  })

  it('shows title and XP in tooltip', () => {
    const lesson = makeLesson({ title: 'Basic Greetings', xpReward: 15 })
    render(<LessonNode lesson={lesson} />)
    expect(screen.getByRole('button')).toHaveAttribute(
      'title',
      'Basic Greetings (+15 XP)',
    )
  })
})
