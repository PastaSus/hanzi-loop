'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useInitializeDb } from '@/hooks/useInitializeDb'
import { checkOnboardingStatus } from '@/lib/db/onboarding'
import { ReactNode } from 'react'
import { StreakBadge } from '@/components/layout/streak-badge'
import { ToastProvider } from '@/components/ui/toast'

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
  const router = useRouter()
  const pathname = usePathname()
  const [onboardingChecked, setOnboardingChecked] = useState(false)

  useEffect(() => {
    if (!isInitialized || onboardingChecked) return

    async function check() {
      const needsOnboarding = await checkOnboardingStatus()
      setOnboardingChecked(true)
      if (needsOnboarding && pathname !== ONBOARDING_PATH) {
        router.replace(ONBOARDING_PATH)
      } else if (!needsOnboarding && pathname === ONBOARDING_PATH) {
        router.replace(REVIEW_PATH)
      }
    }

    check()
  }, [isInitialized, pathname, router, onboardingChecked])

  if (error) {
    const reloadCount = getReloadCount()
    const maxReloads = 3
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50 p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Database Error</h1>
          <p className="text-slate-700 mb-4">{error.message || 'Failed to initialize the database'}</p>
          {reloadCount < maxReloads ? (
            <button
              onClick={() => { incrementReloadCount(); window.location.reload() }}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Reload Page
            </button>
          ) : (
            <p className="text-sm text-slate-500">Unable to load the database after multiple attempts. Please try again later.</p>
          )}
        </div>
      </div>
    )
  }

  if (isLoading || !onboardingChecked) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 animate-spin">
              <div className="w-8 h-8 rounded-full border-4 border-blue-200 border-t-blue-600"></div>
            </div>
          </div>
          <p className="text-slate-600 font-medium">Initializing app...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <nav className="bg-white/90 backdrop-blur-sm border-b border-amber-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-center gap-6 text-sm">
          <Link href="/review" className={`font-medium transition-colors ${pathname.startsWith('/review') ? 'text-red-500' : 'text-slate-600 hover:text-slate-900'}`}>
            Review
          </Link>
          <Link href="/decks" className={`font-medium transition-colors ${pathname.startsWith('/decks') ? 'text-red-500' : 'text-slate-600 hover:text-slate-900'}`}>
            Decks
          </Link>
          <Link href="/progress" className={`font-medium transition-colors ${pathname.startsWith('/progress') ? 'text-red-500' : 'text-slate-600 hover:text-slate-900'}`}>
            Progress
          </Link>
          <StreakBadge />
        </div>
      </nav>
      <ToastProvider>{children}</ToastProvider>
    </div>
  )
}
