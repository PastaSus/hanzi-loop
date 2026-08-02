'use client'

import { useRouter } from 'next/navigation'
import { HSK_LEVELS, LEVEL_INFO, AVAILABLE_LEVELS } from '@/lib/data/mock-tests'

export default function MockTestPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-surface-muted">
      <header className="bg-surface/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <h1 className="font-sans text-xl font-bold text-text">
            HSK Mock Tests
          </h1>
          <p className="font-sans text-sm text-text-muted mt-1">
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
                className={`bg-surface rounded-xl shadow-md border p-6 text-left transition-all duration-200 ${
                  available
                    ? 'border-border hover:shadow-lg hover:border-warning cursor-pointer'
                    : 'border-border opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-sans text-lg font-bold text-warning">
                    {info.label}
                  </span>
                  <span className="font-sans text-xs text-text-muted bg-warning-soft px-2 py-1 rounded">
                    {info.questions} questions
                  </span>
                </div>
                <p className="font-sans text-sm text-text-muted mb-3">
                  {info.description}
                </p>
                <div className="flex items-center gap-1 text-xs text-text-muted">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {info.timeMinutes} min
                </div>
                {!available && (
                  <span className="font-sans text-xs text-text-muted mt-2 block">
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
