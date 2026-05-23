import Dexie, { type Table } from 'dexie'
import type { User, Deck, Card, ReviewData, GrammarLesson, GrammarProgress, ConversationProgress } from '@/types'

export class HanziLoopDB extends Dexie {
  user!: Table<User>
  deck!: Table<Deck>
  card!: Table<Card>
  reviewData!: Table<ReviewData>
  grammarProgress!: Table<GrammarProgress>
  conversationProgress!: Table<ConversationProgress>

  constructor() {
    super('hanzi-loop')
    this.version(6).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
      grammarProgress: '++id, grammarLessonId, status',
      conversationProgress: '++id, scenarioId, extractedVocabularyCount, lastRolePlayXp',
    })
    this.version(5).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
    })
    this.version(3).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
    })
    this.version(2).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
    })
    this.version(1).stores({
      user: 'id',
      deck: 'id',
      card: 'id, deckId',
      reviewData: '++id, cardId',
    })
  }
}

export const db = new HanziLoopDB()
