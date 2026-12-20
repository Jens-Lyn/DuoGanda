import { useCallback, useEffect, useState } from 'react'

import { useNavigate, useParams } from 'react-router-dom'

import type {
  AttemptResult,
  Exercise,
  ExerciseType,
  Lesson,
  LessonCompleteResult,
} from '@shared/index'

import { fetchApi } from '../lib/api'

import {
  FillBlankExercise,
  MatchingExercise,
  MultipleChoiceExercise,
  NounClassExercise,
  TranslationExercise,
} from '../components/exercises/ExerciseTypes'
import { XpCounter } from '../components/XpCounter'
import { LevelUpOverlay } from '../components/LevelUpOverlay'

interface LessonData {
  lesson: Lesson & { unit: { title: string; colorHex: string } }
  exercises: Exercise[]
  hearts: number
  maxHearts: number
}

type Phase = 'answering' | 'feedback' | 'complete' | 'out-of-hearts'

export default function LessonPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const [data, setData] = useState<LessonData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [hearts, setHearts] = useState(5)
  const [maxHearts, setMaxHearts] = useState(5)
  const [selected, setSelected] = useState<string | string[] | null>(null)
  const [phase, setPhase] = useState<Phase>('answering')
  const [lastResult, setLastResult] = useState<AttemptResult | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [completeResult, setCompleteResult] = useState<LessonCompleteResult | null>(null)
  const [showLevelUp, setShowLevelUp] = useState(false)

  useEffect(() => {
    if (!slug) return
    fetchApi<LessonData>(`/lessons/${slug}/exercises`)
      .then((d) => {
        setData(d)
        setHearts(d.hearts)
        setMaxHearts(d.maxHearts)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  const currentExercise = data?.exercises[currentIndex]
  const totalExercises = data?.exercises.length ?? 0
  const progress = totalExercises > 0 ? (currentIndex / totalExercises) * 100 : 0

  const handleCheck = useCallback(async () => {
    if (!currentExercise || !selected) return

    try {
      const result = await fetchApi<AttemptResult>(
        `/exercises/${currentExercise.id}/attempt`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ response: selected }),
        },
      )
      setLastResult(result)
      setHearts(result.heartsRemaining)
      if (result.correct) setCorrectCount((c) => c + 1)
      setPhase('feedback')

      if (result.heartsRemaining <= 0) {
        setPhase('out-of-hearts')
      }
    } catch (e) {
      setError((e as Error).message)
    }
  }, [currentExercise, selected])

  const handleContinue = useCallback(async () => {
    if (!data || !slug) return

    if (currentIndex + 1 >= totalExercises) {
      // Lesson complete
      try {
        const result = await fetchApi<LessonCompleteResult>(
          `/lessons/${slug}/complete`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correctCount, totalCount: totalExercises }),
          },
        )
        setCompleteResult(result)
        if (result.leveledUp) setShowLevelUp(true)
        setPhase('complete')
      } catch (e) {
        setError((e as Error).message)
      }
    } else {
      setCurrentIndex((i) => i + 1)
      setSelected(null)
      setLastResult(null)
      setPhase('answering')
    }
  }, [data, slug, currentIndex, totalExercises, correctCount])

  const canCheck = selected !== null && selected !== '' &&
    (typeof selected !== 'object' || selected.length > 0)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white">
        <p className="text-uganda-grey">Loading lesson...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white p-4">
        <div className="rounded-2xl border-2 border-uganda-red p-6 text-center">
          <p className="mb-2 font-bold text-uganda-red">Error</p>
          <p className="mb-4 text-sm text-uganda-grey">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="rounded-lg bg-uganda-red px-4 py-2 text-white"
          >
            Back to Path
          </button>
        </div>
      </div>
    )
  }

  if (!data || !currentExercise) return null

  // Out of hearts screen
  if (phase === 'out-of-hearts') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-uganda-white p-4">
        <div className="w-full max-w-md text-center">
          <p className="mb-4 text-6xl">💔</p>
          <h2 className="mb-2 text-2xl font-bold text-uganda-black">Out of hearts!</h2>
          <p className="mb-6 text-uganda-grey">
            Hearts regenerate over time. Come back later to continue learning.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full rounded-xl bg-uganda-red py-3 font-bold text-white"
          >
            Back to Path
          </button>
        </div>
      </div>
    )
  }

  // Lesson complete screen
  if (phase === 'complete' && completeResult) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-uganda-white p-4">
        {showLevelUp && completeResult.newLevel && completeResult.newLevelTitle && (
          <LevelUpOverlay
            level={completeResult.newLevel}
            title={completeResult.newLevelTitle}
            titleEnglish=""
            onDismiss={() => setShowLevelUp(false)}
          />
        )}
        <div className="w-full max-w-md text-center">
          <p className="mb-4 text-6xl">🎉</p>
          <h2 className="mb-6 text-2xl font-bold text-uganda-black">Lesson Complete!</h2>

          <div className="mb-6 flex justify-center gap-4">
            <div className="rounded-2xl border-2 border-uganda-yellow bg-uganda-white p-4">
              <p className="text-2xl font-bold text-uganda-yellow">
                <XpCounter target={completeResult.xpEarned} className="text-uganda-yellow" />
              </p>
              <p className="text-xs text-uganda-grey">XP earned</p>
            </div>
            <div className="rounded-2xl border-2 border-uganda-black bg-uganda-white p-4">
              <p className="text-2xl font-bold text-uganda-black">{completeResult.score}%</p>
              <p className="text-xs text-uganda-grey">Score</p>
            </div>
            <div className="rounded-2xl border-2 border-uganda-red bg-uganda-white p-4">
              <p className="text-2xl font-bold text-uganda-red">🔥 {completeResult.currentStreak}</p>
              <p className="text-xs text-uganda-grey">Streak</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="w-full rounded-xl bg-uganda-yellow py-3 font-bold text-uganda-black"
          >
            Continue
          </button>
        </div>
      </div>
    )
  }

  const renderExercise = () => {
    const props = {
      exercise: currentExercise,
      selected,
      onSelect: setSelected,
      disabled: phase === 'feedback',
    }

    switch (currentExercise.type as ExerciseType) {
      case 'MULTIPLE_CHOICE':
        return <MultipleChoiceExercise {...props} />
      case 'TRANSLATE_TO_LUGANDA':
      case 'TRANSLATE_TO_ENGLISH':
        return <TranslationExercise {...props} />
      case 'FILL_BLANK':
        return <FillBlankExercise {...props} />
      case 'NOUN_CLASS_AGREEMENT':
        return <NounClassExercise {...props} />
      case 'MATCHING':
        return <MatchingExercise {...props} />
      default:
        return <p className="text-uganda-grey">Unknown exercise type</p>
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-uganda-white">
      {/* Header: progress + hearts */}
      <header className="flex items-center gap-4 px-4 py-3">
        <button onClick={() => navigate('/')} className="text-2xl text-uganda-grey">
          ✕
        </button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-uganda-light-grey">
          <div
            className="h-full rounded-full bg-uganda-yellow transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex gap-0.5 text-lg">
          {Array.from({ length: maxHearts }).map((_, i) => (
            <span key={i}>{i < hearts ? '❤️' : '🤍'}</span>
          ))}
        </div>
      </header>

      {/* Exercise content */}
      <main className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-2xl">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-uganda-grey">
            {data.lesson.unit.title}
          </p>
          <h2 className="mb-6 text-xl font-bold text-uganda-black">
            {currentExercise.type === 'FILL_BLANK' ? '' : currentExercise.prompt}
          </h2>
          {renderExercise()}
        </div>
      </main>

      {/* Feedback banner */}
      {phase === 'feedback' && lastResult && (
        <div
          className={`px-4 py-4 ${
            lastResult.correct ? 'bg-uganda-yellow/20' : 'bg-uganda-red/10'
          }`}
        >
          <div className="mx-auto max-w-2xl">
            <p
              className={`mb-1 font-bold ${
                lastResult.correct ? 'text-uganda-black' : 'text-uganda-red'
              }`}
            >
              {lastResult.correct ? '✓ Correct!' : '✗ Not quite'}
            </p>
            {!lastResult.correct && lastResult.correctAnswer && (
              <p className="text-sm text-uganda-black">
                Correct answer: <strong>{lastResult.correctAnswer}</strong>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Bottom button */}
      <footer className="border-t-2 border-uganda-light-grey px-4 py-4">
        <div className="mx-auto max-w-2xl">
          {phase === 'answering' ? (
            <button
              onClick={handleCheck}
              disabled={!canCheck}
              className={`w-full rounded-xl py-3 font-bold transition-all ${
                canCheck
                  ? 'bg-uganda-red text-white hover:opacity-90'
                  : 'cursor-not-allowed bg-uganda-light-grey text-uganda-grey'
              }`}
            >
              Check
            </button>
          ) : (
            <button
              onClick={handleContinue}
              className="w-full rounded-xl bg-uganda-yellow py-3 font-bold text-uganda-black"
            >
              Continue
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
