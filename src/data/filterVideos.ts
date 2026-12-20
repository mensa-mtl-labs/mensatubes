import { countryForChannel } from './world.ts'
import { channelSlug } from './channelSlug.ts'
import type { Video } from './types'
import type { VideoFilters } from './videoSearchParams'

export function parseDurationToSeconds(duration?: string): number | null {
  if (!duration) return null
  const parts = duration.split(':').map(Number)
  if (parts.some((n) => Number.isNaN(n))) return null
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return null
}

function matchesUploadDate(publishedAt: string, uploadDate: string): boolean {
  if (uploadDate === 'any') return true
  const published = new Date(publishedAt)
  if (Number.isNaN(published.getTime())) return false
  const now = new Date()
  const diffMs = now.getTime() - published.getTime()
  const day = 24 * 60 * 60 * 1000
  switch (uploadDate) {
    case 'hour':
      return diffMs <= 60 * 60 * 1000
    case 'today':
      return diffMs <= day
    case 'week':
      return diffMs <= 7 * day
    case 'month':
      return diffMs <= 30 * day
    case 'year':
      return diffMs <= 365 * day
    default:
      return true
  }
}

function matchesDuration(duration: string | undefined, filter: string): boolean {
  if (filter === 'any') return true
  const seconds = parseDurationToSeconds(duration)
  if (seconds == null) return false
  if (filter === 'short') return seconds < 4 * 60
  if (filter === 'medium') return seconds >= 4 * 60 && seconds <= 20 * 60
  if (filter === 'long') return seconds > 20 * 60
  return true
}

export type FilterCounts = {
  categories: Set<string>
  duration: Set<string>
  uploadDate: Set<string>
  platform: Set<string>
  countries: Map<string, number>
  channels: Map<string, number>
  languages: Map<string, number>
  tags: Map<string, number>
}

function increment(counts: Map<string, number>, key: string) {
  counts.set(key, (counts.get(key) ?? 0) + 1)
}

export function applyVideoFilters(
  list: Video[],
  category: string,
  filters: VideoFilters,
  /**
   * Canonical English tag ids — OR match (video has at least one).
   * Exact membership, not free-text.
   */
  tags: string[] = [],
  counts?: FilterCounts,
): Video[] {
  const countries = new Set(filters.countries)
  const channels = new Set(filters.channels)
  const tagSet = new Set(tags.map((t) => t.trim()).filter(Boolean))

  let result = list.filter((v) => {
    // OR within the tag facet: any selected tag is enough.
    const matchTag =
      tagSet.size === 0 ||
      (v.tags ?? []).some((id) => tagSet.has(id))
    const matchCategory =
      category === 'all' || v.categories.includes(category)
    const matchPlatform = filters.platform === 'any' || v.platform === filters.platform
    const matchDate = matchesUploadDate(v.publishedAt, filters.uploadDate)
    const matchDuration = matchesDuration(v.duration, filters.duration)
    const langs = filters.languages ?? []
    const matchLanguage =
      langs.length === 0 || langs.includes(v.language)

    const matchDetails = matchCategory && matchPlatform && matchDate && matchDuration
    if (!counts && !countries.size && !channels.size) return matchDetails && matchTag && matchLanguage

    const country = countryForChannel(v.channel)
    const channel = channelSlug(v.channel)
    const matchCountry = !countries.size || countries.has(country)
    const matchChannel = !channels.size || channels.has(channel)
    // Count each option against all filters except its own facet.
    if (counts && matchCountry && matchChannel && matchTag && matchLanguage) {
      if (matchPlatform && matchDate && matchDuration) {
        for (const name of v.categories) counts.categories.add(name)
      }
      if (matchCategory && matchDate && matchDuration) counts.platform.add(v.platform)
      if (matchCategory && matchPlatform && matchDate) {
        for (const duration of ['short', 'medium', 'long']) {
          if (!counts.duration.has(duration) && matchesDuration(v.duration, duration)) counts.duration.add(duration)
        }
      }
      if (matchCategory && matchPlatform && matchDuration) {
        for (const period of ['hour', 'today', 'week', 'month', 'year']) {
          if (!counts.uploadDate.has(period) && matchesUploadDate(v.publishedAt, period)) counts.uploadDate.add(period)
        }
      }
    }
    if (!matchDetails) return false
    if (counts && matchTag && matchLanguage) {
      if (matchChannel) increment(counts.countries, country)
      if (matchCountry) increment(counts.channels, channel)
    }
    if (!matchCountry || !matchChannel) return false
    if (counts && matchTag && v.language) increment(counts.languages, v.language)
    if (counts && matchLanguage) {
      for (const tag of new Set(v.tags)) if (tag) increment(counts.tags, tag)
    }
    return matchTag && matchLanguage
  })

  if (filters.sortBy === 'date') {
    result = [...result].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
  } else if (filters.sortBy === 'title') {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title, 'fr'))
  }

  return result
}
