'use client'

import { useState, useCallback } from 'react'
import { autoFillPinyin } from '@/lib/utils/pinyin'

interface AddCardFormProps {
  onSave: (data: { character: string; pinyin: string; definition: string; exampleSentence?: string }) => void
  onCancel: () => void
}

export function AddCardForm({ onSave, onCancel }: AddCardFormProps) {
  const [character, setCharacter] = useState('')
  const [pinyin, setPinyin] = useState('')
  const [pinyinTouched, setPinyinTouched] = useState(false)
  const [definition, setDefinition] = useState('')
  const [exampleSentence, setExampleSentence] = useState('')
  const [errors, setErrors] = useState<{ character?: string; definition?: string }>({})

  const handleCharacterChange = useCallback((value: string) => {
    setCharacter(value)
    if (value.trim() && !pinyinTouched) {
      const autoPinyin = autoFillPinyin(value.trim())
      if (autoPinyin) setPinyin(autoPinyin)
    }
    setErrors(prev => ({ ...prev, character: undefined }))
  }, [pinyinTouched])

  const validate = (): boolean => {
    const newErrors: { character?: string; definition?: string } = {}
    if (!character.trim()) newErrors.character = 'Character is required'
    if (!definition.trim()) newErrors.definition = 'Definition is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onSave({
      character: character.trim(),
      pinyin: pinyin.trim(),
      definition: definition.trim(),
      exampleSentence: exampleSentence.trim() || undefined,
    })
    setCharacter('')
    setPinyin('')
    setDefinition('')
    setExampleSentence('')
  }

  return (
    <form onSubmit={handleSubmit} className="w-full bg-surface rounded-xl border border-border shadow-sm p-5 space-y-4">
      <h3 className="text-base font-bold text-text">Add Card</h3>

      <div>
        <label htmlFor="card-character" className="block text-sm font-medium text-text-muted mb-1">
          Character <span className="text-danger">*</span>
        </label>
        <input
          id="card-character"
          type="text"
          value={character}
          onChange={(e) => handleCharacterChange(e.target.value)}
          placeholder="e.g. 爱"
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
        <label htmlFor="card-pinyin" className="block text-sm font-medium text-text-muted mb-1">
          Pinyin
        </label>
        <input
          id="card-pinyin"
          type="text"
          value={pinyin}
          onChange={(e) => { setPinyin(e.target.value); setPinyinTouched(true) }}
          onFocus={() => setPinyinTouched(true)}
          placeholder="Auto-filled from character"
          className="
            w-full px-3 py-2 rounded-lg border border-border
            text-text placeholder:text-text-muted
            focus:border-primary focus:ring-2 focus:ring-primary/20
            outline-none transition-all
          "
        />
        <p className="text-xs text-text-muted mt-1">Auto-filled when possible — you can edit if needed</p>
      </div>

      <div>
        <label htmlFor="card-definition" className="block text-sm font-medium text-text-muted mb-1">
          Definition <span className="text-danger">*</span>
        </label>
        <input
          id="card-definition"
          type="text"
          value={definition}
          onChange={(e) => { setDefinition(e.target.value); setErrors(prev => ({ ...prev, definition: undefined })) }}
          placeholder="e.g. to love, love"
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
        <label htmlFor="card-example" className="block text-sm font-medium text-text-muted mb-1">
          Example Sentence (optional)
        </label>
        <input
          id="card-example"
          type="text"
          value={exampleSentence}
          onChange={(e) => setExampleSentence(e.target.value)}
          placeholder="e.g. 我爱你"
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
          onClick={onCancel}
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
          Save Card
        </button>
      </div>
    </form>
  )
}
