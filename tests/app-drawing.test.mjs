// The app's drawings (src/app/drawing): every unit can be drawn and driven on the test range. There is no browser here, so
// a stand-in for the canvas notes what is drawn, and the test looks for numbers that are none.
import assert from 'node:assert/strict'
import { before, describe, it } from 'node:test'
import { generatorFile } from '../scripts/lib/app-data.mjs'
import { newBench, rollUnit } from '../src/app/bench.ts'
import { appData } from '../src/app/data.ts'
import { drawPart, drawUnit, PAINT, unitOf } from '../src/app/drawing/draw.ts'
import { makeRange } from '../src/app/drawing/range.ts'
import { partsOf } from '../src/core/render-card.ts'

const app = appData(generatorFile())
const CLASSES = ['infantry', 'vehicle', 'walker', 'hover', 'aircraft', 'drone'], SIDES = ['soviet', 'allied', 'empire']

/** A canvas that counts what is drawn on it and remembers a wrong number. */
function fakeCanvas() {
  const seen = { calls: 0, wrong: '' }
  const own = { globalAlpha: 1, lineWidth: 1, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, transformPoint: p => p }) }
  const g = new Proxy(own, {
    get: (_, k) => own[k] ?? ((...args) => {
      seen.calls++
      if (args.some(x => typeof x === 'number' && !Number.isFinite(x))) seen.wrong ||= `${String(k)}(${args})`
      return { addColorStop() {} }
    }),
    set: (_, k, v) => { if (typeof v === 'number' && !Number.isFinite(v)) seen.wrong ||= `${String(k)} = ${v}`; own[k] = v; return true },
  })
  return { seen, g, width: 580, height: 256, style: {}, getContext: () => g, addEventListener() {}, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 900, height: 600 }) }
}

const units = [...Array(90).keys()].map(i => rollUnit(app, newBench(app, { class: CLASSES[i % 6], flavour: SIDES[i % 3], parts: i % 9, spice: 1 + (i % 5) }), `draw-${i}`).now).filter(Boolean)
const drawn = u => unitOf(u.card, u.build, app.shop.words)

describe('the drawings', () => {
  it('every unit and every part of it can be drawn', () => {
    assert.ok(units.length > 80)
    for (const u of units) {
      const c = fakeCanvas(), d = drawn(u)
      for (const o of [{ t: 0 }, { t: 1.3, aim: .4, moving: true }, { t: 9, aim: -2 }]) drawUnit(c.g, d, o)
      for (const p of u.build.parts) drawPart(c, d, p.at)
      assert.equal(c.seen.wrong, '', u.card.text.name)
      assert.ok(c.seen.calls > 60, `${u.card.text.name}: ${c.seen.calls} calls`)
    }
  })
  it('there is paint for every side', () => {
    for (const s of app.gen.vocab['faction-flavours'].terms) assert.ok(PAINT[s.id], s.id)
  })
})

describe('the test range', () => {
  before(() => {
    Object.assign(globalThis, { document: { createElement: fakeCanvas, addEventListener() {} }, devicePixelRatio: 1, matchMedia: () => ({ matches: true }), requestAnimationFrame: () => 0, cancelAnimationFrame() {} })
    globalThis.addEventListener ??= () => {}
    globalThis.ResizeObserver ??= class { observe() {} }
    globalThis.IntersectionObserver ??= class { observe() {} }
  })
  it('a unit drives, shoots and uses its signature there', () => {
    const c = fakeCanvas(), range = makeRange(c)
    for (const u of units.slice(0, 48)) {
      const { primary, secondary } = partsOf(u.card).armament, way = u.build.parts.find(p => p.at === 'action')
      range.set(drawn(u), { main: primary?.family, second: secondary?.family, fire: way?.fire, action: way?.id, reach: primary?.range, reach2: secondary?.range, signature: 'area', signatureName: u.card.text.signature.name, slower: u.build.cost.speed })
      range.step(240)
      range.sig()
      range.step(120)
      assert.equal(c.seen.wrong, '', u.card.text.name)
    }
    assert.ok(c.seen.calls > 10_000)
  })
})
