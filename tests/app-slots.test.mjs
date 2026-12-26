// The slots of the Forge: a tile for everything on the unit, and what else could be there.
import assert from 'node:assert/strict'
import test from 'node:test'
import { generatorFile } from '../scripts/lib/app-data.mjs'
import { frameId, keepLock, newBench, rollUnit, swapFrame } from '../src/app/bench.ts'
import { appData } from '../src/app/data.ts'
import { emptySlots, optionsFor, slotsOf, sorted, swapAt, wayOf } from '../src/app/slots.ts'
import { partsOf } from '../src/core/render-card.ts'

const app = appData(generatorFile())
const seeds = (n = 0) => () => `slots-${n++}`
const bench = (seed, picks = {}) => rollUnit(app, newBench(app, picks), seed)
const all = (b, at, o = {}) => [...optionsFor(app, b, at, { newSeed: seeds(), ...o })].filter(Boolean)

test('every part of the unit has a slot, and every free place too', () => {
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const b = bench(seed), slots = slotsOf(app, b), at = slots.map(s => s.at)
    assert.deepEqual(at.slice(0, 2), ['body', 'movement'])
    assert.equal(new Set(at).size, at.length, 'a place shows twice')
    for (const p of b.now.build.parts) assert.ok(p.at === 'action' ? wayOf(b)?.name === p.name : at.includes(p.at), p.at)
    for (const e of emptySlots(app, b)) assert.ok(!at.includes(e.at), e.at)
    for (const s of slots) assert.ok(s.name && s.where && s.text, JSON.stringify(s))
  }
})

test('the options for a place put that part on the unit and nothing else', () => {
  const b = bench('options', { class: 'vehicle', parts: 5 })
  for (const p of b.now.build.parts) {
    const list = all(b, p.at)
    assert.ok(list.length > 2, p.at)
    for (const o of list.slice(0, 6)) {
      const now = o.next.now.build.parts, there = now.find(x => x.at === p.at)
      assert.equal(there.name, o.name)
      assert.notEqual(`${there.id} ${there.family}`, `${p.id} ${p.family}`)
      for (const x of b.now.build.parts) if (x.at !== p.at) assert.equal(now.find(y => y.at === x.at)?.id, x.id)
      assert.equal(o.power, o.next.now.build.power)
    }
  }
})

test('the options are found by a word, and in the order that was asked for', () => {
  const b = bench('options', { class: 'vehicle', parts: 5 }), list = all(b, 'roof')
  const price = sorted(list, { sort: 'price' }).map(o => o.cost.price + o.cost.speed)
  assert.deepEqual(price, price.toSorted((x, y) => x - y))
  const guns = sorted(list, { kind: 'gun' })
  assert.ok(guns.length && guns.every(o => o.next.now.build.parts.find(p => p.at === 'roof').kind === 'gun'))
  const word = list[0].name.split(' ')[0]
  assert.ok(sorted(list, { words: word.toUpperCase() }).some(o => o.name === list[0].name))
  assert.equal(sorted(list, { words: 'no such thing' }).length, 0)
})

test('another body keeps the name, the side, the class, the main gun and the parts that fit', () => {
  const b = keepLock(bench('frame', { class: 'vehicle', parts: 4 }), 'primary'), was = partsOf(b.now.card)
  const n = swapFrame(app, b, 'body', seeds())
  const p = partsOf(n.now.card)
  assert.notEqual(frameId('body', n.now.card), frameId('body', b.now.card))
  assert.equal(n.now.card.text.name, b.now.card.text.name)
  assert.deepEqual([p.flavour, p.class, p.tier, p.armament.primary.family], [was.flavour, was.class, was.tier, was.armament.primary.family])
  assert.deepEqual(n.locked, b.locked)
  assert.equal(n.past.at(-1), b.now)
  assert.deepEqual(n.picks.class, b.picks.class, 'the choices for the next roll stay')
})

test('the dice give another one in every place, or say why not', () => {
  const b = bench('dice', { class: 'walker', parts: 5 })
  for (const s of slotsOf(app, b).filter(x => !x.fixed)) {
    const n = swapAt(app, b, s.at, seeds())
    if (n.now === b.now) { assert.ok(n.said, s.at); continue }
    assert.notEqual(slotsOf(app, n).find(x => x.at === s.at)?.name, undefined, s.at)
    assert.equal(n.past.at(-1), b.now, s.at)
  }
})
