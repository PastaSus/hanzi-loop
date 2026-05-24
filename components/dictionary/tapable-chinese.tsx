'use client'

import { useRef, useCallback } from 'react'
import { useDictionary } from '@/contexts/dictionary-context'
import { findLongestMatch } from '@/lib/dictionary/cedict'

interface TapableChineseProps {
  text: string
  className?: string
  children?: React.ReactNode
}

export function TapableChinese({ text, className = '', children }: TapableChineseProps) {
  const { isLoaded, load, showLookup, hideLookup } = useDictionary()
  const loadAttempted = useRef(false)

  const handleTap = useCallback(async (e: React.MouseEvent) => {
    if (!text) return

    if (!isLoaded && !loadAttempted.current) {
      loadAttempted.current = true
      await load()
    }

    if (!isLoaded) return

    const range = document.caretRangeFromPoint?.(e.clientX, e.clientY)
    if (!range) return

    const textNode = range.startContainer
    const offset = range.startOffset

    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return

    const fullText = textNode.textContent || ''
    let tapIndex = offset

    const nodeIndex = Array.from(textNode.parentElement?.childNodes || []).indexOf(textNode as ChildNode)
    if (nodeIndex > 0) {
      let precedingLength = 0
      const nodes = textNode.parentElement?.childNodes || []
      for (let i = 0; i < nodeIndex; i++) {
        precedingLength += nodes[i].textContent?.length || 0
      }
      tapIndex = precedingLength + offset
    }

    if (tapIndex < 0 || tapIndex >= fullText.length) return

    const entry = findLongestMatch(fullText, tapIndex)
    if (!entry) return

    const rect = (e.target as HTMLElement).getBoundingClientRect()
    showLookup(entry, rect)
  }, [isLoaded, load, showLookup, text])

  return (
    <span onClick={handleTap} className={`cursor-pointer hover:text-vermillion transition-colors ${className}`}>
      {children ?? text}
    </span>
  )
}
