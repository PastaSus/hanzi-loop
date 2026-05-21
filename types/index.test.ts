import { describe, it, expect } from 'vitest'
import {
  UserSchema,
  DeckSchema,
  CardSchema,
  ReviewDataSchema,
} from '@/types'
import { generateUUID } from '@/lib/utils/uuid'

const ISO_NOW = new Date().toISOString()
const VALID_UUID = generateUUID()

describe('Zod Schemas', () => {
  describe('UserSchema', () => {
    it('validates a valid user', () => {
      const validUser = {
        id: VALID_UUID,
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        settings: { dailyGoal: 20, theme: 'light', onboardingComplete: false },
        syncStatus: 'local' as const,
      }
      expect(UserSchema.parse(validUser)).toBeDefined()
    })

    it('rejects invalid UUID', () => {
      const invalidUser = {
        id: 'not-a-uuid',
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        settings: {},
        syncStatus: 'local' as const,
      }
      expect(() => UserSchema.parse(invalidUser)).toThrow()
    })

    it('rejects invalid datetime', () => {
      const invalidUser = {
        id: VALID_UUID,
        createdAt: 'not-a-date',
        updatedAt: ISO_NOW,
        settings: {},
        syncStatus: 'local' as const,
      }
      expect(() => UserSchema.parse(invalidUser)).toThrow()
    })

    it('rejects invalid syncStatus', () => {
      const invalidUser = {
        id: VALID_UUID,
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        settings: {},
        syncStatus: 'invalid' as any,
      }
      expect(() => UserSchema.parse(invalidUser)).toThrow()
    })
  })

  describe('DeckSchema', () => {
    it('validates a valid deck', () => {
      const validDeck = {
        id: VALID_UUID,
        name: 'HSK 1',
        description: 'Test deck',
        cardCount: 150,
        isBuiltIn: true,
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(DeckSchema.parse(validDeck)).toBeDefined()
    })

    it('validates deck without description', () => {
      const validDeck = {
        id: VALID_UUID,
        name: 'HSK 1',
        cardCount: 150,
        isBuiltIn: true,
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(DeckSchema.parse(validDeck)).toBeDefined()
    })

    it('rejects empty name', () => {
      const invalidDeck = {
        id: VALID_UUID,
        name: '',
        cardCount: 150,
        isBuiltIn: true,
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => DeckSchema.parse(invalidDeck)).toThrow()
    })

    it('rejects negative card count', () => {
      const invalidDeck = {
        id: VALID_UUID,
        name: 'HSK 1',
        cardCount: -1,
        isBuiltIn: true,
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => DeckSchema.parse(invalidDeck)).toThrow()
    })
  })

  describe('CardSchema', () => {
    it('validates a valid card', () => {
      const validCard = {
        id: VALID_UUID,
        deckId: VALID_UUID,
        character: '的',
        pinyin: 'de',
        definition: 'possessive particle',
        exampleSentence: '我的书',
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(CardSchema.parse(validCard)).toBeDefined()
    })

    it('validates card without optional fields', () => {
      const validCard = {
        id: VALID_UUID,
        deckId: VALID_UUID,
        character: '的',
        pinyin: 'de',
        definition: 'possessive particle',
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(CardSchema.parse(validCard)).toBeDefined()
    })

    it('rejects empty character', () => {
      const invalidCard = {
        id: VALID_UUID,
        deckId: VALID_UUID,
        character: '',
        pinyin: 'de',
        definition: 'possessive particle',
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => CardSchema.parse(invalidCard)).toThrow()
    })

    it('rejects invalid audioUrl format', () => {
      const invalidCard = {
        id: VALID_UUID,
        deckId: VALID_UUID,
        character: '的',
        pinyin: 'de',
        definition: 'possessive particle',
        audioUrl: 'not-a-url',
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => CardSchema.parse(invalidCard)).toThrow()
    })
  })

  describe('ReviewDataSchema', () => {
    it('validates a valid review data record', () => {
      const validReviewData = {
        cardId: VALID_UUID,
        easinessFactor: 2.5,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: ISO_NOW,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(ReviewDataSchema.parse(validReviewData)).toBeDefined()
    })

    it('rejects easinessFactor < 1.3', () => {
      const invalidReviewData = {
        cardId: VALID_UUID,
        easinessFactor: 1.2,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: ISO_NOW,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => ReviewDataSchema.parse(invalidReviewData)).toThrow()
    })

    it('rejects negative repetitionCount', () => {
      const invalidReviewData = {
        cardId: VALID_UUID,
        easinessFactor: 2.5,
        repetitionCount: -1,
        interval: 0,
        nextReviewDate: ISO_NOW,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => ReviewDataSchema.parse(invalidReviewData)).toThrow()
    })

    it('rejects quality score > 5', () => {
      const invalidReviewData = {
        cardId: VALID_UUID,
        easinessFactor: 2.5,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: ISO_NOW,
        lastReviewDate: null,
        qualityHistory: [6],
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(() => ReviewDataSchema.parse(invalidReviewData)).toThrow()
    })

    it('allows lastReviewDate as null', () => {
      const validReviewData = {
        cardId: VALID_UUID,
        easinessFactor: 2.5,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: ISO_NOW,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(ReviewDataSchema.parse(validReviewData)).toBeDefined()
    })

    it('allows lastReviewDate as ISO string', () => {
      const validReviewData = {
        cardId: VALID_UUID,
        easinessFactor: 2.5,
        repetitionCount: 1,
        interval: 1,
        nextReviewDate: ISO_NOW,
        lastReviewDate: ISO_NOW,
        qualityHistory: [4],
        createdAt: ISO_NOW,
        updatedAt: ISO_NOW,
        syncStatus: 'local' as const,
      }
      expect(ReviewDataSchema.parse(validReviewData)).toBeDefined()
    })
  })
})
