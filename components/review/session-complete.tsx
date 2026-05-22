'use client'

interface SessionCompleteProps {
  totalCards: number
  reviewsCount: number
  xpEarned: number
  nextReviewTime?: string
  onRestart: () => void
}

export function SessionComplete({ totalCards, reviewsCount, xpEarned, nextReviewTime, onRestart }: SessionCompleteProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Session Complete!</h1>
        <p className="text-slate-500 mb-8">Great work — you reviewed {reviewsCount} cards</p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-blue-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-blue-600">{reviewsCount}</div>
            <div className="text-xs text-slate-500 mt-1">Cards Reviewed</div>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-green-600">+{xpEarned}</div>
            <div className="text-xs text-slate-500 mt-1">XP Earned</div>
          </div>
        </div>

        <p className="text-slate-400 text-sm mb-6">
          {reviewsCount === totalCards
            ? `All caught up! ${nextReviewTime ? `Next review: ${nextReviewTime}` : 'Come back tomorrow for more.'}`
            : `${totalCards - reviewsCount} card${totalCards - reviewsCount !== 1 ? 's' : ''} remaining. Keep up the habit!`}
        </p>

        <button
          onClick={onRestart}
          className="
            w-full py-3 rounded-xl font-semibold text-base
            bg-gradient-to-r from-orange-500 to-red-500 text-white
            hover:from-orange-600 hover:to-red-600
            transition-all duration-200 shadow-md hover:shadow-lg
            active:scale-[0.98]
          "
        >
          Start New Session
        </button>
      </div>
    </div>
  )
}
