// The workbench of the app's Forge (src/app/bench.ts): what each button does to the unit.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { checkCard, loadCheckData } from '../scripts/check-cards.mjs'
import { generatorFile } from '../scripts/lib/app-data.mjs'
import { emptyMix, extraGuns, fitted, keepLock, keepPart, letGo, loadUnit, mixOf, newBench, ownId, refit, rollUnit, ruledOut, setGuns, setHand, setParts, setSelf, strip, surpriseMix, swapOwn, takeChoice, toggleMix, undo } from '../src/app/bench.ts'
import { cardFrom } from '../src/app/board.ts'
import { appData, choicesOf } from '../src/app/data.ts'
import { optionsAt, placesOf } from '../src/core/workshop.ts'

const app = appData(generatorFile()), rules = loadCheckData()
const start = (seed, picks = {}) => rollUnit(app, newBench(app, picks), seed)
let n = 0
const seeds = () => `new-${n++}`
const ids = b => b.now.build.parts.map(p => `${p.at}:${p.id}`)
/** A few units of each class, and what happens to them. */
const some = [...Array(18).keys()].map(i => start(`bench-${i}`, { class: ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone'][i % 6], parts: 2 + (i % 6) }))
const good = b => assert.deepEqual(checkCard(cardFrom(b.now), rules), [], b.now.card.text.name)

describe('rolling', () => {
  it('gives the same unit on the same seed and choices, and another one on another seed', () => {
    assert.deepEqual(start('same').now, start('same').now)
    assert.notDeepEqual(start('same').now.card.id, start('other').now.card.id)
  })
  it('follows the choices', () => {
    const b = start('ask', { flavour: 'empire', tier: 't2', class: 'walker', parts: 4, guns: 2, self: 1 })
    const { parts } = b.now.card
    assert.deepEqual([parts.flavour, parts.tier, parts.class], ['empire', 't2', 'walker'])
    assert.equal(fitted(b.now.build).length, 4)
    assert.equal(extraGuns(b.now.build).length, 2)
    assert.equal(extraGuns(b.now.build).filter(p => !p.hand).length, 1)
  })
  it('keeps what is kept, and goes back to the unit before', () => {
    for (const b of some) {
      const at = b.now.build.parts.find(p => p.at !== 'action')?.at
      if (!at) continue
      const held = keepPart(keepLock(b, 'signature'), at), next = rollUnit(app, held, seeds())
      if (next.said) continue
      assert.equal(ownId('signature', next.now.card), ownId('signature', b.now.card))
      assert.equal(next.now.build.parts.find(p => p.at === at)?.id, b.now.build.parts.find(p => p.at === at).id)
      assert.equal(next.now.card.parts.class, b.now.card.parts.class)
      assert.deepEqual(undo(next).now, b.now)
      assert.deepEqual([letGo(next).kept, letGo(next).locked], [[], []])
    }
  })
  it('keeps the way of firing of a kept main gun, also after going back', () => {
    const gun = b => [b.now.card.parts.armament.primary?.family, b.now.build.parts.find(p => p.at === 'action')?.id]
    let done = 0
    for (let i = 0; i < 6; i++) {
      const b = rollUnit(app, keepLock(start(`fires-${i}`), 'primary'), `fires-${i}-a`), r = rollUnit(app, undo(b), `fires-${i}-b`)
      if (b.said || r.said) continue
      done++
      assert.deepEqual(gun(r), gun(b))
    }
    assert.ok(done > 3)
  })
  it('says why when the choices do not fit, in plain words, and the unit stays', () => {
    const b = start('stay'), no = rollUnit(app, { ...b, picks: { ...b.picks, leader: true, tier: 't1' } }, 'x')
    assert.match(no.said, /leader starts at tier 2/)
    assert.equal(no.now, b.now)
    const wrong = rollUnit(app, { ...b, picks: { ...b.picks, mix: [{ text: 'Nobody', gives: '' }, { text: '', gives: '' }, { text: '', gives: '' }] } }, 'x')
    assert.match(wrong.said, /There is no "Nobody"/)
    assert.ok(!/\([A-Z]+\d*\)|[a-z]-[a-z]+:/.test(no.said))
  })
  it('a team leader has the leader\'s signature', () => {
    const b = start('lead', { leader: true })
    assert.equal(b.said, '')
    assert.equal(b.now.card.parts.signature.pattern, 'lose-match-on-death')
    good(b)
  })
})

describe('changing a unit by hand', () => {
  it('swaps a part, goes through all of a place before one comes back, and takes it off', () => {
    for (const b of some.slice(0, 8)) {
      const at = fitted(b.now.build)[0].at, all = optionsAt(app.shop, b.now.card, b.now.build, at)
      let next = b
      const met = new Set()
      for (let i = 0; i < 6; i++) { next = refit(app, next, at); const p = next.now.build.parts.find(x => x.at === at); assert.ok(p, `${b.now.card.text.name}: ${at} became empty`); met.add(p.id) }
      assert.ok(met.size >= Math.min(5, new Set(all.map(o => o.id)).size - 1), `${at}: ${[...met]}`)
      assert.deepEqual(ids(next).filter(x => !x.startsWith(`${at}:`)), ids(b).filter(x => !x.startsWith(`${at}:`)))
      const off = refit(app, next, at, null)
      assert.ok(!off.now.build.parts.some(p => p.at === at))
      assert.equal(off.picks.parts, fitted(off.now.build).length)
      good(next); good(off)
    }
  })
  it('the only part for a place takes its next weapon, fired by who fired the last', () => {
    // The first unit with a gun beside the main one: that place has one part, with several weapons.
    const first = [...Array(40).keys()].map(i => start(`probe-${i}`, { class: 'hover', parts: 5 })).find(b => b.now.build.parts.some(p => p.at === 'coax'))
    assert.equal(new Set(optionsAt(app.shop, first.now.card, first.now.build, 'coax').map(o => o.id)).size, 1)
    const mine = setHand(app, first, 'coax', true)
    const was = mine.now.build.parts.find(p => p.at === 'coax'), now = refit(app, mine, 'coax').now.build.parts.find(p => p.at === 'coax')
    assert.deepEqual([was.hand, now.id, now.family === was.family, !!now.hand], [true, was.id, false, true])
  })
  it('goes on giving another part after a full round of a place', () => {
    let b = start('probe-0', { class: 'infantry', parts: 2 })
    const at = 'sides', part = () => b.now.build.parts.find(p => p.at === at)?.id
    for (let i = 0; i < 20; i++) { const was = part(); b = refit(app, b, at); assert.notEqual(part(), was, `swap ${i}`) }
  })
  it('puts a picked part on its place', () => {
    for (const b of some) for (const at of placesOf(app.shop, b.now.card).slice(0, 4)) {
      const o = optionsAt(app.shop, b.now.card, b.now.build, at)[0]
      if (o) assert.equal(refit(app, b, at, o).now.build.parts.find(p => p.at === at)?.id, o.id)
    }
  })
  it('has the number of parts and guns that is asked for', () => {
    for (const b of some.slice(0, 10)) {
      for (const k of [0, 3, 6]) { const x = setParts(app, b, k); assert.ok(fitted(x.now.build).length <= Math.max(k, 0)); assert.equal(x.past, b.past) }
      const g = setGuns(app, b, 2)
      if (!g.said) assert.equal(extraGuns(g.now.build).length, 2)
      assert.equal(extraGuns(setGuns(app, b, 0).now.build).length, 0)
    }
  })
  it('knows who fires a gun', () => {
    const b = some.map(x => setGuns(app, x, 3)).find(x => extraGuns(x.now.build).length === 3)
    const one = setSelf(app, b, 1)
    assert.deepEqual(extraGuns(one.now.build).map(p => !!p.hand), [false, true, true])
    const at = extraGuns(one.now.build)[0].at, mine = setHand(app, one, at, true)
    assert.ok(mine.now.build.parts.find(p => p.at === at).hand)
    assert.equal(mine.picks.self, 0)
    assert.deepEqual(ids(mine), ids(one))
  })
  it('strips a unit bare except for what is kept, and fits a part of the first rank', () => {
    for (const b of some) {
      const keep = fitted(b.now.build)[0].at, bare = strip(app, keepPart(b, keep))
      assert.deepEqual(bare.now.build.parts.map(p => p.at).filter(at => at !== 'action'), [keep])
      const x = b.now.build.choice[0]
      if (x) assert.ok(takeChoice(app, b, 0).now.build.parts.some(p => p.id === x.id))
    }
  })
  it('swaps the main gun or the signature and leaves the rest', () => {
    let done = 0
    for (const b of some.slice(0, 6)) for (const at of ['primary', 'signature']) {
      const next = swapOwn(app, b, at, seeds)
      if (next.said) continue
      done++
      assert.notEqual(ownId(at, next.now.card), ownId(at, b.now.card))
      assert.equal(next.now.card.text.name, b.now.card.text.name)
      assert.deepEqual(ids(next).filter(x => !x.startsWith('action')), ids(b).filter(x => !x.startsWith('action')))
      good(next)
    }
    assert.ok(done > 6)
  })
  it('a unit from the board becomes a unit of its own with the first change', () => {
    const b = loadUnit(some[0], { ...some[1].now, home: 'card-1' })
    assert.equal(b.now.home, 'card-1')
    assert.equal(refit(app, b, fitted(b.now.build)[0].at).now.home, undefined)
    assert.equal(setParts(app, b, 1).now.home, undefined)
    assert.equal(strip(app, b).now.home, undefined)
  })
})

describe('the choices', () => {
  it('give a unit for every class and role, or are greyed out', () => {
    const all = list => choicesOf(app, list).map(o => o.id), tiers = all('tiers'), sides = all('faction-flavours'), out = []
    let i = 0
    for (const c of all('classes')) for (const role of all('roles')) {
      const { picks } = newBench(app, { class: c, role, tier: tiers[i % 3], flavour: sides[Math.floor(i / 3) % 3] })
      const b = rollUnit(app, newBench(app, picks), `every-${i++}`), no = ruledOut(app, picks, 'role', role)
      assert.equal(no, ruledOut(app, picks, 'class', c))
      assert.equal(!b.now, no, `${c}, ${role}: ${b.said}`)
      if (no) out.push(`${c} ${role}`)
    }
    assert.deepEqual(out, ['infantry transport', 'drone transport'])
  })
  it('grey out a leader at tier 1, both ways', () => {
    const at = picks => newBench(app, picks).picks
    assert.ok(ruledOut(app, at({ leader: true }), 'tier', 't1') && ruledOut(app, at({ tier: 't1' }), 'leader', 'on'))
    assert.ok(!ruledOut(app, at({ leader: true }), 'tier', 't2') && !ruledOut(app, at({}), 'leader', 'on') && !ruledOut(app, at({ leader: true, tier: 't1' }), 'class', 'infantry'))
  })
})

describe('the remix', () => {
  it('takes a thing in and out, and has room for three', () => {
    let b = newBench(app)
    const refs = app.things.slice(0, 4).map(t => t.ref)
    for (const r of refs.slice(0, 3)) b = toggleMix(app, b, r)
    assert.deepEqual(mixOf(app, b.picks), refs.slice(0, 3))
    assert.equal(toggleMix(app, b, refs[3]), false)
    assert.deepEqual(mixOf(app, toggleMix(app, b, refs[1]).picks), [refs[0], refs[2]])
    assert.deepEqual(mixOf(app, emptyMix(b).picks), [])
  })
  it('mixes units and abilities into one unit', () => {
    let b = newBench(app), done = 0
    b = toggleMix(app, toggleMix(app, b, 'unit:generals.china.overlord'), 'pattern:become-invulnerable')
    const r = rollUnit(app, b, 'mix')
    assert.equal(r.said, '')
    assert.deepEqual(r.now.card.inspiration.remix_of, ['unit:generals.china.overlord', 'pattern:become-invulnerable'])
    good(r)
    let seed = 7
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 12; i++) { const s = rollUnit(app, surpriseMix(app, newBench(app), chance), `s${i}`); if (s.now) done++; else assert.match(s.said, /do not mix|hardly ever|do not fit/) }
    assert.ok(done >= 4, `${done} of 12 surprises became a unit`)
  })
})
