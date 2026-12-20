import { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import type { UnitWithProgress, UserState } from '@shared/index'

import { fetchApi } from '../lib/api'

import { LessonNode } from '../components/LessonNode'
import { DailyGoalRing } from '../components/DailyGoalRing'

function LearnPath() {
  const navigate = useNavigate()
  const [units, setUnits] = useState<UnitWithProgress[]>([])
  const [userState, setUserState] = useState<UserState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      fetchApi<UnitWithProgress[]>('/units'),
      fetchApi<UserState>('/state'),
    ])
      .then(([unitsData, stateData]) => {
        setUnits(unitsData)
        setUserState(stateData)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white">
        <div className="text-center">
          <div className="mb-4 flex justify-center gap-1">
            <div className="h-3 w-12 animate-pulse rounded-full bg-uganda-black" />
            <div className="h-3 w-12 animate-pulse rounded-full bg-uganda-yellow" />
            <div className="h-3 w-12 animate-pulse rounded-full bg-uganda-red" />
          </div>
          <p className="text-uganda-grey">Loading your path...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-uganda-white p-4">
        <div className="rounded-2xl border-2 border-uganda-red bg-uganda-white p-6 text-center">
          <p className="mb-2 text-lg font-bold text-uganda-red">Failed to load</p>
          <p className="text-sm text-uganda-grey">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-uganda-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b-2 border-uganda-black bg-uganda-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              <div className="h-4 w-2 rounded-sm bg-uganda-black" />
              <div className="h-4 w-2 rounded-sm bg-uganda-yellow" />
              <div className="h-4 w-2 rounded-sm bg-uganda-red" />
            </div>
            <h1 className="text-xl font-bold text-uganda-black">DuoGanda</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1 text-uganda-black">
              <span>🔥</span>
              <span className="font-bold">{userState?.currentStreak ?? 0}</span>
            </span>
            <span className="flex items-center gap-1 rounded-full bg-uganda-black px-2 py-0.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-uganda-yellow text-[10px] font-bold text-uganda-black">
                {userState?.level ?? 1}
              </span>
              <span className="font-bold text-uganda-yellow">{userState?.totalXp ?? 0} XP</span>
            </span>
            <span className="flex items-center gap-0.5">
              {Array.from({ length: userState?.maxHearts ?? 5 }).map((_, i) => (
                <span key={i} className="text-sm">
                  {i < (userState?.hearts ?? 5) ? '❤️' : '🤍'}
                </span>
              ))}
            </span>
            {userState && (
              <DailyGoalRing
                progress={userState.dailyGoalProgress}
                xpToday={userState.xpToday}
                goalXp={userState.dailyGoalXp}
                size={36}
              />
            )}
          </div>
        </div>
      </header>

      {/* Units */}
      <main className="mx-auto max-w-2xl px-4 py-6">
        {units.map((unit) => (
          <section key={unit.id} className="mb-8">
            {/* Unit header */}
            <div
              className="mb-4 rounded-2xl p-4 text-white"
              style={{ backgroundColor: unit.colorHex }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide opacity-80">
                    Unit {unit.order}
                  </p>
                  <h2 className="text-xl font-bold">
                    {unit.iconEmoji} {unit.title}
                  </h2>
                  <p className="mt-1 text-sm opacity-90">{unit.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {unit.completedLessons}/{unit.totalLessons}
                  </div>
                  <div className="text-xs opacity-80">lessons</div>
                </div>
              </div>
              {/* Progress bar */}
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/20">
                <div
                  className="h-full rounded-full bg-uganda-yellow transition-all"
                  style={{
                    width: `${unit.totalLessons > 0 ? (unit.completedLessons / unit.totalLessons) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Lesson nodes */}
            <div className="flex flex-col items-center gap-2 py-4">
              {unit.lessons.map((lesson, index) => (
                <div key={lesson.id} className="flex flex-col items-center">
                  <div
                    onClick={() => {
                      if (!lesson.locked) navigate(`/lesson/${lesson.slug}`)
                    }}
                  >
                    <LessonNode lesson={lesson} />
                  </div>
                  {index < unit.lessons.length - 1 && (
                    <div
                      className={`h-8 w-1 ${
                        lesson.completed ? 'bg-uganda-yellow' : 'bg-uganda-light-grey'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {units.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-4xl">🌱</p>
            <p className="mt-2 text-uganda-grey">
              No units yet. Run the seed script to add content.
            </p>
          </div>
        )}
      </main>

      {/* Bottom navigation (mobile) */}
      <nav className="sticky bottom-0 border-t-2 border-uganda-black bg-uganda-white px-4 py-2">
        <div className="mx-auto flex max-w-2xl justify-around">
          <button className="flex flex-col items-center gap-0.5 px-4 py-1 text-uganda-red">
            <span className="text-xl">📚</span>
            <span className="text-xs font-bold">Learn</span>
          </button>
          <button
            onClick={() => navigate('/review')}
            className="flex flex-col items-center gap-0.5 px-4 py-1 text-uganda-grey"
          >
            <span className="text-xl">🔄</span>
            <span className="text-xs">Review</span>
          </button>
          <button
            onClick={() => navigate('/words')}
            className="flex flex-col items-center gap-0.5 px-4 py-1 text-uganda-grey"
          >
            <span className="text-xl">📖</span>
            <span className="text-xs">Words</span>
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="flex flex-col items-center gap-0.5 px-4 py-1 text-uganda-grey"
          >
            <span className="text-xl">{userState?.avatarEmoji ?? '👤'}</span>
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  )
}

export default LearnPath
