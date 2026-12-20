import { render, screen } from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import { describe, expect, it, vi } from 'vitest'

import type { Exercise } from '@shared/index'

import {
  FillBlankExercise,
  MatchingExercise,
  MultipleChoiceExercise,
  NounClassExercise,
  TranslationExercise,
} from './ExerciseTypes'

function makeExercise(overrides: Partial<Exercise> = {}): Exercise {
  return {
    id: 'ex-1',
    lessonId: 'lesson-1',
    type: 'MULTIPLE_CHOICE',
    prompt: 'Test prompt',
    order: 1,
    options: [
      { id: 'opt-1', text: 'Option A', order: 1, pairId: null, matchSide: null },
      { id: 'opt-2', text: 'Option B', order: 2, pairId: null, matchSide: null },
    ],
    ...overrides,
  }
}

describe('MultipleChoiceExercise', () => {
  it('renders all options as buttons', () => {
    const exercise = makeExercise()
    render(
      <MultipleChoiceExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText('Option A')).toBeInTheDocument()
    expect(screen.getByText('Option B')).toBeInTheDocument()
  })

  it('calls onSelect when option is clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const exercise = makeExercise()
    render(
      <MultipleChoiceExercise
        exercise={exercise}
        selected={null}
        onSelect={onSelect}
        disabled={false}
      />,
    )
    await user.click(screen.getByText('Option A'))
    expect(onSelect).toHaveBeenCalledWith('Option A')
  })

  it('highlights selected option', () => {
    const exercise = makeExercise()
    render(
      <MultipleChoiceExercise
        exercise={exercise}
        selected="Option A"
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    const button = screen.getByText('Option A').closest('button')
    expect(button).toHaveClass('bg-uganda-red')
  })

  it('disables buttons when disabled prop is true', () => {
    const exercise = makeExercise()
    render(
      <MultipleChoiceExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={true}
      />,
    )
    expect(screen.getByText('Option A').closest('button')).toBeDisabled()
  })
})

describe('TranslationExercise', () => {
  it('renders text input', () => {
    const exercise = makeExercise({ type: 'TRANSLATE_TO_LUGANDA' })
    render(
      <TranslationExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByPlaceholderText('Type your answer...')).toBeInTheDocument()
  })

  it('calls onSelect when typing', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const exercise = makeExercise({ type: 'TRANSLATE_TO_LUGANDA' })
    render(
      <TranslationExercise
        exercise={exercise}
        selected=""
        onSelect={onSelect}
        disabled={false}
      />,
    )
    await user.type(screen.getByPlaceholderText('Type your answer...'), 'W')
    expect(onSelect).toHaveBeenCalled()
  })

  it('shows current value', () => {
    const exercise = makeExercise({ type: 'TRANSLATE_TO_LUGANDA' })
    render(
      <TranslationExercise
        exercise={exercise}
        selected="Webale"
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByDisplayValue('Webale')).toBeInTheDocument()
  })
})

describe('FillBlankExercise', () => {
  it('renders prompt with blank', () => {
    const exercise = makeExercise({
      type: 'FILL_BLANK',
      prompt: 'Wasuze ___, ssebo!',
    })
    render(
      <FillBlankExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText(/Wasuze/)).toBeInTheDocument()
  })

  it('renders option buttons', () => {
    const exercise = makeExercise({ type: 'FILL_BLANK', prompt: 'Wasuze ___, ssebo!' })
    render(
      <FillBlankExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText('Option A')).toBeInTheDocument()
  })

  it('shows selected word in the blank', () => {
    const exercise = makeExercise({ type: 'FILL_BLANK', prompt: 'Wasuze ___, ssebo!' })
    render(
      <FillBlankExercise
        exercise={exercise}
        selected="otya"
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText('otya')).toBeInTheDocument()
  })
})

describe('NounClassExercise', () => {
  it('renders class options in grid', () => {
    const exercise = makeExercise({
      type: 'NOUN_CLASS_AGREEMENT',
      options: [
        { id: 'opt-1', text: 'Class I', order: 1, pairId: null, matchSide: null },
        { id: 'opt-2', text: 'Class II', order: 2, pairId: null, matchSide: null },
        { id: 'opt-3', text: 'Class IV', order: 3, pairId: null, matchSide: null },
        { id: 'opt-4', text: 'Class VI', order: 4, pairId: null, matchSide: null },
      ],
    })
    render(
      <NounClassExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText('Class I')).toBeInTheDocument()
    expect(screen.getByText('Class II')).toBeInTheDocument()
    expect(screen.getByText('Class IV')).toBeInTheDocument()
    expect(screen.getByText('Class VI')).toBeInTheDocument()
  })

  it('shows helpful description text', () => {
    const exercise = makeExercise({ type: 'NOUN_CLASS_AGREEMENT' })
    render(
      <NounClassExercise
        exercise={exercise}
        selected={null}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText(/Luganda nouns are grouped into classes/)).toBeInTheDocument()
  })
})

describe('MatchingExercise', () => {
  const matchingExercise = makeExercise({
    type: 'MATCHING',
    options: [
      { id: 's1', text: 'Webale', order: 1, pairId: 'p1', matchSide: 'source' },
      { id: 's2', text: 'Ssebo', order: 2, pairId: 'p2', matchSide: 'source' },
      { id: 't1', text: 'Thank you', order: 3, pairId: 'p1', matchSide: 'target' },
      { id: 't2', text: 'Sir', order: 4, pairId: 'p2', matchSide: 'target' },
    ],
  })

  it('renders source and target columns', () => {
    render(
      <MatchingExercise
        exercise={matchingExercise}
        selected={[]}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText('Webale')).toBeInTheDocument()
    expect(screen.getByText('Ssebo')).toBeInTheDocument()
    expect(screen.getByText('Thank you')).toBeInTheDocument()
    expect(screen.getByText('Sir')).toBeInTheDocument()
  })

  it('shows instruction text', () => {
    render(
      <MatchingExercise
        exercise={matchingExercise}
        selected={[]}
        onSelect={vi.fn()}
        disabled={false}
      />,
    )
    expect(screen.getByText(/Tap a Luganda word/)).toBeInTheDocument()
  })

  it('calls onSelect when source is clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <MatchingExercise
        exercise={matchingExercise}
        selected={[]}
        onSelect={onSelect}
        disabled={false}
      />,
    )
    await user.click(screen.getByText('Webale'))
    expect(onSelect).toHaveBeenCalled()
  })
})
