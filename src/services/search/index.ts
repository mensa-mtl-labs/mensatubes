import { useQuery } from '@tanstack/react-query'
import type { VideoSearchParams } from '../../data/videoSearchParams'
import { contentLoaders } from '../../i18n/content/loaders'
import { getVideos } from '../catalog'
import type { SearchResults, SearchService } from './types'

// Keep the search backend independent of catalog storage. A future RPC
// adapter can implement SearchService without changing the route or combobox.
async function createSearchService(): Promise<SearchService> {
  const [{ createLocalSearch }, packs] = await Promise.all([
    import('./local'),
    Promise.all(Object.values(contentLoaders).map(load => load())),
  ])
  return createLocalSearch(getVideos(), packs)
}

let service: Promise<SearchService> | undefined

export function useVideoSearch(params: VideoSearchParams, limit?: number, enabled = true) {
  return useQuery<Pick<SearchResults, 'videos'> & Partial<SearchResults>>({
    queryKey: ['video-search', params, limit],
    enabled,
    networkMode: 'always',
    retry: false,
    gcTime: 60_000,
    queryFn: async () => {
      service ??= createSearchService().catch(error => {
        service = undefined
        throw error
      })
      const engine = await service
      if (limit === undefined) return engine.searchWithCounts(params)
      return { videos: await engine.search(params, limit) }
    },
  })
}
