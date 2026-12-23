// The workshop: what is fitted on a rolled card (docs/workshop-rules.md).
//
// A card of the rule sheet has at most two weapons and says of each only its family, damage and range. The workshop
// takes such a card and builds the rest of the unit on it: how the main weapon fires, guns that shoot by themselves (so
// they need no key, decision 1B), gear for each place on the unit, from spice 3 on a rule-breaker, and the choice at
// the first rank. Each part has tags for what it gives and what it wants (data/workshop). The picks go to parts that
// want what the others give, and every such pair becomes a sentence.
//
// forge() also looks at a few cards before it takes one: a card whose signature suits its class and its gun is taken
// before one whose parts have nothing to do with each other. Everything is drawn from the same seeded dice as the card,
// so the same request always gives the same unit. Like the rest of src/core, the module is pure: the caller loads the data.
import type { Card as AnyCard } from './card.ts'
import { diceFor, type Dice } from './dice.ts'
import { roll, type RollResult } from './roll.ts'
import type { GeneratorData, RollRequest } from './types.ts'

interface CardWeapon { family: string; range: string | null; can_target: string[] }
interface CardAbility { pattern: string; variant: string | null }
/** The card's parts that the workshop reads (the card schema's shape; card.ts keeps them as plain data). */
interface Card extends Omit<AnyCard, 'parts'> {
  parts: {
    class: string; tier: string; flavour: string
    roles: { primary: string }; body: { plan: string; size: string }; mobility: { speed: string }; armour: { class: string }; sensors: { sight: string }
    armament: { primary: CardWeapon | null; secondary: CardWeapon | null; conditional?: { weapon: CardWeapon }[] }
    signature: CardAbility; abilities: CardAbility[]
  }
}

interface Tagged { gives: string[]; wants: string[] }
interface Item extends Tagged { id: string; name: string; does: string; price: string }
export interface Fitting extends Item { slot: string; classes: string[]; say: string; many: boolean; draw: string }
export interface Gun extends Item { slot: string; classes: string[]; families: string[]; draw: string }
export interface Action extends Item { families: string[]; fire: string }
export interface Twist extends Item { classes: string[]; say: string; many: boolean }
interface FamilyWords extends Tagged { say: string; many: boolean; one: string; several: string; draw: string }

export interface WorkshopData {
  rules: {
    parts: { min: number; max: number; default: number }
    /** From how many parts on the unit has one, two, three extra guns, by class. */
    guns_from: Record<string, number[]>
    /** In 100, by spice. */
    twist_chance: number[]
    /** How many cards forge() looks at. */
    candidates: number
    weights: Record<'link' | 'link_cap' | 'dice' | 'gun_wanted' | 'gun_spare' | 'twin' | 'feel_up' | 'feel_down' | 'unarmed' | 'extra_link' | 'favoured', number>
  }
  parts: { fittings: Fitting[]; guns: Gun[]; actions: Action[]; twists: Twist[] }
  words: {
    families: Record<string, FamilyWords>
    patterns: Record<string, Tagged>
    links: { gives: string; wants: string; text: string }[]
    slots: Record<string, Record<string, string>>
    roles: Record<string, string>
    /** By body plan, or by class and plan ("walker/hull-turret") where the plan alone would say the wrong thing. */
    bodies: Record<string, string>
    feel: Record<string, { up: string[]; down: string[] }>
    fight: Record<'in' | 'strike' | 'turn' | 'out', Record<string, string>>
    holes: Record<string, string>
  }
}

/** One part that is kept: by its id, and a gun with its family. */
export interface Kept { id: string; family?: string }
export interface WorkshopRequest {
  /** How many parts are added to the card's own (rules.parts). */
  parts?: number
  /** Parts that stay, by place ("action", "twist", or a slot; "inside" and "inside2"). null keeps a place empty. */
  keep?: Record<string, Kept | null>
  /** Places to fill with another part: the ids that place has had, which it does not get again. */
  swap?: Record<string, string[]>
}

