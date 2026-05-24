import { CedictIndexSchema } from '@/types/dictionary'
import type { CedictEntry } from '@/types/dictionary'

interface CedictIndexData {
  exactMap: Map<string, CedictEntry[]>
  prefixTrie: PrefixTrieNode
  pinyinMap: Map<string, CedictEntry[]>
  englishIndex: Map<string, CedictEntry[]>
  allEntries: CedictEntry[]
}

interface PrefixTrieNode {
  children: Map<string, PrefixTrieNode>
  entries: CedictEntry[]
}

let indexInstance: CedictIndexData | null = null
let loadPromise: Promise<CedictIndexData> | null = null

function createTrieNode(): PrefixTrieNode {
  return { children: new Map(), entries: [] }
}

function buildPrefixTrie(entries: CedictEntry[]): PrefixTrieNode {
  const root = createTrieNode()
  for (const entry of entries) {
    let node = root
    for (const char of entry.simplified) {
      if (!node.children.has(char)) {
        node.children.set(char, createTrieNode())
      }
      node = node.children.get(char)!
    }
    node.entries.push(entry)
  }
  return root
}

function normalizePinyinForIndex(pinyin: string): string {
  return pinyin
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenizeEnglish(definition: string): string[] {
  return definition
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .split(/\s+/)
    .filter(Boolean)
}

function buildEnglishIndex(entries: CedictEntry[]): Map<string, CedictEntry[]> {
  const index = new Map<string, CedictEntry[]>()
  for (const entry of entries) {
    const tokens = tokenizeEnglish(entry.definition)
    const seen = new Set<string>()
    for (const token of tokens) {
      if (seen.has(token)) continue
      seen.add(token)
      if (!index.has(token)) {
        index.set(token, [])
      }
      index.get(token)!.push(entry)
    }
  }
  return index
}

export async function loadCedictIndex(): Promise<CedictIndexData> {
  if (indexInstance) return indexInstance
  if (loadPromise) return loadPromise

  loadPromise = internalLoad().catch((error) => {
    loadPromise = null
    throw error
  })

  return loadPromise
}

async function internalLoad(): Promise<CedictIndexData> {
  const response = await fetch('/data/cedict.json')
  if (!response.ok) {
    throw new Error(`Failed to load CEDICT data: ${response.status} ${response.statusText}`)
  }
  const data = await response.json()
  const parsed = CedictIndexSchema.parse(data)
  const entries = parsed.entries

  const exactMap = new Map<string, CedictEntry[]>()
  const pinyinMap = new Map<string, CedictEntry[]>()
  const addedToPinyinEntry = new Set<CedictEntry>()

  for (const entry of entries) {
    const existing = exactMap.get(entry.simplified)
    if (existing) {
      existing.push(entry)
    } else {
      exactMap.set(entry.simplified, [entry])
    }

    const normalizedPinyin = normalizePinyinForIndex(entry.pinyin)
    if (entry.pinyinNumeric) {
      const normalizedNumeric = normalizePinyinForIndex(entry.pinyinNumeric)
      if (normalizedNumeric !== normalizedPinyin) {
        const existingNumeric = pinyinMap.get(normalizedNumeric)
        if (existingNumeric) {
          existingNumeric.push(entry)
        } else {
          pinyinMap.set(normalizedNumeric, [entry])
        }
      }
    }
    if (!addedToPinyinEntry.has(entry)) {
      addedToPinyinEntry.add(entry)
      const existingPinyin = pinyinMap.get(normalizedPinyin)
      if (existingPinyin) {
        existingPinyin.push(entry)
      } else {
        pinyinMap.set(normalizedPinyin, [entry])
      }
    }
  }

  const prefixTrie = buildPrefixTrie(entries)
  const englishIndex = buildEnglishIndex(entries)

  indexInstance = { exactMap, prefixTrie, pinyinMap, englishIndex, allEntries: entries }
  return indexInstance
}

export function getCedictIndex(): CedictIndexData | null {
  return indexInstance
}

export function isCedictLoaded(): boolean {
  return indexInstance !== null
}

export function lookupExact(character: string): CedictEntry | undefined {
  if (!indexInstance) return undefined
  const entries = indexInstance.exactMap.get(character)
  if (entries && entries.length > 0) {
    return entries[0]
  }
  return undefined
}

export function lookupExactAll(character: string): CedictEntry[] {
  if (!indexInstance) return []
  return indexInstance.exactMap.get(character) ?? []
}

export function searchByPrefix(prefix: string): CedictEntry[] {
  if (!indexInstance || !prefix) return []
  let node = indexInstance.prefixTrie
  for (const char of prefix) {
    if (!node.children.has(char)) return []
    node = node.children.get(char)!
  }
  return collectAllEntries(node)
}

function collectAllEntries(node: PrefixTrieNode): CedictEntry[] {
  const results: CedictEntry[] = [...node.entries]
  for (const child of node.children.values()) {
    results.push(...collectAllEntries(child))
  }
  return results
}

export function getEntryCount(): number {
  if (!indexInstance) return 0
  return indexInstance.allEntries.length
}

export function resetIndex(): void {
  indexInstance = null
  loadPromise = null
}

export function getPinyinIndex(): Map<string, CedictEntry[]> | null {
  return indexInstance?.pinyinMap ?? null
}

export function getEnglishIndex(): Map<string, CedictEntry[]> | null {
  return indexInstance?.englishIndex ?? null
}

export function getAllEntries(): CedictEntry[] {
  return indexInstance?.allEntries ?? []
}

export function findLongestMatch(text: string, startIndex: number): CedictEntry | undefined {
  if (!indexInstance || startIndex < 0 || startIndex >= text.length) return undefined
  const maxLen = Math.min(text.length - startIndex, 10)
  for (let len = maxLen; len >= 1; len--) {
    const segment = text.slice(startIndex, startIndex + len)
    const entry = lookupExact(segment)
    if (entry) return entry
  }
  return undefined
}
