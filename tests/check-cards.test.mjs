// Tests for scripts/check-cards.mjs, the separate checker for rolled cards (docs/generator-rules.md, section 13, P3).
//
// No generator is used. The cards in tests/fixtures/cards/ were worked out by hand from the rule sheet and the data,
// and each passes every check:
//   a  Soviet T1 vehicle, spice 1, solo, everything rolled: a power shot, a cannon
//   b  Allied T2 vehicle, spice 3, driver and gunner: a stasis prison (hard control) and a scan
//   c  Empire T3 walker, spice 4: transform with a flying second form, a dash, a passive rage, an EMP gun (HC7)
//   d  Allied T1 vehicle, spice 4, input role transport: a weapon set by the passenger (adaptive, 3 conditional
//      weapons, passenger seats) and smoke
// Each test below changes one card so that one rule breaks and asserts that the checker reports that rule's code, and,
// where that is cheap to arrange, nothing else.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { loadCheckData, checkCard, validateCards, checkCards, countKeys, computeBalance, sameMechanicPairs, userLine, summaryTellsOfKey, cutPitch } from '../scripts/check-cards.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FIXTURES = path.join(ROOT, 'tests', 'fixtures', 'cards')
const SCRIPT = path.join(ROOT, 'scripts', 'check-cards.mjs')
const data = loadCheckData(ROOT)
const FILES = {
  a: 'a-soviet-t1-vehicle-spice1.json',
  b: 'b-allied-t2-two-seat-stasis-spice3.json',
  c: 'c-empire-t3-walker-transform-spice4.json',
  d: 'd-allied-t1-adaptive-transport-spice4.json',
}
// A fresh copy of a fixture. Its data version is set to the data's, so that a later data change does not fail every
// test on G8 (G8 has a test of its own).
function card(k) {
  const c = JSON.parse(fs.readFileSync(path.join(FIXTURES, FILES[k]), 'utf8'))
  if (data.manifest) c.generator.data_version = data.manifest.data_version
  return c
}
const fmt = ps => ps.map(p => `${p.code} ${p.path}: ${p.message}`).join('\n') || '(no problems)'
const codes = (c, d = data) => [...new Set(checkCard(c, d).map(p => p.code))].sort()
function only(c, code, d = data) {
  const ps = checkCard(c, d)
  assert.deepEqual([...new Set(ps.map(p => p.code))], [code], fmt(ps))
}
function has(c, code, d = data) {
  const ps = checkCard(c, d)
  assert.ok(ps.some(p => p.code === code), `expected ${code}, got:\n${fmt(ps)}`)
}
// A copy of the data with some parts replaced, for rules whose clean break needs other data.
const withData = patch => ({ ...data, ...patch })
const withPattern = (id, generatorPatch) => withData({ patterns: { ...data.patterns, [id]: { ...data.patterns[id], generator: { ...data.patterns[id].generator, ...generatorPatch } } } })
const withPatternDoc = (id, f) => withData({ patterns: { ...data.patterns, [id]: f(structuredClone(data.patterns[id])) } })
const withRules = patch => withData({ rules: { ...data.rules, ...patch } })
const withTier = (t, patch) => withData({ terms: { ...data.terms, tiers: { ...data.terms.tiers, [t]: { ...data.terms.tiers[t], ...patch } } } })
const hcWith = f => withRules({ hard_control: { ...data.rules.hard_control, entries: data.rules.hard_control.entries.map(f) } })

describe('the data and the fixtures', () => {
  test('the generator files pass their schema and name only ids that exist', () => {
    assert.deepEqual(data.dataProblems, [])
  })

  for (const k of Object.keys(FILES)) {
    test(`fixture ${k} passes every check of this checker`, () => {
      assert.deepEqual(checkCard(card(k), data), [], fmt(checkCard(card(k), data)))
    })
  }

  test("the fixtures pass the validator's card rules too (one batch)", () => {
    const { problems, dataErrors } = validateCards(Object.keys(FILES).map(card), data)
    assert.deepEqual(dataErrors, [])
    problems.forEach((ps, i) => assert.deepEqual(ps, [], `fixture ${Object.keys(FILES)[i]}:\n${fmt(ps)}`))
  })

  test('N3: the satisfiable links are worked out from the data (the sheet counts 78 in countered_by, 3 never satisfiable)', () => {
    const links = new Set()
    for (const p of Object.values(data.patterns)) {
      for (const r of p.generator?.countered_by || []) links.add(r.ref)
      for (const v of p.variants) for (const r of v.overrides?.countered_by || []) links.add(r.ref)
    }
    const never = [...links].filter(l => !data.isSatisfiable(l)).sort()
    assert.equal(links.size, 78)
    assert.deepEqual(never, ['immune:sap-enemy-fire', 'immune:stack-to-overload', 'weapon-trait:stun'])
    // the links the parts add (N4) can all be satisfied
    for (const l of ['damage:emp', 'damage:melee', 'hits:low-air', 'hits:high-air', 'class:aircraft']) assert.ok(data.isSatisfiable(l), l)
    // a range no family has by default and no pattern implies can't be held (G11)
    assert.equal(data.isSatisfiable('range:off-screen'), false)
  })
})

describe('the plan\'s hand-made example card, read as a rolled card', () => {
  const example = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'examples', 'concept-card.example.json'), 'utf8'))

  test('it is reported for the pairing within one ability (M3) and the escape lines (HC4, HC7)', () => {
    const ps = checkCard(example, data)
    assert.ok(ps.some(p => p.code === 'M3'), fmt(ps))
    // the attach latch and the infester's own escape (HC4), and the cryo beam's fixed line (HC7)
    assert.equal(ps.filter(p => p.code === 'HC4').length, 2, fmt(ps))
    assert.equal(ps.filter(p => p.code === 'HC7').length, 1, fmt(ps))
  })

  test('the rest it is reported for is hand-made, and the sheet says so where it speaks of the card', () => {
    // M1 and M5: section 8 says the example pairs its fast speed with its light armour, in words of its own; on a rolled
    // card a part speaks in the words of its list and pairs with itself.
    // Not named by the sheet, but true of any hand-made card: G8 (its data version is 'draft 1.0.0'), S11 (its texts
    // are written by hand, not by the templates), N4 and M4 (its counter lists add sensor:stealth and leave out derived
    // links), G12 (its blades carry no damage, and its weapons list fewer targets than family and delivery allow),
    // T-a ('Frost' is a word of a real name in the patterns' examples: the Frost mage), T-b (its pitch has no opening
    // words of the template, so 'Allied' stands with a capital in mid-sentence), and K-a (its signature is fired with
    // primary fire and is not locked, which a rolled card never has: K2).
    assert.deepEqual(codes(example), ['G12', 'G8', 'HC4', 'HC7', 'K-a', 'M1', 'M3', 'M4', 'M5', 'N4', 'S11', 'T-a', 'T-b'])
  })

  test("it stays valid under the validator's card rules (P3: the validator's rules stay as they are)", () => {
    const { problems, dataErrors } = validateCards([example], data)
    assert.deepEqual(dataErrors, [])
    assert.deepEqual(problems[0], [])
  })
})

describe('schema, data version, inputs', () => {
  test('CS: a card that breaks its schema is reported for that alone', () => {
    const c = card('a')
    delete c.parts.class
    only(c, 'CS')
  })
  test('G8: a card rolled on other data', () => {
    const c = card('a')
    c.generator.data_version = 'some-older-hash'
    only(c, 'G8')
  })
  test('I1: an input that was not used', () => {
    const c = card('a')
    c.inputs.flavour = 'allied'
    only(c, 'I1')
    const d = card('d')
    d.inputs.role = 'support'
    only(d, 'I1')
  })
})

