export default function OfflineOfflinePage() {
  return (
    <div className="min-h-screen bg-paper dark:bg-ink flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-text mb-2">Offline</h1>
        <p className="text-lg text-text-muted mb-6">
          You're offline, but your data is still here on your device.
        </p>
        <p className="text-sm text-text-muted">
          Review your cards from memory, and your progress will sync when you're back online.
        </p>
      </div>
    </div>
  )
}
