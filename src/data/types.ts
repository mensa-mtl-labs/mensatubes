import type { Lang } from '../i18n/types'

/** Optional multi-resolution URLs (usually from YouTube Data API). */
export type VideoThumbnails = {
  default?: string
  medium?: string
  high?: string
  standard?: string
  maxres?: string
}

/**
 * Pipeline steps written by `scripts/sync_channel.py`.
 * Used to retry only failed / degraded work later.
 */
export type PipelineStepId =
  | 'metadata'
  | 'thumbnails'
  | 'transcript'
  | 'classify'

export type PipelineStepStatus = 'ok' | 'degraded' | 'failed' | 'skipped'

export type PipelineStepReport = {
  status: PipelineStepStatus
  /** Stable machine code, e.g. "no-captions", "empty-description". */
  code?: string
  /** Short human-readable detail. */
  detail?: string
  /** ISO timestamp of last attempt. */
  at?: string
  /** Extra context (model, confidence, source, …). */
  meta?: Record<string, string | number | boolean | null>
}

export type VideoPipeline = {
  /** Worst step status: failed > degraded > ok. */
  status: 'ok' | 'degraded' | 'failed'
  updatedAt?: string
  steps: Partial<Record<PipelineStepId, PipelineStepReport>>
}

export type Video = {
  id: string
  title: string
  description: string
  /**
   * Multi-resolution stills (YouTube Data API keys).
   * UI builds a srcset; if missing, URLs are derived from the video id.
   */
  thumbnails?: VideoThumbnails
  url: string
  platform: 'youtube' | 'vimeo' | 'other'
  channel: string
  /** One or more catalog categories (a video can belong to several). */
  categories: string[]
  /**
   * Shared English tag ids (kebab-case), e.g. "artificial-intelligence".
   * Labels live in content locale JSON — not per-video free text.
   */
  tags?: string[]
  speakers?: string[]
  publishedAt: string
  duration?: string
  /** Content language of the video (aligned with UI language codes). */
  language: Lang
  /**
   * Last sync pipeline outcome (ok / degraded / failed per step).
   * Absent on legacy rows never processed by sync_channel.
   */
  pipeline?: VideoPipeline
}

export type ChannelMeta = {
  name: string
  /** Official YouTube avatar (yt3.googleusercontent.com). */
  logo: string
  youtubeUrl: string
}

/** Normalize category field from catalog entries. */
export function normalizeCategories(
  category: string | string[] | undefined,
): string[] {
  if (category == null) return []
  const list = Array.isArray(category) ? category : [category]
  const out: string[] = []
  for (const c of list) {
    const t = String(c).trim()
    if (t && !out.includes(t)) out.push(t)
  }
  return out
}

export function videoHasCategory(video: Video, category: string): boolean {
  return video.categories.includes(category)
}

/** Primary category (first), for breadcrumbs / single-link fallbacks. */
export function primaryCategory(video: Video): string | undefined {
  return video.categories[0]
}
