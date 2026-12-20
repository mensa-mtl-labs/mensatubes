import { useI18n } from '../i18n/I18nProvider'

type Props = {
  value: string
  onChange: (sortBy: string) => void
}

export function SortSelect({ value, onChange }: Props) {
  const { t } = useI18n()

  return (
    <label className="inline-flex h-9 flex-shrink-0 items-center gap-2 text-sm text-neutral-700 dark:text-neutral-200">
      <span className="hidden font-medium sm:inline">{t('sortBy')}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="ui-select"
        aria-label={t('sortBy')}
      >
        <option value="relevance">{t('relevance')}</option>
        <option value="discovery">{t('discovery')}</option>
        <option value="date">{t('date')}</option>
        <option value="title">{t('title')}</option>
      </select>
    </label>
  )
}
