'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import type { Passage, PassageProgress } from '@/types/passage'
import { TapableChinese } from '@/components/dictionary/tapable-chinese'
import { ComprehensionQuiz } from './comprehension-quiz'

interface PassageViewerProps {
  passage: Passage
  progress: PassageProgress | undefined
  onComplete: (score: number, total: number) => void
  onSaveToReview: () => void
}

export function PassageViewer({ passage, progress, onComplete, onSaveToReview }: PassageViewerProps) {
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  const handleQuizSubmit = (score: number, total: number) => {
    setQuizSubmitted(true)
    onComplete(score, total)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-cn text-2xl font-bold text-text">
          {passage.title}
        </h1>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-warning-soft text-warning">
          HSK {passage.hskLevel}
        </span>
      </div>

      <div className="flex items-center gap-3 text-xs text-text-muted">
        <span>{passage.wordCount} characters</span>
        {progress?.completed && (
          <span className="text-jade">Completed <Check className="w-3.5 h-3.5 inline-block" /></span>
        )}
        {progress?.savedToReview && (
          <span className="text-info">Saved to Review <Check className="w-3.5 h-3.5 inline-block" /></span>
        )}
      </div>

      <div className="bg-warning-soft border border-border rounded-xl p-6 leading-relaxed">
        <TapableChinese text={passage.body}>
          <p className="font-cn text-lg text-text leading-8">
            {passage.body}
          </p>
        </TapableChinese>
      </div>

      {!showQuiz && !quizSubmitted && (
        <button
          onClick={() => setShowQuiz(true)}
          className="w-full py-3 rounded-lg font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
        >
          Take Comprehension Quiz
        </button>
      )}

      {showQuiz && (
        <ComprehensionQuiz questions={passage.questions} onSubmit={handleQuizSubmit} />
      )}

      {(quizSubmitted || progress?.completed) && !progress?.savedToReview && (
        <button
          onClick={onSaveToReview}
          className="w-full py-3 rounded-lg font-sans font-semibold text-sm border border-warning text-warning hover:bg-warning-soft transition-colors"
        >
          Save Vocabulary to Review
        </button>
      )}
    </div>
  )
}
