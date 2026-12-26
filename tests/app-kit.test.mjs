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

const app = appData(generatorFile()), read = name => JSON.parse(fs.readFileSync(new URL(`../data/workshop/${name}.json`, import.meta.url), 'utf8'))
const CLASSES = ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone'], SIDES = ['soviet', 'allied', 'empire']
/** Every value of the key draw in some data. */
const drawings = x => (x && typeof x === 'object' ? [...(typeof x.draw === 'string' ? [x.draw] : []), ...Object.values(x).flatMap(drawings)] : [])
/** Is there a body for it on this side? */
const hasBody = (side, plan) => `${side} ${plan}` in bodies || plan in bodies

/** Builds a unit and looks at how big it is. */
function check(u, name) {
  const rig = build(u), b = rig.box()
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
  it('builds a picture for every real unit of the library', () => {
    for (const u of libraryFile().units) check(shapeOf(u, app.shop.words), u.name)
  })
})
