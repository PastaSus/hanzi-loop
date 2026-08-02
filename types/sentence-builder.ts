import { z } from 'zod'

export interface SentenceBuilderBlank {
  blankIndex: number
  correctAnswer: string
  pinyinHint: string
}

export interface SentenceBuilderExercise {
  id: string
  sentence: string
  displaySentence: string
  blanks: SentenceBuilderBlank[]
  tiles: string[]
  source: 'conversation'
  sourceId: string
  speaker: string
  english: string
  pinyin: string
}

export interface SentenceBuilderResult {
  id?: number
  exerciseId: string
  sentence: string
  blankedWord: string
  correct: boolean
  timestamp: string
}

export const SentenceBuilderResultSchema = z.object({
  id: z.number().int().optional(),
  exerciseId: z.string().min(1),
  sentence: z.string().min(1),
  blankedWord: z.string().min(1),
  correct: z.boolean(),
  timestamp: z.string().datetime(),
})
