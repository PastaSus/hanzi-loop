'use client'

import { useState, useCallback, useRef } from 'react'
import { Check, X, Play, Loader2 } from 'lucide-react'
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
  1: 'bg-tone-1/10 text-tone-1 border-tone-1/40',
  2: 'bg-tone-2/10 text-tone-2 border-tone-2/40',
  3: 'bg-tone-3/10 text-tone-3 border-tone-3/40',
  4: 'bg-tone-4/10 text-tone-4 border-tone-4/40',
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
        <p className="font-sans text-lg font-bold text-text mb-2">
          Quiz Complete!
        </p>
        <p className="font-sans text-4xl font-bold text-primary mb-2">
          {score}/{questions.length}
        </p>
        <p className="font-sans text-sm text-text-muted">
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
          className="mt-4 px-4 py-2 rounded-lg font-sans text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="py-4">
      <p className="font-sans text-sm text-text-muted mb-4 text-center">
        Question {currentIdx + 1} of {questions.length}
      </p>

      <div className="flex flex-col items-center gap-4 mb-6">
        <p className="font-cn text-sm text-text-muted">
          Listen to the syllable and identify the tone:
        </p>
        <button
          onClick={playAudio}
          disabled={playing}
          className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-lg"
        >
          {playing ? <Loader2 className="w-7 h-7 animate-spin" /> : <Play className="w-7 h-7" />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        {current.options.map((tone) => {
          const isSelected = selected === tone
          const isCorrect = tone === current.correctTone
          let btnClass = 'border-border hover:bg-surface-muted'
          if (feedback && isSelected) {
            btnClass = isCorrect
              ? 'border-jade bg-jade/10 text-jade'
              : 'border-danger bg-danger-soft text-danger'
          }
          if (feedback && isCorrect && !isSelected) {
            btnClass = 'border-jade bg-jade/10 text-jade'
          }
          return (
            <button
              key={tone}
              onClick={() => handleSelect(tone)}
              disabled={selected !== null}
              className={`px-4 py-3 rounded-lg border-2 font-sans text-sm font-medium transition-all disabled:cursor-default ${btnClass}`}
            >
              {TONE_LABELS[tone]}
            </button>
          )
        })}
      </div>

      {feedback && (
        <div className="text-center mt-4">
          <p
            className={`font-sans text-sm font-medium mb-3 ${
              feedback === 'correct' ? 'text-jade' : 'text-danger'
            }`}
          >
            {feedback === 'correct' ? (<span><Check className="w-3.5 h-3.5 inline-block" /> Correct!</span>) : (<span><X className="w-3.5 h-3.5 inline-block" /> The answer was: {TONE_LABELS[current.correctTone]}</span>)}
          </p>
          <button
            onClick={handleNext}
            className="px-6 py-2 rounded-lg font-sans text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors"
          >
            {currentIdx + 1 >= questions.length ? 'See Results' : 'Next'}
          </button>
        </div>
      )}
    </div>
  )
}
