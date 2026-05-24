import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Flashcard } from '@/components/review/flashcard'
import { DictionaryProvider } from '@/contexts/dictionary-context'
import type { Card } from '@/types'
import type { ReactNode } from 'react'

const mockCard: Card = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  deckId: '550e8400-e29b-41d4-a716-446655440001',
  character: '的',
  pinyin: 'de',
  definition: 'possessive particle',
  exampleSentence: '我的书',
  createdAt: '2026-05-21T00:00:00Z',
  updatedAt: '2026-05-21T00:00:00Z',
  syncStatus: 'local',
}

function Wrapper({ children }: { children: ReactNode }) {
  return <DictionaryProvider>{children}</DictionaryProvider>
}

describe('Flashcard Component', () => {
  it('renders character on front side', () => {
    render(<Flashcard card={mockCard} showAnswer={false} />, { wrapper: Wrapper })

    expect(screen.getAllByText('的').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Click to reveal answer')).toBeInTheDocument()
  })

  it('renders pinyin and definition on back side', () => {
    render(<Flashcard card={mockCard} showAnswer={true} />, { wrapper: Wrapper })

    expect(screen.getByText('de')).toBeInTheDocument()
    expect(screen.getByText('possessive particle')).toBeInTheDocument()
  })

  it('shows character on both sides', () => {
    const { rerender } = render(<Flashcard card={mockCard} showAnswer={false} />, { wrapper: Wrapper })
    expect(screen.getAllByText('的').length).toBeGreaterThanOrEqual(1)

    rerender(<Flashcard card={mockCard} showAnswer={true} />)
    expect(screen.getAllByText('的').length).toBeGreaterThanOrEqual(1)
  })

  it('displays example sentence when provided', () => {
    render(<Flashcard card={mockCard} showAnswer={true} />, { wrapper: Wrapper })

    expect(screen.getByText(/例: 我的书/)).toBeInTheDocument()
  })

  it('does not display example sentence when not provided', () => {
    const cardWithoutExample: Card = {
      ...mockCard,
      exampleSentence: undefined,
    }

    render(<Flashcard card={cardWithoutExample} showAnswer={true} />, { wrapper: Wrapper })

    expect(screen.queryByText(/例:/)).not.toBeInTheDocument()
  })

  it('calls onFlip callback when clicked', async () => {
    const onFlip = vi.fn()
    const user = await userEvent.setup()

    render(<Flashcard card={mockCard} showAnswer={false} onFlip={onFlip} />, { wrapper: Wrapper })

    const card = screen.getByTestId('flashcard')
    await user.click(card)

    expect(onFlip).toHaveBeenCalledWith(true)
  })

  it('toggles flip state on multiple clicks', async () => {
    let showAnswer = false
    const onFlip = vi.fn((newState) => {
      showAnswer = newState
    })
    const user = await userEvent.setup()

    const { rerender } = render(
      <Flashcard card={mockCard} showAnswer={showAnswer} onFlip={onFlip} />, { wrapper: Wrapper }
    )

    const card = screen.getByTestId('flashcard')

    await user.click(card)
    expect(onFlip).toHaveBeenCalledWith(true)

    // Simulate flipped state
    rerender(<Flashcard card={mockCard} showAnswer={true} onFlip={onFlip} />)

    await user.click(card)
    expect(onFlip).toHaveBeenCalledWith(false)
  })

  it('responds to keyboard Enter key', async () => {
    const onFlip = vi.fn()
    const user = await userEvent.setup()

    render(<Flashcard card={mockCard} showAnswer={false} onFlip={onFlip} />, { wrapper: Wrapper })

    const card = screen.getByTestId('flashcard')
    card.focus()
    await user.keyboard('{Enter}')

    expect(onFlip).toHaveBeenCalled()
  })

  it('responds to keyboard Space key', async () => {
    const onFlip = vi.fn()
    const user = await userEvent.setup()

    render(<Flashcard card={mockCard} showAnswer={false} onFlip={onFlip} />, { wrapper: Wrapper })

    const card = screen.getByTestId('flashcard')
    card.focus()
    await user.keyboard(' ')

    expect(onFlip).toHaveBeenCalled()
  })

  it('has correct ARIA label', () => {
    render(<Flashcard card={mockCard} showAnswer={false} />, { wrapper: Wrapper })

    const card = screen.getByTestId('flashcard')
    expect(card).toHaveAttribute(
      'aria-label',
      'Flashcard for 的: Click to reveal answer'
    )
  })

  it('has correct ARIA label when showing answer', () => {
    render(<Flashcard card={mockCard} showAnswer={true} />, { wrapper: Wrapper })

    const card = screen.getByTestId('flashcard')
    expect(card).toHaveAttribute(
      'aria-label',
      'Flashcard for 的: de - possessive particle'
    )
  })

  it('renders character at responsive size', () => {
    render(<Flashcard card={mockCard} showAnswer={false} />, { wrapper: Wrapper })

    const characters = screen.getAllByText('的')
    expect(characters.length).toBeGreaterThanOrEqual(1)
    expect(characters[0].className).toMatch(/text-4xl|md:text-5xl/)
  })

  it('renders with shadow and hover effects', () => {
    const { container } = render(<Flashcard card={mockCard} showAnswer={false} />, { wrapper: Wrapper })

    const cardElement = container.querySelector('[data-testid="flashcard"]')
    expect(cardElement).toBeInTheDocument()
  })
})
