// The board: the cards that are saved, in four columns, with notes, tags and stars. It is kept in the browser in the
// shape of schemas/board.schema.json, with the version of that shape, and an export is the same JSON. Every function
// gives back a new board. Nothing here touches the browser: the screen saves what it gets.
import type { Card } from '../core/card.ts'
import { cyrb128 } from '../core/dice.ts'
import { hintsOf } from '../core/hints.ts'
import { partsOf } from '../core/render-card.ts'
import type { GeneratorData } from '../core/types.ts'
import { withBuild, type Build } from '../core/workshop.ts'
import type { Unit } from './bench.ts'

export const BOARD_VERSION = '1.0.0'
export const COLUMNS = ['ideas', 'promising', 'shortlist', 'rejected'] as const
export type Column = (typeof COLUMNS)[number]
export type Origin = 'rolled' | 'duplicate' | 'remix' | 'manual'

/** A card of the board always has its parts from the workshop, however few. */
export type BuiltCard = Card & { build: Build }
export interface BoardCard {
  card: BuiltCard
  column: Column
  position: number
  notes: string
  tags: string[]
  stars: number
  origin: Origin
  parent_id?: string
  edited_fields?: string[]
  added_at: string
  updated_at?: string
}
export interface Board { schema_version: string; app_version?: string; saved_at: string; cards: BoardCard[] }

/** When something happened, and a source of new ids: given by the caller, so the tests can choose them. */
export interface Now { at: string; id: string }
export const rightNow = (): Now => ({ at: new Date().toISOString(), id: crypto.randomUUID() })

export const emptyBoard = (at: string): Board => ({ schema_version: BOARD_VERSION, saved_at: at, cards: [] })
export const inColumn = (b: Board, column: Column): BoardCard[] => b.cards.filter(c => c.column === column).sort((x, y) => x.position - y.position)
export const cardOf = (b: Board, id: string): BoardCard | undefined => b.cards.find(c => c.card.id === id)
export const tagsOf = (b: Board): string[] => [...new Set(b.cards.flatMap(c => c.tags))].sort((x, y) => x.localeCompare(y, 'en'))

/** Positions count from 0 in each column, without gaps. */
function numbered(b: Board, at: string): Board {
  const place = new Map(COLUMNS.flatMap(k => inColumn(b, k).map((c, i) => [c.card.id, i] as const)))
  return { ...b, saved_at: at, cards: b.cards.map(c => ({ ...c, position: place.get(c.card.id) ?? c.position })) }
}

/** The unit as a card of its own: its parts on it, and an id that says which parts those are. */
export function cardFrom(unit: Unit): BuiltCard {
  const parts = Object.fromEntries(unit.build.parts.map(p => [p.at, { id: p.id, ...(p.family ? { family: p.family } : {}), ...(p.kind === 'gun' ? { hand: !!p.hand } : {}) }]))
  return withBuild(unit.card, unit.build, { keep: parts }) as BuiltCard
}
/** A card of the board back on the bench. */
export function unitFrom(saved: BuiltCard): Unit {
  const { build, ...card } = saved
  return { card, build, seed: card.seed, seen: {}, home: card.id }
}
/** The card on the board that is this unit, if it is there: the one it was opened from, or the one with the same parts. */
export const onBoard = (b: Board, unit: Unit): BoardCard | undefined => (unit.home ? cardOf(b, unit.home) : undefined) ?? cardOf(b, cardFrom(unit).id)

