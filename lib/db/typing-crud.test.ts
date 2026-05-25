import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/db/schema', () => ({
  db: {
    typingResult: {
      add: vi.fn(),
      toArray: vi.fn(),
    },
  },
}))

import { saveTypingResult, getTypingHistory } from './typing-crud'
import { db } from '@/lib/db/schema'

describe('typing-crud', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('saves a typing result', async () => {
    vi.mocked(db.typingResult.add).mockResolvedValue(1)
    const result = {
      questionId: 'q1',
      character: '学生',
      userAnswer: '学生',
      correctAnswer: '学生',
      correct: true,
      attempts: 1,
      timestamp: new Date().toISOString(),
    }
    await saveTypingResult(result)
    expect(db.typingResult.add).toHaveBeenCalledWith(result)
  })

  it('validates result before saving', async () => {
    const invalid = {
      questionId: '',
      character: '',
      userAnswer: '',
      correctAnswer: '',
      correct: false,
      attempts: 0,
      timestamp: 'bad-date',
    }
    await expect(saveTypingResult(invalid)).rejects.toThrow()
  })

  it('gets typing history', async () => {
    const mockResults = [
      { questionId: 'q1', character: '学生', userAnswer: '学生', correctAnswer: '学生', correct: true, attempts: 1, timestamp: '2024-01-01T00:00:00Z' },
    ]
    vi.mocked(db.typingResult.toArray).mockResolvedValue(mockResults)
    const history = await getTypingHistory()
    expect(history).toEqual(mockResults)
  })
})
