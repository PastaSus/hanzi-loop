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
    await db.transaction('rw', db.card, db.reviewData, async () => {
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
    })
    await updateDeckCardCount(deckId)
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
    await db.card.update(id, { ...data, updatedAt: now })
  } catch (error) {
    console.error('Failed to update card:', error)
    throw new Error(`Failed to update card: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export async function deleteCard(id: string, deckId: string): Promise<void> {
  try {
    await db.transaction('rw', db.card, db.reviewData, async () => {
      await db.card.delete(id)
      await db.reviewData.where('cardId').equals(id).delete()
    })
    await updateDeckCardCount(deckId)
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
    const total = await db.card.where('deckId').equals(deckId).count()
    const offset = (page - 1) * pageSize
    const cards = await db.card
      .where('deckId')
      .equals(deckId)
      .offset(offset)
      .limit(pageSize)
      .toArray()
    return { cards, total }
  } catch (error) {
    console.error('Failed to fetch cards:', error)
    throw new Error(`Failed to fetch cards: ${error instanceof Error ? error.message : String(error)}`)
  }
}
