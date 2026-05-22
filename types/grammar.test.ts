import { GrammarLessonSchema, GrammarProgressSchema, GrammarCardSchema } from '@/types/grammar'

describe('Grammar Types - Zod Schemas', () => {
  describe('GrammarLessonSchema', () => {
    const example = {
      sentence: '我是昨天来的。',
      pinyin: 'Wǒ shì zuótiān lái de.',
      translation: 'I came yesterday.',
      breakdown: [
        { word: '我', pinyin: 'wǒ', translation: 'I', role: 'subject' as const },
        { word: '是', pinyin: 'shì', translation: 'to be', role: 'particle' as const },
      ],
    }

    const validLesson = {
      id: '618b7938-744f-452e-9c91-c0090a0daccb',
      patternName: '是...的 (shì...de) Construction',
      explanation: 'Used to emphasize time, place, or manner of a past action.',
      hskLevel: 1,
      examples: [example, example, example],
    }

    it('should accept a valid grammar lesson', () => {
      expect(() => GrammarLessonSchema.parse(validLesson)).not.toThrow()
    })

    it('should reject lesson with fewer than 3 examples', () => {
      expect(() => GrammarLessonSchema.parse({ ...validLesson, examples: [validLesson.examples[0]] })).toThrow()
    })

    it('should reject lesson with hskLevel out of range', () => {
      expect(() => GrammarLessonSchema.parse({ ...validLesson, hskLevel: 0 })).toThrow()
      expect(() => GrammarLessonSchema.parse({ ...validLesson, hskLevel: 7 })).toThrow()
    })

    it('should accept optional usageNotes', () => {
      const withNotes = { ...validLesson, usageNotes: 'Only for past actions.' }
      expect(() => GrammarLessonSchema.parse(withNotes)).not.toThrow()
    })

    it('should reject lesson with empty patternName', () => {
      expect(() => GrammarLessonSchema.parse({ ...validLesson, patternName: '' })).toThrow()
    })

    it('should reject lesson with invalid grammatical role', () => {
      const badExample = {
        ...validLesson.examples[0],
        breakdown: [{ word: '我', pinyin: 'wǒ', translation: 'I', role: 'invalid' as const }],
      }
      expect(() => GrammarLessonSchema.parse({ ...validLesson, examples: [badExample, badExample, badExample] })).toThrow()
    })
  })

  describe('GrammarProgressSchema', () => {
    const validProgress = {
      grammarLessonId: '618b7938-744f-452e-9c91-c0090a0daccb',
      status: 'learning' as const,
      lastReviewed: '2026-05-22T12:00:00Z',
      accuracy: 0.85,
      completedAt: '2026-05-22T12:00:00Z',
      createdAt: '2026-05-22T12:00:00Z',
      updatedAt: '2026-05-22T12:00:00Z',
      syncStatus: 'local' as const,
    }

    it('should accept valid progress', () => {
      expect(() => GrammarProgressSchema.parse(validProgress)).not.toThrow()
    })

    it('should reject invalid status', () => {
      expect(() => GrammarProgressSchema.parse({ ...validProgress, status: 'unknown' })).toThrow()
    })

    it('should reject accuracy above 1', () => {
      expect(() => GrammarProgressSchema.parse({ ...validProgress, accuracy: 1.5 })).toThrow()
    })

    it('should accept null lastReviewed for new progress', () => {
      expect(() => GrammarProgressSchema.parse({ ...validProgress, lastReviewed: null })).not.toThrow()
    })

    it('should accept optional id', () => {
      expect(() => GrammarProgressSchema.parse({ ...validProgress, id: 1 })).not.toThrow()
    })
  })

  describe('GrammarCardSchema', () => {
    const validCard = {
      cardId: '123e4567-e89b-12d3-a456-426614174000',
      lessonId: '618b7938-744f-452e-9c91-c0090a0daccb',
      front: '我是昨天来的。',
      backPatternName: '是...的 Construction',
      backExplanation: 'Used to emphasize time, place, or manner.',
      backBreakdown: [
        { word: '我', pinyin: 'wǒ', translation: 'I', role: 'subject' as const },
      ],
    }

    it('should accept valid grammar card', () => {
      expect(() => GrammarCardSchema.parse(validCard)).not.toThrow()
    })

    it('should reject card with empty front', () => {
      expect(() => GrammarCardSchema.parse({ ...validCard, front: '' })).toThrow()
    })
  })
})
