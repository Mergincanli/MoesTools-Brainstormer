// The light trucks of the Canadian Military Pattern: one short nose and cab, made by Ford and by Chevrolet, on the 101-inch chassis, with four kinds of body.
// All numbers are inches from the drawings and photographs, counted from the front axle: x to the left, y from the ground, z forward; K.. and the helpers below turn them into metres.
import { rect } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { begin } from './armour.js'
import { husk } from './de-kubelwagen.js'
import { M, axle, beam, box, brick, leafSpring, painted, panel, pipe, plain, put, real, roll, seam, tire } from './rolling.js'
import { bridgeClass, serial } from './uk-cromwell.js'
import { pressed } from './us-half-track.js'
import { words } from './us-jeep.js'

export const models = {}
const PI = Math.PI, I = .0254
/** Khaki brown with a tan canvas: the trucks of 1st Canadian Division in Sicily and Italy. */
const BROWN = { main: '#77704c', frame: '#3b3930', trim: '#a08d60', panel: '#a5372a', metal: '#86826f', rubber: '#302f2c', glow: '#edba2c', accent: '#f2efe2', ink: '#15140f', glass: '#d6e4dc' }
/** Olive drab, as the trucks of 1944 left the works. */
const OLIVE = { ...BROWN, main: '#6a6643', frame: '#38372e', trim: '#98895f' }
/** The front axle stands this far before the middle of the truck, in metres. */
const FRONT = 58 * I
const R = 17.75 * I, W = 9.6 * I, BACK = -101

// ---------------------------------------------------------------- inches
const P = l => l.map(p => p.map(v => v * I)), both2 = l => [...l, ...l.slice().reverse().map(([x, ...r]) => [-x, ...r])]
const at = (k, x, y, z, fn, turn) => k.at(x * I, y * I, z * I, fn, turn)
const blk = (k, x, y, z, w, h, l, m = 'main', b) => at(k, x, y, z, () => box(k, w * I, h * I, l * I, { m, b: b === undefined ? undefined : b * I }))
const brk = (k, x, y, z, w, h, l, m = 'main') => at(k, x, y, z, () => brick(k, w * I, h * I, l * I, { m }))
const bar = (k, a, b, w, h = w, m = 'main', up) => beam(k, ...P([a, b]), w * I, h * I, { m, up, b: Math.min(w, h) < .7 ? 0 : undefined })
const wire = (k, pts, r, m = 'main', n = 5) => pipe(k, P(pts), r * I, m, n)
const plate = (k, pts, o = {}) => panel(k, P(pts), { ...o, th: (o.th ?? .5) * I })
const line = (k, a, b, n, w = .28, m = 'ink') => seam(k, ...P([a, b]), n, w * I, m)
const spot = (k, p, n, fn, up) => put(k, p.map(v => v * I), n, fn, up)
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 22, ...o }), ly = (k, p, o) => k.lathe(p.map(a => a.map(v => v * I)), { n: 14, ...o })
const around = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }
/** Screws in a row from a to b, n of them, on a face that looks along d. */
const screws = (k, a, b, n, d, r = .42, m = 'main') => k.one(() => { for (let i = 0; i < n; i++) spot(k, a.map((v, j) => lerp(v, b[j], n > 1 ? i / (n - 1) : 0)), d, () => k.lathe([[r * I, 0], [r * .8 * I, r * .6 * I], [0, r * .7 * I]], { n: 5, m })) })
/** Joins a plate and a hole in it to one row of corners. */
const wind = l => l.reduce((n, a, i) => { const c = cross(a, l[(i + 1) % l.length]); return n.map((v, q) => v + c[q]) }, [0, 0, 0])
const holed = (A, H) => { const h = dot(wind(A), wind(H)) > 0 ? [...H].reverse() : H; let b = [Infinity]; A.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(...sub(p, q)); if (d < b[0]) b = [d, i, j] })); return [...A.slice(0, b[1] + 1), ...h.slice(b[2]), ...h.slice(0, b[2] + 1), ...A.slice(b[1])] }

// ---------------------------------------------------------------- wheels and what hangs under the truck
/** The 9.00-16 wheel: a rim of two halves held by eight bolts, eight hub nuts between them. make: 'chevrolet' (front drum with three ribs on its cap), 'c8a' (front a smooth dome) or 'ford' (front with a small domed cap). rear: the flat flange with its eight nuts. spare: without a hub. */
export function cmpWheel(k, r, w, { make = 'chevrolet', rear = false, spare = false } = {}) {
  const h = w / 2, u = r / 17.75, n = 24; tire(k, r, w, { tread: 'bar', rim: .54, n: 19 }); lx(k, [[0, -h * .5], [r * .3, -h * .5], [r * .55, -h * .74]], { m: 'frame', n: 16 })
  lx(k, [[9.6, .55], [9.9, .84], [9.45, .92], [9.0, .74], [8.3, .3], [7.75, .08], [7.4, .02], [5.7, .02], [5.5, .1], [4.2, .12], ...(spare ? [[2.9, .12], [2.85, -.2], [0, -.2]] : [[0, .12]])].map(([a, b]) => [a * u, b * h]), { n, hi: [1] })
  const nut = (q, x, a, s, m) => k.at(x * h, Math.cos(a) * q * u, Math.sin(a) * q * u, () => lx(k, [[s * u, 0], [s * u * .9, s * u * .9], [0, s * u]], { n: 6, m }))
  k.one(() => { around(8, a => nut(6.5, .02, a, .56, 'metal')); around(8, a => nut(5.05, .1, a, .5, 'main'), PI / 8) }); if (spare) return
  const hub = (l, o) => lx(k, l.map(([a, b]) => [a * u, b * h]), { n: 18, ...o })
  if (rear) { hub([[3.9, .1], [3.9, .3], [4.3, .32], [4.3, .44], [2.1, .47], [2.0, .62], [1.6, .7], [0, .72]], { hi: [2] }); k.one(() => around(8, a => nut(3.1, .45, a, .4, 'metal'))) }
  else if (make === 'ford') hub([[4.0, .1], [3.9, .42], [3.5, .5], [2.6, .52], [2.5, .8], [2.1, .92], [0, .98]], { hi: [1, 4] })
  else if (make === 'c8a') hub([[4.6, .1], [4.4, .3], [3.9, .36], [3.9, .6], [3.5, .86], [2.6, 1.04], [1.4, 1.12], [0, 1.14]], { soft: true })
  else { hub([[4.1, .1], [4.1, .98], [3.9, 1.06], [0, 1.08]], { hi: [1] }); k.one(() => around(3, a => { k.at(1.1 * h, 0, 0, () => k.at(0, 2.1 * u, 0, () => brick(k, .5 * u, 3.3 * u, .7 * u)), [a, 0, 0]) }, PI / 3)); k.one(() => around(3, a => nut(2.3, 1.07, a, .45, 'metal'))) }
}
/** Four wheels with axles, springs, frame, engine and shafts. r, w: the tyre. end: where the frame ends behind. front: how far the front axle stands before the middle, in inches. */
export function cmpChassis(rig, { make = 'chevrolet', end = -140, r = R, w = W, half = 35, front = 58 } = {}) {
  const FRONT = front * I
  roll(rig, [[half * I, FRONT, r, w]], (k, a, b) => cmpWheel(k, a, b, { make })); roll(rig, [[(half + .25) * I, FRONT + BACK * I, r, w]], (k, a, b) => cmpWheel(k, a, b, { make, rear: true }), { steer: 99 })
  const a = r / I
  rig.add('drive', null, k => real(k, () => k.at(0, 0, FRONT, () => {
    for (const [z, off] of [[0, 8], [BACK, 5]]) at(k, 0, a, z, () => axle(k, (half - 5) * I, { off: -off * I, r: .05 }))
    k.mirror(() => {
      blk(k, 16, 30, (26 + end) / 2, 2.4, 6, 26 - end, 'frame', .4); at(k, 19.5, a + 4.2, -2, () => leafSpring(k, 40 * I, { arch: .06, n: 4, w: .06 })); at(k, 19.5, a + 4.6, BACK, () => leafSpring(k, 44 * I, { arch: .07, n: 5, w: .06 }))
      bar(k, [26.5, a, 4], [18, 29, 14], 1.6, 1.6, 'frame'); blk(k, 27.5, a, -1, 2, 11, 11, 'frame', 1); blk(k, 27.5, a, BACK, 2, 12, 12, 'frame', 1)
    })
    for (const z of [22, -40, -72, BACK + 2, end + 2]) blk(k, 0, 30, z, 31, 5, 2.4, 'frame', 0)
    blk(k, 0, 30, -5, 20, 22, 32, 'frame', 2); blk(k, 0, 27, -30, 13, 14, 18, 'frame', 2); blk(k, -3, 24.5, -56, 17, 12, 13, 'frame', 2) // engine, gearbox, transfer case
    wire(k, [[0, 26, -39], [-1, 25, -50]], 1.5, 'frame', 7); wire(k, [[-5, 22, -62], [-5, a + 1, BACK + 7]], 1.5, 'frame', 7); wire(k, [[-8, 22, -50], [-8, a + 1, -6]], 1.3, 'frame', 7); wire(k, [[12, 21, -8], [14, 21, -40], [13, 24, -70], [22, 28, -96], [24, 27, -128]], 1, 'metal', 6)
    wire(k, [[-26, a - 1, 6], [26, a - 1, 6]], .7, 'metal', 6)
  })))
}

// ---------------------------------------------------------------- the nose
/** The wing from its tip over the wheel to its foot: [z, y]. */
const WING = [[19.4, 40.7], [18.6, 42.8], [16.4, 45.2], [13, 47.3], [8, 49.3], [2, 50.4], [-4, 50.3], [-10, 48.8], [-15, 46], [-19.5, 41.9], [-23.2, 36.7], [-26.4, 30.2], [-29.2, 23.8]]
/** Half the width of the cab at z. */
const cw = (z, w = 34.7) => lerp(32.1, w, Math.max(0, Math.min(1, (-3 - z) / 38)))
const LAMP = [23.3, 50.9]
/**
 * All before the screen of a truck with cab No. 13: wings, the sloping nose with its lamp openings, the grille that stands out of it, bumper and brush guard.
 * make: 'chevrolet' (diamond mesh, a low gable, the bow-tie) or 'ford' (square mesh, a curved top, the oval). lamp(k, s): what stands in the opening of side s (1 = left), drawn around its middle and looking to +Z. mark(k, ids, s): paint; ids: { slope, hood }. wing: its line. guard: the brush guard. out: how wide the wings are.
 */
