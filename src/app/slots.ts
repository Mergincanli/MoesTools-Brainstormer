// The unit as places to build on: what is on each, and what else could be there. The Forge shows a tile for every slot
// and a list for the one that is open.
import type { Card } from '../core/card.ts'
import { partsOf } from '../core/render-card.ts'
import { optionsAt, type BuiltPart, type Cost } from '../core/workshop.ts'
import { extraGuns, frameId, framesFor, isFrame, isOwn, ownId, refit, rollsFor, swapFrame, swapOwn, takeCard, takeFrame, type Bench, type Lock } from './bench.ts'
import { bodyRows, emptyPlaces, lower, tilesOf, unitPrice, weaponText } from './card-view.ts'
import type { AppData } from './data.ts'

export interface Slot {
  /** What the bench changes: 'body', 'movement', 'primary', 'secondary', 'signature', 'action', or a place of the workshop. */
  at: string
  /** The part of the drawing. */
  tag: string
  group: 'core' | 'ability' | 'extra'
  where: string
  name: string
  text: string
  but?: string | undefined
  more?: string | undefined
  /** A key or a sign instead of a drawing. */
  big?: string | undefined
  cost?: Cost | undefined
  /** What the lock on it keeps: a part of the card, or the part in this place. */
  lock?: Lock | undefined
  kept: boolean
  part?: BuiltPart | undefined
  empty?: boolean
  /** It cannot be changed by itself, only kept. */
  fixed?: boolean
}
const TAG: Record<string, string> = { primary: 'main', secondary: 'secondary', action: 'main', movement: 'drive' }
export const tagOf = (at: string): string => TAG[at] ?? at
/** The place that a part of the drawing belongs to. */
export const placeOf = (tag: string): string => (tag === 'turret' ? 'body' : tag === 'main' ? 'primary' : tag === 'drive' ? 'movement' : tag)

/** Everything on the unit, in the order in which it is built: body, movement, guns, abilities, extra parts. */
export function slotsOf(app: AppData, b: Bench): Slot[] {
  const unit = b.now
  if (!unit) return []
  const rows = bodyRows(app, unit), frame = (at: 'body' | 'movement', where: string): Slot => {
    const r = rows.find(x => x.lock === at), value = r?.value ?? ''
    return { at, tag: tagOf(at), group: 'core', where, name: value.split(',')[0] ?? value, text: `${[value, ...r?.more ?? []].join('. ')}.`, lock: at, kept: b.locked.includes(at) }
  }
  return [frame('body', 'Body'), frame('movement', 'Moves on'), ...tilesOf(app, unit).map((t): Slot => {
    const at = t.own ?? t.at
    return {
      at, tag: tagOf(at), group: t.own === 'primary' || t.own === 'secondary' ? 'core' : t.big ? 'ability' : 'extra', where: t.where, name: t.name, text: t.does || t.more || '', ...(t.does && t.more ? { more: t.more } : {}),
      but: t.but, big: t.big, cost: t.cost, lock: t.lock, kept: t.lock ? b.locked.includes(t.lock) : b.kept.includes(t.at), part: t.part, fixed: !!t.lock && !t.own,
    }
  })]
}
/** The places with nothing on them. */
export const emptySlots = (app: AppData, b: Bench): Slot[] => (b.now ? emptyPlaces(app, b.now).map((e): Slot => ({ at: e.at, tag: tagOf(e.at), group: isOwn(e.at) ? 'core' : 'extra', where: e.name, name: 'Nothing yet', text: 'This place is free.', kept: false, empty: true })) : [])
/** How the main gun fires: a list of its own behind the main gun. */
export function wayOf(b: Bench): Slot | null {
  const p = b.now?.build.parts.find(x => x.at === 'action')
  return p ? { at: 'action', tag: 'main', group: 'core', where: 'How it fires', name: p.name, text: p.does, but: p.drawback, kept: b.kept.includes('action'), part: p } : null
}

export interface Option {
  key: string; name: string; text: string
  kind: 'gun' | 'gear' | 'other'
  but?: string | undefined; more?: string | undefined; cost?: Cost | undefined
  /** With how many of the unit's parts it works together. */
  pairs: number
  /** The bench with this on it. */
  next: Bench
  power: number; price: string
}
/** What to look for before a list of the dice stops. */
const LOOKS = 60

/** What else can go in a place, one by one. Parts are there at once. Guns, signatures and bodies belong to the generator's rules,
 *  so the dice look for them: then many a look finds nothing new (undefined). met: what an earlier look has found. */
