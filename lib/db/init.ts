import { db } from './schema'
import { HSK1_DECK_DATA } from './hsk1-seed'
import { generateUUID } from '@/lib/utils/uuid'
import { UserSchema, DeckSchema, CardSchema, ReviewDataSchema } from '@/types'
import type { User, Deck, Card, ReviewData, UserSettings } from '@/types'

/**
 * Initialize the hanzi-loop database with default data and schema.
 * 
 * This function:
 * 1. Checks if a User record exists (first-time setup detection)
 * 2. Creates a User record if this is the first launch
 * 3. Seeds the HSK 1 Deck and Cards
 * 4. Creates ReviewData records with default SM-2 values
 * 
 * **Idempotent:** Safe to call multiple times. Subsequent calls will return early
 * if User record already exists.
 * 
 * @throws {Error} If database operations fail
 */
export async function initializeDatabase(): Promise<void> {
  try {
    await db.open()
  } catch (error) {
    if (error instanceof Error && (error.message.includes('Not yet support for changing primary key') || error.message.includes('UpgradeError'))) {
      console.warn('Incompatible database schema detected, resetting...')
      await db.delete()
      await db.open()
    } else {
      throw error
    }
  }

  try {
    await doInitialize()
  } catch (error) {
    console.error('Database initialization failed:', error)
    throw new Error(`Failed to initialize database: ${error instanceof Error ? error.message : String(error)}`)
  }
}

async function doInitialize(): Promise<void> {
  try {
    const now = new Date().toISOString()

    await db.transaction('rw', db.user, db.deck, db.card, db.reviewData, async () => {
      const existingUsers = await db.user.toArray()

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
  } catch (error) {
    console.error('Database initialization failed:', error)
    throw new Error(`Failed to initialize database: ${error instanceof Error ? error.message : String(error)}`)
  }
}