describe('terms and counts (G1, C1)', () => {
  test('G1: a term that is for research only is never a part, typed link or not', () => {
    const source = (list, id) => withData({ terms: { ...data.terms, [list]: { ...data.terms[list], [id]: { ...data.terms[list][id], source_only: true } } } })
    for (const [k, list, id] of [['a', 'classes', 'vehicle'], ['a', 'bodies', 'hull-turret'], ['a', 'handling', 'pivot'], ['b', 'solo-fallback', 'auto-gunner'], ['b', 'sensor-traits', 'radar'], ['c', 'weapon-families', 'plasma'], ['d', 'weapon-families', 'flak'], ['a', 'on-death', 'bail-out']]) {
      has(card(k), 'G1', source(list, id))
    }
    only(card('a'), 'G1', source('handling', 'pivot'))
  })
  test("G1: a second form's weapon goes with the second form's class and way of moving, and with its own parts", () => {
    const c = card('c')
    const w = c.parts.modes[0].armament[0]
    assert.ok(data.terms['weapon-delivery'].drop.requires?.length, 'a dropped weapon requires a flier')
    Object.assign(w, { family: 'chemical', damage: 'toxic', delivery: 'drop', range: data.terms['weapon-families'].chemical.default_range, can_target: ['infantry', 'ground-vehicle', 'structure'] })
    assert.ok(!codes(c).includes('G1'), 'a jet may drop it')
    c.parts.modes[0].mobility = { base: 'tracks', handling: 'pivot', speed: 'slow' }
    has(c, 'G1')
  })
  test('C1 and S7: no more traits or models than the rules give a weight, and none twice', () => {
    const b = card('b')
    b.parts.mobility.traits = ['amphibious', 'amphibious']
    only(b, 'C1')
    only(card('b'), 'C1', withRules({ counts: { ...data.rules.counts, weapon_traits: [1] } }))
    only(card('c'), 'C1', withRules({ counts: { ...data.rules.counts, armour_models: [1, 1] } }))
    const b2 = card('b')
    b2.parts.sensors.traits = ['radar', 'radar']
    only(b2, 'S7')
    // the weapon of a second form and a conditional weapon count as well
    const c = card('c')
    c.parts.modes[0].armament[0].traits = ['chain', 'chain']
    only(c, 'C1')
  })
})

describe('patterns on a card (section 4)', () => {
  test('A2: a rolled card always has a variant', () => {
    const c = card('a')
    c.parts.signature.variant = null
    only(c, 'A2')
  })
  test('A4: the cooldown bands a kind can roll, and none for passive abilities', () => {
    const a = card('a')
    a.parts.signature.cooldown = 'spam' // an active ability rolls short, medium or long
    only(a, 'A4')
    const c = card('c')
    c.parts.abilities[1].cooldown = 'short' // rage-when-wounded is passive
    only(c, 'A4')
  })
  test('A6: never the same pattern twice, and no more abilities than the tier counts', () => {
    const c = card('c')
    c.parts.abilities.push({ ...c.parts.abilities[0] })
    has(c, 'A6')
    const a = card('a')
    a.parts.abilities = [
      { pattern: 'lay-smoke', variant: 'self-screen', kind: 'active', seat: 'driver', cooldown: 'medium' },
      { pattern: 'heal-self', variant: 'kit-stock', kind: 'active', seat: 'driver', cooldown: 'medium' },
    ]
    has(a, 'A6') // three abilities on a T1 card
  })
  test('A7: patterns that conflict', () => {
    const c = card('c')
    c.parts.abilities[0] = { pattern: 'deploy-siege-mode', variant: 'siege-gun', kind: 'deploy', seat: 'driver', cooldown: 'short' }
    has(c, 'A7') // transform conflicts with deploy-siege-mode
  })
  test('A11: rules.same_mechanic: both sides of a pair, in either order and with either verdict', () => {
    const pairs = (...list) => withData({ sameMechanic: sameMechanicPairs({ same_mechanic: list.map(([a, b, verdict = 'same']) => ({ a, b, verdict, note: 'test entry' })) }) })
    only(card('c'), 'A11', pairs([{ pattern: 'transform' }, { pattern: 'dash' }]))
    only(card('c'), 'A11', pairs([{ pattern: 'dash', variants: ['quick-lunge'] }, { pattern: 'transform' }, 'repeat']))
    assert.deepEqual(codes(card('c'), pairs([{ pattern: 'dash', variants: ['sprint'] }, { pattern: 'transform' }])), [], 'only the listed variants')
  })
  test('A11: an entry in another shape is an error, never dropped in silence', () => {
    assert.equal(data.sameMechanic.length, data.rules.same_mechanic.length)
    assert.throws(() => sameMechanicPairs({ same_mechanic: [['transform', 'dash']] }), /names no pattern/)
    assert.throws(() => sameMechanicPairs({ same_mechanic: [{ a: { pattern: 'dash' } }] }), /side b names no pattern/)
  })
  test('A8: an implied pattern must be on the card, as the signature or as an extra', () => {
    only(card('c'), 'A8', withPattern('dash', { implies: ['mobility-trait:boost', 'pattern:lay-smoke'] }))
    // the signature of fixture c is transform: implied by an extra, it is on the card already
    const d = withPattern('dash', { implies: ['mobility-trait:boost', 'pattern:transform'] })
    assert.deepEqual(checkCard(card('c'), d), [], fmt(checkCard(card('c'), d)))
  })
  test('A9: a second form only from transform, of another class it allows', () => {
    const c = card('c')
    c.parts.modes = []
    c.balance.complexity -= 1 // the second form's complexity point goes with it
    only(c, 'A9')
    const c2 = card('c')
    c2.parts.modes[0].class = 'walker'
    only(c2, 'A9')
    const a = card('a')
    a.parts.modes = [{ via: 'deploy-siege-mode', class: 'vehicle', mobility: { base: 'tracks', handling: 'pivot', speed: 'slow' } }]
    a.balance.complexity += 1
    only(a, 'A9')
  })
  test('A10: an adaptive weapon gets 2 to 4 conditional weapons on the link kind its pattern names', () => {
    const d = card('d')
    d.parts.armament.conditional.splice(1, 2) // one left
    only(d, 'A10')
    const d2 = card('d')
    d2.parts.armament.conditional[1].when = 'weapon:flak' // passenger-sets-weapon makes them on role: links
    only(d2, 'A10')
    const a = card('a')
    a.parts.armament.conditional = [{ when: 'role:anti-air', weapon: { ...a.parts.armament.primary } }]
    has(a, 'A10') // conditional weapons without an adaptive weapon
  })
  test('A10: an adaptive weapon only with an ability that implies it', () => {
    only(card('d'), 'A10', withPattern('passenger-sets-weapon', { implies: ['passengers:>=1'] }))
  })
  test('A12: a kind never goes with a part the rules name: no deploy ability on a unit that only flies forward', () => {
    const c = card('a')
    c.parts.signature.kind = 'deploy'
    assert.ok(!codes(c).includes('A12'))
    c.parts.mobility.handling = 'forward-only'
    has(c, 'A12')
    const never = links => withRules({ defaults: { ...data.rules.defaults, kind_never_with: { active: links } } })
    only(card('a'), 'A12', never(['class:vehicle']))
    assert.deepEqual(codes(card('a'), never(['class:walker'])), [])
  })
  test('A13: a pattern behind a switch only on a card that names the switch', () => {
    const c = card('a')
    const d = withRules({ switches: { one: [c.parts.signature.pattern], two: ['dash'] } })
    only(c, 'A13', d)
    assert.deepEqual(codes({ ...c, switches: ['one'] }, d), [])
    only({ ...c, switches: ['two'] }, 'A13', d)
    only({ ...c, switches: ['one', 'no-such-switch'] }, 'A13', d)
    only({ ...c, switches: [] }, 'CS', d)
  })
})

describe('keys (section 5)', () => {
  test('countKeys: a key-bound trait and the ability that implies it are one key (K1); the signature counts, unless it is the primary weapon on primary fire (K2)', () => {
    assert.deepEqual(countKeys(card('c'), data), { total: 3, perSeat: { driver: 3 }, passives: 1 })
    assert.deepEqual(countKeys(card('a'), data), { total: 1, perSeat: { driver: 1 }, passives: 0 })
    assert.deepEqual(countKeys(card('b'), data), { total: 3, perSeat: { driver: 2, gunner: 1 }, passives: 0 })
    const fired = change => {
      const c = card('a')
      c.parts.signature.primary_fire = true
      change?.(c)
      return countKeys(c, data)
    }
    assert.deepEqual(fired(), { total: 0, perSeat: {}, passives: 0 })
    assert.deepEqual(fired(c => { c.parts.armament.primary = null }), { total: 1, perSeat: { driver: 1 }, passives: 0 })
  })
  test('K-a: keys within max_keys and passives within max_passive', () => {
    only(card('a'), 'K-a', withTier('t1', { max_keys: 0 }))
    only(card('c'), 'K-a', withTier('t3', { max_passive: 0 }))
  })
  test('K-c: no seat holds more than max_keys_per_seat', () => {
    only(card('c'), 'K-c', withTier('t3', { max_keys_per_seat: 2 }))
  })
  test('K-d: a key-bound trait only where an ability implies it', () => {
    const b = card('b')
    b.parts.mobility.traits.push('boost')
    has(b, 'K-d')
  })
  test('K-g: balance.keys is the key count', () => {
    const a = card('a')
    a.balance.keys = 2
    only(a, 'K-g')
  })
})

