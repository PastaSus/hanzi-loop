import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddCardForm } from './add-card-form'

describe('AddCardForm', () => {
  it('renders form fields', () => {
    render(<AddCardForm onSave={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.getByLabelText(/Character/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Definition/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Pinyin/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Example/)).toBeInTheDocument()
  })

  it('shows validation errors for empty required fields', async () => {
    const user = await userEvent.setup()
    render(<AddCardForm onSave={vi.fn()} onCancel={vi.fn()} />)
    await user.click(screen.getByText('Save Card'))
    expect(screen.getByText('Character is required')).toBeInTheDocument()
    expect(screen.getByText('Definition is required')).toBeInTheDocument()
  })

  it('calls onSave with form data and auto-filled pinyin', async () => {
    const onSave = vi.fn()
    const user = await userEvent.setup()
    render(<AddCardForm onSave={onSave} onCancel={vi.fn()} />)

    await user.type(screen.getByLabelText(/Character/), '爱')
    await user.type(screen.getByLabelText(/Definition/), 'love')
    await user.click(screen.getByText('Save Card'))

    expect(onSave).toHaveBeenCalledWith({
      character: '爱',
      pinyin: 'ài',
      definition: 'love',
      exampleSentence: undefined,
    })
  })

  it('calls onCancel when cancel button clicked', async () => {
    const onCancel = vi.fn()
    const user = await userEvent.setup()
    render(<AddCardForm onSave={vi.fn()} onCancel={onCancel} />)
    await user.click(screen.getByText('Cancel'))
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('clears form on submit', async () => {
    const onSave = vi.fn()
    const user = await userEvent.setup()
    const { rerender } = render(<AddCardForm onSave={onSave} onCancel={vi.fn()} />)

    await user.type(screen.getByLabelText(/Character/), '爱')
    await user.type(screen.getByLabelText(/Pinyin/), 'ài')
    await user.type(screen.getByLabelText(/Definition/), 'love')
    await user.click(screen.getByText('Save Card'))

    rerender(<AddCardForm onSave={onSave} onCancel={vi.fn()} />)
    const charInput = screen.getByLabelText(/Character/) as HTMLInputElement
    expect(charInput.value).toBe('')
  })
})
