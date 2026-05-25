import { z } from 'zod'

export type PodcastLevel = 1 | 2 | 3 | 4 | 5 | 6 | 'all'
export type PodcastTopic = 'daily-life' | 'news' | 'culture' | 'business'

export interface PodcastEntry {
  id: string
  name: string
  description: string
  level: PodcastLevel
  topic: PodcastTopic
  url: string
  approximateLength: string
  hostLanguage: 'Chinese' | 'English' | 'Bilingual'
}

export interface PodcastProgress {
  id?: number
  podcastId: string
  markedListened: boolean
  timestamp: string
}

export const PodcastEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  level: z.union([z.literal('all'), z.number().int().min(1).max(6)]),
  topic: z.enum(['daily-life', 'news', 'culture', 'business']),
  url: z.string().url(),
  approximateLength: z.string().min(1),
  hostLanguage: z.enum(['Chinese', 'English', 'Bilingual']),
})

export const PodcastProgressSchema = z.object({
  id: z.number().int().optional(),
  podcastId: z.string().min(1),
  markedListened: z.boolean(),
  timestamp: z.string().datetime(),
})
