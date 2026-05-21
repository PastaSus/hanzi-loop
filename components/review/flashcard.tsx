'use client'

import type { Card } from '@/types'

interface FlashcardProps {
  card: Card
  showAnswer?: boolean
  onFlip?: (showAnswer: boolean) => void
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
}: FlashcardProps) {
  const handleClick = () => {
    onFlip?.(!showAnswer)
  }

  return (
    <div
      onClick={handleClick}
      className="
        w-full max-w-md mx-auto
        aspect-square
        rounded-lg
        shadow-lg
        cursor-pointer
        bg-gradient-to-br from-white to-slate-50
        border border-slate-200
        flex flex-col items-center justify-center
        p-6
        transition-all duration-300 ease-in-out
        hover:shadow-xl hover:border-slate-300
        active:scale-95
      "
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick()
        }
      }}
      aria-label={`Flashcard for ${card.character}: ${showAnswer ? `${card.pinyin} - ${card.definition}` : 'Click to reveal answer'}`}
    >
      {!showAnswer ? (
        // Front: Show only the character
        <div className="flex flex-col items-center justify-center gap-4">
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
          <div className="text-xs md:text-sm text-slate-500 font-medium">
            Click to reveal answer
          </div>
        </div>
      ) : (
        // Back: Show pinyin and definition
        <div className="flex flex-col items-center justify-center gap-4 text-center">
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
          <div
            className="
              font-['Inter']
              text-lg md:text-xl
              text-slate-700
              font-medium
              select-none
            "
          >
            {card.pinyin}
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
      )}
    </div>
  )
}
