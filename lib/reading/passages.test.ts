import { describe, it, expect } from 'vitest'
import { PassageSchema, ComprehensionQuestionSchema } from '@/types/passage'
import { getAllPassages, getPassageById, getPassageStats } from './passages'

describe('Passage Data', () => {
  const passages = getAllPassages()

  it('has at least 5 passages per HSK level', () => {
    const byLevel: Record<number, number> = {}
    for (const p of passages) {
      byLevel[p.hskLevel] = (byLevel[p.hskLevel] || 0) + 1
    }
    for (let level = 1; level <= 6; level++) {
      expect(byLevel[level]).toBeGreaterThanOrEqual(5)
    }
  })

  it('all passages have valid UUIDs', () => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    passages.forEach((p) => {
      expect(p.id).toMatch(uuidRegex)
    })
  })

  it('all passages pass Zod schema validation', () => {
    passages.forEach((p) => {
      const result = PassageSchema.safeParse(p)
      expect(result.success, `Passage "${p.title}" failed validation: ${result.error?.message}`).toBe(true)
    })
  })

  it('each passage has required fields', () => {
    passages.forEach((p) => {
      expect(p.title).toBeTruthy()
      expect(p.body).toBeTruthy()
      expect(p.hskLevel).toBeGreaterThanOrEqual(1)
      expect(p.hskLevel).toBeLessThanOrEqual(6)
      expect(p.wordCount).toBeGreaterThan(0)
      expect(p.vocabulary.length).toBeGreaterThan(0)
      expect(p.questions.length).toBeGreaterThanOrEqual(3)
      expect(p.questions.length).toBeLessThanOrEqual(5)
    })
  })

  it('each question has valid options and correctIndex', () => {
    passages.forEach((p) => {
      p.questions.forEach((q, qi) => {
        expect(q.question).toBeTruthy()
        expect(q.options.length).toBeGreaterThanOrEqual(3)
        expect(q.options.length).toBeLessThanOrEqual(5)
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(q.options.length)
        q.options.forEach((opt) => expect(opt).toBeTruthy())
      })
    })
  })

  it('wordCount matches actual body length', () => {
    passages.forEach((p) => {
      const actualLength = p.body.length
      expect(p.wordCount).toBe(actualLength)
    })
  })

  it('passage IDs are unique', () => {
    const ids = passages.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('getPassageById returns correct passage', () => {
    const first = passages[0]
    const found = getPassageById(first.id)
    expect(found).toBeDefined()
    expect(found?.id).toBe(first.id)
  })

  it('getPassageById returns undefined for unknown id', () => {
    const found = getPassageById('00000000-0000-0000-0000-000000000000')
    expect(found).toBeUndefined()
  })

  it('getPassageStats returns correct totals', () => {
    const stats = getPassageStats()
    expect(stats.total).toBe(passages.length)
    for (let level = 1; level <= 6; level++) {
      expect(stats.byLevel[level].total).toBeGreaterThanOrEqual(5)
    }
  })
})
