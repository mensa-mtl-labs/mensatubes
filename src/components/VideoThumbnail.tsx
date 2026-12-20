import { useMemo, useState } from 'react'
import { VideoCameraIcon } from '@heroicons/react/24/solid'
import type { Video } from '../data/videos'
import { getThumbnailSources, thumbnailSrcSet } from '../data/thumbnails'
import { Skeleton } from './Skeleton'

type Props = {
  video: Video
  /**
   * `card` — list/grid (up to ~640w, avoids maxres 404 storms).
   * `hero` — detail player (tries maxres first, cascades on error).
   */
  mode?: 'card' | 'hero'
  /** CSS `sizes` for responsive srcset selection. */
  sizes?: string
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  /** Show skeleton until the first successful paint. */
  showSkeleton?: boolean
  alt?: string
}

/**
 * Responsive YouTube (or custom) thumbnail.
 * Browser picks a srcset candidate from viewport + DPR; if that URL 404s
 * (e.g. missing maxres), we cascade to the next lower quality.
 */
export function VideoThumbnail({
  video,
  mode = 'card',
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px',
  className,
  imgClassName = 'ui-thumb-img',
  loading = 'lazy',
  showSkeleton = true,
  alt = '',
}: Props) {
  const sources = useMemo(
    () => getThumbnailSources(video, mode),
    [video, mode],
  )
  const [failIndex, setFailIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [exhausted, setExhausted] = useState(false)

  if (!sources.length || exhausted) {
    return (
      <div className={className ?? 'ui-thumb-fallback'}>
        <VideoCameraIcon className="h-12 w-12" aria-hidden />
      </div>
    )
  }

  // Drop qualities already known to fail (from the start of the list).
  const remaining = sources.slice(failIndex)
  const primary = remaining[0]!
  // srcset among remaining only — avoids re-requesting failed maxres.
  const srcSet =
    remaining.length > 1 ? thumbnailSrcSet(remaining) : undefined

  return (
    <>
      {showSkeleton && !loaded && (
        <Skeleton className="absolute inset-0 rounded-[inherit]" />
      )}
      <img
        src={primary.url}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        alt={alt}
        className={
          imgClassName +
          ' ' +
          (loaded ? 'opacity-100' : 'opacity-0')
        }
        loading={loading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (failIndex + 1 < sources.length) {
            setFailIndex((i) => i + 1)
            setLoaded(false)
          } else {
            setExhausted(true)
            setLoaded(true)
          }
        }}
      />
    </>
  )
}
