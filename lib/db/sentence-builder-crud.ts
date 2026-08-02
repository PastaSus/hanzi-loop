import { db } from './schema'
import type { SentenceBuilderResult } from '@/types/sentence-builder'
import { SentenceBuilderResultSchema } from '@/types/sentence-builder'

export async function saveSentenceBuilderResult(result: Omit<SentenceBuilderResult, 'id'>): Promise<void> {
  SentenceBuilderResultSchema.parse(result)
  await db.sentenceBuilderResult.add(result)
}

export async function getSentenceBuilderResultCount(): Promise<number> {
  return db.sentenceBuilderResult.count()
}
