import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Bars3Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  HomeIcon,
  GlobeEuropeAfricaIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/solid'
import { BrandMark } from './BrandMark'
import { useI18n } from '../i18n/I18nProvider'
import { listChannels } from '../data/channels'
import { ChannelAvatar } from './ChannelAvatar'

type Props = {
  open: boolean
  onClose: () => void
}

const CHANNELS_PREVIEW = 8

export function Sidebar({ open, onClose }: Props) {
  const { t } = useI18n()
  const channels = listChannels()
  const [channelsExpanded, setChannelsExpanded] = useState(false)

  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open || window.innerWidth >= 1024) return
    closeButton.current?.focus()
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('keydown', escape)
    }
  }, [open, onClose])

  const hasMoreChannels = channels.length > CHANNELS_PREVIEW
  const visibleChannels =
    channelsExpanded || !hasMoreChannels
      ? channels
      : channels.slice(0, CHANNELS_PREVIEW)

  function closeIfMobile() {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) onClose()
  }

  return (
    <>
      <div
        className={
          'ui-sidebar-overlay ' +
          (open ? 'opacity-100' : 'pointer-events-none opacity-0')
        }
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        inert={!open}
        className={
          'ui-sidebar ' + (open ? 'translate-x-0' : '-translate-x-full')
        }
        aria-label={t('openMenu')}
      >
        <div className="ui-sidebar-mobile-bar">
          <button
            type="button"
            ref={closeButton}
            onClick={onClose}
            className="ui-icon-btn"
            aria-label={t('closeMenu')}
          >
            <Bars3Icon className="h-6 w-6" aria-hidden />
          </button>
          <Link to="/" onClick={closeIfMobile} className="ui-logo">
            <BrandMark />
            <span className="ui-logo-text">{t('appName')}</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <ul className="space-y-1">
            <li>
              <Link
                to="/"
                onClick={closeIfMobile}
                activeOptions={{ exact: true, includeSearch: false }}
                className="ui-nav-item"
                activeProps={{ className: 'ui-nav-item-active' }}
                inactiveProps={{ className: 'ui-nav-item-inactive' }}
              >
                <HomeIcon className="h-5 w-5 flex-shrink-0" aria-hidden />
                {t('home')}
              </Link>
            </li>
            <li>
              <Link
                to="/results"
                search={{}}
                onClick={closeIfMobile}
                activeOptions={{ includeSearch: false }}
                className="ui-nav-item"
                activeProps={{ className: 'ui-nav-item-active' }}
                inactiveProps={{ className: 'ui-nav-item-inactive' }}
              >
                <MagnifyingGlassIcon
                  className="h-5 w-5 flex-shrink-0"
                  aria-hidden
                />
                {t('searchNav')}
              </Link>
            </li>
            <li>
              <Link
                to="/world"
                onClick={closeIfMobile}
                activeOptions={{ includeSearch: false }}
                className="ui-nav-item"
                activeProps={{ className: 'ui-nav-item-active' }}
                inactiveProps={{ className: 'ui-nav-item-inactive' }}
              >
                <GlobeEuropeAfricaIcon className="size-5 shrink-0" aria-hidden />
                {t('worldTitle')}
              </Link>
            </li>
          </ul>

          <div className="ui-divider" />
          <p className="ui-section-label flex items-center justify-between">
            {t('channels')} <span className="tabular-nums">{channels.length}</span>
          </p>
          <ul className="space-y-1">
            {visibleChannels.map((ch) => (
              <li key={ch.slug}>
                <Link
                  to="/channel/$channelSlug"
                  params={{ channelSlug: ch.slug }}
                  title={ch.name}
                  onClick={closeIfMobile}
                  className="ui-nav-item"
                  activeProps={{ className: 'ui-nav-item-active' }}
                  inactiveProps={{ className: 'ui-nav-item-inactive' }}
                >
                  <ChannelAvatar channel={ch.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate">{ch.name}</span>
                  <span
                    className="ui-badge-count"
                    aria-label={t(ch.count === 1 ? 'oneVideo' : 'videosCount').replace('{n}', String(ch.count))}
                  >
                    {ch.count}
                  </span>
                </Link>
              </li>
            ))}
            {hasMoreChannels && (
              <li>
                <button
                  type="button"
                  onClick={() => setChannelsExpanded((v) => !v)}
                  className="ui-nav-item ui-nav-item-inactive w-full"
                  aria-expanded={channelsExpanded}
                >
                  {channelsExpanded ? (
                    <ChevronUpIcon
                      className="h-5 w-5 flex-shrink-0"
                      aria-hidden
                    />
                  ) : (
                    <ChevronDownIcon
                      className="h-5 w-5 flex-shrink-0"
                      aria-hidden
                    />
                  )}
                  <span>
                    {channelsExpanded
                      ? t('showLessChannels')
                      : t('showMoreChannels')}
                  </span>
                </button>
              </li>
            )}
          </ul>

          <div className="ui-divider" />
          <p className="ui-section-label">{t('membersArea')}</p>
          <p className="px-3 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            {t('membersAreaHint')}
          </p>
        </nav>
      </aside>
    </>
  )
}
