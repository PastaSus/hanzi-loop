'use client'

import { useState, useCallback, useEffect } from 'react'
import type { ConversationScenario, DialogueLine } from '@/types'
import { speak } from '@/lib/utils/audio'
import { HSK1_DECK_DATA } from '@/lib/db/hsk1-seed'
import { pinyin } from 'pinyin-pro'

function lookupWord(word: string): { pinyin: string; definition: string } | null {
  const match = HSK1_DECK_DATA.find((c) => c.character === word)
  if (match) return { pinyin: match.pinyin, definition: match.definition }
  const autoPinyin = pinyin(word, { toneType: 'symbol' })
  return { pinyin: autoPinyin || word, definition: '(learned from conversation)' }
}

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
  const [wordPopup, setWordPopup] = useState<{ lineIndex: number; word: string; pinyin: string; definition: string } | null>(null)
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

  const handleWordClick = useCallback((e: React.MouseEvent, lineIndex: number, word: string) => {
    e.stopPropagation()
    const info = lookupWord(word)
    setWordPopup({
      lineIndex,
      word,
      pinyin: info?.pinyin || '',
      definition: info?.definition || '(unknown word)',
    })
  }, [])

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
        <span className="text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
          HSK {scenario.hskLevel}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {scenario.dialogues.length} exchanges
        </span>
        {isCompleted && (
          <span className="text-xs font-medium text-jade bg-jade/10 px-2 py-0.5 rounded">
            Completed
          </span>
        )}
      </div>

      <h1 className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100">
        {scenario.title}
      </h1>
      <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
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
                ${isActive ? 'bg-amber-50 dark:bg-slate-800 ring-1 ring-amber-300 dark:ring-amber-700' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}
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
                <span className="font-['Inter'] text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {line.speaker}
                </span>
                <div className={`rounded-lg px-3 py-2 ${isSpeakerA ? 'bg-white dark:bg-slate-700' : 'bg-amber-50 dark:bg-slate-700'}`}>
                  <p className="font-['Noto_Sans_SC'] text-base text-slate-900 dark:text-slate-100">
                    {splitTextIntoWords(line.chinese).map((word, wi) => {
                      if (PUNCTUATION_RE.test(word) || !CJK_RE.test(word)) {
                        return <span key={wi}>{word}</span>
                      }
                      return (
                        <span
                          key={wi}
                          onClick={(e) => handleWordClick(e, i, word)}
                          className="cursor-pointer hover:text-vermillion hover:underline transition-colors"
                        >
                          {word}
                        </span>
                      )
                    })}
                  </p>
                  <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {line.pinyin}
                  </p>
                  <p className="font-['Inter'] text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {line.english}
                  </p>
                </div>
              </div>
              <div className="flex items-center shrink-0">
                {isSpeaking ? (
                  <span className="text-vermillion text-sm animate-pulse">🔊</span>
                ) : (
                  <span className="text-slate-400 text-sm">▶</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {wordPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20"
          onClick={() => setWordPopup(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 max-w-xs mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-['Noto_Sans_SC'] text-3xl font-bold text-slate-900 dark:text-slate-100 text-center mb-2">
              {wordPopup.word}
            </p>
            <p className="font-['Inter'] text-base text-slate-600 dark:text-slate-300 text-center mb-1">
              {wordPopup.pinyin}
            </p>
            <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 text-center">
              {wordPopup.definition}
            </p>
            <button
              onClick={() => setWordPopup(null)}
              className="mt-4 w-full font-['Inter'] text-sm text-vermillion hover:underline"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {!isCompleted && !showVocabPrompt && onComplete && (
        <button
          onClick={handleComplete}
          disabled={completing}
          className="w-full font-['Inter'] font-semibold text-base text-white bg-vermillion hover:bg-vermillion/90 active:bg-vermillion/80 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-lg transition-colors"
        >
          {completing ? 'Completing...' : 'Complete Scenario'}
        </button>
      )}

      {showVocabPrompt && (
        <div className="border border-amber-200 dark:border-slate-700 rounded-lg p-4 bg-amber-50 dark:bg-slate-800">
          <p className="font-['Inter'] text-sm text-slate-700 dark:text-slate-300 mb-3">
            New vocabulary found in this conversation. Add to your review queue?
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleAddVocabulary}
              className="flex-1 font-['Inter'] text-sm font-medium text-white bg-jade hover:bg-jade/90 px-4 py-2 rounded-lg transition-colors"
            >
              Add Vocabulary
            </button>
            <button
              onClick={handleSkipVocabulary}
              className="flex-1 font-['Inter'] text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-4 py-2 rounded-lg transition-colors"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {isCompleted && !showVocabPrompt && (
        <div className="text-center font-['Inter'] text-sm text-jade font-medium py-2">
          ✓ Scenario completed
        </div>
      )}
    </div>
  )
}
