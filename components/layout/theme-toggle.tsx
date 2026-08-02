'use client'

import { useCallback } from 'react'
import { Moon, Sun } from 'lucide-react'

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
      className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg text-lg transition-colors text-text-muted hover:text-text"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
    </button>
  )
}
