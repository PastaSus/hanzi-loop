'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getDeckById, deleteDeck } from '@/lib/db/deck-crud'
import {
  getCardsByDeckIdPaginated,
  createCard,
  updateCard,
  deleteCard,
  getCardsByDeckId,
} from '@/lib/db/card-crud'
import { CardRow, getMasteryStatus } from '@/components/decks/card-row'
import { EmptyState } from '@/components/decks/empty-state'
import { AddCardForm } from '@/components/decks/add-card-form'
import { EditCardDialog } from '@/components/decks/edit-card-dialog'
import { db } from '@/lib/db/schema'
import type { Deck, Card } from '@/types'

const PAGE_SIZE = 50

export default function DeckDetailPage() {
  const params = useParams()
  const router = useRouter()
  const deckId = params.id as string

  const [deck, setDeck] = useState<Deck | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [totalCards, setTotalCards] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingCard, setEditingCard] = useState<Card | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null)

  const loadDeck = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [deckData, { cards: pageCards, total }] = await Promise.all([
        getDeckById(deckId),
        getCardsByDeckIdPaginated(deckId, page, PAGE_SIZE),
      ])
      if (!deckData) {
        setError('Deck not found')
        return
      }
      setDeck(deckData)
      setCards(pageCards)
      setTotalCards(total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load deck')
    } finally {
      setLoading(false)
    }
  }, [deckId, page])

  useEffect(() => {
    loadDeck()
  }, [loadDeck])

  const handleAddCard = async (data: { character: string; pinyin: string; definition: string; exampleSentence?: string }) => {
    try {
      await createCard(deckId, data)
      setShowAddForm(false)
      loadDeck()
    } catch (err) {
      console.error('Failed to add card:', err)
    }
  }

  const handleEditCard = async (data: { character: string; pinyin: string; definition: string; exampleSentence?: string }) => {
    if (!editingCard) return
    try {
      await updateCard(editingCard.id, data)
      setEditingCard(null)
      loadDeck()
    } catch (err) {
      console.error('Failed to update card:', err)
    }
  }

  const handleDeleteCard = async (cardId: string) => {
    try {
      await deleteCard(cardId, deckId)
      setDeletingCardId(null)
      loadDeck()
    } catch (err) {
      console.error('Failed to delete card:', err)
    }
  }

  const handleDeleteDeck = async () => {
    if (!deck) return
    try {
      await deleteDeck(deck.id)
      router.push('/decks')
    } catch (err) {
      console.error('Failed to delete deck:', err)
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
          <p className="text-slate-600 font-medium">Loading deck...</p>
        </div>
      </div>
    )
  }

  if (error || !deck) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4" role="alert">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Deck not found</h1>
          <p className="text-slate-600 mb-6">{error || 'This deck does not exist.'}</p>
          <button
            onClick={() => router.push('/decks')}
            className="px-6 py-2 rounded-lg font-medium bg-amber-600 text-white hover:bg-amber-700 transition-colors"
          >
            Back to Decks
          </button>
        </div>
      </div>
    )
  }

  const totalPages = Math.ceil(totalCards / PAGE_SIZE)
  const isCustomDeck = !deck.isBuiltIn

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-amber-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => router.push('/decks')}
              className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Back to decks"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-slate-900 truncate">{deck.name}</h1>
              <p className="text-sm text-slate-500">{totalCards} card{totalCards !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddForm(true)}
              className="
                px-4 py-2 rounded-lg font-semibold text-sm
                bg-gradient-to-r from-amber-500 to-red-500 text-white
                hover:from-amber-600 hover:to-red-600
                transition-all duration-200 shadow-md
                active:scale-95
              "
            >
              + Add Card
            </button>
            {isCustomDeck && (
              <button
                onClick={() => {
                  if (window.confirm(`Delete "${deck.name}" and all its cards? This cannot be undone.`)) {
                    handleDeleteDeck()
                  }
                }}
                className="
                  p-2 rounded-lg text-sm font-medium
                  text-slate-400 hover:text-red-500 hover:bg-red-50
                  transition-colors
                "
                aria-label="Delete deck"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {showAddForm && (
          <AddCardForm
            onSave={handleAddCard}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {cards.length === 0 && !showAddForm ? (
          <EmptyState
            title={isCustomDeck ? "No cards yet" : "No cards"}
            description={isCustomDeck ? "Add your first card to start studying." : "This deck has no cards."}
            actionLabel={isCustomDeck ? "+ Add Card" : undefined}
            onAction={isCustomDeck ? () => setShowAddForm(true) : undefined}
          />
        ) : (
          <div className="space-y-2">
            {cards.map(card => (
              <CardRow
                key={card.id}
                card={card}
                masteryStatus="New"
                showActions={isCustomDeck}
                onEdit={isCustomDeck ? () => setEditingCard(card) : undefined}
                onDelete={isCustomDeck ? () => setDeletingCardId(card.id) : undefined}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 py-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </main>

      <EditCardDialog
        open={editingCard !== null}
        card={editingCard}
        onClose={() => setEditingCard(null)}
        onSave={handleEditCard}
      />

      {/* Delete confirmation for individual cards */}
      {deletingCardId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-2">Delete Card</h2>
            <p className="text-slate-600 mb-6">Remove this card from the deck? This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingCardId(null)}
                className="flex-1 px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteCard(deletingCardId)}
                className="flex-1 px-4 py-2 rounded-lg font-semibold text-sm bg-red-500 text-white hover:bg-red-600 transition-all shadow-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
