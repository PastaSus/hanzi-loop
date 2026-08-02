'use client'

import { Target } from 'lucide-react'
import { getGoalTimeEstimate } from '@/lib/db/onboarding'
import { OnboardingBackground } from './background'

interface GoalSetScreenProps {
  dailyGoal: number
  goalOptions: readonly number[]
  onGoalChange: (goal: number) => void
  onComplete: () => void
}

export function GoalSetScreen({
  dailyGoal,
  goalOptions,
  onGoalChange,
  onComplete,
}: GoalSetScreenProps) {
  const currentIndex = goalOptions.indexOf(dailyGoal)

  const decrease = () => {
    if (currentIndex > 0) {
      onGoalChange(goalOptions[currentIndex - 1])
    }
  }

  const increase = () => {
    if (currentIndex < goalOptions.length - 1) {
      onGoalChange(goalOptions[currentIndex + 1])
    }
  }

  return (
    <div className="relative isolate overflow-hidden flex flex-col items-center justify-center min-h-screen bg-warning-soft p-6">
      <OnboardingBackground />
      <div className="relative z-10 max-w-sm text-center">
        <div className="flex justify-center mb-6">
          <Target size={48} strokeWidth={1.5} className="text-primary" />
        </div>

        <h2 className="text-2xl font-bold text-text mb-3">Set Your Daily Goal</h2>

        <p className="text-text-muted-strong mb-8">
          How much time do you want to spend learning each day?
        </p>

        <div className="bg-surface rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-center gap-6">
            <button
              onClick={decrease}
              disabled={currentIndex <= 0}
              className="
                w-12 h-12 rounded-full text-xl font-bold
                bg-warning-soft text-warning
                hover:bg-warning/20 transition-colors
                disabled:opacity-30 disabled:cursor-not-allowed
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
              "
              aria-label="Decrease daily goal"
            >
              −
            </button>

            <div className="text-center">
              <div className="text-4xl font-bold text-text">{dailyGoal} XP</div>
              <div className="text-sm text-text-muted mt-1">
                {getGoalTimeEstimate(dailyGoal)}
              </div>
            </div>

            <button
              onClick={increase}
              disabled={currentIndex >= goalOptions.length - 1}
              className="
                w-12 h-12 rounded-full text-xl font-bold
                bg-warning-soft text-warning
                hover:bg-warning/20 transition-colors
                disabled:opacity-30 disabled:cursor-not-allowed
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
              "
              aria-label="Increase daily goal"
            >
              +
            </button>
          </div>
        </div>

        <button
          onClick={onComplete}
          className="
            w-full px-8 py-4 rounded-xl font-semibold text-lg
            bg-primary text-white
            hover:bg-primary-strong
            transition-all duration-200 shadow-md hover:shadow-lg
            active:scale-95
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
          "
          aria-label="Start reviewing"
        >
          Start Reviewing
        </button>
      </div>
    </div>
  )
}
