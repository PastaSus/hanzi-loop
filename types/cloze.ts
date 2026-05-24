import { z } from 'zod'

export type ClozeMode = 'character' | 'pinyin'

export interface ClozeBlank {
  blankIndex: number
  correctAnswer: string
  options: string[]
  pinyinHint: string
}

export interface ClozeExercise {
  id: string
  sentence: string
  displaySentence: string
  blanks: ClozeBlank[]
  source: 'card' | 'grammar' | 'conversation'
  sourceId: string
}

export interface ClozeResult {
  id?: number
  exerciseId: string
  sentence: string
  blankedWord: string
  correct: boolean
  mode: ClozeMode
  timestamp: string
}

export interface ClozeSessionState {
  status: 'setup' | 'active' | 'complete'
  exercises: ClozeExercise[]
  currentIndex: number
  answers: Record<string, Record<number, string>>
  score: number
  total: number
  mode: ClozeMode
}

export const ClozeResultSchema = z.object({
  id: z.number().int().optional(),
  exerciseId: z.string().min(1),
  sentence: z.string().min(1),
  blankedWord: z.string().min(1),
  correct: z.boolean(),
  mode: z.enum(['character', 'pinyin']),
  timestamp: z.string().datetime(),
})
