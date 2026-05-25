You are an Acceptance Auditor. Review the diff against the spec files for Story 7-2 (Typing Practice) and Story 7-3 (Podcast Links Page). Check for: violations of acceptance criteria, deviations from spec intent, missing implementation of specified behavior, contradictions between spec constraints and actual code.

## Story 7-2 Spec: Typing Practice (Pinyin-to-Character)

### Acceptance Criteria
1. Display pinyin and English definition as the prompt, user types the matching Chinese characters.
2. Generate questions from CEDICT dictionary data — at least 10 multi-character words per session.
3. Allow 2 attempts per question; after 2 incorrect attempts, reveal the correct answer and mark for "Needs Review."
4. Track and display session score (correct / total) with accuracy percentage on completion.
5. Persist each question result to IndexedDB (typingResult table) including question ID, character, user answer, correct answer, correctness, attempt count, and timestamp.
6. Implement a "Finish Session" button to end early and still save results for completed questions.

### Files
- types/typing.ts — TypingQuestion, TypingResult, TypingResultSchema
- lib/exercises/typing.ts — generateTypingQuestionsFromCedict, checkTypingAnswer
- lib/exercises/typing.test.ts — 9 tests
- lib/db/typing-crud.ts — saveTypingResult, getTypingHistory
- lib/db/typing-crud.test.ts — 3 tests
- hooks/use-typing.ts — useReducer state machine
- hooks/use-typing.test.ts — 8 tests
- components/exercises/typing-exercise.tsx — TypingExerciseView
- components/exercises/typing-exercise.test.tsx — 11 tests
- app/typing/page.tsx — route page
- lib/db/schema.ts — typingResult table (version 9)

## Story 7-3 Spec: Podcast Links Page

### Acceptance Criteria
1. Display a curated list of Chinese-learning podcasts with name, description, HSK level, topic, approximate length, and host language.
2. Allow filtering by HSK level (1-6 or "all") and topic (daily-life, news, culture, business).
3. Each podcast has an external link that opens in a new tab.
4. "Mark as Listened" toggle button per podcast, persisted to IndexedDB.
5. Visual feedback: listened podcasts show a checkmark and reduced opacity.
6. Empty filter state: "No podcasts match this filter." when filter yields no results.

### Files
- types/podcast.ts — PodcastEntry, PodcastProgress, Zod schemas
- lib/data/podcasts.json — 12 curated podcast entries
- lib/db/podcast-crud.ts — getPodcastData, getPodcastProgress, toggleMarkedListened
- app/podcasts/page.tsx — route page with level + topic filters
- lib/db/schema.ts — podcastProgress table (version 10)

Output findings as a Markdown list. Each finding: one-line title, which AC/constraint it violates, and evidence from the diff.