export interface BuiltPart {
  /** The place: "action", "twist" or a slot. */
  at: string
  kind: 'action' | 'gun' | 'fitting' | 'twist'
  id: string
  name: string
  /** The place's name for this class, such as "Roof" or "Helmet". */
  where: string
  family?: string
  does: string
  price: string
  draw: string
  fire?: string
}
export interface Build {
  /** Such as "siege tank". */
  noun: string
  pitch: string
  parts: BuiltPart[]
  /** Every weapon on the unit, a pair of guns counted as two. */
  guns: number
  links: { from: string; to: string; text: string }[]
  fight: { step: 'in' | 'strike' | 'turn' | 'out'; text: string }[]
  /** Two parts to choose from at the first rank. */
  choice: BuiltPart[]
  holes: string[]
  power: number
  cost_steps: number
}

/** A piece of the unit as the links see it. */
interface Piece extends Tagged { at: string; say: string; many: boolean }

const uniq = <T>(xs: T[]): T[] => [...new Set(xs)]
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
const bare = (s: string): string => s.replace(/^(?:an?|the) /, '')

/** Fills a sentence: {a}, {A}, {b}, {B} and {a:one|many}. */
export function fill(text: string, a: Pick<Piece, 'say' | 'many'>, b?: Pick<Piece, 'say' | 'many'>): string {
  const of = (k: string): Pick<Piece, 'say' | 'many'> => (k.toLowerCase() === 'b' && b ? b : a)
  const t = text.replace(/\{([ab]):([^|}]*)\|([^}]*)\}/g, (_, k: string, one: string, many: string) => (of(k).many ? many : one))
    .replace(/\{([abAB])\}/g, (_, k: string) => (k < 'a' ? cap(of(k).say) : of(k).say))
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** The sentences two pieces make together, the giver first. */
function linksOf(w: WorkshopData, giver: Piece, wanter: Piece): { gives: string; wants: string; text: string }[] {
  return w.words.links.filter(l => giver.gives.includes(l.gives) && wanter.wants.includes(l.wants))
}
const linked = (w: WorkshopData, a: Piece, b: Piece): boolean => linksOf(w, a, b).length > 0 || linksOf(w, b, a).length > 0

const familyOf = (w: WorkshopData, id: string | null | undefined): FamilyWords | undefined => (id ? w.words.families[id] : undefined)
const keyOf = (c: Card, name: string): string => c.text.how_it_plays.controls.find(x => x.action === name)?.input ?? ''

/** The card's own pieces: the main weapon with its way of firing, the second weapon and the signature. */
function ownPieces(w: WorkshopData, c: Card, action: Action | undefined): Piece[] {
  const out: Piece[] = []
  const { primary, secondary } = c.parts.armament
  const f = familyOf(w, primary?.family), s = familyOf(w, secondary?.family)
  if (f) out.push({ at: 'action', say: f.say, many: f.many, gives: uniq([...f.gives, ...(action?.gives ?? [])]), wants: uniq([...f.wants, ...(action?.wants ?? [])]) })
  if (s && s !== f) out.push({ at: 'secondary', say: s.say, many: s.many, gives: s.gives, wants: s.wants })
  const t = w.words.patterns[c.parts.signature.pattern]
  const key = keyOf(c, c.text.signature.name)
  if (t) out.push({ at: 'signature', say: `${c.text.signature.name}${key ? ` (${key})` : ''}`, many: false, ...t })
  return out
}

const pieceOf = (w: WorkshopData, p: { at: string; item: Item; say: string; many: boolean; family?: string | undefined }): Piece => {
  const f = familyOf(w, p.family)
  return { at: p.at, say: p.say, many: p.many, gives: uniq([...p.item.gives, ...(f?.gives ?? [])]), wants: uniq([...p.item.wants, ...(f?.wants.filter(x => x === 'soft') ?? [])]) }
}

/** The best of the candidates by score and dice; equal scores go to the first. */
function best<T>(dice: Dice, spread: number, xs: readonly T[], score: (x: T) => number): T | undefined {
  let top: T | undefined, high = -Infinity
  for (const x of xs) {
    const s = score(x) * 10 + dice.below(spread * 10 + 1)
    if (s > high) { high = s; top = x }
  }
  return top
}

