'use client'

import { Check } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getPodcastData, getPodcastProgress, toggleMarkedListened } from '@/lib/db/podcast-crud'
import type { PodcastEntry, PodcastLevel, PodcastTopic } from '@/types/podcast'

const LEVELS: { value: PodcastLevel | ''; label: string }[] = [
  { value: '', label: 'All Levels' },
  { value: 1, label: 'HSK 1' },
  { value: 2, label: 'HSK 2' },
  { value: 3, label: 'HSK 3' },
  { value: 4, label: 'HSK 4' },
  { value: 5, label: 'HSK 5' },
  { value: 6, label: 'HSK 6' },
]

const TOPICS: { value: PodcastTopic | ''; label: string }[] = [
  { value: '', label: 'All Topics' },
  { value: 'daily-life', label: 'Daily Life' },
  { value: 'news', label: 'News' },
  { value: 'culture', label: 'Culture' },
  { value: 'business', label: 'Business' },
]

const TOPIC_LABELS: Record<PodcastTopic, string> = {
  'daily-life': 'Daily Life',
  'news': 'News',
  'culture': 'Culture',
  'business': 'Business',
}

function matchesLevel(entry: PodcastEntry, filterLevel: PodcastLevel | ''): boolean {
  if (!filterLevel) return true
  if (entry.level === 'all') return true
  return entry.level === filterLevel
}

export default function PodcastsPage() {
  const [podcasts, setPodcasts] = useState<PodcastEntry[]>([])
  const [listened, setListened] = useState<Set<string>>(new Set())
  const [filterLevel, setFilterLevel] = useState<PodcastLevel | ''>('')
  const [filterTopic, setFilterTopic] = useState<PodcastTopic | ''>('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const data = getPodcastData()
    setPodcasts(data)
    getPodcastProgress().then((progress) => {
      const listenedSet = new Set(
        progress.filter((p) => p.markedListened).map((p) => p.podcastId),
      )
      setListened(listenedSet)
      setLoaded(true)
    })
  }, [])

  const handleToggle = async (podcastId: string) => {
    const currentlyMarked = listened.has(podcastId)
    setListened((prev) => {
      const next = new Set(prev)
      if (currentlyMarked) {
        next.delete(podcastId)
      } else {
        next.add(podcastId)
      }
      return next
    })
    try {
      await toggleMarkedListened(podcastId, currentlyMarked)
    } catch {
      setListened((prev) => {
        const next = new Set(prev)
        if (currentlyMarked) {
          next.add(podcastId)
        } else {
          next.delete(podcastId)
        }
        return next
      })
    }
  }

  const filtered = podcasts.filter((p) => {
    if (!matchesLevel(p, filterLevel)) return false
    if (filterTopic && p.topic !== filterTopic) return false
    return true
  })

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="font-sans text-xl font-bold text-text">
          Chinese-Learning Podcasts
        </h1>
        <p className="font-sans text-sm text-text-muted mt-1">
          Discover podcasts to improve your listening comprehension.
        </p>
      </header>

      <div className="flex gap-3 mb-6">
        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value === '' ? '' : (Number(e.target.value) as PodcastLevel))}
          className="flex-1 px-3 py-2 rounded-lg font-sans text-sm border border-border bg-surface text-text-muted focus:outline-none focus:ring-2 focus:ring-warning"
          aria-label="Filter by HSK level"
        >
          {LEVELS.map((l) => (
            <option key={String(l.value)} value={String(l.value)}>{l.label}</option>
          ))}
        </select>

        <select
          value={filterTopic}
          onChange={(e) => setFilterTopic(e.target.value as PodcastTopic | '')}
          className="flex-1 px-3 py-2 rounded-lg font-sans text-sm border border-border bg-surface text-text-muted focus:outline-none focus:ring-2 focus:ring-warning"
          aria-label="Filter by topic"
        >
          {TOPICS.map((t) => (
            <option key={String(t.value)} value={String(t.value)}>{t.label}</option>
          ))}
        </select>
      </div>

      {!loaded && (
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">Loading podcasts...</p>
        </div>
      )}

      {loaded && filtered.length === 0 && (
        <div className="text-center py-12 bg-warning-soft border border-border rounded-xl">
          <p className="font-sans text-text-muted">
            No podcasts match this filter.
          </p>
        </div>
      )}

      {loaded && <div className="space-y-4">
        {filtered.map((podcast) => {
          const isListened = listened.has(podcast.id)
          return (
            <div
              key={podcast.id}
              className={`bg-surface border rounded-xl p-5 transition-all duration-200 ${
                isListened
                  ? 'border-jade/40 dark:border-jade/40 opacity-75'
                  : 'border-border hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-sans font-semibold text-text truncate">
                      {podcast.name}
                    </h3>
                    {isListened && (
                      <Check className="w-4 h-4 text-jade shrink-0" />
                    )}
                  </div>
                  <p className="font-sans text-sm text-text-muted line-clamp-2">
                    {podcast.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="font-sans text-xs font-medium px-2 py-0.5 rounded bg-warning-soft text-warning">
                      {podcast.level === 'all' ? 'All Levels' : `HSK ${podcast.level}`}
                    </span>
                    <span className="font-sans text-xs px-2 py-0.5 rounded bg-info/10 text-info">
                      {TOPIC_LABELS[podcast.topic]}
                    </span>
                    <span className="font-sans text-xs text-text-muted">
                      {podcast.approximateLength}
                    </span>
                    <span className="font-sans text-xs text-text-muted">
                      {podcast.hostLanguage}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4 pt-3 border-t border-border">
                <a
                  href={podcast.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-sm font-semibold px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
                >
                  Visit
                </a>
                <button
                  onClick={() => handleToggle(podcast.id)}
                  className={`font-sans text-sm font-medium px-4 py-2 rounded-lg border transition-colors ${
                    isListened
                      ? 'bg-jade/5 border-jade/30 text-jade dark:text-jade'
                      : 'border-border text-text-muted hover:bg-surface'
                  }`}
                >
                  {isListened ? 'Listened' : 'Mark as Listened'}
                </button>
              </div>
            </div>
          )
        })}
      </div>}
    </div>
  )
}
