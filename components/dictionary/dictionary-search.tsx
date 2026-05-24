'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { DictionaryEntry } from '@/components/dictionary/dictionary-entry'
import { useDictionary } from '@/contexts/dictionary-context'
import type { CedictEntry } from '@/types/dictionary'

const DEBOUNCE_MS = 150

interface DictionarySearchProps {
  onAddToDeck?: (entry: CedictEntry) => void
}

export function DictionarySearch({ onAddToDeck }: DictionarySearchProps) {
  const { isLoaded, isLoading, error, load, search } = useDictionary()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<CedictEntry[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loadedOnFirstSearch, setLoadedOnFirstSearch] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!isLoaded && !isLoading && !error && query.trim().length > 0 && !loadedOnFirstSearch) {
      setLoadedOnFirstSearch(true)
      load()
    }
  }, [query, isLoaded, isLoading, error, load, loadedOnFirstSearch])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      setHasSearched(false)
      return
    }

    if (!isLoaded) return

    debounceRef.current = setTimeout(() => {
      const matches = search(trimmed)
      setResults(matches)
      setHasSearched(true)
    }, DEBOUNCE_MS)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query, isLoaded, search])

  const handleRetry = useCallback(() => {
    load()
  }, [load])

  const handleChange = (value: string) => {
    setQuery(value)
  }

  const showLoading = isLoading
  const showLoadError = error && !isLoaded

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search by Chinese, pinyin, or English..."
          maxLength={200}
          className="
            w-full pl-10 pr-4 py-3 rounded-xl
            border border-amber-200 dark:border-slate-700
            bg-white dark:bg-slate-800
            text-slate-900 dark:text-slate-100
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            font-['Inter'] text-base
            focus:outline-2 focus:outline-amber-500 focus:border-transparent
            transition-colors
          "
          role="searchbox"
          aria-label="Search dictionary"
        />
      </div>

      {showLoading && (
        <div className="space-y-3" role="status" aria-live="polite">
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">Loading dictionary...</p>
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-amber-200 dark:border-slate-700 rounded-lg p-4 animate-pulse">
              <div className="h-6 w-24 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
              <div className="h-4 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
            </div>
          ))}
        </div>
      )}

      {showLoadError && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4 text-center" role="alert">
          <p className="font-['Inter'] text-sm text-red-600 dark:text-red-400 mb-3">
            {error || 'Dictionary data failed to load. Please restart the app.'}
          </p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 rounded-lg font-medium text-sm bg-red-500 text-white hover:bg-red-600 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {!query.trim() && !hasSearched && (
        <div className="text-center py-12">
          <p className="font-['Noto_Sans_SC'] text-3xl text-slate-300 dark:text-slate-600 mb-3">搜</p>
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">
            Search for any Chinese word
          </p>
        </div>
      )}

      {isLoaded && hasSearched && results.length === 0 && query.trim() && (
        <div className="text-center py-12">
          <p className="font-['Noto_Sans_SC'] text-3xl text-slate-300 dark:text-slate-600 mb-3">?</p>
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">
            No results for &ldquo;{query.trim()}&rdquo;. Try a different spelling or keyword.
          </p>
        </div>
      )}

      {isLoaded && results.length > 0 && (
        <div className="space-y-2" role="list" aria-label="Dictionary search results">
          {results.map((entry) => (
            <div key={`${entry.simplified}-${entry.pinyin}`} role="listitem">
              <DictionaryEntry entry={entry} onAddToDeck={onAddToDeck} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
