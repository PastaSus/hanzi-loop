'use client'

import type { GrammarLesson } from '@/types'
import { WordBreakdown } from './word-breakdown'

interface GrammarLessonViewerProps {
  lesson: GrammarLesson
  isCompleted?: boolean
  onComplete?: () => void
}

export function GrammarLessonViewer({ lesson, isCompleted = false, onComplete }: GrammarLessonViewerProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
            HSK {lesson.hskLevel}
          </span>
          {isCompleted && (
            <span className="text-xs font-medium text-jade bg-jade/10 px-2 py-0.5 rounded">
              Completed
            </span>
          )}
        </div>
        <h1 className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100">
          {lesson.patternName}
        </h1>
        <p className="font-['Inter'] text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
          {lesson.explanation}
        </p>
        {lesson.usageNotes && (
          <p className="font-['Inter'] text-sm text-amber-700 dark:text-amber-400 mt-2 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded">
            💡 {lesson.usageNotes}
          </p>
        )}
      </div>

      <div>
        <h2 className="font-['Inter'] text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">
          Example Sentences
        </h2>
        <div className="space-y-3">
          {lesson.examples.map((example, i) => (
            <WordBreakdown
              key={i}
              example={example}
              patternName={lesson.patternName}
            />
          ))}
        </div>
      </div>

      {onComplete && !isCompleted && (
        <button
          onClick={onComplete}
          className="w-full font-['Inter'] font-semibold text-base text-white bg-vermillion hover:bg-vermillion/90 active:bg-vermillion/80 px-6 py-3 rounded-lg transition-colors"
        >
          Complete Lesson
        </button>
      )}

      {isCompleted && (
        <div className="text-center font-['Inter'] text-sm text-jade font-medium py-2">
          ✓ Lesson completed — grammar cards added to your review queue
        </div>
      )}
    </div>
  )
}
