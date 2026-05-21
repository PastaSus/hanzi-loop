import { db } from './schema'
import type { UserSettings } from '@/types'

const GOAL_OPTIONS = [5, 10, 15, 20, 25, 30, 40, 50] as const

export function getGoalOptions(): readonly number[] {
  return GOAL_OPTIONS
}

export function getDefaultGoal(): number {
  return 20
}

export function getGoalTimeEstimate(goal: number): string {
  const minutes = Math.round(goal / 4)
  if (minutes < 3) return '~1 min'
  if (minutes <= 15) return `~${minutes} min`
  return `~${Math.ceil(minutes / 5) * 5} min`
}

export async function checkOnboardingStatus(): Promise<boolean> {
  try {
    const users = await db.user.toArray()
    if (users.length === 0) return true
    const settings = users[0].settings as Partial<UserSettings>
    return !settings?.onboardingComplete
  } catch {
    return true
  }
}

export async function completeOnboarding(dailyGoal: number): Promise<void> {
  const safeGoal = Math.min(50, Math.max(5, dailyGoal))

  try {
    const users = await db.user.toArray()
    if (users.length === 0) {
      throw new Error('No user record found — cannot complete onboarding')
    }

    const user = users[0]
    const now = new Date().toISOString()

    const existingSettings = user.settings as Partial<UserSettings>
    await db.user.update(user.id, {
      settings: {
        dailyGoal: safeGoal,
        theme: existingSettings.theme ?? 'light',
        onboardingComplete: true,
      },
      updatedAt: now,
    })
  } catch (error) {
    console.error('Failed to complete onboarding:', error)
    throw new Error(
      `Failed to complete onboarding: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}
