export default function OfflineOfflinePage() {
  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">Offline</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mb-6">
          You're offline, but your data is still here on your device.
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-500">
          Review your cards from memory, and your progress will sync when you're back online.
        </p>
      </div>
    </div>
  )
}
