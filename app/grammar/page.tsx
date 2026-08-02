'use client'

import Link from 'next/link'
import { BookOpen, Check } from 'lucide-react'
import { useGrammarLesson } from '@/hooks/use-grammar-lesson'
import { getAllHskLevels } from '@/lib/grammar/lessons'
import { useState } from 'react'

export default function GrammarPage() {
  const { lessons, progressMap, loading, error } = useGrammarLesson()
  const [filterLevel, setFilterLevel] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="font-sans text-text-muted">Loading grammar lessons...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-danger-soft border border-danger rounded-lg p-4 max-w-md text-center">
          <p className="font-sans text-danger">{error}</p>
        </div>
      </div>
    )
  }

  if (lessons.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="text-center">
          <div className="flex justify-center mb-2">
            <BookOpen size={28} strokeWidth={1.5} className="text-text-muted" />
          </div>
          <p className="font-sans text-text-muted">No grammar lessons available yet.</p>
        </div>
      </div>
    )
  }

  const hskLevels = getAllHskLevels()
  const q = searchQuery.toLowerCase()
  const filtered = lessons.filter((l) => {
    if (filterLevel && l.hskLevel !== filterLevel) return false
    if (q && !l.patternName.toLowerCase().includes(q) && !l.explanation.toLowerCase().includes(q)) return false
    return true
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-sans text-xl font-bold text-text mb-4">
        Grammar Lessons
      </h1>

      <input
        type="text"
        placeholder="Search grammar patterns..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full mb-4 px-3 py-2 rounded-lg border border-border bg-surface text-text font-sans text-sm placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-vermillion/50"
      />

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterLevel(null)}
          className={`font-sans text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
            filterLevel === null
              ? 'bg-vermillion text-white'
              : 'bg-surface-muted text-text-muted hover:bg-surface'
          }`}
        >
          All
        </button>
        {hskLevels.map((level) => (
          <button
            key={level}
            onClick={() => setFilterLevel(level)}
            className={`font-sans text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              filterLevel === level
                ? 'bg-vermillion text-white'
                : 'bg-surface-muted text-text-muted hover:bg-surface'
            }`}
          >
            HSK {level}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {Object.entries(
          filtered.reduce<Record<number, typeof filtered>>((acc, lesson) => {
            (acc[lesson.hskLevel] ??= []).push(lesson)
            return acc
          }, {}),
        ).map(([level, lessons]) => (
          <div key={level}>
            <h2 className="font-sans text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">
              HSK {level}
            </h2>
            <div className="space-y-3">
              {lessons.map((lesson) => {
                const progress = progressMap[lesson.id]
                const isCompleted = progress?.status === 'learning' || progress?.status === 'mastered'
                return (
                  <Link
                    key={lesson.id}
                    href={`/grammar/${lesson.id}`}
                    className="block border border-border rounded-lg p-4 hover:bg-surface transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h2 className="font-cn text-lg font-bold text-text">
                          {lesson.patternName}
                        </h2>
                        <p className="font-sans text-sm text-text-muted mt-1 line-clamp-2">
                          {lesson.explanation}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-medium text-primary bg-vermillion/10 px-2 py-0.5 rounded">
                          HSK {lesson.hskLevel}
                        </span>
                        {isCompleted && (
                          <span className="text-xs text-jade inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 inline-block" />
                            Completed
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">
            {searchQuery
              ? `No lessons matching "${searchQuery}".`
              : `No lessons found for HSK ${filterLevel}.`}
          </p>
        </div>
      )}
    </div>
  )
}
