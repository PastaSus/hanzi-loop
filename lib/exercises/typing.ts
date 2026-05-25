import type { TypingQuestion } from '@/types/typing'
import { getAllEntries } from '@/lib/dictionary/cedict'
import type { CedictEntry } from '@/types/dictionary'

const TARGET_ENTRY_COUNT = 10
const MULTI_CHAR_MIN = 2

function pickRandom<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, count)
}

function isMultiCharacter(entry: CedictEntry): boolean {
  return entry.simplified.length >= MULTI_CHAR_MIN
}

function toId(str: string): string {
  return str.charCodeAt(0).toString(36) + Math.random().toString(36).substring(2, 9)
}

export function generateTypingQuestionsFromCedict(
  hskLevel?: number,
  count: number = TARGET_ENTRY_COUNT,
): TypingQuestion[] {
  const entries = getAllEntries()
  if (entries.length === 0) return []

  let candidates = entries.filter(
    (e) => isMultiCharacter(e) && e.definition.length <= 120,
  )

  if (hskLevel) {
    const levelCandidates = candidates.filter((e) => e.hskLevel === hskLevel)
    if (levelCandidates.length > 0) {
      candidates = levelCandidates
    }
  }

  const selected = pickRandom(candidates, count)

  return selected.map((entry) => ({
    id: toId(entry.simplified),
    character: entry.simplified,
    pinyin: entry.pinyin,
    definition: entry.definition,
    hskLevel: entry.hskLevel,
  }))
}

export function generateDistractorCharacters(
  correct: string,
  pool: TypingQuestion[],
  count: number = 3,
): string[] {
  const candidates = pool
    .filter((q) => q.character !== correct)
    .map((q) => q.character)
  const unique = [...new Set(candidates)]
  const picked = pickRandom(unique, count)
  return picked
}

export function checkTypingAnswer(
  userAnswer: string,
  correctAnswer: string,
): boolean {
  return userAnswer.trim() === correctAnswer.trim()
}
