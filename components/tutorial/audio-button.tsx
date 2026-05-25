'use client'

import { useState } from 'react'
import { speak } from '@/lib/utils/audio'

interface AudioButtonProps {
  audioText: string
  label?: string
  className?: string
}

export function AudioButton({ audioText, label, className = '' }: AudioButtonProps) {
  const [playing, setPlaying] = useState(false)

  const handlePlay = async () => {
    if (playing) return
    setPlaying(true)
    try {
      await speak(audioText)
    } catch {
    } finally {
      setPlaying(false)
    }
  }

  return (
    <button
      onClick={handlePlay}
      disabled={playing}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition-colors bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-800/40 disabled:opacity-50 ${className}`}
      title={`Play: ${audioText}`}
    >
      {playing ? '...' : label || '🔊'}
    </button>
  )
}
