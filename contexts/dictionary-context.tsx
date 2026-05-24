'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { loadCedictIndex, isCedictLoaded, getEntryCount, findLongestMatch } from '@/lib/dictionary/cedict'
import { searchDictionary, searchByPinyin, searchByEnglish } from '@/lib/dictionary/search'
import type { CedictEntry } from '@/types/dictionary'

interface InlineLookupState {
  entry: CedictEntry
  rect: DOMRect
}

interface DictionaryContextValue {
  isLoaded: boolean
  isLoading: boolean
  error: string | null
  entryCount: number
  load: () => Promise<void>
  search: (query: string, limit?: number) => CedictEntry[]
  searchByPinyin: (pinyin: string) => CedictEntry[]
  searchByEnglish: (keyword: string) => CedictEntry[]
  inlineLookup: InlineLookupState | null
  showLookup: (entry: CedictEntry, rect: DOMRect) => void
  hideLookup: () => void
  findLongestMatch: (text: string, startIndex: number) => CedictEntry | undefined
}

const DictionaryContext = createContext<DictionaryContextValue | null>(null)

interface DictionaryProviderProps {
  children: ReactNode
}

export function DictionaryProvider({ children }: DictionaryProviderProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [inlineLookup, setInlineLookup] = useState<InlineLookupState | null>(null)

  const isLoaded = isCedictLoaded()
  const entryCount = getEntryCount()

  const load = useCallback(async () => {
    if (isCedictLoaded() || isLoading) return
    setIsLoading(true)
    setError(null)
    try {
      await loadCedictIndex()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dictionary'
      setError(message)
      console.error('Dictionary load failed:', err)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading])

  const showLookup = useCallback((entry: CedictEntry, rect: DOMRect) => {
    setInlineLookup({ entry, rect })
  }, [])

  const hideLookup = useCallback(() => {
    setInlineLookup(null)
  }, [])

  useEffect(() => {
    return () => {
      setIsLoading(false)
      setError(null)
    }
  }, [])

  const value: DictionaryContextValue = {
    isLoaded,
    isLoading,
    error,
    entryCount,
    load,
    search: searchDictionary,
    searchByPinyin,
    searchByEnglish,
    inlineLookup,
    showLookup,
    hideLookup,
    findLongestMatch,
  }

  return (
    <DictionaryContext.Provider value={value}>
      {children}
    </DictionaryContext.Provider>
  )
}

export function useDictionary(): DictionaryContextValue {
  const context = useContext(DictionaryContext)
  if (!context) {
    throw new Error('useDictionary must be used within a DictionaryProvider')
  }
  return context
}
