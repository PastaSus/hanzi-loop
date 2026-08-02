'use client'

import Link from 'next/link'
import { Check, MessagesSquare, Blocks } from 'lucide-react'
import { useConversation } from '@/hooks/use-conversation'
import { getAllScenarioHskLevels } from '@/lib/conversation/scenarios'
import { useState } from 'react'

export default function ConversationPage() {
  const { scenarios, progressMap, loading, error } = useConversation()
  const [filterLevel, setFilterLevel] = useState<number | null>(null)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="font-sans text-text-muted">Loading conversations...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-danger-soft border border-danger rounded-lg p-4 max-w-md text-center">
          <p className="font-sans text-danger">{error}</p>
        </div>
      </div>
    )
  }

  if (scenarios.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="text-center">
          <div className="flex justify-center mb-2">
            <MessagesSquare size={28} strokeWidth={1.5} className="text-text-muted" />
          </div>
          <p className="font-sans text-text-muted">No conversation scenarios available yet.</p>
        </div>
      </div>
    )
  }

  const hskLevels = getAllScenarioHskLevels()
  const filtered = filterLevel ? scenarios.filter((s) => s.hskLevel === filterLevel) : scenarios

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-sans text-xl font-bold text-text mb-4">
        Conversations
      </h1>

      <Link
        href="/conversation/practice"
        className="flex items-center gap-3 border border-primary/30 bg-primary/5 rounded-lg p-4 mb-6 hover:bg-primary/10 transition-colors"
      >
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white shrink-0">
          <Blocks className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-sans font-semibold text-text">
            Build the Line
          </p>
          <p className="font-sans text-sm text-text-muted">
            Drag words into blanks to rebuild real dialogue lines.
          </p>
        </div>
        <span className="font-sans text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded shrink-0">
          Practice
        </span>
      </Link>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterLevel(null)}
          className={`font-sans text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
            filterLevel === null
              ? 'bg-primary text-white'
              : 'bg-surface-muted text-text-muted hover:bg-surface'
          }`}
        >
          All
        </button>
        {hskLevels.map((level) => (
          <button
            key={level}
            onClick={() => setFilterLevel(level)}
            className={`font-sans text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              filterLevel === level
                ? 'bg-primary text-white'
                : 'bg-surface-muted text-text-muted hover:bg-surface'
            }`}
          >
            HSK {level}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((scenario) => {
          const progress = progressMap[scenario.id]
          const isCompleted = progress?.completed
          return (
            <Link
              key={scenario.id}
              href={`/conversation/${scenario.id}`}
              className="block border border-border rounded-lg p-4 hover:bg-surface transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h2 className="font-cn text-lg font-bold text-text">
                    {scenario.title}
                  </h2>
                  <p className="font-sans text-sm text-text-muted mt-1 line-clamp-2">
                    {scenario.description}
                  </p>
                  <p className="font-sans text-xs text-text-muted mt-1">
                    {scenario.dialogues.length} exchanges · {scenario.speakerA} &amp; {scenario.speakerB}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">
                    HSK {scenario.hskLevel}
                  </span>
                  {isCompleted && (
                    <span className="text-xs text-jade inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 inline-block" />
                      Completed
                    </span>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">
            No scenarios found for HSK {filterLevel}.
          </p>
        </div>
      )}
    </div>
  )
}
