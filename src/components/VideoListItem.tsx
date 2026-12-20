import { Link } from '@tanstack/react-router'
import type { Video } from '../data/videos'
import { formatRelativeTime } from '../data/formatRelativeTime'
import { useI18n } from '../i18n/I18nProvider'
import { labelCategories } from '../i18n/categories'
import { ChannelAvatar } from './ChannelAvatar'
import { TagLink } from './TagLink'
import { VideoPreview } from './VideoPreview'

type Props = {
  video: Video
  channel?: string
}

export function VideoListItem({ video, channel }: Props) {
  const { t, lang } = useI18n()
  const categoryLabel = labelCategories(video, t, ' · ', lang)
  const relative = formatRelativeTime(video.publishedAt, t)

  return (
    // Article + separate links so tags can be navigable without nested <a>.
    <article className="group flex flex-col items-start gap-3 sm:flex-row sm:gap-4">
      <Link
        to="/video/$videoId"
        params={{ videoId: video.id }}
        aria-label={video.title}
        className="ui-thumb sm:w-2/5 sm:max-w-[360px] flex-shrink-0 no-underline"
      >
        <VideoPreview video={video} />
      </Link>

      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="ui-video-title m-0 text-lg">
          <Link
            to="/video/$videoId"
            params={{ videoId: video.id }}
            className="text-inherit no-underline"
          >
            {video.title}
          </Link>
        </h3>
        <p className="ui-muted mt-1">
          {categoryLabel}
          {video.publishedAt ? ' · ' + relative : ''}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <ChannelAvatar channel={video.channel} size="sm" />
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            {video.channel}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-neutral-700 dark:text-neutral-400">
          {video.description}
        </p>
        {video.tags && video.tags.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-1.5">
            {video.tags.slice(0, 6).map((tagId) => (
              <TagLink key={tagId} tagId={tagId} channel={channel} />
            ))}
          </p>
        )}
      </div>
    </article>
  )
}
