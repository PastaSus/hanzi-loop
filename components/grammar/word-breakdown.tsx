'use client'

import { useState } from 'react'
import type { GrammarExample } from '@/types'
import { ToneIndicator } from '@/components/ui/tone-indicator'
import { LookupWord } from '@/components/dictionary/lookup-word'

const ROLE_STYLES: Record<string, string> = {
  subject: 'bg-info/10 text-info',
  verb: 'bg-success-soft text-success',
  object: 'bg-cat-grammar/10 text-cat-grammar',
  modifier: 'bg-warning-soft text-warning',
  particle: 'bg-surface-muted text-text-muted',
  other: 'bg-surface-muted text-text-muted',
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
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 hover:bg-warning-soft transition-colors"
        aria-expanded={expanded}
        aria-label={`Example: ${example.sentence}. Click to ${expanded ? 'hide' : 'show'} breakdown.`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="font-cn text-xl text-text">
              {example.sentence}
            </p>
            <p className="font-sans text-sm text-text-muted mt-1">
              {example.pinyin}
            </p>
            <p className="font-sans text-sm text-text-muted mt-0.5">
              {example.translation}
            </p>
          </div>
          <span className={`text-xs text-text-muted mt-1 transition-transform ${expanded ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </div>
        {hasPattern && (
          <span className="inline-block mt-2 text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">
            Pattern highlighted in sentence
          </span>
        )}
      </button>

      {expanded && (
        <div className="border-t border-border divide-y divide-border">
          {example.breakdown.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              <div className="flex-1 min-w-0">
                <p className="font-cn text-base text-text">
                  {hasPattern && patternChars.some(c => item.word.includes(c)) ? (
                    <LookupWord word={item.word}>
                      <span className="text-primary font-bold">{item.word}</span>
                    </LookupWord>
                  ) : (
                    <LookupWord word={item.word}>{item.word}</LookupWord>
                  )}
                </p>
                <p className="font-sans text-xs text-text-muted">
                  <ToneIndicator pinyin={item.pinyin} />
                </p>
              </div>
              <p className="font-sans text-sm text-text-muted flex-1 text-center">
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
