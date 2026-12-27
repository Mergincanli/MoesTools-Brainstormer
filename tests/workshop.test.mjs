// The parts workshop (docs/workshop-rules.md): its data, and the units it builds on rolled cards.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { checkCard, loadCheckData } from '../scripts/check-cards.mjs'
import { loadGeneratorData, loadWorkshopData } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { nameProblem, realNameInLine } from '../src/core/names.ts'
import { fill, fitOut, forge, optionsAt, placesOf, withBuild, wrongWords } from '../src/core/workshop.ts'

const data = loadGeneratorData()
const shop = loadWorkshopData()
const ids = list => data.vocab[list].terms.map(t => t.id)
const { fittings, guns, actions, twists } = shop.parts
const CLASSES = ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone']
const asKept = p => ({ id: p.id, ...(p.family ? { family: p.family } : {}), ...(p.kind === 'gun' ? { hand: p.hand === true } : {}) })
const keepAll = b => ({ twist: null, ...Object.fromEntries(b.parts.map(p => [p.at, asKept(p)])) })
/** Every sentence a build shows. */
const lines = b => [b.pitch, ...b.links.map(l => l.text), ...b.fight.map(f => f.text), ...b.holes, ...[...b.parts, ...b.choice].flatMap(p => [`${p.name}.`, p.does, p.drawback])]

const units = []
for (let i = 0; i < 90; i++) {
  const parts = 2 + (i % 7), spice = 1 + (i % 5), r = forge(data, shop, { seed: `shop-${i}`, spice, inputs: { class: CLASSES[i % 6] } }, { parts, fit: 'best' })
  if (r.ok) units.push({ parts, spice, ...r })
}

describe('the workshop\'s data', () => {
  it('every id is there once, and every part has a name, what it does and its drawback', () => {
    const all = [...fittings, ...guns, ...actions, ...twists]
    assert.equal(new Set(all.map(x => x.id)).size, all.length)
    for (const x of all) for (const k of ['name', 'does', 'drawback']) assert.ok(x[k]?.length > 2, `${x.id} has no ${k}`)
    for (const x of [...fittings, ...guns, ...twists]) assert.ok(x.cost.price >= 0 && x.cost.price <= 20 && x.cost.speed >= 0 && x.cost.speed <= 10, `${x.id}: cost`)
    for (const x of guns) assert.ok(x.hand.does.length > 10 && x.hand.drawback.length > 5, `${x.id}: says nothing for a player who fires it`)
  })
  it('classes, places, weapon families and patterns are the word lists\' own', () => {
    for (const x of [...fittings, ...guns, ...twists]) for (const c of x.classes) assert.ok(CLASSES.includes(c), `${x.id}: class ${c}`)
    for (const x of [...fittings, ...guns]) for (const c of x.classes) assert.ok(shop.words.slots[c][x.slot], `${x.id}: ${c} has no place ${x.slot}`)
    for (const x of [...guns, ...actions]) for (const f of x.families) assert.ok(ids('weapon-families').includes(f), `${x.id}: family ${f}`)
    for (const x of [...fittings, ...guns, ...twists]) {
      for (const b of x.fit?.base ?? []) assert.ok(ids('mobility').includes(b), `${x.id}: base ${b}`)
      for (const b of [...(x.fit?.plan ?? []), ...(x.fit?.not ?? [])]) assert.ok(ids('bodies').includes(b), `${x.id}: plan ${b}`)
    }
    const bank = Object.values(data.names).flatMap(s => Object.values(s?.words ?? {})).flat().map(String)
    for (const n of Object.values(shop.words.names).flat()) assert.ok(bank.includes(n), `${n} is no name word`)
    for (const f of [...new Set(guns.flatMap(g => g.families))]) assert.ok(shop.words.families[f], `no words for ${f}`)
    for (const p of data.patterns) assert.ok(shop.words.patterns[p.id], `no tags for the pattern ${p.id}`)
    for (const [id, t] of Object.entries(shop.words.patterns)) for (const v of Object.keys(t.variants ?? {})) assert.ok(data.patterns.find(p => p.id === id)?.variants.some(x => x.id === v), `tags for ${id}: ${v}`)
    for (const [id, variants] of Object.entries(shop.words.helps_team)) {
      const own = data.patterns.find(p => p.id === id)?.variants.map(v => v.id)
      assert.ok(own && (variants === 'all' || (variants.length && variants.every(v => own.includes(v)))), `helps_team: ${id}`)
    }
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
    for (const s of [...all.flatMap(x => [x.does, x.drawback, ...(x.hand ? [x.hand.does, x.hand.drawback] : [])]), ...Object.values(shop.words.holes), ...shop.words.links.map(l => l.text)]) assert.equal(realNameInLine(ix, s), undefined, s)
  })
})

