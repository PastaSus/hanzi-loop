import { GRAMMAR_LESSONS, getGrammarLessonById, getGrammarLessonsByHskLevel, getAllHskLevels } from './lessons'
import { GrammarLessonSchema } from '@/types/grammar'

describe('Grammar Lessons Data', () => {
  it('should have at least 5 grammar lessons', () => {
    expect(GRAMMAR_LESSONS.length).toBeGreaterThanOrEqual(5)
  })

  it('should have all lessons matching the GrammarLesson schema', () => {
    for (const lesson of GRAMMAR_LESSONS) {
      expect(() => GrammarLessonSchema.parse(lesson)).not.toThrow()
    }
  })

  it('should have unique IDs across all lessons', () => {
    const ids = GRAMMAR_LESSONS.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('should have lessons at HSK level 1 only', () => {
    for (const lesson of GRAMMAR_LESSONS) {
      expect(lesson.hskLevel).toBe(1)
    }
  })

  it('should have 3-5 examples per lesson', () => {
    for (const lesson of GRAMMAR_LESSONS) {
      expect(lesson.examples.length).toBeGreaterThanOrEqual(3)
      expect(lesson.examples.length).toBeLessThanOrEqual(5)
    }
  })

  it('should have breakdown with at least 2 words per example', () => {
    for (const lesson of GRAMMAR_LESSONS) {
      for (const example of lesson.examples) {
        expect(example.breakdown.length).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it('should have all breakdown roles as valid grammatical roles', () => {
    const validRoles = ['subject', 'verb', 'object', 'modifier', 'particle', 'other']
    for (const lesson of GRAMMAR_LESSONS) {
      for (const example of lesson.examples) {
        for (const wb of example.breakdown) {
          expect(validRoles).toContain(wb.role)
        }
      }
    }
  })

  describe('getGrammarLessonById', () => {
    it('should return a lesson by valid ID', () => {
      const lesson = getGrammarLessonById(GRAMMAR_LESSONS[0].id)
      expect(lesson).toBeDefined()
      expect(lesson?.patternName).toBe(GRAMMAR_LESSONS[0].patternName)
    })

    it('should return undefined for unknown ID', () => {
      expect(getGrammarLessonById('unknown-id')).toBeUndefined()
    })
  })

  describe('getGrammarLessonsByHskLevel', () => {
    it('should return lessons for HSK level 1', () => {
      const lessons = getGrammarLessonsByHskLevel(1)
      expect(lessons.length).toBeGreaterThanOrEqual(5)
    })

    it('should return empty array for unknown level', () => {
      expect(getGrammarLessonsByHskLevel(6)).toEqual([])
    })
  })

  describe('getAllHskLevels', () => {
    it('should return all unique HSK levels present', () => {
      const levels = getAllHskLevels()
      expect(levels).toContain(1)
    })
  })
})
