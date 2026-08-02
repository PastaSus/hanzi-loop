'use client'

import { BarChart3 } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { getUserStats, getReviewForecast, getDeckStats, getAllDeckSummaries, type UserStats, type ForecastDay, type DeckStats, type DeckSummary } from '@/lib/db/stats-crud'
import { getGrammarStats } from '@/lib/db/grammar-crud'
import { getConversationStats } from '@/lib/db/conversation-crud'
import { GRAMMAR_LESSONS } from '@/lib/grammar/lessons'
import { CONVERSATION_SCENARIOS } from '@/lib/conversation/scenarios'
import type { GrammarStats, ConversationStats } from '@/types'
import { StatsOverview } from '@/components/dashboard/stats-overview'
import { MasteryBar } from '@/components/dashboard/mastery-bar'
import { ReviewForecast } from '@/components/dashboard/review-forecast'
import { DeckSelector } from '@/components/dashboard/deck-selector'
import { PerDeckStats } from '@/components/dashboard/per-deck-stats'
import { GrammarProgressSection } from '@/components/dashboard/grammar-progress-section'
import { ConversationProgressSection } from '@/components/dashboard/conversation-progress-section'
import { MockTestHistory } from '@/components/dashboard/mock-test-history'
import { getMockTestStats } from '@/lib/db/mock-test-crud'
import type { MockTestResult } from '@/types/mock-test'

export default function ProgressPage() {
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [forecast, setForecast] = useState<ForecastDay[]>([])
  const [deckStats, setDeckStats] = useState<DeckStats[]>([])
  const [deckSummaries, setDeckSummaries] = useState<DeckSummary[]>([])
  const [grammarStats, setGrammarStats] = useState<GrammarStats | null>(null)
  const [conversationStats, setConversationStats] = useState<ConversationStats | null>(null)
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [grammarError, setGrammarError] = useState<Error | null>(null)
  const [conversationError, setConversationError] = useState<Error | null>(null)
  const [mockTestStats, setMockTestStats] = useState<{
    totalAttempts: number
    byLevel: Record<number, { totalAttempts: number; bestScore: number; bestPercentage: number; bestDate: string | null }>
    recentResults: MockTestResult[]
  } | null>(null)
  const [mockTestError, setMockTestError] = useState<Error | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    setGrammarError(null)
    setConversationError(null)
    setMockTestError(null)

    const [statsResult, fcResult, summariesResult, gStatsResult, cStatsResult, mtResult] = await Promise.allSettled([
      getUserStats(),
      getReviewForecast(7),
      getAllDeckSummaries(),
      getGrammarStats(),
      getConversationStats(),
      getMockTestStats(),
    ])

    if (statsResult.status === 'fulfilled') {
      setUserStats(statsResult.value)
    } else {
      setError(statsResult.reason instanceof Error ? statsResult.reason.message : 'Failed to load progress data')
    }

    if (fcResult.status === 'fulfilled') {
      setForecast(fcResult.value)
    }
    if (summariesResult.status === 'fulfilled') {
      setDeckSummaries(summariesResult.value)
    }

    if (gStatsResult.status === 'fulfilled') {
      setGrammarStats(gStatsResult.value)
    } else {
      setGrammarError(gStatsResult.reason instanceof Error ? gStatsResult.reason : new Error('Failed to load grammar stats'))
    }

    if (cStatsResult.status === 'fulfilled') {
      setConversationStats(cStatsResult.value)
    } else {
      setConversationError(cStatsResult.reason instanceof Error ? cStatsResult.reason : new Error('Failed to load conversation stats'))
    }

    if (mtResult.status === 'fulfilled') {
      setMockTestStats(mtResult.value)
    } else {
      setMockTestError(mtResult.reason instanceof Error ? mtResult.reason : new Error('Failed to load mock test stats'))
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    async function loadDeckStats() {
      try {
        const stats = await getDeckStats(selectedDeckId ?? undefined)
        setDeckStats(stats)
      } catch (err) {
        console.error('Failed to load deck stats:', err)
      }
    }
    loadDeckStats()
  }, [selectedDeckId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 rounded-full border-4 border-info/20 border-t-info animate-spin mx-auto mb-3" />
          <p className="text-text-muted text-sm">Loading progress...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-danger-soft rounded-xl p-6 max-w-md text-center border border-danger">
          <p className="text-danger font-medium mb-2">Failed to load data</p>
          <p className="text-danger text-sm mb-4">{error}</p>
          <button onClick={loadData} className="bg-danger text-white px-4 py-2 rounded-lg text-sm hover:opacity-90 transition-colors">
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!userStats) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <BarChart3 className="w-12 h-12 text-text-muted" />
          </div>
          <h2 className="text-lg font-semibold text-text-muted mb-1">No Progress Yet</h2>
          <p className="text-text-muted text-sm">Complete a review session to see your stats here.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-text mb-6">Your Progress</h1>

      <StatsOverview stats={userStats} />

      <div className="bg-surface rounded-xl p-4 border border-border mb-6">
        <MasteryBar counts={userStats.cardsByStatus} />
      </div>

      <div className="mb-6">
        <ReviewForecast forecast={forecast} />
      </div>

      <h2 className="text-lg font-semibold text-text-muted mb-3">Deck Statistics</h2>
      <DeckSelector decks={deckSummaries} selectedDeckId={selectedDeckId} onSelect={setSelectedDeckId} />
      <PerDeckStats stats={deckStats} />

      <h2 className="text-lg font-semibold text-text-muted mb-3 mt-8">Learning Progress</h2>
      <div className="space-y-4">
        {(grammarStats || grammarError) && (
          <GrammarProgressSection
            stats={grammarStats ?? { totalStudied: 0, byStatus: { mastered: 0, learning: 0, new: 0 }, dueForReviewCount: 0 }}
            totalAvailable={GRAMMAR_LESSONS.length}
            error={grammarError}
          />
        )}
        {(conversationStats || conversationError) && (
          <ConversationProgressSection
            stats={conversationStats ?? { completedScenarios: 0, totalVocabularyExtracted: 0, rolePlayScores: [] }}
            totalAvailable={CONVERSATION_SCENARIOS.length}
            error={conversationError}
          />
        )}
      </div>

      <h2 className="text-lg font-semibold text-text-muted mb-3 mt-8">Mock Test History</h2>
      {mockTestStats ? (
        <MockTestHistory
          totalAttempts={mockTestStats.totalAttempts}
          byLevel={mockTestStats.byLevel}
          recentResults={mockTestStats.recentResults}
          error={mockTestError}
        />
      ) : (
        <MockTestHistory
          totalAttempts={0}
          byLevel={{}}
          recentResults={[]}
          isLoading={!mockTestError}
          error={mockTestError}
        />
      )}
    </div>
  )
}
