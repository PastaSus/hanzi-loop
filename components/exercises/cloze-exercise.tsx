'use client'

import { useState } from 'react'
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
        <span className="font-['Inter'] text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          Exercise {exerciseNumber} of {totalExercises}
        </span>
        <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
          {exercise.source === 'card' ? 'Flashcard' : exercise.source === 'grammar' ? 'Grammar' : 'Conversation'}
        </span>
      </div>

      <div className="font-['Noto_Sans_SC'] text-2xl text-slate-900 dark:text-slate-100 leading-relaxed text-center py-8 px-4 bg-amber-50/50 dark:bg-slate-800/50 rounded-xl border border-amber-200 dark:border-slate-700">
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
            let borderColor = 'border-slate-200 dark:border-slate-700'
            let bgColor = 'bg-white dark:bg-slate-800'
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
              borderColor = 'border-amber-500'
              bgColor = 'bg-amber-50 dark:bg-amber-900/20'
            }
            return (
              <button
                key={`${exercise.id}-${idx}`}
                onClick={() => handleSelect(blank.blankIndex, option)}
                role="radio"
                aria-checked={isSelected}
                disabled={revealed}
                className={`w-full text-left px-4 py-3 rounded-lg font-['Inter'] text-sm border transition-all duration-200 ${borderColor} ${bgColor} text-slate-700 dark:text-slate-300 hover:border-amber-300 dark:hover:border-amber-600 disabled:opacity-80`}
              >
                <span className="font-semibold text-slate-400 dark:text-slate-500 mr-3">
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
          className="w-full py-2.5 rounded-lg font-['Inter'] text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Show Answer
        </button>
      )}

      {revealed && blank && (
        <div className={`rounded-lg p-3 ${feedback[blank.blankIndex] === 'correct' ? 'bg-jade/5 border border-jade/30' : 'bg-vermillion/5 border border-vermillion/30'}`}>
          <p className="font-['Inter'] text-sm font-medium text-slate-700 dark:text-slate-300">
            {feedback[blank.blankIndex] === 'correct' ? '✓ Correct!' : '✗ Incorrect'}
          </p>
          {feedback[blank.blankIndex] !== 'correct' && (
            <p className="font-['Noto_Sans_SC'] text-sm text-slate-500 dark:text-slate-400 mt-1">
              Correct answer: <span className="font-bold text-jade">{blank.correctAnswer}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
