'use client'

import { useState, useCallback, useEffect } from 'react'
import { Check, Volume2, Play } from 'lucide-react'
import type { ConversationScenario, DialogueLine } from '@/types'
import { speak } from '@/lib/utils/audio'
import { HSK1_DECK_DATA } from '@/lib/db/hsk1-seed'
import { LookupWord } from '@/components/dictionary/lookup-word'

const PUNCTUATION_RE = /[？！。，、·：；—…「」『』《》（）【】"'（）]/u
const CJK_RE = /[\u4e00-\u9fff]/u

function splitTextIntoWords(text: string): string[] {
  const words: string[] = []
  let remaining = text
  const sorted = [...HSK1_DECK_DATA].sort((a, b) => b.character.length - a.character.length)
  while (remaining.length > 0) {
    let matched = false
    for (const entry of sorted) {
      if (remaining.startsWith(entry.character)) {
        words.push(entry.character)
        remaining = remaining.slice(entry.character.length)
        matched = true
        break
      }
    }
    if (!matched) {
      words.push(remaining[0])
      remaining = remaining.slice(1)
    }
  }
  return words
}

interface DialoguePlayerProps {
  scenario: ConversationScenario
  isCompleted?: boolean
  onComplete?: () => void
  onAddVocabulary?: (words: string[]) => void
}

export function DialoguePlayer({ scenario, isCompleted = false, onComplete, onAddVocabulary }: DialoguePlayerProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null)
  const [showVocabPrompt, setShowVocabPrompt] = useState(false)
  const [completing, setCompleting] = useState(false)

  const playAudio = useCallback(async (line: DialogueLine, index: number) => {
    setSpeakingIndex(index)
    try {
      await speak(line.chinese, 'zh-CN')
    } catch {
    } finally {
      setSpeakingIndex((current) => current === index ? null : current)
    }
  }, [])

  useEffect(() => {
    if (scenario.dialogues.length > 0) {
      playAudio(scenario.dialogues[0], 0)
    }
  }, [playAudio, scenario])

  const handleLineClick = useCallback((line: DialogueLine, index: number) => {
    setActiveIndex(index)
    playAudio(line, index)
  }, [playAudio])

  const handleComplete = useCallback(async () => {
    if (completing) return
    setCompleting(true)
    try {
      await onComplete?.()
    } catch {
    }
    setShowVocabPrompt(true)
    setCompleting(false)
  }, [onComplete, completing])

  const handleAddVocabulary = useCallback(() => {
    const allText = scenario.dialogues.map((l) => l.chinese).join('')
    const found = new Set<string>()
    const sorted = [...HSK1_DECK_DATA].sort((a, b) => b.character.length - a.character.length)
    for (const entry of sorted) {
      if (allText.includes(entry.character)) {
        found.add(entry.character)
      }
    }
    onAddVocabulary?.(Array.from(found))
    setShowVocabPrompt(false)
  }, [scenario.dialogues, onAddVocabulary])

  const handleSkipVocabulary = useCallback(() => {
    setShowVocabPrompt(false)
  }, [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">
          HSK {scenario.hskLevel}
        </span>
        <span className="text-xs text-text-muted">
          {scenario.dialogues.length} exchanges
        </span>
        {isCompleted && (
          <span className="text-xs font-medium text-jade bg-jade/10 px-2 py-0.5 rounded">
            Completed
          </span>
        )}
      </div>

      <h1 className="font-cn text-2xl font-bold text-text">
        {scenario.title}
      </h1>
      <p className="font-sans text-sm text-text-muted">
        {scenario.description}
      </p>

      <div className="space-y-2">
        {scenario.dialogues.map((line, i) => {
          const isSpeakerA = line.speaker === scenario.speakerA
          const isActive = activeIndex === i
          const isSpeaking = speakingIndex === i

          return (
            <div
              key={i}
              onClick={() => handleLineClick(line, i)}
              className={`
                flex gap-3 p-3 rounded-lg cursor-pointer transition-all
                ${isSpeakerA ? 'flex-row' : 'flex-row-reverse'}
                ${isActive ? 'bg-warning-soft ring-1 ring-warning' : 'hover:bg-surface-muted'}
              `}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleLineClick(line, i)
                }
              }}
              aria-label={`${line.speaker}: ${line.chinese}`}
            >
              <div className={`flex flex-col max-w-[75%] ${isSpeakerA ? 'items-start' : 'items-end'}`}>
                <span className="font-sans text-xs font-semibold text-text-muted mb-1">
                  {line.speaker}
                </span>
                <div className={`rounded-lg px-3 py-2 ${isSpeakerA ? 'bg-surface' : 'bg-warning-soft'}`}>
                  <p className="font-cn text-base text-text">
                    {splitTextIntoWords(line.chinese).map((word, wi) => {
                      if (PUNCTUATION_RE.test(word) || !CJK_RE.test(word)) {
                        return <span key={wi}>{word}</span>
                      }
                      return (
                        <LookupWord key={wi} word={word}>
                          {word}
                        </LookupWord>
                      )
                    })}
                  </p>
                  <p className="font-sans text-xs text-text-muted mt-0.5">
                    {line.pinyin}
                  </p>
                  <p className="font-sans text-xs text-text-muted mt-0.5">
                    {line.english}
                  </p>
                </div>
              </div>
              <div className="flex items-center shrink-0">
                {isSpeaking ? (
                  <span className="text-primary text-sm animate-pulse"><Volume2 className="w-4 h-4" /></span>
                ) : (
                  <span className="text-text-muted text-sm"><Play className="w-4 h-4" /></span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {!isCompleted && !showVocabPrompt && onComplete && (
        <button
          onClick={handleComplete}
          disabled={completing}
          className="w-full font-sans font-semibold text-base text-white bg-primary hover:bg-primary-strong active:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-lg transition-colors"
        >
          {completing ? 'Completing...' : 'Complete Scenario'}
        </button>
      )}

      {showVocabPrompt && (
        <div className="border border-border rounded-lg p-4 bg-warning-soft">
          <p className="font-sans text-sm text-text-muted mb-3">
            New vocabulary found in this conversation. Add to your review queue?
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleAddVocabulary}
              className="flex-1 font-sans text-sm font-medium text-white bg-jade hover:bg-jade/90 px-4 py-2 rounded-lg transition-colors"
            >
              Add Vocabulary
            </button>
            <button
              onClick={handleSkipVocabulary}
              className="flex-1 font-sans text-sm font-medium text-text-muted bg-surface-muted hover:bg-surface px-4 py-2 rounded-lg transition-colors"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {isCompleted && !showVocabPrompt && (
        <div className="text-center font-sans text-sm text-jade font-medium py-2">
          <Check className="w-3.5 h-3.5 inline-block" /> Scenario completed
        </div>
      )}
    </div>
  )
}
