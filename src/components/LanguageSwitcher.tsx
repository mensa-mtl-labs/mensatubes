import { useEffect, useRef, useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/solid'
import { useI18n } from '../i18n/I18nProvider'
import {
  buildLanguageMegaMenuGrid,
  languageLabels,
  languageNames,
} from '../i18n/locales'
import type { Lang } from '../i18n/types'

const megaGrid = buildLanguageMegaMenuGrid()

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="md:relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ui-lang-btn"
        aria-label={t('language')}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {languageLabels[lang]}
        <ChevronDownIcon className="h-4 w-4" aria-hidden />
      </button>

      {open && (
        <div
          className="ui-menu right-2 left-2 max-h-[75dvh] overflow-y-auto p-2 sm:p-3 md:left-auto md:right-0 md:w-xl"
          role="dialog"
          aria-label={t('language')}
        >
          <p className="ui-section-label mb-2 !py-0">{t('language')}</p>

          {/* Mega-menu: 3 rows × 5 columns */}
          <div
            className="grid grid-cols-3 gap-1 sm:grid-cols-5"
            role="listbox"
            aria-label={t('language')}
          >
            {megaGrid.flatMap((row, r) =>
              row.map((code, c) => {
                if (!code) {
                  return (
                    <div
                      key={`empty-${r}-${c}`}
                      className="min-h-10"
                      aria-hidden
                    />
                  )
                }
                const active = lang === code
                return (
                  <button
                    key={code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(code as Lang)
                      setOpen(false)
                    }}
                    className={
                      'ui-lang-cell ' +
                      (active ? 'ui-option-active' : 'ui-option-inactive')
                    }
                    title={languageNames[code]}
                  >
                    <span className="text-sm leading-tight">
                      {languageNames[code]}
                    </span>
                    <span
                      className={
                        'text-[10px] leading-tight ' +
                        (active
                          ? 'text-neutral-300 dark:text-neutral-500'
                          : 'text-neutral-400')
                      }
                    >
                      {languageLabels[code]}
                    </span>
                  </button>
                )
              }),
            )}
          </div>
        </div>
      )}
    </div>
  )
}
