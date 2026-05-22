'use client'

import { useEffect, useRef, useState } from 'react'

interface StreakCelebrationProps {
  streak: number
  onDismiss: () => void
}

export function StreakCelebration({ streak, onDismiss }: StreakCelebrationProps) {
  const [visible, setVisible] = useState(true)
  const onDismissRef = useRef(onDismiss)
  onDismissRef.current = onDismiss

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      onDismissRef.current()
    }, 3500)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in"
      onClick={() => { setVisible(false); onDismiss() }}
      role="dialog"
      aria-modal="true"
      aria-label="Streak milestone celebration"
    >
      <div className="text-center animate-bounce-in">
        <div className="text-7xl mb-4">🎉</div>
        <h2 className="text-3xl font-bold text-white mb-2">{streak}-Day Streak!</h2>
        <p className="text-white/80 text-lg">Keep the momentum going!</p>
      </div>

      {/* Confetti stars */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute text-2xl animate-float-up"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${60 + Math.random() * 30}%`,
            animationDelay: `${i * 0.15}s`,
            opacity: 0,
          }}
        >
          {['⭐', '✨', '🌟', '💫', '🎊', '🎉'][i % 6]}
        </div>
      ))}
    </div>
  )
}
