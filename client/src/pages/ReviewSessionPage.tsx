import { useCallback, useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import type { ReviewResult, ReviewWord } from '@shared/index'

import { fetchApi } from '../lib/api'

import { FlashCard } from '../components/FlashCard'

export default function ReviewSessionPage() {
  const navigate = useNavigate()
  const [words, setWords] = useState<ReviewWord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [currentIndex, setCurrentIndex] = useState(0)
  const [reviewedCount, setReviewedCount] = useState(0)
  const [knewCount, setKnewCount] = useState(0)
  const [sessionComplete, setSessionComplete] = useState(false)
  const [cardKey, setCardKey] = useState(0)

  useEffect(() => {
    fetchApi<ReviewWord[]>('/review/due')
      .then((due) => {
        setWords(due)
        if (due.length === 0) setSessionComplete(true)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const currentWord = words[currentIndex]
  const progress = words.length > 0 ? (currentIndex / words.length) * 100 : 0

  const handleRate = useCallback(
    async (correct: boolean) => {
      if (!currentWord) return

      try {
        await fetchApi<ReviewResult>(`/review/${currentWord.wordId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ correct }),
        })

        setReviewedCount((c) => c + 1)
        if (correct) setKnewCount((c) => c + 1)

        if (currentIndex + 1 >= words.length) {
          setSessionComplete(true)
        } else {
          setCurrentIndex((i) => i + 1)
          setCardKey((k) => k + 1) // Reset flashcard flip state
        }
      } catch (e) {
        setError((e as Error).message)
      }
    },
    [currentWord, currentIndex, words.length],
  )

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white">
        <p className="text-uganda-grey">Preparing review...</p>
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
            onClick={() => navigate('/review')}
            className="rounded-lg bg-uganda-red px-4 py-2 text-white"
          >
            Back to Review
          </button>
        </div>
      </div>
    )
  }

  // Session complete
  if (sessionComplete) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-uganda-white p-4">
        <div className="w-full max-w-md text-center">
          <p className="mb-4 text-6xl">{reviewedCount > 0 ? '🎉' : '😴'}</p>
          <h2 className="mb-6 text-2xl font-bold text-uganda-black">
            {reviewedCount > 0 ? 'Review Complete!' : 'Nothing to review'}
          </h2>

          {reviewedCount > 0 && (
            <div className="mb-6 flex justify-center gap-4">
              <div className="rounded-2xl border-2 border-uganda-black p-4">
                <p className="text-2xl font-bold text-uganda-black">{reviewedCount}</p>
                <p className="text-xs text-uganda-grey">Reviewed</p>
              </div>
              <div className="rounded-2xl border-2 border-uganda-yellow p-4">
                <p className="text-2xl font-bold text-uganda-yellow">{knewCount}</p>
                <p className="text-xs text-uganda-grey">Knew it</p>
              </div>
              <div className="rounded-2xl border-2 border-uganda-red p-4">
                <p className="text-2xl font-bold text-uganda-red">
                  {reviewedCount - knewCount}
                </p>
                <p className="text-xs text-uganda-grey">Still learning</p>
              </div>
            </div>
          )}

          <button
            onClick={() => navigate('/review')}
            className="w-full rounded-xl bg-uganda-yellow py-3 font-bold text-uganda-black"
          >
            Back to Review
          </button>
        </div>
      </div>
    )
  }

  if (!currentWord) return null

  return (
    <div className="flex min-h-screen flex-col bg-uganda-white">
      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-3">
        <button
          onClick={() => navigate('/review')}
          className="text-2xl text-uganda-grey"
        >
          ✕
        </button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-uganda-light-grey">
          <div
            className="h-full rounded-full bg-uganda-yellow transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-sm font-bold text-uganda-grey">
          {currentIndex + 1}/{words.length}
        </span>
      </header>

      {/* Flashcard */}
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <FlashCard key={cardKey} word={currentWord} onRate={handleRate} />
      </main>

      {/* Heart-free indicator */}
      <footer className="px-4 py-3 text-center">
        <p className="text-xs text-uganda-grey">
          💚 Practice mode — no hearts used
        </p>
      </footer>
    </div>
  )
}
