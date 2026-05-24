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
      <p className="font-['Inter'] text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
        Breakdown
      </p>
      <div className="flex flex-wrap gap-1.5 justify-center">
        {items.map((item, i) => (
          <span
            key={i}
            className="font-['Noto_Sans_SC'] text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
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
            bg-gradient-to-br from-amber-50 to-yellow-50
            border border-amber-300 dark:border-amber-700
            flex flex-col items-center justify-center
            p-6
          "
        >
          <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-200/50 dark:bg-amber-800/50 px-2 py-0.5 rounded-full mb-3">
            Grammar
          </span>
          <div className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100 text-center select-none">
            {data.patternName}
          </div>
          <div className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500 mt-4">
            Tap to reveal explanation
          </div>
        </div>

        <div
          className="
            absolute inset-0
            [backface-visibility:hidden]
            [transform:rotateY(180deg)]
            rounded-lg shadow-lg
            bg-gradient-to-br from-amber-50 to-yellow-50
            border border-amber-300 dark:border-amber-700
            flex flex-col items-center justify-center
            p-6
          "
        >
          <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-200/50 dark:bg-amber-800/50 px-2 py-0.5 rounded-full mb-3">
            Grammar
          </span>
          <div className="flex flex-col items-center gap-2 text-center">
            <LookupWord word={data.card.character}>
              <p className="font-['Noto_Sans_SC'] text-xl font-bold text-slate-900 dark:text-slate-100 select-none">
                {data.card.character}
              </p>
            </LookupWord>
            <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 select-none">
              <ToneIndicator pinyin={data.card.pinyin} />
            </p>
            <p className="font-['Inter'] text-sm text-slate-700 dark:text-slate-300 select-none max-w-xs leading-relaxed">
              {data.explanation}
            </p>
            <BreakdownList items={data.breakdown} />
          </div>
        </div>
      </div>
    </div>
  )
}
