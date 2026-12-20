export type FilterOption = {
  id: string
  label: string
  code?: string
  avatar?: boolean
}

type Preferences = { query: string, byCount: boolean }

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC')
    .replace(/[-_]/g, ' ')
}

/** Input is already alphabetized in the current locale. Keep that order for ties. */
export function filterChoices(
  options: FilterOption[],
  counts: Record<string, number> | undefined,
  { query, byCount }: Preferences,
) {
  if (!counts) return []
  const term = normalize(query.trim())
  const count = (id: string) => Object.hasOwn(counts, id) ? counts[id] : 0
  const choices = options.filter(option => {
    if (count(option.id) <= 0) return false
    return !term || normalize([option.label, option.id, option.code].join(' ')).includes(term)
  })
  if (byCount) choices.sort((a, b) => count(b.id) - count(a.id))
  return choices
}
