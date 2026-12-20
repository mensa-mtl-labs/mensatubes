import { Link } from '@tanstack/react-router'
import {
  GlobeEuropeAfricaIcon, HomeIcon, MagnifyingGlassIcon, TvIcon,
} from '@heroicons/react/24/outline'
import { useI18n } from '../i18n/I18nProvider'

export function MobileNavigation({ onChannels }: { onChannels: () => void }) {
  const { t } = useI18n()
  return (
    <nav className="ui-mobile-nav lg:hidden" aria-label={t('appName')}>
      <Link to="/" activeOptions={{ exact: true, includeSearch: false }}>
        <HomeIcon aria-hidden />{t('home')}
      </Link>
      <Link to="/results" search={{}} activeOptions={{ includeSearch: false }}>
        <MagnifyingGlassIcon aria-hidden />{t('searchNav')}
      </Link>
      <Link to="/world" activeOptions={{ includeSearch: false }}>
        <GlobeEuropeAfricaIcon aria-hidden />{t('worldNav')}
      </Link>
      <button type="button" onClick={onChannels}>
        <TvIcon aria-hidden />{t('channels')}
      </button>
    </nav>
  )
}
