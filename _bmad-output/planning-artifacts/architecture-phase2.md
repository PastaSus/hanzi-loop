---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: complete
completedAt: '2026-05-23'
inputDocuments:
  - prds/prd-hanzi-loop-2026-05-20/prd.md (Phase 1 reference)
  - architecture.md (Phase 1 reference)
  - prds/prd-hanzi-loop-2026-05-23/prd.md (Phase 2 PRD)
workflowType: 'architecture'
project_name: 'hanzi-loop'
user_name: 'Administrator'
date: '2026-05-23'
---

# Architecture Decision Document — Phase 2

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
- **Content Expansion** (FR-065–068): CEDICT dictionary bundle (100k+ entries), dedicated search with sub-200ms response, inline tap-to-lookup across all text views, HSK mock tests (1-6) with timed scoring
- **Active Recall Modes** (FR-069–071): Algorithmic cloze generation from existing sentence content, pinyin-to-character typing practice, curated external podcast links
- **Reference & Reading** (FR-072–074): Graded reading passages (5 per HSK level), structured grammar reference (10 points per level), pinyin/tones tutorial with Web Speech API

**Non-Functional Requirements:**
- NFR-040: CEDICT JSON < 5MB uncompressed
- NFR-041: Dictionary search < 200ms keystroke response
- NFR-042: Cloze/typing generation < 100ms
- NFR-043: All content bundled as static files — zero network for content

**Scale & Complexity:**
- Complexity level: Low-Medium
- Primary domain: Web (PWA), 100% client-side
- Estimated new architectural components: 4-6 (CEDICT index, dictionary search, inline lookup popup, cloze engine, typing engine, reading passage viewer)

### Technical Constraints & Dependencies

- Same stack as Phase 1: Next.js, Tailwind v4, Dexie.js, Web Speech API
- CEDICT data bundled as static JSON (~2-3MB uncompressed)
- No new external dependencies anticipated
- All features must work offline (same constraint as Phase 1)

## Core Architectural Decisions

### Decision Priority Analysis

**Already Decided (Phase 1 carry-forward):**
- State management: React Context + useReducer (no extra dependencies)
- Data layer: Dexie.js with Zod validation
- Component architecture: Feature-based folders
- Testing: Vitest + React Testing Library
- PWA: @serwist/next for service worker + offline caching
- CSS: Tailwind v4 custom design tokens
- Hosting: Vercel free tier, static export
- Auth: None (local-only, no accounts)

**Critical Decisions (Phase 2-specific — Block Implementation):**
- CEDICT indexing: In-memory Map for exact lookup + prefix trie for partial-match search
- Dexie.js schema migration: Increment DB version, add 5 new tables, no data migration

**Important Decisions (Phase 2-specific — Shape Architecture):**
- CEDICT loading: Lazy-load on first dictionary access (not at app init)
- Inline lookup: Shared React Context providing dictionary data + popup state across all views

**Deferred Decisions (Post-Phase 2):**
- Full-text search for grammar reference (simple keyword filter sufficient for MVP)
- CEDICT Web Worker offloading (not needed until search demonstrates perf issues)

### Data Architecture

| Decision | Choice | Rationale |
|----------|--------|-----------|
| CEDICT storage | In-memory Map + prefix trie | 100k+ entries; Dexie.js query overhead prevents sub-200ms search |
| New Dexie.js tables | `mockTestResults`, `clozeResults`, `typingResults`, `passageProgress`, `podcastProgress` | Minimal schema per table; user progress persistence |
| Schema migration | Increment Dexie.js DB version | No structural changes to Phase 1 tables; additive only |
| Data validation | Zod schemas (same as Phase 1) | Consistent with existing pattern; type-safe runtime validation |
| CEDICT load timing | Lazy — first dictionary access | Keeps cold startup fast; ~2-3MB loaded on demand |

### Frontend Architecture

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Inline lookup integration | Shared React Context (`DictionaryProvider`) | Popup overlays all views; dictionary data needed across review, grammar, conversation, reading |
| Dictionary search | Client-side prefix trie + fuzzy pinyin match | No network; sub-200ms target; CEDICT data already in memory |
| Mock test state | `useReducer` (same pattern as `use-review-session`) | Consistent with Phase 1 review session state machine pattern |
| Reading passage viewer | New component in `components/reading/` | Feature-based folder, consistent with Phase 1 conventions |

### Infrastructure & Deployment

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Content hosting | Same Vercel static export | Bundled JSON files deployed alongside app; zero network for runtime content |
| Bundle strategy | CEDICT JSON loaded at runtime (not bundled in JS) | Keeps initial JS bundle small; loaded on demand from static JSON file |

### Decision Impact Analysis

