# Story 5.4: Grammar & Conversation Progress Tracking

Status: done

## Story

As a learner,
I want to track which grammar points I've studied and how I'm progressing in conversations,
so that I know what to review next and can see my growth across all content types.

## Acceptance Criteria

1. **AC-5.4-1**: Progress tab shows a "Grammar" section with: total grammar points studied, mastery level per point (`new`/`learning`/`mastered`), and count of grammar cards due for review.

2. **AC-5.4-2**: Progress tab shows a "Conversations" section with: total scenarios completed, vocabulary extracted count, and role-play scores (last XP earned per scenario).

3. **AC-5.4-3**: Grammar cards in the review queue display a "Grammar" badge on the flashcard front/back.

## Tasks / Subtasks

- [ ] Task 5.4.1: Add grammar stats functions to `lib/db/grammar-crud.ts` (AC: 5.4-1)
  - [ ] Add `getGrammarStats()` returning `{ totalStudied: number, byStatus: { new, learning, mastered }, dueForReviewCount: number }`
  - [ ] "Due for review" = count of cards in `grammar:*` decks where `nextReviewDate <= today` AND `repetitionCount > 0` (due) OR `repetitionCount === 0` (new)

- [ ] Task 5.4.2: Add conversation stats functions (AC: 5.4-2)
  - [ ] Create `lib/db/conversation-crud.ts` with `getConversationStats()` returning `{ completedScenarios: number, totalVocabularyExtracted: number, rolePlayScores: Array<{ scenarioId, lastRolePlayXp }> }`
  - [ ] Sum `extractedVocabularyCount` and collect `lastRolePlayXp` from `conversationProgress` records where `completed === true`

- [ ] Task 5.4.3: Build GrammarProgressSection component (AC: 5.4-1)
  - [ ] Create `components/dashboard/grammar-progress-section.tsx`
  - [ ] Shows: total studied / total available (e.g. "3 of 5 lessons"), breakdown by mastery status, due-for-review count
  - [ ] Links to `/grammar` for more detail
  - [ ] Handle loading, empty (no grammar lessons studied), and error states

- [ ] Task 5.4.4: Build ConversationProgressSection component (AC: 5.4-2)
  - [ ] Create `components/dashboard/conversation-progress-section.tsx`
  - [ ] Shows: completed scenarios / total available, vocabulary extracted count, role-play XP per scenario
  - [ ] Links to `/conversation` for more detail
  - [ ] Handle loading, empty (no conversations done), and error states

- [ ] Task 5.4.5: Update Progress page with new sections (AC: 5.4-1, 5.4-2)
  - [ ] Modify `app/progress/page.tsx` to load grammar + conversation stats alongside existing data
  - [ ] Render GrammarProgressSection and ConversationProgressSection below Deck Statistics

- [ ] Task 5.4.6: Add Grammar badge to review flashcards (AC: 5.4-3)
  - [ ] Modify `components/review/flashcard.tsx` to accept optional `badge` prop
  - [ ] Grammar badge: small "Grammar" tag with green styling shown on card front/back
  - [ ] Pass badge from `app/review/page.tsx` by checking if `card.deckId` starts with `grammar:`

## Dev Notes

### Architecture

- **Data sources**:
  - Grammar progress: `db.grammarProgress` table (records with `grammarLessonId`, `status`, `accuracy`)
  - Grammar cards: `db.card` where `deckId` starts with `grammar:` prefix
  - Conversation progress: `db.conversationProgress` table (records with `scenarioId`, `completed`, `extractedVocabularyCount`, `lastRolePlayXp`)
  - Total available: `GRAMMAR_LESSONS.length` (5 lessons) and `CONVERSATION_SCENARIOS.length` (3 scenarios)

- **Deck ID conventions** (already established):
  - Grammar companion cards: `deckId = 'grammar:<lessonId>'` (set in `use-grammar-lesson.ts:77`)
  - Conversation vocabulary deck: `deckId = 'conversation:vocabulary'` (set in `use-conversation.ts:98`)

- **Grammar stats calculation**: Count `grammarProgress` records for total studied; group by `status` field; count cards where `deckId` starts with `grammar:` and `nextReviewDate <= today` for due count.

- **Conversation stats calculation**: Filter `conversationProgress` where `completed === true`; sum `extractedVocabularyCount`; collect `lastRolePlayXp` values.

### Existing Patterns to Follow

- **Stats functions**: Follow pattern of `lib/db/stats-crud.ts` — async functions that throw descriptive errors, use `db.table.toArray()` for queries
- **Dashboard components**: Follow pattern of `components/dashboard/stats-overview.tsx` etc. — accept props, render card-style sections with Tailwind styling, handle null/empty data
- **Progress page data loading**: Follow existing `loadData` pattern in `app/progress/page.tsx` using `useCallback` + `useEffect` with `Promise.all`

