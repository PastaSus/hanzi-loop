'use client'

import Link from 'next/link'
import type { GrammarStats } from '@/types'

interface GrammarProgressSectionProps {
  stats: GrammarStats
  totalAvailable: number
  isLoading?: boolean
  error?: Error | null
}

export function GrammarProgressSection({
  stats,
  totalAvailable,
  isLoading = false,
  error = null,
}: GrammarProgressSectionProps) {
  if (isLoading) {
    return (
      <div className="bg-surface rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold text-text mb-4">Grammar</h3>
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
        <h3 className="text-lg font-semibold text-text mb-2">Grammar</h3>
        <p className="text-sm text-danger">Failed to load grammar progress</p>
      </div>
    )
  }

  const masteryPercentage =
    stats.totalStudied > 0
      ? Math.round(((stats.byStatus.mastered + stats.byStatus.learning) / stats.totalStudied) * 100)
      : 0

  return (
    <div className="bg-cat-grammar/5 rounded-xl p-6 border border-cat-grammar/20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text">Grammar</h3>
        <Link href="/grammar" className="text-xs text-cat-grammar hover:text-cat-grammar underline">
          View All
        </Link>
      </div>

      {stats.totalStudied === 0 ? (
        <p className="text-text-muted text-sm">No grammar lessons studied yet. Start with a lesson to track progress.</p>
      ) : (
        <div className="space-y-4">
          {/* Overall progress */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface rounded-lg p-3 border border-cat-grammar/20">
              <div className="text-2xl font-bold text-cat-grammar">
                {stats.totalStudied} / {totalAvailable}
              </div>
              <div className="text-xs text-text-muted">Lessons Studied</div>
            </div>
            <div className="bg-surface rounded-lg p-3 border border-cat-grammar/20">
              <div className="text-2xl font-bold text-cat-grammar">{masteryPercentage}%</div>
              <div className="text-xs text-text-muted">Progress</div>
            </div>
          </div>

          {/* Status breakdown */}
          <div className="bg-surface rounded-lg p-3 border border-cat-grammar/20">
            <div className="text-xs text-text-muted mb-2 font-semibold">Mastery Breakdown</div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">
                  <span className="inline-block w-2 h-2 bg-success rounded-full mr-1.5" />
                  Mastered
                </span>
                <span className="font-semibold text-text-muted">{stats.byStatus.mastered}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">
                  <span className="inline-block w-2 h-2 bg-warning rounded-full mr-1.5" />
                  Learning
                </span>
                <span className="font-semibold text-text-muted">{stats.byStatus.learning}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-text-muted">
                  <span className="inline-block w-2 h-2 bg-border rounded-full mr-1.5" />
                  New
                </span>
                <span className="font-semibold text-text-muted">{stats.byStatus.new}</span>
              </div>
            </div>
          </div>

          {/* Due for review */}
          {stats.dueForReviewCount > 0 && (
            <div className="bg-info/10 rounded-lg p-3 border border-info/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-info">Grammar cards due for review</span>
                <span className="text-sm font-bold text-info">{stats.dueForReviewCount}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
