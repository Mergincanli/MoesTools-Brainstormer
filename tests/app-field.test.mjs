// The test range in 3D (src/app/field) and the way units move on it. There is no graphics card here, so nothing is painted:
// these tests look at where the pieces are.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { before, describe, it } from 'node:test'
import { Group, Vector3 } from 'three'
import { makeRange } from '../src/app/drawing/range.ts'
import { Actor, STEP } from '../src/app/field/actor.ts'
import { Field } from '../src/app/field/field.ts'
import { LOOKS, lookOf } from '../src/app/field/shots.ts'
import { Sparks } from '../src/app/field/sparks.ts'
import { Volley } from '../src/app/field/volley.ts'
import { lands } from '../src/app/kit/lands.js'

const SIDES = ['soviet', 'allied', 'empire']
const FAMILIES = Object.keys(JSON.parse(fs.readFileSync(new URL('../data/workshop/words.json', import.meta.url), 'utf8')).families)
/** Everything that walks: its class, its body and what it stands on. */
const WALKERS = [
  ['infantry', 'humanoid', 'foot'], ['infantry', 'power-suit', 'foot'], ['infantry', 'beast', 'foot'],
  ['walker', 'hull-turret', 'legs-biped'], ['walker', 'humanoid', 'legs-biped'], ['walker', 'hull-turret', 'legs-multi'], ['walker', 'dome', 'legs-multi'], ['walker', 'beast', 'legs-multi'],
]
const unit = (side, [cls, plan, base], more = {}) => ({ side, cls, plan, base, size: 'medium', main: 'cannon', second: null, twist: null, parts: [], ...more })
/** Walks or drives along a way: way(t) gives the direction and the speed in steps a second. after: looks at it in every picture. */
function travel(u, seconds, way, after) {
  const a = new Actor(u, new Group()), dt = 1 / 60, d = { x: 0, y: 0, a: 0, aim: 0, vx: 0, vy: 0 }
  a.place(d)
  for (let t = 0; t < seconds; t += dt) {
    const { dir, fast } = way(t)
    Object.assign(d, { a: dir, aim: dir, vx: Math.cos(dir) * fast, vy: Math.sin(dir) * fast })
    d.x += d.vx * dt
    d.y += d.vy * dt
    a.step(d, dt, t)
    after(a, t, fast / STEP * dt)
  }
  a.dispose()
}

describe('how units move', () => {
  it('feet that stand on the ground do not slide', () => {
    for (const side of SIDES) for (const kind of WALKERS) {
      const name = `${side} ${kind.join(' ')}`, tracks = []
      travel(unit(side, kind), 4, () => ({ dir: .4, fast: 90 }), (a, t, went) => {
        const { soles } = a.rig
        assert.ok(soles?.length >= 2, `${name}: it has no feet`)
        if (t < 1) return
        soles.forEach((s, i) => (tracks[i] ??= []).push({ at: s.getWorldPosition(new Vector3()), went }))
      })
      for (const all of tracks) {
        const low = Math.min(...all.map(p => p.at.y)), slid = []
        for (let i = 1; i < all.length; i++) if (all[i].at.y < low + .02 && all[i - 1].at.y < low + .02) slid.push(Math.hypot(all[i].at.x - all[i - 1].at.x, all[i].at.z - all[i - 1].at.z) / all[i].went)
        assert.ok(slid.length > 20, `${name}: a foot is never on the ground`)
        assert.ok(slid.reduce((n, x) => n + x, 0) / slid.length < .05, `${name}: its feet slide`)
      }
    }
  })
  it('nothing goes into the ground: driving, braking, turning and firing', () => {
    for (const side of SIDES) for (const kind of [...WALKERS, ['vehicle', 'hull-turret', 'tracks'], ['vehicle', 'open-mount', 'wheels'], ['hover', 'hull-turret', 'hover'], ['aircraft', 'jet', 'jet'], ['aircraft', 'rotorcraft', 'rotor'], ['drone', 'dome', 'jetpack']]) {
      let low = 9, i = 0
      travel(unit(side, kind), 5, t => ({ dir: t < 1.5 ? 0 : (t - 1.5) * 1.6, fast: t % 2 < 1.4 ? 110 : 0 }), a => { if (i++ % 8 === 0) low = Math.min(low, a.rig.box(true).min.y) })
      assert.ok(low > -.4, `${side} ${kind.join(' ')}: ${low.toFixed(2)} under the ground`)
    }
  })
  it('a wreck comes to rest on the ground and can be mended', () => {
    const scene = new Group(), a = new Actor(unit('soviet', ['vehicle', 'hull-turret', 'tracks']), scene), d = { x: 0, y: 0, a: 0, aim: 0, vx: 0, vy: 0 }
    a.place(d)
    a.step(d, .1, 0)
    a.smash(new Vector3(-9, 0, 0), scene)
    assert.ok(a.broken && scene.children.length > 2)
    for (let i = 0; i < 90; i++) a.step(d, 1 / 60, i / 60)
    for (const g of scene.children) for (const v of g.position.toArray()) assert.ok(Number.isFinite(v) && Math.abs(v) < 60)
    a.place(d)
    assert.ok(!a.broken && scene.children.length === 1)
  })
})

