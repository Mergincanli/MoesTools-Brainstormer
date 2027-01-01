// The realism section: the real things behind the units of realistic war games, found by words and by filters, and always kept together by family.
import type { Family, Named, Realism, Variant } from './data.ts'
import type { Filter, Wanted } from './library.ts'

/** A family with those of its variants that were found, by year. */
export interface Found { family: Family; variants: Variant[] }
/** A country with its families. kinds: for the jump links, each with the family it starts at. */
export interface Country { nation: Named; kinds: (Named & { at: string })[]; found: Found[] }

const uniq = <T>(xs: readonly T[]): T[] => [...new Set(xs)]
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
export const labelOf = (list: readonly Named[], id: string): string => list.find(x => x.id === id)?.name ?? id

/** The side of a game unit, such as 'coh3.dak', and its game. */
export const sideOf = (unit: string): string => unit.split('.').slice(0, 2).join('.')
export const gameOf = (unit: string): string => unit.split('.')[0] ?? unit
export const kindOf = (f: Family, v: Variant): string => v.kind ?? f.kind
/** The games that show a variant, in the order of the file. */
export const gamesOf = (real: Realism, v: Variant): Realism['games'] => real.games.filter(g => v.units.some(u => gameOf(u.id) === g.id))

// ---- pictures

/** The id of its model in kit/units. */
export const modelOf = (f: Family, v: Variant): string => `${f.era}/${f.id}/${v.id}`
/** The armies that use it: first its own country's, or the one that uses it when its own does not. A country without an army in the games keeps its own colours. */
export function armiesOf(real: Realism, f: Family, v: Variant): string[] {
  const users = uniq(v.units.map(u => real.sides[sideOf(u.id)]?.army ?? f.nation))
  const own = users.includes(f.nation) || !Object.values(real.sides).some(s => s.army === f.nation)
  return own ? uniq([f.nation, ...users]) : users
}
/** The armies to choose from: those whose colours are not the same. paints: the other colours of its model, by army. */
export function coloursOf(armies: readonly string[], paints: Partial<Record<string, unknown>> = {}): string[] {
  const plain = armies.find(a => !paints[a])
  return armies.filter(a => a === plain || paints[a])
}

// ---- words

/** Its name on a small card: without what is in brackets, unless a relative then has the same name. */
export function shortName(f: Family, v: Variant): string {
  const cut = (x: Variant): string => x.name.replace(/\s\((?:[^()]|\([^()]*\))*\)/g, '')
  return f.variants.some(x => x !== v && cut(x) === cut(v)) ? v.name : cut(v)
}
/** The facts as short lines. A dot after a short form, such as No. 4, ends nothing. */
export const factsOf = (facts: string): string[] =>
  facts.replace(/\.$/, '').split(/;\s+|(?<!\b(?:No|Nos|Mk|Ausf|Ah|Kfz|St|approx))\.\s+(?=[A-Z0-9(])/).map(x => capital(x.trim())).filter(Boolean)

const SITES: Record<string, string> = { 'en.wikipedia.org': 'Wikipedia', 'ru.wikipedia.org': 'Wikipedia in Russian', 'commons.wikimedia.org': 'Photos on Wikimedia Commons' }
/** The name of a page, from its address. */
export function pageOf(url: string): string {
  const { hostname, pathname } = new URL(url), site = SITES[hostname]
  let last = pathname.split('/').filter(Boolean).at(-1) ?? ''
  try { last = decodeURIComponent(last) } catch { /* an odd address stays as it is */ }
  return site ? `${site}: ${last.replace(/^Category:/, '').replace(/_/g, ' ')}` : hostname.replace(/^www\./, '')
}

// ---- finding

const FILTER: Record<string, (f: Family, v: Variant, x: string) => boolean> = {
  nation: (f, _, x) => f.nation === x,
  kind: (f, v, x) => kindOf(f, v) === x,
  game: (_, v, x) => v.units.some(u => gameOf(u.id) === x),
}
/** The filters, each with the values that something in this era has, in the order of the file. */
export function filtersOf(real: Realism, era: string): Filter[] {
  const all = real.families.filter(f => f.era === era).flatMap(f => f.variants.map((v): [Family, Variant] => [f, v]))
  const from = (id: string, name: string, list: readonly Named[]): Filter => ({ id, name, options: list.filter(x => all.some(([f, v]) => FILTER[id]?.(f, v, x.id))).map(x => ({ id: x.id, label: x.name })) })
  return [from('nation', 'Country', real.nations), from('kind', 'Kind', real.kinds), from('game', 'Game', real.games.map(g => ({ id: g.id, name: `${g.name} (${g.tag})` })))]
}

/** Every word of a variant that a search looks in, made once. How it looks is left out: that names its relatives. */
const texts = new WeakMap<Variant, string>()
function textOf(real: Realism, f: Family, v: Variant): string {
  let text = texts.get(v)
  if (text === undefined) {
    text = [v.name, f.name, f.about, labelOf(real.nations, f.nation), labelOf(real.kinds, f.kind), labelOf(real.kinds, kindOf(f, v)), v.from, v.facts, ...v.units.map(u => u.name), ...gamesOf(real, v).flatMap(g => [g.name, g.tag])].join(' ').toLowerCase()
    texts.set(v, text)
  }
  return text
}
/** The families of an era with the variants that have every word that was typed and pass every filter. */
export function find(real: Realism, era: string, words: string, on: Wanted): Found[] {
  const each = words.toLowerCase().split(/\s+/).filter(Boolean), wanted = Object.entries(on).filter((x): x is [string, string] => !!x[1])
  const hit = (f: Family, v: Variant): boolean => wanted.every(([k, x]) => FILTER[k]?.(f, v, x) ?? true) && each.every(w => textOf(real, f, v).includes(w))
  return real.families.filter(f => f.era === era).map(family => ({ family, variants: family.variants.filter(v => hit(family, v)) })).filter(x => x.variants.length)
}
/** What was found, by country, in the order of the file. */
export function byCountry(real: Realism, found: readonly Found[]): Country[] {
  return uniq(found.map(x => x.family.nation)).map(id => {
    const here = found.filter(x => x.family.nation === id)
    return { nation: { id, name: labelOf(real.nations, id) }, found: here, kinds: uniq(here.map(x => x.family.kind)).map(k => ({ id: k, name: labelOf(real.kinds, k), at: here.find(x => x.family.kind === k)?.family.id ?? '' })) }
  })
}
