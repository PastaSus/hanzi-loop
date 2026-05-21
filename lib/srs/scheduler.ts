import { db } from '@/lib/db/schema'
import { calculateSM2 } from '@/lib/srs/sm2'
import type { ReviewData } from '@/types'

export async function rateCard(
  cardId: string,
  quality: number,
): Promise<ReviewData> {
  if (!Number.isInteger(quality) || quality < 0 || quality > 5) {
    throw new Error(`Invalid quality rating: ${quality}. Must be an integer between 0 and 5.`)
  }

  try {
    return await db.transaction('rw', db.reviewData, async () => {
      const existing = await db.reviewData
        .where('cardId')
        .equals(cardId)
        .first()

      if (!existing) {
        throw new Error(`ReviewData not found for card: ${cardId}`)
      }

      const now = new Date()
      const result = calculateSM2(
        {
          easinessFactor: existing.easinessFactor,
          repetitionCount: existing.repetitionCount,
          interval: existing.interval,
          qualityHistory: existing.qualityHistory,
        },
        quality,
        now,
      )

      const updated: ReviewData = {
        ...existing,
        easinessFactor: result.easinessFactor,
        repetitionCount: result.repetitionCount,
        interval: result.interval,
        nextReviewDate: result.nextReviewDate,
        lastReviewDate: result.lastReviewDate,
        qualityHistory: result.qualityHistory,
        updatedAt: now.toISOString(),
        syncStatus: 'local',
      }

      await db.reviewData.put(updated)
      return updated
    })
  } catch (error) {
    console.error(`Failed to rate card ${cardId}:`, error)
    throw new Error(
      `Failed to rate card: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    )
  }
}
