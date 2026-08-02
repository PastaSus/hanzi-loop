'use client'

import { useCallback, useState } from 'react'
import type { Card } from '@/types'
import { Flashcard } from '@/components/review/flashcard'
import { RatingBar } from '@/components/review/rating-bar'
import type { QualityRating } from '@/hooks/use-review-session'
import { rateCard } from '@/lib/srs/scheduler'
import { OnboardingBackground } from './background'

const TUTORIAL_HINTS = [
  { before: 'Tap the card to reveal the answer', after: 'How well did you remember this?' },
  { before: 'Tap to flip — try to recall before revealing', after: 'Rate your recall — be honest!' },
  { before: 'One more — you&apos;re getting the hang of it', after: 'Great job! Rate this last card' },
]

interface TutorialScreenProps {
  card: Card
  cardIndex: number
  totalCards: number
  onRate: () => void
}

export function TutorialScreen({ card, cardIndex, totalCards, onRate }: TutorialScreenProps) {
  const [showAnswer, setShowAnswer] = useState(false)

  const hint = TUTORIAL_HINTS[cardIndex] || TUTORIAL_HINTS[0]

  const handleFlip = useCallback((flipped: boolean) => {
    setShowAnswer(flipped)
  }, [])

  const handleRate = useCallback(
    async (quality: QualityRating) => {
      try {
        await rateCard(card.id, quality)
      } catch {
        // Tutorial card rating failure is non-blocking
      }
      setShowAnswer(false)
      onRate()
    },
    [card.id, onRate],
  )

  return (
    <div key={card.id} className="relative isolate overflow-hidden flex flex-col items-center justify-center min-h-screen bg-warning-soft p-6">
      <OnboardingBackground />
      <div className="relative z-10 max-w-md w-full">
        <div className="text-center mb-6">
          <span className="text-sm font-medium text-text-muted-strong">
            Card {cardIndex + 1} of {totalCards}
          </span>
          <div className="flex gap-1 justify-center mt-2">
            {Array.from({ length: totalCards }).map((_, i) => (
              <div
                key={i}
                className={`w-8 h-1.5 rounded-full transition-colors ${
                  i < cardIndex ? 'bg-warning' : i === cardIndex ? 'bg-danger' : 'bg-border'
                }`}
              />
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-text-muted-strong mb-4 min-h-[20px]">
          {showAnswer ? hint.after : hint.before}
        </p>

        <Flashcard card={card} showAnswer={showAnswer} onFlip={handleFlip} />

        <div className="mt-6 flex flex-col items-center gap-4">
          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="
                px-8 py-3 rounded-xl font-semibold text-base
                bg-primary text-white
                hover:bg-primary-strong
                transition-all duration-200 shadow-md hover:shadow-lg
                active:scale-95
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
              "
              aria-label="Reveal answer"
            >
              Show Answer
            </button>
          ) : (
            <RatingBar onRate={handleRate} />
          )}
        </div>
      </div>
    </div>
  )
}
