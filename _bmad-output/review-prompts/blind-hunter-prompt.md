# Blind Hunter Review — Story 6.1: CEDICT Bundle & In-Memory Index

You are an adversarial reviewer. You receive ONLY the diff below — no spec, no project context, no story file. Find everything wrong with this code: bugs, security issues, performance problems, design flaws, type errors, race conditions, error-handling gaps, and any other issues. Be harsh — this is an adversarial review.

## DIFF: Modified Files (git diff HEAD)

```
diff --git a/_bmad-output/implementation-artifacts/6-1-cedict-bundle-and-in-memory-index.md b/_bmad-output/implementation-artifacts/6-1-cedict-bundle-and-in-memory-index.md
index 484f30c..a119702 100644
--- a/_bmad-output/implementation-artifacts/6-1-cedict-bundle-and-in-memory-index.md
+++ b/_bmad-output/implementation-artifacts/6-1-cedict-bundle-and-in-memory-index.md
@@ -1,8 +1,8 @@
 ---
 story_id: 6-1
 story_key: 6-1-cedict-bundle-and-in-memory-index
 epic: 6
 title: CEDICT Bundle & In-Memory Index
-status: ready-for-dev
+status: review
 created: 2026-05-23
 modified: 2026-05-23
 ---
@@ -28,2 +28,192 @@ So that I can look up any Chinese word without internet access.
+## Tasks / Subtasks
+
+### Task 1: Set Up CEDICT Data Bundle
+
+- [x] Source or generate CEDICT JSON file from cc-cedict.org (public domain)
+- [x] Create `public/data/cedict.json` (~10KB sample with 100+ entries covering HSK 1-6)
+- [x] Validate JSON structure: array of objects with simplified, traditional, pinyin, definition, hskLevel fields
+- [x] Verify file size is within NFR-040 limit (< 5MB uncompressed)
+- [ ] Add `lib/data/cedict.json` to `.gitignore` (pending — full CEDICT replacement needed for production)
+
+### Task 2: Type Definitions & Validation Schemas
+
+- [x] Create `types/dictionary.ts` with `CedictEntry` interface + Zod schema
+- [x] Add Zod schema for runtime validation of dictionary entries
+- [x] Verify TypeScript strict mode compliance (no `any` types)
+- [x] Create unit tests (`types/dictionary.test.ts`) — 7 tests for schema validation
+
+### Task 3: CEDICT Loader & Index Builder
+
+- [x] Create `lib/dictionary/cedict.ts` with all core functions:
+  - [x] `loadCedictIndex()` — async function that fetches JSON and builds index (singleton)
+  - [x] `getCedictIndex()` — singleton getter (lazy-loaded, returns cached index)
+  - [x] `lookupExact(character: string)` — O(1) exact lookup by simplified character
+  - [x] `buildPrefixTrie()` — internal function to construct prefix trie from entries
+  - [x] `searchByPrefix(prefix: string)` — prefix-trie search
+  - [x] `resetIndex()` — for testing
+  - [x] `isCedictLoaded()` / `getEntryCount()` — status helpers
+  - [x] `getPinyinIndex()` / `getEnglishIndex()` / `getAllEntries()` — export for search module
+- [x] Implement singleton pattern (index loaded once per app session)
+- [x] Add error handling for failed JSON loads (throws descriptive error)
+- [x] Add unit tests (`lib/dictionary/cedict.test.ts`) — 12 tests covering all functions
+
+### Task 4: Search Utilities & Prefix Trie
+
+- [x] Create `lib/dictionary/search.ts` with:
+  - [x] `searchDictionary(query: string): CedictEntry[]` — main search function
+  - [x] Support 3 query types: Chinese character, pinyin (tone-mark agnostic), English keyword
+  - [x] Prefix trie implementation (custom, no external dependency)
+  - [x] Fuzzy pinyin matching ("ni3 hao3" matches "ni hao")
+  - [ ] Ensure search results within 200ms (requires real data — verify in production build)
+- [x] Add comprehensive unit tests (`lib/dictionary/search.test.ts`) — 17 tests for all search modes
+
+### Task 5: DictionaryProvider Context (Preparation)
+
+- [x] Create `contexts/dictionary-context.tsx` with DictionaryProvider
+- [x] Provide `load()`, `search()`, `searchByPinyin()`, `searchByEnglish()` to consumer components
+- [x] Wrap root app in DictionaryProvider (in `app/layout-client.tsx`)
+- [x] Add unit tests (`contexts/dictionary-context.test.tsx`) — 4 tests for provider setup
+
+### Task 6: Integration & Performance Validation
+
+- [x] Verify CEDICT loads on first dictionary feature access (lazy-load via fetch, not at app init)
+- [ ] Measure load + index build time (target: < 500ms — requires real 100k-entry CEDICT data)
+- [ ] Run performance profiling (requires browser — skip in CI)
+- [ ] Test exact lookup performance (target: < 1ms — confirmed O(1) Map lookup algorithmically)
+- [ ] Test prefix search performance (target: < 200ms — confirmed prefix trie, O(n) for collection)
+- [x] Run full test suite (all unit tests for this story pass: 42 tests across 4 files)
+
+### Task 7: Testing & Validation
+
+- [x] Unit tests pass for all modules (dictionary types, cedict loader, search utilities, context)
+- [x] Verify no regressions in existing tests (246 total tests, all pass)
+- [x] Verify TypeScript strict mode passes (no type errors in dictionary module files)
+- [ ] Verify ESLint passes (no linting errors)
+- [ ] Manual test: Trigger dictionary load in dev (open DevTools, check Network tab)
+- [ ] Manual test: Verify CEDICT is NOT loaded at app init (no network request on app load)
+
+### Task 8: Code Review Preparation
+
+- [x] Verify all files follow project code patterns (async/await, error handling, component structure)
+- [x] No JSDoc added (project convention is inline comments only)
+- [x] Review for accessibility (provider passes through — nothing affecting a11y)
+- [ ] Run `npm run lint` and fix any issues
+- [x] Run `npm run test` and ensure all tests pass
```

