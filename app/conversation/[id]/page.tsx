'use client'

import { Theater, ChevronLeft } from 'lucide-react'
import { useParams, useRouter } from 'next/navigation'
import { useConversation } from '@/hooks/use-conversation'
import { DialoguePlayer } from '@/components/conversation/dialogue-player'

export default function ConversationScenarioPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { getScenario, progressMap, completeScenario, addVocabularyToDeck, loading, error } = useConversation()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="font-sans text-text-muted">Loading conversation...</p>
      </div>
    )
  }

  const scenario = getScenario(id)

  if (error || !scenario) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-danger-soft border border-danger rounded-lg p-4 max-w-md text-center">
          <p className="font-sans text-danger mb-3">
            {error || 'Conversation scenario not found.'}
          </p>
          <button
            onClick={() => router.push('/conversation')}
            className="font-sans text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Back to conversations
          </button>
        </div>
      </div>
    )
  }

  const progress = progressMap[scenario.id]
  const isCompleted = progress?.completed ?? false

  const handleComplete = async () => {
    try {
      await completeScenario(scenario.id)
    } catch (err) {
      console.error('Failed to complete scenario:', err)
    }
  }

  const handleAddVocabulary = async (words: string[]) => {
    try {
      await addVocabularyToDeck(scenario.id, words)
    } catch (err) {
      console.error('Failed to add vocabulary:', err)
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
      {!isCompleted && (
        <div className="px-4 pt-2">
          <button
            onClick={() => router.push(`/conversation/${id}/role-play`)}
            className="font-sans text-sm font-medium text-white bg-primary hover:bg-primary-strong px-4 py-2 rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <Theater className="w-4 h-4" />
            Role Play
          </button>
        </div>
      )}
      <DialoguePlayer
        scenario={scenario}
        isCompleted={isCompleted}
        onComplete={isCompleted ? undefined : handleComplete}
        onAddVocabulary={handleAddVocabulary}
      />
    </div>
  )
}
