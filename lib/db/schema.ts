import Dexie, { type Table } from 'dexie'
import type { User, Deck, Card, ReviewData } from '@/types'

/**
 * HanziLoopDB: IndexedDB database for hanzi-loop application.
 * 
 * Tables:
 * - user: Singleton user record for first-time setup detection
 * - deck: Metadata about vocabulary decks (HSK 1, HSK 2, etc.)
 * - card: Individual vocabulary cards (character + pinyin + definition)
 * - reviewData: Spaced repetition data per card (SM-2 algorithm)
 */
export class HanziLoopDB extends Dexie {
  user!: Table<User>
  deck!: Table<Deck>
  card!: Table<Card>
  reviewData!: Table<ReviewData>

  constructor() {
    super('hanzi-loop')
    this.version(3).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
    })
  }
}

export const db = new HanziLoopDB()
