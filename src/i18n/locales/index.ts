import type { Lang, TranslationDict } from '../types'
import fr from './fr'
import en from './en'
import es from './es'
import de from './de'
import zhTW from './zh-TW'
import it from './it'
import pt from './pt'
import nl from './nl'
import sv from './sv'
import ro from './ro'
import sk from './sk'
import hi from './hi'
import id from './id'
import ja from './ja'
import ko from './ko'

export const locales: Record<Lang, TranslationDict> = {
  de,
  en,
  es,
  fr,
  hi,
  id,
  it,
  ja,
  ko,
  nl,
  pt,
  ro,
  sk,
  sv,
  'zh-TW': zhTW,
}

/** Native names shown in the language mega-menu. */
export const languageNames: Record<Lang, string> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  it: 'Italiano',
  ja: '日本語',
  ko: '한국어',
  nl: 'Nederlands',
  pt: 'Português',
  ro: 'Română',
  sk: 'Slovenčina',
  sv: 'Svenska',
  'zh-TW': '繁體中文',
}

/** Short code for the header language button. */
export const languageLabels: Record<Lang, string> = {
  de: 'DE',
  en: 'EN',
  es: 'ES',
  fr: 'FR',
  hi: 'HI',
  id: 'ID',
  it: 'IT',
  ja: 'JA',
  ko: 'KO',
  nl: 'NL',
  pt: 'PT',
  ro: 'RO',
  sk: 'SK',
  sv: 'SV',
  'zh-TW': '繁中',
}

/**
 * Latin sort key (no accents) for western-script languages.
 * Hindi is sorted via its Latin form "Hindi".
 */
const westernSortKey: Record<string, string> = {
  de: 'deutsch',
  en: 'english',
  es: 'espanol',
  fr: 'francais',
  hi: 'hindi',
  id: 'indonesia',
  it: 'italiano',
  nl: 'nederlands',
  pt: 'portugues',
  ro: 'romana',
  sk: 'slovencina',
  sv: 'svenska',
}

/** CJK languages — alphabetical order (Chinese, Japanese, Korean). */
export const cjkLangs: Lang[] = ['zh-TW', 'ja', 'ko']

/** Non-CJK languages sorted alphabetically. */
export const westernLangs: Lang[] = (
  Object.keys(westernSortKey) as Lang[]
).sort((a, b) => westernSortKey[a].localeCompare(westernSortKey[b], 'en'))

/**
 * Mega-menu grid: 3 rows × 5 columns.
 * Columns 1–4: western languages, alphabetical **by column**
 *   (top → bottom, then next column).
 * Column 5: Chinese, Japanese, Korean (alphabetical).
 */
export function buildLanguageMegaMenuGrid(): (Lang | null)[][] {
  const rows = 3
  const cols = 5
  const grid: (Lang | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null),
  )

  // Column 5 (index 4): CJK
  cjkLangs.forEach((lang, row) => {
    if (row < rows) grid[row][cols - 1] = lang
  })

  // Columns 0–3: western languages, alphabetical column-major
  let i = 0
  for (let c = 0; c < cols - 1; c++) {
    for (let r = 0; r < rows; r++) {
      if (i < westernLangs.length) {
        grid[r][c] = westernLangs[i]
        i++
      }
    }
  }

  return grid
}

export const supportedLangs: Lang[] = [
  ...westernLangs,
  ...cjkLangs,
]
