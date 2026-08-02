'use client'

import { FileText, Sparkles, ChevronRight } from 'lucide-react'
import { useCloze } from '@/hooks/use-cloze'
import { ClozeExerciseView } from '@/components/exercises/cloze-exercise'

export default function ClozePage() {
  const {
    status,
    currentExercise,
    currentIndex,
    exercises,
    answers,
    score,
    total,
    mode,
    sentenceCount,
    progress,
    saving,
    startSession,
    answer,
    next,
    finish,
    setMode,
  } = useCloze()

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" role="status" aria-live="polite">
        <div className="text-center">
          <p className="font-sans text-text-muted">Loading cloze exercises...</p>
        </div>
      </div>
    )
  }

  if (status === 'setup') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="font-sans text-xl font-bold text-text mb-2">
          Cloze Practice
        </h1>
        <p className="font-sans text-sm text-text-muted mb-6">
          Fill in the blanks to strengthen active recall of vocabulary in context.
        </p>

        <div className="bg-warning-soft border border-border rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-6 h-6 text-text-muted shrink-0" />
            <div>
              <p className="font-sans font-semibold text-text">
                Ready for cloze practice?
              </p>
              <p className="font-sans text-sm text-text-muted">
                {sentenceCount > 0
                  ? `You have ${sentenceCount} sentences available.`
                  : 'Complete more reviews to unlock cloze exercises.'}
              </p>
            </div>
          </div>

          {sentenceCount > 0 && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={() => { startSession('character') }}
                  className="flex-1 py-3 rounded-xl font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
                >
                  Character Mode
                </button>
                <button
                  onClick={() => { startSession('pinyin') }}
                  className="flex-1 py-3 rounded-xl font-sans font-semibold text-sm border border-border text-text-muted hover:bg-surface transition-colors"
                >
                  Pinyin Mode
                </button>
              </div>
              <p className="font-sans text-xs text-text-muted text-center">
                Character mode blanks the word; Pinyin mode gives a hint.
              </p>
            </div>
          )}

          {sentenceCount === 0 && (
            <div className="text-center py-6">
              <p className="font-sans text-text-muted">
                Study some cards, grammar lessons, or conversations to build sentence content first.
              </p>
            </div>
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
            Great work on your cloze exercise.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-info/10 rounded-xl p-4">
              <div className="font-sans text-2xl font-bold text-info">
                {score}
              </div>
              <div className="font-sans text-xs text-text-muted mt-1">Correct</div>
            </div>
            <div className={`rounded-xl p-4 ${score === total ? 'bg-jade/10' : 'bg-warning-soft'}`}>
              <div className="font-sans text-2xl font-bold text-text">
                {total}
              </div>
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
            onClick={() => startSession(mode)}
            disabled={saving}
            className="w-full py-3 rounded-xl font-sans font-semibold text-base bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-50"
          >
            Practice Again
          </button>
        </div>
      </div>
    )
  }

  if (!currentExercise) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">No exercises available.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <h1 className="font-sans text-xl font-bold text-text">
            Cloze Practice
          </h1>
          <span className="font-sans text-sm text-text-muted">
            {mode === 'character' ? 'Character Mode' : 'Pinyin Mode'}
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
        <ClozeExerciseView
          exercise={currentExercise}
          answers={answers[currentExercise.id] ?? {}}
          onAnswer={(blankIndex, ans) => answer(currentExercise.id, blankIndex, ans)}
          mode={mode}
          exerciseNumber={currentIndex + 1}
          totalExercises={exercises.length}
        />
      </main>

      <footer className="mt-6 flex justify-between items-center">
        <button
          onClick={finish}
          className="font-sans text-sm font-medium px-4 py-2 rounded-lg border border-border text-text-muted hover:bg-surface transition-colors"
        >
          Finish Session
        </button>

        <button
          onClick={next}
          disabled={currentIndex >= exercises.length - 1}
          className="font-sans text-sm font-semibold px-5 py-2 rounded-lg bg-primary text-white hover:bg-primary-strong transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="inline-flex items-center gap-1.5">
            Next <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      </footer>
    </div>
  )
}
