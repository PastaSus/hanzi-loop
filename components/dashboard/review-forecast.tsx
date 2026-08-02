'use client'

import type { ForecastDay } from '@/lib/db/stats-crud'

interface ReviewForecastProps {
  forecast: ForecastDay[]
}

export function ReviewForecast({ forecast }: ReviewForecastProps) {
  const maxCount = Math.max(...forecast.map((d) => d.count), 1)

  const dayLabels = forecast.map((d) => {
    const date = new Date(d.date + 'T00:00:00Z')
    return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
  })

  return (
    <div className="bg-surface rounded-xl p-4 border border-border">
      <h3 className="text-sm font-semibold text-text-muted mb-3">Review Forecast</h3>
      <div className="flex items-end gap-2 h-24">
        {forecast.map((day, i) => {
          const height = maxCount > 0 ? (day.count / maxCount) * 100 : 0
          return (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] text-text-muted font-medium">{day.count}</span>
              <div
                className={`w-full rounded-t transition-all duration-300 ${day.count > 0 ? 'bg-info' : 'bg-surface-muted'}`}
                style={{ height: `${Math.max(height, day.count > 0 ? 4 : 2)}%` }}
              />
              <span className="text-[10px] text-text-muted">{dayLabels[i]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
