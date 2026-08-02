'use client'

import { Sparkles } from 'lucide-react'

interface SessionCompleteProps {
  totalCards: number
  reviewsCount: number
  xpEarned: number
  nextReviewTime?: string
  onRestart: () => void
}

export function SessionComplete({ totalCards, reviewsCount, xpEarned, nextReviewTime, onRestart }: SessionCompleteProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-surface-muted p-4">
      <div className="bg-surface rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-border">
        <div className="mb-4 flex justify-center text-primary"><Sparkles size={56} strokeWidth={1.5} /></div>
        <h1 className="text-3xl font-bold text-text mb-2">Session Complete!</h1>
        <p className="text-text-muted mb-8">Great work — you reviewed {reviewsCount} cards</p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <div className="text-2xl font-bold text-info">{reviewsCount}</div>
            <div className="text-xs text-text-muted mt-1">Cards Reviewed</div>
          </div>
          <div className="bg-success-soft rounded-xl p-4 border border-success/20">
            <div className="text-2xl font-bold text-success">+{xpEarned}</div>
            <div className="text-xs text-text-muted mt-1">XP Earned</div>
          </div>
        </div>

        <p className="text-text-muted text-sm mb-6">
          {reviewsCount === totalCards
            ? `All caught up! ${nextReviewTime ? `Next review: ${nextReviewTime}` : 'Come back tomorrow for more.'}`
            : `${totalCards - reviewsCount} card${totalCards - reviewsCount !== 1 ? 's' : ''} remaining. Keep up the habit!`}
        </p>

        <button
          onClick={onRestart}
          className="
            w-full py-3 rounded-xl font-semibold text-base
            bg-primary text-white
            hover:bg-primary-strong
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
