'use client'

import Link from 'next/link'
import { Check } from 'lucide-react'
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
      <div className="bg-surface rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold text-text mb-4">Mock Tests</h3>
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-surface-muted rounded w-3/4" />
          <div className="h-4 bg-surface-muted rounded w-1/2" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-surface rounded-xl p-6 border border-danger">
        <h3 className="text-lg font-semibold text-text mb-2">Mock Tests</h3>
        <p className="text-sm text-danger">Failed to load mock test history</p>
      </div>
    )
  }

  const levelKeys = Object.keys(byLevel).map(Number).sort()

  return (
    <div className="bg-warning-soft rounded-xl p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text">Mock Tests</h3>
        <Link href="/mock-test" className="text-xs text-warning hover:text-warning underline">
          Take a Test
        </Link>
      </div>

      {totalAttempts === 0 ? (
        <p className="text-text-muted text-sm">
          No mock tests taken yet. Practice with a timed HSK test to track your progress.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="bg-surface rounded-lg p-3 border border-border">
            <div className="text-2xl font-bold text-warning">{totalAttempts}</div>
            <div className="text-xs text-text-muted">Total Tests Taken</div>
          </div>

          <div className="bg-surface rounded-lg p-3 border border-border">
            <div className="text-xs text-text-muted mb-2 font-semibold">Best Score by HSK Level</div>
            <div className="space-y-2">
              {levelKeys.map((level) => {
                const s = byLevel[level]
                return (
                  <div key={level} className="flex items-center justify-between">
                    <span className="text-xs text-text-muted">HSK {level}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${s.bestPercentage >= 60 ? 'text-success' : 'text-warning'}`}>
                        {s.bestPercentage}%
                      </span>
                      <span className="text-[10px] text-text-muted">
                        ({s.totalAttempts} attempt{s.totalAttempts !== 1 ? 's' : ''})
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {recentResults.length > 0 && (
            <div className="bg-surface rounded-lg p-3 border border-border">
              <div className="text-xs text-text-muted mb-2 font-semibold">Recent Attempts</div>
              <div className="space-y-1">
                {recentResults.map((r, idx) => (
                  <div key={r.id ?? idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-text-muted">HSK {r.level}</span>
                      <span className="text-text-muted">{formatDate(r.date)}</span>
                    </div>
                    <span className={`font-semibold ${r.passed ? 'text-success' : 'text-danger'}`}>
                      {r.percentage}%{r.passed ? <Check className="w-3.5 h-3.5 inline-block ml-0.5" /> : ''}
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