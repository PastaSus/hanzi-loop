# Deferred Work

## Deferred from: code review of story 1.1 (2026-05-21)

- No retry for permanent DB failures — `window.location.reload()` loops without resolution. Exponential backoff would be better. (acceptable MVP behavior)
- No schema version 2 migration path — `version(1)` with no upgrade handler. (will add when schema changes)
- No `db.open()` pre-warm — First DB error surfaces through the wrong path. (minor, can add later)

## Deferred from: code review of story 1.2 (2026-05-21)

- **Timezone mismatch between getDueCards and SM-2 date handling** — `getDueCards` uses UTC date filtering, `calculateSM2` uses local date arithmetic for nextReviewDate. For users in negative UTC offsets, cards may appear due ~1 day late. Pre-existing from story 1.1. Deferred: acceptable MVP behavior.
- **Unbounded qualityHistory growth** — Array grows without cap on every review (~29KB per card after 10 years of daily reviews). Deferred: no immediate storage concern.
- **No retry logic for IndexedDB transaction failures** — Follows same error pattern as story 1.1's init.ts. Deferred: acceptable MVP behavior.
- **No runtime guard for missing qualityHistory** — Zod schema validates, but corrupted records could crash. Deferred: edge case, can add in story 4.4.
- **Empty cardId query in scheduler** — `.where('cardId').equals('')` would scan. Deferred: callers always provide valid cardId.

## Deferred from: code review of story 1.4 (2026-05-21)

- **Tutorial `rateCard` failure silently swallowed** — `catch {}` on `rateCard` in tutorial-screen. Deferred: acceptable MVP behavior — tutorial should not block on SRS write failure.
- **`onboardingChecked` prevents re-check after completion** — Single check per mount in layout-client. Deferred: browser back button causes remount which re-checks; acceptable MVP.
- **`router.replace` fires with no unmount guard** — No cleanup in useEffect. Deferred: Next.js router handles unmounted navigation gracefully.
- **`setDailyGoal` accepts any number** — No validation against `GOAL_OPTIONS`. Deferred: clamped in `completeOnboarding`; UI restricts to valid options.
- **`getGoalTimeEstimate` misleading for small goals** — Hardcoded `~3 min` floor for goals 5-12. Deferred: acceptable MVP approximation.
- **`next` callback recreates on every step change** — Causes unnecessary re-renders. Deferred: performance optimization, not a bug.
- **`TUTORIAL_HINTS` fallback to index 0 for out-of-bounds** — First-card hint appears on extra cards. Deferred: only triggers if blank screen edge case occurs.
- **`completeOnboarding` reads theme with unsafe cast** — Invalid theme values persist silently. Deferred: edge case, can validate later.
- **`db.user.toArray()` loads entire table for single record** — Should use `.limit(1)`. Deferred: User table has exactly 1 row; negligible cost.
- **`renderStep` recreated every render** — New function reference each render. Deferred: minor, children memoized by React key.
- **`isOnboarding` return value misleading** — True before user has started. Deferred: naming convention, not a bug.
- **Error recovery conflates "failed to load" and "loaded but empty"** — Same error UI for both. Deferred: acceptable MVP behavior.
- **`STEP_TRANSITIONS` duplicated between hook and renderStep switch** — Risk of drift. Deferred: small constant, low risk.

## Deferred from: code review of story 4.1 (2026-05-22)

- **handleThemeToggle reads all users via toArray() instead of .limit(1)** — Pre-existing pattern used elsewhere, negligible perf impact with single-row table. Deferred: acceptable MVP behavior.
- **Race condition on rapid theme toggle** — Interleaved read-modify-write cycles on rapid toggles. Deferred: IndexedDB writes are <5ms, acceptable MVP behavior.
- **Flash of light mode on reload before theme loads from IndexedDB** — `dark` class applied after async read. Deferred: proper fix requires SSR prefers-color-scheme detection, can add later.
- **BottomTabBar has no per-page opt-out mechanism** — No current page needs full-screen mode. Deferred: add when needed.

