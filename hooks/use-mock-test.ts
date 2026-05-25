import { useReducer, useCallback, useEffect, useRef, useMemo } from 'react'
import type { MockTestQuestion, MockTestResult } from '@/types/mock-test'

type SessionStatus = 'setup' | 'active' | 'complete'

interface MockTestState {
  status: SessionStatus
  level: number
  questions: MockTestQuestion[]
  currentIndex: number
  answers: Record<string, string>
  flagged: string[]
  timeRemaining: number
  timeLimit: number
  result: MockTestResult | null
}

type MockTestAction =
  | { type: 'START'; level: number; questions: MockTestQuestion[]; timeLimit: number }
  | { type: 'ANSWER'; questionId: string; answer: string }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'TOGGLE_FLAG'; questionId: string }
  | { type: 'TICK' }
  | { type: 'SUBMIT' }
  | { type: 'TIMEOUT' }
  | { type: 'SET_INDEX'; index: number }
  | { type: 'RESTORE'; state: MockTestState }

function compareAnswers(type: string, selected: string, correct: string): boolean {
  if (type.startsWith('pinyin')) {
    return selected.trim().toLowerCase() === correct.trim().toLowerCase()
  }
  return selected.trim() === correct.trim()
}

function calculateResult(
  questions: MockTestQuestion[],
  answers: Record<string, string>
): Omit<MockTestResult, 'id' | 'date'> {
  const answerEntries = questions.map((q) => ({
    questionId: q.id,
    selected: answers[q.id] || '',
    correct: compareAnswers(q.type, answers[q.id] || '', q.correctAnswer),
  }))
  const total = questions.length
  if (total === 0) {
    return { level: 1, score: 0, total: 0, percentage: 0, passed: false, answers: [] }
  }
  const score = answerEntries.filter((a) => a.correct).length
  const percentage = Math.round((score / total) * 100)
  return {
    level: questions[0]?.hskLevel ?? 1,
    score,
    total,
    percentage,
    passed: percentage >= 60,
    answers: answerEntries,
  }
}

function mockTestReducer(state: MockTestState, action: MockTestAction): MockTestState {
  switch (action.type) {
    case 'START':
      return {
        status: 'active',
        level: action.level,
        questions: action.questions,
        currentIndex: 0,
        answers: {},
        flagged: [],
        timeRemaining: action.timeLimit,
        timeLimit: action.timeLimit,
        result: null,
      }
    case 'ANSWER':
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.answer },
      }
    case 'NEXT':
      return {
        ...state,
        currentIndex: Math.min(state.currentIndex + 1, state.questions.length - 1),
      }
    case 'PREV':
      return {
        ...state,
        currentIndex: Math.max(state.currentIndex - 1, 0),
      }
    case 'TOGGLE_FLAG':
      return {
        ...state,
        flagged: state.flagged.includes(action.questionId)
          ? state.flagged.filter((id) => id !== action.questionId)
          : [...state.flagged, action.questionId],
      }
    case 'TICK':
      if (state.status !== 'active') return state
      const remaining = state.timeRemaining - 1
      if (remaining <= 0) {
        return mockTestReducer(state, { type: 'SUBMIT' })
      }
      return { ...state, timeRemaining: remaining }
    case 'SUBMIT':
    case 'TIMEOUT': {
      const result = calculateResult(state.questions, state.answers)
      return { ...state, status: 'complete', timeRemaining: 0, result: { ...result, date: new Date().toISOString() } }
    }
    case 'SET_INDEX':
      return {
        ...state,
        currentIndex: Math.max(0, Math.min(action.index, state.questions.length - 1)),
      }
    case 'RESTORE':
      return { ...action.state }
    default:
      return state
  }
}

const initialState: MockTestState = {
  status: 'setup',
  level: 1,
  questions: [],
  currentIndex: 0,
  answers: {},
  flagged: [],
  timeRemaining: 0,
  timeLimit: 0,
  result: null,
}

const STORAGE_KEY = 'hanzi-loop-mock-test'

export function getSavedSession(): MockTestState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as MockTestState) : null
  } catch {
    return null
  }
}

function persistState(state: MockTestState) {
  if (state.status === 'active') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch { /* quota exceeded */ }
  } else {
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* noop */ }
  }
}

export function clearSavedSession() {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* noop */ }
}

export function useMockTest() {
  const [state, dispatch] = useReducer(mockTestReducer, initialState)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const { status, level: persistLevel, questions: persistQuestions, answers, flagged, timeLimit, currentIndex } = state
  useEffect(() => {
    persistState(state)
  }, [status, persistLevel, persistQuestions, answers, flagged, timeLimit, currentIndex])

  useEffect(() => {
    if (state.status === 'active') {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'TICK' })
      }, 1000)
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [state.status])

  const start = useCallback((level: number, questions: MockTestQuestion[], timeLimit: number) => {
    clearSavedSession()
    dispatch({ type: 'START', level, questions, timeLimit })
  }, [])

  const answer = useCallback((questionId: string, answer: string) => {
    dispatch({ type: 'ANSWER', questionId, answer })
  }, [])

  const next = useCallback(() => dispatch({ type: 'NEXT' }), [])
  const prev = useCallback(() => dispatch({ type: 'PREV' }), [])
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), [])

  const toggleFlag = useCallback((questionId: string) => {
    dispatch({ type: 'TOGGLE_FLAG', questionId })
  }, [])

  const goTo = useCallback((index: number) => {
    dispatch({ type: 'SET_INDEX', index })
  }, [])

  const restore = useCallback((saved: MockTestState) => {
    dispatch({ type: 'RESTORE', state: saved })
  }, [])

  const currentQuestion = useMemo(
    () => state.questions[state.currentIndex] ?? null,
    [state.questions, state.currentIndex]
  )
  const progress = state.questions.length > 0
    ? ((state.currentIndex + 1) / state.questions.length) * 100
    : 0

  const answeredCount = Object.keys(state.answers).length
  const flaggedCount = state.flagged.length

  return useMemo(() => ({
    ...state,
    currentQuestion,
    progress,
    answeredCount,
    flaggedCount,
    start,
    answer,
    next,
    prev,
    submit,
    toggleFlag,
    goTo,
    restore,
  }), [
    state,
    currentQuestion,
    progress,
    answeredCount,
    flaggedCount,
    start,
    answer,
    next,
    prev,
    submit,
    toggleFlag,
    goTo,
    restore,
  ])
}
