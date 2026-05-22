'use client'

import type { DeckSummary } from '@/lib/db/stats-crud'

interface DeckSelectorProps {
  decks: DeckSummary[]
  selectedDeckId: string | null
  onSelect: (deckId: string | null) => void
}

export function DeckSelector({ decks, selectedDeckId, onSelect }: DeckSelectorProps) {
  return (
    <div className="mb-4">
      <select
        value={selectedDeckId ?? ''}
        onChange={(e) => onSelect(e.target.value || null)}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
        aria-label="Select deck"
      >
        <option value="">All Decks</option>
        {decks.map((d) => (
          <option key={d.deckId} value={d.deckId}>
            {d.deckName} ({d.totalCards} cards)
          </option>
        ))}
      </select>
    </div>
  )
}
