// The strengths and weaknesses that a card's parts bring (rules M5 and M6), and the rule that a weapon counters a kind
// of target only when it can hit it (N4): the generator's own cards, and the parts of cards made for one case.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { diceFor } from '../src/core/dice.ts'
import { withoutNotes } from '../src/core/fit.ts'
import { linksMeet } from '../src/core/links.ts'
import { matchupsOf } from '../src/core/matchups.ts'
import { addPartLines, partsThatBring } from '../src/core/part-lines.ts'
import { roll } from '../src/core/roll.ts'

const data = loadGeneratorData()
const ix = indexOf(data)
const RULE = data.rules.defaults.matchup_lists.parts
const copy = x => JSON.parse(JSON.stringify(x))
const term = (list, id) => data.vocab[list].terms.find(t => t.id === id)
const lines = new Map() // the reason of every part line: its link and its side
for (const list of Object.keys(RULE.weights)) {
  for (const t of data.vocab[list].terms) for (const side of ['strengths', 'weaknesses']) for (const r of t.brings?.[side] ?? []) lines.set(r.why, { ref: r.ref, side })
}
const cards = Array.from({ length: 300 }, (_, i) => roll(data, { seed: `parts-${i}`, spice: 1 + (i % 5) })).map(r => { assert.ok(r.ok, r.reason); return r.card })
const mine = card => ({ S: card.matchups.strengths.filter(s => lines.has(s.why)), W: card.matchups.weaknesses.filter(w => lines.has(w.why)) })
const links = parts => partsThatBring(ix, parts).map(x => x.weakness.ref)

describe('what a part brings (word lists)', () => {
  it('every line passes the text check as it stands, so a card shows it word for word', () => {
    for (const why of lines.keys()) assert.equal(withoutNotes(ix, why), why)
  })
})

describe('M5: the parts fill the strengths and weaknesses', () => {
  it('up to 4 of each, behind the lines of the abilities', () => {
    for (const c of cards) {
      const { S, W } = mine(c), m = c.matchups
      if (W.length) assert.ok(m.weaknesses.length <= RULE.fill && m.strengths.length <= RULE.fill, c.seed)
      assert.deepEqual(m.strengths.slice(-S.length || m.strengths.length), S, c.seed)
      assert.deepEqual(m.weaknesses.slice(-W.length || m.weaknesses.length), W, c.seed)
    }
  })
  it('a strength comes with the weakness of its own part and pairs with it', () => {
    let pairs = 0
    for (const c of cards) {
      for (const s of mine(c).S) {
        const w = c.matchups.weaknesses[s.paired_with]
        assert.ok(lines.has(w.why) && w.ref === s.ref, `${c.seed}: ${s.ref} pairs with ${w.ref}`)
        pairs++
      }
      for (const w of mine(c).W) {
        const both = [...lines.values()].some(l => l.ref === w.ref && l.side === 'strengths')
        assert.equal(c.matchups.strengths.some(s => s.ref === w.ref), both, `${c.seed}: ${w.ref}`)
      }
    }
    assert.ok(pairs > 200, `${pairs} pairs`)
  })
  it('no link stands twice in a list because of a part', () => {
    for (const c of cards) for (const list of ['strengths', 'weaknesses']) for (const l of mine(c)[list === 'strengths' ? 'S' : 'W']) assert.equal(c.matchups[list].filter(x => x.ref === l.ref).length, 1, `${c.seed}: ${l.ref}`)
  })
  it('the lists are longer than the abilities make them: 4 weaknesses on nearly every card, 3 or more strengths on most', () => {
    const share = f => cards.filter(f).length / cards.length
    assert.ok(share(c => c.matchups.weaknesses.length >= 4) > 0.97)
    assert.ok(share(c => c.matchups.strengths.length >= 3) > 0.8)
  })
  it('speed, range, armour class and size speak more often than their number of parts', () => {
    const often = Object.entries(RULE.weights).filter(([, n]) => n === 3).map(([l]) => l)
    assert.deepEqual(often, ['speed-bands', 'range-bands', 'armour-classes', 'sizes'])
    const said = { often: 0, rest: 0 }, there = { often: 0, rest: 0 }
    for (const c of cards) {
      for (const x of partsThatBring(ix, c.parts)) {
        const k = often.includes(x.list) ? 'often' : 'rest'
        there[k]++
        if (c.matchups.weaknesses.some(w => w.why === x.weakness.why)) said[k]++
      }
    }
    assert.ok(said.often / there.often > 1.5 * (said.rest / there.rest), JSON.stringify({ said, there }))
  })
  it('the draw follows the seed and has dice of its own', () => {
    const p = cards[0].parts
    const of = seed => matchupsOf(ix, p, diceFor(seed, 'matchups', 0))
    assert.deepEqual(of('one'), of('one'))
    assert.ok(new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(of(`s${i}`).weaknesses))).size > 1)
    // without the parts' lines the rest of the card is what it was
    const quiet = copy(data)
    quiet.rules.defaults.matchup_lists.parts.fill = 0
    for (const c of cards.slice(0, 40)) {
      const r = roll(quiet, { seed: c.seed, spice: c.spice })
      assert.deepEqual(r.card.parts, c.parts)
      assert.deepEqual(r.card.text, c.text)
      assert.deepEqual([r.card.matchups.countered_by, r.card.matchups.counters], [c.matchups.countered_by, c.matchups.counters])
    }
  })
})

