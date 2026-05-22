import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NewDeckDialog } from './new-deck-dialog'

describe('NewDeckDialog', () => {
  it('does not render when closed', () => {
    render(<NewDeckDialog open={false} onClose={vi.fn()} onConfirm={vi.fn()} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders when open', () => {
    render(<NewDeckDialog open={true} onClose={vi.fn()} onConfirm={vi.fn()} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('New Deck')).toBeInTheDocument()
  })

  it('shows validation error for empty name', async () => {
    const user = await userEvent.setup()
    render(<NewDeckDialog open={true} onClose={vi.fn()} onConfirm={vi.fn()} />)
    await user.click(screen.getByText('Create Deck'))
    expect(screen.getByText('Deck name is required')).toBeInTheDocument()
  })

  it('calls onConfirm with name', async () => {
    const onConfirm = vi.fn()
    const user = await userEvent.setup()
    render(<NewDeckDialog open={true} onClose={vi.fn()} onConfirm={onConfirm} />)

    await user.type(screen.getByLabelText('Deck Name'), 'HSK 2')
    await user.click(screen.getByText('Create Deck'))

    expect(onConfirm).toHaveBeenCalledWith('HSK 2', undefined)
  })

  it('calls onConfirm with name and description', async () => {
    const onConfirm = vi.fn()
    const user = await userEvent.setup()
    render(<NewDeckDialog open={true} onClose={vi.fn()} onConfirm={onConfirm} />)

    await user.type(screen.getByLabelText('Deck Name'), 'Food')
    await user.type(screen.getByLabelText('Description (optional)'), 'Words about food')
    await user.click(screen.getByText('Create Deck'))

    expect(onConfirm).toHaveBeenCalledWith('Food', 'Words about food')
  })

  it('calls onClose when cancelled', async () => {
    const onClose = vi.fn()
    const user = await userEvent.setup()
    render(<NewDeckDialog open={true} onClose={onClose} onConfirm={vi.fn()} />)
    await user.click(screen.getByText('Cancel'))
    expect(onClose).toHaveBeenCalledOnce()
  })
})