export function cmpNose(k, { make = 'chevrolet', lamp, mark, guard = true, wing = WING, out = 41.3, bumper = 37.5, lights = true } = {}) {
  const ford = make === 'ford', D = wing.map((_, i) => { const a = wing[Math.max(0, i - 1)], b = wing[Math.min(wing.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] })
  k.mirror(s => {
    // the wing: crowned a little, its edge rolled down
    pressed(k, wing.map(([z, y], i) => { const a = z > -3 ? 30.4 : cw(z) - 1.6, b = out - (i ? 0 : 1); return [[0, 0], [.35, .25], [.68, .22], [.86, -.15], [.96, -.9], [1, -2.5]].map(([t, d]) => [lerp(a, b, t), y + D[i][1] * d, z + D[i][0] * d].map(v => v * I)) }), { th: .011 })
    plate(k, [[30, 44, 16], [31, 49, 3], [31.5, 49, -5], [32, 40, -20], [32, 24, -27], [26, 24, -27], [22, 30, -12], [22, 36, 15]], { out: [1, 0, 0], m: 'frame', inner: 'frame' })
    // the nose: the front with the dish for the lamp, the slope, the side
    const ring = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, x = LAMP[0] + Math.sin(a) * 6.3, y = LAMP[1] + Math.cos(a) * 6.3; return [x, y, 15.2 + (57 - y) * .09 - (x - 13) * .04] })
    const F = [[13, 57.7, 15.2], [30.4, 55, 14.6], [31, 41, 16], [25, 40.6, 16.2], [17, 39, 16.6], [13.2, 37, 17]], f = plate(k, holed(F, ring), { out: [0, .1, 1], hi: [0] }), n = f.n
    const q = [LAMP[0], LAMP[1], 15.2 + (57 - LAMP[1]) * .09 - (LAMP[0] - 13) * .04]
    spot(k, q, n, () => { ly(k, [[6.35, .03], [5.9, -.3], [5.3, -.6], [4.3, -.75]], { n: 20, soft: true }); ly(k, [[4.6, -.9], [0, -.9]], { n: 20, m: 'frame' }) }); at(k, ...q, () => lamp?.(k, s))
    const slope = plate(k, [[13, 57.7, 15.2], [30.4, 55, 14.6], [31.9, 62.7, -2.2], [13.5, 64.4, -2.5]], { out: [0, 1, .3], hi: [0] })
    plate(k, [[30.4, 55, 14.6], [31.9, 62.7, -2.2], [32.1, 62.7, -3.4], [32.1, 46, -3.4], [31.2, 46, 9], [31, 41, 16]], { out: [1, 0, 0] })
    screws(k, [31, 54, 13], [31.9, 61.6, -1], 2, [1, 0, 0], .35); line(k, [14, 56.3, 15.45], [30.2, 53.9, 14.8], n, .2)
    // the round-cornered flap in the side
    const S = [[-1.2, 51.6], [-.6, 51], [4.6, 51], [5.2, 51.6], [4.2, 58.4], [3.6, 59], [.2, 59.4], [-.6, 59]].map(([z, y]) => [31.35 + (4 - z) * .05, y, z]); S.forEach((a, i) => line(k, a, S[(i + 1) % 8], [1, 0, .1], .22))
    // the housing of the grille, the catch of the hood
    plate(k, [[13.5, 64.6, -2.5], [13.1, 62.1, 20], [13.1, 36, 22.1], [13.1, 36, 17], [13, 57.7, 15.2], [13.4, 64, -2.5]], { out: [1, 0, 0] }); spot(k, [13.2, 61.2, 15.5], [1, .3, 0], () => { box(k, .03, .02, .035, { b: .004 }); pipe(k, [[0, .01, 0], [.0, .03, .03], [0, .02, .055]], .007, 'metal', 5) })
    mark?.(k, { slope: slope.id, n: slope.n }, s)
    // the small lamp on the wing
    if (lights) at(k, 35, 50.2, 9, () => { k.lathe([[0, -.05], [.022, -.046], [.034, -.02], [.036, .025], [.03, .03]], { axis: 'z', n: 12 }); k.lathe([[.03, .028], [0, .033]], { axis: 'z', m: 'glass', n: 12 }); pipe(k, [[0, -.03, 0], [0, -.055, -.005]], .01, 'main', 5) })
  })
  // the hood between the slopes, a low gable
  const top = x => (ford ? 1.3 * Math.cos(x / 13.2 * PI / 2) : 1.15 * (1 - Math.abs(x) / 13.2)), H = [[20.7, 62.0, 13.2], [19.6, 62.2, 13.25], [-2.6, 64.6, 13.6]].map(([z, y, w]) => [1, .96, .6, .3, 0, -.3, -.6, -.96, -1].map((t, i) => [t * w, y + top(t * 13.2) - (i % 8 ? 0 : .8), z].map(v => v * I)))
  husk(k, H, { mid: [0, 50 * I], th: .01, crease: .5 }); const hood = k.piece; mark?.(k, { hood, n: unit([0, 1, .1]) }, 0)
  // the grille: its frame, a dark core, the mesh, the bar across
  const Z = y => lerp(22.3, 20.2, (y - 36) / 26), g = [0, .08, 1]
  plate(k, both2([[12.6, 36.4, Z(36.4) - .9], [12.7, 61.6, Z(61.6) - .9], [6, 62.1, Z(62) - .9]]), { out: g, m: 'ink', inner: null })
  k.one(() => { // two sets of wires, cut at the frame
    const x0 = -12, x1 = 12, y0 = 37, y1 = 61.8, hgt = y1 - y0
    if (ford) { for (let i = 1; i < 16; i++) line(k, [lerp(x0, x1, i / 16), y0, Z(y0) - .5], [lerp(x0, x1, i / 16), y1, Z(y1) - .5], g, .34, 'main'); for (let i = 1; i < 17; i++) { const y = lerp(y0, y1, i / 17); line(k, [x0, y, Z(y) - .5], [x1, y, Z(y) - .5], g, .34, 'main') } }
    else for (const q of [1, -1]) for (let c = -hgt / 1.5 + .9; c < 24; c += 1.75) { const a = Math.max(0, c), b = Math.min(24, c + hgt / 1.5), e = x => [q > 0 ? x0 + x : x1 - x, y0 + (x - c) * 1.5, Z(y0 + (x - c) * 1.5) - .55 + q * .05]; if (b - a > .4) line(k, e(a), e(b), g, .42, 'main') }
  })
  k.mirror(() => bar(k, [12.5, 36, Z(36)], [12.7, 61.8, Z(61.8)], 1.1, 1.1, 'main', [0, 0, 1])); bar(k, [-13, 36.2, Z(36)], [13, 36.2, Z(36)], 1, 1.3); bar(k, [-12.6, 49.9, Z(50)], [12.6, 49.9, Z(50)], .6, .9)
  for (const s of [1, -1]) for (const [a, b] of ford ? [[12.7, 9], [9, 4.5], [4.5, 0]] : [[12.7, 0]]) bar(k, [s * a, 61.5 + top(a), Z(62)], [s * b, 61.5 + top(b), Z(62)], 1, 1.2)
  at(k, 0, ford ? 59.6 : 60.6, Z(60) + .2, () => { if (ford) { k.lathe([[2.7, 0], [2.6, .3], [2.3, .3]].map(a => a.map(v => v * I)).concat([[0, .34 * I]]), { axis: 'z', n: 18, m: 'metal' }) } else for (const [w, h] of [[5, .8], [2.3, 1.7]]) k.at(0, 0, h * .05 * I, () => box(k, w * I, h * I, .4 * I, { m: 'metal', b: .002 })) }, [0, 0, 0], ford ? [1, .42, 1] : undefined)
  // the bumper, its two shackles, the bent strap with the pulling eye, the guard
  const B = ford ? 37.2 : bumper; blk(k, 0, 28.8, 27.2, B * 2, 5.5, .45, 'main', .1); const front = k.piece; for (const y of [31.4, 26.2]) brk(k, 0, y, 25.9, B * 2, .35, 2.6)
  k.mirror(s => {
    bar(k, [16, 29.3, 25.5], [16, 29.8, 14], 2.4, 5, 'frame'); screws(k, [34.5, 30.4, 27.45], [34.5, 27.2, 27.45], 2, [0, 0, 1], .4)
    at(k, 12, 28.6, 27.5, () => { box(k, 3 * I, 3.6 * I, .6 * I, { b: .003 }); for (const x of [1, -1]) blk(k, x, 0, .9, .5, 1.9, 1.6); pipe(k, P([[1.9, 0, 1.3], [1.7, -.3, 2.6], [0, -.5, 3.3], [-1.7, -.3, 2.6], [-1.9, 0, 1.3]]), .012, 'metal', 6) })
    if (guard) { bar(k, [16, 25.5, 27.8], [16, 49, 29], 1.9, .55, 'main', [0, 0, 1]); screws(k, [16, 31.6, 28.5], [16, 45.5, 29.2], 4, [0, 0, 1], .34) }
  })
  if (guard) at(k, -17.6, 49.2, 29.2, () => k.rod(.72 * I, 35.2 * I, { axis: 'x', n: 10 })); wire(k, [[12.5, 35.6, 22.4], [8, 35.2, 23.6], [4, 33.2, 24.4], [0, 33.2, 24.8], [-4, 33.2, 24.4], [-8, 35.2, 23.6], [-12.5, 35.6, 22.4]], .6); at(k, 0, 33.4, 25.4, () => { box(k, 1.6 * I, 3.4 * I, .5 * I, { b: .003 }); k.at(0, .9 * I, .3 * I, () => k.lathe([[.55 * I, 0], [0, .002]], { axis: 'z', m: 'ink', n: 10 })) })
  return { hood, bumper: front }
}
/** What stands in a lamp opening: an open lamp. */
export const cmpLamp = k => { k.lathe([[4.5, -.9], [4.6, .3], [4.1, .5]].map(a => a.map(v => v * I)), { axis: 'z', n: 20, hi: [1] }); k.lathe([[4.1, .3], [2.6, .8], [0, 1.1]].map(a => a.map(v => v * I)), { axis: 'z', n: 20, m: 'glass', soft: true }) }
/** The same, masked for driving at night: a dark lid with a slot and a small hood over it. */
export const cmpMasked = k => { k.lathe([[4.5, -.9], [4.6, .6], [3.9, 1.1], [0, 1.3]].map(a => a.map(v => v * I)), { axis: 'z', n: 20, m: 'frame', hi: [0] }); brk(k, 0, -.3, 1.3, 3.4, .8, .3, 'glass'); plate(k, [[-2.6, .6, 1.2], [2.6, .6, 1.2], [2.2, .2, 4], [-2.2, .2, 4]], { out: [0, 1, 0], th: .25 }) }

// ---------------------------------------------------------------- the cab
/** The roof of cab No. 13 from its front lip back and round to the rear wall: [z, half width, height of the middle]; its edge lies at h 81.9. */
const ROOF = [[2.1, 32.3, 83.3], [1.2, 32.6, 84], [-6, 33.1, 85.3], [-14, 33.6, 86.6], [-24, 34.1, 87.6], [-35, 34.6, 88.1], [-41, 34.8, 88], [-44.5, 34.7, 87.4], [-47, 33.9, 86], [-48.4, 32.4, 84.2], [-48.9, 30, 82]]
/** One frame of the screen with its pane, from x0 to x1: it leans forward at the top. */
const SC = y => lerp(-2.6, .2, (y - 65.5) / 16.5)
function pane(k, x0, x1) {
  const a = 66, b = 81.6, n = [0, -.17, 1], p = (x, y, d = 0) => [x, y, SC(y) + d]
  for (const x of [x0, x1]) bar(k, p(x, a), p(x, b), 1.2, 1, 'main', [0, 0, 1]); for (const y of [a, b]) bar(k, p(x0 - .6, y), p(x1 + .6, y), 1, 1.2)
  k.clear(() => plate(k, [p(x0, a), p(x0, b), p(x1, b), p(x1, a)], { out: n, th: .2, m: 'glass' }), { cells: 0, full: .28 })
  const c = Math.abs(x0) < Math.abs(x1) ? x0 : x1, o = c === x0 ? x1 : x0, t = lerp(c, o, .42); wire(k, [p(t, 81, .9), p(t, 80, 1.2)], .5, 'frame'); wire(k, [p(t, 80.4, 1.1), p(lerp(c, o, .1), 76.5, .8)], .2, 'frame', 4); bar(k, p(lerp(c, o, .22), 78.2, .5), p(lerp(c, o, -.0) + Math.sign(o - c) * 1, 74.9, .5), .3, .5, 'ink')
}
/** A window of the heavy utility in two halves, from z0 back to z1 on a wall on(z, y, d): the rear half has a solid panel below its pane. */
function sideWindow(k, on, z0, z1, n = [1, 0, 0]) {
  const c = lerp(z0, z1, .57), a = 65.8, b = 81.2; for (const z of [z0 - .4, c, z1 + .4]) bar(k, on(z, a, -.3), on(z, b, -.3), 1, .8, 'main', n); bar(k, on(z0, b, -.3), on(z1, b, -.3), .8, 1); plate(k, [on(c, a, .05), on(c, 71.8, .05), on(z1 + .6, 71.8, .05), on(z1 + .6, a, .05)], { out: n, th: .6 }); k.one(() => bar(k, on(lerp(c, z1, .5), 66.4, .5), on(lerp(c, z1, .5), 68, .5), .9, .7, 'metal', n))
  k.clear(() => plate(k, [on(z0, a, -.4), on(z0, b, -.4), on(z1, b, -.4), on(z1, a, -.4)], { out: n, th: .2, m: 'glass' }), { cells: 0, full: .28 })
}
/** The closed cab No. 13 with its inside: screen of two frames that leans forward, cut-down doors, round roof with the hatch over the mate, two seats, wheel on the right. door(k, id, at, s): paint; at(z, y) is a place on the door. open: the mate's hatch is raised a little. back: with the rear wall. wide: half its width behind the doors. side: 'glass' = panes in the doors. step: the step below them. */
export function cab13(k, { door, open = true, top = ROOF, back = true, wide = 34.7, side = 'open', step = true } = {}) {
  const E = 81.9, rows = top.map(([z, w, c], i) => { const h = c - E; return [[0, 0], [.12, .28], [.8, .56], [2.7, .8], [6.5, .93], [w * .5, .99]].map(([d, t]) => [w - d, E + h * t, z]).concat([[0, c, z]]) }).map(h => P([...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]))
  husk(k, rows, { mid: [0, 60 * I], th: .012, crease: .9 })
  // the lip over the screen, its posts and header
  blk(k, 0, 82, .5, 64, 1.5, 1.8); bar(k, [0, 65.2, SC(65.2) - .2], [0, 82, SC(82) - .2], 2, 1.6, 'main', [0, 0, 1]); blk(k, 0, 64.2, -2.8, 64.4, 2.9, 1.2)
  for (const s of [1, -1]) pane(k, s > 0 ? 1.9 : -30.1, s > 0 ? 30.1 : -1.9); screws(k, [-30, 63.7, -2.1], [30, 63.7, -2.1], 13, [0, 0, 1], .36)
  if (back) { // the rear wall with its round corners, a window, the line under it
    const ring = [[34.6, -38], [34.8, -41], [34.7, -44.5], [33.9, -47], [32.4, -48.4], [30, -48.9], [0, -49]], w = [...ring, ...ring.slice(0, -1).reverse().map(([x, z]) => [-x, z])]
    husk(k, [37.3, 65, 82].map(y => w.map(([x, z]) => [x * I, y * I, z * I])), { mid: [0, 60 * I, -30 * I], th: .012, crease: .7 })
    for (let i = 0; i + 1 < w.length; i++) { const [a, b] = [w[i], w[i + 1]], n = unit([-(b[1] - a[1]), 0, b[0] - a[0]]); line(k, [a[0], 65, a[1]], [b[0], 65, b[1]], n[2] * (a[1] + 30) + n[0] * a[0] > 0 ? n : n.map(v => -v), .5, 'frame') }
    plate(k, both2([[12.5, 67.8, -49.3], [12.5, 76.6, -49.3]]), { out: [0, 0, -1], m: 'ink', inner: null, th: .1 }); for (const y of [67.5, 77]) blk(k, 0, y, -49.4, 26.4, .9, .7); k.mirror(() => blk(k, 12.8, 72.2, -49.4, .9, 10, .7))
  }
  k.mirror(s => {
    const Q = [[-3.3, 65], [-3.3, 51.4], [-8.5, 51.2], [-12, 49.9], [-16, 47.2], [-20.5, 42.9], [-25.4, 38.6], [-37.8, 38.6], [-37.8, 65]], on = (z, y, d = 0) => [cw(z, wide) + d, y, z], d = plate(k, Q.map(q => on(...q)), { out: [1, 0, 0], hi: [7], edge: .012 })
    line(k, on(-3.5, 64), on(-3.5, 51.6), d.n, .25); line(k, on(-37.7, 65), on(-37.7, 38.8), d.n, .35); line(k, on(-37.6, 38.7), on(-25.4, 38.7), d.n, .3); bar(k, on(-26, 37.6, -.6), on(-42, 37.6, -.6), 1.6, 1.4)
    bar(k, on(-3, 65.3, -.5), on(-37.8, 65.3, -.5), 1.5, 1); bar(k, [31.9, 64, -2.9], [31.9, 82, .1], 1.9, 2.1, 'main', [0, 0, 1]); screws(k, [31.7, 66.5, -1.1], [31.7, 80.5, 1.3], 7, [0, -.17, 1], .34); bar(k, on(-.5, 81.4, -.9), on(-38.5, 81.4, -.9), 1.2, 1.2)
    spot(k, on(-35.4, 46.5), d.n, () => { ly(k, [[1.2, 0], [1.2, .3], [0, .4]], { m: 'metal' }); pipe(k, P([[0, .3, 0], [0, 1.3, 0], [0, 1.3, 3.4]]), .008, 'metal', 5) }); for (const [y, l] of [[60.5, 2.6], [52.8, 5]]) at(k, 32.5, y, -3 - l / 2 + 1, () => { box(k, .8 * I, 2 * I, l * I, { b: .004 }); k.at(.4 * I, -1.2 * I, (l / 2 - .3) * I, () => k.rod(.42 * I, 2.4 * I, { axis: 'y', m: 'metal', n: 6 })) }); if (side === 'glass') sideWindow(k, on, -2.6, -37.6)
    door?.(k, d.id, on, s)
    // the mirror on its rod
    wire(k, [[32.6, 60.8, -2.4], [39, 65, .5], [45.5, 69.6, 2.6]], .45, 'main', 5); at(k, 47.6, 70.3, 3, () => { box(k, 6.4 * I, 3.6 * I, .5 * I, { b: .005 }); k.at(0, 0, -.3 * I, () => box(k, 5.8 * I, 3 * I, .1 * I, { m: 'glass', b: 0 })) }, [0, s * .2, 0])
    // the step and the seat
    if (step) blk(k, 37, 22.3, -35, 8.5, .8, 17); if (step) for (const z of [-29, -41]) bar(k, [33.5, 21.8, z], [18, 27.5, z], .8, 2, 'frame')
    plain(k, () => { blk(k, 20, 46, -27.5, 17, 4, 17, 'trim', 1); blk(k, 20, 41, -27, 15, 6, 14, 'frame', 0); at(k, 20, 58.5, -37.6, () => box(k, 17 * I, 20 * I, 3.4 * I, { m: 'trim', b: 1.2 * I }), [-.14, 0, 0]) })
  })
  plain(k, () => {
    blk(k, 0, 37.6, -26, 66, .8, 44, 'frame', 0); at(k, 0, 0, 0, () => k.loft([{ y: 37.5, p: [[-12, -33], [-12, -3], [12, -3], [12, -33]] }, { y: 50, p: [[-11, -31], [-11.5, -3], [11.5, -3], [11, -31]] }, { y: 57, p: [[-8, -20], [-10, -3], [10, -3], [8, -20]] }].map(r => ({ y: r.y * I, p: r.p.map(a => a.map(v => v * I)) })), { m: 'main' }))
    blk(k, 0, 59.5, -4.4, 63, 9, 1, 'main', 0); k.one(() => { for (const [x, r] of [[-20, 1.9], [-15, 1.5], [-24.6, 1.3], [-10.8, 1.3]]) at(k, x, 61, -5, () => { k.lathe([[r * I, 0], [r * I, -.008], [0, -.008]].reverse(), { axis: 'z', m: 'metal', n: 12 }); k.lathe([[0, -.01], [r * .8 * I, -.01]], { axis: 'z', m: 'ink', n: 12 }) }) })
    at(k, -19, 65.5, -17.5, () => { const r = 8.3 * I; k.lathe([[r - .012, 0], [r, -.012], [r + .012, 0], [r, .012], [r - .012, 0]], { m: 'ink', n: 22 }); k.one(() => around(3, a => k.at(0, -.012, 0, () => k.at(0, 0, r / 2, () => brick(k, .02, .01, r, { m: 'ink' })), [0, a, 0]))); k.lathe([[0, -.62], [.02, -.62], [.022, -.02], [.034, 0], [0, .02]], { m: 'frame', n: 9 }) }, [-.72, 0, 0]); wire(k, [[-9.5, 50, -27], [-9, 58, -24.5], [-9, 61, -24]], .35, 'metal'); at(k, -9, 61.4, -24, () => ly(k, [[0, -.8], [.8, 0], [0, .8]], { m: 'ink', n: 8 }))
  })
  // the hatch over the mate: a lid on a raised frame, a wire handle
  at(k, 14, 86.9, -23, () => { blk(k, 0, 0, 0, 23.5, 1.6, 24.5, 'frame', .2); at(k, 0, .9, -11.8, () => { blk(k, 0, .5, 11.8, 23.4, .9, 24, 'main', .3); wire(k, [[9, .9, 19], [9, 2.9, 20.5], [7.8, 3.3, 20.8], [-7.8, 3.3, 20.8], [-9, 2.9, 20.5], [-9, .9, 19]], .36); blk(k, 0, 1.3, 11.8, 16, .7, 16, 'main', .3) }, [open ? -.1 : 0, 0, 0]) }, [.06, 0, .012])
}
/** The can that hangs in two clips on the left side of the nose, over the wing. */
export const cmpCan = (k, m = 'main') => at(k, 34.9, 45, 11.6, () => { ly(k, [[0, 0], [3.2, 0], [3.3, .3], [3.3, 9], [3.1, 9.3], [0, 9.4]], { m, n: 16, hi: [3] }); ly(k, [[3.3, 7.6], [3.45, 7.7], [3.45, 8.3], [3.3, 8.4]], { m, n: 16 }); for (const y of [2, 7.4]) blk(k, -2.6, y, 2.4, 2.6, 1, 1.2, 'main', .1) })

