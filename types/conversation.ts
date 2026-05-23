import { z } from 'zod'

export interface DialogueLine {
  speaker: string
  chinese: string
  pinyin: string
  english: string
}

export interface ConversationScenario {
  id: string
  title: string
  description: string
  hskLevel: number
  speakerA: string
  speakerB: string
  dialogues: DialogueLine[]
}

export interface ConversationProgress {
  id?: number
  scenarioId: string
  completed: boolean
  completedAt: string | null
  createdAt: string
  updatedAt: string
  syncStatus: 'local' | 'synced'
  extractedVocabularyCount: number
  lastRolePlayXp: number
}

export interface ConversationStats {
  completedScenarios: number
  totalVocabularyExtracted: number
  rolePlayScores: Array<{
    scenarioId: string
    lastRolePlayXp: number
  }>
}

const ISO8601DateString = z.string().datetime()
const SyncStatus = z.enum(['local', 'synced'])

export const DialogueLineSchema = z.object({
  speaker: z.string().min(1),
  chinese: z.string().min(1),
  pinyin: z.string().min(1),
  english: z.string().min(1),
})

export const ConversationScenarioSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().min(1),
  hskLevel: z.number().int().min(1).max(6),
  speakerA: z.string().min(1),
  speakerB: z.string().min(1),
  dialogues: z.array(DialogueLineSchema).min(5).max(15),
})

export const ConversationProgressSchema = z.object({
  id: z.number().int().optional(),
  scenarioId: z.string().uuid(),
  completed: z.boolean(),
  completedAt: ISO8601DateString.nullable(),
  createdAt: ISO8601DateString,
  updatedAt: ISO8601DateString,
  syncStatus: SyncStatus,
  extractedVocabularyCount: z.number().int().min(0).default(0),
  lastRolePlayXp: z.number().int().min(0).default(0),
})
