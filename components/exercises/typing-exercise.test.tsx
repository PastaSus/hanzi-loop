import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TypingExerciseView } from './typing-exercise'
import type { TypingQuestion } from '@/types/typing'

const mockQuestion: TypingQuestion = {
  id: 'q1',
  character: '学生',
  pinyin: 'xuéshēng',
  definition: 'student',
  hskLevel: 1,
}

describe('TypingExerciseView', () => {
  it('renders pinyin prompt', () => {
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    expect(screen.getByText('xuéshēng')).toBeInTheDocument()
  })

  it('renders definition', () => {
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    expect(screen.getByText('student')).toBeInTheDocument()
  })

  it('shows question progress', () => {
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={3}
        totalQuestions={10}
      />,
    )
    expect(screen.getByText(/Question 3 of 10/)).toBeInTheDocument()
  })

  it('shows HSK level badge', () => {
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    expect(screen.getByText('HSK 1')).toBeInTheDocument()
  })

  it('renders a text input', () => {
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const input = screen.getByPlaceholderText('Type the Chinese characters...')
    expect(input).toBeInTheDocument()
  })

  it('calls onAnswer when submitted', async () => {
    const onAnswer = vi.fn()
    const user = userEvent.setup()
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={onAnswer}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const input = screen.getByPlaceholderText('Type the Chinese characters...')
    await user.type(input, '学生')
    await user.click(screen.getByText('Submit'))
    expect(onAnswer).toHaveBeenCalledWith('学生')
  })

  it('shows correct feedback', async () => {
    const user = userEvent.setup()
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const input = screen.getByPlaceholderText('Type the Chinese characters...')
    await user.type(input, '学生')
    await user.click(screen.getByText('Submit'))
    expect(screen.getByText(/Correct/)).toBeInTheDocument()
  })

  it('shows incorrect feedback', async () => {
    const user = userEvent.setup()
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={[]}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const input = screen.getByPlaceholderText('Type the Chinese characters...')
    await user.type(input, '老师')
    await user.click(screen.getByText('Submit'))
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument()
  })

  it('shows Show Answer button after exhausting attempts', async () => {
    const user = userEvent.setup()
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={['wrong', 'wrong2']}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const btn = screen.queryByText('Show Answer')
    expect(btn).toBeInTheDocument()
  })

  it('shows the correct answer when revealed', async () => {
    const user = userEvent.setup()
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={['wrong', 'wrong2']}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const btn = screen.queryByText('Show Answer')
    if (btn) {
      await user.click(btn)
      expect(screen.getByText('学生')).toBeInTheDocument()
    }
  })

  it('disables input after max attempts', () => {
    render(
      <TypingExerciseView
        question={mockQuestion}
        attempts={['wrong', 'wrong2']}
        onAnswer={vi.fn()}
        questionNumber={1}
        totalQuestions={10}
      />,
    )
    const input = screen.getByPlaceholderText('Type the Chinese characters...')
    expect(input).toBeDisabled()
  })
})