// ---------------------------------------------------------------- between cab and body
/** The tool box that lies across the frame behind the cab, and the spare wheel that stands on it between two arms. */
export function spareOnBox(k, { make = 'chevrolet', x = 0, wide = 66 } = {}) {
  blk(k, 0, 45.4, -54.8, wide, 10, 10.4, 'main', .5); k.mirror(() => { line(k, [wide / 2, 49, -59.8], [wide / 2, 49, -49.8], [1, 0, 0], .25); blk(k, wide / 2 + .3, 47.9, -54.5, .6, 2.6, 1.6, 'metal', .1); blk(k, 15, 36, -54.8, 3, 9, 9, 'frame', 0) })
  blk(k, 0, 51, -54.8, 30, 1.2, 10.4); at(k, x, 50.8 + 17.5, -54.8, () => { k.at(0, 0, 0, () => cmpWheel(k, R, W, { make, spare: true }), [0, PI / 2, 0]) }); for (const s of [1, -1]) { bar(k, [x + s * 10, 51, -60.4], [x + s * 3.4, 69, -60.2], 1.8, 1, 'main', [0, 0, 1]) } at(k, x, 68.3, -60.6, () => { k.lathe([[0, -1.4 * I], [1.3 * I, -1.2 * I], [1.3 * I, 0], [3.4 * I, .2 * I], [3.4 * I, .8 * I]], { axis: 'z', m: 'metal', n: 10 }) })
}
/** The fuel tank on the side of the frame (s = 1 left) with its filler, and the box before the rear wheel. */
export function cmpTank(k, s, { box: b = true } = {}) {
  at(k, s * 34.5, 29.4, -52, () => { k.loft([{ y: -8, p: rect(11, 9.2, 2.4) }, { y: 8, p: rect(11, 9.2, 2.4) }].map(r => ({ y: r.y * I, p: r.p.map(a => a.map(v => v * I)) })), {}) }, [PI / 2, 0, 0]); for (const z of [-48, -56]) { blk(k, s * 34.5, 29.4, z, 11.4, 9.6, 1, 'frame', .2); bar(k, [s * 30, 33, z], [s * 16, 33, z], 1, 1.4, 'frame') }
  wire(k, [[s * 37, 33, -49.5], [s * 38.5, 36, -49.5]], 1.1, 'main', 7); spot(k, [s * 38.7, 36.3, -49.5], [s * .8, 1, 0], () => ly(k, [[1.5, 0], [1.5, .8], [0, 1]], { m: 'metal', n: 12 }))
  if (b) { blk(k, s * 36.5, 29.8, -73, 13, 9.6, 14, 'main', .4); line(k, [s * 43, 33.2, -66.2], [s * 43, 33.2, -79.8], [s, 0, 0], .25); blk(k, s * 43.1, 31.6, -73, .5, 1.8, 1.6, 'metal', 0) }
}

