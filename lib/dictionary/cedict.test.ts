import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadCedictIndex, getCedictIndex, lookupExact, searchByPrefix, isCedictLoaded, getEntryCount, resetIndex, getAllEntries, findLongestMatch } from '@/lib/dictionary/cedict'

const SAMPLE_ENTRIES = [
  { simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', pinyinNumeric: 'ni3 hao3', definition: 'hello / hi', hskLevel: 1 },
  { simplified: '的', traditional: '的', pinyin: 'de', pinyinNumeric: 'de5', definition: 'possessive particle', hskLevel: 1 },
  { simplified: '朋友', traditional: '朋友', pinyin: 'péng yǒu', pinyinNumeric: 'peng2 you3', definition: 'friend', hskLevel: 1 },
  { simplified: '谢谢', traditional: '謝謝', pinyin: 'xiè xie', pinyinNumeric: 'xie4 xie5', definition: 'thank you', hskLevel: 1 },
  { simplified: '学习', traditional: '學習', pinyin: 'xué xí', pinyinNumeric: 'xue2 xi2', definition: 'to study / to learn', hskLevel: 1 },
  { simplified: '新', pinyin: 'xīn', pinyinNumeric: 'xin1', definition: 'new / fresh', hskLevel: 2 },
  { simplified: '图书馆', traditional: '圖書館', pinyin: 'tú shū guǎn', pinyinNumeric: 'tu2 shu1 guan3', definition: 'library', hskLevel: 3 },
  { simplified: '巧克力', pinyin: 'qiǎo kè lì', pinyinNumeric: 'qiao3 ke4 li4', definition: 'chocolate', hskLevel: 3 },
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
    clone: () => createMockResponse(data),
    body: null,
    bodyUsed: false,
    bytes: () => Promise.resolve(new Uint8Array()),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
    blob: () => Promise.resolve(new Blob()),
    formData: () => Promise.resolve(new FormData()),
    text: () => Promise.resolve(JSON.stringify(data)),
  } as Response
}

describe('CEDICT Loader', () => {
  beforeEach(() => {
    resetIndex()
    vi.restoreAllMocks()
  })

  it('loads CEDICT data and builds index', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )

    await loadCedictIndex()

    expect(isCedictLoaded()).toBe(true)
    expect(getEntryCount()).toBe(SAMPLE_ENTRIES.length)
    expect(getCedictIndex()).not.toBeNull()
  })

  it('is idempotent — loading multiple times returns same instance', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )

    await loadCedictIndex()
    const firstIndex = getCedictIndex()
    await loadCedictIndex()
    const secondIndex = getCedictIndex()

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(firstIndex).toBe(secondIndex)
  })

  it('is not loaded before loadCedictIndex is called', () => {
    expect(isCedictLoaded()).toBe(false)
    expect(getEntryCount()).toBe(0)
    expect(getCedictIndex()).toBeNull()
  })

  it('throws on fetch failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: () => Promise.reject(new Error('Not Found')),
      headers: new Headers(),
      redirected: false,
      type: 'basic' as const,
      url: '',
      bytes: () => Promise.resolve(new Uint8Array()),
      clone: function () { return this },
      body: null,
      bodyUsed: false,
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
      blob: () => Promise.resolve(new Blob()),
      formData: () => Promise.resolve(new FormData()),
      text: () => Promise.resolve('Not Found'),
    } as Response)

    await expect(loadCedictIndex()).rejects.toThrow()
    expect(isCedictLoaded()).toBe(false)
  })

  it('retries after fetch failure — loadPromise is cleared on rejection', async () => {
    const failSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Server Error',
        json: () => Promise.reject(new Error('Server Error')),
        headers: new Headers(),
        redirected: false,
        type: 'basic' as const,
        url: '',
        bytes: () => Promise.resolve(new Uint8Array()),
        clone: function () { return this },
        body: null,
        bodyUsed: false,
        arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
        blob: () => Promise.resolve(new Blob()),
        formData: () => Promise.resolve(new FormData()),
        text: () => Promise.resolve('Server Error'),
      } as Response)

    await expect(loadCedictIndex()).rejects.toThrow()
    expect(failSpy).toHaveBeenCalledTimes(1)

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )

    await loadCedictIndex()
    expect(isCedictLoaded()).toBe(true)
    expect(getEntryCount()).toBe(SAMPLE_ENTRIES.length)
  })

  it('throws ZodError on invalid JSON structure (missing required fields)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: [{ simplified: '好' }] })
    )

    await expect(loadCedictIndex()).rejects.toThrow()
    expect(isCedictLoaded()).toBe(false)
  })

  it('handles empty entries array', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: [] })
    )

    await loadCedictIndex()
    expect(isCedictLoaded()).toBe(true)
    expect(getEntryCount()).toBe(0)
  })
})

