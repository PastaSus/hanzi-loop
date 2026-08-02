'use client'

import { Keyboard, Sparkles, ChevronRight } from 'lucide-react'
import { useTyping } from '@/hooks/use-typing'
import { TypingExerciseView } from '@/components/exercises/typing-exercise'

export default function TypingPage() {
  const {
    status,
    currentQuestion,
    currentIndex,
    questions,
    answers,
    score,
    total,
    progress,
    answeredCount,
    saving,
    startSession,
    answer,
    next,
    finish,
  } = useTyping()

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" role="status" aria-live="polite">
        <div className="text-center">
          <p className="font-sans text-text-muted">Loading dictionary...</p>
        </div>
      </div>
    )
  }

  if (status === 'setup') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="font-sans text-xl font-bold text-text mb-2">
          Typing Practice
        </h1>
        <p className="font-sans text-sm text-text-muted mb-6">
          See pinyin + definition, type the matching Chinese characters.
        </p>

        <div className="bg-warning-soft border border-border rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex justify-center">
              <Keyboard size={28} strokeWidth={1.5} className="text-text-muted" />
            </div>
            <div>
              <p className="font-sans font-semibold text-text">
                Ready to practice typing?
              </p>
              <p className="font-sans text-sm text-text-muted">
                Practice typing Chinese characters from pinyin prompts.
              </p>
            </div>
          </div>

          <button
            onClick={startSession}
            className="w-full py-3 rounded-xl font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
          >
            Start Practice
          </button>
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
            Great work on your typing practice.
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
              <div className="font-sans text-xs text-text-muted mt-1">Total</div>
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
            onClick={startSession}
            disabled={saving}
            className="w-full py-3 rounded-xl font-sans font-semibold text-base bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-50"
          >
            Practice Again
          </button>
        </div>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">No questions available.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <h1 className="font-sans text-xl font-bold text-text">
            Typing Practice
          </h1>
          <span className="font-sans text-sm text-text-muted">
            {answeredCount}/{questions.length} answered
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
        <TypingExerciseView
          question={currentQuestion}
          attempts={answers[currentQuestion.id] ?? []}
          onAnswer={(userAnswer) => answer(currentQuestion.id, userAnswer)}
          questionNumber={currentIndex + 1}
          totalQuestions={questions.length}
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
          disabled={currentIndex >= questions.length - 1}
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
