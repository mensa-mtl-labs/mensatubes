/**
 * Catalog service — single entry point for videos & channels.
 *
 * Today: JSON files in `src/data/catalog/`
 * Tomorrow: set `VITE_CATALOG_SOURCE=api` + `VITE_CATALOG_API_URL`
 */

export type { CatalogRepository, CatalogSourceKind } from './types'
export {
  createCatalogRepository,
  getCatalogRepository,
  getCatalogSource,
  resetCatalogRepository,
} from './factory'
export {
  channelSlug,
  ensureCatalog,
  getChannelFromSlug,
  getChannelLogo,
  getChannelMeta,
  getChannels,
  getLatestVideosInLanguage,
  getRelatedVideos,
  getVideoById,
  getVideoByIdAsync,
  getVideos,
  getVideosByChannel,
  listChannels,
  listVideosAsync,
} from './queries'
