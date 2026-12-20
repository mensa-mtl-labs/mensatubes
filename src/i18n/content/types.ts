/**
 * Content i18n (catalog) — separate from UI chrome (`locales/*.ts`).
 *
 * Labels live in `content/locales/{lang}.json` (one file per language).
 * Future: replace loaders with API fetch per language.
 *
 * Tags use English kebab-case ids shared across all locales.
 */

export type TagId = string

export type CategoryId =
  | 'Conference'
  | 'Psychologie'
  | 'Sciences'
  | 'Evenement'
  | 'Tech'
  | 'Logique'

/** Shape of each content/locales/{lang}.json file */
export type ContentLocaleDict = {
  categories: Record<string, string>
  tags: Record<string, string>
}

export type ContentLoader = () => Promise<ContentLocaleDict>
