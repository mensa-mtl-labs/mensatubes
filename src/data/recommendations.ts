import type { Video } from './types'
import { countryForChannel } from './world.ts'

type Reason = { kind: 'speaker' | 'tag' | 'category' | 'title'; value: string }
type Recommendation = Video & { reason: Reason }

const genericTags = new Set(['conference', 'mensa', 'event', 'introduction'])
const ignoredWords = new Set(
  'mensa conference conferences evenement event webinar intelligence day france international video presentation introduction avec dans pour les des une sur par que qui est aux the and with from for how what are this you your der die das und von con los las del para'.split(' '),
)

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

function profile(video: Video) {
  const title = normalize(video.title)
  const speakers = new Set(video.speakers?.map(normalize))
  const names = new Set([...speakers].flatMap(name => name.split(' ')))
  const words = title.split(' ').map(word => word === 'ia' ? 'ai' : word)
  return {
    video,
    title: title.replace(/\bmensa idf\b/g, '').replace(/\s+/g, ' ').trim() || video.id,
    terms: new Set(words.filter(word =>
      (word === 'ai' || word.length >= 3) && !names.has(word) && !ignoredWords.has(word) && !/^\d+$/.test(word))),
    tags: new Set(video.tags?.filter(tag => !genericTags.has(tag))),
    speakers,
    country: countryForChannel(video.channel),
  }
}

type Profile = ReturnType<typeof profile>

function match(source: Profile, candidate: Profile, frequency: Map<string, number>) {
  const { video } = candidate
  const speaker = source.video.speakers?.find(name => candidate.speakers.has(normalize(name)))
  const tags = [...source.tags].filter(tag => candidate.tags.has(tag))
  const sameLanguage = video.language === source.video.language
  const terms = [...source.terms].filter(term => candidate.terms.has(term)
    && (sameLanguage || term === 'ai'))
    .sort((a, b) => frequency.get(a)! - frequency.get(b)!)
  const categories = video.categories.filter(c => source.video.categories.includes(c))
  const subject = categories.find(c => c !== 'Conference' && c !== 'Evenement')
  const category = subject ?? categories[0]

  // Format is a fallback. Language alone never makes a video eligible.
  let reason: Reason
  if (speaker) reason = { kind: 'speaker', value: speaker }
  else if (tags.length) reason = { kind: 'tag', value: tags[0] }
  else if (terms.length) reason = { kind: 'title', value: terms[0] }
  else if (category) reason = { kind: 'category', value: category }
  else return

  const titleScore = terms.reduce((sum, term) => sum + (frequency.get(term)! <= 10 ? 6 : 3), 0)
  const score = (speaker ? 14 : 0) + Math.min(tags.length, 3) * 7
    + Math.min(titleScore, 12) + (subject ? 4 : category ? 1 : 0)
    + (sameLanguage ? 3 : 0)
  return { ...candidate, reason, score }
}

export function recommend(video: Video, catalog: Video[], limit = 6): Recommendation[] {
  const source = profile(video)
  const pool = catalog.map(profile).filter(item =>
    item.video.id !== video.id && item.video.url !== video.url && item.title !== source.title)
  const frequency = new Map<string, number>()
  for (const { terms } of pool) {
    for (const term of terms) frequency.set(term, (frequency.get(term) ?? 0) + 1)
  }

  let candidates = pool.map(item => match(source, item, frequency)).filter(item => item !== undefined)
  const results: Recommendation[] = []
  while (candidates.length && results.length < limit) {
    const best = candidates.reduce((a, b) =>
      b.score > a.score || (b.score === a.score && b.video.id < a.video.id) ? b : a)
    results.push({ ...best.video, reason: best.reason })
    candidates = candidates.filter(item => item.video.id !== best.video.id
      && item.video.url !== best.video.url && item.title !== best.title)
    // Keep strong matches while giving other groups a turn at comparable scores.
    for (const item of candidates) {
      if (item.video.channel === best.video.channel) item.score -= 2
      if (item.country !== 'other' && item.country === best.country) item.score -= 1
    }
  }
  return results
}
