import Dexie, { type Table } from 'dexie'
import type { User, Deck, Card, ReviewData, GrammarLesson, GrammarProgress, ConversationProgress } from '@/types'
import type { MockTestResult } from '@/types/mock-test'
import type { ClozeResult } from '@/types/cloze'
import type { TypingResult } from '@/types/typing'
import type { SentenceBuilderResult } from '@/types/sentence-builder'
import type { PodcastProgress } from '@/types/podcast'
import type { PassageProgress } from '@/types/passage'

export class HanziLoopDB extends Dexie {
  user!: Table<User>
  deck!: Table<Deck>
  card!: Table<Card>
  reviewData!: Table<ReviewData>
  grammarProgress!: Table<GrammarProgress>
  conversationProgress!: Table<ConversationProgress>
  mockTestResult!: Table<MockTestResult>
  clozeResult!: Table<ClozeResult>
  typingResult!: Table<TypingResult>
  sentenceBuilderResult!: Table<SentenceBuilderResult>
  podcastProgress!: Table<PodcastProgress>
  passageProgress!: Table<PassageProgress>

  constructor() {
    super('hanzi-loop')
    this.version(12).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
      grammarProgress: '++id, grammarLessonId, status',
      conversationProgress: '++id, scenarioId, extractedVocabularyCount, lastRolePlayXp',
      mockTestResult: '++id, level, date',
      clozeResult: '++id, exerciseId',
      typingResult: '++id, questionId, character, timestamp',
      sentenceBuilderResult: '++id, exerciseId',
      podcastProgress: '++id, podcastId',
      passageProgress: '++id, passageId',
    })
    this.version(11).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
      grammarProgress: '++id, grammarLessonId, status',
      conversationProgress: '++id, scenarioId, extractedVocabularyCount, lastRolePlayXp',
      mockTestResult: '++id, level, date',
      clozeResult: '++id, exerciseId',
      typingResult: '++id, questionId, character, timestamp',
      podcastProgress: '++id, podcastId',
    })
    this.version(9).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
      grammarProgress: '++id, grammarLessonId, status',
      conversationProgress: '++id, scenarioId, extractedVocabularyCount, lastRolePlayXp',
      mockTestResult: '++id, level, date',
      clozeResult: '++id, exerciseId',
      typingResult: '++id, questionId, character, timestamp',
    })
    this.version(8).stores({
      user: 'id',
      deck: 'id, isBuiltIn',
      card: 'id, deckId, character',
      reviewData: '++id, cardId, nextReviewDate',
      grammarProgress: '++id, grammarLessonId, status',
      conversationProgress: '++id, scenarioId, extractedVocabularyCount, lastRolePlayXp',
      mockTestResult: '++id, level, date',
      clozeResult: '++id, exerciseId',
    })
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
    this.version(4).stores({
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
