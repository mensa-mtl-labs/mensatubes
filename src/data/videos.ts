/**
 * Video domain types + helpers.
 * Catalog data is loaded via `src/services/catalog` (JSON today, API later).
 */

export type { Video, VideoThumbnails } from './types'
export {
  normalizeCategories,
  primaryCategory,
  videoHasCategory,
} from './types'

import type { Lang } from '../i18n/types'
import type { Video } from './types'
import {
  getLatestVideosInLanguage as catalogLatestInLang,
  getVideos,
} from '../services/catalog'

/**
 * Full catalog snapshot (from the active catalog service).
 * Prefer importing helpers from `../services/catalog` in new code.
 */
export const videos: Video[] = getVideos()

/** Latest videos whose content language matches the UI language. */
export function getLatestVideosInLanguage(
  lang: Lang,
  limit = 8,
): Video[] {
  return catalogLatestInLang(lang, limit)
}
