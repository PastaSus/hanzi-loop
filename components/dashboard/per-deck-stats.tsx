'use client'

import type { DeckStats as DeckStatsType } from '@/lib/db/stats-crud'
import { MasteryBar } from './mastery-bar'

interface PerDeckStatsProps {
  stats: DeckStatsType[]
}

export function PerDeckStats({ stats }: PerDeckStatsProps) {
  if (stats.length === 0) {
    return (
      <div className="bg-white rounded-xl p-6 border border-slate-200 text-center">
        <p className="text-slate-400 text-sm">No decks found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {stats.map((deck) => (
        <div key={deck.deckId} className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-slate-800 text-sm">{deck.deckName}</h4>
            <span className="text-xs text-slate-400">{deck.totalCards} cards</span>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{deck.dueToday}</div>
              <div className="text-[10px] text-slate-400">Due Today</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{deck.masteryPercentage}%</div>
              <div className="text-[10px] text-slate-400">Mastered</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-amber-600">
                {deck.accuracy !== null ? `${Math.round(deck.accuracy * 20)}%` : '-'}
              </div>
              <div className="text-[10px] text-slate-400">Accuracy</div>
            </div>
          </div>

          <MasteryBar counts={deck.cardsByStatus} showLabel={false} />
        </div>
      ))}
    </div>
  )
}
