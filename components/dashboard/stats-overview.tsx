'use client'

import { Flame } from 'lucide-react'
import type { UserStats } from '@/lib/db/stats-crud'

interface StatsOverviewProps {
  stats: UserStats
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const xpProgress = stats.dailyGoal > 0 ? Math.min((stats.todayXp / stats.dailyGoal) * 100, 100) : 0

  return (
    <div className="grid grid-cols-2 gap-4 mb-8">
      <div className="bg-warning-soft rounded-xl p-4 border border-border">
        <div className="flex items-center gap-2 mb-1">
          <Flame size={20} strokeWidth={2} className="text-warning" />
          <span className="text-2xl font-bold text-warning">{stats.currentStreak}</span>
        </div>
        <div className="text-xs text-warning">Day Streak</div>
        <div className="text-[10px] text-text-muted mt-0.5">Best: {stats.longestStreak}</div>
      </div>

      <div className="bg-success-soft rounded-xl p-4 border border-border">
        <div className="text-2xl font-bold text-success">{stats.totalXp.toLocaleString()}</div>
        <div className="text-xs text-success">Total XP</div>
        <div className="mt-2 bg-surface-muted rounded-full h-1.5">
          <div
            className="bg-success rounded-full h-1.5 transition-all duration-500"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
        <div className="text-[10px] text-text-muted mt-0.5">
          {stats.todayXp} / {stats.dailyGoal} today
        </div>
      </div>
    </div>
  )
}
