import { db } from './schema'
import type { Card } from '@/types'

/**
 * Fetch due and new cards for review session.
 * 
 * Returns cards in this order:
 * 1. Due cards (nextReviewDate <= today)
 * 2. New cards (never reviewed, repetitionCount = 0)
 * 
 * @param limit - Maximum number of cards to return (default: 20)
 * @returns Array of Card objects ready for review
 */
export async function getDueCards(limit: number = 20): Promise<Card[]> {
  const safeLimit = Math.max(1, limit)
  try {
    const today = new Date().toISOString().split('T')[0]

    // 1. Fetch due cards (nextReviewDate <= today) — sorted by nextReviewDate ascending
    const dueReviewData = await db.reviewData
      .where('nextReviewDate')
      .belowOrEqual(today + 'T23:59:59.999Z')
      .sortBy('nextReviewDate')
      .then(results => results.slice(0, safeLimit))

    const dueCardIds = dueReviewData.map((r) => r.cardId)
    const dueSet = new Set(dueCardIds)
    const remainingSlots = safeLimit - dueCardIds.length

    // 2. Fill remaining slots with new cards (never reviewed, repetitionCount = 0)
    let combinedCardIds = [...dueCardIds]

    if (remainingSlots > 0) {
      const newReviewData = await db.reviewData
        .where('repetitionCount')
        .equals(0)
        .limit(remainingSlots)
        .toArray()

      const newCardIds = newReviewData
        .map((r) => r.cardId)
        .filter((id) => !dueSet.has(id))

      combinedCardIds = [...dueCardIds, ...newCardIds]
    }

    if (combinedCardIds.length === 0) {
      return []
    }

    // 3. Fetch full Card records by ID
    const cards = await db.card.bulkGet(combinedCardIds)

    return cards.filter((card): card is Card => card !== undefined)
  } catch (error) {
    console.error('Failed to fetch due cards:', error)
    throw new Error(`Failed to fetch due cards: ${error instanceof Error ? error.message : String(error)}`)
  }
}

/**
 * Fetch the next card for review (typically the first one).
 * 
 * @returns The first due or new card, or undefined if no cards available
 */
export async function getNextCard(): Promise<Card | undefined> {
  const cards = await getDueCards(1)
  return cards[0]
}

/**
 * Get the total number of new cards across all decks.
 * 
 * @returns Count of new cards (repetitionCount = 0)
 */
export async function getNewCardCount(): Promise<number> {
  const newCards = await db.reviewData
    .where('repetitionCount')
    .equals(0)
    .count()
  return newCards
}

/**
 * Get the total number of due cards (ready for review today).
 * 
 * @returns Count of due cards
 */
export async function getDueCardCount(): Promise<number> {
  const today = new Date().toISOString().split('T')[0]
  const dueReviewData = await db.reviewData
    .where('nextReviewDate')
    .belowOrEqual(today + 'T23:59:59.999Z')
    .toArray()
  const dueCardIds = new Set(dueReviewData.map((r) => r.cardId))

  const newReviewData = await db.reviewData
    .where('repetitionCount')
    .equals(0)
    .toArray()

  const newCardIds = newReviewData
    .map((r) => r.cardId)
    .filter((id) => !dueCardIds.has(id))

  return dueReviewData.length + newCardIds.length
}

/**
 * Rate a card and persist updated SM-2 parameters.
 * Delegates to the SRS scheduler for transaction-safe persistence.
 *
 * @param cardId - The ID of the card to rate
 * @param quality - Quality rating 0-5 per SM-2 scale
 * @returns The updated ReviewData record
 */
export { rateCard } from '@/lib/srs/scheduler'

export async function getTutorialCards(count: number = 3): Promise<Card[]> {
  try {
    const allDecks = await db.deck.toArray()
    const builtInDeck = allDecks.find(d => d.isBuiltIn)

    if (!builtInDeck) {
      throw new Error('No built-in deck found — cannot load tutorial cards')
    }

    const cards = await db.card
      .where('deckId')
      .equals(builtInDeck.id)
      .limit(count)
      .toArray()

    return cards
  } catch (error) {
    console.error('Failed to fetch tutorial cards:', error)
    throw new Error(
      `Failed to fetch tutorial cards: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}
