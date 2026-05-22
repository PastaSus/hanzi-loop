import { describe, it, expect } from 'vitest'
import { calculateXp, type ReviewRecord } from './xp'

describe('XP System', () => {
  describe('calculateXp', () => {
    it('should earn 10 XP for correct answer (quality >= 3)', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 3 },
      ]
      const result = calculateXp(reviews)
      // 10 base + 10 session bonus
      expect(result).toBe(20)
    })

    it('should earn 5 XP for incorrect answer (quality < 3)', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 0 },
      ]
      const result = calculateXp(reviews)
      // 5 base + 10 session bonus
      expect(result).toBe(15)
    })

    it('should add session completion bonus (10 XP)', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 5 },
      ]
      const result = calculateXp(reviews)
      // 10 base (correct) + 10 session bonus
      expect(result).toBe(20)
    })

    it('should calculate multiple cards', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 5 }, // 10 XP (correct)
        { cardId: 'card2', quality: 3 }, // 10 XP (correct)
        { cardId: 'card3', quality: 2 }, // 5 XP (incorrect)
        { cardId: 'card4', quality: 0 }, // 5 XP (incorrect)
      ]
      const result = calculateXp(reviews)
      // 10 + 10 + 5 + 5 + 10 session bonus = 40
      expect(result).toBe(40)
    })

    it('should return 10 XP (session bonus only) for empty reviews', () => {
      const reviews: ReviewRecord[] = []
      const result = calculateXp(reviews)
      // Just session bonus
      expect(result).toBe(10)
    })

    it('should correctly categorize quality ratings', () => {
      const reviews: ReviewRecord[] = [
        { cardId: 'card1', quality: 0 }, // incorrect (< 3)
        { cardId: 'card2', quality: 1 }, // incorrect (< 3)
        { cardId: 'card3', quality: 2 }, // incorrect (< 3)
        { cardId: 'card4', quality: 3 }, // correct (>= 3)
        { cardId: 'card5', quality: 4 }, // correct (>= 3)
        { cardId: 'card6', quality: 5 }, // correct (>= 3)
      ]
      const result = calculateXp(reviews)
      // (5 + 5 + 5 + 10 + 10 + 10) + 10 session bonus = 55
      expect(result).toBe(55)
    })
  })
})