**Implementation Sequence:**
1. CEDICT data: Bundle JSON file + build in-memory index module (`lib/dictionary/cedict.ts`)
2. Dexie.js schema: Add new tables to existing `lib/db/schema.ts` with version migration
3. Dictionary context: Create `DictionaryProvider` + inline lookup popup component
4. Dictionary search page: `app/dictionary/` with search UI + results
5. Inline lookup integration: Wire popup into flashcard, grammar, conversation, reading views
6. Mock tests: Question data JSON + `app/mock-test/` route + session state machine
7. Cloze/typing: Algorithmic generators in `lib/` + exercise routes
8. Reading passages: Content JSON files + `app/reading/` route + passage viewer
9. Grammar reference: Content JSON + `app/grammar/reference/` route
10. Pinyin tutorial: `app/tutorial/pinyin/` route + Web Speech API integration
11. Podcast links: `app/podcasts/` route + content JSON

**Cross-Component Dependencies:**
- Dictionary context (step 3) must precede inline lookup integration (step 5)
- CEDICT index (step 1) must precede all dictionary features
- Cloze generation depends on existing sentence content in Phase 1 data

## Implementation Patterns & Consistency Rules

### Inherited from Phase 1 (carry forward unchanged)

All naming, structure, format, error handling, and state management patterns defined in `architecture.md` apply to Phase 2 code without modification:
- Files: `kebab-case` • Components: `PascalCase` • Functions: `camelCase`
- IndexedDB tables: `camelCase` • Constants: `UPPER_SNAKE_CASE`
- Tests co-located (`component.test.tsx`) • Feature-based folders
- Zod validation for all entities
- State: `useState` for local, `useReducer` for sessions, `useEffect` for IndexedDB reads
- Errors: inline form errors, toast for system errors, typed SRS errors, Dexie.js transaction errors
- Loading states: skeleton/spinner per component
- Every data-dependent component: loading, error, AND empty states required
- TypeScript strict mode • Tailwind utility classes only

### Phase 2 Additions

| Context | Convention | Example |
|---------|------------|---------|
| Dictionary module | `lib/dictionary/` | `lib/dictionary/cedict.ts`, `lib/dictionary/search.ts` |
| Content data files | `data/` under feature folder | `data/passages/hsk2.json`, `data/grammar/hsk3.json` |
| Inline lookup | Shared `DictionaryContext` + `useDictionary` hook | `hooks/use-dictionary.ts` |
| Dictionary popup | `components/dictionary/` | `inline-lookup.tsx`, `dictionary-entry.tsx` |
| Mock test state | `useReducer` (same as review session) | `hooks/use-mock-test.ts` |
| Reading passage viewer | `components/reading/` | `passage-viewer.tsx`, `comprehension-quiz.tsx` |
| Cloze/typing engines | `lib/exercises/` | `lib/exercises/cloze.ts`, `lib/exercises/typing.ts` |
| Tutorial pages | `app/tutorial/` | `app/tutorial/pinyin/page.tsx` |

### Enforcement Guidelines

**All agents MUST:**
- Follow Phase 1 naming, structure, and pattern conventions (see `architecture.md`)
- Place all Phase 2 content data files in `data/` subdirectories within their feature folder
- Use the shared `DictionaryContext` for inline lookup — never implement per-view dictionary popups
- Handle loading, error, and empty states for every new data-dependent component (same rule as Phase 1)

## Project Structure & Boundaries

### Phase 2 Additions to Project Tree

Phase 1 structure (see `architecture.md`) is unchanged. Phase 2 adds the following routes, components, modules, hooks, types, and data files:

