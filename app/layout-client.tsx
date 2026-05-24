'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useInitializeDb } from '@/hooks/useInitializeDb'
import { checkOnboardingStatus } from '@/lib/db/onboarding'
import { ReactNode } from 'react'
import { StreakBadge } from '@/components/layout/streak-badge'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { BottomTabBar } from '@/components/layout/bottom-tab-bar'
import { ToastProvider } from '@/components/ui/toast'
import { PWAInstallPrompt } from '@/components/layout/pwa-install-prompt'
import { DictionaryProvider } from '@/contexts/dictionary-context'
import { InlineLookup } from '@/components/dictionary/inline-lookup'
import { db } from '@/lib/db/schema'
import { useServiceWorker } from '@/hooks/use-service-worker'

interface RootLayoutClientProps {
  children: ReactNode
}

const ONBOARDING_PATH = '/onboarding'
const REVIEW_PATH = '/review'

function getReloadCount(): number {
  if (typeof window === 'undefined') return 0
  try {
    const count = parseInt(sessionStorage.getItem('reloadCount') || '0', 10)
    return isNaN(count) ? 0 : count
  } catch {
    return 0
  }
}

function incrementReloadCount(): void {
  if (typeof window === 'undefined') return
  try {
    const count = getReloadCount()
    sessionStorage.setItem('reloadCount', String(count + 1))
  } catch {
    // sessionStorage unavailable (e.g. Safari private browsing)
  }
}

export function RootLayoutClient({ children }: RootLayoutClientProps) {
  const { isLoading, error, isInitialized } = useInitializeDb()
  const pathname = usePathname()
  const [onboardingChecked, setOnboardingChecked] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [themeLoaded, setThemeLoaded] = useState(false)

  useServiceWorker()

  const [initTimedOut, setInitTimedOut] = useState(false)
  const loadingStateRef = useRef({ isLoading, onboardingChecked, themeLoaded })
  loadingStateRef.current = { isLoading, onboardingChecked, themeLoaded }

  useEffect(() => {
    const timer = setTimeout(() => {
      const s = loadingStateRef.current
      if (s.isLoading || !s.onboardingChecked || !s.themeLoaded) {
        setInitTimedOut(true)
      }
    }, 25000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isInitialized) return
    let mounted = true
    db.user.toArray()
      .then((users) => {
        if (!mounted) return
        if (users.length > 0) {
          const t = users[0].settings?.theme || 'light'
          setTheme(t)
          document.documentElement.classList.toggle('dark', t === 'dark')
        }
        setThemeLoaded(true)
      })
      .catch(() => {
        if (mounted) setThemeLoaded(true)
      })
    return () => { mounted = false }
  }, [isInitialized])

  const handleThemeToggle = useCallback(async (newTheme: 'light' | 'dark') => {
    setTheme(newTheme)
    document.documentElement.classList.toggle('dark', newTheme === 'dark')
    try {
      const users = await db.user.toArray()
      if (users.length === 0) {
        console.warn('Theme toggle: no user record found, preference not persisted')
        return
      }
      await db.user.update(users[0].id, {
        settings: { ...users[0].settings, theme: newTheme },
        updatedAt: new Date().toISOString(),
      })
    } catch (err) {
      console.warn('Theme toggle: failed to persist preference', err)
    }
  }, [])

  useEffect(() => {
    if (!isInitialized || onboardingChecked) return

    async function check() {
      try {
        const needsOnboarding = await checkOnboardingStatus()
        setOnboardingChecked(true)
        if (needsOnboarding && pathname !== ONBOARDING_PATH) {
          window.location.replace(ONBOARDING_PATH)
        } else if (!needsOnboarding && pathname === ONBOARDING_PATH) {
          window.location.replace(REVIEW_PATH)
        }
      } catch (error) {
        console.error('Onboarding check failed:', error)
        setOnboardingChecked(true)
      }
    }

    const timeoutId = setTimeout(check, 0)
    return () => clearTimeout(timeoutId)
  }, [isInitialized, pathname, onboardingChecked])

  if (error) {
    const reloadCount = getReloadCount()
    const maxReloads = 3
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50 dark:bg-red-950 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Database Error</h1>
          <p className="text-slate-700 dark:text-slate-300 mb-4">{error.message || 'Failed to initialize the database'}</p>
          {reloadCount < maxReloads ? (
            <button
              onClick={() => { incrementReloadCount(); window.location.reload() }}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Reload Page
            </button>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Unable to load the database after multiple attempts. Please try again later.</p>
          )}
        </div>
      </div>
    )
  }

  if (initTimedOut) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50 dark:bg-red-950 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Not Responding</h1>
          <p className="text-slate-700 dark:text-slate-300 mb-4">
            The app is taking too long to start. This usually happens when the local database is corrupted.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Try clearing site data for this app in Chrome DevTools &gt; Application &gt; Storage &gt; Clear site data, then reload.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    )
  }

  if (isLoading || !onboardingChecked || !themeLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-paper dark:bg-ink">
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 dark:bg-slate-700 animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-blue-200 dark:border-slate-600 border-t-blue-600 dark:border-t-blue-400"></div>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-300 font-medium">Initializing app...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper dark:bg-ink">
      {pathname !== ONBOARDING_PATH && (
        <header className="bg-paper/90 dark:bg-ink/90 backdrop-blur-sm border-b border-amber-200 dark:border-slate-700 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-slate-100">Hanzi Loop</span>
            <div className="flex items-center gap-1">
              <StreakBadge />
              <ThemeToggle theme={theme} onToggle={handleThemeToggle} />
            </div>
          </div>
        </header>
      )}
      <DictionaryProvider>
        <InlineLookup />
        <ToastProvider>
          <main className={pathname !== ONBOARDING_PATH ? 'pb-20' : ''}>
            {children}
          </main>
        </ToastProvider>
      </DictionaryProvider>
      {pathname !== ONBOARDING_PATH && <PWAInstallPrompt />}
      <BottomTabBar />
    </div>
  )
}
