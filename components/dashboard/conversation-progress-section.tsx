'use client'

import Link from 'next/link'
import type { ConversationStats } from '@/types'

interface ConversationProgressSectionProps {
  stats: ConversationStats
  totalAvailable: number
  isLoading?: boolean
  error?: Error | null
}

export function ConversationProgressSection({
  stats,
  totalAvailable,
  isLoading = false,
  error = null,
}: ConversationProgressSectionProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Conversations</h3>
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
        <h3 className="text-lg font-semibold text-slate-800 mb-2">Conversations</h3>
        <p className="text-sm text-red-600">{error.message || 'Failed to load conversation progress'}</p>
      </div>
    )
  }

  const completionPercentage =
    totalAvailable > 0
      ? Math.min(100, Math.max(0, Math.round((stats.completedScenarios / totalAvailable) * 100)))
      : 0

  return (
    <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl p-6 border border-cyan-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">Conversations</h3>
        <Link href="/conversation" className="text-xs text-cyan-600 hover:text-cyan-700 underline">
          View All
        </Link>
      </div>

      {stats.completedScenarios === 0 ? (
        <p className="text-slate-400 text-sm">
          No conversation scenarios completed yet. Practice a scenario to track progress and extract vocabulary.
        </p>
      ) : (
        <div className="space-y-4">
          {/* Overall progress */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-3 border border-cyan-100">
              <div className="text-2xl font-bold text-cyan-700">
                {stats.completedScenarios} / {totalAvailable}
              </div>
              <div className="text-xs text-slate-600">Scenarios Completed</div>
            </div>
            <div className="bg-white rounded-lg p-3 border border-cyan-100">
              <div className="text-2xl font-bold text-blue-700">{completionPercentage}%</div>
              <div className="text-xs text-slate-600">Progress</div>
            </div>
          </div>

          {/* Vocabulary extracted */}
          <div className="bg-white rounded-lg p-3 border border-cyan-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Vocabulary Extracted</span>
              <span className="text-lg font-bold text-cyan-600">{stats.totalVocabularyExtracted}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Words & phrases from conversations</div>
          </div>

          {/* Role-play scores */}
          {stats.rolePlayScores.length > 0 && (
            <div className="bg-white rounded-lg p-3 border border-cyan-100">
              <div className="text-xs text-slate-600 mb-2 font-semibold">Role-Play XP</div>
              <div className="space-y-1">
                {stats.rolePlayScores.map((score, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Scenario {idx + 1}</span>
                    <span className="font-semibold text-blue-600">{score.lastRolePlayXp} XP</span>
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