/** Puts a unit on top of the ideas. A unit that is on the board already stays where it is. */
export function pin(b: Board, unit: Unit, now: Now): Board {
  if (onBoard(b, unit)) return b
  const card = cardFrom(unit), origin: Origin = card.inspiration.remix_parts?.length ? 'remix' : 'rolled'
  return numbered({ ...b, cards: [{ card, column: 'ideas', position: -1, notes: '', tags: [], stars: 0, origin, added_at: now.at }, ...b.cards] }, now.at)
}
export function remove(b: Board, id: string, at: string): Board {
  return numbered({ ...b, cards: b.cards.filter(c => c.card.id !== id) }, at)
}
/** Puts a card back that was taken off, on its old place. What happened on the board in the meantime stays. */
export function putBack(b: Board, was: BoardCard, at: string): Board {
  return cardOf(b, was.card.id) ? b : numbered({ ...b, cards: [...b.cards, { ...was, position: was.position - .5 }] }, at)
}
/** Moves a card to a column: before another card, or to the end. */
export function move(b: Board, id: string, column: Column, before: string | undefined, at: string): Board {
  const me = cardOf(b, id)
  if (!me || before === id) return b
  const rest = inColumn(b, column).filter(c => c !== me), i = rest.findIndex(c => c.card.id === before)
  rest.splice(i < 0 ? rest.length : i, 0, me)
  const place = new Map(rest.map((c, n) => [c.card.id, n]))
  return numbered({ ...b, cards: b.cards.map(c => (place.has(c.card.id) ? { ...c, column, position: place.get(c.card.id) as number, ...(c === me && c.column !== column ? { updated_at: at } : {}) } : c)) }, at)
}
export function change(b: Board, id: string, more: Partial<Pick<BoardCard, 'notes' | 'tags' | 'stars'>>, at: string): Board {
  return { ...b, saved_at: at, cards: b.cards.map(c => (c.card.id === id ? { ...c, ...more, ...(more.tags ? { tags: cleanTags(more.tags) } : {}), updated_at: at } : c)) }
}
export const cleanTags = (tags: readonly string[]): string[] => [...new Set(tags.map(t => t.trim().replace(/\s+/g, ' ')).filter(Boolean))]

const idFor = (parent: string, now: Now): string => `card-${cyrb128(`${parent}|${now.id}`).map(n => n.toString(16).padStart(8, '0')).join('')}`
/** A copy right under the card, with a name that says so. */
export function duplicate(b: Board, id: string, now: Now): Board {
  const me = cardOf(b, id)
  if (!me) return b
  const card = structuredClone(me.card)
  card.id = idFor(id, now)
  card.text.name = `${card.text.name} copy`
  const copy: BoardCard = { ...structuredClone(me), card, origin: 'duplicate', parent_id: id, position: me.position + .5, added_at: now.at }
  delete copy.updated_at
  return numbered({ ...b, cards: [...b.cards, copy] }, now.at)
}

// ---------------------------------------------------------------- by hand

/** What can be changed by hand: the words, and three parts whose price the hints work out again. */
export interface Edits { name: string; pitch: string; asUser: string; tier: string; speed: string; armour: string }
export function editsOf(card: BuiltCard): Edits {
  const p = partsOf(card)
  return { name: card.text.name, pitch: card.build.pitch, asUser: card.text.how_it_plays.as_user, tier: p.tier, speed: p.mobility.speed, armour: p.armour.class }
}
/** By field: the name the board's schema has for it. */
const FIELD: Record<keyof Edits, string> = { name: 'name', pitch: 'pitch', asUser: 'how_it_plays', tier: 'tier', speed: 'speed', armour: 'armour' }

/** The card with these edits. An empty text keeps the old one. A changed part changes the price, the power and the complexity. */
export function edited(data: GeneratorData, card: BuiltCard, e: Edits): BuiltCard {
  const next = structuredClone(card), was = editsOf(card), p = partsOf(next)
  next.text.name = e.name.trim() || was.name
  next.build.pitch = e.pitch.trim().length >= 10 ? e.pitch.trim() : was.pitch
  next.text.how_it_plays.as_user = e.asUser.trim() || was.asUser
  if (e.tier === was.tier && e.speed === was.speed && e.armour === was.armour) return next
  p.tier = e.tier
  p.mobility.speed = e.speed
  p.armour.class = e.armour
  const before = hintsOf(data, card), h = hintsOf(data, next)
  next.balance = { cost_band: h.cost_band, power: h.power, complexity: h.complexity, keys: h.keys, flags: [...new Set(h.flags.map(f => f.id))] }
  next.build.power = Math.max(1, Math.min(10, card.build.power + h.power - before.power))
  return next
}
export function edit(data: GeneratorData, b: Board, id: string, e: Edits, at: string): Board {
  const me = cardOf(b, id)
  if (!me) return b
  const card = edited(data, me.card, e), was = editsOf(me.card), now = editsOf(card)
  const fields = (Object.keys(FIELD) as (keyof Edits)[]).filter(k => was[k] !== now[k]).map(k => FIELD[k])
  if (!fields.length) return b
  return { ...b, saved_at: at, cards: b.cards.map(c => (c === me ? { ...c, card, edited_fields: [...new Set([...(c.edited_fields ?? []), ...fields])], updated_at: at } : c)) }
}

