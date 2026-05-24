import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InlineLookup } from './inline-lookup'
import { useDictionary } from '@/contexts/dictionary-context'
import { resetIndex } from '@/lib/dictionary/cedict'
import type { ReactNode } from 'react'

// Mock the useDictionary hook to control its return values
vi.mock('@/contexts/dictionary-context', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/contexts/dictionary-context')>()
  return {
    ...original,
    useDictionary: vi.fn(),
  }
})

const MOCK_ENTRY = {
  simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', pinyinNumeric: 'ni3 hao3', definition: 'hello / hi', hskLevel: 1
}

const mockRect: DOMRect = {
  x: 50, y: 50, width: 100, height: 20, top: 50, left: 50, bottom: 70, right: 150, toJSON: () => {}
}

const mockPopupRect: DOMRect = {
  x: 0, y: 0, width: 250, height: 150, top: 0, left: 0, bottom: 150, right: 250, toJSON: () => {}
}

const mockUseDictionary = useDictionary as vi.Mock

describe('InlineLookup', () => {
  beforeEach(() => {
    resetIndex()
    vi.restoreAllMocks()

    // Mock window dimensions
    vi.stubGlobal('innerWidth', 1024)
    vi.stubGlobal('innerHeight', 768)

    // Mock getBoundingClientRect for the popup itself
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains('rounded-xl')) { // A crude way to identify the popup element
        return mockPopupRect
      }
      return new DOMRect()
    })

    mockUseDictionary.mockReturnValue({
      inlineLookup: null,
      hideLookup: vi.fn(),
    })
  })

  it('renders nothing when no lookup state exists', () => {
    const { container } = render(<InlineLookup />)
    expect(container.innerHTML).toBe('')
  })

  it('renders lookup popup when inlineLookup state exists', () => {
    mockUseDictionary.mockReturnValue({
      inlineLookup: { entry: MOCK_ENTRY, rect: mockRect },
      hideLookup: vi.fn(),
    })
    const { container } = render(<InlineLookup />)
    expect(screen.getByText(MOCK_ENTRY.simplified)).toBeInTheDocument()
    expect(screen.getByText(MOCK_ENTRY.definition)).toBeInTheDocument()
    expect(screen.getByText(`HSK ${MOCK_ENTRY.hskLevel}`)).toBeInTheDocument()
  })

  it('calls hideLookup when close button is clicked', async () => {
    const hideLookup = vi.fn()
    mockUseDictionary.mockReturnValue({
      inlineLookup: { entry: MOCK_ENTRY, rect: mockRect },
      hideLookup,
    })
    const user = userEvent.setup()
    render(<InlineLookup />)
    await user.click(screen.getByLabelText('Close lookup'))
    expect(hideLookup).toHaveBeenCalledOnce()
  })

  it('calls hideLookup when clicking outside popup', async () => {
    const hideLookup = vi.fn()
    mockUseDictionary.mockReturnValue({
      inlineLookup: { entry: MOCK_ENTRY, rect: mockRect },
      hideLookup,
    })
    const user = userEvent.setup()
    render(<InlineLookup />)
    // Click on the overlay background (which is the div with fixed inset-0)
    await user.click(screen.getByRole('presentation'))
    expect(hideLookup).toHaveBeenCalledOnce()
  })

  it('calls hideLookup when Escape key is pressed', async () => {
    const hideLookup = vi.fn()
    mockUseDictionary.mockReturnValue({
      inlineLookup: { entry: MOCK_ENTRY, rect: mockRect },
      hideLookup,
    })
    const user = userEvent.setup()
    render(<InlineLookup />)
    await user.keyboard('{Escape}')
    expect(hideLookup).toHaveBeenCalledOnce()
  })

  it('positions the popup correctly (basic test, more robust visual testing needed)', () => {
    mockUseDictionary.mockReturnValue({
      inlineLookup: { entry: MOCK_ENTRY, rect: mockRect },
      hideLookup: vi.fn(),
    })
    render(<InlineLookup />)
    const popup = screen.getByRole('dialog')
    expect(popup).toBeInTheDocument()
    // Popup should have inline style with top position (below trigger)
    expect(parseFloat(popup.style.top)).toBeGreaterThan(mockRect.bottom)
  })
})
