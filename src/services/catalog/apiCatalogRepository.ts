import type { ChannelMeta, Video } from '../../data/types'
import type { CatalogRepository } from './types'

/**
 * HTTP-backed catalog (future).
 * Enable with `VITE_CATALOG_SOURCE=api` and `VITE_CATALOG_API_URL`.
 *
 * Expected endpoints (adjust when the backend exists):
 *   GET {base}/videos      → Video[]
 *   GET {base}/videos/:id  → Video
 *   GET {base}/channels    → ChannelMeta[]
 *   GET {base}/channels?name=… → ChannelMeta (optional)
 */
function apiBase(): string {
  const base = import.meta.env.VITE_CATALOG_API_URL as string | undefined
  if (!base) {
    throw new Error(
      'VITE_CATALOG_API_URL is required when VITE_CATALOG_SOURCE=api',
    )
  }
  return base.replace(/\/$/, '')
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`)
  if (!res.ok) {
    throw new Error(`Catalog API ${path} failed: HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function createApiCatalogRepository(): CatalogRepository {
  return {
    source: 'api',

    async listVideos() {
      return getJson<Video[]>('/videos')
    },

    async getVideoById(id: string) {
      try {
        return await getJson<Video>(`/videos/${encodeURIComponent(id)}`)
      } catch {
        // Fallback: list + find (if API has no single-resource route yet)
        const all = await getJson<Video[]>('/videos')
        return all.find((v) => v.id === id)
      }
    },

    async listChannels() {
      return getJson<ChannelMeta[]>('/channels')
    },

    async getChannelMeta(name: string) {
      const all = await getJson<ChannelMeta[]>('/channels')
      return all.find((c) => c.name === name) ?? null
    },
  }
}
