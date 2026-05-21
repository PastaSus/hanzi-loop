'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { db } from '@/lib/db/schema'
import { getDueCards } from '@/lib/db/review-crud'
import { rateCard } from '@/lib/srs/scheduler'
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
          setStatus('complete')
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        setError(`Failed to rate card: ${msg}`)
      }
    },
    [status, cards, currentIndex],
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
    ? ((currentIndex + (showAnswer ? 0 : 1)) / cards.length) * 100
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
    undoAvailable: undoSnapshot !== null,
    flip,
    rate,
    undo,
    restart,
  }
}
