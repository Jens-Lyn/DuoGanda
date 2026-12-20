interface DailyGoalRingProps {
  progress: number
  xpToday: number
  goalXp: number
  size?: number
}

export function DailyGoalRing({
  progress,
  xpToday,
  goalXp,
  size = 80,
}: DailyGoalRingProps) {
  const strokeWidth = 6
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.min(progress, 1))
  const complete = progress >= 1

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-uganda-light-grey"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={complete ? 'text-uganda-yellow' : 'text-uganda-red'}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {complete ? (
          <span className="text-xl">✓</span>
        ) : (
          <>
            <span className="text-sm font-bold text-uganda-black">{xpToday}</span>
            <span className="text-[10px] text-uganda-grey">/{goalXp}</span>
          </>
        )}
      </div>
    </div>
  )
}
