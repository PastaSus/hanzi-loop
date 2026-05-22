import { db } from './schema'
import type { GrammarProgress } from '@/types'

export async function getGrammarProgress(lessonId: string): Promise<GrammarProgress | undefined> {
  try {
    return await db.grammarProgress.where({ grammarLessonId: lessonId }).first()
  } catch (err) {
    throw new Error(`Failed to load grammar progress for lesson ${lessonId}: ${err instanceof Error ? err.message : String(err)}`)
  }
}

export async function getAllGrammarProgress(): Promise<GrammarProgress[]> {
  try {
    return await db.grammarProgress.toArray()
  } catch (err) {
    throw new Error(`Failed to load grammar progress: ${err instanceof Error ? err.message : String(err)}`)
  }
}

export async function upsertGrammarProgress(
  progress: Omit<GrammarProgress, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus'>,
): Promise<void> {
  const now = new Date().toISOString()

  try {
    await db.transaction('rw', db.grammarProgress, async () => {
      const existing = await db.grammarProgress.where({ grammarLessonId: progress.grammarLessonId }).first()

      if (existing) {
        await db.grammarProgress.update(existing.id!, {
          ...progress,
          updatedAt: now,
          syncStatus: 'local',
        })
      } else {
        await db.grammarProgress.add({
          grammarLessonId: progress.grammarLessonId,
          status: progress.status,
          lastReviewed: progress.lastReviewed,
          accuracy: progress.accuracy,
          completedAt: progress.completedAt,
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local',
        })
      }
    })
  } catch (err) {
    throw new Error(`Failed to upsert grammar progress: ${err instanceof Error ? err.message : String(err)}`)
  }
}

export async function getCompletedLessonIds(): Promise<string[]> {
  try {
    const records = await db.grammarProgress
      .where('status')
      .anyOf(['learning', 'mastered'])
      .toArray()
    return records.map((r) => r.grammarLessonId)
  } catch (err) {
    throw new Error(`Failed to get completed lesson IDs: ${err instanceof Error ? err.message : String(err)}`)
  }
}

export async function resetGrammarProgress(lessonId: string): Promise<void> {
  try {
    await db.transaction('rw', db.grammarProgress, async () => {
      const existing = await getGrammarProgress(lessonId)
      if (existing?.id) {
        await db.grammarProgress.delete(existing.id)
      }
    })
  } catch (err) {
    throw new Error(`Failed to reset grammar progress for lesson ${lessonId}: ${err instanceof Error ? err.message : String(err)}`)
  }
}
