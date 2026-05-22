import { UserSchema } from '@/types'
import { z } from 'zod'

describe('User Type - Streak/XP Fields', () => {
  describe('UserSchema validation', () => {
    const validUser = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      createdAt: '2026-05-22T00:00:00Z',
      updatedAt: '2026-05-22T00:00:00Z',
      settings: {
        dailyGoal: 20,
        theme: 'light' as const,
        onboardingComplete: true,
      },
      syncStatus: 'local' as const,
      totalXp: 100,
      currentStreak: 5,
      longestStreak: 10,
      lastPracticeDate: '2026-05-22',
      streakFreezes: 1,
      todayXp: 20,
      todayDate: '2026-05-22',
    }

    it('should accept valid user with all streak/XP fields', () => {
      expect(() => UserSchema.parse(validUser)).not.toThrow()
    })

    it('should reject user with negative totalXp', () => {
      expect(() => UserSchema.parse({ ...validUser, totalXp: -1 })).toThrow()
    })

    it('should reject user with negative currentStreak', () => {
      expect(() => UserSchema.parse({ ...validUser, currentStreak: -1 })).toThrow()
    })

    it('should reject user with invalid lastPracticeDate format', () => {
      expect(() => UserSchema.parse({ ...validUser, lastPracticeDate: 'invalid' })).toThrow()
    })

    it('should accept user with null lastPracticeDate for new users', () => {
      const userWithoutLastPractice = { ...validUser, lastPracticeDate: null }
      expect(() => UserSchema.parse(userWithoutLastPractice)).not.toThrow()
    })

    it('should accept user with more than 2 streak freezes (no max validation)', () => {
      expect(() => UserSchema.parse({ ...validUser, streakFreezes: 5 })).not.toThrow()
    })
  })
})
