import { useEffect, useId, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid'
import type { Video } from '../data/videos'
import type { VideoSearchParams } from '../data/videoSearchParams'
import { useInView } from '../hooks/useInView'
import { VideoCard } from './VideoCard'
import { VideoRowSkeleton } from './Skeleton'
import { useI18n } from '../i18n/I18nProvider'

type Props = {
  title: string
  videos: Video[]
  seeMoreSearch?: VideoSearchParams
  reasons?: Map<string, string>
  lazy?: boolean
}

export function VideoRow({ title, videos, reasons, seeMoreSearch, lazy = true }: Props) {
  const { t } = useI18n()
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: '240px 0px' })
  const track = useRef<HTMLDivElement>(null)
  const id = useId()
  const [edges, setEdges] = useState({ start: true, end: true })
  const ready = !lazy || inView

  useEffect(() => {
    const el = track.current
    if (!el) return
    function update() {
      if (!el) return
      const start = el.scrollLeft <= 1
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end })
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [ready, videos.length])

  function step(direction: number) {
    const el = track.current
    if (!el) return
    const gap = parseFloat(getComputedStyle(el).columnGap)
    el.scrollBy({ left: direction * (el.clientWidth + gap) })
  }

  if (!videos.length) return null
  return (
    <div ref={ref}>
      {!ready ? <VideoRowSkeleton /> : (
        <section className="mb-6 sm:mb-8" aria-labelledby={id}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 id={id} className="ui-row-title mr-auto flex-1 text-lg tracking-tight sm:text-xl">
              {title}
            </h2>
            {seeMoreSearch && (
              <Link
                to="/results"
                search={seeMoreSearch}
                aria-label={t('seeMore') + ' · ' + title}
                className="ui-link-see-more shrink-0 rounded-lg px-2 py-2 hover:bg-surface-muted"
              >
                {t('seeMore')}
              </Link>
            )}
            {!(edges.start && edges.end) && (
              <div className="flex shrink-0 gap-1">
                <button type="button" className="ui-row-step" disabled={edges.start}
                  aria-label={t('previousVideos') + ' · ' + title} onClick={() => step(-1)}>
                  <ChevronLeftIcon className="size-4" aria-hidden />
                </button>
                <button type="button" className="ui-row-step" disabled={edges.end}
                  aria-label={t('nextVideos') + ' · ' + title} onClick={() => step(1)}>
                  <ChevronRightIcon className="size-4" aria-hidden />
                </button>
              </div>
            )}
          </div>
          <div ref={track} className="ui-video-track ui-scrollbar-hide">
            {videos.map(video => <VideoCard key={video.id} video={video} reason={reasons?.get(video.id)} />)}
          </div>
        </section>
      )}
    </div>
  )
}
