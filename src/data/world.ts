import type { Video } from './types'

// Catalog affiliations, independent of the language spoken in a video.
// ISO 3166 alpha-2 for localization and numeric codes for Natural Earth.
const affiliations: [string, string, string, string[]][] = [
  ['US', '840', 'americas', ['American Mensa', 'San Francisco Regional Mensa', 'Mensa Foundation']],
  ['AR', '032', 'americas', ['Mensa Argentina']],
  ['BR', '076', 'americas', ['Mensa Brasil']],
  ['MX', '484', 'americas', ['Mensa México']],
  ['FR', '250', 'europe', ['Mensa France', 'Mensa Ile-de-France', 'Mensa Rhone-Alpes', 'Mensa Pays de la Loire']],
  ['DE', '276', 'europe', ['Mensa in Deutschland', 'Mensa in Deutschland - MinD-Stiftung']],
  ['AT', '040', 'europe', ['Mensa Youth Österreich']],
  ['BE', '056', 'europe', ['Mensa Be']],
  ['ES', '724', 'europe', ['Mensa España']],
  ['GR', '300', 'europe', ['MENSA Greece']],
  ['HU', '348', 'europe', ['Mensa HungarIQa']],
  ['IT', '380', 'europe', ['Mensa Italia']],
  ['NL', '528', 'europe', ['Mensa Nederland']],
  ['RO', '642', 'europe', ['Mensa Romania']],
  ['SE', '752', 'europe', ['Mensa Sverige']],
  ['SK', '703', 'europe', ['MENSA Slovensko']],
  ['IN', '356', 'asia', ['Mensa India']],
  ['ID', '360', 'asia', ['Mensa Indonesia']],
  ['JP', '392', 'asia', ['JAPAN MENSA']],
  ['KR', '410', 'asia', ['MENSAKOREA 지능낭비연구소']],
  ['TW', '158', 'asia', ['Mensa Taiwan']],
  ['world', '', '', ['Mensa International Official', 'Mensa International Gifted Youth', 'Nordic Mensa Fund']],
]

const countryByChannel = new Map<string, string>()
for (const [code, , , names] of affiliations) {
  for (const name of names) countryByChannel.set(name, code)
}

export function countryForChannel(channel: string): string {
  return countryByChannel.get(channel) ?? 'other'
}

export type Region = {
  code: string
  iso: string
  continent: string
  channels: string[]
  videos: Video[]
}

export function buildRegions(videos: Video[]): Region[] {
  const regions: Region[] = []
  const byCode = new Map<string, Region>()
  for (const [code, iso, continent] of affiliations) {
    const region: Region = { code, iso, continent, channels: [], videos: [] }
    regions.push(region)
    byCode.set(code, region)
  }
  const other: Region = { code: 'other', iso: '', continent: '', channels: [], videos: [] }
  regions.push(other)
  for (const video of videos) {
    const region = byCode.get(countryForChannel(video.channel)) ?? other
    if (!region.channels.includes(video.channel)) region.channels.push(video.channel)
    region.videos.push(video)
  }
  for (const region of regions) {
    region.videos.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  }
  return regions.filter(region => region.videos.length)
}
