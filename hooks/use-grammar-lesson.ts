'use client'

import { useState, useEffect, useCallback } from 'react'
import type { GrammarLesson, GrammarProgress } from '@/types'
import { GrammarProgressSchema } from '@/types'
import { GRAMMAR_LESSONS, getGrammarLessonById } from '@/lib/grammar/lessons'
import { getAllGrammarProgress } from '@/lib/db/grammar-crud'
import { db } from '@/lib/db/schema'
import { generateUUID } from '@/lib/utils/uuid'

interface UseGrammarLessonReturn {
  lessons: GrammarLesson[]
  progressMap: Record<string, GrammarProgress>
  getLesson: (id: string) => GrammarLesson | undefined
  completeLesson: (lessonId: string) => Promise<void>
  loading: boolean
  error: string | null
}

export function useGrammarLesson(): UseGrammarLessonReturn {
  const [progressMap, setProgressMap] = useState<Record<string, GrammarProgress>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const allProgress = await getAllGrammarProgress()
        if (!mounted) return
        const map: Record<string, GrammarProgress> = {}
        for (const p of allProgress) {
          map[p.grammarLessonId] = p
        }
        setProgressMap(map)
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load grammar progress')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const completeLesson = useCallback(async (lessonId: string) => {
    const lesson = getGrammarLessonById(lessonId)
    if (!lesson) throw new Error(`Lesson not found: ${lessonId}`)
    const now = new Date().toISOString()

    await db.transaction('rw', db.grammarProgress, db.card, db.reviewData, async () => {
      const existing = await db.grammarProgress.where({ grammarLessonId: lessonId }).first()
      if (existing?.id) {
        await db.grammarProgress.update(existing.id, {
          status: 'learning',
          lastReviewed: now,
          accuracy: 1,
          completedAt: now,
          updatedAt: now,
          syncStatus: 'local',
        })
      } else {
        const record = {
          grammarLessonId: lessonId,
          status: 'learning' as const,
          lastReviewed: now,
          accuracy: 1,
          completedAt: now,
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local' as const,
        }
        GrammarProgressSchema.parse(record)
        await db.grammarProgress.add(record)
      }

      const grammarDeckId = `grammar:${lessonId}`
      const existingCards = await db.card.where({ deckId: grammarDeckId }).toArray()
      if (existingCards.length === 0) {
        const examples = lesson.examples.slice(0, 3)
        const cards = examples.map((ex) => ({
          id: generateUUID(),
          deckId: grammarDeckId,
          character: ex.sentence,
          pinyin: ex.pinyin,
          definition: `[Grammar] ${lesson.patternName} - ${ex.translation}`,
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local' as const,
        }))
        const reviewDataEntries = cards.map((card) => ({
          cardId: card.id,
          easinessFactor: 2.5,
          repetitionCount: 0,
          interval: 0,
          nextReviewDate: now,
          lastReviewDate: null,
          qualityHistory: [],
          createdAt: now,
          updatedAt: now,
          syncStatus: 'local' as const,
        }))
        await db.card.bulkAdd(cards)
        await db.reviewData.bulkAdd(reviewDataEntries)
      }
    })

    setProgressMap((prev) => ({
      ...prev,
      [lessonId]: {
        grammarLessonId: lessonId,
        status: 'learning',
        lastReviewed: now,
        accuracy: 1,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'local',
      } as GrammarProgress,
    }))
  }, [])

  const getLesson = useCallback((id: string) => getGrammarLessonById(id), [])

  return {
    lessons: GRAMMAR_LESSONS,
    progressMap,
    getLesson,
    completeLesson,
    loading,
    error,
  }
}
