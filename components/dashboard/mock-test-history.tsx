'use client'

import Link from 'next/link'
import type { MockTestResult } from '@/types/mock-test'

interface MockTestHistoryProps {
  totalAttempts: number
  byLevel: Record<number, { totalAttempts: number; bestScore: number; bestPercentage: number; bestDate: string | null }>
  recentResults: MockTestResult[]
  isLoading?: boolean
  error?: Error | null
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function MockTestHistory({ totalAttempts, byLevel, recentResults, isLoading = false, error = null }: MockTestHistoryProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Mock Tests</h3>
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl p-6 border border-red-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-2">Mock Tests</h3>
        <p className="text-sm text-red-600">Failed to load mock test history</p>
      </div>
    )
  }

  const levelKeys = Object.keys(byLevel).map(Number).sort()

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">Mock Tests</h3>
        <Link href="/mock-test" className="text-xs text-amber-600 hover:text-amber-700 underline">
          Take a Test
        </Link>
      </div>

      {totalAttempts === 0 ? (
        <p className="text-slate-400 text-sm">
          No mock tests taken yet. Practice with a timed HSK test to track your progress.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-lg p-3 border border-amber-100">
            <div className="text-2xl font-bold text-amber-700">{totalAttempts}</div>
            <div className="text-xs text-slate-600">Total Tests Taken</div>
          </div>

          <div className="bg-white rounded-lg p-3 border border-amber-100">
            <div className="text-xs text-slate-600 mb-2 font-semibold">Best Score by HSK Level</div>
            <div className="space-y-2">
              {levelKeys.map((level) => {
                const s = byLevel[level]
                return (
                  <div key={level} className="flex items-center justify-between">
                    <span className="text-xs text-slate-600">HSK {level}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${s.bestPercentage >= 60 ? 'text-green-600' : 'text-amber-600'}`}>
                        {s.bestPercentage}%
                      </span>
                      <span className="text-[10px] text-slate-400">
                        ({s.totalAttempts} attempt{s.totalAttempts !== 1 ? 's' : ''})
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {recentResults.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-amber-100">
              <div className="text-xs text-slate-600 mb-2 font-semibold">Recent Attempts</div>
              <div className="space-y-1">
                {recentResults.map((r, idx) => (
                  <div key={r.id ?? idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">HSK {r.level}</span>
                      <span className="text-slate-400">{formatDate(r.date)}</span>
                    </div>
                    <span className={`font-semibold ${r.passed ? 'text-green-600' : 'text-red-500'}`}>
                      {r.percentage}%{r.passed ? ' ✓' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}