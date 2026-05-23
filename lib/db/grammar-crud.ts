import { db } from './schema'
import type { GrammarProgress, GrammarStats } from '@/types'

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

export async function getGrammarStats(): Promise<GrammarStats> {
  try {
    // Get all grammar progress records
    const allProgress = await db.grammarProgress.toArray()

    // Count by status
    const byStatus = {
      new: allProgress.filter((p) => p.status === 'new').length,
      learning: allProgress.filter((p) => p.status === 'learning').length,
      mastered: allProgress.filter((p) => p.status === 'mastered').length,
    }

    // Count grammar cards due for review
    // Due = cards in grammar:* decks where nextReviewDate <= today OR repetitionCount === 0 (new cards)
    const allCards = await db.card.where('deckId').startsWithAnyOf(['grammar:']).toArray()
    const today = new Date().toISOString().split('T')[0]

    let dueForReviewCount = 0
    for (const card of allCards) {
      const reviewData = await db.reviewData.where({ cardId: card.id }).first()
      if (!reviewData) continue

      // New cards (repetitionCount === 0) are due
      if (reviewData.repetitionCount === 0) {
        dueForReviewCount++
      } else if (reviewData.nextReviewDate <= today + 'T23:59:59Z') {
        // Cards with nextReviewDate on or before today are due
        dueForReviewCount++
      }
    }

    return {
      totalStudied: allProgress.length,
      byStatus,
      dueForReviewCount,
    }
  } catch (err) {
    throw new Error(`Failed to load grammar stats: ${err instanceof Error ? err.message : String(err)}`)
  }
}
