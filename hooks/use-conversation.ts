'use client'

import { useState, useEffect, useCallback } from 'react'
import type { ConversationScenario, ConversationProgress } from '@/types'
import { ConversationProgressSchema } from '@/types'
import { CONVERSATION_SCENARIOS, getScenarioById } from '@/lib/conversation/scenarios'
import { db } from '@/lib/db/schema'
import { generateUUID } from '@/lib/utils/uuid'
import { HSK1_DECK_DATA } from '@/lib/db/hsk1-seed'

function extractWordsFromText(text: string): string[] {
  const found = new Set<string>()
  const sorted = [...HSK1_DECK_DATA].sort((a, b) => b.character.length - a.character.length)
  for (const entry of sorted) {
    if (text.includes(entry.character)) {
      found.add(entry.character)
    }
  }
  return Array.from(found)
}

interface UseConversationReturn {
  scenarios: ConversationScenario[]
  progressMap: Record<string, ConversationProgress>
  getScenario: (id: string) => ConversationScenario | undefined
  completeScenario: (scenarioId: string) => Promise<void>
  addVocabularyToDeck: (scenarioId: string, words: string[]) => Promise<void>
  loading: boolean
  error: string | null
}

export function useConversation(): UseConversationReturn {
  const [progressMap, setProgressMap] = useState<Record<string, ConversationProgress>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const allProgress = await db.conversationProgress.toArray()
        if (!mounted) return
        const map: Record<string, ConversationProgress> = {}
        for (const p of allProgress) {
          map[p.scenarioId] = p
        }
        setProgressMap(map)
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load conversation progress')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const completeScenario = useCallback(async (scenarioId: string) => {
    const now = new Date().toISOString()
    await db.transaction('rw', db.conversationProgress, async () => {
      const existing = await db.conversationProgress.where({ scenarioId }).first()
      if (existing?.id) {
        const update = {
          completed: true,
          completedAt: now,
          updatedAt: now,
          syncStatus: 'local' as const,
        }
        ConversationProgressSchema.partial().parse(update)
        await db.conversationProgress.update(existing.id, update)
      } else {
        const record = {
          scenarioId,
          completed: true as const,
          completedAt: now,
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local' as const,
          extractedVocabularyCount: 0,
          lastRolePlayXp: 0,
        }
        ConversationProgressSchema.parse(record)
        await db.conversationProgress.add(record)
      }
    })

    setProgressMap((prev) => {
      const existing = prev[scenarioId]
      const updated: ConversationProgress = {
        scenarioId,
        completed: true,
        completedAt: now,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        syncStatus: 'local',
        extractedVocabularyCount: existing?.extractedVocabularyCount ?? 0,
        lastRolePlayXp: existing?.lastRolePlayXp ?? 0,
      }
      ConversationProgressSchema.parse(updated)
      return { ...prev, [scenarioId]: updated }
    })
  }, [])

  const addVocabularyToDeck = useCallback(async (_scenarioId: string, words: string[]) => {
    const now = new Date().toISOString()
    const deckId = 'conversation:vocabulary'

    await db.transaction('rw', db.card, db.reviewData, async () => {
      const existingCards = await db.card.where({ deckId }).toArray()
      const existingCharacters = new Set(existingCards.map((c) => c.character))

      const cards: Array<{
        id: string
        deckId: string
        character: string
        pinyin: string
        definition: string
        createdAt: string
        updatedAt: string
        syncStatus: 'local'
      }> = []
      const reviewDataEntries: Array<{
        cardId: string
        easinessFactor: number
        repetitionCount: number
        interval: number
        nextReviewDate: string
        lastReviewDate: null
        qualityHistory: never[]
        createdAt: string
        updatedAt: string
        syncStatus: 'local'
      }> = []

      const allUserCards = await db.card.toArray()
      const allKnownCharacters = new Set(allUserCards.map((c) => c.character))

      for (const word of words) {
        if (existingCharacters.has(word) || allKnownCharacters.has(word)) continue
        const cardId = generateUUID()
        const info = HSK1_DECK_DATA.find((c) => c.character === word)
        cards.push({
          id: cardId,
          deckId,
          character: word,
          pinyin: info?.pinyin || '',
          definition: info?.definition || '(Conversation vocabulary)',
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local',
        })
        reviewDataEntries.push({
          cardId,
          easinessFactor: 2.5,
          repetitionCount: 0,
          interval: 0,
          nextReviewDate: now,
          lastReviewDate: null,
          qualityHistory: [],
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local',
        })
      }

      if (cards.length > 0) {
        await db.card.bulkAdd(cards)
        await db.reviewData.bulkAdd(reviewDataEntries)
      }
    })
  }, [])

  const getScenario = useCallback((id: string) => getScenarioById(id), [])

  return {
    scenarios: CONVERSATION_SCENARIOS,
    progressMap,
    getScenario,
    completeScenario,
    addVocabularyToDeck,
    loading,
    error,
  }
}
