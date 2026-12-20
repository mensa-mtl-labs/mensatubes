import type { Lang } from '../types'
import { contentLoaders, englishContent } from './loaders'
import { isKnownTag } from './registry'
import type { ContentLocaleDict, TagId } from './types'

export type { CategoryId, ContentLocaleDict, TagId } from './types'
export {
  CATEGORY_IDS,
  TAG_IDS,
  isCategoryId,
  isKnownTag,
  normalizeTagId,
  resolveTagId,
  canonicalizeTags,
} from './registry'
export { englishContent, contentLoaders } from './loaders'

const cache: Partial<Record<Lang, ContentLocaleDict>> = {
  en: englishContent,
}

/** Load content labels for one language (cached). Ready to swap for API. */
export async function loadContentLocale(lang: Lang): Promise<ContentLocaleDict> {
  const hit = cache[lang]
  if (hit) return hit
  const data = await contentLoaders[lang]()
  cache[lang] = data
  return data
}

export function getCachedContent(lang: Lang): ContentLocaleDict {
  return cache[lang] ?? englishContent
}

export function tCategory(
  categoryId: string,
  lang: Lang,
  content?: ContentLocaleDict,
): string {
  const pack = content ?? getCachedContent(lang)
  return (
    pack.categories[categoryId] ??
    englishContent.categories[categoryId] ??
    categoryId
  )
}

export function tTag(
  tagId: TagId,
  lang: Lang,
  content?: ContentLocaleDict,
): string {
  const pack = content ?? getCachedContent(lang)
  const label = pack.tags[tagId] ?? englishContent.tags[tagId]
  if (label) return label
  return tagId
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function isRegisteredTag(id: string): boolean {
  return isKnownTag(id)
}
