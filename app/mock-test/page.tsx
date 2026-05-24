'use client'

import { useRouter } from 'next/navigation'
import { HSK_LEVELS, LEVEL_INFO, AVAILABLE_LEVELS } from '@/lib/data/mock-tests'

export default function MockTestPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-amber-200 dark:border-slate-700">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100">
            HSK Mock Tests
          </h1>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1">
            Choose your level to start a timed practice test
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {HSK_LEVELS.map((level) => {
            const info = LEVEL_INFO[level]
            const available = AVAILABLE_LEVELS.has(level)
            return (
              <button
                key={level}
                onClick={() => available && router.push(`/mock-test/${level}`)}
                disabled={!available}
                className={`bg-white dark:bg-slate-800 rounded-xl shadow-md border p-6 text-left transition-all duration-200 ${
                  available
                    ? 'border-amber-200 dark:border-slate-700 hover:shadow-lg hover:border-amber-400 dark:hover:border-amber-600 cursor-pointer'
                    : 'border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-['Inter'] text-lg font-bold text-amber-600 dark:text-amber-400">
                    {info.label}
                  </span>
                  <span className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500 bg-amber-50 dark:bg-slate-700 px-2 py-1 rounded">
                    {info.questions} questions
                  </span>
                </div>
                <p className="font-['Inter'] text-sm text-slate-600 dark:text-slate-400 mb-3">
                  {info.description}
                </p>
                <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {info.timeMinutes} min
                </div>
                {!available && (
                  <span className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500 mt-2 block">
                    Coming soon
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
