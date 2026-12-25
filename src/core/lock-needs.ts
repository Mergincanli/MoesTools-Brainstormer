// What the locks ask of the card's abilities (section 18 "Locks": a lock that needs a pattern gets one).
//
// Some locked parts come only with a pattern: an adaptive weapon and its conditional weapons (A10), a resource, passenger
// seats (section 7), a second form (A9), a movement trait on a key (K-d), a weapon range that is not the family's own
// (G11), and the tool of a locked secondary role (G13). Each is a want: which patterns bring it, and whether the card
// has one. The signature or an extra ability must bring it, so the steps before keep room for it (roomProblem), and a
// pattern that a locked part rules out is not drawn (ruledOutProblem). Before anything is rolled, holdProblem says for a
// class and a tier whether a card can hold the locks at all, so a request that none can hold is refused at once.
import { abilityCap, extraOptions, neededItems, placed, seatsNeeded, variantDraftProblem, type Item, type Reaches } from './abilities.ts'
import { categoryOf, term, usablePattern, type Block, type Index } from './data.ts'
import { emptyParts, withLocks } from './draft.ts'
import { abilitiesOf, budgetOf, crewLeftProblem, isKeyKind } from './keys.ts'
import { matchLink, parseLink } from './links.ts'
import { lockedNeedProblem, lockedPartsProblem, theLocks } from './lock-rules.ts'
import { lockProblem } from './locks.ts'
import { allNeedsProblem, naturesLeft, natureProblem, needAnswer, needsOfAbility, needsOfBlock, newMemo, valuesLeft, type Memo } from './needs.ts'
import { offerTerms, UNIT_PARTS, withPart } from './offer.ts'
import { adaptiveSlot, blockFor, kindsAtTier, hardControlOf, mayJoin, passengerKind, seatsBrought } from './patterns.ts'
import { reachOf, reachWithAbilities, roleProblem, variantProblem, type Reach } from './reach.ts'
import { flightProblem, formRulesProblem, onDeathProblem } from './step-late.ts'
import { unarmedProblem } from './step-weapons.ts'
import { roleNeeds } from './steps.ts'
import type { AbilityDraft, Draft, DraftParts, LockName, LockValues, Need, WeaponDraft } from './types.ts'
import { ADAPTIVE, aWord, ownRange, setsRange } from './weapons.ts'

/** A locked part that only a pattern brings. */
export interface LockWant {
  lock: LockName
  /** Who needs it, for the trace and a reason ("the lock on crew", "the role siege"). */
  who: string
  /** What the lock needs, for a reason ("a pattern that uses energy"). */
  what: string
  rule: string
  /** Placed after the free extras of step 14, which may bring it (T2); the others right after the signature (step 4). */
  late: boolean
  brings(b: Block): boolean
  /** Does the card have it, with these abilities? */
  met(parts: DraftParts): boolean
}

const blocksOf = (ix: Index, parts: DraftParts): Block[] =>
  abilitiesOf(parts).filter(a => a.pattern !== undefined).map(a => blockFor(ix, a.pattern as string, a.variant ?? null))

/** The kind of the when links of a pattern's conditional weapons (rules.json adaptive.when_links). */
const whenKind = (ix: Index, b: Block): string | undefined => ix.data.rules.defaults.adaptive.when_links[b.pattern]

