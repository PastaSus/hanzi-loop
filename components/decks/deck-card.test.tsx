import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DeckCard } from './deck-card'
import type { Deck } from '@/types'

const mockDeck: Deck = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'HSK 1',
  description: 'Official HSK 1 vocabulary',
  cardCount: 150,
  isBuiltIn: true,
  createdAt: '2026-05-21T00:00:00Z',
  updatedAt: '2026-05-21T00:00:00Z',
  syncStatus: 'local',
}

const mockCustomDeck: Deck = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  name: 'Food Vocabulary',
  cardCount: 25,
  isBuiltIn: false,
  createdAt: '2026-05-22T00:00:00Z',
  updatedAt: '2026-05-22T00:00:00Z',
  syncStatus: 'local',
}

describe('DeckCard', () => {
  it('renders deck name and card count', () => {
    render(<DeckCard deck={mockDeck} />)
    expect(screen.getByText('HSK 1')).toBeInTheDocument()
    expect(screen.getByText('150 cards')).toBeInTheDocument()
  })

  it('shows description when provided', () => {
    render(<DeckCard deck={mockDeck} />)
    expect(screen.getByText('Official HSK 1 vocabulary')).toBeInTheDocument()
  })

  it('shows single card label', () => {
    const singleCardDeck = { ...mockCustomDeck, cardCount: 1 }
    render(<DeckCard deck={singleCardDeck} />)
    expect(screen.getByText('1 card')).toBeInTheDocument()
  })

  it('shows built-in badge for built-in decks', () => {
    render(<DeckCard deck={mockDeck} />)
    expect(screen.getByText('Built-in')).toBeInTheDocument()
  })

  it('hides built-in badge for custom decks', () => {
    render(<DeckCard deck={mockCustomDeck} />)
    expect(screen.queryByText('Built-in')).not.toBeInTheDocument()
  })

  it('shows mastery bar when cards exist', () => {
    render(<DeckCard deck={mockDeck} masteryPercent={42} />)
    expect(screen.getByText('42%')).toBeInTheDocument()
  })

  it('shows mastery label', () => {
    render(<DeckCard deck={mockDeck} masteryPercent={42} />)
    expect(screen.getByText('Mastery')).toBeInTheDocument()
  })

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn()
    const user = await userEvent.setup()
    render(<DeckCard deck={mockDeck} onClick={onClick} />)
    const card = screen.getByRole('button')
    await user.click(card)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('has correct ARIA label', () => {
    render(<DeckCard deck={mockDeck} />)
    const card = screen.getByRole('button')
    expect(card).toHaveAttribute('aria-label', 'HSK 1 deck, 150 cards')
  })

  it('responds to keyboard Enter', async () => {
    const onClick = vi.fn()
    const user = await userEvent.setup()
    render(<DeckCard deck={mockDeck} onClick={onClick} />)
    const card = screen.getByRole('button')
    card.focus()
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalled()
  })
})