describe('a signature fired with primary fire (K2, section 18)', () => {
  // fixture a with the flag: the signature is then the primary weapon, on its button, and no key
  const fired = change => {
    const a = card('a')
    a.parts.signature.primary_fire = true
    a.locks = ['signature']
    a.balance.keys = 0
    a.text.how_it_plays.controls = [{ seat: 'driver', input: 'LMB', action: a.text.signature.name }]
    a.text.how_it_plays.as_user = a.text.how_it_plays.as_user.replace(/\bQ\b/g, 'LMB')
    change?.(a)
    return a
  }
  test('it passes on a locked signature with a key kind, on a card with a primary weapon', () => {
    assert.deepEqual(checkCard(fired(), data), [], fmt(checkCard(fired(), data)))
  })
  test('K-a: the generator never sets it by itself', () => only(fired(a => { a.locks = [] }), 'K-a'))
  test('K-a: never on a passive signature, without a primary weapon, or on an extra ability', () => {
    const at = c => checkCard(c, data).filter(p => p.code === 'K-a').map(p => p.path)
    assert.deepEqual(at(fired(a => { a.parts.signature.kind = 'passive' })), ['/parts/signature/primary_fire'])
    assert.deepEqual(at(fired(a => { a.parts.armament.primary = null })), ['/parts/signature/primary_fire'])
    const b = card('b')
    b.parts.abilities[0].primary_fire = true
    b.locks = ['abilities']
    assert.deepEqual(at(b), ['/parts/abilities/0/primary_fire'])
  })
})

describe('seats (A5, C4)', () => {
  test('A5: the gunner owns the secondary weapon; the primary follows the solo fallback; abilities sit with the driver', () => {
    const b = card('b')
    b.parts.abilities[0].seat = 'gunner'
    b.text.how_it_plays.controls[2].seat = 'gunner'
    only(b, 'A5')
    const b2 = card('b')
    b2.parts.crew.solo_fallback = 'seat-swap' // the gunner then fires the primary weapon (defaults.primary_weapon_seat)
    has(b2, 'A5')
    const a = card('a')
    a.parts.armament.primary.seat = 'gunner' // a seat the card does not have
    has(a, 'A5')
  })
  test("A5: a body-aim weapon sits on the driver's seat", () => {
    const b = card('b')
    b.parts.armament.secondary.mount = 'body-aim'
    const at = checkCard(b, data).filter(p => p.code === 'A5').map(p => p.path)
    assert.deepEqual(at, ['/parts/armament/secondary/mount'])
    const b2 = card('b')
    b2.parts.armament.primary.mount = 'body-aim'
    assert.ok(!codes(b2).includes('A5'))
  })
  test('C4: an operating seat that owns nothing is idle', () => {
    const b = card('b')
    b.parts.crew.model = 'driver-gunner-commander' // the commander would own the last extra: here it owns nothing
    has(b, 'C4')
    has(b, 'A5')
  })
})

describe('hard control (section 6)', () => {
  test('HC1: no stun trait on a card weapon', () => {
    const a = card('a')
    a.parts.armament.primary.traits = ['stun']
    only(a, 'HC1')
  })
  test("HC2: a stun-class ability waits for its tier (here the entry's own text tier)", () => {
    only(card('b'), 'HC2', hcWith(e => (e.pattern === 'lock-in-stasis' ? { ...e, min_tier: 't3' } : e)))
  })
  test('HC3: a stun-class ability takes a medium or long cooldown, and a kind that uses a key', () => {
    const b = card('b')
    b.parts.signature.cooldown = 'short' // fine for an active ability, not for hard control
    only(b, 'HC3')
    const b2 = card('b')
    b2.parts.signature.kind = 'passive'
    has(b2, 'HC3')
  })
  test('A4: a latch ability with a key kind takes the hard-control cooldown too', () => {
    const b = card('b')
    b.parts.signature.cooldown = 'short'
    only(b, 'A4', hcWith(e => (e.pattern === 'lock-in-stasis' ? { ...e, class: 'latch' } : e)))
  })
  test('HC4: the escape line must be in as_target, and a variant with no escape is never offered', () => {
    const b = card('b')
    b.text.how_it_plays.as_target = data.patterns['lock-in-stasis'].player_translation.as_target[0]
    has(b, 'HC4')
    has(card('b'), 'HC4', hcWith(e => (e.pattern === 'lock-in-stasis' ? { ...e, escape: null } : e)))
  })
  test('HC4: an attach delivery needs the fixed shake-off line', () => {
    const c = card('c')
    c.parts.armament.primary = { family: 'blades', damage: 'melee', mount: 'free-aim', delivery: 'attach', range: 'melee', can_target: ['infantry', 'ground-vehicle', 'structure'], traits: [], seat: 'driver' }
    has(c, 'HC4')
  })
  test('HC7: a weapon of the cryo, emp, psionic or magnetic family needs its fixed escape line', () => {
    const c = card('c')
    c.text.how_it_plays.as_target = data.patterns.transform.player_translation.as_target[0]
    has(c, 'HC7')
  })
})

