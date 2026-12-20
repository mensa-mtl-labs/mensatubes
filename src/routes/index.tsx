import { createFileRoute } from '@tanstack/react-router'
import { useMemo } from 'react'
import { discover, diverseSelection, newDiscoverySeed } from '../data/discovery'
import { VideoCard } from '../components/VideoCard'
import { ShuffleButton } from '../components/ShuffleButton'
import { videos } from '../data/videos'
import {
  buildVideoSearch,
  searchToCategory,
  validateVideoSearch,
} from '../data/videoSearchParams'
import { CategoryChips } from '../components/CategoryChips'
import { CategoryRow } from '../components/CategoryRow'
import { VideoRow } from '../components/VideoRow'
import { EmptyState } from '../components/EmptyState'
import { useI18n } from '../i18n/I18nProvider'

export const Route = createFileRoute('/')({
  validateSearch: validateVideoSearch,
  component: HomePage,
})

function HomePage() {
  const { t, lang, tCategory } = useI18n()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const category = searchToCategory(search)

  const { local, recent, categories } = useMemo(() => discover(videos, lang), [lang])
  const selected = categories.get(category) ?? []
  const previews = useMemo(() => {
    const featured = new Set([...local, ...recent])
    return Array.from(categories, ([name, list]) => {
      const fresh = list.filter(video => !featured.has(video))
      const picks = diverseSelection(fresh.length >= 6 ? fresh : list, 12)
      for (const video of picks) featured.add(video)
      return { name, picks }
    })
  }, [categories, local, recent])

  function setCategory(nextCategory: string) {
    navigate({
      search: () =>
        buildVideoSearch({
          category: nextCategory,
        }),
    })
  }

  const showEditorial = category === 'all'
  return (
    <main className="ui-page">
      <div className="ui-toolbar">
        <div className="ui-container flex items-center gap-3 py-1.5">
          <div className="ui-scrollbar-hide flex-1 overflow-x-auto">
            <CategoryChips
              categories={['all', ...categories.keys()]}
              value={category}
              onChange={setCategory}
            />
          </div>
          <ShuffleButton explore onClick={() => navigate({
            to: '/results',
            search: { ...buildVideoSearch({ category, seed: newDiscoverySeed() }), view: 'grid' },
          })} />
        </div>
      </div>

      <div key={lang + category} className="ui-container pt-4 pb-10 sm:pt-5">
        {showEditorial ? (
          <>
            {/* Above-the-fold rows: no lazy skeleton */}
            <VideoRow
              title={t('clubPicks')}
              videos={local}
              seeMoreSearch={buildVideoSearch({
                filters: { languages: [lang] },
              })}
              lazy={false}
            />
            <VideoRow
              title={t('recent')}
              videos={recent}
              seeMoreSearch={{ sortBy: 'date' }}
              lazy={false}
            />
            {previews.map(({ name, picks }) => (
              <CategoryRow key={name} category={name} videos={picks} />
            ))}
          </>
        ) : selected.length ? (
          <section>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h1 className="ui-heading">{tCategory(category)}</h1>
              <span className="ui-muted">
                {t(selected.length === 1 ? 'oneVideo' : 'videosCount').replace('{n}', String(selected.length))}
              </span>
            </div>
            <div className="ui-video-grid">
              {selected.map(video => <VideoCard key={video.id} video={video} />)}
            </div>
          </section>
        ) : (
          <EmptyState
            title={t('noVideos')}
            description={t('emptyCategoryHint').replace('{category}', category)}
            actions={[
              {
                kind: 'button',
                label: t('clearAllFilters'),
                onClick: () => setCategory('all'),
              },
              {
                kind: 'link',
                label: t('seeAllConferences'),
                to: '/results',
                search: { category: 'Conference' },
              },
            ]}
          />
        )}
      </div>
    </main>
  )
}
