import { describe, it, expect, vi, beforeEach } from 'vitest'
import { collectSentences } from './cloze-crud'

vi.mock('@/lib/db/schema', () => ({
  db: {
    card: {
      toArray: vi.fn(),
    },
    clozeResult: {
      add: vi.fn(),
      toArray: vi.fn(),
    },
  },
}))

vi.mock('@/lib/grammar/lessons', () => ({
  GRAMMAR_LESSONS: [
    {
      id: 'lesson-1',
      patternName: 'Test Pattern',
      explanation: 'Test explanation',
      hskLevel: 1,
      examples: [
        { sentence: '我是学生。', pinyin: 'Wǒ shì xuéshēng.', translation: 'I am a student.', breakdown: [] },
        { sentence: '他去了学校。', pinyin: 'Tā qù le xuéxiào.', translation: 'He went to school.', breakdown: [] },
      ],
    },
  ],
}))

vi.mock('@/lib/conversation/scenarios', () => ({
  CONVERSATION_SCENARIOS: [
    {
      id: 'scenario-1',
      title: 'Test',
      description: 'Test scenario',
      hskLevel: 1,
      speakerA: 'A',
      speakerB: 'B',
      dialogues: [
        { speaker: 'A', chinese: '你好。', pinyin: 'Nǐ hǎo.', english: 'Hello.' },
        { speaker: 'B', chinese: '你好吗？', pinyin: 'Nǐ hǎo ma?', english: 'How are you?' },
      ],
    },
  ],
}))

import { db } from '@/lib/db/schema'

describe('collectSentences', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('collects sentences from cards, grammar, and conversations', async () => {
    vi.mocked(db.card.toArray).mockResolvedValue([
      { id: 'card-1', character: '我', pinyin: 'wǒ', definition: 'I', exampleSentence: '我喜欢学习。', deckId: 'd1', createdAt: '', updatedAt: '', syncStatus: 'local' },
    ])

    const sources = await collectSentences()
    expect(sources.length).toBeGreaterThanOrEqual(1)
    expect(sources.some((s) => s.source === 'card')).toBe(true)
    expect(sources.some((s) => s.source === 'grammar')).toBe(true)
    expect(sources.some((s) => s.source === 'conversation')).toBe(true)
  })

  it('returns only grammar and conversation when no cards have example sentences', async () => {
    vi.mocked(db.card.toArray).mockResolvedValue([
      { id: 'card-1', character: '我', pinyin: 'wǒ', definition: 'I', deckId: 'd1', createdAt: '', updatedAt: '', syncStatus: 'local' },
    ])

    const sources = await collectSentences()
    expect(sources.filter((s) => s.source === 'card').length).toBe(0)
  })

  it('includes grammar example sentences with correct source', async () => {
    vi.mocked(db.card.toArray).mockResolvedValue([])
    const sources = await collectSentences()
    const grammarSources = sources.filter((s) => s.source === 'grammar')
    expect(grammarSources.length).toBe(2)
    expect(grammarSources[0].sourceId).toBe('lesson-1')
  })

  it('includes conversation dialogue lines with correct source', async () => {
    vi.mocked(db.card.toArray).mockResolvedValue([])
    const sources = await collectSentences()
    const conversationSources = sources.filter((s) => s.source === 'conversation')
    expect(conversationSources.length).toBe(2)
    expect(conversationSources[0].sourceId).toBe('scenario-1')
  })

  it('deduplicates identical sentences from different sources', async () => {
    vi.mocked(db.card.toArray).mockResolvedValue([
      { id: 'card-1', character: '我', pinyin: 'wǒ', definition: 'I', exampleSentence: '我是学生。', deckId: 'd1', createdAt: '', updatedAt: '', syncStatus: 'local' },
    ])

    const sources = await collectSentences()
    const cardSentences = sources.filter((s) => s.source === 'card').map((s) => s.text)
    const grammarSentences = sources.filter((s) => s.source === 'grammar').map((s) => s.text)
    const overlap = cardSentences.filter((t) => grammarSentences.includes(t))
    expect(overlap.length).toBe(1) // '我是学生。' appears in both
    expect(sources.length).toBe(5) // 1 card + 2 grammar + 2 conversation
  })
})
