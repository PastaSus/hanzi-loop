'use client'

import Link from 'next/link'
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
        <p className="font-['Inter'] text-slate-500 dark:text-slate-400">Loading grammar lessons...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4 max-w-md text-center">
          <p className="font-['Inter'] text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  if (lessons.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="text-center">
          <p className="font-['Noto_Sans_SC'] text-2xl text-slate-400 dark:text-slate-600 mb-2">📚</p>
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">No grammar lessons available yet.</p>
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
      <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
        Grammar Lessons
      </h1>

      <input
        type="text"
        placeholder="Search grammar patterns..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full mb-4 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-['Inter'] text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-vermillion/50"
      />

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterLevel(null)}
          className={`font-['Inter'] text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
            filterLevel === null
              ? 'bg-vermillion text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          All
        </button>
        {hskLevels.map((level) => (
          <button
            key={level}
            onClick={() => setFilterLevel(level)}
            className={`font-['Inter'] text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              filterLevel === level
                ? 'bg-vermillion text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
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
            <h2 className="font-['Inter'] text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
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
                    className="block border border-amber-200 dark:border-slate-700 rounded-lg p-4 hover:bg-amber-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h2 className="font-['Noto_Sans_SC'] text-lg font-bold text-slate-900 dark:text-slate-100">
                          {lesson.patternName}
                        </h2>
                        <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {lesson.explanation}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
                          HSK {lesson.hskLevel}
                        </span>
                        {isCompleted && (
                          <span className="text-xs text-jade">✓ Completed</span>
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
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">
            {searchQuery
              ? `No lessons matching "${searchQuery}".`
              : `No lessons found for HSK ${filterLevel}.`}
          </p>
        </div>
      )}
    </div>
  )
}