/** The wants of a request's locks and of a primary role (worked out once: the drafts of a request share its locks). */
const WANTS = new WeakMap<object, Map<string, LockWant[]>>()
export function lockWants(ix: Index, d: Draft, primary: string | undefined): LockWant[] {
  const L = d.locked
  let kept = WANTS.get(L)
  if (!kept) WANTS.set(L, (kept = new Map()))
  const known = kept.get(primary ?? '')
  if (known) return known
  const out: LockWant[] = []
  const want = (lock: LockName, rule: string, what: string, brings: (b: Block) => boolean, more: Partial<LockWant> = {}): void => {
    out.push({ lock, who: `the lock on ${lock}`, rule, what, late: false, brings, met: parts => blocksOf(ix, parts).some(brings), ...more })
  }
  for (const slot of ['primary', 'secondary'] as const) {
    if (L[slot]?.family === ADAPTIVE) want(slot, 'A10', `a pattern that makes the ${slot} weapon adaptive`, b => adaptiveSlot(ix, b) === slot)
  }
  if (L.conditional?.length) {
    const kind = parseLink(L.conditional[0]?.when as string).kind
    want('conditional', 'A10', `a pattern whose weapon changes with ${kind === 'role' ? 'the passenger\'s role' : 'the victim\'s weapon'}`, b => adaptiveSlot(ix, b) !== undefined && whenKind(ix, b) === kind)
  }
  const form = L.modes?.[0]
  if (form) want('modes', 'A9', `${form.via} with a second form of class ${form.class}`, b => b.pattern === form.via && b.classes.includes(form.class as string))
  const seats = L.crew?.passengers
  if (seats) {
    want('crew', 'section 7', `a pattern that brings ${seats.kind} seats, ${seats.seats} at most`, b => {
      const kind = ix.data.rules.defaults.passengers.kinds.find(e => !e.pattern || (e.pattern === b.pattern && (!e.variants || e.variants.includes(b.variant as string))))?.kind
      return seatsBrought(b) > 0 && seatsBrought(b) <= seats.seats && kind === seats.kind
    }, { met: parts => seatsNeeded(ix, parts) > 0 && passengerKind(ix, parts) === seats.kind })
  }
  // K-d: a trait on a key comes only with an ability that implies it.
  if (ix.data.rules.defaults.key_traits_only_when_implied) {
    for (const t of L.mobility?.traits ?? []) {
      if (term(ix, 'mobility-traits', t)?.uses_key === true) want('mobility', 'K-d', `an ability that brings the key trait ${t}`, b => b.implies.includes(`mobility-trait:${t}`))
    }
  }
  const weapons: Array<[LockName, WeaponDraft | null | undefined]> = [['primary', L.primary], ['secondary', L.secondary], ...(L.conditional ?? []).map(c => ['conditional', c.weapon] as [LockName, WeaponDraft])]
  for (const [lock, w] of weapons) {
    if (w && !ownRange(ix, w)) want(lock, 'G11', `a pattern that sets the range ${w.range}, which is not the range of ${aWord(w.family)}`, b => setsRange(ix, b, w.range))
  }
  if (L.resource != null) {
    const link = `resource:${L.resource}`
    want('resource', 'section 7', `a pattern that uses ${L.resource}`, b => b.implies.includes(link) || b.requires.some(g => g.includes(link)), { late: true })
  }
  // The secondary roles come last (step 16), but their tools are abilities; seats must be there before the crew. A need
  // that another part may still meet is left to that part, also one of the primary role: with the weapons locked, only a
  // pattern may be left to meet it.
  for (const role of [...(primary !== undefined ? [primary] : []), ...(L.roles?.secondary ?? [])]) {
    for (const n of roleNeeds(ix, { parts: emptyParts() }, role, true)) {
      const kinds = n.links.map(l => parseLink(l).kind)
      const bySeats = kinds.includes('passengers')
      if (!bySeats && !kinds.some(k => k === 'pattern' || k === 'category')) continue
      want('roles', n.rule, n.links.join(' or '), b => n.links.some(l => {
        const { kind, id } = parseLink(l)
        return kind === 'pattern' ? id === b.pattern : kind === 'category' ? id === categoryOf(ix, b.pattern) : kind === 'passengers' && seatsBrought(b) > 0
      }), {
        who: `the role ${role}`,
        late: !bySeats,
        met: parts => needAnswer(ix, parts, n) === 'yes' || n.links.some(l => {
          const { kind } = parseLink(l)
          return kind === 'passengers' ? parts.crew.passengers === undefined && seatsNeeded(ix, parts) > 0 : kind !== 'pattern' && kind !== 'category' && matchLink(ix, parts, l) === 'open'
        }),
      })
    }
  }
  kept.set(primary ?? '', out)
  return out
}

