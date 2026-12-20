import type { Video } from './types'
import type { Lang } from '../i18n/types'
import { countryForChannel } from './world.ts'

// Each item has a seeded priority independent of the filtered list's length.
function priority(seed: string, id: string) {
  let value = 2166136261
  for (const char of seed + ':' + id) {
    value = Math.imul(value ^ char.charCodeAt(0), 16777619)
  }
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d)
  return (value ^ (value >>> 15)) >>> 0
}

function similarity(previous: Video, next: Video) {
  let cost = 0
  if (previous.channel === next.channel) cost += 8
  if (countryForChannel(previous.channel) === countryForChannel(next.channel)) cost += 4
  if (previous.categories[0] && previous.categories[0] === next.categories[0]) cost += 2
  if (previous.publishedAt.slice(0, 4) === next.publishedAt.slice(0, 4)) cost++
  return cost
}

/** Give each channel one slot per round. Prefer variety, keeping seeded order for ties. */
export function mixVideos(videos: Video[], seed: string): Video[] {
  const ranked = videos.map(video => ({ video, rank: priority(seed, video.id) }))
  ranked.sort((a, b) => b.rank - a.rank || (a.video.id < b.video.id ? 1 : a.video.id > b.video.id ? -1 : 0))
  const queues = new Map<string, Video[]>()
  for (const { video } of ranked) {
    const queue = queues.get(video.channel) ?? []
    queue.push(video)
    queues.set(video.channel, queue)
  }

  // Rank the channels separately so a large catalog doesn't buy more chances to go first.
  const channels = [...queues.keys()].sort((a, b) =>
    priority(seed, a) - priority(seed, b) || (a < b ? -1 : a > b ? 1 : 0))
  const active = new Set(channels)
  const mixed: Video[] = []
  while (active.size) {
    const round: Video[] = []
    for (const channel of active) {
      const queue = queues.get(channel)!
      round.push(queue.pop()!)
      if (!queue.length) active.delete(channel)
    }
    while (round.length) {
      const previous = mixed.at(-1)
      let best = 0
      if (previous) {
        let cost = similarity(previous, round[0])
        for (let i = 1; i < round.length && cost > 0; i++) {
          const candidate = similarity(previous, round[i])
          if (candidate < cost) {
            best = i
            cost = candidate
          }
        }
      }
      mixed.push(round.splice(best, 1)[0])
    }
  }
  return mixed
}

export function newDiscoverySeed(current: Video[] = []) {
  let seed = 'm' + Math.random().toString(36).slice(2, 12)
  // With only two results a fresh draw would otherwise look unchanged half the time.
  for (let attempt = 0; current.length > 1 && attempt < 16; attempt++) {
    if (mixVideos(current, seed)[0].id !== current[0].id) break
    seed += 'x'
  }
  return seed
}

/** One recent video per channel first, then fill from the remaining catalog. */
export function diverseSelection(videos: Video[], limit: number) {
  const channels = new Set<string>()
  const picks: Video[] = []
  const rest: Video[] = []
  for (const video of videos) {
    if (channels.has(video.channel)) rest.push(video)
    else picks.push(video)
    channels.add(video.channel)
    if (picks.length === limit) break
  }
  return [...picks, ...rest].slice(0, limit)
}

export function discover(videos: Video[], lang: Lang, limit = 12) {
  const sorted = [...videos].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  const local = diverseSelection(sorted.filter(v => v.language === lang), limit)
  const recent = sorted.filter(v => !local.includes(v)).slice(0, limit)
  const categories = new Map<string, Video[]>()
  for (const category of new Set(videos.flatMap(video => video.categories))) {
    categories.set(category, [])
  }
  for (const video of sorted) {
    for (const category of video.categories) categories.get(category)!.push(video)
  }

  return { local, recent, categories }
}
