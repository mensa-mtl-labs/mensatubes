import type { TranslationKey } from '../i18n/types'

type TFn = (key: TranslationKey) => string

/** Relative date for quick scanning (e.g. "3 months ago"). */
export function formatRelativeTime(isoDate: string, t: TFn): string {
  const published = new Date(isoDate)
  if (Number.isNaN(published.getTime())) return isoDate

  const diffMs = Date.now() - published.getTime()
  if (diffMs < 0) return t('timeJustNow')

  const minutes = Math.floor(diffMs / (60 * 1000))
  const hours = Math.floor(diffMs / (60 * 60 * 1000))
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000))
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (minutes < 1) return t('timeJustNow')
  if (minutes < 60) return t('timeMinutesAgo').replace('{n}', String(minutes))
  if (hours < 24) return t('timeHoursAgo').replace('{n}', String(hours))
  if (days < 7) return t('timeDaysAgo').replace('{n}', String(days))
  if (weeks < 5) return t('timeWeeksAgo').replace('{n}', String(weeks))
  if (months < 12) return t('timeMonthsAgo').replace('{n}', String(months))
  return t('timeYearsAgo').replace('{n}', String(Math.max(1, years)))
}

/** Treat a video as "New" if published within the last 45 days. */
export function isNewVideo(isoDate: string, withinDays = 45): boolean {
  const published = new Date(isoDate)
  if (Number.isNaN(published.getTime())) return false
  const diff = Date.now() - published.getTime()
  return diff >= 0 && diff <= withinDays * 24 * 60 * 60 * 1000
}
