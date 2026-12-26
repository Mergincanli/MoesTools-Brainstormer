// Remix (rule sheet, section 20): two or three sources, researched units or patterns, blended into one card.
//
// RM1 the sources: two or three, each once. RM2 what a source can give: a unit its body (class, movement and body
// plan), its main weapon's family or one of its abilities; a pattern itself. RM3 what a source gives is set like a part
// the caller chose: it goes on the draft as a forced need (G5), so the hard rules apply and the rarity does not, and the
// steps that own the part meet it. RM4 everything else the sources have is favoured: `times` as likely, within the spice
// gate. RM5 a deal says which source gives what: the fullest deals first, in an order of the seed's dice; each gets its
// own attempts, and one that no card can hold is passed over. RM6 the card records the sources and the deal.
//
// The deals are made once per request (dealsOf). The favoured parts travel with the index (leaning), because every
// weight is worked out from it (odds.ts); the caches it shares hold no weights.
import { abilityCap, fitAll, type Item } from './abilities.ts'
import { blockOf, term, termsOf, tierAtLeast, usablePattern, type Index } from './data.ts'
import { diceFor } from './dice.ts'
import { emptyParts, withLocks } from './draft.ts'
import { abilitiesOf } from './keys.ts'
import { matchLink, parseLink } from './links.ts'
import { allNeedsProblem, needsOfBlock } from './needs.ts'
import { termProblem } from './offer.ts'
import { hardControlOf, kindsAtTier, mayJoin, type Placed } from './patterns.ts'
import { reachOf, variantProblem } from './reach.ts'
import type { Deal, Draft, DraftParts, Give, Inputs, Link, Need, RemixSource, RollRequest, UnitParts } from './types.ts'
import { ADAPTIVE } from './weapons.ts'

export const GIVES: readonly Give[] = ['body', 'weapon', 'ability']
const WORDS: Readonly<Record<Give, string>> = { body: 'the body', weapon: 'the main weapon', ability: 'an ability' }
/** The rule code of what a source gives, on its needs. */
export const REMIX_RULE = 'RM3'

const split = (from: Link): { kind: string; id: string } => ({ kind: from.slice(0, from.indexOf(':')), id: from.slice(from.indexOf(':') + 1) })
const known = (ix: Index, list: string, id: string | null | undefined): id is string => typeof id === 'string' && !!term(ix, list, id) && !term(ix, list, id)?.source_only

/** RM2: the body a unit gives: its class, with the movement and the body plan that a card of that class can have together. */
function bodyOf(ix: Index, u: UnitParts): { class: string; links: Link[] } | undefined {
  if (!known(ix, 'classes', u.class)) return undefined
  let parts: DraftParts = { ...emptyParts(), class: u.class }
  const links: Link[] = []
  if (termProblem(ix, parts, 'mobility', u.mobility.base) === undefined) {
    parts = { ...parts, mobility: { base: u.mobility.base } }
    links.push(`mobility:${u.mobility.base}`)
  }
  if (termProblem(ix, parts, 'bodies', u.body.plan) === undefined) links.push(`body:${u.body.plan}`)
  return links.length ? { class: u.class, links } : undefined
}

/** RM2: the family of a unit's main weapon: the first of its weapons that a card can have. */
const familyOf = (ix: Index, u: UnitParts): string | undefined => u.weapons.map(w => w.family).find(f => known(ix, 'weapon-families', f) && f !== ADAPTIVE)

/** RM2: the patterns of a unit's abilities that a card can use. */
const patternsOf = (ix: Index, u: UnitParts): string[] => u.patterns.filter(id => {
  const p = ix.patternById.get(id)
  return !!p && usablePattern(ix, p)
})

/** RM2: what a source can give. */
export function canGive(ix: Index, from: Link): Give[] {
  const { kind, id } = split(from)
  if (kind === 'pattern') return ['ability']
  const u = ix.data.units[id]
  if (!u) return []
  return GIVES.filter(g => (g === 'body' ? bodyOf(ix, u) !== undefined : g === 'weapon' ? familyOf(ix, u) !== undefined : patternsOf(ix, u).length > 0))
}

const and = (words: readonly string[]): string => (words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words.join(''))

