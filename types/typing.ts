import { z } from 'zod'

export interface TypingQuestion {
  id: string
  character: string
  pinyin: string
  definition: string
  hskLevel?: number
}

export interface TypingResult {
  id?: number
  questionId: string
  character: string
  userAnswer: string
  correctAnswer: string
  correct: boolean
  attempts: number
  timestamp: string
}

export const TypingResultSchema = z.object({
  id: z.number().int().optional(),
  questionId: z.string().min(1),
  character: z.string().min(1),
  userAnswer: z.string(),
  correctAnswer: z.string().min(1),
  correct: z.boolean(),
  attempts: z.number().int().min(1).max(2),
  timestamp: z.string().datetime(),
})
