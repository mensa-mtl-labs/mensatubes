import { useI18n } from '../i18n/I18nProvider'

type Props = {
  categories: string[]
  value: string
  onChange: (value: string) => void
}

export function CategoryChips({ categories, value, onChange }: Props) {
  const { t, tCategory } = useI18n()

  function labelFor(category: string) {
    if (category === 'all') return t('all')
    return tCategory(category)
  }

  return (
    <div className="flex h-10 items-center gap-5 sm:gap-6">
      {categories.map((c) => {
        const active = value === c
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c)}
            className={active ? 'ui-chip-active' : 'ui-chip-inactive'}
          >
            {labelFor(c)}
          </button>
        )
      })}
    </div>
  )
}
