import type { ClozeExercise, ClozeBlank, ClozeMode } from '@/types/cloze'
import { isCedictLoaded, findLongestMatch } from '@/lib/dictionary/cedict'
import { autoFillPinyin } from '@/lib/utils/pinyin'

const PARTICLE_SET = new Set([
  '的', '了', '吗', '呢', '吧', '啊', '哦', '嗯',
  '是', '不', '很', '都', '也', '还', '就', '和',
  '与', '或', '但', '可', '被', '把', '让', '对',
  '从', '到', '给', '为', '比', '向', '跟', '离',
  '得', '地', '着', '过', '要',
])

const FALLBACK_DISTRACTORS = ['什么', '那个', '这个', '怎么', '为什么']

export interface SentenceSource {
  text: string
  source: 'card' | 'grammar' | 'conversation'
  sourceId: string
}

function isChineseChar(char: string): boolean {
  const code = char.charCodeAt(0)
  return code >= 0x4e00 && code <= 0x9fff
}

export function tokenizeSentence(sentence: string): string[] {
  const tokens: string[] = []
  let i = 0
  while (i < sentence.length) {
    const char = sentence[i]
    if (!isChineseChar(char)) {
      i++
      continue
    }
    if (isCedictLoaded()) {
      const match = findLongestMatch(sentence, i)
      if (match && match.simplified.length > 0) {
        tokens.push(match.simplified)
        i += match.simplified.length
        continue
      }
    }
    tokens.push(char)
    i++
  }
  return tokens
}

export function isContentWord(word: string): boolean {
  return word.length >= 1 && !PARTICLE_SET.has(word)
}

function generateBlankId(): string {
  return Math.random().toString(36).substring(2, 9)
}

function generateDistractors(
  correctAnswer: string,
  allTokens: string[],
  count: number,
): string[] {
  const candidates = allTokens.filter(
    (t) => t !== correctAnswer && isContentWord(t),
  )
  const unique = [...new Set(candidates)]
  const shuffled = [...unique].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export function generateClozeExercise(
  source: SentenceSource,
  blankCount: number = 1,
): ClozeExercise {
  const tokens = tokenizeSentence(source.text)
  const contentTokens = tokens.filter(isContentWord)
  const uniqueContent = [...new Set(contentTokens)]

  const shuffled = [...uniqueContent].sort(() => Math.random() - 0.5)
  const toBlank = shuffled.slice(0, Math.min(blankCount, uniqueContent.length))

  const blanks: ClozeBlank[] = toBlank.map((word, idx) => {
    const distractors = generateDistractors(word, tokens, 3)
    while (distractors.length < 3) {
      distractors.push(FALLBACK_DISTRACTORS[distractors.length])
    }
    const options = [word, ...distractors].sort(() => Math.random() - 0.5)
    return {
      blankIndex: idx,
      correctAnswer: word,
      options,
      pinyinHint: autoFillPinyin(word),
    }
  })

  let displaySentence = source.text
  for (const blank of blanks) {
    const escaped = blank.correctAnswer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    displaySentence = displaySentence.replace(new RegExp(escaped, 'g'), '____')
  }

  return {
    id: generateBlankId(),
    sentence: source.text,
    displaySentence,
    blanks,
    source: source.source,
    sourceId: source.sourceId,
  }
}

export function generateClozeBatch(
  sources: SentenceSource[],
  batchSize: number = 10,
): ClozeExercise[] {
  const shuffled = [...sources].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, batchSize)
  return selected
    .map((source) => generateClozeExercise(source))
    .filter((ex) => ex.blanks.length > 0)
}

export function getBlankDisplay(blank: ClozeBlank, mode: ClozeMode): string {
  if (mode === 'pinyin') {
    return blank.pinyinHint || '____'
  }
  return '____'
}
