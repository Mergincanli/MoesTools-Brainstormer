// Roll steps 1 to 3 (rules.json roll_order: class, tier-and-flavour, primary-role).
//
// A step leaves a value the inputs or its own locks set (I1) and checks that it fits; otherwise it rolls the value with
// the field's own dice among the values that fit everything already chosen. A role chosen as an input is known before
// step 1, so the class, the tier and the flavour are offered only among those that can hold it (G5, G13). Locks are set
// at their own steps; the steps before them draw again when a lock rules their draw out (locks.ts): a locked role, a
// locked signature or locked extras must be holdable with the class, tier and flavour drawn.
import { termsOf, type Index } from './data.ts'
import { diceFor } from './dice.ts'
import { fixedBy, trace, weightedIds } from './draft.ts'
import { anyOf, matchLink, parseLink } from './links.ts'
import { holdProblem, type Hold } from './lock-needs.ts'
import { drawKeeping, keptTrace, leastRareOf, lockProblem } from './locks.ts'
import { offerTerms, poolOf, termProblem, type Candidate, type Mode, type Pool } from './offer.ts'
import { leanTimes, termOdds } from './odds.ts'
import { reachOf, roleProblem } from './reach.ts'
import { dealHolds, REMIX_RULE } from './remix.ts'
import type { Draft, Need } from './types.ts'

export type StepResult = { ok: true } | { ok: false; reason: string; final: boolean }

const ok: StepResult = { ok: true }

/** G5: the mode for a part an input or a lock needs (grey-out, answer B, would keep it at the gate). */
function forcedMode(ix: Index): Mode {
  return ix.data.rules.defaults.spice_fallback === 'grey-out' ? 'gate' : 'forced'
}

/** The role chosen as an input (known before step 1). */
function inputRoles(d: Draft): string[] {
  return d.inputs.role !== null ? [d.inputs.role] : []
}

/** The roles the card must hold: the input role and the locked roles, primary first (the secondary roles are set at
 *  their own step, but held from the start: G5, G13). */
function rolesToHold(d: Draft): string[] {
  const L = d.locked.roles
  return [...new Set([...inputRoles(d), ...(L ? [L.primary, ...L.secondary] : [])])]
}

/** Why a card of this class, tier and flavour cannot hold these roles (G5, G13), or undefined when it can. */
function rolesProblem(ix: Index, d: Draft, roles: readonly string[], cls: string, tier: string, flavour: string): string | undefined {
  if (!roles.length) return undefined
  const R = reachOf(ix, { ...d.parts, class: cls, tier, flavour, roles: {} }, d.spice, forcedMode(ix))
  for (const role of roles) {
    const why = roleProblem(ix, R, role)
    if (why) return `role ${role} ${why}`
  }
  return undefined
}

/** The tiers and flavours still open: the fixed one (set, or locked), or every one with input odds. */
function tiersLeft(ix: Index, d: Draft, withLocks: boolean): string[] {
  const fixed = d.parts.tier ?? (withLocks ? d.locked.tier : undefined)
  return fixed !== undefined ? [fixed] : weightedIds(ix, 'tiers', ix.data.rules.defaults.input_odds.tier)
}
function flavoursLeft(ix: Index, d: Draft): string[] {
  return d.parts.flavour !== undefined ? [d.parts.flavour] : weightedIds(ix, 'faction-flavours', ix.data.rules.defaults.input_odds.flavour)
}

/** Can some open tier and flavour hold the input role with this class? */
function classHolds(ix: Index, d: Draft, cls: string, tiers = tiersLeft(ix, d, false)): string | undefined {
  let last: string | undefined
  for (const t of tiers) {
    for (const f of flavoursLeft(ix, d)) {
      last = rolesProblem(ix, d, inputRoles(d), cls, t, f)
      if (last === undefined) return undefined
    }
  }
  return last ?? 'no tier or flavour is left'
}

/** RM3: can some open tier hold what the sources of a remix give with this class, and with the locks when they count? */
function dealHoldsAt(ix: Index, d: Draft, cls: string, locks: boolean, tiers = tiersLeft(ix, d, locks)): string | undefined {
  if (!d.deal) return undefined
  let last: string | undefined
  for (const t of tiers) {
    last = dealHolds(ix, d, cls, t, locks)
    if (last === undefined) return undefined
  }
  return last ?? 'no tier is left'
}

/** Can some open tier hold what the locks need with this class (lock-needs.ts)? The reason of the tier that came
 *  furthest. */
