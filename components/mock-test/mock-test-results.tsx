import { useState } from 'react'
import type { MockTestResult, MockTestQuestion } from '@/types/mock-test'
import { saveMockTestResult, createDeckFromMissedQuestions } from '@/lib/db/mock-test-crud'

interface MockTestResultsProps {
  result: MockTestResult
  questions: MockTestQuestion[]
  level: number
  onRetry: () => void
  onBackToLevels: () => void
}

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'character-pinyin': 'Character → Pinyin',
    'pinyin-character': 'Pinyin → Character',
    'sentence-order': 'Sentence Order',
    'gap-fill': 'Gap Fill',
  }
  return labels[type] || type
}

export function MockTestResults({ result, questions, level, onRetry, onBackToLevels }: MockTestResultsProps) {
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [creatingDeck, setCreatingDeck] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      await saveMockTestResult(result)
      setSaveSuccess(true)
    } catch {
      setSaveError('Failed to save results. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleReviewThese = async () => {
    setCreatingDeck(true)
    try {
      const wrongIds = result.answers
        .filter((a) => !a.correct)
        .map((a) => a.questionId)
      if (wrongIds.length === 0) return
      await createDeckFromMissedQuestions(level, questions, wrongIds)
      onBackToLevels()
    } catch {
      // silently fail
    } finally {
      setCreatingDeck(false)
    }
  }

  const wrongAnswers = result.answers.filter((a) => !a.correct)

  const typeBreakdown = questions.reduce<Record<string, { total: number; correct: number }>>((acc, q) => {
    if (!acc[q.type]) acc[q.type] = { total: 0, correct: 0 }
    acc[q.type].total++
    const answer = result.answers.find((a) => a.questionId === q.id)
    if (answer?.correct) acc[q.type].correct++
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 text-center">
          <div className="text-6xl mb-4">{result.passed ? '🎉' : '💪'}</div>
          <h1 className="font-['Inter'] text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            {result.passed ? 'Congratulations!' : 'Keep Practicing!'}
          </h1>
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400 mb-8">
            {result.passed ? 'You passed the mock test.' : 'Try again — you\'ll get it!'}
          </p>

          <div className="mb-8">
            <div className="text-5xl font-bold font-['Inter'] text-amber-500 mb-1">
              {result.percentage}%
            </div>
            <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
              {result.score} / {result.total} correct
            </p>
          </div>

          {!result.passed && (
            <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-2">
              Passing score: 60%
            </p>
          )}

          <div className="flex flex-col gap-3">
            {saveSuccess ? (
              <p className="font-['Inter'] text-sm text-green-600 dark:text-green-400">
                Results saved!
              </p>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 rounded-xl font-medium text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                {saving ? 'Saving...' : 'Save Results'}
              </button>
            )}
            {saveError && (
              <p className="font-['Inter'] text-sm text-red-500">{saveError}</p>
            )}

            {wrongAnswers.length > 0 && (
              <button
                onClick={handleReviewThese}
                disabled={creatingDeck}
                className="px-6 py-2.5 rounded-xl font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 transition-colors"
              >
                {creatingDeck ? 'Creating...' : `Review These (${wrongAnswers.length})`}
              </button>
            )}

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={onRetry}
                className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={onBackToLevels}
                className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Back to Levels
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6">
          <h2 className="font-['Inter'] text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
            Breakdown by Type
          </h2>
          <div className="space-y-3">
            {Object.entries(typeBreakdown).map(([type, { total, correct }]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="font-['Inter'] text-sm text-slate-600 dark:text-slate-400">
                  {getTypeLabel(type)}
                </span>
                <span className="font-['Inter'] text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {correct}/{total}
                </span>
              </div>
            ))}
          </div>
        </div>

        {wrongAnswers.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6">
            <h2 className="font-['Inter'] text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              Wrong Answers
            </h2>
            <div className="space-y-4">
              {wrongAnswers.map((wa) => {
                const q = questions.find((x) => x.id === wa.questionId)
                return (
                  <div key={wa.questionId} className="border-b border-slate-100 dark:border-slate-700 pb-3 last:border-0">
                    <p className="font-['Inter'] text-sm text-slate-800 dark:text-slate-200 mb-1">
                      {q?.prompt}
                    </p>
                    <div className="flex gap-4 text-xs">
                      <span className="text-red-500">
                        Your answer: {wa.selected || '(none)'}
                      </span>
                      <span className="text-green-600 dark:text-green-400">
                        Correct: {q?.correctAnswer}
                      </span>
                    </div>
                    {q?.explanation && (
                      <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}