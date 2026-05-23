'use client'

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
        <p className="font-['Inter'] text-slate-500 dark:text-slate-400">Loading conversation...</p>
      </div>
    )
  }

  const scenario = getScenario(id)

  if (error || !scenario) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4 max-w-md text-center">
          <p className="font-['Inter'] text-red-600 dark:text-red-400 mb-3">
            {error || 'Conversation scenario not found.'}
          </p>
          <button
            onClick={() => router.push('/conversation')}
            className="font-['Inter'] text-sm text-vermillion hover:underline"
          >
            ← Back to conversations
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
        className="font-['Inter'] text-sm text-vermillion hover:underline px-4 pt-4 inline-block"
      >
        ← Back
      </button>
      {!isCompleted && (
        <div className="px-4 pt-2">
          <button
            onClick={() => router.push(`/conversation/${id}/role-play`)}
            className="font-['Inter'] text-sm font-medium text-white bg-gradient-to-r from-amber-500 to-red-500 hover:from-amber-600 hover:to-red-600 px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            🎭 Role Play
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
