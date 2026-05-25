# Investigation Findings: Duplicate Built-in Decks and Uneven Card Distribution

## Summary
The investigation identified TWO critical bugs causing the issues observed in the /decks route:

1. **Duplicate Built-in Decks**: HSK 2-6 decks are created multiple times on each app reload
2. **Uneven Card Distribution**: Only HSK-1 has 100+ cards while others have very few cards in CEDICT

---

## Issue 1: Duplicate Built-in Decks (HSK 2-6)

### Root Cause
**File**: `lib/db/init.ts`, line 71
**Problem**: Type mismatch in Dexie's `where` clause query

```typescript
// PROBLEMATIC CODE:
const existing = await db.deck.where({ isBuiltIn: 1 }).filter((d) => d.name === deckName).first()
```

### The Bug
- The `Deck` interface defines `isBuiltIn: boolean` (stores as `true`/`false`)
- The query searches for `isBuiltIn: 1` (numeric value, not boolean)
- In Dexie.js IndexedDB, `boolean true !== number 1` at the storage level
- **Result**: The query ALWAYS returns `null/undefined` even if built-in decks exist
- The check `if (existing) continue` ALWAYS fails
- **Every time `initializeDatabase()` is called, new duplicate HSK 2-6 decks are created**

### Why This Happens
1. User opens the app → `useInitializeDb` hook calls `initializeDatabase()`
2. `seedAdditionalHskDecks()` tries to check if HSK 2-6 decks already exist
3. Query fails due to type mismatch → thinks decks don't exist
4. Creates HSK 2-6 decks again
5. User reloads page or app re-initializes → process repeats, creating more duplicates

### How Many Decks Should Exist
- **HSK 1**: 1 deck (always created in `doInitialize()`)
- **HSK 2**: 1 deck (created in `seedAdditionalHskDecks()`)
- **HSK 3**: 1 deck (created in `seedAdditionalHskDecks()`)
- **HSK 4**: 1 deck (created in `seedAdditionalHskDecks()`)
- **HSK 5**: 1 deck (created in `seedAdditionalHskDecks()`)
- **HSK 6**: 1 deck (created in `seedAdditionalHskDecks()`)
- **Total**: 6 built-in decks should exist (1 per level)

### Current State
- Multiple duplicate copies of HSK 2-6 decks exist in the database
- Each duplicate has identical data but different UUIDs
- Users see repeated deck entries on the /decks page

---

## Issue 2: Uneven Card Distribution Across HSK Levels

### Root Cause
**File**: `public/data/cedict.json`
**Problem**: CEDICT data is extremely sparse outside HSK-1

### Card Count by HSK Level in CEDICT
```
HSK 1: 101 entries (in CEDICT JSON)
HSK 2: 7 entries
HSK 3: 3 entries
HSK 4: 2 entries
HSK 5: 1 entry
HSK 6: 1 entry
```

### Comparison with Seed Data
```
HSK 1: 152 entries (from hsk1-seed.ts hard-coded data)
HSK 2-6: 0 entries (no hard-coded seed data available)
```

### Why HSK-1 Has 100+ Cards
- **HSK 1**: Uses `HSK1_DECK_DATA` from `lib/db/hsk1-seed.ts` (hand-curated list of 152 characters)
- **HSK 2-6**: Relies only on CEDICT data which has minimal HSK level metadata
- The CEDICT data appears to be incomplete or only partially tagged with HSK levels

### Actual Cards in Each Deck (as created)
```
HSK 1: 152 cards (from hard-coded seed)
HSK 2: 7 cards (from CEDICT)
HSK 3: 3 cards (from CEDICT)
HSK 4: 2 cards (from CEDICT)
HSK 5: 1 card (from CEDICT)
HSK 6: 1 card (from CEDICT)
```

### Why This Distribution Exists
1. HSK 1 has a dedicated seed file with curated vocabulary for beginners
2. HSK 2-6 depend on CEDICT having proper `hskLevel` metadata
3. CEDICT likely sourced from an incomplete database export
4. Only ~115 entries across HSK 2-6 vs ~1000+ expected for proper HSK curriculum

### How to Fix
- Either curate seed data for HSK 2-6 levels (like HSK1_DECK_DATA)
- Or find/use a more complete CEDICT with full HSK level metadata
- Or replace with official HSK vocabulary lists

---

## Code Locations and Creation Flow

### Where Built-in Decks Are Created

**1. HSK 1 Deck Creation**
- **File**: `lib/db/init.ts`, lines 165-250 (`doInitialize()`)
- **Trigger**: First time app loads (checked via `db.user.toArray()`)
- **Data Source**: `HSK1_DECK_DATA` from `lib/db/hsk1-seed.ts`
- **Card Count**: 152 cards
- **Idempotency**: Protected by checking if user record exists

