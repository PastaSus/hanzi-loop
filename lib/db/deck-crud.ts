import { db } from './schema'
import { generateUUID } from '@/lib/utils/uuid'
import type { Deck } from '@/types'

export async function getAllDecks(): Promise<Deck[]> {
  try {
    return await db.deck.toArray()
  } catch (error) {
    console.error('Failed to fetch decks:', error)
    throw new Error(`Failed to fetch decks: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function getDeckById(id: string): Promise<Deck | null> {
  try {
    const deck = await db.deck.get(id)
    return deck ?? null
  } catch (error) {
    console.error('Failed to fetch deck:', error)
    throw new Error(`Failed to fetch deck: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function createDeck(name: string, description?: string): Promise<Deck> {
  const now = new Date().toISOString()
  const deck: Deck = {
    id: generateUUID(),
    name,
    description,
    cardCount: 0,
    isBuiltIn: false,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
  }

  try {
    const existing = await db.deck.where('name').equals(name).first()
    if (existing) {
      throw new Error(`A deck named "${name}" already exists`)
    }
    await db.deck.add(deck)
    return deck
  } catch (error) {
    console.error('Failed to create deck:', error)
    throw new Error(`Failed to create deck: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function deleteDeck(id: string): Promise<void> {
  try {
    await db.transaction('rw', db.deck, db.card, db.reviewData, async () => {
      const cardIds = await db.card.where('deckId').equals(id).primaryKeys()
      await db.card.where('deckId').equals(id).delete()
      if (cardIds.length > 0) {
        await db.reviewData.where('cardId').anyOf(cardIds).delete()
      }
      await db.deck.delete(id)
    })
  } catch (error) {
    console.error('Failed to delete deck:', error)
    throw new Error(`Failed to delete deck: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function updateDeckCardCount(deckId: string): Promise<void> {
  try {
    const count = await db.card.where('deckId').equals(deckId).count()
    const now = new Date().toISOString()
    await db.deck.update(deckId, { cardCount: count, updatedAt: now })
  } catch (error) {
    console.error('Failed to update deck card count:', error)
    throw new Error(`Failed to update deck card count: ${error instanceof Error ? error.message : String(error)}`)
  }
}
