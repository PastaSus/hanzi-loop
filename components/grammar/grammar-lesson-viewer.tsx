'use client'

import { Check, Lightbulb } from 'lucide-react'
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
          <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">
            HSK {lesson.hskLevel}
          </span>
          {isCompleted && (
            <span className="text-xs font-medium text-jade bg-jade/10 px-2 py-0.5 rounded">
              Completed
            </span>
          )}
        </div>
        <h1 className="font-cn text-2xl font-bold text-text">
          {lesson.patternName}
        </h1>
        <p className="font-sans text-base text-text-muted mt-3 leading-relaxed">
          {lesson.explanation}
        </p>
        {lesson.usageNotes && (
          <p className="font-sans text-sm text-warning mt-2 bg-warning-soft px-3 py-2 rounded">
            <Lightbulb className="w-4 h-4 inline-block" /> {lesson.usageNotes}
          </p>
        )}
      </div>

      <div>
        <h2 className="font-sans text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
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
          className="w-full font-sans font-semibold text-base text-white bg-primary hover:bg-primary-strong active:opacity-80 px-6 py-3 rounded-lg transition-colors"
        >
          Complete Lesson
        </button>
      )}

      {isCompleted && (
        <div className="text-center font-sans text-sm text-jade font-medium py-2">
          <Check className="w-3.5 h-3.5 inline-block" /> Lesson completed — grammar cards added to your review queue
        </div>
      )}
    </div>
  )
}
