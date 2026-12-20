import { Link } from '@tanstack/react-router'
import type { Video } from '../data/videos'
import { useI18n } from '../i18n/I18nProvider'
import { ChannelAvatar } from './ChannelAvatar'
import { VideoPreview } from './VideoPreview'

type Props = {
  video: Video
  reason?: string
}

export function VideoCard({ video, reason }: Props) {
  const { tCategory, lang } = useI18n()

  const categoryLabel = video.categories[0] ? tCategory(video.categories[0]) : ''
  const published = new Date(video.publishedAt)
  const date = Number.isNaN(published.getTime()) ? '' : published.toLocaleDateString(lang, {
    month: 'short', year: 'numeric', timeZone: 'UTC',
  })

  return (
    <Link
      to="/video/$videoId"
      params={{ videoId: video.id }}
      className="group ui-video-card"
    >
      <div className="ui-thumb">
        <VideoPreview video={video} />
      </div>

      <div className="flex gap-2.5 px-0.5">
        <ChannelAvatar channel={video.channel} size="sm" className="mt-0.5 size-8" />

        <div className="min-w-0 flex-1">
          <h3 title={video.title} className="ui-video-title text-[15px] font-semibold leading-snug tracking-[-0.012em]">
            {video.title}
          </h3>
          <p className="ui-video-channel mt-1.5 truncate">{video.channel}</p>
          <p className="ui-video-meta truncate">
            {categoryLabel}
            {date && <time dateTime={video.publishedAt}> · {date}</time>}
          </p>
          {reason && (
            <p className="mt-1.5 text-xs font-medium leading-snug text-sky-800 dark:text-sky-300">
              {reason}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
