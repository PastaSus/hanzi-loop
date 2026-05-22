/**
 * XP System — Pure functions for calculating XP earned during review sessions
 */

export interface ReviewRecord {
  cardId: string
  quality: number // 0-5 (from SM-2 rating)
}

const XP_CORRECT = 10 // quality >= 3
const XP_INCORRECT = 5 // quality < 3
const XP_SESSION_BONUS = 10 // bonus for completing a session

/**
 * Calculate XP earned from a review session
 * @param reviews Array of review records with quality ratings
 * @returns Total XP earned (including session bonus)
 */
export function calculateXp(reviews: ReviewRecord[]): number {
  let totalXp = XP_SESSION_BONUS // Always get session bonus

  for (const review of reviews) {
    if (review.quality >= 3) {
      totalXp += XP_CORRECT
    } else {
      totalXp += XP_INCORRECT
    }
  }

  return totalXp
}