describe('counters and matchups (sections 8 and 9)', () => {
  test('N2: a link no card can satisfy is dropped', () => {
    // fire-power-shot's own first countered_by link, read on data in which that pattern is not written
    has(card('a'), 'N2', withData({ isSatisfiable: l => l !== 'pattern:raise-shield' && data.isSatisfiable(l) }))
    const b = card('b')
    b.matchups.countered_by[4] = { ref: 'weapon-trait:stun', why: 'Stunned.' }
    has(b, 'N2')
  })
  test('N2: at least one counter some card can satisfy', () => {
    only(card('a'), 'N2', withData({ isSatisfiable: () => false }))
  })
  test('N4: the derived countered_by and counters lists', () => {
    const a = card('a')
    a.matchups.countered_by.pop() // damage:energy, which its armour gives
    only(a, 'N4')
    const b = card('b')
    b.matchups.counters[4] = { ref: 'class:infantry', why: 'It shoots soldiers.' }
    only(b, 'N4')
  })
  test('N4: the links in their order: the abilities first, then the parts, the primary weapon before the secondary', () => {
    const swap = (c, list, i, j) => { const l = c.matchups[list]; [l[i], l[j]] = [l[j], l[i]]; return c }
    only(swap(card('a'), 'countered_by', 2, 3), 'N4') // two derived links
    only(swap(card('c'), 'counters', 1, 2), 'N4') // the EMP gun's
    const c = card('c')
    c.matchups.counters[4] = { ref: 'armour-class:heavy', why: data.texts.derived_reasons['armour-class'] } // the missiles', past the first five
    only(c, 'N4')
  })
  test("N4: a second form's weapon adds no link; conditional weapons stand in their order", () => {
    const c = card('c')
    c.parts.modes[0].armament[0].damage = 'psionic'
    assert.ok(!codes(c).some(x => x === 'N4' || x === 'M4'), fmt(checkCard(c, data)))
    // fixture d without the abilities' own links, its second conditional weapon electric
    const bare = withData({ patterns: { ...data.patterns, ...Object.fromEntries(['passenger-sets-weapon', 'lay-smoke'].map(id => [id, { ...data.patterns[id], generator: { ...data.patterns[id].generator, counters: [] } }])) } })
    const links = change => {
      const d = card('d')
      d.parts.armament.conditional[1].weapon.damage = 'electric'
      change?.(d.parts.armament.conditional)
      return checkCard(d, bare).filter(p => p.code === 'N4').map(p => p.message).join(' ')
    }
    assert.match(links(), /target:structure is missing.*nature:uncrewed-machine is missing/s)
    assert.match(links(list => list.reverse()), /nature:uncrewed-machine is missing.*target:structure is missing/s)
  })
  test('M1: the same strength twice is one too many; M4: the abilities stand in their order', () => {
    const b = card('b')
    b.matchups.strengths.splice(2, 0, { ...b.matchups.strengths[1] })
    only(b, 'M1')
    const c = card('c')
    const W = c.matchups.weaknesses, S = c.matchups.strengths
    c.matchups.weaknesses = [W[0], W[2], W[1], W[3]]
    c.matchups.strengths = [S[0], { ...S[1], paired_with: 2 }, { ...S[2], paired_with: 1 }, S[3]]
    only(c, 'M4')
  })
  test('M1: strengths come from the abilities, all of them when there is room, and from the parts in the words of their list', () => {
    const b = card('b')
    b.matchups.strengths.splice(1, 1) // the scan's strength
    only(b, 'M1')
    const a = card('a')
    a.matchups.strengths.push({ ref: 'speed:medium', why: 'It keeps up.', paired_with: 0 })
    has(a, 'M1') // no word list says this
    const c = card('a')
    c.matchups.strengths[1].why = 'Its thick front stops most shots.' // a part, in other words
    has(c, 'M1')
  })
  test('M5: the parts stand behind the abilities, each strength paired with its own weakness, up to 4 entries', () => {
    const part = c => ({ S: c.matchups.strengths, W: c.matchups.weaknesses })
    const line = (list, id, k) => ({ ...data.terms[list][id].brings[k][0] })
    // fixture a: its front armour and its cannon, one ability
    const a = card('a')
    part(a).S[1].paired_with = 2
    part(a).S[2].paired_with = 1
    only(a, 'M5')
    const short = card('a')
    part(short).S.pop()
    part(short).W.pop() // the cannon could still speak
    only(short, 'M5')
    const alone = card('a')
    part(alone).S.pop() // the cannon's weakness without its strength
    only(alone, 'M5')
    const first = card('a')
    first.matchups.weaknesses = [part(first).W[1], part(first).W[0], part(first).W[2]]
    first.matchups.strengths = [part(first).S[1], { ...part(first).S[0], paired_with: 1 }, part(first).S[2]]
    part(first).S[0].paired_with = 0
    only(first, 'M5')
    // fixture b holds 4 weaknesses; its long sight would be the fifth
    const five = card('b')
    part(five).S.push({ ...line('sight-bands', 'long', 'strengths'), paired_with: 4 })
    part(five).W.push(line('sight-bands', 'long', 'weaknesses'))
    only(five, 'M5')
    // which parts speak is the dice's choice: its radar instead of its wheels is as good
    const other = card('b')
    other.matchups.strengths[2] = { ...line('sensor-traits', 'radar', 'strengths'), paired_with: 3 }
    other.matchups.weaknesses[3] = line('sensor-traits', 'radar', 'weaknesses')
    assert.deepEqual(checkCard(other, data), [], fmt(checkCard(other, data)))
  })
  test('M6: a part that must stay silent, or that the card does not have, says nothing', () => {
    const swap = (k, list, id, change) => {
      const c = card(k), b = data.terms[list][id].brings
      change?.(c)
      c.matchups.strengths[2] = { ...b.strengths[0], paired_with: 3 }
      c.matchups.weaknesses[3] = { ...b.weaknesses[0] }
      return c
    }
    // fixture b is fast, and countered by "fast or more"
    only(swap('b', 'speed-bands', 'fast'), 'M6')
    // it has no jet
    only(swap('b', 'mobility', 'jet'), 'M6')
    // an anti-air gun that aircraft counter (rules matchup_lists.parts.beats)
    const air = c => { c.parts.armament.primary.traits.push('anti-air'); c.matchups.countered_by[4] = { ref: 'class:aircraft', why: 'It flies.' } }
    has(swap('b', 'weapon-traits', 'anti-air', air), 'M6')
    // a weapon that only heals says the line of the repair tool and nothing else
    const heals = c => { c.parts.armament.secondary.damage = 'repair' }
    has(swap('b', 'weapon-families', 'guided-missiles', heals), 'M6')
    // fixture d: the weapons of its adaptive gun are there only some of the time
    const d = card('d'), b = data.terms['weapon-families'][d.parts.armament.conditional[0].weapon.family].brings
    d.matchups.strengths[2] = { ...b.strengths[0], paired_with: 2 }
    d.matchups.weaknesses[2] = { ...b.weaknesses[0] }
    only(d, 'M6')
  })
  test('N4: a weapon counters a kind of target only when it can hit it', () => {
    // fixture a with flak in the place of its cannon, and an ability that counters nothing
    const bare = withPattern('fire-power-shot', { counters: [] })
    const a = card('a'), gun = a.parts.armament.primary
    Object.assign(gun, { family: 'flak', damage: 'explosive', can_target: ['infantry', 'low-air', 'high-air'] })
    const counters = links => links.map(ref => ({ ref, why: data.texts.derived_reasons[ref.split(':')[0]] }))
    const told = links => { a.matchups.counters = counters(links); return checkCard(a, bare).filter(p => p.code === 'N4').map(p => p.message) }
    const soft = ['armour-class:unarmoured', 'armour-class:light']
    assert.deepEqual(told(soft), [])
    assert.match(told([...soft, 'target:structure']).join(), /target:structure comes from no ability on the card and from none of its parts/)
    gun.can_target.push('structure')
    assert.deepEqual(told([...soft, 'target:structure']), [])
  })
  test('M3: a strength pairs with a weakness of the same ability', () => {
    const b = card('b')
    b.matchups.strengths[0].paired_with = 1
    b.matchups.strengths[1].paired_with = 0
    only(b, 'M3')
  })
  test("M4: the signature's entries first, at most five", () => {
    const b = card('b')
    const cb = b.matchups.countered_by
    b.matchups.countered_by = [cb[2], cb[0], cb[1], cb[3], cb[4]]
    only(b, 'M4')
  })
  test('S11: a matchup reason is the pattern\'s why, or the neutral sentence when that names a real game', () => {
    const c = card('c')
    c.matchups.countered_by[1].why = data.patterns.transform.generator.countered_by[1].why // names Red Alert 3
    assert.deepEqual(codes(c), ['S11', 'T-b'])
  })
})

describe('crew, death, availability and the other rows of section 7', () => {
  test('C3: one who-gets-out outcome, at most one what-is-left, no wreck with respawn', () => {
    const b = card('b')
    b.parts.on_death = ['wreck', 'death-blast']
    only(b, 'C3')
    const b2 = card('b')
    b2.parts.on_death = ['respawn', 'wreck']
    only(b2, 'C3')
  })
  test('S7: bail-out and pilot-eject only for a crewed machine', () => {
    const c = card('c')
    c.parts.on_death = ['pilot-eject']
    c.parts.nature = 'organic'
    has(c, 'S7')
  })
  test('S7: no solo fallback on a one-player crew; C2: a multi-seat crew has one', () => {
    const a = card('a')
    a.parts.crew.solo_fallback = 'full-control'
    only(a, 'S7')
    const b = card('b')
    b.parts.crew.solo_fallback = null
    only(b, 'C2')
  })
  test('S7: body count 1 unless a squad', () => {
    const a = card('a')
    a.parts.body.count = 2
    only(a, 'S7')
  })
  test('S7: passengers only when an ability needs them, within the cap, of the right kind', () => {
    const a = card('a')
    a.parts.crew.passengers = { seats: 1, kind: 'passenger-cargo' }
    a.balance.complexity += 1
    only(a, 'S7')
    const d = card('d')
    d.parts.crew.passengers.seats = 5 // a medium card holds 4
    only(d, 'S7')
    const d2 = card('d')
    d2.parts.crew.passengers.kind = 'passenger-cargo' // passenger-sets-weapon gives a passenger-module seat
    only(d2, 'S7')
  })
  test('S7: nature by the defaults', () => {
    const b = card('b')
    b.parts.nature = 'uncrewed-machine'
    has(b, 'S7')
  })
  test("S7: a default whose nature the word list does not allow for the card's class is passed over", () => {
    // organic is for infantry, walkers and aircraft only: put first for vehicles, it does not apply to fixture a
    const d = withRules({ defaults: { ...data.rules.defaults, nature: [{ when: 'class:vehicle', nature: 'organic' }, ...data.rules.defaults.nature] } })
    assert.deepEqual(checkCard(card('a'), d), [], fmt(checkCard(card('a'), d)))
  })
  test('S7: availability gates', () => {
    const a = card('a')
    a.parts.availability = 'limited' // only from spice 2
    a.balance.cost_band = 'low' // it costs a point too
    only(a, 'S7')
  })
  test('S7: unarmed only for the listed roles and signature categories', () => {
    const a = card('a')
    a.parts.armament.primary = null
    has(a, 'S7')
  })
  test('S7: a secondary weapon always with a gunner seat', () => {
    const b = card('b')
    b.parts.armament.secondary = null
    has(b, 'S7')
  })
  test('S7: a resource only when an ability implies or requires it', () => {
    const a = card('a')
    a.parts.resource = 'heat'
    only(a, 'S7')
  })
})

