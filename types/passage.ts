import { z } from 'zod'

export interface ComprehensionQuestion {
  question: string
  options: string[]
  correctIndex: number
}

export interface Passage {
  id: string
  title: string
  body: string
  hskLevel: number
  wordCount: number
  vocabulary: string[]
  questions: ComprehensionQuestion[]
}

export interface PassageProgress {
  id?: number
  passageId: string
  completed: boolean
  quizScore: number | null
  quizTotal: number | null
  savedToReview: boolean
  completedAt: string | null
  createdAt: string
  updatedAt: string
  syncStatus: 'local' | 'synced'
}

export interface ReadingStats {
  totalPassages: number
  completedCount: number
  byLevel: Record<number, { total: number; completed: number }>
}

const ISO8601DateString = z.string().datetime()
const SyncStatus = z.enum(['local', 'synced'])

export const ComprehensionQuestionSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(3).max(5),
  correctIndex: z.number().int().min(0),
}).refine((q) => q.correctIndex < q.options.length, {
  message: 'correctIndex must be within options range',
})

export const PassageSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  body: z.string().min(1),
  hskLevel: z.number().int().min(1).max(6),
  wordCount: z.number().int().min(1),
  vocabulary: z.array(z.string().min(1)),
  questions: z.array(ComprehensionQuestionSchema).min(3).max(5),
})

export const PassageProgressSchema = z.object({
  id: z.number().int().optional(),
  passageId: z.string().uuid(),
  completed: z.boolean(),
  quizScore: z.number().int().nullable(),
  quizTotal: z.number().int().nullable(),
  savedToReview: z.boolean(),
  completedAt: ISO8601DateString.nullable(),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  syncStatus: SyncStatus,
})
