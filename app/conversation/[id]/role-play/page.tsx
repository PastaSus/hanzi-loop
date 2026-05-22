'use client'

import { useParams, useRouter } from 'next/navigation'
import { useRolePlay } from '@/hooks/use-role-play'
import { RolePlaySession } from '@/components/conversation/role-play-session'
import { useConversation } from '@/hooks/use-conversation'

export default function RolePlayPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { completeScenario } = useConversation()

  const {
    scenario,
    selectedRole,
    userLines,
    partnerLines,
    currentIndex,
    revealed,
    score,
    xpEarned,
    isComplete,
    loading,
    error,
    setSelectedRole,
    revealLine,
    rateLine,
    startOver,
  } = useRolePlay(id)

  if (!scenario) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <div className="text-center">
          <p className="font-['Inter'] text-slate-500 dark:text-slate-400 mb-3">Scenario not found.</p>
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

  const handleBack = async () => {
    if (isComplete && scenario) {
      await completeScenario(scenario.id)
    }
    router.back()
  }

  const handleRate = async (rating: 'perfect' | 'good' | 'missed') => {
    rateLine(rating)
  }

  return (
    <RolePlaySession
      scenario={scenario}
      selectedRole={selectedRole}
      userLines={userLines}
      partnerLines={partnerLines}
      currentIndex={currentIndex}
      revealed={revealed}
      score={score}
      xpEarned={xpEarned}
      isComplete={isComplete}
      loading={loading}
      error={error}
      onSelectRole={setSelectedRole}
      onReveal={revealLine}
      onRate={handleRate}
      onStartOver={startOver}
      onBack={handleBack}
    />
  )
}