describe('spice and flavour (section 3, G5, T6)', () => {
  test('G5: a part above the spice gate that nothing needs', () => {
    const a = card('a')
    a.parts.armour.models = ['zonal'] // uncommon at spice 1
    a.matchups.strengths[1] = { ...a.matchups.strengths[2], paired_with: 1 }
    a.matchups.strengths.pop()
    a.matchups.weaknesses[1] = a.matchups.weaknesses[2] // the cannon's lines, then those of the new armour
    a.matchups.weaknesses[2] = { ...data.terms['armour-models'].zonal.brings.weaknesses[0] }
    only(a, 'G5')
  })
  test("G5: a rolled pattern whose implied part is above the gate; a lock makes it a part you chose", () => {
    const d = card('d')
    d.spice = 2 // the adaptive weapon passenger-sets-weapon implies is rare
    only(d, 'G5')
    d.locks = ['signature']
    assert.deepEqual(checkCard(d, data), [])
  })
  test('G5: a part above the gate that the input role needs is set, not rolled', () => {
    // fire-power-shot made uncommon (above spice 1), and made assault's tool: needed only when assault is the input
    const d = withData({
      patterns: { ...data.patterns, 'fire-power-shot': { ...data.patterns['fire-power-shot'], generator: { ...data.patterns['fire-power-shot'].generator, rarity: 'uncommon' } } },
      rules: { ...data.rules, role_fit: { ...data.rules.role_fit, assault: { ...data.rules.role_fit.assault, patterns: ['fire-power-shot'] } } },
    })
    only(card('a'), 'G5', d)
    const a = card('a')
    a.inputs.role = 'assault'
    assert.deepEqual(checkCard(a, d), [], fmt(checkCard(a, d)))
  })
  test('G5: an input role that needs seats justifies its seat pattern above the gate only when no other pattern brings seats at the gate', () => {
    // fixture d at spice 2: input role transport, seats from passenger-sets-weapon, whose adaptive weapon is rare.
    // carry-passengers would bring the seats from within the gate, so the rare weapon is not justified ...
    const c = card('d')
    c.spice = 2
    only(c, 'G5')
    // ... and it is once no other pattern brings seats at all
    const seats = b => [...(b?.implies || []), ...(b?.requires || []).flat()].some(l => l.startsWith('passengers:'))
    const others = Object.values(data.patterns).filter(pt => pt.id !== 'passenger-sets-weapon' && (seats(pt.generator) || pt.variants.some(v => seats(v.overrides))))
    assert.ok(others.some(pt => pt.id === 'carry-passengers'))
    const d = withData({ patterns: Object.fromEntries(Object.entries(data.patterns).filter(([id]) => !others.some(pt => pt.id === id))) })
    assert.deepEqual(checkCard(c, d), [], fmt(checkCard(c, d)))
  })
  test('G5: the class is rolled at the gate when nothing is locked', () => {
    const a = card('a')
    a.parts.class = 'hover' // uncommon: vehicle, walker, infantry and aircraft are common
    has(a, 'G5')
  })
  test('S4: no avoided part below spice 3, even with the off-flavour flag', () => {
    const b = card('b')
    b.spice = 2
    b.parts.mobility.traits.push('crush') // the Allied flavour avoids crush
    b.balance.flags = ['off-flavour']
    only(b, 'S4')
  })
  test('S4: from spice 3 an avoided part needs the off-flavour warning', () => {
    const b = card('b')
    b.parts.mobility.traits.push('crush')
    only(b, 'S4')
    b.balance.flags = ['off-flavour']
    assert.deepEqual(checkCard(b, data), [])
  })
  test("S6: a variant above the card's spice", () => {
    const a = card('a')
    a.parts.signature.variant = 'refresh-on-kill' // min_spice 3
    has(a, 'S6')
  })
})

describe('spice on a card with locks (G5, S6)', () => {
  const rare = (list, id) => withData({ terms: { ...data.terms, [list]: { ...data.terms[list], [id]: { ...data.terms[list][id], rarity: 'rare' } } } })
  test('G5: a lock is no excuse for a part above the gate that another part at the gate could replace', () => {
    const a = card('a')
    a.locks = ['tier']
    only(a, 'G5', rare('weapon-families', 'cannon'))
    a.locks = ['primary']
    assert.deepEqual(checkCard(a, rare('weapon-families', 'cannon')), [], 'the locked part itself is yours')
  })
  test('G5: a part above the gate stands when nothing at the gate fits the locked parts', () => {
    // tracks made rare, and every other way of moving kept from hull-turret bodies
    const only1 = { ...data.terms.mobility, tracks: { ...data.terms.mobility.tracks, rarity: 'rare' } }
    for (const m of Object.values(only1)) if (m.id !== 'tracks') only1[m.id] = { ...m, excluded: { ...m.excluded, bodies: ['hull-turret'] } }
    const d = withData({ terms: { ...data.terms, mobility: only1 } })
    const a = card('a')
    has(a, 'G5', d)
    a.locks = ['body']
    assert.deepEqual(checkCard(a, d), [], fmt(checkCard(a, d)))
  })
  test('S6: a needed pattern may take a variant above the spice only when none within it fits, the free keys counted', () => {
    // fixture c: a locked signature on a key, a dash and a passive. The passive's pattern is what the locked role needs.
    const role = withRules({ role_fit: { ...data.rules.role_fit, raider: { ...data.rules.role_fit.raider, patterns: ['rage-when-wounded'] } } })
    const c = card('c')
    c.parts.abilities[1].variant = 'pay-to-rage' // from spice 3
    c.spice = 3
    c.locks = ['roles', 'signature', 'modes']
    const d = { ...role, patterns: { ...data.patterns, 'rage-when-wounded': { ...data.patterns['rage-when-wounded'], variants: data.patterns['rage-when-wounded'].variants.map(v => (v.id === 'pay-to-rage' ? { ...v, min_spice: 4 } : v)) } } }
    has(c, 'S6', d) // the variants of spice 1 and 2 fit
    // ... until they all need a key and the tier has none left
    const onKey = { ...d, patterns: { ...d.patterns, 'rage-when-wounded': { ...d.patterns['rage-when-wounded'], variants: d.patterns['rage-when-wounded'].variants.map(v => (v.id === 'pay-to-rage' ? v : { ...v, overrides: { ...v.overrides, kinds: ['active'] } })) } } }
    has(c, 'S6', onKey) // a T3 card has a key left
    const full = { ...onKey, terms: { ...onKey.terms, tiers: { ...onKey.terms.tiers, t3: { ...onKey.terms.tiers.t3, max_keys: 2 } } } }
    assert.ok(!codes(c, full).includes('S6'), fmt(checkCard(c, full)))
  })
})

describe('mobility and weapons (G10 to G13)', () => {
  test('G10: handling is the mobility default', () => {
    const a = card('a')
    a.parts.mobility.handling = 'steer'
    only(a, 'G10')
  })
  test("G11: a weapon's range is its family's default", () => {
    const b = card('b')
    b.parts.armament.primary.range = 'short'
    only(b, 'G11')
  })
  test('G12: every target the family and delivery allow, and a mount the body allows', () => {
    const a = card('a')
    a.parts.armament.primary.can_target = ['infantry', 'ground-vehicle', 'low-air']
    only(a, 'G12')
    const b = card('b')
    b.parts.armament.secondary.mount = 'radial' // a hull-turret body does not allow it
    only(b, 'G12')
  })
  test('G13: a role the card holds must fit', () => {
    const c = card('c')
    c.parts.roles.secondary.push('engineer') // no capture, build, spawn or exits pattern
    only(c, 'G13')
  })
  test('G14: a secondary role is not the primary role and is not repeated', () => {
    const b = card('b')
    b.parts.roles.secondary = ['scout', 'scout']
    only(b, 'G14')
  })
})

describe('balance (section 10)', () => {
  test('computeBalance gives the sheet\'s numbers for the example card: power 4, complexity 2, cost 1 (low), 1 key', () => {
    const example = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'examples', 'concept-card.example.json'), 'utf8'))
    assert.deepEqual(computeBalance(example, data), { power: 4, complexity: 2, cost: 1, cost_band: 'low', keys: 1 })
  })
  test('B1, B2, B3: power, complexity and cost band', () => {
    const a = card('a')
    a.balance.power = 2
    only(a, 'B1')
    const a2 = card('a')
    a2.balance.complexity = 2
    only(a2, 'B2')
    const a3 = card('a')
    a3.balance.cost_band = 'low'
    only(a3, 'B3')
  })
  test('B3: the cost-outside-tier warning only when the band is outside the tier', () => {
    const a = card('a')
    a.balance.flags = ['cost-outside-tier']
    only(a, 'B3')
  })
})

