'use client'

import { useEffect, useState } from 'react'
import { db } from '@/lib/db/schema'

export function StreakBadge() {
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    async function load() {
      try {
        const user = await db.user.get('default')
        if (user) setStreak(user.currentStreak)
      } catch {
        // silently fail — badge just won't show
      }
    }
    load()

    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [])

  if (streak === 0) return null

  return (
    <span className="flex items-center gap-1 text-sm font-medium text-amber-600" title={`${streak}-day streak`}>
      <span className="text-base">🔥</span>
      <span>{streak}</span>
    </span>
  )
}
