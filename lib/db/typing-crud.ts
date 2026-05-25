import { db } from './schema'
import type { TypingResult } from '@/types/typing'
import { TypingResultSchema } from '@/types/typing'

export async function saveTypingResult(
  result: Omit<TypingResult, 'id'>,
): Promise<void> {
  TypingResultSchema.parse(result)
  await db.typingResult.add(result)
}

export async function getTypingHistory(): Promise<TypingResult[]> {
  return db.typingResult.toArray()
}