function locksHold(ix: Index, d: Draft, cls: string, tiers = tiersLeft(ix, d, true)): (Hold & { tier: string }) | undefined {
  if (!d.locks.length) return undefined
  let best: (Hold & { tier: string }) | undefined
  for (const tier of tiers) {
    const hold = holdProblem(ix, d, cls, tier)
    if (!hold) return undefined
    if (!best || hold.stage > best.stage) best = { ...hold, tier }
  }
  return best
}

/** The reason when no class or tier can hold the locks: the one of the class and tier that came furthest, which are named
 *  when they were not chosen. */
function locksReason(d: Draft, holds: ReadonlyArray<Hold & { cls: string; tier: string }>): string {
  const best = holds.reduce((a, b) => (b.stage > a.stage ? b : a))
  const open = holds.length > 1 || (d.parts.tier === undefined && d.locked.tier === undefined)
  return `no card can hold the locks${open ? ` (class ${best.cls} at ${best.tier} comes nearest)` : ''}: ${best.why}`
}

/** Step 1: the class (rolled by the classes list's rarity, S1; an input role keeps only classes that can hold it). */
export function stepClass(ix: Index, d: Draft): StepResult {
  const fixed = d.parts.class
  if (fixed !== undefined) {
    const how = fixedBy(d, 'class') ?? (d.deal?.class ? 'needed' : 'input')
    const why = termProblem(ix, d.parts, 'classes', fixed) ?? classHolds(ix, d, fixed) ?? dealHoldsAt(ix, d, fixed, true)
    const hold = why === undefined ? locksHold(ix, d, fixed) : undefined
    if (hold) return { ok: false, reason: locksReason(d, [{ ...hold, cls: fixed }]), final: true }
    if (why) return { ok: false, reason: `the ${how === 'locked' ? 'locked' : how === 'needed' ? 'remixed' : 'chosen'} class ${fixed} does not fit: ${why}`, final: true }
    trace(d, { field: 'class', value: fixed, how, ...(how === 'needed' ? { by: d.deal?.class?.by ?? '' } : {}), candidates: 0, rule: how === 'needed' ? REMIX_RULE : 'I1' })
    return ok
  }
  const offer = offerTerms(ix, d.parts, d.spice, 'classes')
  const dropped = [...offer.dropped]
  const fits: Candidate[] = []
  for (const c of offer.candidates) {
    const why = classHolds(ix, d, c.id) ?? dealHoldsAt(ix, d, c.id, false)
    if (why) dropped.push({ id: c.id, why })
    else fits.push(c)
  }
  // G5: when nothing at the gate can hold the input role (or what a remix's sources give, RM3), the least rare class that
  // can is used.
  let pool = poolOf(ix, fits, 'gate', d.spice)
  if (!pool.items.length && (inputRoles(d).length || d.deal)) pool = poolOf(ix, fits, forcedMode(ix), d.spice)
  const accept = (id: string): string | undefined => locksHold(ix, d, id)?.why ?? (d.locks.length ? dealHoldsAt(ix, d, id, true) : undefined)
  const got = drawKeeping(ix, d, diceFor(d.seed, 'class', d.attempt), pool, accept, leastRareOf(ix, d, fits))
  if (!got) {
    const holds = fits.flatMap(c => { const hold = locksHold(ix, d, c.id); return hold ? [{ ...hold, cls: c.id }] : [] })
    const inputs = dropped[0] ? `no class fits the inputs: ${dropped[0].id} ${dropped[0].why}` : 'no class fits the inputs'
    return { ok: false, reason: holds.length ? locksReason(d, holds) : inputs, final: true }
  }
  d.parts = { ...d.parts, class: got.id } // a parts object is never changed once made: a new one replaces it
  trace(d, { field: 'class', value: got.id, how: 'rolled', rule: 'S1, G1', ...keptTrace(got), dropped })
  return ok
}

