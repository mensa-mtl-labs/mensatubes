import type { ChannelMeta, Video } from '../../data/types'

/**
 * Abstract catalog data access.
 * - `json` source: local files under `src/data/catalog/`
 * - `api` source: HTTP backend (future)
 *
 * All methods are async so both sources share the same contract.
 */
export type CatalogSourceKind = 'json' | 'api'

export interface CatalogRepository {
  readonly source: CatalogSourceKind

  listVideos(): Promise<Video[]>
  getVideoById(id: string): Promise<Video | undefined>

  listChannels(): Promise<ChannelMeta[]>
  getChannelMeta(name: string): Promise<ChannelMeta | null>
}
