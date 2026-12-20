import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Lang, TranslationKey } from './types'
import { locales, supportedLangs } from './locales'
import {
  englishContent,
  getCachedContent,
  loadContentLocale,
  tCategory as tCategoryContent,
  tTag as tTagContent,
  type ContentLocaleDict,
} from './content'

type I18nContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  /** UI chrome strings (locales/*). */
  t: (key: TranslationKey) => string
  /** Catalog category labels (content/locales/{lang}.json). */
  tCategory: (categoryId: string) => string
  /** Catalog tag labels — shared English ids. */
  tTag: (tagId: string) => string
  /** True while a non-English content pack is loading. */
  contentReady: boolean
}

const I18nContext = createContext<I18nContextValue | null>(null)

function isLang(value: string | null): value is Lang {
  return !!value && (supportedLangs as string[]).includes(value)
}

function detectLang(): Lang {
  try {
    const stored = localStorage.getItem('lang')
    if (isLang(stored)) return stored
  } catch {}

  const nav = typeof navigator !== 'undefined' ? navigator.language : 'en'
  const lower = nav.toLowerCase()
  if (lower.startsWith('en')) return 'en'
  if (lower.startsWith('fr')) return 'fr'
  if (lower.startsWith('es')) return 'es'
  if (lower.startsWith('de')) return 'de'
  if (lower.startsWith('it')) return 'it'
  if (lower.startsWith('pt')) return 'pt'
  if (lower.startsWith('nl')) return 'nl'
  if (lower.startsWith('sv')) return 'sv'
  if (lower.startsWith('ro')) return 'ro'
  if (lower.startsWith('sk')) return 'sk'
  if (lower.startsWith('hi')) return 'hi'
  if (lower.startsWith('id')) return 'id'
  if (lower.startsWith('ja')) return 'ja'
  if (lower.startsWith('ko')) return 'ko'
  if (lower.startsWith('zh')) return 'zh-TW'
  return 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')
  const [content, setContent] = useState<ContentLocaleDict>(englishContent)
  const [contentReady, setContentReady] = useState(true)

  useEffect(() => {
    const next = detectLang()
    setLangState(next)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next
    }
  }, [])

  // Load only the active content language pack (+ EN already in memory).
  useEffect(() => {
    let cancelled = false
    if (lang === 'en') {
      setContent(englishContent)
      setContentReady(true)
      return
    }
    setContentReady(false)
    // Show cached EN labels until the pack arrives
    setContent(getCachedContent(lang))
    loadContentLocale(lang).then((pack) => {
      if (!cancelled) {
        setContent(pack)
        setContentReady(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem('lang', next)
    } catch {}
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next
    }
  }, [])

  const t = useCallback(
    (key: TranslationKey) => {
      return locales[lang][key] ?? locales.en[key] ?? key
    },
    [lang],
  )

  const tCategory = useCallback(
    (categoryId: string) => tCategoryContent(categoryId, lang, content),
    [lang, content],
  )

  const tTag = useCallback(
    (tagId: string) => tTagContent(tagId, lang, content),
    [lang, content],
  )

  const value = useMemo(
    () => ({ lang, setLang, t, tCategory, tTag, contentReady }),
    [lang, setLang, t, tCategory, tTag, contentReady],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