// ---------------------------------------------------------------- saving, loading, export and import

/** By version: what makes a board of that version one of the next. Empty while there has been one version only. */
export const MIGRATIONS: Record<string, { to: string; change: (b: Record<string, unknown>) => Record<string, unknown> }> = {}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const parts = (v: string): number[] => v.split('.').map(Number)
const isNewer = (v: string): boolean => { const [a, b] = [parts(v), parts(BOARD_VERSION)]; return (a[0] ?? 0) > (b[0] ?? 0) || (a[0] === b[0] && (a[1] ?? 0) > (b[1] ?? 0)) }

/** What the app needs of a card to show it. A card that lacks it is left out, and the reader says how many. */
function isBoardCard(x: unknown): x is BoardCard {
  if (!isObject(x) || !isObject(x.card)) return false
  const c = x.card as Partial<BuiltCard>
  return typeof c.id === 'string' && isObject(c.parts) && isObject(c.parts.armament) && isObject(c.parts.mobility) && isObject(c.text) && typeof c.text.name === 'string'
    && isObject(c.text.how_it_plays) && isObject(c.matchups) && isObject(c.balance) && isObject(c.inspiration) && isObject(c.build) && Array.isArray(c.build.parts)
}
const text = (x: unknown): string => (typeof x === 'string' ? x : '')
function tidy(c: BoardCard, at: string): BoardCard {
  return {
    ...c,
    column: COLUMNS.includes(c.column) ? c.column : 'ideas',
    position: Number.isInteger(c.position) ? c.position : 0,
    notes: text(c.notes), tags: Array.isArray(c.tags) ? cleanTags(c.tags.filter(t => typeof t === 'string')) : [],
    stars: Number.isInteger(c.stars) ? Math.max(0, Math.min(5, c.stars)) : 0,
    origin: (['rolled', 'duplicate', 'remix', 'manual'] as const).includes(c.origin) ? c.origin : 'manual',
    added_at: text(c.added_at) || at,
  }
}

export type Read = { ok: true; board: Board; lost: number } | { ok: false; problem: 'not-json' | 'not-a-board' | 'newer' }
/** Reads a saved or exported board, of this version or an older one. lost: how many cards could not be read, or could
 *  not be shown: `shows` tries that, so that one broken card never stops the app. */
export function readBoard(json: string, at: string, shows: (c: BoardCard) => boolean = () => true): Read {
  let raw: unknown
  try { raw = JSON.parse(json) } catch { return { ok: false, problem: 'not-json' } }
  if (!isObject(raw) || !Array.isArray(raw.cards) || typeof raw.schema_version !== 'string') return { ok: false, problem: 'not-a-board' }
  for (let step = MIGRATIONS[raw.schema_version as string]; step; step = MIGRATIONS[step.to]) raw = { ...step.change(raw as Record<string, unknown>), schema_version: step.to }
  const found = raw as unknown as Board
  if (isNewer(found.schema_version)) return { ok: false, problem: 'newer' }
  const seen = new Set<string>()
  const cards = found.cards.filter(isBoardCard).filter(c => !seen.has(c.card.id) && seen.add(c.card.id)).map(c => tidy(c, at)).filter(shows)
  return { ok: true, lost: found.cards.length - cards.length, board: numbered({ schema_version: BOARD_VERSION, saved_at: text(found.saved_at) || at, cards }, text(found.saved_at) || at) }
}
export const writeBoard = (b: Board, appVersion: string): string => JSON.stringify({ schema_version: b.schema_version, app_version: appVersion, saved_at: b.saved_at, cards: b.cards })

/** Adds the cards of another board under the ones that are there. Cards that are on the board already are left out. */
export function addBoard(b: Board, other: Board, at: string): { board: Board; added: number; known: number } {
  const fresh = other.cards.filter(c => !cardOf(b, c.card.id))
  const after = new Map(COLUMNS.map(k => [k, inColumn(b, k).length]))
  const board = numbered({ ...b, cards: [...b.cards, ...fresh.map(c => ({ ...c, position: c.position + (after.get(c.column) ?? 0) }))] }, at)
  return { board, added: fresh.length, known: other.cards.length - fresh.length }
}
