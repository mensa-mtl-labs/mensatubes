import type { FilterOption } from '../data/filterChoices'
import type { VideoFilters } from '../data/videoSearchParams'
import { defaultFilters } from '../data/videoSearchParams'
import { useI18n } from '../i18n/I18nProvider'
import type { Lang, TranslationKey } from '../i18n/types'
import { getCategoryKey } from '../i18n/categories'
import { languageNames } from '../i18n/locales'

type Props = {
  sources: { countries: FilterOption[], channels: FilterOption[] }
  q?: string
  /** Canonical English tag ids — chip labels are localized via tTag. */
  tags?: string[]
  category: string
  filters: VideoFilters
  onClearQ?: () => void
  /** Remove one tag from the multi-tag OR filter. */
  onClearTag?: (tagId: string) => void
  onClearCategory?: () => void
  onChangeFilters: (next: VideoFilters) => void
  onClearAll?: () => void
}

type Chip = {
  id: string
  group: string
  label: string
  onRemove: () => void
}

export function ActiveFilterChips({
  sources,
  q,
  tags = [],
  category,
  filters,
  onClearQ,
  onClearTag,
  onClearCategory,
  onChangeFilters,
  onClearAll,
}: Props) {
  const { t, tTag } = useI18n()

  const chips: Chip[] = []

  if (q) {
    chips.push({
      id: 'q',
      group: t('searchNav'),
      label: `« ${q} »`,
      onRemove: () => onClearQ?.(),
    })
  }

  for (const tagId of tags) {
    chips.push({
      id: `tag-${tagId}`,
      group: t('tagChip'),
      label: tTag(tagId),
      onRemove: () => onClearTag?.(tagId),
    })
  }

  if (category !== 'all') {
    const key = getCategoryKey(category)
    const label = key ? t(key) : category
    chips.push({
      id: 'category',
      group: t('categoryChip'),
      label,
      onRemove: () => onClearCategory?.(),
    })
  }

  const filterMeta: {
    key: 'uploadDate' | 'duration' | 'platform' | 'sortBy'
    titleKey: TranslationKey
    valueKey: (v: string) => TranslationKey | null
  }[] = [
    {
      key: 'uploadDate',
      titleKey: 'uploadDate',
      valueKey: (v) =>
        (
          ({
            hour: 'lastHour',
            today: 'today',
            week: 'thisWeek',
            month: 'thisMonth',
            year: 'thisYear',
          }) as Record<string, TranslationKey>
        )[v] ?? null,
    },
    {
      key: 'duration',
      titleKey: 'duration',
      valueKey: (v) =>
        (
          ({
            short: 'short',
            medium: 'medium',
            long: 'long',
          }) as Record<string, TranslationKey>
        )[v] ?? null,
    },
    {
      key: 'platform',
      titleKey: 'platform',
      valueKey: (v) =>
        (
          ({
            youtube: 'youtube',
            vimeo: 'vimeo',
            other: 'other',
          }) as Record<string, TranslationKey>
        )[v] ?? null,
    },
    {
      key: 'sortBy',
      titleKey: 'sortBy',
      valueKey: (v) =>
        (
          ({
            date: 'date',
            title: 'title',
          }) as Record<string, TranslationKey>
        )[v] ?? null,
    },
  ]

  for (const meta of filterMeta) {
    const value = filters[meta.key]
    if (value === defaultFilters[meta.key]) continue
    // sortBy is shown via external SortSelect
    if (meta.key === 'sortBy') continue
    const vk = meta.valueKey(value)
    if (!vk) continue
    chips.push({
      id: meta.key,
      group: t(meta.titleKey),
      label: t(vk),
      onRemove: () =>
        onChangeFilters({ ...filters, [meta.key]: defaultFilters[meta.key] }),
    })
  }

  for (const code of filters.languages ?? []) {
    const name = languageNames[code as Lang] ?? code
    chips.push({
      id: `lang-${code}`,
      group: t('videoLanguage'),
      label: name,
      onRemove: () =>
        onChangeFilters({
          ...filters,
          languages: (filters.languages ?? []).filter((c) => c !== code),
        }),
    })
  }

  for (const key of ['countries', 'channels'] as const) {
    for (const id of filters[key]) {
      const name = sources[key].find(option => option.id === id)?.label ?? id
      chips.push({
        id: key + '-' + id,
        group: t(key),
        label: name,
        onRemove: () => onChangeFilters({ ...filters, [key]: filters[key].filter(value => value !== id) }),
      })
    }
  }

  if (chips.length === 0) return null

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 [scrollbar-width:thin]">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex min-h-8 max-w-64 shrink-0 items-center gap-2 rounded-full bg-surface-muted px-3 text-xs hover:bg-surface-hover"
          title={`${chip.group} · ${chip.label}`}
          aria-label={`${t('removeFilter')}: ${chip.group} · ${chip.label}`}
        >
          <span className="truncate">{chip.label}</span>
          <span aria-hidden className="text-neutral-500">
            ×
          </span>
        </button>
      ))}
      {onClearAll && chips.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="sticky left-0 order-first shrink-0 bg-surface px-2 py-2 text-xs font-medium hover:underline"
        >
          {t('clearAllFilters')}
        </button>
      )}
    </div>
  )
}
