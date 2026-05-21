'use client'

import { getGoalTimeEstimate } from '@/lib/db/onboarding'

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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 p-6">
      <div className="max-w-sm text-center">
        <div className="text-5xl mb-6">🎯</div>

        <h2 className="text-2xl font-bold text-slate-900 mb-3">Set Your Daily Goal</h2>

        <p className="text-slate-600 mb-8">
          How much time do you want to spend learning each day?
        </p>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-center gap-6">
            <button
              onClick={decrease}
              disabled={currentIndex <= 0}
              className="
                w-12 h-12 rounded-full text-xl font-bold
                bg-amber-100 text-amber-700
                hover:bg-amber-200 transition-colors
                disabled:opacity-30 disabled:cursor-not-allowed
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
              "
              aria-label="Decrease daily goal"
            >
              −
            </button>

            <div className="text-center">
              <div className="text-4xl font-bold text-slate-900">{dailyGoal} XP</div>
              <div className="text-sm text-slate-500 mt-1">
                {getGoalTimeEstimate(dailyGoal)}
              </div>
            </div>

            <button
              onClick={increase}
              disabled={currentIndex >= goalOptions.length - 1}
              className="
                w-12 h-12 rounded-full text-xl font-bold
                bg-amber-100 text-amber-700
                hover:bg-amber-200 transition-colors
                disabled:opacity-30 disabled:cursor-not-allowed
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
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
            bg-gradient-to-r from-amber-500 to-red-500 text-white
            hover:from-amber-600 hover:to-red-600
            transition-all duration-200 shadow-md hover:shadow-lg
            active:scale-95
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500
          "
          aria-label="Start reviewing"
        >
          Start Reviewing
        </button>
      </div>
    </div>
  )
}
