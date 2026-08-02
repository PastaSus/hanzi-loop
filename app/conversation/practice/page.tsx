'use client'

import { ChevronLeft, Sparkles, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useSentenceBuilder } from '@/hooks/use-sentence-builder'
import { SentenceBuilderExerciseView } from '@/components/conversation/sentence-builder-exercise'

export default function SentenceBuilderPracticePage() {
  const router = useRouter()
  const {
    status,
    currentExercise,
    currentIndex,
    exercises,
    answers,
    score,
    total,
    availableCount,
    progress,
    saving,
    startSession,
    answer,
    next,
    finish,
  } = useSentenceBuilder()

  if (status === 'setup') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button
          onClick={() => router.push('/conversation')}
          className="font-sans text-sm text-primary hover:underline inline-flex items-center gap-1 mb-4"
        >
          <ChevronLeft className="w-4 h-4" /> Back to conversations
        </button>

        <h1 className="font-sans text-xl font-bold text-text mb-2">
          Build the Line
        </h1>
        <p className="font-sans text-sm text-text-muted mb-6">
          Drag words into the blanks to reconstruct real dialogue lines. Strengthen active recall of words in context.
        </p>

        <div className="bg-warning-soft border border-border rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-sans font-semibold text-text">
                Ready to build?
              </p>
              <p className="font-sans text-sm text-text-muted">
                {availableCount > 0
                  ? `${availableCount} dialogue lines available.`
                  : 'No practice lines available yet.'}
              </p>
            </div>
          </div>

          {availableCount > 0 && (
            <button
              onClick={() => startSession()}
              className="w-full py-3 rounded-xl font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              Start Practice
            </button>
          )}
        </div>
      </div>
    )
  }

  if (status === 'complete') {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="max-w-md w-full bg-surface rounded-2xl shadow-xl p-8 text-center">
          <div className="mb-4 flex justify-center">
            <Sparkles className="w-16 h-16 text-primary" />
          </div>
          <h1 className="font-sans text-2xl font-bold text-text mb-2">
            Session Complete!
          </h1>
          <p className="font-sans text-text-muted mb-8">
            Great work building dialogue lines.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-info/10 rounded-xl p-4">
              <div className="font-sans text-2xl font-bold text-info">{score}</div>
              <div className="font-sans text-xs text-text-muted mt-1">Correct</div>
            </div>
            <div className={`rounded-xl p-4 ${score === total ? 'bg-jade/10' : 'bg-warning-soft'}`}>
              <div className="font-sans text-2xl font-bold text-text">{total}</div>
              <div className="font-sans text-xs text-text-muted mt-1">Total Blanks</div>
            </div>
          </div>

          <div className="mb-6">
            <div className="bg-surface-muted rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-primary h-full transition-all duration-500"
                style={{ width: `${total > 0 ? (score / total) * 100 : 0}%` }}
              />
            </div>
            <p className="font-sans text-xs text-text-muted mt-2">
              {total > 0 ? `${Math.round((score / total) * 100)}% accuracy` : 'No responses'}
            </p>
          </div>

          {saving && (
            <p className="font-sans text-sm text-text-muted mb-4">Saving results...</p>
          )}

          <button
            onClick={() => startSession()}
            disabled={saving}
            className="w-full py-3 rounded-xl font-sans font-semibold text-base bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-50 mb-3"
          >
            Practice Again
          </button>
          <button
            onClick={() => router.push('/conversation')}
            className="w-full py-3 rounded-xl font-sans font-semibold text-sm border border-border text-text-muted hover:bg-surface transition-colors inline-flex items-center justify-center gap-1.5"
          >
            Back to Conversations <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  if (!currentExercise) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">No practice lines available.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/conversation')}
            className="font-sans text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Exit
          </button>
          <span className="font-sans text-sm text-text-muted">
            {currentIndex + 1} / {exercises.length}
          </span>
        </div>
        <div className="mt-2 bg-warning-soft h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="bg-surface border border-border rounded-xl p-6">
        <SentenceBuilderExerciseView
          key={currentExercise.id}
          exercise={currentExercise}
          answers={answers[currentExercise.id] ?? {}}
          onAnswer={(blankIndex, ans) => answer(currentExercise.id, blankIndex, ans)}
          exerciseNumber={currentIndex + 1}
          totalExercises={exercises.length}
        />
      </main>

      <footer className="mt-6 flex justify-between items-center">
        <button
          onClick={() => finish()}
          className="font-sans text-sm font-medium px-4 py-2 rounded-lg border border-border text-text-muted hover:bg-surface transition-colors"
        >
          Finish Session
        </button>

        <button
          onClick={() => next()}
          disabled={currentIndex >= exercises.length - 1}
          className="font-sans text-sm font-semibold px-5 py-2 rounded-lg bg-primary text-white hover:bg-primary-strong transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="inline-flex items-center gap-1.5">
            Next <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </footer>
    </div>
  )
}
