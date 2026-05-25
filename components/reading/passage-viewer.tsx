'use client'

import { useState } from 'react'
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
        <h1 className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100">
          {passage.title}
        </h1>
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
          HSK {passage.hskLevel}
        </span>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
        <span>{passage.wordCount} characters</span>
        {progress?.completed && (
          <span className="text-jade">Completed ✓</span>
        )}
        {progress?.savedToReview && (
          <span className="text-blue-500">Saved to Review ✓</span>
        )}
      </div>

      <div className="bg-amber-50/50 dark:bg-slate-800/50 border border-amber-200 dark:border-slate-700 rounded-xl p-6 leading-relaxed">
        <TapableChinese text={passage.body}>
          <p className="font-['Noto_Sans_SC'] text-lg text-slate-800 dark:text-slate-200 leading-8">
            {passage.body}
          </p>
        </TapableChinese>
      </div>

      {!showQuiz && !quizSubmitted && (
        <button
          onClick={() => setShowQuiz(true)}
          className="w-full py-3 rounded-lg font-['Inter'] font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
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
          className="w-full py-3 rounded-lg font-['Inter'] font-semibold text-sm border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
        >
          Save Vocabulary to Review
        </button>
      )}
    </div>
  )
}
