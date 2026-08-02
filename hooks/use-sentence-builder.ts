'use client'

import { useReducer, useCallback, useEffect, useState, useRef } from 'react'
import type { SentenceBuilderExercise } from '@/types/sentence-builder'
import { generateSentenceBuilderBatch, getSentenceBuilderAvailableCount } from '@/lib/exercises/sentence-builder'
import { saveSentenceBuilderResult } from '@/lib/db/sentence-builder-crud'

type SessionStatus = 'loading' | 'setup' | 'active' | 'complete'

interface SentenceBuilderState {
  status: SessionStatus
  exercises: SentenceBuilderExercise[]
  currentIndex: number
  answers: Record<string, Record<number, string>>
  score: number
  total: number
  availableCount: number
}

type SentenceBuilderAction =
  | { type: 'LOAD_AVAILABLE'; count: number }
  | { type: 'START'; exercises: SentenceBuilderExercise[] }
  | { type: 'ANSWER'; exerciseId: string; blankIndex: number; answer: string }
  | { type: 'NEXT' }
  | { type: 'FINISH' }

const initialState: SentenceBuilderState = {
  status: 'loading',
  exercises: [],
  currentIndex: 0,
  answers: {},
  score: 0,
  total: 0,
  availableCount: 0,
}

function sentenceBuilderReducer(state: SentenceBuilderState, action: SentenceBuilderAction): SentenceBuilderState {
  switch (action.type) {
    case 'LOAD_AVAILABLE':
      if (state.status !== 'loading') return state
      return { ...state, status: 'setup', availableCount: action.count }
    case 'START':
      return {
        ...state,
        status: 'active',
        exercises: action.exercises,
        currentIndex: 0,
        answers: {},
        score: 0,
        total: 0,
      }
    case 'ANSWER': {
      const blankAnswers = state.answers[action.exerciseId] ?? {}
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.exerciseId]: { ...blankAnswers, [action.blankIndex]: action.answer },
        },
      }
    }
    case 'NEXT': {
      const nextIndex = state.currentIndex + 1
      if (nextIndex >= state.exercises.length) return state
      return { ...state, currentIndex: nextIndex }
    }
    case 'FINISH': {
      const { score, total } = calculateScore(state.exercises, state.answers)
      return { ...state, status: 'complete', score, total }
    }
    default:
      return state
  }
}

function calculateScore(
  exercises: SentenceBuilderExercise[],
  answers: Record<string, Record<number, string>>,
): { score: number; total: number } {
  let score = 0
  let total = 0
  for (const ex of exercises) {
    for (const blank of ex.blanks) {
      total++
      const answer = answers[ex.id]?.[blank.blankIndex]
      if (answer && answer.trim() === blank.correctAnswer.trim()) {
        score++
      }
    }
  }
  return { score, total }
}

export function useSentenceBuilder() {
  const [state, dispatch] = useReducer(sentenceBuilderReducer, initialState)
  const [saving, setSaving] = useState(false)
  const stateRef = useRef(state)
  const finishingRef = useRef(false)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    dispatch({ type: 'LOAD_AVAILABLE', count: getSentenceBuilderAvailableCount() })
  }, [])

  const startSession = useCallback(async () => {
    const exercises = generateSentenceBuilderBatch(6)
    if (exercises.length === 0) return
    dispatch({ type: 'START', exercises })
  }, [])

  const answer = useCallback((exerciseId: string, blankIndex: number, answer: string) => {
    dispatch({ type: 'ANSWER', exerciseId, blankIndex, answer })
  }, [])

  const next = useCallback(() => {
    dispatch({ type: 'NEXT' })
  }, [])

  const finish = useCallback(async () => {
    if (finishingRef.current) return
    finishingRef.current = true
    dispatch({ type: 'FINISH' })
    setSaving(true)
    const { exercises, answers } = stateRef.current
    const savePromises: Promise<void>[] = []
    for (const ex of exercises) {
      for (const blank of ex.blanks) {
        const userAnswer = answers[ex.id]?.[blank.blankIndex] ?? ''
        savePromises.push(
          saveSentenceBuilderResult({
            exerciseId: ex.id,
            sentence: ex.sentence,
            blankedWord: blank.correctAnswer,
            correct: userAnswer.trim() === blank.correctAnswer.trim(),
            timestamp: new Date().toISOString(),
          }),
        )
      }
    }
    await Promise.allSettled(savePromises)
    setSaving(false)
    finishingRef.current = false
  }, [])

  const currentExercise = state.exercises[state.currentIndex] ?? null
  const progress =
    state.exercises.length > 0
      ? ((state.currentIndex + 1) / state.exercises.length) * 100
      : 0

  return {
    ...state,
    currentExercise,
    progress,
    saving,
    startSession,
    answer,
    next,
    finish,
  }
}
