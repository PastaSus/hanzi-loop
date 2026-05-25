'use client'

import { useParams, useRouter } from 'next/navigation'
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
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (error || !passage) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="text-center py-12 bg-vermillion/5 border border-vermillion/30 rounded-xl">
          <p className="font-['Inter'] text-sm text-vermillion">
            {error || 'Passage not found.'}
          </p>
          <button
            onClick={() => router.push('/reading')}
            className="mt-4 font-['Inter'] text-sm text-amber-600 hover:text-amber-700 underline"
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
        className="mb-4 font-['Inter'] text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        ← Back to reading list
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
