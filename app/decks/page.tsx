'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getAllDecks, createDeck } from '@/lib/db/deck-crud'
import { DeckCard } from '@/components/decks/deck-card'
import { EmptyState } from '@/components/decks/empty-state'
import { NewDeckDialog } from '@/components/decks/new-deck-dialog'
import type { Deck } from '@/types'

export default function DecksPage() {
  const router = useRouter()
  const [decks, setDecks] = useState<Deck[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showNewDeck, setShowNewDeck] = useState(false)

  const loadDecks = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const allDecks = await getAllDecks()
      setDecks(allDecks)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load decks')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDecks()
  }, [loadDecks])

  const handleCreateDeck = async (name: string, description?: string) => {
    try {
      const deck = await createDeck(name, description)
      setShowNewDeck(false)
      router.push(`/decks/${deck.id}`)
    } catch (err) {
      console.error('Failed to create deck:', err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50" role="status" aria-live="polite">
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-amber-200 border-t-amber-600" />
            </div>
          </div>
          <p className="text-slate-600 font-medium">Loading decks...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4" role="alert">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h1>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={loadDecks}
            className="px-6 py-2 rounded-lg font-medium bg-amber-600 text-white hover:bg-amber-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  const builtInDecks = decks.filter(d => d.isBuiltIn)
  const customDecks = decks.filter(d => !d.isBuiltIn)

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-amber-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">Decks</h1>
          <button
            onClick={() => setShowNewDeck(true)}
            className="
              px-4 py-2 rounded-lg font-semibold text-sm
              bg-gradient-to-r from-amber-500 to-red-500 text-white
              hover:from-amber-600 hover:to-red-600
              transition-all duration-200 shadow-md
              active:scale-95
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
            "
          >
            + New Deck
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-8 w-full max-w-full">
        {decks.length === 0 ? (
          <EmptyState
            title="No decks yet"
            description="Create your first deck to start studying vocabulary."
            actionLabel="Create Deck"
            onAction={() => setShowNewDeck(true)}
          />
        ) : (
          <>
            {builtInDecks.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Built-in</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {builtInDecks.map(deck => (
                    <div key={deck.id} className="min-w-0">
                      <DeckCard
                        deck={deck}
                        onClick={() => router.push(`/decks/${deck.id}`)}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {customDecks.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">My Decks</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {customDecks.map(deck => (
                    <div key={deck.id} className="min-w-0">
                      <DeckCard
                        deck={deck}
                        onClick={() => router.push(`/decks/${deck.id}`)}
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {customDecks.length === 0 && (
              <section>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">My Decks</h2>
                <EmptyState
                  title="Create your first deck"
                  description="Build custom vocabulary lists to study beyond the built-in HSK deck."
                  actionLabel="Create Deck"
                  onAction={() => setShowNewDeck(true)}
                />
              </section>
            )}
          </>
        )}
      </main>

      <NewDeckDialog
        open={showNewDeck}
        onClose={() => setShowNewDeck(false)}
        onConfirm={handleCreateDeck}
      />
    </div>
  )
}
