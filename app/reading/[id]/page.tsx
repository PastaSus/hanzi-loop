'use client'

import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { useReading } from '@/hooks/use-reading'
import { PassageViewer } from '@/components/reading/passage-viewer'

export default function ReadingDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { getPassage, progressMap, handleComplete, handleSaveToReview, loading, error } = useReading()

  const passage = getPassage(id)
  const progress = progressMap[id]

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <p className="font-sans text-text-muted">Loading...</p>
        </div>
      </div>
    )
  }

  if (error || !passage) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-center py-12 bg-danger-soft border border-danger/30 rounded-xl">
          <p className="font-sans text-sm text-primary">
            {error || 'Passage not found.'}
          </p>
          <button
            onClick={() => router.push('/reading')}
            className="mt-4 font-sans text-sm text-warning hover:opacity-90 underline"
          >
            Back to reading list
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <button
        onClick={() => router.push('/reading')}
        className="mb-4 font-sans text-sm text-text-muted hover:text-text transition-colors inline-flex items-center gap-1"
      >
        <ChevronLeft className="w-4 h-4" /> Back to reading list
      </button>

      <PassageViewer
        passage={passage}
        progress={progress}
        onComplete={(score, total) => handleComplete(passage.id, score, total)}
        onSaveToReview={() => handleSaveToReview(passage.id)}
      />
    </div>
  )
}