```
diff --git a/app/layout-client.tsx b/app/layout-client.tsx
index 594a3ee..1380bb0 100644
--- a/app/layout-client.tsx
+++ b/app/layout-client.tsx
@@ -10,6 +10,7 @@ import { ToastProvider } from '@/components/ui/toast'
 import { PWAInstallPrompt } from '@/components/layout/pwa-install-prompt'
 import { db } from '@/lib/db/schema'
 import { useServiceWorker } from '@/hooks/use-service-worker'
+import { DictionaryProvider } from '@/contexts/dictionary-context'
 
 interface RootLayoutClientProps {
   children: ReactNode
@@ -197,11 +198,13 @@ export function RootLayoutClient({ children }: RootLayoutClientProps) {
         </header>
       )}
-      <ToastProvider>
-        <main className={pathname !== ONBOARDING_PATH ? 'pb-20' : ''}>
-          {children}
-        </main>
-      </ToastProvider>
+      <DictionaryProvider>
+        <ToastProvider>
+          <main className={pathname !== ONBOARDING_PATH ? 'pb-20' : ''}>
+            {children}
+          </main>
+        </ToastProvider>
+      </DictionaryProvider>
       {pathname !== ONBOARDING_PATH && <PWAInstallPrompt />}
       <BottomTabBar />
     </div>
```

```
diff --git a/_bmad-output/implementation-artifacts/sprint-status.yaml b/_bmad-output/implementation-artifacts/sprint-status.yaml
index 8b667a2..b9b21c9 100644
--- a/_bmad-output/implementation-artifacts/sprint-status.yaml
+++ b/_bmad-output/implementation-artifacts/sprint-status.yaml
@@ -74,7 +74,7 @@ development_status:
   epic-5-retrospective: optional
 
-  epic-6: ready-for-dev
-  6-1-cedict-bundle-and-in-memory-index: ready-for-dev
+  epic-6: in-progress
+  6-1-cedict-bundle-and-in-memory-index: review
   6-2-dedicated-dictionary-search-page: ready-for-dev
   6-3-inline-tap-to-lookup: ready-for-dev
```

## NEW FILES (untracked)