describe('M6: which parts speak', () => {
  const base = copy(cards.find(c => c.parts.armament.primary && c.parts.armament.secondary && !c.parts.armament.conditional.length).parts)
  const gun = (family, delivery, range, traits = [], damage = 'kinetic') => ({ family, damage, mount: 'turret', delivery, range, can_target: ['infantry'], traits, seat: 'driver' })
  const arm = (primary, secondary, more = {}) => ({ ...base, armament: { primary, secondary, conditional: [], ...more } })
  const weaponLinks = parts => links(parts).filter(l => /^(weapon|delivery|range|weapon-trait):/.test(l))

  it('both weapons, and the range of the main weapon only', () => {
    assert.deepEqual(weaponLinks(arm(gun('cannon', 'lobbed', 'long', ['splash']), gun('shotgun', 'hitscan', 'short', ['splash', 'magazine']))),
      ['range:long', 'weapon:cannon', 'weapon:shotgun', 'delivery:lobbed', 'weapon-trait:splash', 'weapon-trait:magazine'])
    assert.deepEqual(weaponLinks(arm(null, gun('shotgun', 'hitscan', 'short'))), ['range:short', 'weapon:shotgun'])
  })
  it('a weapon that only heals says its repair-tool line, or nothing when it is no repair tool', () => {
    assert.deepEqual(weaponLinks(arm(gun('repair-tool', 'beam', 'short', ['chain'], 'repair'), null)), ['weapon:repair-tool'])
    assert.deepEqual(weaponLinks(arm(gun('nanites', 'beam', 'short', ['chain'], 'repair'), gun('shotgun', 'hitscan', 'long'))), ['weapon:shotgun'])
  })
  it('an adaptive weapon, its conditional weapons and a second form say nothing', () => {
    const conditional = [{ when: 'weapon:cannon', weapon: gun('cannon', 'lobbed', 'long', ['splash']) }]
    assert.deepEqual(weaponLinks(arm(gun('adaptive', null, null), null, { conditional })), [])
    assert.deepEqual(links({ ...arm(null, null), modes: [{ via: 'transform', class: 'aircraft', mobility: { base: 'jet', speed: 'very-fast' }, armament: [gun('cannon', 'lobbed', 'long')] }] }), links(arm(null, null)))
  })
  it('a part stays out when its link is on a list already, or when its strength is what counters the card or what it beats', () => {
    const only = { mobility: { base: 'tracks', traits: [], speed: 'fast' }, body: { size: 'medium' }, armour: { class: 'medium', models: [] }, sensors: { sight: 'medium', traits: ['detector'] }, crew: { model: 'solo' }, armament: { primary: null, secondary: null, conditional: [] } }
    const said = (countered, S = [], W = []) => {
      addPartLines(ix, only, diceFor('x', 'matchups', 0), S, W, countered.map(ref => ({ ref })))
      return W.map(w => w.ref).sort()
    }
    assert.deepEqual(said([]), ['sensor:detector', 'speed:fast'])
    assert.deepEqual(said(['speed:>=fast']), ['sensor:detector'])
    assert.deepEqual(said(['sensor:stealth']), ['speed:fast'])
    assert.deepEqual(said([], [], [{ ref: 'speed:fast', why: 'an ability says it' }]), ['sensor:detector', 'speed:fast'])
    assert.deepEqual(said(['role:infiltrator'], [{ ref: 'speed:fast', why: 'an ability says it', paired_with: 0 }]), [])
  })
  it('holds on rolled cards', () => {
    for (const c of cards) for (const s of mine(c).S) for (const l of [s.ref, ...(RULE.beats[s.ref] ?? [])]) assert.ok(!c.matchups.countered_by.some(x => linksMeet(ix, x.ref, l)), `${c.seed}: ${s.ref} and ${l}`)
  })
})

describe('N4: a weapon counters a kind of target only when it can hit it', () => {
  it('flak, which cannot hit buildings, gives no such link; a cannon with the same damage does', () => {
    const c = cards.find(x => x.parts.armament.primary && !x.parts.armament.secondary && !x.parts.armament.conditional.length && !x.matchups.counters.some(l => l.ref.startsWith('target:')) && x.matchups.counters.length < 3)
    const counters = can_target => matchupsOf(ix, { ...c.parts, armament: { primary: { ...c.parts.armament.primary, damage: 'explosive', can_target }, secondary: null, conditional: [] } }, diceFor('x', 'matchups', 0)).counters.map(l => l.ref)
    assert.ok(term('damage-types', 'explosive').strong_vs.includes('target:structure'))
    assert.ok(!counters(['infantry', 'low-air', 'high-air']).includes('target:structure'))
    assert.ok(counters(['infantry', 'structure']).includes('target:structure'))
  })
})
