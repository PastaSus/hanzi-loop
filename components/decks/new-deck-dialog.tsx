'use client'

import { useState } from 'react'

interface NewDeckDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: (name: string, description?: string) => void
}

export function NewDeckDialog({ open, onClose, onConfirm }: NewDeckDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Deck name is required')
      return
    }
    onConfirm(trimmed, description.trim() || undefined)
    setName('')
    setDescription('')
    setError('')
  }

  const handleClose = () => {
    setName('')
    setDescription('')
    setError('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Create new deck"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-slate-900 mb-4">New Deck</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="deck-name" className="block text-sm font-medium text-slate-700 mb-1">
              Deck Name
            </label>
            <input
              id="deck-name"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError('') }}
              placeholder="e.g. HSK 2, Food Vocabulary..."
              autoFocus
              className="
                w-full px-3 py-2 rounded-lg border
                text-slate-900 placeholder-slate-400
                border-slate-300 focus:border-amber-500
                focus:ring-2 focus:ring-amber-500/20
                outline-none transition-all
              "
            />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          </div>

          <div>
            <label htmlFor="deck-description" className="block text-sm font-medium text-slate-700 mb-1">
              Description (optional)
            </label>
            <input
              id="deck-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Words from lesson 5-8"
              className="
                w-full px-3 py-2 rounded-lg border
                text-slate-900 placeholder-slate-400
                border-slate-300 focus:border-amber-500
                focus:ring-2 focus:ring-amber-500/20
                outline-none transition-all
              "
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="
                flex-1 px-4 py-2 rounded-lg font-medium text-sm
                bg-slate-100 text-slate-700
                hover:bg-slate-200 transition-colors
              "
            >
              Cancel
            </button>
            <button
              type="submit"
              className="
                flex-1 px-4 py-2 rounded-lg font-semibold text-sm
                bg-gradient-to-r from-amber-500 to-red-500 text-white
                hover:from-amber-600 hover:to-red-600
                transition-all duration-200 shadow-md
                active:scale-95
              "
            >
              Create Deck
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