describe('lookupExact', () => {
  beforeEach(async () => {
    resetIndex()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )
    await loadCedictIndex()
  })

  it('finds an entry by exact simplified character', () => {
    const result = lookupExact('你好')
    expect(result).toBeDefined()
    expect(result!.simplified).toBe('你好')
    expect(result!.pinyin).toBe('nǐ hǎo')
    expect(result!.definition).toContain('hello')
  })

  it('finds a single character entry', () => {
    const result = lookupExact('的')
    expect(result).toBeDefined()
    expect(result!.simplified).toBe('的')
    expect(result!.hskLevel).toBe(1)
  })

  it('returns undefined for nonexistent character', () => {
    const result = lookupExact('不存在')
    expect(result).toBeUndefined()
  })

  it('returns undefined when index is not loaded', () => {
    resetIndex()
    const result = lookupExact('你好')
    expect(result).toBeUndefined()
  })
})

describe('searchByPrefix', () => {
  beforeEach(async () => {
    resetIndex()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )
    await loadCedictIndex()
  })

  it('finds entries by prefix', () => {
    const results = searchByPrefix('你')
    expect(results.length).toBeGreaterThanOrEqual(1)
    expect(results.some(e => e.simplified === '你好')).toBe(true)
  })

  it('returns empty array for unmatched prefix', () => {
    const results = searchByPrefix('zzz')
    expect(results).toHaveLength(0)
  })

  it('handles empty prefix', () => {
    const results = searchByPrefix('')
    expect(results).toHaveLength(0)
  })

  it('finds multi-character prefix match', () => {
    const results = searchByPrefix('朋友')
    expect(results.length).toBeGreaterThanOrEqual(1)
    expect(results[0].simplified).toBe('朋友')
  })

  it('returns empty when index is not loaded', () => {
    resetIndex()
    const results = searchByPrefix('你')
    expect(results).toHaveLength(0)
  })
})

describe('findLongestMatch', () => {
  beforeEach(async () => {
    resetIndex()
    vi.restoreAllMocks()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: SAMPLE_ENTRIES })
    )
    await loadCedictIndex()
  })

  it('finds exact match from start index', () => {
    const result = findLongestMatch('你好世界', 0)
    expect(result).toBeDefined()
    expect(result!.simplified).toBe('你好')
  })

  it('finds longer match over shorter one (longest prefix wins)', () => {
    const result = findLongestMatch('图书馆很大', 0)
    expect(result).toBeDefined()
    expect(result!.simplified).toBe('图书馆')
  })

  it('returns undefined for non-Chinese text', () => {
    const result = findLongestMatch('hello world', 0)
    expect(result).toBeUndefined()
  })

  it('returns undefined when index is out of bounds', () => {
    const result = findLongestMatch('你好', 10)
    expect(result).toBeUndefined()
  })

  it('returns undefined when index is negative', () => {
    const result = findLongestMatch('你好', -1)
    expect(result).toBeUndefined()
  })

  it('finds single character match when no multi-char match exists', () => {
    const result = findLongestMatch('新朋友', 0)
    expect(result).toBeDefined()
    expect(result!.simplified).toBe('新')
  })

  it('returns undefined when index not loaded', () => {
    resetIndex()
    const result = findLongestMatch('你好', 0)
    expect(result).toBeUndefined()
  })
})
