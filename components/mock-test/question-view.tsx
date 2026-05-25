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
        <span className="font-['Inter'] text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {TYPE_LABELS[question.type] || question.type}
        </span>
        <button
          onClick={onToggleFlag}
          className={`text-xs font-medium px-2 py-1 rounded transition-colors ${
            isFlagged
              ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400'
              : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
          }`}
          aria-label={isFlagged ? 'Unflag question' : 'Flag question'}
        >
          {isFlagged ? '⚑ Flagged' : '⚐ Flag'}
        </button>
      </div>

      <p className="font-['Inter'] text-lg text-slate-800 dark:text-slate-200 leading-relaxed">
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
              w-full text-left px-4 py-3 rounded-lg font-['Inter'] text-sm
              border transition-all duration-200
              ${selectedAnswer === option
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-slate-900 dark:text-slate-100'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-300 dark:hover:border-amber-600'
              }
            `}
          >
            <span className="font-semibold text-slate-400 dark:text-slate-500 mr-3">
              {String.fromCharCode(65 + idx)}
            </span>
            {option}
          </button>
        ))}
      </div>

      {hasAnswer && onConfirm && (
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-xl font-['Inter'] font-semibold text-sm bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
        >
          {isLastQuestion ? 'Confirm & Submit Test' : 'Confirm & Next'}
        </button>
      )}

      {question.explanation && showExplanation && selectedAnswer && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <p className="font-['Inter'] text-sm text-blue-700 dark:text-blue-300">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  )
}