```
hanzi-loop/
├── app/
│   ├── dictionary/                  # FR-066 Dedicated search page
│   │   └── page.tsx
│   ├── mock-test/                   # FR-068 HSK mock tests
│   │   ├── page.tsx                 # Level selection list
│   │   └── [level]/
│   │       └── page.tsx             # Timed test session
│   ├── cloze/                       # FR-069 Cloze exercises
│   │   └── page.tsx
│   ├── typing/                      # FR-070 Typing practice
│   │   └── page.tsx
│   ├── podcasts/                    # FR-071 Podcast links
│   │   └── page.tsx
│   ├── reading/                     # FR-072 Graded passages
│   │   ├── page.tsx                 # Passage list by level
│   │   └── [id]/
│   │       └── page.tsx             # Passage reader + quiz
│   ├── grammar/
│   │   └── reference/               # FR-073 Grammar reference
│   │       └── page.tsx
│   └── tutorial/
│       └── pinyin/                  # FR-074 Pinyin/tones tutorial
│           └── page.tsx
├── components/
│   ├── dictionary/
│   │   ├── inline-lookup.tsx        # FR-067 Tap-to-define popup
│   │   ├── dictionary-search.tsx    # FR-066 Search results
│   │   └── dictionary-entry.tsx     # Single result display
│   ├── reading/
│   │   ├── passage-viewer.tsx       # FR-072 Passage renderer
│   │   └── comprehension-quiz.tsx   # FR-072 Comprehension questions
│   └── exercises/
│       ├── cloze-exercise.tsx       # FR-069 Cloze UI
│       └── typing-exercise.tsx      # FR-070 Typing UI
├── lib/
│   ├── dictionary/
│   │   ├── cedict.ts               # CEDICT loader + in-memory index
│   │   └── search.ts               # Prefix trie + fuzzy pinyin search
│   ├── exercises/
│   │   ├── cloze.ts                # Algorithmic cloze generation
│   │   └── typing.ts               # Typing prompt generation
│   └── data/
│       ├── cedict.json             # ~2-3MB CEDICT bundle
│       ├── passages/
│       │   ├── hsk1.json           # 5+ passages per level
│       │   └── ...
│       ├── grammar/
│       │   ├── hsk1.json           # 10+ points per level
│       │   └── ...
│       ├── mock-tests/
│       │   ├── hsk1.json           # Question templates per level
│       │   └── ...
│       └── podcasts.json           # Curated podcast listings
├── hooks/
│   ├── use-dictionary.ts           # DictionaryContext provider + consumer
│   ├── use-mock-test.ts            # Test session state (useReducer)
│   ├── use-cloze.ts                # Cloze exercise state
│   ├── use-typing.ts               # Typing exercise state
│   └── use-reading.ts              # Passage progress + inline lookup
└── types/
    ├── dictionary.ts               # CEDICT entry, search result types
    ├── mock-test.ts                # Question, answer, result types
    ├── exercise.ts                 # Cloze, typing prompt types
    ├── passage.ts                  # Passage, comprehension question types
    └── tutorial.ts                 # Section, quiz types
```

### Requirements to Structure Mapping

| Feature | Route | Components | Data/Logic |
|---------|-------|------------|------------|
| Dictionary search | `app/dictionary/` | `components/dictionary/dictionary-search`, `dictionary-entry` | `hooks/use-dictionary`, `lib/dictionary/cedict`, `lib/dictionary/search` |
| Inline lookup | (all text views) | `components/dictionary/inline-lookup` | `hooks/use-dictionary`, `lib/dictionary/cedict` |
| Mock tests | `app/mock-test/` | Shared UI components | `hooks/use-mock-test`, `lib/data/mock-tests/` |
| Cloze exercises | `app/cloze/` | `components/exercises/cloze-exercise` | `hooks/use-cloze`, `lib/exercises/cloze` |
| Typing practice | `app/typing/` | `components/exercises/typing-exercise` | `hooks/use-typing`, `lib/exercises/typing` |
| Podcast links | `app/podcasts/` | Shared UI components | `lib/data/podcasts.json` |
| Reading passages | `app/reading/` | `components/reading/passage-viewer`, `comprehension-quiz` | `hooks/use-reading`, `lib/data/passages/` |
| Grammar reference | `app/grammar/reference/` | Reuses `components/grammar/grammar-lesson-viewer` | `lib/data/grammar/` |
| Pinyin tutorial | `app/tutorial/pinyin/` | Tutorial section components | Web Speech API |

### Data Flow

1. **CEDICT load** → First dictionary access triggers lazy load of `cedict.json` into in-memory Map + prefix trie
2. **Dictionary search** → User types in search bar → prefix trie returns matches within 200ms → results rendered
3. **Inline lookup** → User taps Chinese text → `DictionaryContext` resolves longest CEDICT match → popup rendered
4. **Mock test** → User selects level → questions loaded from bundled JSON → `use-mock-test` state machine runs timed session → results persisted to `mockTestResults` table
5. **Cloze generation** → `lib/exercises/cloze` scans existing sentences → algorithmically blanks words → `use-cloze` manages exercise flow → results persisted to `clozeResults`
6. **Reading passage** → User selects passage → JSON loaded → `passage-viewer` renders with inline lookup → comprehension quiz scored → progress persisted to `passageProgress`
7. **Grammar reference** → User browses by level → JSON loaded → reused `grammar-lesson-viewer` renders → "Add to review" creates SRS card (same as Phase 1 FR-053)

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:** All Phase 2 decisions are additive to Phase 1 — same stack (Next.js 16, React 19, Tailwind v4, Dexie.js, Web Speech API), same patterns, no version conflicts. No new frameworks introduced.

**Pattern Consistency:** Naming conventions, feature-based folder structure, test co-location, and state management patterns all follow Phase 1 exactly. Phase 2 additions (e.g., `lib/dictionary/`, `lib/exercises/`) extend the pattern.

