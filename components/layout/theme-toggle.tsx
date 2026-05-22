'use client'

import { useCallback } from 'react'

interface ThemeToggleProps {
  theme: 'light' | 'dark'
  onToggle: (theme: 'light' | 'dark') => void
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const handleToggle = useCallback(() => {
    onToggle(theme === 'light' ? 'dark' : 'light')
  }, [theme, onToggle])

  return (
    <button
      onClick={handleToggle}
      className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg text-lg transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  )
}
