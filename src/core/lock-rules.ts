// The locks before anything is rolled (I1, section 18 "Locks"): a lock has the shape of the card's part and names terms
// that exist, and it keeps the hard rules as a rolled part does. A lock that does not is refused at once, in one sentence
// that names it. What the locks need of each other and of a pattern is judged per class and tier (lock-needs.ts).
import { blockOf, term, termsOf, tierAtLeast, usablePattern, type Index } from './data.ts'
import { noConditional } from './draft.ts'
import { crewProblem, kindProblem } from './keys.ts'
import { parseLink } from './links.ts'
import { nameProblem } from './names.ts'
import { needAnswer } from './needs.ts'
import { termProblem, UNIT_PARTS } from './offer.ts'
import { cooldownWeights, hardControlOf, kindsAtTier, mayJoin, type Placed } from './patterns.ts'
import { onDeathProblem } from './step-late.ts'
import { roleNeeds } from './steps.ts'
import type { AbilityDraft, DraftParts, Inputs, Link, LockName, LockValues, ModeDraft, Need, WeaponDraft } from './types.ts'
import { ADAPTIVE, aWord, ownRange, rangeProblem, setsRange, weaponProblem } from './weapons.ts'

// ---------------------------------------------------------------- the shape

/** Why a value is not what a lock (or a field of one, named by `at`) must be, or undefined. */
type Shape = (ix: Index, v: unknown, at: string) => string | undefined

const shown = (v: unknown): string => (typeof v === 'string' ? `'${v}'` : Array.isArray(v) ? 'a list' : v !== null && typeof v === 'object' ? 'an object' : String(v))
const and = (words: readonly string[]): string => (words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words.join(''))

const termOf = (list: string): Shape => (ix, v, at) => {
  const t = typeof v === 'string' ? term(ix, list, v) : undefined
  return t && !t.source_only ? undefined : `${at}: ${shown(v)} is not a term of ${list} that a card can use`
}
const orNull = (shape: Shape): Shape => (ix, v, at) => (v === null ? undefined : shape(ix, v, at))
const listOf = (shape: Shape): Shape => (ix, v, at) => (Array.isArray(v) ? v.map(x => shape(ix, x, at)).find(Boolean) : `${at} must be a list, not ${shown(v)}`)
const whole: Shape = (_ix, v, at) => (Number.isInteger(v) && (v as number) >= 1 ? undefined : `${at} must be a whole number of 1 or more, not ${shown(v)}`)
const text: Shape = (_ix, v, at) => (typeof v === 'string' && v.trim() !== '' ? undefined : `${at} must be a text, not ${shown(v)}`)
const object = (fields: Record<string, Shape>, optional: Record<string, Shape> = {}): Shape => (ix, v, at) => {
  const names = Object.keys(fields)
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return `${at} must be an object with ${and(names)}, not ${shown(v)}`
  const o = v as Record<string, unknown>
  const missing = names.filter(k => o[k] === undefined)
  if (missing.length) return `${at} must have ${and(names)}; it has no ${and(missing)}`
  for (const [k, x] of Object.entries(o)) {
    if (x === undefined) continue
    const shape = Object.hasOwn(fields, k) ? fields[k] : Object.hasOwn(optional, k) ? optional[k] : undefined
    const why = shape ? shape(ix, x, at.includes(':') ? `${at}, ${k}` : `${at}: ${k}`) : `${at} has a field '${k}' that this part of a card does not have`
    if (why) return why
  }
  return undefined
}

const link: Shape = (ix, v, at) => {
  const l = typeof v === 'string' && v.includes(':') ? parseLink(v) : undefined
  const list = l ? ix.data.refKinds[l.kind]?.vocab : undefined
  return l && list && !l.cmp && term(ix, list, l.id) && !term(ix, list, l.id)?.source_only ? undefined : `${at}: ${shown(v)} is not a link to a term that a card can use`
}
const pattern: Shape = (ix, v, at) => {
  const p = typeof v === 'string' ? ix.patternById.get(v) : undefined
  const off = p && ix.off.get(p.id)
  if (off) return `${at}: ${shown(v)} needs the switch '${off}', which is off (A13)`
  return p && usablePattern(ix, p) ? undefined : `${at}: ${shown(v)} is not a pattern that a card can use`
}
const affects: Shape = (_ix, v, at) => (['enemies', 'allies', 'both'].includes(v as string) ? undefined : `${at} must be enemies, allies or both, not ${shown(v)}`)
const yesNo: Shape = (_ix, v, at) => (typeof v === 'boolean' ? undefined : `${at} is true or false, not ${shown(v)}`)

