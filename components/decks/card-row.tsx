'use client'

import type { Card } from '@/types'
import { ToneIndicator } from '@/components/ui/tone-indicator'

interface CardRowProps {
  card: Card
  masteryStatus: 'New' | 'Learning' | 'Review' | 'Mastered'
  onEdit?: () => void
  onDelete?: () => void
  showActions?: boolean
}

const STATUS_COLORS: Record<string, string> = {
  New: 'bg-blue-100 text-blue-700',
  Learning: 'bg-amber-100 text-amber-700',
  Review: 'bg-purple-100 text-purple-700',
  Mastered: 'bg-green-100 text-green-700',
}

export function CardRow({ card, masteryStatus, onEdit, onDelete, showActions = false }: CardRowProps) {
  return (
    <div className="w-full max-w-full rounded-xl p-4 bg-white border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between gap-2 max-w-full">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="shrink-0 size-11 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden">
            <span className="font-['Noto_Sans_SC'] text-base font-bold text-slate-900 truncate">
              {card.character}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm text-slate-500 font-medium truncate">
              <ToneIndicator pinyin={card.pinyin} />
            </div>
            <div className="text-sm text-slate-700 truncate">{card.definition}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[masteryStatus] || STATUS_COLORS.New}`}>
            {masteryStatus}
          </span>

          {showActions && (
            <div className="flex gap-1">
              {onEdit && (
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit() }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  aria-label="Edit card"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete() }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  aria-label="Delete card"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function getMasteryStatus(card: Card, reviewData?: { repetitionCount: number; interval: number }): 'New' | 'Learning' | 'Review' | 'Mastered' {
  if (!reviewData) return 'New'
  if (reviewData.repetitionCount === 0) return 'New'
  if (reviewData.repetitionCount < 3) return 'Learning'
  if (reviewData.interval < 21) return 'Review'
  return 'Mastered'
}
