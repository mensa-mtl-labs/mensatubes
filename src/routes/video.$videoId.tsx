import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowTopRightOnSquareIcon, PlayIcon } from '@heroicons/react/24/solid'
import {
  channelSlug,
  getRelatedVideos,
  getVideoById,
} from '../data/channels'
import { languageNames } from '../i18n/locales'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { VideoRow } from '../components/VideoRow'
import { ChannelAvatar } from '../components/ChannelAvatar'
import { TagLink } from '../components/TagLink'
import { VideoThumbnail } from '../components/VideoThumbnail'
import { useI18n } from '../i18n/I18nProvider'
import { labelCategory } from '../i18n/categories'
import { primaryCategory } from '../data/videos'

export const Route = createFileRoute('/video/$videoId')({
  loader: ({ params }) => {
    const video = getVideoById(params.videoId)
    if (!video) throw notFound()
    return { video, related: getRelatedVideos(video) }
  },
  component: VideoPage,
})

function VideoPage() {
  const { t, lang, tTag, tCategory } = useI18n()
  const { video, related } = Route.useLoaderData()
  const primary = primaryCategory(video)
  const categoryLabel = primary ? labelCategory(primary, t, lang) : ''
  const reasons = new Map(related.map(({ id, reason: { kind, value } }) => {
    switch (kind) {
      case 'tag': return [id, t('sharedTag') + ' · ' + tTag(value)] as const
      case 'category': return [id, t('sharedCategory') + ' · ' + tCategory(value)] as const
      case 'speaker': return [id, t('sharedSpeaker') + ' · ' + value] as const
      case 'title': return [id, t('sharedTitle') + ' · ' + (value === 'ai' ? 'AI' : value)] as const
    }
  }))
  const published = new Date(video.publishedAt)
  const date = Number.isNaN(published.getTime()) ? video.publishedAt :
    published.toLocaleDateString(lang, { dateStyle: 'long', timeZone: 'UTC' })
  const openLabel =
    video.platform === 'youtube'
      ? t('openOnYoutube')
      : video.platform === 'vimeo'
        ? t('openOnVimeo')
        : t('openOnPlatform')

  return (
    <main className="ui-page">
      <div className="ui-container-md max-w-[1320px]">
        <Breadcrumbs
          className="ui-video-crumbs"
          items={[
            { label: t('home'), to: '/' },
            ...(primary
              ? [
                  {
                    label: categoryLabel,
                    to: '/results' as const,
                    search: { category: primary },
                  },
                ]
              : []),
            { label: video.title },
          ]}
        />

        <article>
          <div className="ui-video-feature">
            <a
              className="ui-player group"
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={openLabel + ' · ' + video.title}
            >
              <VideoThumbnail
                video={video}
                mode="hero"
                sizes="(max-width: 860px) 100vw, 680px"
                loading="eager"
              />
              <span className="ui-play-action">
                <PlayIcon className="size-6 translate-x-px" aria-hidden />
              </span>
              {video.duration && (
                <span className="ui-badge-duration bottom-3 right-3 px-2 py-1 text-sm">
                  {video.duration}
                </span>
              )}
            </a>

            <div className="min-w-0">
              <Link
                to="/channel/$channelSlug"
                params={{ channelSlug: channelSlug(video.channel) }}
                className="ui-link-strong text-sm"
              >
                <ChannelAvatar channel={video.channel} size="sm" />
                {video.channel}
              </Link>
              <h1 className="ui-heading mt-3 text-balance leading-tight">{video.title}</h1>
              <div className="ui-muted mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span lang={video.language}>{languageNames[video.language]}</span>
                {date && <time dateTime={video.publishedAt}>{date}</time>}
                {video.categories.map(cat => (
                  <Link key={cat} to="/results" search={{ category: cat }} className="ui-link">
                    {labelCategory(cat, t, lang)}
                  </Link>
                ))}
              </div>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-btn-brand mt-6 min-h-11 w-full rounded-lg px-5 hover:brightness-105 sm:w-fit"
              >
                {openLabel}
                <ArrowTopRightOnSquareIcon className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          {video.description && (
            <p className="mt-6 max-w-[80ch] whitespace-pre-line text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
              {video.description}
            </p>
          )}
          {!!video.tags?.length && (
            <div className="mt-4 flex flex-wrap gap-2">
              {video.tags.map(tagId => (
                <TagLink key={tagId} tagId={tagId} className="rounded-md bg-surface-muted px-3 py-1.5 text-xs font-medium no-underline hover:bg-surface-hover" />
              ))}
            </div>
          )}
        </article>

        {related.length > 0 && (
          <div className="mt-10 border-t border-neutral-200 pt-8 dark:border-neutral-800">
            <VideoRow
              title={t('relatedVideos')}
              videos={related}
              key={video.id}
              reasons={reasons}
              lazy={false}
            />
          </div>
        )}
      </div>
    </main>
  )
}
