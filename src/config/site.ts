/**
 * Site / deploy configuration (default UI language: English).
 *
 * MensaTubes is a YouTube-like catalog of videos from national Mensa chapter
 * channels. Playback stays on the original platforms (YouTube, etc.).
 *
 * - `allowIndexing`: search engines (Google, Bing…). Flip when going public.
 * - AI crawlers: listed as Disallow in public/robots.txt even after SEO launch.
 *
 * robots.txt is voluntary — it does not stop scrapers that ignore it.
 */

/** Production URL path prefix (GitHub Pages project site, etc.). */
export const basePath =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL
    : '/'

/** Document title (English default). */
export const siteTitle = 'MensaTubes'

/**
 * Meta description (English default).
 * Keep in sync with UI copy that describes the product.
 */
export const siteDescription =
  'MensaTubes — a YouTube-like catalog of videos from official national Mensa chapter channels worldwide. Watch on the original platforms.'

/**
 * When false (default for pre-launch):
 * - <meta name="robots" content="noindex, nofollow, …">
 * - public/robots.txt Disallow: / for User-agent: *
 */
export const allowIndexing = false

/**
 * Prefer blocking AI training / retrieval crawlers even after SEO launch.
 * Enforced via public/robots.txt (AI section).
 */
export const allowAiCrawlers = false

/** Meta robots content when search indexing is blocked. */
export const robotsNoIndexContent =
  'noindex, nofollow, noarchive, nosnippet, noimageindex'

/** Meta robots content when search indexing is allowed. */
export const robotsIndexContent = 'index, follow'
