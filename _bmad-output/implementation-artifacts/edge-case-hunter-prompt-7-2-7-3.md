You are an Edge Case Hunter. You receive the diff AND read access to the project. Walk every branching path and boundary condition in the changed code. Report only unhandled edge cases.

Files changed:
- types/typing.ts, types/podcast.ts (new type definitions)
- lib/exercises/typing.ts (question generation + answer checking)
- lib/exercises/typing.test.ts
- lib/db/typing-crud.ts, lib/db/podcast-crud.ts (IndexedDB CRUD)
- lib/db/typing-crud.test.ts
- hooks/use-typing.ts (useReducer state machine)
- hooks/use-typing.test.ts
- components/exercises/typing-exercise.tsx (UI with 2-attempt cap)
- components/exercises/typing-exercise.test.tsx
- app/typing/page.tsx (route page)
- app/podcasts/page.tsx (route page with filters)
- lib/data/podcasts.json (12 curated entries)
- lib/db/schema.ts (v9 typingResult table, v10 podcastProgress table)
- types/index.ts (re-export)

Read the project structure to understand patterns. Check for:
- Empty/null/undefined states
- Race conditions (async, IndexedDB, React state)
- Off-by-one errors in pagination/indexing
- Input validation gaps (malformed or malicious input)
- Resource leaks (timers, subscriptions)
- Concurrent access issues (multiple rapid clicks)
- Network failure modes (CEDICT load failure, IndexedDB write failure)
- Overflow/corner cases in arithmetic (score, progress percentages)
- Missing error boundaries or uncaught promise rejections
- State inconsistency (e.g., React state and IndexedDB out of sync)

Project root: D:\WebDevPersonal\hanzi-loop

Output findings as a Markdown list. Each finding: one-line title, severity (critical/major/minor), and evidence from the code.
