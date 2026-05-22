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
    <form onSubmit={handleSubmit} className="w-full bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <h3 className="text-base font-bold text-slate-900">Add Card</h3>

      <div>
        <label htmlFor="card-character" className="block text-sm font-medium text-slate-700 mb-1">
          Character <span className="text-red-500">*</span>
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
            text-slate-900 placeholder-slate-400
            outline-none transition-all
            ${errors.character ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'}
          `}
        />
        {errors.character && <p className="text-red-500 text-xs mt-1">{errors.character}</p>}
      </div>

      <div>
        <label htmlFor="card-pinyin" className="block text-sm font-medium text-slate-700 mb-1">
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
            w-full px-3 py-2 rounded-lg border border-slate-300
            text-slate-900 placeholder-slate-400
            focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20
            outline-none transition-all
          "
        />
        <p className="text-xs text-slate-400 mt-1">Auto-filled when possible — you can edit if needed</p>
      </div>

      <div>
        <label htmlFor="card-definition" className="block text-sm font-medium text-slate-700 mb-1">
          Definition <span className="text-red-500">*</span>
        </label>
        <input
          id="card-definition"
          type="text"
          value={definition}
          onChange={(e) => { setDefinition(e.target.value); setErrors(prev => ({ ...prev, definition: undefined })) }}
          placeholder="e.g. to love, love"
          className={`
            w-full px-3 py-2 rounded-lg border
            text-slate-900 placeholder-slate-400
            outline-none transition-all
            ${errors.definition ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'}
          `}
        />
        {errors.definition && <p className="text-red-500 text-xs mt-1">{errors.definition}</p>}
      </div>

      <div>
        <label htmlFor="card-example" className="block text-sm font-medium text-slate-700 mb-1">
          Example Sentence (optional)
        </label>
        <input
          id="card-example"
          type="text"
          value={exampleSentence}
          onChange={(e) => setExampleSentence(e.target.value)}
          placeholder="e.g. 我爱你"
          className="
            w-full px-3 py-2 rounded-lg border border-slate-300
            text-slate-900 placeholder-slate-400
            focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20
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
          Save Card
        </button>
      </div>
    </form>
  )
}
