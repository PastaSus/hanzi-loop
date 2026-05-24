import { z } from 'zod'

export interface CedictEntry {
  simplified: string
  traditional?: string
  pinyin: string
  pinyinNumeric?: string
  definition: string
  hskLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

export const CedictEntrySchema = z.object({
  simplified: z.string().min(1),
  traditional: z.string().optional(),
  pinyin: z.string().min(1),
  pinyinNumeric: z.string().optional(),
  definition: z.string().min(1),
  hskLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]).optional(),
})

export const CedictIndexSchema = z.object({
  entries: z.array(CedictEntrySchema),
  version: z.string(),
  generated: z.string(),
})

export type CedictIndex = z.infer<typeof CedictIndexSchema>
