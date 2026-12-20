import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid'
import { WorldMap } from '../components/WorldMap'
import { ChannelAvatar } from '../components/ChannelAvatar'
import { VideoCard } from '../components/VideoCard'
import { buildRegions, type Region } from '../data/world'
import { channelSlug } from '../data/channels'
import { videos } from '../data/videos'
import { useCountryName } from '../i18n/useCountryName'
import { useI18n } from '../i18n/I18nProvider'

const regions = buildRegions(videos)
const continents = ['world', 'americas', 'europe', 'asia'] as const
const totalChannels = regions.reduce((total, region) => total + region.channels.length, 0)
const countryCount = regions.filter(region => region.iso).length

export const Route = createFileRoute('/world')({
  validateSearch: (search: Record<string, unknown>): { country?: string, area?: string } => ({
    country: regions.find(region => region.code === search.country)?.code,
    area: continents.find(code => code === search.area),
  }),
  component: WorldPage,
})

function WorldPage() {
  const { t, lang } = useI18n()
  const { country, area } = Route.useSearch()
  const navigate = Route.useNavigate()
  const selected = regions.find(region => region.code === country)
  const continent = selected?.continent || area || 'world'
  const countryName = useCountryName()
  const label = (region: Region) => countryName(region.code)
  const visible = regions.filter(r => continent === 'world' || r.continent === continent)
    .sort((a, b) => Number(!!b.iso) - Number(!!a.iso) || label(a).localeCompare(label(b), lang))
  const count = (n: number) => t(n === 1 ? 'oneVideo' : 'videosCount').replace('{n}', String(n))

  function show(region?: Region, areaCode = area) {
    navigate({
      search: { country: region?.code, area: areaCode === 'world' ? undefined : areaCode },
      resetScroll: false,
    })
  }

  return (
    <main className="ui-page">
      <div className="ui-container py-6 sm:py-8">
        <h1 className="ui-heading">{t('worldTitle')}</h1>
        <p className="ui-muted mt-2">
          {countryCount} {t('countries')} · {totalChannels} {t('channels')} · {count(videos.length)}
        </p>
        <div className="world-layout mt-6">
          <div className="world-atlas">
            <div className="flex flex-wrap gap-0.5 p-2 sm:p-3">
              {continents.map(code => (
                <button key={code} type="button" aria-pressed={continent === code}
                  className="world-tab" onClick={() => show(undefined, code)}>
                  {t(code === 'world' ? 'worldNav' : code)}
                </button>
              ))}
            </div>
            <WorldMap regions={visible} selected={selected} continent={continent}
              label={label} onSelect={show} />
            <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-brand" />
                {selected ? label(selected) : t('countries')}
              </span>
              <span className="opacity-75">Natural Earth</span>
            </div>
          </div>
          <div className="world-directory" key={country ?? continent}>
            {selected ? (
              <>
                <button type="button" className="ui-link-strong min-h-11 text-sm" onClick={() => show()}>
                  <ArrowLeftIcon className="size-4" aria-hidden />{t('countries')}
                </button>
                <h2 className="ui-row-title my-2 text-xl" aria-live="polite">
                  {label(selected)}
                </h2>
                {selected.channels.map(channel => (
                  <Link key={channel} to="/channel/$channelSlug" params={{ channelSlug: channelSlug(channel) }}
                    className="world-item">
                    <ChannelAvatar channel={channel} size="sm" />
                    <span>{channel}</span>
                    <span className="ui-badge-count">
                      {selected.videos.filter(video => video.channel === channel).length}
                    </span>
                    <ChevronRightIcon className="size-4 shrink-0" aria-hidden />
                  </Link>
                ))}
              </>
            ) : (
              <>
                <h2 className="ui-section-label">{t('countries')}</h2>
                {visible.map(region => (
                  <button type="button" key={region.code} className="world-item" onClick={() => show(region)}>
                    <span>{label(region)}</span>
                    <span className="ui-badge-count" aria-label={count(region.videos.length)}>
                      {region.videos.length}
                    </span>
                    <ChevronRightIcon className="size-4" aria-hidden />
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
        {selected && (
          <section className="mt-8">
            <h2 className="ui-row-title mb-4 text-xl">{label(selected)} · {count(selected.videos.length)}</h2>
            <div className="ui-video-grid">
              {selected.videos.map(video => <VideoCard key={video.id} video={video} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