// ---------------------------------------------------------------- the steel body for general service
const BX = 44, B0 = -62, B1 = -143
/** The all-steel body 2C1: low pressed sides with a raised middle over the wheel, wheel boxes inside, a tail gate that is lower in its middle, two half-round steps on it. gateMark(k, id): paint on the gate. */
export function gsBody(k, { gateMark } = {}) {
  const mid = (B0 + B1) / 2, len = B0 - B1
  blk(k, 0, 39.6, mid, 86, 1.6, len - 1, 'main', 0); plain(k, () => { k.one(() => { for (let i = 0; i < 9; i++) brk(k, -36 + i * 9, 40.6, mid, 1.4, .5, len - 4, 'frame') }) }); for (const z of [-66, -84, -119, -139]) blk(k, 0, 35.8, z, 80, 3.4, 3, 'frame', 0); k.mirror(() => blk(k, 16, 35.2, mid, 2.6, 4.4, len - 2, 'frame', 0))
  k.mirror(s => {
    const side = (z0, z1, x, hi) => plate(k, [[x, 40.5, z0], [x, 59.3, z0], [x, 59.3, z1], [x, 40.5, z1]], { out: [1, 0, 0], th: .4, hi })
    blk(k, BX - .6, 38.9, mid, 1.9, 3.8, len, 'main', .25); side(B0, -83.7, BX - .5); side(-83.5, -121, BX + .2); side(-120.8, B1, BX - .5); for (const z of [-83.6, -120.9]) line(k, [BX + .25, 41, z], [BX + .25, 59, z], [1, 0, 0], .35)
    blk(k, BX - .6, 60.8, mid, 2, 3.2, len, 'main', .35); for (const z of [-64, -102.5, -140]) { blk(k, BX + .2, 57.6, z, 1.2, 9.4, 2.4, 'main', .2) }
    k.one(() => { for (const z of [-70.8, -82.4, -121.9, -133.7]) { brk(k, BX + .6, 45.2, z, 1, 3.4, 1.1, 'metal'); brk(k, BX + 1.5, 44, z, 1, .9, 1.1, 'metal') } })
    plain(k, () => { plate(k, [[30, 40.5, -84], [30, 46.5, -87], [30, 46.5, -116], [30, 40.5, -119]], { out: [-1, 0, 0], inner: null }); plate(k, [[30, 46.5, -87], [43, 46.5, -87], [43, 46.5, -116], [30, 46.5, -116]], { out: [0, 1, 0], inner: null }); for (const [a, b] of [[-84, -87], [-119, -116]]) plate(k, [[30, 40.5, a], [43, 40.5, a], [43, 46.5, b], [30, 46.5, b]], { out: [0, .4, a < -100 ? -1 : 1], inner: null }) })
    // mud flap, the carrier for a can, the lamp at the tail
    plate(k, [[29, 27.5, -121], [42.5, 27.5, -121], [42.5, 14.5, -122.5], [29, 14.5, -122.5]], { out: [0, 0, -1], m: 'rubber', th: .4 }); bar(k, [29, 28.2, -121], [42.5, 28.2, -121], 1, 1.4, 'frame'); bar(k, [30, 34, -119], [30, 28, -121], .8, .8, 'frame'); blk(k, 37, 32.8, -131.5, 12, 5.8, 11.4, 'main', .4); line(k, [43, 34.4, -126], [43, 34.4, -137], [1, 0, 0], .22)
  })
  plate(k, [[-43.4, 40.5, B0], [-43.4, 62, B0], [43.4, 62, B0], [43.4, 40.5, B0]], { out: [0, 0, 1], th: .5 }); blk(k, 0, 61, B0 - .3, 86, 2.6, 1.8, 'main', .3); k.one(() => { for (const x of [-28, 0, 28]) { brk(k, x, 50, B0 + .5, 2.4, 17, .8); } })
  // the gate
  const G = both2([[42.6, 40.9, B1], [42.6, 61.8, B1], [22, 61.8, B1], [18, 54, B1]]), g = plate(k, G, { out: [0, 0, -1], th: .5 }), z = B1 - .5; for (const y of [41.6, 53.4]) blk(k, 0, y, z, y > 50 ? 86 : 85.4, 1.5, 1.2, 'main', .2); k.mirror(() => { blk(k, 42, 51.4, z, 1.4, 20.6, 1.2, 'main', .2); blk(k, 32.5, 61.2, z, 20.6, 1.4, 1.1, 'main', .2); bar(k, [21.8, 61.4, z], [18, 53.8, z], 1.1, 1.1); blk(k, 14, 47.4, z, 1.3, 10.6, 1, 'main', .15)
    at(k, 22.5, 52.6, z - .7, () => plate(k, Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + i / 8 * PI; return [Math.sin(a) * 4.4, Math.cos(a) * 4.4, 0] }), { out: [0, 0, -1], th: .5, m: 'frame' })); for (const y of [43.5, 56]) blk(k, 43.6, y, z, 1.8, 2, 2, 'metal', .3); wire(k, [[42.8, 60, B1 - .6], [44.2, 60.5, B1 + 3]], .3, 'metal') })
  blk(k, 0, 37.6, B1 + .4, 87, 2.8, 1.8, 'main', .3); gateMark?.(k, g.id)
  // under the tail: cross member, pulling hook, plates, lamps
  blk(k, 0, 30.5, -142, 34, 6, 1.6, 'frame', .2); at(k, 0, 30.3, -143, () => { box(k, 4.6 * I, 4.6 * I, .8 * I, { m: 'frame', b: .004 }); pipe(k, P([[0, 0, 0], [0, 0, -3.4], [0, 2.4, -4.6], [0, 3.6, -3.2], [0, 2.9, -2]]), .018, 'metal', 7) }); at(k, -25, 33.4, -142.6, () => { box(k, 3 * I, 2.6 * I, 1.8 * I, { b: .005 }); k.at(0, 0, -.9 * I, () => k.lathe([[0, -.01], [.024, -.006], [.024, 0]], { axis: 'z', m: 'panel', n: 10 })) })
}
/** Half the outline of the tilt, from its hem up to the ridge. */
const TILT = [[45.2, 53.4], [45.2, 72], [44.9, 82], [44.2, 86.2], [42, 90.3], [37.5, 93.2], [28, 95.2], [14, 96.5], [0, 97]], HOOPS = [-64, -102.5, -140.5]
/** The canvas tilt of the GS body over three hoops: seams, a celluloid window and three light flaps a side, hem with eyelets, ropes in V shape down to hooks. rolled: its rear curtain is rolled up. */
export function cmpTilt(k, { rolled = true, bows = HOOPS, line: L = TILT, m = 'trim' } = {}) {
  const S = []; bows.forEach((z, i) => { S.push([z, 0]); if (i + 1 < bows.length) for (const t of [.2, .4, .6, .8]) S.push([lerp(z, bows[i + 1], t), Math.sin(t * PI)]) })
  const row = ([z, s], d = 0) => { const h = L.map(([x, y], j) => { const u = Math.max(0, Math.min(1, (y - 82) / 14)); return [x - s * (j > 0 && j < 4 ? .9 : j > 3 ? .6 : 0) - (x ? d : 0), y - s * 2.5 * u - d + (j ? 0 : s * .7), z] }); return P([...h, ...h.slice(0, -1).reverse().map(([x, y, q]) => [-x, y, q])]) }
  husk(k, S.map(q => row(q)), { mid: [0, 70 * I], crease: 1, th: .01, m, inner: 'frame' }); const id = k.piece, n = L.length * 2 - 1, zb = bows[bows.length - 1]
  plate(k, row([bows[0] - .2, 0]).map(p => p.map(v => v / I)), { out: [0, 0, 1], m, inner: 'frame', th: .3 })
  k.mirror(s => { // the seam along the eaves, the flaps, the window, the ropes
    const X = z => { let i = 0; while (i + 2 < S.length && S[i + 1][0] > z) i++; return lerp(S[i][1], S[i + 1][1], (z - S[i][0]) / (S[i + 1][0] - S[i][0])) }, side = (z, y, d = .15) => [L[1][0] + d - X(z) * .9 * Math.min(1, (y - 53.4) / 14), y, z], e = [1, 0, 0], ends = [bows[0], -76.8, -89.7, -102.5, -115.2, -127.9, zb]
    for (let i = 0; i + 1 < ends.length; i++) line(k, side(ends[i], 84.2, .1), side(ends[i + 1], 84.2, .1), e, .35, 'frame'); for (const z of bows) { line(k, side(z, 84), side(z, 54), e, .3, 'frame') }
    for (const z of [-73, -102.8, -132.5]) at(k, ...side(z, 82.4, .3), () => box(k, .3 * I, 3.6 * I, 1.5 * I, { m: 'accent', b: 0 }))
    plate(k, [[-106, 72.6], [-106, 81.6], [-121, 81.6], [-121, 72.6]].map(([z, y]) => side(z, y, .3)), { out: e, m: 'glass', inner: null, th: .2 }); for (const [a, b] of [[[-106, 72.4], [-121, 72.4]], [[-106, 81.8], [-121, 81.8]], [[-105.8, 72], [-105.8, 82]], [[-121.2, 72], [-121.2, 82]]]) bar(k, side(...a, .4), side(...b, .4), .35, .8, m, e)
    k.one(() => { for (const [a, b, c, d] of [[-67.5, 82, -72, 66], [-72, 66, -79, 57], [-81, 82.5, -75, 66], [-99, 82, -92, 64], [-136.5, 82, -129.6, 63], [-129.6, 63, -125, 56.5]]) line(k, side(a, b, .12), side(c, d, .12), e, .26, 'main') })
    k.one(() => { for (const [a, b] of [[-66, -70.8], [-77, -82.4], [-89, -82.4], [-115.5, -121.9], [-127.5, -121.9], [-127.9, -133.7], [-139.5, -133.7]]) bar(k, side(a, 55.3, .5), [BX + 1.7, 44.6, b], .42, .42, 'accent', e) })
  })
  plain(k, () => { for (const z of bows) { const h = row([z, 0], .9); pipe(k, h.map(([x, y, q]) => [x, y, q + (z === bows[0] ? -.02 : z === zb ? .015 : 0)]), .014, 'main', 5) } for (const s of [1, -1]) bar(k, [s * 42.6, 84, bows[0] - 1], [s * 42.6, 84, zb + 1], .8, 1.4) })
  if (rolled) {
    const g = row([zb - .25, 0]).map(p => p.map(v => v / I)).filter(p => p[1] > 81); plate(k, g, { out: [0, 0, -1], m, inner: 'frame', th: .3 })
    at(k, -42.5, 82.5, zb - 2, () => { const l = 85; k.lathe([[0, 0], [1.9, 0], [2.5, 1.2], [2.3, l * .25], [2.65, l * .5], [2.3, l * .75], [2.5, l - 1.2], [1.9, l], [0, l]].map(a => a.map(v => v * I)), { axis: 'x', m, n: 12, soft: true }); k.one(() => { for (const x of [.16, .5, .84]) k.lathe([[2.3, l * x - .6], [2.9, l * x - .6], [2.9, l * x + .6], [2.3, l * x + .6]].map(a => a.map(v => v * I)), { axis: 'x', m: 'frame', n: 12 }) }) })
  } else plate(k, row([zb - .2, 0]).map(p => p.map(v => v / I)), { out: [0, 0, -1], m, inner: 'frame', th: .3 })
  return id
}
/** The load: wooden ammunition boxes with their battens and rope handles. */
const load = (k, x, y, z, w, h, l, m = 'trim') => { blk(k, x, y + h / 2, z, w, h, l, m, .3); k.one(() => { for (const q of [-.33, .33]) brk(k, x, y + h / 2, z + q * l, w + .8, h + .6, 1.6, m) }); for (const s of [1, -1]) brk(k, x, y + h * .6, z + s * (l / 2 + .2), w * .3, 1, .5, 'frame') }

// Truck, 15-cwt, 4x4, GS: Chevrolet C15A with cab No. 13 and the all-steel body, as 1st Canadian Division drove it through Sicily and Italy in 1943. A blunt short nose whose slopes meet a mesh grille with a low gable, a screen that leans forward at the top, big desert tyres and a low steel body under a tan tilt; the yellow 5 of the bridge class fills the right lamp opening, 68 and CT25/4 are painted on the nose.
models['ca-truck-cmp-15cwt'] = {
  family: 'ca-cmp-truck', real: true, paint: BROWN, paints: {},
  build(rig) {
    cmpChassis(rig, { make: 'chevrolet' })
    const g = rig.add('body', null, k => real(k, () => k.at(0, 0, FRONT, () => {
      cmpNose(k, { make: 'chevrolet', lamp: (k, s) => (s > 0 ? cmpMasked(k) : k.at(0, 0, .2 * I, () => { k.lathe([[4.6, -.4], [4.6, .3], [0, .32]].map(a => a.map(v => v * I)), { axis: 'z', n: 20, m: 'glow' }); put(k, [0, 0, .33 * I], [0, 0, 1], () => bridgeClass(k, '5', 4.5 * I)) })),
        mark: (k, d, s) => { if (s < 0) spot(k, [22, 60.55, 5.2], d.n, () => serial(k, '68', .15, { on: d.slope })); if (!s) spot(k, [0, 64.0, 11], d.n, () => serial(k, 'CT25/4', .1, { on: d.hood }), [0, 1, 0]) } })
      cab13(k, { door: (k, id, on, s) => spot(k, on(-19.5, 60.6, .06), [1, 0, .068], () => serial(k, 'CZ4506039', .078, { on: id })) }); cmpCan(k); spareOnBox(k); cmpTank(k, 1); cmpTank(k, -1)
      gsBody(k); cmpTilt(k); plain(k, () => { load(k, 33, 46.5, -104, 16, 9, 26); load(k, -32, 46.5, -100, 18, 11, 24, 'main'); load(k, 2, 40.6, -92, 22, 13, 30); load(k, 4, 53.6, -94, 18, 9, 26, 'main'); load(k, -8, 40.6, -124, 20, 11, 18, 'main'); load(k, 30, 40.6, -130, 16, 12, 14) })
    })))
    rig.main = { ...g, mouth: [[0, 1.7 * M, 2.4 * M]] }; return {}
  },
}

