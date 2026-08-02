'use client'

import { useState } from 'react'
import { Volume2 } from 'lucide-react'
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
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition-colors bg-warning-soft text-warning hover:bg-warning/20 disabled:opacity-50 ${className}`}
      title={`Play: ${audioText}`}
    >
      {playing ? '...' : label || <Volume2 className="w-4 h-4" />}
    </button>
  )
}
