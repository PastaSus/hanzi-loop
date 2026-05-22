'use client'

import { useEffect, useState, useCallback } from 'react'
import { db } from '@/lib/db/schema'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface PWAInstallPromptProps {
  rememberDismissal?: boolean
}

export function PWAInstallPrompt({ rememberDismissal = true }: PWAInstallPromptProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [checkedEligibility, setCheckedEligibility] = useState(false)

  useEffect(() => {
    if (rememberDismissal) {
      const wasDismissed = localStorage.getItem('pwa-install-dismissed')
      if (wasDismissed) {
        setDismissed(true)
        return
      }
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setCheckedEligibility(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // If beforeinstallprompt didn't fire within 10s, browser doesn't support PWA install
    const timeoutId = setTimeout(() => {
      setCheckedEligibility(true)
    }, 10000)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      clearTimeout(timeoutId)
    }
  }, [rememberDismissal])

  useEffect(() => {
    if (!deferredPrompt || !checkedEligibility || showPrompt) return

    let timerId: ReturnType<typeof setTimeout> | undefined

    async function checkSessionCompleted() {
      try {
        const reviewCount = await db.reviewData.count()
        if (reviewCount > 0) {
          timerId = setTimeout(() => setShowPrompt(true), 2000)
        }
      } catch {
        // DB not available yet
      }
    }

    checkSessionCompleted()

    return () => {
      if (timerId) clearTimeout(timerId)
    }
  }, [deferredPrompt, checkedEligibility, showPrompt])

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice

    if (outcome === 'accepted') {
      localStorage.removeItem('pwa-install-dismissed')
    } else {
      if (rememberDismissal) {
        localStorage.setItem('pwa-install-dismissed', 'true')
      }
    }

    setShowPrompt(false)
    setDeferredPrompt(null)
  }, [deferredPrompt, rememberDismissal])

  const handleDismiss = useCallback(() => {
    if (rememberDismissal) {
      localStorage.setItem('pwa-install-dismissed', 'true')
    }
    setShowPrompt(false)
  }, [rememberDismissal])

  if (!showPrompt || dismissed || !deferredPrompt) return null

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 max-w-md mx-auto">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4 border border-amber-200 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
          Install Hanzi Loop
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
          Study offline and access your app like a native app on your home screen.
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleInstall}
            className="flex-1 px-3 py-2 bg-vermillion text-white font-medium text-sm rounded-lg hover:bg-red-700 transition-colors"
            aria-label="Install Hanzi Loop app"
          >
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="flex-1 px-3 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-medium text-sm rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            aria-label="Dismiss install prompt"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  )
}
