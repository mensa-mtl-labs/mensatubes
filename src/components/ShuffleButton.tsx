import { useI18n } from '../i18n/I18nProvider'

export function ShuffleButton({ explore, onClick }: { explore?: boolean, onClick: () => void }) {
  const { t } = useI18n()
  const label = t(explore ? 'exploreCatalog' : 'shuffle')
  return (
    <button type="button" className="ui-btn-ghost" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
        <path d="M3 6h2c5 0 7 12 12 12h4m-3-3 3 3-3 3M3 18h2c2 0 3-2 5-4m4-6c1-1 2-2 3-2h4m-3-3 3 3-3 3" />
      </svg>
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}
