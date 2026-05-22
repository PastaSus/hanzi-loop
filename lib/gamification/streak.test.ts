import { describe, it, expect } from 'vitest'
import {
  calculateStreak,
  hasPracticedToday,
  calculateStreakFreeze,
} from './streak'

describe('Streak Engine', () => {
  describe('hasPracticedToday', () => {
    it('should return true if last practice date is today', () => {
      const today = '2026-05-22'
      const lastPracticeDate = '2026-05-22'
      expect(hasPracticedToday(lastPracticeDate, today)).toBe(true)
    })

    it('should return false if last practice date is before today', () => {
      const today = '2026-05-22'
      const lastPracticeDate = '2026-05-21'
      expect(hasPracticedToday(lastPracticeDate, today)).toBe(false)
    })

    it('should return false if last practice date is null', () => {
      const today = '2026-05-22'
      expect(hasPracticedToday(null, today)).toBe(false)
    })
  })

  describe('calculateStreak', () => {
    it('should not change streak if practiced today', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-22',
        currentStreak: 5,
        streakFreezes: 1,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(5)
      expect(result.lastPracticeDate).toBe('2026-05-22')
      expect(result.streakFreezes).toBe(1)
    })

    it('should increment streak if missed 1 day', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 5,
        streakFreezes: 1,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(6)
      expect(result.lastPracticeDate).toBe('2026-05-22')
    })

    it('should consume freeze if missed > 1 day with freeze available', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-20',
        currentStreak: 5,
        streakFreezes: 1,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(5)
      expect(result.streakFreezes).toBe(0)
      expect(result.lastPracticeDate).toBe('2026-05-22')
    })

    it('should reset streak if missed > 1 day with no freeze', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-20',
        currentStreak: 5,
        streakFreezes: 0,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(1)
      expect(result.lastPracticeDate).toBe('2026-05-22')
    })

    it('should handle null lastPracticeDate (first session)', () => {
      const result = calculateStreak({
        lastPracticeDate: null,
        currentStreak: 0,
        streakFreezes: 0,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(1)
      expect(result.lastPracticeDate).toBe('2026-05-22')
    })

    it('should grant freeze when crossing 7-day milestone', () => {
      // Streak of 7 days becomes 8 days
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 7,
        streakFreezes: 0,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(8)
      expect(result.streakFreezes).toBe(1)
    })

    it('should grant freeze when crossing 14-day milestone', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 14,
        streakFreezes: 1,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(15)
      expect(result.streakFreezes).toBe(2)
    })

    it('should not grant freeze if already at max (2)', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 21,
        streakFreezes: 2,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(22)
      expect(result.streakFreezes).toBe(2) // stays at max
    })
  })

  describe('calculateStreakFreeze', () => {
    it('should grant freeze at 7-day milestone', () => {
      expect(calculateStreakFreeze(7, 0)).toEqual({ freeze: 1, maxed: false })
    })

    it('should grant freeze at 14-day milestone', () => {
      expect(calculateStreakFreeze(14, 1)).toEqual({ freeze: 2, maxed: true })
    })

    it('should not grant freeze below 7 days', () => {
      expect(calculateStreakFreeze(6, 0)).toEqual({ freeze: 0, maxed: false })
    })

    it('should cap at 2 freezes', () => {
      expect(calculateStreakFreeze(21, 2)).toEqual({ freeze: 2, maxed: true })
    })

    it('should grant freeze once at 7-day milestone, not again until 14', () => {
      // At day 7 with 0 freezes: grant 1
      expect(calculateStreakFreeze(7, 0)).toEqual({ freeze: 1, maxed: false })
      // Still at day 7 milestone but now with 1 freeze: stays at 1 until day 14
      expect(calculateStreakFreeze(7, 1)).toEqual({ freeze: 1, maxed: false })
      // Day 14 with 1 freeze: grant another to reach max
      expect(calculateStreakFreeze(14, 1)).toEqual({ freeze: 2, maxed: true })
    })
  })
})