/** The order in which the parts of a unit are listed. */
const ORDER = ['coax', 'roof', 'front', 'sides', 'rear', 'drive', 'inside', 'inside2']

interface Placed { at: string; kind: 'gun' | 'fitting'; item: Fitting | Gun; family?: string; say: string; many: boolean; name: string }

function asPlaced(w: WorkshopData, at: string, item: Fitting | Gun, family?: string): Placed {
  if (!('families' in item)) return { at, kind: 'fitting', item, say: item.say, many: item.many, name: item.name }
  const f = familyOf(w, family) as FamilyWords
  const name = item.name.replace('{guns}', f.several).replace('{gun}', bare(f.one)).replace('{a gun}', f.one)
  return { at, kind: 'gun', item, family: family as string, say: `the ${name.charAt(0).toLowerCase()}${name.slice(1).replace(/ with .*/, '')}`, many: item.name.includes('{guns}'), name }
}

/** Fits a card out. The same card, request and data always give the same build. */
export function fitOut(data: GeneratorData, w: WorkshopData, card: AnyCard, request: WorkshopRequest = {}): Build {
  const c = card as Card
  const { rules } = w
  const W = rules.weights
  const cls = c.parts.class
  const { keep = {}, swap = {} } = request
  const count = Math.max(rules.parts.min, Math.min(rules.parts.max, Math.round(request.parts ?? rules.parts.default)))
  const dice = (at: string): Dice => diceFor(c.seed, `workshop.${at}`, swap[at]?.length ?? 0)
  const favoured = (data.vocab['faction-flavours']?.terms.find(t => t.id === c.parts.flavour) as { favoured?: Record<string, string[]> } | undefined)?.favoured?.['weapon-families'] ?? []
  const main = c.parts.armament.primary?.family
  const sigTags: Piece[] = ownPieces(w, c, undefined).filter(p => p.at !== 'action')

  // 1. How the main weapon fires.
  const ways = w.parts.actions.filter(a => main && a.families.includes(main) && !swap.action?.includes(a.id))
  const action = keep.action !== undefined ? ways.find(a => a.id === keep.action?.id)
    : best(dice('action'), W.dice, ways, a => { const p: Piece = { at: 'action', say: '', many: false, ...a }; return W.link * sigTags.filter(s => linked(w, p, s)).length })
  const pieces = ownPieces(w, c, action)

  // 2. The rule-breaker.
  const tricks = w.parts.twists.filter(t => t.classes.includes(cls) && !swap.twist?.includes(t.id))
  let twist: Twist | undefined
  const tricky = dice('twist')
  if (keep.twist !== undefined) twist = tricks.find(t => t.id === keep.twist?.id)
  else if (tricky.below(100) < (rules.twist_chance[c.spice] ?? 0) || swap.twist) twist = best(tricky, W.dice, tricks, t => W.link * Math.min(2, pieces.filter(p => linked(w, { at: 'twist', ...t }, p)).length))
  if (twist) pieces.push({ at: 'twist', say: twist.say, many: twist.many, gives: twist.gives, wants: twist.wants })

  // 3. The places on the unit. Each round takes the part that fits best with what is there, wherever it goes.
  const placed: Placed[] = []
  const add = (p: Placed): void => { placed.push(p); pieces.push(pieceOf(w, { at: p.at, item: p.item, say: p.say, many: p.many, family: p.family })) }
  const taken = new Set<string>()
  for (const [at, k] of Object.entries(keep)) {
    if (at === 'action' || at === 'twist') continue
    taken.add(at)
    const item = k && [...w.parts.fittings, ...w.parts.guns].find(x => x.id === k.id && x.classes.includes(cls))
    if (item) add(asPlaced(w, at, item, k.family))
  }
  const armed = main !== undefined && main !== null
  const from = rules.guns_from[cls] ?? rules.guns_from.default ?? []
  const wanted = armed ? from.filter(n => count >= n).length : 0
  const slotsOf = (slot: string): string | undefined => (slot === 'inside' ? ['inside', 'inside2'].find(s => !taken.has(s)) : taken.has(slot) ? undefined : slot)
  const candidates = [...w.parts.guns, ...w.parts.fittings].filter(x => x.classes.includes(cls))
  const gunFamily = (g: Gun, at: string): string => {
    const d = dice(`family.${at}`)
    return best(d, W.dice, g.families, (f: string) => (favoured.includes(f) ? W.favoured : 0) + (f === main || f === c.parts.armament.secondary?.family || placed.some(p => p.family === f) ? W.twin : 0)) as string
  }
  const nextPart = (at: string, stay: number, only?: string): Placed | undefined => {
    const d = dice(at)
    const guns = placed.filter(p => p.kind === 'gun').length
    const pool = candidates.flatMap(x => {
      const free = only ? (only.replace(/2$/, '') === x.slot && !swap[only]?.includes(x.id) ? only : undefined) : slotsOf(x.slot)
      return !free || placed.some(p => p.item.id === x.id || (p.kind === 'fitting' && !('families' in x) && p.item.draw === x.draw && p.item.slot === x.slot)) ? [] : [asPlaced(w, free, x, 'families' in x ? gunFamily(x, free) : undefined)]
    })
    return best(d, W.dice, pool, p => {
      const me = pieceOf(w, { at: p.at, item: p.item, say: p.say, many: p.many, family: p.family })
      const links = Math.min(W.link_cap, pieces.filter(x => linked(w, me, x)).length)
      return W.link * links + (p.kind === 'gun' ? (guns < wanted && stay > 0 && stay <= wanted - guns ? 1000 : guns < wanted ? W.gun_wanted : W.gun_spare) : 0)
    })
  }
  for (const at of Object.keys(swap)) {
    if (at === 'action' || at === 'twist' || taken.has(at)) continue
    const p = nextPart(at, 0, at)
    if (p) { taken.add(at); add(p) }
  }
  for (let i = placed.length; i < count; i++) {
    const p = nextPart(`part${i}`, count - i)
    if (!p) break
    taken.add(p.at)
    add(p)
  }

  // 4. Two parts to choose from at the first rank: what the unit does not have yet, one for each of two places.
  const choice: Placed[] = []
  for (const at of ['rank1', 'rank2']) {
    const d = dice(at)
    const pool = w.parts.fittings.filter(x => x.classes.includes(cls) && ![...placed, ...choice].some(p => p.item.id === x.id || p.item.draw === x.draw || (choice.includes(p) && p.item.slot === x.slot)))
    const x = best(d, W.dice * 2, pool, p => W.link * Math.min(1, pieces.filter(q => linked(w, { at, ...p }, q)).length))
    if (x) choice.push(asPlaced(w, x.slot, x))
  }

  // 5. The sentences: no part speaks twice while another has not spoken, and no sentence comes twice.
  const links: Build['links'] = []
  const said = new Map<string, number>(), used = new Set<string>()
  const telling = dice('links')
  const pairs = pieces.flatMap(a => pieces.filter(b => b !== a).flatMap(b => linksOf(w, a, b).map(l => ({ a, b, l, luck: telling.below(100) }))))
  const heavy = (p: Piece): number => ({ signature: 6, action: 5, twist: 5, secondary: 2 })[p.at] ?? 1
  while (links.length < 4 && pairs.length) {
    const worth = (x: (typeof pairs)[number]): number => (heavy(x.a) + heavy(x.b)) * 10 - 45 * ((said.get(x.a.at) ?? 0) + (said.get(x.b.at) ?? 0)) - (used.has(`${x.l.gives}>${x.l.wants}`) ? 60 : 0) + x.luck / 10
    pairs.sort((x, y) => worth(y) - worth(x))
    const x = pairs.shift() as (typeof pairs)[number]
    if (used.has(x.l.text) || links.some(l => (l.from === x.a.at && l.to === x.b.at) || (l.from === x.b.at && l.to === x.a.at))) continue
    links.push({ from: x.a.at, to: x.b.at, text: fill(x.l.text, x.a, x.b) })
    used.add(x.l.text).add(`${x.l.gives}>${x.l.wants}`)
    for (const p of [x.a, x.b]) said.set(p.at, (said.get(p.at) ?? 0) + 1)
  }

  const speed = c.parts.mobility.speed
  const has = (t: string): boolean => pieces.some(p => p.gives.includes(t))
  const parts: BuiltPart[] = [
    ...(action ? [{ at: 'action', kind: 'action' as const, id: action.id, name: action.name, where: 'Main gun', family: main as string, does: action.does, price: action.price, draw: familyOf(w, main)?.draw ?? 'cannon', fire: action.fire }] : []),
    ...[...placed].sort((a, b) => ORDER.indexOf(a.at) - ORDER.indexOf(b.at)).map(p => builtOf(w, cls, p)),
    ...(twist ? [{ at: 'twist', kind: 'twist' as const, id: twist.id, name: twist.name, where: 'Breaks a rule', does: twist.does, price: twist.price, draw: twist.id }] : []),
  ]
  const extra = placed.filter(p => p.kind === 'gun')
  const guns = (armed ? 1 : 0) + (c.parts.armament.secondary ? 1 : 0) + extra.reduce((n, p) => n + (p.many ? 2 : 1), 0)
  const noun = nounOf(w, c)
  return {
    noun, parts, guns, links,
    pitch: pitchOf(w, c, noun, action, extra, twist, links),
    fight: fightOf(w, pieces, action, armed),
    choice: choice.map(p => builtOf(w, cls, p)),
    holes: holesOf(w, c, has, speed, placed),
    power: Math.min(10, c.balance.power + Math.floor(extra.length / 2) + Math.floor(placed.length / 4) + (twist ? 1 : 0)),
    cost_steps: Math.floor(Math.max(0, placed.length - 3) / 2),
  }
}

