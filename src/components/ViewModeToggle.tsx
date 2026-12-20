import {
  ListBulletIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/solid'

export type ViewMode = 'grid' | 'rows'

type Props = {
  value: ViewMode
  onChange: (mode: ViewMode) => void
}

export function ViewModeToggle({ value, onChange }: Props) {
  return (
    <div
      className="ui-segmented ml-auto"
      role="group"
      aria-label="Display mode"
    >
      <button
        type="button"
        onClick={() => onChange('grid')}
        className={
          'ui-segmented-btn ' +
          (value === 'grid'
            ? 'ui-segmented-btn-active'
            : 'ui-segmented-btn-inactive')
        }
        aria-label="Vue grille"
        aria-pressed={value === 'grid'}
        title="Vue grille"
      >
        <Squares2X2Icon className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => onChange('rows')}
        className={
          'ui-segmented-btn ' +
          (value === 'rows'
            ? 'ui-segmented-btn-active'
            : 'ui-segmented-btn-inactive')
        }
        aria-label="Vue par categories"
        aria-pressed={value === 'rows'}
        title="Vue par categories"
      >
        <ListBulletIcon className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}
