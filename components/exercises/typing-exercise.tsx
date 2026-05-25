'use client'

import { useState, useRef, useEffect } from 'react'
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
  const [showAnswer, setShowAnswer] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const maxAttempts = 2
  const attemptCount = attempts.length
  const canSubmit = !submitted && attemptCount < maxAttempts

  useEffect(() => {
    setInput('')
    setSubmitted(false)
    setIsCorrect(false)
    setShowAnswer(false)
  }, [question.id])

  useEffect(() => {
    inputRef.current?.focus()
  }, [question.id, attemptCount])

  const handleSubmit = () => {
    if (!canSubmit || !input.trim()) return
    const correct = checkTypingAnswer(input, question.character)
    setIsCorrect(correct)
    setSubmitted(true)
    onAnswer(input.trim())

    if (correct) {
      setTimeout(() => {
        setInput('')
        setSubmitted(false)
      }, 800)
    }
  }

  const handleShowAnswer = () => {
    setShowAnswer(true)
  }

  const needsReview = attemptCount >= maxAttempts && !isCorrect

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-['Inter'] text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          Question {questionNumber} of {totalQuestions}
        </span>
        {question.hskLevel && (
          <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
            HSK {question.hskLevel}
          </span>
        )}
      </div>

      <div className="bg-amber-50/50 dark:bg-slate-800/50 border border-amber-200 dark:border-slate-700 rounded-xl p-8 text-center space-y-3">
        <p className="font-['Noto_Sans_SC'] text-2xl text-slate-900 dark:text-slate-100">
          {question.pinyin}
        </p>
        <p className="font-['Inter'] text-base text-slate-500 dark:text-slate-400">
          {question.definition}
        </p>
      </div>

      <div className="space-y-3">
        {showAnswer && (
          <div className="bg-jade/5 border border-jade/30 rounded-lg p-3 text-center">
            <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mb-1">Correct answer:</p>
            <p className="font-['Noto_Sans_SC'] text-xl text-jade font-bold">{question.character}</p>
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
            className="flex-1 px-4 py-3 rounded-lg font-['Noto_Sans_SC'] text-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50 transition-all"
            aria-label="Type the Chinese characters"
          />
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || !input.trim()}
            className="px-5 py-3 rounded-lg font-['Inter'] font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {attemptCount === 0 ? 'Submit' : 'Try Again'}
          </button>
        </div>

        {attemptCount > 0 && (
          <p className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500 text-center">
            {maxAttempts - attemptCount} attempt{maxAttempts - attemptCount !== 1 ? 's' : ''} remaining
          </p>
        )}
      </div>

      {submitted && (
        <div className={`rounded-lg p-3 ${isCorrect ? 'bg-jade/5 border border-jade/30' : 'bg-vermillion/5 border border-vermillion/30'}`}>
          <p className="font-['Inter'] text-sm font-medium text-slate-700 dark:text-slate-300">
            {isCorrect ? '✓ Correct!' : attemptCount < maxAttempts ? '✗ Incorrect — try again' : '✗ Incorrect'}
          </p>
          {isCorrect && attemptCount > 1 && (
            <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">
              Got it on attempt {attemptCount}
            </p>
          )}
        </div>
      )}

      {needsReview && !showAnswer && (
        <button
          onClick={handleShowAnswer}
          className="w-full py-2.5 rounded-lg font-['Inter'] text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Show Answer
        </button>
      )}

      {showAnswer && needsReview && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
          <p className="font-['Inter'] text-sm font-medium text-amber-700 dark:text-amber-300">
            Needs Review
          </p>
          <p className="font-['Inter'] text-xs text-amber-600 dark:text-amber-400 mt-1">
            This word will be flagged for spaced repetition review.
          </p>
        </div>
      )}
    </div>
  )
}
