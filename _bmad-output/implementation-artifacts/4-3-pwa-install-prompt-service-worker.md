---
story_id: 4-3
story_key: 4-3-pwa-install-prompt-service-worker
epic: 4
title: PWA Install Prompt & Service Worker
status: completed
created: 2026-05-22T00:00:00Z
modified: 2026-05-22T14:00:00Z
---

# Story 4.3: PWA Install Prompt & Service Worker

## Story Header

**Story ID:** 4.3  
**Epic:** 4 — Navigation, Settings, PWA & Polish  
**Key:** 4-3-pwa-install-prompt-service-worker  
**Status:** done  

---

## User Story Statement

As a learner,
I want to install the app on my home screen and use it offline,
So that I can study anywhere without internet and access it like a native app.

---

## Acceptance Criteria (BDD Format)

### Criterion 1: PWA Install Prompt After Value Demonstrated

```gherkin
Given the app is loaded in a supported browser
When the user has completed their first review session
Then a PWA install prompt is shown (not on first visit — after value is demonstrated)
```

### Criterion 2: Standalone PWA Experience

```gherkin
Given the user accepts the install prompt
When the app is installed
Then it opens as a standalone window with no browser chrome
And the PWA manifest specifies the app name, icons, and theme colors
```

### Criterion 3: Offline Functionality via Service Worker

```gherkin
Given the app is installed and offline
When the user opens it
Then static assets (HTML, CSS, JS) load from the service worker cache
And the review flow works fully with no network (cards load from IndexedDB)
```

---

## Tasks / Subtasks

- [x] Create `public/manifest.json` with app metadata, icons, theme colors, shortcuts
- [x] Add manifest link and viewport meta tags in `app/layout.tsx`
- [x] Create `public/sw.js` — service worker with cache-first static asset strategy
  - [x] Cache HTML shell on install (/, /review, /decks, /progress, /settings, /offline)
  - [x] Network-first fallback for other requests
  - [x] Offline fallback to cached pages
  - [x] Cache cleanup on activate (remove old caches)
  - [x] Skip waiting and clients claim for immediate update
- [x] Create `hooks/use-service-worker.ts` — register SW, handle updates
- [x] Wire `useServiceWorker` in layout-client.tsx
- [x] Create `components/layout/pwa-install-prompt.tsx`
  - [x] Listen for `beforeinstallprompt` event
  - [x] Only show after first review session completed (checks IndexedDB reviewData)
  - [x] Install button triggers browser native install flow
  - [x] "Not now" dismisses with localStorage persistence
  - [x] Styled to match app design (bottom sheet, not intrusive)
- [x] Wire PWAInstallPrompt in layout-client.tsx
- [x] Create `app/offline/page.tsx` — offline fallback page
- [x] Verify build passes

---

## Dev Notes

### PWA Architecture

```
public/
├── manifest.json     ← Web app manifest (PWA metadata)
├── sw.js             ← Service worker (caching strategy)
└── favicon.ico       ← Used as app icon (192x192)

hooks/
└── use-service-worker.ts  ← React hook to register SW

components/layout/
└── pwa-install-prompt.tsx ← Install prompt UI component

app/
├── offline/page.tsx        ← Offline fallback page
├── layout.tsx              ← Manifest link, viewport meta
└── layout-client.tsx       ← Wires SW hook + install prompt
```

### Service Worker Caching Strategy

**Install (cache shell):**
- / (root)
- /review
- /decks
- /progress
- /settings
- /offline
- These are cached on install so the app shell works offline.

**Fetch (network-first with cache fallback):**
- For GET requests, try network first
- Cache successful responses for future offline use
- Fall back to cache on network failure
- For navigation requests, fall back to /offline if uncached

**Activate:**
- Delete old cache versions (hanzi-loop-static-v1)
- Claim all clients immediately

### PWA Manifest

- `start_url`: `/review` (review page is the default landing)
- `display`: `standalone` (no browser chrome)
- `theme_color`: `#0D0D0D` (Ink Black)
- `background_color`: `#F5F2EB` (Paper Cream)
- `orientation`: `portrait-primary`
- Includes shortcuts for Review and Decks

### Install Prompt Behavior

- Uses `beforeinstallprompt` event (Chrome, Edge, Samsung Internet)
- Checks IndexedDB `reviewData` table count > 0 before showing
- Shows 2 seconds after eligibility is confirmed (not jarring)
- "Not now" stores `pwa-install-dismissed` in localStorage
- Hidden during onboarding flow
- 10s timeout: if `beforeinstallprompt` doesn't fire, browser doesn't support it

### Browser Support

| Feature | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| Service Worker | ✅ | ✅ | ✅ | ✅ |
| PWA Install | ✅ | ✅ | ⚠️ (PWAs via FF for Android) | ⚠️ (PWAs via iOS 16.4+) |
| Cache API | ✅ | ✅ | ✅ | ✅ |
| IndexedDB Offline | ✅ | ✅ | ✅ | ✅ |

### Files Created/Modified

**New:**
- `public/manifest.json` — Web app manifest
- `public/sw.js` — Service worker
- `hooks/use-service-worker.ts` — SW registration hook
- `components/layout/pwa-install-prompt.tsx` — Install prompt UI
- `app/offline/page.tsx` — Offline fallback

**Modified:**
- `app/layout.tsx` — Added manifest link, viewport export
- `app/layout-client.tsx` — Wired service worker hook + install prompt

---

## Dev Agent Record

### Agent Model Used
Claude Haiku 4.5

### Completion Notes

1. **Service worker** created with cache-first strategy for static assets and offline fallback. No build plugin needed — plain `public/sw.js` avoids Next.js 16 Turbopack conflicts.

2. **PWA manifest** includes all required fields, shortcuts, and proper theming.

3. **Install prompt** properly defers until after first review session (checks IndexedDB reviewData count). Uses `beforeinstallprompt` event with localStorage dismissal tracking.

4. **Offline page** provides encouraging message that data is still local.

5. **Service worker registration** happens via a clean hook pattern in the layout, with update detection.

### Build Status
✅ Build passes cleanly with no errors or warnings

### File List
- `public/manifest.json` (NEW)
- `public/sw.js` (NEW)
- `hooks/use-service-worker.ts` (NEW)
- `components/layout/pwa-install-prompt.tsx` (NEW)
- `app/offline/page.tsx` (NEW)
- `app/layout.tsx` (UPDATED)
- `app/layout-client.tsx` (UPDATED)
