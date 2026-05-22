'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

interface Toast {
  id: number
  message: string
  type: 'xp' | 'info' | 'celebration'
}

interface ToastContextValue {
  showToast: (message: string, type?: Toast['type']) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let nextId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = nextId++
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 2500)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`
              pointer-events-auto animate-slide-in
              px-4 py-3 rounded-xl shadow-lg text-sm font-medium
              transition-all duration-300
              ${toast.type === 'xp' ? 'bg-green-500 text-white' : ''}
              ${toast.type === 'info' ? 'bg-slate-800 text-white' : ''}
              ${toast.type === 'celebration' ? 'bg-gradient-to-r from-amber-500 to-red-500 text-white' : ''}
            `}
          >
            {toast.type === 'xp' && '✨ '}
            {toast.type === 'celebration' && '🎉 '}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
