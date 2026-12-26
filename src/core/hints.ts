// The balance hints of any card (rule sheet section 10): the cost band, power, complexity and keys, and every flag of the
// balance-flags word list that applies, the blocking ones too, each with its reason in plain words.
//
// A rolled card never carries a blocking flag: the generator rolls again. A card changed by hand can break any rule, and
// this tells what is wrong with it. So the hints read what stands on the card (its seats, its lists, its texts) and not
// what the generator would have made of its parts. On a rolled card they are the card's own balance. The card must
// follow the card schema and name parts that exist; whether its parts may go together is the validator's question. What
// the workshop fitted on it has its own hint (rule W8).
import { avoidedParts, balanceOf, warnFlags } from './balance.ts'
import type { Card } from './card.ts'
import { categoryOf, indexOf, patternOf, term, termsOf, type Index } from './data.ts'
import { abilitiesOf, countKeys, crewSeats, seatKeys, type SeatPlan } from './keys.ts'
import { satisfiable } from './matchups.ts'
import { nameProblem, plainWords, realNameIn, realNameInLine } from './names.ts'
import { neverOnCardWeapon } from './patterns.ts'
import { escapeLines } from './text.ts'
import { withoutNotes } from './fit.ts'
import type { DraftParts, GeneratorData, WeaponDraft } from './types.ts'

export interface HintFlag {
  /** The flag (balance-flags word list). */
  id: string
  /** block: the card must change; warn: it may stay. */
  severity: 'block' | 'warn'
  reason: string
}

export interface Hints {
  cost_band: string
  power: number
  complexity: number
  keys: number
  /** In the word list's order; a flag with more than one reason stands there once for each. */
  flags: HintFlag[]
}

/** The balance hints of a finished card, rolled or changed by hand. */
export function hintsOf(data: GeneratorData, card: Card): Hints {
  const ix = indexOf(data, card.switches ?? [])
  const p = card.parts as unknown as DraftParts
  const b = balanceOf(ix, p)
  const warned = warnFlags(ix, p, b.cost_band)
  const reasons: Record<string, () => string[]> = {
    'no-counter': () => noCounter(ix, card),
    'strength-without-weakness': () => card.matchups.strengths.filter(s => !card.matchups.weaknesses[s.paired_with]).map(s => `No weakness pays for this strength: "${s.why}"`),
    'too-many-keys-for-tier': () => tooManyKeys(ix, p),
    'seat-overloaded': () => fullSeats(ix, p),
    'idle-seat': () => idleSeats(ix, p),
    'cost-outside-tier': () => (warned.includes('cost-outside-tier') ? [`Its parts make the cost ${label(ix, 'cost-bands', b.cost_band).toLowerCase()}. A ${label(ix, 'tiers', p.tier)} unit costs ${either((ix.data.rules.points.tier_bands[p.tier ?? ''] ?? []).map(x => label(ix, 'cost-bands', x).toLowerCase()))}.`] : []),
    'name-collision': () => realNames(ix, card, p),
    'hard-control-without-escape': () => noEscape(ix, card, p),
    'off-flavour': () => (warned.includes('off-flavour') ? avoidedParts(ix, p).map(x => `${x.list === 'patterns' ? patternOf(ix, x.id)?.name ?? x.id : label(ix, x.list, x.id)} is a part that its side avoids (${label(ix, 'faction-flavours', p.flavour)}).`) : []),
  }
  const flags = termsOf(ix, 'balance-flags').flatMap(f => (reasons[f.id]?.() ?? []).map(reason => ({ id: f.id, severity: f.severity ?? 'warn', reason })))
  return { cost_band: b.cost_band, power: b.power, complexity: b.complexity, keys: b.keys, flags }
}

const label = (ix: Index, list: string, id: string | undefined): string => (id !== undefined ? term(ix, list, id)?.label ?? id : '')
const either = (words: readonly string[]): string => (words.length > 1 ? `${words.slice(0, -1).join(', ')} or ${words.at(-1)}` : words[0] ?? '')
const count = (n: number, one: string): string => `${n} ${n === 1 ? one : `${one}s`}`

/** Every weapon the card has or can have, a second form's too. */
const weaponsOf = (p: DraftParts): WeaponDraft[] => [p.armament.primary, p.armament.secondary, ...(p.armament.conditional ?? []).map(c => c.weapon), ...(p.modes ?? []).flatMap(m => m.armament ?? [])].filter((w): w is WeaponDraft => !!w)

/** N2: at least one thing under countered by is something that some card can have. */
function noCounter(ix: Index, card: Card): string[] {
  const against = card.matchups.countered_by
  if (against.some(c => satisfiable(ix, c.ref))) return []
  return [against.length ? 'No unit can have any of the things under "countered by", so nothing counters this card.' : 'Nothing stands under "countered by", so nothing counters this card.']
}

/** K-a: the keys and the abilities without a key, against the tier's budget. */
function tooManyKeys(ix: Index, p: DraftParts): string[] {
  const tier = p.tier !== undefined ? term(ix, 'tiers', p.tier) : undefined
  const { keys, passives } = countKeys(ix, p)
  const out: string[] = []
  if (tier?.max_keys !== undefined && keys > tier.max_keys) out.push(`It needs ${count(keys, 'key')}. A ${tier.label} unit may have ${tier.max_keys}.`)
  if (tier?.max_passive !== undefined && passives > tier.max_passive) out.push(`${passives} of its abilities work without a key. A ${tier.label} unit may have ${tier.max_passive}.`)
  return out
}

