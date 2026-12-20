import {
  ListBulletIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/solid'
import { useI18n } from '../i18n/I18nProvider'

export type ResultsViewMode = 'grid' | 'list'

type Props = {
  value: ResultsViewMode
  onChange: (mode: ResultsViewMode) => void
}

export function ResultsViewToggle({ value, onChange }: Props) {
  const { t } = useI18n()

  return (
    <div className="ui-segmented" role="group" aria-label={t('displayMode')}>
      <button
        type="button"
        onClick={() => onChange('grid')}
        className={
          'ui-segmented-btn ' +
          (value === 'grid'
            ? 'ui-segmented-btn-active'
            : 'ui-segmented-btn-inactive')
        }
        aria-label={t('gridView')}
        aria-pressed={value === 'grid'}
        title={t('gridView')}
      >
        <Squares2X2Icon className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => onChange('list')}
        className={
          'ui-segmented-btn ' +
          (value === 'list'
            ? 'ui-segmented-btn-active'
            : 'ui-segmented-btn-inactive')
        }
        aria-label={t('detailedView')}
        aria-pressed={value === 'list'}
        title={t('detailedView')}
      >
        <ListBulletIcon className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}
