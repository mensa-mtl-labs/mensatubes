import { useMemo } from 'react'
import { useI18n } from './I18nProvider'

export function useCountryName() {
  const { t, lang } = useI18n()
  return useMemo(() => {
    const names = new Intl.DisplayNames(lang, { type: 'region' })
    return (code: string) => {
      if (code === 'other') return t('other')
      if (code === 'world') return t('international')
      return /^[A-Z]{2}$/.test(code) ? names.of(code) ?? code : code
    }
  }, [lang, t])
}
