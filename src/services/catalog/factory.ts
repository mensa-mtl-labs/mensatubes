import { createApiCatalogRepository } from './apiCatalogRepository'
import { createJsonCatalogRepository } from './jsonCatalogRepository'
import type { CatalogRepository, CatalogSourceKind } from './types'

/**
 * Active catalog backend.
 * - `json` (default): `src/data/catalog/*.json`
 * - `api`: HTTP via `VITE_CATALOG_API_URL`
 */
export function getCatalogSource(): CatalogSourceKind {
  const raw = (import.meta.env.VITE_CATALOG_SOURCE as string | undefined)
    ?.trim()
    .toLowerCase()
  return raw === 'api' ? 'api' : 'json'
}

let repository: CatalogRepository | null = null

export function getCatalogRepository(): CatalogRepository {
  if (!repository) {
    repository = createCatalogRepository(getCatalogSource())
  }
  return repository
}

export function createCatalogRepository(
  source: CatalogSourceKind = getCatalogSource(),
): CatalogRepository {
  if (source === 'api') {
    return createApiCatalogRepository()
  }
  return createJsonCatalogRepository()
}

/** Test helper / hot-reload: clear singleton. */
export function resetCatalogRepository(): void {
  repository = null
  clearCatalogCache()
}

// —— In-memory cache (filled by ensureCatalog / json prime) ——

let videosCache: import('../../data/types').Video[] | null = null
let channelsCache: import('../../data/types').ChannelMeta[] | null = null

export function clearCatalogCache(): void {
  videosCache = null
  channelsCache = null
}

export function setCatalogCache(
  videos: import('../../data/types').Video[],
  channels: import('../../data/types').ChannelMeta[],
): void {
  videosCache = videos
  channelsCache = channels
}

export function getVideosCache(): import('../../data/types').Video[] | null {
  return videosCache
}

export function getChannelsCache():
  | import('../../data/types').ChannelMeta[]
  | null {
  return channelsCache
}
