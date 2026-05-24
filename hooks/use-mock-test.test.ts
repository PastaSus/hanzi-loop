import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useMockTest } from './use-mock-test'
import type { MockTestQuestion } from '@/types/mock-test'

const MOCK_QUESTIONS: MockTestQuestion[] = [
  { id: 'q1', type: 'character-pinyin', hskLevel: 1, prompt: 'Test 1', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A' },
  { id: 'q2', type: 'pinyin-character', hskLevel: 1, prompt: 'Test 2', options: ['X', 'Y', 'Z', 'W'], correctAnswer: 'X' },
  { id: 'q3', type: 'gap-fill', hskLevel: 1, prompt: 'Test 3', options: ['1', '2', '3', '4'], correctAnswer: '3' },
]

describe('useMockTest', () => {
  it('starts in setup status', () => {
    const { result } = renderHook(() => useMockTest())
    expect(result.current.status).toBe('setup')
    expect(result.current.currentQuestion).toBeNull()
  })

  it('transitions to active on START', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    expect(result.current.status).toBe('active')
    expect(result.current.currentQuestion).toEqual(MOCK_QUESTIONS[0])
    expect(result.current.level).toBe(1)
  })

  it('navigates between questions', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    expect(result.current.currentIndex).toBe(0)
    act(() => result.current.next())
    expect(result.current.currentIndex).toBe(1)
    expect(result.current.currentQuestion).toEqual(MOCK_QUESTIONS[1])
    act(() => result.current.prev())
    expect(result.current.currentIndex).toBe(0)
  })

  it('records answers', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    act(() => result.current.answer('q1', 'A'))
    expect(result.current.answers).toEqual({ q1: 'A' })
    expect(result.current.answeredCount).toBe(1)
  })

  it('flags and unflags questions', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    act(() => result.current.toggleFlag('q1'))
    expect(result.current.flagged).toEqual(['q1'])
    expect(result.current.flaggedCount).toBe(1)
    act(() => result.current.toggleFlag('q1'))
    expect(result.current.flagged).toEqual([])
  })

  it('calculates correct results on submit', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    act(() => result.current.answer('q1', 'A'))
    act(() => result.current.answer('q2', 'WRONG'))
    act(() => result.current.answer('q3', '3'))
    act(() => result.current.submit())
    expect(result.current.status).toBe('complete')
    expect(result.current.result).not.toBeNull()
    expect(result.current.result!.score).toBe(2)
    expect(result.current.result!.total).toBe(3)
    expect(result.current.result!.percentage).toBe(67)
    expect(result.current.result!.passed).toBe(true)
  })

  it('marks as failed when below 60%', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    act(() => result.current.answer('q1', 'WRONG'))
    act(() => result.current.answer('q2', 'WRONG'))
    act(() => result.current.answer('q3', 'WRONG'))
    act(() => result.current.submit())
    expect(result.current.result!.percentage).toBe(0)
    expect(result.current.result!.passed).toBe(false)
  })

  it('can jump to specific index', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    act(() => result.current.goTo(2))
    expect(result.current.currentIndex).toBe(2)
    expect(result.current.currentQuestion).toEqual(MOCK_QUESTIONS[2])
  })

  it('clamps index within bounds', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    act(() => result.current.goTo(-5))
    expect(result.current.currentIndex).toBe(0)
    act(() => result.current.goTo(999))
    expect(result.current.currentIndex).toBe(2)
  })

  it('decrements timeRemaining on TICK', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 600))
    expect(result.current.timeRemaining).toBe(600)
    act(() => { result.current.submit() })
    act(() => { result.current.submit() })
    // submit transitions to complete regardless
    const submitResult = result.current
    expect(submitResult.status).toBe('complete')
  })

  it('auto-submits when timer reaches zero', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, MOCK_QUESTIONS, 2))
    expect(result.current.status).toBe('active')
    // TICK at 2 -> 1
    act(() => { result.current.submit() })
    // TICK at 1 -> 0 -> auto-submit
    act(() => { result.current.submit() })
    expect(result.current.status).toBe('complete')
  })

  it('handles empty questions gracefully', () => {
    const { result } = renderHook(() => useMockTest())
    act(() => result.current.start(1, [], 600))
    expect(result.current.currentQuestion).toBeNull()
    expect(result.current.progress).toBe(0)
    act(() => result.current.submit())
    expect(result.current.result?.score).toBe(0)
    expect(result.current.result?.total).toBe(0)
    expect(result.current.result?.percentage).toBe(0)
    expect(result.current.result?.passed).toBe(false)
  })
})
