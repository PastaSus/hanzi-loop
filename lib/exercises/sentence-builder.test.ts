import { describe, it, expect } from 'vitest'
import {
  generateSentenceBuilderExercise,
  generateSentenceBuilderBatch,
  getSentenceBuilderAvailableCount,
  tokenizeDialogueLine,
} from './sentence-builder'
import { CONVERSATION_SCENARIOS } from '@/lib/conversation/scenarios'

describe('tokenizeDialogueLine', () => {
  it('splits a dialogue line into Chinese tokens', () => {
    const tokens = tokenizeDialogueLine('你好！')
    expect(tokens.length).toBeGreaterThan(0)
    expect(tokens.join('')).toContain('你')
  })

  it('drops punctuation from tokens', () => {
    const tokens = tokenizeDialogueLine('你好！多少钱？')
    expect(tokens.every((t) => !/[\u3000-\u303F\uFF00-\uFFEF。！？，]/.test(t))).toBe(true)
  })
})

describe('generateSentenceBuilderExercise', () => {
  const scenario = CONVERSATION_SCENARIOS[0]

  it('generates an exercise with blanks and tiles', () => {
    const dialogue = scenario.dialogues[2] // "两个人。"
    const exercise = generateSentenceBuilderExercise(scenario, dialogue)
    expect(exercise).not.toBeNull()
    if (!exercise) return
    expect(exercise.blanks.length).toBe(2)
    expect(exercise.source).toBe('conversation')
    expect(exercise.sourceId).toBe(scenario.id)
    expect(exercise.speaker).toBe(dialogue.speaker)
    expect(exercise.english).toBe(dialogue.english)
    expect(exercise.pinyin).toBe(dialogue.pinyin)
  })

  it('includes correct answers in the tiles', () => {
    const dialogue = scenario.dialogues[2]
    const exercise = generateSentenceBuilderExercise(scenario, dialogue)
    if (!exercise) return
    for (const blank of exercise.blanks) {
      expect(exercise.tiles).toContain(blank.correctAnswer)
    }
  })

  it('has more tiles than blanks (adds distractors)', () => {
    const dialogue = scenario.dialogues[2]
    const exercise = generateSentenceBuilderExercise(scenario, dialogue)
    if (!exercise) return
    expect(exercise.tiles.length).toBeGreaterThan(exercise.blanks.length)
  })

  it('produces displaySentence with the same number of blanks', () => {
    const dialogue = scenario.dialogues[2]
    const exercise = generateSentenceBuilderExercise(scenario, dialogue)
    if (!exercise) return
    const blankCount = (exercise.displaySentence.match(/____/g) ?? []).length
    expect(blankCount).toBe(exercise.blanks.length)
  })

  it('returns null for a dialogue without enough content words', () => {
    const dialogue = { speaker: 'X', chinese: '的了吗？', pinyin: '', english: '' }
    const exercise = generateSentenceBuilderExercise(scenario, dialogue, 2)
    expect(exercise).toBeNull()
  })
})

describe('generateSentenceBuilderBatch', () => {
  it('returns up to batchSize exercises', () => {
    const batch = generateSentenceBuilderBatch(6)
    expect(batch.length).toBeGreaterThan(0)
    expect(batch.length).toBeLessThanOrEqual(6)
    for (const ex of batch) {
      expect(ex.blanks.length).toBeGreaterThan(0)
    }
  })

  it('returns fewer than batchSize when content is limited', () => {
    const batch = generateSentenceBuilderBatch(1000)
    expect(batch.length).toBeLessThanOrEqual(1000)
  })
})

describe('getSentenceBuilderAvailableCount', () => {
  it('returns the number of usable dialogue lines', () => {
    const count = getSentenceBuilderAvailableCount()
    expect(count).toBeGreaterThan(0)
  })
})
