// The workbench of the Forge: which unit is on it, what is kept for the next roll, and what every button does to it.
// Every function takes the bench and gives back a new one, so the screen only has to show it. A bench with `said`
// has something to tell the player: why nothing changed.
import type { Card } from '../core/card.ts'
import { emptyParts } from '../core/draft.ts'
import { termProblem } from '../core/offer.ts'
import { partsOf } from '../core/render-card.ts'
import { roll } from '../core/roll.ts'
import type { Give, Inputs, LockValues, RemixSource, RollRequest } from '../core/types.ts'
import { fitOut, forge, optionsAt, type Build, type BuiltPart, type Fit, type ForgeResult, type Kept, type WorkshopRequest } from '../core/workshop.ts'
import { LEADER, nameOf, type AppData, type Ref } from './data.ts'

export interface Unit {
  /** Without its parts: those are the build. */
  card: Card
  build: Build
  /** The one that was asked for: forge looks at a few cards on it. */
  seed: string
  /** By place, the parts that place has had. */
  seen: Record<string, string[]>
  /** The id of the board's card that it was opened from. A change to it makes it a unit of its own. */
  home?: string
}

/** One line of the remix: what is typed, and what it gives ('' when the dice decide). */
export interface MixLine { text: string; gives: string }
export interface Picks {
  flavour: string; tier: string; class: string; role: string
  spice: number
  parts: number
  /** How many extra guns; null when any number is fine. */
  guns: number | null
  /** How many of them shoot by themselves; null for all. */
  self: number | null
  fit: Fit
  leader: boolean
  mix: MixLine[]
}
/** What a lock keeps of a card. */
export type Lock = 'roles' | 'signature' | 'abilities' | 'primary' | 'secondary' | 'movement' | 'body' | 'armour' | 'sensors' | 'crew' | 'death'
/** The places that belong to the card itself: another one there is another card. */
export type Own = 'primary' | 'secondary' | 'signature'
export const isOwn = (at: string): at is Own => at === 'primary' || at === 'secondary' || at === 'signature'

export interface Bench {
  picks: Picks
  now: Unit | null
  past: readonly Unit[]
  /** Parts of the card that the next roll keeps. */
  locked: readonly Lock[]
  /** Places whose parts the next roll keeps. */
  kept: readonly string[]
  said: string
}

const PAST = 50
const INPUTS = ['flavour', 'tier', 'class', 'role'] as const
export const MIX_LINES = 3
const noMix = (): MixLine[] => Array.from({ length: MIX_LINES }, () => ({ text: '', gives: '' }))

export function firstPicks(app: AppData): Picks {
  return { flavour: '', tier: '', class: '', role: '', spice: 3, parts: app.shop.rules.parts.default, guns: null, self: null, fit: app.shop.rules.fit.default, leader: false, mix: noMix() }
}
export const newBench = (app: AppData, picks: Partial<Picks> = {}): Bench => ({ picks: { ...firstPicks(app), ...picks }, now: null, past: [], locked: [], kept: [], said: '' })

/** What each lock keeps, in the shape the generator's locks take. */
const LOCKS: Record<Lock, (c: Card) => Partial<LockValues>> = {
  roles: c => ({ roles: partsOf(c).roles }),
  signature: c => ({ signature: partsOf(c).signature as LockValues['signature'] }),
  abilities: c => ({ abilities: partsOf(c).abilities as LockValues['abilities'] }),
  primary: c => ({ primary: partsOf(c).armament.primary as LockValues['primary'] }),
  secondary: c => ({ secondary: partsOf(c).armament.secondary as LockValues['secondary'] }),
  movement: c => { const { base, handling, traits, speed } = partsOf(c).mobility; return { mobility: { base, handling, traits }, speed } },
  body: c => ({ body: { plan: partsOf(c).body.plan }, size: partsOf(c).body.size }),
  armour: c => ({ armour: partsOf(c).armour }),
  sensors: c => ({ sensors: partsOf(c).sensors }),
  crew: c => ({ crew: partsOf(c).crew as LockValues['crew'] }),
  death: c => ({ on_death: partsOf(c).on_death }),
}
const locksOf = (card: Card, names: readonly Lock[]): Partial<LockValues> => Object.assign({}, ...names.map(k => LOCKS[k](card)))

