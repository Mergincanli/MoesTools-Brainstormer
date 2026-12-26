// The balance hints of any card (src/core/hints.ts, rule sheet section 10): on rolled cards they are the card's own
// balance, and a card changed by hand gets each flag of the balance-flags word list, with its reason.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { hintsOf } from '../src/core/hints.ts'
import { roll } from '../src/core/roll.ts'

const data = loadGeneratorData()
const FLAGS = data.vocab['balance-flags'].terms
const copy = x => JSON.parse(JSON.stringify(x))
const card = (seed, request = {}) => { const r = roll(data, { seed, spice: 2, ...request }); assert.ok(r.ok, `${seed}: ${r.reason}`); return copy(r.card) }
/** A rolled card with one thing changed by hand, and the flags it gets on top of its own. */
const broken = (c, change) => {
  const before = new Set(hintsOf(data, c).flags.map(f => f.id))
  change(c)
  return hintsOf(data, c).flags.filter(f => !before.has(f.id))
}
const gun = { family: 'machine-gun', damage: 'kinetic', mount: 'turret', delivery: 'hitscan', range: 'medium', can_target: ['infantry'], traits: [], seat: 'driver' }

describe('hints on rolled cards', () => {
  it('are the balance that stands on the card', () => {
    const switches = Object.keys(data.rules.switches)
    let warned = 0
    for (let i = 0; i < 400; i++) {
      const c = card(`hints-${i}`, { spice: 1 + (i % 5), switches: i % 4 === 0 ? switches : [] })
      const h = hintsOf(data, c)
      assert.deepEqual({ ...h, flags: [...new Set(h.flags.map(f => f.id))].sort() }, { ...c.balance, flags: [...c.balance.flags].sort() }, c.seed)
      for (const f of h.flags) assert.equal(f.severity, 'warn')
      warned += h.flags.length
    }
    assert.ok(warned > 5, `${warned} warnings`)
  })
  it('the hand-made example card has the numbers it says, and no flag', () => {
    const example = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../docs/examples/concept-card.example.json', import.meta.url)), 'utf8'))
    assert.deepEqual(hintsOf(data, example), example.balance)
  })
})

describe('hints on a card changed by hand', () => {
  const tests = {
    'no-counter': [card('a'), c => { c.matchups.countered_by = [{ ref: 'weapon-trait:stun', why: 'A stun stops it.' }] }, /^No unit can have any of the things under "countered by"/],
    'strength-without-weakness': [card('a'), c => { c.matchups.weaknesses = []; c.matchups.strengths.length = 1; c.matchups.strengths[0].why = 'It hits hard.' }, /^No weakness pays for this strength: "It hits hard\."$/],
    'too-many-keys-for-tier': [card('b', { inputs: { tier: 't1' } }), c => { c.parts.abilities = []; c.parts.signature.kind = 'active'; c.parts.armament.secondary = gun; c.parts.mobility.traits = ['leap'] }, /^It needs 3 keys\. A T1 unit may have 2\.$/],
    'seat-overloaded': [card('seats', { inputs: { tier: 't3', class: 'vehicle' }, locks: { crew: { model: 'driver-gunner', solo_fallback: 'auto-gunner', passengers: null } } }), c => {
      const other = { pattern: 'mark-target', variant: data.patterns.find(p => p.id === 'mark-target').variants[0].id, kind: 'active', cooldown: 'short', seat: 'driver' }
      c.parts.abilities = [other, { ...other, pattern: 'lay-smoke', variant: data.patterns.find(p => p.id === 'lay-smoke').variants[0].id }]
      Object.assign(c.parts.signature, { kind: 'active', cooldown: 'short', seat: 'driver' })
      c.parts.armament.secondary.seat = 'driver'
      c.parts.armament.primary.seat = 'gunner' // busy, with a weapon that needs no key
    }, /^The driver has 4 keys\. One seat may have 3\.$/],
    'idle-seat': [card('seats', { inputs: { class: 'vehicle' }, locks: { crew: { model: 'driver-gunner', solo_fallback: 'auto-gunner', passengers: null } } }), c => { c.parts.armament.secondary = null; c.parts.armament.primary.seat = 'driver' }, /^The gunner has no weapon and no ability\.$/],
    'cost-outside-tier': [card('a', { inputs: { tier: 't1' } }), c => { c.parts.armour.class = 'super-heavy'; c.parts.body.size = 'huge'; c.parts.availability = 'unique' }, /^Its parts make the cost (high|very high)\. A T1 unit costs very low, low or medium\.$/],
    'name-collision': [card('a'), c => { c.text.name = 'Rhino Storm' }, /^The word Rhino of Rhino Storm is a word of a real name\.$/],
    'hard-control-without-escape': [card('cold', { inputs: { tier: 't2' }, spice: 5, locks: { signature: { pattern: 'freeze-and-shatter', variant: 'cold-beam', kind: 'active', cooldown: 'medium' } } }), c => { c.text.how_it_plays.as_target = 'A cold light falls on you.'; c.matchups.counterplay = ['Watch the sky.'] }, /takes control away from its victim, and the text does not say how to get free\. For example: ".+"$/],
'off-flavour': [card('a', { inputs: { flavour: 'soviet' } }), c => { c.parts.armour.models = ['regen-shield'] }, /^Recharging shield is a part that its side avoids \(Soviets\)\.$/],
  }
  it('every flag of the word list has a case here', () => assert.deepEqual(Object.keys(tests), FLAGS.map(f => f.id)))
  for (const { id, severity } of FLAGS) {
    it(`${id} (${severity})`, () => {
      const [c, change, reason] = tests[id]
      const flags = broken(c, change)
      const mine = flags.filter(f => f.id === id)
      assert.ok(mine.length, JSON.stringify(flags))
      assert.ok(mine.some(f => reason.test(f.reason)), JSON.stringify(mine))
      assert.ok(mine.every(f => f.severity === severity))
      assert.deepEqual(flags.filter(f => f.id !== id && f.severity === 'block'), [])
    })
  }
  it('a plain English word in a name is fine, a text that names a real thing is not', () => {
    const c = card('a')
    c.text.name = 'Frost Lantern'
    assert.deepEqual(hintsOf(data, c).flags.filter(f => f.id === 'name-collision'), [])
    c.matchups.weaknesses[0].why = 'It loses to a Yamato blast.'
    assert.deepEqual(hintsOf(data, c).flags.filter(f => f.id === 'name-collision').map(f => f.reason), ['Its text names something real: Yamato.'])
  })
  it('an escape in your own words counts; a part swapped under the old text does not', () => {
    const c = card('cold', { inputs: { tier: 't2' }, spice: 5, locks: { signature: { pattern: 'freeze-and-shatter', variant: 'cold-beam', kind: 'active', cooldown: 'medium' } } })
    const flagged = () => hintsOf(data, c).flags.some(f => f.id === 'hard-control-without-escape')
    c.matchups.counterplay = ['Watch the sky.']
    c.text.how_it_plays.as_target = 'Cold air grips you. Hold F to get free, or break its line of fire until the frost melts.'
    assert.equal(flagged(), false)
    const other = card('a')
    other.parts.signature = c.parts.signature
    assert.ok(hintsOf(data, other).flags.some(f => f.id === 'hard-control-without-escape'))
  })
  it('a stun on a weapon has no way out', () => {
    const c = card('a')
    c.parts.armament.primary = { ...gun, traits: ['stun'] }
    assert.match(hintsOf(data, c).flags.find(f => f.id === 'hard-control-without-escape').reason, /^Stun on a weapon has no cooldown/)
  })
})