/** The variants that bring a want and can be on a card, by pattern (worked out once per want). */
const BRINGERS = new WeakMap<LockWant, Array<{ pattern: string; variant: string; slot: string }>>()
function bringersOf(ix: Index, w: LockWant): Array<{ pattern: string; variant: string; slot: string }> {
  let out = BRINGERS.get(w)
  if (!out) {
    out = ix.patterns.filter(p => usablePattern(ix, p)).flatMap(p => p.variants.filter(v => w.brings(blockFor(ix, p.id, v.id))).map(v => ({ pattern: p.id, variant: v.id, slot: p.generator?.slot ?? 'any' })))
    BRINGERS.set(w, out)
  }
  return out
}

const unmetReason = (w: LockWant, why: string): string => `${w.who} needs ${w.what} (${w.rule}), and ${why}`

/** The item of a want for the steps that place extras: the extra abilities that bring it, or why there is none. */
export function wantItem(ix: Index, d: Draft, parts: DraftParts, rs: Reaches, w: LockWant): Item | string {
  const lost = wantLost(ix, d, parts)
  if (lost) return lost
  const onCard = abilitiesOf(parts).map(a => ({ pattern: a.pattern as string, variant: a.variant }))
  const from = bringersOf(ix, w).filter(x => x.slot !== 'signature')
  const options = extraOptions(ix, rs, true, parts.tier ?? '', [...new Set(from.map(x => x.pattern))]).filter(o => w.brings(o.block) && mayJoin(ix, onCard, o.block.pattern, o.block.variant) === undefined)
  return options.length ? { by: w.who, rule: w.rule, forced: true, options } : unmetReason(w, 'none fits as an extra ability')
}

/** The reaches of the abilities on these parts, kept per request (the same few come back on every attempt). */
const REACHES = new WeakMap<object, Map<string, Reaches>>()
function lockReaches(ix: Index, d: Draft, parts: DraftParts): Reaches {
  let kept = REACHES.get(d.locked)
  if (!kept) REACHES.set(d.locked, (kept = new Map()))
  const { class: cls, tier, flavour } = parts
  const key = [cls, tier, flavour, parts.roles.primary, ...abilitiesOf(parts).map(a => `${a.pattern}/${a.variant}`)].join('|')
  let rs = kept.get(key)
  if (!rs) {
    const plain: DraftParts = { ...emptyParts(), class: cls, tier, flavour }
    rs = { gate: reachWithAbilities(ix, reachOf(ix, plain, d.spice, 'gate'), parts), forced: reachWithAbilities(ix, reachOf(ix, plain, d.spice, 'forced'), parts) }
    kept.set(key, rs)
  }
  return rs
}

/**
 * Why the extras that the card and the locks still need cannot all be placed on these parts (every lock on top), or
 * undefined: each needs an ability that joins the ones on the card, whose own needs the parts can meet, within the cap
 * (A6) and the budgets (section 5). The locks' wants are looked at together with the card's own (A8, G4, G13, G2).
 */
export function roomProblem(ix: Index, d: Draft, parts: DraftParts): string | undefined {
  const rs = lockReaches(ix, d, parts)
  const { items, problem } = neededItems(ix, d, parts, rs)
  if (problem) return problem
  const want = items.length ? undefined : wantsOpen(ix, d, parts)[0]
  const item = items[0] ?? (want && wantItem(ix, d, parts, rs, want))
  if (typeof item === 'string') return item
  if (!item) return budgetOf(ix, parts)
  const needs = `${item.by} needs one more ability (${item.rule})`
  if (abilitiesOf(parts).length >= abilityCap(ix, parts.tier)) return `${needs}, and a ${parts.tier} card holds ${abilityCap(ix, parts.tier)} (A6)`
  const memo = newMemo()
  let first: string | undefined
  const tried = new Set<string>()
  for (const o of item.options) {
    // Two variants of a pattern that cost the same keys leave the same room; the first that fits stands for them.
    const key = `${o.block.pattern}|${o.kinds.map(k => isKeyKind(ix, k)).join()}`
    if (tried.has(key)) continue
    const why = variantDraftProblem(ix, d, parts, rs, o.block.pattern, o.block.variant as string, 'extra', true, memo)
    if (why) {
      first ??= `${o.block.pattern}: ${why}`
      continue
    }
    tried.add(key)
    for (const kind of o.kinds) {
      const next = placed(parts, { pattern: o.block.pattern, variant: o.block.variant, kind }, 'extra')
      const left = budgetOf(ix, next) ?? roomProblem(ix, d, next)
      if (!left) return undefined
      first ??= `${o.block.pattern}: ${left}`
    }
  }
  return `${needs}, and none fits (${first ?? 'none is left'})`
}

