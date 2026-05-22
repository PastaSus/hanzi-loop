import { db } from './schema'
import { UserSchema } from '@/types'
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
  } catch (error) {
    console.error('Failed to check onboarding status:', error)
    throw new Error('Database error — cannot determine onboarding status')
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
    const nowDate = now.split('T')[0]
    const updatedUser = {
      ...user,
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastPracticeDate: null,
      streakFreezes: 0,
      todayXp: 0,
      todayDate: nowDate,
      settings: {
        dailyGoal: safeGoal,
        theme: existingSettings.theme ?? 'light',
        onboardingComplete: true,
      },
      updatedAt: now,
    }
    UserSchema.parse(updatedUser)
    await db.user.put(updatedUser)
  } catch (error) {
    console.error('Failed to complete onboarding:', error)
    throw new Error(
      `Failed to complete onboarding: ${error instanceof Error ? error.message : String(error)}`,
    )
  }
}
