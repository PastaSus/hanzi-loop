'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useOnboarding, type OnboardingStep } from '@/hooks/use-onboarding'
import { WelcomeScreen } from './welcome-screen'
import { DeckConfirmScreen } from './deck-confirm-screen'
import { TutorialScreen } from './tutorial-screen'
import { GoalSetScreen } from './goal-set-screen'
import { getTutorialCards } from '@/lib/db/review-crud'
import { db } from '@/lib/db/schema'
import type { Card } from '@/types'
import { OnboardingBackground } from './background'

export function OnboardingFlow() {
  const {
    step,
    tutorialCardIndex,
    dailyGoal,
    goalOptions,
    next,
    setDailyGoal,
    onComplete,
    error,
  } = useOnboarding()

  const router = useRouter()
  const [tutorialCards, setTutorialCards] = useState<Card[]>([])
  const [deckCardCount, setDeckCardCount] = useState(0)
  const [cardsLoading, setCardsLoading] = useState(true)
  const [cardsError, setCardsError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function load() {
      try {
        const [cards, allDecks] = await Promise.all([
          getTutorialCards(3),
          db.deck.toArray(),
        ])
        if (!mounted) return
        setTutorialCards(cards)
        const builtInDeck = allDecks.find(d => d.isBuiltIn)
        setDeckCardCount(builtInDeck ? builtInDeck.cardCount : 0)
      } catch (err) {
        if (!mounted) return
        const msg = err instanceof Error ? err.message : String(err)
        setCardsError(`Failed to load tutorial cards: ${msg}`)
      } finally {
        if (mounted) {
          setCardsLoading(false)
        }
      }
    }

    load()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    let mounted = true
    if (step === 'complete') {
      router.replace('/review')
    }
    return () => {
      mounted = false
    }
  }, [step, router])

  if (cardsLoading) {
    return (
      <div className="relative isolate overflow-hidden flex items-center justify-center min-h-screen bg-warning-soft">
        <OnboardingBackground />
        <div className="relative z-10 text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-warning-soft animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-border border-t-warning" />
            </div>
          </div>
          <p className="text-text-muted-strong font-medium">Loading tutorial...</p>
        </div>
      </div>
    )
  }

  if (cardsError || tutorialCards.length === 0) {
    return (
      <div className="relative isolate overflow-hidden flex items-center justify-center min-h-screen bg-warning-soft p-6">
        <OnboardingBackground />
        <div className="relative z-10 bg-surface rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-5xl mb-4"><AlertTriangle className="w-12 h-12 mx-auto text-text-muted" /></div>
          <h1 className="text-2xl font-bold text-text mb-2">Unable to load tutorial</h1>
          <p className="text-text-muted mb-6">{cardsError || 'No tutorial cards available.'}</p>
          <button
            onClick={() => router.replace('/review')}
            className="
              px-6 py-2 rounded-lg font-medium
              bg-warning text-white
              hover:opacity-90 transition-colors
            "
          >
            Skip to Review
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="relative isolate overflow-hidden flex items-center justify-center min-h-screen bg-warning-soft p-6">
        <OnboardingBackground />
        <div className="relative z-10 bg-surface rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-5xl mb-4"><AlertTriangle className="w-12 h-12 mx-auto text-text-muted" /></div>
          <h1 className="text-2xl font-bold text-text mb-2">Something went wrong</h1>
          <p className="text-text-muted mb-6">{error}</p>
          <button
            onClick={() => router.replace('/review')}
            className="
              px-6 py-2 rounded-lg font-medium
              bg-warning text-white
              hover:opacity-90 transition-colors
            "
          >
            Skip to Review
          </button>
        </div>
      </div>
    )
  }

  const actualCardCount = tutorialCards.length

  const renderStep = (currentStep: OnboardingStep) => {
    switch (currentStep) {
      case 'welcome':
        return <WelcomeScreen onContinue={next} />

      case 'deck-confirm':
        return <DeckConfirmScreen cardCount={deckCardCount} onContinue={next} />

      case 'tutorial': {
        const card = tutorialCards[tutorialCardIndex]
        if (!card) return null
        return (
          <TutorialScreen
            card={card}
            cardIndex={tutorialCardIndex}
            totalCards={actualCardCount}
            onRate={next}
          />
        )
      }

      case 'goal-set':
        return (
          <GoalSetScreen
            dailyGoal={dailyGoal}
            goalOptions={goalOptions}
            onGoalChange={setDailyGoal}
            onComplete={onComplete}
          />
        )

      case 'complete':
        return (
          <div className="relative isolate overflow-hidden flex items-center justify-center min-h-screen bg-warning-soft">
            <OnboardingBackground />
            <div className="relative z-10 text-center">
              <p className="text-text-muted-strong font-medium">Redirecting to review...</p>
            </div>
          </div>
        )

      default:
        return <WelcomeScreen onContinue={next} />
    }
  }

  return <>{renderStep(step)}</>
}
