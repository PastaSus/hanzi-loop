import { z } from 'zod'

export type GrammaticalRole = 'subject' | 'verb' | 'object' | 'modifier' | 'particle' | 'other'

export interface WordBreakdown {
  word: string
  pinyin: string
  translation: string
  role: GrammaticalRole
}

export interface GrammarExample {
  sentence: string
  pinyin: string
  translation: string
  breakdown: WordBreakdown[]
}

export interface GrammarLesson {
  id: string
  patternName: string
  explanation: string
  usageNotes?: string
  hskLevel: number
  examples: GrammarExample[]
}

export interface GrammarProgress {
  id?: number
  grammarLessonId: string
  status: 'new' | 'learning' | 'mastered'
  lastReviewed: string | null
  accuracy: number
  completedAt: string | null
  createdAt: string
  updatedAt: string
  syncStatus: 'local' | 'synced'
}

export interface GrammarCard {
  cardId: string
  lessonId: string
  front: string
  backPatternName: string
  backExplanation: string
  backBreakdown: WordBreakdown[]
}

export interface GrammarStats {
  totalStudied: number
  byStatus: {
    new: number
    learning: number
    mastered: number
  }
  dueForReviewCount: number
}

const ISO8601DateString = z.string().datetime()
const SyncStatus = z.enum(['local', 'synced'])
const GrammaticalRoleEnum = z.enum(['subject', 'verb', 'object', 'modifier', 'particle', 'other'])

export const WordBreakdownSchema = z.object({
  word: z.string().min(1),
  pinyin: z.string().min(1),
  translation: z.string().min(1),
  role: GrammaticalRoleEnum,
})

export const GrammarExampleSchema = z.object({
  sentence: z.string().min(1),
  pinyin: z.string().min(1),
  translation: z.string().min(1),
  breakdown: z.array(WordBreakdownSchema),
})

export const GrammarLessonSchema = z.object({
  id: z.string().uuid(),
  patternName: z.string().min(1),
  explanation: z.string().min(1),
  usageNotes: z.string().optional(),
  hskLevel: z.number().int().min(1).max(6),
  examples: z.array(GrammarExampleSchema).min(3).max(5),
})

export const GrammarProgressSchema = z.object({
  id: z.number().int().optional(),
  grammarLessonId: z.string().uuid(),
  status: z.enum(['new', 'learning', 'mastered']),
  lastReviewed: ISO8601DateString.nullable(),
  accuracy: z.number().min(0).max(1),
  completedAt: ISO8601DateString.nullable(),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  syncStatus: SyncStatus,
})

export const GrammarCardSchema = z.object({
  cardId: z.string().uuid(),
  lessonId: z.string().uuid(),
  front: z.string().min(1),
  backPatternName: z.string().min(1),
  backExplanation: z.string().min(1),
  backBreakdown: z.array(WordBreakdownSchema),
})
