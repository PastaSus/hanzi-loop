'use client'

import type { Deck } from '@/types'

interface DeckCardProps {
  deck: Deck
  masteryPercent?: number
  onClick?: () => void
}

export function DeckCard({ deck, masteryPercent = 0, onClick }: DeckCardProps) {
  return (
    <div
      onClick={onClick}
      className="
        w-full rounded-xl p-5 cursor-pointer
        bg-white border border-slate-200
        shadow-sm hover:shadow-md hover:border-slate-300
        transition-all duration-200 active:scale-[0.98]
      "
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
      aria-label={`${deck.name} deck, ${deck.cardCount} cards`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-900 truncate">
            {deck.name}
          </h3>
          {deck.description && (
            <p className="text-sm text-slate-500 mt-0.5 truncate">
              {deck.description}
            </p>
          )}
        </div>
        {deck.isBuiltIn && (
          <span className="shrink-0 ml-2 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
            Built-in
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600">
          {deck.cardCount} card{deck.cardCount !== 1 ? 's' : ''}
        </span>
      </div>

      {deck.cardCount > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Mastery</span>
            <span>{masteryPercent}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-500"
              style={{ width: `${masteryPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
