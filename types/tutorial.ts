import { z } from 'zod'

export const TutorialItemSchema = z.object({
  display: z.string(),
  pinyin: z.string(),
  audioText: z.string(),
})

export const TutorialSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  items: z.array(TutorialItemSchema),
})

export type TutorialItem = z.infer<typeof TutorialItemSchema>
export type TutorialSection = z.infer<typeof TutorialSectionSchema>

export interface QuizQuestion {
  audioText: string
  correctTone: 1 | 2 | 3 | 4
  options: number[]
}