/** Why a want can no longer be met once the signature is on these parts, or undefined: no extra ability can bring it, or
 *  the extras are locked. A quick look before the room is searched. */
export function wantLost(ix: Index, d: Draft, parts: DraftParts): string | undefined {
  if (parts.signature === undefined) return undefined
  for (const w of wantsOpen(ix, d, parts)) {
    if (parts.abilities !== undefined) return unmetReason(w, 'neither the signature nor the locked extra abilities are one')
    if (bringersOf(ix, w).every(x => x.slot === 'signature')) return unmetReason(w, 'only the signature can be one')
  }
  return undefined
}

/** The wants that no pattern on these parts meets yet. (The `late` ones may come with the free extras of step 14.) */
export function wantsOpen(ix: Index, d: Draft, parts: DraftParts): LockWant[] {
  return lockWants(ix, d, parts.roles.primary).filter(w => !w.met(parts))
}

/**
 * Why an ability on these parts (every lock on top) brings a part that a lock has otherwise, or undefined: an adaptive
 * weapon where another weapon, or none, is locked (A10), conditional weapons of another kind, a second form where none
 * or another is locked (A9), seats of another kind (section 7), or a signature that no unarmed card can have.
 */
export function ruledOutProblem(ix: Index, L: Partial<LockValues>, parts: DraftParts): string | undefined {
  const via = ix.data.rules.defaults.second_form.via
  for (const b of blocksOf(ix, parts)) {
    const slot = adaptiveSlot(ix, b)
    if (slot !== undefined) {
      if (L[slot] !== undefined && L[slot]?.family !== ADAPTIVE) return `${b.pattern} makes the ${slot} weapon adaptive (A10), and the lock on ${slot} has ${L[slot]?.family ?? 'none'}`
      if (L.conditional !== undefined && (!L.conditional.length || L.conditional.some(c => parseLink(c.when as string).kind !== whenKind(ix, b)))) {
        return `${b.pattern} needs 2 or more conditional weapons, each with a ${whenKind(ix, b)} (A10), and the lock on conditional has ${L.conditional.length ? 'others' : 'none'}`
      }
    }
    if (via.includes(b.pattern) && L.modes !== undefined) {
      const m = L.modes[0]
      if (!m || m.via !== b.pattern || !b.classes.includes(m.class as string) || m.class === parts.class) return `${b.pattern} gives a second form (A9), and the lock on modes has ${m ? 'another' : 'none'}`
    }
  }
  const seats = L.crew?.passengers
  if (seats && seatsNeeded(ix, parts) > 0 && passengerKind(ix, parts) !== seats.kind && passengerKind(ix, parts) !== ix.data.rules.defaults.passengers.kinds.at(-1)?.kind) {
    return `its passenger seats are ${passengerKind(ix, parts)}, and the lock on crew has ${seats.kind} (section 7)`
  }
  return L.primary === null ? unarmedProblem(ix, parts, true) : undefined
}

/** Why the locked on-death outcomes fit none of the natures the card can still have (section 7), or undefined. */
export function lockedDeathProblem(ix: Index, L: Partial<LockValues>, parts: DraftParts): string | undefined {
  if (!L.on_death) return undefined
  let first: string | undefined
  for (const nature of parts.nature !== undefined ? [parts.nature] : naturesLeft(ix, parts)) {
    const why = onDeathProblem(ix, { ...parts, nature }, L.on_death)
    if (!why) return undefined
    first ??= why
  }
  return `the locked on-death outcomes do not fit: ${first ?? 'the card has no nature'}`
}

/** Section 7: why no size left holds the locked passenger seats, or undefined. */
export function lockedSeatsProblem(ix: Index, d: Draft, parts: DraftParts): string | undefined {
  const seats = d.locked.crew?.passengers?.seats ?? 0
  if (seats === 0) return undefined
  const caps = ix.data.rules.defaults.passengers.caps
  const sizes = parts.body.size !== undefined ? [parts.body.size] : valuesLeft(ix, parts, d.spice, 'sizes', 'forced', newMemo())
  return sizes.some(s => (caps[s] ?? 0) >= seats) ? undefined : `the locked crew has ${seats} passenger seats, and a ${sizes.join(' or ')} unit holds fewer (section 7)`
}