**Structure Alignment:** The project tree cleanly separates Phase 2 additions into their own feature folders under `app/`, `components/`, `lib/`, `hooks/`, `types/` — no cross-contamination with Phase 1 areas.

### Requirements Coverage Validation ✅

**Functional Requirements Coverage:**
- FR-065 (CEDICT bundle) → `lib/data/cedict.json` + `lib/dictionary/cedict.ts` ✅
- FR-066 (Dictionary search) → `app/dictionary/` + `lib/dictionary/search.ts` ✅
- FR-067 (Inline lookup) → `components/dictionary/inline-lookup.tsx` + `hooks/use-dictionary.ts` ✅
- FR-068 (Mock tests) → `app/mock-test/` + `hooks/use-mock-test.ts` + data files ✅
- FR-069 (Cloze exercises) → `app/cloze/` + `components/exercises/cloze-exercise.tsx` + `lib/exercises/cloze.ts` ✅
- FR-070 (Typing practice) → `app/typing/` + `components/exercises/typing-exercise.tsx` + `lib/exercises/typing.ts` ✅
- FR-071 (Podcast links) → `app/podcasts/` + `lib/data/podcasts.json` ✅
- FR-072 (Reading passages) → `app/reading/` + `components/reading/` + `lib/data/passages/` ✅
- FR-073 (Grammar reference) → `app/grammar/reference/` + `lib/data/grammar/` + reuses Phase 1 components ✅
- FR-074 (Pinyin tutorial) → `app/tutorial/pinyin/` + Web Speech API ✅

**Non-Functional Requirements Coverage:**
- NFR-040 (CEDICT < 5MB) → Lazy-loaded JSON, not in initial JS bundle ✅
- NFR-041 (Search < 200ms) → In-memory prefix trie for O(1) lookup ✅
- NFR-042 (Generation < 100ms) → Algorithmic from in-memory content, no I/O ✅
- NFR-043 (Zero network) → All content as bundled static JSON ✅

### Implementation Readiness Validation ✅

**Decision Completeness:** All critical decisions (CEDICT index, schema migration, lazy loading, shared context) documented with rationale. Technology choices verified against Phase 1.

**Structure Completeness:** Every Phase 2 route, component, module, hook, type, and data file has a designated location. Requirements-to-structure mapping covers all 10 FRs.

**Pattern Completeness:** Phase 2 additions documented with naming conventions, structure rules, and enforcement guidelines. All Phase 1 patterns carry forward.

### Gap Analysis Results

**Critical Gaps:** None identified.

**Important Gaps:** None identified.

**Nice-to-Have Gaps:**
- CEDICT Web Worker offloading (deferred — in-memory index should be fast enough)
- Full-text search for grammar reference (simple keyword filter sufficient for MVP)

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High

**Key Strengths:**
- All Phase 2 features are additive — no Phase 1 refactoring needed
- Familiar patterns (feature folders, useReducer, Dexie.js) reused from Phase 1
- No new external dependencies
- All content bundled as static JSON — zero runtime network dependency

**Areas for Future Enhancement:**
- Evaluate Web Worker for CEDICT search if in-memory index shows perf issues on low-end devices
- Consider lazy-loading reading passages beyond the first 5 per level as user demand grows

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all Phase 1 architectural decisions (see `architecture.md`) plus Phase 2 additions (see `architecture-phase2.md`)
- Use implementation patterns consistently across all Phase 2 components
- Respect project structure and boundaries defined in this document
- Refer to Phase 2 PRD (`prds/prd-hanzi-loop-2026-05-23/prd.md`) for functional requirements

**First Implementation Priority:**
1. Bundle CEDICT JSON data file + build `lib/dictionary/cedict.ts` index module
2. Add new Dexie.js tables to `lib/db/schema.ts` with version migration
3. Create `DictionaryContext` + inline lookup popup
4. Build dictionary search page
5. Then proceed per the implementation sequence in Core Architectural Decisions

## Starter Template Evaluation

No starter re-initialization needed. Phase 2 builds on the existing HanziLoop project (Phase 1) which already has Next.js 16.2.6, React 19.2.4, Tailwind v4, TypeScript ^5, Dexie.js, @serwist/next, and Vitest configured. Phase 2 adds no new frameworks or build tools — only new components, hooks, data schemas, and content files within the existing project structure.

### Cross-Cutting Concerns Identified

1. **CEDICT in-memory index** — 100k+ entries need efficient search (trie or prefix index) for sub-200ms response
2. **Dexie.js schema migration** — 5 new tables added to existing Phase 1 database
3. **Inline lookup integration** — dictionary popup must work across 4+ existing view types without refactoring them
4. **Content bundling & loading** — passages, grammar, mock tests, podcast data as static JSON — lazy-load by level/search