// A seat is known but not held: the seats follow the crew (section 18), so it may be left out.
const WEAPON = object(
  {
    family: termOf('weapon-families'), damage: orNull(termOf('damage-types')), mount: termOf('aim-models'), delivery: orNull(termOf('weapon-delivery')),
    range: orNull(termOf('range-bands')), can_target: listOf(termOf('target-types')), traits: listOf(termOf('weapon-traits')),
  },
  { seat: termOf('seat-roles'), affects },
)
const ABILITY = object(
  { pattern, variant: orNull(text), kind: termOf('ability-kinds'), cooldown: orNull(termOf('cooldown-bands')) },
  { seat: termOf('seat-roles'), primary_fire: yesNo },
)
const SHAPES: Readonly<Record<LockName, Shape>> = {
  class: termOf('classes'),
  tier: termOf('tiers'),
  flavour: termOf('faction-flavours'),
  name: text,
  roles: object({ primary: termOf('roles'), secondary: listOf(termOf('roles')) }),
  mobility: object({ base: termOf('mobility'), handling: termOf('handling'), traits: listOf(termOf('mobility-traits')) }, { speed: termOf('speed-bands') }),
  speed: termOf('speed-bands'),
  body: object({ plan: termOf('bodies') }, { size: termOf('sizes'), count: whole }),
  size: termOf('sizes'),
  primary: orNull(WEAPON),
  secondary: orNull(WEAPON),
  conditional: listOf(object({ when: link, weapon: WEAPON })),
  armour: object({ class: termOf('armour-classes'), models: listOf(termOf('armour-models')) }),
  sensors: object({ sight: termOf('sight-bands'), traits: listOf(termOf('sensor-traits')) }),
  crew: object({ model: termOf('crew-models'), solo_fallback: orNull(termOf('solo-fallback')), passengers: orNull(object({ seats: whole, kind: termOf('seat-roles') })) }, { count: whole }),
  signature: ABILITY,
  abilities: listOf(ABILITY),
  modes: listOf(object({ via: pattern, class: termOf('classes'), mobility: object({ base: termOf('mobility'), handling: termOf('handling'), speed: termOf('speed-bands') }) }, { armament: listOf(WEAPON) })),
  resource: orNull(termOf('resources')),
  on_death: listOf(termOf('on-death')),
}

/** Why the locks do not have the shape of the card's parts, or name a term that no card can use; or undefined. */
export function lockShapeProblem(ix: Index, locks: unknown): string | undefined {
  if (locks === undefined || locks === null) return undefined
  if (typeof locks !== 'object' || Array.isArray(locks)) return `the locks must be an object, not ${shown(locks)}`
  for (const [k, v] of Object.entries(locks)) {
    if (!Object.hasOwn(SHAPES, k)) return `'${k}' is not a part that can be locked`
    const why = v === undefined ? undefined : SHAPES[k as LockName](ix, v, `the lock on ${k}`)
    if (why) return why
  }
  return undefined
}

// ---------------------------------------------------------------- the hard rules

/** The first value a list holds twice. */
const twice = (list: readonly string[]): string | undefined => list.find((x, i) => list.indexOf(x) !== i)

/** C1: a locked list holds as many parts as rules.json counts it can be rolled with, none twice. */
function listProblem(list: readonly string[], counts: readonly number[], what: string): string | undefined {
  const least = counts.findIndex(w => w > 0)
  const most = counts.length - 1
  if (list.length < least || list.length > most) return `${list.length} ${what}s; a card has ${least} to ${most} (C1)`
  const again = twice(list)
  return again && `the ${what} ${again} twice (C1)`
}

