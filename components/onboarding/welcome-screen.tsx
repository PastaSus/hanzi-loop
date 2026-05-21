'use client'

interface WelcomeScreenProps {
  onContinue: () => void
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
      <div className="max-w-sm text-center">
        <div className="mb-8">
          <div className="text-6xl font-bold text-slate-900 mb-2">Hanzi Loop</div>
          <div className="text-lg text-slate-600">
            Master Chinese characters with spaced repetition
          </div>
        </div>

        <div className="space-y-4 mb-10 text-sm text-slate-500">
          <p>Learn vocabulary the smart way — review cards at the optimal moment for long-term retention.</p>
        </div>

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
          aria-label="Get started with Hanzi Loop"
        >
          Get Started
        </button>
      </div>
    </div>
  )
}
