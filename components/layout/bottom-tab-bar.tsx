'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/review', label: 'Review', icon: '◉' },
  { href: '/decks', label: 'Decks', icon: '☰' },
  { href: '/dictionary', label: 'Dictionary', icon: '📖' },
  { href: '/grammar', label: 'Grammar', icon: '文' },
  { href: '/conversation', label: 'Conversation', icon: '💬' },
  { href: '/cloze', label: 'Cloze', icon: '✎' },
  { href: '/progress', label: 'Progress', icon: '◈' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
]

export function BottomTabBar() {
  const pathname = usePathname()

  if (pathname.startsWith('/onboarding')) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-paper dark:bg-ink border-t border-amber-200 dark:border-slate-700 safe-area-bottom">
      <div className="max-w-6xl mx-auto flex items-center justify-around h-16">
        {TABS.map((tab) => {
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
              <span className="text-lg leading-none">{tab.icon}</span>
              <span className="text-[10px] font-medium leading-tight">{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