/** RM1, RM2: why a remix is not one that can be asked for, or undefined. */
export function remixProblem(ix: Index, remix: RollRequest['remix']): string | undefined {
  if (remix === undefined) return undefined
  const { min, max } = ix.data.rules.defaults.remix.sources
  if (!Array.isArray(remix) || remix.length < min || remix.length > max) return `a remix takes ${min} or ${max} sources (RM1)`
  const seen = new Set<string>()
  const taken = new Set<Give>()
  for (const s of remix as readonly RemixSource[]) {
    const from = s?.from
    if (typeof from !== 'string' || !/^(?:unit|pattern):./u.test(from)) return `a source of a remix is unit:<id> or pattern:<id>, not ${JSON.stringify(from ?? s)} (RM1)`
    const { kind, id } = split(from)
    if (seen.has(from)) return `the remix has ${from} twice (RM1)`
    seen.add(from)
    if (kind === 'unit' && !Object.hasOwn(ix.data.units, id)) return `there is no researched unit ${id} (RM1)`
    if (kind === 'pattern') {
      const p = ix.patternById.get(id)
      const off = p && ix.off.get(id)
      if (off) return `the pattern ${id} needs the switch '${off}', which is off (A13)`
      if (!p || !usablePattern(ix, p)) return `there is no pattern ${id} that a card can use (RM1)`
    }
    const can = canGive(ix, from)
    if (!can.length) return `nothing of ${from} can be on a card (RM2)`
    if (s.gives === undefined) continue
    const gives: readonly Give[] = Array.isArray(s.gives) ? s.gives : []
    if (!gives.length || gives.some((g, i) => !GIVES.includes(g) || gives.indexOf(g) !== i)) return `what ${from} gives is one or more of ${GIVES.join(', ')} (RM2)`
    for (const g of gives) {
      if (!can.includes(g)) return `${WORDS[g]} cannot come from ${from}: ${kind === 'pattern' ? 'it is an ability' : 'it has none that a card can have'} (RM2)`
      if (g !== 'ability' && taken.has(g)) return `two sources cannot both give ${WORDS[g]} (RM2)`
      taken.add(g)
    }
  }
  return undefined
}

/** Every way to give at least one of these things. */
const ways = (can: readonly Give[]): Give[][] => can.reduce<Give[][]>((all, g) => [...all, ...all.map(w => [...w, g])], [[]]).filter(w => w.length > 0)

/** RM5: the divisions of the sources, the fullest first, each group in the order of the seed's dice. */
function divisions(ix: Index, request: RollRequest): Array<Deal['parts']> {
  const remix = request.remix ?? []
  const choices = remix.map(s => (s.gives ? [GIVES.filter(g => s.gives?.includes(g))] : ways(canGive(ix, s.from))))
  // An ability comes from every pattern in the remix and from every unit asked for one; only when there is none of those
  // does one of the other units give it. More units give one, and that alone, when the body and the weapon are taken or
  // are not there: those divisions come last.
  const open = remix.map(s => s.gives === undefined && !s.from.startsWith('pattern:'))
  const named = remix.some((s, i) => !open[i] && (s.gives === undefined || s.gives.includes('ability')))
  const all = choices.reduce<Give[][][]>((rows, c) => rows.flatMap(row => c.map(w => [...row, w])), [[]]).flatMap(row => {
    const givers = row.filter((w, i) => open[i] && w.includes('ability'))
    const more = Math.max(0, givers.length - (named ? 0 : 1))
    const once = (g: Give): boolean => row.filter(w => w.includes(g)).length <= 1
    if (!once('body') || !once('weapon') || (more > 0 && givers.some(w => w.length > 1))) return []
    return [{ row, more, things: new Set(row.flat()).size }]
  })
  const dice = diceFor(request.seed, 'remix', 1)
  const out: Give[][][] = []
  for (let more = 0; more <= remix.length; more++) {
    for (const things of [3, 2, 1]) {
      const group = all.filter(x => x.more === more && x.things === things).map(x => x.row)
      while (group.length) out.push(...group.splice(dice.below(group.length), 1))
    }
  }
  return out.map(row => row.map((gives, i) => ({ from: (remix[i] as RemixSource).from, gives })))
}

/** RM3: what a division puts on the draft. */
function dealOf(ix: Index, parts: Deal['parts']): Deal {
  const deal: Deal = { parts, needs: [], holds: new Map() }
  const direct = parts.filter(p => p.from.startsWith('pattern:')).map(p => split(p.from).id)
  for (const { from, gives } of parts) {
    const by = `remix:${from}`
    const need = (links: Link[]): void => { deal.needs.push({ links, by, rule: REMIX_RULE, forced: true }) }
    const { kind, id } = split(from)
    if (kind === 'pattern') {
      need([from])
      continue
    }
    const u = ix.data.units[id] as UnitParts
    if (gives.includes('body')) {
      const body = bodyOf(ix, u) as { class: string; links: Link[] }
      deal.class = { id: body.class, by }
      for (const l of body.links) need([l])
    }
    if (gives.includes('weapon')) {
      deal.weapon = { id: familyOf(ix, u) as string, by }
      need([`weapon:${deal.weapon.id}`])
    }
    if (gives.includes('ability')) {
      // Not the pattern that is a source of its own: each source brings something else, when it can.
      const own = patternsOf(ix, u)
      const other = own.filter(p => !direct.includes(p))
      need((other.length ? other : own).map(p => `pattern:${p}`))
    }
  }
  return deal
}

