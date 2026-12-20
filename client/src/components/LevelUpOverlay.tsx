interface LevelUpOverlayProps {
  level: number
  title: string
  titleEnglish: string
  onDismiss: () => void
}

export function LevelUpOverlay({ level, title, titleEnglish, onDismiss }: LevelUpOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-uganda-black/80 p-4">
      <div className="w-full max-w-sm text-center">
        {/* Confetti bars in Ugandan flag colors */}
        <div className="mb-6 flex justify-center gap-1">
          {['bg-uganda-black', 'bg-uganda-yellow', 'bg-uganda-red'].map((color, i) => (
            <div
              key={i}
              className={`h-8 w-3 animate-bounce rounded-full ${color}`}
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>

        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-uganda-yellow">
          Level Up!
        </p>

        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border-4 border-uganda-yellow bg-uganda-black">
          <span className="text-4xl font-bold text-uganda-yellow">{level}</span>
        </div>

        <h2 className="mb-1 text-3xl font-bold text-white">{title}</h2>
        <p className="mb-8 text-lg text-uganda-grey">{titleEnglish}</p>

        <button
          onClick={onDismiss}
          className="w-full rounded-xl bg-uganda-yellow py-3 font-bold text-uganda-black"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