/** The needs of the abilities on these parts (G3, G4, A7, M2, A12), as a lock's or a candidate's: above the gate if they
 *  must be (G5). */
export function abilityNeeds(ix: Index, parts: DraftParts): Need[] {
  return abilitiesOf(parts).filter(a => a.pattern !== undefined).flatMap(a => needsOfAbility(ix, a, true))
}

/** Why a need can no longer hold while abilities may still come (steps 1 to 4), or undefined. Passenger seats wait for the
 *  pattern that brings them; until then only their room is judged (the sizes left), as before the signature is drawn. */
export function earlyNeedsProblem(ix: Index, d: Draft, parts: DraftParts, needs: readonly Need[], memo: Memo = newMemo()): string | undefined {
  const waits = (n: Need): boolean => seatsNeeded(ix, parts) === 0 && n.links.some(l => parseLink(l).kind === 'passengers' && matchLink(ix, parts, l) === 'open')
  return allNeedsProblem(ix, parts, d.spice, needs.filter(n => !waits(n)), memo) ?? allNeedsProblem(ix, { ...parts, signature: undefined }, d.spice, needs.filter(waits), memo)
}

/** The parts every card has a value for, with the word for each. (A card has one or two armour models.) */
const SINGLE: ReadonlyArray<readonly [string, string]> = [
  ['mobility', 'mobility'], ['bodies', 'body plan'], ['sizes', 'size'], ['speed-bands', 'speed'], ['armour-classes', 'armour class'], ['armour-models', 'armour model'], ['crew-models', 'crew'], ['sight-bands', 'sight'],
]
/** How many values the look for a set that goes together tries at most; past it the steps decide. */
const LOOKS = 4000

/** The part (its word) for which the parts leave no value, above the gate if it must be: first each part alone, then all
 *  of them together, since two parts that each have a value may still not go with each other. Undefined when a set of
 *  values goes together and leaves every need possible. */
function valuesProblem(ix: Index, parts: DraftParts, spice: number, needs: readonly Need[]): string | undefined {
  const memo = newMemo()
  const open = SINGLE.filter(([list]) => !(UNIT_PARTS[list]?.(parts) ?? []).some(v => typeof v === 'string')).map(([list, word]) => ({ list, word, n: valuesLeft(ix, parts, spice, list, 'forced', memo).length }))
  const none = open.find(x => x.n === 0)
  if (none) return none.word
  open.sort((a, b) => a.n - b.n) // the part with the fewest values first: a dead end shows early
  let looks = 0
  let far = 0
  const fits = (p: DraftParts, i: number): boolean => {
    const next = open[i]
    if (!next) return natureProblem(ix, p) === undefined && crewLeftProblem(ix, p) === undefined
    far = Math.max(far, i)
    const values = offerTerms(ix, p, spice, next.list).candidates
    // A card may take two models, so one model does not answer a need on another: each such need finds its own here.
    if (next.list === 'armour-models') return values.length > 0 && needs.every(n => n.avoid || !n.links.every(l => l.startsWith('armour-model:')) || n.links.some(l => values.some(c => l.endsWith(`:${c.id}`)))) && fits(p, i + 1)
    return values.some(c => {
      if (++looks > LOOKS) return true
      const q = withPart(p, next.list, c.id)
      if (next.list === 'mobility') q.mobility.handling = term(ix, 'mobility', c.id)?.default_handling // G10: A12 is a need on the handling
      return needs.every(n => needAnswer(ix, q, n) !== 'no') && fits(q, i + 1)
    })
  }
  return fits(parts, 0) ? undefined : open[far]?.word
}

/** The locks that decide which of those values are left. */
const BODY_LOCKS: readonly LockName[] = ['class', 'tier', 'mobility', 'speed', 'body', 'size', 'primary', 'secondary', 'armour', 'sensors', 'crew', 'signature', 'abilities']

/** Why a card cannot hold the locks, and how far the check came (the furthest class and tier give the best reason). */
export interface Hold {
  stage: number
  why: string
}
const HOLDS = new WeakMap<object, Map<string, Hold | undefined>>()

