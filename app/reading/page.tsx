'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useReading } from '@/hooks/use-reading'

const HSK_LEVELS = [1, 2, 3, 4, 5, 6]

export default function ReadingPage() {
  const { passages, progressMap, loading, error } = useReading()
  const [filterLevel, setFilterLevel] = useState<number | null>(null)

  const filtered = filterLevel
    ? passages.filter((p) => p.hskLevel === filterLevel)
    : passages

  const grouped = HSK_LEVELS.reduce(
    (acc, level) => {
      acc[level] = passages.filter((p) => p.hskLevel === level)
      return acc
    },
    {} as Record<number, typeof passages>,
  )

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">Loading passages...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-center py-12 bg-vermillion/5 border border-vermillion/30 rounded-xl">
          <p className="font-['Inter'] text-sm text-vermillion">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100">
          Graded Reading
        </h1>
        <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1">
          Read Chinese passages at your HSK level with inline dictionary lookup.
        </p>
      </header>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterLevel(null)}
          className={`px-4 py-2 rounded-lg font-['Inter'] text-sm font-medium transition-colors whitespace-nowrap ${
            filterLevel === null
              ? 'bg-amber-500 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          All Levels
        </button>
        {HSK_LEVELS.map((level) => (
          <button
            key={level}
            onClick={() => setFilterLevel(level)}
            className={`px-4 py-2 rounded-lg font-['Inter'] text-sm font-medium transition-colors whitespace-nowrap ${
              filterLevel === level
                ? 'bg-amber-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            HSK {level}
          </button>
        ))}
      </div>

      {filterLevel && (
        <section className="mb-8">
          <div className="space-y-3">
            {filtered.map((passage) => {
              const prog = progressMap[passage.id]
              return (
                <Link
                  key={passage.id}
                  href={`/reading/${passage.id}`}
                  className="block bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 rounded-xl p-5 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-['Inter'] font-semibold text-slate-900 dark:text-slate-100">
                        {passage.title}
                      </h3>
                      <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {passage.body.slice(0, 80)}...
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {prog?.completed && (
                        <span className="text-jade text-sm font-medium">✓</span>
                      )}
                      <span className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500">
                        {passage.wordCount}字
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
            {filtered.length === 0 && (
              <div className="text-center py-12 bg-amber-50 dark:bg-slate-800/50 border border-amber-200 dark:border-slate-700 rounded-xl">
                <p className="font-['Inter'] text-slate-500 dark:text-slate-400">
                  No passages found for this level.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {!filterLevel && HSK_LEVELS.map((level) => {
        const levelPassages = grouped[level]
        if (!levelPassages || levelPassages.length === 0) return null
        const completedCount = levelPassages.filter((p) => progressMap[p.id]?.completed).length
        return (
          <section key={level} className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-['Inter'] text-base font-bold text-slate-900 dark:text-slate-100">
                HSK {level}
              </h2>
              <span className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500">
                {completedCount}/{levelPassages.length} completed
              </span>
            </div>
            <div className="space-y-3">
              {levelPassages.map((passage) => {
                const prog = progressMap[passage.id]
                return (
                  <Link
                    key={passage.id}
                    href={`/reading/${passage.id}`}
                    className={`block border rounded-xl p-5 hover:shadow-md transition-all duration-200 ${
                      prog?.completed
                        ? 'bg-white dark:bg-slate-900 border-jade/30'
                        : 'bg-white dark:bg-slate-900 border-amber-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-['Inter'] font-semibold text-slate-900 dark:text-slate-100">
                          {passage.title}
                        </h3>
                        <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {passage.body.slice(0, 80)}...
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {prog?.completed && (
                          <span className="text-jade text-sm font-medium">✓</span>
                        )}
                        <span className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500">
                          {passage.wordCount}字
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
