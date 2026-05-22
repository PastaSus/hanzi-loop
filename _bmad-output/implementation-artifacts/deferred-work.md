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
