/**
 * Catalog id registries + free-text → tag id resolution.
 * Labels are NOT here — see content/locales/*.json
 */

import { englishContent } from './loaders'
import type { CategoryId, TagId } from './types'

export const CATEGORY_IDS: CategoryId[] = [
  'Conference',
  'Psychologie',
  'Sciences',
  'Evenement',
  'Tech',
  'Logique',
]

export function isCategoryId(value: string): value is CategoryId {
  return (CATEGORY_IDS as string[]).includes(value)
}

/** Tag ids known in the English content pack (source of truth for vocabulary). */
export const TAG_IDS: TagId[] = Object.keys(englishContent.tags)

export function isKnownTag(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(englishContent.tags, id)
}

export function normalizeTagId(raw: string): TagId {
  const s = raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return s || 'untagged'
}

/** Map common FR/EN free tags from Gemini to canonical English ids. */
const TAG_ALIASES: Record<string, TagId> = {
  ia: 'artificial-intelligence',
  ai: 'artificial-intelligence',
  'intelligence artificielle': 'artificial-intelligence',
  'artificial intelligence': 'artificial-intelligence',
  'biais algorithmiques': 'algorithmic-bias',
  'algorithmic bias': 'algorithmic-bias',
  biais: 'algorithmic-bias',
  inclusion: 'inclusion',
  identites: 'identity',
  identity: 'identity',
  representation: 'representation',
  corpus: 'training-data',
  'training data': 'training-data',
  archives: 'archives',
  memoire: 'memory',
  memory: 'memory',
  ethique: 'ethics',
  ethics: 'ethics',
  minorities: 'minorities',
  minorites: 'minorities',
  lgbt: 'lgbtq',
  lgbtq: 'lgbtq',
  lesbiennes: 'lgbtq',
  lesbian: 'lgbtq',
  mensa: 'mensa',
  conference: 'conference',
  'intelligence day': 'intelligence-day',
}

export function resolveTagId(raw: string): TagId {
  const key = raw.trim().toLowerCase()
  if (TAG_ALIASES[key]) return TAG_ALIASES[key]
  const slug = normalizeTagId(raw)
  if (TAG_ALIASES[slug]) return TAG_ALIASES[slug]
  if (isKnownTag(slug)) return slug
  return slug
}

export function canonicalizeTags(raw: string[]): TagId[] {
  const out: TagId[] = []
  for (const r of raw) {
    const id = resolveTagId(r)
    if (id && !out.includes(id)) out.push(id)
  }
  return out
}
