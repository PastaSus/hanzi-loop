import type { SentenceBuilderExercise, SentenceBuilderBlank } from '@/types/sentence-builder'
import { tokenizeSentence, isContentWord } from '@/lib/exercises/cloze'
import { autoFillPinyin } from '@/lib/utils/pinyin'
import { CONVERSATION_SCENARIOS } from '@/lib/conversation/scenarios'
import type { DialogueLine, ConversationScenario } from '@/types'

const FALLBACK_DISTRACTORS = ['什么', '那个', '这个', '怎么', '为什么']

function generateExerciseId(): string {
  return Math.random().toString(36).substring(2, 9)
}

export function tokenizeDialogueLine(chinese: string): string[] {
  return tokenizeSentence(chinese)
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export function generateSentenceBuilderExercise(
  scenario: ConversationScenario,
  dialogue: DialogueLine,
  blankCount: number = 2,
): SentenceBuilderExercise | null {
  const tokens = tokenizeDialogueLine(dialogue.chinese)
  const contentTokens = tokens.filter(isContentWord)
  const uniqueContent = [...new Set(contentTokens)]

  if (uniqueContent.length < blankCount) return null

  const toBlank = shuffle(uniqueContent).slice(0, blankCount)

  const ordered = [...toBlank].sort(
    (a, b) => dialogue.chinese.indexOf(a) - dialogue.chinese.indexOf(b),
  )

  const blanks: SentenceBuilderBlank[] = ordered.map((word, idx) => ({
    blankIndex: idx,
    correctAnswer: word,
    pinyinHint: autoFillPinyin(word),
  }))

  const distractorPool = [...new Set(tokens.filter((t) => isContentWord(t) && !toBlank.includes(t)))]
  const distractors = shuffle(distractorPool).slice(0, 3)
  while (distractors.length < 3) {
    distractors.push(FALLBACK_DISTRACTORS[distractors.length % FALLBACK_DISTRACTORS.length])
  }
  const tiles = shuffle([...toBlank, ...distractors])

  let displaySentence = dialogue.chinese
  for (const blank of blanks) {
    const index = displaySentence.indexOf(blank.correctAnswer)
    if (index === -1) continue
    displaySentence =
      displaySentence.slice(0, index) +
      '____' +
      displaySentence.slice(index + blank.correctAnswer.length)
  }

  return {
    id: generateExerciseId(),
    sentence: dialogue.chinese,
    displaySentence,
    blanks,
    tiles,
    source: 'conversation',
    sourceId: scenario.id,
    speaker: dialogue.speaker,
    english: dialogue.english,
    pinyin: dialogue.pinyin,
  }
}

export function generateSentenceBuilderBatch(
  batchSize: number = 6,
): SentenceBuilderExercise[] {
  const exercises: SentenceBuilderExercise[] = []

  const candidates: { scenario: ConversationScenario; dialogue: DialogueLine }[] = []
  for (const scenario of CONVERSATION_SCENARIOS) {
    for (const dialogue of scenario.dialogues) {
      candidates.push({ scenario, dialogue })
    }
  }

  const shuffled = shuffle(candidates)
  for (const { scenario, dialogue } of shuffled) {
    if (exercises.length >= batchSize) break
    const exercise = generateSentenceBuilderExercise(scenario, dialogue)
    if (exercise) exercises.push(exercise)
  }

  return exercises
}

export function getSentenceBuilderAvailableCount(): number {
  let count = 0
  for (const scenario of CONVERSATION_SCENARIOS) {
    for (const dialogue of scenario.dialogues) {
      const tokens = tokenizeDialogueLine(dialogue.chinese)
      const uniqueContent = new Set(tokens.filter(isContentWord))
      if (uniqueContent.size >= 2) count++
    }
  }
  return count
}