/**
 * Why no card of this class and tier can hold what the locks and the input role need, or undefined when one may (the hard
 * rules, without rarity: I1, G5). It looks at the locked parts together, the parts still open, the roles, the locked
 * abilities, and the patterns the locks need, the signature among them. The steps make the same checks on the drawn
 * values; this one keeps the class and the tier to those that can work.
 */
export function holdProblem(ix: Index, d: Draft, cls: string, tier: string): Hold | undefined {
  let kept = HOLDS.get(d.locked)
  if (!kept) HOLDS.set(d.locked, (kept = new Map()))
  const key = `${cls}|${tier}`
  if (!kept.has(key)) kept.set(key, holdAt(ix, d, cls, tier))
  return kept.get(key)
}

function holdAt(ix: Index, d: Draft, cls: string, tier: string): Hold | undefined {
  const L = d.locked
  // The flavour changes the odds, never what a card can hold above the gate, so any flavour stands for all.
  const flavour = L.flavour ?? d.inputs.flavour ?? ix.lists.get('faction-flavours')?.[0]?.id
  const plain: DraftParts = { ...emptyParts(), class: cls, tier, flavour, roles: d.inputs.role !== null ? { primary: d.inputs.role } : {} }
  const all = withLocks(d, plain)
  const parts = lockedPartsProblem(ix, L, all) ?? (L.modes?.[0] ? prefixed('the locked second form does not fit: ', flightProblem(ix, all, L.modes[0]) ?? formRulesProblem(ix, all, L.modes[0])) : undefined) ?? ruledOutProblem(ix, L, all)
  if (parts) return { stage: 1, why: parts }
  const roles = [all.roles.primary, ...(all.roles.secondary ?? [])].filter((r): r is string => r !== undefined)
  const abilities = abilitiesOf(all)
  const own = abilityNeeds(ix, all)
  for (const n of own) {
    const why = lockedNeedProblem(ix, L, all, n, `the locked ability ${n.by.slice('pattern:'.length)}`)
    if (why) return { stage: 2, why }
  }
  const needs = [...own, ...roles.flatMap(r => roleNeeds(ix, { parts: all }, r, true))]
  const memo = newMemo()
  const open = valuesProblem(ix, all, d.spice, needs)
  if (open) {
    const names = BODY_LOCKS.filter(n => L[n] !== undefined)
    return { stage: 2, why: `${names.length ? theLocks(names) : 'the locks'} leave${names.length === 1 ? 's' : ''} no ${open} that fits` }
  }
  const needed = natureProblem(ix, all) ?? earlyNeedsProblem(ix, d, all, needs, memo) ?? lockedDeathProblem(ix, L, all) ?? lockedSeatsProblem(ix, d, all)
  if (needed) return { stage: 2, why: needed }
  // The roles and the locked abilities on the reach of a card with nothing else on it: their classes, tiers and needs.
  const R = reachOf(ix, { ...plain, roles: {} }, d.spice, ix.data.rules.defaults.spice_fallback === 'grey-out' ? 'gate' : 'forced')
  const seen = reachWithAbilities(ix, R, { ...plain, signature: L.signature, pending: L.abilities })
  for (const role of roles) {
    const why = roleProblem(ix, seen, role)
    if (why) return { stage: 3, why: `the role ${role} ${why}` }
  }
  for (const a of abilities) {
    const others = abilities.filter(x => x !== a)
    const why = abilityProblem(ix, R, plain, others, a)
    // With no signature locked, a pattern an extra requires may still come as the signature (G4): the last check looks.
    if (why && (L.signature || a.pattern === undefined || !blockFor(ix, a.pattern, a.variant ?? null).requires.flat().some(l => parseLink(l).kind === 'pattern'))) {
      return { stage: 3, why: `the locked ability ${a.pattern}: ${why}` }
    }
  }
  const crew = crewLeftProblem(ix, all)
  if (crew) return { stage: 3, why: `with the locked parts, ${crew}` }
  return patternsProblem(ix, d, plain, all, seen)
}

const prefixed = (words: string, why: string | undefined): string | undefined => why && words + why

