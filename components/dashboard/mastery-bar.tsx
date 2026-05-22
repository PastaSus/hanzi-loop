'use client'

import type { CardStatusCounts } from '@/lib/db/stats-crud'

interface MasteryBarProps {
  counts: CardStatusCounts
  showLabel?: boolean
}

const STATUS_CONFIG = {
  new: { label: 'New', color: 'bg-slate-400', textColor: 'text-slate-500' },
  learning: { label: 'Learning', color: 'bg-blue-400', textColor: 'text-blue-600' },
  review: { label: 'Review', color: 'bg-amber-400', textColor: 'text-amber-600' },
  mastered: { label: 'Mastered', color: 'bg-green-400', textColor: 'text-green-600' },
} as const

type StatusKey = keyof typeof STATUS_CONFIG

export function MasteryBar({ counts, showLabel = true }: MasteryBarProps) {
  const total = counts.total || 1

  return (
    <div>
      {showLabel && (
        <div className="flex justify-between text-xs text-slate-500 mb-1.5">
          <span>Mastery Progress</span>
          <span className="font-semibold text-green-600">{Math.round((counts.mastered / total) * 100)}%</span>
        </div>
      )}
      <div className="flex h-2 rounded-full overflow-hidden bg-slate-100">
        {(Object.keys(STATUS_CONFIG) as StatusKey[]).map((key) => {
          const pct = (counts[key] / total) * 100
          if (pct === 0) return null
          return (
            <div
              key={key}
              className={STATUS_CONFIG[key].color}
              style={{ width: `${pct}%` }}
              title={`${STATUS_CONFIG[key].label}: ${counts[key]}`}
            />
          )
        })}
      </div>
      {showLabel && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs">
          {(Object.keys(STATUS_CONFIG) as StatusKey[]).map((key) => (
            <span key={key} className={STATUS_CONFIG[key].textColor}>
              {STATUS_CONFIG[key].label}: {counts[key]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
