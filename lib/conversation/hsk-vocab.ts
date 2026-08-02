import { HSK1_DECK_DATA } from '@/lib/db/hsk1-seed'
import { HSK2_DECK_DATA } from '@/lib/db/hsk2-seed'
import { HSK3_DECK_DATA } from '@/lib/db/hsk3-seed'
import { HSK4_DECK_DATA } from '@/lib/db/hsk4-seed'
import { HSK5_DECK_DATA } from '@/lib/db/hsk5-seed'
import { HSK6_DECK_DATA } from '@/lib/db/hsk6-seed'

const LEVEL_SETS: Record<number, Set<string>> = {}

export function getHskLevelWordSet(level: number): Set<string> {
  if (!LEVEL_SETS[level]) {
    const sets = [HSK1_DECK_DATA, HSK2_DECK_DATA, HSK3_DECK_DATA, HSK4_DECK_DATA, HSK5_DECK_DATA, HSK6_DECK_DATA]
    const cumulative = new Set<string>()
    for (let i = 0; i < Math.min(level, sets.length); i++) {
      for (const entry of sets[i]) {
        cumulative.add(entry.character)
      }
    }
    LEVEL_SETS[level] = cumulative
  }
  return LEVEL_SETS[level]
}

export function isWordWithinHskLevel(word: string, level: number): boolean {
  return getHskLevelWordSet(level).has(word)
}
