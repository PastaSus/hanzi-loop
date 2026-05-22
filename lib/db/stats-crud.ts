import { db } from './schema'
import type { ReviewData } from '@/types'

export interface CardStatusCounts {
  new: number
  learning: number
  review: number
  mastered: number
  total: number
}

export interface UserStats {
  totalXp: number
  currentStreak: number
  longestStreak: number
  todayXp: number
  dailyGoal: number
  cardsByStatus: CardStatusCounts
}

export interface ForecastDay {
  date: string
  count: number
}

export interface DeckStats {
  deckId: string
  deckName: string
  totalCards: number
  dueToday: number
  accuracy: number | null
  cardsByStatus: CardStatusCounts
  masteryPercentage: number
}

export interface DeckSummary {
  deckId: string
  deckName: string
  totalCards: number
  masteredCount: number
  dueToday: number
  accuracy: number | null
}

export function classifyStatus(rd: ReviewData): 'new' | 'learning' | 'review' | 'mastered' {
  if (rd.repetitionCount === 0) return 'new'
  if (rd.repetitionCount < 3) return 'learning'
  if (rd.interval >= 21) return 'mastered'
  return 'review'
}

export async function getUserStats(): Promise<UserStats> {
  const user = await db.user.get('default')
  if (!user) {
    return {
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      todayXp: 0,
      dailyGoal: 20,
      cardsByStatus: { new: 0, learning: 0, review: 0, mastered: 0, total: 0 },
    }
  }

  const allReviewData = await db.reviewData.toArray()
  const counts: CardStatusCounts = { new: 0, learning: 0, review: 0, mastered: 0, total: allReviewData.length }

  for (const rd of allReviewData) {
    const status = classifyStatus(rd)
    counts[status]++
  }

  return {
    totalXp: user.totalXp ?? 0,
    currentStreak: user.currentStreak ?? 0,
    longestStreak: user.longestStreak ?? 0,
    todayXp: user.todayXp ?? 0,
    dailyGoal: user.settings?.dailyGoal ?? 20,
    cardsByStatus: counts,
  }
}

export async function getReviewForecast(days: number = 7): Promise<ForecastDay[]> {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  const forecast: ForecastDay[] = []
  const allReviewData = await db.reviewData.toArray()

  for (let i = 0; i < days; i++) {
    const day = new Date(today)
    day.setUTCDate(day.getUTCDate() + i)
    const dayEnd = new Date(day)
    dayEnd.setUTCHours(23, 59, 59, 999)

    const dateStr = day.toISOString().split('T')[0]
    const count = allReviewData.filter((rd) => {
      if (rd.interval >= 21) return false
      if (!rd.nextReviewDate) return false
      return rd.nextReviewDate <= dayEnd.toISOString()
    }).length

    forecast.push({ date: dateStr, count })
  }

  return forecast
}

export async function getDeckStats(deckId?: string): Promise<DeckStats[]> {
  let decks
  if (deckId) {
    const deck = await db.deck.get(deckId)
    decks = deck ? [deck] : []
  } else {
    decks = await db.deck.toArray()
  }

  const allCards = await db.card.toArray()
  const allReviewData = await db.reviewData.toArray()
  const today = new Date().toISOString().split('T')[0]

  const results: DeckStats[] = []

  for (const deck of decks) {
    const deckCards = allCards.filter((c) => c.deckId === deck.id)
    const deckCardIds = new Set(deckCards.map((c) => c.id))
    const deckReviewData = allReviewData.filter((rd) => deckCardIds.has(rd.cardId))

    const counts: CardStatusCounts = { new: 0, learning: 0, review: 0, mastered: 0, total: deckCards.length }

    let totalQuality = 0
    let totalReviews = 0

    for (const rd of deckReviewData) {
      const status = classifyStatus(rd)
      counts[status]++

      const history = rd.qualityHistory
      if (Array.isArray(history) && history.length > 0) {
        totalQuality += history.reduce((a, b) => a + b, 0)
        totalReviews += history.length
      }
    }

    const dueToday = deckReviewData.filter((rd) => {
      const reviewDate = rd.nextReviewDate
      if (!reviewDate || typeof reviewDate !== 'string') return false
      return reviewDate.split('T')[0] <= today && rd.repetitionCount > 0
    }).length
    const newDueToday = deckReviewData.filter((rd) => rd.repetitionCount === 0).length
    const accuracy = totalReviews > 0 ? Math.round((totalQuality / totalReviews) * 100) / 100 : null

    results.push({
      deckId: deck.id,
      deckName: deck.name,
      totalCards: deckCards.length,
      dueToday: dueToday + newDueToday,
      accuracy,
      cardsByStatus: counts,
      masteryPercentage: counts.total > 0 ? Math.round((counts.mastered / counts.total) * 100) : 0,
    })
  }

  return results
}

export async function getAllDeckSummaries(): Promise<DeckSummary[]> {
  const stats = await getDeckStats()
  return stats.map((s) => ({
    deckId: s.deckId,
    deckName: s.deckName,
    totalCards: s.totalCards,
    masteredCount: s.cardsByStatus.mastered,
    dueToday: s.dueToday,
    accuracy: s.accuracy,
  }))
}
