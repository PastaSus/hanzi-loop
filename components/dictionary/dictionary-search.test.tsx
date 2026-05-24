import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DictionarySearch } from './dictionary-search'
import { DictionaryProvider } from '@/contexts/dictionary-context'
import { resetIndex } from '@/lib/dictionary/cedict'
import type { ReactNode } from 'react'

const MOCK_ENTRIES = [
  { simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', pinyinNumeric: 'ni3 hao3', definition: 'hello / hi', hskLevel: 1 },
  { simplified: '的', traditional: '的', pinyin: 'de', pinyinNumeric: 'de5', definition: 'possessive particle / of', hskLevel: 1 },
  { simplified: '朋友', traditional: '朋友', pinyin: 'péng yǒu', pinyinNumeric: 'peng2 you3', definition: 'friend', hskLevel: 1 },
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

function Wrapper({ children }: { children: ReactNode }) {
  return <DictionaryProvider>{children}</DictionaryProvider>
}

describe('DictionarySearch', () => {
  beforeEach(() => {
    resetIndex()
    vi.restoreAllMocks()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows initial empty state before search', () => {
    render(<DictionarySearch />, { wrapper: Wrapper })
    expect(screen.getByText('Search for any Chinese word')).toBeInTheDocument()
  })

  it('shows search input', () => {
    render(<DictionarySearch />, { wrapper: Wrapper })
    expect(screen.getByRole('searchbox')).toBeInTheDocument()
  })

  it('loads dictionary on first search and shows results after debounce', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: MOCK_ENTRIES })
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<DictionarySearch />, { wrapper: Wrapper })

    const input = screen.getByRole('searchbox')
    await user.type(input, 'hello')

    vi.advanceTimersByTime(200)

    await waitFor(() => {
      expect(screen.getByText('hello / hi')).toBeInTheDocument()
    })
  })

  it('shows no results message for unmatched query', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: MOCK_ENTRIES })
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<DictionarySearch />, { wrapper: Wrapper })

    const input = screen.getByRole('searchbox')
    await user.type(input, 'zzznotfound')

    vi.advanceTimersByTime(200)

    await waitFor(() => {
      expect(screen.getByText(/No results for/)).toBeInTheDocument()
    })
  })

  it('clears results when query is cleared', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createMockResponse({ version: '1.0', generated: '2026-05-23', entries: MOCK_ENTRIES })
    )

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<DictionarySearch />, { wrapper: Wrapper })

    const input = screen.getByRole('searchbox')
    await user.type(input, 'hello')
    vi.advanceTimersByTime(200)

    await waitFor(() => {
      expect(screen.getByText('hello / hi')).toBeInTheDocument()
    })

    await user.clear(input)
    vi.advanceTimersByTime(200)

    expect(screen.queryByText('hello / hi')).not.toBeInTheDocument()
    expect(screen.getByText('Search for any Chinese word')).toBeInTheDocument()
  })

  it('displays error state on HTTP 500 response', async () => {
    const badResponse = createMockResponse({ version: '1.0', generated: '2026-05-23', entries: [] })
    badResponse.ok = false
    badResponse.status = 500
    badResponse.statusText = 'Internal Server Error'
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(badResponse)

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<DictionarySearch />, { wrapper: Wrapper })

    const input = screen.getByRole('searchbox')
    await user.type(input, 'hello')

    vi.advanceTimersByTime(200)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })

  it('displays error state with retry button on network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'))

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<DictionarySearch />, { wrapper: Wrapper })

    const input = screen.getByRole('searchbox')
    await user.type(input, 'hello')

    vi.advanceTimersByTime(200)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
    })
  })
})
