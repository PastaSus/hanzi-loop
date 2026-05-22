import { describe, it, expect } from 'vitest'
import { HSK1_DECK_DATA } from '@/lib/db/hsk1-seed'

describe('HSK1 Seed Data', () => {
  it('contains 150-200 characters', () => {
    expect(HSK1_DECK_DATA.length).toBeGreaterThanOrEqual(150)
    expect(HSK1_DECK_DATA.length).toBeLessThanOrEqual(200)
  })

  it('has no duplicate characters', () => {
    const characters = HSK1_DECK_DATA.map((card) => card.character)
    const uniqueCharacters = new Set(characters)
    expect(uniqueCharacters.size).toBe(characters.length)
  })

  it('all cards have required fields', () => {
    for (const card of HSK1_DECK_DATA) {
      expect(card.character).toBeDefined()
      expect(card.character.length).toBeGreaterThanOrEqual(1)
      expect(card.character.length).toBeLessThanOrEqual(5)
      expect(card.pinyin).toBeDefined()
      expect(card.pinyin.length).toBeGreaterThan(0)
      expect(card.definition).toBeDefined()
      expect(card.definition.length).toBeGreaterThan(0)
    }
  })

  it('has valid pinyin format (Chinese characters or tone marks)', () => {
    for (const card of HSK1_DECK_DATA) {
      // Pinyin should contain latin letters and optional tone marks or / for alternatives
      expect(card.pinyin).toMatch(/^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ\/]+$/i)
    }
  })

  it('has meaningful definitions', () => {
    for (const card of HSK1_DECK_DATA) {
      expect(card.definition.length).toBeGreaterThan(0)
      expect(card.definition.length).toBeLessThan(500)
    }
  })

  it('some cards have example sentences', () => {
    const cardsWithExamples = HSK1_DECK_DATA.filter(
      (card) => card.exampleSentence
    )
    expect(cardsWithExamples.length).toBeGreaterThan(0)
  })

  it('all characters are valid Chinese characters', () => {
    for (const card of HSK1_DECK_DATA) {
      for (let i = 0; i < card.character.length; i++) {
        const charCode = card.character.charCodeAt(i)
        // CJK Unified Ideographs range: U+4E00–U+9FFF
        expect(charCode).toBeGreaterThanOrEqual(0x4e00)
        expect(charCode).toBeLessThanOrEqual(0x9fff)
      }
    }
  })

  it('first card is a common HSK 1 character', () => {
    const firstCard = HSK1_DECK_DATA[0]
    expect(firstCard.character).toBe('的')
    expect(firstCard.pinyin).toBe('de')
    expect(firstCard.definition).toContain('possessive')
  })
})
