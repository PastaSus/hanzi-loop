'use client'

import type { QualityRating } from '@/hooks/use-review-session'

interface RatingBarProps {
  onRate: (quality: QualityRating) => void
  disabled?: boolean
}

const RATINGS: { label: string; quality: QualityRating; key: string; className: string }[] = [
  { label: 'Again', quality: 0, key: '1', className: 'bg-danger hover:opacity-90 active:opacity-80' },
  { label: 'Hard', quality: 2, key: '2', className: 'bg-warning hover:opacity-90 active:opacity-80' },
  { label: 'Good', quality: 4, key: '3', className: 'bg-success hover:opacity-90 active:opacity-80' },
  { label: 'Easy', quality: 5, key: '4', className: 'bg-info hover:opacity-90 active:opacity-80' },
]

export function RatingBar({ onRate, disabled }: RatingBarProps) {
  return (
    <div className="flex gap-2 w-full max-w-md mx-auto" role="group" aria-label="Rate your recall">
      {RATINGS.map((r) => (
        <button
          key={r.quality}
          onClick={() => onRate(r.quality)}
          disabled={disabled}
          className={`
            flex-1 min-h-12 min-w-[48px] rounded-lg text-white font-semibold text-sm
            transition-all duration-150 ease-in-out
            disabled:opacity-40 disabled:cursor-not-allowed
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white
            ${r.className}
          `}
          aria-label={`Rate ${r.label} (keyboard shortcut ${r.key})`}
        >
          <span className="hidden sm:inline">{r.label}</span>
          <span className="sm:hidden">{r.label}</span>
          <span className="ml-1 text-xs opacity-70">{r.key}</span>
        </button>
      ))}
    </div>
  )
}
