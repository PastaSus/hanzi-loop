'use client'

import { useEffect, useState } from 'react'
import { initializeDatabase } from '@/lib/db/init'

interface UseInitializeDbResult {
  isLoading: boolean
  error: Error | null
  isInitialized: boolean
}

/**
 * Hook to initialize the database on app load.
 *
 * Safely handles database initialization with:
 * - Loading state during initialization
 * - Error handling with optional callback
 * - Idempotent initialization (safe to call multiple times)
 *
 * Usage:
 * ```tsx
 * const { isLoading, error } = useInitializeDb()
 *
 * if (error) {
 *   return <ErrorBoundary error={error} />
 * }
 *
 * if (isLoading) {
 *   return <LoadingSpinner />
 * }
 *
 * return <YourContent />
 * ```
 */
export function useInitializeDb(): UseInitializeDbResult {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function init() {
      try {
        await initializeDatabase()
        if (isMounted) {
          setIsInitialized(true)
          setError(null)
        }
      } catch (err) {
        if (isMounted) {
          const error = err instanceof Error ? err : new Error(String(err))
          setError(error)
          console.error('Database initialization error:', error)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    init()

    return () => {
      isMounted = false
    }
  }, [])

  return { isLoading, error, isInitialized }
}
