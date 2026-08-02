'use client'

import { useState, useEffect } from 'react'
import type { Card } from '@/types'
import { autoFillPinyin } from '@/lib/utils/pinyin'

interface EditCardDialogProps {
  open: boolean
  card: Card | null
  onClose: () => void
  onSave: (data: { character: string; pinyin: string; definition: string; exampleSentence?: string }) => void
}

export function EditCardDialog({ open, card, onClose, onSave }: EditCardDialogProps) {
  const [character, setCharacter] = useState('')
  const [pinyin, setPinyin] = useState('')
  const [definition, setDefinition] = useState('')
  const [exampleSentence, setExampleSentence] = useState('')
  const [errors, setErrors] = useState<{ character?: string; definition?: string }>({})

  useEffect(() => {
    if (card) {
      setCharacter(card.character)
      setPinyin(card.pinyin)
      setDefinition(card.definition)
      setExampleSentence(card.exampleSentence || '')
      setErrors({})
    }
  }, [card])

  if (!open || !card) return null

  const handleCharacterChange = (value: string) => {
    setCharacter(value)
    if (value.trim() && value !== card.character) {
      const autoPinyin = autoFillPinyin(value.trim())
      if (autoPinyin) setPinyin(autoPinyin)
    }
    setErrors(prev => ({ ...prev, character: undefined }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: { character?: string; definition?: string } = {}
    if (!character.trim()) newErrors.character = 'Character is required'
    if (!definition.trim()) newErrors.definition = 'Definition is required'
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    onSave({
      character: character.trim(),
      pinyin: pinyin.trim(),
      definition: definition.trim(),
      exampleSentence: exampleSentence.trim() || undefined,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Edit card"
    >
      <div
        className="bg-surface rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold text-text mb-4">Edit Card</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="edit-character" className="block text-sm font-medium text-text-muted mb-1">
              Character <span className="text-danger">*</span>
            </label>
            <input
              id="edit-character"
              type="text"
              value={character}
              onChange={(e) => handleCharacterChange(e.target.value)}
              autoFocus
              className={`
                w-full px-3 py-2 rounded-lg border
                text-text placeholder:text-text-muted
                outline-none transition-all
                ${errors.character ? 'border-danger focus:ring-2 focus:ring-danger/20' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'}
              `}
            />
            {errors.character && <p className="text-danger text-xs mt-1">{errors.character}</p>}
          </div>

          <div>
            <label htmlFor="edit-pinyin" className="block text-sm font-medium text-text-muted mb-1">
              Pinyin
            </label>
            <input
              id="edit-pinyin"
              type="text"
              value={pinyin}
              onChange={(e) => setPinyin(e.target.value)}
              className="
                w-full px-3 py-2 rounded-lg border border-border
                text-text placeholder:text-text-muted
                focus:border-primary focus:ring-2 focus:ring-primary/20
                outline-none transition-all
              "
            />
          </div>

          <div>
            <label htmlFor="edit-definition" className="block text-sm font-medium text-text-muted mb-1">
              Definition <span className="text-danger">*</span>
            </label>
            <input
              id="edit-definition"
              type="text"
              value={definition}
              onChange={(e) => { setDefinition(e.target.value); setErrors(prev => ({ ...prev, definition: undefined })) }}
              className={`
                w-full px-3 py-2 rounded-lg border
                text-text placeholder:text-text-muted
                outline-none transition-all
                ${errors.definition ? 'border-danger focus:ring-2 focus:ring-danger/20' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'}
              `}
            />
            {errors.definition && <p className="text-danger text-xs mt-1">{errors.definition}</p>}
          </div>

          <div>
            <label htmlFor="edit-example" className="block text-sm font-medium text-text-muted mb-1">
              Example Sentence (optional)
            </label>
            <input
              id="edit-example"
              type="text"
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              className="
                w-full px-3 py-2 rounded-lg border border-border
                text-text placeholder:text-text-muted
                focus:border-primary focus:ring-2 focus:ring-primary/20
                outline-none transition-all
              "
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="
                flex-1 px-4 py-2 rounded-lg font-medium text-sm
                bg-surface-muted text-text-muted
                hover:bg-surface transition-colors
              "
            >
              Cancel
            </button>
            <button
              type="submit"
              className="
                flex-1 px-4 py-2 rounded-lg font-semibold text-sm
                bg-primary text-white
                hover:bg-primary-strong
                transition-all duration-200 shadow-md
                active:scale-95
              "
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
