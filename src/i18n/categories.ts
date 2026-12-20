import type { Lang, TranslationKey } from '../i18n/types'
import type { Video } from '../data/types'
import { tCategory as tCategoryContent } from './content'

/** Map category id (as stored on videos) -> UI i18n key (legacy). Prefer content/tCategory. */
const categoryKeyMap: Record<string, TranslationKey> = {
  Conference: 'catConference',
  Psychologie: 'catPsychologie',
  Sciences: 'catSciences',
  Evenement: 'catEvenement',
  Tech: 'catTech',
  Logique: 'catLogique',
}

export function getCategoryKey(category: string): TranslationKey | null {
  return categoryKeyMap[category] ?? null
}

/**
 * Label a category id for the given UI language.
 * Uses content catalog first (shared with tags), then UI dict fallback.
 */
export function labelCategory(
  category: string,
  t: (key: TranslationKey) => string,
  lang?: Lang,
): string {
  if (lang) {
    const fromContent = tCategoryContent(category, lang)
    if (fromContent && fromContent !== category) return fromContent
  }
  const key = getCategoryKey(category)
  return key ? t(key) : category
}

/** Join all category labels for display (e.g. "Tech · Event"). */
export function labelCategories(
  video: Video,
  t: (key: TranslationKey) => string,
  separator = ' · ',
  lang?: Lang,
): string {
  return video.categories.map((c) => labelCategory(c, t, lang)).join(separator)
}
