// The key count (K-a, K-c, K-g, P2) and the seats that own the card's abilities and secondary weapon (A5), kept in
// this one place.
//
// A key is: an ability whose kind uses a key; a key-bound mobility trait; the secondary weapon. A key-bound mobility
// trait and the ability that implies it are one button and count as one key (K1, P2): only an ability that is itself
// on a key takes the trait's key with it; under a passive one the trait keeps its own. Passive and triggered abilities
// count against max_passive. A signature that is the card's primary weapon and is fired with primary fire is not a key
// (K2, answered A). This is how scripts/validate.mjs counts keys.
import { blockOf, patternOf, term, termsOf, type Index } from './data.ts'
import { matchLink, parseLink } from './links.ts'
import { termProblem } from './offer.ts'
import type { AbilityDraft, DraftParts, Link, WeaponDraft } from './types.ts'

export interface KeyCount {
  keys: number
  passives: number
}

export const isKeyKind = (ix: Index, kind: string | undefined): boolean => kind !== undefined && term(ix, 'ability-kinds', kind)?.uses_key === true

/** The key-bound mobility traits an ability's pattern (or variant) implies (worked out once per block). */
export function impliedKeyTraits(ix: Index, a: AbilityDraft): string[] {
  const p = a.pattern !== undefined ? patternOf(ix, a.pattern) : undefined
  if (!p?.generator) return []
  const block = blockOf(p, a.variant ?? null)
  const known = KEY_TRAITS.get(block)
  if (known) return known
  const out = block.implies.map(parseLink).filter(l => l.kind === 'mobility-trait' && term(ix, 'mobility-traits', l.id)?.uses_key === true).map(l => l.id)
  KEY_TRAITS.set(block, out)
  return out
}
const KEY_TRAITS = new WeakMap<object, string[]>()

/** K2: is the signature the card's primary weapon, fired with primary fire (the card's primary_fire)? Not on a card
 *  without a primary weapon (null); while the weapon is still open it counts as yes. The generator never rolls it (no
 *  pattern says that its ability is a weapon); a locked signature may carry it. */
export const signatureIsPrimaryFire = (parts: DraftParts): boolean => parts.signature?.primary_fire === true && parts.armament.primary !== null

/** The card's abilities in order: the signature, then the extras (chosen so far). */
export function abilitiesOf(parts: DraftParts): AbilityDraft[] {
  return [parts.signature, ...(parts.abilities ?? []), ...(parts.pending ?? [])].filter((a): a is AbilityDraft => a !== undefined)
}

/** Keys and passives of a card's parts (abilities with no kind yet count as neither). */
export function countKeys(ix: Index, parts: DraftParts): KeyCount {
  const seats = seatKeys(ix, parts)
  const keys = Object.values(seats).reduce((n, k) => n + k, 0)
  const passives = abilitiesOf(parts).filter(a => a.kind !== undefined && !isKeyKind(ix, a.kind)).length
  return { keys, passives }
}

/** The seats of the card's crew model (only the driver while the crew is not chosen: the driver holds everything). */
export function crewSeats(ix: Index, parts: DraftParts): string[] {
  const model = parts.crew.model
  return (model !== undefined ? term(ix, 'crew-models', model)?.seats : undefined) ?? ['driver']
}

/** A5: the seat of the primary weapon: the one rules.json primary_weapon_seat gives the crew's solo fallback, when the
 *  crew has that seat; the driver otherwise. */
export function primarySeat(ix: Index, parts: DraftParts): string {
  const fallback = parts.crew.solo_fallback
  const seat = typeof fallback === 'string' ? ix.data.rules.defaults.primary_weapon_seat[fallback] : undefined
  return seat !== undefined && crewSeats(ix, parts).includes(seat) ? seat : 'driver'
}

export interface SeatPlan {
  /** The seat of each ability, signature first. */
  abilities: string[]
  /** The seat of the secondary weapon, when the card has one. */
  secondary: string | undefined
  /** The operating seats beyond the driver that the crew has (rules.json defaults.seats.operating). */
  operating: string[]
}

/**
 * A5: who owns what. The driver owns every weapon and ability no other seat owns. Each operating seat the crew has
 * takes, in its order of choice (rules.json defaults.seats), the first thing the card has that no seat took yet: the
 * secondary weapon (a gunner), the last extra ability or, with no extra, the signature (a commander). An ability that
 * brings a movement key stays with the driver, so a commander takes the last extra without one (or the signature, when
 * it has none either). A signature that is the primary weapon (K2) sits on the seat that fires that weapon.
 */
