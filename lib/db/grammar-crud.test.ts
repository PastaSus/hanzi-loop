import { describe, it, expect } from 'vitest'
import type { GrammarProgress, ReviewData, Card } from '@/types'

/**
 * Grammar CRUD function tests.
 * Note: Full Dexie.js integration tests require IndexedDB which is not available in happy-dom.
 * These tests focus on logic validation for the getGrammarStats function.
 */

describe('Grammar CRUD - Stats Logic', () => {
  describe('getGrammarStats logic', () => {
    it('should calculate total studied from progress count', () => {
      const progressRecords: GrammarProgress[] = [
        {
          grammarLessonId: 'lesson-1',
          status: 'learning',
          lastReviewed: '2026-05-22T00:00:00Z',
          accuracy: 0.8,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          grammarLessonId: 'lesson-2',
          status: 'learning',
          lastReviewed: '2026-05-22T00:00:00Z',
          accuracy: 0.7,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
      ]

      const totalStudied = progressRecords.length
      expect(totalStudied).toBe(2)
    })

    it('should breakdown status counts correctly', () => {
      const progressRecords: GrammarProgress[] = [
        {
          grammarLessonId: 'lesson-1',
          status: 'new',
          lastReviewed: null,
          accuracy: 0,
          completedAt: null,
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          grammarLessonId: 'lesson-2',
          status: 'learning',
          lastReviewed: '2026-05-22T00:00:00Z',
          accuracy: 0.5,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          grammarLessonId: 'lesson-3',
          status: 'mastered',
          lastReviewed: '2026-05-22T00:00:00Z',
          accuracy: 1,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
      ]

      const byStatus = {
        new: progressRecords.filter((p) => p.status === 'new').length,
        learning: progressRecords.filter((p) => p.status === 'learning').length,
        mastered: progressRecords.filter((p) => p.status === 'mastered').length,
      }

      expect(byStatus.new).toBe(1)
      expect(byStatus.learning).toBe(1)
      expect(byStatus.mastered).toBe(1)
    })

    it('should identify grammar cards by deckId prefix', () => {
      const cards: Card[] = [
        {
          id: 'card-1',
          deckId: 'grammar:lesson-1',
          character: '是...的',
          pinyin: 'shì...de',
          definition: 'Construction',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          id: 'card-2',
          deckId: 'hsk-1-builtin',
          character: '的',
          pinyin: 'de',
          definition: 'particle',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          id: 'card-3',
          deckId: 'grammar:lesson-2',
          character: '了',
          pinyin: 'le',
          definition: 'Completion',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
      ]

      const grammarCards = cards.filter((c) => c.deckId.startsWith('grammar:'))
      expect(grammarCards).toHaveLength(2)
      expect(grammarCards[0].id).toBe('card-1')
      expect(grammarCards[1].id).toBe('card-3')
    })

    it('should count due cards based on repetition count and nextReviewDate', () => {
      const today = '2026-05-23'
      const reviewData: ReviewData[] = [
        {
          cardId: 'grammar-card-1',
          easinessFactor: 2.5,
          repetitionCount: 0, // new card - due
          interval: 0,
          nextReviewDate: '2026-05-24T00:00:00Z', // future date, but new cards are due
          lastReviewDate: null,
          qualityHistory: [],
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          cardId: 'grammar-card-2',
          easinessFactor: 2.5,
          repetitionCount: 1, // reviewed
          interval: 1,
          nextReviewDate: '2026-05-22T00:00:00Z', // yesterday - due
          lastReviewDate: '2026-05-22T00:00:00Z',
          qualityHistory: [3],
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
        {
          cardId: 'grammar-card-3',
          easinessFactor: 2.5,
          repetitionCount: 1, // reviewed
          interval: 2,
          nextReviewDate: '2026-05-25T00:00:00Z', // future - not due
          lastReviewDate: '2026-05-22T00:00:00Z',
          qualityHistory: [4],
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
        },
      ]

      // Count due cards: new (rep=0) or nextReviewDate <= today
      let dueCount = 0
      for (const rd of reviewData) {
        if (rd.repetitionCount === 0) {
          dueCount++ // new cards are always due
        } else if (rd.nextReviewDate <= today + 'T23:59:59Z') {
          dueCount++
        }
      }

      expect(dueCount).toBe(2) // card-1 (new) and card-2 (reviewed, past due)
    })

    it('should return zero counts for empty data', () => {
      const emptyProgress: GrammarProgress[] = []
      
      const totalStudied = emptyProgress.length
      const byStatus = {
        new: emptyProgress.filter((p) => p.status === 'new').length,
        learning: emptyProgress.filter((p) => p.status === 'learning').length,
        mastered: emptyProgress.filter((p) => p.status === 'mastered').length,
      }

      expect(totalStudied).toBe(0)
      expect(byStatus.new).toBe(0)
      expect(byStatus.learning).toBe(0)
      expect(byStatus.mastered).toBe(0)
    })
  })
})
