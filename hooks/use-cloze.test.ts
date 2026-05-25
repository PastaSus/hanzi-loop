import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useCloze } from './use-cloze'

vi.mock('@/lib/db/cloze-crud', () => ({
  collectSentences: vi.fn(),
  saveClozeResult: vi.fn(),
}))

vi.mock('@/lib/exercises/cloze', () => ({
  generateClozeBatch: vi.fn(),
  generateClozeExercise: vi.fn(),
}))

import { collectSentences } from '@/lib/db/cloze-crud'
import { generateClozeBatch } from '@/lib/exercises/cloze'

const mockSentences = [
  { text: '我是学生。', source: 'card' as const, sourceId: 'c1' },
  { text: '他去了学校。', source: 'card' as const, sourceId: 'c2' },
  { text: '我喜欢学习。', source: 'grammar' as const, sourceId: 'g1' },
]

const mockExercises = [
  {
    id: 'ex1',
    sentence: '我是学生。',
    displaySentence: '我是____。',
    blanks: [{ blankIndex: 0, correctAnswer: '学生', options: ['学生', '老师', '同学', '学校'], pinyinHint: 'xuéshēng' }],
    source: 'card' as const,
    sourceId: 'c1',
  },
  {
    id: 'ex2',
    sentence: '他去了学校。',
    displaySentence: '他去了____。',
    blanks: [{ blankIndex: 0, correctAnswer: '学校', options: ['学校', '医院', '商店', '家'], pinyinHint: 'xuéxiào' }],
    source: 'card' as const,
    sourceId: 'c2',
  },
]

describe('useCloze', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(collectSentences).mockResolvedValue(mockSentences)
    vi.mocked(generateClozeBatch).mockReturnValue(mockExercises)
  })

  it('starts in loading status', () => {
    const { result } = renderHook(() => useCloze())
    expect(result.current.status).toBe('loading')
  })

  it('transitions to setup after loading sentences', async () => {
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(result.current.status).toBe('setup')
    expect(result.current.sentenceCount).toBe(3)
  })

  it('starts a session in character mode by default', async () => {
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      await result.current.startSession('character')
    })
    expect(result.current.status).toBe('active')
    expect(result.current.exercises).toEqual(mockExercises)
    expect(result.current.mode).toBe('character')
    expect(result.current.currentIndex).toBe(0)
  })

  it('records answers', async () => {
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      await result.current.startSession('character')
    })
    act(() => {
      result.current.answer('ex1', 0, '学生')
    })
    expect(result.current.answers).toEqual({ ex1: { 0: '学生' } })
  })

  it('navigates to next exercise', async () => {
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      await result.current.startSession('character')
    })
    expect(result.current.currentIndex).toBe(0)
    expect(result.current.currentExercise?.id).toBe('ex1')
    act(() => {
      result.current.next()
    })
    expect(result.current.currentIndex).toBe(1)
    expect(result.current.currentExercise?.id).toBe('ex2')
  })

  it('computes progress percentage', async () => {
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      await result.current.startSession('character')
    })
    expect(result.current.progress).toBe(50)
    act(() => {
      result.current.next()
    })
    expect(result.current.progress).toBe(100)
  })

  it('finishes session and computes score', async () => {
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      await result.current.startSession('character')
    })
    await act(async () => {
      result.current.answer('ex1', 0, '学生')
      result.current.answer('ex2', 0, 'wrong')
      await result.current.finish()
    })
    expect(result.current.status).toBe('complete')
    expect(result.current.score).toBe(1)
    expect(result.current.total).toBe(2)
  })

  it('handles empty sentences gracefully', async () => {
    vi.mocked(collectSentences).mockResolvedValue([])
    const { result } = renderHook(() => useCloze())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(result.current.status).toBe('setup')
    expect(result.current.sentenceCount).toBe(0)
  })
})