export function seatPlan(ix: Index, parts: DraftParts): SeatPlan {
  const rules = ix.data.rules.defaults.seats
  const crew = crewSeats(ix, parts)
  const extras = [...(parts.abilities ?? []), ...(parts.pending ?? [])]
  const drivers = (a: AbilityDraft): boolean => rules.driver_keeps_movement && impliedKeyTraits(ix, a).length > 0
  const last = extras.findLastIndex(a => !drivers(a))
  const has: Record<string, boolean> = {
    'secondary-weapon': !!parts.armament.secondary,
    'last-extra': last >= 0,
    signature: parts.signature !== undefined && !signatureIsPrimaryFire(parts) && !drivers(parts.signature),
  }
  const owner: Record<string, string> = {}
  const operating = rules.operating.filter(s => crew.includes(s))
  for (const seat of operating) {
    const choices = (rules as unknown as Record<string, string[] | undefined>)[seat] ?? []
    const take = choices.find(c => has[c] && owner[c] === undefined)
    if (take) owner[take] = seat
  }
  const signature = signatureIsPrimaryFire(parts) ? parts.armament.primary?.seat : owner.signature
  const abilities = [signature ?? 'driver', ...extras.map((_, i) => (i === last ? owner['last-extra'] ?? 'driver' : 'driver'))]
  return { abilities, secondary: parts.armament.secondary ? owner['secondary-weapon'] ?? 'driver' : undefined, operating }
}

/** K-c: the keys each seat holds. Movement traits sit with the driver, unless they share the button of an ability on a
 *  key. The seats are the ones of `plan`; hints.ts gives the seats that stand on a card changed by hand. */
export function seatKeys(ix: Index, parts: DraftParts, plan: SeatPlan = seatPlan(ix, parts)): Record<string, number> {
  const out: Record<string, number> = {}
  const add = (seat: string): void => { out[seat] = (out[seat] ?? 0) + 1 }
  const abilities = abilitiesOf(parts)
  const sameButton = new Set<string>()
  abilities.forEach((a, i) => {
    if (!isKeyKind(ix, a.kind)) return
    for (const t of impliedKeyTraits(ix, a)) sameButton.add(t)
    if (i === 0 && signatureIsPrimaryFire(parts)) return // K2: on primary fire, no key
    add(plan.abilities[i] ?? 'driver')
  })
  for (const t of parts.mobility.traits ?? []) {
    if (term(ix, 'mobility-traits', t)?.uses_key === true && !sameButton.has(t)) add('driver')
  }
  if (parts.armament.secondary) add(plan.secondary ?? 'driver')
  return out
}

/** K-c: why a seat holds too many keys, or undefined. */
function seatProblem(ix: Index, parts: DraftParts, max: number): string | undefined {
  const full = Object.entries(seatKeys(ix, parts)).find(([, n]) => n > max)
  return full && `the ${full[0]} seat holds ${full[1]} keys, over ${max} (K-c)`
}

/** Section 5: why the parts break the key budget, the passive budget or the keys of a seat, or undefined when they fit.
 *  While the crew is open nobody knows the seats yet (section 18): the keys fit as long as some crew can seat them. */
export function budgetProblem(ix: Index, parts: DraftParts): string | undefined {
  const tier = parts.tier !== undefined ? term(ix, 'tiers', parts.tier) : undefined
  if (!tier) return undefined
  const { keys, passives } = countKeys(ix, parts)
  if (tier.max_keys !== undefined && keys > tier.max_keys) return `${keys} keys, over the ${parts.tier} budget of ${tier.max_keys} (K-a)`
  if (tier.max_passive !== undefined && passives > tier.max_passive) return `${passives} passives, over the ${parts.tier} budget of ${tier.max_passive} (K-a)`
  const max = tier.max_keys_per_seat
  const seats = max !== undefined ? seatProblem(ix, parts, max) : undefined
  if (!seats || parts.crew.model !== undefined) return seats
  const crews = termsOf(ix, 'crew-models').filter(t => (t.seats ?? []).length > 1 && termProblem(ix, parts, 'crew-models', t.id) === undefined)
  return crews.some(t => crewProblem(ix, parts, t.id) === undefined) ? undefined : seats
}

/** The aim model that only the driver fires (aim-models word list, in prose; section 18; scripts/validate.mjs). */
export const BODY_AIM = 'body-aim'

/**
 * Why a crew cannot seat the parts, or undefined: a gunner always comes with a secondary weapon (section 7), which takes
 * a key (K-a), so the budgets must hold it (seats too, K-c), and a lock on no secondary weapon leaves no gunner; body aim
 * stays with the driver; and every operating seat must own a weapon or an ability (C4, idle-seat), unless an ability that
 * is still to come can be its own. The mobility traits the abilities imply count while they are open (budgetOf).
 */
