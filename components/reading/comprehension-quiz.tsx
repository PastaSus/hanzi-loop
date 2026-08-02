'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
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
      <h3 className="font-sans text-base font-bold text-text">
        Comprehension Questions
      </h3>

      {questions.map((q, qi) => (
        <div key={qi} className="bg-surface border border-border rounded-lg p-4 space-y-2">
          <p className="font-sans text-sm font-medium text-text">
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
                  className={`w-full text-left px-3 py-2 rounded-lg font-sans text-sm transition-colors ${
                    isCorrect
                      ? 'bg-jade/10 border border-jade/30 text-jade'
                      : isWrong
                        ? 'bg-primary/10 border border-primary/30 text-primary'
                        : isSelected
                          ? 'bg-warning-soft border border-warning text-text'
                          : 'bg-surface-muted border border-border text-text-muted hover:bg-surface'
                  }`}
                >
                  <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span>
                  {opt}
                  {submitted && oi === q.correctIndex && (
                    <span className="float-right text-jade"><Check className="w-3.5 h-3.5 inline-block" /></span>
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
          className="w-full py-3 rounded-lg font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Submit Answers
        </button>
      )}

      {submitted && (
        <div className={`rounded-lg p-4 ${score === questions.length ? 'bg-jade/5 border border-jade/30' : 'bg-warning-soft border border-border'}`}>
          <p className="font-sans text-base font-bold text-text">
            Score: {score}/{questions.length}
          </p>
          <p className="font-sans text-sm text-text-muted mt-1">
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
