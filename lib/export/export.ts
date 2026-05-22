import { db } from '@/lib/db/schema'

interface ExportPayload {
  exportedAt: string
  version: 1
  user: {
    settings: {
      dailyGoal: number
      theme: 'light' | 'dark'
      onboardingComplete: boolean
    }
    totalXp: number
    currentStreak: number
    longestStreak: number
    lastPracticeDate: string | null
    streakFreezes: number
    todayXp: number
    todayDate: string
  }
  decks: Array<{
    id: string
    name: string
    description?: string
    cardCount: number
    isBuiltIn: boolean
  }>
  cards: Array<{
    id: string
    deckId: string
    character: string
    pinyin: string
    definition: string
    exampleSentence?: string
  }>
  reviewHistory: Array<{
    cardId: string
    easinessFactor: number
    repetitionCount: number
    interval: number
    nextReviewDate: string
    lastReviewDate: string | null
    qualityHistory: number[]
  }>
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function formatDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export async function gatherExportData(): Promise<ExportPayload> {
  const [users, decks, cards, reviewHistory] = await Promise.all([
    db.user.toArray(),
    db.deck.toArray(),
    db.card.toArray(),
    db.reviewData.toArray(),
  ])

  const user = users[0]
  if (!user) throw new Error('No user data found')

  return {
    exportedAt: new Date().toISOString(),
    version: 1 as const,
    user: {
      settings: { ...user.settings },
      totalXp: user.totalXp,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      lastPracticeDate: user.lastPracticeDate,
      streakFreezes: user.streakFreezes,
      todayXp: user.todayXp,
      todayDate: user.todayDate,
    },
    decks: decks.map((d) => ({
      id: d.id,
      name: d.name,
      description: d.description,
      cardCount: d.cardCount,
      isBuiltIn: d.isBuiltIn,
    })),
    cards: cards.map((c) => ({
      id: c.id,
      deckId: c.deckId,
      character: c.character,
      pinyin: c.pinyin,
      definition: c.definition,
      exampleSentence: c.exampleSentence,
    })),
    reviewHistory: reviewHistory.map((r) => ({
      cardId: r.cardId,
      easinessFactor: r.easinessFactor,
      repetitionCount: r.repetitionCount,
      interval: r.interval,
      nextReviewDate: r.nextReviewDate,
      lastReviewDate: r.lastReviewDate,
      qualityHistory: r.qualityHistory,
    })),
  }
}

export async function exportToJson(): Promise<void> {
  const data = await gatherExportData()
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const filename = `hanzi-loop-export-${formatDate()}.json`
  downloadBlob(blob, filename)
}

function escapeCsvField(value: unknown): string {
  const str = value == null ? '' : String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export async function exportToCsv(): Promise<void> {
  const data = await gatherExportData()

  const headers = [
    'cardId',
    'character',
    'pinyin',
    'definition',
    'deckId',
    'easinessFactor',
    'repetitionCount',
    'interval',
    'nextReviewDate',
    'lastReviewDate',
    'qualityHistory',
  ]

  const reviewMap = new Map<string, ExportPayload['reviewHistory'][number]>()
  for (const r of data.reviewHistory) {
    reviewMap.set(r.cardId, r)
  }

  const rows = data.cards.map((card) => {
    const review = reviewMap.get(card.id)
    return [
      card.id,
      card.character,
      card.pinyin,
      card.definition,
      card.deckId,
      review?.easinessFactor ?? '',
      review?.repetitionCount ?? '',
      review?.interval ?? '',
      review?.nextReviewDate ?? '',
      review?.lastReviewDate ?? '',
      review?.qualityHistory?.join(';') ?? '',
    ].map(escapeCsvField).join(',')
  })

  const csv = [headers.join(','), ...rows].join('\n')
  const bom = '\uFEFF'
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' })
  const filename = `hanzi-loop-export-${formatDate()}.csv`
  downloadBlob(blob, filename)
}