const asKept = (p: Pick<BuiltPart, 'id' | 'kind' | 'family' | 'hand'>): Kept => ({ id: p.id, ...(p.family ? { family: p.family } : {}), ...(p.kind === 'gun' ? { hand: !!p.hand } : {}) })
/** The parts on the unit's places: not how the main gun fires, and not the rule-breaker. */
export const fitted = (b: Build): BuiltPart[] => b.parts.filter(p => p.at !== 'action' && p.at !== 'twist')
export const extraGuns = (b: Build): BuiltPart[] => b.parts.filter(p => p.kind === 'gun')
type Places = Record<string, Kept | null>
/** Everything on the unit, by place. No rule-breaker is a choice too. */
const onIt = (b: Build): Places => ({ twist: null, ...Object.fromEntries(b.parts.map(p => [p.at, asKept(p)])) })
const countOf = (all: Places): number => Object.entries(all).filter(([at, x]) => x && at !== 'action' && at !== 'twist').length
/** The choices for the workshop as they stand. An empty one is left to the generator. */
const asked = (p: Picks): WorkshopRequest => ({ parts: p.parts, fit: p.fit, ...(p.guns === null ? {} : { guns: p.guns }), ...(p.self === null ? {} : { self: p.self }) })

const put = (b: Bench, unit: Unit): Bench => ({ ...b, said: '', now: unit, past: b.now ? [...b.past, b.now].slice(-PAST) : b.past })
const say = (b: Bench, said: string): Bench => ({ ...b, said })

// ---------------------------------------------------------------- the remix

/** The thing that a line of the remix names, if there is one with that name. */
export function thingIn(app: AppData, line: MixLine | undefined): Ref | undefined {
  const text = line?.text.trim().toLowerCase()
  return text ? app.things.find(t => t.name.toLowerCase() === text)?.ref : undefined
}
export const mixOf = (app: AppData, picks: Picks): Ref[] => picks.mix.map(l => thingIn(app, l)).filter(r => r !== undefined)

/** The remix as the generator takes it, nothing when it is empty, or what is wrong with it. */
function remixAsked(app: AppData, picks: Picks): readonly RemixSource[] | undefined | string {
  const lines = picks.mix.filter(l => l.text.trim())
  if (!lines.length) return undefined
  const lost = lines.find(l => !thingIn(app, l))
  if (lost) return `There is no "${lost.text.trim()}" in the list. Pick one of the names that show up while you type.`
  if (lines.length < 2) return 'A remix needs two or three things. Pick one more, or press Empty.'
  if (new Set(lines.map(l => thingIn(app, l))).size < lines.length) return 'The same thing is in the remix twice. Pick another one.'
  return lines.map(l => {
    const from = thingIn(app, l) as Ref
    return { from, ...(l.gives && from.startsWith('unit:') ? { gives: l.gives.split('+') as Give[] } : {}) }
  })
}

/** Puts a thing in the first free line of the remix, or takes it out when it is in. False: there is no room. */
export function toggleMix(app: AppData, b: Bench, ref: Ref): Bench | false {
  const mix = b.picks.mix.map(l => ({ ...l }))
  const has = mix.findIndex(l => thingIn(app, l) === ref), at = has >= 0 ? has : mix.findIndex(l => !l.text.trim())
  if (at < 0) return false
  mix[at] = { text: has >= 0 ? '' : app.things.find(t => t.ref === ref)?.name ?? '', gives: '' }
  return { ...b, picks: { ...b.picks, mix } }
}
export const emptyMix = (b: Bench): Bench => ({ ...b, picks: { ...b.picks, mix: noMix() } })
/** Two or three things by chance. */
export function surpriseMix(app: AppData, b: Bench, chance: () => number = Math.random): Bench {
  const n = chance() < .5 ? 2 : 3, got = new Set<string>()
  while (got.size < n) got.add(app.things[Math.floor(chance() * app.things.length)]?.name ?? '')
  return { ...b, picks: { ...b.picks, mix: noMix().map((l, i) => ({ ...l, text: [...got][i] ?? '' })) } }
}

