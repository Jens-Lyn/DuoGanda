import type { Exercise, ExerciseOption } from '@shared/index'

interface ExerciseProps {
  exercise: Exercise
  selected: string | string[] | null
  onSelect: (value: string | string[]) => void
  disabled: boolean
}

export function MultipleChoiceExercise({ exercise, selected, onSelect, disabled }: ExerciseProps) {
  return (
    <div className="flex flex-col gap-3">
      {exercise.options.map((opt: ExerciseOption) => {
        const isSelected = selected === opt.text
        return (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.text)}
            disabled={disabled}
            className={`rounded-xl border-2 p-4 text-left font-medium transition-all ${
              isSelected
                ? 'border-uganda-red bg-uganda-red text-white'
                : 'border-uganda-light-grey bg-uganda-white text-uganda-black hover:border-uganda-yellow'
            } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
          >
            {opt.text}
          </button>
        )
      })}
    </div>
  )
}

export function TranslationExercise({ selected, onSelect, disabled }: ExerciseProps) {
  return (
    <div>
      <input
        type="text"
        value={typeof selected === 'string' ? selected : ''}
        onChange={(e) => onSelect(e.target.value)}
        disabled={disabled}
        placeholder="Type your answer..."
        className="w-full rounded-xl border-2 border-uganda-light-grey bg-uganda-white p-4 text-lg text-uganda-black outline-none focus:border-uganda-yellow"
        autoFocus
      />
    </div>
  )
}

export function FillBlankExercise({ exercise, selected, onSelect, disabled }: ExerciseProps) {
  const parts = exercise.prompt.split('___')
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-uganda-light-grey p-4 text-lg text-uganda-black">
        {parts[0]}
        <span className="mx-1 inline-block min-w-20 border-b-2 border-uganda-red text-center font-bold text-uganda-red">
          {typeof selected === 'string' && selected ? selected : '?'}
        </span>
        {parts[1]}
      </div>
      <div className="flex flex-wrap gap-2">
        {exercise.options.map((opt: ExerciseOption) => {
          const isSelected = selected === opt.text
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.text)}
              disabled={disabled}
              className={`rounded-lg border-2 px-4 py-2 font-medium transition-all ${
                isSelected
                  ? 'border-uganda-red bg-uganda-red text-white'
                  : 'border-uganda-light-grey bg-uganda-white text-uganda-black hover:border-uganda-yellow'
              } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            >
              {opt.text}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function NounClassExercise({ exercise, selected, onSelect, disabled }: ExerciseProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="mb-2 text-sm text-uganda-grey">
        Luganda nouns are grouped into classes that determine prefixes for adjectives, verbs, and possessives.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {exercise.options.map((opt: ExerciseOption) => {
          const isSelected = selected === opt.text
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.text)}
              disabled={disabled}
              className={`rounded-xl border-2 p-4 text-center font-bold transition-all ${
                isSelected
                  ? 'border-uganda-red bg-uganda-red text-white'
                  : 'border-uganda-light-grey bg-uganda-white text-uganda-black hover:border-uganda-yellow'
              } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            >
              {opt.text}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function MatchingExercise({ exercise, selected, onSelect, disabled }: ExerciseProps) {
  const sources = exercise.options.filter((o) => o.matchSide === 'source')
  const targets = exercise.options.filter((o) => o.matchSide === 'target')

  const selectedPairs = Array.isArray(selected) ? selected : []

  const handleSourceClick = (sourceText: string) => {
    if (disabled) return
    // Remove any existing pair with this source
    const filtered = selectedPairs.filter((p) => !p.startsWith(sourceText + '|||'))
    onSelect([...filtered, sourceText + '|||'])
  }

  const handleTargetClick = (targetText: string) => {
    if (disabled) return
    // Find the pending source (one with empty target)
    const pending = selectedPairs.find((p) => p.endsWith('|||'))
    if (pending) {
      const sourceText = pending.replace('|||', '')
      const filtered = selectedPairs.filter((p) => p !== pending)
      // Remove any existing pair with this target
      const cleanFiltered = filtered.filter((p) => !p.endsWith('|||' + targetText))
      onSelect([...cleanFiltered, sourceText + '|||' + targetText])
    }
  }

  const getSourcePair = (sourceText: string) =>
    selectedPairs.find((p) => p.startsWith(sourceText + '|||') && !p.endsWith('|||'))

  const getTargetPair = (targetText: string) =>
    selectedPairs.find((p) => p.endsWith('|||' + targetText))

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-uganda-grey">
        Tap a Luganda word, then tap its English meaning.
      </p>
      <div className="grid grid-cols-2 gap-4">
        {/* Source column (Luganda) */}
        <div className="flex flex-col gap-2">
          {sources.map((opt) => {
            const paired = getSourcePair(opt.text)
            const isPending = selectedPairs.includes(opt.text + '|||')
            return (
              <button
                key={opt.id}
                onClick={() => handleSourceClick(opt.text)}
                disabled={disabled}
                className={`rounded-lg border-2 p-3 text-left text-sm font-medium transition-all ${
                  isPending
                    ? 'border-uganda-yellow bg-uganda-yellow text-uganda-black'
                    : paired
                      ? 'border-uganda-black bg-uganda-black text-white'
                      : 'border-uganda-light-grey bg-uganda-white text-uganda-black hover:border-uganda-yellow'
                } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              >
                {opt.text}
                {paired && (
                  <span className="mt-1 block text-xs opacity-70">
                    → {paired.split('|||')[1]}
                  </span>
                )}
              </button>
            )
          })}
        </div>
        {/* Target column (English) */}
        <div className="flex flex-col gap-2">
          {targets.map((opt) => {
            const paired = getTargetPair(opt.text)
            return (
              <button
                key={opt.id}
                onClick={() => handleTargetClick(opt.text)}
                disabled={disabled}
                className={`rounded-lg border-2 p-3 text-left text-sm font-medium transition-all ${
                  paired
                    ? 'border-uganda-black bg-uganda-black text-white'
                    : 'border-uganda-light-grey bg-uganda-white text-uganda-black hover:border-uganda-yellow'
                } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              >
                {opt.text}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
