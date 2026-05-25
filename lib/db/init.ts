import { db } from './schema'
import { HSK1_DECK_DATA } from './hsk1-seed'
import { cleanupDuplicateBuiltInDecks } from './cleanup'
import { generateUUID } from '@/lib/utils/uuid'
import { UserSchema, DeckSchema, CardSchema, ReviewDataSchema } from '@/types'
import type { User, Deck, Card, ReviewData, UserSettings } from '@/types'
import type { CedictEntry } from '@/types/dictionary'

const DB_TIMEOUT = 10000

function timedRace<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms)
    promise.then(
      (v) => { clearTimeout(timer); resolve(v) },
      (e) => { clearTimeout(timer); reject(e) },
    )
  })
}

function isLevelDbError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  const msg = error.message
  return msg.includes('SST file') ||
    msg.includes('compaction') ||
    msg.includes('write batch') ||
    msg.includes('write operation')
}

const HSK_LEVEL_NAMES: Record<number, string> = {
  2: 'HSK 2',
  3: 'HSK 3',
  4: 'HSK 4',
  5: 'HSK 5',
  6: 'HSK 6',
}

export async function initializeDatabase(): Promise<void> {
  await openWithRetry()

  try {
    await doInitialize()
    await seedAdditionalHskDecks()
    // Clean up any duplicate built-in decks from previous initialization bug
    const duplicatesRemoved = await cleanupDuplicateBuiltInDecks()
    if (duplicatesRemoved > 0) {
      console.log(`Cleaned up ${duplicatesRemoved} duplicate built-in decks`)
    }
  } catch (error) {
    console.error('Database seed failed:', error)
    throw new Error('Failed to initialize app data.')
  }
}

async function seedAdditionalHskDecks(): Promise<void> {
  try {
    const { loadCedictIndex, getAllEntries } = await import('@/lib/dictionary/cedict')
    await loadCedictIndex()
    const entries = getAllEntries()
    if (entries.length === 0) return

    const byLevel = new Map<number, CedictEntry[]>()
    for (const entry of entries) {
      if (entry.hskLevel && entry.hskLevel >= 2) {
        const list = byLevel.get(entry.hskLevel)
        if (list) list.push(entry)
        else byLevel.set(entry.hskLevel, [entry])
      }
    }

    const now = new Date().toISOString()

    for (const [level, levelEntries] of byLevel) {
      const deckName = HSK_LEVEL_NAMES[level]
      if (!deckName) continue

      const existing = await db.deck.toArray().then(decks => 
        decks.find(d => d.isBuiltIn && d.name === deckName)
      )
      if (existing) continue

      const deckId = generateUUID()

      const deckRecord: Deck = {
        id: deckId,
        name: deckName,
        description: `Official HSK ${level} vocabulary from CEDICT`,
        cardCount: levelEntries.length,
        isBuiltIn: true,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      }
      DeckSchema.parse(deckRecord)
      await db.deck.add(deckRecord)

      const cardsWithIds: Card[] = levelEntries.map((entry) => ({
        id: generateUUID(),
        deckId,
        character: entry.simplified,
        pinyin: entry.pinyin,
        definition: entry.definition,
        exampleSentence: undefined,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      }))

      for (const card of cardsWithIds) {
        CardSchema.parse(card)
      }
      await db.card.bulkAdd(cardsWithIds)

      const reviewDataRecords: ReviewData[] = cardsWithIds.map((card) => ({
        cardId: card.id,
        easinessFactor: 2.5,
        repetitionCount: 0,
        interval: 0,
        nextReviewDate: now,
        lastReviewDate: null,
        qualityHistory: [],
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      }))
      await db.reviewData.bulkAdd(reviewDataRecords)
    }
  } catch {
    console.warn('Failed to seed additional HSK decks from CEDICT — continuing without them.')
  }
}

async function openWithRetry(): Promise<void> {
  let timedOut = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const timeoutPromise = new Promise<void>((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true
      try { db.close() } catch { /* db may already be closed */ }
      reject(new Error('Database open timed out'))
    }, DB_TIMEOUT)
  })

  try {
    await Promise.race([db.open(), timeoutPromise])
  } catch (error) {
    if (timedOut) {
      throw new Error('Database is not responding. Please reload the page.')
    }
    if (isLevelDbError(error)) {
      throw new Error('Database error. Please reload the page or clear browser site data for this app.')
    }
    if (isSchemaError(error)) {
      console.warn('Incompatible database schema detected, resetting...')
      await db.delete()
      await db.open()
      return
    }
    throw error
  } finally {
    clearTimeout(timer)
  }
}

function isSchemaError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  const msg = error.message
  return msg.includes('Not yet support for changing primary key') ||
    msg.includes('UpgradeError')
}

async function doInitialize(): Promise<void> {
  const now = new Date().toISOString()

  await db.transaction('rw', db.user, db.deck, db.card, db.reviewData, async () => {
    const existingUsers = await timedRace(db.user.toArray(), DB_TIMEOUT, 'User read')

    if (existingUsers.length > 0) {
      return
    }

    const userId = generateUUID()
    const deckId = generateUUID()

    const defaultSettings: UserSettings = {
      dailyGoal: 20,
      theme: 'light',
      onboardingComplete: false,
    }

    const userRecord: User = {
      id: userId,
      createdAt: now,
      updatedAt: now,
      settings: defaultSettings,
      syncStatus: 'local',
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastPracticeDate: null,
      streakFreezes: 1,
      todayXp: 0,
      todayDate: new Date().toISOString().split('T')[0],
    }

    UserSchema.parse(userRecord)
    await db.user.add(userRecord)

    const deckRecord: Deck = {
      id: deckId,
      name: 'HSK 1',
      description: 'Official HSK 1 vocabulary (150-200 characters)',
      cardCount: HSK1_DECK_DATA.length,
      isBuiltIn: true,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'local',
    }

    DeckSchema.parse(deckRecord)
    await db.deck.add(deckRecord)

    const cardsWithIds: Card[] = HSK1_DECK_DATA.map((cardData) => ({
      id: generateUUID(),
      deckId,
      character: cardData.character,
      pinyin: cardData.pinyin,
      definition: cardData.definition,
      exampleSentence: cardData.exampleSentence,
      createdAt: now,
      updatedAt: now,
      syncStatus: 'local',
    }))

    for (const card of cardsWithIds) {
      CardSchema.parse(card)
    }
    await db.card.bulkAdd(cardsWithIds)

    const reviewDataRecords: ReviewData[] = cardsWithIds.map((card) => ({
      cardId: card.id,
      easinessFactor: 2.5,
      repetitionCount: 0,
      interval: 0,
      nextReviewDate: now,
      lastReviewDate: null,
      qualityHistory: [],
      createdAt: now,
      updatedAt: now,
      syncStatus: 'local',
    }))

    for (const rd of reviewDataRecords) {
      ReviewDataSchema.parse(rd)
    }
    await db.reviewData.bulkAdd(reviewDataRecords)
  })
}
