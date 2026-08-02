import { CONVERSATION_SCENARIOS, getScenarioById, getScenariosByHskLevel, getAllScenarioHskLevels } from './scenarios'
import { ConversationScenarioSchema } from '@/types/conversation'

describe('Conversation Scenarios Data', () => {
  it('should have at least 3 scenarios', () => {
    expect(CONVERSATION_SCENARIOS.length).toBeGreaterThanOrEqual(3)
  })

  it('should have all scenarios matching the ConversationScenario schema', () => {
    for (const scenario of CONVERSATION_SCENARIOS) {
      expect(() => ConversationScenarioSchema.parse(scenario)).not.toThrow()
    }
  })

  it('should have unique IDs across all scenarios', () => {
    const ids = CONVERSATION_SCENARIOS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('should have 5-15 dialogues per scenario', () => {
    for (const scenario of CONVERSATION_SCENARIOS) {
      expect(scenario.dialogues.length).toBeGreaterThanOrEqual(5)
      expect(scenario.dialogues.length).toBeLessThanOrEqual(15)
    }
  })

  it('should have all dialogues with non-empty fields', () => {
    for (const scenario of CONVERSATION_SCENARIOS) {
      for (const d of scenario.dialogues) {
        expect(d.speaker).toBeTruthy()
        expect(d.chinese).toBeTruthy()
        expect(d.pinyin).toBeTruthy()
        expect(d.english).toBeTruthy()
      }
    }
  })

  it('should have scenarios with valid HSK levels', () => {
    for (const scenario of CONVERSATION_SCENARIOS) {
      expect(scenario.hskLevel).toBeGreaterThanOrEqual(1)
      expect(scenario.hskLevel).toBeLessThanOrEqual(6)
    }
  })

  it('should have at least 2 scenarios per HSK level', () => {
    const counts = new Map<number, number>()
    for (const scenario of CONVERSATION_SCENARIOS) {
      counts.set(scenario.hskLevel, (counts.get(scenario.hskLevel) ?? 0) + 1)
    }
    for (const level of counts.keys()) {
      expect(counts.get(level)!).toBeGreaterThanOrEqual(2)
    }
  })

  it('should include scenarios across multiple HSK levels', () => {
    const levels = new Set(CONVERSATION_SCENARIOS.map((s) => s.hskLevel))
    expect(levels.size).toBeGreaterThan(1)
  })

  it('should have non-empty speaker names', () => {
    for (const scenario of CONVERSATION_SCENARIOS) {
      expect(scenario.speakerA).toBeTruthy()
      expect(scenario.speakerB).toBeTruthy()
    }
  })

  describe('getScenarioById', () => {
    it('should return a scenario by valid ID', () => {
      const scenario = getScenarioById(CONVERSATION_SCENARIOS[0].id)
      expect(scenario).toBeDefined()
      expect(scenario?.title).toBe(CONVERSATION_SCENARIOS[0].title)
    })

    it('should return undefined for unknown ID', () => {
      expect(getScenarioById('unknown-id')).toBeUndefined()
    })
  })

  describe('getScenariosByHskLevel', () => {
    it('should return scenarios for HSK level 1', () => {
      const scenarios = getScenariosByHskLevel(1)
      expect(scenarios.length).toBeGreaterThanOrEqual(3)
    })

    it('should return empty array for unknown level', () => {
      expect(getScenariosByHskLevel(6)).toEqual([])
    })
  })

  describe('getAllScenarioHskLevels', () => {
    it('should return all unique HSK levels present', () => {
      const levels = getAllScenarioHskLevels()
      expect(levels).toContain(1)
    })
  })
})
