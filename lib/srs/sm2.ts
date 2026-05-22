export interface SM2Input {
  easinessFactor: number
  repetitionCount: number
  interval: number
  qualityHistory: number[]
}

export interface SM2Output {
  easinessFactor: number
  repetitionCount: number
  interval: number
  nextReviewDate: string
  lastReviewDate: string
  qualityHistory: number[]
}

export function calculateSM2(
  reviewData: SM2Input,
  quality: number,
  now: Date = new Date(),
): SM2Output {
  if (!reviewData) {
    throw new Error('reviewData is required for SM-2 calculation')
  }
  if (!Number.isInteger(quality) || quality < 0 || quality > 5) {
    throw new Error(`Invalid quality rating: ${quality}. Must be an integer between 0 and 5.`)
  }

  let { easinessFactor, repetitionCount, interval } = reviewData
  const qualityHistory = [...reviewData.qualityHistory, quality]

  if (quality >= 3) {
    if (repetitionCount === 0) {
      interval = 1
    } else if (repetitionCount === 1) {
      interval = 6
    } else {
      interval = Math.round(interval * easinessFactor)
    }
    repetitionCount += 1
  } else {
    repetitionCount = 0
    interval = 1
  }

  easinessFactor =
    easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  if (easinessFactor < 1.3) {
    easinessFactor = 1.3
  }

  const nextReviewDate = new Date(now)
  nextReviewDate.setUTCDate(nextReviewDate.getUTCDate() + interval)

  return {
    easinessFactor: Math.round(easinessFactor * 100) / 100,
    repetitionCount,
    interval,
    nextReviewDate: nextReviewDate.toISOString(),
    lastReviewDate: now.toISOString(),
    qualityHistory,
  }
}
