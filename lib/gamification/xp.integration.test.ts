import { describe, it, expect, beforeEach, vi } from 'vitest'
import { calculateXp, type ReviewRecord } from './xp'
import { calculateStreak } from './streak'

/**
 * Integration tests for XP and Streak systems
 * Simulates complete review session flow
 */
describe('XP & Streak Integration', () => {
  describe('Single session XP calculation', () => {
    it('should calculate correct XP with all correct answers', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 5 }, // correct
        { cardId: 'card2', quality: 4 }, // correct
        { cardId: 'card3', quality: 3 }, // correct (at threshold)
      ]
      const xp = calculateXp(reviews)
      // 10*3 correct + 10 session bonus = 40
      expect(xp).toBe(40)
    })

    it('should calculate correct XP with mixed answers', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 5 }, // correct: +10
        { cardId: 'card2', quality: 0 }, // incorrect: +5
        { cardId: 'card3', quality: 4 }, // correct: +10
        { cardId: 'card4', quality: 2 }, // incorrect: +5
      ]
      const xp = calculateXp(reviews)
      // 10 + 5 + 10 + 5 + 10 session bonus = 40
      expect(xp).toBe(40)
    })

    it('should handle single card session', () => {
      const reviews: ReviewRecord[] = [{ cardId: 'card1', quality: 5 }]
      const xp = calculateXp(reviews)
      // 10 + 10 session bonus = 20
      expect(xp).toBe(20)
    })

    it('should handle empty session (session bonus only)', () => {
      const reviews: ReviewRecord[] = []
      const xp = calculateXp(reviews)
      expect(xp).toBe(10)
    })

    it('should apply session bonus only once', () => {
      const reviews: ReviewRecord[] = Array(5)
        .fill(null)
        .map((_, i) => ({
          cardId: `card${i}`,
          quality: 5,
        }))
      const xp = calculateXp(reviews)
      // 5 cards * 10 + 10 session bonus = 60
      expect(xp).toBe(60)
    })
  })

  describe('Streak updates across multiple sessions', () => {
    it('should start new streak from day 1', () => {
      const today = '2026-05-22'
      const result = calculateStreak({
        lastPracticeDate: null,
        currentStreak: 0,
        streakFreezes: 0,
        today,
      })
      expect(result.currentStreak).toBe(1)
      expect(result.lastPracticeDate).toBe(today)
    })

    it('should continue streak on consecutive days', () => {
      const yesterday = '2026-05-21'
      const today = '2026-05-22'
      const result = calculateStreak({
        lastPracticeDate: yesterday,
        currentStreak: 5,
        streakFreezes: 0,
        today,
      })
      expect(result.currentStreak).toBe(6)
      expect(result.lastPracticeDate).toBe(today)
    })

    it('should grant freeze at day 7 milestone', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 7,
        streakFreezes: 0,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(8)
      expect(result.streakFreezes).toBe(1)
      expect(result.freezeGranted).toBe(true)
    })

    it('should grant second freeze at day 14 milestone', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 14,
        streakFreezes: 1,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(15)
      expect(result.streakFreezes).toBe(2)
      expect(result.freezeGranted).toBe(true)
    })

    it('should cap freezes at 2', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-21',
        currentStreak: 21,
        streakFreezes: 2,
        today: '2026-05-22',
      })
      expect(result.currentStreak).toBe(22)
      expect(result.streakFreezes).toBe(2) // capped
      expect(result.freezeGranted).toBe(false)
    })

    it('should reset streak on missed day without freeze', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-20',
        currentStreak: 5,
        streakFreezes: 0,
        today: '2026-05-22', // 2 days gap
      })
      expect(result.currentStreak).toBe(1)
      expect(result.lastPracticeDate).toBe('2026-05-22')
    })

    it('should consume freeze on missed day', () => {
      const result = calculateStreak({
        lastPracticeDate: '2026-05-20',
        currentStreak: 5,
        streakFreezes: 1,
        today: '2026-05-22', // 2 days gap
      })
      expect(result.currentStreak).toBe(5) // streak preserved
      expect(result.streakFreezes).toBe(0) // freeze consumed
      expect(result.lastPracticeDate).toBe('2026-05-22')
    })
  })

  describe('Multi-session XP accumulation', () => {
    it('should accumulate XP across multiple days', () => {
      // Day 1: 3 cards, 2 correct
      let session1Xp = calculateXp([
        { cardId: 'c1', quality: 5 },
        { cardId: 'c2', quality: 0 },
        { cardId: 'c3', quality: 4 },
      ])
      expect(session1Xp).toBe(35) // 10+5+10+10

      // Day 2: 2 cards, all correct
      let session2Xp = calculateXp([
        { cardId: 'c4', quality: 5 },
        { cardId: 'c5', quality: 3 },
      ])
      expect(session2Xp).toBe(30) // 10+10+10

      const totalXp = session1Xp + session2Xp
      expect(totalXp).toBe(65)
    })
  })

  describe('Complete session flow simulation', () => {
    it('should simulate complete review session with streak & XP', () => {
      // Start of day 1
      let user = {
        totalXp: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastPracticeDate: null,
        streakFreezes: 1, // default for new users
        todayXp: 0,
        todayDate: '2026-05-22',
      }

      // Complete first session
      const session1Reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 5 },
        { cardId: 'card2', quality: 3 },
        { cardId: 'card3', quality: 4 },
        { cardId: 'card4', quality: 0 },
      ]
      const session1Xp = calculateXp(session1Reviews)
      const streakResult1 = calculateStreak({
        lastPracticeDate: user.lastPracticeDate,
        currentStreak: user.currentStreak,
        streakFreezes: user.streakFreezes,
        today: user.todayDate,
      })

      user = {
        ...user,
        totalXp: user.totalXp + session1Xp,
        todayXp: session1Xp,
        currentStreak: streakResult1.currentStreak,
        longestStreak: Math.max(user.longestStreak, streakResult1.currentStreak),
        lastPracticeDate: streakResult1.lastPracticeDate,
        streakFreezes: streakResult1.streakFreezes,
      }

      expect(session1Xp).toBe(45) // 10+10+10+5+10
      expect(user.totalXp).toBe(45)
      expect(user.currentStreak).toBe(1)
      expect(user.longestStreak).toBe(1)

      // Day 2 - Continue streak
      user.todayDate = '2026-05-23'
      const session2Reviews: ReviewRecord[] = [
        { cardId: 'card5', quality: 5 },
        { cardId: 'card6', quality: 5 },
      ]
      const session2Xp = calculateXp(session2Reviews)
      const streakResult2 = calculateStreak({
        lastPracticeDate: user.lastPracticeDate,
        currentStreak: user.currentStreak,
        streakFreezes: user.streakFreezes,
        today: user.todayDate,
      })

      user = {
        ...user,
        totalXp: user.totalXp + session2Xp,
        todayXp: session2Xp,
        currentStreak: streakResult2.currentStreak,
        longestStreak: Math.max(user.longestStreak, streakResult2.currentStreak),
        lastPracticeDate: streakResult2.lastPracticeDate,
        streakFreezes: streakResult2.streakFreezes,
      }

      expect(session2Xp).toBe(30) // 10+10+10
      expect(user.totalXp).toBe(75)
      expect(user.currentStreak).toBe(2)
      expect(user.longestStreak).toBe(2)

      // Day 4 - Miss a day, use freeze
      user.todayDate = '2026-05-25'
      const session3Reviews: ReviewRecord[] = [{ cardId: 'card7', quality: 4 }]
      const session3Xp = calculateXp(session3Reviews)
      const streakResult3 = calculateStreak({
        lastPracticeDate: user.lastPracticeDate,
        currentStreak: user.currentStreak,
        streakFreezes: user.streakFreezes,
        today: user.todayDate,
      })

      user = {
        ...user,
        totalXp: user.totalXp + session3Xp,
        todayXp: session3Xp,
        currentStreak: streakResult3.currentStreak,
        longestStreak: Math.max(user.longestStreak, streakResult3.currentStreak),
        lastPracticeDate: streakResult3.lastPracticeDate,
        streakFreezes: streakResult3.streakFreezes,
      }

      expect(session3Xp).toBe(20) // 10+10
      expect(user.totalXp).toBe(95)
      expect(user.currentStreak).toBe(2) // preserved by freeze
      expect(user.streakFreezes).toBe(0) // freeze consumed
      expect(user.longestStreak).toBe(2)
    })
  })
})
