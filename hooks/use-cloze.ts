'use client'

import { useReducer, useCallback, useEffect, useState } from 'react'
import type { ClozeMode } from '@/types/cloze'
import { generateClozeBatch } from '@/lib/exercises/cloze'
import { collectSentences, saveClozeResult } from '@/lib/db/cloze-crud'

type SessionStatus = 'loading' | 'setup' | 'active' | 'complete'

interface ClozeState {
  status: SessionStatus
  exercises: ClozeExercise[]
  currentIndex: number
  answers: Record<string, Record<number, string>>
  score: number
  total: number
  mode: ClozeMode
  sentenceCount: number
}

type ClozeAction =
  | { type: 'LOAD_SENTENCES'; count: number }
  | { type: 'START'; exercises: ClozeExercise[]; mode: ClozeMode }
  | { type: 'ANSWER'; exerciseId: string; blankIndex: number; answer: string }
  | { type: 'NEXT' }
  | { type: 'FINISH' }
  | { type: 'SET_MODE'; mode: ClozeMode }

const initialState: ClozeState = {
  status: 'loading',
  exercises: [],
  currentIndex: 0,
  answers: {},
  score: 0,
  total: 0,
  mode: 'character',
  sentenceCount: 0,
}

function clozeReducer(state: ClozeState, action: ClozeAction): ClozeState {
  switch (action.type) {
    case 'LOAD_SENTENCES':
      return { ...state, status: 'setup', sentenceCount: action.count }
    case 'START': {
      return {
        ...state,
        status: 'active',
        exercises: action.exercises,
        currentIndex: 0,
        answers: {},
        score: 0,
        total: 0,
        mode: action.mode,
      }
    }
    case 'ANSWER': {
      const blankAnswers = state.answers[action.exerciseId] ?? {}
      const updated = {
        ...state.answers,
        [action.exerciseId]: { ...blankAnswers, [action.blankIndex]: action.answer },
      }
      return { ...state, answers: updated }
    }
    case 'NEXT': {
      const nextIndex = state.currentIndex + 1
      if (nextIndex >= state.exercises.length) {
        return state
      }
      return { ...state, currentIndex: nextIndex }
    }
    case 'FINISH': {
      const { score, total } = calculateScore(state.exercises, state.answers)
      return { ...state, status: 'complete', score, total }
    }
    case 'SET_MODE':
      return { ...state, mode: action.mode }
    default:
      return state
  }
}

function calculateScore(
  exercises: ClozeExercise[],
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

export function useCloze() {
  const [state, dispatch] = useReducer(clozeReducer, initialState)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    collectSentences()
      .then((sources) => {
        dispatch({ type: 'LOAD_SENTENCES', count: sources.length })
      })
      .catch(() => {
        dispatch({ type: 'LOAD_SENTENCES', count: 0 })
      })
  }, [])

  const startSession = useCallback(async (mode: ClozeMode = 'character') => {
    const sources = await collectSentences()
    if (sources.length === 0) return
    const exercises = generateClozeBatch(sources, 10)
    dispatch({ type: 'START', exercises, mode })
  }, [])

  const answer = useCallback((exerciseId: string, blankIndex: number, answer: string) => {
    dispatch({ type: 'ANSWER', exerciseId, blankIndex, answer })
  }, [])

  const next = useCallback(() => {
    dispatch({ type: 'NEXT' })
  }, [])

  const finish = useCallback(async () => {
    dispatch({ type: 'FINISH' })
    setSaving(true)
    try {
      for (const ex of state.exercises) {
        for (const blank of ex.blanks) {
          const userAnswer = state.answers[ex.id]?.[blank.blankIndex] ?? ''
          await saveClozeResult({
            exerciseId: ex.id,
            sentence: ex.sentence,
            blankedWord: blank.correctAnswer,
            correct: userAnswer.trim() === blank.correctAnswer.trim(),
            mode: state.mode,
            timestamp: new Date().toISOString(),
          })
        }
      }
    } catch {
      // Silently handle save errors
    } finally {
      setSaving(false)
    }
  }, [state.exercises, state.answers, state.mode])

  const setMode = useCallback((mode: ClozeMode) => {
    dispatch({ type: 'SET_MODE', mode })
  }, [])

  const currentExercise = state.exercises[state.currentIndex] ?? null
  const progress =
    state.exercises.length > 0
      ? ((state.currentIndex + 1) / state.exercises.length) * 100
      : 0

  const answeredCount = Object.keys(state.answers).length

  return {
    ...state,
    currentExercise,
    progress,
    answeredCount,
    saving,
    startSession,
    answer,
    next,
    finish,
    setMode,
  }
}
