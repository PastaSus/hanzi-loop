import { z } from 'zod'

export type QuestionType = 'character-pinyin' | 'pinyin-character' | 'sentence-order' | 'gap-fill'

export interface MockTestQuestion {
  id: string
  type: QuestionType
  hskLevel: number
  prompt: string
  options: string[]
  correctAnswer: string
  explanation?: string
}

export const MockTestQuestionSchema = z.object({
  id: z.string(),
  type: z.enum(['character-pinyin', 'pinyin-character', 'sentence-order', 'gap-fill']),
  hskLevel: z.number().int().min(1).max(6),
  prompt: z.string().min(1),
  options: z.array(z.string()).length(4),
  correctAnswer: z.string().min(1),
  explanation: z.string().optional(),
})

export interface MockTestData {
  level: number
  timeLimit: number
  questions: MockTestQuestion[]
}

export const MockTestDataSchema = z.object({
  level: z.number().int().min(1).max(6),
  timeLimit: z.number().int().positive(),
  questions: z.array(MockTestQuestionSchema),
})

export interface MockTestResult {
  id?: number
  level: number
  score: number
  total: number
  percentage: number
  passed: boolean
  answers: { questionId: string; selected: string; correct: boolean }[]
  date: string
}

export const MockTestResultSchema = z.object({
  id: z.number().int().optional(),
  level: z.number().int().min(1).max(6),
  score: z.number().int().min(0),
  total: z.number().int().positive(),
  percentage: z.number().min(0).max(100),
  passed: z.boolean(),
  answers: z.array(z.object({
    questionId: z.string(),
    selected: z.string(),
    correct: z.boolean(),
  })),
  date: z.string().datetime(),
})
