import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTyping } from './use-typing'

vi.mock('@/lib/db/typing-crud', () => ({
  saveTypingResult: vi.fn(),
}))

vi.mock('@/lib/exercises/typing', () => ({
  generateTypingQuestionsFromCedict: vi.fn(),
}))

vi.mock('@/lib/dictionary/cedict', () => ({
  isCedictLoaded: vi.fn(),
  loadCedictIndex: vi.fn().mockResolvedValue(undefined),
}))

import { generateTypingQuestionsFromCedict } from '@/lib/exercises/typing'
import { isCedictLoaded } from '@/lib/dictionary/cedict'

const mockQuestions = [
  { id: 'q1', character: '学生', pinyin: 'xuéshēng', definition: 'student', hskLevel: 1 },
  { id: 'q2', character: '老师', pinyin: 'lǎoshī', definition: 'teacher', hskLevel: 1 },
  { id: 'q3', character: '学校', pinyin: 'xuéxiào', definition: 'school', hskLevel: 1 },
]

describe('useTyping', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(isCedictLoaded).mockReturnValue(true)
    vi.mocked(generateTypingQuestionsFromCedict).mockReturnValue(mockQuestions)
  })

  it('starts in loading status', () => {
    vi.mocked(isCedictLoaded).mockReturnValue(false)
    const { result } = renderHook(() => useTyping())
    expect(result.current.status).toBe('loading')
  })

  it('transitions to setup when CEDICT is loaded', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(result.current.status).toBe('setup')
  })

  it('starts a session', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      result.current.startSession()
    })
    expect(result.current.status).toBe('active')
    expect(result.current.questions).toEqual(mockQuestions)
    expect(result.current.currentIndex).toBe(0)
  })

  it('records answers', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      result.current.startSession()
    })
    act(() => {
      result.current.answer('q1', '学生')
    })
    expect(result.current.answers).toEqual({ q1: ['学生'] })
  })

  it('allows multiple attempts per question', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      result.current.startSession()
    })
    act(() => {
      result.current.answer('q1', '错误')
      result.current.answer('q1', '学生')
    })
    expect(result.current.answers).toEqual({ q1: ['错误', '学生'] })
  })

  it('navigates to next question', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      result.current.startSession()
    })
    expect(result.current.currentIndex).toBe(0)
    expect(result.current.currentQuestion?.id).toBe('q1')
    act(() => {
      result.current.next()
    })
    expect(result.current.currentIndex).toBe(1)
    expect(result.current.currentQuestion?.id).toBe('q2')
  })

  it('computes progress percentage', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      result.current.startSession()
    })
    expect(result.current.progress).toBeCloseTo(33.33, 0)
    act(() => {
      result.current.next()
    })
    expect(result.current.progress).toBeCloseTo(66.67, 0)
  })

  it('finishes session and computes score', async () => {
    const { result } = renderHook(() => useTyping())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    await act(async () => {
      result.current.startSession()
    })
    await act(async () => {
      result.current.answer('q1', '学生')
      result.current.answer('q2', 'wrong')
      result.current.answer('q3', '学校')
      await result.current.finish()
    })
    expect(result.current.status).toBe('complete')
    expect(result.current.score).toBe(2)
    expect(result.current.total).toBe(3)
  })
})