// ---------------------------------------------------------------- the heavy utility body
/** The roof of the long body that is one with the cab, as ROOF. */
const LONG = [[2.1, 32.3, 83.3], [1.2, 32.6, 84], [-6, 33, 85.3], [-14, 33.3, 86.6], [-24, 33.5, 87.6], [-36, 33.6, 88.1], [-70, 33.6, 88.2], [-110, 33.6, 88.1], [-127, 33.6, 87.8], [-131, 33.2, 86.9], [-133.6, 31.9, 84.9], [-134.9, 29.2, 82]]
const S8 = 33.6, END8 = -135, WING8 = [[19.4, 40.5], [18.6, 42.4], [16.4, 44.6], [13, 46.5], [8, 48.2], [2, 49], [-4, 48.8], [-10, 47.2], [-15, 44.4], [-19.5, 40.2], [-23, 35], [-26, 28.5], [-28.2, 20.2]]
/** A red cross in a white disc, r inches wide, on the piece id; +Z is up. */
const redCross = (k, id, r) => painted(k, id, () => k.one(() => { k.lathe([[r * I, .004], [0, .0045]], { n: 24, m: 'accent' }); begin(k, 'panel'); const a = r * .74 * I, b = r * .25 * I, y = .0085, q = (x0, z0, x1, z1) => k.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0]); q(-b, -a, b, a); q(-a, -b, -b, b); q(b, -b, a, b) }))
/** The closed steel body of the heavy utility behind the front doors: a rear door and a closed side with its round wing on each side, one door behind, the long roof with its covers. mark(k, id, s): paint on the closed side s. */
export function utilityBody(k, { mark } = {}) {
  const A = Array.from({ length: 13 }, (_, i) => { const a = lerp(-1, 1, i / 12) * PI / 2; return [-102.3 - Math.sin(a) * 21, 24.5 + Math.cos(a) * 21] }), n = [1, 0, 0]
  k.mirror(s => {
    const on = (z, y, d = 0) => [S8 + d, y, z]
    plate(k, [on(-37.9, 37.4), on(-41.7, 37.4), on(-41.7, 81.9), on(-37.9, 81.9)], { out: n, th: 1.6 }); const door = plate(k, [on(-42, 37.2, .05), on(-76.4, 37.2, .05), on(-76.4, 65, .05), on(-42, 65, .05)], { out: n, hi: [2], edge: .012 })
    bar(k, on(-42, 65.3, -.5), on(-76.4, 65.3, -.5), 1.5, 1); bar(k, on(-38, 81.4, -.5), on(-76.4, 81.4, -.5), 1.2, 1.2); bar(k, on(-38, 36.6, -.8), on(-80.5, 36.6, -.8), 1.6, 1.4); for (const z of [-41.9, -76.5]) line(k, on(z, 65, .05), on(z, 37.2, .05), n, .32); line(k, on(-42, 37.3, .05), on(-76.4, 37.3, .05), n, .3)
    sideWindow(k, on, -42, -76.2); for (const y of [62.4, 41]) at(k, S8 + .4, y, -41.8, () => { box(k, .8 * I, 2.2 * I, 2 * I, { b: .003 }); k.at(.3 * I, -1.3 * I, .5 * I, () => k.rod(.4 * I, 2.6 * I, { axis: 'y', m: 'metal', n: 6 })) }); spot(k, on(-73.6, 58.5, .1), n, () => { ly(k, [[1.1, 0], [1.1, .3], [0, .4]], { m: 'metal' }); pipe(k, P([[0, .3, 0], [0, 1.2, 0], [0, 1.2, -3.2]]), .008, 'metal', 5) })
    // the closed side with the bay for the wheel, the wing around it
    const id = plate(k, [...[[-76.6, 81.9], [-127.2, 81.9], [-127.2, 34], [-123.2, 34]].map(q => on(...q)), ...A.slice().reverse().filter(q => q[1] > 34).map(q => on(...q)), on(-81.3, 34), on(-81.3, 36.6), on(-76.6, 36.6)], { out: n }).id; line(k, on(-76.6, 65), on(-127.2, 65), n, .3)
    const F = Array.from({ length: 17 }, (_, i) => { const a = lerp(-1, 1, i / 16) * PI / 2; return [-102.3 - Math.sin(a) * 21.5, 24.5 + Math.cos(a) * 21.5, -Math.sin(a), Math.cos(a)] }), ends = [[-80.8, 19.6, 1, 0], ...F, [-123.8, 22, -1, 0]]
    pressed(k, ends.map(([z, y, dz, dy]) => [[32.6, 0], [35.2, .3], [36.6, 0], [37.4, -.9], [37.7, -2.4]].map(([x, d]) => [x, y + dy * d, z + dz * d].map(v => v * I))), { th: .011 }); mark?.(k, id, s)
    // the running board and what stands on it
    blk(k, 35, 19.3, -54.5, 8.2, .9, 53); k.one(() => { for (let i = 0; i < 4; i++) brk(k, 32.5 + i * 1.6, 19.9, -54.5, .5, .35, 51, 'frame') }); blk(k, 29.5, 27, -35.2, 7, 8, 11.6, 'main', .4); blk(k, 29.6, 28, -61.5, 7.2, 10, 36, 'main', .5); blk(k, 29.5, 33.4, -61.5, 9, 1.6, 34, 'frame', .6)
    plate(k, [[26, 46, -81.3], [26, 46, -123.3], [26, 20, -123.3], [26, 20, -81.3]], { out: n, m: 'frame', inner: 'frame' }); plate(k, [[26, 46.2, -81.3], [33.4, 46.2, -81.3], [33.4, 46.2, -123.3], [26, 46.2, -123.3]], { out: [0, 1, 0], m: 'main', inner: 'frame' })
    // the round corner behind, the short bumper, the tail lamp
    const c = [[S8, -127.1], [33.4, -131], [32.3, -133.4], [29.6, -134.8], [26, END8], [17.3, END8]]; husk(k, [34, 65, 82].map(y => c.map(([x, z]) => [x * I, y * I, z * I])), { mid: [0, 60 * I, -115 * I], th: .012, crease: .7 }); for (let i = 0; i + 1 < c.length; i++) { const [a, b] = [c[i], c[i + 1]], m = unit([a[1] - b[1], 0, b[0] - a[0]]); line(k, [a[0], 65, a[1]], [b[0], 65, b[1]], m, .3) }
    blk(k, 31.5, 30.6, -133.5, 9, 4.6, 3, 'main', .3); bar(k, [28, 30.6, -133], [16, 30.6, -124], 1.6, 3, 'frame'); at(k, 21, 32.2, -135.6, () => { k.lathe([[1.3, 2], [1.9, .6], [1.9, -.4], [1.6, -.7]].map(a => a.map(v => v * I)).reverse(), { axis: 'z', m: 'main', n: 14 }); k.lathe([[0, -.85], [1.6, -.7]].map(a => a.map(v => v * I)), { axis: 'z', m: 'panel', n: 14 }) })
  })
  // the door behind, its window, hinges on the right, handle on the left
  const z = END8 - .1, b = [0, 0, -1]; plate(k, both2([[16.8, 35, z], [16.8, 65, z]]), { out: b, hi: [1], edge: .012 }); for (const x of [16.9, -16.9]) line(k, [x, 35, z], [x, 81.6, z], b, .35); line(k, [-16.8, 35.1, z], [16.8, 35.1, z], b, .3); for (const x of [16, -16]) bar(k, [x, 65, z + .5], [x, 81.8, z + .5], 1.9, 1); for (const y of [65.6, 81.2]) bar(k, [-16.8, y, z + .5], [16.8, y, z + .5], 1, 1.5)
  k.clear(() => plate(k, both2([[15.2, 66, z + .5], [15.2, 80.6, z + .5]]), { out: b, th: .2, m: 'glass' }), { cells: 0, full: .28 }); k.one(() => { for (const y of [39, 62.6, 77]) at(k, -17, y, z - .3, () => { box(k, 2.4 * I, 2.4 * I, .8 * I, { b: 0 }); k.at(0, -1.4 * I, -.4 * I, () => k.rod(.4 * I, 2.8 * I, { axis: 'y', m: 'metal', n: 6 })) }) }); at(k, 14, 57, z - .2, () => { box(k, 1.8 * I, 3 * I, .6 * I, { m: 'metal', b: .003 }); pipe(k, P([[0, 0, -.3], [0, 0, -1.5], [-3.4, 0, -1.6]]), .009, 'metal', 5) })
  blk(k, 0, 33.4, -134.2, 50, 1.6, 1.6); blk(k, 0, 29.5, -133.2, 34, 5, 1.6, 'frame', .2); at(k, 0, 29.4, -134, () => { box(k, 4.2 * I, 4.2 * I, .8 * I, { m: 'frame', b: .004 }); pipe(k, P([[0, 0, 0], [0, 0, -2.6], [0, 2, -3.6], [0, 3, -2.4]]), .017, 'metal', 7) })
  // the roof: two low plates, the cover of the opening over the stretchers
  blk(k, 0, 88.3, -52, 40, .5, 30, 'main', .1); blk(k, 0, 88.5, -106, 42, 1.3, 36, 'main', .3); k.mirror(() => blk(k, 21.6, 88.1, -104, 1.1, 1.4, 42, 'frame', 0)); blk(k, 0, 88.9, -124.6, 42, 1, 1.4, 'frame', 0)
  // the left side: ventilator, the rail over the cross, four hooks; filler of the tank
  at(k, S8, 0, 0, () => { at(k, 0, 0, -81.6, () => k.loft([[71, 1.2], [73.2, 3.2], [81.2, 3.2], [81.9, 2.2]].map(([y, d]) => ({ y: y * I, p: [[-.2, -3.6], [-.2, 3.6], [d, 3.6], [d, -3.6]].map(a => a.map(v => v * I)) })), {})); brk(k, .7, 71.3, -81.6, 1.6, 1.4, 6.4, 'ink'); blk(k, .8, 82.6, -99.4, 1.6, 1, 46, 'main', .2); k.one(() => { for (const q of [-85, -96.4, -107.8, -119.2]) at(k, .4, 64.6, q, () => { brick(k, .8 * I, 2.2 * I, 1.1 * I, { m: 'metal' }); k.at(.7 * I, -.8 * I, 0, () => brick(k, .9 * I, .6 * I, 1.1 * I, { m: 'metal' })) }) }); wire(k, [[-.5, 38, -79.2], [2.4, 39.6, -79.2]], 1.1, 'main', 7); spot(k, [2.6, 39.8, -79.2], [1, .55, 0], () => ly(k, [[1.6, 0], [1.6, .7], [0, .9]], { m: 'metal', n: 12 })) })
}
/** Two stretchers, one above the other, on the left inside the heavy utility, their rails and a folded blanket; the attendant's seat and a medical box on the right. */
function stretchers(k) {
  plain(k, () => {
    blk(k, 0, 37.4, -86, 64, .8, 92, 'frame', 0); for (const y of [49, 67.5]) { for (const x of [5.5, 28]) at(k, x, y, -133.5, () => k.rod(.85 * I, 88 * I, { m: 'metal', n: 7 })); blk(k, 16.8, y + .3, -90, 21.6, .8, 74, 'accent', .2); blk(k, 16.8, y + 2, -57.5, 18, 3.2, 9, 'trim', 1.2); blk(k, 16.8, y + 1.4, -112, 20, 2.4, 26, 'panel', .8) } for (const z of [-52, -124]) { bar(k, [4.6, 38, z], [4.6, 81.5, z], 1.1, 1.1, 'metal', [0, 0, 1]); for (const y of [47.8, 66.3]) bar(k, [4, y, z], [32, y, z], 1.3, 1.3, 'metal') }
    blk(k, -20, 47, -66, 16, 4, 16, 'trim', 1); blk(k, -20, 41, -66, 14, 7, 14, 'frame', 0); blk(k, -31.2, 60, -66, 2.6, 18, 16, 'trim', .8); blk(k, -24, 52, -98, 16, 12, 20, 'main', .4); brk(k, -24, 58.3, -98, 7, .3, 7, 'accent')
  })
}

// Car, heavy utility, ambulance, 4x4: Chevrolet C8A with the body 1C3 (HUA), 1942 to 1944, the light field ambulance of the Canadian Army. The nose and the forward-leaning screen of the trucks, but one long steel body like a small bus: two doors a side, closed rear sides with a small red cross in a white disc, round wings over narrow-set wheels, two stretchers inside.
models['ca-truck-cmp-15cwt-ambulance'] = {
  family: 'ca-cmp-truck', real: true, paint: BROWN, paints: {},
  build(rig) {
    cmpChassis(rig, { make: 'c8a', end: -132, r: 16.6 * I, w: 9.25 * I, half: 31, front: 54 })
    const g = rig.add('body', null, k => real(k, () => k.at(0, -2 * I, 54 * I, () => {
      cmpNose(k, { lamp: cmpLamp, wing: WING8, out: 37.7, bumper: 36.5, lights: false })
      cab13(k, { top: LONG, back: false, wide: S8, side: 'glass', step: false, door: (k, id, on, s) => s < 0 && spot(k, on(-22, 53, .1), [1, 0, .04], () => { serial(k, '80 388', .055, { on: id }); k.at(-1.55 * .055 / 4, .01, 0, () => painted(k, id, () => brick(k, .022, .004, .009, { m: 'accent' }))) }) }); cmpCan(k)
      utilityBody(k, { mark: (k, id) => spot(k, [S8, 73, -101], [1, 0, 0], () => redCross(k, id, 6.3)) }); stretchers(k)
    })))
    rig.main = { ...g, mouth: [[0, 1.7 * M, 2.4 * M]] }; return {}
  },
}