describe('the test range in 3D', () => {
  before(() => {
    globalThis.requestAnimationFrame = () => 0
    globalThis.cancelAnimationFrame = () => {}
    globalThis.devicePixelRatio = 1
    globalThis.matchMedia = () => ({ matches: false })
    globalThis.ResizeObserver = globalThis.IntersectionObserver = class { observe() {} disconnect() {} }
  })
  /** Instead of the drawing surface: it counts the pictures, and looks for numbers that are none in what flies. */
  const ink = () => ({ canvas: { style: {} }, around: new Vector3(), reach: 0, shown: 0, most: 0, size() {}, draw(scene) {
    if (this.shown++ % 5) return
    scene.traverse(m => {
      if (!m.isInstancedMesh || !m.count) return
      this.most = Math.max(this.most, m.count)
      assert.ok(m.instanceMatrix.array.subarray(0, m.count * 16).every(Number.isFinite))
    })
  } })
  const canvas = () => {
    const g = new Proxy({ getTransform: () => ({}) }, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {}, width: 9 })), set: (o, k, v) => { o[k] = v; return true } })
    return { width: 900, height: 600, clientWidth: 900, clientHeight: 600, style: {}, getContext: () => g, addEventListener() {}, removeEventListener() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 900, height: 600 }) }
  }

  it('has a look of its own for every weapon family, and a place for every side', () => {
    assert.deepEqual(FAMILIES.filter(f => !LOOKS[f]), [])
    assert.equal(new Set(FAMILIES.map(lookOf)).size, FAMILIES.length)
    for (const s of SIDES) assert.ok(lands[s], s)
  })
  it('plays a fight with every weapon family', () => {
    for (const [i, fam] of FAMILIES.entries()) {
      const pen = ink(), field = new Field(pen), range = makeRange(canvas(), field)
      range.set(unit(SIDES[i % 3], i % 2 ? ['walker', 'hull-turret', 'legs-biped'] : ['vehicle', 'hull-turret', 'tracks']), { main: fam, fire: 'single', reach: 'medium', signature: undefined, signatureName: 'Q' })
      range.stop()
      range.pose({ x: 1120, y: 780, a: 0, far: 200, still: false, low: false })
      range.trigger(true)
      for (let k = 0; k < 90; k++) range.step(1, 1 / 30)
      assert.ok(pen.shown >= 90 && pen.most > 0, fam)
      field.dispose()
    }
  })
  it('fires every weapon family once from the table, and then everything is still again', () => {
    for (const fam of FAMILIES) for (const way of ['single', 'burst', 'stream', 'arc', 'cone', 'ring', 'melee', 'guided']) {
      const volley = new Volley(new Sparks())
      volley.fire(fam, way, () => ({ from: [new Vector3(0, 2, 3)], to: new Vector3(0, 0, 1) }))
      let n = 0
      while (volley.busy && n++ < 600) volley.step(1 / 60)
      assert.ok(n > 2 && n < 600, `${fam} ${way}: ${n} pictures`)
    }
  })
})
