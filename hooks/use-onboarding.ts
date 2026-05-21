'use client'

import { useCallback, useState } from 'react'
import { completeOnboarding, getDefaultGoal, getGoalOptions } from '@/lib/db/onboarding'

export type OnboardingStep = 'welcome' | 'deck-confirm' | 'tutorial' | 'goal-set' | 'complete'

const STEP_TRANSITIONS: Record<OnboardingStep, OnboardingStep> = {
  welcome: 'deck-confirm',
  'deck-confirm': 'tutorial',
  tutorial: 'goal-set',
  'goal-set': 'complete',
  complete: 'complete',
}

const GOAL_OPTIONS = getGoalOptions()

interface UseOnboardingResult {
  step: OnboardingStep
  tutorialCardIndex: number
  dailyGoal: number
  goalOptions: readonly number[]
  next: () => void
  setDailyGoal: (goal: number) => void
  isOnboarding: boolean
  onComplete: () => Promise<void>
  error: string | null
}

export function useOnboarding(): UseOnboardingResult {
  const [step, setStep] = useState<OnboardingStep>('welcome')
  const [tutorialCardIndex, setTutorialCardIndex] = useState(0)
  const [dailyGoal, setDailyGoal] = useState(getDefaultGoal())
  const [error, setError] = useState<string | null>(null)

  const next = useCallback(() => {
    if (step === 'tutorial') {
      setTutorialCardIndex((prev) => {
        if (prev >= 2) {
          return prev
        }
        return prev + 1
      })
      setStep(STEP_TRANSITIONS[step])
      return
    }

    setStep(STEP_TRANSITIONS[step])
  }, [step])

  const onComplete = useCallback(async () => {
    try {
      setError(null)
      await completeOnboarding(dailyGoal)
      setStep('complete')
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(`Failed to complete onboarding: ${msg}`)
    }
  }, [dailyGoal])

  const isOnboarding = step !== 'complete'

  return {
    step,
    tutorialCardIndex,
    dailyGoal,
    goalOptions: GOAL_OPTIONS,
    next,
    setDailyGoal,
    isOnboarding,
    onComplete,
    error,
  }
}
