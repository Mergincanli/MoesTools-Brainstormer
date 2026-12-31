// The library: finding a researched unit or an ability by words and by filters.
import type { AppData, Library, LibraryAbility, LibraryUnit } from './data.ts'

export type Shelf = 'units' | 'abilities'
/** The filters that are on, by name; '' or left out is off. */
export type Wanted = Partial<Record<string, string>>
export interface Filter { id: string; name: string; options: { id: string; label: string }[] }

const uniq = (xs: string[]): string[] => [...new Set(xs)]
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

export const kindLabel = (app: AppData, kind: string): string => { const l = app.words.label('pattern-categories', kind); return l === kind ? capital(kind.replace(/-/g, ' ')) : l }
export const gameTitle = (app: AppData, id: string): string => app.names.games[id] ?? id

const UNIT: Record<string, (u: LibraryUnit, v: string) => boolean> = {
  game: (u, v) => u.game === v,
  class: (u, v) => u.class === v,
  role: (u, v) => u.role === v || u.also.includes(v),
  tier: (u, v) => u.tier === v,
  side: (u, v) => u.sides.includes(v),
}
const ABILITY: Record<string, (a: LibraryAbility, v: string) => boolean> = {
  kind: (a, v) => a.kind === v,
  class: (a, v) => a.classes.includes(v),
  fit: (a, v) => a.fit.score >= Number(v),
  rarity: (a, v) => a.rarity === v,
}

/** The units on the shelf. Those of the realistic games are in the realism section; here they only open from a link. */
export const unitsOn = (lib: Library): LibraryUnit[] => lib.units.filter(u => !u.real)

/** The filters of a shelf, each with the values that are on it. */
export function filtersOf(app: AppData, lib: Library, shelf: Shelf): Filter[] {
  const from = (id: string, name: string, ids: string[], label: (id: string) => string): Filter =>
    ({ id, name, options: uniq(ids).map(x => ({ id: x, label: label(x) })).sort((a, b) => a.label.localeCompare(b.label, 'en')) })
  const word = (list: string) => (id: string): string => app.words.label(list, id)
  const units = unitsOn(lib)
  if (shelf === 'units') return [
    from('game', 'Game', units.map(u => u.game), id => gameTitle(app, id)),
    from('class', 'Class', units.map(u => u.class), word('classes')),
    from('role', 'Role', units.flatMap(u => [u.role, ...u.also]), word('roles')),
    from('tier', 'Tier', units.flatMap(u => (u.tier ? [u.tier] : [])), id => `Tier ${id.slice(1)}`),
    from('side', 'Fits side', units.flatMap(u => u.sides), word('faction-flavours')),
  ]
  return [
    from('kind', 'Kind', lib.abilities.map(a => a.kind), id => kindLabel(app, id)),
    from('class', 'Works for', lib.abilities.flatMap(a => a.classes), word('classes')),
    { id: 'fit', name: 'Fun in a shooter', options: [{ id: '5', label: '5 of 5' }, { id: '4', label: '4 or more' }, { id: '3', label: '3 or more' }] },
    { id: 'rarity', name: 'How common', options: uniq(lib.abilities.map(a => a.rarity)).map(id => ({ id, label: capital(app.words.label('rarities', id)) })) },
  ]
}

/** Every word of a unit or an ability that a search looks in, made once. */
const texts = new WeakMap<object, string>()
function textOf(app: AppData, x: LibraryUnit | LibraryAbility): string {
  const known = texts.get(x)
  if (known !== undefined) return known
  const words = 'guns' in x
    ? [x.name, gameTitle(app, x.game), x.faction, x.memorable, x.asPlayer, ...x.guns.flatMap(g => [app.words.label('weapon-families', g.family), g.text]), ...x.abilities.flatMap(a => [a.name, a.text])]
    : [x.name, kindLabel(app, x.kind), x.text, x.short, ...x.versions.flatMap(v => [v.name, v.text])]
  const all = words.join(' ').toLowerCase()
  texts.set(x, all)
  return all
}

/** The things on a shelf that have every word that was typed and pass every filter. A name that starts with the words comes first. */
export function find(app: AppData, lib: Library, shelf: 'units', words: string, on: Wanted): LibraryUnit[]
export function find(app: AppData, lib: Library, shelf: 'abilities', words: string, on: Wanted): LibraryAbility[]
export function find(app: AppData, lib: Library, shelf: Shelf, words: string, on: Wanted): (LibraryUnit | LibraryAbility)[] {
  const q = words.trim().toLowerCase(), each = q.split(/\s+/).filter(Boolean)
  const wanted = Object.entries(on).filter((x): x is [string, string] => !!x[1])
  const hit = (x: LibraryUnit | LibraryAbility): boolean => each.every(w => textOf(app, x).includes(w))
  const found = shelf === 'units'
    ? unitsOn(lib).filter(u => wanted.every(([k, v]) => UNIT[k]?.(u, v) ?? true) && hit(u))
    : lib.abilities.filter(a => wanted.every(([k, v]) => ABILITY[k]?.(a, v) ?? true) && hit(a))
  if (!q) return found
  const rank = (x: { name: string }): number => { const n = x.name.toLowerCase(); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2 }
  return [...found].sort((a, b) => rank(a) - rank(b))
}
