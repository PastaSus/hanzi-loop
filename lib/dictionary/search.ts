import { lookupExact, searchByPrefix, isCedictLoaded, getPinyinIndex, getEnglishIndex } from '@/lib/dictionary/cedict'
import type { CedictEntry } from '@/types/dictionary'

function normalizePinyinForSearch(query: string): string {
  return query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[0-9]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function isChineseText(query: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/.test(query)
}

function getPrefixMatches(query: string, limit: number = 50): CedictEntry[] {
  const results = searchByPrefix(query)
  return results.slice(0, limit)
}

function dedupKey(entry: CedictEntry): string {
  return `${entry.simplified}|${entry.pinyin}`
}

function getPinyinMatches(query: string, limit: number = 50): CedictEntry[] {
  if (!isCedictLoaded()) return []

  const pinyinMap = getPinyinIndex()
  if (!pinyinMap) return []

  const normalizedQuery = normalizePinyinForSearch(query)
  const matches: CedictEntry[] = []
  const seen = new Set<string>()

  for (const [pinyinKey, entries] of pinyinMap) {
    const normalizedKey = normalizePinyinForSearch(pinyinKey)
    if (normalizedKey.includes(normalizedQuery) || normalizedQuery.includes(normalizedKey)) {
      for (const entry of entries) {
        const key = dedupKey(entry)
        if (seen.has(key)) continue
        seen.add(key)
        matches.push(entry)
        if (matches.length >= limit) break
      }
    }
    if (matches.length >= limit) break
  }

  return matches
}

function getEnglishMatches(query: string, limit: number = 50): CedictEntry[] {
  if (!isCedictLoaded()) return []

  const englishIndex = getEnglishIndex()
  if (!englishIndex) return []

  const normalizedQuery = query.toLowerCase().trim()
  const matches: CedictEntry[] = []
  const seen = new Set<string>()

  for (const [keyword, entries] of englishIndex) {
    if (keyword.includes(normalizedQuery) || normalizedQuery.includes(keyword)) {
      for (const entry of entries) {
        const key = dedupKey(entry)
        if (seen.has(key)) continue
        seen.add(key)
        matches.push(entry)
        if (matches.length >= limit) break
      }
    }
    if (matches.length >= limit) break
  }

  return matches
}

export function searchDictionary(query: string, limit: number = 50): CedictEntry[] {
  if (!query || !query.trim()) return []

  const trimmedQuery = query.trim()

  if (isChineseText(trimmedQuery)) {
    const exact = lookupExact(trimmedQuery)
    const prefix = getPrefixMatches(trimmedQuery, limit)
    if (exact && !prefix.some(e => e.simplified === exact.simplified)) {
      return [exact, ...prefix].slice(0, limit)
    }
    return prefix.slice(0, limit)
  }

  const pinyinResults = getPinyinMatches(trimmedQuery, limit)
  if (pinyinResults.length > 0) {
    return pinyinResults.slice(0, limit)
  }

  const englishResults = getEnglishMatches(trimmedQuery, limit)
  return englishResults.slice(0, limit)
}

export function searchByPinyin(pinyin: string, limit: number = 50): CedictEntry[] {
  if (!isCedictLoaded()) return []

  const pinyinMap = getPinyinIndex()
  if (!pinyinMap) return []

  const normalizedQuery = normalizePinyinForSearch(pinyin)
  const results: CedictEntry[] = []
  const seen = new Set<string>()

  for (const [pinyinKey, entries] of pinyinMap) {
    if (results.length >= limit) break
    const normalizedKey = normalizePinyinForSearch(pinyinKey)
    if (normalizedKey === normalizedQuery) {
      for (const entry of entries) {
        const key = dedupKey(entry)
        if (seen.has(key)) continue
        seen.add(key)
        results.push(entry)
        if (results.length >= limit) break
      }
    }
  }
  return results
}

export function searchByEnglish(keyword: string, limit: number = 50): CedictEntry[] {
  if (!isCedictLoaded()) return []

  const englishIndex = getEnglishIndex()
  if (!englishIndex) return []

  const normalizedQuery = keyword.toLowerCase().trim()
  const results: CedictEntry[] = []
  const seen = new Set<string>()

  for (const [entryKeyword, entries] of englishIndex) {
    if (results.length >= limit) break
    if (entryKeyword === normalizedQuery) {
      for (const entry of entries) {
        const key = dedupKey(entry)
        if (seen.has(key)) continue
        seen.add(key)
        results.push(entry)
        if (results.length >= limit) break
      }
    }
  }
  return results
}
