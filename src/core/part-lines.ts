// Step 17, the strengths and weaknesses that the card's parts bring (M5, M6).
//
// A term of a word list can bring one strength and one weakness (its `brings`). They fill the two lists up to `fill`
// (rules.json matchup_lists.parts) behind the abilities' lines, which are there first and always win. The parts are
// drawn from a dice stream of their own ('matchups'), so the lines move no other field; the lists named in `weights`
// are the ones that bring lines, and the number says how often one of their parts is drawn next to the others.
import { term, type Index } from './data.ts'
import type { Dice } from './dice.ts'
import { linksMeet } from './links.ts'
import { ADAPTIVE } from './weapons.ts'
import type { MatchLine, StrengthLine } from './matchups.ts'
import type { DraftParts, Relation, WeaponDraft } from './types.ts'

/** A part on the card and what it brings. */
export interface PartLines {
  list: string
  id: string
  strength?: Relation
  weakness: Relation
}

/** Section 8's repair line: a weapon that only heals harms nobody, so no other line about it is true. */
const HEALS = 'repair'

/** The parts of a card that can bring lines, list by list in the order of `weights`, each part once (M6): the main
 *  weapon's range, and the family, delivery and traits of the weapons it always has. An adaptive weapon and its
 *  conditional ones bring nothing (the card has only one of them at a time), nor does a second form. */
export function partsThatBring(ix: Index, p: DraftParts): PartLines[] {
  const always = [p.armament.primary, p.armament.secondary].filter((w): w is WeaponDraft => !!w)
  const main = always[0]
  const weapons = always.filter(w => w.family !== ADAPTIVE)
  const harms = weapons.filter(w => w.damage !== HEALS)
  const on: Record<string, ReadonlyArray<string | null | undefined>> = {
    'speed-bands': [p.mobility.speed],
    sizes: [p.body.size],
    'armour-classes': [p.armour.class],
    'armour-models': p.armour.models ?? [],
    mobility: [p.mobility.base],
    'mobility-traits': p.mobility.traits ?? [],
    'sensor-traits': p.sensors.traits ?? [],
    'sight-bands': [p.sensors.sight],
    'crew-models': [p.crew.model],
    'range-bands': harms.filter(w => w === main).map(w => w.range),
    'weapon-families': weapons.filter(w => harms.includes(w) || w.family === 'repair-tool').map(w => w.family),
    'weapon-delivery': harms.map(w => w.delivery),
    'weapon-traits': harms.flatMap(w => w.traits ?? []),
  }
  return Object.keys(ix.data.rules.defaults.matchup_lists.parts.weights).flatMap(list => [...new Set(on[list] ?? [])].flatMap(id => {
    const b = typeof id === 'string' ? term(ix, list, id)?.brings : undefined
    const weakness = b?.weaknesses?.[0]
    return weakness ? [{ list, id: id as string, strength: b?.strengths?.[0], weakness }] : []
  }))
}

/** Fills the two lists from the parts (M5). A part's strength and weakness come in together and pair with each other; a
 *  part with only a weakness adds that. A part stays out when its link stands on one of the lists already, or when the
 *  card is countered by the same thing as its strength names, or by a thing that strength says it beats (M6). */
export function addPartLines(ix: Index, p: DraftParts, dice: Dice, strengths: StrengthLine[], weaknesses: MatchLine[], countered: readonly MatchLine[]): void {
  const { fill, weights, beats } = ix.data.rules.defaults.matchup_lists.parts
  const taken = new Set([...strengths, ...weaknesses].map(l => l.ref))
  const denied = (s: Relation): boolean => [s.ref, ...(beats[s.ref] ?? [])].some(l => countered.some(c => linksMeet(ix, c.ref, l)))
  let left = partsThatBring(ix, p).filter(x => !taken.has(x.weakness.ref) && !(x.strength && denied(x.strength)))
  for (;;) {
    left = left.filter(x => weaknesses.length < fill && (!x.strength || strengths.length < fill))
    if (!left.length) return
    const [next] = left.splice(dice.pick(left.map(x => weights[x.list] ?? 0)).index, 1)
    if (!next) return
    if (next.strength) strengths.push({ ...next.strength, list: 'strengths', paired_with: weaknesses.length })
    weaknesses.push({ ...next.weakness, list: 'weaknesses' })
  }
}