function builtOf(w: WorkshopData, cls: string, p: Placed): BuiltPart {
  return { at: p.at, kind: p.kind, id: p.item.id, name: p.name, where: w.words.slots[cls]?.[p.item.slot] ?? p.item.slot, ...(p.family ? { family: p.family } : {}), does: p.item.does, price: p.item.price, draw: p.item.draw }
}

/** Such as "siege tank" or "mech that hunts aircraft". */
function nounOf(w: WorkshopData, c: Card): string {
  const plan = c.parts.body.plan
  const body = w.words.bodies[`${c.parts.class}/${plan}`] ?? w.words.bodies[plan] ?? c.parts.class
  return (w.words.roles[c.parts.roles.primary] ?? '{b}').replace('{b}', body)
}

function pitchOf(w: WorkshopData, c: Card, noun: string, action: Action | undefined, extra: Placed[], twist: Twist | undefined, links: Build['links']): string {
  const side = { soviet: 'Soviet', allied: 'Allied', empire: 'Empire' }[c.parts.flavour] ?? ''
  const size = c.parts.body.size === 'medium' ? '' : `${c.parts.body.size} `
  const lead = `${size}${side} ${noun}`
  const f = familyOf(w, c.parts.armament.primary?.family)
  const more = extra.map(p => (p.many ? '' : /^[aeiou]/i.test(p.name) ? 'an ' : 'a ') + p.name.charAt(0).toLowerCase() + p.name.slice(1))
  const second = familyOf(w, c.parts.armament.secondary?.family)
  const arms = [f?.one, second && second !== f ? second.one : undefined, ...more].filter((x): x is string => !!x)
  const list = arms.length > 1 ? `${arms.slice(0, -1).join(', ')} and ${arms[arms.length - 1]}` : arms[0]
  const first = `${/^[aeiou]/i.test(lead) ? 'An' : 'A'} ${lead}${list ? ` with ${list}` : ', without a gun'}.`
  return `${first} ${twist ? twist.does : links[0]?.text ?? action?.does ?? ''}`.trim()
}

