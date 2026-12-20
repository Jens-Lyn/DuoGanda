import { useState } from 'react'

import type { PhrasebookWord } from '@shared/index'

import { StrengthDots } from './StrengthDots'

interface WordCardProps {
  word: PhrasebookWord
}

export function WordCard({ word }: WordCardProps) {
  const [expanded, setExpanded] = useState(false)

  const metaParts = [
    word.partOfSpeech,
    word.nounClass && `Class ${word.nounClass}`,
    word.pluralForm && `pl: ${word.pluralForm}`,
    word.verbStem && `stem: ${word.verbStem}`,
  ].filter(Boolean)

  return (
    <button
      onClick={() => setExpanded(!expanded)}
      className="w-full rounded-xl border-2 border-uganda-light-grey bg-uganda-white p-4 text-left transition-all hover:border-uganda-yellow"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: word.unitColorHex }}
              title={word.unitTitle}
            />
            <p className="text-lg font-bold text-uganda-black">{word.luganda}</p>
          </div>
          <p className="mt-0.5 text-sm text-uganda-grey">{word.english}</p>
          {metaParts.length > 0 && (
            <p className="mt-1 text-xs text-uganda-grey">{metaParts.join(' · ')}</p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <StrengthDots strength={word.strength} size="sm" />
          <span className="text-[10px] text-uganda-grey">{word.strengthLabel}</span>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 border-t border-uganda-light-grey pt-3">
          {word.exampleSentence && (
            <p className="mb-2 text-sm italic text-uganda-black">
              "{word.exampleSentence}"
            </p>
          )}
          <div className="flex gap-4 text-xs text-uganda-grey">
            <span>Reviewed {word.reviewCount}×</span>
            <span className="text-uganda-black">{word.correctCount}✓</span>
            <span className="text-uganda-red">{word.incorrectCount}✗</span>
            <span className="ml-auto">{word.unitTitle}</span>
          </div>
        </div>
      )}
    </button>
  )
}
