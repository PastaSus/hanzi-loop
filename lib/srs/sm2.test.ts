import { describe, it, expect } from 'vitest'
import { calculateSM2 } from '@/lib/srs/sm2'

function freezeTime(iso: string): Date {
  return new Date(iso)
}

const BASE_REVIEW = {
  easinessFactor: 2.5,
  repetitionCount: 0,
  interval: 0,
  qualityHistory: [] as number[],
}

describe('SM-2 Algorithm', () => {
  it('first correct review (q=4): sets interval=1, rep=1, EF increases', () => {
    const now = freezeTime('2026-05-21T12:00:00Z')
    const result = calculateSM2(BASE_REVIEW, 4, now)

    expect(result.interval).toBe(1)
    expect(result.repetitionCount).toBe(1)
    expect(result.easinessFactor).toBe(2.5)
    expect(result.nextReviewDate).toBe('2026-05-22T12:00:00.000Z')
    expect(result.lastReviewDate).toBe('2026-05-21T12:00:00.000Z')
    expect(result.qualityHistory).toEqual([4])
  })

  it('second correct review (q=3): sets interval=6, rep=2, EF decreases', () => {
    const now = freezeTime('2026-05-22T12:00:00Z')
    const prev = {
      easinessFactor: 2.6,
      repetitionCount: 1,
      interval: 1,
      qualityHistory: [4],
    }
    const result = calculateSM2(prev, 3, now)

    expect(result.interval).toBe(6)
    expect(result.repetitionCount).toBe(2)
    expect(result.easinessFactor).toBeLessThan(2.6)
    expect(result.nextReviewDate).toBe('2026-05-28T12:00:00.000Z')
    expect(result.qualityHistory).toEqual([4, 3])
  })

  it('mature card correct (q=5, rep=5, int=30): interval scales by EF', () => {
    const now = freezeTime('2026-06-20T12:00:00Z')
    const prev = {
      easinessFactor: 2.5,
      repetitionCount: 5,
      interval: 30,
      qualityHistory: [5, 5, 4, 5, 5],
    }
    const result = calculateSM2(prev, 5, now)

    expect(result.interval).toBe(75)
    expect(result.repetitionCount).toBe(6)
    expect(result.easinessFactor).toBeGreaterThan(2.5)
  })

  it('incorrect (q=0): resets rep=0, interval=1, EF drops toward 1.3', () => {
    const now = freezeTime('2026-05-21T12:00:00Z')
    const prev = {
      easinessFactor: 2.5,
      repetitionCount: 5,
      interval: 30,
      qualityHistory: [4, 5, 3, 5, 4],
    }
    const result = calculateSM2(prev, 0, now)

    expect(result.repetitionCount).toBe(0)
    expect(result.interval).toBe(1)
    expect(result.easinessFactor).toBeLessThan(2.5)
  })

  it('incorrect (q=1): resets rep=0, interval=1, EF recalculated', () => {
    const now = freezeTime('2026-05-21T12:00:00Z')
    const prev = {
      easinessFactor: 2.5,
      repetitionCount: 3,
      interval: 15,
      qualityHistory: [4, 3, 5],
    }
    const result = calculateSM2(prev, 1, now)

    expect(result.repetitionCount).toBe(0)
    expect(result.interval).toBe(1)
    expect(result.easinessFactor).toBeGreaterThanOrEqual(1.3)
  })

  it('borderline (q=2): resets rep=0, interval=1, EF stays >= 1.3', () => {
    const now = freezeTime('2026-05-21T12:00:00Z')
    const prev = {
      easinessFactor: 2.5,
      repetitionCount: 2,
      interval: 6,
      qualityHistory: [3, 4],
    }
    const result = calculateSM2(prev, 2, now)

    expect(result.repetitionCount).toBe(0)
    expect(result.interval).toBe(1)
    expect(result.easinessFactor).toBeGreaterThanOrEqual(1.3)
  })

  it('EF never drops below 1.3', () => {
    const now = freezeTime('2026-05-21T12:00:00Z')
    const prev = {
      easinessFactor: 1.3,
      repetitionCount: 0,
      interval: 1,
      qualityHistory: [2],
    }
    const result = calculateSM2(prev, 0, now)

    expect(result.easinessFactor).toBe(1.3)
  })

  it('throws on invalid quality rating', () => {
    expect(() => calculateSM2(BASE_REVIEW, -1)).toThrow('Invalid quality rating')
    expect(() => calculateSM2(BASE_REVIEW, 6)).toThrow('Invalid quality rating')
    expect(() => calculateSM2(BASE_REVIEW, NaN)).toThrow('Invalid quality rating')
    expect(() => calculateSM2(BASE_REVIEW, 3.7)).toThrow('Invalid quality rating')
  })

  it('third+ correct review uses interval * EF formula', () => {
    const now = freezeTime('2026-06-20T12:00:00Z')
    const prev = {
      easinessFactor: 2.0,
      repetitionCount: 2,
      interval: 6,
      qualityHistory: [4, 3],
    }
    const result = calculateSM2(prev, 4, now)

    expect(result.interval).toBe(12)
    expect(result.repetitionCount).toBe(3)
  })

  it('qualityHistory appends and preserves all prior ratings', () => {
    const prev = {
      easinessFactor: 2.5,
      repetitionCount: 0,
      interval: 0,
      qualityHistory: [3, 4, 5],
    }
    const result = calculateSM2(prev, 2)

    expect(result.qualityHistory).toEqual([3, 4, 5, 2])
  })
})
