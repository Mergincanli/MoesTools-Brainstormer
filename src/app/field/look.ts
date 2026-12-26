// The page field.html: one moment of the test range, for who draws a place or a shot. In its address:
//   ?side=soviet&fam=cannon&way=single   the side, the family of the main weapon and how it fires
//   &cls=vehicle&plan=hull-turret&base=tracks&size=medium&main=cannon   the unit
//   &at=1.2      seconds after the trigger is pulled that the picture is of (a list, as in .1,.3,.6, makes more, side by side)
//   &x=1120&y=780&a=0   where it stands and points; &far=300 how far away the target is; &zoom=1; &low=1 the lower camera
//   &still=1     no targets, no shots; &drive=1 it drives by itself, and `at` counts from the start
//   After that `frame(seconds)` in the page goes on, one picture a call: for a film.
import type { DrawnUnit } from '../drawing/types.ts'
import { makeRange } from '../drawing/range.ts'
import { Ink } from '../kit/ink.js'
import { Field } from './field.ts'

const q = new URLSearchParams(location.search), get = (k: string, or: string): string => q.get(k) ?? or, num = (k: string, or: number): number => Number(q.get(k) ?? or)
const box = document.getElementById('box')!, over = document.getElementById('range') as HTMLCanvasElement
const times = get('at', '1').split(',').map(Number), n = times.length, wide = Math.ceil(Math.sqrt(n)), high = Math.ceil(n / wide)
const u: DrawnUnit = { side: get('side', 'soviet') as DrawnUnit['side'], cls: get('cls', 'vehicle'), plan: get('plan', 'hull-turret'), base: get('base', 'tracks'), size: get('size', 'medium'), main: get('main', 'cannon'), second: q.get('second'), twist: q.get('twist'), parts: q.get('twist') ? [{ at: 'twist', kind: 'twist', id: q.get('twist')!, draw: '' }] : [] }
const base = document.createElement('canvas')
box.prepend(base)
const field = new Field(new Ink(base)), range = makeRange(over, field)
range.set(u, { main: get('fam', 'cannon'), fire: q.get('way') ?? undefined, second: q.get('fam2') ?? undefined, reach: q.get('reach') ?? 'medium', signature: undefined, signatureName: 'Q' })
range.stop()
field.closer = num('zoom', 1)
if (!q.has('drive')) range.pose({ x: num('x', 1120), y: num('y', 780), a: num('a', 0), far: num('far', 300), still: q.has('still'), low: q.has('low') })
// Every moment is drawn, so that smoke and shots have the past they need; the ones asked for are kept.
const sheet = Object.assign(document.createElement('canvas'), { width: innerWidth, height: innerHeight }), g = sheet.getContext('2d')!, w = innerWidth / wide, h = innerHeight / high
let t = 0
if (!q.has('drive')) for (let i = 0; i < 40; i++) range.step(1, 1 / 30, false)
if (!q.has('still') && !q.has('drive')) range.trigger(true)
times.forEach((to, i) => {
  while (t < to - 1e-6) { const dt = Math.min(1 / 60, to - t); t += dt; range.step(1, dt, t >= to - 1e-6) }
  for (const c of [base, over]) g.drawImage(c, 0, 0, c.width, c.height, i % wide * w, Math.floor(i / wide) * h, w, h)
})
if (n > 1) box.replaceChildren(sheet)
Object.assign(window, { frame: (dt: number) => { range.step(1, dt, true); return [base, over] } })
document.title = 'ready'