/** Why a locked ability breaks the rules of one ability (A1 to A4, HC2 to HC4), or undefined. */
function abilityProblem(ix: Index, a: AbilityDraft, slot: 'signature' | 'extra', tier: string | undefined): string | undefined {
  const p = ix.patternById.get(a.pattern as string)
  if (!p) return `there is no pattern ${a.pattern}`
  if (p.generator?.slot === 'extra' && slot === 'signature') return `${p.id} can only be an extra ability (A1)`
  if (p.generator?.slot === 'signature' && slot === 'extra') return `${p.id} can only be the signature (A6)`
  if (a.variant == null) return `${p.id} needs a variant (A2)`
  if (!p.variants.some(v => v.id === a.variant)) return `${p.id} has no variant ${a.variant}`
  const hc = hardControlOf(ix, p.id, a.variant)
  if (hc?.escape === null) return `${p.id} ${a.variant} is hard control that states no escape (HC4)`
  const block = blockOf(p, a.variant)
  const tiers = tier !== undefined ? [tier] : termsOf(ix, 'tiers').map(t => t.id)
  if (!tiers.some(t => tierAtLeast(ix, t, block.min_tier))) return `${p.id} ${a.variant} starts at ${block.min_tier} (A1)`
  if (!tiers.some(t => kindsAtTier(ix, block, t, hc).includes(a.kind as string))) return `${p.id} ${a.variant} cannot be ${a.kind}${tier !== undefined ? ` at ${tier}` : ''} (A3, HC3, T-c)`
  const bands = cooldownWeights(ix, a.kind as string, hc)
  const cooldown = a.cooldown ?? null
  if (bands.length ? !bands.some(b => b.id === cooldown) : cooldown !== null) return `${p.id} cannot have the cooldown ${cooldown} as ${a.kind} (A4)`
  return undefined
}

/** A10: why locked conditional weapons are not a set that one pattern gives, or undefined. */
function conditionalProblem(ix: Index, L: Partial<LockValues>): string | undefined {
  const list = L.conditional ?? []
  const counts = ix.data.rules.counts.conditional_weapons
  const slot = (['primary', 'secondary'] as const).find(k => L[k]?.family === ADAPTIVE)
  if (!list.length) return slot && `none, and the adaptive weapon in the lock on ${slot} needs ${counts.findIndex(w => w > 0)} to ${counts.length - 1} (A10)`
  if (noConditional(L)) return 'conditional weapons come only with an adaptive weapon, and the locks on primary and secondary have none (A10)'
  if (!(counts[list.length] ?? 0)) return `${list.length} conditional weapon${list.length > 1 ? 's' : ''}; an adaptive weapon has ${counts.findIndex(w => w > 0)} to ${counts.length - 1} (A10)`
  const whens = list.map(c => c.when as Link)
  const again = twice(whens)
  if (again) return `the condition ${again} twice (A10)`
  const kinds = new Set(whens.map(l => parseLink(l).kind))
  if (kinds.size > 1 || !Object.values(ix.data.rules.defaults.adaptive.when_links).includes([...kinds][0] as string)) return `the conditions ${and(whens)}; they are all a passenger's role or all a victim's weapon (A10)`
  for (const c of list) {
    const { kind, id } = parseLink(c.when as Link)
    if (c.weapon.family === ADAPTIVE) return 'an adaptive weapon among them (A10)'
    if (kind === 'weapon' && c.weapon.family !== id) return `${aWord(c.weapon.family)} under ${c.when}; a stolen weapon is of its victim's family (A10)`
  }
  return undefined
}

/** A9: why a locked second form breaks a rule of its own, or undefined. */
function modesProblem(ix: Index, modes: readonly ModeDraft[], cls: string | undefined): string | undefined {
  const rules = ix.data.rules
  if (modes.length > 1) return `${modes.length} second forms; a card has one at most (A9)`
  for (const m of modes) {
    const p = ix.patternById.get(m.via as string)
    if (!p || !rules.defaults.second_form.via.includes(p.id)) return `a second form comes only from ${rules.defaults.second_form.via.join(' or ')}, not from ${m.via} (A9)`
    if (m.class === cls) return `the second form is a ${m.class} as the card is; it must be another class (A9)`
    if (!p.variants.some(v => blockOf(p, v.id).classes.includes(m.class as string))) return `${p.id} has no second form of class ${m.class} (A9)`
    const handling = term(ix, 'mobility', m.mobility?.base ?? '')?.default_handling
    if (m.mobility?.handling !== handling) return `the handling of ${m.mobility?.base} is ${handling}, not ${m.mobility?.handling} (G10)`
    const most = rules.counts.second_form_weapons.length - 1
    if ((m.armament ?? []).length > most) return `at most ${most} weapon (A9)`
  }
  return undefined
}

