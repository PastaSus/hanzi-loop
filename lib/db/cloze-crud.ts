import { db } from './schema'
import type { ClozeResult } from '@/types/cloze'
import { ClozeResultSchema } from '@/types/cloze'
import { GRAMMAR_LESSONS } from '@/lib/grammar/lessons'
import { CONVERSATION_SCENARIOS } from '@/lib/conversation/scenarios'
import type { SentenceSource } from '@/lib/exercises/cloze'

export async function collectSentences(): Promise<SentenceSource[]> {
  const seen = new Set<string>()
  const sources: SentenceSource[] = []

  const cards = await db.card.toArray()
  for (const card of cards) {
    if (card.exampleSentence && !seen.has(card.exampleSentence)) {
      seen.add(card.exampleSentence)
      sources.push({
        text: card.exampleSentence,
        source: 'card',
        sourceId: card.id,
      })
    }
  }

  for (const lesson of GRAMMAR_LESSONS) {
    for (const example of lesson.examples) {
      if (!seen.has(example.sentence)) {
        seen.add(example.sentence)
        sources.push({
          text: example.sentence,
          source: 'grammar',
          sourceId: lesson.id,
        })
      }
    }
  }

  for (const scenario of CONVERSATION_SCENARIOS) {
    for (const dialogue of scenario.dialogues) {
      if (!seen.has(dialogue.chinese)) {
        seen.add(dialogue.chinese)
        sources.push({
          text: dialogue.chinese,
          source: 'conversation',
          sourceId: scenario.id,
        })
      }
    }
  }

  return sources
}

export async function getSentenceCount(): Promise<number> {
  const sources = await collectSentences()
  return sources.length
}

export async function saveClozeResult(result: Omit<ClozeResult, 'id'>): Promise<void> {
  ClozeResultSchema.parse(result)
  await db.clozeResult.add(result)
}

export async function getClozeHistory(): Promise<ClozeResult[]> {
  return db.clozeResult.toArray()
}

export async function getIncorrectClozeWords(): Promise<string[]> {
  const results = await db.clozeResult.toArray()
  const incorrect = results.filter((r) => !r.correct)
  return [...new Set(incorrect.map((r) => r.blankedWord))]
}
