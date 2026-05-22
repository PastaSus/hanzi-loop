'use client'

import type { UserStats } from '@/lib/db/stats-crud'

interface StatsOverviewProps {
  stats: UserStats
}

export function StatsOverview({ stats }: StatsOverviewProps) {
  const xpProgress = stats.dailyGoal > 0 ? Math.min((stats.todayXp / stats.dailyGoal) * 100, 100) : 0

  return (
    <div className="grid grid-cols-2 gap-4 mb-8">
      <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4 border border-amber-200">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">🔥</span>
          <span className="text-2xl font-bold text-amber-700">{stats.currentStreak}</span>
        </div>
        <div className="text-xs text-amber-600">Day Streak</div>
        <div className="text-[10px] text-amber-400 mt-0.5">Best: {stats.longestStreak}</div>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
        <div className="text-2xl font-bold text-green-700">{stats.totalXp.toLocaleString()}</div>
        <div className="text-xs text-green-600">Total XP</div>
        <div className="mt-2 bg-green-200 rounded-full h-1.5">
          <div
            className="bg-green-500 rounded-full h-1.5 transition-all duration-500"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
        <div className="text-[10px] text-green-400 mt-0.5">
          {stats.todayXp} / {stats.dailyGoal} today
        </div>
      </div>
    </div>
  )
}