describe('names and text (section 11, T-a, T-b)', () => {
  test('T-a: no word of a name may be a word of a real name', () => {
    const N = data.names_
    only(card('a'), 'T-a', withData({ names_: { ...N, realWords: new Set([...N.realWords, 'girder']) } }))
  })
  test('T-b: the text check finds real names, short forms of titles and the word wiki, not plain words', () => {
    const leaks = s => data.textCheck.leaks(s)
    assert.ok(leaks('as Red Alert 2 shows').includes('Red Alert'))
    assert.ok(leaks('the Generals wiki names it').includes('wiki'))
    assert.ok(leaks('a fast flank (Generals dozers need escorts)').includes('Generals'))
    assert.deepEqual(leaks('a spy can hide among engineers on every side'), [])
    assert.deepEqual(leaks('Engineers repair it.'), [])
  })
  test("T-b: possessive forms, bracketed parts of an example's name, and our own words", () => {
    const leaks = s => data.textCheck.leaks(s)
    assert.ok(leaks("splash there catches several at once, as at Generals' crowded tunnel mouths").includes('Generals'))
    assert.ok(leaks("a helicopter in the Cryocopter's spirit").includes('Cryocopter'))
    assert.ok(leaks('as Medivacs do for stimmed Marines.').includes('Marines'), 'a single word in brackets after an example is a name')
    assert.deepEqual(leaks('throw splash into the bunch, or use an EMP to drop them all'), [], 'EMP is a label of our own word lists')
    assert.ok(leaks("Follow up after an emergency fix: Battlefield's extinguisher leaves it on low health").includes('Battlefield'), 'a sentence goes on after a colon')
  })
  test("T-b: the summary in the pitch starts a sentence of its own, so its first word is not read as a name", () => {
    assert.ok(data.textCheck.leaks('a soldier: Reach the vehicle').includes('Reach'), 'Reach is a short form of a game title')
    const a = card('a')
    const sig = a.parts.signature
    const summary = 'Reach the target and fire one heavy shot.'
    const d = withPatternDoc(sig.pattern, doc => { doc.variants.find(v => v.id === sig.variant).summary = summary; return doc })
    a.text.signature.effect = summary
    a.text.pitch = `${a.text.pitch.slice(0, a.text.pitch.indexOf(': ') + 1)} ${summary}`
    assert.deepEqual(checkCard(a, d), [], fmt(checkCard(a, d)))
  })
  test("T-b: a real name in short form, for the lines of a pattern only", () => {
    const { leaks } = data.textCheck
    assert.deepEqual(leaks('Only the toughest live through a Yamato blast.'), ['Yamato'], 'a capital in mid-sentence names a thing, in no list or in one')
    assert.deepEqual(leaks('A rider in the Wumpus version waits.'), ['Wumpus'])
    assert.deepEqual(leaks('Soldiers in the M.A.D. version are safe.'), ['M.A.D'])
    assert.deepEqual(leaks('Press Q, then hold LMB: the EMP and the HUD stay on at T2, unlike AI units.'), [], 'keys, tiers and our own capitals')
    assert.deepEqual(leaks('It waits. Then it fires.'), [], 'a sentence starts with a capital')
    assert.deepEqual(leaks('Yamato blasts hurt.'), ['Yamato'], 'at the start a word of a real name that we never write in lower case')
    assert.deepEqual(leaks('Battle drones hurt.'), [], '... and not one that we do')
    assert.deepEqual(leaks('Girder Wumpus', { listsOnly: true }), [], 'names and controls are read by the lists only')
    const a = card('a')
    a.matchups.counterplay[1] = 'Wait for the Wumpus to pass.'
    has(a, 'T-b')
  })
  test('T-b: how many of the pattern lines name a real thing (measured in December 2026), as the header says', () => {
    // Limits and not totals: new patterns and units change the counts.
    const lines = new Set()
    for (const p of Object.values(data.patterns)) {
      for (const v of p.variants) lines.add(v.summary)
      for (const k of ['as_user', 'as_target', 'teammates', 'feedback']) for (const l of p.player_translation?.[k] || []) lines.add(l)
      for (const l of p.counterplay || []) lines.add(l)
    }
    const share = [...lines].filter(l => data.textCheck.leaks(l).length).length / lines.size
    assert.ok(share > 0.02 && share < 0.2, `${(share * 100).toFixed(1)}% of ${lines.size} lines`)
  })
  test('S11 controls: exactly the inputs the sheet gives, each with its seat and action', () => {
    const L = data.rules.layout
    const move = (k, from, to) => { const c = card(k); c.text.how_it_plays.controls.find(x => x.input === from).input = to; return c }
    only(move('d', L.next_ability, L.signature), 'S11') // a passive signature leaves Q free, and R still comes first
    only(move('b', L.next_ability, L.fourth_key), 'S11')
    // fixture c: transform and dash both imply a key-bound trait; the first in order, the signature, takes Space
    const c = card('c')
    for (const x of c.text.how_it_plays.controls) x.input = { [L.key_bound_movement]: L.next_ability, [L.next_ability]: L.key_bound_movement }[x.input] ?? x.input
    only(c, 'S11')
    const b = card('b')
    b.text.how_it_plays.controls.push({ seat: 'driver', input: L.secondary_weapon, action: 'Guided missiles' })
    only(b, 'S11')
    const b2 = card('b')
    b2.text.how_it_plays.controls.reverse()
    assert.deepEqual(checkCard(b2, data), [], 'the order of the entries is not checked')
  })
  test('S11: a movement ability takes Space whether it is the signature or an extra; the signature is on Q otherwise', () => {
    // fixture c with a signature that brings no movement trait: it goes to Q, and the dash to Space
    const c = card('c')
    const d = withPattern('transform', { implies: [] })
    const at = checkCard(c, d).find(p => p.path === '/text/how_it_plays/controls')
    assert.match(at.message, /driver Q 'Willow Fold'; driver Space 'Dash'/)
  })
  test('T-b: no card text names a real game', () => {
    const a = card('a')
    a.matchups.counterplay[1] = 'Hit the shooter during its wind-up, as Company of Heroes players do.'
    has(a, 'T-b')
  })
  test('S11: the name is built by a template of the flavour', () => {
    const a = card('a')
    a.text.name = 'Girder-8' // 8 is not one of the Soviet numbers
    only(a, 'S11')
  })
  test("S11: no word of the working name in the signature's name", () => {
    const a = card('a')
    a.text.signature.name = a.text.signature.name.replace(/^\S+/, 'Girder')
    a.text.how_it_plays.controls[1].action = a.text.signature.name
    only(a, 'S11')
  })
  test("a locked name may have any style (S11), and the name check reads it all the same (T-a)", () => {
    const a = card('a')
    a.text.name = 'Quickbrick'
    only(a, 'S11')
    a.locks = ['name']
    assert.deepEqual(checkCard(a, data), [], fmt(checkCard(a, data)))
    a.text.name = 'Kirov Airship'
    assert.deepEqual(codes(a), ['T-a', 'T-b'])
  })
  test('S11: pitch, effect and hook', () => {
    const a = card('a')
    a.text.signature.effect = 'Fires a big shot.'
    only(a, 'S11')
    const a2 = card('a')
    a2.text.team_play_hook.hook = 'counter-pick' // the first hook is setup-finisher; the Soviet flavour favours neither
    only(a2, 'S11')
    const a3 = card('a')
    a3.text.pitch = 'A medium Soviet vehicle: A heavy round.'
    only(a3, 'S11')
  })
  test('S11: as_user takes the first sentence of each extra', () => {
    const c = card('c')
    c.text.how_it_plays.as_user = c.text.how_it_plays.as_user.replace(' Then the key recharges.', '')
    assert.deepEqual(codes(c), [])
    const c2 = card('c')
    c2.text.how_it_plays.as_user += ' Then the key recharges.'
    only(c2, 'S11')
  })
  test('S11 with T-b: a summary that names a real game gives way to the neutral sentences', () => {
    const d = withPatternDoc('fire-power-shot', p => {
      p.variants.find(v => v.id === 'wind-up-shot').summary = 'Aim for a moment, as the Red Alert 2 tanks do, then fire one heavy round.'
      return p
    })
    const N = data.texts.neutral
    const a = card('a')
    a.text.signature.effect = N.signature_effect
    a.text.pitch = `A medium Soviet vehicle: ${N.pitch}`
    assert.deepEqual(checkCard(a, d), [], fmt(checkCard(a, d)))
    a.text.pitch = N.pitch // the opening words stay
    only(a, 'S11', d)
    only(card('a'), 'S11', d) // the old summary is no longer what the template builds
  })

  test('S11 with T-b: a counterplay line that names a real game gives way to the next passing line', () => {
    const d = withPatternDoc('fire-power-shot', p => {
      p.counterplay[0] = 'Watch for the wind-up, as Company of Heroes players learn to.'
      return p
    })
    const lines = data.patterns['fire-power-shot'].counterplay
    const a = card('a')
    a.matchups.counterplay = [lines[1], lines[2]]
    assert.deepEqual(checkCard(a, d), [], fmt(checkCard(a, d)))
    a.matchups.counterplay = [lines[1]] // two different lines pass, so both are shown
    only(a, 'S11', d)
    const b = card('a')
    b.matchups.counterplay = ['Watch for the wind-up, as Company of Heroes players learn to.', lines[1]]
    assert.deepEqual(codes(b, d), ['S11', 'T-b'])
  })

  test('S11: when one passing counterplay line serves both places, the neutral sentence may stand second or be left out', () => {
    const lines = data.patterns['fire-power-shot'].counterplay
    const named = 'Watch for the wind-up, as Company of Heroes players learn to.'
    const d = withPatternDoc('fire-power-shot', p => { p.counterplay = [named, lines[1]]; return p })
    const a = card('a')
    for (const want of [[lines[1], data.texts.neutral.counterplay], [lines[1]]]) {
      a.matchups.counterplay = want
      assert.deepEqual(checkCard(a, d), [], fmt(checkCard(a, d)))
    }
    a.matchups.counterplay = [data.texts.neutral.counterplay]
    only(a, 'S11', d)
    // no line passes at all: the neutral sentence, once
    const none = withPatternDoc('fire-power-shot', p => { p.counterplay = [named, `${named} Again.`]; return p })
    assert.deepEqual(checkCard(a, none), [], fmt(checkCard(a, none)))
  })

  test('T-c: userLine reads a line for one ability of a card', () => {
    const profile = { class: 'vehicle', tier: 't3', cost: 'very-high', speed: 'fast', armour: 'light', roles: [], weapons: [] }
    const read = (line, key) => userLine(data, line, { profile, key })
    assert.equal(read('Press Q and hold Space, or tap Q again.', 'R'), 'Press R and hold R, or tap R again.')
    assert.equal(read('Press Q to go.', null), null)
    assert.equal(read('Wait until the key is ready.', null), null)
    assert.equal(read('Leave with E, or hold F to shake it off.', null), 'Leave with E, or hold F to shake it off.')
    assert.equal(read('It is always on, with no key.', 'Q'), null)
    assert.equal(read('You buy a cheap unit.', 'Q'), null)
    assert.equal(read('You buy a fast, light unit. Slow tanks are your prey.', 'Q'), 'You buy a fast, light unit. Slow tanks are your prey.')
    assert.equal(read('You buy a unit with a trick, such as a cheap tank.', 'Q'), 'You buy a unit with a trick, such as a cheap tank.')
    assert.equal(read('You buy a T2 or T3 unit.', 'Q'), 'You buy a T2 or T3 unit.')
    assert.equal(read('Press the key to go, or tap the key twice.', 'R'), 'Press R to go, or tap R twice.')
    // armed and unarmed: this profile has no weapon
    assert.equal(read('You buy a unit with no gun.', 'Q'), 'You buy a unit with no gun.')
    assert.equal(read('You buy a unit with a modest weapon.', 'Q'), null)
    const armed = line => userLine(data, line, { profile: { ...profile, weapons: [{}] }, key: 'Q' })
    assert.equal(armed('You buy a unit with little or no gun.'), null)
    assert.equal(armed('You buy a unit with this as well as a weapon.'), 'You buy a unit with this as well as a weapon.')
  })

  test("T-c: which summaries tell of a key", () => {
    for (const s of ['Press once to prime it.', 'Tap to fire.', 'It ends, and the key then recharges.', 'Hold Q to aim.', 'On a key, shots fly back.', 'Hold a key to boost.']) assert.ok(summaryTellsOfKey(s), s)
    for (const s of ['No key: it works by itself.', 'It fires by itself when you press on.', 'Pressing on, it slows.', 'It is a key part of the team.', '']) assert.ok(!summaryTellsOfKey(s), s)
  })

  test("T-c: a summary shows the card's key in the effect and the pitch, and gives way on an ability without a key", () => {
    // fixture d: a passive signature; fixture a: an active one, on Q
    const say = (id, variant, summary) => withPatternDoc(id, p => { p.variants.find(v => v.id === variant).summary = summary; return p })
    const N = data.texts.neutral
    const a = card('a')
    const da = say('fire-power-shot', 'wind-up-shot', 'Hold the key to aim, and a key press fires.')
    a.text.signature.effect = 'Hold Q to aim, and Q press fires.'
    a.text.pitch = 'A medium Soviet vehicle: Hold Q to aim, and Q press fires.'
    assert.deepEqual(checkCard(a, da), [], fmt(checkCard(a, da)))
    a.text.signature.effect = 'Hold the key to aim, and a key press fires.'
    only(a, 'S11', da)
    const d = card('d')
    const dd = say('passenger-sets-weapon', 'class-swap', 'Hold Q to swap the weapon.')
    d.text.signature.effect = N.signature_effect
    d.text.pitch = `A medium Allied vehicle: ${N.pitch}`
    assert.deepEqual(checkCard(d, dd), [], fmt(checkCard(d, dd)))
    // ... and with a kind on the variant that uses a key, the kind itself is wrong (T-c on the ability)
    const kinds = withPatternDoc('passenger-sets-weapon', p => { const v = p.variants.find(x => x.id === 'class-swap'); v.summary = 'Hold Q to swap the weapon.'; v.overrides = { ...v.overrides, kinds: ['passive', 'active'] }; return p })
    assert.deepEqual(checkCard(d, kinds).map(p => `${p.code} ${p.path}`), ['T-c /parts/signature/kind'])
  })

  test("T-c: an ability without a key first takes the lines that say 'no key'", () => {
    const c = card('c') // rage-when-wounded is passive
    const first = data.patterns['rage-when-wounded'].player_translation.as_user[0]
    const d = withPatternDoc('rage-when-wounded', p => { p.player_translation.as_user = [first, 'It needs no key at all.']; return p })
    only(c, 'S11', d)
    const own = c.text.how_it_plays.as_user
    c.text.how_it_plays.as_user = `${own.slice(0, own.indexOf('You play close to the edge'))}It needs no key at all.`
    assert.deepEqual(checkCard(c, d), [], fmt(checkCard(c, d)))
  })

  test('the cut of the pitch (section 18), one case per rule', () => {
    const cut = (body, max = 60) => cutPitch(`A big unit: ${body}`, 'A big unit:', max).slice('A big unit: '.length)
    assert.equal(cut('It fits as it is.'), 'It fits as it is.')
    // 48 characters are left for the body
    assert.equal(cut('One plain sentence that runs on for much longer than it may.'), 'One plain sentence that runs on for much longer', 'no mark to go back to: at a whole word')
    assert.equal(cut('It holds the enemy in place, and the target returns where it was.'), 'It holds the enemy in place', 'an unfinished clause goes back to the last comma')
    assert.equal(cut('It holds the enemy in place for a short fixed time, then it lets go.'), 'It holds the enemy in place for a short fixed', 'a comma past the limit is no help')
    assert.equal(cut('It holds the enemy in place for a fixed moment, then it lets go.'), 'It holds the enemy in place for a fixed moment', 'the clause ends right at the cut: it is whole')
    assert.equal(cut('It holds what it hits, slowly, and the target returns to where.'), 'It holds what it hits', 'fewer than three words between two marks: on to the one before')
    assert.equal(cut('It holds the enemy in place (a long time for a tank) and more.'), 'It holds the enemy in place', 'never an open bracket')
    assert.equal(cut('It holds an enemy (a tank at most) and then it goes away again.'), 'It holds an enemy (a tank at most)', 'a closing bracket stays')
    assert.equal(cut('A longer sentence that says what it does to the enemies there.'), 'A longer sentence that says what it does', 'no article, preposition or joining word at the end')
    assert.equal(cut('Go, then wait while it charges up the big gun it carries around.'), 'Go, then wait while it charges up the big gun it', 'never below half the length')
  })

  test('T-c with S11: a card that keeps a line that does not fit is reported', () => {
    const a = card('a')
    const p = data.patterns[a.parts.signature.pattern]
    const d = withPatternDoc(p.id, x => {
      x.player_translation.as_user.unshift('You buy a cheap super-fast T3 unit.')
      return x
    })
    assert.deepEqual(checkCard(a, d), [], 'the line does not fit this T1 card, so the next one is right')
    const b = card('a')
    b.text.how_it_plays.as_user = b.text.how_it_plays.as_user.replace(p.player_translation.as_user[0], 'You buy a cheap super-fast T3 unit.')
    only(b, 'S11', d)
  })

  test('S11: counterplay, inspiration and controls', () => {
    const b = card('b')
    b.matchups.counterplay.pop()
    only(b, 'S11')
    const b2 = card('b')
    b2.inspiration.source_units = ['ra1.allied.spy']
    only(b2, 'S11')
    const b3 = card('b')
    b3.text.how_it_plays.controls.pop() // the gunner's weapon has no entry
    only(b3, 'S11')
  })
})

