'use client'

import type { CardStatusCounts } from '@/lib/db/stats-crud'

interface MasteryBarProps {
  counts: CardStatusCounts
  showLabel?: boolean
}

const STATUS_CONFIG = {
  new: { label: 'New', color: 'bg-border', textColor: 'text-text-muted' },
  learning: { label: 'Learning', color: 'bg-info', textColor: 'text-info' },
  review: { label: 'Review', color: 'bg-warning', textColor: 'text-warning' },
  mastered: { label: 'Mastered', color: 'bg-success', textColor: 'text-success' },
} as const

type StatusKey = keyof typeof STATUS_CONFIG

export function MasteryBar({ counts, showLabel = true }: MasteryBarProps) {
  const total = counts.total || 1

  return (
    <div>
      {showLabel && (
        <div className="flex justify-between text-xs text-text-muted mb-1.5">
          <span>Mastery Progress</span>
          <span className="font-semibold text-success">{Math.round((counts.mastered / total) * 100)}%</span>
        </div>
      )}
      <div className="flex h-2 rounded-full overflow-hidden bg-surface-muted">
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