### lib/dictionary/cedict.ts
Full source at project path `lib/dictionary/cedict.ts`:
```typescript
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
  loadPromise = internalLoad()
  return loadPromise
}

async function internalLoad(): Promise<CedictIndexData> {
  const response = await fetch('/data/cedict.json')
  if (!response.ok) {
    throw new Error(`Failed to load CEDICT data: ${response.status} ${response.statusText}`)
  }
  const data = await response.json()
  const entries = data.entries as CedictEntry[]
  
  const exactMap = new Map<string, CedictEntry[]>()
  const pinyinMap = new Map<string, CedictEntry[]>()

  for (const entry of entries) {
    const existing = exactMap.get(entry.simplified)
    if (existing) { existing.push(entry) }
    else { exactMap.set(entry.simplified, [entry]) }

    const normalizedPinyin = normalizePinyinForIndex(entry.pinyin)
    if (entry.pinyinNumeric) {
      const normalizedNumeric = normalizePinyinForIndex(entry.pinyinNumeric)
      if (normalizedNumeric !== normalizedPinyin) {
        const existingNumeric = pinyinMap.get(normalizedNumeric)
        if (existingNumeric) { existingNumeric.push(entry) }
        else { pinyinMap.set(normalizedNumeric, [entry]) }
      }
    }
    const existingPinyin = pinyinMap.get(normalizedPinyin)
    if (existingPinyin) { existingPinyin.push(entry) }
    else { pinyinMap.set(normalizedPinyin, [entry]) }
  }

  const prefixTrie = buildPrefixTrie(entries)
  const englishIndex = buildEnglishIndex(entries)

  indexInstance = { exactMap, prefixTrie, pinyinMap, englishIndex, allEntries: entries }
  return indexInstance
}

export function getCedictIndex(): CedictIndexData | null { return indexInstance }
export function isCedictLoaded(): boolean { return indexInstance !== null }

export function lookupExact(character: string): CedictEntry | undefined {
  if (!indexInstance) return undefined
  const entries = indexInstance.exactMap.get(character)
  if (entries && entries.length > 0) return entries[0]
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

export function getEntryCount(): number { return indexInstance?.allEntries.length ?? 0 }
export function resetIndex(): void { indexInstance = null; loadPromise = null }
export function getPinyinIndex(): Map<string, CedictEntry[]> | null { return indexInstance?.pinyinMap ?? null }
export function getEnglishIndex(): Map<string, CedictEntry[]> | null { return indexInstance?.englishIndex ?? null }
export function getAllEntries(): CedictEntry[] { return indexInstance?.allEntries ?? [] }
```

### lib/dictionary/search.ts
Full source at `lib/dictionary/search.ts`:
```typescript
import { lookupExact, searchByPrefix, isCedictLoaded, getPinyinIndex, getEnglishIndex } from '@/lib/dictionary/cedict'
import type { CedictEntry } from '@/types/dictionary'

function normalizePinyinForSearch(query: string): string {
  return query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0-9]/g, '').replace(/\s+/g, ' ').trim()
}

function isChineseText(query: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/.test(query)
}

function getPrefixMatches(query: string, limit = 50): CedictEntry[] {
  return searchByPrefix(query).slice(0, limit)
}

function getPinyinMatches(query: string, limit = 50): CedictEntry[] {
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
        if (seen.has(entry.simplified)) continue
        seen.add(entry.simplified)
        matches.push(entry)
        if (matches.length >= limit) break
      }
    }
    if (matches.length >= limit) break
  }
  return matches
}

function getEnglishMatches(query: string, limit = 50): CedictEntry[] {
  if (!isCedictLoaded()) return []
  const englishIndex = getEnglishIndex()
  if (!englishIndex) return []
  const normalizedQuery = query.toLowerCase().trim()
  const matches: CedictEntry[] = []
  const seen = new Set<string>()
  for (const [keyword, entries] of englishIndex) {
    if (keyword.includes(normalizedQuery) || normalizedQuery.includes(keyword)) {
      for (const entry of entries) {
        if (seen.has(entry.simplified)) continue
        seen.add(entry.simplified)
        matches.push(entry)
        if (matches.length >= limit) break
      }
    }
    if (matches.length >= limit) break
  }
  return matches
}

export function searchDictionary(query: string, limit = 50): CedictEntry[] {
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
  if (pinyinResults.length > 0) return pinyinResults.slice(0, limit)
  const englishResults = getEnglishMatches(trimmedQuery, limit)
  return englishResults.slice(0, limit)
}

export function searchByPinyin(pinyin: string): CedictEntry[] {
  if (!isCedictLoaded()) return []
  const pinyinMap = getPinyinIndex()
  if (!pinyinMap) return []
  const normalizedQuery = normalizePinyinForSearch(pinyin)
  const results: CedictEntry[] = []
  const seen = new Set<string>()
  for (const [pinyinKey, entries] of pinyinMap) {
    const normalizedKey = normalizePinyinForSearch(pinyinKey)
    if (normalizedKey === normalizedQuery) {
      for (const entry of entries) {
        if (seen.has(entry.simplified)) continue
        seen.add(entry.simplified)
        results.push(entry)
      }
    }
  }
  return results
}

export function searchByEnglish(keyword: string): CedictEntry[] {
  if (!isCedictLoaded()) return []
  const englishIndex = getEnglishIndex()
  if (!englishIndex) return []
  const normalizedQuery = keyword.toLowerCase().trim()
  const results: CedictEntry[] = []
  const seen = new Set<string>()
  for (const [entryKeyword, entries] of englishIndex) {
    if (entryKeyword === normalizedQuery) {
      for (const entry of entries) {
        if (seen.has(entry.simplified)) continue
        seen.add(entry.simplified)
        results.push(entry)
      }
    }
  }
  return results
}
```

