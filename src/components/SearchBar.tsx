import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid'
import type { VideoSearchParams } from '../data/videoSearchParams'
import { useI18n } from '../i18n/I18nProvider'
import { useVideoSearch } from '../services/search'
import { VideoThumbnail } from './VideoThumbnail'

type Props = {
  value: string
  filters: VideoSearchParams
  onSubmit: (value: string) => void
  onVideo: (videoId: string) => void
  autoFocus?: boolean
  placeholder?: string
}

export function SearchBar({ value, filters, onSubmit, onVideo, autoFocus, placeholder }: Props) {
  const { t } = useI18n()
  const listId = useId()
  const [draft, setDraft] = useState(value)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [query, setQuery] = useState('')
  const text = draft.trim()

  useEffect(() => {
    setDraft(value)
    setOpen(false)
    setActive(-1)
  }, [value])

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text), 140)
    return () => window.clearTimeout(timer)
  }, [text])

  const enabled = open && query === text && query.length >= 2
  const suggestions = useVideoSearch({ ...filters, q: query, sortBy: 'relevance', seed: undefined }, 5, enabled)
  const videos = enabled ? suggestions.data?.videos ?? [] : []
  const expanded = videos.length > 0
  const selected = expanded && active < videos.length ? active : -1

  useEffect(() => {
    if (selected >= 0) {
      document.getElementById(listId + selected)?.scrollIntoView({ block: 'nearest' })
    }
  }, [listId, selected])

  function close() {
    setOpen(false)
    setActive(-1)
  }

  function choose(index: number) {
    close()
    if (videos[index]) {
      setDraft(value)
      onVideo(videos[index].id)
    } else {
      onSubmit(text)
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      close()
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      if (!expanded) return
      if (e.key === 'ArrowDown') {
        setActive(selected === videos.length - 1 ? -1 : selected + 1)
      } else {
        setActive(selected === -1 ? videos.length - 1 : selected - 1)
      }
    }
  }

  return (
    <div className="relative w-full max-w-xl">
      <form
        role="search"
        aria-label={placeholder ?? t('searchPlaceholder')}
        className="ui-search focus-within:ring-2 focus-within:ring-brand/60"
        onSubmit={event => {
          event.preventDefault()
          choose(selected)
        }}
      >
        <input
          type="search"
          role="combobox"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={selected >= 0 ? listId + selected : undefined}
          placeholder={placeholder ?? t('searchPlaceholder')}
          value={draft}
          onChange={event => {
            setDraft(event.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onBlur={close}
          onKeyDown={handleKeyDown}
          className="ui-search-input"
          enterKeyHint="search"
          aria-label={placeholder ?? t('searchPlaceholder')}
        />
        <button type="submit" className="ui-search-btn" aria-label={t('searchAction')}>
          <MagnifyingGlassIcon className="h-5 w-5" aria-hidden />
        </button>
      </form>
      {expanded && (
        <div className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-700 dark:bg-neutral-900">
          <ul id={listId} role="listbox" aria-label={t('searchNav')} className="max-h-[45dvh] overflow-y-auto p-1">
            {videos.map((video, index) => (
              <li
                key={video.id}
                id={listId + index}
                role="option"
                aria-selected={selected === index}
                onMouseDown={event => event.preventDefault()}
                onClick={() => choose(index)}
                className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-neutral-100 aria-selected:bg-brand/20 dark:hover:bg-neutral-800"
              >
                <div className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-md">
                  <VideoThumbnail video={video} sizes="80px" />
                </div>
                <div className="min-w-0">
                  <div className="line-clamp-2 text-sm font-medium">{video.title}</div>
                  <div className="truncate text-xs text-neutral-600 dark:text-neutral-400">
                    {video.channel} · {video.language.toUpperCase()}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={event => event.preventDefault()}
            onClick={() => choose(-1)}
            className="flex w-full items-center gap-2 border-t border-neutral-200 px-4 py-3 text-sm hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            <MagnifyingGlassIcon className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{t('searchAction')} · « {text} »</span>
          </button>
        </div>
      )}
    </div>
  )
}
