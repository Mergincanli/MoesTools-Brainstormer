// The parts workshop (docs/workshop-rules.md): its data, and the units it builds on rolled cards.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { nameProblem, realNameInLine } from '../src/core/names.ts'
import { fill, fitOut, forge } from '../src/core/workshop.ts'

const data = loadGeneratorData()
const shop = Object.fromEntries(['rules', 'parts', 'words'].map(n => [n, JSON.parse(fs.readFileSync(new URL(`../data/workshop/${n}.json`, import.meta.url), 'utf8'))]))
const ids = list => data.vocab[list].terms.map(t => t.id)
const { fittings, guns, actions, twists } = shop.parts
const CLASSES = ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone']
const asKept = p => ({ id: p.id, ...(p.family ? { family: p.family } : {}) })
const keepAll = b => ({ twist: null, ...Object.fromEntries(b.parts.map(p => [p.at, asKept(p)])) })
/** Every sentence a build shows. */
const lines = b => [b.pitch, ...b.links.map(l => l.text), ...b.fight.map(f => f.text), ...b.holes, ...[...b.parts, ...b.choice].flatMap(p => [`${p.name}.`, p.does, p.price])]

const units = []
for (let i = 0; i < 90; i++) {
  const parts = 2 + (i % 7), spice = 1 + (i % 5), r = forge(data, shop, { seed: `shop-${i}`, spice, inputs: { class: CLASSES[i % 6] } }, { parts })
  if (r.ok) units.push({ parts, spice, ...r })
}

describe('the workshop\'s data', () => {
  it('every id is there once, and every part has a name, what it does and its price', () => {
    const all = [...fittings, ...guns, ...actions, ...twists]
    assert.equal(new Set(all.map(x => x.id)).size, all.length)
    for (const x of all) for (const k of ['name', 'does', 'price']) assert.ok(x[k]?.length > 2, `${x.id} has no ${k}`)
  })
  it('classes, places, weapon families and patterns are the word lists\' own', () => {
    for (const x of [...fittings, ...guns, ...twists]) for (const c of x.classes) assert.ok(CLASSES.includes(c), `${x.id}: class ${c}`)
    for (const x of [...fittings, ...guns]) for (const c of x.classes) assert.ok(shop.words.slots[c][x.slot], `${x.id}: ${c} has no place ${x.slot}`)
    for (const x of [...guns, ...actions]) for (const f of x.families) assert.ok(ids('weapon-families').includes(f), `${x.id}: family ${f}`)
    for (const f of [...new Set(guns.flatMap(g => g.families))]) assert.ok(shop.words.families[f], `no words for ${f}`)
    for (const p of data.patterns) assert.ok(shop.words.patterns[p.id], `no tags for the pattern ${p.id}`)
  })
  it('every weapon family a card can have has words and at least three ways to fire', () => {
    const used = new Set(units.map(u => u.card.parts.armament.primary?.family).filter(Boolean))
    for (const f of used) {
      assert.ok(shop.words.families[f], f)
      assert.ok(actions.filter(a => a.families.includes(f)).length >= 3, `${f} has fewer than three ways to fire`)
    }
  })
  it('every way to fire has its line for a fight', () => {
    for (const a of actions) assert.ok(shop.words.fight.strike[a.fire], `${a.id}: ${a.fire}`)
  })
  it('no text names a real thing, and no part has the name of one', () => {
    const ix = indexOf(data), all = [...fittings, ...guns, ...actions, ...twists]
    // A part's name is a plain description, so its first word may be a word of a real name ("Rain tank"), but the whole may not be one.
    for (const x of all) assert.doesNotMatch(nameProblem(ix, x.name.replace(/\{.*?\}/g, 'gun')) ?? '', /^the name/, x.id)
    for (const s of [...all.flatMap(x => [x.does, x.price]), ...Object.values(shop.words.holes), ...shop.words.links.map(l => l.text)]) assert.equal(realNameInLine(ix, s), undefined, s)
  })
})

