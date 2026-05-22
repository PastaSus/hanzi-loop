'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { db } from '@/lib/db/schema'
import { getDueCards } from '@/lib/db/review-crud'
import { rateCard } from '@/lib/srs/scheduler'
import { calculateXp } from '@/lib/gamification/xp'
import { calculateStreak } from '@/lib/gamification/streak'
import type { Card, ReviewData } from '@/types'

export type SessionStatus = 'loading' | 'reviewing' | 'complete'
export type QualityRating = 0 | 2 | 4 | 5

export interface ReviewRecord {
  cardId: string
  quality: QualityRating
}

interface UndoSnapshot {
  cardId: string
  reviewData: ReviewData
}

export function useReviewSession() {
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [cards, setCards] = useState<Card[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [reviews, setReviews] = useState<ReviewRecord[]>([])
  const [error, setError] = useState<string | null>(null)
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [xpEarned, setXpEarned] = useState(0)
  const [nextReviewTime, setNextReviewTime] = useState<string | undefined>()
  const undoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let mounted = true

    async function load() {
      setStatus('loading')
      setError(null)
      setReviews([])
      setUndoSnapshot(null)
      try {
        const dueCards = await getDueCards(20)
        if (!mounted) return
        if (dueCards.length === 0) {
          setCards([])
          setStatus('complete')
          return
        }
        setCards(dueCards)
        setCurrentIndex(0)
        setShowAnswer(false)
        setStatus('reviewing')
      } catch (err) {
        if (!mounted) return
        const msg = err instanceof Error ? err.message : String(err)
        setError(`Failed to load cards: ${msg}`)
        setStatus('complete')
      }
    }

    load()

    return () => {
      mounted = false
    }
  }, [sessionKey])

  const flip = useCallback(() => {
    if (status !== 'reviewing') return
    setShowAnswer((prev) => !prev)
  }, [status])

  const rate = useCallback(
    async (quality: QualityRating) => {
      if (status !== 'reviewing') return
      const card = cards[currentIndex]
      if (!card) return

      try {
        const prevReviewData = await db.reviewData
          .where('cardId')
          .equals(card.id)
          .first()

        await rateCard(card.id, quality)

        if (prevReviewData) {
          setUndoSnapshot({
            cardId: card.id,
            reviewData: prevReviewData,
          })
        }

        if (undoTimeoutRef.current) {
          clearTimeout(undoTimeoutRef.current)
        }
        undoTimeoutRef.current = setTimeout(() => {
          setUndoSnapshot(null)
          undoTimeoutRef.current = null
        }, 5000)

        setReviews((prev) => [...prev, { cardId: card.id, quality }])
        setShowAnswer(false)

        if (currentIndex < cards.length - 1) {
          setCurrentIndex((prev) => prev + 1)
        } else {
          // Session complete: calculate and persist XP & streak
          const sessionReviews = [...reviews, { cardId: card.id, quality }]
          const earnedXp = calculateXp(sessionReviews)
          setXpEarned(earnedXp)

          // Calculate next review time (earliest due date across all reviewed cards)
          try {
            const allReviewData = await db.reviewData
              .where('cardId')
              .anyOf(cards.map(c => c.id))
              .toArray()
            const earliestDate = allReviewData
              .map(r => r.nextReviewDate)
              .filter(Boolean)
              .sort()[0]
            if (earliestDate) {
              const d = new Date(earliestDate)
              const hours = d.getHours()
              const mins = d.getMinutes()
              const isToday = d.toDateString() === new Date().toDateString()
              setNextReviewTime(
                isToday
                  ? `Today at ${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
                  : d.toLocaleDateString()
              )
            }
          } catch (err) {
            console.warn('Failed to calculate next review time:', err)
          }

          // Update user with new XP and streak
          const today = new Date().toISOString().split('T')[0]
          const user = await db.user.get('default')
          if (user) {
            const streakResult = calculateStreak({
              lastPracticeDate: user.lastPracticeDate,
              currentStreak: user.currentStreak ?? 0,
              streakFreezes: user.streakFreezes ?? 0,
              today,
            })

            await db.user.put({
              ...user,
              totalXp: (user.totalXp ?? 0) + earnedXp,
              todayXp: (user.todayDate ?? '') === today ? (user.todayXp ?? 0) + earnedXp : earnedXp,
              todayDate: today,
              currentStreak: streakResult.currentStreak,
              longestStreak: Math.max(user.longestStreak ?? 0, streakResult.currentStreak),
              lastPracticeDate: streakResult.lastPracticeDate,
              streakFreezes: streakResult.streakFreezes,
              updatedAt: new Date().toISOString(),
            })
          }

          setStatus('complete')
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        setError(`Failed to rate card: ${msg}`)
      }
    },
    [status, cards, currentIndex, reviews],
  )

  const undo = useCallback(async () => {
    if (!undoSnapshot) return

    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current)
      undoTimeoutRef.current = null
    }

    try {
      await db.reviewData.put(undoSnapshot.reviewData)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(`Failed to undo: ${msg}`)
      return
    }

    const index = cards.findIndex((c) => c.id === undoSnapshot.cardId)
    if (index !== -1) {
      setCurrentIndex(index)
    }
    setShowAnswer(false)
    setUndoSnapshot(null)
    setReviews((prev) => prev.filter((r) => r.cardId !== undoSnapshot.cardId))
  }, [undoSnapshot, cards])

  const restart = useCallback(() => {
    setSessionKey((prev) => prev + 1)
  }, [])

  useEffect(() => {
    return () => {
      if (undoTimeoutRef.current) {
        clearTimeout(undoTimeoutRef.current)
      }
    }
  }, [])

  const currentCard = status === 'reviewing' ? cards[currentIndex] : null
  const progress = status === 'reviewing' && cards.length > 0
    ? ((currentIndex + (showAnswer ? 1 : 0)) / cards.length) * 100
    : 100

  return {
    status,
    currentCard,
    currentIndex,
    totalCards: cards.length,
    showAnswer,
    progress,
    error,
    reviews,
    xpEarned,
    nextReviewTime,
    undoAvailable: undoSnapshot !== null,
    flip,
    rate,
    undo,
    restart,
  }
}
