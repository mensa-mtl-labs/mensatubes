import { useNavigate } from '@tanstack/react-router'
import { SearchBar } from './SearchBar'
import { channelSearch } from '../data/channelProfile'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { AdjustmentsHorizontalIcon } from '@heroicons/react/24/solid'
import { videos } from '../data/videos'
import { newDiscoverySeed } from '../data/discovery'
import { useVideoSearch } from '../services/search'
import {
  buildVideoSearch,
  searchToCategory,
  searchToFilters,
  searchToTags,
  serializeTagParam,
  type VideoSearchParams,
} from '../data/videoSearchParams'
import { VideoCard } from './VideoCard'
import { VideoListItem } from './VideoListItem'
import { CategoryChips } from './CategoryChips'
import { FilterPanel } from './FilterPanel'
import { ResultsViewToggle, type ResultsViewMode } from './ResultsViewToggle'
import { ActiveFilterChips } from './ActiveFilterChips'
import { SortSelect } from './SortSelect'
import { FacetFilter } from './FacetFilter'
import { MobileFilters } from './MobileFilters'
import { ShuffleButton } from './ShuffleButton'
import { languageNames } from '../i18n/locales'
import { useCountryName } from '../i18n/useCountryName'
import { buildRegions } from '../data/world'
import { channelSlug } from '../data/channelSlug'
import { Breadcrumbs } from './Breadcrumbs'
import { EmptyState } from './EmptyState'
import {
  ResultsGridSkeleton,
  ResultsListSkeleton,
} from './Skeleton'
import { useI18n } from '../i18n/I18nProvider'
import { getCategoryKey } from '../i18n/categories'

const VIEW_MODE_KEY = 'resultsViewMode'

type Props = {
  search: VideoSearchParams
  navigate: (options: { search: VideoSearchParams, replace?: boolean, resetScroll?: boolean }) => void
  channel?: string
}

