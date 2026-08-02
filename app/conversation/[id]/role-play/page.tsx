'use client'

import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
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
          <p className="font-sans text-text-muted mb-3">Scenario not found.</p>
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

  const handleBack = async () => {
    if (isComplete && scenario) {
      try {
        await completeScenario(scenario.id)
      } catch (err) {
        console.error("Failed to complete scenario on back navigation:", err)
        // Optionally, show a toast or error message to the user
      }
    }
    router.back()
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
      onRate={rateLine} // P9: Pass rateLine directly
      onStartOver={startOver}
      onBack={handleBack}
    />
  )
}
