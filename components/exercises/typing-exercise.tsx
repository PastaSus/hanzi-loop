'use client'

import { useState, useRef, useEffect } from 'react'
import { Check, X } from 'lucide-react'
import type { TypingQuestion } from '@/types/typing'
import { checkTypingAnswer } from '@/lib/exercises/typing'

interface TypingExerciseProps {
  question: TypingQuestion
  attempts: string[]
  onAnswer: (answer: string) => void
  questionNumber: number
  totalQuestions: number
}

export function TypingExerciseView({
  question,
  attempts,
  onAnswer,
  questionNumber,
  totalQuestions,
}: TypingExerciseProps) {
  const [input, setInput] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const canSubmitRef = useRef(true)
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const maxAttempts = 2
  const attemptCount = attempts.length
  const canSubmit = !submitted && attemptCount < maxAttempts
  const needsReview = attemptCount >= maxAttempts && !isCorrect

  useEffect(() => {
    setInput('')
    setSubmitted(false)
    setIsCorrect(false)
    canSubmitRef.current = true
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
  }, [question.id])

  useEffect(() => {
    inputRef.current?.focus()
  }, [question.id, attemptCount])

  const handleSubmit = () => {
    if (!canSubmitRef.current || !canSubmit || !input.trim()) return
    canSubmitRef.current = false
    const correct = checkTypingAnswer(input, question.character)
    setIsCorrect(correct)
    setSubmitted(true)
    onAnswer(input.trim())

    if (correct) {
      advanceTimerRef.current = setTimeout(() => {
        setInput('')
        setSubmitted(false)
        canSubmitRef.current = true
      }, 800)
    } else {
      canSubmitRef.current = true
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-sans text-xs font-medium text-text-muted uppercase tracking-wide">
          Question {questionNumber} of {totalQuestions}
        </span>
        {question.hskLevel && (
          <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
            HSK {question.hskLevel}
          </span>
        )}
      </div>

      <div className="bg-warning-soft border border-border rounded-xl p-8 text-center space-y-3">
        <p className="font-cn text-2xl text-text">
          {question.pinyin}
        </p>
        <p className="font-sans text-base text-text-muted">
          {question.definition}
        </p>
      </div>

      <div className="space-y-3">
        {needsReview && (
          <div className="bg-jade/5 border border-jade/30 rounded-lg p-3 text-center">
            <p className="font-sans text-xs text-text-muted mb-1">Correct answer:</p>
            <p className="font-cn text-xl text-jade font-bold">{question.character}</p>
          </div>
        )}

        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit()
            }}
            placeholder="Type the Chinese characters..."
            disabled={!canSubmit}
            className="flex-1 px-4 py-3 rounded-lg font-cn text-lg border border-border bg-surface text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-warning disabled:opacity-50 transition-all"
            aria-label="Type the Chinese characters"
          />
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || !input.trim()}
            className="px-5 py-3 rounded-lg font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {attemptCount === 0 ? 'Submit' : 'Try Again'}
          </button>
        </div>

        {attemptCount > 0 && (
          <p className="font-sans text-xs text-text-muted text-center">
            {maxAttempts - attemptCount} attempt{maxAttempts - attemptCount !== 1 ? 's' : ''} remaining
          </p>
        )}
      </div>

      {submitted && (
        <div className={`rounded-lg p-3 ${isCorrect ? 'bg-jade/5 border border-jade/30' : 'bg-vermillion/5 border border-vermillion/30'}`}>
          <p className="font-sans text-sm font-medium text-text-muted">
            {isCorrect ? (<span><Check className="w-3.5 h-3.5 inline-block" /> Correct!</span>) : attemptCount < maxAttempts ? (<span><X className="w-3.5 h-3.5 inline-block" /> Incorrect — try again</span>) : (<span><X className="w-3.5 h-3.5 inline-block" /> Incorrect</span>)}
          </p>
          {isCorrect && attemptCount > 1 && (
            <p className="font-sans text-xs text-text-muted mt-1">
              Got it on attempt {attemptCount}
            </p>
          )}
        </div>
      )}

      {needsReview && (
        <div className="bg-warning-soft border border-border rounded-lg p-3">
          <p className="font-sans text-sm font-medium text-warning">
            Needs Review
          </p>
          <p className="font-sans text-xs text-warning mt-1">
            This word will be flagged for spaced repetition review.
          </p>
        </div>
      )}
    </div>
  )
}
