'use client'

import type { Card, ReviewData, WordBreakdown } from '@/types'
import { ToneIndicator } from '@/components/ui/tone-indicator'
import { LookupWord } from '@/components/dictionary/lookup-word'

interface GrammarCardData {
  card: Card
  reviewData: ReviewData
  patternName: string
  explanation: string
  breakdown: WordBreakdown[]
}

interface GrammarCardProps {
  data: GrammarCardData
  showAnswer?: boolean
  onFlip?: (showAnswer: boolean) => void
}

function BreakdownList({ items }: { items: WordBreakdown[] }) {
  if (items.length === 0) return null
  return (
    <div className="mt-3 w-full max-w-xs">
      <p className="font-sans text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-1">
        Breakdown
      </p>
      <div className="flex flex-wrap gap-1.5 justify-center">
        {items.map((item, i) => (
          <span
            key={i}
            className="font-cn text-xs px-1.5 py-0.5 rounded bg-surface-muted text-text-muted"
          >
            {item.word}
          </span>
        ))}
      </div>
    </div>
  )
}

export function GrammarCard({ data, showAnswer = false, onFlip }: GrammarCardProps) {
  const handleClick = () => {
    onFlip?.(!showAnswer)
  }

  return (
    <div className="w-full max-w-md mx-auto aspect-square [perspective:600px]">
      <div
        onClick={handleClick}
        className="
          relative w-full h-full
          [transform-style:preserve-3d]
          transition-transform duration-[80ms] ease-in-out
          cursor-pointer
          active:scale-95
        "
        style={{
          transform: showAnswer ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick()
          }
        }}
        aria-label={`Grammar card: ${showAnswer ? data.explanation : data.patternName}`}
      >
        <div
          className="
            absolute inset-0
            [backface-visibility:hidden]
            rounded-lg shadow-lg
            bg-warning-soft
            border border-warning
            flex flex-col items-center justify-center
            p-6
          "
        >
          <span className="text-[11px] font-medium text-warning bg-warning-soft px-2 py-0.5 rounded-full mb-3">
            Grammar
          </span>
          <div className="font-cn text-2xl font-bold text-text text-center select-none">
            {data.patternName}
          </div>
          <div className="font-sans text-xs text-text-muted mt-4">
            Tap to reveal explanation
          </div>
        </div>

        <div
          className="
            absolute inset-0
            [backface-visibility:hidden]
            [transform:rotateY(180deg)]
            rounded-lg shadow-lg
            bg-warning-soft
            border border-warning
            flex flex-col items-center justify-center
            p-6
          "
        >
          <span className="text-[11px] font-medium text-warning bg-warning-soft px-2 py-0.5 rounded-full mb-3">
            Grammar
          </span>
          <div className="flex flex-col items-center gap-2 text-center">
            <LookupWord word={data.card.character}>
              <p className="font-cn text-xl font-bold text-text select-none">
                {data.card.character}
              </p>
            </LookupWord>
            <p className="font-sans text-sm text-text-muted select-none">
              <ToneIndicator pinyin={data.card.pinyin} />
            </p>
            <p className="font-sans text-sm text-text-muted select-none max-w-xs leading-relaxed">
              {data.explanation}
            </p>
            <BreakdownList items={data.breakdown} />
          </div>
        </div>
      </div>
    </div>
  )
}
