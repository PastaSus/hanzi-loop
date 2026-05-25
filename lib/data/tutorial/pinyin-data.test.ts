import { SECTIONS, generateQuizQuestions } from './pinyin-data'

describe('Pinyin Tutorial Data', () => {
  it('should have all 6 sections', () => {
    expect(SECTIONS.length).toBe(6)
    const ids = SECTIONS.map((s) => s.id)
    expect(ids).toEqual(['initials', 'finals', 'tones', 'tone-pairs', 'sandhi', 'spelling-rules'])
  })

  it('should have 23 initials', () => {
    const initials = SECTIONS.find((s) => s.id === 'initials')
    expect(initials?.items.length).toBe(23)
  })

  it('should have at least 20 finals', () => {
    const finals = SECTIONS.find((s) => s.id === 'finals')
    expect(finals?.items.length).toBeGreaterThanOrEqual(20)
  })

  it('should have 4 tones', () => {
    const tones = SECTIONS.find((s) => s.id === 'tones')
    expect(tones?.items.length).toBe(4)
  })

  it('should have at least 8 tone pairs', () => {
    const pairs = SECTIONS.find((s) => s.id === 'tone-pairs')
    expect(pairs?.items.length).toBeGreaterThanOrEqual(8)
  })

  it('should have at least 5 sandhi rules', () => {
    const sandhi = SECTIONS.find((s) => s.id === 'sandhi')
    expect(sandhi?.items.length).toBeGreaterThanOrEqual(5)
  })

  it('should have at least 5 spelling rules', () => {
    const spelling = SECTIONS.find((s) => s.id === 'spelling-rules')
    expect(spelling?.items.length).toBeGreaterThanOrEqual(5)
  })

  it('should have all items with display, pinyin, and audioText', () => {
    for (const section of SECTIONS) {
      for (const item of section.items) {
        expect(item.display).toBeTruthy()
        expect(item.pinyin).toBeTruthy()
        expect(item.audioText).toBeTruthy()
      }
    }
  })

  it('generateQuizQuestions should return requested count', () => {
    const questions = generateQuizQuestions(5)
    expect(questions.length).toBe(5)
    for (const q of questions) {
      expect([1, 2, 3, 4]).toContain(q.correctTone)
      expect(q.options.length).toBe(4)
      expect(q.audioText).toBeTruthy()
    }
  })
})