describe('batches and the command', () => {
  test('validateCards maps each validator error back to its card, and keeps a card that breaks its schema out', () => {
    const bad = card('a')
    bad.parts.signature.kind = 'toggle' // fire-power-shot is only ever active
    const broken = card('a')
    delete broken.parts.tier
    const { problems, dataErrors } = validateCards([card('b'), bad, broken, card('c')], data)
    assert.deepEqual(dataErrors, [])
    assert.deepEqual(problems[0], [])
    assert.ok(problems[1].some(p => p.code === 'V' && /can't be a 'toggle' ability/.test(p.message)), fmt(problems[1]))
    assert.ok(problems[2].length && problems[2].every(p => p.code === 'CS'), fmt(problems[2]))
    assert.deepEqual(problems[3], [])
  })

  test('checkCards joins both', () => {
    const bad = card('a')
    bad.parts.signature.kind = 'toggle'
    const { problems } = checkCards([card('a'), bad], data)
    assert.deepEqual(problems[0], [])
    assert.ok(problems[1].some(p => p.code === 'V'))
  })

  test('the command: exit 0 when every card passes, 1 with a problem, 2 without a file', () => {
    const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' })
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-cards-test-'))
    try {
      const good = Object.keys(FILES).map(k => {
        const f = path.join(dir, FILES[k])
        fs.writeFileSync(f, JSON.stringify(card(k)))
        return f
      })
      const ok = run('--no-validator', ...good)
      assert.equal(ok.status, 0, ok.stdout + ok.stderr)
      const a = card('a')
      a.balance.keys = 2
      const file = path.join(dir, 'cards.json')
      fs.writeFileSync(file, JSON.stringify([card('b'), a]))
      const bad = run(file)
      assert.equal(bad.status, 1, bad.stdout + bad.stderr)
      assert.match(bad.stdout, /cards\.json#1 K-g \/balance\/keys/)
      assert.doesNotMatch(bad.stdout, /cards\.json#0 /)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
    assert.equal(run().status, 2)
  })
})

// ---------------------------------------------------------------------------------------- section 19, the workshop
// The parts on fixture a, a Soviet tank with a cannon at spice 1, put together by hand from data/workshop.
describe('section 19: the parts of the workshop', () => {
  const S = data.workshop
  const find = id => [...S.parts.fittings, ...S.parts.guns, ...S.parts.actions, ...S.parts.twists].find(x => x.id === id)
  const part = (id, kind, where, more = {}) => {
    const { slot, name, does, drawback, cost = { price: 0, speed: 0 }, draw } = find(id)
    return { at: slot ?? kind, kind, id, name: name.replace('{gun}', 'machine gun'), where, does, drawback, cost, draw: draw ?? 'cannon', ...more }
  }
  const whole = () => ({
    ...card('a'),
    build: {
      noun: 'breakthrough tank',
      pitch: 'A Soviet breakthrough tank with a cannon and a rear machine gun. One big shell, then a long reload.',
      parts: [
        part('heavy-shell', 'action', 'Main gun', { family: 'cannon', fire: 'single' }), part('shell-catcher', 'fitting', 'Roof'), part('side-skirts', 'fitting', 'Sides'),
        part('rear-turret', 'gun', 'Rear', { family: 'machine-gun' }), part('flywheel', 'fitting', 'Running gear'),
      ],
      guns: 2,
      links: [{ from: 'drive', to: 'action', text: 'The flywheel gets you there before they turn around.' }],
      fight: [{ step: 'in', text: 'Get close on the flywheel.' }, { step: 'strike', text: 'Make the one shot count.' }, { step: 'out', text: 'Leave before they reload.' }],
      choice: [part('decoy-sled', 'fitting', 'Rear'), part('blast-bricks', 'fitting', 'Sides')],
      holes: ['It cannot hit anything in the air.'],
      cost: { price: 35, speed: 15 },
      cost_steps: 1,
      power: 2,
    },
  })
  const asked = { parts: 4 }
  const found = (change, workshop) => {
    const c = whole()
    change(c.build, c)
    return checkCard(c, data, { workshop })
  }
  const breaks = (code, change, workshop) => {
    const ps = found(change, workshop)
    assert.ok(ps.some(p => p.code === code), `expected ${code}, got:\n${fmt(ps)}`)
  }
  const swap = (b, i, p) => { b.parts[i] = p; b.cost = { price: b.parts.reduce((n, x) => n + x.cost.price, 0), speed: b.parts.reduce((n, x) => n + x.cost.speed, 0) } }

  test('the unit passes, with and without its request, and so does a card without parts', () => {
    assert.deepEqual(found(() => {}), [])
    assert.deepEqual(found(() => {}, asked), [])
    assert.deepEqual(checkCard(card('a'), data), [])
    assert.deepEqual(validateCards([whole()], data).problems, [[]])
  })
  test('W3: each place once, a part of that place, and the number that was asked for', () => {
    breaks('W3', b => { b.parts[2].at = 'roof' })
    breaks('W3', b => { b.parts[2].id = 'no-such-part' })
    breaks('W3', b => { b.choice[1] = b.parts[2] })
    breaks('W3', () => {}, { parts: 6, guns: 1 })
    breaks('W3', (b, c) => { delete c.build }, asked)
    breaks('CS', b => { b.parts[2].at = 'trunk' })
  })
  test('W4: the guns, who fires them, and the count of all weapons', () => {
    breaks('W4', b => { b.guns = 1 })
    breaks('W4', b => { b.parts[1].hand = true })
    breaks('W4', () => {}, { parts: 4, guns: 0 })
    breaks('W4', () => {}, { parts: 4, self: 0 })
    breaks('W4', b => { swap(b, 3, part('decoy-sled', 'fitting', 'Rear')) }, asked)
  })
  test('W5: a pair is two pieces of the unit', () => {
    breaks('W5', b => { b.links[0].from = 'front' })
    breaks('W5', b => { b.links[0].from = 'action' })
  })
  test('W6: no rule-breaker at spice 1 unless it was picked, and always one at spice 5', () => {
    const add = b => { b.parts.push(part('walking-turret', 'twist', 'Breaks a rule', { draw: 'walking-turret' })); Object.assign(b, { cost: { price: 55, speed: 15 }, cost_steps: 2, power: 3 }) }
    breaks('W6', add, asked)
    assert.deepEqual(found(add, { ...asked, keep: { twist: { id: 'walking-turret' } } }), [])
    assert.deepEqual(found(add), [], 'without the request nobody knows who chose it')
    breaks('W6', (b, c) => { c.spice = 5 }, asked)
  })
  test('W7: the texts and costs are the data\'s, and the sum is right', () => {
    breaks('W7', b => { b.parts[1].drawback = 'It has no drawback at all.' })
    breaks('W7', b => { b.parts[1].cost = { price: 0, speed: 0 } })
    breaks('W7', b => { b.cost.price = 30 })
    breaks('W7', b => { b.parts[3].hand = true })
    const { does, drawback } = find('rear-turret').hand
    assert.deepEqual(found(b => { Object.assign(b.parts[3], { hand: true, does, drawback }) }, { parts: 4, self: 0 }), [])
  })
  test('W8: the cost bands and the power hint', () => {
    breaks('W8', b => { b.cost_steps = 0 })
    breaks('W8', b => { b.power = 3 })
  })
  test('W10: a part suits the class, the body and the main weapon, and the place has its own name', () => {
    breaks('W10', b => { swap(b, 1, part('crest-helmet', 'fitting', 'Roof')) })
    breaks('W10', (b, c) => { b.parts[0].id = S.parts.actions.find(a => !a.families.includes('cannon')).id })
    breaks('W10', b => { b.parts[3].family = 'laser' })
    breaks('W10', b => { b.parts[4].where = 'Boots' })
  })
  test('W12: no text names a real thing', () => {
    breaks('W12', b => { b.fight[0].text = 'Roll in like a Mammoth Tank.' })
  })
})
