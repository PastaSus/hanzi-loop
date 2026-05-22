'use client'

import { useState, useCallback } from 'react'
import type { ConversationScenario, DialogueLine } from '@/types'
import { getScenarioById } from '@/lib/conversation/scenarios'
import { db } from '@/lib/db/schema'

export type RolePlayRating = 'perfect' | 'good' | 'missed'

export interface RolePlayRatingRecord {
  lineIndex: number
  rating: RolePlayRating
}

const ROLE_PLAY_XP = { perfect: 5, good: 3, missed: 1 } as const
const XP_SESSION_BONUS = 10

export function calculateRolePlayXp(ratings: RolePlayRatingRecord[]): number {
  let total = XP_SESSION_BONUS
  for (const r of ratings) {
    total += ROLE_PLAY_XP[r.rating]
  }
  return total
}

interface UseRolePlayReturn {
  scenario: ConversationScenario | null
  selectedRole: string | null
  setSelectedRole: (role: string) => void
  userLines: DialogueLine[]
  partnerLines: DialogueLine[]
  currentIndex: number
  revealed: boolean
  ratings: RolePlayRatingRecord[]
  score: { perfect: number; good: number; missed: number } | null
  xpEarned: number | null
  isComplete: boolean
  loading: boolean
  error: string | null
  revealLine: () => void
  rateLine: (rating: RolePlayRating) => void
  startOver: () => void
}

export function useRolePlay(scenarioId: string): UseRolePlayReturn {
  const [scenario] = useState<ConversationScenario | null>(() => getScenarioById(scenarioId) ?? null)
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [ratings, setRatings] = useState<RolePlayRatingRecord[]>([])
  const [score, setScore] = useState<{ perfect: number; good: number; missed: number } | null>(null)
  const [xpEarned, setXpEarned] = useState<number | null>(null)
  const [isComplete, setIsComplete] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const userLines = scenario && selectedRole
    ? scenario.dialogues.filter((l) => l.speaker === selectedRole)
    : []
  const partnerLines = scenario && selectedRole
    ? scenario.dialogues.filter((l) => l.speaker !== selectedRole)
    : []

  const revealLine = useCallback(() => {
    setRevealed(true)
  }, [])

  const rateLine = useCallback(async (rating: RolePlayRating) => {
    const newRatings = [...ratings, { lineIndex: currentIndex, rating }]
    setRatings(newRatings)
    setRevealed(false)

    const totalUserLines = userLines.length
    if (currentIndex + 1 >= totalUserLines) {
      setLoading(true)
      try {
        const earned = calculateRolePlayXp(newRatings)
        const today = new Date().toISOString().split('T')[0]
        const users = await db.user.toArray()
        if (users.length > 0) {
          const user = users[0]
          await db.user.update(user.id, {
            totalXp: (user.totalXp ?? 0) + earned,
            todayXp: (user.todayDate ?? '') === today ? (user.todayXp ?? 0) + earned : earned,
            todayDate: today,
            updatedAt: new Date().toISOString(),
          })
        }
        const perfect = newRatings.filter((r) => r.rating === 'perfect').length
        const good = newRatings.filter((r) => r.rating === 'good').length
        const missed = newRatings.filter((r) => r.rating === 'missed').length
        setScore({ perfect, good, missed })
        setXpEarned(earned)
        setIsComplete(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save role-play results')
      } finally {
        setLoading(false)
      }
    } else {
      setCurrentIndex((i) => i + 1)
    }
  }, [currentIndex, ratings, userLines.length])

  const startOver = useCallback(() => {
    setCurrentIndex(0)
    setRevealed(false)
    setRatings([])
    setScore(null)
    setXpEarned(null)
    setIsComplete(false)
    setError(null)
  }, [])

  return {
    scenario,
    selectedRole,
    setSelectedRole,
    userLines,
    partnerLines,
    currentIndex,
    revealed,
    ratings,
    score,
    xpEarned,
    isComplete,
    loading,
    error,
    revealLine,
    rateLine,
    startOver,
  }
}
