import { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import type { ReviewStats } from '@shared/index'

import { fetchApi } from '../lib/api'

import { StrengthDots } from '../components/StrengthDots'

export default function ReviewPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchApi<ReviewStats>('/review/stats')
      .then(setStats)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white">
        <p className="text-uganda-grey">Loading review...</p>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white p-4">
        <div className="rounded-2xl border-2 border-uganda-red p-6 text-center">
          <p className="mb-2 font-bold text-uganda-red">Error</p>
          <p className="text-sm text-uganda-grey">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-uganda-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b-2 border-uganda-black bg-uganda-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <button onClick={() => navigate('/')} className="text-2xl text-uganda-grey">
            ←
          </button>
          <h1 className="text-xl font-bold text-uganda-black">Review</h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {/* Due summary card */}
        <div className="mb-6 rounded-2xl border-2 border-uganda-black bg-uganda-black p-6 text-center text-white">
          {stats.dueCount > 0 ? (
            <>
              <p className="mb-1 text-4xl font-bold text-uganda-yellow">{stats.dueCount}</p>
              <p className="mb-4 text-sm text-uganda-grey">
                {stats.dueCount === 1 ? 'word' : 'words'} due for review
              </p>
              <button
                onClick={() => navigate('/review/session')}
                className="w-full rounded-xl bg-uganda-yellow py-3 font-bold text-uganda-black"
              >
                Start Review
              </button>
            </>
          ) : (
            <>
              <p className="mb-2 text-4xl">🎉</p>
              <p className="text-lg font-bold">All caught up!</p>
              <p className="mt-1 text-sm text-uganda-grey">
                No words due right now. Come back later.
              </p>
            </>
          )}
        </div>

        {/* Overview stats */}
        {stats.totalWords > 0 && (
          <div className="mb-6 grid grid-cols-3 gap-2">
            <div className="rounded-xl border-2 border-uganda-light-grey p-3 text-center">
              <p className="text-2xl font-bold text-uganda-black">{stats.totalWords}</p>
              <p className="text-xs text-uganda-grey">Words learned</p>
            </div>
            <div className="rounded-xl border-2 border-uganda-light-grey p-3 text-center">
              <p className="text-2xl font-bold text-uganda-yellow">{stats.masteredCount}</p>
              <p className="text-xs text-uganda-grey">Mastered</p>
            </div>
            <div className="rounded-xl border-2 border-uganda-light-grey p-3 text-center">
              <p className="text-2xl font-bold text-uganda-red">{stats.averageStrength}</p>
              <p className="text-xs text-uganda-grey">Avg strength</p>
            </div>
          </div>
        )}

        {/* Strength by unit */}
        {stats.units.map((unit) => (
          <section key={unit.unitId} className="mb-6">
            <div
              className="mb-3 rounded-xl px-4 py-2 text-sm font-bold text-white"
              style={{ backgroundColor: unit.unitColorHex }}
            >
              {unit.unitTitle}
              <span className="ml-2 opacity-70">({unit.words.length})</span>
            </div>
            <div className="flex flex-col gap-1">
              {unit.words.map((word) => (
                <div
                  key={word.id}
                  className="flex items-center justify-between rounded-lg border border-uganda-light-grey px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-uganda-black">{word.luganda}</p>
                    <p className="text-sm text-uganda-grey">{word.english}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StrengthDots strength={word.strength} size="sm" />
                    <span className="text-[10px] text-uganda-grey">
                      {word.strengthLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Empty state */}
        {stats.totalWords === 0 && (
          <div className="py-12 text-center">
            <p className="text-4xl">🌱</p>
            <p className="mt-2 font-bold text-uganda-black">No words learned yet</p>
            <p className="mt-1 text-sm text-uganda-grey">
              Complete a lesson to start building your vocabulary.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 rounded-xl bg-uganda-red px-6 py-2 font-bold text-white"
            >
              Start Learning
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
