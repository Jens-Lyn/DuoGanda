export interface LevelInfo {
  level: number
  title: string
  titleEnglish: string
  xpIntoLevel: number
  xpForNextLevel: number
  progress: number
}

export interface LevelThreshold {
  level: number
  title: string
  titleEnglish: string
  minXp: number
}

export const LEVEL_THRESHOLDS: LevelThreshold[] = [
  { level: 1, title: 'Omutandisi', titleEnglish: 'Beginner', minXp: 0 },
  { level: 2, title: 'Omuyizi', titleEnglish: 'Learner', minXp: 100 },
  { level: 3, title: 'Omukugu', titleEnglish: 'Skilled', minXp: 250 },
  { level: 4, title: 'Omukulu', titleEnglish: 'Advanced', minXp: 500 },
  { level: 5, title: 'Mujjuvu', titleEnglish: 'Expert', minXp: 1000 },
]

export function getLevel(totalXp: number): LevelInfo {
  let current = LEVEL_THRESHOLDS[0]
  let next: LevelThreshold | null = null

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (totalXp >= LEVEL_THRESHOLDS[i].minXp) {
      current = LEVEL_THRESHOLDS[i]
      next = LEVEL_THRESHOLDS[i + 1] ?? null
    }
  }

  const xpIntoLevel = totalXp - current.minXp
  const xpForNextLevel = next ? next.minXp - current.minXp : 0
  const progress = next ? Math.min(xpIntoLevel / xpForNextLevel, 1) : 1

  return {
    level: current.level,
    title: current.title,
    titleEnglish: current.titleEnglish,
    xpIntoLevel,
    xpForNextLevel,
    progress,
  }
}

export function getLevelUp(
  prevXp: number,
  newXp: number,
): { leveledUp: boolean; newLevel: LevelInfo | null } {
  const prev = getLevel(prevXp)
  const next = getLevel(newXp)
  if (next.level > prev.level) {
    return { leveledUp: true, newLevel: next }
  }
  return { leveledUp: false, newLevel: null }
}
