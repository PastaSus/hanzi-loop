import { describe, it, expect } from 'vitest'
import { getHskLevelWordSet, isWordWithinHskLevel } from './hsk-vocab'
import { CONVERSATION_SCENARIOS } from './scenarios'
import { tokenizeDialogueLine } from '@/lib/exercises/sentence-builder'

describe('getHskLevelWordSet', () => {
  it('cumulatively includes words from lower levels', () => {
    const set = getHskLevelWordSet(2)
    expect(set.size).toBeGreaterThan(0)
    expect(getHskLevelWordSet(1).size).toBeGreaterThan(0)
    expect(getHskLevelWordSet(2).size).toBeGreaterThan(getHskLevelWordSet(1).size)
  })

  it('clamps level to available seed data', () => {
    expect(getHskLevelWordSet(6).size).toBeGreaterThan(0)
    expect(getHskLevelWordSet(6).size).toBeGreaterThanOrEqual(getHskLevelWordSet(5).size)
  })
})

describe('isWordWithinHskLevel', () => {
  it('returns true for known words', () => {
    expect(isWordWithinHskLevel('我', 1)).toBe(true)
    expect(isWordWithinHskLevel('公司', 2)).toBe(true)
  })

  it('returns false for words above the level', () => {
    expect(isWordWithinHskLevel('公共汽车', 1)).toBe(false)
  })
})

describe('scenario vocabulary grading', () => {
  it('keeps the majority of content words within the scenario HSK level', () => {
    for (const scenario of CONVERSATION_SCENARIOS) {
      const levelSet = getHskLevelWordSet(scenario.hskLevel)
      let totalWords = 0
      let withinLevel = 0
      for (const dialogue of scenario.dialogues) {
        const tokens = tokenizeDialogueLine(dialogue.chinese)
        for (const token of tokens) {
          if (token.length === 0) continue
          totalWords++
          if (levelSet.has(token)) withinLevel++
        }
      }
      const ratio = withinLevel / totalWords
      // Allow function words/particles not in the word list; require 50%+ coverage
      expect(ratio, `${scenario.title} (HSK ${scenario.hskLevel})`).toBeGreaterThan(0.5)
    }
  })
})