/** The generator's reason in plain words: rule codes out, ids as their labels. */
export function plainReason(app: AppData, reason: string, picks: Picks): string {
  if (/do not blend/.test(reason)) {
    const chose = picks.mix.some(l => l.gives)
    return `These do not mix into one unit. ${chose ? 'Let the dice decide what each one gives, or swap' : 'Swap'} one of them for another.`
  }
  if (/no card passed the rules/.test(reason)) return 'These choices and kept parts hardly ever fit together. Let go of a part, or change a choice.'
  let t = reason
  for (const ref of new Set(t.match(/\b(?:unit|pattern):[a-z0-9.-]+/g) ?? [])) t = t.split(ref).join(nameOf(app, ref))
  const labels = new Map(Object.values(app.gen.vocab).flatMap(l => l.terms.map(x => [x.id, x.label ?? x.id] as const)))
  t = t.replace(/\s*\([A-Z]{1,2}-?\d*[a-z]?(?:, [A-Z]\d+)*\)/g, '')
    .replace(/\b(class|tier|flavour|roles?) ([a-z0-9-]+)/g, (m, k: string, id: string) => (labels.has(id) ? `${k === 'flavour' ? 'side' : k.replace('roles', 'role')} ${labels.get(id)}` : m))
  return `These choices do not fit together: ${t}.`
}

// ---------------------------------------------------------------- a new unit

