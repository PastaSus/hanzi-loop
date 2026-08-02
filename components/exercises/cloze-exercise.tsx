'use client'

import { useState } from 'react'
import { Check, X } from 'lucide-react'
import type { ClozeExercise, ClozeMode } from '@/types/cloze'

interface ClozeExerciseProps {
  exercise: ClozeExercise
  answers: Record<number, string>
  onAnswer: (blankIndex: number, answer: string) => void
  mode: ClozeMode
  exerciseNumber: number
  totalExercises: number
}

export function ClozeExerciseView({
  exercise,
  answers,
  onAnswer,
  mode,
  exerciseNumber,
  totalExercises,
}: ClozeExerciseProps) {
  const [revealed, setRevealed] = useState(false)
  const [feedback, setFeedback] = useState<Record<number, 'correct' | 'incorrect' | null>>({})

  const handleSelect = (blankIndex: number, option: string) => {
    if (revealed) return
    onAnswer(blankIndex, option)
    const blank = exercise.blanks[blankIndex]
    if (blank) {
      const isCorrect = option.trim() === blank.correctAnswer.trim()
      setFeedback((prev) => ({ ...prev, [blankIndex]: isCorrect ? 'correct' : 'incorrect' }))
    }
  }

  const handleShowAnswer = () => {
    setRevealed(true)
    const fb: Record<number, 'correct' | 'incorrect' | null> = {}
    for (const blank of exercise.blanks) {
      const answer = answers[blank.blankIndex]
      fb[blank.blankIndex] = answer
        ? answer.trim() === blank.correctAnswer.trim() ? 'correct' : 'incorrect'
        : 'incorrect'
    }
    setFeedback(fb)
  }

  const blank = exercise.blanks[0]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-sans text-xs font-medium text-text-muted uppercase tracking-wide">
          Exercise {exerciseNumber} of {totalExercises}
        </span>
        <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
          {exercise.source === 'card' ? 'Flashcard' : exercise.source === 'grammar' ? 'Grammar' : 'Conversation'}
        </span>
      </div>

      <div className="font-cn text-2xl text-text leading-relaxed text-center py-8 px-4 bg-warning-soft rounded-xl border border-border">
        {exercise.displaySentence.split('____').map((part, i, arr) => (
          <span key={i}>
            {part}
            {i < arr.length - 1 && (
              <span className="inline-block min-w-[80px] border-b-2 border-dashed border-vermillion mx-1 text-vermillion">
                {revealed && blank ? blank.correctAnswer : mode === 'pinyin' && blank ? blank.pinyinHint : '____'}
              </span>
            )}
          </span>
        ))}
      </div>

      {blank && (
        <div className="space-y-2" role="radiogroup" aria-label="Answer options">
          {blank.options.map((option, idx) => {
            const isSelected = answers[blank.blankIndex] === option
            const fbState = feedback[blank.blankIndex]
            let borderColor = 'border-border'
            let bgColor = 'bg-surface'
            if (fbState === 'correct' && isSelected) {
              borderColor = 'border-jade'
              bgColor = 'bg-jade/5 dark:bg-jade/10'
            } else if (fbState === 'incorrect' && isSelected) {
              borderColor = 'border-vermillion'
              bgColor = 'bg-vermillion/5 dark:bg-vermillion/10'
            } else if (revealed && option === blank.correctAnswer) {
              borderColor = 'border-jade'
              bgColor = 'bg-jade/5 dark:bg-jade/10'
            } else if (isSelected) {
              borderColor = 'border-warning'
              bgColor = 'bg-warning-soft'
            }
            return (
              <button
                key={`${exercise.id}-${idx}`}
                onClick={() => handleSelect(blank.blankIndex, option)}
                role="radio"
                aria-checked={isSelected}
                disabled={revealed}
                className={`w-full text-left px-4 py-3 rounded-lg font-sans text-sm border transition-all duration-200 ${borderColor} ${bgColor} text-text-muted hover:border-warning disabled:opacity-80`}
              >
                <span className="font-semibold text-text-muted mr-3">
                  {String.fromCharCode(65 + idx)}
                </span>
                {option}
              </button>
            )
          })}
        </div>
      )}

      {!revealed && (
        <button
          onClick={handleShowAnswer}
          className="w-full py-2.5 rounded-lg font-sans text-sm font-medium border border-border text-text-muted hover:bg-surface-muted transition-colors"
        >
          Show Answer
        </button>
      )}

      {revealed && blank && (
        <div className={`rounded-lg p-3 ${feedback[blank.blankIndex] === 'correct' ? 'bg-jade/5 border border-jade/30' : 'bg-vermillion/5 border border-vermillion/30'}`}>
          <p className="font-sans text-sm font-medium text-text-muted">
            {feedback[blank.blankIndex] === 'correct' ? (<span><Check className="w-3.5 h-3.5 inline-block" /> Correct!</span>) : (<span><X className="w-3.5 h-3.5 inline-block" /> Incorrect</span>)}
          </p>
          {feedback[blank.blankIndex] !== 'correct' && (
            <p className="font-cn text-sm text-text-muted mt-1">
              Correct answer: <span className="font-bold text-jade">{blank.correctAnswer}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
