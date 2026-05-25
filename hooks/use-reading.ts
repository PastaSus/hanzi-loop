'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Passage, PassageProgress } from '@/types/passage'
import { PassageProgressSchema } from '@/types/passage'
import { getAllPassages, getPassageById } from '@/lib/reading/passages'
import { getAllPassageProgress, completePassage, savePassageToReview } from '@/lib/db/passage-crud'
import { db } from '@/lib/db/schema'

interface UseReadingReturn {
  passages: Passage[]
  progressMap: Record<string, PassageProgress>
  getPassage: (id: string) => Passage | undefined
  handleComplete: (passageId: string, score: number, total: number) => Promise<void>
  handleSaveToReview: (passageId: string) => Promise<void>
  loading: boolean
  error: string | null
}

export function useReading(): UseReadingReturn {
  const [progressMap, setProgressMap] = useState<Record<string, PassageProgress>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const passages = getAllPassages()

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const allProgress = await getAllPassageProgress()
        if (!mounted) return
        const map: Record<string, PassageProgress> = {}
        for (const p of allProgress) {
          map[p.passageId] = p
        }
        setProgressMap(map)
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load reading progress')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const handleComplete = useCallback(async (passageId: string, score: number, total: number) => {
    await completePassage(passageId, score, total)
    const now = new Date().toISOString()
    setProgressMap((prev) => ({
      ...prev,
      [passageId]: {
        passageId,
        completed: true,
        quizScore: score,
        quizTotal: total,
        savedToReview: prev[passageId]?.savedToReview ?? false,
        completedAt: now,
        createdAt: prev[passageId]?.createdAt ?? now,
        updatedAt: now,
        syncStatus: 'local',
      } as PassageProgress,
    }))
  }, [])

  const handleSaveToReview = useCallback(async (passageId: string) => {
    const passage = getPassageById(passageId)
    if (!passage) return
    await savePassageToReview(passageId, passage.vocabulary, passage.title)
    setProgressMap((prev) => ({
      ...prev,
      [passageId]: {
        ...prev[passageId],
        savedToReview: true,
        updatedAt: new Date().toISOString(),
      } as PassageProgress,
    }))
  }, [])

  const getPassage = useCallback((id: string) => getPassageById(id), [])

  return {
    passages,
    progressMap,
    getPassage,
    handleComplete,
    handleSaveToReview,
    loading,
    error,
  }
}
