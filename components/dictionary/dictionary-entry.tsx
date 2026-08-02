import type { CedictEntry } from '@/types/dictionary'

interface DictionaryEntryProps {
  entry: CedictEntry
  onAddToDeck?: (entry: CedictEntry) => void
}

export function DictionaryEntry({ entry, onAddToDeck }: DictionaryEntryProps) {
  const hskLabel = entry.hskLevel ? `HSK ${entry.hskLevel}` : 'Unlisted'
  const hskColor = entry.hskLevel
    ? 'bg-primary/10 text-primary'
    : 'bg-surface-muted text-text-muted'

  const handleAdd = () => {
    onAddToDeck?.(entry)
  }

  return (
    <div className="border border-border rounded-lg p-4 hover:bg-warning-soft transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-cn text-2xl font-bold text-text">
              {entry.simplified}
            </span>
            {entry.traditional && entry.traditional !== entry.simplified && (
              <span className="font-cn text-lg text-text-muted">
                {entry.traditional}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-sans text-sm text-text-muted">
              {entry.pinyin || entry.pinyinNumeric}
            </span>
          </div>
          <p className="font-sans text-sm text-text-muted">
            {entry.definition}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${hskColor}`}>
            {hskLabel}
          </span>
          {entry.hskLevel && onAddToDeck && (
            <button
              onClick={handleAdd}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-warning text-white hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warning transition-all duration-200"
            >
              + Add to Deck
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