/** A fight in four steps, each told by the piece that is best at it. */
function fightOf(w: WorkshopData, pieces: Piece[], action: Action | undefined, armed: boolean): Build['fight'] {
  const F = w.words.fight
  const own = (at: string): boolean => at === 'action' || at === 'signature'
  const by = (table: Record<string, string>, not: (p: Piece) => boolean): { text: string; at?: string } => {
    for (const tag of Object.keys(table)) {
      const p = pieces.find(x => !not(x) && x.gives.includes(tag))
      if (p) return { text: fill(table[tag] as string, p), at: p.at }
    }
    return { text: table.none ?? '' }
  }
  const first = by(F.in, p => own(p.at))
  const gun = pieces.find(p => p.at === 'action')
  const sig = pieces.find(p => p.at === 'signature')
  const turn = sig && Object.keys(F.turn).find(t => sig.gives[0] === t)
  return [
    { step: 'in', text: first.text },
    { step: 'strike', text: armed && gun ? fill(F.strike[action?.fire ?? 'single'] ?? '', gun) : F.strike.none ?? '' },
    ...(sig && turn ? [{ step: 'turn' as const, text: fill(F.turn[turn] as string, sig) }] : []),
    { step: 'out', text: by(F.out, p => p.at === 'action' || p.at === first.at).text },
  ]
}

