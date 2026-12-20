import type { LessonWithProgress } from '@shared/index'

interface LessonNodeProps {
  lesson: LessonWithProgress
}

export function LessonNode({ lesson }: LessonNodeProps) {
  const { completed, locked, lessonType, title, xpReward } = lesson

  const isTest = lessonType === 'UNIT_TEST'

  let bgColor = 'bg-uganda-light-grey'
  let textColor = 'text-uganda-grey'
  let borderColor = 'border-uganda-grey'
  let icon = '🔒'

  if (completed) {
    bgColor = 'bg-uganda-yellow'
    textColor = 'text-uganda-black'
    borderColor = 'border-uganda-black'
    icon = isTest ? '🏆' : '✓'
  } else if (!locked) {
    bgColor = 'bg-uganda-white'
    textColor = 'text-uganda-black'
    borderColor = 'border-uganda-red'
    icon = isTest ? '🏆' : '▶'
  }

  return (
    <button
      disabled={locked}
      className={`flex h-16 w-16 items-center justify-center rounded-full border-4 text-2xl transition-transform ${bgColor} ${textColor} ${borderColor} ${
        locked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:scale-110 active:scale-95'
      }`}
      title={`${title} (+${xpReward} XP)`}
    >
      {icon}
    </button>
  )
}
