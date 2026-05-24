import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { DictionaryProvider, useDictionary } from '@/contexts/dictionary-context'
import { resetIndex, isCedictLoaded } from '@/lib/dictionary/cedict'
import type { ReactNode } from 'react'

const MOCK_ENTRIES = [
  { simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', pinyinNumeric: 'ni3 hao3', definition: 'hello / hi', hskLevel: 1 },
  { simplified: '的', traditional: '的', pinyin: 'de', pinyinNumeric: 'de5', definition: 'possessive particle', hskLevel: 1 },
]

function createMockResponse(data: unknown): Response {
  return {
    ok: true,
    status: 200,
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

function Wrapper({ children }: { children: ReactNode }) {
  return <DictionaryProvider>{children}</DictionaryProvider>
}

describe('DictionaryProvider and useDictionary', () => {
  beforeEach(() => {
    resetIndex()
    vi.restoreAllMocks()
  })

  it('provides default unloaded state', () => {
    const { result } = renderHook(() => useDictionary(), { wrapper: Wrapper })

    expect(result.current.isLoaded).toBe(false)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.entryCount).toBe(0)
  })

  it('updates state after load completes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: MOCK_ENTRIES })
    )

    const { result, rerender } = renderHook(() => useDictionary(), { wrapper: Wrapper })

    result.current.load()

    await waitFor(() => {
      expect(isCedictLoaded()).toBe(true)
    })

    rerender()

    expect(result.current.isLoaded).toBe(true)
    expect(result.current.entryCount).toBe(2)
  })

  it('searches by Chinese character after load', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: MOCK_ENTRIES })
    )

    const { result, rerender } = renderHook(() => useDictionary(), { wrapper: Wrapper })

    result.current.load()

    await waitFor(() => {
      expect(isCedictLoaded()).toBe(true)
    })

    rerender()

    const matches = result.current.search('你好')
    expect(matches.length).toBeGreaterThanOrEqual(1)
    expect(matches[0].simplified).toBe('你好')
  })

  it('throws when used outside provider', () => {
    expect(() => {
      renderHook(() => useDictionary())
    }).toThrow('useDictionary must be used within a DictionaryProvider')
  })

  it('provides showLookup and hideLookup functions', () => {
    const { result } = renderHook(() => useDictionary(), { wrapper: Wrapper })
    expect(typeof result.current.showLookup).toBe('function')
    expect(typeof result.current.hideLookup).toBe('function')
    expect(typeof result.current.findLongestMatch).toBe('function')
  })

  it('initially has null inlineLookup', () => {
    const { result } = renderHook(() => useDictionary(), { wrapper: Wrapper })
    expect(result.current.inlineLookup).toBeNull()
  })

  it('showLookup sets inlineLookup state', async () => {
    const { result, rerender } = renderHook(() => useDictionary(), { wrapper: Wrapper })
    const entry = MOCK_ENTRIES[0]
    const rect = { top: 0, left: 0, bottom: 50, right: 100, width: 100, height: 50, x: 0, y: 0, toJSON: () => {} } as DOMRect
    result.current.showLookup(entry, rect)
    rerender()
    expect(result.current.inlineLookup).not.toBeNull()
    expect(result.current.inlineLookup!.entry.simplified).toBe('你好')
  })

  it('hideLookup clears inlineLookup state', async () => {
    const { result, rerender } = renderHook(() => useDictionary(), { wrapper: Wrapper })
    const entry = MOCK_ENTRIES[0]
    const rect = { top: 0, left: 0, bottom: 50, right: 100, width: 100, height: 50, x: 0, y: 0, toJSON: () => {} } as DOMRect
    result.current.showLookup(entry, rect)
    rerender()
    expect(result.current.inlineLookup).not.toBeNull()
    result.current.hideLookup()
    rerender()
    expect(result.current.inlineLookup).toBeNull()
  })
})
