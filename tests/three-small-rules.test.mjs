// Three rules of 25 December 2026, each on rolled cards and in the separate checker: an ability with a movement key
// stays with the driver (A5), a version that promises a form in the air has exactly one form that flies (A9), and a
// card never names one thing under both counters and countered by (N5).
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkCard, loadCheckData } from '../scripts/check-cards.mjs'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { linksMeet } from '../src/core/links.ts'
import { roll } from '../src/core/roll.ts'

const data = loadGeneratorData()
const ix = indexOf(data)
const check = loadCheckData()
const pat = id => data.patterns.find(p => p.id === id)
const copy = x => JSON.parse(JSON.stringify(x))
const problems = card => checkCard(card, check).map(p => `${card.seed}: ${p.code} ${p.path} ${p.message}`)
const codes = card => [...new Set(checkCard(card, check).map(p => p.code))]
const rolled = request => {
  const r = roll(data, request)
  assert.ok(r.ok, `${request.seed}: ${r.reason}`)
  assert.deepEqual(problems(r.card), [])
  return r.card
}

describe('A5: an ability with a movement key is the driver\'s', () => {
  const crew = { model: 'driver-gunner-commander', solo_fallback: 'auto-gunner', passengers: null }
  const ability = id => ({ pattern: id, variant: pat(id).variants[0].id, kind: 'active', cooldown: 'medium' })
  const card = (seed, ids, more) => rolled({ seed, spice: 4, inputs: { class: 'vehicle', tier: 't3' }, locks: { crew, abilities: ids.map(ability), ...more } })
  const seats = c => [c.parts.signature, ...c.parts.abilities].map(a => a.seat)

  it('the commander takes the last extra that brings none, wherever it stands', () => {
    assert.deepEqual(seats(card('seat-1', ['mark-target', 'dash'])), ['driver', 'commander', 'driver'])
    assert.deepEqual(seats(card('seat-1', ['dash', 'mark-target'])), ['driver', 'driver', 'commander'])
  })
  it('with only a movement ability as an extra, the commander takes the signature', () => {
    assert.deepEqual(seats(card('seat-1', ['dash'])), ['commander', 'driver'])
  })
  it('a crew whose commander could only move the unit has nothing to do, so no card comes', () => {
    const r = roll(data, { seed: 'seat-1', spice: 4, inputs: { class: 'vehicle', tier: 't3' }, locks: { crew, abilities: [], signature: ability('dash') } })
    assert.equal(r.ok, false)
    assert.match(r.reason, /commander seat would own nothing \(C4\)/)
  })
  it('the checker: a dash on the commander\'s seat is a problem', () => {
    const c = card('seat-1', ['mark-target', 'dash'])
    c.parts.abilities[0].seat = 'driver'
    c.parts.abilities[1].seat = 'commander'
    assert.ok(codes(c).includes('A5'))
  })
})

describe('A9: "Ground and air" has one form that flies', () => {
  const AIR = Object.keys(data.rules.defaults.derived_links.flier_hits)
  const flies = base => AIR.includes(data.vocab.mobility.terms.find(t => t.id === base).target_type)
  const signature = { pattern: 'transform', variant: 'ground-and-air', kind: 'toggle', cooldown: 'short' }
  const classes = pat('transform').generator.classes

  it('exactly one, for every class it allows and at every spice', () => {
    for (const cls of classes) {
      for (let spice = 1; spice <= 5; spice++) {
        const { parts } = rolled({ seed: `air-${cls}-${spice}`, spice, inputs: { class: cls }, locks: { signature } })
        assert.equal(parts.modes.length, 1)
        assert.notEqual(flies(parts.mobility.base), flies(parts.modes[0].mobility.base), `${cls}, spice ${spice}: ${parts.mobility.base} and ${parts.modes[0].mobility.base}`)
      }
    }
  })
  it('another version of the change keeps its free choice', () => {
    const two = Array.from({ length: 12 }, (_, i) => rolled({ seed: `tough-${i}`, spice: 3, inputs: { class: 'vehicle' }, locks: { signature: { ...signature, variant: 'fast-and-tough' } } }).parts)
    assert.ok(two.some(p => !flies(p.modes[0].mobility.base)))
  })
  it('a locked second form that breaks it is refused with the reason, before anything is rolled', () => {
    const mode = (cls, base) => [{ via: 'transform', class: cls, mobility: { base, handling: data.vocab.mobility.terms.find(t => t.id === base).default_handling, speed: 'medium' }, armament: [] }]
    const ask = (cls, modes) => roll(data, { seed: 'air-lock', spice: 4, inputs: { class: cls }, locks: { signature, modes } })
    for (const r of [ask('vehicle', mode('walker', 'legs-biped')), ask('aircraft', mode('infantry', 'jetpack'))]) {
      assert.equal(r.ok, false)
      assert.match(r.reason, /no card can hold the locks.*one form that flies and one that does not \(A9\)/)
    }
    assert.ok(ask('vehicle', mode('aircraft', 'rotor')).ok)
  })
  it('the checker: two forms on the ground are a problem', () => {
    const c = rolled({ seed: 'air-check', spice: 3, inputs: { class: 'vehicle' }, locks: { signature } })
    c.parts.modes[0] = { ...c.parts.modes[0], class: 'walker', mobility: { base: 'legs-biped', handling: 'pivot', speed: 'medium' } }
    assert.ok(checkCard(c, check).some(p => p.code === 'A9' && /both stay on the ground/.test(p.message)))
  })
})

describe('N5: nothing under both counters and countered by', () => {
  it('two links meet when they name the same term, or ranges that share one', () => {
    const meet = [['class:aircraft', 'class:aircraft'], ['armour-class:heavy', 'armour-class:>=heavy'], ['armour-class:super-heavy', 'armour-class:>=heavy'], ['range:<=short', 'range:short'], ['range:<=medium', 'range:>=medium']]
    const apart = [['class:aircraft', 'class:infantry'], ['class:drone', 'role:drone'], ['armour-class:medium', 'armour-class:>=heavy'], ['range:<=short', 'range:>=long']]
    for (const [a, b] of meet) assert.ok(linksMeet(ix, a, b) && linksMeet(ix, b, a), `${a} and ${b}`)
    for (const [a, b] of apart) assert.ok(!linksMeet(ix, a, b) && !linksMeet(ix, b, a), `${a} and ${b}`)
  })
  it('no rolled card has such a pair, and each keeps at least one counter', () => {
    let seen = 0
    for (let i = 0; i < 400; i++) {
      const r = roll(data, { seed: `both-${i}`, spice: 1 + (i % 5) })
      if (!r.ok) continue
      seen++
      const { counters, countered_by: by } = r.card.matchups
      assert.ok(counters.length > 0)
      for (const c of counters) assert.ok(!by.some(b => linksMeet(ix, b.ref, c.ref)), `${r.card.seed}: ${c.ref}`)
    }
    assert.ok(seen > 390)
  })
  it('the checker: the thing that counters a card is a problem under counters, as the same term and as a range', () => {
    const b = JSON.parse(fs.readFileSync(fileURLToPath(new URL('fixtures/cards/b-allied-t2-two-seat-stasis-spice3.json', import.meta.url)), 'utf8'))
    b.generator.data_version = data.dataVersion
    assert.deepEqual(problems(b), [])
    const why = 'Its weapons deal damage that is strong against this armour.'
    for (const ref of ['armour-class:>=heavy', 'armour-class:super-heavy']) {
      const c = copy(b)
      c.matchups.counters[0] = { ref, why }
      assert.ok(codes(c).includes('N5'), ref)
    }
  })
})
