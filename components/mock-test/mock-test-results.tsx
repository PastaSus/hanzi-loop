import { useState } from 'react'
import { Sparkles, Trophy } from 'lucide-react'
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
    <div className="min-h-screen bg-surface-muted p-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="bg-surface rounded-2xl shadow-xl p-8 text-center">
          <div className="text-6xl mb-4">{result.passed ? <Sparkles className="w-12 h-12 mx-auto text-warning" /> : <Trophy className="w-12 h-12 mx-auto text-primary" />}</div>
          <h1 className="font-sans text-2xl font-bold text-text mb-2">
            {result.passed ? 'Congratulations!' : 'Keep Practicing!'}
          </h1>
          <p className="font-sans text-text-muted mb-8">
            {result.passed ? 'You passed the mock test.' : 'Try again — you\'ll get it!'}
          </p>

          <div className="mb-8">
            <div className="text-5xl font-bold font-sans text-warning mb-1">
              {result.percentage}%
            </div>
            <p className="font-sans text-sm text-text-muted">
              {result.score} / {result.total} correct
            </p>
          </div>

          {!result.passed && (
            <p className="font-sans text-sm text-text-muted mb-2">
              Passing score: 60%
            </p>
          )}

          <div className="flex flex-col gap-3">
            {saveSuccess ? (
              <p className="font-sans text-sm text-success">
                Results saved!
              </p>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 rounded-xl font-medium text-sm bg-primary text-white hover:bg-primary-strong disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                {saving ? 'Saving...' : 'Save Results'}
              </button>
            )}
            {saveError && (
              <p className="font-sans text-sm text-danger">{saveError}</p>
            )}

            {wrongAnswers.length > 0 && (
              <button
                onClick={handleReviewThese}
                disabled={creatingDeck}
                className="px-6 py-2.5 rounded-xl font-medium text-sm bg-surface-muted text-text-muted hover:bg-surface disabled:opacity-50 transition-colors"
              >
                {creatingDeck ? 'Creating...' : `Review These (${wrongAnswers.length})`}
              </button>
            )}

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={onRetry}
                className="px-4 py-2 rounded-lg font-medium text-sm bg-surface-muted text-text-muted hover:bg-surface transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={onBackToLevels}
                className="px-4 py-2 rounded-lg font-medium text-sm bg-surface-muted text-text-muted hover:bg-surface transition-colors"
              >
                Back to Levels
              </button>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-2xl shadow-xl p-6">
          <h2 className="font-sans text-base font-bold text-text mb-4">
            Breakdown by Type
          </h2>
          <div className="space-y-3">
            {Object.entries(typeBreakdown).map(([type, { total, correct }]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="font-sans text-sm text-text-muted">
                  {getTypeLabel(type)}
                </span>
                <span className="font-sans text-sm font-semibold text-text">
                  {correct}/{total}
                </span>
              </div>
            ))}
          </div>
        </div>

        {wrongAnswers.length > 0 && (
          <div className="bg-surface rounded-2xl shadow-xl p-6">
            <h2 className="font-sans text-base font-bold text-text mb-4">
              Wrong Answers
            </h2>
            <div className="space-y-4">
              {wrongAnswers.map((wa) => {
                const q = questions.find((x) => x.id === wa.questionId)
                return (
                  <div key={wa.questionId} className="border-b border-border pb-3 last:border-0">
                    <p className="font-sans text-sm text-text mb-1">
                      {q?.prompt}
                    </p>
                    <div className="flex gap-4 text-xs">
                      <span className="text-danger">
                        Your answer: {wa.selected || '(none)'}
                      </span>
                      <span className="text-success">
                        Correct: {q?.correctAnswer}
                      </span>
                    </div>
                    {q?.explanation && (
                      <p className="font-sans text-xs text-text-muted mt-1">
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