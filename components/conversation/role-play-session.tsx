'use client'

import { useEffect, useRef, useState } from 'react'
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
          className="font-['Inter'] text-sm text-vermillion hover:underline mb-4 inline-block"
        >
          ← Back
        </button>
        <div className="text-center py-12">
          <h1 className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            {scenario.title}
          </h1>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-8">
            Choose your role to start practicing
          </p>
          <div className="flex flex-col gap-4 max-w-xs mx-auto">
            <button
              onClick={() => onSelectRole(scenario.speakerA)}
              className="font-['Inter'] font-semibold text-base text-white bg-vermillion hover:bg-vermillion/90 px-6 py-4 rounded-lg transition-colors"
            >
              {scenario.speakerA}
            </button>
            <button
              onClick={() => onSelectRole(scenario.speakerB)}
              className="font-['Inter'] font-semibold text-base text-white bg-jade hover:bg-jade/90 px-6 py-4 rounded-lg transition-colors"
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
          className="font-['Inter'] text-sm text-vermillion hover:underline mb-4 inline-block"
        >
          ← Back to conversation
        </button>
        <div className="text-center py-8">
          <h1 className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Role-Play Complete
          </h1>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-8">
            {scenario.title} — You played <strong>{selectedRole}</strong>
          </p>
          <div className="flex justify-center gap-8 mb-8">
            <div className="text-center">
              <div className="font-['Inter'] text-3xl font-bold text-jade">{score.perfect}</div>
              <div className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">Perfect</div>
            </div>
            <div className="text-center">
              <div className="font-['Inter'] text-3xl font-bold text-amber-500">{score.good}</div>
              <div className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">Good</div>
            </div>
            <div className="text-center">
              <div className="font-['Inter'] text-3xl font-bold text-red-500">{score.missed}</div>
              <div className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-1">Missed</div>
            </div>
          </div>
          {xpEarned !== null && (
            <div className="font-['Inter'] text-lg text-vermillion font-semibold mb-8">
              +{xpEarned} XP earned!
            </div>
          )}
          <div className="flex gap-4 justify-center">
            <button
              onClick={onStartOver}
              className="font-['Inter'] text-sm font-medium text-white bg-vermillion hover:bg-vermillion/90 px-6 py-2.5 rounded-lg transition-colors"
            >
              Practice Again
            </button>
            <button
              onClick={onBack}
              className="font-['Inter'] text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-6 py-2.5 rounded-lg transition-colors"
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
        className="font-['Inter'] text-sm text-vermillion hover:underline mb-4 inline-block"
      >
        ← Exit role-play
      </button>

      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-['Inter'] text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
            Role Play
          </span>
          <span className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400">
            You are <strong>{selectedRole}</strong>
          </span>
        </div>
        <div className="bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-500 to-red-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${userLines.length > 0 ? ((currentIndex + (isComplete ? 1 : 0)) / userLines.length) * 100 : 0}%` }}
          />
        </div>
        <div className="font-['Inter'] text-xs text-slate-400 dark:text-slate-500 text-right mt-1">
          Line {currentIndex + 1} of {userLines.length}
        </div>
      </div>

      <div className="space-y-2 mb-6">
        {partnerLinesBeforeCurrent.map((line, i) => (
          <PartnerLine key={i} line={line} />
        ))}
        {currentUserLine && (
          <div className="flex flex-col items-end">
            <span className="font-['Inter'] text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Your turn ({selectedRole})
            </span>
            {revealed ? (
              <div className="bg-amber-50 dark:bg-slate-800 rounded-lg px-3 py-2 max-w-[75%] ring-1 ring-amber-300 dark:ring-amber-700">
                <p className="font-['Noto_Sans_SC'] text-base text-slate-900 dark:text-slate-100">
                  {currentUserLine.chinese}
                </p>
                <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {currentUserLine.pinyin}
                </p>
                <p className="font-['Inter'] text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {currentUserLine.english}
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => onRate('perfect')}
                    className="flex-1 font-['Inter'] text-xs font-semibold text-white bg-jade hover:bg-jade/90 px-3 py-1.5 rounded transition-colors"
                  >
                    Perfect
                  </button>
                  <button
                    onClick={() => onRate('good')}
                    className="flex-1 font-['Inter'] text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3 py-1.5 rounded transition-colors"
                  >
                    Good
                  </button>
                  <button
                    onClick={() => onRate('missed')}
                    className="flex-1 font-['Inter'] text-xs font-semibold text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded transition-colors"
                  >
                    Missed
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={onReveal}
                className="bg-slate-100 dark:bg-slate-700 rounded-lg px-6 py-4 max-w-[75%] hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors border-2 border-dashed border-slate-300 dark:border-slate-600"
              >
                <p className="font-['Inter'] text-sm text-slate-400 dark:text-slate-500">
                  Tap to reveal answer
                </p>
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-4">
          <p className="font-['Inter'] text-xs text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-4">
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">Saving results...</p>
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
      <span className="font-['Inter'] text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
        {line.speaker}
      </span>
      <div className="bg-white dark:bg-slate-700 rounded-lg px-3 py-2 max-w-[75%]">
        <p className="font-['Noto_Sans_SC'] text-base text-slate-900 dark:text-slate-100">
          {line.chinese}
        </p>
        <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {line.pinyin}
        </p>
        <p className="font-['Inter'] text-xs text-slate-600 dark:text-slate-300 mt-0.5">
          {line.english}
        </p>
      </div>
      {speaking && (
        <span className="text-vermillion text-xs animate-pulse mt-1">🔊</span>
      )}
    </div>
  )
}
