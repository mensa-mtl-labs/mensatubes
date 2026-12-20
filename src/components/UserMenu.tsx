import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'

export function UserMenu() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ui-avatar-brand h-8 w-8 text-sm ui-focus focus:ring-offset-2"
        aria-label={t('accountMenu')}
        aria-expanded={open}
      >
        U
      </button>

      {open && (
        <div className="ui-menu w-64">
          <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3 dark:border-neutral-800">
            <span className="ui-avatar-brand h-10 w-10 text-sm">U</span>
            <div>
              <p className="m-0 text-sm font-semibold text-neutral-900 dark:text-white">
                {t('member')}
              </p>
              <p className="m-0 text-xs text-neutral-500">demo@mensa.local</p>
            </div>
          </div>

          <ul className="py-1 text-sm">
            <li>
              <button
                type="button"
                className="ui-menu-item"
                onClick={() => setOpen(false)}
              >
                {t('yourChannel')}
              </button>
            </li>
            <li>
              <button
                type="button"
                className="ui-menu-item"
                onClick={() => setOpen(false)}
              >
                {t('history')}
              </button>
            </li>
            <li>
              <button
                type="button"
                className="ui-menu-item"
                onClick={() => setOpen(false)}
              >
                {t('settings')}
              </button>
            </li>
            <li className="border-t border-neutral-100 dark:border-neutral-800">
              <button
                type="button"
                className="ui-menu-item"
                onClick={() => setOpen(false)}
              >
                {t('logout')}
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
