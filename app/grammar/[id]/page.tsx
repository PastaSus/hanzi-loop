'use client'

import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { useGrammarLesson } from '@/hooks/use-grammar-lesson'
import { GrammarLessonViewer } from '@/components/grammar/grammar-lesson-viewer'

export default function GrammarLessonPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { getLesson, progressMap, completeLesson, loading, error } = useGrammarLesson()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="font-sans text-text-muted">Loading lesson...</p>
      </div>
    )
  }

  const lesson = getLesson(id)

  if (error || !lesson) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-danger-soft border border-danger/20 rounded-lg p-4 max-w-md text-center">
          <p className="font-sans text-danger mb-3">
            {error || 'Lesson not found.'}
          </p>
          <button
            onClick={() => router.push('/grammar')}
            className="font-sans text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Back to grammar lessons
          </button>
        </div>
      </div>
    )
  }

  const progress = progressMap[lesson.id]
  const isCompleted = progress?.status === 'learning' || progress?.status === 'mastered'

  const handleComplete = async () => {
    try {
      await completeLesson(lesson.id)
    } catch (err) {
      console.error('Failed to complete lesson:', err)
    }
  }

  return (
    <div>
      <button
        onClick={() => router.back()}
        className="font-sans text-sm text-primary hover:underline px-4 pt-4 inline-block inline-flex items-center gap-1"
      >
        <ChevronLeft className="w-4 h-4" /> Back
      </button>
      <GrammarLessonViewer
        lesson={lesson}
        isCompleted={isCompleted}
        onComplete={isCompleted ? undefined : handleComplete}
      />
    </div>
  )
}
