import { Flag } from 'lucide-react'
import type { MockTestQuestion } from '@/types/mock-test'

const TYPE_LABELS: Record<string, string> = {
  'character-pinyin': 'Character → Pinyin',
  'pinyin-character': 'Pinyin → Character',
  'sentence-order': 'Sentence Order',
  'gap-fill': 'Gap Fill',
}

interface QuestionViewProps {
  question: MockTestQuestion
  selectedAnswer: string
  onAnswer: (answer: string) => void
  isFlagged: boolean
  onToggleFlag: () => void
  showExplanation: boolean
  onConfirm?: () => void
  isLastQuestion?: boolean
}

export function QuestionView({
  question,
  selectedAnswer,
  onAnswer,
  isFlagged,
  onToggleFlag,
  showExplanation,
  onConfirm,
  isLastQuestion,
}: QuestionViewProps) {
  const hasAnswer = selectedAnswer.length > 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-sans text-xs font-medium text-text-muted uppercase tracking-wide">
          {TYPE_LABELS[question.type] || question.type}
        </span>
        <button
          onClick={onToggleFlag}
          className={`text-xs font-medium px-2 py-1 rounded transition-colors ${
            isFlagged
              ? 'bg-danger-soft text-danger'
              : 'bg-surface-muted text-text-muted'
          }`}
          aria-label={isFlagged ? 'Unflag question' : 'Flag question'}
        >
          {isFlagged ? (<span className="inline-flex items-center gap-1"><Flag className="w-3.5 h-3.5" /> Flagged</span>) : (<span className="inline-flex items-center gap-1"><Flag className="w-3.5 h-3.5" /> Flag</span>)}
        </button>
      </div>

      <p className="font-sans text-lg text-text leading-relaxed">
        {question.prompt}
      </p>

      <div className="space-y-2" role="radiogroup" aria-label="Answer options">
        {question.options.map((option, idx) => (
          <button
            key={`${question.id}-${idx}`}
            onClick={() => onAnswer(option)}
            role="radio"
            aria-checked={selectedAnswer === option}
            aria-label={`Option ${String.fromCharCode(65 + idx)}: ${option}`}
            className={`
              w-full text-left px-4 py-3 rounded-lg font-sans text-sm
              border transition-all duration-200
              ${selectedAnswer === option
                ? 'border-warning bg-warning-soft text-text'
                : 'border-border bg-surface text-text-muted hover:border-warning'
              }
            `}
          >
            <span className="font-semibold text-text-muted mr-3">
              {String.fromCharCode(65 + idx)}
            </span>
            {option}
          </button>
        ))}
      </div>

      {hasAnswer && onConfirm && (
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-xl font-sans font-semibold text-sm bg-primary text-white hover:bg-primary-strong transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
        >
          {isLastQuestion ? 'Confirm & Submit Test' : 'Confirm & Next'}
        </button>
      )}

      {question.explanation && showExplanation && selectedAnswer && (
        <div className="bg-info/10 border border-info/20 rounded-lg p-3">
          <p className="font-sans text-sm text-info">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  )
}