// ---------------------------------------------------------------- the welding truck
const FLOOR = 39, D0 = -56, D1 = -142, HL = 28, HR = -30, H1 = -134
/** A row of louvres on a wall that looks along n, around [x, y, z]: n of them, each w long. along: the way they run. */
const louvres = (k, [x, y, z], n, count, w, gap = 1.1) => k.one(() => { for (let i = 0; i < count; i++) spot(k, [x, y + (i - (count - 1) / 2) * gap, z], n, () => k.at(0, .15 * I, 0, () => brick(k, w * I, .5 * I, .55 * I, { m: i % 2 ? 'main' : 'main' }), [.5, 0, 0])); for (let i = 0; i < count; i++) { const q = y + (i - (count - 1) / 2) * gap - .45, e = cross(n, [0, 1, 0]).map(v => v * w / 2); line(k, [x - e[0], q, z - e[2]], [x + e[0], q, z + e[2]], n, .4) } })
/** The platform of the machinery trucks: a floor in a channel, plates over the wheels with a cut like a trapezoid, two hoop sockets, boxes below, flaps behind the wheels. */
export function machineBed(k) {
  const mid = (D0 + D1) / 2, len = D0 - D1; blk(k, 0, FLOOR - .8, mid, 85.6, 1.4, len - .4, 'main', 0); for (const z of [-60, -80, -122, -138]) blk(k, 0, 35, z, 78, 3.6, 3, 'frame', 0); for (const z of [D0, D1]) blk(k, 0, 36.8, z, 86, 4.4, 1, 'main', .2)
  k.mirror(s => {
    const x = 43, zb = s > 0 ? D1 : -121.4, yt = s > 0 ? 50 : 46, on = ([z, y]) => [x, y, z]
    plate(k, [[D0, 34.6], [D0, FLOOR], [-81, FLOOR], [-81, yt], [zb, yt], ...(s > 0 ? [] : [[zb, FLOOR], [D1, FLOOR]]), [D1, 34.6], [-123.5, 34.6], [-112, 42.6], [-90, 42.6], [-78.5, 34.6]].map(on), { out: [1, 0, 0], th: .4, hi: [2] }); blk(k, x - 6, yt - .2, (-81 + zb) / 2, 12.4, .5, -81 - zb, 'main', 0); plate(k, [[30.6, FLOOR, -81], [x, FLOOR, -81], [x, yt, -81], [30.6, yt, -81]], { out: [0, 0, 1], th: .4 }); plate(k, [[30.6, FLOOR, zb], [x, FLOOR, zb], [x, yt, zb], [30.6, yt, zb]], { out: [0, 0, -1], th: .4 })
    blk(k, 37, 27.6, -69, 12, 13, 21.6, 'main', .4); line(k, [43, 27.8, -58.3], [43, 27.8, -79.7], [1, 0, 0], .35); blk(k, 36.4, 31.6, -132.5, 12, 5.6, 12, 'main', .4); line(k, [42.5, 33.2, -126.8], [42.5, 33.2, -138.3], [1, 0, 0], .22)
    { const q = [[-119, 34], [-122.6, 27], [-125, 19.6], [-126, 12.6]]; pressed(k, q.map(([z, y]) => [[29, y, z], [42.6, y, z]].map(a => a.map(v => v * I))), { th: .01, up: [0, 0, -1], m: 'rubber', low: 'rubber' }) }
    at(k, 27.5, 33.4, D1 - .6, () => { box(k, 3 * I, 2.6 * I, 1.8 * I, { b: .005 }); k.at(0, 0, -.9 * I, () => k.lathe([[0, -.01], [.024, -.006], [.024, 0]], { axis: 'z', m: 'panel', n: 10 })) })
  })
  blk(k, 0, 30.5, D1 + 1, 34, 6, 1.6, 'frame', .2); at(k, 0, 30.3, D1, () => { box(k, 4.6 * I, 4.6 * I, .8 * I, { m: 'frame', b: .004 }); pipe(k, P([[0, 0, 0], [0, 0, -3], [0, 2.2, -4.2], [0, 3.4, -3]]), .018, 'metal', 7) })
}
/** Three hoops of pipe without their cover, with two rails a side: bows = where they stand, half w apart, from y0 up to top; the middle one stands at foot. */
export function bareHoops(k, { bows = [-57.2, -100, -139.8], w = 42.3, y0 = 36, top = 94, foot = 46 } = {}) {
  for (const [j, z] of bows.entries()) wire(k, both2([[w, j % 2 ? foot : y0, z], [w, 60, z], [w, top - 9, z], [w - 1.6, top - 4, z], [w - 6, top - 1.2, z], [w * .4, top, z], [0, top + .3, z]]).filter((_, i) => i !== 7), .62, 'main', 6); k.mirror(() => { for (const [x, y] of [[w, top - 9.5], [w - 7, top - 1]]) bar(k, [x, y, bows[0]], [x, y, bows[bows.length - 1]], .9); for (const [j, z] of bows.entries()) blk(k, w, j % 2 ? foot + 1 : 37, z, 1.8, j % 2 ? 2.4 : 4.6, 2, 'metal', .2) })
}
/** A locker with a lid and its hasps, its foot at y: on the side s it looks out. */
const locker = (k, x, y, z, w, h, l, s = -1, hasps = 1) => { blk(k, x, y + h / 2, z, w, h, l, 'main', .3); const f = x + s * w / 2; line(k, [f, y + h - 1.9, z + l / 2 - .3], [f, y + h - 1.9, z - l / 2 + .3], [s, 0, 0], .28); for (let i = 0; i < hasps; i++) at(k, f + s * .4, y + h - 3.4, z + (hasps > 1 ? (i - .5) * l * .34 : 0), () => { box(k, .9 * I, 3.6 * I, 1.4 * I, { m: 'metal', b: .003 }); k.at(s * .5 * I, -1.4 * I, 0, () => box(k, .9 * I, 1.6 * I, 1.7 * I, { m: 'frame', b: .004 })) }) }
/** Loops of cable that hang from a hook at [x, y, z]: n of them, down by h, w wide along Z. */
const cableLoops = (k, [x, y, z], h, w, n = 4) => { for (let i = 0; i < n; i++) { const a = h * (1 - i * .07), b = w / 2 * (1 - i * .1), e = -.5 * i; wire(k, [[x + e * .5, y, z], [x - .6 + e, y - a * .2, z + b * .8], [x - .6 + e, y - a * .62, z + b], [x - .4 + e, y - a * .95, z + b * .4], [x - .4 + e, y - a, z], [x - .4 + e, y - a * .95, z - b * .4], [x - .6 + e, y - a * .62, z - b], [x - .6 + e, y - a * .2, z - b * .8], [x + e * .5, y, z]], .5, 'ink', 5) } }
/** The welding set in its steel housing: a Ford V-8 behind and the generator in front, open to the right. */
export function weldingSet(k) {
  const lid = z => [[HL, 74, z], [HL - .6, 76.4, z], [HL - 5, 78.6, z], [10, 79.7, z], [-1, 80, z], [-12, 79.7, z], [HR + 5, 78.6, z], [HR + .6, 76.4, z], [HR, 74, z]].map(a => a.map(v => v * I)); husk(k, [lid(D0), lid(-95), lid(H1)], { mid: [0, 50 * I], th: .01, crease: .5 }); for (const [z, n] of [[D0, 1], [H1, -1]]) plate(k, [[HL, FLOOR, z], [HL, 74, z], [HL - 5, 78.6, z], [-1, 79.9, z], [HR + 5, 78.6, z], [HR, 74, z], [HR, FLOOR, z]], { out: [0, 0, n] })
  // the left side, closed, with its louvres; the right with posts, a rail and the louvred corner
  plate(k, [[HL, FLOOR, D0], [HL, 74.2, D0], [HL, 74.2, H1], [HL, FLOOR, H1]], { out: [1, 0, 0] }); bar(k, [HL + .2, 73.6, D0], [HL + .2, 73.6, H1], .7, 1.2); for (const [y, z, c, w] of [[67.5, -72, 5, 15], [67.5, -124.5, 5, 7], [54, -124.5, 4, 7]]) louvres(k, [HL, y, z], [1, 0, 0], c, w)
  bar(k, [HR, 73, D0], [HR, 73, H1], 1.2, 2.4); for (const [z, w] of [[D0 - .9, 2], [-94, 3.6]]) blk(k, HR, 56.4, z, 1.1, 34.6, w, 'main', .2); plate(k, [[HR, FLOOR, -127.6], [HR, 74, -127.6], [HR, 74, H1], [HR, FLOOR, H1]], { out: [-1, 0, 0] }); louvres(k, [HR, 63, -131], [-1, 0, 0], 11, 5, 1.5)
  k.one(() => { for (const [x, z] of [[HL - 4, -70], [HL - 4, -84], [HL - 4, -124], [HR + 4, -72], [HR + 4, -90], [HR + 4, -126]]) at(k, x, 78.8, z, () => { k.lathe([[.9 * I, 0], [.9 * I, 1.2 * I], [1.3 * I, 1.3 * I], [1.3 * I, 2 * I], [0, 2.1 * I]], { n: 7, m: 'metal' }) }) })
  // the arch behind, in front of the radiator, with its slats
  { const A = [[-14.6, 40.5], [-14.6, 71], [-12.6, 75], [-8.6, 76.8], [6.6, 76.8], [10.6, 75], [12.6, 71], [12.6, 40.5]].map(([x, y]) => [x, y, H1 - .15]), b = [0, 0, -1]; plate(k, A, { out: b, m: 'ink', inner: null, th: .1 }); k.one(() => { for (let i = 0; i < 17; i++) { const y = 42 + i * 2.1; bar(k, [y > 74 ? -11 : -14.2, y, H1 - .4], [y > 74 ? 9 : 12.2, y, H1 - .4], .8, .9) } }); for (let i = 0; i < 7; i++) bar(k, A[i].map((v, j) => (j > 1 ? v - .4 : v)), A[i + 1].map((v, j) => (j > 1 ? v - .4 : v)), 1, 1.2, 'main', b) }
  plain(k, () => {
    blk(k, 0, FLOOR + .6, -95, 56, 1, 76, 'frame', 0)
    // the engine: block, two banks of heads with their studs, carburettor, fan, hoses, radiator
    blk(k, -2, 50, -111, 15, 16, 24, 'frame', 1); for (const q of [1, -1]) at(k, -2 + q * 9.4, 58.4, -111, () => { box(k, 10 * I, 3.6 * I, 24 * I, { m: 'metal', b: .01 }); k.one(() => { for (let i = 0; i < 8; i++) for (const e of [1, -1]) k.at(e * 3.9 * I, 1.8 * I, (i - 3.5) * 2.9 * I, () => k.lathe([[.6 * I, 0], [0, .5 * I]], { n: 5, m: 'frame' })) }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 1.8 * I, (i - 1.5) * 5.6 * I, () => k.lathe([[.8 * I, 0], [.5 * I, 1.8 * I], [0, 2 * I]], { n: 6, m: 'ink' })) }) }, [0, 0, -q * .7]); blk(k, -2, 62, -110, 7, 4, 14, 'frame', .5); at(k, -2, 64, -108, () => ly(k, [[2.2, 0], [2.2, 2.4], [5, 2.8], [5, 5.6], [0, 6]], { m: 'ink', n: 14 })); blk(k, -26, 65, -103, 4, 9, 9, 'metal', .4); k.one(() => { for (const q of [-2, 2]) spot(k, [-28.1, 66, -103 + q], [-1, 0, 0], () => ly(k, [[1.1, 0], [0, .2]], { m: 'ink', n: 8 })) })
    for (const q of [1, -1]) wire(k, [[-2 + q * 14.5, 54, -101], [-2 + q * 15, 47, -104], [-2 + q * 11, 43, -118]], 1.3, 'panel', 7); blk(k, -1, 60, -129.5, 30, 34, 4, 'ink', .3); wire(k, [[-8, 64, -122], [-9, 68, -126], [-9, 70, -128]], 1.2, 'rubber', 7); wire(k, [[-16, 48, -119], [-20, 46, -125], [-20, 46, -129]], 1.3, 'rubber', 7)
    // the generator, a drum with its end bell and the slots in it
    at(k, -2, 53, -96, () => { k.lathe([[0, 0], [7, 0], [10, 2], [10.6, 4], [10.6, 25], [10, 26.4], [7.5, 30], [4, 31], [0, 31]].map(a => a.map(v => v * I)), { axis: 'z', m: 'metal', n: 20, hi: [2, 4] }); k.one(() => around(10, a => k.at(Math.cos(a) * 9 * I, Math.sin(a) * 9 * I, 28.4 * I, () => brick(k, 1.2 * I, 1.2 * I, .3 * I, { m: 'ink' })))) }); blk(k, -2, 42, -84, 18, 5, 20, 'frame', 0)
  })
  // the control panel with its dials; the loops of cable
  plate(k, [[HR + .6, 61.4, -58], [HR + .6, 72.4, -58], [HR + .6, 72.4, -77], [HR + .6, 61.4, -77]], { out: [-1, 0, 0], m: 'frame' }); for (const [z, y, r, m] of [[-62.2, 66.6, 3.1, 'metal'], [-72, 66.4, 3.3, 'accent'], [-67.2, 68.8, 1.6, 'metal']]) spot(k, [HR - .1, y, z], [-1, 0, 0], () => { ly(k, [[r, 0], [r, .6], [r * .86, .7]], { n: 16, m: 'metal' }); ly(k, [[r * .9, .6], [0, .62]], { n: 16, m }); ly(k, [[r * .34, .6], [r * .34, .8], [0, .9]], { n: 10, m: 'ink' }) })
  bar(k, [HR - .6, 60.8, D0], [HR - .6, 60.8, -93], .7, 1.4, 'metal'); blk(k, HR - .8, 75, -83, 2, 2, 1.4, 'metal', .2); cableLoops(k, [HR - 2.2, 74.4, -83], 30, 11, 5); wire(k, [[HR - 1, 72, -60], [HR - 3, 66, -58.4], [HR - 7, 54, -57.4], [HR - 10, 44, -57]], .45, 'ink')
}
// Truck, 15-cwt, 4x4, machinery "KL": Ford F15A with an electric welding set, the travelling workshop of RCEME in 1943 to 1945, its tarpaulin taken off for work. Behind the Ford nose (square mesh, curved top, oval badge) stands a louvred steel house with a V-8 and a generator, open to the right: dials, a hank of cable, lockers and a grinder there; the spare wheel, a folded table and a vice on the left, bare hoops over all.
models['ca-truck-cmp-15cwt-workshop'] = {
  family: 'ca-cmp-truck', real: true, paint: OLIVE, paints: {},
  build(rig) {
    cmpChassis(rig, { make: 'ford', end: -139 })
    const g = rig.add('body', null, k => real(k, () => k.at(0, 0, FRONT, () => {
      cmpNose(k, { make: 'ford', lamp: (k, s) => (s > 0 ? cmpMasked(k) : cmpLamp(k)) }); cab13(k, { side: 'glass', open: false, door: (k, id, on) => spot(k, on(-9, 62, .1), [1, 0, .068], () => words(k, 'S', .045, { on: id })) })
      machineBed(k); weldingSet(k); bareHoops(k)
      // right: lockers and the grinder
      locker(k, -35.2, 46.4, -101, 11.6, 11.6, 44, -1, 2); line(k, [-41, 46.8, -101], [-41, 57.8, -101], [-1, 0, 0], .35); locker(k, -34.8, FLOOR, -67, 13, 12.4, 22.6, -1, 1); at(k, -34.8, 53.9, -66.5, () => { k.at(0, 0, 0, () => k.rod(2.3 * I, 7 * I, { m: 'main', n: 12 }), [0, 0, 0]); for (const z of [-3.2, 8.4]) at(k, 0, 0, z, () => k.lathe([[0, -.5], [2.7, -.5], [2.7, .5], [0, .5]].map(a => a.map(v => v * I)), { axis: 'z', m: 'metal', n: 16 })); blk(k, 0, -1.7, 3.5, 4, 1.8, 6, 'frame', .2); at(k, 0, 0, -3.6, () => k.rod(.5 * I, 12.6 * I, { m: 'metal', n: 6 })) })
      // left: the spare wheel between its arms, the folded table, the plate with the vice
      at(k, 35.2, 69, -101, () => cmpWheel(k, R, W, { make: 'ford', spare: true })); for (const q of [1, -1]) { plate(k, [[41, 50, -101 + q * 20.5], [41, 50, -101 + q * 16], [41, 75, -101 + q * 13.4], [41, 75, -101 + q * 16.4]], { out: [1, 0, 0], th: .6 }); bar(k, [41, 74, -101 + q * 15], [29, 74, -101 + q * 15], 1.2, 2); blk(k, 35, 51.4, -101 + q * 17.6, 12, 3, 3.4, 'main', .3); blk(k, 42, 50.6, -101 + q * 19.6, 2.4, 2.4, 3.4, 'metal', .3) } at(k, 39.6, 69, -101, () => lx(k, [[3.4, -.4], [3.4, .3], [1.5, .5], [1.5, 1.6], [0, 1.8]].map(a => a.map(v => v * I)), { m: 'metal', n: 12 }))
      for (const [x, d] of [[39, 0], [36.4, .8]]) blk(k, x, 56.6 - d, -59.2 - d, 1, 33.6, 7.6, 'metal', .15); screws(k, [39.5, 71.4, -59.2], [39.5, 42, -59.2], 2, [1, 0, 0], .5)
      plate(k, [[38, FLOOR, -65.4], [38, 57.6, -63.4], [38, 57.6, -80.2], [38, FLOOR, -77.4]], { out: [1, 0, 0], th: .5 }); blk(k, 33, 57.4, -71.8, 10, 1, 16, 'main', .2); at(k, 34.6, 58, -72, () => { ly(k, [[3, 0], [3, 1], [2, 1.4], [2, 2.6]], { m: 'metal', n: 12 }); blk(k, 0, 4.2, 1.2, 3.2, 3.6, 5.4, 'metal', .5); blk(k, 0, 5.6, 4.8, 5, 3.4, 1.3, 'metal', .2); blk(k, 0, 5.6, 7, 5, 3.4, 1.3, 'metal', .2); blk(k, 0, 4, 9, 2, 2, 5, 'metal', .3); at(k, 0, 4, 11.6, () => { k.rod(.7 * I, 1.8 * I, { m: 'metal', n: 8 }); wire(k, [[-3.4, 0, 1], [3.4, 0, 1]], .32, 'metal', 5) }) })
      // the folded screens before the housing, the tank on the right
      for (const z of [-51.4, -53.4]) { blk(k, 0, 56.4, z, 60, 34, .7, 'frame', 0); for (const q of [1, -1]) bar(k, [30 * q, 39.4, z], [30 * q, 73.8, z], 1, 1.1); bar(k, [-30, 73.4, z], [30, 73.4, z], 1.1, 1) }
    })))
    rig.main = { ...g, mouth: [[0, 1.7 * M, 2.4 * M]] }; return {}
  },
}

