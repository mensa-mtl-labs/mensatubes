import { useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Bars3Icon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/solid'
import ThemeToggle from './ThemeToggle'
import { SearchBar } from './SearchBar'
import { UserMenu } from './UserMenu'
import { LanguageSwitcher } from './LanguageSwitcher'
import { BrandMark } from './BrandMark'
import { useI18n } from '../i18n/I18nProvider'
import {
  buildVideoSearch,
  type VideoSearchParams,
} from '../data/videoSearchParams'

type Props = {
  onMenuClick: () => void
  sidebarOpen?: boolean
}

export default function Header({ onMenuClick, sidebarOpen }: Props) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const search = useRouterState({
    select: (s) => s.location.search as VideoSearchParams,
  })
  const q = typeof search?.q === 'string' ? search.q : ''
  const searchValue = pathname.startsWith('/results') ? q : ''
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const searchProps = {
    value: searchValue,
    filters: pathname.startsWith('/results') ? search : {},
    onSubmit: submitSearch,
    onVideo: (videoId: string) => {
      navigate({ to: '/video/$videoId', params: { videoId } })
      setMobileSearchOpen(false)
    },
  }

  function submitSearch(value: string) {
    const onResults = pathname.startsWith('/results')
    navigate({
      to: '/results',
      search: buildVideoSearch({
        q: value,
        // Keep facets but let the new query determine the default ordering.
        base: onResults ? search : undefined,
      }),
    })
    setMobileSearchOpen(false)
  }

  return (
    <header className="ui-header">
      <nav className="flex h-14 w-full items-center gap-1 px-2 sm:gap-4 sm:px-4">
        <div className="flex w-auto flex-shrink-0 items-center gap-1 lg:w-64">
          <button
            type="button"
            onClick={onMenuClick}
            className="ui-icon-btn"
            aria-label={sidebarOpen ? t('closeMenu') : t('openMenu')}
            aria-expanded={sidebarOpen}
          >
            <Bars3Icon className="h-6 w-6" aria-hidden />
          </button>

          <Link to="/" className="ui-logo" aria-label={t('appName')}>
            <BrandMark />
            <span className="ui-logo-text hidden min-[390px]:inline max-sm:text-base">{t('appName')}</span>
          </Link>
        </div>

        <div className="mx-auto hidden w-full max-w-xl flex-1 justify-center px-1 sm:flex sm:px-2">
          <SearchBar {...searchProps} />
        </div>

        <div className="ml-auto flex flex-shrink-0 items-center gap-0 sm:ml-0 sm:gap-2">
          <button
            type="button"
            className="ui-icon-btn-lg sm:hidden"
            aria-label={t('searchAction')}
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((v) => !v)}
          >
            <MagnifyingGlassIcon className="h-5 w-5" aria-hidden />
          </button>
          <LanguageSwitcher />
          <ThemeToggle />
          <UserMenu />
        </div>
      </nav>

      {mobileSearchOpen && (
        <div className="border-t border-neutral-200 px-3 py-2 sm:hidden dark:border-neutral-800">
          <SearchBar {...searchProps} autoFocus />
        </div>
      )}
    </header>
  )
}
