import { db } from './schema'
import type { PassageProgress } from '@/types/passage'
import { PassageProgressSchema } from '@/types/passage'
import { generateUUID } from '@/lib/utils/uuid'

export async function getAllPassageProgress(): Promise<PassageProgress[]> {
  return db.passageProgress.toArray()
}

export async function getPassageProgressById(passageId: string): Promise<PassageProgress | undefined> {
  return db.passageProgress.where('passageId').equals(passageId).first()
}

export async function completePassage(
  passageId: string,
  quizScore: number,
  quizTotal: number,
): Promise<void> {
  const now = new Date().toISOString()
  const existing = await db.passageProgress.where('passageId').equals(passageId).first()

  const record: Omit<PassageProgress, 'id'> = {
    passageId,
    completed: true,
    quizScore,
    quizTotal,
    savedToReview: existing?.savedToReview ?? false,
    completedAt: now,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    syncStatus: 'local',
  }

  PassageProgressSchema.parse(record)

  if (existing?.id) {
    await db.passageProgress.update(existing.id, record)
  } else {
    await db.passageProgress.add(record)
  }
}

export async function savePassageToReview(
  passageId: string,
  vocabulary: string[],
  passageTitle: string,
): Promise<void> {
  const now = new Date().toISOString()

  await db.transaction('rw', db.passageProgress, db.card, db.reviewData, async () => {
    const existing = await db.passageProgress.where('passageId').equals(passageId).first()
    if (existing?.id) {
      await db.passageProgress.update(existing.id, {
        savedToReview: true,
        updatedAt: now,
        syncStatus: 'local',
      })
    } else {
      const record = {
        passageId,
        completed: false,
        quizScore: null,
        quizTotal: null,
        savedToReview: true,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local' as const,
      }
      PassageProgressSchema.parse(record)
      await db.passageProgress.add(record)
    }

    const readingDeckId = `reading:${passageId}`
    const existingCards = await db.card.where({ deckId: readingDeckId }).toArray()
    if (existingCards.length === 0 && vocabulary.length > 0) {
      const cards = vocabulary.map((word) => ({
        id: generateUUID(),
        deckId: readingDeckId,
        character: word,
        pinyin: '',
        definition: `[Reading] ${passageTitle}`,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local' as const,
      }))
      const reviewDataEntries = cards.map((card) => ({
        cardId: card.id,
        easinessFactor: 2.5,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: now,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local' as const,
      }))
      await db.card.bulkAdd(cards)
      await db.reviewData.bulkAdd(reviewDataEntries)
    }
  })
}
