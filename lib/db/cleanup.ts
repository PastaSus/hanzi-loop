import { db } from './schema'
import type { Deck } from '@/types'

/**
 * Removes duplicate built-in decks, keeping only the first one created (by createdAt).
 * This handles the case where seedAdditionalHskDecks was called multiple times due to a bug.
 * Returns the number of duplicates removed.
 */
export async function cleanupDuplicateBuiltInDecks(): Promise<number> {
  try {
    const allBuiltInDecks = await db.deck.toArray().then(decks => decks.filter(d => d.isBuiltIn))

    // Group decks by name
    const decksByName = new Map<string, Deck[]>()
    for (const deck of allBuiltInDecks) {
      const list = decksByName.get(deck.name) || []
      list.push(deck)
      decksByName.set(deck.name, list)
    }

    let duplicatesRemoved = 0

    // For each deck name with duplicates, keep the oldest and delete the rest
    for (const [name, decks] of decksByName) {
      if (decks.length > 1) {
        // Sort by createdAt (oldest first)
        const sorted = [...decks].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
        const toKeep = sorted[0]
        const toDelete = sorted.slice(1)

        // Delete duplicates and their associated cards/review data
        await db.transaction('rw', db.deck, db.card, db.reviewData, async () => {
          for (const dupDeck of toDelete) {
            const cardIds = await db.card.where('deckId').equals(dupDeck.id).primaryKeys()
            await db.card.where('deckId').equals(dupDeck.id).delete()
            if (cardIds.length > 0) {
              await db.reviewData.where('cardId').anyOf(cardIds).delete()
            }
            await db.deck.delete(dupDeck.id)
            duplicatesRemoved++
          }
        })
      }
    }

    return duplicatesRemoved
  } catch (error) {
    console.error('Failed to cleanup duplicate decks:', error)
    return 0
  }
}
