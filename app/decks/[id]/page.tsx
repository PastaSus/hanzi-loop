'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft, Trash2, AlertTriangle } from 'lucide-react'
import { getDeckById, deleteDeck } from '@/lib/db/deck-crud'
import {
  getCardsByDeckIdPaginated,
  createCard,
  updateCard,
  deleteCard,
} from '@/lib/db/card-crud'
import { CardRow, getMasteryStatus } from '@/components/decks/card-row'
import { EmptyState } from '@/components/decks/empty-state'
import { AddCardForm } from '@/components/decks/add-card-form'
import { EditCardDialog } from '@/components/decks/edit-card-dialog'
import { db } from '@/lib/db/schema'
import type { Deck, Card } from '@/types'
import type { ReviewData } from '@/types'

const PAGE_SIZE = 50

export default function DeckDetailPage() {
  const params = useParams()
  const router = useRouter()
  const deckId = params.id as string

  const [deck, setDeck] = useState<Deck | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [totalCards, setTotalCards] = useState(0)
  const [reviewDataMap, setReviewDataMap] = useState<Record<string, ReviewData>>({})
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingCard, setEditingCard] = useState<Card | null>(null)
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null)
  const [showDeckConfirm, setShowDeckConfirm] = useState(false)
  const [saving, setSaving] = useState(false)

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

      const allReviewData = await db.reviewData
        .where('cardId')
        .anyOf(pageCards.map(c => c.id))
        .toArray()
      const rdMap: Record<string, ReviewData> = {}
      for (const rd of allReviewData) {
        rdMap[rd.cardId] = rd
      }
      setReviewDataMap(rdMap)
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
      setSaving(true)
      setError(null)
      await createCard(deckId, data)
      setShowAddForm(false)
      const newTotal = totalCards + 1
      const maxPage = Math.max(1, Math.ceil(newTotal / PAGE_SIZE))
      if (page !== maxPage) setPage(maxPage)
      else loadDeck()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add card')
    } finally {
      setSaving(false)
    }
  }

  const handleEditCard = async (data: { character: string; pinyin: string; definition: string; exampleSentence?: string }) => {
    if (!editingCard) return
    try {
      setSaving(true)
      setError(null)
      await updateCard(editingCard.id, data)
      setEditingCard(null)
      loadDeck()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update card')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteCard = async (cardId: string) => {
    try {
      setSaving(true)
      setError(null)
      await deleteCard(cardId, deckId)
      setDeletingCardId(null)
      const newTotal = totalCards - 1
      const maxPage = Math.max(1, Math.ceil(newTotal / PAGE_SIZE))
      if (page > maxPage) setPage(maxPage)
      else loadDeck()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete card')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteDeck = async () => {
    if (!deck) return
    try {
      setSaving(true)
      await deleteDeck(deck.id)
      setShowDeckConfirm(false)
      router.push('/decks')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete deck')
      setShowDeckConfirm(false)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg" role="status" aria-live="polite">
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-soft animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-warning/20 border-t-warning" />
            </div>
          </div>
          <p className="text-text-muted font-medium">Loading deck...</p>
        </div>
      </div>
    )
  }

  if (error || !deck) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg p-4" role="alert">
        <div className="bg-surface rounded-2xl shadow-xl p-8 max-w-md text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-warning" />
          <h1 className="text-2xl font-bold text-text mb-2">Deck not found</h1>
          <p className="text-text-muted mb-6">{error || 'This deck does not exist.'}</p>
          <button
            onClick={() => router.push('/decks')}
            className="px-6 py-2 rounded-lg font-medium bg-primary text-white hover:bg-primary-strong transition-colors"
          >
            Back to Decks
          </button>
        </div>
      </div>
    )
  }

  const totalPages = Math.ceil(totalCards / PAGE_SIZE)
  const isCustomDeck = deck.isBuiltIn !== true

  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-surface/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => router.push('/decks')}
              className="shrink-0 p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted transition-colors"
              aria-label="Back to decks"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-text truncate">{deck.name}</h1>
              <p className="text-sm text-text-muted">{totalCards} card{totalCards !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowAddForm(true)}
              className="
                px-4 py-2 rounded-lg font-semibold text-sm
                bg-primary text-white
                hover:bg-primary-strong
                transition-all duration-200 shadow-md
                active:scale-95
              "
            >
              + Add Card
            </button>
            {isCustomDeck && (
              <button
                onClick={() => setShowDeckConfirm(true)}
                className="
                  p-2 rounded-lg text-sm font-medium
                  text-text-muted hover:text-danger hover:bg-danger-soft
                  transition-colors
                "
                aria-label="Delete deck"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4 w-full max-w-full">
          {error && (
            <div className="bg-danger-soft border border-danger/20 rounded-lg p-3 text-sm text-danger" role="alert">
              {error}
            </div>
          )}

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
            {cards.map(card => {
              const rd = reviewDataMap[card.id]
              const masteryStatus = rd
                ? getMasteryStatus(card, { repetitionCount: rd.repetitionCount, interval: rd.interval })
                : 'New'
              return (
                <CardRow
                  key={card.id}
                  card={card}
                  masteryStatus={masteryStatus}
                  showActions={isCustomDeck}
                  onEdit={isCustomDeck ? () => setEditingCard(card) : undefined}
                  onDelete={isCustomDeck ? () => setDeletingCardId(card.id) : undefined}
                />
              )
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 py-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-surface border border-border text-text-muted hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-text-muted">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-surface border border-border text-text-muted hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setDeletingCardId(null)}>
          <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-text mb-2">Delete Card</h2>
            <p className="text-text-muted mb-6">Remove this card from the deck? This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingCardId(null)}
                disabled={saving}
                className="flex-1 px-4 py-2 rounded-lg font-medium text-sm bg-surface-muted text-text-muted hover:bg-border disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteCard(deletingCardId)}
                disabled={saving}
                className="flex-1 px-4 py-2 rounded-lg font-semibold text-sm bg-danger text-white hover:bg-danger-soft disabled:opacity-50 transition-all shadow-md"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation for entire deck */}
      {showDeckConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowDeckConfirm(false)}>
          <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-text mb-2">Delete Deck</h2>
            <p className="text-text-muted mb-6">Delete "{deck?.name}" and all its cards? This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeckConfirm(false)}
                disabled={saving}
                className="flex-1 px-4 py-2 rounded-lg font-medium text-sm bg-surface-muted text-text-muted hover:bg-border disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteDeck}
                disabled={saving}
                className="flex-1 px-4 py-2 rounded-lg font-semibold text-sm bg-danger text-white hover:bg-danger-soft disabled:opacity-50 transition-all shadow-md"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
