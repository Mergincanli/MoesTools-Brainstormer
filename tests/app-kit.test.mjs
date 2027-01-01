// The 3D drawings of the app (src/app/kit): everything that the workshop can put on a unit has a drawing, and every unit
// can be built from them. Nothing is painted here: that needs a browser.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { PerspectiveCamera } from 'three'
import { generatorFile, libraryFile, realismFile } from '../scripts/lib/app-data.mjs'
import { newBench, rollUnit } from '../src/app/bench.ts'
import { appData } from '../src/app/data.ts'
import { aim, EDGE, frameOf } from '../src/app/drawing/aim.ts'
import { unitOf } from '../src/app/drawing/draw.ts'
import { build } from '../src/app/drawing/model.ts'
import { shapeOf } from '../src/app/drawing/picture.ts'
import { bodies, parts, weapons } from '../src/app/kit/unit.js'
import { Kit, SLOTS } from '../src/app/kit/shape.js'
import { loop } from '../src/app/kit/rig.js'
import { fetchModels, models } from '../src/app/kit/units/index.js'
import { modelOf } from '../src/app/realism.ts'
import { nameOf } from '../src/app/studio.ts'

const app = appData(generatorFile()), read = name => JSON.parse(fs.readFileSync(new URL(`../data/workshop/${name}.json`, import.meta.url), 'utf8'))
const CLASSES = ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone'], SIDES = ['soviet', 'allied', 'empire']
/** Every value of the key draw in some data. */
const drawings = x => (x && typeof x === 'object' ? [...(typeof x.draw === 'string' ? [x.draw] : []), ...Object.values(x).flatMap(drawings)] : [])
/** Is there a body for it on this side? */
const hasBody = (side, plan) => `${side} ${plan}` in bodies || plan in bodies

/** Builds a unit and looks at how big it is. look: what else to do with it, before it moves. */
function check(u, name, look) {
  const rig = build(u), b = rig.box(true)
  look?.(rig.group)
  rig.pose({ t: 1.3, aim: .7, roll: 2, moving: 1, kick: 1, apart: .5 })
  for (const v of [...b.min.toArray(), ...b.max.toArray()]) assert.ok(Number.isFinite(v), `${name}: its size is not a number`)
  assert.ok(b.max.y > .8 && b.max.y < 40 && b.max.z - b.min.z > .6 && b.max.z - b.min.z < 60, `${name}: ${b.max.y} high, ${b.max.z - b.min.z} long`)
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
  it('builds a picture for every real unit of the library, from its own model where it has one, and cuts nothing off', async () => {
    await fetchModels()
    const cam = new PerspectiveCamera(20, 1, 1, 400)
    for (const u of libraryFile().units) check(shapeOf(u, app.shop.words), u.name, group => {
      aim(cam, group, 'unit')
      const { min, max } = frameOf(group, cam)
      assert.ok(Math.max(-min.x, -min.y, max.x, max.y) < EDGE + 1e-6, `${u.id}: the edge of its small picture cuts it`)
      assert.ok(Math.max(max.x - min.x, max.y - min.y) > 1.2, `${u.id}: it is small in its picture`)
    })
  })
  it('lays a track around the outside of its wheels, right way up, and lets it run backwards on the ground', () => {
    // [z, y, r]: the last road wheel, the driving wheel behind it, the wheel in front, the first road wheel
    const path = loop([[-3.6, .9, .8], [-5, 1.5, .8], [5, 1.6, .8], [3.6, .9, .8]]), at = Array.from({ length: 200 }, (_, i) => path.at(i / 200))
    const low = at.filter(([y]) => y < .2), high = at.filter(([y]) => y > 2.2)
    assert.ok(low.length > 40 && high.length > 60, 'a long run on the ground and one over the wheels')
    assert.ok(at.every(([y, z]) => y > .09 && y < 2.41 && Math.abs(z) < 5.81), 'nothing hangs out')
    assert.ok(low.every(([, , t]) => Math.sin(t) < -.9) && high.every(([, , t]) => Math.sin(t) > .8), 'the outside of a link looks away from the wheels')
    assert.ok(path.at(.95)[0] < .2 && path.at(.96)[1] < path.at(.95)[1], 'on the ground it runs to the back')
  })
  it('has models only for units of the library and real things, each in its own ten colours', async () => {
    await fetchModels()
    const ids = new Set([...libraryFile().units.map(u => u.id), ...realismFile().families.flatMap(f => f.variants.map(v => modelOf(f, v)))])
    assert.deepEqual(Object.keys(models).filter(id => !ids.has(id)), [])
    for (const [id, { paint }] of Object.entries(models)) assert.deepEqual(SLOTS.filter(s => !/^#[0-9a-f]{6}$/.test(paint[s])), [], id)
  })
  it('keeps the small pictures of two units with their own models apart', () => {
    const of = id => nameOf({ of: shapeOf(libraryFile().units.find(u => u.id === id), app.shop.words) })
    assert.notEqual(of('sc2.protoss.void-ray'), of('sc2.protoss.oracle'))
    assert.notEqual(of('sc2.protoss.phoenix'), of('sc2.protoss.oracle'))
  })
})
