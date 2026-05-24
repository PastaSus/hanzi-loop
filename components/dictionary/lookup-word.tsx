'use client'

import { useCallback } from 'react'
import { useDictionary } from '@/contexts/dictionary-context'
import { lookupExact } from '@/lib/dictionary/cedict'
import { isCedictLoaded } from '@/lib/dictionary/cedict'

interface LookupWordProps {
  word: string
  children?: React.ReactNode
  className?: string
}

export function LookupWord({ word, children, className = '' }: LookupWordProps) {
  const { load, showLookup } = useDictionary()

  const handleClick = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation()
    const target = e.currentTarget
    if (!isCedictLoaded()) {
      await load()
    }
    const entry = lookupExact(word)
    if (!entry) return
    const rect = (target as HTMLElement).getBoundingClientRect()
    showLookup(entry, rect)
  }, [word, load, showLookup])

  return (
    <span
      onClick={handleClick}
      className={`cursor-pointer hover:text-vermillion hover:underline transition-colors ${className}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick(e as unknown as React.MouseEvent)
        }
      }}
      aria-label={`Look up ${word} in dictionary`}
    >
      {children ?? word}
    </span>
  )
}
