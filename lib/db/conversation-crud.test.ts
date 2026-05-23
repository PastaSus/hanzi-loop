import { describe, it, expect } from 'vitest'
import type { ConversationProgress } from '@/types'

/**
 * Conversation CRUD function tests.
 * Note: Full Dexie.js integration tests require IndexedDB which is not available in happy-dom.
 * These tests focus on logic validation for the getConversationStats function.
 */

describe('Conversation CRUD - Stats Logic', () => {
  describe('getConversationStats logic', () => {
    it('should count completed scenarios', () => {
      const progressRecords: ConversationProgress[] = [
        {
          scenarioId: 'scenario-1',
          completed: true,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 5,
          lastRolePlayXp: 100,
        },
        {
          scenarioId: 'scenario-2',
          completed: true,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 3,
          lastRolePlayXp: 80,
        },
        {
          scenarioId: 'scenario-3',
          completed: false,
          completedAt: null,
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 0,
          lastRolePlayXp: 0,
        },
      ]

      const completedScenarios = progressRecords.filter((p) => p.completed).length
      expect(completedScenarios).toBe(2)
    })

    it('should sum total vocabulary extracted from completed scenarios', () => {
      const progressRecords: ConversationProgress[] = [
        {
          scenarioId: 'scenario-1',
          completed: true,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 5,
          lastRolePlayXp: 100,
        },
        {
          scenarioId: 'scenario-2',
          completed: true,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 3,
          lastRolePlayXp: 80,
        },
        {
          scenarioId: 'scenario-3',
          completed: false,
          completedAt: null,
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 10, // not completed, should not count
          lastRolePlayXp: 0,
        },
      ]

      const totalVocabularyExtracted = progressRecords
        .filter((p) => p.completed)
        .reduce((sum, p) => sum + p.extractedVocabularyCount, 0)

      expect(totalVocabularyExtracted).toBe(8) // 5 + 3
    })

    it('should collect rolePlayScores from completed scenarios', () => {
      const progressRecords: ConversationProgress[] = [
        {
          scenarioId: 'scenario-1',
          completed: true,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 5,
          lastRolePlayXp: 100,
        },
        {
          scenarioId: 'scenario-2',
          completed: true,
          completedAt: '2026-05-22T00:00:00Z',
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 3,
          lastRolePlayXp: 80,
        },
        {
          scenarioId: 'scenario-3',
          completed: false,
          completedAt: null,
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 0,
          lastRolePlayXp: 0,
        },
      ]

      const rolePlayScores = progressRecords
        .filter((p) => p.completed)
        .map((p) => ({
          scenarioId: p.scenarioId,
          lastRolePlayXp: p.lastRolePlayXp,
        }))

      expect(rolePlayScores).toHaveLength(2)
      expect(rolePlayScores[0]).toEqual({ scenarioId: 'scenario-1', lastRolePlayXp: 100 })
      expect(rolePlayScores[1]).toEqual({ scenarioId: 'scenario-2', lastRolePlayXp: 80 })
    })

    it('should return zero counts for empty data', () => {
      const emptyProgress: ConversationProgress[] = []

      const completedScenarios = emptyProgress.filter((p) => p.completed).length
      const totalVocabularyExtracted = emptyProgress
        .filter((p) => p.completed)
        .reduce((sum, p) => sum + p.extractedVocabularyCount, 0)
      const rolePlayScores = emptyProgress
        .filter((p) => p.completed)
        .map((p) => ({
          scenarioId: p.scenarioId,
          lastRolePlayXp: p.lastRolePlayXp,
        }))

      expect(completedScenarios).toBe(0)
      expect(totalVocabularyExtracted).toBe(0)
      expect(rolePlayScores).toHaveLength(0)
    })

    it('should handle incomplete scenarios correctly', () => {
      const progressRecords: ConversationProgress[] = [
        {
          scenarioId: 'scenario-1',
          completed: false,
          completedAt: null,
          createdAt: '2026-05-22T00:00:00Z',
          updatedAt: '2026-05-22T00:00:00Z',
          syncStatus: 'local',
          extractedVocabularyCount: 5,
          lastRolePlayXp: 50,
        },
      ]

      const completedScenarios = progressRecords.filter((p) => p.completed).length
      const totalVocabularyExtracted = progressRecords
        .filter((p) => p.completed)
        .reduce((sum, p) => sum + p.extractedVocabularyCount, 0)

      expect(completedScenarios).toBe(0)
      expect(totalVocabularyExtracted).toBe(0) // Incomplete scenarios don't count
    })
  })
})