/** One of the leader's kinds, always the same one for a seed. The choice means a leader each time, so it is locked. */
function leaderOf(app: AppData, seed: string): LockValues['signature'] | undefined {
  const p = app.gen.patterns.find(x => x.id === LEADER)
  const v = p?.variants[[...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % p.variants.length]
  if (!p || !v) return undefined
  return { pattern: LEADER, variant: v.id, kind: (v.overrides?.kinds ?? p.generator?.kinds ?? [])[0], cooldown: null } as LockValues['signature']
}

/** A new unit on a seed. What is kept stays, and then the class stays too, because parts belong to a class.
 *  fresh: nothing of the unit on the bench is kept. */
export function rollUnit(app: AppData, b: Bench, seed: string, { fresh = false } = {}): Bench {
  const { picks } = b, was = fresh ? null : b.now
  const inputs: Partial<Inputs> = Object.fromEntries(INPUTS.map(k => [k, picks[k]]).filter(([, v]) => v))
  const locks = was ? locksOf(was.card, b.locked) : {}
  let stay = was ? was.build.parts.filter(p => b.kept.includes(p.at)) : []
  if (was && (stay.length || b.locked.length)) {
    if (!inputs.class) inputs.class = partsOf(was.card).class
    else if (inputs.class !== partsOf(was.card).class) stay = []
  }
  if (was && stay.some(p => p.at === 'action')) locks.primary = partsOf(was.card).armament.primary as LockValues['primary']
  const remix = remixAsked(app, picks)
  if (typeof remix === 'string') return say(b, remix)
  if (picks.leader && picks.tier === 't1') return say(b, 'A leader starts at tier 2. Choose a higher tier, or set Team leader to No.')
  if (picks.leader && !locks.signature) { const s = leaderOf(app, seed); if (s) locks.signature = s }
  const leads = picks.leader || locks.signature?.pattern === LEADER
  const request: RollRequest = { seed, spice: picks.spice, inputs, locks, ...(remix ? { remix } : {}), ...(leads ? { switches: ['leader'] } : {}) }
  const make = (s: string): ForgeResult => forge(app.gen, app.shop, { ...request, seed: s }, { ...asked(picks), keep: Object.fromEntries(stay.map(p => [p.at, asKept(p)])) })
  let used = seed, r = make(seed)
  // A kept part may not fit the unit that came (mirror skin needs a flying drone): then the dice go again for one it fits.
  const holds = (build: Build): boolean => stay.every(p => build.parts.some(q => q.at === p.at && q.id === p.id))
  for (let i = 1; r.ok && !holds(r.build) && i < 10; i++) { used = `${seed}.${i}`; r = make(used) }
  if (!r.ok) return say(b, plainReason(app, r.reason, picks))
  if (!holds(r.build)) return say(b, 'A part you keep did not fit on the new unit. Roll again, or let go of that part.')
  return { ...put(b, { card: r.card, build: r.build, seed: used, seen: {} }), kept: stay.map(p => p.at), locked: was ? b.locked : [] }
}

/** Would this choice clash with the others? Then no roll can give a unit, and the screen greys the choice out. */
export function ruledOut(app: AppData, picks: Picks, of: 'class' | 'role' | 'tier' | 'leader', id: string): boolean {
  const p = { ...picks, ...(of === 'leader' ? { leader: true } : { [of]: id }) }
  if (p.leader && p.tier === 't1') return of === 'tier' || of === 'leader'
  if (!p.class || !p.role || of === 'tier' || of === 'leader') return false
  return termProblem(app.index, { ...emptyParts(), class: p.class }, 'roles', p.role) !== undefined
}

/** A unit from elsewhere on the bench, such as one from the board. */
export const loadUnit = (b: Bench, unit: Unit): Bench => ({ ...put(b, unit), kept: [], locked: [] })
export function undo(b: Bench): Bench {
  const last = b.past.at(-1)
  // A main gun that is kept keeps its way of firing.
  return last ? { ...b, said: '', now: last, past: b.past.slice(0, -1), kept: b.locked.includes('primary') ? ['action'] : [] } : b
}

// ---------------------------------------------------------------- changes by hand

/** The choices follow the unit after a change by hand, so that the next roll asks for what is on the bench now. */
function follow(b: Bench): Bench {
  if (!b.now) return b
  const guns = extraGuns(b.now.build), alone = guns.filter(p => !p.hand).length, { picks } = b
  return { ...b, picks: {
    ...picks,
    parts: fitted(b.now.build).length,
    guns: picks.guns === null ? null : guns.length ? Math.min(4, guns.length) : picks.guns === 0 ? 0 : null,
    self: !guns.length ? picks.self : alone === guns.length ? null : Math.min(3, alone),
  } }
}

/** The same card with one place changed. to: a part, null for nothing there, left out for another one than it had. */
export function refit(app: AppData, b: Bench, at: string, to?: (Pick<BuiltPart, 'id' | 'kind' | 'family' | 'hand'>) | null): Bench {
  if (!b.now) return b
  const { card, build, seen, seed } = b.now, all = onIt(build), old = build.parts.find(p => p.at === at)
  if (to) all[at] = asKept(to)
  else if (to === null && at === 'twist') all.twist = null
  else delete all[at]
  const had = to === undefined ? [...(seen[at] ?? []), ...(old ? [old.id] : [])] : seen[at]
  const place = at !== 'action' && at !== 'twist'
  // Another gun is fired by whoever fired the last one.
  const self = extraGuns(build).filter(p => p.at !== at && !p.hand).length + (old?.hand ? 0 : 1)
  const make = (swap: Record<string, string[]>): Build => fitOut(app.gen, app.shop, card, { parts: countOf(all) + (to === undefined && place ? 1 : 0), fit: b.picks.fit, self, keep: all, swap })
  let next = make(to === undefined && had ? { [at]: had } : {}), now = had
  // Every part of that place has been shown: begin again.
  if (to === undefined && old && !next.parts.some(p => p.at === at && !had?.includes(p.id))) { now = [old.id]; next = make({ [at]: now }) }
  // Only one part fits that place: it takes its next weapon, if it has more than one, or stays as it is.
  if (to === undefined && old && !next.parts.some(p => p.at === at && p.id !== old.id)) {
    const choice = optionsAt(app.shop, card, build, at), i = choice.findIndex(o => o.id === old.id && o.family === old.family)
    const x = choice[(i + 1) % choice.length]
    return x && choice.length > 1 ? refit(app, b, at, { ...x, ...(x.kind === 'gun' ? { hand: !!old.hand } : {}) }) : b
  }
  const kept = to === null ? b.kept.filter(x => x !== at) : b.kept
  return follow({ ...put(b, { card, build: next, seed, seen: now ? { ...seen, [at]: now } : seen }), kept })
}

/** The same card and parts after a change of the choices. It is not a step to go back to. counted: the number of guns
 *  that the choices ask for holds; else it stays as it is. */
function rebuild(app: AppData, b: Bench, all: Places, more: WorkshopRequest = {}, counted = true): Bench {
  if (!b.now) return b
  const { guns, ...rest } = asked(b.picks)
  const build = fitOut(app.gen, app.shop, b.now.card, { ...rest, ...(counted && guns !== undefined ? { guns } : {}), keep: all, ...more })
  const { card, seed, seen } = b.now
  return { ...b, said: '', now: { card, build, seed, seen }, kept: b.kept.filter(at => all[at]) }
}

/** More parts: the unit keeps what it has. Fewer: it first loses the ones that are not kept. */
export function setParts(app: AppData, b: Bench, n: number): Bench {
  const next: Bench = { ...b, picks: { ...b.picks, parts: n, guns: (b.picks.guns ?? 0) > n ? null : b.picks.guns } }
  if (!b.now) return next
  const own = fitted(b.now.build), all = onIt(b.now.build), kept = (p: BuiltPart): boolean => b.kept.includes(p.at)
  const stay = [...own.filter(kept), ...own.filter(p => !kept(p))].slice(0, n)
  for (const p of own) if (!stay.includes(p)) delete all[p.at]
  return rebuild(app, next, all)
}

/** More guns: gear makes room for them where a gun can sit. Fewer: the last ones that are not kept go. */
export function setGuns(app: AppData, b: Bench, n: number | null): Bench {
  let next: Bench = { ...b, picks: { ...b.picks, guns: n } }
  if (!b.now || n === null) return next
  const { card, build } = b.now, all = onIt(build), own = fitted(build), loose = own.filter(p => !b.kept.includes(p.at))
  const free = loose.filter(p => p.kind === 'gun'), over = Math.max(0, extraGuns(build).length - n)
  for (const p of free.slice(Math.max(0, free.length - over))) delete all[p.at]
  const gear = loose.filter(p => p.kind === 'fitting' && optionsAt(app.shop, card, build, p.at).some(o => o.kind === 'gun'))
  const parts = Math.max(own.length, n), have = (): number => (next.now ? extraGuns(next.now.build).length : 0)
  next = rebuild(app, next, all, { parts })
  while (have() < n && gear.length) { delete all[(gear.pop() as BuiltPart).at]; next = rebuild(app, next, all, { parts }) }
  next = { ...next, picks: { ...next.picks, parts: next.now ? fitted(next.now.build).length : parts } }
  return have() < n ? say(next, `This unit has room for ${have()} extra gun${have() === 1 ? '' : 's'}.`) : next
}

/** How many of the extra guns shoot by themselves: the first ones do. */
export function setSelf(app: AppData, b: Bench, n: number | null): Bench {
  const next: Bench = { ...b, picks: { ...b.picks, self: n } }
  if (!b.now) return next
  const all = onIt(b.now.build)
  extraGuns(b.now.build).forEach((p, i) => { all[p.at] = { ...asKept(p), hand: i >= (n ?? Infinity) } })
  return rebuild(app, next, all, { parts: fitted(b.now.build).length }, false)
}

/** Who fires the gun on a place: the player, or the gun itself. */
export function setHand(app: AppData, b: Bench, at: string, hand: boolean): Bench {
  const p = b.now?.build.parts.find(x => x.at === at)
  if (!b.now || !p || !!p.hand === hand) return b
  const all = { ...onIt(b.now.build), [at]: { ...asKept(p), hand } }
  return follow(rebuild(app, b, all, { parts: countOf(all) }, false))
}

/** Everything off that is not kept. How the main gun fires stays: that is free. */
export function strip(app: AppData, b: Bench): Bench {
  if (!b.now) return b
  const all = Object.fromEntries(Object.entries(onIt(b.now.build)).filter(([at]) => at === 'action' || b.kept.includes(at)))
  all.twist ??= null
  const { card, seed } = b.now
  return follow(put(b, { card, build: fitOut(app.gen, app.shop, card, { parts: 0, guns: 0, keep: all }), seed, seen: {} }))
}

/** One of the two parts for the first rank, fitted now. */
export function takeChoice(app: AppData, b: Bench, i: number): Bench {
  const x = b.now?.build.choice[i], has = (at: string): boolean => !!b.now?.build.parts.some(p => p.at === at)
  return x ? refit(app, b, x.at === 'inside' && has('inside') && !has('inside2') ? 'inside2' : x.at, x) : b
}

const flip = <T>(xs: readonly T[], x: T): T[] => (xs.includes(x) ? xs.filter(y => y !== x) : [...xs, x])
/** Keeps a part for the next roll, or lets go of it. The main gun keeps the way it fires. */
export const keepPart = (b: Bench, at: string): Bench => ({ ...b, kept: flip(b.kept, at) })
export function keepLock(b: Bench, lock: Lock): Bench {
  const locked = flip(b.locked, lock)
  const kept = lock !== 'primary' ? b.kept : locked.includes('primary') ? [...new Set([...b.kept, 'action'])] : b.kept.filter(x => x !== 'action')
  return { ...b, locked, kept }
}
export const letGo = (b: Bench): Bench => ({ ...b, locked: [], kept: [] })

// ---------------------------------------------------------------- another main gun, second gun or signature

/** What a card has there: a weapon family, a signature's pattern and variant, or nothing. */
export function ownId(at: Own, card: Card): string {
  const p = partsOf(card)
  return at === 'signature' ? `${p.signature.pattern} ${p.signature.variant ?? ''}` : p.armament[at]?.family ?? ''
}
/** Cards that differ from this one only there: everything else is locked. */
export function rollsFor(app: AppData, card: Card, at: Own, newSeed: () => string): () => Card | undefined {
  const p = partsOf(card)
  const locks = locksOf(card, (Object.keys(LOCKS) as Lock[]).filter(k => k !== at && !(at === 'signature' && k === 'abilities')))
  const inputs = { class: p.class, tier: p.tier, flavour: p.flavour, role: p.roles.primary }
  const leads = card.switches || p.signature.pattern === LEADER
  return () => {
    const r = roll(app.gen, { seed: newSeed(), spice: card.spice, inputs, locks, ...(leads ? { switches: ['leader'] } : {}) })
    return r.ok ? r.card : undefined
  }
}
/** Another card on the same unit. Gear and guns stay, and so do the names. */
export function takeCard(app: AppData, b: Bench, at: Own, card: Card): Bench {
  if (!b.now) return b
  const { card: was, build } = b.now, all = onIt(build)
  if (at === 'primary') delete all.action
  const text = at === 'signature' ? JSON.stringify(card) : JSON.stringify(card).split(card.text.signature.name).join(was.text.signature.name)
  const next = JSON.parse(text) as Card
  next.text.name = was.text.name
  return put(b, { card: next, build: fitOut(app.gen, app.shop, next, { parts: countOf(all), fit: b.picks.fit, keep: all }), seed: card.seed, seen: {} })
}
/** Another main gun, second gun or signature than the unit has, by the dice. */
export function swapOwn(app: AppData, b: Bench, at: Own, newSeed: () => string): Bench {
  if (!b.now) return b
  const next = rollsFor(app, b.now.card, at, newSeed)
  for (let i = 0; i < 14; i++) {
    const c = next()
    if (c && ownId(at, c) !== ownId(at, b.now.card)) return takeCard(app, b, at, c)
  }
  return say(b, 'Nothing else fits there on this unit. Roll a new one, or change another part first.')
}

// ---------------------------------------------------------------- another body, or something else to move on

/** The two that the whole roll is built around. Another one is another card, so everything else is held while they change. */
export type Frame = 'body' | 'movement'
export const isFrame = (at: string): at is Frame => at === 'body' || at === 'movement'
export const frameId = (at: Frame, card: Card): string => (at === 'body' ? partsOf(card).body.plan : partsOf(card).mobility.base)
/** What is held while the frame changes: as much as it can be, and less when nothing fits that. */
const HOLD: readonly (readonly Lock[])[] = [['roles', 'signature', 'abilities', 'primary', 'secondary', 'body', 'movement'], ['signature', 'primary', 'secondary', 'body', 'movement'], ['signature', 'primary', 'body', 'movement'], ['primary']]
/** Tries of one of these before it holds less. */
const TRIES = 10

/** Units that differ from this one in their frame, one for each call. Its parts stay as far as they fit, and so does its name. */
export function framesFor(app: AppData, b: Bench, at: Frame, newSeed: () => string): () => Unit | undefined {
  const { now } = b
  if (!now) return () => undefined
  const p = partsOf(now.card)
  const picks: Picks = { ...b.picks, mix: noMix(), leader: p.signature.pattern === LEADER, flavour: p.flavour, tier: p.tier, class: p.class, role: p.roles.primary }
  let i = 0
  return () => {
    const hold = HOLD[Math.floor(i++ / TRIES) % HOLD.length] ?? []
    const n = rollUnit(app, { ...b, picks, locked: hold.filter(x => x !== at), kept: now.build.parts.map(x => x.at) }, newSeed()).now
    if (!n || n === now) return undefined
    const { card } = n
    return { ...n, card: { ...card, text: { ...card.text, name: now.card.text.name } } }
  }
}
export function takeFrame(b: Bench, unit: Unit): Bench {
  return follow({ ...put(b, unit), kept: b.kept.filter(at => unit.build.parts.some(p => p.at === at)) })
}
/** Another body or another way to move, by the dice. */
export function swapFrame(app: AppData, b: Bench, at: Frame, newSeed: () => string): Bench {
  if (!b.now) return b
  const next = framesFor(app, b, at, newSeed)
  for (let i = 0; i < HOLD.length * TRIES; i++) {
    const unit = next()
    if (unit && frameId(at, unit.card) !== frameId(at, b.now.card)) return takeFrame(b, unit)
  }
  return say(b, at === 'body' ? 'No other body fits what is on this unit. Roll a new one, or change a part first.' : 'Nothing else can carry this body. Roll a new one, or change the body first.')
}
