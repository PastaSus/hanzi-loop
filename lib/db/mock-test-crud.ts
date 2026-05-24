import { db } from './schema'
import type { MockTestResult } from '@/types/mock-test'
import { MockTestResultSchema } from '@/types/mock-test'
import type { MockTestQuestion } from '@/types/mock-test'

export async function saveMockTestResult(result: MockTestResult): Promise<void> {
  const parsed = MockTestResultSchema.parse(result)
  await db.mockTestResult.add(parsed)
}

export async function getMockTestResults(): Promise<MockTestResult[]> {
  return db.mockTestResult.orderBy('date').reverse().toArray()
}

export async function getMockTestResultsByLevel(level: number): Promise<MockTestResult[]> {
  return db.mockTestResult.where('level').equals(level).sortBy('date').then(r => r.reverse())
}

export interface MockTestStats {
  totalAttempts: number
  bestScore: number
  bestPercentage: number
  bestDate: string | null
}

export async function getMockTestStats(): Promise<{
  totalAttempts: number
  byLevel: Record<number, MockTestStats>
  recentResults: MockTestResult[]
}> {
  const all = await getMockTestResults()
  const totalAttempts = all.length
  const byLevel: Record<number, MockTestStats> = {}
  for (const r of all) {
    if (!byLevel[r.level]) {
      byLevel[r.level] = { totalAttempts: 0, bestScore: 0, bestPercentage: 0, bestDate: null }
    }
    const s = byLevel[r.level]
    s.totalAttempts++
    if (r.percentage > s.bestPercentage) {
      s.bestPercentage = r.percentage
      s.bestScore = r.score
      s.bestDate = r.date
    }
  }
  const sorted = [...all].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  return { totalAttempts, byLevel, recentResults: sorted.slice(0, 10) }
}

export async function createDeckFromMissedQuestions(
  level: number,
  questions: MockTestQuestion[],
  wrongAnswerIds: string[]
): Promise<string | null> {
  const { createDeck } = await import('./deck-crud')
  const { createCard } = await import('./card-crud')
  const name = `HSK ${level} Mock Test Missed`
  const deck = await createDeck(name, `Words missed in HSK ${level} mock test`)
  const cards = wrongAnswerIds.map((qid) => {
    const q = questions.find((x) => x.id === qid)
    return {
      character: q?.correctAnswer ?? '',
      pinyin: q?.type.startsWith('pinyin') ? q?.prompt : '',
      definition: q?.explanation ?? '',
    }
  })
  await db.transaction('rw', db.card, db.deck, async () => {
    for (const card of cards) {
      await createCard(deck.id, card)
    }
  })
  return deck.id
}