const isAbility = (n: Need): boolean => n.links.every(l => parseLink(l).kind === 'pattern')

/** The patterns that the sources of a deal give, each group for one source. */
export const wantedAbilities = (deal: Deal | undefined): string[] => (deal?.needs ?? []).filter(isAbility).flatMap(n => n.links.map(l => parseLink(l).id))

/**
 * Why no card of this class and tier can hold what the sources give (RM3, RM5), together with the locks when `locks` is
 * set, or undefined when one may. A step offers what holds without the locks and draws again when the locks rule its draw
 * out, so a lock on a card's own value changes nothing else (T2).
 * It may when: the body, the weapon and the abilities are possible, and the abilities go together, one of them as the
 * signature or with room for another. A look ahead: the steps make the same checks on the drawn values.
 */
export function dealHolds(ix: Index, d: Draft, cls: string, tier: string, locks: boolean): string | undefined {
  const deal = d.deal
  if (!deal) return undefined
  const key = `${cls}|${tier}|${locks && d.locks.length > 0}`
  if (!deal.holds.has(key)) deal.holds.set(key, holdAt(ix, d, deal, cls, tier, locks))
  return deal.holds.get(key)
}

function holdAt(ix: Index, d: Draft, deal: Deal, cls: string, tier: string, locks: boolean): string | undefined {
  const flavour = d.locked.flavour ?? d.inputs.flavour ?? termsOf(ix, 'faction-flavours')[0]?.id // it changes odds only
  const plain: DraftParts = { ...emptyParts(), class: cls, tier, flavour }
  const parts = locks ? withLocks(d, plain) : plain
  const others = deal.needs.filter(n => !isAbility(n))
  for (const n of deal.needs) if (n.links.every(l => matchLink(ix, parts, l) === 'no')) return `${n.by} gives ${n.links.join(' or ')}, and the locks or inputs have another`
  const body = allNeedsProblem(ix, parts, d.spice, others)
  if (body) return body
  // A locked ability may be the one a source gives: then nothing more has to come.
  const have = abilitiesOf(parts)
  const abilities = deal.needs.filter(n => isAbility(n) && !n.links.some(l => have.some(a => a.pattern === parseLink(l).id)))
  if (!abilities.length) return undefined
  const R = reachOf(ix, { ...plain, roles: {} }, d.spice, 'forced')
  const ways = abilities.map(n => n.links.flatMap(l => {
    const p = ix.patternById.get(parseLink(l).id)
    return (p?.variants ?? []).flatMap(v => {
      const block = blockOf(p as NonNullable<typeof p>, v.id)
      return block.classes.includes(cls) && tierAtLeast(ix, tier, block.min_tier) && variantProblem(ix, R, block.pattern, v.id) === undefined ? [{ block, needs: needsOfBlock(block, `pattern:${block.pattern}`, true), kinds: kindsAtTier(ix, block, tier, hardControlOf(ix, block.pattern, v.id)) }] : []
    })
  }))
  const none = ways.findIndex(w => !w.length)
  if (none >= 0) return `no ${tier} card of class ${cls} can have ${abilities[none]?.links.map(l => parseLink(l).id).join(' or ')}`
  // One way for each source that go together, with keys and passives left for all of them (section 5). When all of them
  // are extras, the signature takes a place of its own (A6).
  let looks = 0
  const go = (i: number, placed: Placed[], needs: Need[], items: Item[]): boolean => {
    if (i === ways.length) {
      const slots = items.map(x => x.options[0]?.block.slot)
      const only = slots.filter(s => s === 'signature').length
      const open = parts.signature === undefined
      if (only > (open ? 1 : 0) || (parts.abilities !== undefined && slots.length > (open ? 1 : 0))) return false
      return have.length + slots.length + (open && slots.every(s => s === 'extra') ? 1 : 0) <= abilityCap(ix, tier) && fitAll(ix, parts, items)
    }
    // Two units may share an ability: then one does for both.
    if ((ways[i] ?? []).some(w => placed.some(p => p.pattern === w.block.pattern))) return go(i + 1, placed, needs, items)
    return (ways[i] ?? []).some(({ block, needs: own, kinds }) => {
      if (++looks > 400) return true // past it the steps decide
      if (mayJoin(ix, placed, block.pattern, block.variant) !== undefined) return false
      const all = [...needs, ...own]
      return allNeedsProblem(ix, parts, d.spice, all) === undefined && go(i + 1, [...placed, { pattern: block.pattern, variant: block.variant }], all, [...items, { by: block.pattern, rule: REMIX_RULE, forced: true, options: [{ block, kinds, atGate: false }] }])
    })
  }
  return go(0, have.map(a => ({ pattern: a.pattern as string, variant: a.variant ?? null })), others, []) ? undefined : `they do not go together on a ${tier} card of class ${cls}`
}

