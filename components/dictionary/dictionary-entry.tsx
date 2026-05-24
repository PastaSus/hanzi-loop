import type { CedictEntry } from '@/types/dictionary'

interface DictionaryEntryProps {
  entry: CedictEntry
  onAddToDeck?: (entry: CedictEntry) => void
}

export function DictionaryEntry({ entry, onAddToDeck }: DictionaryEntryProps) {
  const hskLabel = entry.hskLevel ? `HSK ${entry.hskLevel}` : 'Unlisted'
  const hskColor = entry.hskLevel
    ? 'bg-vermillion/10 text-vermillion'
    : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'

  const handleAdd = () => {
    onAddToDeck?.(entry)
  }

  return (
    <div className="border border-amber-200 dark:border-slate-700 rounded-lg p-4 hover:bg-amber-50 dark:hover:bg-slate-800/50 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-['Noto_Sans_SC'] text-2xl font-bold text-slate-900 dark:text-slate-100">
              {entry.simplified}
            </span>
            {entry.traditional && entry.traditional !== entry.simplified && (
              <span className="font-['Noto_Sans_SC'] text-lg text-slate-400 dark:text-slate-500">
                {entry.traditional}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-['Inter'] text-sm text-slate-600 dark:text-slate-300">
              {entry.pinyin || entry.pinyinNumeric}
            </span>
          </div>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400">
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
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-white hover:bg-amber-600 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 transition-all duration-200"
            >
              + Add to Deck
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
