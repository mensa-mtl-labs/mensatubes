/**
 * Channel helpers. Metadata comes from the catalog service
 * (`src/data/catalog/channels.json` today).
 */

export type { ChannelMeta } from './types'

import type { ChannelMeta, Video } from './types'
import {
  channelSlug as catalogChannelSlug,
  getChannelFromSlug as catalogChannelFromSlug,
  getChannelLogo as catalogChannelLogo,
  getChannelMeta as catalogChannelMeta,
  getChannels,
  getRelatedVideos as catalogRelated,
  getVideoById as catalogVideoById,
  getVideosByChannel as catalogVideosByChannel,
  listChannels as catalogListChannels,
} from '../services/catalog'

/** Channel meta keyed by official channel name (from catalog service). */
export const channelMetaByName: Record<string, ChannelMeta> = Object.fromEntries(
  getChannels().map((c) => [c.name, c]),
)

export function channelSlug(channel: string): string {
  return catalogChannelSlug(channel)
}

export function getChannelMeta(channel: string): ChannelMeta | null {
  return catalogChannelMeta(channel)
}

export function getChannelLogo(channel: string): string | null {
  return catalogChannelLogo(channel)
}

export function getChannelFromSlug(slug: string): string | null {
  return catalogChannelFromSlug(slug)
}

export function getVideosByChannel(channel: string): Video[] {
  return catalogVideosByChannel(channel)
}

export function listChannels() {
  return catalogListChannels()
}

export function getVideoById(id: string): Video | undefined {
  return catalogVideoById(id)
}

/** @deprecated Prefer `getVideoThumbnail` from `./thumbnails`. */
export { getVideoThumbnail } from './thumbnails'

export function getRelatedVideos(video: Video, limit = 6) {
  return catalogRelated(video, limit)
}
