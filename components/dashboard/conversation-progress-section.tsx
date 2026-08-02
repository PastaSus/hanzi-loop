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
      <div className="bg-surface rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold text-text mb-4">Conversations</h3>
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
        <h3 className="text-lg font-semibold text-text mb-2">Conversations</h3>
        <p className="text-sm text-danger">{error.message || 'Failed to load conversation progress'}</p>
      </div>
    )
  }

  const completionPercentage =
    totalAvailable > 0
      ? Math.min(100, Math.max(0, Math.round((stats.completedScenarios / totalAvailable) * 100)))
      : 0

  return (
    <div className="bg-cat-conversation/5 rounded-xl p-6 border border-cat-conversation/20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text">Conversations</h3>
        <Link href="/conversation" className="text-xs text-cat-conversation hover:text-cat-conversation underline">
          View All
        </Link>
      </div>

      {stats.completedScenarios === 0 ? (
        <p className="text-text-muted text-sm">
          No conversation scenarios completed yet. Practice a scenario to track progress and extract vocabulary.
        </p>
      ) : (
        <div className="space-y-4">
          {/* Overall progress */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface rounded-lg p-3 border border-cat-conversation/20">
              <div className="text-2xl font-bold text-cat-conversation">
                {stats.completedScenarios} / {totalAvailable}
              </div>
              <div className="text-xs text-text-muted">Scenarios Completed</div>
            </div>
            <div className="bg-surface rounded-lg p-3 border border-cat-conversation/20">
              <div className="text-2xl font-bold text-info">{completionPercentage}%</div>
              <div className="text-xs text-text-muted">Progress</div>
            </div>
          </div>

          {/* Vocabulary extracted */}
          <div className="bg-surface rounded-lg p-3 border border-cat-conversation/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">Vocabulary Extracted</span>
              <span className="text-lg font-bold text-cat-conversation">{stats.totalVocabularyExtracted}</span>
            </div>
            <div className="text-[10px] text-text-muted mt-1">Words & phrases from conversations</div>
          </div>

          {/* Role-play scores */}
          {stats.rolePlayScores.length > 0 && (
            <div className="bg-surface rounded-lg p-3 border border-cat-conversation/20">
              <div className="text-xs text-text-muted mb-2 font-semibold">Role-Play XP</div>
              <div className="space-y-1">
                {stats.rolePlayScores.map((score, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="text-text-muted">Scenario {idx + 1}</span>
                    <span className="font-semibold text-info">{score.lastRolePlayXp} XP</span>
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
