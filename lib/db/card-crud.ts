import { db } from './schema'
import { generateUUID } from '@/lib/utils/uuid'
import { updateDeckCardCount } from './deck-crud'
import type { Card } from '@/types'

export async function getCardsByDeckId(deckId: string): Promise<Card[]> {
  try {
    return await db.card.where('deckId').equals(deckId).toArray()
  } catch (error) {
    console.error('Failed to fetch cards:', error)
    throw new Error(`Failed to fetch cards: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function getCardById(id: string): Promise<Card | null> {
  try {
    const card = await db.card.get(id)
    return card ?? null
  } catch (error) {
    console.error('Failed to fetch card:', error)
    throw new Error(`Failed to fetch card: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function createCard(
  deckId: string,
  data: { character: string; pinyin: string; definition: string; exampleSentence?: string }
): Promise<Card> {
  const now = new Date().toISOString()
  const card: Card = {
    id: generateUUID(),
    deckId,
    character: data.character,
    pinyin: data.pinyin,
    definition: data.definition,
    exampleSentence: data.exampleSentence,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
  }

  try {
    const cardCount = await db.card.where('deckId').equals(deckId).count()
    if (cardCount >= 5000) {
      throw new Error('Maximum 5,000 cards per deck')
    }

    await db.transaction('rw', db.card, db.reviewData, db.deck, async () => {
      await db.card.add(card)
      await db.reviewData.add({
        cardId: card.id,
        easinessFactor: 2.5,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: now,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      })
      const count = await db.card.where('deckId').equals(deckId).count()
      await db.deck.update(deckId, { cardCount: count, updatedAt: now })
    })
    return card
  } catch (error) {
    console.error('Failed to create card:', error)
    throw new Error(`Failed to create card: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function updateCard(
  id: string,
  data: { character?: string; pinyin?: string; definition?: string; exampleSentence?: string }
): Promise<void> {
  const now = new Date().toISOString()
  try {
    const updated = await db.card.update(id, { ...data, updatedAt: now })
    if (updated === 0) {
      throw new Error(`Card ${id} not found — may have been deleted`)
    }
  } catch (error) {
    console.error('Failed to update card:', error)
    throw new Error(`Failed to update card: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function deleteCard(id: string, deckId: string): Promise<void> {
  try {
    await db.transaction('rw', db.card, db.reviewData, db.deck, async () => {
      await db.card.delete(id)
      await db.reviewData.where('cardId').equals(id).delete()
      const count = await db.card.where('deckId').equals(deckId).count()
      await db.deck.update(deckId, { cardCount: count, updatedAt: new Date().toISOString() })
    })
  } catch (error) {
    console.error('Failed to delete card:', error)
    throw new Error(`Failed to delete card: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function getCardsByDeckIdPaginated(
  deckId: string,
  page: number = 1,
  pageSize: number = 20
): Promise<{ cards: Card[]; total: number }> {
  try {
    const safePage = Math.max(1, page)
    const total = await db.card.where('deckId').equals(deckId).count()
    const offset = (safePage - 1) * pageSize
    const cards = await db.card
      .where('deckId')
      .equals(deckId)
      .offset(offset)
      .limit(pageSize)
      .sortBy('character')
    return { cards, total }
  } catch (error) {
    console.error('Failed to fetch cards:', error)
    throw new Error(`Failed to fetch cards: ${error instanceof Error ? error.message : String(error)}`)
  }
}
