import { describe, it, expect, beforeEach, vi } from 'vitest'
import { searchDictionary, searchByPinyin, searchByEnglish } from '@/lib/dictionary/search'
import { loadCedictIndex, resetIndex } from '@/lib/dictionary/cedict'

const SAMPLE_ENTRIES = [
  { simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', pinyinNumeric: 'ni3 hao3', definition: 'hello / hi', hskLevel: 1 },
  { simplified: '的', traditional: '的', pinyin: 'de', pinyinNumeric: 'de5', definition: 'possessive particle / of', hskLevel: 1 },
  { simplified: '朋友', traditional: '朋友', pinyin: 'péng yǒu', pinyinNumeric: 'peng2 you3', definition: 'friend / companion', hskLevel: 1 },
  { simplified: '谢谢', traditional: '謝謝', pinyin: 'xiè xie', pinyinNumeric: 'xie4 xie5', definition: 'thank you / thanks', hskLevel: 1 },
  { simplified: '学习', traditional: '學習', pinyin: 'xué xí', pinyinNumeric: 'xue2 xi2', definition: 'to study / to learn', hskLevel: 1 },
  { simplified: '新', pinyin: 'xīn', pinyinNumeric: 'xin1', definition: 'new / fresh', hskLevel: 2 },
  { simplified: '图书馆', traditional: '圖書館', pinyin: 'tú shū guǎn', pinyinNumeric: 'tu2 shu1 guan3', definition: 'library', hskLevel: 3 },
]

function createMockResponse(data: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: 'OK',
    json: () => Promise.resolve(data),
    headers: new Headers(),
    redirected: false,
    type: 'basic' as const,
    url: '',
    clone: function () { return createMockResponse(data) },
    body: null,
    bodyUsed: false,
    bytes: () => Promise.resolve(new Uint8Array()),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
    blob: () => Promise.resolve(new Blob()),
    formData: () => Promise.resolve(new FormData()),
    text: () => Promise.resolve(JSON.stringify(data)),
  } as Response
}

describe('searchDictionary', () => {
  beforeEach(async () => {
    resetIndex()
    vi.restoreAllMocks()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )
    await loadCedictIndex()
  })

  it('finds entry by Chinese character', () => {
    const results = searchDictionary('你好')
    expect(results.length).toBeGreaterThanOrEqual(1)
    expect(results[0].simplified).toBe('你好')
    expect(results[0].definition).toContain('hello')
  })

  it('finds entry by Chinese prefix', () => {
    const results = searchDictionary('图')
    expect(results.some(e => e.simplified === '图书馆')).toBe(true)
  })

  it('finds entry by pinyin (tone marks)', () => {
    const results = searchDictionary('nǐ hǎo')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds entry by pinyin (tone numbers)', () => {
    const results = searchDictionary('ni3 hao3')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds entry by pinyin (no tones)', () => {
    const results = searchDictionary('ni hao')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds entry by English keyword', () => {
    const results = searchDictionary('hello')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds entry by English keyword (partial match)', () => {
    const results = searchDictionary('friend')
    expect(results.some(e => e.simplified === '朋友')).toBe(true)
  })

  it('returns empty array for empty query', () => {
    expect(searchDictionary('')).toHaveLength(0)
    expect(searchDictionary('   ')).toHaveLength(0)
  })

  it('returns empty array for no results', () => {
    expect(searchDictionary('zzznotfound')).toHaveLength(0)
  })
})

describe('searchByPinyin', () => {
  beforeEach(async () => {
    resetIndex()
    vi.restoreAllMocks()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )
    await loadCedictIndex()
  })

  it('finds entry by exact pinyin with tone marks', () => {
    const results = searchByPinyin('nǐ hǎo')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds entry by exact pinyin with tone numbers', () => {
    const results = searchByPinyin('ni3 hao3')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('returns empty for unmatched pinyin', () => {
    const results = searchByPinyin('zzz')
    expect(results).toHaveLength(0)
  })

  it('returns empty when index is not loaded', () => {
    resetIndex()
    const results = searchByPinyin('nǐ hǎo')
    expect(results).toHaveLength(0)
  })
})

describe('searchByEnglish', () => {
  beforeEach(async () => {
    resetIndex()
    vi.restoreAllMocks()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )
    await loadCedictIndex()
  })

  it('finds entry by exact English keyword', () => {
    const results = searchByEnglish('hello')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds entry by English keyword (case insensitive)', () => {
    const results = searchByEnglish('HELLO')
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('finds multi-word by English keyword', () => {
    const results = searchByEnglish('library')
    expect(results.some(e => e.simplified === '图书馆')).toBe(true)
  })

  it('returns empty for unmatched English', () => {
    const results = searchByEnglish('zzznotfound')
    expect(results).toHaveLength(0)
  })

  it('returns empty when index is not loaded', () => {
    resetIndex()
    const results = searchByEnglish('hello')
    expect(results).toHaveLength(0)
  })
})
