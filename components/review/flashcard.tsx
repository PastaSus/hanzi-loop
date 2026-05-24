'use client'

import type { Card } from '@/types'
import { ToneIndicator } from '@/components/ui/tone-indicator'
import { LookupWord } from '@/components/dictionary/lookup-word'

interface FlashcardProps {
  card: Card
  showAnswer?: boolean
  onFlip?: (showAnswer: boolean) => void
  badge?: { text: string; className?: string }
}

/**
 * Flashcard Component
 *
 * Displays a Chinese character vocabulary card with:
 * - Character at 32-48px (Noto Sans SC font)
 * - Pinyin at 18-20px (Inter font)
 * - English definition at 14-16px (Inter font)
 *
 * Initially shows only the character (front of card).
 * When clicked, can flip to show pinyin and definition (back of card).
 *
 * Responsive design:
 * - Desktop: 40px character, 20px pinyin, 16px definition
 * - Mobile: 32px character, 18px pinyin, 14px definition
 */
export function Flashcard({
  card,
  showAnswer = false,
  onFlip,
  badge,
}: FlashcardProps) {
  const handleClick = () => {
    onFlip?.(!showAnswer)
  }

  return (
    <div
      className="w-full max-w-md mx-auto aspect-square [perspective:600px]"
    >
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
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClick()
          }
        }}
        aria-label={`Flashcard for ${card.character}: ${showAnswer ? `${card.pinyin} - ${card.definition}` : 'Click to reveal answer'}`}
        data-testid="flashcard"
      >
        <div
          className="
            absolute inset-0
            [backface-visibility:hidden]
            rounded-lg shadow-lg
            bg-gradient-to-br from-white to-slate-50
            border border-slate-200
            flex flex-col items-center justify-center
            p-6
          "
        >
          {badge && (
            <span
              className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${badge.className || 'bg-green-100 text-green-700'}`}
            >
              {badge.text}
            </span>
          )}
          <div className="flex flex-col items-center justify-center gap-4">
            <LookupWord word={card.character}>
              <div
                className="
                  font-['Noto_Sans_SC']
                  font-bold
                  text-4xl md:text-5xl
                  text-slate-900
                  select-none
                "
              >
                {card.character}
              </div>
            </LookupWord>
            <div className="text-xs md:text-sm text-slate-500 font-medium">
              Click to reveal answer
            </div>
          </div>
        </div>
        <div
          className="
            absolute inset-0
            [backface-visibility:hidden]
            [transform:rotateY(180deg)]
            rounded-lg shadow-lg
            bg-gradient-to-br from-white to-slate-50
            border border-slate-200
            flex flex-col items-center justify-center
            p-6
          "
        >
          {badge && (
            <span
              className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${badge.className || 'bg-green-100 text-green-700'}`}
            >
              {badge.text}
            </span>
          )}
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <LookupWord word={card.character}>
              <div
                className="
                  font-['Noto_Sans_SC']
                  font-bold
                  text-[32px] md:text-[40px]
                  text-slate-900
                  mb-2
                  select-none
                "
              >
                {card.character}
              </div>
            </LookupWord>
            <div
              className="
                font-['Inter']
                text-lg md:text-xl
                text-slate-700
                font-medium
                select-none
              "
            >
              <ToneIndicator pinyin={card.pinyin} />
            </div>
            <div
              className="
                font-['Inter']
                text-sm md:text-base
                text-slate-600
                select-none
                max-w-xs
              "
            >
              {card.definition}
            </div>
            {card.exampleSentence && (
              <div
                className="
                  font-['Noto_Sans_SC']
                  text-sm md:text-base
                  text-slate-500
                  italic
                  mt-2
                  select-none
                "
              >
                例: {card.exampleSentence}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
