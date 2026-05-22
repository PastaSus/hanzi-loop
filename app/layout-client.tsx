'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useInitializeDb } from '@/hooks/useInitializeDb'
import { checkOnboardingStatus } from '@/lib/db/onboarding'
import { ReactNode } from 'react'

interface RootLayoutClientProps {
  children: ReactNode
}

const ONBOARDING_PATH = '/onboarding'
const REVIEW_PATH = '/review'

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
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50 p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Database Error</h1>
          <p className="text-slate-700 mb-4">{error.message || 'Failed to initialize the database'}</p>
          <button onClick={() => window.location.reload()} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors">Reload Page</button>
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
          <a href="/review" className={`font-medium transition-colors ${pathname.startsWith('/review') ? 'text-red-500' : 'text-slate-600 hover:text-slate-900'}`}>
            Review
          </a>
          <a href="/decks" className={`font-medium transition-colors ${pathname.startsWith('/decks') ? 'text-red-500' : 'text-slate-600 hover:text-slate-900'}`}>
            Decks
          </a>
        </div>
      </nav>
      {children}
    </div>
  )
}
