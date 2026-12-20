import { useI18n } from '../i18n/I18nProvider'
import type { TranslationKey } from '../i18n/types'

import type { VideoFilters } from '../data/videoSearchParams'
import type { SearchResults } from '../services/search/types'

type Props = {
  available: SearchResults['available'] | undefined
  open: boolean
  onReset?: () => void
  value: VideoFilters
  onChange: (next: VideoFilters) => void
}

function FilterColumn({
  available,
  titleKey,
  options,
  value,
  onSelect,
}: {
  available?: string[]
  titleKey: TranslationKey
  options: { id: string; labelKey: TranslationKey }[]
  value: string
  onSelect: (id: string) => void
}) {
  const { t } = useI18n()
  const choices = titleKey === 'sortBy'
    ? options
    : options.filter(opt => opt.id === 'any' || available?.includes(opt.id))
  if (choices.length === 1 && value === 'any') return null
  return (
    <div className="min-w-0 flex-1">
      <p className="ui-section-label mb-3 border-b border-neutral-200 pb-2 !px-0 dark:border-neutral-700">
        {t(titleKey)}
      </p>
      <ul className="space-y-1">
        {choices.map((opt) => {
          const active = value === opt.id
          return (
            <li key={opt.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(opt.id)}
                className={
                  'ui-option ' +
                  (active ? 'ui-option-active' : 'ui-option-inactive')
                }
              >
                {t(opt.labelKey)}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function FilterPanel({ open, value, onChange, onReset, available }: Props) {
  const { t } = useI18n()
  if (!open) return null

  function patch(partial: Partial<VideoFilters>) {
    onChange({ ...value, ...partial })
  }

  return (
    <div className="w-full border-t border-neutral-200 bg-surface-subtle dark:border-neutral-800 dark:bg-neutral-900/40">
      <div className="ui-container py-4">
        {onReset && <div className="mb-3 flex items-center justify-between">
          <p className="ui-muted m-0 font-medium">{t('refineSearch')}</p>
          <button
            type="button"
            onClick={onReset}
            className="ui-link-see-more"
          >
            {t('reset')}
          </button>
        </div>}

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <FilterColumn
            titleKey="uploadDate"
            available={available?.uploadDate}
            value={value.uploadDate}
            onSelect={(id) => patch({ uploadDate: id })}
            options={[
              { id: 'any', labelKey: 'any' },
              { id: 'hour', labelKey: 'lastHour' },
              { id: 'today', labelKey: 'today' },
              { id: 'week', labelKey: 'thisWeek' },
              { id: 'month', labelKey: 'thisMonth' },
              { id: 'year', labelKey: 'thisYear' },
            ]}
          />
          <FilterColumn
            titleKey="duration"
            available={available?.duration}
            value={value.duration}
            onSelect={(id) => patch({ duration: id })}
            options={[
              { id: 'any', labelKey: 'any' },
              { id: 'short', labelKey: 'short' },
              { id: 'medium', labelKey: 'medium' },
              { id: 'long', labelKey: 'long' },
            ]}
          />
          <FilterColumn
            titleKey="platform"
            available={available?.platform}
            value={value.platform}
            onSelect={(id) => patch({ platform: id })}
            options={[
              { id: 'any', labelKey: 'any' },
              { id: 'youtube', labelKey: 'youtube' },
              { id: 'vimeo', labelKey: 'vimeo' },
              { id: 'other', labelKey: 'other' },
            ]}
          />
          <FilterColumn
            titleKey="sortBy"
            value={value.sortBy}
            onSelect={(id) => patch({ sortBy: id })}
            options={[
              { id: 'relevance', labelKey: 'relevance' },
              { id: 'discovery', labelKey: 'discovery' },
              { id: 'date', labelKey: 'date' },
              { id: 'title', labelKey: 'title' },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
