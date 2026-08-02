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
    <div className="min-h-screen bg-surface-muted">
      <header className="bg-surface/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <h1 className="font-sans text-xl font-bold text-text">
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
      <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-sans text-xl font-bold text-text mb-2">
          Add to Deck
        </h2>
        <p className="font-sans text-sm text-text-muted mb-4">
          Choose a deck to add this card to:
        </p>

        {loadError ? (
          <p className="font-sans text-sm text-danger">{loadError}</p>
        ) : loading ? (
          <p className="font-sans text-sm text-text-muted">Loading decks...</p>
        ) : decks.length === 0 ? (
          <p className="font-sans text-sm text-text-muted">No decks yet. Create one below.</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {decks.map((deck) => (
              <button
                key={deck.id}
                onClick={() => onSelect(deck.id)}
                className="w-full text-left px-3 py-2 rounded-lg font-sans text-sm text-text-muted hover:bg-surface transition-colors"
              >
                {deck.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-border">
          {showNewDeck ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={newDeckName}
                onChange={(e) => setNewDeckName(e.target.value)}
                placeholder="New deck name..."
                className="
                  flex-1 px-3 py-2 rounded-lg
                  border border-border
                  bg-surface
                  text-sm font-sans
                  text-text
                  placeholder:text-text-muted
                  focus:outline-2 focus:outline-primary
                "
              />
              <button
                onClick={handleCreateAndSelect}
                disabled={!newDeckName.trim() || creating}
                className="px-3 py-2 rounded-lg font-semibold text-sm bg-warning text-white hover:opacity-90 disabled:opacity-50 transition-colors"
              >
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowNewDeck(true)}
              className="text-sm font-medium text-warning hover:opacity-90 transition-colors"
            >
              + Create new deck
            </button>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            disabled={creating}
            className="px-4 py-2 rounded-lg font-medium text-sm bg-surface-muted text-text-muted hover:bg-surface disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
