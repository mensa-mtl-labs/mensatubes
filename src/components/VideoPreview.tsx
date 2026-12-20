import { PlayIcon } from '@heroicons/react/24/solid'
import type { Video } from '../data/types'
import { isNewVideo } from '../data/formatRelativeTime'
import { useI18n } from '../i18n/I18nProvider'
import { languageNames } from '../i18n/locales'
import { VideoThumbnail } from './VideoThumbnail'

/** Shared overlays for the list and grid. The parent supplies the 16:9 frame. */
export function VideoPreview({ video }: { video: Video }) {
  const { t } = useI18n()
  return (
    <>
      <VideoThumbnail video={video} sizes="(max-width: 550px) 100vw, 360px" />
      <span className="ui-card-play" aria-hidden>
        <PlayIcon className="size-5 translate-x-px" />
      </span>
      {isNewVideo(video.publishedAt) && (
        <div className="ui-thumb-badges">
          <span className="ui-badge-overlay">{t('badgeNew')}</span>
        </div>
      )}
      <span className="ui-badge-language" title={languageNames[video.language]}>
        <span aria-hidden>{video.language.toUpperCase()}</span>
        <span className="sr-only">{languageNames[video.language]}</span>
      </span>
      {video.duration && <span className="ui-badge-duration">{video.duration}</span>}
    </>
  )
}
