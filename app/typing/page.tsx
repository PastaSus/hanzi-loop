'use client'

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
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">Loading dictionary...</p>
        </div>
      </div>
    )
  }

  if (status === 'setup') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Typing Practice
        </h1>
        <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-6">
          See pinyin + definition, type the matching Chinese characters.
        </p>

        <div className="bg-amber-50 dark:bg-slate-800/50 border border-amber-200 dark:border-slate-700 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="font-['Noto_Sans_SC'] text-2xl">⌨️</span>
            <div>
              <p className="font-['Inter'] font-semibold text-slate-900 dark:text-slate-100">
                Ready to practice typing?
              </p>
              <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
                Practice typing Chinese characters from pinyin prompts.
              </p>
            </div>
          </div>

          <button
            onClick={startSession}
            className="w-full py-3 rounded-xl font-['Inter'] font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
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
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="font-['Inter'] text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Session Complete!
          </h1>
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400 mb-8">
            Great work on your typing practice.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
              <div className="font-['Inter'] text-2xl font-bold text-blue-600 dark:text-blue-400">
                {score}
              </div>
              <div className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">Correct</div>
            </div>
            <div className={`rounded-xl p-4 ${score === total ? 'bg-jade/10' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
              <div className="font-['Inter'] text-2xl font-bold text-slate-900 dark:text-slate-100">
                {total}
              </div>
              <div className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">Total</div>
            </div>
          </div>

          <div className="mb-6">
            <div className="bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-red-500 h-full transition-all duration-500"
                style={{ width: `${total > 0 ? (score / total) * 100 : 0}%` }}
              />
            </div>
            <p className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500 mt-2">
              {total > 0 ? `${Math.round((score / total) * 100)}% accuracy` : 'No responses'}
            </p>
          </div>

          {saving && (
            <p className="font-['Inter'] text-sm text-slate-400 dark:text-slate-500 mb-4">Saving results...</p>
          )}

          <button
            onClick={startSession}
            disabled={saving}
            className="w-full py-3 rounded-xl font-['Inter'] font-semibold text-base bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-50"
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
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">No questions available.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100">
            Typing Practice
          </h1>
          <span className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
            {answeredCount}/{questions.length} answered
          </span>
        </div>
        <div className="mt-2 bg-amber-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-500 to-red-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 rounded-xl p-6">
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
          className="font-['Inter'] text-sm font-medium px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Finish Session
        </button>

        <button
          onClick={next}
          disabled={currentIndex >= questions.length - 1}
          className="font-['Inter'] text-sm font-semibold px-5 py-2 rounded-lg bg-vermillion text-white hover:bg-vermillion/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </footer>
    </div>
  )
}