/** The rules one lock can break by itself, for each lock that has any. */
function ownProblem(ix: Index, name: LockName, L: Partial<LockValues>, inputs: Inputs): string | undefined {
  const rules = ix.data.rules
  const tier = L.tier ?? inputs.tier ?? undefined
  switch (name) {
    case 'name': return nameProblem(ix, L.name as string)
    case 'roles': {
      const { primary, secondary } = L.roles as LockValues['roles']
      const again = twice([primary, ...secondary])
      return again ? `the role ${again} twice (G14)` : listProblem(secondary, rules.counts.secondary_roles, 'secondary role')
    }
    case 'mobility': {
      const { base, handling, traits } = L.mobility as LockValues['mobility']
      const own = term(ix, 'mobility', base)?.default_handling
      if (handling !== own) return `the handling of ${base} is ${own}, not ${handling} (G10)`
      if (L.mobility?.speed !== undefined && L.speed !== L.mobility.speed) return `the speed ${L.mobility.speed}, and the lock on speed is ${L.speed}`
      return listProblem(traits, rules.counts.mobility_traits, 'mobility trait')
    }
    case 'body': return L.body?.size !== undefined && L.size !== L.body.size ? `the size ${L.body.size}, and the lock on size is ${L.size}` : undefined
    case 'armour': return listProblem(L.armour?.models ?? [], rules.counts.armour_models, 'armour model')
    case 'sensors': return listProblem(L.sensors?.traits ?? [], rules.counts.sensor_traits, 'sensor trait')
    case 'conditional': return conditionalProblem(ix, L)
    case 'modes': return modesProblem(ix, L.modes ?? [], L.class ?? inputs.class ?? undefined)
    case 'on_death': return onDeathProblem(ix, undefined, L.on_death ?? [])
    case 'crew': {
      const { model, solo_fallback, passengers, count } = L.crew as LockValues['crew']
      const crew = term(ix, 'crew-models', model)
      const multi = (crew?.max_players ?? 1) > 1
      if (multi !== (solo_fallback !== null)) return multi ? `a ${model} crew needs a solo fallback (C2)` : `a ${model} crew has one seat, so it has no solo fallback (C2)`
      const counts = rules.counts.body_count as unknown as Record<string, number[] | undefined>
      if (count !== undefined && !((counts[model] ?? counts.other)?.[count] ?? 0)) return `${count} bodies do not go with a ${model} crew (section 7)`
      if (passengers) {
        const caps = rules.defaults.passengers.caps
        const cap = L.size !== undefined ? caps[L.size] ?? 0 : Math.max(...Object.values(caps))
        if (!rules.defaults.passengers.kinds.some(k => k.kind === passengers.kind)) return `passenger seats are not of the kind ${passengers.kind} (section 7)`
        if (passengers.seats > cap) return `${passengers.seats} passenger seats; a ${L.size !== undefined ? `${L.size} unit` : 'card'} holds ${cap} at most (section 7)`
      }
      return undefined
    }
    case 'signature': return abilityProblem(ix, L.signature as AbilityDraft, 'signature', tier) ??
      (L.signature?.primary_fire && L.primary === null ? 'it is fired as the primary weapon, and the lock on primary says none (K2)' : undefined)
    case 'abilities': {
      const seen: Placed[] = L.signature?.pattern !== undefined ? [{ pattern: L.signature.pattern, variant: L.signature.variant }] : []
      const most = Math.max(...termsOf(ix, 'tiers').filter(t => tier === undefined || t.id === tier).map(t => (rules.counts.abilities[t.id] ?? []).length - 2))
      if ((L.abilities ?? []).length > most) return `${L.abilities?.length} extra abilities; a ${tier !== undefined ? `${tier} card` : 'card'} holds ${most} at most (A6)`
      for (const a of L.abilities ?? []) {
        const why = abilityProblem(ix, a, 'extra', tier) ?? mayJoinAsLock(ix, seen, a)
        if (why) return why
        seen.push({ pattern: a.pattern as string, variant: a.variant })
      }
      return undefined
    }
    default: return undefined
  }
}

