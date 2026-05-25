import { z } from 'zod'

// TypeScript interfaces
export interface UserSettings {
  dailyGoal: number
  theme: 'light' | 'dark'
  onboardingComplete: boolean
}

export interface User {
  id: string
  createdAt: string
  updatedAt: string
  settings: UserSettings
  syncStatus: 'local' | 'synced'
  totalXp: number
  currentStreak: number
  longestStreak: number
  lastPracticeDate: string | null
  streakFreezes: number
  todayXp: number
  todayDate: string
}

export interface Deck {
  id: string
  name: string
  description?: string
  cardCount: number
  isBuiltIn: boolean
  createdAt: string
  updatedAt: string
  syncStatus: 'local' | 'synced'
}

export interface Card {
  id: string
  deckId: string
  character: string
  pinyin: string
  definition: string
  exampleSentence?: string
  audioUrl?: string
  createdAt: string
  updatedAt: string
  syncStatus: 'local' | 'synced'
}

export interface ReviewData {
  id?: number
  cardId: string
  easinessFactor: number
  repetitionCount: number
  interval: number
  nextReviewDate: string
  lastReviewDate: string | null
  qualityHistory: number[]
  createdAt: string
  updatedAt: string
  syncStatus: 'local' | 'synced'
}

// Zod validation schemas
const ISO8601DateString = z.string().datetime()
const SyncStatus = z.enum(['local', 'synced'])

export const UserSettingsSchema = z.object({
  dailyGoal: z.number().int().min(5).max(50),
  theme: z.enum(['light', 'dark']),
  onboardingComplete: z.boolean(),
})

export const UserSchema = z.object({
  id: z.string().uuid(),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  settings: UserSettingsSchema,
  syncStatus: SyncStatus,
  totalXp: z.number().int().min(0),
  currentStreak: z.number().int().min(0),
  longestStreak: z.number().int().min(0),
  lastPracticeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  streakFreezes: z.number().int().min(0),
  todayXp: z.number().int().min(0),
  todayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const DeckSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().optional(),
  cardCount: z.number().int().min(0),
  isBuiltIn: z.boolean(),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  syncStatus: SyncStatus,
})

export const CardSchema = z.object({
  id: z.string().uuid(),
  deckId: z.string().uuid(),
  character: z.string().min(1),
  pinyin: z.string().min(1),
  definition: z.string().min(1),
  exampleSentence: z.string().optional(),
  audioUrl: z.string().url().optional(),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  syncStatus: SyncStatus,
})

export * from './grammar'
export * from './conversation'
export * from './typing'
export * from './passage'

export const ReviewDataSchema = z.object({
  id: z.number().int().optional(),
  cardId: z.string().uuid(),
  easinessFactor: z.number().min(1.3),
  repetitionCount: z.number().int().min(0),
  interval: z.number().int().min(0),
  nextReviewDate: ISO8601DateString,
  lastReviewDate: ISO8601DateString.nullable(),
  qualityHistory: z.array(z.number().int().min(0).max(5)),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  syncStatus: SyncStatus,
})
