import { useI18n } from '../i18n/I18nProvider'

type Props = {
  counts: Record<string, number> | undefined
  id: string
}

export function FilterCount({ counts, id }: Props) {
  const { t } = useI18n()
  const count = counts && Object.hasOwn(counts, id) ? counts[id] : 0
  const description = t(count === 1 ? 'oneVideo' : 'videosCount').replace('{n}', String(count))
  return (
    <span className="min-w-8 shrink-0 rounded-md bg-surface-subtle px-1.5 py-0.5 text-center text-xs font-medium tabular-nums"
      title={counts ? description : undefined}>
      <span aria-hidden>{counts ? count : '…'}</span>
      {counts && <span className="sr-only">{description}</span>}
    </span>
  )
}