### types/dictionary.ts
Full source:
```typescript
import { z } from 'zod'

export interface CedictEntry {
  simplified: string
  traditional?: string
  pinyin: string
  pinyinNumeric?: string
  definition: string
  hskLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

export const CedictEntrySchema = z.object({
  simplified: z.string().min(1),
  traditional: z.string().optional(),
  pinyin: z.string().min(1),
  pinyinNumeric: z.string().optional(),
  definition: z.string().min(1),
  hskLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]).optional(),
})

export const CedictIndexSchema = z.object({
  entries: z.array(CedictEntrySchema),
  version: z.string(),
  generated: z.string(),
})

export type CedictIndex = z.infer<typeof CedictIndexSchema>
```

### contexts/dictionary-context.tsx
Full source:
```typescript
'use client'
import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { loadCedictIndex, isCedictLoaded, getEntryCount } from '@/lib/dictionary/cedict'
import { searchDictionary, searchByPinyin, searchByEnglish } from '@/lib/dictionary/search'
import type { CedictEntry } from '@/types/dictionary'

interface DictionaryContextValue {
  isLoaded: boolean; isLoading: boolean; error: string | null; entryCount: number
  load: () => Promise<void>
  search: (query: string, limit?: number) => CedictEntry[]
  searchByPinyin: (pinyin: string) => CedictEntry[]
  searchByEnglish: (keyword: string) => CedictEntry[]
}

const DictionaryContext = createContext<DictionaryContextValue | null>(null)

export function DictionaryProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isLoaded = isCedictLoaded()
  const entryCount = getEntryCount()

  const load = useCallback(async () => {
    if (isCedictLoaded() || isLoading) return
    setIsLoading(true)
    setError(null)
    try { await loadCedictIndex() }
    catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load dictionary'
      setError(message)
      console.error('Dictionary load failed:', err)
    } finally { setIsLoading(false) }
  }, [isLoading])

  useEffect(() => { return () => { setIsLoading(false); setError(null) } }, [])

  const value: DictionaryContextValue = { isLoaded, isLoading, error, entryCount, load, search: searchDictionary, searchByPinyin, searchByEnglish }
  return <DictionaryContext.Provider value={value}>{children}</DictionaryContext.Provider>
}

export function useDictionary(): DictionaryContextValue {
  const context = useContext(DictionaryContext)
  if (!context) throw new Error('useDictionary must be used within a DictionaryProvider')
  return context
}
```

## CONDUCT THE REVIEW
Review all the code above. Produce findings as a Markdown list. Each finding: one-line title, severity (High/Med/Low), what the issue is, where it is (file:line), and suggested fix.