/** What the unit cannot do: at most three. */
function holesOf(w: WorkshopData, c: Card, has: (t: string) => boolean, speed: string, placed: Placed[]): string[] {
  const { primary, secondary, conditional } = c.parts.armament
  const guns = [primary, secondary, ...(conditional ?? []).map(x => x.weapon)].filter(x => !!x)
  const air = guns.some(g => g?.can_target.some(t => /air/.test(t))) || placed.some(p => p.item.id === 'roof-gun')
  const reach = guns.map(g => g?.range as string)
  const list: [string, boolean][] = [
    ['short', reach.length > 0 && reach.every(r => r === 'short' || r === 'melee')],
    ['slow', speed === 'slow' || speed === 'very-slow'],
    ['no-exit', !has('hide') && !has('fast') && !has('push')],
    ['no-armour', !has('tough') && ['unarmoured', 'light'].includes(c.parts.armour.class)],
    ['no-air', !air],
    ['no-control', !has('slow') && !has('hold') && !has('area')],
    ['no-eyes', !has('mark') && !has('drones') && c.parts.sensors.sight !== 'long'],
    ['no-friends', !has('crew') && !has('mend')],
  ]
  return list.filter(([, on]) => on).slice(0, 3).map(([k]) => w.words.holes[k] ?? k)
}

export type ForgeResult = { ok: true; card: AnyCard; build: Build; looked: number } | { ok: false; reason: string }

/** How well a card's own parts belong together (forge). */
export function fitScore(w: WorkshopData, card: AnyCard): number {
  const c = card as Card
  const W = w.rules.weights
  const feel = w.words.feel[c.parts.class]
  const sig = c.parts.signature.pattern
  let s = feel?.up.includes(sig) ? W.feel_up : feel?.down.includes(sig) ? W.feel_down : 0
  for (const a of c.parts.abilities) if (feel?.down.includes(a.pattern)) s += Math.round(W.feel_down / 2)
  if (!c.parts.armament.primary) s += W.unarmed
  const own = ownPieces(w, c, undefined)
  const extras: Piece[] = c.parts.abilities.flatMap(a => { const t = w.words.patterns[a.pattern]; return t ? [{ at: a.pattern, say: '', many: false, ...t }] : [] })
  const all = [...own, ...extras]
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (linked(w, all[i] as Piece, all[j] as Piece)) s += W.extra_link
  return s
}

/** Rolls a few cards on one seed, takes the one whose parts belong together best, and fits it out. */
export function forge(data: GeneratorData, w: WorkshopData, request: RollRequest, workshop: WorkshopRequest = {}): ForgeResult {
  let top: AnyCard | undefined, high = -Infinity, looked = 0
  let failed: Extract<RollResult, { ok: false }> | undefined
  for (let i = 0; i < w.rules.candidates; i++) {
    const r = roll(data, { ...request, seed: i ? `${request.seed}~${i}` : request.seed })
    if (!r.ok) {
      failed = r
      if (r.attempts <= 1) break // no dice can change it
      continue
    }
    looked++
    const s = fitScore(w, r.card) * 10 + diceFor(r.card.seed, 'workshop.card', 0).below(30)
    if (s > high) { high = s; top = r.card }
  }
  if (!top) return { ok: false, reason: failed?.reason ?? 'no card' }
  return { ok: true, card: top, build: fitOut(data, w, top, workshop), looked }
}