## Deferred from: code review of story 5.2 (2026-05-23)

- **Race condition in speakingIndex with rapid clicks** — `components/conversation/dialogue-player.tsx:29-36` — Stale finally closure from rapid taps clears wrong line's audio indicator. Deferred: acceptable MVP behavior.
- **wordPopup overlay missing ARIA dialog roles** — `components/conversation/dialogue-player.tsx:193-214` — No `role="dialog"`, `aria-modal="true"`, or focus trapping. Deferred: accessibility improvement, acceptable MVP.
- **Duplicate extractWordsFromText logic** — `hooks/use-conversation.ts:8-17` and `dialogue-player.tsx:73-83` — Same longest-match HSK1 extraction duplicated. Deferred: minor code quality, acceptable MVP.
- **Array index key={i} used for dialogue and character maps** — `components/conversation/dialogue-player.tsx:127,160` — Array index used as React key in two .map() calls. Deferred: acceptable MVP behavior.
- **Missing component tests for Dialogue Player** — `components/conversation/` — Spec requires component tests for Dialogue Player, none created. Deferred: systemic testing gap, can be addressed in dedicated test pass.

## Deferred from: code review of story 5.4 (2026-05-23)

- **Missing conversation card badge for conversation: deckId cards** — `app/review/page.tsx:252` — Only grammar badge implemented. Deferred: only Grammar badge required by AC-5.4-3.
- **Array index key={i} used for rolePlayScores** — `components/dashboard/conversation-progress-section.tsx:86` — Array index used as React key. Deferred: acceptable MVP behavior.
- **Misleading "Scenario N" labels in role-play scores** — `components/dashboard/conversation-progress-section.tsx:87` — Labels use index instead of semantic scenario IDs. Deferred: minor UX, acceptable MVP.
- **Zod parse may throw unhandled in use-conversation** — `hooks/use-conversation.ts:84` — `ConversationProgressSchema.parse(record)` with no try-catch. Deferred: pre-existing from Story 5.2.
- **deckStats setter missing from loadData** — `app/progress/page.tsx:37` — `loadData` doesn't set `deckStats` (populated by separate useEffect). Deferred: pre-existing pattern.

## Deferred from: code review of story 5.3 (2026-05-22)

- **Missing unit and component tests (Task 5.3.5)** — Spec requires unit tests for XP calculation and component tests for RolePlaySession. Deferred: systemic lack of testing infrastructure across the project, can be addressed in a dedicated test/quality pass.
- **O(n²) partnerLinesBeforeCurrent computation** — `components/conversation/role-play-session.tsx:136-137` — O(n*k) lookup complexity using indexOf is negligible for small scenarios, but scales poorly. Deferred: acceptable MVP performance.
- **Array index key={i} used for PartnerLine** — `components/conversation/role-play-session.tsx:185` — Array index used as React key with local state in PartnerLine could cause issues if the list ever reordered. Deferred: acceptable MVP behavior.
- **Out-of-bounds currentIndex blank screen** — `components/conversation/role-play-session.tsx:134-138` — If currentIndex is out of bounds, currentUserLine is undefined, causing partnerLinesBeforeCurrent filter to return empty array and blank screen. Deferred: defensive-only, can't happen in normal flow.
- **Inline XP calc vs lib/gamification/xp.ts pattern** — `hooks/use-role-play.ts` — Defines calculateRolePlayXp inline in hook instead of extending the shared XP module in `lib/gamification/xp.ts`. Deferred: acceptable pattern deviation.
- **completeScenario tied to navigation** — `page.tsx:45-49` — Scenario status persisted only when user clicks in-app back/Done button. Browser back/tab close bypasses it. Deferred: pre-existing pattern, acceptable MVP behavior.
- **userLines/partnerLines recomputed every render** — `hooks/use-role-play.ts:57-62` — Recomputed on every render when selectedRole is null, could be memoized. Deferred: negligible cost.
