import type { TranslationDict } from '../types'
import en from './en'

/** Locale derived from English (UI fallback) plus local overrides. */
export function createLocale(
  overrides: Partial<TranslationDict> = {},
): TranslationDict {
  return { ...en, ...overrides }
}
