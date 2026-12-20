import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon, ClockIcon, FilmIcon, GlobeAltIcon, LanguageIcon } from '@heroicons/react/24/outline'
import { channelSlug, getChannelMeta } from '../data/channels'
import { channelProfile } from '../data/channelProfile'
import type { Video } from '../data/types'
import { useI18n } from '../i18n/I18nProvider'
import { languageNames } from '../i18n/locales'
import { useCountryName } from '../i18n/useCountryName'
import { ChannelAvatar } from './ChannelAvatar'
import { Breadcrumbs } from './Breadcrumbs'

function ChannelArtwork({ name }: { name: string }) {
  const turn = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 70
  return (
    <svg aria-hidden viewBox="0 0 360 260" className="pointer-events-none absolute -right-14 top-1/2 h-72 -translate-y-1/2 opacity-20 sm:opacity-50 lg:right-0 lg:opacity-90">
      <g transform={`translate(205 128) rotate(${turn - 35})`} fill="none">
        <circle r="111" fill="#263a56" stroke="#7186a4" />
        {Array.from({ length: 8 }, (_, i) =>
          <ellipse key={i} rx={i * 13 + 5} ry="111" stroke="#90a6c4" opacity=".57" />)}
        {[-85, -55, -22, 14, 48, 80].map(y =>
          <ellipse key={y} cy={y} rx={Math.sqrt(111 ** 2 - y ** 2)} ry="12" stroke="#90a6c4" opacity=".55" />)}
        <ellipse rx="176" ry="48" transform="rotate(-22)" stroke="var(--brand)" strokeWidth="2" />
        <circle cx="163" cy="-66" r="6" fill="var(--brand)" />
        <circle cx="-108" cy="3" r="5" fill="var(--brand)" />
      </g>
    </svg>
  )
}

function durationLabel(seconds: number, lang: string) {
  const unit = (value: number, unit: string) =>
    new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'short' }).format(value)
  if (seconds < 60) return unit(seconds, 'second')
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  return [hours && unit(hours, 'hour'), minutes && unit(minutes, 'minute')].filter(Boolean).join(' ')
}

export function ChannelHeader({ channel, videos }: { channel: string, videos: Video[] }) {
  const { t, tTag, tCategory, lang } = useI18n()
  const countryName = useCountryName()
  const meta = getChannelMeta(channel)
  const profile = channelProfile(channel, videos)
  const { country, missing, seconds, languages, topics } = profile
  const known = videos.length - missing
  const links = [
    { href: profile.website, label: t('officialSite') },
    { href: meta?.youtubeUrl, label: t('youtube') },
  ]
  return (
    <div className="ui-container pt-3 pb-2 sm:pt-4">
      <Breadcrumbs className="hidden sm:block" items={[
        { label: t('home'), to: '/' },
        { label: t('worldTitle'), to: '/world' },
        { label: channel },
      ]} />
      <section className="relative isolate overflow-hidden rounded-2xl bg-[#182942] p-4 text-white sm:p-6">
        <ChannelArtwork name={channel} />
        <div className="relative sm:pr-36 lg:pr-72">
          <div className="flex items-center gap-4">
            <ChannelAvatar channel={channel} size="lg" className="ring-2 ring-white/80 sm:size-20" />
            <div className="min-w-0">
              {country !== 'other' && (
                <Link to="/world" search={{ country }} className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300 hover:underline">
                  <GlobeAltIcon className="size-4" aria-hidden />{countryName(country)}
                </Link>
              )}
              <h1 className="m-0 text-2xl leading-tight font-semibold tracking-tight wrap-anywhere sm:text-3xl">{channel}</h1>
            </div>
          </div>
          {profile.description && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-100">
              {t(profile.description).replace('{name}', channel)}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-2">
              <FilmIcon className="size-5 text-amber-300" aria-hidden />
              {t(videos.length === 1 ? 'oneVideo' : 'videosCount').replace('{n}', String(videos.length))}
            </span>
            <span className="inline-flex items-center gap-2">
              <ClockIcon className="size-5 text-amber-300" aria-hidden />
              {known ? durationLabel(seconds, lang) : t('unknownDuration')}
            </span>
            <span className="inline-flex items-center gap-2">
              <LanguageIcon className="size-5 shrink-0 text-amber-300" aria-hidden />
              {languages.map(code => languageNames[code] ?? code).join(' · ')}
            </span>
          </div>
          {missing > 0 && known > 0 && <p className="mt-2 text-xs text-neutral-300">
            {t('partialDuration').replace('{n}', String(known)).replace('{total}', String(videos.length))}
          </p>}
          {links.some(link => link.href) && <div className="mt-4 flex flex-wrap gap-2">
            {links.map(({ href, label }) => href && (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/30 bg-white/5 px-3 text-sm font-medium hover:bg-white/15 focus-visible:outline-brand">
                {label}<ArrowUpRightIcon className="size-4" aria-hidden />
              </a>
            ))}
          </div>}
        </div>
      </section>
      {topics.length > 0 && <nav aria-label={t('channelTopics')}
        className="ui-muted flex items-center gap-3 overflow-x-auto pt-2 whitespace-nowrap [scrollbar-width:thin]">
        <strong className="font-semibold text-neutral-800 dark:text-neutral-100">{t('channelTopics')}</strong>
        {topics.map(id => (
          <Link key={id} to="/channel/$channelSlug" params={{ channelSlug: channelSlug(channel) }}
            search={prev => ({ seed: prev.seed, view: prev.view, [profile.topicType]: id })}
            className="py-2 underline decoration-neutral-400/60 underline-offset-4 hover:decoration-brand">
            {profile.topicType === 'tag' ? tTag(id) : tCategory(id)}
          </Link>
        ))}
      </nav>}
    </div>
  )
}
