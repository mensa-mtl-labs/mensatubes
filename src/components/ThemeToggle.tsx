import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from '@heroicons/react/24/solid'
import { useI18n } from '../i18n/I18nProvider'

type ThemeMode = 'light' | 'dark'

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement

  root.classList.remove('light', 'dark')
  root.classList.add(mode)

  root.setAttribute('data-theme', mode)
  root.style.colorScheme = mode

  document.body?.classList.remove('light', 'dark')
  document.body?.classList.add(mode)

  localStorage.setItem('theme', mode)

  window.dispatchEvent(new CustomEvent('theme-change', { detail: mode }))
}

export default function ThemeToggle() {
  const { t } = useI18n()
  const [mode, setMode] = useState<ThemeMode>('light')

  useEffect(() => {
    const stored = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initial: ThemeMode =
      stored === 'light' || stored === 'dark'
        ? stored
        : prefersDark
          ? 'dark'
          : 'light'
    setMode(initial)
    applyTheme(initial)
  }, [])

  function toggle() {
    const next: ThemeMode = mode === 'light' ? 'dark' : 'light'
    setMode(next)
    applyTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="ui-icon-btn-lg"
      aria-label={mode === 'light' ? t('switchToDark') : t('switchToLight')}
      title={mode === 'light' ? t('darkMode') : t('lightMode')}
    >
      {mode === 'light' ? (
        <MoonIcon className="h-5 w-5" aria-hidden />
      ) : (
        <SunIcon className="h-5 w-5" aria-hidden />
      )}
    </button>
  )
}
