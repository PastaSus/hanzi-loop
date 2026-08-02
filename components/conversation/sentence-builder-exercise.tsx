'use client'

import { useRef, useState, useCallback } from 'react'
import { Check, X, MoveHorizontal } from 'lucide-react'
import type { SentenceBuilderExercise } from '@/types/sentence-builder'

interface SentenceBuilderExerciseProps {
  exercise: SentenceBuilderExercise
  answers: Record<number, string>
  onAnswer: (blankIndex: number, answer: string) => void
  exerciseNumber: number
  totalExercises: number
}

interface DragState {
  tileIndex: number
  x: number
  y: number
  startX: number
  startY: number
}

export function SentenceBuilderExerciseView({
  exercise,
  answers,
  onAnswer,
  exerciseNumber,
  totalExercises,
}: SentenceBuilderExerciseProps) {
  const [placement, setPlacement] = useState<Record<number, number | null>>(() =>
    Object.fromEntries(exercise.tiles.map((_, i) => [i, null])),
  )
  const [drag, setDrag] = useState<DragState | null>(null)
  const [feedback, setFeedback] = useState<Record<number, 'correct' | 'incorrect' | null>>({})
  const [revealed, setRevealed] = useState(false)
  const slotRefs = useRef<Record<number, HTMLButtonElement | null>>({})

  const blankByIndex = new Map(exercise.blanks.map((b) => [b.blankIndex, b]))

  const fillBlank = useCallback(
    (tileIndex: number, blankIndex: number) => {
      const word = exercise.tiles[tileIndex]
      if (!word) return
      const currentSlot = placement[tileIndex]
      const targetOccupant = Object.entries(placement).find(
        ([ti, bi]) => bi === blankIndex && Number(ti) !== tileIndex,
      )
      const next: Record<number, number | null> = { ...placement }
      if (currentSlot !== null) next[tileIndex] = null
      if (targetOccupant) next[Number(targetOccupant[0])] = null
      next[tileIndex] = blankIndex
      setPlacement(next)
      onAnswer(blankIndex, word)
    },
    [placement, exercise.tiles, onAnswer],
  )

  const removeFromBlank = useCallback(
    (blankIndex: number) => {
      const entry = Object.entries(placement).find(([, bi]) => bi === blankIndex)
      if (!entry) return
      const tileIndex = Number(entry[0])
      const next: Record<number, number | null> = { ...placement }
      next[tileIndex] = null
      setPlacement(next)
      onAnswer(blankIndex, '')
    },
    [placement, onAnswer],
  )

  const fillFirstEmptyBlank = useCallback(
    (tileIndex: number) => {
      for (const blank of exercise.blanks) {
        const filled = Object.values(placement).some((bi) => bi === blank.blankIndex)
        if (!filled) {
          fillBlank(tileIndex, blank.blankIndex)
          return
        }
      }
    },
    [exercise.blanks, placement, fillBlank],
  )

  const handleTilePointerDown = (e: React.PointerEvent, tileIndex: number) => {
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({
      tileIndex,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
    })
  }

  const handleTilePointerMove = (e: React.PointerEvent) => {
    if (!drag) return
    e.preventDefault()
    setDrag((d) => (d ? { ...d, x: e.clientX, y: e.clientY } : d))
  }

  const handleTilePointerUp = (e: React.PointerEvent) => {
    if (!drag) return
    const { tileIndex, startX, startY } = drag
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    const dragged = Math.abs(dx) > 6 || Math.abs(dy) > 6

    let targetBlank: number | null = null
    if (dragged) {
      for (const blank of exercise.blanks) {
        const el = slotRefs.current[blank.blankIndex]
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          targetBlank = blank.blankIndex
          break
        }
      }
    }

    if (targetBlank !== null) {
      fillBlank(tileIndex, targetBlank)
    } else if (!dragged) {
      fillFirstEmptyBlank(tileIndex)
    }

    setDrag(null)
  }

  const handleShowAnswer = () => {
    setRevealed(true)
    const fb: Record<number, 'correct' | 'incorrect' | null> = {}
    for (const blank of exercise.blanks) {
      const answer = answers[blank.blankIndex]
      fb[blank.blankIndex] =
        answer && answer.trim() === blank.correctAnswer.trim() ? 'correct' : 'incorrect'
    }
    setFeedback(fb)
  }

  const renderSentence = () => {
    const tokens: React.ReactNode[] = []
    const parts = exercise.displaySentence.split('____')
    parts.forEach((part, i) => {
      if (part) tokens.push(<span key={`p${i}`}>{part}</span>)
      if (i < parts.length - 1) {
        const blank = blankByIndex.get(i) ?? exercise.blanks.find((b) => b.blankIndex === i)
        const filledEntry = Object.entries(placement).find(([, bi]) => bi === i)
        const filledTile = filledEntry ? exercise.tiles[Number(filledEntry[0])] : undefined
        const fbState = revealed ? feedback[i] : null
        let cls = 'border-border'
        if (fbState === 'correct') cls = 'border-jade text-jade'
        else if (fbState === 'incorrect') cls = 'border-danger text-danger'
        tokens.push(
          <button
            key={`b${i}`}
            ref={(el) => {
              slotRefs.current[i] = el
            }}
            onClick={() => filledTile && removeFromBlank(i)}
            aria-label={`Blank ${i + 1}${filledTile ? `, contains ${filledTile}. Click to remove.` : ', empty'}`}
            className={`inline-flex items-center justify-center min-w-[72px] min-h-9 px-2 mx-1 rounded-md border-2 border-dashed font-cn text-lg font-semibold align-middle transition-colors ${
              filledTile ? 'bg-surface border-solid cursor-pointer' : 'bg-surface-muted cursor-default'
            } ${cls}`}
          >
            {revealed && !filledTile ? blank?.correctAnswer : filledTile ?? ''}
          </button>,
        )
      }
    })
    return tokens
  }

  const tilesInBank = exercise.tiles
    .map((tile, index) => ({ tile, index }))
    .filter(({ index }) => placement[index] === null)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-sans text-xs font-medium text-text-muted uppercase tracking-wide">
          Exercise {exerciseNumber} of {totalExercises}
        </span>
        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">
          {exercise.speaker}
        </span>
      </div>

      <div className="font-cn text-2xl text-text leading-relaxed text-center py-8 px-4 bg-warning-soft rounded-xl border border-border">
        {renderSentence()}
      </div>

      <div className="text-center space-y-1">
        <p className="font-cn text-sm text-text-muted">{exercise.pinyin}</p>
        <p className="font-sans text-sm text-text-muted">{exercise.english}</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center py-4">
        {tilesInBank.length === 0 ? (
          <p className="font-sans text-xs text-text-muted">All words placed — check your answer or tap a filled blank to remove it.</p>
        ) : (
          tilesInBank.map(({ tile, index }) => (
            <button
              key={index}
              onPointerDown={(e) => handleTilePointerDown(e, index)}
              onPointerMove={handleTilePointerMove}
              onPointerUp={handleTilePointerUp}
              onPointerCancel={() => setDrag(null)}
              onContextMenu={(e) => e.preventDefault()}
              className={`px-4 py-2 rounded-lg border border-border bg-surface shadow-sm text-text select-none touch-none transition-transform ${
                drag?.tileIndex === index ? 'opacity-40 scale-95' : 'hover:border-primary hover:-translate-y-0.5'
              }`}
              aria-label={`Word tile ${tile}`}
            >
              <span className="font-cn text-lg">{tile}</span>
            </button>
          ))
        )}
      </div>

      {drag && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{ left: drag.x + 8, top: drag.y + 8, transform: 'translate(-50%, -50%)' }}
        >
          <div className="px-4 py-2 rounded-lg border border-primary bg-primary text-white shadow-lg select-none">
            <span className="font-cn text-lg">
              {exercise.tiles[drag.tileIndex]}
            </span>
          </div>
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 font-sans text-xs text-text-muted">
        <MoveHorizontal className="w-3.5 h-3.5" />
        Drag a word onto a blank, or tap a word to fill the next empty blank. Tap a filled blank to remove it.
      </p>

      {!revealed && (
        <button
          onClick={handleShowAnswer}
          disabled={Object.values(answers).every((a) => !a)}
          className="w-full py-2.5 rounded-lg font-sans text-sm font-medium border border-border text-text-muted hover:bg-surface-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Check Answer
        </button>
      )}

      {revealed && (
        <div className="space-y-2">
          {exercise.blanks.map((blank) => {
            const fbState = feedback[blank.blankIndex]
            const answer = answers[blank.blankIndex]
            return (
              <div
                key={blank.blankIndex}
                className={`rounded-lg p-3 flex items-start gap-2 ${
                  fbState === 'correct'
                    ? 'bg-jade/5 border border-jade/30'
                    : 'bg-danger-soft border border-danger/30'
                }`}
              >
                {fbState === 'correct' ? (
                  <Check className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                ) : (
                  <X className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                )}
                <p className="font-sans text-sm text-text-muted">
                  <span className="font-medium text-text">Blank {blank.blankIndex + 1}:</span>{' '}
                  {fbState === 'correct'
                    ? `Correct — ${blank.correctAnswer}`
                    : `Your answer: ${answer || '—'} · Correct: ${blank.correctAnswer}`}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
