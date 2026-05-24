'use client'

import { useEffect, useRef, useState } from 'react'
import { useDictionary } from '@/contexts/dictionary-context'

export function InlineLookup() {
  const { inlineLookup, hideLookup } = useDictionary()
  const popupRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

  useEffect(() => {
    if (!inlineLookup) {
      setPosition(null)
      return
    }

    const triggerRect = inlineLookup.rect
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight

    let top = triggerRect.bottom + 8
    let left = Math.min(Math.max(triggerRect.left, 8), viewportW - 250 - 8)

    if (popupRef.current) {
      const popupRect = popupRef.current.getBoundingClientRect()
      const popupHeight = popupRect.height || 200
      const popupWidth = popupRect.width || 250

      const spaceBelow = viewportH - triggerRect.bottom
      const spaceAbove = triggerRect.top

      if (spaceBelow < popupHeight + 8 && spaceAbove >= spaceBelow) {
        top = triggerRect.top - popupHeight - 8
      }

      left = Math.min(Math.max(triggerRect.left, 8), viewportW - popupWidth - 8)
    }

    setPosition({ top, left })
  }, [inlineLookup])

  useEffect(() => {
    if (!inlineLookup) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideLookup()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [inlineLookup, hideLookup])

  if (!inlineLookup) return null

  const { entry } = inlineLookup
  const hskLabel = entry.hskLevel ? `HSK ${entry.hskLevel}` : 'Unlisted'
  const hskColor = entry.hskLevel
    ? 'bg-vermillion/10 text-vermillion'
    : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'

  return (
    <div
      className="fixed inset-0 z-50"
      onClick={hideLookup}
      role="presentation"
    >
      <div
        ref={popupRef}
        className="
          absolute animate-fade-in
          bg-white dark:bg-slate-800
          rounded-xl shadow-2xl
          border border-amber-200 dark:border-slate-700
          p-5 min-w-[200px] max-w-[280px]
        "
        style={{ top: position?.top ?? inlineLookup.rect.bottom + 8, left: position?.left ?? inlineLookup.rect.left }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`Dictionary lookup: ${entry.simplified}`}
      >
        <button
          onClick={hideLookup}
          className="absolute top-2 right-2 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Close lookup"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="space-y-2 pr-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100">
              {entry.simplified}
            </span>
            {entry.traditional && entry.traditional !== entry.simplified && (
              <span className="font-['Noto_Sans_SC'] text-lg text-slate-400 dark:text-slate-500">
                {entry.traditional}
              </span>
            )}
          </div>
          <p className="font-['Inter'] text-sm text-slate-600 dark:text-slate-300">
            {entry.pinyinNumeric || entry.pinyin}
          </p>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
            {entry.definition}
          </p>
          <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded ${hskColor}`}>
            {hskLabel}
          </span>
        </div>
      </div>
    </div>
  )
}
