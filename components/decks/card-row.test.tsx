import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CardRow, getMasteryStatus } from './card-row'
import type { Card } from '@/types'

const mockCard: Card = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  deckId: '550e8400-e29b-41d4-a716-446655440001',
  character: '爱',
  pinyin: 'ài',
  definition: 'to love, love',
  exampleSentence: '我爱你',
  createdAt: '2026-05-21T00:00:00Z',
  updatedAt: '2026-05-21T00:00:00Z',
  syncStatus: 'local',
}

describe('CardRow', () => {
  it('renders character, pinyin, and definition', () => {
    render(<CardRow card={mockCard} masteryStatus="New" />)
    expect(screen.getByText('爱')).toBeInTheDocument()
    expect(screen.getByText('ài')).toBeInTheDocument()
    expect(screen.getByText('to love, love')).toBeInTheDocument()
  })

  it('shows mastery status badge', () => {
    render(<CardRow card={mockCard} masteryStatus="Learning" />)
    expect(screen.getByText('Learning')).toBeInTheDocument()
  })

  it('hides action buttons by default', () => {
    render(<CardRow card={mockCard} masteryStatus="New" />)
    expect(screen.queryByLabelText('Edit card')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Delete card')).not.toBeInTheDocument()
  })

  it('shows action buttons when showActions is true and callbacks provided', () => {
    render(<CardRow card={mockCard} masteryStatus="New" showActions={true} onEdit={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByLabelText('Edit card')).toBeInTheDocument()
    expect(screen.getByLabelText('Delete card')).toBeInTheDocument()
  })

  it('calls onEdit when edit button clicked', async () => {
    const onEdit = vi.fn()
    const user = await userEvent.setup()
    render(<CardRow card={mockCard} masteryStatus="New" showActions={true} onEdit={onEdit} />)
    await user.click(screen.getByLabelText('Edit card'))
    expect(onEdit).toHaveBeenCalledOnce()
  })

  it('calls onDelete when delete button clicked', async () => {
    const onDelete = vi.fn()
    const user = await userEvent.setup()
    render(<CardRow card={mockCard} masteryStatus="New" showActions={true} onDelete={onDelete} />)
    await user.click(screen.getByLabelText('Delete card'))
    expect(onDelete).toHaveBeenCalledOnce()
  })
})

describe('getMasteryStatus', () => {
  it('returns New when no review data', () => {
    expect(getMasteryStatus(mockCard, undefined)).toBe('New')
  })

  it('returns New when repetitionCount is 0', () => {
    expect(getMasteryStatus(mockCard, { repetitionCount: 0, interval: 0 })).toBe('New')
  })

  it('returns Learning when repetitionCount is less than 3', () => {
    expect(getMasteryStatus(mockCard, { repetitionCount: 1, interval: 0 })).toBe('Learning')
    expect(getMasteryStatus(mockCard, { repetitionCount: 2, interval: 6 })).toBe('Learning')
  })

  it('returns Review when repetitionCount >= 3 and interval < 21', () => {
    expect(getMasteryStatus(mockCard, { repetitionCount: 3, interval: 6 })).toBe('Review')
    expect(getMasteryStatus(mockCard, { repetitionCount: 10, interval: 20 })).toBe('Review')
  })

  it('returns Mastered when repetitionCount >= 3 and interval >= 21', () => {
    expect(getMasteryStatus(mockCard, { repetitionCount: 3, interval: 21 })).toBe('Mastered')
    expect(getMasteryStatus(mockCard, { repetitionCount: 5, interval: 30 })).toBe('Mastered')
  })
})
