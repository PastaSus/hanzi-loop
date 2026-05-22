'use client'

import { useEffect, useState, useCallback } from 'react'
import { db } from '@/lib/db/schema'
import { getGoalOptions, getGoalTimeEstimate } from '@/lib/db/onboarding'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { exportToJson, exportToCsv } from '@/lib/export/export'

export default function SettingsPage() {
  const [dailyGoal, setDailyGoal] = useState(20)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [loaded, setLoaded] = useState(false)
  const [exporting, setExporting] = useState<'json' | 'csv' | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)

  const goalOptions = getGoalOptions()

  useEffect(() => {
    document.title = 'Settings - Hanzi Loop'
  }, [])

  useEffect(() => {
    let mounted = true
    db.user.toArray()
      .then((users) => {
        if (!mounted || users.length === 0) return
        setDailyGoal(users[0].settings?.dailyGoal ?? 20)
        setTheme(users[0].settings?.theme ?? 'light')
        setLoaded(true)
      })
      .catch(() => {
        if (mounted) setLoaded(true)
      })
    return () => { mounted = false }
  }, [])

  const handleGoalChange = useCallback(async (newGoal: number) => {
    const clamped = Math.min(50, Math.max(5, newGoal))
    const rounded = goalOptions.reduce((prev, curr) =>
      Math.abs(curr - clamped) < Math.abs(prev - clamped) ? curr : prev
    )
    setDailyGoal(rounded)
    try {
      const users = await db.user.toArray()
      if (users.length === 0) return
      await db.user.update(users[0].id, {
        settings: { ...users[0].settings, dailyGoal: rounded },
        updatedAt: new Date().toISOString(),
      })
    } catch {
      // persistence failed — UI already updated
    }
  }, [goalOptions])

  const handleThemeToggle = useCallback(async (newTheme: 'light' | 'dark') => {
    setTheme(newTheme)
    document.documentElement.classList.toggle('dark', newTheme === 'dark')
    try {
      const users = await db.user.toArray()
      if (users.length === 0) return
      await db.user.update(users[0].id, {
        settings: { ...users[0].settings, theme: newTheme },
        updatedAt: new Date().toISOString(),
      })
    } catch {
      // persistence failed — visual toggle already applied
    }
  }, [])

  const handleExport = useCallback(async (format: 'json' | 'csv') => {
    setExporting(format)
    setExportError(null)
    try {
      if (format === 'json') {
        await exportToJson()
      } else {
        await exportToCsv()
      }
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setExporting(null)
    }
  }, [])

  const currentGoalIndex = goalOptions.indexOf(dailyGoal)

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>

        {loaded ? (
          <>
            {/* Daily Goal */}
            <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-amber-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">Daily XP Goal</h2>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    if (currentGoalIndex > 0) handleGoalChange(goalOptions[currentGoalIndex - 1])
                  }}
                  disabled={currentGoalIndex <= 0}
                  className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg bg-amber-100 dark:bg-slate-700 text-amber-700 dark:text-amber-300 text-xl font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-200 dark:hover:bg-slate-600 transition-colors"
                  aria-label="Decrease daily goal"
                >
                  −
                </button>
                <div className="text-center">
                  <span className="text-3xl font-bold text-amber-600 dark:text-amber-400">{dailyGoal}</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400 ml-1">XP</span>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{getGoalTimeEstimate(dailyGoal)}</p>
                </div>
                <button
                  onClick={() => {
                    if (currentGoalIndex < goalOptions.length - 1) handleGoalChange(goalOptions[currentGoalIndex + 1])
                  }}
                  disabled={currentGoalIndex >= goalOptions.length - 1}
                  className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg bg-amber-100 dark:bg-slate-700 text-amber-700 dark:text-amber-300 text-xl font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-200 dark:hover:bg-slate-600 transition-colors"
                  aria-label="Increase daily goal"
                >
                  +
                </button>
              </div>
            </section>

            {/* Theme */}
            <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-amber-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">Appearance</h2>
              <div className="flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  {theme === 'light' ? 'Light Mode' : 'Dark Mode'}
                </span>
                <ThemeToggle theme={theme} onToggle={handleThemeToggle} />
              </div>
            </section>

            {/* Export */}
            <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-amber-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">Export Data</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Download all your data — decks, cards, review history, and settings.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => handleExport('json')}
                  disabled={exporting !== null}
                  className="flex-1 min-h-[48px] px-4 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-medium transition-colors"
                >
                  {exporting === 'json' ? 'Exporting...' : 'Export JSON'}
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  disabled={exporting !== null}
                  className="flex-1 min-h-[48px] px-4 rounded-lg bg-slate-600 hover:bg-slate-700 disabled:bg-slate-400 text-white font-medium transition-colors"
                >
                  {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
                </button>
              </div>
              {exportError && (
                <p className="mt-3 text-sm text-red-600 dark:text-red-400">{exportError}</p>
              )}
            </section>

            {/* Privacy Note */}
            <section className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-amber-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-3">Privacy</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                All your data stays on this device. There are no accounts, no sign-ups, and no data sent to any server.
                Your progress never leaves your device unless you export it.
              </p>
            </section>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 dark:text-slate-500">Loading settings...</p>
          </div>
        )}
      </div>
    </div>
  )
}
