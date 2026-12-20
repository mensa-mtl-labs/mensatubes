import type { Video, VideoThumbnails } from './types'

/**
 * YouTube thumbnail qualities (i.ytimg.com).
 * Prefer `video.thumbnails` from the catalog (Data API enrich);
 * otherwise derive standard URLs and cascade on error.
 *
 * @see https://developers.google.com/youtube/v3/docs/thumbnails
 */
export type ThumbQuality =
  | 'default'
  | 'mq'
  | 'hq'
  | 'sd'
  | 'maxres'
  /** API keys (when `video.thumbnails` is filled from Data API). */
  | 'medium'
  | 'high'
  | 'standard'

export type ThumbSource = {
  /** Absolute image URL */
  url: string
  /** Nominal width for srcset (w descriptor) */
  width: number
  quality: string
}

/** Built-in YouTube file names + nominal widths. */
const YT_FILES: Record<'default' | 'mq' | 'hq' | 'sd' | 'maxres', { file: string; width: number }> =
  {
    default: { file: 'default.jpg', width: 120 },
    mq: { file: 'mqdefault.jpg', width: 320 },
    hq: { file: 'hqdefault.jpg', width: 480 },
    sd: { file: 'sddefault.jpg', width: 640 },
    maxres: { file: 'maxresdefault.jpg', width: 1280 },
  }

/** Data API thumbnail keys → nominal width. */
const API_WIDTH: Record<string, number> = {
  default: 120,
  medium: 320,
  high: 480,
  standard: 640,
  maxres: 1280,
}

export function youtubeVideoId(video: Pick<Video, 'id' | 'url' | 'platform'>): string | null {
  if (video.platform === 'youtube' && video.id && !video.id.includes('/')) {
    // Catalog ids are YouTube ids for platform youtube
    if (/^[\w-]{11}$/.test(video.id)) return video.id
  }
  const m = video.url?.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/,
  )
  return m?.[1] ?? null
}

export function youtubeThumbUrl(
  videoId: string,
  quality: keyof typeof YT_FILES = 'hq',
): string {
  return `https://i.ytimg.com/vi/${videoId}/${YT_FILES[quality].file}`
}

/** Thumbnails stored on the video catalog entry (videos.ts). */
export function resolveVideoThumbnails(video: Video): VideoThumbnails | undefined {
  if (video.thumbnails && Object.keys(video.thumbnails).length > 0) {
    return video.thumbnails
  }
  return undefined
}

/**
 * Prefer reliable sizes first on cards. maxres/standard are only used when
 * present on the catalog record (real Data API keys) — never invented.
 * Cards: high → … → maxres last. Hero: maxres first, then cascade.
 */
const API_ORDER_CARD = [
  'high',
  'medium',
  'default',
  'standard',
  'maxres',
] as const
const API_ORDER_HERO = [
  'maxres',
  'standard',
  'high',
  'medium',
  'default',
] as const

/** True if URL looks like a real hosted thumb (API or i.ytimg), not empty. */
function isUsableThumbUrl(url: string | undefined): url is string {
  return Boolean(url && /^https?:\/\//i.test(url))
}

/**
 * Build the effective thumb map:
 * - always ensure default/medium/high for YouTube (derived if missing)
 * - keep standard/maxres only if already on the catalog (API-provided)
 */
export function effectiveThumbnails(video: Video): VideoThumbnails {
  const id = youtubeVideoId(video)
  const stored = resolveVideoThumbnails(video) ?? {}
  const out: VideoThumbnails = {}

  if (id && video.platform === 'youtube') {
    out.default = isUsableThumbUrl(stored.default)
      ? stored.default
      : youtubeThumbUrl(id, 'default')
    out.medium = isUsableThumbUrl(stored.medium)
      ? stored.medium
      : youtubeThumbUrl(id, 'mq')
    out.high = isUsableThumbUrl(stored.high)
      ? stored.high
      : youtubeThumbUrl(id, 'hq')
    // Only trust catalog for large sizes (Data API said they exist).
    if (isUsableThumbUrl(stored.standard)) out.standard = stored.standard
    if (isUsableThumbUrl(stored.maxres)) out.maxres = stored.maxres
    return out
  }

  for (const key of [
    'default',
    'medium',
    'high',
    'standard',
    'maxres',
  ] as const) {
    if (isUsableThumbUrl(stored[key])) out[key] = stored[key]
  }
  return out
}

export function getThumbnailSources(
  video: Video,
  mode: 'card' | 'hero' = 'card',
): ThumbSource[] {
  const thumbs = effectiveThumbnails(video)
  const order = mode === 'hero' ? API_ORDER_HERO : API_ORDER_CARD
  const out: ThumbSource[] = []
  for (const key of order) {
    const url = thumbs[key]
    if (isUsableThumbUrl(url)) {
      out.push({
        url,
        width: API_WIDTH[key] ?? 480,
        quality: key,
      })
    }
  }
  if (out.length) return dedupeByWidth(out)

  // Non-YouTube / empty: last-resort derived if we can parse an id
  const id = youtubeVideoId(video)
  if (!id) return []
  const fallback =
    mode === 'hero'
      ? (['hq', 'mq', 'default'] as const)
      : (['hq', 'mq', 'default'] as const)
  return fallback.map((q) => ({
    url: youtubeThumbUrl(id, q),
    width: YT_FILES[q].width,
    quality: q,
  }))
}

function dedupeByWidth(sources: ThumbSource[]): ThumbSource[] {
  const seen = new Set<number>()
  const out: ThumbSource[] = []
  for (const s of sources) {
    if (seen.has(s.width)) continue
    seen.add(s.width)
    out.push(s)
  }
  return out
}

/** Best single URL (for OG tags, non-img contexts). Prefers high (~480), not maxres. */
export function getVideoThumbnail(video: Video): string {
  const sources = getThumbnailSources(video, 'card')
  const preferred =
    sources.find((s) => s.width === 480) ??
    sources.find((s) => s.width >= 320) ??
    sources[0]
  if (preferred?.url) return preferred.url
  const id = youtubeVideoId(video)
  return id ? youtubeThumbUrl(id, 'hq') : ''
}

/** srcset string, ascending width (browser picks by layout + DPR). */
export function thumbnailSrcSet(sources: ThumbSource[]): string {
  const asc = [...sources].sort((a, b) => a.width - b.width)
  return asc.map((s) => `${s.url} ${s.width}w`).join(', ')
}
