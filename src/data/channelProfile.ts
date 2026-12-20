import type { Video } from './types'
import type { TranslationKey } from '../i18n/types'
import type { VideoSearchParams } from './videoSearchParams'
import { channelSlug } from './channelSlug.ts'
import { parseDurationToSeconds } from './filterVideos.ts'
import { countryForChannel } from './world.ts'

// National links from https://www.mensa.org/national-groups/
const sites: Record<string, string> = {
  AR: 'https://www.mensa.org.ar/', AT: 'https://www.mensa.at/', BE: 'https://www.mensa.be/',
  BR: 'https://mensa.org.br/', DE: 'https://www.mensa.de/', ES: 'https://www.mensa.es/',
  FR: 'https://mensa-france.net/', GR: 'https://www.mensa.org.gr/', HU: 'https://mensa.hu/',
  ID: 'https://mensa.id/', IN: 'https://mensaindia.org/new/index.php', IT: 'https://www.mensa.it/',
  JP: 'https://www.mensa.jp/', KR: 'https://www.mensakorea.org/', MX: 'https://mensa.org.mx/',
  NL: 'https://www.mensa.nl/', RO: 'https://mensaromania.ro/', SE: 'https://mensa.se/',
  SK: 'https://www.mensa.sk/', TW: 'https://www.mensa.tw/', US: 'https://www.us.mensa.org/',
  world: 'https://www.mensa.org/',
}

const groups = new Map<string, [TranslationKey, string]>([
  ['Mensa Ile-de-France', ['regionalGroup', 'https://www.mensa-idf.org/']],
  ['Mensa Rhone-Alpes', ['regionalGroup', 'https://mensa-france.net/ral-public/mensa-rhone-alpes/']],
  ['Mensa Pays de la Loire', ['regionalGroup', 'https://mensatests.mensa-france.net/Regions/Show?region=PLO']],
  ['San Francisco Regional Mensa', ['regionalGroup', 'https://www.sfmensa.org/']],
  ['Mensa Foundation', ['researchGroup', 'https://www.mensafoundation.org/']],
  ['Nordic Mensa Fund', ['researchGroup', 'https://nordicmensafund.org/']],
  ['Mensa in Deutschland - MinD-Stiftung', ['researchGroup', 'https://www.mensa.de/ggmbh/']],
  ['Mensa Youth Österreich', ['youthGroup', 'https://www.mensa.at/aktivitaeten/mensa_youth_oesterreich/']],
  ['Mensa International Gifted Youth', ['youthGroup', 'https://www.mensa.org/introduction-to-mensa-gifted-youth/']],
  ['Mensa International Official', ['internationalGroup', sites.world]],
])

export function channelSearch(channel: string, search: VideoSearchParams): VideoSearchParams {
  return { ...search, country: undefined, channel: channelSlug(channel) }
}

export function channelProfile(channel: string, videos: Video[]) {
  const country = countryForChannel(channel)
  const group = groups.get(channel)
  const description: TranslationKey | null = group?.[0] ?? (country === 'other' ? null : 'nationalGroup')
  const website = group?.[1] ?? sites[country]
  const languages = new Set<Video['language']>()
  const frequencies = new Map<string, number>()
  const categories = new Map<string, number>()
  let missing = 0
  let seconds = 0
  for (const video of videos) {
    languages.add(video.language)
    const duration = parseDurationToSeconds(video.duration)
    if (duration === null) missing++
    else seconds += duration
    for (const category of new Set(video.categories)) {
      categories.set(category, (categories.get(category) ?? 0) + 1)
    }
    for (const tag of new Set(video.tags)) {
      if (tag && tag !== 'mensa' && tag !== 'conference' && tag !== 'event') {
        frequencies.set(tag, (frequencies.get(tag) ?? 0) + 1)
      }
    }
  }
  const topicType = frequencies.size ? 'tag' : 'category'
  const topics = [...(frequencies.size ? frequencies : categories)]
    .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => id)
  return { country, description, website, languages: [...languages], seconds, missing, topics, topicType }
}