**2. HSK 2-6 Deck Creation**
- **File**: `lib/db/init.ts`, lines 49-123 (`seedAdditionalHskDecks()`)
- **Trigger**: After `doInitialize()`, runs every time `initializeDatabase()` is called
- **Data Source**: CEDICT data from `public/data/cedict.json`
- **Card Counts**: 7, 3, 2, 1, 1 respectively
- **Idempotency**: BROKEN due to boolean/number type mismatch in query

### Database Schema

**File**: `lib/db/schema.ts`
```typescript
deck: 'id, isBuiltIn'  // Primary key is 'id', secondary index on 'isBuiltIn'
```

**Issue**: No unique constraint on deck name, only on deck ID
- Multiple decks can have the same name
- Multiple decks can have same isBuiltIn value
- Duplicate decks are allowed by the schema

### Deck Retrieval

**File**: `lib/db/deck-crud.ts`, lines 5-11
```typescript
export async function getAllDecks(): Promise<Deck[]> {
  return await db.deck.toArray()  // Returns ALL decks, including duplicates
}
```

**Issue**: No deduplication logic, returns all records in table

---

## How Decks Are Used

**File**: `app/decks/page.tsx`, lines 78-79
```typescript
const builtInDecks = decks.filter(d => d.isBuiltIn)
const customDecks = decks.filter(d => !d.isBuiltIn)
```

**Result**: If 5 duplicate HSK 2 decks exist, all 5 are displayed to the user

---

## Why initializeDatabase() Can Be Called Multiple Times

**File**: `hooks/useInitializeDb.ts`
- Called in `app/layout-client.tsx` via `useInitializeDb()` hook
- Hook has `useEffect(() => { ... }, [])` - empty dependency array
- Runs once per component mount (safe, won't run multiple times per session)
- But if page is reloaded, the hook runs again
- If database errors occur and user clicks "Reload Page", `initializeDatabase()` runs again
- **Each call to `initializeDatabase()` that reaches `seedAdditionalHskDecks()` will create duplicates**

---

## Database Transaction Context

**File**: `lib/db/init.ts`, lines 168-250
```typescript
await db.transaction('rw', db.user, db.deck, db.card, db.reviewData, async () => {
  const existingUsers = await db.user.toArray()
  if (existingUsers.length > 0) {
    return  // Prevents re-initialization if user already exists
  }
  // ... creates HSK 1 deck
})
```

**Analysis**:
- `doInitialize()` has transaction safety via user record check
- `seedAdditionalHskDecks()` has NO transaction wrapper
- `seedAdditionalHskDecks()` runs independently after `doInitialize()` completes
- Multiple calls to `seedAdditionalHskDecks()` will always try to create decks (due to the boolean query bug)

---

## Summary of Findings

### Places Where Built-in Decks Are Created
1. **`lib/db/init.ts:doInitialize()`** - HSK 1 only (protected by user record check)
2. **`lib/db/init.ts:seedAdditionalHskDecks()`** - HSK 2-6 (BROKEN deduplication)

### Duplicate Prevention Issues
- HSK 1: ✅ Protected by checking `existingUsers.length > 0`
- HSK 2-6: ❌ Query uses `where({ isBuiltIn: 1 })` which doesn't match `boolean true`
- Result: HSK 2-6 decks are created on every `initializeDatabase()` call

### How Many Decks Should Exist Per HSK Level
- HSK 1: **1 deck** (152 cards)
- HSK 2: **1 deck** (7 cards from CEDICT)
- HSK 3: **1 deck** (3 cards from CEDICT)
- HSK 4: **1 deck** (2 cards from CEDICT)
- HSK 5: **1 deck** (1 card from CEDICT)
- HSK 6: **1 deck** (1 card from CEDICT)
- **Total**: 6 built-in decks with proper distribution

### Why Only HSK-1 Has 100+ Cards
- HSK 1 has dedicated hard-coded seed data (152 cards)
- HSK 2-6 depend entirely on CEDICT having HSK level metadata
- CEDICT only has ~7 entries with hskLevel 2, ~3 for level 3, etc.
- This indicates CEDICT data is incomplete or not properly tagged

### Code That Can Create Duplicates
- **Only** `lib/db/init.ts:seedAdditionalHskDecks()` can create duplicates
- Specifically line 71's query: `db.deck.where({ isBuiltIn: 1 })`
- This query ALWAYS fails to find existing HSK 2-6 decks
- So it proceeds to create them every time

---

## Recommended Fixes

### Fix 1: Correct the Boolean Query (Priority: CRITICAL)
```typescript
// BEFORE (line 71):
const existing = await db.d
