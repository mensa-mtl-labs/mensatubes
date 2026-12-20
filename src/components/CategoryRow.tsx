import type { Video } from '../data/videos'
import { VideoRow } from './VideoRow'
import { useI18n } from '../i18n/I18nProvider'

export function CategoryRow({ category, videos }: { category: string, videos: Video[] }) {
  const { tCategory } = useI18n()
  return (
    <VideoRow
      title={tCategory(category)}
      videos={videos}
      seeMoreSearch={{ category }}
    />
  )
}
