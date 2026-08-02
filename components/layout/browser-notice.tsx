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
      ? 'For the best experience, open Hanzi Loop in Chrome or Edge — Firefox lacks built-in Chinese audio and PWA install.'
      : 'For the best experience, install Hanzi Loop from Chrome or Edge. In Safari, use Share → Add to Home Screen.'

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 max-w-md mx-auto px-4"
    >
      <div className="bg-surface rounded-lg shadow-lg border border-border p-3 pr-2 flex items-center gap-3">
        <div className="shrink-0 flex items-center gap-1.5 text-warning">
          {browser.issues.includes('audio') ? (
            <VolumeX className="size-4" />
          ) : (
            <Download className="size-4" />
          )}
        </div>
        <p className="text-xs text-text-muted leading-snug">{text}</p>
        <button
          onClick={handleDismiss}
          className="shrink-0 p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted transition-colors"
          aria-label="Dismiss browser notice"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
