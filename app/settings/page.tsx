import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Settings - Hanzi Loop',
}

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 p-4 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400">Settings coming soon.</p>
      </div>
    </div>
  )
}
