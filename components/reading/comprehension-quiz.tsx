'use client'

import { useState } from 'react'
import type { ComprehensionQuestion } from '@/types/passage'

interface ComprehensionQuizProps {
  questions: ComprehensionQuestion[]
  onSubmit: (score: number, total: number) => void
}

export function ComprehensionQuiz({ questions, onSubmit }: ComprehensionQuizProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const allAnswered = questions.every((_, i) => answers[i] !== undefined)

  const handleSelect = (questionIndex: number, optionIndex: number) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }))
  }

  const handleSubmit = () => {
    if (!allAnswered || submitted) return
    let correct = 0
    for (let i = 0; i < questions.length; i++) {
      if (answers[i] === questions[i].correctIndex) correct++
    }
    setScore(correct)
    setSubmitted(true)
    onSubmit(correct, questions.length)
  }

  return (
    <div className="space-y-4">
      <h3 className="font-['Inter'] text-base font-bold text-slate-900 dark:text-slate-100">
        Comprehension Questions
      </h3>

      {questions.map((q, qi) => (
        <div key={qi} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-2">
          <p className="font-['Inter'] text-sm font-medium text-slate-800 dark:text-slate-200">
            {qi + 1}. {q.question}
          </p>
          <div className="space-y-1.5">
            {q.options.map((opt, oi) => {
              const isSelected = answers[qi] === oi
              const isCorrect = submitted && oi === q.correctIndex
              const isWrong = submitted && isSelected && oi !== q.correctIndex
              return (
                <button
                  key={oi}
                  onClick={() => handleSelect(qi, oi)}
                  disabled={submitted}
                  className={`w-full text-left px-3 py-2 rounded-lg font-['Inter'] text-sm transition-colors ${
                    isCorrect
                      ? 'bg-jade/10 border border-jade/30 text-jade dark:text-jade'
                      : isWrong
                        ? 'bg-vermillion/10 border border-vermillion/30 text-vermillion dark:text-vermillion'
                        : isSelected
                          ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 text-slate-800 dark:text-slate-200'
                          : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span>
                  {opt}
                  {submitted && oi === q.correctIndex && (
                    <span className="float-right text-jade">✓</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {!submitted && (
        <button
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="w-full py-3 rounded-lg font-['Inter'] font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Submit Answers
        </button>
      )}

      {submitted && (
        <div className={`rounded-lg p-4 ${score === questions.length ? 'bg-jade/5 border border-jade/30' : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'}`}>
          <p className="font-['Inter'] text-base font-bold text-slate-900 dark:text-slate-100">
            Score: {score}/{questions.length}
          </p>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1">
            {score === questions.length
              ? 'Perfect! Great comprehension!'
              : score >= Math.ceil(questions.length / 2)
                ? 'Good job! Keep practicing.'
                : 'Keep reading to improve your comprehension.'}
          </p>
        </div>
      )}
    </div>
  )
}
