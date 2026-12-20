import { useState } from 'react'

import type { ReviewWord } from '@shared/index'

import { StrengthDots } from './StrengthDots'

interface FlashCardProps {
  word: ReviewWord
  onRate: (correct: boolean) => void
}

export function FlashCard({ word, onRate }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false)

  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <button
        onClick={() => setFlipped(!flipped)}
        className={`relative flex min-h-64 w-full max-w-sm flex-col items-center justify-center rounded-3xl border-4 p-8 transition-all ${
          flipped
            ? 'border-uganda-yellow bg-uganda-black text-white'
            : 'border-uganda-black bg-uganda-white text-uganda-black'
        }`}
      >
        {!flipped ? (
          <>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-uganda-grey">
              {word.partOfSpeech ?? 'word'}
              {word.nounClass && ` · Class ${word.nounClass}`}
            </p>
            <p className="text-3xl font-bold">{word.luganda}</p>
            {word.pluralForm && (
              <p className="mt-2 text-sm text-uganda-grey">pl: {word.pluralForm}</p>
            )}
            <p className="absolute bottom-4 text-xs text-uganda-grey">Tap to flip</p>
          </>
        ) : (
          <>
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-uganda-yellow">
              {word.luganda}
            </p>
            <p className="text-3xl font-bold text-uganda-yellow">{word.english}</p>
            {word.exampleSentence && (
              <p className="mt-4 max-w-xs text-center text-sm text-uganda-grey">
                {word.exampleSentence}
              </p>
            )}
            <div className="absolute bottom-4">
              <StrengthDots strength={word.strength} size="sm" />
            </div>
          </>
        )}
      </button>

      {/* Rating buttons — only show after flip */}
      {flipped && (
        <div className="mt-6 flex w-full max-w-sm gap-3">
          <button
            onClick={() => onRate(false)}
            className="flex-1 rounded-xl border-2 border-uganda-red py-3 font-bold text-uganda-red transition-all hover:bg-uganda-red hover:text-white"
          >
            Didn't know
          </button>
          <button
            onClick={() => onRate(true)}
            className="flex-1 rounded-xl bg-uganda-yellow py-3 font-bold text-uganda-black transition-all hover:opacity-90"
          >
            Knew it ✓
          </button>
        </div>
      )}
    </div>
  )
}
