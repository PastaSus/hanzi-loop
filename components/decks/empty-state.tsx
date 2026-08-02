'use client'

import { FileText } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-6xl mb-4"><FileText className="w-12 h-12 mx-auto text-text-muted" /></div>
      <h3 className="text-xl font-bold text-text mb-2">{title}</h3>
      <p className="text-text-muted max-w-xs mb-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="
            px-6 py-2.5 rounded-xl font-semibold text-sm
            bg-primary text-white
            hover:bg-primary-strong
            transition-all duration-200 shadow-md hover:shadow-lg
            active:scale-95
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary
          "
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
