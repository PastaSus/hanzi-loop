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
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Grammar</h3>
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
        <h3 className="text-lg font-semibold text-slate-800 mb-2">Grammar</h3>
        <p className="text-sm text-red-600">Failed to load grammar progress</p>
      </div>
    )
  }

  const masteryPercentage =
    stats.totalStudied > 0
      ? Math.round(((stats.byStatus.mastered + stats.byStatus.learning) / stats.totalStudied) * 100)
      : 0

  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">Grammar</h3>
        <Link href="/grammar" className="text-xs text-purple-600 hover:text-purple-700 underline">
          View All
        </Link>
      </div>

      {stats.totalStudied === 0 ? (
        <p className="text-slate-400 text-sm">No grammar lessons studied yet. Start with a lesson to track progress.</p>
      ) : (
        <div className="space-y-4">
          {/* Overall progress */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-3 border border-purple-100">
              <div className="text-2xl font-bold text-purple-700">
                {stats.totalStudied} / {totalAvailable}
              </div>
              <div className="text-xs text-slate-600">Lessons Studied</div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-purple-100">
              <div className="text-2xl font-bold text-indigo-700">{masteryPercentage}%</div>
              <div className="text-xs text-slate-600">Progress</div>
            </div>
          </div>

          {/* Status breakdown */}
          <div className="bg-white rounded-lg p-3 border border-purple-100">
            <div className="text-xs text-slate-600 mb-2 font-semibold">Mastery Breakdown</div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-1.5" />
                  Mastered
                </span>
                <span className="font-semibold text-slate-700">{stats.byStatus.mastered}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  <span className="inline-block w-2 h-2 bg-amber-500 rounded-full mr-1.5" />
                  Learning
                </span>
                <span className="font-semibold text-slate-700">{stats.byStatus.learning}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  <span className="inline-block w-2 h-2 bg-slate-300 rounded-full mr-1.5" />
                  New
                </span>
                <span className="font-semibold text-slate-700">{stats.byStatus.new}</span>
              </div>
            </div>
          </div>

          {/* Due for review */}
          {stats.dueForReviewCount > 0 && (
            <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-700">Grammar cards due for review</span>
                <span className="text-sm font-bold text-blue-600">{stats.dueForReviewCount}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
