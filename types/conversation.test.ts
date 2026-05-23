import { ConversationScenarioSchema, ConversationProgressSchema } from '@/types/conversation'

describe('Conversation Types - Zod Schemas', () => {
  describe('ConversationScenarioSchema', () => {
    const dialogue = {
      speaker: 'Customer',
      chinese: '你好！',
      pinyin: 'Nǐ hǎo!',
      english: 'Hello!',
    }

    const validScenario = {
      id: 'b7afcdf5-798c-47ff-baf6-e0c69e2c4549',
      title: 'Ordering Food',
      description: 'Practice ordering food.',
      hskLevel: 1,
      speakerA: 'Customer',
      speakerB: 'Waiter',
      dialogues: [dialogue, dialogue, dialogue, dialogue, dialogue],
    }

    it('should accept a valid scenario', () => {
      expect(() => ConversationScenarioSchema.parse(validScenario)).not.toThrow()
    })

    it('should reject scenario with fewer than 5 dialogues', () => {
      const few = { ...validScenario, dialogues: [dialogue, dialogue] }
      expect(() => ConversationScenarioSchema.parse(few)).toThrow()
    })

    it('should reject scenario with more than 15 dialogues', () => {
      const many = { ...validScenario, dialogues: Array(16).fill(dialogue) }
      expect(() => ConversationScenarioSchema.parse(many)).toThrow()
    })

    it('should reject scenario with empty title', () => {
      expect(() => ConversationScenarioSchema.parse({ ...validScenario, title: '' })).toThrow()
    })

    it('should reject scenario with hskLevel out of range', () => {
      expect(() => ConversationScenarioSchema.parse({ ...validScenario, hskLevel: 0 })).toThrow()
      expect(() => ConversationScenarioSchema.parse({ ...validScenario, hskLevel: 7 })).toThrow()
    })

    it('should reject scenario with empty speaker name', () => {
      expect(() => ConversationScenarioSchema.parse({ ...validScenario, speakerA: '' })).toThrow()
    })
  })

  describe('ConversationProgressSchema', () => {
    const validProgress = {
      scenarioId: 'b7afcdf5-798c-47ff-baf6-e0c69e2c4549',
      completed: true,
      completedAt: '2026-05-22T12:00:00Z',
      createdAt: '2026-05-22T12:00:00Z',
      updatedAt: '2026-05-22T12:00:00Z',
      syncStatus: 'local' as const,
    }

    it('should accept valid progress', () => {
      expect(() => ConversationProgressSchema.parse(validProgress)).not.toThrow()
    })

    it('should accept incomplete progress', () => {
      const incomplete = { ...validProgress, completed: false, completedAt: null }
      expect(() => ConversationProgressSchema.parse(incomplete)).not.toThrow()
    })

    it('should reject invalid syncStatus', () => {
      expect(() => ConversationProgressSchema.parse({ ...validProgress, syncStatus: 'invalid' })).toThrow()
    })
  })
})
