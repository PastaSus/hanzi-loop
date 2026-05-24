import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ClozeExerciseView } from './cloze-exercise'
import type { ClozeExercise } from '@/types/cloze'

const mockExercise: ClozeExercise = {
  id: 'ex1',
  sentence: '我是学生。',
  displaySentence: '我是____。',
  blanks: [
    {
      blankIndex: 0,
      correctAnswer: '学生',
      options: ['学生', '老师', '同学', '学校'],
      pinyinHint: 'xuéshēng',
    },
  ],
  source: 'card',
  sourceId: 'c1',
}

describe('ClozeExerciseView', () => {
  it('renders the display sentence', () => {
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    expect(screen.getByText(/我是/)).toBeInTheDocument()
  })

  it('shows exercise progress', () => {
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={3}
        totalExercises={10}
      />,
    )
    expect(screen.getByText(/Exercise 3 of 10/)).toBeInTheDocument()
  })

  it('shows the source badge', () => {
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    expect(screen.getByText('Flashcard')).toBeInTheDocument()
  })

  it('renders all 4 option buttons', () => {
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    expect(screen.getByText('学生')).toBeInTheDocument()
    expect(screen.getByText('老师')).toBeInTheDocument()
    expect(screen.getByText('同学')).toBeInTheDocument()
    expect(screen.getByText('学校')).toBeInTheDocument()
  })

  it('calls onAnswer when an option is clicked', async () => {
    const onAnswer = vi.fn()
    const user = userEvent.setup()
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={onAnswer}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    await user.click(screen.getByText('学生'))
    expect(onAnswer).toHaveBeenCalledWith(0, '学生')
  })

  it('shows "Show Answer" button', () => {
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    expect(screen.getByText('Show Answer')).toBeInTheDocument()
  })

  it('shows correct feedback when answer matches', async () => {
    const user = userEvent.setup()
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    await user.click(screen.getByText('学生'))
    await user.click(screen.getByText('Show Answer'))
    expect(screen.getByText(/Correct/)).toBeInTheDocument()
  })

  it('shows correct answer when revealed after wrong answer', async () => {
    const user = userEvent.setup()
    render(
      <ClozeExerciseView
        exercise={mockExercise}
        answers={{}}
        onAnswer={vi.fn()}
        mode="character"
        exerciseNumber={1}
        totalExercises={10}
      />,
    )
    await user.click(screen.getByText('老师'))
    await user.click(screen.getByText('Show Answer'))
    expect(screen.getByText(/Incorrect/)).toBeInTheDocument()
    expect(screen.getAllByText(/学生/).length).toBeGreaterThanOrEqual(1)
  })
})
