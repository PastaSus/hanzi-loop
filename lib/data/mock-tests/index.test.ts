import { describe, it, expect } from 'vitest'
import { shuffleQuestions, loadTestData } from './index'
import type { MockTestQuestion } from '@/types/mock-test'

const QUESTIONS: MockTestQuestion[] = [
  { id: 'q1', type: 'character-pinyin', hskLevel: 1, prompt: 'A', options: ['1', '2', '3', '4'], correctAnswer: '1' },
  { id: 'q2', type: 'pinyin-character', hskLevel: 1, prompt: 'B', options: ['1', '2', '3', '4'], correctAnswer: '2' },
  { id: 'q3', type: 'gap-fill', hskLevel: 1, prompt: 'C', options: ['1', '2', '3', '4'], correctAnswer: '3' },
]

describe('shuffleQuestions', () => {
  it('returns all questions', () => {
    const result = shuffleQuestions(QUESTIONS)
    expect(result).toHaveLength(3)
    expect(result.map((q) => q.id).sort()).toEqual(['q1', 'q2', 'q3'])
  })

  it('does not mutate original', () => {
    const original = [...QUESTIONS]
    shuffleQuestions(QUESTIONS)
    expect(QUESTIONS).toEqual(original)
  })
})

describe('loadTestData', () => {
  it('loads HSK 1 data', async () => {
    const data = await loadTestData(1)
    expect(data).not.toBeNull()
    expect(data!.level).toBe(1)
    expect(data!.questions.length).toBeGreaterThan(0)
  })

  it('returns null for unavailable levels', async () => {
    const data = await loadTestData(99)
    expect(data).toBeNull()
  })
})