/** Why a locked ability cannot be on a card of this reach together with the other locked abilities, or undefined. */
function abilityProblem(ix: Index, R: Reach, plain: DraftParts, others: AbilityDraft[], a: AbilityDraft): string | undefined {
  return variantProblem(ix, reachWithAbilities(ix, R, { ...plain, pending: others }), a.pattern as string, a.variant as string)
}

/** Why no pattern that brings a want can be on this card together with the locked parts, or undefined when one can: as the
 *  signature or an extra ability, joining the locked abilities, with its own needs still possible. */
function bringerProblem(ix: Index, d: Draft, all: DraftParts, seen: Reach, w: LockWant): string | undefined {
  const onCard = abilitiesOf(all).map(a => ({ pattern: a.pattern as string, variant: a.variant }))
  const memo = newMemo()
  let first: string | undefined
  for (const { pattern, variant, slot } of bringersOf(ix, w)) {
    if (slot === 'signature' ? d.locked.signature !== undefined : slot === 'extra' && d.locked.abilities !== undefined) continue
    const reach = seen.patterns.get(pattern)
    if (!reach || ![...reach.signature, ...reach.extra].includes(variant)) continue
    const next = placed(all, { pattern, variant }, 'extra')
    const needs = needsOfBlock(blockFor(ix, pattern, variant), `pattern:${pattern}`, true)
    const why = mayJoin(ix, onCard, pattern, variant) ?? ruledOutProblem(ix, d.locked, next) ?? earlyNeedsProblem(ix, d, next, needs, memo)
    if (!why) return undefined
    first ??= `${pattern} does not fit: ${why}`
  }
  return first ?? `none can be on a card of class ${all.class} at ${all.tier}`
}

/** The last part of holdAt: is there a signature with which every want of the locks can be brought? */
function patternsProblem(ix: Index, d: Draft, plain: DraftParts, all: DraftParts, seen: Reach): Hold | undefined {
  const L = d.locked
  const role = all.roles.primary
  const draft: Draft = { ...d, parts: plain, needs: role !== undefined ? roleNeeds(ix, { parts: plain }, role, true) : [], done: ['class', 'tier-and-flavour', 'primary-role'], lockSteps: ['class', 'tier-and-flavour'] }
  if (L.signature) {
    const why = roomProblem(ix, draft, all)
    return why === undefined ? undefined : { stage: 5, why }
  }
  const open = wantsOpen(ix, draft, all)
  for (const w of open) {
    const why = bringerProblem(ix, draft, all, seen, w)
    if (why) return { stage: 4, why: unmetReason(w, why) }
  }
  let best: Hold | undefined
  const note = (stage: number, why: string): void => { if (!best || stage > best.stage) best = { stage, why } }
  // The patterns that bring what the locks need come first; only the signature can bring it when no extra can.
  const wanted = new Set(open.flatMap(w => bringersOf(ix, w).map(x => x.pattern)))
  const only = open.find(w => L.abilities !== undefined || bringersOf(ix, w).every(x => x.slot === 'signature'))
  const ids = [...seen.patterns.keys()].sort((a, b) => Number(wanted.has(b)) - Number(wanted.has(a)))
  for (const pattern of ids) {
    for (const variant of seen.patterns.get(pattern)?.signature ?? []) {
      const block = blockFor(ix, pattern, variant)
      if (only && !only.brings(block)) continue
      // Without a kind first: the kind changes only the budgets.
      let why = lockProblem(ix, draft, placed(plain, { pattern, variant }, 'signature'))
      for (const kind of why === undefined ? kindsAtTier(ix, block, plain.tier as string, hardControlOf(ix, pattern, variant)) : []) {
        why = lockProblem(ix, draft, placed(plain, { pattern, variant, kind }, 'signature'))
        if (why === undefined) return undefined
      }
      note(wanted.has(pattern) ? 6 : 5, open[0] && wanted.has(pattern) ? unmetReason(open[0], `${pattern} does not fit: ${why}`) : `no signature fits the locks; ${pattern}: ${why}`)
    }
  }
  return best ?? { stage: 5, why: only ? unmetReason(only, `none can be on a card of class ${plain.class} at ${plain.tier}`) : 'no signature fits the locks' }
}
