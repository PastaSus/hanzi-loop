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
    <div className="bg-white rounded-xl p-4 border border-slate-200">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Review Forecast</h3>
      <div className="flex items-end gap-2 h-24">
        {forecast.map((day, i) => {
          const height = maxCount > 0 ? (day.count / maxCount) * 100 : 0
          return (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] text-slate-400 font-medium">{day.count}</span>
              <div
                className={`w-full rounded-t transition-all duration-300 ${day.count > 0 ? 'bg-blue-400' : 'bg-slate-100'}`}
                style={{ height: `${Math.max(height, day.count > 0 ? 4 : 2)}%` }}
              />
              <span className="text-[10px] text-slate-500">{dayLabels[i]}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
