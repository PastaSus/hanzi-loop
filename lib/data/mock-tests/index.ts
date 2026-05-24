import type { MockTestData, MockTestQuestion } from '@/types/mock-test'
import { MockTestDataSchema } from '@/types/mock-test'

const TEST_DATA: Record<number, () => Promise<MockTestData>> = {
  1: () => import('./hsk1.json').then((m) => m.default as MockTestData),
  2: () => import('./hsk2.json').then((m) => m.default as MockTestData),
}

export const AVAILABLE_LEVELS = new Set(Object.keys(TEST_DATA).map(Number))
export const HSK_LEVELS = [1, 2, 3, 4, 5, 6] as const

export const LEVEL_INFO: Record<number, { label: string; questions: number; timeMinutes: number; description: string }> = {
  1: { label: 'HSK 1', questions: 40, timeMinutes: 10, description: 'Beginner — basic greetings and simple phrases' },
  2: { label: 'HSK 2', questions: 40, timeMinutes: 10, description: 'Elementary — everyday topics and simple conversations' },
  3: { label: 'HSK 3', questions: 40, timeMinutes: 15, description: 'Intermediate — more complex daily situations' },
  4: { label: 'HSK 4', questions: 40, timeMinutes: 20, description: 'Upper-intermediate — broader topics' },
  5: { label: 'HSK 5', questions: 40, timeMinutes: 25, description: 'Advanced — news, culture, abstract topics' },
  6: { label: 'HSK 6', questions: 40, timeMinutes: 30, description: 'Proficient — near-native comprehension' },
}

export async function loadTestData(level: number): Promise<MockTestData | null> {
  const loader = TEST_DATA[level]
  if (!loader) return null
  try {
    const raw = await loader()
    const parsed = MockTestDataSchema.safeParse(raw)
    if (!parsed.success) return null
    return parsed.data
  } catch {
    return null
  }
}

export function shuffleQuestions<T extends MockTestQuestion>(questions: T[]): T[] {
  const arr = [...questions]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
