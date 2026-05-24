import { describe, it, expect } from 'vitest'
import { CedictEntrySchema } from '@/types/dictionary'

describe('CedictEntry Zod Schema', () => {
  it('validates a complete entry with all fields', () => {
    const entry = {
      simplified: '你好',
      traditional: '你好',
      pinyin: 'nǐ hǎo',
      pinyinNumeric: 'ni3 hao3',
      definition: 'hello / hi',
      hskLevel: 1,
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(true)
  })

  it('validates an entry without traditional and pinyinNumeric', () => {
    const entry = {
      simplified: '新',
      pinyin: 'xīn',
      definition: 'new / fresh / novel',
      hskLevel: 2,
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(true)
  })

  it('validates an entry without hskLevel', () => {
    const entry = {
      simplified: '喫',
      traditional: '喫',
      pinyin: 'chī',
      definition: '(old) variant of 吃 / to eat',
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.hskLevel).toBeUndefined()
    }
  })

  it('rejects an entry without required simplified field', () => {
    const entry = {
      pinyin: 'cè shì',
      definition: 'test',
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(false)
  })

  it('rejects an entry with empty simplified', () => {
    const entry = {
      simplified: '',
      pinyin: 'cè shì',
      definition: 'test',
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(false)
  })

  it('rejects an entry with invalid hskLevel', () => {
    const entry = {
      simplified: '测试',
      pinyin: 'cè shì',
      definition: 'test',
      hskLevel: 7,
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(false)
  })

  it('rejects an entry with empty definition', () => {
    const entry = {
      simplified: '测试',
      pinyin: 'cè shì',
      definition: '',
    }
    const result = CedictEntrySchema.safeParse(entry)
    expect(result.success).toBe(false)
  })
})