/** Step 2: the tier, then the flavour (section 1 input odds; an input role keeps only those that can hold it). */
export function stepTierFlavour(ix: Index, d: Draft): StepResult {
  const cls = d.parts.class
  if (cls === undefined) throw new Error('step 2 needs the class')
  const odds = ix.data.rules.defaults.input_odds
  // A failure here is final only when nothing before it was rolled (the class was fixed).
  const final = d.inputs.class !== null || d.locks.includes('class') || d.deal?.class !== undefined

  const tierFixed = d.parts.tier
  if (tierFixed !== undefined) {
    const how = fixedBy(d, 'tier') ?? 'input'
    const why = termProblem(ix, d.parts, 'tiers', tierFixed) ?? classHolds(ix, d, cls, [tierFixed]) ?? dealHoldsAt(ix, d, cls, true, [tierFixed]) ?? locksHold(ix, d, cls, [tierFixed])?.why
    if (why) return { ok: false, reason: `the ${how === 'locked' ? 'locked' : 'chosen'} tier ${tierFixed} does not fit: ${why}`, final }
    trace(d, { field: 'tier', value: tierFixed, how, candidates: 0, rule: 'I1' })
  } else {
    const dropped: Array<{ id: string; why: string }> = []
    const items: Pool['items'] = []
    for (const t of termsOf(ix, 'tiers')) {
      const w = (odds.tier[t.id] ?? 0) * leanTimes(ix, 'tiers', t.id)
      if (w <= 0) continue
      const why = termProblem(ix, d.parts, 'tiers', t.id) ?? classHolds(ix, d, cls, [t.id]) ?? dealHoldsAt(ix, d, cls, false, [t.id])
      if (why) dropped.push({ id: t.id, why })
      else items.push({ id: t.id, weight: w })
    }
    const accept = (id: string): string | undefined => locksHold(ix, d, cls, [id])?.why ?? (d.locks.length ? dealHoldsAt(ix, d, cls, true, [id]) : undefined)
    const got = drawKeeping(ix, d, diceFor(d.seed, 'tier', d.attempt), { items }, accept)
    if (!got) return { ok: false, reason: `no tier fits class ${cls} and the inputs and locks`, final }
    d.parts = { ...d.parts, tier: got.id }
    trace(d, { field: 'tier', value: got.id, how: 'rolled', rule: 'section 1 (input odds), G1', ...keptTrace(got), dropped })
  }

  const tier = d.parts.tier
  if (tier === undefined) throw new Error('the tier must be set here')
  const flavourFixed = d.parts.flavour
  if (flavourFixed !== undefined) {
    const how = fixedBy(d, 'flavour') ?? 'input'
    const why = rolesProblem(ix, d, inputRoles(d), cls, tier, flavourFixed) ?? lockProblem(ix, d, d.parts)
    if (why) return { ok: false, reason: `the ${how === 'locked' ? 'locked' : 'chosen'} flavour ${flavourFixed} does not fit: ${why}`, final: final && d.parts.tier === tierFixed }
    trace(d, { field: 'flavour', value: flavourFixed, how, candidates: 0, rule: 'I1' })
    return ok
  }
  const dropped: Array<{ id: string; why: string }> = []
  const items: Pool['items'] = []
  for (const f of termsOf(ix, 'faction-flavours')) {
    const w = odds.flavour[f.id] ?? 0
    if (w <= 0) continue
    const why = rolesProblem(ix, d, inputRoles(d), cls, tier, f.id)
    if (why) dropped.push({ id: f.id, why })
    else items.push({ id: f.id, weight: w })
  }
  const accept = (id: string): string | undefined => lockProblem(ix, d, { ...d.parts, flavour: id })
  const got = drawKeeping(ix, d, diceFor(d.seed, 'flavour', d.attempt), { items }, accept)
  if (!got) return { ok: false, reason: `no flavour fits class ${cls}, tier ${tier} and the inputs and locks`, final: false }
  d.parts = { ...d.parts, flavour: got.id }
  trace(d, { field: 'flavour', value: got.id, how: 'rolled', rule: 'section 1 (input odds)', ...keptTrace(got), dropped })
  return ok
}

/** G2 and G13: what a role passes on to the later steps (its requires groups not met yet, and its role fit). */
export function roleNeeds(ix: Index, d: Pick<Draft, 'parts'>, role: string, forced: boolean): Need[] {
  const out: Need[] = []
  const by = `role:${role}`
  const t = ix.terms.get('roles')?.get(role)
  for (const g of t?.requires ?? []) {
    if (anyOf(g.map(l => matchLink(ix, d.parts, l))) !== 'yes') out.push({ links: g, by, rule: 'G2', forced })
  }
  const fit = ix.data.rules.role_fit[role]
  if (fit?.patterns) out.push({ links: fit.patterns.map(p => `pattern:${p}`), by, rule: 'G13', forced })
  if (fit?.any) out.push({ links: fit.any, by, rule: 'G13', forced })
  // G13 reads assault's range on the main weapon ("a main weapon of medium range or less"; the role_fit note): the
  // more specific rule wins over N1, where a range link matches any weapon.
  for (const l of fit?.all ?? []) out.push({ links: [l], by, rule: 'G13', forced, ...(parseLink(l).kind === 'range' ? { onPrimary: true } : {}) })
  return out
}

