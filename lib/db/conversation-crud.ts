import { db } from './schema'
import type { ConversationProgress, ConversationStats } from '@/types'
import { ConversationProgressSchema } from '@/types'

export async function getConversationProgress(scenarioId: string): Promise<ConversationProgress | undefined> {
  try {
    return await db.conversationProgress.where({ scenarioId }).first()
  } catch (err) {
    throw new Error(
      `Failed to load conversation progress for scenario ${scenarioId}: ${err instanceof Error ? err.message : String(err)}`,
    )
  }
}

export async function getAllConversationProgress(): Promise<ConversationProgress[]> {
  try {
    return await db.conversationProgress.toArray()
  } catch (err) {
    throw new Error(`Failed to load conversation progress: ${err instanceof Error ? err.message : String(err)}`)
  }
}

export async function upsertConversationProgress(
  progress: Omit<ConversationProgress, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>,
): Promise<void> {
  const now = new Date().toISOString()

  try {
    ConversationProgressSchema.omit({ id: true, createdAt: true, updatedAt: true, syncStatus: true }).parse(progress)

    await db.transaction('rw', db.conversationProgress, async () => {
      const existing = await db.conversationProgress.where({ scenarioId: progress.scenarioId }).first()

      if (existing) {
        await db.conversationProgress.update(existing.id!, {
          ...progress,
          updatedAt: now,
          syncStatus: 'local',
        })
      } else {
        await db.conversationProgress.add({
          scenarioId: progress.scenarioId,
          completed: progress.completed,
          completedAt: progress.completedAt,
          extractedVocabularyCount: progress.extractedVocabularyCount,
          lastRolePlayXp: progress.lastRolePlayXp,
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local',
        })
      }
    })
  } catch (err) {
    throw new Error(`Failed to upsert conversation progress: ${err instanceof Error ? err.message : String(err)}`)
  }
}

export async function getConversationStats(): Promise<ConversationStats> {
  try {
    // Get all conversation progress records
    const allProgress = await db.conversationProgress.toArray()

    // Filter to completed scenarios only
    const completedProgress = allProgress.filter((p) => p.completed)

    // Count completed scenarios
    const completedScenarios = completedProgress.length

    // Sum vocabulary extracted
    const totalVocabularyExtracted = completedProgress.reduce((sum, p) => sum + p.extractedVocabularyCount, 0)

    // Collect role-play scores
    const rolePlayScores = completedProgress.map((p) => ({
      scenarioId: p.scenarioId,
      lastRolePlayXp: p.lastRolePlayXp,
    }))

    return {
      completedScenarios,
      totalVocabularyExtracted,
      rolePlayScores,
    }
  } catch (err) {
    throw new Error(`Failed to load conversation stats: ${err instanceof Error ? err.message : String(err)}`)
  }
}
