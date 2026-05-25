import { db } from './schema'
import type { PodcastProgress } from '@/types/podcast'
import { PodcastProgressSchema } from '@/types/podcast'
import podcastData from '@/lib/data/podcasts.json'
import type { PodcastEntry } from '@/types/podcast'
import { PodcastEntrySchema } from '@/types/podcast'

const validatedPodcasts: PodcastEntry[] = podcastData.map((entry) =>
  PodcastEntrySchema.parse(entry),
)

export function getPodcastData(): PodcastEntry[] {
  return validatedPodcasts
}

export async function getPodcastProgress(): Promise<PodcastProgress[]> {
  return db.podcastProgress.toArray()
}

export async function toggleMarkedListened(
  podcastId: string,
  currentlyMarked: boolean,
): Promise<void> {
  const existing = await db.podcastProgress
    .where('podcastId')
    .equals(podcastId)
    .first()

  const record: Omit<PodcastProgress, 'id'> = {
    podcastId,
    markedListened: !currentlyMarked,
    timestamp: new Date().toISOString(),
  }

  PodcastProgressSchema.parse(record)

  if (existing) {
    await db.podcastProgress.update(existing.id!, record)
  } else {
    await db.podcastProgress.add(record)
  }
}
