'use client'

interface DeckConfirmScreenProps {
  cardCount: number
  onContinue: () => void
}

export function DeckConfirmScreen({ cardCount, onContinue }: DeckConfirmScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
      <div className="max-w-sm text-center">
        <div className="text-5xl mb-6">📚</div>

        <h2 className="text-2xl font-bold text-slate-900 mb-3">Your HSK 1 Deck is Ready</h2>

        <p className="text-slate-600 mb-2">
          {cardCount} characters to learn
        </p>

          <p className="text-sm text-slate-500 mb-10">
            We&apos;ll start with a quick 3-card tutorial to show you how it works.
          </p>

        <button
          onClick={onContinue}
          className="
            w-full px-8 py-4 rounded-xl font-semibold text-lg
            bg-gradient-to-r from-amber-500 to-red-500 text-white
            hover:from-amber-600 hover:to-red-600
            transition-all duration-200 shadow-md hover:shadow-lg
            active:scale-95
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
          "
          aria-label="Continue to tutorial"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