/** RM5: the deals of a request, in the order they are tried. */
export const dealsOf = (ix: Index, request: RollRequest): Deal[] => divisions(ix, request).map(parts => dealOf(ix, parts))

/** Why no class and tier left by the inputs and the locks can hold a deal, or undefined. */
export function dealProblem(ix: Index, d: Draft, inputs: Inputs): string | undefined {
  const deal = d.deal as Deal
  const cls = inputs.class ?? d.locked.class
  if (deal.class && cls && cls !== deal.class.id) return `${deal.class.by} gives the class ${deal.class.id}, and the class asked for is ${cls}`
  // The main weapon, and no other weapon of the card, is what a source gives (an adaptive one lets another weapon have it).
  const main = d.locked.primary
  if (deal.weapon && main !== undefined && main?.family !== deal.weapon.id && main?.family !== ADAPTIVE) return `${deal.weapon.by} gives the main weapon ${deal.weapon.id}, and the lock on it says ${main?.family ?? 'none'}`
  const tier = inputs.tier ?? d.locked.tier
  const classes = cls ?? deal.class?.id ? [(cls ?? deal.class?.id) as string] : termsOf(ix, 'classes').filter(t => !t.source_only).map(t => t.id)
  const tiers = tier ? [tier] : termsOf(ix, 'tiers').filter(t => !t.source_only).map(t => t.id)
  let why: string | undefined
  for (const c of classes) for (const t of [...tiers].reverse()) {
    const no = dealHolds(ix, d, c, t, true)
    if (no === undefined) return undefined
    why ??= no // the highest tier says it best: it can hold the most
  }
  return why
}

/** A deal in words, for a reason: "the body from unit:a and an ability from pattern:b". */
export const dealWords = (deal: Deal): string => and(deal.parts.map(p => `${and(p.gives.map(g => WORDS[g]))} from ${p.from}`))

/** RM5: why there is no way at all to divide the sources: each gives something, and there is one body and one main weapon. */
export function undivided(ix: Index, request: RollRequest): string {
  const poor = (request.remix ?? []).filter(s => !canGive(ix, s.from).includes('ability')).map(s => s.from)
  return `each source gives something, a card has one body and one main weapon, and ${and(poor)} ${poor.length > 1 ? 'have' : 'has'} no ability to give`
}

/** RM4: the index with every part that the sources have favoured. */
export function leaning(ix: Index, request: RollRequest): Index {
  if (!request.remix?.length) return ix
  const lean = new Map<string, Set<string>>()
  const add = (list: string, ids: ReadonlyArray<string | null>): void => {
    const set = lean.get(list) ?? new Set<string>()
    for (const id of ids) if (id !== null) set.add(id)
    lean.set(list, set)
  }
  for (const { from } of request.remix) {
    const { kind, id } = split(from)
    if (kind === 'pattern') {
      add('patterns', [id])
      continue
    }
    const u = ix.data.units[id] as UnitParts
    add('classes', [u.class])
    add('tiers', [u.tier])
    add('roles', u.roles)
    add('mobility', [u.mobility.base])
    add('mobility-traits', u.mobility.traits)
    add('speed-bands', [u.mobility.speed])
    add('bodies', [u.body.plan])
    add('sizes', [u.body.size])
    add('armour-classes', [u.armour.class])
    add('armour-models', u.armour.models)
    add('sight-bands', [u.sensors.sight])
    add('sensor-traits', u.sensors.traits)
    add('crew-models', [u.crew])
    add('weapon-families', u.weapons.map(w => w.family))
    add('damage-types', u.weapons.map(w => w.damage))
    add('weapon-delivery', u.weapons.map(w => w.delivery))
    add('aim-models', u.weapons.map(w => w.mount))
    add('weapon-traits', u.weapons.flatMap(w => w.traits))
    add('patterns', u.patterns)
  }
  return { ...ix, lean: { times: ix.data.rules.defaults.remix.favoured_times, lists: lean } }
}