describe('the units the workshop builds', () => {
  it('a unit has the number of parts that was asked for, each on a place of its own that its class has', () => {
    assert.ok(units.length > 80, `only ${units.length} of 90`)
    for (const { card, build, parts } of units) {
      const own = build.parts.filter(p => p.kind === 'gun' || p.kind === 'fitting')
      assert.equal(own.length, parts, card.seed)
      assert.equal(new Set(build.parts.map(p => p.at)).size, build.parts.length, `${card.seed}: two parts on one place`)
      assert.equal(new Set(build.parts.map(p => p.id)).size, build.parts.length, `${card.seed}: one part twice`)
      for (const p of own) assert.ok([...fittings, ...guns].find(x => x.id === p.id).classes.includes(card.parts.class), `${card.seed}: ${p.id}`)
    }
  })
  it('the sentences are whole: no bracket left, no word twice, a full stop at the end', () => {
    for (const { card, build } of units) for (const s of lines(build)) {
      assert.doesNotMatch(s, /[{}|]|undefined|null/, `${card.seed}: ${s}`)
      assert.doesNotMatch(s, /\b(the|a|an|is|are) \1\b/i, `${card.seed}: ${s}`)
      assert.match(s, /[.!?]$/, `${card.seed}: ${s}`)
    }
  })
  it('a rule-breaker comes from spice 3 on, and always at spice 5', () => {
    for (const { build, spice, card } of units) {
      const n = build.parts.filter(p => p.kind === 'twist').length
      if (spice < 3) assert.equal(n, 0, card.seed)
      if (spice === 5) assert.equal(n, 1, card.seed)
    }
  })
  it('an armed vehicle with four parts or more has at least one extra gun, and nearly every unit has parts that work together', () => {
    for (const { card, build, parts } of units) if (card.parts.class === 'vehicle' && card.parts.armament.primary && parts >= 4) assert.ok(build.parts.some(p => p.kind === 'gun'), card.seed)
    assert.ok(units.filter(u => u.build.links.length >= 3).length > units.length * 0.9)
  })
  it('the same request gives the same unit, and the card itself stays as it was rolled', () => {
    for (const { card, build, parts, spice } of units.slice(0, 12)) {
      const before = JSON.stringify(card)
      assert.deepEqual(fitOut(data, shop, card, { parts }), build)
      assert.equal(JSON.stringify(card), before)
      const i = Number(card.seed.match(/^shop-(\d+)/)[1]), again = forge(data, shop, { seed: `shop-${i}`, spice, inputs: { class: CLASSES[i % 6] } }, { parts })
      assert.deepEqual(again.build, build)
    }
  })
})

describe('keep, swap and more parts', () => {
  const some = units.filter(u => u.parts >= 4).slice(0, 20)
  it('a swapped place gets a part it has not had, and the others stay', () => {
    for (const { card, build, parts } of some) for (const old of build.parts.filter(p => p.kind === 'fitting').slice(0, 2)) {
      const keep = keepAll(build)
      delete keep[old.at]
      const next = fitOut(data, shop, card, { parts, keep, swap: { [old.at]: [old.id] } })
      assert.notEqual(next.parts.find(p => p.at === old.at)?.id, old.id)
      for (const p of build.parts) if (p.at !== old.at) assert.equal(next.parts.find(x => x.at === p.at)?.id, p.id, `${card.seed}: ${p.at} changed with ${old.at}`)
    }
  })
  it('more parts are added to the ones that are there', () => {
    for (const { card, build, parts } of some.filter(u => u.parts < 7)) {
      const next = fitOut(data, shop, card, { parts: parts + 1, keep: keepAll(build) })
      for (const p of build.parts) assert.ok(next.parts.some(x => x.at === p.at && x.id === p.id), `${card.seed}: lost ${p.id}`)
      assert.equal(next.parts.length, build.parts.length + 1)
    }
  })
})

describe('fill', () => {
  it('puts the pieces in and picks the verb', () => {
    const one = { say: 'the mortar', many: false }, many = { say: 'the lamps', many: true }
    assert.equal(fill('{A} {a:finds|find} them, and {b} {b:hits|hit}.', many, one), 'The lamps find them, and the mortar hits.')
  })
})
