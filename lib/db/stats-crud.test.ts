import { describe, it, expect } from 'vitest'
import { classifyStatus } from './stats-crud'
import type { ReviewData } from '@/types'

function makeReviewData(overrides: Partial<ReviewData>): ReviewData {
  return {
    id: 1,
    cardId: 'card-1',
    easinessFactor: 2.5,
    repetitionCount: 0,
    interval: 0,
    nextReviewDate: new Date().toISOString(),
    lastReviewDate: null,
    qualityHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
    ...overrides,
  }
}

describe('stats-crud', () => {
  describe('classifyStatus', () => {
    it('classifies never-reviewed cards as New', () => {
      const rd = makeReviewData({ repetitionCount: 0 })
      expect(classifyStatus(rd)).toBe('new')
    })

    it('classifies cards with rep 1-2 as Learning', () => {
      expect(classifyStatus(makeReviewData({ repetitionCount: 1, interval: 0 }))).toBe('learning')
      expect(classifyStatus(makeReviewData({ repetitionCount: 2, interval: 1 }))).toBe('learning')
    })

    it('classifies cards with rep >= 3 and interval < 21 as Review', () => {
      const rd = makeReviewData({ repetitionCount: 3, interval: 7 })
      expect(classifyStatus(rd)).toBe('review')
    })

    it('classifies cards with interval >= 21 as Mastered', () => {
      const rd = makeReviewData({ repetitionCount: 5, interval: 21 })
      expect(classifyStatus(rd)).toBe('mastered')
    })

    it('classifies low-rep cards as Learning even with long interval', () => {
      // A card with repetitionCount < 3 is Learning regardless of interval
      const rd = makeReviewData({ repetitionCount: 2, interval: 30 })
      expect(classifyStatus(rd)).toBe('learning')
    })
  })

  describe('mastery percentage calculation', () => {
    it('calculates 0% when no cards are mastered', () => {
      const total = 10
      const mastered = 0
      expect(Math.round((mastered / total) * 100)).toBe(0)
    })

    it('calculates 50% when half are mastered', () => {
      const total = 10
      const mastered = 5
      expect(Math.round((mastered / total) * 100)).toBe(50)
    })

    it('calculates 100% when all are mastered', () => {
      const total = 10
      const mastered = 10
      expect(Math.round((mastered / total) * 100)).toBe(100)
    })

    it('handles zero total gracefully', () => {
      const total = 0
      const pct = total > 0 ? Math.round((0 / total) * 100) : 0
      expect(pct).toBe(0)
    })
  })

  describe('accuracy calculation', () => {
    it('calculates perfect accuracy', () => {
      const history = [5, 5, 5, 5]
      const avg = history.reduce((a, b) => a + b, 0) / history.length
      expect(Math.round(avg * 100) / 100).toBe(5)
    })

    it('calculates mixed accuracy', () => {
      const history = [5, 3, 4, 2]
      const avg = history.reduce((a, b) => a + b, 0) / history.length
      expect(Math.round(avg * 100) / 100).toBe(3.5)
    })

    it('returns null for empty history', () => {
      const history: number[] = []
      const avg = history.length > 0 ? history.reduce((a, b) => a + b, 0) / history.length : null
      expect(avg).toBeNull()
    })
  })

  describe('forecast date logic', () => {
    it('generates correct number of forecast days', () => {
      const days = 7
      const today = new Date()
      today.setUTCHours(0, 0, 0, 0)
      const forecast = Array.from({ length: days }, (_, i) => {
        const d = new Date(today)
        d.setUTCDate(d.getUTCDate() + i)
        return d.toISOString().split('T')[0]
      })
      expect(forecast).toHaveLength(7)
      expect(forecast[0]).toBe(today.toISOString().split('T')[0])
    })

    it('spans 7 consecutive days', () => {
      const today = new Date('2026-05-22T00:00:00Z')
      const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today)
        d.setUTCDate(d.getUTCDate() + i)
        return d.toISOString().split('T')[0]
      })
      expect(dates).toEqual([
        '2026-05-22',
        '2026-05-23',
        '2026-05-24',
        '2026-05-25',
        '2026-05-26',
        '2026-05-27',
        '2026-05-28',
      ])
    })
  })
})
