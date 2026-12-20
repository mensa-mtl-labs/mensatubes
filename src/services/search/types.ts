import type { Video } from '../../data/types'
import type { VideoSearchParams } from '../../data/videoSearchParams'

export type RecoveryKey = Exclude<keyof VideoSearchParams, 'sortBy' | 'seed' | 'view'>

export type SearchResults = {
  available: Record<'categories' | 'duration' | 'platform' | 'uploadDate', string[]>
  recoveries: { key: RecoveryKey, count: number }[]
  videos: Video[]
  countries: Record<string, number>
  channels: Record<string, number>
  languages: Record<string, number>
  tags: Record<string, number>
}

/** Results are ranked and filtered before applying the optional suggestion limit. */
export interface SearchService {
  search(params: VideoSearchParams, limit?: number): Promise<Video[]>
  searchWithCounts(params: VideoSearchParams): Promise<SearchResults>
}
