'use client'

import { useState } from 'react'
import type { GrammarExample } from '@/types'
import { ToneIndicator } from '@/components/ui/tone-indicator'
import { LookupWord } from '@/components/dictionary/lookup-word'

const ROLE_STYLES: Record<string, string> = {
  subject: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  verb: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  object: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  modifier: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  particle: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  other: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
}

interface WordBreakdownProps {
  example: GrammarExample
  patternName?: string
}

function getPatternChars(patternName: string): string[] {
  const match = patternName.match(/^([^(]+)/)
  const chars = match ? match[1].trim() : patternName
  return chars.replace(/\.\.\./g, '').split('').filter((c) => c.trim())
}

export function WordBreakdown({ example, patternName }: WordBreakdownProps) {
  const [expanded, setExpanded] = useState(false)
  const patternChars = patternName ? getPatternChars(patternName) : []
  const hasPattern = patternChars.length > 0 && patternChars.every((c) => example.sentence.includes(c))

  return (
    <div className="border border-amber-200 dark:border-slate-700 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 hover:bg-amber-50 dark:hover:bg-slate-800/50 transition-colors"
        aria-expanded={expanded}
        aria-label={`Example: ${example.sentence}. Click to ${expanded ? 'hide' : 'show'} breakdown.`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-['Noto_Sans_SC'] text-xl text-slate-900 dark:text-slate-100">
              {example.sentence}
            </p>
            <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mt-1">
              {example.pinyin}
            </p>
            <p className="font-['Inter'] text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {example.translation}
            </p>
          </div>
          <span className={`text-xs text-slate-400 mt-1 transition-transform ${expanded ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </div>
        {hasPattern && (
          <span className="inline-block mt-2 text-xs font-medium text-vermillion bg-vermillion/10 px-2 py-0.5 rounded">
            Pattern highlighted in sentence
          </span>
        )}
      </button>

      {expanded && (
        <div className="border-t border-amber-200 dark:border-slate-700 divide-y divide-amber-100 dark:divide-slate-700/50">
          {example.breakdown.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              <div className="flex-1 min-w-0">
                <p className="font-['Noto_Sans_SC'] text-base text-slate-900 dark:text-slate-100">
                  {hasPattern && patternChars.some(c => item.word.includes(c)) ? (
                    <LookupWord word={item.word}>
                      <span className="text-vermillion font-bold">{item.word}</span>
                    </LookupWord>
                  ) : (
                    <LookupWord word={item.word}>{item.word}</LookupWord>
                  )}
                </p>
                <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400">
                  <ToneIndicator pinyin={item.pinyin} />
                </p>
              </div>
              <p className="font-['Inter'] text-sm text-slate-600 dark:text-slate-300 flex-1 text-center">
                {item.translation}
              </p>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${ROLE_STYLES[item.role] || ROLE_STYLES.other}`}>
                {item.role}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
