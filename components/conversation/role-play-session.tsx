'use client'

import { useEffect, useRef, useState } from 'react'
import { Volume2, ChevronLeft } from 'lucide-react'
import type { ConversationScenario, DialogueLine } from '@/types'
import { speak } from '@/lib/utils/audio'
import type { RolePlayRating } from '@/hooks/use-role-play'

interface RolePlaySessionProps {
  scenario: ConversationScenario
  selectedRole: string | null
  userLines: DialogueLine[]
  partnerLines: DialogueLine[]
  currentIndex: number
  revealed: boolean
  score: { perfect: number; good: number; missed: number } | null
  xpEarned: number | null
  isComplete: boolean
  loading: boolean
  error: string | null
  onSelectRole: (role: string) => void
  onReveal: () => void
  onRate: (rating: RolePlayRating) => void
  onStartOver: () => void
  onBack: () => void
}

export function RolePlaySession({
  scenario,
  selectedRole,
  userLines,
  partnerLines,
  currentIndex,
  revealed,
  score,
  xpEarned,
  isComplete,
  loading,
  error,
  onSelectRole,
  onReveal,
  onRate,
  onStartOver,
  onBack,
}: RolePlaySessionProps) {
  if (!selectedRole) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button
          onClick={onBack}
          className="font-sans text-sm text-primary hover:underline mb-4 inline-block inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center py-12">
          <h1 className="font-cn text-2xl font-bold text-text mb-2">
            {scenario.title}
          </h1>
          <p className="font-sans text-sm text-text-muted mb-8">
            Choose your role to start practicing
          </p>
          <div className="flex flex-col gap-4 max-w-xs mx-auto">
            <button
              onClick={() => onSelectRole(scenario.speakerA)}
              className="font-sans font-semibold text-base text-white bg-primary hover:bg-primary-strong px-6 py-4 rounded-lg transition-colors"
            >
              {scenario.speakerA}
            </button>
            <button
              onClick={() => onSelectRole(scenario.speakerB)}
              className="font-sans font-semibold text-base text-white bg-jade hover:bg-jade/90 px-6 py-4 rounded-lg transition-colors"
            >
              {scenario.speakerB}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isComplete && score) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button
          onClick={onBack}
          className="font-sans text-sm text-primary hover:underline mb-4 inline-block inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Back to conversation
        </button>
        <div className="text-center py-8">
          <h1 className="font-cn text-2xl font-bold text-text mb-2">
            Role-Play Complete
          </h1>
          <p className="font-sans text-sm text-text-muted mb-8">
            {scenario.title} — You played <strong>{selectedRole}</strong>
          </p>
          <div className="flex justify-center gap-8 mb-8">
            <div className="text-center">
              <div className="font-sans text-3xl font-bold text-jade">{score.perfect}</div>
              <div className="font-sans text-xs text-text-muted mt-1">Perfect</div>
            </div>
            <div className="text-center">
              <div className="font-sans text-3xl font-bold text-warning">{score.good}</div>
              <div className="font-sans text-xs text-text-muted mt-1">Good</div>
            </div>
            <div className="text-center">
              <div className="font-sans text-3xl font-bold text-danger">{score.missed}</div>
              <div className="font-sans text-xs text-text-muted mt-1">Missed</div>
            </div>
          </div>
          {xpEarned !== null && (
            <div className="font-sans text-lg text-primary font-semibold mb-8">
              +{xpEarned} XP earned!
            </div>
          )}
          <div className="flex gap-4 justify-center">
            <button
              onClick={onStartOver}
              className="font-sans text-sm font-medium text-white bg-primary hover:bg-primary-strong px-6 py-2.5 rounded-lg transition-colors"
            >
              Practice Again
            </button>
            <button
              onClick={onBack}
              className="font-sans text-sm font-medium text-text-muted bg-surface-muted hover:bg-surface px-6 py-2.5 rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    )
  }

  const currentUserLine = userLines[currentIndex]
  const partnerLinesBeforeCurrent = partnerLines.filter((_, i) => {
    const userLineIndex = scenario.dialogues.indexOf(currentUserLine)
    const partnerLineIndex = scenario.dialogues.indexOf(partnerLines[i])
    return partnerLineIndex < userLineIndex
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button
        onClick={onBack}
        className="font-sans text-sm text-primary hover:underline mb-4 inline-block inline-flex items-center gap-1"
      >
        <ChevronLeft className="w-4 h-4" /> Exit role-play
      </button>

      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-sans text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">
            Role Play
          </span>
          <span className="font-sans text-xs text-text-muted">
            You are <strong>{selectedRole}</strong>
          </span>
        </div>
        <div className="bg-surface-muted h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300 ease-out"
            style={{ width: `${userLines.length > 0 ? ((currentIndex + (isComplete ? 1 : 0)) / userLines.length) * 100 : 0}%` }}
          />
        </div>
        <div className="font-sans text-xs text-text-muted text-right mt-1">
          Line {currentIndex + 1} of {userLines.length}
        </div>
      </div>

      <div className="space-y-2 mb-6">
        {partnerLinesBeforeCurrent.map((line, i) => (
          <PartnerLine key={i} line={line} />
        ))}
        {currentUserLine && (
          <div className="flex flex-col items-end">
            <span className="font-sans text-xs font-semibold text-text-muted mb-1">
              Your turn ({selectedRole})
            </span>
            {revealed ? (
              <div className="bg-warning-soft rounded-lg px-3 py-2 max-w-[75%] ring-1 ring-warning">
                <p className="font-cn text-base text-text">
                  {currentUserLine.chinese}
                </p>
                <p className="font-sans text-xs text-text-muted mt-0.5">
                  {currentUserLine.pinyin}
                </p>
                <p className="font-sans text-xs text-text-muted mt-0.5">
                  {currentUserLine.english}
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => onRate('perfect')}
                    className="flex-1 font-sans text-xs font-semibold text-white bg-jade hover:bg-jade/90 px-3 py-1.5 rounded transition-colors"
                  >
                    Perfect
                  </button>
                  <button
                    onClick={() => onRate('good')}
                    className="flex-1 font-sans text-xs font-semibold text-white bg-warning hover:opacity-90 px-3 py-1.5 rounded transition-colors"
                  >
                    Good
                  </button>
                  <button
                    onClick={() => onRate('missed')}
                    className="flex-1 font-sans text-xs font-semibold text-white bg-danger hover:opacity-90 px-3 py-1.5 rounded transition-colors"
                  >
                    Missed
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={onReveal}
                className="bg-surface-muted rounded-lg px-6 py-4 max-w-[75%] hover:bg-surface transition-colors border-2 border-dashed border-border"
              >
                <p className="font-sans text-sm text-text-muted">
                  Tap to reveal answer
                </p>
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="bg-danger-soft border border-danger rounded-lg p-3 mb-4">
          <p className="font-sans text-xs text-danger">{error}</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-4">
          <p className="font-sans text-sm text-text-muted">Saving results...</p>
        </div>
      )}
    </div>
  )
}

function PartnerLine({ line }: { line: DialogueLine }) {
  const spokenRef = useRef(false)
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (!spokenRef.current) {
      spokenRef.current = true
      setSpeaking(true)
      speak(line.chinese, 'zh-CN').finally(() => { 
        if (!cancelled) setSpeaking(false) 
      })
    }
    return () => { cancelled = true }
  }, [line.chinese])

  return (
    <div className="flex flex-col items-start">
      <span className="font-sans text-xs font-semibold text-text-muted mb-1">
        {line.speaker}
      </span>
      <div className="bg-surface rounded-lg px-3 py-2 max-w-[75%]">
        <p className="font-cn text-base text-text">
          {line.chinese}
        </p>
        <p className="font-sans text-xs text-text-muted mt-0.5">
          {line.pinyin}
        </p>
        <p className="font-sans text-xs text-text-muted mt-0.5">
          {line.english}
        </p>
      </div>
      {speaking && (
        <span className="text-primary text-xs animate-pulse mt-1"><Volume2 className="w-4 h-4" /></span>
      )}
    </div>
  )
}
