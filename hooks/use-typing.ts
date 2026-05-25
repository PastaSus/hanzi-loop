'use client'

import { useReducer, useCallback, useEffect, useRef, useState } from 'react'
import type { TypingQuestion } from '@/types/typing'
import { generateTypingQuestionsFromCedict } from '@/lib/exercises/typing'
import { loadCedictIndex, isCedictLoaded } from '@/lib/dictionary/cedict'
import { saveTypingResult } from '@/lib/db/typing-crud'

type SessionStatus = 'loading' | 'setup' | 'active' | 'complete'

interface TypingState {
  status: SessionStatus
  questions: TypingQuestion[]
  currentIndex: number
  answers: Record<string, string[]>
  score: number
  total: number
}

type TypingAction =
  | { type: 'SETUP' }
  | { type: 'START'; questions: TypingQuestion[] }
  | { type: 'ANSWER'; questionId: string; answer: string }
  | { type: 'NEXT' }
  | { type: 'FINISH' }

const initialState: TypingState = {
  status: 'loading',
  questions: [],
  currentIndex: 0,
  answers: {},
  score: 0,
  total: 0,
}

function typingReducer(state: TypingState, action: TypingAction): TypingState {
  switch (action.type) {
    case 'SETUP':
      if (state.status !== 'loading') return state
      return { ...state, status: 'setup' }
    case 'START':
      return {
        ...state,
        status: 'active',
        questions: action.questions,
        currentIndex: 0,
        answers: {},
        score: 0,
        total: 0,
      }
    case 'ANSWER': {
      const existing = state.answers[action.questionId] ?? []
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.questionId]: [...existing, action.answer],
        },
      }
    }
    case 'NEXT': {
      const nextIndex = state.currentIndex + 1
      if (nextIndex >= state.questions.length) return state
      return { ...state, currentIndex: nextIndex }
    }
    case 'FINISH': {
      let score = 0
      let total = 0
      for (const q of state.questions) {
        total++
        const attempts = state.answers[q.id] ?? []
        const correct = attempts.some((a) => a.trim() === q.character.trim())
        if (correct) score++
      }
      return { ...state, status: 'complete', score, total }
    }
    default:
      return state
  }
}

export function useTyping() {
  const [state, dispatch] = useReducer(typingReducer, initialState)
  const [saving, setSaving] = useState(false)
  const stateRef = useRef(state)
  const finishingRef = useRef(false)
  stateRef.current = state

  useEffect(() => {
    if (!isCedictLoaded()) {
      loadCedictIndex().catch(() => {})
      const check = setInterval(() => {
        if (isCedictLoaded()) {
          clearInterval(check)
          dispatch({ type: 'SETUP' })
        }
      }, 200)
      return () => clearInterval(check)
    } else {
      dispatch({ type: 'SETUP' })
    }
  }, [])

  const startSession = useCallback(() => {
    const questions = generateTypingQuestionsFromCedict()
    if (questions.length === 0) return
    dispatch({ type: 'START', questions })
  }, [])

  const answer = useCallback((questionId: string, userAnswer: string) => {
    dispatch({ type: 'ANSWER', questionId, answer: userAnswer })
  }, [])

  const next = useCallback(() => {
    dispatch({ type: 'NEXT' })
  }, [])

  const finish = useCallback(async () => {
    if (finishingRef.current) return
    finishingRef.current = true
    dispatch({ type: 'FINISH' })
    setSaving(true)
    const { questions, answers } = stateRef.current
    const savePromises: Promise<void>[] = []
    for (const q of questions) {
      const attempts = answers[q.id] ?? []
      const correct = attempts.some((a) => a.trim() === q.character.trim())
      savePromises.push(
        saveTypingResult({
          questionId: q.id,
          character: q.character,
          userAnswer: attempts[attempts.length - 1] ?? '',
          correctAnswer: q.character,
          correct,
          attempts: Math.min(attempts.length, 2),
          timestamp: new Date().toISOString(),
        }),
      )
    }
    await Promise.allSettled(savePromises)
    setSaving(false)
    finishingRef.current = false
  }, [])

  const currentQuestion = state.questions[state.currentIndex] ?? null
  const progress =
    state.questions.length > 0
      ? ((state.currentIndex + 1) / state.questions.length) * 100
      : 0
  const answeredCount = Object.keys(state.answers).length

  return {
    ...state,
    currentQuestion,
    progress,
    answeredCount,
    saving,
    startSession,
    answer,
    next,
    finish,
  }
}
