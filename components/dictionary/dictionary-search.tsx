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
          <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            border border-border
            bg-surface
            text-text
            placeholder:text-text-muted
            font-sans text-base
            focus:outline-2 focus:outline-warning focus:border-transparent
            transition-colors
          "
          role="searchbox"
          aria-label="Search dictionary"
        />
      </div>

      {showLoading && (
        <div className="space-y-3" role="status" aria-live="polite">
          <p className="font-sans text-sm text-text-muted">Loading dictionary...</p>
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-border rounded-lg p-4 animate-pulse">
              <div className="h-6 w-24 bg-surface-muted rounded mb-2" />
              <div className="h-4 w-32 bg-surface-muted rounded mb-2" />
              <div className="h-4 w-48 bg-surface-muted rounded" />
            </div>
          ))}
        </div>
      )}

      {showLoadError && (
        <div className="bg-danger-soft border border-danger rounded-lg p-4 text-center" role="alert">
          <p className="font-sans text-sm text-danger mb-3">
            {error || 'Dictionary data failed to load. Please restart the app.'}
          </p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 rounded-lg font-medium text-sm bg-danger text-white hover:opacity-90 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {!query.trim() && !hasSearched && (
        <div className="text-center py-12">
          <p className="font-cn text-3xl text-text-muted mb-3">搜</p>
          <p className="font-sans text-text-muted">
            Search for any Chinese word
          </p>
        </div>
      )}

      {isLoaded && hasSearched && results.length === 0 && query.trim() && (
        <div className="text-center py-12">
          <p className="font-cn text-3xl text-text-muted mb-3">?</p>
          <p className="font-sans text-text-muted">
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
