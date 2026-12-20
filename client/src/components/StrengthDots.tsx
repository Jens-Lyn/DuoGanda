interface StrengthDotsProps {
  strength: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_CLASSES = {
  sm: 'text-xs',
  md: 'text-base',
  lg: 'text-xl',
}

export function StrengthDots({ strength, max = 5, size = 'md' }: StrengthDotsProps) {
  return (
    <span className={`${SIZE_CLASSES[size]} tracking-tight`} title={`Strength: ${strength}/${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className={i < strength ? 'text-uganda-yellow' : 'text-uganda-light-grey'}
        >
          ●
        </span>
      ))}
    </span>
  )
}
