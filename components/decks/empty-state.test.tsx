import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmptyState } from './empty-state'

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(<EmptyState title="No cards yet" description="Add your first card." />)
    expect(screen.getByText('No cards yet')).toBeInTheDocument()
    expect(screen.getByText('Add your first card.')).toBeInTheDocument()
  })

  it('renders action button when provided', () => {
    render(<EmptyState title="No cards" description="Create one." actionLabel="Add Card" onAction={vi.fn()} />)
    expect(screen.getByText('Add Card')).toBeInTheDocument()
  })

  it('does not render action button when not provided', () => {
    render(<EmptyState title="No cards" description="Create one." />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('calls onAction when button clicked', async () => {
    const onAction = vi.fn()
    const user = await userEvent.setup()
    render(<EmptyState title="No cards" description="Create one." actionLabel="Add" onAction={onAction} />)
    await user.click(screen.getByText('Add'))
    expect(onAction).toHaveBeenCalledOnce()
  })
})
