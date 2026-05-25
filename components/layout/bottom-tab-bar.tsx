'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'

const PRIMARY_TABS = [
  { href: '/review', label: 'Review', icon: '◉' },
  { href: '/decks', label: 'Decks', icon: '☰' },
  { href: '/dictionary', label: 'Dictionary', icon: '📖' },
  { href: '/progress', label: 'Progress', icon: '◈' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
]

const MORE_TABS = [
  { href: '/reading', label: 'Reading', icon: '📖' },
  { href: '/grammar', label: 'Grammar', icon: '文' },
  { href: '/conversation', label: 'Conversation', icon: '💬' },
  { href: '/typing', label: 'Typing', icon: '⌨' },
  { href: '/tutorial', label: 'Pinyin', icon: '🔤' },
  { href: '/podcasts', label: 'Podcasts', icon: '🎧' },
]

function TabIcon({ icon, label }: { icon: string; label: string }) {
  return (
    <>
      <span className="text-lg leading-none">{icon}</span>
      <span className="text-[10px] font-medium leading-tight">{label}</span>
    </>
  )
}

export function BottomTabBar() {
  const pathname = usePathname()
  const [showMore, setShowMore] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setShowMore(false)
  }, [pathname])

  useEffect(() => {
    if (!showMore) return
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setShowMore(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showMore])

  if (pathname.startsWith('/onboarding')) return null

  const anyMoreActive = MORE_TABS.some(
    (t) => pathname === t.href || pathname.startsWith(t.href + '/'),
  )

  return (
    <>
      {showMore && (
        <div className="fixed inset-0 z-40 bg-black/20" onClick={() => setShowMore(false)} />
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-paper dark:bg-ink border-t border-amber-200 dark:border-slate-700 safe-area-bottom">
        <div className="max-w-6xl mx-auto flex items-center justify-around h-16">
          {PRIMARY_TABS.map((tab) => {
            const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/')
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[48px] px-4 rounded-lg transition-colors ${
                  isActive
                    ? 'text-vermillion dark:text-vermillion'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <TabIcon icon={tab.icon} label={tab.label} />
              </Link>
            )
          })}

          <button
            onClick={() => setShowMore(!showMore)}
            className={`flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[48px] px-4 rounded-lg transition-colors ${
              anyMoreActive
                ? 'text-vermillion dark:text-vermillion'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
            aria-label="More navigation options"
            aria-expanded={showMore}
          >
            <span className="text-lg leading-none">⋯</span>
            <span className="text-[10px] font-medium leading-tight">More</span>
          </button>
        </div>
      </nav>

      {showMore && (
        <div
          ref={panelRef}
          className="fixed bottom-16 left-0 right-0 z-50 bg-paper dark:bg-ink border-t border-amber-200 dark:border-slate-700 rounded-t-2xl shadow-2xl"
        >
          <div className="max-w-lg mx-auto px-4 py-4">
            <div className="grid grid-cols-4 gap-2">
              {MORE_TABS.map((tab) => {
                const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/')
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={() => setShowMore(false)}
                    className={`flex flex-col items-center justify-center gap-1 py-4 px-2 rounded-xl transition-colors ${
                      isActive
                        ? 'bg-amber-50 dark:bg-amber-900/20 text-vermillion'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-2xl leading-none">{tab.icon}</span>
                    <span className="font-['Inter'] text-xs font-medium">{tab.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