/** The seats as they stand on the card. */
const seatsOnCard = (ix: Index, p: DraftParts): SeatPlan => ({
  abilities: abilitiesOf(p).map(a => a.seat ?? 'driver'),
  secondary: p.armament.secondary ? p.armament.secondary.seat ?? 'driver' : undefined,
  operating: crewSeats(ix, p).filter(s => ix.data.rules.defaults.seats.operating.includes(s)),
})

const seatName = (ix: Index, seat: string): string => `The ${(label(ix, 'seat-roles', seat).split(' / ')[0] ?? seat).toLowerCase()}`

/** K-c: the keys of one seat. */
function fullSeats(ix: Index, p: DraftParts): string[] {
  const max = p.tier !== undefined ? term(ix, 'tiers', p.tier)?.max_keys_per_seat : undefined
  if (max === undefined) return []
  return Object.entries(seatKeys(ix, p, seatsOnCard(ix, p))).filter(([, n]) => n > max).map(([seat, n]) => `${seatName(ix, seat)} has ${count(n, 'key')}. One seat may have ${max}.`)
}

/** C4: a gunner or a commander with nothing to do. */
function idleSeats(ix: Index, p: DraftParts): string[] {
  const plan = seatsOnCard(ix, p)
  const busy = new Set([...plan.abilities, ...weaponsOf(p).map(w => w.seat ?? 'driver')])
  return plan.operating.filter(s => !busy.has(s)).map(s => `${seatName(ix, s)} has no weapon and no ability.`)
}

/** T-a and T-b: a name or a text that holds the name of a real unit, game or faction. A word of a real name counts in a
 *  name when our own texts never use it as a plain word: "Rhino" does and "Frost" does not (the generator, which has its
 *  own lists to draw from, takes neither). The controls name the parts by our own labels, so they are not read. */
function realNames(ix: Index, card: Card, p: DraftParts): string[] {
  const nouns = ix.data.names.signature_nouns[categoryOf(ix, p.signature?.pattern ?? '') ?? ''] ?? []
  const names = [nameProblem(ix, card.text.name, plainWords(ix, card.text.name)), nameProblem(ix, card.text.signature.name, [...nouns, ...plainWords(ix, card.text.signature.name)])]
  const out = names.filter(x => x !== undefined).map(x => `${x.charAt(0).toUpperCase()}${x.slice(1).replace(/ \(T-a\)$/, '')}.`)
  const { as_user, as_target, teammates, tells } = card.text.how_it_plays, m = card.matchups
  const lines = [card.text.signature.effect, card.text.team_play_hook.text, as_user, as_target, teammates, tells, ...m.counterplay, ...[...m.strengths, ...m.weaknesses, ...m.countered_by, ...m.counters].map(r => r.why)]
  // in the pitch a sentence starts behind the colon (section 18)
  const found = new Set([...card.text.pitch.split(/(?<=:) /).map(x => realNameIn(ix, x)), ...lines.map(l => realNameInLine(ix, l))].filter(x => x !== undefined))
  return [...out, ...[...found].map(x => `Its text names something real: ${x}.`)]
}

/** HC1, HC4, HC7: everything that takes control away from its victim has its way out in the text for the target. */
function noEscape(ix: Index, card: Card, p: DraftParts): string[] {
  const out: string[] = []
  const text = [card.text.how_it_plays.as_target, ...card.matchups.counterplay].join(' ')
  const own = targetLines(ix).reduce((t, l) => t.split(l).join(' '), text)
  const judge = (what: string, of: Partial<DraftParts>): void => {
    const lines = escapeLines(ix, { ...p, signature: undefined, abilities: [], armament: {}, modes: [], ...of })
    if (!lines) out.push(`${what} takes control away from its victim, and no way out is known.`)
    else for (const l of lines.map(x => withoutNotes(ix, x))) if (!text.includes(l) && !says(own, l)) out.push(`${what} takes control away from its victim, and the text does not say how to get free. For example: "${l}"`)
  }
  for (const a of abilitiesOf(p)) judge(patternOf(ix, a.pattern ?? '')?.name ?? '', { signature: a })
  for (const w of weaponsOf(p)) {
    judge(`Its weapon (${label(ix, 'weapon-families', w.family)})`, { armament: { primary: w } })
    for (const t of w.traits ?? []) if (neverOnCardWeapon(ix, `weapon-trait:${t}`)) out.push(`${label(ix, 'weapon-traits', t)} on a weapon has no cooldown, so its victim never gets free.`)
  }
  return [...new Set(out)]
}

/** Every line that the data has for the target of an ability, the longest first. What is left of a card's text without
 *  them was written by hand. */
function targetLines(ix: Index): string[] {
  const known = ix.derived.get('target-lines') as string[] | undefined
  if (known) return known
  const all = ix.patterns.flatMap(p => {
    const { player_translation, counterplay } = p as unknown as { player_translation?: { as_target?: string[] }; counterplay?: string[] }
    return [...(player_translation?.as_target ?? []), ...(counterplay ?? [])]
  })
  const out = [...new Set(all.map(l => withoutNotes(ix, l)))].filter(Boolean).sort((a, b) => b.length - a.length)
  ix.derived.set('target-lines', out)
  return out
}

/** Does a text written by hand say the same as an escape line? Only a reader can tell for sure, so it gets the benefit of
 *  the doubt when it uses one of the line's longer words. */
function says(own: string, line: string): boolean {
  const words = (s: string): string[] => (s.toLowerCase().match(/[\p{L}]{4,}/gu) ?? [])
  const has = new Set(words(own))
  return words(line).some(w => has.has(w))
}
