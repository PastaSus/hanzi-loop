---
story_id: 7-3
story_key: 7-3-podcast-links-page
epic: 7
title: Podcast Links Page
status: done
created: 2026-05-23
modified: 2026-05-25
---

# Story 7.3: Podcast Links Page

## Story Header

**Story ID:** 7.3
**Epic:** 7 — Active Recall Modes
**Key:** 7-3-podcast-links-page
**Status:** done
**Priority:** Medium

---

## User Story Statement

As a learner,
I want a curated page of Chinese-learning podcasts organized by level and topic,
So that I can find listening practice resources outside the app.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: Podcast Listing

```gherkin
Given I open the Podcasts page
When the page loads
Then I see a list of external Chinese-learning podcasts with: name, description, language level, topic, and approximate episode length
And podcasts are filterable by HSK level (1-6) and topic (daily life, news, culture, business)
```

### Criterion 2: External Links

```gherkin
Given I find a podcast I'm interested in
When I tap its link
Then it opens in the system browser (external URL)
```

### Criterion 3: Progress Tracking

```gherkin
Given I listen to a podcast
When I return to the app
Then I can check "Mark as listened" (persisted to podcastProgress IndexedDB table)
```

### Criterion 4: Data Source

```gherkin
Given podcast data is stored
When the page loads
Then listings are read from bundled podcasts.json — no external API calls
```

---

## Dev Notes

### Files to Create/Modify

**`app/podcasts/page.tsx`** — Podcast links page
- Filter bar: HSK level dropdown + topic dropdown
- Podcast list with cards (name, description, level badge, topic tags, length)
- "Mark listened" checkbox per item

**`lib/data/podcasts.json`** — Podcast data bundle
```typescript
interface PodcastEntry {
  id: string
  name: string
  description: string
  level: 1 | 2 | 3 | 4 | 5 | 6 | 'all'
  topic: 'daily-life' | 'news' | 'culture' | 'business'
  url: string
  approximateLength: string  // e.g., "15-20 min"
  hostLanguage: 'Chinese' | 'English' | 'Bilingual'
}
```

### New Dexie.js Table
- `podcastProgress`: `{ podcastId, markedListened, timestamp }`

### UI States
- **Default**: All podcasts shown (no filter selected)
- **Filtered**: Only matching podcasts shown
- **Empty filter**: "No podcasts match this filter."
- **Listened toggled**: Visual checkmark, persisted on toggle

## Implementation Record

### Files Created
- `types/podcast.ts` — PodcastEntry, PodcastProgress type definitions + Zod schema
- `lib/data/podcasts.json` — 12 curated Chinese-learning podcasts (all levels/topics)
- `lib/db/podcast-crud.ts` — getPodcastData, getPodcastProgress, toggleMarkedListened
- `app/podcasts/page.tsx` — Route page with HSK level + topic filters, mark-listened toggle

### Files Modified
- `lib/db/schema.ts` — Added podcastProgress table (version 10)
- `components/layout/bottom-tab-bar.tsx` — Added More tab with overflow panel

### Change Log
- 2026-05-25: Initial implementation — podcast data, CRUD, route, filters (368/368 pass)

## Review Findings

### Patch

- [ ] [Review][Patch] Module-level Zod `.parse()` crashes app at import if `podcasts.json` invalid [`lib/db/podcast-crud.ts:8-9`] — `PodcastEntrySchema.parse(entry)` runs at module evaluation time. Any data validation error is fatal (ZodError at import) and unrecoverable. Wrap in a lazy function called from `getPodcastData()`.
- [ ] [Review][Patch] `handleToggle` optimistic update with no rollback on DB error [`app/podcasts/page.tsx:57-69`] — React state is optimistically toggled before `toggleMarkedListened` resolves. If the DB write fails, UI is permanently out of sync with no recovery path.
- [ ] [Review][Patch] Flash of unfiltered podcasts before progress loads [`app/podcasts/page.tsx`] — Podcast list renders immediately from synchronous `getPodcastData()`, while listened progress is async. Content briefly shows without listened indicators.
- [ ] [Review][Patch] `getPodcastData()` returns mutable shared reference [`lib/db/podcast-crud.ts:12-14`] — Returns the module-level `validatedPodcasts` array. Caller mutation (e.g., `.sort()`) corrupts the shared cache globally.

### Defer

- [x] [Review][Defer] No cross-tab sync for podcast progress — Pre-existing architecture pattern; entire app uses per-tab Dexie queries without BroadcastChannel or observers.

### Dismissed

- `TOPIC_LABELS` unused — false positive, IS referenced at line 156 in topic badge rendering.

---
