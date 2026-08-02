'use client'

import { BookOpen } from 'lucide-react'
import { OnboardingBackground } from './background'

interface DeckConfirmScreenProps {
  cardCount: number
  onContinue: () => void
}

export function DeckConfirmScreen({ cardCount, onContinue }: DeckConfirmScreenProps) {
  return (
    <div className="relative isolate overflow-hidden flex flex-col items-center justify-center min-h-screen bg-warning-soft p-6">
      <OnboardingBackground />
      <div className="relative z-10 max-w-sm text-center">
        <div className="text-5xl mb-6"><BookOpen className="w-12 h-12 mx-auto text-text-muted-strong" /></div>

        <h2 className="text-2xl font-bold text-text mb-3">Your HSK 1 Deck is Ready</h2>

        <p className="text-text-muted-strong mb-2">
          {cardCount} characters to learn
        </p>

          <p className="text-sm text-text-muted-strong mb-10">
            We&apos;ll start with a quick 3-card tutorial to show you how it works.
          </p>

        <button
          onClick={onContinue}
          className="
            w-full px-8 py-4 rounded-xl font-semibold text-lg
            bg-primary text-white
            hover:bg-primary-strong
            transition-all duration-200 shadow-md hover:shadow-lg
            active:scale-95
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
          "
          aria-label="Continue to tutorial"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
