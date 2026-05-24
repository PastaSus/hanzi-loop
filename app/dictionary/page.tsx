'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { DictionarySearch } from '@/components/dictionary/dictionary-search'
import { createDeck, getAllDecks } from '@/lib/db/deck-crud'
import { createCard } from '@/lib/db/card-crud'
import { useToast } from '@/components/ui/toast'
import type { CedictEntry } from '@/types/dictionary'

export default function DictionaryPage() {
  const { showToast } = useToast()
  const [showDeckPicker, setShowDeckPicker] = useState(false)
  const [pendingEntry, setPendingEntry] = useState<CedictEntry | null>(null)

  const handleAddToDeck = useCallback((entry: CedictEntry) => {
    setPendingEntry(entry)
    setShowDeckPicker(true)
  }, [])

  const handleSelectDeck = useCallback(async (deckId: string) => {
    if (!pendingEntry) return
    try {
      await createCard(deckId, {
        character: pendingEntry.simplified,
        pinyin: pendingEntry.pinyin || pendingEntry.pinyinNumeric || '',
        definition: pendingEntry.definition,
      })
      showToast(`Added "${pendingEntry.simplified}" to deck`, 'xp')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add card', 'info')
    } finally {
      setShowDeckPicker(false)
      setPendingEntry(null)
    }
  }, [pendingEntry, showToast])

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-amber-200 dark:border-slate-700">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100">
            Dictionary
          </h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <DictionarySearch onAddToDeck={handleAddToDeck} />
      </main>

      {showDeckPicker && pendingEntry && (
        <DeckPickerDialog
          onSelect={handleSelectDeck}
          onClose={() => { setShowDeckPicker(false); setPendingEntry(null) }}
        />
      )}
    </div>
  )
}

function DeckPickerDialog({
  onSelect,
  onClose,
}: {
  onSelect: (deckId: string) => void
  onClose: () => void
}) {
  const [decks, setDecks] = useState<Array<{ id: string; name: string }>>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [newDeckName, setNewDeckName] = useState('')
  const [showNewDeck, setShowNewDeck] = useState(false)
  const [creating, setCreating] = useState(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    getAllDecks().then((all) => {
      if (!mountedRef.current) return
      setDecks(all.map((d) => ({ id: d.id, name: d.name })))
      setLoading(false)
    }).catch((err) => {
      if (!mountedRef.current) return
      setLoadError(err instanceof Error ? err.message : 'Failed to load decks')
      setLoading(false)
    })
    return () => { mountedRef.current = false }
  }, [])

  const handleCreateAndSelect = async () => {
    if (!newDeckName.trim() || creating) return
    setCreating(true)
    try {
      const deck = await createDeck(newDeckName.trim())
      if (mountedRef.current) onSelect(deck.id)
    } catch (err) {
      console.error('Failed to create deck:', err)
    } finally {
      if (mountedRef.current) setCreating(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => { if (!creating) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label="Add to Deck"
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Add to Deck
        </h2>
        <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-4">
          Choose a deck to add this card to:
        </p>

        {loadError ? (
          <p className="font-['Inter'] text-sm text-red-500">{loadError}</p>
        ) : loading ? (
          <p className="font-['Inter'] text-sm text-slate-400">Loading decks...</p>
        ) : decks.length === 0 ? (
          <p className="font-['Inter'] text-sm text-slate-400">No decks yet. Create one below.</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {decks.map((deck) => (
              <button
                key={deck.id}
                onClick={() => onSelect(deck.id)}
                className="w-full text-left px-3 py-2 rounded-lg font-['Inter'] text-sm text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-700 transition-colors"
              >
                {deck.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          {showNewDeck ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={newDeckName}
                onChange={(e) => setNewDeckName(e.target.value)}
                placeholder="New deck name..."
                className="
                  flex-1 px-3 py-2 rounded-lg
                  border border-amber-200 dark:border-slate-600
                  bg-white dark:bg-slate-700
                  text-sm font-['Inter']
                  text-slate-900 dark:text-slate-100
                  placeholder:text-slate-400
                  focus:outline-2 focus:outline-amber-500
                "
              />
              <button
                onClick={handleCreateAndSelect}
                disabled={!newDeckName.trim() || creating}
                className="px-3 py-2 rounded-lg font-semibold text-sm bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-50 transition-colors"
              >
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewDeck(true)}
              className="text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors"
            >
              + Create new deck
            </button>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            disabled={creating}
            className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
