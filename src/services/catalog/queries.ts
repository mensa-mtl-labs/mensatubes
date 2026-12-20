import { recommend } from '../../data/recommendations'
import { channelSlug } from '../../data/channelSlug'
import type { ChannelMeta, Video } from '../../data/types'
import type { Lang } from '../../i18n/types'
import {
  getCatalogRepository,
  getCatalogSource,
  getChannelsCache,
  getVideosCache,
  setCatalogCache,
} from './factory'
import {
  getJsonChannelMetaSync,
  getJsonChannelsSync,
  getJsonVideosSync,
} from './jsonCatalogRepository'

/**
 * Ensure catalog data is available.
 * - json: no-op (data is bundled and always ready)
 * - api: fetches once and caches
 *
 * Call from a root loader when using API source.
 */
export async function ensureCatalog(): Promise<void> {
  if (getVideosCache() && getChannelsCache()) return

  if (getCatalogSource() === 'json') {
    setCatalogCache(getJsonVideosSync(), getJsonChannelsSync())
    return
  }

  const repo = getCatalogRepository()
  const [videos, channels] = await Promise.all([
    repo.listVideos(),
    repo.listChannels(),
  ])
  setCatalogCache(videos, channels)
}

function requireVideos(): Video[] {
  if (getCatalogSource() === 'json') {
    return getJsonVideosSync()
  }
  const cached = getVideosCache()
  if (!cached) {
    throw new Error(
      'Catalog not loaded. Call await ensureCatalog() before reading videos (API source).',
    )
  }
  return cached
}

function requireChannels(): ChannelMeta[] {
  if (getCatalogSource() === 'json') {
    return getJsonChannelsSync()
  }
  const cached = getChannelsCache()
  if (!cached) {
    throw new Error(
      'Catalog not loaded. Call await ensureCatalog() before reading channels (API source).',
    )
  }
  return cached
}

/** All catalog videos (sync after ensureCatalog / json). */
export function getVideos(): Video[] {
  return requireVideos()
}

export function getVideoById(id: string): Video | undefined {
  return requireVideos().find((v) => v.id === id)
}

export function getChannels(): ChannelMeta[] {
  return requireChannels()
}

export function getChannelMeta(name: string): ChannelMeta | null {
  if (getCatalogSource() === 'json') {
    return getJsonChannelMetaSync(name)
  }
  return requireChannels().find((c) => c.name === name) ?? null
}

export function getChannelLogo(channel: string): string | null {
  return getChannelMeta(channel)?.logo ?? null
}

export { channelSlug }

export function getChannelFromSlug(slug: string): string | null {
  const found = requireVideos().find((v) => channelSlug(v.channel) === slug)
  return found?.channel ?? null
}

export function getVideosByChannel(channel: string): Video[] {
  return requireVideos()
    .filter((v) => v.channel === channel)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
}

export function listChannels(): {
  name: string
  slug: string
  count: number
  logo: string | null
}[] {
  const map = new Map<string, number>()
  for (const v of requireVideos()) {
    map.set(v.channel, (map.get(v.channel) ?? 0) + 1)
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({
      name,
      slug: channelSlug(name),
      count,
      logo: getChannelLogo(name),
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count
      return a.name.localeCompare(b.name, 'fr')
    })
}

export function getRelatedVideos(video: Video, limit = 6) {
  return recommend(video, requireVideos(), limit)
}

export function getLatestVideosInLanguage(lang: Lang, limit = 8): Video[] {
  return requireVideos()
    .filter((v) => v.language === lang)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, limit)
}

/** Async accessors (prefer these for new code / API-ready paths). */
export async function listVideosAsync(): Promise<Video[]> {
  return getCatalogRepository().listVideos()
}

export async function getVideoByIdAsync(
  id: string,
): Promise<Video | undefined> {
  return getCatalogRepository().getVideoById(id)
}
