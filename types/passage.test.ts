import { describe, it, expect } from 'vitest'
import { PassageSchema, ComprehensionQuestionSchema, PassageProgressSchema } from './passage'

describe('Passage Zod Schemas', () => {
  it('validates a valid comprehension question', () => {
    const result = ComprehensionQuestionSchema.safeParse({
      question: 'What is the main idea?',
      options: ['Option A', 'Option B', 'Option C'],
      correctIndex: 0,
    })
    expect(result.success).toBe(true)
  })

  it('rejects comprehension question with invalid correctIndex', () => {
    const result = ComprehensionQuestionSchema.safeParse({
      question: 'What is the main idea?',
      options: ['Option A', 'Option B', 'Option C'],
      correctIndex: 5,
    })
    expect(result.success).toBe(false)
  })

  it('validates a valid passage', () => {
    const result = PassageSchema.safeParse({
      id: 'a1000001-0000-4000-8000-000000000001',
      title: 'Test Passage',
      body: '这是一个测试。',
      hskLevel: 1,
      wordCount: 7,
      vocabulary: ['测试'],
      questions: [
        { question: 'Q1?', options: ['A', 'B', 'C'], correctIndex: 0 },
        { question: 'Q2?', options: ['A', 'B', 'C'], correctIndex: 1 },
        { question: 'Q3?', options: ['A', 'B', 'C'], correctIndex: 2 },
      ],
    })
    expect(result.success).toBe(true)
  })

  it('rejects passage with too few questions', () => {
    const result = PassageSchema.safeParse({
      id: 'a1000001-0000-4000-8000-000000000001',
      title: 'Test',
      body: 'body',
      hskLevel: 1,
      wordCount: 4,
      vocabulary: [],
      questions: [
        { question: 'Q1?', options: ['A', 'B', 'C'], correctIndex: 0 },
      ],
    })
    expect(result.success).toBe(false)
  })

  it('validates a valid passage progress record', () => {
    const result = PassageProgressSchema.safeParse({
      passageId: 'a1000001-0000-4000-8000-000000000001',
      completed: true,
      quizScore: 3,
      quizTotal: 3,
      savedToReview: false,
      completedAt: '2026-05-25T12:00:00.000Z',
      createdAt: '2026-05-25T12:00:00.000Z',
      updatedAt: '2026-05-25T12:00:00.000Z',
      syncStatus: 'local',
    })
    expect(result.success).toBe(true)
  })
})
