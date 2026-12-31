// The app's data: what scripts/lib/app-data.mjs makes, with the lookups that the screens use.
import { indexOf, type Index } from '../core/data.ts'
import { labeller, type Labels } from '../core/render-card.ts'
import type { GeneratorData } from '../core/types.ts'
import type { WorkshopData } from '../core/workshop.ts'

export interface RealUnit { name: string; game: string }
export interface GeneratorFile {
  generator: GeneratorData
  workshop: WorkshopData
  names: { units: Record<string, RealUnit>; games: Record<string, string> }
}

export interface Reason { ref: string; why: string }
export interface LibraryUnit {
  id: string; name: string; game: string; faction: string; sides: string[]; class: string; role: string; also: string[]
  tier: string | null; cost: string | null; base: string; speed: string; plan: string; size: string; armour: string; crew: string
  guns: { slot: string; family: string; text: string }[]
  abilities: { name: string; kind: string; text: string; patterns: string[] }[]
  good: Reason[]; bad: Reason[]; beatenBy: Reason[]; beats: Reason[]; goesWith: Reason[]
  memorable: string; asPlayer: string; sources: { url: string; title: string }[]
  /** For a unit of a realistic game: the model of the real thing it shows, and whose colours it wears. */
  real?: { model: string; army: string }
}
export interface LibraryAbility {
  id: string; name: string; kind: string; text: string; short: string; asUser: string[]; asTarget: string[]; counterplay: string[]
  team: { level: string; text: string }; build: string; fit: { score: number; why: string }
  classes: string[]; rarity: string; tier: string
  versions: { name: string; text: string }[]; units: string[]; related: string[]
}
export interface Library { units: LibraryUnit[]; abilities: LibraryAbility[] }

export interface Named { id: string; name: string }
/** One real tank, vehicle, gun or soldier. from: its first year. kind: only when it is not the family's. also: a family it could be in too. */
export interface Variant {
  id: string; name: string; from: number; kind?: string; facts: string; look: string; colours: string; also?: string; refs: string[]
  /** Every game unit that shows it. known: it has a card in the library. */
  units: { id: string; name: string; known?: true }[]
}
export interface Family { id: string; era: string; nation: string; kind: string; name: string; about: string; variants: Variant[] }
export interface Realism {
  eras: Named[]; nations: Named[]; kinds: Named[]
  games: { id: string; name: string; tag: string }[]
  /** The names of the armies whose colours a model can wear. */
  armies: Record<string, string>
  /** The sides of the games, such as 'coh3.dak'. army: whose colours they wear; null: those of each country. */
  sides: Record<string, { name: string; army: string | null }>
  families: Family[]
}

/** A researched unit or an ability, as a remix names it. */
export type Ref = `unit:${string}` | `pattern:${string}`
export interface Thing { ref: Ref; name: string }

export interface AppData {
  gen: GeneratorData
  shop: WorkshopData
  names: GeneratorFile['names']
  words: Labels
  index: Index
  /** Everything a remix can take, by name. */
  things: readonly Thing[]
}

/** The ability behind the generator's switch 'leader' (rule A13): the match is lost when the unit falls. */
export const LEADER = 'lose-match-on-death'

/** Every researched unit and every ability that a remix can take, each with a name of its own. */
function thingsOf({ generator, names }: GeneratorFile): Thing[] {
  const units = Object.entries(names.units).filter(([id]) => generator.units[id]).map(([id, u]): Thing => ({ ref: `unit:${id}`, name: `${u.name} (${names.games[u.game] ?? u.game})` }))
  const abilities = generator.patterns.filter(p => p.generator && p.status !== 'merged' && p.status !== 'rejected' && p.id !== LEADER)
    .map((p): Thing => ({ ref: `pattern:${p.id}`, name: `${p.name} (ability)` }))
  const all = [...units, ...abilities], count = new Map<string, number>()
  for (const x of all) count.set(x.name, (count.get(x.name) ?? 0) + 1)
  // Two units of one game can share a name: then the side says which.
  return all.map(x => ((count.get(x.name) ?? 0) > 1 ? { ...x, name: x.name.replace(/\)$/, `, ${x.ref.split('.')[1]})`) } : x))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
}

export function appData(file: GeneratorFile): AppData {
  return { gen: file.generator, shop: file.workshop, names: file.names, words: labeller(file.generator), index: indexOf(file.generator), things: thingsOf(file) }
}

/** The name of a thing: a unit's own name, or an ability's. */
export function nameOf(app: AppData, ref: string): string {
  const id = ref.slice(ref.indexOf(':') + 1)
  return ref.startsWith('unit:') ? app.names.units[id]?.name ?? id : app.words.pattern(id)
}

/** The terms of a word list that a unit of the generator can have: not the ones that only the research uses. */
export function choicesOf(app: AppData, list: string): { id: string; label: string }[] {
  return (app.gen.vocab[list]?.terms ?? []).filter(t => !(t as { research_only?: boolean }).research_only && !/research only/i.test(t.label ?? ''))
    .map(t => ({ id: t.id, label: list === 'tiers' ? `Tier ${t.id.slice(1)}` : t.label ?? t.id }))
}

/** The label of the band a price ends on: the card's own, and what the parts add. */
export function priceOf(app: AppData, band: string, steps: number): string {
  const bands = app.gen.vocab['cost-bands']?.terms ?? []
  const at = Math.min(bands.length - 1, bands.findIndex(b => b.id === band) + steps)
  return bands[at]?.label ?? band
}
