'use client'

import { useEffect, useState } from 'react'
import { X, Download, VolumeX } from 'lucide-react'

type BrowserIssue = 'install' | 'audio'

function detectBrowser(): { name: string; issues: BrowserIssue[] } {
  if (typeof window === 'undefined' || !navigator.userAgent) return { name: '', issues: [] }

  const ua = navigator.userAgent
  const isChromium = /Chromium|Chrome|CriOS|Edg\//i.test(ua)
  const isFirefox = /Firefox/i.test(ua)
  const isSafari = /Safari/i.test(ua) && !isChromium && !isFirefox

  if (isChromium) return { name: 'Chromium', issues: [] }
  if (isFirefox) return { name: 'Firefox', issues: ['install', 'audio'] }
  if (isSafari) return { name: 'Safari', issues: ['install'] }
  return { name: 'Unknown', issues: ['install'] }
}

export function BrowserNotice() {
  const [dismissed, setDismissed] = useState(false)
  const [browser, setBrowser] = useState<ReturnType<typeof detectBrowser> | null>(null)

  useEffect(() => {
    if (localStorage.getItem('hanzi-browser-notice-dismissed')) {
      setDismissed(true)
      return
    }
    setBrowser(detectBrowser())
  }, [])

  if (dismissed || !browser || browser.issues.length === 0) return null

  const handleDismiss = () => {
    localStorage.setItem('hanzi-browser-notice-dismissed', 'true')
    setDismissed(true)
  }

  const text =
    browser.name === 'Firefox'
      ? 'Firefox isn\'t fully supported: built-in Chinese audio and app install are unavailable. For the best experience, use Chrome or Edge.'
      : 'Install Hanzi Loop from your browser menu (Share → Add to Home Screen in Safari) for a native-like experience.'

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md mx-auto"
    >
      <div className="bg-surface rounded-lg shadow-lg border border-border p-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-warning">
            {browser.issues.includes('audio') ? (
              <VolumeX className="size-4" strokeWidth={1.75} />
            ) : (
              <Download className="size-4" strokeWidth={1.75} />
            )}
            <span className="text-sm font-semibold text-text">Browser support</span>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 -m-1 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted transition-colors"
            aria-label="Dismiss browser notice"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>
        <p className="text-xs text-text-muted leading-snug">{text}</p>
      </div>
    </div>
  )
}
