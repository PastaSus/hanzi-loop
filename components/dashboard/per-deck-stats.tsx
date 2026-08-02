'use client'

import type { DeckStats as DeckStatsType } from '@/lib/db/stats-crud'
import { MasteryBar } from './mastery-bar'

interface PerDeckStatsProps {
  stats: DeckStatsType[]
}

export function PerDeckStats({ stats }: PerDeckStatsProps) {
  if (stats.length === 0) {
    return (
      <div className="bg-surface rounded-xl p-6 border border-border text-center">
        <p className="text-text-muted text-sm">No decks found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {stats.map((deck) => (
        <div key={deck.deckId} className="bg-surface rounded-xl p-4 border border-border">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-text text-sm">{deck.deckName}</h4>
            <span className="text-xs text-text-muted">{deck.totalCards} cards</span>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="text-center">
              <div className="text-lg font-bold text-info">{deck.dueToday}</div>
              <div className="text-[10px] text-text-muted">Due Today</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-success">{deck.masteryPercentage}%</div>
              <div className="text-[10px] text-text-muted">Mastered</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-warning">
                {deck.accuracy !== null ? `${Math.round(deck.accuracy * 20)}%` : '-'}
              </div>
              <div className="text-[10px] text-text-muted">Accuracy</div>
            </div>
          </div>

          <MasteryBar counts={deck.cardsByStatus} showLabel={false} />
        </div>
      ))}
    </div>
  )
}
