'use client'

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
            showToast(`🎉 ${user.currentStreak}-day streak!`, 'celebration')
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
        className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50"
        role="status"
        aria-live="polite"
      >
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-amber-200 border-t-amber-600" />
            </div>
          </div>
          <p className="text-slate-600 font-medium">Loading review cards...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className="flex items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-4"
        role="alert"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h1>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={restart}
            className="
              px-6 py-2 rounded-lg font-medium
              bg-amber-600 text-white
              hover:bg-amber-700 transition-colors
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
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">No cards due — enjoy your day!</h2>
          <p className="text-slate-500 mb-2">
            {nextReviewTime ? `Come back tomorrow. Next review: ${nextReviewTime}` : 'Come back tomorrow for your next review.'}
          </p>
          <button
            onClick={restart}
            className="
              px-6 py-2.5 rounded-xl font-medium text-sm
              bg-gradient-to-r from-amber-500 to-red-500 text-white
              hover:from-amber-600 hover:to-red-600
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
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-sm border-b border-amber-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">Review</h1>
          <div className="text-sm text-slate-500">
            {progressLabel}
          </div>
        </div>
        <div className="bg-amber-100 h-1.5">
          <div
            className="bg-gradient-to-r from-amber-500 to-red-500 h-full transition-all duration-300 ease-out"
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
                  ? { text: 'Grammar', className: 'bg-green-100 text-green-700 border border-green-300' }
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
              bg-gradient-to-r from-amber-500 to-red-500 text-white
              hover:from-amber-600 hover:to-red-600
              transition-all duration-200 shadow-md hover:shadow-lg
              active:scale-95
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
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
                  border transition-colors
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
                  ${speechAvailable
                    ? 'bg-white/80 text-slate-700 border-amber-200 hover:bg-amber-50'
                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'}
                `}
                aria-label="Replay pronunciation"
                title={speechAvailable ? 'Replay pronunciation' : 'Speech not available in this browser'}
              >
                🔊 Audio{!speechAvailable && ' (unavailable)'}
              </button>

              {undoAvailable && (
                <button
                  onClick={undo}
                  className="
                    px-4 py-2 rounded-lg text-sm font-medium
                    bg-white/80 text-slate-700 border border-amber-200
                    hover:bg-amber-50 transition-colors animate-pulse
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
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

      <footer className="bg-white/80 backdrop-blur-sm border-t border-amber-200 py-3">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-slate-400">
          <p>Space/Enter to flip · 1-4 to rate · Swipe card</p>
          {!speechAvailable && (
            <p className="mt-1 text-amber-600">
              Audio pronunciation requires Chrome, Edge, or Safari — Firefox lacks built-in Chinese voices
            </p>
          )}
        </div>
      </footer>
      </div>
    </>
  )
}
