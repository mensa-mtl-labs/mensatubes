import type { ChannelMeta, Video } from '../../data/types'
import type { CatalogRepository } from './types'
import videosJson from '../../data/catalog/videos.json'
import channelsJson from '../../data/catalog/channels.json'

/**
 * File-backed catalog (stand-in for a future HTTP/database API).
 * JSON is bundled by Vite via static import — same shape as API responses.
 */
const videos = videosJson as Video[]
const channels = channelsJson as ChannelMeta[]
const channelsByName: Record<string, ChannelMeta> = Object.fromEntries(
  channels.map((c) => [c.name, c]),
)

export function createJsonCatalogRepository(): CatalogRepository {
  return {
    source: 'json',

    async listVideos() {
      return videos
    },

    async getVideoById(id: string) {
      return videos.find((v) => v.id === id)
    },

    async listChannels() {
      return channels
    },

    async getChannelMeta(name: string) {
      return channelsByName[name] ?? null
    },
  }
}

/** Sync snapshot for JSON source (UI helpers still sync today). */
export function getJsonVideosSync(): Video[] {
  return videos
}

export function getJsonChannelsSync(): ChannelMeta[] {
  return channels
}

export function getJsonChannelMetaSync(name: string): ChannelMeta | null {
  return channelsByName[name] ?? null
}