### Files to Create (NEW)

- `lib/db/conversation-crud.ts` — conversation stats query functions
- `components/dashboard/grammar-progress-section.tsx` — grammar progress UI
- `components/dashboard/conversation-progress-section.tsx` — conversation progress UI

### Files to Modify (UPDATE)

- `lib/db/grammar-crud.ts` — add `getGrammarStats()` function
- `app/progress/page.tsx` — load new stats, render new sections
- `components/review/flashcard.tsx` — add optional `badge` prop + rendering
- `app/review/page.tsx` — pass badge to Flashcard when card.deckId starts with `grammar:`

### Grammar Badge Implementation

```tsx
// In flashcard.tsx - add optional badge prop
interface FlashcardProps {
  card: Card
  showAnswer?: boolean
  onFlip?: (showAnswer: boolean) => void
  badge?: { text: string; className?: string }
}

// Render badge on both front and back faces
{badge && (
  <span className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full ${badge.className || 'bg-green-100 text-green-700'}`}>
    {badge.text}
  </span>
)}

// In review/page.tsx - pass badge
const cardBadge = currentCard?.deckId?.startsWith('grammar:')
  ? { text: 'Grammar', className: 'bg-green-100 text-green-700 border border-green-300' }
  : undefined

<Flashcard card={currentCard} showAnswer={showAnswer} onFlip={() => { if (!showAnswer) flip() }} badge={cardBadge} />
```

### Testing Requirements

- Unit tests for `getGrammarStats()` — verify counts with seeded data
- Unit tests for `getConversationStats()` — verify with mock progress records
- Component tests for GrammarProgressSection (loading, empty, populated states)
- Component tests for ConversationProgressSection (loading, empty, populated states)
- Component test for Flashcard with badge prop
- All 190+ existing tests must continue to pass

### References

- [Source: epics.md#L677-L695] Story 5.4 acceptance criteria
- [Source: app/progress/page.tsx] Existing progress page structure
- [Source: lib/db/grammar-crud.ts] Existing grammar CRUD functions
- [Source: hooks/use-grammar-lesson.ts:77] Grammar deckId convention (`grammar:<lessonId>`)
- [Source: hooks/use-conversation.ts:98] Conversation vocabulary deckId (`conversation:vocabulary`)
- [Source: components/review/flashcard.tsx] Flashcard component to modify for badge
- [Source: lib/grammar/lessons.ts] 5 grammar lessons (total available)
- [Source: lib/conversation/scenarios.ts] 3 conversation scenarios (total available)
- [Source: lib/gamification/streak.test.ts] Test pattern for stats functions
- [Source: components/dashboard/stats-overview.tsx] Dashboard section component pattern

### Review Findings

- [x] [Review][Patch] grammarError/conversationError states are dead code [app/progress/page.tsx:17-18,28-29,48] — Fixed: switched to Promise.allSettled, wiring per-error setters.
- [x] [Review][Patch] Promise.all kills all data on single fetch failure [app/progress/page.tsx:37] — Fixed: migrated to Promise.allSettled with per-result handling.
- [x] [Review][Patch] NaN percentage when totalAvailable is negative [components/dashboard/conversation-progress-section.tsx:54] — Fixed: clamped with Math.min(100, Math.max(0, ...)).
- [x] [Review][Patch] Error message swallowed in ConversationProgressSection [components/dashboard/conversation-progress-section.tsx:42] — Fixed: surfaces error.message.
- [x] [Review][Patch] upsertConversationProgress doesn't validate negative counts [lib/db/conversation-crud.ts:37-44] — Fixed: added ConversationProgressSchema.omit().parse() before write.

- [x] [Review][Defer] Missing conversation card badge for conversation: deckId cards [app/review/page.tsx:252] — Deferred: only Grammar badge required by AC-5.4-3.
- [x] [Review][Defer] Array index key={i} used for rolePlayScores [components/dashboard/conversation-progress-section.tsx:86] — Deferred: acceptable MVP behavior.
- [x] [Review][Defer] Misleading "Scenario N" labels in role-play scores [components/dashboard/conversation-progress-section.tsx:87] — Deferred: labels use index instead of semantic scenario IDs.
- [x] [Review][Defer] Zod parse may throw unhandled in use-conversation [hooks/use-conversation.ts:84] — Deferred: pre-existing from Story 5.2.
- [x] [Review][Defer] deckStats setter missing from loadData [app/progress/page.tsx:37] — Deferred: pre-existing pattern, deckStats populated by separate useEffect.

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