// ---------------------------------------------------------------- the anti-aircraft truck
/** The wheel of the 20 mm mount: a pressed disc with a ring of sixteen holes on a road tyre. */
export const mountWheel = (k, r = 13.5 * I, w = 5 * I) => { const h = w / 2; tire(k, r, w, { tread: 'road', rim: .68 }); lx(k, [[.7, .6], [.73, .86], [.68, .92], [.62, .6], [.46, .5], [.4, .86], [.24, 1.02], [0, 1.06]].map(([a, b]) => [a * r, b * h]), { n: 22, hi: [1] }); k.one(() => around(16, a => k.at(h * .6, 0, 0, () => k.at(0, r * .55, 0, () => lx(k, [[1, 0], [0, .003]], { n: 7, m: 'ink' }), [0, 0, 0], [1, r * .055, r * .045]), [a, 0, 0]))); lx(k, [[0, -h * .6], [r * .7, -h * .7]], { n: 16, m: 'frame' }) }
const TZ = -121, TH = 49
/** The platform for the 20 mm gun (body 2L1): lockers behind the cab under a guard of pipe, the gun's road wheels hung outside, wheel houses with sloping sides, the octagonal base with its clamps, low boards behind. number: on the right rear board. */
export function gunBed(k, { number } = {}) {
  let board
  blk(k, 0, 38.2, -102.5, 84, 1.6, 79, 'main', 0); for (const z of [-64, -84, -121, -140]) blk(k, 0, 34.8, z, 78, 5, 3, 'frame', 0); blk(k, 0, 36.6, -62.4, 86, 4.6, 1, 'main', .2)
  const box3 = (x0, x1, y0, y1, doors = 1) => { blk(k, (x0 + x1) / 2, (y0 + y1) / 2, -74, Math.abs(x1 - x0), y1 - y0, 19.6, 'main', .4); const b = [0, 0, -1], z = -83.85, d = Math.min(x0, x1) + 1, e = Math.max(x0, x1) - 1; for (const [p, q] of [[[d, y0 + 1], [d, y1 - 1]], [[e, y0 + 1], [e, y1 - 1]], [[d, y0 + 1], [e, y0 + 1]], [[d, y1 - 1], [e, y1 - 1]]]) line(k, [...p, z], [...q, z], b, .3); k.one(() => { for (let i = 0; i < doors; i++) brk(k, lerp(d, e, (i + .5) / doors), y1 - 4.5, z - .4, 1.6, 3, .8, 'metal') }) }
  box3(-22, 22, 51.5, 70, 2); blk(k, 0, 46, -74, 40, 10, 12, 'frame', 0)
  k.mirror(s => {
    box3(22.4, 41, 46, 76); line(k, [41, 73.4, -64.6], [41, 73.4, -83.4], [1, 0, 0], .3); blk(k, 36, 42.4, -74, 8, 7.4, 14, 'frame', 0)
    // the guard: a hoop across behind the cab, its sides fall to the back
    wire(k, [[41.4, 39, -62.6], [41.4, 78, -62.6], [41.4, 84, -62.6], [40, 86.6, -62.6], [37, 87.4, -62.6], [20, 87.4, -62.6], [0, 87.4, -62.6]], .85, 'main', 7); wire(k, [[40.6, 86.4, -62.9], [40.8, 84.6, -72], [40.8, 82.4, -81], [41, 80.4, -84], [41.2, 77, -85], [41.2, 47, -85]], .8, 'main', 7); bar(k, [41, 79.4, -62.6], [41, 77.6, -85], .9)
    // the road wheel of the gun on its stub, held by two clips
    at(k, 43.6, 38.5, -73, () => { mountWheel(k); k.one(() => { for (const e of [1, -1]) { brk(k, 2.7, .6, e * 10.4, .5, 1.3, 5.6, 'metal'); brk(k, .4, .6, e * 13.4, 5, 1.3, .6, 'metal') } }) })
    // the wheel house: flat top, sloping side, sloped ends
    plate(k, [[23.6, 48, -87], [38, 48, -87], [38, 48, -119], [23.6, 48, -119]], { out: [0, 1, 0], th: .4, hi: [1] }); plate(k, [[38, 48, -87], [43.6, 40.5, -84.6], [43.6, 40.5, -121.4], [38, 48, -119]], { out: [1, .7, 0], th: .4 }); for (const [a, b, n] of [[-87, -84.6, 1], [-119, -121.4, -1]]) plate(k, [[23.6, 48, a], [38, 48, a], [43.6, 40.5, b], [43.6, 38, b], [23.6, 38, b]], { out: [0, .2, n], th: .4 }); plate(k, [[23.6, 48, -87], [23.6, 48, -119], [23.6, 39, -121.4], [23.6, 39, -84.6]], { out: [-1, 0, 0], th: .4 })
    plate(k, [[43.6, 40.5, -84.6], [43.6, 40.5, -121.4], [43.6, 36.4, -121.4], [43.6, 36.4, -119.6], [39.9, 39.6, -112].map((v, i) => (i ? v : 43.6)), [43.6, 39.6, -92], [43.6, 36.4, -86], [43.6, 36.4, -84.6]], { out: [1, 0, 0], th: .4 })
    // the boards behind, the ramp bracket under them, the flap, the lamp
    k.one(() => { for (const x of [26.4, 33, 39.6]) blk(k, x, 39.4, -132.2, 6.4, 1.6, 21.6, 'main', .15) }); blk(k, 42.6, 36.4, -132.2, 1.6, 6.4, 21.8, 'main', .2); blk(k, 33, 35.4, -143, 20.8, 8, 1.4, 'main', .2); board = k.piece; screws(k, [24, 37.6, -143.8], [24, 33.2, -143.8], 2, [0, 0, -1], .5); screws(k, [41.6, 37.6, -143.8], [41.6, 33.2, -143.8], 2, [0, 0, -1], .5)
    for (const x of [21.6, 29.6]) { blk(k, x, 27, -143.8, 1.6, 15, .8, 'main', .15); screws(k, [x, 33.6, -144.3], [x, 31.6, -144.3], 2, [0, 0, -1], .36, 'metal') } blk(k, 25.6, 20, -143.8, 9.6, 1.2, .8, 'main', .15)
    plate(k, [[29.5, 31.6, -121.4], [41.5, 31.6, -121.4], [41.5, 15.4, -122.6], [29.5, 15.4, -122.6]], { out: [0, 0, -1], m: 'main', inner: 'frame', th: .3 }); at(k, 15.6, 30, -142, () => { box(k, 3 * I, 2.6 * I, 1.8 * I, { b: .005 }); k.at(0, 0, -.9 * I, () => k.lathe([[0, -.01], [.024, -.006], [.024, 0]], { axis: 'z', m: 'panel', n: 10 })) })
  })
  // the wooden box on the left wheel house, the tool box on the right behind the cab, the two ramp tubes and the hand winch under the lockers
  blk(k, 30, 51, -106.5, 12.6, 5.8, 24, 'trim', .3); k.one(() => { for (const z of [-98, -115]) brk(k, 30, 51, z, 13, 6.1, 1.4, 'trim') }); line(k, [36.3, 51, -94.8], [36.3, 51, -118.2], [1, 0, 0], .2)
  locker(k, -33, 41.4, -55.4, 14, 12, 9.6, -1, 1); for (const y of [34.6, 37.8]) at(k, -42, y, -57.4, () => { k.at(0, 0, 0, () => k.rod(1.3 * I, 66 * I, { axis: 'x', m: 'metal', n: 10 })); lx(k, [[1, -.05], [0, -.05]].reverse().map(([a, b]) => [a * I, b * I]), { m: 'ink', n: 10 }) })
  at(k, 20, 44.6, -62, () => { k.at(-6 * I, 0, 0, () => k.rod(2.4 * I, 12 * I, { axis: 'x', m: 'metal', n: 12 })); wire(k, [[6.5, 0, 0], [8, 0, 0], [8, 7, 1.5], [11, 7, 1.5]], .5, 'metal', 6) })
  // the rear face: a higher part in the middle with its bolted plates
  blk(k, 0, 37.3, -143, 45, 12, 1.5, 'main', .2); for (const x of [-15, 0, 15]) { blk(k, x, 37.4, -144, 11.4, 10.6, .5, 'main', .15); for (const e of [-4, 4]) screws(k, [x + e, 41.4, -144.3], [x + e, 33.4, -144.3], 3, [0, 0, -1], .42) } for (const x of [-4.4, 4.4]) bar(k, [x, 42, -144.2], [x, 42, -146], .8, .8, 'metal'); bar(k, [-5, 42, -146], [5, 42, -146], .8, .8, 'metal')
  if (number) spot(k, [-33, 35.6, -143.75], [0, 0, -1], () => serial(k, number, .068, { on: board }))
  blk(k, 0, 29.4, -141, 34, 5, 1.6, 'frame', .2); at(k, 0, 29.2, -142, () => { box(k, 4.6 * I, 4.6 * I, .8 * I, { m: 'frame', b: .004 }); pipe(k, P([[0, 0, 0], [0, 0, -3], [0, 2.2, -4], [0, 3.4, -2.8]]), .018, 'metal', 7) })
  // the octagonal base with a clamp at every side
  at(k, 0, 0, TZ, () => { const o = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * PI * 2; return [Math.sin(a) * r * I, Math.cos(a) * r * I] }); k.loft([{ y: 39 * I, p: o(23) }, { y: 44.4 * I, p: o(23) }, { y: 44.8 * I, p: o(22.6), hi: true }, { y: 44.8 * I, p: o(21.4) }, { y: 47.6 * I, p: o(21.4) }], {}); around(8, a => k.at(0, 0, 0, () => { blk(k, 0, 46, 21.2, 4.2, 2.4, 3, 'metal', .3); blk(k, 0, 47.9, 19.6, 2.6, 1.2, 4, 'metal', .2); at(k, 0, 47.4, 21.6, () => ly(k, [[.9, 0], [.9, 1], [.5, 1.1], [.5, 2], [0, 2.1]], { m: 'metal', n: 7 })) }, [0, a, 0])) })
}
/** Where the 20 mm gun tilts on the Universal Mounting: inches above its turntable and before the middle. */
export const UNIVERSAL = [0, 16, 8]
/** The Universal Mounting Mk I for Polsten, Oerlikon or Hispano, all that turns but does not tilt, y = 0 at the top of its turntable: ribbed turntable, two side plates, the flat gear case at the left with a hand wheel at each side, a seat with a back on two rails, the linked sight with its ring. up: how far the gun points up, for the bar of the sight. Inches inside. */
export function universalMount(k, { up = .6 } = {}) {
  ly(k, [[20, -1.4], [20.2, -1.2], [20.2, -.2], [19.8, 0], [0, 0]], { n: 32, hi: [2] }); const id = k.piece; painted(k, id, () => around(24, a => k.at(0, 0, 0, () => { begin(k, 'frame'); const q = (x, z) => [x * I, .0035, z * I]; k.quad(q(-.16, 19), q(.16, 19), q(.1, 7), q(-.1, 7), [0, 1, 0]) }, [0, a, 0]))); k.one(() => around(8, a => at(k, Math.sin(a) * 18.4, 0, Math.cos(a) * 18.4, () => ly(k, [[.7, 0], [.6, .4], [0, .5]], { n: 6, m: 'metal' })), .2)); ly(k, [[7, 0], [6.6, 1.2], [5, 1.5], [0, 1.5]], { n: 20, hi: [0] })
  // the rails that carry the seat, the cross bars, foot plates
  k.mirror(() => { blk(k, 6.6, 3, -11, 1.4, 3, 51, 'main', .15); blk(k, 11, 2.6, 5, 7, .7, 9.5, 'frame', .15); bar(k, [6.6, 2.4, 1], [14, 2.4, 1], 1, 1, 'frame'); bar(k, [6.6, 2.4, 9], [14, 2.4, 9], 1, 1, 'frame') }); for (const z of [13.6, -9, -22, -35.6]) blk(k, 0, 3, z, 13.4, 2.4, 1.4, 'main', 0)
  // the frame: two side plates with holes, tie bars, the axle
  k.mirror(s => { plate(k, [[5.2, 1.5, 13], [5.2, 9, 14], [5.2, 15, 12], [5.2, 18.6, 9.6], [5.2, 18.6, 6.2], [5.2, 15, 1], [5.2, 12, -6], [5.2, 4.4, -8.6], [5.2, 1.5, -8.6]], { out: [1, 0, 0], th: .6, hi: [1, 2, 3] }); k.one(() => { for (const [y, z, r] of [[9, 8.6, 1.7], [7.6, 2, 2], [6.6, -4, 1.4]]) at(k, 5.25, y, z, () => lx(k, [[r * I, 0], [0, .002]], { n: 12, m: 'ink' })) }); at(k, 5.3, 16, 8, () => lx(k, [[2.2, 0], [2.2, .5], [1.4, .8], [1.4, s > 0 ? .9 : 1.8], [0, s > 0 ? .9 : 1.9]].map(a => a.map(v => v * I)), { n: 14, m: 'metal', hi: [1] })) })
  for (const [y, z] of [[4, 11], [13, 12.4], [5, -7], [11.6, -5]]) at(k, -5, y, z, () => k.rod(.7 * I, 10 * I, { axis: 'x', m: 'metal', n: 7 }))
  // the gear case, flat, with its seam and the screws along its edge
  { const C = [[14, 12], [13.1, 17], [9.6, 21.4], [4, 24.8], [-2, 26.4], [-6.6, 26], [-8.6, 23], [-7.2, 17.6], [-3, 10.6], [1.6, 5.4], [6, 3.6], [11, 5.4], [13.4, 8.4]], m = [3, 15.6], q = (t, x) => C.map(([z, y]) => [x, m[1] + (y - m[1]) * t, m[0] + (z - m[0]) * t].map(v => v * I)), o = [1, 0, 0]; husk(k, [[...q(1, 6.3), q(1, 6.3)[0]], [...q(1, 9), q(1, 9)[0]], [...q(.93, 9.8), q(.93, 9.8)[0]]], { mid: [6 * I, 15.6 * I, 3 * I], crease: .5 }); panel(k, q(.93, 9.8), { out: o, th: .004, inner: null }); panel(k, q(1, 6.3), { out: [-1, 0, 0], th: .004, inner: null }); for (let i = 0; i < 13; i++) { const a = C[i], b = C[(i + 1) % 13]; bar(k, [7.2, a[1], a[0]], [7.2, b[1], b[0]], .7, .7, 'main', o) } at(k, 9.8, 16, 8, () => lx(k, [[2.4, 0], [2.2, .5], [0, .6]].map(a => a.map(v => v * I)), { n: 14, m: 'metal' })) }
  // the two hand wheels on the shaft above it
  k.mirror(s => put(k, P([[10.6, 27.6, -9]])[0], [.34, .35, -1], () => { const r = 6 * I; k.lathe([[r - .011, 0], [r, -.011], [r + .011, 0], [r, .011], [r - .011, 0]], { m: 'metal', n: 20 }); k.one(() => around(4, a => k.at(0, 0, 0, () => k.at(0, 0, r / 2, () => brick(k, .022, .01, r, { m: 'metal' })), [0, a, 0]))); ly(k, [[1.1, -4], [1.1, .5], [0, .7]], { m: 'frame', n: 9 }); k.at(0, 0, r, () => k.lathe([[.013, 0], [.016, .07], [0, .08]], { m: 'trim', n: 8 })) })); bar(k, [-9.6, 26, -5], [9.6, 26, -5], 1.4, 1.4, 'frame'); k.mirror(() => bar(k, [5, 12, -4], [5.4, 26.6, -5], 1.6, 1.6))
  // the seat: a pan on two struts, a curved back with its cushion
  k.mirror(() => { bar(k, [6.6, 3.6, -17], [6.4, 11, -18], 1, 1.2); bar(k, [6.6, 3.6, -33], [6.4, 11, -32.4], 1, 1.2); wire(k, [[7, 11.6, -14], [7.4, 11.6, -33], [7.6, 13.2, -37], [7.8, 22, -39.4], [7.4, 29.6, -40.2], [5, 31, -40.4]], .6, 'main', 6) }); bar(k, [-5.4, 31, -40.4], [5.4, 31, -40.4], 1.1)
  at(k, 0, 13, -24.5, () => box(k, 16 * I, 3 * I, 18 * I, { m: 'trim', b: 1.1 * I }), [-.06, 0, 0]); at(k, 0, 22.6, -37.6, () => box(k, 15 * I, 15 * I, 2.8 * I, { m: 'trim', b: 1 * I }), [-.1, 0, 0]); blk(k, 0, 11.4, -24.5, 16.6, .5, 19, 'frame', 0)
  // the sight: a bent arm, two links to the head before the gunner's eye, the bar with its ring that follows the gun
  const e = [Math.sin(up), Math.cos(up)], H = [0, 50.6, -24.6], on = (d, h = 0, x = 0) => [x, H[1] + e[0] * d + e[1] * h, H[2] + e[1] * d - e[0] * h]
  k.mirror(() => wire(k, [[4.6, 26.4, -5], [4.6, 31, -5.6], [4, 36, -5], [3.6, 40.4, -3.4], [3.6, 43.8, -3.8]], .9, 'main', 7)); k.mirror(() => { bar(k, [3.6, 43.4, -3.8], [2, 50.6, -24.6], 1.3); bar(k, [4, 35.4, -5.2], [4.4, 38.8, -22], 1.1) }); for (const [y, z, w] of [[43.6, -3.8, 8.6], [38.8, -22, 11], [50.6, -24.6, 5.6]]) at(k, -w / 2, y, z, () => k.rod(.9 * I, w * I, { axis: 'x', m: 'metal', n: 8 })); bar(k, [0, 38.8, -22], [0, 50, -24.4], 1, 1, 'frame'); wire(k, [[5.4, 38.8, -22], [5.4, 36, -23.4], [5.4, 33.6, -23]], .55, 'frame', 5); wire(k, [[-5.4, 38.8, -22], [-5.4, 36, -23.4], [-5.4, 33.6, -23]], .55, 'frame', 5)
  k.mirror(() => bar(k, on(-1, 0, 1), on(13.4, 0, 1), .7, .8)); bar(k, on(13.4, 0, -1.4), on(13.4, 0, 1.4), .8); bar(k, on(6, 0, -1.4), on(6, 0, 1.4), .8); bar(k, on(13.4, 0), on(15.4, 1.4), .8); put(k, P([on(15.6, 2.2)])[0], [0, e[0], e[1]], () => { const r = 2.9 * I; k.lathe([[r - .004, -.004], [r + .004, -.004], [r + .004, .004], [r - .004, .004], [r - .004, -.004]], { m: 'frame', n: 18 }); k.lathe([[.9 * I, -.003], [1.15 * I, -.003], [1.15 * I, .003], [.9 * I, .003], [.9 * I, -.003]], { m: 'frame', n: 12 }); k.one(() => around(4, a => k.at(0, 0, 0, () => k.at(0, 0, r / 2, () => brick(k, .006, .006, r, { m: 'frame' })), [0, a, 0]))) })
}
/** The 20 mm Polsten along +Z, its pivot at 0 (10 inches before its end), 86 inches long, in its cradle with the two balance springs below. Returns the place of the muzzle in metres. */
export function polsten(k) {
  const lz = (p, o) => k.lathe(p.map(a => a.map(v => v * I)), { axis: 'z', m: 'frame', n: 14, ...o })
  blk(k, 0, 0, 2, 3, 3.7, 24, 'frame', .35); lz([[0, -10], [1.5, -10], [1.9, -9.2], [1.9, -4.6], [1.6, -4]], { hi: [1] }); blk(k, 0, 2.2, -6.6, 1.8, 2, 3.4, 'frame', .3); blk(k, 0, -2.4, -5, 1.4, 2.4, 2.4, 'metal', .2); blk(k, 1.7, .4, 4, .5, 1, 14, 'metal', 0); blk(k, -1.7, .4, 4, .5, 1, 14, 'metal', 0); blk(k, 0, 2.2, 11, 3.6, 1.2, 9, 'frame', .2); wire(k, [[0, 1.8, 1], [0, 3.4, .2], [0, 5.2, -1.6]], .4, 'metal', 5)
  // the magazine: a tall box with ribs, a lip where it enters
  at(k, 0, 0, 10.6, () => { blk(k, 0, 3.2, 0, 2.8, 2, 8, 'metal', .2); blk(k, 0, 9, 0, 4, 10, 11.6, 'main', .5); k.one(() => { for (const s of [1, -1]) for (const y of [6.4, 9, 11.6]) brk(k, s * 2.05, y, 0, .3, .5, 10.8) }); blk(k, 0, 14.2, 0, 4.3, .6, 11.9, 'metal', .15) }, [-.1, 0, 0])
  // the spring round the barrel, the sleeve with its slots, the barrel, which runs back at each shot
  lz([[1.35, 14], [1.35, 24]], {}); k.moving('recoil', [0, 0, 0], () => { lz([[0, 22], [1.15, 22], [1.15, 38]], { n: 10 }); k.one(() => { for (let i = 0; i < 13; i++) lz([[1.3, 22.6 + i * 1.15], [1.9, 22.95 + i * 1.15], [1.9, 23.2 + i * 1.15], [1.3, 23.55 + i * 1.15]], { m: 'metal', n: 11 }) }); lz([[1.2, 37.6], [2.1, 37.8], [2.2, 38.4], [2.2, 50.6], [2, 51.6], [1.3, 52], [1.3, 52.4], [1.3, 58.6], [1.15, 58.8], [.86, 74.2], [.88, 74.4], [1.15, 75.9], [.6, 75.9], [.5, 74.6], [0, 74.6]], { n: 16, hi: [1, 4, 11] }); k.one(() => { for (const a of [0, PI / 2, PI, -PI / 2]) k.at(0, 0, 0, () => at(k, 0, 2.18, 44.6, () => brick(k, .9 * I, .12 * I, 6.4 * I, { m: 'ink' })), [0, 0, a + PI / 4]) }); k.one(() => { for (let i = 0; i < 5; i++) lz([[1.28, 53 + i * 1.1], [1.48, 53.3 + i * 1.1], [1.28, 53.6 + i * 1.1]], { m: 'metal', n: 10 }) }) })
  // the cradle: two arms to a collar before the magazine, the springs below with their cross bar
  k.mirror(() => { bar(k, [3.4, -2.6, -2], [2.4, -2.4, 21], 1, 2.2, 'main'); wire(k, [[3, -7.4, 3], [2.8, -6.6, 27.4]], .6, 'metal', 6); k.one(() => { for (let i = 0; i < 12; i++) { const t = i / 12; at(k, lerp(3, 2.8, t), lerp(-7.3, -6.7, t), 5 + i * 1.6, () => lz([[.6, 0], [1.25, .4], [1.25, .7], [.6, 1.1]], { m: 'frame', n: 9 })) } }); plate(k, [[3.6, 1.4, 3], [3.6, 1.4, -3.4], [3.6, -5, -2.6], [3.6, -9, 1.4], [3.6, -9, 4.6], [3.6, -4, 5]], { out: [1, 0, 0], th: .5 }) }); blk(k, 0, -3, 20.4, 6, 3, 1.6, 'main', .2); bar(k, [-4.6, -6.6, 27.6], [4.6, -6.6, 27.6], 1.7, 1.7, 'main'); k.mirror(() => bar(k, [2.2, -6, 27.4], [2, -3.4, 20.6], .9, 1.1)); lz([[1.5, 19.8], [2.3, 19.8], [2.3, 21.4], [1.5, 21.4]], { m: 'main', hi: [1] })
  return [0, 0, 75.9 * I]
}
// Truck, 15-cwt, 4x4, 20 mm A.A.: Ford F15A with the gun platform body, number Z5194984, a mobile light anti-aircraft gun of the British and Canadian Armies in 1944. A Polsten gun without a shield on a turning mount over the rear axle, its gunner behind it in a seat with a back and a linked sight before the eye; lockers for the magazines stand behind the cab under a guard of pipe, and the two road wheels of the gun hang at the sides, for it can be run down on ramps.
models['ca-truck-cmp-15cwt-aa'] = {
  family: 'ca-cmp-truck', real: true, paint: OLIVE, paints: {},
  build(rig) {
    const up = .66, NO = 'Z5194984'; cmpChassis(rig, { make: 'ford', end: -140 })
    rig.add('body', null, k => real(k, () => k.at(0, 0, FRONT, () => {
      cmpNose(k, { make: 'ford', lamp: (k, s) => (s > 0 ? cmpMasked(k) : cmpLamp(k)) }); cab13(k, { side: 'glass', open: false, door: (k, id, on) => spot(k, on(-19.5, 59.6, .06), [1, 0, .068], () => serial(k, NO, .085, { on: id })) }); cmpCan(k)
      at(k, -2, 52.6, -55.2, () => k.at(0, 0, 0, () => cmpWheel(k, R, W, { make: 'ford', spare: true }), [0, PI / 2, 0])); bar(k, [-12, 34, -50], [-12, 34, -61], 2, 3, 'frame'); bar(k, [8, 34, -50], [8, 34, -61], 2, 3, 'frame'); at(k, -2, 52.6, -60.6, () => k.lathe([[3.4, 0], [3.4, -.6], [1.4, -.7], [1.4, -1.8], [0, -1.9]].reverse().map(a => a.map(v => v * I)), { axis: 'z', m: 'metal', n: 10 }))
      gunBed(k, { number: NO }); for (const s of [1, -1]) cmpTank(k, s, { box: false })
    })))
    const tur = rig.node(null, [0, TH * I * M, FRONT * M + TZ * I * M]); rig.add('turret', tur, k => real(k, () => universalMount(k, { up }))); let end
    const g = rig.add('main', rig.node(tur, UNIVERSAL.map(v => v * I * M), [-up, 0, 0]), k => real(k, () => { end = polsten(k) })); rig.main = { ...g, mouth: [end.map(v => v * M)] }; return { tur }
  },
}