const mayJoinAsLock = (ix: Index, seen: readonly Placed[], a: AbilityDraft): string | undefined => {
  if (seen.some(x => x.pattern === a.pattern)) return `the ability ${a.pattern} twice on one card (A6)`
  const why = mayJoin(ix, seen, a.pattern as string, a.variant ?? null)
  return why && `${a.pattern} cannot join: ${why}`
}

/** The lock a part belongs to, by word list, with the word for the part. */
const PART_OF: Readonly<Record<string, readonly [LockName, string]>> = {
  roles: ['roles', 'role'], mobility: ['mobility', 'mobility'], handling: ['mobility', 'handling'], 'mobility-traits': ['mobility', 'mobility trait'], 'speed-bands': ['speed', 'speed'],
  bodies: ['body', 'body'], sizes: ['size', 'size'], 'armour-classes': ['armour', 'armour class'], 'armour-models': ['armour', 'armour model'],
  'sight-bands': ['sensors', 'sight'], 'sensor-traits': ['sensors', 'sensor trait'], 'crew-models': ['crew', 'crew'], resources: ['resource', 'resource'],
  'on-death': ['on_death', 'on-death outcome'], 'ability-kinds': ['abilities', 'ability kind'], classes: ['class', 'class'], tiers: ['tier', 'tier'],
}

/** The locks that decide a link, for a reason that names them ("the locked armour"). */
export function locksBehind(L: Partial<LockValues>, links: readonly Link[]): string {
  const weapons: LockName[] = ['primary', 'secondary', 'conditional']
  const by: Record<string, LockName[]> = {
    class: ['class'], tier: ['tier'], role: ['roles'], mobility: ['mobility'], handling: ['mobility'], 'mobility-trait': ['mobility'], speed: ['speed'], body: ['body'], size: ['size'],
    target: ['mobility', 'size'], 'armour-class': ['armour'], 'armour-model': ['armour'], sight: ['sensors'], sensor: ['sensors'], crew: ['crew'], passengers: ['crew'], nature: ['body', 'crew'],
    weapon: weapons, damage: weapons, delivery: weapons, range: weapons, mount: weapons, 'weapon-trait': weapons, hits: weapons, pattern: ['signature', 'abilities'], category: ['signature', 'abilities'], resource: ['resource'],
  }
  const names = [...new Set(links.flatMap(l => by[parseLink(l).kind] ?? []))].filter(n => L[n] !== undefined)
  return names.length ? theLocks(names) : 'the locks'
}

/** "the lock on size", "the locks on size, speed and armour". */
export const theLocks = (names: readonly LockName[]): string => `the lock${names.length > 1 ? 's' : ''} on ${and(names)}`

/** Why a need can never hold with the locks on top (every part it names is locked, and none meets it), or undefined. */
export function lockedNeedProblem(ix: Index, L: Partial<LockValues>, all: DraftParts, n: Need, who: string): string | undefined {
  if (needAnswer(ix, all, n) !== 'no') return undefined
  return `${who} ${n.avoid ? 'excludes' : 'needs'} ${n.links.join(' or ')} (${n.rule}), and ${locksBehind(L, n.links)} ${n.avoid ? 'has it' : 'rules that out'}`
}

/**
 * Why the locked parts do not go together (G1, G2, G11, G12, section 7), with the chosen class and tier where they are
 * known, or undefined: every locked part must fit the others both ways, every locked weapon the rules of a weapon, the
 * crew the weapons, and every role to hold the parts that are locked.
 */
