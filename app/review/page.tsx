'use client'

import { AlertTriangle, Sparkles, Volume2 } from 'lucide-react'
import { useEffect, useRef, useCallback, useState } from 'react'
import { useReviewSession } from '@/hooks/use-review-session'
import { useSwipe } from '@/hooks/use-swipe'
import { Flashcard } from '@/components/review/flashcard'
import { RatingBar } from '@/components/review/rating-bar'
import { SessionComplete } from '@/components/review/session-complete'
import { speak, hasSpeech, onSpeechReady } from '@/lib/utils/audio'
import { useToast } from '@/components/ui/toast'
import { StreakCelebration } from '@/components/ui/streak-celebration'
import { db } from '@/lib/db/schema'

export default function ReviewPage() {
  const {
    status,
    currentCard,
    currentIndex,
    totalCards,
    showAnswer,
    progress,
    error,
    reviews,
    xpEarned,
    nextReviewTime,
    undoAvailable,
    flip,
    rate,
    undo,
    restart,
  } = useReviewSession()

  const { showToast } = useToast()
  const [showCelebration, setShowCelebration] = useState(false)
  const [celebrationStreak, setCelebrationStreak] = useState(0)
  const celebratedRef = useRef<Set<number>>(new Set())
  const hasTriggeredToast = useRef(false)

  useEffect(() => {
    let cancelled = false
    if (status === 'complete' && !hasTriggeredToast.current) {
      hasTriggeredToast.current = true
      if (xpEarned > 0) {
        showToast(`+${xpEarned} XP earned!`, 'xp')
      }

      // Check for streak milestone
      db.user.get('default').then((user) => {
        if (cancelled) return
        if (user && user.currentStreak > 0 && user.currentStreak % 7 === 0) {
          if (!celebratedRef.current.has(user.currentStreak)) {
            celebratedRef.current.add(user.currentStreak)
            setCelebrationStreak(user.currentStreak)
            setShowCelebration(true)
            showToast(`Party time! ${user.currentStreak}-day streak!`, 'celebration')
          }
        }
      })
    }
    if (status !== 'complete') {
      hasTriggeredToast.current = false
    }
    return () => { cancelled = true }
  }, [status, xpEarned, showToast])

  const isSpeakingRef = useRef(false)
  const [speechAvailable, setSpeechAvailable] = useState(true)

  useEffect(() => {
    if (hasSpeech()) {
      setSpeechAvailable(true)
    } else {
      onSpeechReady(() => setSpeechAvailable(true))
    }
  }, [])

  const swipeHandlers = useSwipe({
    onSwipeLeft: () => {
      if (showAnswer) rate(0)
    },
    onSwipeRight: () => {
      if (showAnswer) rate(4)
    },
  })

  useEffect(() => {
    if (showAnswer && currentCard && !isSpeakingRef.current) {
      isSpeakingRef.current = true
      speak(currentCard.character).finally(() => {
        isSpeakingRef.current = false
      })
    }
  }, [showAnswer, currentCard])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (status !== 'reviewing') return

      switch (e.key) {
        case ' ':
        case 'Enter':
          e.preventDefault()
          if (!showAnswer) flip()
          break
        case '1':
          if (showAnswer) rate(0)
          break
        case '2':
          if (showAnswer) rate(2)
          break
        case '3':
          if (showAnswer) rate(4)
          break
        case '4':
          if (showAnswer) rate(5)
          break
        case 'u':
        case 'U':
          if (undoAvailable) undo()
          break
      }
    },
    [status, showAnswer, flip, rate, undo, undoAvailable],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (status === 'complete') {
    return (
      <SessionComplete
        totalCards={totalCards}
        reviewsCount={reviews.length}
        xpEarned={xpEarned}
        nextReviewTime={nextReviewTime}
        onRestart={restart}
      />
    )
  }

  if (status === 'loading') {
    return (
      <div
        className="flex items-center justify-center min-h-screen bg-surface-muted"
        role="status"
        aria-live="polite"
      >
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-soft animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-border border-t-warning" />
            </div>
          </div>
          <p className="text-text-muted font-medium">Loading review cards...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className="flex items-center justify-center min-h-screen bg-surface-muted p-4"
        role="alert"
      >
        <div className="bg-surface rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="mb-4 flex justify-center">
            <AlertTriangle className="w-12 h-12 text-warning" />
          </div>
          <h1 className="text-2xl font-bold text-text mb-2">Something went wrong</h1>
          <p className="text-text-muted mb-6">{error}</p>
          <button
            onClick={restart}
            className="
              px-6 py-2 rounded-lg font-medium
              bg-warning text-white
              hover:opacity-90 transition-colors
            "
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!currentCard) {
    return (
      <div className="min-h-screen bg-surface-muted flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="mb-4 flex justify-center">
            <Sparkles className="w-16 h-16 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text mb-2">No cards due — enjoy your day!</h2>
          <p className="text-text-muted mb-2">
            {nextReviewTime ? `Come back tomorrow. Next review: ${nextReviewTime}` : 'Come back tomorrow for your next review.'}
          </p>
          <button
            onClick={restart}
            className="
              px-6 py-2.5 rounded-xl font-medium text-sm
              bg-primary text-white
              hover:bg-primary-strong
              transition-all duration-200 shadow-md hover:shadow-lg
            "
          >
            Check Again
          </button>
        </div>
      </div>
    )
  }

  const progressLabel = showAnswer
    ? `${currentCard.character}`
    : `${currentIndex + 1}/${totalCards}`

  return (
    <>
      {showCelebration && (
        <StreakCelebration
          streak={celebrationStreak}
          onDismiss={() => setShowCelebration(false)}
        />
      )}
      <div className="min-h-screen bg-surface-muted flex flex-col">
      <header className="bg-surface/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-text">Review</h1>
          <div className="text-sm text-text-muted">
            {progressLabel}
          </div>
        </div>
        <div className="bg-warning-soft h-1.5">
          <div
            className="bg-primary h-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
        <div
          className="w-full max-w-md"
          {...swipeHandlers}
        >
          <div
            className={`transition-all duration-[80ms] ease-in-out ${showAnswer ? 'scale-[1.02]' : 'scale-100'}`}
          >
            <Flashcard
              card={currentCard}
              showAnswer={showAnswer}
              onFlip={() => { if (!showAnswer) flip() }}
              badge={
                currentCard?.deckId?.startsWith('grammar:')
                  ? { text: 'Grammar', className: 'bg-success-soft text-success border border-success/20' }
                  : undefined
              }
            />
          </div>
        </div>

        {!showAnswer ? (
          <button
            onClick={flip}
            className="
              px-8 py-3 rounded-xl font-semibold text-base
              bg-primary text-white
              hover:bg-primary-strong
              transition-all duration-200 shadow-md hover:shadow-lg
              active:scale-95
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
            "
            aria-label="Reveal answer"
          >
            Show Answer
          </button>
        ) : (
          <div className="w-full max-w-md flex flex-col items-center gap-4">
            <RatingBar onRate={rate} />

            <div className="flex gap-3 items-center">
              <button
                onClick={() => speak(currentCard.character)}
                disabled={!speechAvailable}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium
                  border transition-colors inline-flex items-center gap-2
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
                  ${speechAvailable
                    ? 'bg-surface/80 text-text-muted border-border hover:bg-surface'
                    : 'bg-surface-muted text-text-muted border-border cursor-not-allowed'}
                `}
                aria-label="Replay pronunciation"
                title={speechAvailable ? 'Replay pronunciation' : 'Speech not available in this browser'}
              >
                <Volume2 className="w-4 h-4" />
                Audio{!speechAvailable && ' (unavailable)'}
              </button>

              {undoAvailable && (
                <button
                  onClick={undo}
                  className="
                    px-4 py-2 rounded-lg text-sm font-medium
                    bg-surface/80 text-text-muted border border-border
                    hover:bg-surface transition-colors animate-pulse
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
                  "
                  aria-label="Undo last rating"
                >
                  ↩ Undo
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-surface/80 backdrop-blur-sm border-t border-border py-3">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-text-muted">
          <p>Space/Enter to flip · 1-4 to rate · Swipe card</p>
          {!speechAvailable && (
            <p className="mt-1 text-warning">
              Audio pronunciation requires Chrome, Edge, or Safari — Firefox lacks built-in Chinese voices
            </p>
          )}
        </div>
      </footer>
      </div>
    </>
  )
}
