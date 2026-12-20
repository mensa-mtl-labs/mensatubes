export type VideoFilters = {
  uploadDate: string
  duration: string
  platform: string
  sortBy: string
  /** Content languages (video.language). Empty = any. Multi-select. */
  languages: string[]
  countries: string[]
  channels: string[]
}

export const defaultFilters: VideoFilters = {
  uploadDate: 'any',
  duration: 'any',
  platform: 'any',
  sortBy: 'discovery',
  languages: [],
  countries: [],
  channels: [],
}

/** Shared search params between / and /results (URL sharing). */
export type VideoSearchParams = {
  q?: string
  category?: string
  /**
   * Canonical English tag ids, comma-separated (e.g. "ethics,mensa").
   * Multi-tag filter uses OR. Kept out of `q` so free-text stays localized.
   */
  tag?: string
  uploadDate?: string
  duration?: string
  platform?: string
  sortBy?: string
  seed?: string
  view?: 'grid' | 'list'
  /** Comma-separated content language codes, e.g. "fr,en,de". */
  lang?: string
  /** Region codes from the world map, including world and other. */
  country?: string
  /** Slugs shared with channel page URLs. */
  channel?: string
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function defaultSort(q?: string) {
  return q?.trim() ? 'relevance' : 'discovery'
}

function validSort(value: unknown) {
  return typeof value === 'string' && ['relevance', 'discovery', 'date', 'title'].includes(value)
    ? value : undefined
}

/** Parse `lang=fr,en` or `tag=a,b` (or array) into a sorted unique list. */
export function parseListParam(value: unknown): string[] {
  const raw: string[] = []
  if (typeof value === 'string' && value.length > 0) {
    raw.push(...value.split(/[,+]/).map((s) => s.trim()).filter(Boolean))
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' && item.length > 0) {
        raw.push(...item.split(/[,+]/).map((s) => s.trim()).filter(Boolean))
      }
    }
  }
  return Array.from(new Set(raw)).sort((a, b) => a.localeCompare(b))
}

/** @deprecated Prefer parseListParam — kept as alias for language call sites. */
export function parseLangParam(value: unknown): string[] {
  return parseListParam(value)
}

export function serializeListParam(values: string[]): string | undefined {
  if (!values.length) return undefined
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b)).join(',')
}

export function serializeLangParam(languages: string[]): string | undefined {
  return serializeListParam(languages)
}

export function serializeTagParam(tags: string[]): string | undefined {
  return serializeListParam(tags)
}

export function searchToTags(search: VideoSearchParams): string[] {
  return parseListParam(search.tag)
}

export function validateVideoSearch(
  search: Record<string, unknown>,
): VideoSearchParams {
  const languages = parseListParam(search.lang)
  const tags = parseListParam(search.tag)
  return {
    q: asOptionalString(search.q),
    category: asOptionalString(search.category),
    tag: serializeTagParam(tags),
    uploadDate: asOptionalString(search.uploadDate),
    duration: asOptionalString(search.duration),
    platform: asOptionalString(search.platform),
    sortBy: validSort(search.sortBy),
    seed: typeof search.seed === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(search.seed) ? search.seed : undefined,
    view: search.view === 'grid' || search.view === 'list' ? search.view : undefined,
    lang: serializeLangParam(languages),
    country: serializeListParam(parseListParam(search.country)),
    channel: serializeListParam(parseListParam(search.channel)),
  }
}

export function searchToCategory(search: VideoSearchParams): string {
  return search.category && search.category !== 'all' ? search.category : 'all'
}

export function searchToFilters(search: VideoSearchParams): VideoFilters {
  return {
    uploadDate: search.uploadDate ?? defaultFilters.uploadDate,
    duration: search.duration ?? defaultFilters.duration,
    platform: search.platform ?? defaultFilters.platform,
    sortBy: validSort(search.sortBy) ?? defaultSort(search.q),
    languages: parseListParam(search.lang),
    countries: parseListParam(search.country),
    channels: parseListParam(search.channel),
  }
}

/**
 * Builds a search object without default values,
 * for clean shareable URLs.
 */
export function buildVideoSearch(input: {
  seed?: string
  q?: string
  category?: string
  /**
   * Canonical tag ids (OR filter).
   * Pass `undefined` to keep from base; pass `[]` to clear.
   */
  tags?: string[]
  filters?: Partial<VideoFilters>
  /** Keep other optional keys (e.g. from prev) */
  base?: VideoSearchParams
}): VideoSearchParams {
  const category = input.category ?? input.base?.category
  const q = (input.q ?? input.base?.q)?.trim()
  const tags =
    input.tags !== undefined ? input.tags : searchToTags(input.base ?? {})
  const filters: VideoFilters = {
    ...defaultFilters,
    ...searchToFilters(input.base ?? {}),
    ...input.filters,
  }

  const next: VideoSearchParams = {}
  if (q) next.q = q
  if (category && category !== 'all') next.category = category
  const tag = serializeTagParam(tags)
  if (tag) next.tag = tag
  if (filters.uploadDate !== defaultFilters.uploadDate) {
    next.uploadDate = filters.uploadDate
  }
  if (filters.duration !== defaultFilters.duration) {
    next.duration = filters.duration
  }
  if (filters.platform !== defaultFilters.platform) {
    next.platform = filters.platform
  }
  const changedText = (q ?? '') !== (input.base?.q?.trim() ?? '')
  const sort = input.filters?.sortBy ?? (changedText ? defaultSort(q) : filters.sortBy)
  if (sort !== defaultSort(q)) next.sortBy = sort
  const seed = input.seed ?? input.base?.seed
  if (seed && sort === 'discovery') next.seed = seed
  if (input.base?.view) next.view = input.base.view
  const lang = serializeLangParam(filters.languages ?? [])
  if (lang) next.lang = lang
  const country = serializeListParam(filters.countries)
  const channel = serializeListParam(filters.channels)
  if (country) next.country = country
  if (channel) next.channel = channel
  return next
}