export function lockedPartsProblem(ix: Index, L: Partial<LockValues>, all: DraftParts): string | undefined {
  // The class and the tier come last, so that a reason names the part that does not fit them.
  const lists = Object.keys(UNIT_PARTS).sort((a, b) => Number(['classes', 'tiers'].includes(a)) - Number(['classes', 'tiers'].includes(b)))
  for (const list of lists) {
    for (const id of UNIT_PARTS[list]?.(all) ?? []) {
      const why = typeof id === 'string' ? termProblem(ix, all, list, id) : undefined
      const [lock, word] = PART_OF[list] ?? ['', list]
      if (why) return `the ${lock !== '' && L[lock] !== undefined ? 'locked' : 'chosen'} ${word} ${id} does not fit: ${why}`
    }
  }
  const weapons: Array<[string, WeaponDraft | null | undefined]> = [['primary weapon', L.primary], ['secondary weapon', L.secondary], ...(L.conditional ?? []).map(c => ['conditional weapon', c.weapon] as [string, WeaponDraft])]
  for (const [what, w] of weapons) {
    // A range that is not the family's own waits for a pattern that sets it (lock-needs.ts), when there is one.
    const why = w ? weaponProblem(ix, all, w) ?? (ownRange(ix, w) || rangeCanBeSet(ix, w) ? undefined : rangeProblem(ix, [], w)) : undefined
    if (why) return `the locked ${what} does not fit: ${why}`
  }
  const kind = kindProblem(ix, all)
  if (kind) return `the locked ability ${kind}, which the lock on mobility has`
  const crew = all.crew.model !== undefined ? crewProblem(ix, all, all.crew.model) : undefined
  if (crew) return `the locked crew ${all.crew.model} does not fit: ${crew}`
  if (L.primary === null) {
    const rule = ix.data.rules.defaults.unarmed
    if (all.roles.primary !== undefined && !rule.primary_roles.includes(all.roles.primary)) return `the lock on primary says no weapon, and only a card with the primary role ${rule.primary_roles.join(', ')} may be unarmed, not ${all.roles.primary} (section 7)`
  }
  for (const role of [all.roles.primary, ...(all.roles.secondary ?? [])]) {
    for (const n of role !== undefined ? roleNeeds(ix, { parts: all }, role, true) : []) {
      const why = lockedNeedProblem(ix, L, all, n, `the ${L.roles ? 'locked' : 'chosen'} role ${role}`)
      if (why) return why
    }
  }
  return undefined
}

/** Can some pattern set this weapon range (G11)? */
const rangeCanBeSet = (ix: Index, w: WeaponDraft): boolean =>
  ix.patterns.some(p => usablePattern(ix, p) && p.variants.some(v => setsRange(ix, blockOf(p, v.id), w.range)))

/** Why a lock breaks a hard rule, by itself or together with another lock or an input, whatever the class and the tier
 *  come out as; or undefined. */
export function lockRuleProblem(ix: Index, L: Partial<LockValues>, inputs: Inputs): string | undefined {
  if (!Object.keys(L).length) return undefined // inputs alone are step 1's to judge
  // K2: primary_fire says that the signature is the primary weapon; no other ability can be, and a passive is not fired.
  if (L.signature?.primary_fire === true && term(ix, 'ability-kinds', L.signature.kind ?? '')?.uses_key !== true) return `the lock on signature: a signature of kind '${L.signature.kind}' is not fired, so it cannot be the primary weapon (K2)`
  if (L.abilities?.some(a => a.primary_fire === true)) return 'the lock on abilities: primary_fire is set on an extra ability, and only the signature can be the card\'s primary weapon (K2)'
  for (const name of Object.keys(L) as LockName[]) {
    const why = ownProblem(ix, name, L, inputs)
    if (why) return `the lock on ${name} breaks a rule: ${why}`
  }
  const all: DraftParts = {
    ...(L.class ?? inputs.class ? { class: L.class ?? (inputs.class as string) } : {}),
    ...(L.tier ?? inputs.tier ? { tier: L.tier ?? (inputs.tier as string) } : {}),
    roles: L.roles ?? (inputs.role !== null ? { primary: inputs.role } : {}),
    mobility: { ...(L.mobility ? { base: L.mobility.base, handling: L.mobility.handling, traits: L.mobility.traits } : {}), ...(L.speed !== undefined ? { speed: L.speed } : {}) },
    body: { ...(L.body ? { plan: L.body.plan } : {}), ...(L.size !== undefined ? { size: L.size } : {}) },
    armament: { ...(L.primary !== undefined ? { primary: L.primary } : {}), ...(L.secondary !== undefined ? { secondary: L.secondary } : {}), ...(L.conditional !== undefined || noConditional(L) ? { conditional: L.conditional ?? [] } : {}) },
    armour: L.armour ?? {}, sensors: L.sensors ?? {}, crew: L.crew ?? {},
    ...(L.signature ? { signature: L.signature } : {}), ...(L.abilities ? { abilities: L.abilities } : {}), ...(L.modes ? { modes: L.modes } : {}),
    ...(L.resource !== undefined ? { resource: L.resource } : {}), ...(L.on_death ? { on_death: L.on_death } : {}),
  }
  return lockedPartsProblem(ix, L, all)
}
