import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComprehensionQuiz } from './comprehension-quiz'

const mockQuestions = [
  { question: 'What is 1+1?', options: ['1', '2', '3'], correctIndex: 1 },
  { question: 'What color is the sky?', options: ['Red', 'Blue', 'Green'], correctIndex: 1 },
  { question: 'Which is a fruit?', options: ['Table', 'Chair', 'Apple'], correctIndex: 2 },
]

describe('ComprehensionQuiz', () => {
  it('renders all questions', () => {
    render(<ComprehensionQuiz questions={mockQuestions} onSubmit={vi.fn()} />)
    expect(screen.getByText('Comprehension Questions')).toBeInTheDocument()
    expect(screen.getByText((content) => content.includes('What is 1+1?'))).toBeInTheDocument()
    expect(screen.getByText((content) => content.includes('What color is the sky?'))).toBeInTheDocument()
    expect(screen.getByText((content) => content.includes('Which is a fruit?'))).toBeInTheDocument()
  })

  it('submit button is disabled until all questions answered', () => {
    render(<ComprehensionQuiz questions={mockQuestions} onSubmit={vi.fn()} />)
    const submitBtn = screen.getByText('Submit Answers')
    expect(submitBtn).toBeDisabled()
  })

  it('allows selecting answers and submitting', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<ComprehensionQuiz questions={mockQuestions} onSubmit={onSubmit} />)

    await user.click(screen.getByText('2'))
    await user.click(screen.getByText('Blue'))
    await user.click(screen.getByText('Apple'))

    const submitBtn = screen.getByText('Submit Answers')
    expect(submitBtn).not.toBeDisabled()

    await user.click(submitBtn)

    expect(onSubmit).toHaveBeenCalledWith(3, 3)
    expect(screen.getByText('Score: 3/3')).toBeInTheDocument()
  })

  it('disables further interaction after submission', async () => {
    const user = userEvent.setup()
    render(<ComprehensionQuiz questions={mockQuestions} onSubmit={vi.fn()} />)

    await user.click(screen.getByText('2'))
    await user.click(screen.getByText('Blue'))
    await user.click(screen.getByText('Apple'))
    await user.click(screen.getByText('Submit Answers'))

    const options = screen.getAllByRole('button')
    const enabledButtons = options.filter((btn) => !btn.hasAttribute('disabled'))
    expect(enabledButtons.length).toBe(0)
  })

  it('shows correct/incorrect feedback after submission', async () => {
    const user = userEvent.setup()
    render(<ComprehensionQuiz questions={mockQuestions} onSubmit={vi.fn()} />)

    await user.click(screen.getByText('1'))
    await user.click(screen.getByText('Blue'))
    await user.click(screen.getByText('Apple'))
    await user.click(screen.getByText('Submit Answers'))

    expect(screen.getByText('Score: 2/3')).toBeInTheDocument()
  })
})