/**
 * Step 3: the primary role. A role fixed by an input or a lock is always used (G5); otherwise it is rolled among the
 * roles the card can hold at its spice (G13, G14), each at the default rarity's weight, times the favoured weight when
 * the flavour favours it (S1).
 */
export function stepPrimaryRole(ix: Index, d: Draft): StepResult {
  const { class: cls, tier, flavour } = d.parts
  if (cls === undefined || tier === undefined || flavour === undefined) throw new Error('step 3 needs the class, tier and flavour')
  const gate = reachOf(ix, { ...d.parts, roles: {} }, d.spice, 'gate')
  const fixed = d.parts.roles.primary
  if (fixed !== undefined) {
    const how = fixedBy(d, 'roles') ?? 'input'
    const forced = reachOf(ix, { ...d.parts, roles: {} }, d.spice, forcedMode(ix))
    for (const role of rolesToHold(d)) {
      const why = roleProblem(ix, forced, role)
      if (why) return { ok: false, reason: `the ${how === 'locked' ? 'locked' : 'chosen'} role ${role} cannot be held: ${why}`, final: false }
    }
    const clash = lockProblem(ix, d, d.parts)
    if (clash) return { ok: false, reason: `the ${how === 'locked' ? 'locked' : 'chosen'} role ${fixed} does not fit: ${clash}`, final: false }
    const atGate = roleProblem(ix, gate, fixed)
    trace(d, {
      field: 'roles.primary',
      value: fixed,
      how,
      rule: 'I1, G5',
      candidates: 0,
      ...(atGate ? { aboveGate: `at spice ${d.spice} ${atGate}; the role is chosen, so a later step sets its tool above the gate if it must (G5, G13)` } : {}),
    })
    // The input or locked primary role passes its needs on. The locked secondary roles are set at their own step (16):
    // the steps before keep their needs possible by drawing again (locks.ts), and step 14 adds a tool they still lack.
    for (const role of [...new Set([...inputRoles(d), fixed])]) d.needs.push(...roleNeeds(ix, d, role, true))
    return ok
  }
  const dropped: Array<{ id: string; why: string }> = []
  const fits: Candidate[] = []
  const all: Candidate[] = []
  const ctx = { class: cls, flavour, spice: d.spice, parts: d.parts }
  for (const t of termsOf(ix, 'roles')) {
    const hard = termProblem(ix, d.parts, 'roles', t.id)
    const why = hard ?? roleProblem(ix, gate, t.id)
    const c = { id: t.id, odds: termOdds(ix, 'roles', t.id, ctx) }
    if (!hard) all.push(c)
    if (why) dropped.push({ id: t.id, why: hard ?? `${why} at spice ${d.spice} (G14)` })
    else fits.push(c)
  }
  const pool = poolOf(ix, fits, 'gate', d.spice)
  // A role the locks rule out is drawn again; when none at the gate fits them, the least rare role the card can hold
  // that fits them (G5).
  const accept = (id: string): string | undefined => lockProblem(ix, d, { ...d.parts, roles: { ...d.parts.roles, primary: id } })
  const fallback = (fitsLocks: (id: string) => boolean): Pool => {
    const forced = reachOf(ix, { ...d.parts, roles: {} }, d.spice, forcedMode(ix))
    return leastRareOf(ix, d, all.filter(c => roleProblem(ix, forced, c.id) === undefined))(fitsLocks)
  }
  const got = drawKeeping(ix, d, diceFor(d.seed, 'roles.primary', d.attempt), pool, accept, fallback)
  if (!got) return { ok: false, reason: `no role can be held by a ${flavour} ${cls} at ${tier}, spice ${d.spice}`, final: false }
  d.parts = { ...d.parts, roles: { ...d.parts.roles, primary: got.id } }
  trace(d, { field: 'roles.primary', value: got.id, how: 'rolled', rule: 'G13, G14, S1', ...keptTrace(got), dropped })
  d.needs.push(...roleNeeds(ix, d, got.id, got.pool.fallback !== undefined))
  return ok
}
