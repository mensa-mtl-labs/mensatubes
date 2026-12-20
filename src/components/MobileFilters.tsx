import { useEffect, useRef, type ReactNode } from 'react'
import { AdjustmentsHorizontalIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { useI18n } from '../i18n/I18nProvider'

type Props = {
  children: ReactNode
  count: string
  active: number
  onReset: () => void
}

export function MobileFilters({ children, count, active, onReset }: Props) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 64rem)')
    const close = () => dialog.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  return (
    <>
      <button type="button" className="ui-btn-ghost lg:hidden" aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <AdjustmentsHorizontalIcon className="size-4" aria-hidden />
        <span>{t('filters')}</span>
        {active > 0 && <span className="ui-badge-brand">{active}</span>}
      </button>
      <dialog ref={dialog} aria-label={t('filters')}
        className="m-auto mb-0 max-h-[94dvh] w-full max-w-2xl overflow-hidden rounded-t-2xl bg-surface text-[var(--foreground)] backdrop:bg-black/50 open:flex open:flex-col">
        <header className="flex items-center justify-between border-b border-neutral-300/40 px-4 py-2">
          <h2 className="text-lg font-semibold">{t('filters')}</h2>
          <button type="button" className="ui-icon-btn" onClick={() => dialog.current?.close()} aria-label={t('closeMenu')}>
            <XMarkIcon className="size-5" aria-hidden />
          </button>
        </header>
        <div className="overflow-y-auto overscroll-contain">{children}</div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-300/40 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" className="ui-link-see-more" onClick={onReset}>{t('reset')}</button>
          <button type="button" className="ui-btn-brand min-h-11" onClick={() => dialog.current?.close()}>
            {t('showResults')} <span aria-live="polite">· {count}</span>
          </button>
        </footer>
      </dialog>
    </>
  )
}
