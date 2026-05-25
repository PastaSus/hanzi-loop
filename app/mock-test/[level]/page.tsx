'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useMockTest, getSavedSession } from '@/hooks/use-mock-test'
import { loadTestData, shuffleQuestions } from '@/lib/data/mock-tests'
import { QuestionView } from '@/components/mock-test/question-view'
import { MockTestResults } from '@/components/mock-test/mock-test-results'
import type { MockTestData, MockTestQuestion } from '@/types/mock-test'

function formatTime(seconds: number): string {
  const s = Math.max(0, seconds)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}

export default function MockTestLevelPage() {
  const params = useParams()
  const router = useRouter()
  const [level] = useState(() => Number(params.level))
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [questions, setQuestions] = useState<MockTestQuestion[]>([])
  const [showResumePrompt, setShowResumePrompt] = useState(false)
  const session = useMockTest()
  const sessionRef = useRef(session)
  sessionRef.current = session
  const disposedRef = useRef(false)
  const [submitting, setSubmitting] = useState(false)
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)
  const levelRef = useRef(level)

  const initTest = useCallback((data: MockTestData) => {
    if (disposedRef.current) return
    const shuffled = shuffleQuestions(data.questions)
    setQuestions(shuffled)
    sessionRef.current.start(levelRef.current, shuffled, data.timeLimit)
    setLoading(false)
  }, [])

  useEffect(() => {
    disposedRef.current = false
    setLoadError(null)
    setShowResumePrompt(false)
    setQuestions([])

    if (!level || level < 1 || level > 6) {
      setLoadError('Invalid HSK level')
      setLoading(false)
      return
    }

    const saved = getSavedSession()
    if (saved && saved.status === 'active' && saved.level === level) {
      setShowResumePrompt(true)
      setLoading(false)
      return
    }

    loadTestData(level).then((data: MockTestData | null) => {
      if (disposedRef.current) return
      if (!data) {
        setLoadError(`HSK ${level} tests are not available yet. Check back soon!`)
        setLoading(false)
        return
      }
      initTest(data)
    })

    return () => {
      disposedRef.current = true
    }
  }, [level])

  const handleResume = () => {
    const saved = getSavedSession()
    if (saved) {
      setQuestions(saved.questions)
      sessionRef.current.restore(saved)
      setShowResumePrompt(false)
    }
  }

  const handleDiscard = () => {
    sessionRef.current.start(levelRef.current, [], 0)
    loadTestData(levelRef.current).then((data) => {
      if (data) initTest(data)
    })
    setShowResumePrompt(false)
  }

  const handleSubmit = () => {
    setShowConfirmSubmit(true)
  }

  const confirmSubmit = () => {
    setShowConfirmSubmit(false)
    setSubmitting(true)
    sessionRef.current.submit()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <p className="font-['Inter'] text-slate-500">Loading test...</p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-4xl mb-4">📝</div>
          <p className="font-['Inter'] text-slate-600 dark:text-slate-400">{loadError}</p>
        </div>
      </div>
    )
  }

  if (showResumePrompt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-4xl mb-4">⏸️</div>
          <h2 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Resume HSK {level} Test?
          </h2>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-6">
            You have an in-progress test. Would you like to continue where you left off?
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleDiscard}
              className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            >
              Start New
            </button>
            <button
              onClick={handleResume}
              className="px-6 py-2 rounded-lg font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md"
            >
              Resume
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (session.status === 'complete' && session.result) {
    return (
      <MockTestResults
        result={session.result}
        questions={questions}
        level={level}
        onRetry={() => {
          sessionRef.current.start(level, [], 0)
          setLoading(true)
          loadTestData(level).then((data: MockTestData | null) => {
            if (data) initTest(data)
          })
        }}
        onBackToLevels={() => router.push('/mock-test')}
      />
    )
  }

  if (session.status !== 'active' || !session.currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <p className="font-['Inter'] text-slate-500">Starting test...</p>
      </div>
    )
  }

  const isWarning = session.timeRemaining <= 60
  const answered = session.answers[session.currentQuestion.id]

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800">
      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 max-w-sm w-full text-center">
            <div className="text-4xl mb-4">📋</div>
            <h3 className="font-['Inter'] text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
              Submit Test?
            </h3>
            <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-6">
              You have answered {session.answeredCount} of {session.questions.length} questions.
              {session.answeredCount < session.questions.length && (
                <span className="block mt-1 text-amber-600 dark:text-amber-400">
                  {session.questions.length - session.answeredCount} questions unanswered.
                </span>
              )}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSubmit}
                className="px-6 py-2 rounded-lg font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-amber-200 dark:border-slate-700">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-['Inter'] text-lg font-bold text-slate-900 dark:text-slate-100">
                HSK {session.level} Mock Test
              </h1>
              <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400">
                {session.answeredCount}/{session.questions.length} answered
                {session.flaggedCount > 0 && ` · ${session.flaggedCount} flagged`}
              </p>
            </div>
            <div className={`font-['Inter'] text-lg font-bold tabular-nums ${isWarning ? 'text-amber-500' : 'text-slate-700 dark:text-slate-300'}`}>
              {formatTime(session.timeRemaining)}
            </div>
          </div>
          <div className="mt-2 bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-300"
              style={{ width: `${session.progress}%` }}
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {session.currentQuestion && (
          <QuestionView
            question={session.currentQuestion}
            selectedAnswer={answered || ''}
            onAnswer={(answer) => session.answer(session.currentQuestion.id, answer)}
            isFlagged={session.flagged.includes(session.currentQuestion.id)}
            onToggleFlag={() => session.toggleFlag(session.currentQuestion.id)}
            showExplanation={session.answeredCount > 0}
            onConfirm={() => {
              if (session.currentIndex >= session.questions.length - 1) {
                handleSubmit()
              } else {
                session.next()
              }
            }}
            isLastQuestion={session.currentIndex >= session.questions.length - 1}
          />
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-t border-amber-200 dark:border-slate-700">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={session.prev}
              disabled={session.currentIndex === 0}
              className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={session.next}
              disabled={session.currentIndex >= session.questions.length - 1 || !answered}
              className="px-4 py-2 rounded-lg font-medium text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-40 transition-colors"
            >
              Next
            </button>
          </div>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 rounded-lg font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 disabled:opacity-50 transition-all duration-200 shadow-md"
          >
            Submit Test
          </button>
        </div>
      </footer>
    </div>
  )
}