export function* optionsFor(app: AppData, b: Bench, at: string, { newSeed, met = new Set<string>(), looks = LOOKS }: { newSeed: () => string; met?: Set<string>; looks?: number }): Generator<Option | undefined> {
  const unit = b.now
  if (!unit) return
  const w = app.words, made = (o: Omit<Option, 'next' | 'power' | 'price'>, next: Bench): Option => ({ ...o, next, power: next.now?.build.power ?? 0, price: next.now ? unitPrice(app, next.now) : '' })
  if (isFrame(at)) {
    met.add(frameId(at, unit.card))
    const next = framesFor(app, b, at, newSeed), row = at === 'body' ? 'body' : 'movement'
    for (let i = 0; i < looks; i++) {
      const u = next(), id = u && frameId(at, u.card)
      if (!u || !id || met.has(id)) { yield undefined; continue }
      met.add(id)
      const r = bodyRows(app, u).find(x => x.lock === row), [name = '', ...rest] = (r?.value ?? '').split(', ')
      const old = tilesOf(app, unit), lost = old.filter(t => t.own && t.own !== 'secondary' && !tilesOf(app, u).some(x => x.own === t.own && x.name === t.name)).map(t => lower(t.where))
      yield made({ key: id, name, text: [rest.join(', '), ...r?.more ?? []].filter(Boolean).join('. '), kind: 'other', pairs: 0, ...(lost.length ? { but: `It comes with another ${lost.join(' and ')}.` } : {}) }, takeFrame(b, u))
    }
  } else if (isOwn(at)) {
    met.add(ownId(at, unit.card))
    const next = rollsFor(app, unit.card, at, newSeed)
    for (let i = 0; i < looks; i++) {
      const card: Card | undefined = next(), id = card && ownId(at, card)
      if (!card || id === undefined || met.has(id)) { yield undefined; continue }
      met.add(id)
      const gun = at === 'signature' ? undefined : partsOf(card).armament[at], s = card.text.signature
      yield made({ key: id || 'nothing', kind: 'other', pairs: 0, ...(at === 'signature' ? { name: s.name, text: s.effect, more: w.pattern(partsOf(card).signature.pattern) } : gun ? { name: w.label('weapon-families', gun.family), text: weaponText(app, gun) } : { name: 'Nothing there', text: 'The unit goes without it.' }) }, takeCard(app, b, at, card))
    }
  } else {
    // Another gun is fired by whoever fires the one that is there.
    const was = extraGuns(unit.build).find(p => p.at === at)?.hand, hand = was ?? b.picks.self === 0
    for (const o of optionsAt(app.shop, unit.card, unit.build, at)) {
      if (unit.build.parts.some(p => p.at === at && p.id === o.id && p.family === o.family)) continue
      yield made({ key: `${o.id} ${o.family ?? ''}`, name: o.name, text: o.does, but: o.drawback, kind: o.kind === 'gun' ? 'gun' : o.kind === 'fitting' ? 'gear' : 'other', pairs: o.pairs, ...(o.kind === 'action' ? {} : { cost: o.cost }) }, refit(app, b, at, { ...o, ...(o.kind === 'gun' ? { hand } : {}) }))
    }
  }
}

export type Sort = 'pairs' | 'price' | 'name'
/** The options that have the words in them, in the order that was asked for. */
export function sorted(list: readonly Option[], { words = '', kind = '', sort = 'pairs' }: { words?: string; kind?: string; sort?: Sort }): Option[] {
  const q = words.trim().toLowerCase(), price = (o: Option): number => (o.cost ? o.cost.price + o.cost.speed : 0), found = list.filter(o => (!kind || o.kind === kind) && (!q || `${o.name} ${o.text} ${o.but ?? ''}`.toLowerCase().includes(q)))
  return found.every(o => o.kind === 'other' && !o.pairs) ? found : found.sort((a, b) => (sort === 'price' ? price(a) - price(b) : sort === 'pairs' ? b.pairs - a.pairs : 0) || a.name.localeCompare(b.name, 'en'))
}

/** Another one in the same place, by the dice. */
export const swapAt = (app: AppData, b: Bench, at: string, newSeed: () => string): Bench => (isFrame(at) ? swapFrame(app, b, at, newSeed) : isOwn(at) ? swapOwn(app, b, at, newSeed) : refit(app, b, at))