describe('the units the workshop builds', () => {
  it('a unit has the number of parts that was asked for, each on a place of its own that its class has', () => {
    assert.ok(units.length > 80, `only ${units.length} of 90`)
    for (const { card, build, parts } of units) {
      const own = build.parts.filter(p => p.kind === 'gun' || p.kind === 'fitting')
      // An unarmed unit has no place beside the main gun, so it holds seven parts at most (docs/workshop-rules.md). Nor has
      // an infantry beast: it carries no barrel to hang a gun under.
      const places = placesOf(shop, card).filter(at => at !== 'action' && at !== 'twist').length
      const beast = card.parts.class === 'infantry' && card.parts.body.plan === 'beast'
      assert.ok(places >= (card.parts.armament.primary && !beast ? 8 : 7), `${card.seed}: ${places} places`)
      assert.equal(own.length, Math.min(parts, places), card.seed)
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
  it('a unit whose ability helps teammates is not said to do nothing for its team', () => {
    const nothing = shop.words.holes['no-friends'], unlisted = { ...shop, words: { ...shop.words, helps_team: {} } }
    let before = 0
    for (const [pattern, variant] of [['mark-target', 'focus-tag'], ['reveal-area', 'pulse-scan'], ['raise-shield', 'ally-barrier']]) {
      const kind = data.patterns.find(p => p.id === pattern).generator.kinds[0], signature = { pattern, variant, kind, cooldown: 'medium' }
      for (let i = 0; i < 6; i++) {
        const request = { seed: `team-${i}`, spice: 3, inputs: {}, locks: { signature } }, r = forge(data, shop, request, { parts: 1 })
        assert.ok(r.ok, r.reason)
        assert.ok(!r.build.holes.includes(nothing), `${pattern}: ${r.build.holes.join(' ')}`)
        if (forge(data, unlisted, request, { parts: 1 }).build.holes.includes(nothing)) before++
      }
    }
    assert.ok(before > 0, 'without the list some of them do say it')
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
      assert.deepEqual(fitOut(data, shop, card, { parts, fit: 'best' }), build)
      assert.equal(JSON.stringify(card), before)
      const i = Number(card.seed.match(/^shop-(\d+)/)[1]), again = forge(data, shop, { seed: `shop-${i}`, spice, inputs: { class: CLASSES[i % 6] } }, { parts, fit: 'best' })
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

describe('one unit, one request', () => {
  const ask = (u, workshop) => { const i = Number(u.card.seed.match(/^shop-(\d+)/)[1]); return [{ seed: `shop-${i}`, spice: u.spice, inputs: { class: CLASSES[i % 6] } }, workshop] }
  it('the seed on the card gives the same unit again, also when it was not the first card looked at', () => {
    const other = units.filter(u => u.card.seed.includes('~')).slice(0, 10)
    assert.ok(other.length === 10)
    for (const u of other) {
      const [q, w] = ask(u, { parts: u.parts, fit: 'best' }), again = forge(data, shop, { ...q, seed: u.card.seed }, w)
      assert.deepEqual([again.card, again.build, again.looked], [u.card, u.build, 1])
    }
  })
  it('the card\'s id covers the choices in the workshop, and the card without its parts stays as it was', () => {
    const [u] = units, whole = w => withBuild(u.card, u.build, w)
    assert.equal(new Set([u.card, whole({}), whole({ parts: 4 }), whole({ parts: 5 }), whole({ parts: 5, fit: 'best' })].map(c => c.id)).size, 5)
    assert.equal(whole({ parts: 5, fit: 'best' }).id, whole({ fit: 'best', parts: 5, guns: undefined }).id)
    const { build, id, ...rest } = whole({}), { id: old, ...own } = u.card
    assert.deepEqual([rest, build], [own, u.build])
    assert.match(id, /^card-[0-9a-f]{32}$/)
  })
  it('a locked name stays, also when it says something wrong about the unit', () => {
    const r = forge(data, shop, { seed: 'locked-name', spice: 2, inputs: { class: 'vehicle' }, locks: { name: 'Hare', size: 'huge', tier: 't3' } })
    assert.ok(r.ok, r.reason)
    assert.ok(wrongWords(shop, r.card).has('Hare'))
    assert.equal(r.card.text.name, 'Hare')
  })
})

describe('the player\'s choices', () => {
  const some = units.filter((u, i) => i % 5 === 0)
  const gunsOf = b => b.parts.filter(p => p.kind === 'gun')
  it('any number of parts, none included, and any number of extra guns', () => {
    for (const { card } of some) {
      const bare = fitOut(data, shop, card, { parts: 0, keep: { twist: null } })
      assert.equal(bare.parts.filter(p => p.at !== 'action').length, 0, card.seed)
      assert.deepEqual([bare.cost, bare.cost_steps], [{ price: 0, speed: 0 }, 0])
      for (const guns of [0, 1, 2, 3]) assert.equal(gunsOf(fitOut(data, shop, card, { parts: 7, guns })).length, guns, `${card.seed}: ${guns} guns`)
    }
  })
  it('when nobody chooses, the guns follow the number of parts: the table of the rules, no gun more, all by themselves', () => {
    for (const { card } of some) for (const parts of [3, 4, 5, 6, 7, 8]) {
      const build = fitOut(data, shop, card, { parts }), armed = card.parts.armament.primary, from = shop.rules.guns_from[card.parts.class] ?? shop.rules.guns_from.default
      assert.equal(gunsOf(build).length, armed ? from.filter(n => parts >= n).length : 0, `${card.seed}: ${parts} parts`)
      assert.ok(gunsOf(build).every(p => !p.hand))
      if (armed) assert.equal(build.parts.filter(p => p.kind === 'gun' || p.kind === 'fitting').length, parts, `${card.seed}: ${parts} parts`)
    }
  })
  it('a gun picked without its weapon gets one', () => {
    for (const { card } of some.filter(u => ['vehicle', 'hover', 'walker'].includes(u.card.parts.class) && u.card.parts.body.plan !== 'beast')) {
      const p = fitOut(data, shop, card, { keep: { rear: { id: 'rear-turret' } } }).parts.find(x => x.at === 'rear')
      assert.ok(guns.find(g => g.id === 'rear-turret').families.includes(p.family), card.seed)
    }
  })
  it('extra guns shoot by themselves or go along with the fire button, as many of each as was asked for', () => {
    for (const { card } of some) for (const self of [0, 1, 2]) {
      const mine = gunsOf(fitOut(data, shop, card, { parts: 6, guns: 2, self }))
      assert.equal(mine.filter(p => !p.hand).length, self, card.seed)
      for (const p of mine) { const g = guns.find(x => x.id === p.id); assert.equal(p.does, p.hand ? g.hand.does : g.does) }
      const again = fitOut(data, shop, card, { parts: 6, guns: 2, self: 0, keep: { [mine[0].at]: { ...asKept(mine[0]), hand: false } } })
      assert.equal(gunsOf(again).find(p => p.at === mine[0].at).hand, undefined, `${card.seed}: a kept gun changed hands`)
    }
  })
  it('parts that fit best work with more of the others than parts that are picked freely', () => {
    const pairs = (card, b) => b.parts.reduce((n, p) => n + optionsAt(shop, card, b, p.at).find(x => x.id === p.id && x.family === p.family).pairs, 0)
    const links = fit => some.reduce((n, { card }) => n + pairs(card, fitOut(data, shop, card, { parts: 6, fit })), 0)
    const [free, mixed, best] = ['free', 'mixed', 'best'].map(links)
    assert.ok(free < mixed && mixed < best, `${free}, ${mixed}, ${best}`)
  })
  it('a part suits the body: every option of every place can be fitted, and nothing else is', () => {
    for (const { card, build } of some) for (const at of placesOf(shop, card)) {
      const all = optionsAt(shop, card, build, at)
      assert.ok(all.length, `${card.seed}: nothing fits ${at}`)
      for (const x of all.filter((_, i) => i % 9 === 0)) {
        const next = fitOut(data, shop, card, { parts: 8, keep: { ...keepAll(build), [at]: asKept(x) } }).parts.find(p => p.at === at)
        assert.deepEqual([next?.id, next?.family], [x.id, x.family], `${card.seed}: ${at}`)
      }
    }
    for (const { card, build } of units) for (const p of build.parts) {
      const x = [...fittings, ...guns, ...twists].find(y => y.id === p.id), { base } = card.parts.mobility, { plan } = card.parts.body
      if (x?.fit?.base) assert.ok(x.fit.base.includes(base), `${card.seed}: ${p.id} on ${base}`)
      if (x?.fit?.plan) assert.ok(x.fit.plan.includes(plan), `${card.seed}: ${p.id} on ${plan}`)
      assert.ok(!x?.fit?.not?.includes(plan), `${card.seed}: ${p.id} on ${plan}`)
    }
  })
  it('what a unit costs is what its parts cost together', () => {
    for (const { card, build: b } of units) {
      assert.deepEqual(b.cost, { price: b.parts.reduce((n, p) => n + p.cost.price, 0), speed: b.parts.reduce((n, p) => n + p.cost.speed, 0) }, card.seed)
      assert.equal(b.cost_steps, shop.rules.price_steps.filter(n => b.cost.price >= n).length, card.seed)
    }
  })
  it('a name says nothing wrong about its unit, and it is still a name the lists can make', () => {
    const ix = indexOf(data)
    for (const { card } of units) {
      const wrong = wrongWords(shop, card), { name, signature } = card.text
      for (const word of [...name.split(/[ -]/), ...signature.name.split(' ')]) assert.ok(!wrong.has(word), `${card.seed}: ${name}, ${signature.name}`)
      assert.equal(nameProblem(ix, name), undefined, name)
    }
    const check = loadCheckData()
    for (const { card } of units.slice(0, 40)) assert.deepEqual(checkCard(card, check), [], `${card.seed}: ${card.text.name}`)
  })
})

describe('fill', () => {
  it('puts the pieces in and picks the verb', () => {
    const one = { say: 'the mortar', many: false }, many = { say: 'the lamps', many: true }
    assert.equal(fill('{A} {a:finds|find} them, and {b} {b:hits|hit}.', many, one), 'The lamps find them, and the mortar hits.')
  })
})
