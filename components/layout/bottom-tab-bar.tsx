'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import {
  Layers,
  LayoutGrid,
  BookOpen,
  TrendingUp,
  Settings,
  BookMarked,
  NotebookText,
  MessagesSquare,
  Keyboard,
  AudioLines,
  Headphones,
  Ellipsis,
  type LucideIcon,
} from 'lucide-react'

const PRIMARY_TABS = [
  { href: '/review', label: 'Review', icon: Layers },
  { href: '/decks', label: 'Decks', icon: LayoutGrid },
  { href: '/dictionary', label: 'Dictionary', icon: BookOpen },
  { href: '/progress', label: 'Progress', icon: TrendingUp },
  { href: '/settings', label: 'Settings', icon: Settings },
]

const MORE_TABS = [
  { href: '/reading', label: 'Reading', icon: BookMarked },
  { href: '/grammar', label: 'Grammar', icon: NotebookText },
  { href: '/conversation', label: 'Conversation', icon: MessagesSquare },
  { href: '/typing', label: 'Typing', icon: Keyboard },
  { href: '/tutorial', label: 'Pinyin', icon: AudioLines },
  { href: '/podcasts', label: 'Podcasts', icon: Headphones },
]

function TabIcon({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon size={18} strokeWidth={1.75} className="leading-none" />
      <span className="text-[10px] font-medium leading-tight">{label}</span>
    </>
  )
}

export function BottomTabBar() {
  const pathname = usePathname()
  const [showMore, setShowMore] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    setShowMore(false)
  }, [pathname])

  useEffect(() => {
    if (!showMore) return
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node) && navRef.current && !navRef.current.contains(e.target as Node)) {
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

      <nav ref={navRef} className="fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border safe-area-bottom">
        <div className="max-w-6xl mx-auto flex items-center justify-around h-16">
          {PRIMARY_TABS.map((tab) => {
            const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/')
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[48px] min-h-[48px] px-4 rounded-lg transition-colors ${
                  isActive
                    ? 'text-primary dark:text-primary'
                    : 'text-text-muted dark:text-text-muted hover:text-text dark:hover:text-text'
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
                ? 'text-primary dark:text-primary'
                : 'text-text-muted dark:text-text-muted hover:text-text dark:hover:text-text'
            }`}
            aria-label="More navigation options"
            aria-expanded={showMore}
          >
            <Ellipsis size={18} strokeWidth={1.75} className="leading-none" />
            <span className="text-[10px] font-medium leading-tight">More</span>
          </button>
        </div>
      </nav>

      {showMore && (
        <div
          ref={panelRef}
          className="fixed bottom-16 left-0 right-0 z-50 bg-surface border-t border-border rounded-t-2xl shadow-2xl"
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
                        ? 'bg-primary-soft text-primary'
                        : 'text-text-muted dark:text-text-muted hover:bg-surface-muted dark:hover:bg-surface-muted'
                    }`}
                  >
                    <tab.icon size={22} strokeWidth={1.75} className="leading-none" />
                    <span className="text-xs font-medium">{tab.label}</span>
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
