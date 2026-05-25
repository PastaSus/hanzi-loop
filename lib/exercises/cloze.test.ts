import { describe, it, expect } from 'vitest'
import { generateClozeExercise, generateClozeBatch } from './cloze'
import type { SentenceSource } from './cloze'

describe('generateClozeExercise', () => {
  it('generates a cloze exercise from a sentence source', () => {
    const source: SentenceSource = {
      text: '我是学生。',
      source: 'card',
      sourceId: 'card-1',
    }
    const exercise = generateClozeExercise(source)
    expect(exercise.id).toBeTruthy()
    expect(exercise.sentence).toBe('我是学生。')
    expect(exercise.blanks.length).toBeGreaterThanOrEqual(1)
    expect(exercise.blanks.length).toBeLessThanOrEqual(2)
    expect(exercise.source).toBe('card')
    expect(exercise.sourceId).toBe('card-1')
  })

  it('generates 4 options for each blank', () => {
    const source: SentenceSource = {
      text: '我喜欢学习汉语。',
      source: 'grammar',
      sourceId: 'lesson-1',
    }
    const exercise = generateClozeExercise(source)
    for (const blank of exercise.blanks) {
      expect(blank.options.length).toBe(4)
      expect(blank.options).toContain(blank.correctAnswer)
      expect(blank.pinyinHint).toBeTruthy()
    }
  })

  it('replaces blanked words with ____ in displaySentence', () => {
    const source: SentenceSource = {
      text: '他去了学校。',
      source: 'conversation',
      sourceId: 'scenario-1',
    }
    const exercise = generateClozeExercise(source)
    expect(exercise.displaySentence).toContain('____')
    expect(exercise.displaySentence).not.toBe(exercise.sentence)
  })

  it('handles sentences with no content words gracefully', () => {
    const source: SentenceSource = {
      text: '的了的吗。',
      source: 'card',
      sourceId: 'card-1',
    }
    const exercise = generateClozeExercise(source)
    expect(exercise.blanks.length).toBe(0)
  })

  it('preserves non-Chinese characters in display sentence', () => {
    const source: SentenceSource = {
      text: 'Hello 你好！',
      source: 'card',
      sourceId: 'card-1',
    }
    const exercise = generateClozeExercise(source)
    expect(exercise.displaySentence).toContain('Hello')
  })

  it('generates different exercises for different sentence sources', () => {
    const source1: SentenceSource = { text: '我是学生。', source: 'card', sourceId: 'c1' }
    const source2: SentenceSource = { text: '他去了学校。', source: 'card', sourceId: 'c2' }
    const ex1 = generateClozeExercise(source1)
    const ex2 = generateClozeExercise(source2)
    expect(ex1.id).not.toBe(ex2.id)
    expect(ex1.sentence).not.toBe(ex2.sentence)
  })
})

describe('generateClozeBatch', () => {
  it('generates up to batchSize exercises', () => {
    const sources: SentenceSource[] = Array.from({ length: 20 }, (_, i) => ({
      text: `我是学生${i}。`,
      source: 'card' as const,
      sourceId: `card-${i}`,
    }))
    const batch = generateClozeBatch(sources, 10)
    expect(batch.length).toBeLessThanOrEqual(10)
  })

  it('handles fewer sources than batchSize', () => {
    const sources: SentenceSource[] = Array.from({ length: 3 }, (_, i) => ({
      text: `我是学生${i}。`,
      source: 'card' as const,
      sourceId: `card-${i}`,
    }))
    const batch = generateClozeBatch(sources, 10)
    expect(batch.length).toBe(3)
  })

  it('returns empty array for no sources', () => {
    const batch = generateClozeBatch([], 10)
    expect(batch.length).toBe(0)
  })
})
