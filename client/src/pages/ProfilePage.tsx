import { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import type { UserState } from '@shared/index'

import { fetchApi } from '../lib/api'

import { DailyGoalRing } from '../components/DailyGoalRing'
import { ProfileSkeleton } from '../components/Skeleton'

const AVATAR_OPTIONS = ['😀', '😎', '🦁', '🦜', '🌍', '📚', '🎯', '🔥', '⭐', '🎓']

export default function ProfilePage() {
  const navigate = useNavigate()
  const [state, setState] = useState<UserState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [editingGoal, setEditingGoal] = useState(false)
  const [goalInput, setGoalInput] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [resetConfirmText, setResetConfirmText] = useState('')

  const loadState = () => {
    fetchApi<UserState>('/state')
      .then(setState)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(loadState, [])

  const handleSaveGoal = async () => {
    const goal = parseInt(goalInput, 10)
    if (isNaN(goal) || goal <= 0) return
    await fetchApi('/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dailyGoalXp: goal }),
    })
    setEditingGoal(false)
    loadState()
  }

  const handleSaveName = async () => {
    if (!nameInput.trim()) return
    await fetchApi('/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: nameInput.trim() }),
    })
    setEditingName(false)
    loadState()
  }

  const handleAvatarSelect = async (emoji: string) => {
    await fetchApi('/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatarEmoji: emoji }),
    })
    setShowAvatarPicker(false)
    loadState()
  }

  const handleReset = async () => {
    if (resetConfirmText !== 'RESET') return
    await fetchApi('/state/reset', { method: 'POST' })
    setShowResetConfirm(false)
    setResetConfirmText('')
    navigate('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-uganda-white">
        <header className="sticky top-0 z-10 border-b-2 border-uganda-black bg-uganda-white px-4 py-3">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <button onClick={() => navigate('/')} className="text-2xl text-uganda-grey">
              ←
            </button>
            <h1 className="text-xl font-bold text-uganda-black">Profile</h1>
          </div>
        </header>
        <ProfileSkeleton />
      </div>
    )
  }

  if (error || !state) {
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
          <h1 className="text-xl font-bold text-uganda-black">Profile</h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {/* Avatar + Name + Level */}
        <div className="mb-6 text-center">
          <button
            onClick={() => setShowAvatarPicker(!showAvatarPicker)}
            className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border-4 border-uganda-black bg-uganda-light-grey text-4xl"
          >
            {state.avatarEmoji}
          </button>

          {showAvatarPicker && (
            <div className="mx-auto mb-3 grid max-w-xs grid-cols-5 gap-2">
              {AVATAR_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleAvatarSelect(emoji)}
                  className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-uganda-light-grey text-2xl hover:border-uganda-yellow"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {editingName ? (
            <div className="mx-auto flex max-w-xs gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 rounded-lg border-2 border-uganda-light-grey px-3 py-2 text-center font-bold text-uganda-black outline-none focus:border-uganda-yellow"
                placeholder="Your name"
                autoFocus
              />
              <button
                onClick={handleSaveName}
                className="rounded-lg bg-uganda-yellow px-3 py-2 font-bold text-uganda-black"
              >
                ✓
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setNameInput(state.displayName)
                setEditingName(true)
              }}
              className="text-2xl font-bold text-uganda-black"
            >
              {state.displayName} ✏️
            </button>
          )}

          {/* Level badge */}
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-uganda-yellow bg-uganda-black px-4 py-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-uganda-yellow text-sm font-bold text-uganda-black">
              {state.level}
            </span>
            <span className="font-bold text-uganda-yellow">{state.levelTitle}</span>
            <span className="text-sm text-uganda-grey">{state.levelTitleEnglish}</span>
          </div>

          {/* Level progress bar */}
          <div className="mx-auto mt-3 max-w-xs">
            <div className="h-2 overflow-hidden rounded-full bg-uganda-light-grey">
              <div
                className="h-full rounded-full bg-uganda-yellow transition-all"
                style={{ width: `${state.levelProgress * 100}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-uganda-grey">
              {state.xpForNextLevel > 0
                ? `${state.xpIntoLevel}/${state.xpForNextLevel} XP to Level ${state.level + 1}`
                : 'Max level reached!'}
            </p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="mb-6 grid grid-cols-4 gap-2">
          {[
            { value: state.totalXp, label: 'XP', color: 'text-uganda-yellow' },
            { value: state.currentStreak, label: 'Day streak', color: 'text-uganda-red' },
            { value: state.wordsLearned, label: 'Words', color: 'text-uganda-black' },
            { value: state.lessonsCompleted, label: 'Lessons', color: 'text-uganda-black' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border-2 border-uganda-light-grey p-3 text-center"
            >
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-uganda-grey">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Daily goal */}
        <div className="mb-6 rounded-2xl border-2 border-uganda-light-grey p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-uganda-black">Daily Goal</h3>
              {editingGoal ? (
                <div className="mt-2 flex gap-2">
                  <input
                    type="number"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    className="w-20 rounded-lg border-2 border-uganda-light-grey px-2 py-1 text-uganda-black outline-none focus:border-uganda-yellow"
                    autoFocus
                  />
                  <span className="py-1 text-sm text-uganda-grey">XP</span>
                  <button
                    onClick={handleSaveGoal}
                    className="rounded-lg bg-uganda-yellow px-3 py-1 text-sm font-bold text-uganda-black"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setGoalInput(String(state.dailyGoalXp))
                    setEditingGoal(true)
                  }}
                  className="mt-1 text-sm text-uganda-grey"
                >
                  {state.dailyGoalXp} XP/day ✏️
                </button>
              )}
            </div>
            <DailyGoalRing
              progress={state.dailyGoalProgress}
              xpToday={state.xpToday}
              goalXp={state.dailyGoalXp}
            />
          </div>
        </div>

        {/* Additional stats */}
        <div className="mb-6 rounded-2xl border-2 border-uganda-light-grey p-4">
          <h3 className="mb-3 font-bold text-uganda-black">Statistics</h3>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-uganda-grey">Longest streak</span>
              <span className="font-bold text-uganda-black">🔥 {state.longestStreak} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-uganda-grey">Hearts</span>
              <span className="font-bold text-uganda-black">
                {'❤️'.repeat(state.hearts)}{'🤍'.repeat(state.maxHearts - state.hearts)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-uganda-grey">XP today</span>
              <span className="font-bold text-uganda-black">{state.xpToday} XP</span>
            </div>
          </div>
        </div>

        {/* Danger zone — reset in separate section */}
        <div className="rounded-2xl border-2 border-uganda-red/30 p-4">
          <h3 className="mb-2 font-bold text-uganda-red">Danger Zone</h3>
          <p className="mb-3 text-sm text-uganda-grey">
            Resetting clears all XP, streaks, word progress, and lesson completion.
          </p>
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="rounded-lg border-2 border-uganda-red px-4 py-2 text-sm font-bold text-uganda-red"
            >
              Reset Progress...
            </button>
          ) : (
            <div className="rounded-xl bg-uganda-red/5 p-4">
              <p className="mb-2 text-sm font-bold text-uganda-red">
                Type <strong>RESET</strong> to confirm:
              </p>
              <input
                type="text"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                className="mb-3 w-full rounded-lg border-2 border-uganda-red px-3 py-2 text-uganda-black outline-none"
                placeholder="RESET"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  disabled={resetConfirmText !== 'RESET'}
                  className={`flex-1 rounded-lg py-2 text-sm font-bold ${
                    resetConfirmText === 'RESET'
                      ? 'bg-uganda-red text-white'
                      : 'cursor-not-allowed bg-uganda-light-grey text-uganda-grey'
                  }`}
                >
                  Confirm Reset
                </button>
                <button
                  onClick={() => {
                    setShowResetConfirm(false)
                    setResetConfirmText('')
                  }}
                  className="flex-1 rounded-lg border-2 border-uganda-light-grey py-2 text-sm font-bold text-uganda-grey"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
