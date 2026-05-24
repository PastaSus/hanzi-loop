import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LookupWord } from './lookup-word'
import { useDictionary } from '@/contexts/dictionary-context'
import * as cedictModule from '@/lib/dictionary/cedict'
import type { ReactNode } from 'react'

// Mock the useDictionary hook to control its return values
vi.mock('@/contexts/dictionary-context', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/contexts/dictionary-context')>()
  return {
    ...original,
    useDictionary: vi.fn(),
  }
})

const MOCK_ENTRIES = [
  { simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', pinyinNumeric: 'ni3 hao3', definition: 'hello / hi', hskLevel: 1 },
]

const mockRect: DOMRect = {
  x: 0, y: 0, width: 100, height: 20, top: 0, left: 0, bottom: 20, right: 100, toJSON: () => {}
}

function createMockResponse(data: unknown): Response {
  return {
    ok: true,
    status: 200,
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

const mockUseDictionary = useDictionary as vi.Mock

describe('LookupWord', () => {
  let mockDictionaryContext: any // Mutable object for the mock

  beforeEach(() => {
    cedictModule.resetIndex()
    vi.restoreAllMocks()
    vi.useFakeTimers({ shouldAdvanceTime: true })

    mockDictionaryContext = {
      isLoaded: true,
      isLoading: false,
      error: null,
      entryCount: 1,
      load: vi.fn(() => {
        mockDictionaryContext.isLoaded = true // Update the mutable object
        return Promise.resolve()
      }),
      search: vi.fn(),
      searchByPinyin: vi.fn(),
      searchByEnglish: vi.fn(),
      showLookup: vi.fn(),
      hideLookup: vi.fn(),
      findLongestMatch: vi.fn((text: string) => {
        if (text.includes('你好')) return MOCK_ENTRIES[0]
        return undefined
      }),
      inlineLookup: null,
    }
    mockUseDictionary.mockReturnValue(mockDictionaryContext)

    // Mock lookupExact to return known entries
    vi.spyOn(cedictModule, 'lookupExact').mockImplementation((word: string) => {
      if (word === '你好') return MOCK_ENTRIES[0]
      return undefined
    })
    vi.spyOn(cedictModule, 'isCedictLoaded').mockImplementation(() => mockDictionaryContext.isLoaded)

    // Mock getBoundingClientRect for elements
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(mockRect)
  })

  it('renders the word text', () => {
    render(<LookupWord word="你好">你好</LookupWord>)
    expect(screen.getByText('你好')).toBeInTheDocument()
  })

  it('renders children when provided', () => {
    render(
      <LookupWord word="你好">
        <span>custom content</span>
      </LookupWord>
    )
    expect(screen.getByText('custom content')).toBeInTheDocument()
  })

  it('has button role and keyboard support', () => {
    render(<LookupWord word="你好">你好</LookupWord>)
    const el = screen.getByRole('button')
    expect(el).toHaveAttribute('tabindex', '0')
    expect(el).toHaveAttribute('aria-label', 'Look up 你好 in dictionary')
  })

  it('loads dictionary and shows lookup on click for known word', async () => {
    mockDictionaryContext.isLoaded = false // Start with dictionary not loaded
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<LookupWord word="你好">你好</LookupWord>)

    const lookupButton = screen.getByText('你好')
    await user.click(lookupButton)
    await vi.advanceTimersByTime(0) // Allow promises to resolve and state updates

    expect(mockDictionaryContext.load).toHaveBeenCalledOnce()
    expect(mockDictionaryContext.showLookup).toHaveBeenCalledWith(MOCK_ENTRIES[0], mockRect)
  })

  it('does not throw for unknown word', async () => {
    mockDictionaryContext.isLoaded = true
    mockDictionaryContext.findLongestMatch.mockReturnValue(undefined) // Simulate unknown word

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<LookupWord word="不不不">不不不</LookupWord>)

    const lookupButton = screen.getByText('不不不')
    await expect(user.click(lookupButton)).resolves.toBeUndefined()
    expect(mockDictionaryContext.showLookup).not.toHaveBeenCalled()
  })
})
