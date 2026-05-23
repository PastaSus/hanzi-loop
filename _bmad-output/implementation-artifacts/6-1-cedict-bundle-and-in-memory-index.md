---
story_id: 6-1
story_key: 6-1-cedict-bundle-and-in-memory-index
epic: 6
title: CEDICT Bundle & In-Memory Index
status: ready-for-dev
created: 2026-05-23
modified: 2026-05-23
---

# Story 6.1: CEDICT Bundle & In-Memory Index

## Story Header

**Story ID:** 6.1
**Epic:** 6 — Content Expansion
**Key:** 6-1-cedict-bundle-and-in-memory-index
**Status:** ready-for-dev
**Priority:** Critical (blocks all other Epic 6 stories)

---

## User Story Statement

As a learner,
I want the app to load the full CEDICT dictionary (100k+ entries) bundled offline,
So that I can look up any Chinese word without internet access.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: CEDICT JSON Bundle

```gherkin
Given the app is first launched
When a dictionary feature is accessed for the first time
Then the CEDICT JSON file (~2-3MB) is loaded from the local bundle
And the total CEDICT bundle is < 5MB uncompressed
```

**Key Details:**
- CEDICT JSON placed at `lib/data/cedict.json`
- File loaded at runtime (not bundled in JS) — lazy-load on first dictionary access
- Use `fetch()` or direct import depending on Next.js static export behavior
- Validate bundle size stays under NFR-040 limit (5MB)

### Criterion 2: In-Memory Index Construction

```gherkin
Given the CEDICT JSON is loaded
When the in-memory index is built
Then an exact-lookup Map (keyed by simplified character) is created
And a prefix trie for partial-match search is constructed
```

**Key Details:**
- Map for O(1) exact character lookups
- Prefix trie for sub-200ms partial-match and pinyin search
- Build index synchronously after JSON parse (blocking is fine — happens once)

### Criterion 3: Entry Schema

```gherkin
Given the CEDICT index is built
When any dictionary lookup is performed
Then each entry returns: simplified character, traditional character (if different), pinyin with tone marks, English definition, and HSK level tag (or null for non-HSK words)
```

### Criterion 4: Lazy Load

```gherkin
Given the app starts cold
When no dictionary feature is accessed
Then the CEDICT file is NOT loaded at app init
```

---

## Dev Notes

### Files to Create/Modify

**`lib/dictionary/cedict.ts`** — CEDICT loader + in-memory index builder
- Function: `loadCedictIndex()` — fetches JSON, builds Map + prefix trie
- Function: `getCedictIndex()` — returns the existing index (singleton pattern)
- Function: `lookupExact(character: string): CedictEntry | undefined`
- Function: `searchByPrefix(prefix: string): CedictEntry[]`

**`lib/dictionary/search.ts`** — Search utilities
- Prefix trie implementation
- Fuzzy pinyin match (tone-mark agnostic, e.g., "ni3 hao3" and "ni hao" both match)
- Function: `searchDictionary(query: string): CedictEntry[]`

**`lib/data/cedict.json`** — CEDICT bundle (source the JSON file externally)

**`types/dictionary.ts`** — Type definitions
```typescript
interface CedictEntry {
  simplified: string
  traditional?: string
  pinyin: string          // With tone marks: "nǐ hǎo"
  pinyinNumeric?: string  // "ni3 hao3"
  definition: string
  hskLevel?: 1 | 2 | 3 | 4 | 5 | 6
}
```

### Performance Targets
- CEDICT JSON load + index build: < 500ms on first access
- Exact lookup (`lookupExact`): O(1), < 1ms
- Prefix search (`searchByPrefix`): sub-200ms for any query

### NFRs
- NFR-040: CEDICT JSON < 5MB uncompressed
- NFR-041: Search < 200ms keystroke response
- NFR-043: All content bundled as static files — zero network

---
