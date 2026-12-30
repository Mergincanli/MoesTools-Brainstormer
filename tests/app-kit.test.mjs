// The 3D drawings of the app (src/app/kit): everything that the workshop can put on a unit has a drawing, and every unit
// can be built from them. Nothing is painted here: that needs a browser.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { generatorFile, libraryFile } from '../scripts/lib/app-data.mjs'
import { newBench, rollUnit } from '../src/app/bench.ts'
import { appData } from '../src/app/data.ts'
import { unitOf } from '../src/app/drawing/draw.ts'
import { build } from '../src/app/drawing/model.ts'
import { shapeOf } from '../src/app/drawing/picture.ts'
import { bodies, parts, weapons } from '../src/app/kit/unit.js'
import { Kit, SLOTS } from '../src/app/kit/shape.js'
import { fetchModels, models } from '../src/app/kit/units/index.js'
import { nameOf } from '../src/app/studio.ts'

const app = appData(generatorFile()), read = name => JSON.parse(fs.readFileSync(new URL(`../data/workshop/${name}.json`, import.meta.url), 'utf8'))
const CLASSES = ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone'], SIDES = ['soviet', 'allied', 'empire']
/** Every value of the key draw in some data. */
const drawings = x => (x && typeof x === 'object' ? [...(typeof x.draw === 'string' ? [x.draw] : []), ...Object.values(x).flatMap(drawings)] : [])
/** Is there a body for it on this side? */
const hasBody = (side, plan) => `${side} ${plan}` in bodies || plan in bodies

/** Builds a unit and looks at how big it is. */
function check(u, name) {
  const rig = build(u), b = rig.box(true)
  rig.pose({ t: 1.3, aim: .7, roll: 2, moving: 1, kick: 1, apart: .5 })
  for (const v of [...b.min.toArray(), ...b.max.toArray()]) assert.ok(Number.isFinite(v), `${name}: its size is not a number`)
  assert.ok(b.max.y > .8 && b.max.y < 40 && b.max.z - b.min.z > 1 && b.max.z - b.min.z < 60, `${name}: ${b.max.y} high, ${b.max.z - b.min.z} long`)
  assert.ok(u.plan === 'ship' || b.min.y > -.05, `${name}: it is in the ground`)
  assert.ok(!u.main || rig.main?.mouth?.length || rig.parts.has('main'), `${name}: no gun`)
}

describe('the 3D drawings', () => {
  it('has a drawing for every part and every gun of the workshop', () => {
    // A twist is not a part: it changes how the unit works, and the test range shows it.
    const { fittings, guns, actions } = read('parts')
    assert.deepEqual([...new Set(drawings({ fittings, guns, actions }))].filter(d => !(d in parts)), [])
    assert.deepEqual([...new Set(drawings(read('words').families))].filter(d => !(d in weapons)), [])
  })
  it('tells the ink how thick each shape is, so that small ones get thinner lines', () => {
    const k = new Kit(), thick = () => { const { geo } = k.done()['']; return [...geo.attributes.thick.array] }
    k.box(4, 3, 5); const large = thick().length
    k.at(0, 3, 0, () => k.rod(.2, 6), [0, 0, 0], .5)
    const all = thick()
    assert.ok(all.slice(0, large).every(x => Math.abs(x - 4) < 1e-6), 'a box is as thick as the middle one of its sizes')
    // The rod has 12 sides, so it is .4 wide one way and a little less the other way; half of that, because of the scale.
    assert.ok(all.slice(large).every(x => x > .19 && x < .201), 'a long barrel is as thick as it is wide')
    assert.equal(all.length, k.done()[''].geo.attributes.position.count)
  })
  it('builds units of every class and side', () => {
    let n = 0
    for (let i = 0; i < 72; i++) {
      const u = rollUnit(app, newBench(app, { class: CLASSES[i % 6], flavour: SIDES[Math.floor(i / 6) % 3], parts: i % 9, spice: 1 + (i % 5) }), `kit-${i}`).now
      if (!u) continue
      const d = unitOf(u.card, u.build, app.shop.words)
      assert.ok(hasBody(d.side, d.plan), `${d.side} ${d.plan}`)
      check(d, u.card.text.name)
      n++
    }
    assert.ok(n > 60)
  })
  it('builds a picture for every real unit of the library, from its own model where it has one', async () => {
    await fetchModels()
    for (const u of libraryFile().units) check(shapeOf(u, app.shop.words), u.name)
  })
  it('has models only for units of the library, each in its own ten colours', async () => {
    await fetchModels()
    const ids = new Set(libraryFile().units.map(u => u.id))
    assert.deepEqual(Object.keys(models).filter(id => !ids.has(id)), [])
    for (const [id, { paint }] of Object.entries(models)) assert.deepEqual(SLOTS.filter(s => !/^#[0-9a-f]{6}$/.test(paint[s])), [], id)
  })
  it('keeps the small pictures of two units with their own models apart', () => {
    const of = id => nameOf({ of: shapeOf(libraryFile().units.find(u => u.id === id), app.shop.words) })
    assert.notEqual(of('sc2.protoss.void-ray'), of('sc2.protoss.oracle'))
    assert.notEqual(of('sc2.protoss.phoenix'), of('sc2.protoss.oracle'))
  })
})
