import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateTypingQuestionsFromCedict, checkTypingAnswer } from './typing'
import { getAllEntries } from '@/lib/dictionary/cedict'
import type { CedictEntry } from '@/types/dictionary'

vi.mock('@/lib/dictionary/cedict', () => ({
  getAllEntries: vi.fn(),
}))

const mockEntries: CedictEntry[] = [
  { simplified: '学生', pinyin: 'xuéshēng', definition: 'student', hskLevel: 1 },
  { simplified: '老师', pinyin: 'lǎoshī', definition: 'teacher', hskLevel: 1 },
  { simplified: '学校', pinyin: 'xuéxiào', definition: 'school', hskLevel: 1 },
  { simplified: '朋友', pinyin: 'péngyǒu', definition: 'friend', hskLevel: 1 },
  { simplified: '医院', pinyin: 'yīyuàn', definition: 'hospital', hskLevel: 1 },
  { simplified: '商店', pinyin: 'shāngdiàn', definition: 'shop', hskLevel: 1 },
  { simplified: '电脑', pinyin: 'diànnǎo', definition: 'computer', hskLevel: 2 },
  { simplified: '电话', pinyin: 'diànhuà', definition: 'telephone', hskLevel: 2 },
  { simplified: '飞机', pinyin: 'fēijī', definition: 'airplane', hskLevel: 2 },
  { simplified: '汉书', pinyin: 'hànshū', definition: 'Han book', hskLevel: undefined },
  { simplified: '我', pinyin: 'wǒ', definition: 'I', hskLevel: 1 },
  { simplified: '你', pinyin: 'nǐ', definition: 'you', hskLevel: 1 },
]

describe('generateTypingQuestionsFromCedict', () => {
  beforeEach(() => {
    vi.mocked(getAllEntries).mockReturnValue(mockEntries)
  })

  it('generates questions from CEDICT entries', () => {
    const questions = generateTypingQuestionsFromCedict(undefined, 5)
    expect(questions.length).toBe(5)
    for (const q of questions) {
      expect(q.character).toBeTruthy()
      expect(q.pinyin).toBeTruthy()
      expect(q.definition).toBeTruthy()
      expect(q.id).toBeTruthy()
    }
  })

  it('filters by HSK level', () => {
    const questions = generateTypingQuestionsFromCedict(2, 5)
    for (const q of questions) {
      expect(q.hskLevel).toBe(2)
    }
  })

  it('respects the count parameter', () => {
    const questions = generateTypingQuestionsFromCedict(undefined, 3)
    expect(questions.length).toBeLessThanOrEqual(3)
  })

  it('returns empty array when CEDICT is not loaded', () => {
    vi.mocked(getAllEntries).mockReturnValue([])
    const questions = generateTypingQuestionsFromCedict()
    expect(questions.length).toBe(0)
  })

  it('only includes multi-character words', () => {
    const questions = generateTypingQuestionsFromCedict(undefined, 10)
    for (const q of questions) {
      expect(q.character.length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('checkTypingAnswer', () => {
  it('returns true for exact match', () => {
    expect(checkTypingAnswer('学生', '学生')).toBe(true)
  })

  it('returns true ignoring surrounding whitespace', () => {
    expect(checkTypingAnswer('  学生  ', '学生')).toBe(true)
  })

  it('returns false for wrong answer', () => {
    expect(checkTypingAnswer('老师', '学生')).toBe(false)
  })

  it('returns false for empty answer', () => {
    expect(checkTypingAnswer('', '学生')).toBe(false)
  })
})
