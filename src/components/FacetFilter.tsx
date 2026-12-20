import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { useI18n } from '../i18n/I18nProvider'
import { ChannelAvatar } from './ChannelAvatar'
import { FilterCount } from './FilterCount'
import { filterChoices, type FilterOption } from '../data/filterChoices'

type Props = {
  label: string
  options: FilterOption[]
  inline?: boolean
  alignRight?: boolean
  counts: Record<string, number> | undefined
  selected: string[]
  onChange: (ids: string[]) => void
}

export function FacetFilter({ label, options, counts, selected, onChange, inline, alignRight }: Props) {
  const { t } = useI18n()
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [byCount, setByCount] = useState(false)

  useEffect(() => {
    if (!open || inline) return
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open, inline])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  // Keep the reset action reachable if an active filter no longer has matches.
  if (!selected.length && counts && !Object.keys(counts).length) {
    return null
  }
  const choices = open ? filterChoices(options, counts, { query, byCount }) : []

  return (
    <div
      className={inline ? 'border-b border-neutral-300/40' : 'relative'}
      ref={root}
      onBlur={event => {
        if (!inline && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className={inline ? 'flex min-h-12 w-full items-center gap-2 px-1 text-sm font-semibold' :
          open ? 'ui-btn-ghost-active' : 'ui-btn-ghost'}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          setQuery('')
          setOpen(!open)
        }}
      >
        {label}
        {selected.length > 0 && <span className="ui-badge-brand">{selected.length}</span>}
        <ChevronDownIcon className="ml-auto size-4 transition-transform" style={{ transform: open ? 'rotate(180deg)' : undefined }} aria-hidden />
      </button>
      {open && (
        <div id={id} role="group" aria-label={label}
          className={inline ? 'pb-3' : 'ui-menu w-80 p-2 ' + (alignRight ? 'right-0' : 'left-0 right-auto')}>
          <div className="flex items-center gap-1">
            <input
              type="search"
              aria-label={t('searchPlaceholder') + ' · ' + label}
              placeholder={t('searchPlaceholder') + ' · ' + label}
              className="min-w-0 flex-1 rounded-lg bg-surface-subtle px-3 py-2 text-base focus-visible:outline-brand md:text-sm"
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
            {!inline && <button type="button" className="ui-icon-btn" onClick={close} aria-label={t('closeMenu')}>
              <XMarkIcon className="size-5" aria-hidden />
            </button>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1 px-1 py-1 text-xs">
            <span className="ui-muted">{t('sortBy')}</span>
            <select className="min-h-9 rounded-lg bg-surface-subtle px-2" aria-label={t('sortBy') + ' · ' + label}
              value={byCount ? 'count' : 'name'} onChange={event => setByCount(event.target.value === 'count')}>
              <option value="name">A – Z</option>
              <option value="count">{t('mostVideos')}</option>
            </select>
          </div>
          <div key={query + byCount} className="max-h-[min(18rem,36dvh)] overflow-y-auto lg:overscroll-contain">
            {counts && !choices.length && <p className="ui-muted p-3 text-center">{t('noOptions')}</p>}
            {choices.map(option => {
              const checked = selected.includes(option.id)
              return (
                <label key={option.id} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm hover:bg-surface-muted has-checked:bg-brand/10">
                  <input
                    type="checkbox"
                    checked={checked}
                    className="size-4 shrink-0 accent-brand"
                    onChange={() => onChange(checked
                      ? selected.filter(value => value !== option.id)
                      : [...selected, option.id])}
                  />
                  {option.avatar && <ChannelAvatar channel={option.label} size="sm" />}
                  <span className="min-w-0 flex-1 wrap-anywhere">{option.label}</span>
                  {option.code && <span className="ui-muted text-xs">{option.code}</span>}
                  <FilterCount counts={counts} id={option.id} />
                </label>
              )
            })}
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-neutral-200 px-2 pt-2 text-xs dark:border-neutral-700">
            <span role="status">{label} · {counts ? choices.length : '…'}</span>
            <button type="button" onClick={() => onChange([])} disabled={!selected.length}
              className="py-1 font-medium hover:underline disabled:opacity-50">
              {t('reset')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