export function crewProblem(ix: Index, given: DraftParts, model: string): string | undefined {
  const parts: DraftParts = given.crew.model === model ? given : { ...given, crew: { ...given.crew, model } }
  const seats = crewSeats(ix, parts)
  const gunner = ix.data.rules.defaults.secondary_weapon.always_with
  if (seats.includes(gunner) && parts.armament.secondary === null) return `its ${gunner} always has a secondary weapon, and the card has none (section 7)`
  const withGun: DraftParts = seats.includes(gunner) && !parts.armament.secondary ? { ...parts, armament: { ...parts.armament, secondary: {} } } : parts
  const budget = budgetOf(ix, withGun)
  if (budget) return withGun === parts ? budget : `${budget}, with the secondary weapon a ${gunner} seat brings`
  const plan = seatPlan(ix, withGun)
  const seated = bodyAimProblem(ix, parts, plan.secondary)
  if (seated) return seated
  const later = parts.signature === undefined || (signatureIsPrimaryFire(parts) && parts.abilities === undefined)
  for (const seat of plan.operating) {
    if (!plan.abilities.includes(seat) && plan.secondary !== seat && !later) return `its ${seat} seat would own nothing (C4)`
  }
  return undefined
}

/** Why the crew on the parts cannot seat them (crewProblem) or, while the crew is open, why no crew that fits them can. */
export function crewLeftProblem(ix: Index, parts: DraftParts): string | undefined {
  if (parts.crew.model !== undefined) return crewProblem(ix, parts, parts.crew.model)
  let first: string | undefined
  for (const t of termsOf(ix, 'crew-models')) {
    if (t.source_only || termProblem(ix, parts, 'crew-models', t.id) !== undefined) continue
    const why = crewProblem(ix, parts, t.id)
    if (why === undefined) return undefined
    first ??= why
  }
  return `no crew can man it${first !== undefined ? `: ${first}` : ''}`
}

/** Section 18: why a body-aim weapon would sit on another seat than the driver's with this crew, or undefined. */
function bodyAimProblem(ix: Index, parts: DraftParts, secondary: string | undefined): string | undefined {
  const a = parts.armament
  const first = primarySeat(ix, parts)
  const aims = (w: WeaponDraft | null | undefined, seat: string | undefined, what: string): string | undefined =>
    w?.mount === BODY_AIM && (seat ?? 'driver') !== 'driver' ? `the ${what} is aimed with the body, which only the driver can do, and it would sit on the ${seat} seat (section 18)` : undefined
  const adaptive = a.secondary?.family === 'adaptive' ? secondary : first
  return aims(a.primary, first, 'primary weapon') ?? aims(a.secondary, secondary, 'secondary weapon') ??
    (a.conditional ?? []).map(c => aims(c.weapon, adaptive, 'conditional weapon')).find(Boolean) ??
    (parts.modes ?? []).flatMap(m => m.armament ?? []).map(w => aims(w, first, 'second form\'s weapon')).find(Boolean)
}

/** The parts as the key count sees them while the mobility traits are open: each key-bound trait an ability implies is
 *  counted (K-d: it comes with the ability; step 9 sets it). */
function forBudget(ix: Index, parts: DraftParts): DraftParts {
  if (parts.mobility.traits !== undefined) return parts
  const traits = [...new Set(abilitiesOf(parts).flatMap(a => impliedKeyTraits(ix, a)))]
  return { ...parts, mobility: { ...parts.mobility, traits } }
}

/** A12: the links that an ability of this kind never goes with (rules.json kind_never_with), if any. */
export const neverWith = (ix: Index, kind: string | undefined): readonly Link[] => ix.data.rules.defaults.kind_never_with[kind ?? ''] ?? []

/** A12: why an ability cannot have its kind on these parts (a deploy ability on a jet), or undefined. */
export function kindProblem(ix: Index, parts: DraftParts): string | undefined {
  for (const a of abilitiesOf(parts)) {
    const link = neverWith(ix, a.kind).find(l => matchLink(ix, parts, l) === 'yes')
    if (link) return `${a.pattern} is a ${a.kind} ability, and that never goes with ${link} (A12)`
  }
  return undefined
}

/** Do the abilities fit the draft with these kinds: the kinds themselves (A12) and the budgets (K-a, K-c), the key-bound
 *  traits the abilities imply counted while the traits are open. */
export function budgetOf(ix: Index, parts: DraftParts): string | undefined {
  return kindProblem(ix, parts) ?? budgetProblem(ix, forBudget(ix, parts))
}
