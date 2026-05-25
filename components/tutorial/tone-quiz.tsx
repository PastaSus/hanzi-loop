'use client'

import { useState, useCallback, useRef } from 'react'
import { generateQuizQuestions } from '@/lib/data/tutorial/pinyin-data'
import { speak } from '@/lib/utils/audio'
import type { QuizQuestion } from '@/types/tutorial'

const TONE_LABELS: Record<number, string> = {
  1: '1st — High',
  2: '2nd — Rising',
  3: '3rd — Dip',
  4: '4th — Falling',
}

const TONE_COLORS: Record<number, string> = {
  1: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700',
  2: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700',
  3: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700',
  4: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
}

export function ToneQuiz({ onComplete }: { onComplete?: (score: number, total: number) => void }) {
  const [questions] = useState(() => generateQuizQuestions(10))
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [playing, setPlaying] = useState(false)
  const canPlayRef = useRef(true)

  const current = questions[currentIdx]

  const playAudio = useCallback(async () => {
    if (playing || !canPlayRef.current) return
    canPlayRef.current = false
    setPlaying(true)
    try {
      await speak(current.audioText)
    } catch {
    } finally {
      setPlaying(false)
      canPlayRef.current = true
    }
  }, [current, playing])

  const handleSelect = (tone: number) => {
    if (selected !== null) return
    setSelected(tone)
    if (tone === current.correctTone) {
      setScore((s) => s + 1)
      setFeedback('correct')
    } else {
      setFeedback('wrong')
    }
  }

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true)
      onComplete?.(score, questions.length)
    } else {
      setCurrentIdx((i) => i + 1)
      setSelected(null)
      setFeedback(null)
    }
  }

  if (finished) {
    return (
      <div className="text-center py-8">
        <p className="font-['Inter'] text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
          Quiz Complete!
        </p>
        <p className="font-['Inter'] text-4xl font-bold text-vermillion mb-2">
          {score}/{questions.length}
        </p>
        <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
          {score === questions.length
            ? 'Perfect score!'
            : score >= 7
              ? 'Great job!'
              : 'Keep practicing!'}
        </p>
        <button
          onClick={() => {
            setCurrentIdx(0)
            setSelected(null)
            setScore(0)
            setFinished(false)
            setFeedback(null)
          }}
          className="mt-4 px-4 py-2 rounded-lg font-['Inter'] text-sm font-medium bg-vermillion text-white hover:bg-vermillion/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="py-4">
      <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-4 text-center">
        Question {currentIdx + 1} of {questions.length}
      </p>

      <div className="flex flex-col items-center gap-4 mb-6">
        <p className="font-['Noto_Sans_SC'] text-sm text-slate-400 dark:text-slate-500">
          Listen to the syllable and identify the tone:
        </p>
        <button
          onClick={playAudio}
          disabled={playing}
          className="w-16 h-16 rounded-full bg-vermillion text-white text-2xl flex items-center justify-center hover:bg-vermillion/90 transition-colors disabled:opacity-50 shadow-lg"
        >
          {playing ? '...' : '▶'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        {current.options.map((tone) => {
          const isSelected = selected === tone
          const isCorrect = tone === current.correctTone
          let btnClass = 'border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
          if (feedback && isSelected) {
            btnClass = isCorrect
              ? 'border-jade bg-jade/10 text-jade'
              : 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600'
          }
          if (feedback && isCorrect && !isSelected) {
            btnClass = 'border-jade bg-jade/10 text-jade'
          }
          return (
            <button
              key={tone}
              onClick={() => handleSelect(tone)}
              disabled={selected !== null}
              className={`px-4 py-3 rounded-lg border-2 font-['Inter'] text-sm font-medium transition-all disabled:cursor-default ${btnClass}`}
            >
              {TONE_LABELS[tone]}
            </button>
          )
        })}
      </div>

      {feedback && (
        <div className="text-center mt-4">
          <p
            className={`font-['Inter'] text-sm font-medium mb-3 ${
              feedback === 'correct' ? 'text-jade' : 'text-red-500'
            }`}
          >
            {feedback === 'correct' ? '✓ Correct!' : `✗ The answer was: ${TONE_LABELS[current.correctTone]}`}
          </p>
          <button
            onClick={handleNext}
            className="px-6 py-2 rounded-lg font-['Inter'] text-sm font-medium bg-vermillion text-white hover:bg-vermillion/90 transition-colors"
          >
            {currentIdx + 1 >= questions.length ? 'See Results' : 'Next'}
          </button>
        </div>
      )}
    </div>
  )
}
