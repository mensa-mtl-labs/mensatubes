import type { Lang } from '../types'
import type { ContentLocaleDict } from './types'
import en from './locales/en.json'

/**
 * Lazy loaders — only the active language is fetched (plus English fallback).
 * Swap these for `fetch('/api/content/' + lang)` later without changing call sites.
 */
export const contentLoaders: Record<
  Lang,
  () => Promise<ContentLocaleDict>
> = {
  en: async () => en as ContentLocaleDict,
  de: () =>
    import('./locales/de.json').then((m) => m.default as ContentLocaleDict),
  es: () =>
    import('./locales/es.json').then((m) => m.default as ContentLocaleDict),
  fr: () =>
    import('./locales/fr.json').then((m) => m.default as ContentLocaleDict),
  hi: () =>
    import('./locales/hi.json').then((m) => m.default as ContentLocaleDict),
  id: () =>
    import('./locales/id.json').then((m) => m.default as ContentLocaleDict),
  it: () =>
    import('./locales/it.json').then((m) => m.default as ContentLocaleDict),
  ja: () =>
    import('./locales/ja.json').then((m) => m.default as ContentLocaleDict),
  ko: () =>
    import('./locales/ko.json').then((m) => m.default as ContentLocaleDict),
  nl: () =>
    import('./locales/nl.json').then((m) => m.default as ContentLocaleDict),
  pt: () =>
    import('./locales/pt.json').then((m) => m.default as ContentLocaleDict),
  ro: () =>
    import('./locales/ro.json').then((m) => m.default as ContentLocaleDict),
  sk: () =>
    import('./locales/sk.json').then((m) => m.default as ContentLocaleDict),
  sv: () =>
    import('./locales/sv.json').then((m) => m.default as ContentLocaleDict),
  'zh-TW': () =>
    import('./locales/zh-TW.json').then((m) => m.default as ContentLocaleDict),
}

/** English catalog is always available synchronously (default + fallback). */
export const englishContent: ContentLocaleDict = en as ContentLocaleDict
