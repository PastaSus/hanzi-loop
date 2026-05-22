/**
 * Streak Engine — Pure functions for streak calculation and freeze management
 * All functions are pure (no side effects, no I/O) and can be tested independently
 */

export interface StreakInput {
  lastPracticeDate: string | null
  currentStreak: number
  streakFreezes: number
  today: string
}

export interface StreakOutput extends StreakInput {
  freezeGranted?: boolean
}

/**
 * Check if user has practiced on a specific day
 * @param lastPracticeDate ISO date (YYYY-MM-DD) or null
 * @param today ISO date (YYYY-MM-DD)
 * @returns true if lastPracticeDate equals today
 */
export function hasPracticedToday(lastPracticeDate: string | null, today: string): boolean {
  return lastPracticeDate === today
}

/**
 * Calculate days between two ISO dates (YYYY-MM-DD)
 * @param from ISO date string
 * @param to ISO date string
 * @returns number of days (positive = to is after from)
 */
function daysBetween(from: string, to: string): number {
  const fromDate = new Date(from + 'T00:00:00Z')
  const toDate = new Date(to + 'T00:00:00Z')
  const diff = toDate.getTime() - fromDate.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

/**
 * Determine freeze grant at specific streak milestones
 * Grant logic: every 7 days we can have 1 freeze
 * E.g., at days 7-13 we get 1, at days 14-20 we can have 2, etc.
 *
 * @param newStreak streak after incrementing
 * @param currentFreezes current freeze count
 * @returns object with grant amount and whether maxed
 */
export function calculateStreakFreeze(newStreak: number, currentFreezes: number): {
  freeze: number
  maxed: boolean
} {
  const MAX_FREEZES = 2
  if (currentFreezes >= MAX_FREEZES) {
    return { freeze: MAX_FREEZES, maxed: true }
  }

  // Calculate how many freezes user should have earned at this streak level
  // Division by 7 and flooring gives us: 0 freezes at 1-6, 1 freeze at 7-13, 2 freezes at 14-20
  const freezesEarned = Math.floor(newStreak / 7)
  
  // If we've earned more freezes than we have, grant them (up to max)
  if (freezesEarned > currentFreezes) {
    const newFreezes = Math.min(freezesEarned, MAX_FREEZES)
    return { freeze: newFreezes, maxed: newFreezes >= MAX_FREEZES }
  }

  return { freeze: currentFreezes, maxed: false }
}

/**
 * Calculate streak after a session is completed
 * Implements the full streak algorithm:
 * - If practiced today: no change
 * - If missed 1 day: increment streak, check freeze grant
 * - If missed > 1 day with freeze: consume freeze, keep streak
 * - If missed > 1 day without freeze: reset streak to 1
 *
 * @param input Streak calculation input
 * @returns Updated streak output
 */
export function calculateStreak(input: StreakInput): StreakOutput {
  const { lastPracticeDate, currentStreak, streakFreezes, today } = input

  // Already practiced today - no changes
  if (hasPracticedToday(lastPracticeDate, today)) {
    return { ...input }
  }

  // First session ever (lastPracticeDate is null)
  if (lastPracticeDate === null) {
    return {
      lastPracticeDate: today,
      currentStreak: 1,
      streakFreezes,
      today,
    }
  }

  const daysMissed = daysBetween(lastPracticeDate, today)

  // Missed exactly 1 day: increment streak and check for freeze grant
  if (daysMissed === 1) {
    const newStreak = currentStreak + 1
    const { freeze } = calculateStreakFreeze(newStreak, streakFreezes)
    return {
      lastPracticeDate: today,
      currentStreak: newStreak,
      streakFreezes: freeze,
      today,
      freezeGranted: freeze > streakFreezes,
    }
  }

  // Missed more than 1 day
  if (daysMissed > 1) {
    // Use freeze to preserve streak
    if (streakFreezes > 0) {
      return {
        lastPracticeDate: today,
        currentStreak,
        streakFreezes: streakFreezes - 1,
        today,
      }
    }
    // No freeze available: reset streak to 1
    return {
      lastPracticeDate: today,
      currentStreak: 1,
      streakFreezes: 0,
      today,
    }
  }

  // daysMissed < 0 (shouldn't happen, but handle gracefully)
  return { ...input, lastPracticeDate: today }
}
