import MiniSearch from 'minisearch'
import { mixVideos } from '../../data/discovery.ts'
import { applyVideoFilters, type FilterCounts } from '../../data/filterVideos.ts'
import {
  searchToCategory, searchToFilters, searchToTags, type VideoSearchParams,
} from '../../data/videoSearchParams.ts'
import type { Video } from '../../data/types'
import type { ContentLocaleDict } from '../../i18n/content/types'
import type { RecoveryKey, SearchResults, SearchService } from './types'

const synonyms = [
  ['ia', 'ai', 'ki', 'intelligence artificielle', 'artificial intelligence', 'künstliche Intelligenz', 'inteligencia artificial'],
  ['hpi', 'haut potentiel', 'douance', 'giftedness', 'gifted'],
  ['qi', 'iq', 'quotient intellectuel', 'intelligence quotient'],
  ['esprit critique', 'pensée critique', 'critical thinking'],
  ['neuroscience', 'neurosciences'],
]

const segmenter = new Intl.Segmenter('und', { granularity: 'word' })

function tokenize(text: string): string[] {
  // Fold Latin accents only. Other scripts may rely on combining marks.
  const normalized = text.toLowerCase().normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC')
    .replace(/['’_-]/g, ' ')
  return Array.from(segmenter.segment(normalized))
    .filter(part => part.isWordLike)
    .map(part => part.segment)
}

const groups = synonyms.map(group => group.map(term => tokenize(term).join(' ')))

function buildIndex(videos: Video[], packs: ContentLocaleDict[]) {
  const index = new MiniSearch({
    fields: ['title', 'channel', 'topics', 'description', 'aliases'],
    tokenize,
    searchOptions: {
      combineWith: 'AND',
      boost: { title: 5, channel: 3, topics: 3, aliases: 1.5 },
      prefix: term => term.length >= 3,
      fuzzy: term => term.length >= 5 ? 1 : false,
    },
  })

  index.addAll(videos.map(video => {
    const labels = new Set<string>()
    for (const id of video.tags ?? []) {
      labels.add(id)
      for (const pack of packs) if (pack.tags[id]) labels.add(pack.tags[id])
    }
    for (const id of video.categories) {
      labels.add(id)
      for (const pack of packs) if (pack.categories[id]) labels.add(pack.categories[id])
    }
    const topics = [...labels].join(' ')
    const words = ' ' + tokenize([video.title, video.description, topics].join(' ')).join(' ') + ' '
    const aliases = groups.filter(group =>
      group.some(term => words.includes(' ' + term + ' ')),
    ).flat().join(' ')
    return { ...video, topics, aliases }
  }))
  return index
}

export function createLocalSearch(videos: Video[], packs: ContentLocaleDict[]): SearchService {
  const byId = new Map(videos.map(video => [video.id, video]))
  let index: ReturnType<typeof buildIndex> | undefined

  function candidates(params: VideoSearchParams) {
    const q = params.q?.trim()
    let matches = videos
    if (q) {
      index ??= buildIndex(videos, packs)
      matches = index.search(q).map(hit => byId.get(hit.id)!)
    }
    return matches
  }

  function find(params: VideoSearchParams, matches: Video[], counts?: FilterCounts) {
    const filters = searchToFilters(params)
    const filtered = applyVideoFilters(
      matches, searchToCategory(params), filters, searchToTags(params), counts,
    )
    return filters.sortBy === 'discovery' ? mixVideos(filtered, params.seed ?? 'default') : filtered
  }

  return {
    async search(params, limit) {
      const filtered = find(params, candidates(params))
      return limit === undefined ? filtered : filtered.slice(0, limit)
    },
    async searchWithCounts(params) {
      const countries = new Map<string, number>()
      const channels = new Map<string, number>()
      const languages = new Map<string, number>()
      const tags = new Map<string, number>()
      const pool = candidates(params)
      const categories = new Set<string>()
      const duration = new Set<string>()
      const uploadDate = new Set<string>()
      const platform = new Set<string>()
      const matches = find(params, pool, {
        countries, channels, languages, tags, categories, duration, uploadDate, platform,
      })
      const recoveries: SearchResults['recoveries'] = []
      if (!matches.length) {
        // Check real matches: adding tag counts would double-count videos with multiple tags.
        const keys: RecoveryKey[] = ['tag', 'lang', 'channel', 'country', 'duration', 'uploadDate', 'platform', 'category', 'q']
        for (const key of keys) {
          if (!params[key]) continue
          const count = find({ ...params, [key]: undefined, sortBy: 'relevance' }, key === 'q' ? videos : pool).length
          if (count) recoveries.push({ key, count })
        }
      }
      return {
        recoveries,
        available: {
          categories: [...categories], duration: [...duration],
          uploadDate: [...uploadDate], platform: [...platform],
        },
        videos: matches,
        countries: Object.fromEntries(countries),
        channels: Object.fromEntries(channels),
        languages: Object.fromEntries(languages),
        tags: Object.fromEntries(tags),
      }
    },
  }
}
