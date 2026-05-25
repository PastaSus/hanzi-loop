import { TutorialItemSchema, TutorialSectionSchema } from './tutorial'

describe('Tutorial Types', () => {
  it('should validate a valid TutorialItem', () => {
    const item = { display: 'b', pinyin: 'bo1', audioText: 'bō' }
    expect(TutorialItemSchema.safeParse(item).success).toBe(true)
  })

  it('should reject TutorialItem missing fields', () => {
    expect(TutorialItemSchema.safeParse({ display: 'b' }).success).toBe(false)
  })

  it('should validate a valid TutorialSection', () => {
    const section = {
      id: 'initials',
      title: 'Initials',
      items: [{ display: 'b', pinyin: 'bo1', audioText: 'bō' }],
    }
    expect(TutorialSectionSchema.safeParse(section).success).toBe(true)
  })
})