export function CatalogResults({ search, navigate, channel }: Props) {
  const goTo = useNavigate()
  const scoped = channel ? channelSearch(channel, search) : search
  const { t, tTag, lang } = useI18n()
  const countryName = useCountryName()
  const q = search.q ?? ''
  const tags = searchToTags(search)
  const category = searchToCategory(search)
  const filters = searchToFilters(search)
  const sources = useMemo(() => {
    const regions = buildRegions(videos)
    const countries = regions.map(region => ({ id: region.code, code: region.code.length === 2 ? region.code : undefined, label: countryName(region.code) }))
    const channels = regions.flatMap(region => region.channels.map(name => ({
      id: channelSlug(name), label: name, code: region.code, avatar: true,
    })))
    const byName = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, lang)
    const languages = [...new Set(videos.map(v => v.language))].map(id => ({
      id, code: id, label: languageNames[id] ?? id,
    }))
    const tags = [...new Set(videos.flatMap(v => v.tags ?? []))].filter(Boolean).map(id => ({ id, label: tTag(id) }))
    return {
      countries: countries.sort(byName), channels: channels.sort(byName),
      languages: languages.sort(byName), tags: tags.sort(byName),
    }
  }, [countryName, lang, tTag])

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [preferredView, setViewMode] = useState<ResultsViewMode>(channel ? 'grid' : 'list')
  const viewMode = search.view ?? preferredView
  const [isPending, startTransition] = useTransition()
  const needsSeed = filters.sortBy === 'discovery' && !search.seed
  const results = useVideoSearch(scoped, undefined, !needsSeed)
  const filtered = results.data?.videos ?? []

  useEffect(() => {
    if (!needsSeed) return
    // Replace the initial entry so Back and shared links restore this exact mix.
    const seed = newDiscoverySeed()
    navigate({ search: { ...search, seed }, replace: true, resetScroll: false })
  }, [needsSeed, navigate, search])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEW_MODE_KEY)
      if (stored === 'list' || stored === 'grid') setViewMode(stored)
    } catch {}
  }, [])

  function handleViewMode(mode: ResultsViewMode) {
    setViewMode(mode)
    if (search.view) {
      navigate({ search: { ...search, view: mode }, replace: true, resetScroll: false })
    }
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode)
    } catch {}
  }

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const v of videos) {
      for (const c of v.categories) set.add(c)
    }
    return ['all', ...Array.from(set)]
  }, [])

  const categoryLabel =
    category !== 'all'
      ? (() => {
          const key = getCategoryKey(category)
          return key ? t(key) : category
        })()
      : null

  const tagLabels = tags.map((id) => tTag(id))
  const tagLabelJoined =
    tagLabels.length === 0
      ? null
      : tagLabels.length === 1
        ? tagLabels[0]!
        : tagLabels.join(' · ')

  const heading = (() => {
    const parts: string[] = []
    if (q) parts.push(`« ${q} »`)
    if (tagLabelJoined) parts.push(tagLabelJoined)
    if (categoryLabel) parts.push(categoryLabel)
    if (parts.length === 0) return t('allResults')
    if (q || tagLabelJoined) return `${t('resultsFor')} ${parts.join(' · ')}`
    return `${t('categoryLabel')} ${categoryLabel}`
  })()

  const activeCount = [
    tags.length > 0,
    filters.uploadDate !== 'any',
    filters.duration !== 'any',
    filters.platform !== 'any',
    filters.languages.length > 0,
    filters.countries.length > 0,
    filters.channels.length > 0,
  ].filter(Boolean).length

  function updateSearch(changes: Parameters<typeof buildVideoSearch>[0]) {
    startTransition(() => {
      navigate({ search: buildVideoSearch({ base: search, ...changes }) })
    })
  }

  function setTags(nextTags: string[]) {
    updateSearch({ tags: nextTags })
  }

  function setCategory(nextCategory: string) {
    updateSearch({ category: nextCategory })
  }

  function setFilters(nextFilters: typeof filters) {
    updateSearch({ filters: nextFilters })
  }

  function clearAll() {
    updateSearch({ base: { seed: search.seed, view: search.view } })
  }

  function resetFilters() {
    updateSearch({ base: { q, category, seed: search.seed, view: search.view } })
  }

  const showSkeleton = results.isPending || isPending

  const countLabel = t(filtered.length === 1 ? 'oneVideo' : 'videosCount').replace('{n}', String(filtered.length))

  function facets(inline: boolean) {
    return (
      <>
        {!channel && <FacetFilter inline={inline} label={t('countries')} options={sources.countries}
          counts={results.data?.countries} selected={filters.countries}
          onChange={countries => setFilters({ ...filters, countries })} />}
        {!channel && <FacetFilter inline={inline} label={t('channels')} options={sources.channels}
          counts={results.data?.channels} selected={filters.channels}
          onChange={channels => setFilters({ ...filters, channels })} />}
        <FacetFilter inline={inline} alignRight={!channel} label={t('tagsFilter')} options={sources.tags}
          counts={results.data?.tags} selected={tags} onChange={setTags} />
        <FacetFilter inline={inline} alignRight={!channel} label={t('videoLanguages')} options={sources.languages}
          counts={results.data?.languages} selected={filters.languages}
          onChange={languages => setFilters({ ...filters, languages })} />
      </>
    )
  }

  const recoveryLabels = {
    lang: t('videoLanguages'), tag: t('tagsFilter'), country: t('countries'), channel: t('channels'),
    duration: t('duration'), platform: t('platform'), uploadDate: t('uploadDate'),
    category: t('categoryChip'), q: t('searchNav'),
  }
  const emptyActions = [
    ...(results.data?.recoveries ?? []).filter(({ key }) => !channel || key !== 'channel').map(({ key, count }) => ({
      kind: 'button' as const,
      label: t('removeFilter') + ' · ' + recoveryLabels[key] + ' (' + count + ')',
      onClick: () => startTransition(() => {
        navigate({ search: key === 'q' ? buildVideoSearch({ base: search, q: '' }) : { ...search, [key]: undefined } })
      }),
    })),
    ...(category !== 'all' ||
    q ||
    activeCount > 0 ||
    search.sortBy
      ? [
          {
            kind: 'button' as const,
            label: t('clearAllFilters'),
            onClick: clearAll,
          },
        ]
      : []),
    {
      kind: 'link' as const,
      label: t('browseHome'),
      to: '/',
    },
  ]

  return (
    <>
      <div className="ui-toolbar max-lg:static">
        <div className="ui-container relative flex h-auto flex-wrap items-center gap-x-2 gap-y-2 py-2">
          {channel && (
            <div className="w-full min-w-0 lg:w-auto lg:flex-1 lg:max-w-sm">
              <SearchBar
                placeholder={t('channelSearch')}
                value={q}
                filters={scoped}
                onSubmit={q => updateSearch({ q })}
                onVideo={videoId => goTo({ to: '/video/$videoId', params: { videoId } })}
              />
            </div>
          )}
          <MobileFilters active={activeCount} count={results.isSuccess ? countLabel : '…'}
            onReset={resetFilters}>
            <div className="px-4">{facets(true)}</div>
            <FilterPanel available={results.data?.available} open value={filters} onChange={setFilters} />
          </MobileFilters>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className={'max-lg:hidden ' + (filtersOpen ? 'ui-btn-ghost-active' : 'ui-btn-ghost')}
            aria-expanded={filtersOpen}
            aria-label={t('filters')}
          >
            <AdjustmentsHorizontalIcon className="h-4 w-4 flex-shrink-0" aria-hidden />
            <span>{t('filters')}</span>
            {activeCount > 0 && (
              <span className="ui-badge-brand">{activeCount}</span>
            )}
          </button>

          <div className="order-last flex w-full items-center gap-2">
            <div className="ui-scrollbar-hide flex-1 overflow-x-auto">
              <CategoryChips
                categories={categories.filter(c => c === 'all' || results.data?.available?.categories.includes(c))}
                value={category}
                onChange={setCategory}
              />
            </div>
            {!showSkeleton && filtered.length > 1 && <ShuffleButton onClick={() => {
              updateSearch({ seed: newDiscoverySeed(filtered), filters: { sortBy: 'discovery' } })
            }} />}
          </div>

          <div className="hidden lg:contents">
            {facets(false)}
            <SortSelect
              value={filters.sortBy}
              onChange={(sortBy) => setFilters({ ...filters, sortBy })}
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ResultsViewToggle value={viewMode} onChange={handleViewMode} />
          </div>
        </div>

        <div className="ui-container">
          <ActiveFilterChips
            sources={sources}
            q={q}
            tags={tags}
            category={category}
            filters={filters}
            onClearQ={() => updateSearch({ q: '' })}
            onClearTag={(tagId) =>
              setTags(tags.filter((id) => id !== tagId))
            }
            onClearCategory={() => setCategory('all')}
            onChangeFilters={setFilters}
            onClearAll={clearAll}
          />
        </div>

        <div className="hidden lg:block">
          <FilterPanel available={results.data?.available} open={filtersOpen} value={filters} onChange={setFilters} onReset={resetFilters} />
        </div>
      </div>

      <div className={channel ? 'ui-container pt-3 pb-6' : 'ui-container py-6'}>
        {!channel && <Breadcrumbs
          items={[
            { label: t('home'), to: '/' },
            ...(categoryLabel
              ? [
                  {
                    label: categoryLabel,
                    to: '/results',
                    search: { category },
                  },
                ]
              : []),
            // Intermediate tags crumb only when free-text is also active.
            ...(tagLabelJoined && q
              ? [
                  {
                    label: tagLabelJoined,
                    to: '/results',
                    search: { tag: serializeTagParam(tags) },
                  },
                ]
              : []),
            {
              label: q
                ? `${t('resultsFor')} « ${q} »`
                : (tagLabelJoined ?? t('searchNav')),
            },
          ]}
        />}

        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          {channel ? <h2 className="text-xl font-semibold">{heading}</h2> : <h1 className="ui-heading">{heading}</h1>}
          <p role="status" className="ui-muted m-0 font-medium">{results.isSuccess && countLabel}</p>
        </div>

        {showSkeleton ? (
          viewMode === 'grid' ? (
            <ResultsGridSkeleton />
          ) : (
            <ResultsListSkeleton />
          )
        ) : results.isError ? (
          <div role="alert">
            <p>{t('searchError')}</p>
            <button type="button" className="ui-btn-ghost" onClick={() => results.refetch()}>
              {t('searchAction')}
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title={t('noVideos')}
            description={t('emptyHint')}
            actions={emptyActions}
          />
        ) : viewMode === 'grid' ? (
          <div className="ui-video-grid">
            {filtered.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {filtered.map((video) => (
              <VideoListItem key={video.id} video={video} channel={channel} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
