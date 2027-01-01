// The Daimler scout car, called Dingo. Real metres inside real(); +X is its left side, +Z its front, y = 0 the road. Measured from four photographs of Mk II cars that were solved together (wheelbase 1.98 m, width 1.715 m).
import { ShapeUtils, Vector2 } from 'three'
import { lerp, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { begin, face, strap } from './uk-gun-17pdr.js'
import { M, axle, beam, bent, box, brick, painted, panel, pipe, put, real, rivets, roll, seam, tire } from './rolling.js'
import { bren } from './uk-universal-carrier.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI
/** Desert sand of the Eighth Army. trim: brown canvas and wood, panel: red of the signs, metal: the green of a sign, glow: bridge yellow. */
export const SAND = { main: '#c9b182', frame: '#4b453a', trim: '#6f5842', panel: '#a92a27', metal: '#2b7a45', rubber: '#3b3935', glow: '#f2b210', accent: '#f4f0e2', ink: '#15140f', glass: '#cfdcd8' }

// ================================================================ paint on plates, for this file and its relatives
/** A flat painted shape on a surface with +Z up: corners [right, up] as the viewer sees them. m: its colour, h: how far it stands off. */
export function flatShape(k, P, m = 'accent', h = .008) {
  const way = k.m.determinant() < 0 ? 1 : -1, Q = P.map(([u, v]) => [u * way, v]), T = ShapeUtils.triangulateShape(Q.map(q => new Vector2(...q)), [])
  begin(k, m); for (const t of T) { const [a, b, c] = t.map(i => Q[i]), s = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]), [x, y, z] = (s > 0 ? [a, b, c] : [a, c, b]).map(([u, v]) => [u, h, v]); k.tri(x, y, z, [0, 1, 0]) }
}
/** Corners of a disc for flatShape(). */
export const disc = (r, u = 0, v = 0, n = 20, rv = r) => Array.from({ length: n }, (_, i) => [u + Math.sin(i / n * PI * 2) * r, v + Math.cos(i / n * PI * 2) * rv])
const STROKES = { A: '00-14-20 .4,1.4-1.6,1.4', B: '00-04-1.4,4-2,3.5-2,2.6-1.4,2.1-0,2.1 1.4,2.1-2,1.6-2,.5-1.4,0-00', C: '2,3.2-1.5,4-.5,4-0,3.2-0,.8-.5,0-1.5,0-2,.8', D: '00-04-1.2,4-2,3.1-2,.9-1.2,0-00', E: '20-00-04-24 0,2.1-1.6,2.1', F: '00-04-24 0,2.1-1.6,2.1', G: '2,3.2-1.5,4-.5,4-0,3.2-0,.8-.5,0-1.5,0-2,.8-2,1.9-1.1,1.9', H: '00-04 20-24 02-22', I: '10-14', K: '00-04 24-0,1.7 .8,2.5-20', L: '04-00-20', M: '00-04-1.2,1.4-2.4,4-2.4,0', N: '00-04-20-24', O: '.5,0-0,.8-0,3.2-.5,4-1.5,4-2,3.2-2,.8-1.5,0-.5,0', P: '00-04-1.4,4-2,3.4-2,2.4-1.4,1.9-0,1.9', R: '00-04-1.4,4-2,3.4-2,2.6-1.4,2.1-0,2.1 1,2.1-20', S: '0,.7-.5,0-1.5,0-2,.7-2,1.5-1.5,2.1-.5,2.1-0,2.7-0,3.4-.5,4-1.5,4-2,3.4', T: '10-14 04-24', U: '04-0,.8-.5,0-1.5,0-2,.8-24', V: '04-10-24', W: '04-.6,0-1.2,2.8-1.8,0-2.4,4', X: '00-24 04-20', Y: '04-12-24 12-10', 0: '.6,0-0,.9-0,3.1-.6,4-1.4,4-2,3.1-2,.9-1.4,0-.6,0', 1: '10-14', 2: '0,3.1-.5,4-1.5,4-2,3.3-2,2.6-0,0-20', 3: '0,3.5-.5,4-1.5,4-2,3.4-2,2.7-1.4,2.2-.7,2.2 1.4,2.2-2,1.6-2,.7-1.5,0-.5,0-0,.5', 4: '1.5,0-1.5,4-0,1.1-2,1.1', 5: '1.9,4-.2,4-0,2.2-1.4,2.4-2,1.7-2,.7-1.4,0-.5,0-0,.5', 6: '1.8,3.6-1.3,4-.7,4-0,3.1-0,.8-.6,0-1.4,0-2,.7-2,1.6-1.4,2.3-.6,2.3-0,1.6', 7: '04-24-.7,0', 8: '.6,2.1-0,2.7-0,3.4-.5,4-1.5,4-2,3.4-2,2.7-1.4,2.1-.6,2.1-0,1.5-0,.6-.6,0-1.4,0-2,.6-2,1.5-1.4,2.1', 9: '.2,.4-.7,0-1.3,0-2,.9-2,3.2-1.4,4-.6,4-0,3.3-0,2.4-.6,1.7-1.4,1.7-2,2.4', '.': '0,0-.1,0' }
/** Painted capitals and figures with round corners, h high, in the middle of a surface with +Z up. on: the id of the plate below. w: how wide each sign is, thick: the stroke, both as a part of h. */
export function letters(k, text, h = .1, { m = 'accent', on, w = .5, thick = .17, gap = .22 } = {}) {
  const wide = c => (c === 'I' || c === '1' ? .12 : c === '.' ? .05 : 'MW'.includes(c) ? w * 1.25 : w) * h, all = [...text], W = all.reduce((s, c) => s + (c === ' ' ? .4 * h : wide(c) + gap * h), -gap * h), way = k.m.determinant() < 0 ? 1 : -1, t = h * thick / 2
  painted(k, on, () => k.one(() => {
    begin(k, m); let x = -W / 2
    for (const c of all) {
      if (c === ' ') { x += .4 * h; continue }
      const full = 'MW'.includes(c) ? 2.4 : 2, s = wide(c) / (c === 'I' || c === '1' ? 1 : full), x0 = c === 'I' || c === '1' ? x + wide(c) / 2 - s : x
      for (const l of (STROKES[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => { const [a, b] = q.includes(',') ? q.split(',').map(Number) : [+q[0], +q[1]]; return [x0 + a * s, (b - 2) * (h - t * 2) / 4] }); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = [(b[0] - a[0]) / d * t, (b[1] - a[1]) / d * t], r = .75; face(k, ...[[a[0] - e[0] * r - e[1], a[1] - e[1] * r + e[0]], [b[0] + e[0] * r - e[1], b[1] + e[1] * r + e[0]], [b[0] + e[0] * r + e[1], b[1] + e[1] * r - e[0]], [a[0] - e[0] * r + e[1], a[1] - e[1] * r - e[0]]].map(([u, v]) => [u * way, .014, v]), [0, 1, 0]) } }
      x += wide(c) + gap * h
    }
  }))
}
/** An open frame painted on a plate: a ring between an outline and the same outline made smaller by the factor q. */
export const outline = (k, P, q = .72, m = 'panel', h = .008) => { const way = k.m.determinant() < 0 ? 1 : -1, c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), at = ([u, v], f) => [(c[0] + (u - c[0]) * f) * way, h, c[1] + (v - c[1]) * f]; begin(k, m); P.forEach((p, i) => { const b = P[(i + 1) % P.length]; face(k, at(p, 1), at(b, 1), at(b, q), at(p, q), [0, 1, 0]) }) }
/** The sign of the 7th Armoured Division: a red jerboa in a white disc on a red square, a wide. */
export const jerboa = (k, a = .17, { on } = {}) => painted(k, on, () => k.one(() => {
  const s = a / 2, S = P => P.map(([u, v]) => [u * s, v * s]), c = (m, h, ...L) => L.forEach(P => flatShape(k, S(P), m, h))
  c('panel', .006, [[-1, -1], [1, -1], [1, 1], [-1, 1]]); c('accent', .009, disc(.72))
  // it sits up on its long hind foot and looks to the right of the viewer: two ears, a round back, a small forepaw; the thin tail runs in a bow under the foot and up again in front, with a tuft at its end
  const tail = [[-.38, -.11], [-.4, -.27], [-.32, -.45], [-.18, -.55], [-.05, -.59], [.12, -.57], [.27, -.5], [.37, -.37], [.42, -.2], [.46, -.03]]
  c('panel', .012, [[.04, .49], [.05, .55], [.1, .57], [.17, .51], [.26, .56], [.3, .49], [.37, .42], [.36, .36], [.28, .34], [.2, .33], [.23, .24], [.28, .13], [.24, .08], [.17, .17], [.12, .14], [.11, .02], [.03, -.1], [-.1, -.19], [-.09, -.28], [.08, -.27], [.29, -.31], [.31, -.4], [-.2, -.39], [-.18, -.29], [-.3, -.21], [-.39, -.14], [-.42, -.03], [-.37, .07], [-.22, .16], [-.03, .23], [.05, .32], [.08, .41]], [[.39, -.03], [.46, .09], [.53, -.01], [.47, -.06]])
  tail.slice(1).forEach(([u, v], i) => { const [a, b] = tail[i], l = Math.hypot(u - a, v - b), x = (v - b) / l * .032, y = (a - u) / l * .032, q = .25; c('panel', .012, [[a - (u - a) * q + x, b - (v - b) * q + y], [u + x, v + y], [u - x, v - y], [a - (u - a) * q - x, b - (v - b) * q - y]]) })
}))
/** The badge of the 12th Lancers: a crown, two crossed lances with pennants, three white feathers, the number in gold. h high. */
export const lancers = (k, h = .14, { on } = {}) => painted(k, on, () => k.one(() => {
  const s = h / 2, S = P => P.map(([u, v]) => [u * s, v * s]), c = (m, y, ...L) => L.forEach(P => flatShape(k, S(P), m, y))
  for (const q of [1, -1]) { const f = P => P.map(([u, v]) => [u * q, v]); c('glow', .005, f([[-.42, -.85], [-.36, -.85], [.5, .74], [.44, .78]])); c('glow', .006, f([[.5, .78], [.42, .62], [.74, .34], [.66, .52]])); c('accent', .006, f([[.42, .62], [.35, .48], [.7, .12], [.74, .34]])) }
  c('panel', .008, [[-.19, .58], [.19, .58], [.24, .8], [.1, .92], [-.1, .92], [-.24, .8]]); c('glow', .011, [[-.19, .54], [.19, .54], [.2, .64], [-.2, .64]], [[-.03, .6], [.03, .6], [.05, .98], [-.05, .98]])
  c('accent', .009, disc(.15, -.22, .12, 10, .2), disc(.16, 0, .24, 10, .24), disc(.15, .22, .12, 10, .2), [[-.2, 0], [.2, 0], [.1, -.3], [-.1, -.3]], [[-.36, -.34], [0, -.42], [.36, -.34], [.34, -.5], [0, -.58], [-.34, -.5]])
  k.at(0, 0, -.82 * s, () => letters(k, 'XII', .34 * s, { m: 'glow', w: .7 }))
}))
/** A square in two colours, one above the other, with black figures: the serial number of a unit. w wide, h high, turned: the sides run down a slope. */
export const unitSign = (k, text, w, h, { on, top = 'metal', low = 'accent', m = 'ink' } = {}) => painted(k, on, () => k.one(() => { const a = w / 2, b = h / 2; flatShape(k, [[-a, 0], [a, 0], [a, b], [-a, b]], top, .006); flatShape(k, [[-a, -b], [a, -b], [a, 0], [-a, 0]], low, .006); letters(k, text, h * .84, { m, w: .4, gap: .14, thick: .145 }) }))

// ================================================================ parts for other British cars
const both = (P, s) => P.map(([x, y, z]) => [x * s, y, z]), T = (p, q, t) => p.map((a, i) => lerp(a, q[i], t))
/** The turned-down edge of a mudguard: a strip h high below the line [[z, y]...], from front to back, at x. s: which side it looks to. */
export function guardEdge(k, line, x, h, s = 1, { m = 'main', th = .01 } = {}) {
  const n = line.length, D = line.slice(0, -1).map((p, i) => unit([line[i + 1][0] - p[0], line[i + 1][1] - p[1]])), low = line.map((p, i) => { const a = D[i - 1] ?? D[i], b = D[i] ?? D[i - 1], u = unit([a[0] + b[0], a[1] + b[1]]), q = h / Math.max(.5, u[0] * a[0] + u[1] * a[1]); return [p[0] - u[1] * q, p[1] + u[0] * q] })
  for (let i = 0; i + 1 < n; i++) panel(k, [line[i], line[i + 1], low[i + 1], low[i]].map(([z, y]) => [s * x, y, z]), { out: [s, 0, 0], th, m })
}
/** The two-gallon can for petrol or water, standing on y = 0: a tin w across, l along Z, h high, a wire handle and a cap. cap: its colour. */
export function flimsy(k, { w = .235, l = .165, h = .275, cap = 'panel', m = 'main' } = {}) {
  k.at(0, h / 2, 0, () => box(k, w, h, l, { m, b: .009 })); k.at(0, h - .006, 0, () => brick(k, w + .008, .012, l + .008, { m }))
  k.at(-w * .28, h, 0, () => k.lathe([[.021, 0], [.021, .022], [0, .024]], { n: 8, m: cap })); pipe(k, [[-w * .1, h, 0], [-w * .08, h + .03, 0], [w * .36, h + .03, 0], [w * .38, h, 0]], .005, m, 4)
}
/** A hinge: a block above and a strap that runs down over a lid, l long, with its bolts. Y points out of the plate, +Z up; the block is at 0. */
export function flapHinge(k, l = .18, { w = .032, block = .062, out = .02, bolts = 2 } = {}) {
  k.at(0, out * .5, .006, () => brick(k, block, out, .03)); k.at(-block * .55, out + .004, -.012, () => k.rod(.0115, block * 1.1, { axis: 'x', n: 7 })); k.at(0, out + .005, -.012 - l / 2, () => k.plate(A.oblong(w, l, w * .45), .009, { b: .003 }))
  k.one(() => { for (const x of [-.017, .017]) k.at(x, out, .008, () => k.lathe([[.009, 0], [0, .006]], { n: 5 })); for (let i = 0; i < bolts; i++) k.at(0, out + .014, -.045 - i * (l - .07) / Math.max(1, bolts - 1), () => k.lathe([[.0095, 0], [0, .008]], { n: 5 })) })
}
/** A hasp with its padlock, on a wall with +Z up. */
export const padlock = k => { k.at(0, .008, .03, () => brick(k, .03, .016, .07)); k.at(0, .018, -.02, () => k.lathe([[.012, -.008], [.016, -.008], [.016, .008], [.012, .008]], { n: 8, m: 'frame' })); k.at(0, .022, -.05, () => box(k, .03, .018, .036, { m: 'frame', b: .003 })) }

// ================================================================ the Dingo
/** Its main measures: axles, radius and middle of the wheels, half width over the mudguards, height of the crease around the crew's hexagon. */
export const DINGO = { axles: [.99, -.99], r: .4, track: .715, half: .8575, crease: 1.1 }
const H = DINGO.half
// the hexagon of the crew: crease, upper rim, lower edge, front to back
const K3 = [.574, 1.12, .745], K1 = [.757, 1.108, .252], K2 = [.755, 1.09, -.219], KR = [.487, 1.072, -.655], R3 = [.489, 1.416, .722], R1 = [.643, 1.452, .262], RR = [.622, 1.46, -.268], L3 = [.455, .62, .78], L1 = [.56, .46, .25], L2 = [.56, .46, -.215], LR = [.4, .46, -.62]
const sideX = y => .33 + .1555 * (y - .288), GUARD = [[1.383, .677], [1.145, .972], [.775, .967], [.395, .476]], TAIL = [[-.427, .492], [-.836, .948], [-1.17, .943], [-1.38, .652]]
/** The wheel: a run-flat tyre with two rows of bars, a flat rim with fourteen rivets, a disc with ten round holes and a big domed cap with a red plug. */
export const dingoWheel = (k, r, w) => real(k, () => wheelIn(k, r / M, w / M))
function wheelIn(k, r, w) {
  const h = w / 2, lx = (p, o) => k.lathe(p, { axis: 'x', n: 24, ...o }); tire(k, r, w, { tread: 'bar', rim: .635, n: 47 }); lx([[0, -h * .5], [.14, -h * .5], [.255, -h * .74]], { m: 'frame', n: 16 })
  lx([[.252, h * .5], [.262, h * .84], [.252, h * .9], [.243, h * .76], [.238, h * .32], [.21, h * .28], [.202, h * .5], [.186, h * .6], [.14, h * .7], [.11, h * .74]], { hi: [1] }); lx([[.109, h * .66], [.109, h * 1.06], [.1, h * 1.22], [.07, h * 1.34], [.03, h * 1.39], [0, h * 1.4]], { soft: true, hi: [1] })
  k.one(() => { for (let i = 0; i < 10; i++) { const a = (i + .3) / 10 * PI * 2; put(k, [h * .665, Math.cos(a) * .162, Math.sin(a) * .162], unit([1, Math.cos(a) * .21, Math.sin(a) * .21]), () => k.lathe([[.0265, .003], [0, .003]], { n: 12, m: 'ink' })) } })
  k.one(() => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.at(h * .3, Math.cos(a) * .224, Math.sin(a) * .224, () => lx([[.0085, 0], [0, .008]], { n: 5 })) } }); k.at(h * 1.39, 0, 0, () => lx([[.013, 0], [.013, .012], [0, .014]], { n: 7, m: 'panel' }))
}
/** Wheels, arms and coil springs. */
export function dingoGear(rig) {
  roll(rig, [[DINGO.track, .99, DINGO.r, .2], [DINGO.track, -.99, DINGO.r, .2]], dingoWheel, { steer: .5 })
  rig.add('drive', null, k => real(k, () => {
    for (const z of DINGO.axles) for (const s of [1, -1]) {
      pipe(k, [[s * .3, .44, z], [s * .64, .4, z]], .035, 'frame', 8); for (const d of [-.1, .1]) { beam(k, [s * .28, .3, z + d * 1.6], [s * .62, .28, z + d * .3], .03, .03, { m: 'frame' }); beam(k, [s * .34, .62, z + d * 1.6], [s * .6, .56, z + d * .3], .03, .03, { m: 'frame' }) }
      k.at(s * .6, .42, z, () => box(k, .07, .34, .1, { m: 'frame', b: .01 })); k.at(s * .6, .6, z, () => k.lathe([[.05, 0], [.05, .33]], { n: 10, m: 'frame' })); k.one(() => { for (let i = 0; i < 5; i++) k.at(s * .6, .7 + i * .05, z, () => k.lathe([[.048, -.012], [.066, 0], [.048, .012]], { n: 12, m: 'main' })) })
    }
  }))
}
/** The hull with mudguards and bins. It returns the numbers of its plates, for paint. */
export function dingoHull(k) {
  const id = {}, P = (n, ...a) => { const r = panel(k, ...a); id[n] = r; return r }
  // below: the belly between the wheels, the nose that comes down from the bin, the plate under it
  k.at(0, .45, .0, () => brick(k, .68, .36, 2.5, { m: 'frame' })); panel(k, [[.34, .27, 1.3], [.34, .27, -1.33], [-.34, .27, -1.33], [-.34, .27, 1.3]], { out: [0, -1, 0], m: 'frame' })
  panel(k, [[.3, .74, 1.3], [-.3, .74, 1.3], [-.27, .575, 1.395], [.27, .575, 1.395]], { out: [0, .5, 1] }); P('low', [[.46, .585, 1.412], [.46, .47, 1.374], [.36, .357, 1.335], [-.36, .357, 1.335], [-.46, .47, 1.374], [-.46, .585, 1.412]], { out: [0, -.3, 1], hi: [5], th: .03 })
  // the glacis and the lower half of the hexagon
  P('glacis', [[.526, 1.124, .978], [.44, .96, 1.08], [-.44, .96, 1.08], [-.526, 1.124, .978]], { out: [0, .5, 1], hi: [3] }); panel(k, [[.526, 1.124, .978], [.574, 1.12, .745], [-.574, 1.12, .745], [-.526, 1.124, .978]], { out: [0, 1, 0], hi: [0, 2] })
  for (const s of [1, -1]) {
    P('side' + s, both([K3, K1, L1, L3], s), { out: [s, -.3, .3], hi: [0] }); panel(k, both([[.526, 1.124, .978], K3, L3, [.42, .62, 1.1], [.44, .96, 1.08]], s), { out: [s, -.2, .2] })
    P('mid' + s, both([K1, K2, L2, L1], s), { out: [s, -.3, 0], hi: [0] }); panel(k, both([K2, KR, LR, L2], s), { out: [s, -.3, -.5] })
    // above: the plate with the flap, the plain one, the triangle behind
    P('up' + s, both([K3, R3, R1, K1], s), { out: [s, .3, .3], hi: [1] }); P('plain' + s, both([K1, R1, RR, K2], s), { out: [s, .3, 0], hi: [1] }); P('tri' + s, both([K2, RR, KR], s), { out: [s, .3, -.6] })
    for (const [a, b] of [[K3, R3], [K1, R1], [K2, RR], [KR, RR]]) pipe(k, [both([a], s)[0], both([b], s)[0]], .007, 'main', 5)
  }
  P('front', [K3, R3, ...both([R3, K3], -1)], { out: [0, 0, 1], hi: [1] }); P('rear', [KR, RR, ...both([RR, KR], -1)], { out: [0, .5, -1], hi: [1] })
  // the tail: two sides that lean in, the plate with the number, the long plate below it
  const S = (y, z) => [sideX(y), y, z]
  for (const s of [1, -1]) P('tail' + s, both([S(1.09, -1.572), S(.961, -1.705), S(.851, -1.68), S(.288, -1.333), S(.27, -1.2), S(.27, -.5), S(1.05, -.5)], s), { out: [s, -.16, 0], hi: [0, 1, 2] })
  P('plate', [[0, 1.012, -1.712], [sideX(.961), .961, -1.707], [sideX(.851), .851, -1.682], [-sideX(.851), .851, -1.682], [-sideX(.961), .961, -1.707]], { out: [0, 0, -1] }); P('stern', [[sideX(.851), .851, -1.68], [sideX(.288), .288, -1.333], [-sideX(.288), .288, -1.333], [-sideX(.851), .851, -1.68]], { out: [0, -.5, -1] })
  // the engine: its lid with a ridge, round shoulders and sides that hang over; four bent slats, as shallow as the gaps between them are high, and the dark behind
  const lid = (z, d = 0) => { const h = [[0, 1.165], [.2, 1.12], [.4, 1.076], [.48, 1.062], [.525, 1.04], [.545, 1.0], [.547, .984]]; return [...h.map(([x, y]) => [x, y - d, z]), ...h.slice(1).reverse().map(([x, y]) => [-x, y - d, z])] }
  k.one(() => { const a = lid(-1.56), b = lid(-.48); for (let i = 0; i < a.length - 1; i++) { const [p, q, r, t] = [a[i], a[(i + 1)], b[(i + 1)], b[i]]; if (Math.abs(p[0]) > .546 && Math.abs(q[0]) > .546) continue; face(k.shape ? k : (begin(k, 'main'), k), p, q, r, t, [p[0] + q[0], 1.1, 0]) } face(k, a[a.length - 1], a[0], b[0], b[a.length - 1], [-.2, 1, 0]) })
  for (const s of [1, -1]) { panel(k, both([[.547, .984, -1.56], [.547, .984, -.48], [.42, .99, -.48], [.42, .99, -1.56]], s), { out: [0, -1, 0] }); panel(k, both([[.547, .984, -1.56], [.525, 1.04, -1.56], [.45, 1.066, -1.56], [.43, .99, -1.56]], s), { out: [0, 0, -1] }) } k.at(0, .98, -1.05, () => brick(k, .8, .1, .9, { m: 'ink' })); panel(k, [[.4, .96, -1.64], [0, 1.0, -1.66], [-.4, .96, -1.64], [-.43, 1.05, -1.5], [0, 1.14, -1.48], [.43, 1.05, -1.5]], { out: [0, .5, -1], m: 'frame' })
  for (const [y, z, t] of [[1.138, -1.607, .24], [1.106, -1.64, .48], [1.071, -1.668, .7], [1.043, -1.695, .92]]) { const e = T([sideX(1.09) - .008, 1.09, -1.572], [sideX(.961) - .008, .961, -1.705], t); for (const s of [1, -1]) panel(k, [[0, y, z], [e[0] * s, e[1], e[2]], [e[0] * s, e[1] + .013, e[2] + .024], [0, y + .013, z + .024]], { out: [0, 1, -.5], th: .006 }) }
  // the mudguards; the front pair goes on across the nose, under the long bin
  const t = .012; bent(k, GUARD.slice(0, 2), -H, H, t, { inner: 'frame' }); bent(k, [[1.395, .7], [1.383, .677]], -H, H, t)
  for (const s of [1, -1]) {
    const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]), W = (...a) => a.map(q => X(...q)); bent(k, GUARD.slice(1), 0, 0, t, { inner: 'frame', wide: W([.44, H], [.5, H], [.53, H]), hi: [0] }); bent(k, TAIL, 0, 0, t, { inner: 'frame', wide: W([.5, H], [.47, H], [.47, H], [.37, H]), hi: [1] })
    guardEdge(k, GUARD, H, .045, s); guardEdge(k, TAIL, H, .045, s)
    // the bin behind the crew, its front corner cut off
    const B = [[.857, .955, -.84], [.857, .955, -.37], [.7, .955, -.245], [.5, .955, -.5], [.47, .955, -.84]]; panel(k, both(B, s), { out: [0, 1, 0], hi: [0, 1] }); panel(k, both([[.857, .955, -.84], [.857, .93, -.82], [.857, .93, -.37], [.857, .955, -.37]], s), { out: [s, 0, 0] })
    P('bin' + s, both([[.85, .945, -.83], [.85, .492, -.427], [.85, .53, -.4], [.85, .945, -.372]], s), { out: [s, 0, 0] }); panel(k, both([[.85, .945, -.372], [.7, .945, -.25], [.66, .5, -.3], [.85, .5, -.415]], s), { out: [s, 0, 1] }); panel(k, both([[.857, .955, -.37], [.7, .955, -.245], [.7, .93, -.245], [.857, .93, -.37]], s), { out: [s, 0, 1] })
    panel(k, both([[.845, .5, -.43], [.5, .5, -.43], [.5, .5, -.3], [.66, .5, -.305], [.845, .5, -.42]], s), { out: [0, -1, 0], th: .01 })
  }
  // the long bin in front with its lid
  P('bin', [[H - .004, .972, 1.415], [H - .004, .715, 1.405], [-H + .004, .715, 1.405], [-H + .004, .972, 1.415]], { out: [0, 0, 1], hi: [] }); for (const s of [1, -1]) panel(k, both([[H - .004, .97, 1.15], [H - .004, .97, 1.415], [H - .004, .715, 1.405], [H - .004, .69, 1.38]], s), { out: [s, 0, 0] }); k.at(0, .979, 1.285, () => box(k, H * 2 + .006, .024, .285, { b: .006 }))
  return id
}
/** The box on the right between the wheels: a body that slants to both mudguards, a lid that leans out. Draw it only on the right. */
export function dingoSideBin(k) {
  const s = -1, a = [[.857, .575, -.372], [.857, .575, .41], [.857, .8, .58], [.857, .8, -.3]], r = panel(k, both(a, s), { out: [s, 0, 0], hi: [] }); panel(k, both([a[1], [.58, .575, .41], [.6, .86, .62], [.857, .8, .58]], s), { out: [0, 0, 1] }); panel(k, both([a[0], [.58, .575, -.37], [.58, .575, .41], a[1]], s), { out: [0, -1, 0] })
  panel(k, both([[.82, .57, -.36], [.82, .57, .4], [.64, .46, .37], [.64, .46, -.36]], s), { out: [s, -1, 0], m: 'main' })
  // the lid
  const y = [[.688, .905], [.845, .842], [.866, .83], [.868, .757]], l = (z0, z1) => { for (let i = 0; i < 3; i++) panel(k, both([[...y[i], z0], [...y[i], z1], [...y[i + 1], z1], [...y[i + 1], z0]], s), { out: [s, i < 2 ? 2 : 0, 0], hi: i === 1 ? [0] : [], th: .01 }); for (const [z, d] of [[z0, -1], [z1, 1]]) panel(k, both([...y.map(q => [...q, z]), [.69, .757, z]], s), { out: [0, 0, d], th: .01 }) }; l(-.236, .525)
  put(k, [s * .868, .782, .11], [s, 0, 0], () => padlock(k)); put(k, [s * .857, .705, -.33], [s, 0, 0], () => { k.at(0, .005, 0, () => brick(k, .17, .01, .035)); k.one(() => { for (const x of [-.065, -.022, .022, .065]) k.at(x, .01, 0, () => k.lathe([[.0085, 0], [0, .007]], { n: 5 })) }) })
  return r
}
/** What is bolted on: flaps, hinges, hatch, lamps, hooks, racks, the rail behind the roof. gun: the slot in the front plate stands open for the Bren. */
export function dingoFittings(k, id, { gun = true } = {}) {
  const F = (x, y) => [x, y, lerp(.745, .722, (y - 1.12) / .296) + .001], fn = id.front.n, bolt = (n, L, r = .011) => k.one(() => { for (const p of L) put(k, p, n, () => k.lathe([[r, 0], [r * .8, r * .55], [0, r * .8]], { n: 6 })) })
  // the driver's flap with its four slits, the gunner's flap, the slot between them
  const flap = (x0, x1, y0, y1, hinges) => { put(k, F((x0 + x1) / 2, (y0 + y1) / 2), fn, () => { k.plate(A.oblong(x1 - x0, y1 - y0, .022), .016, { b: .006 }); if (x1 - x0 > .3) { k.at(0, .018, (y1 - y0) / 2 - .028, () => brick(k, (x1 - x0) * .62, .012, .012)); k.one(() => { for (const u of [-.03, .03]) for (const v of [.006, -.022]) k.at(-u, .0165, v, () => brick(k, .046, .004, .008, { m: 'ink' })) }) } }); for (const x of hinges) put(k, F(x, 1.392), fn, () => flapHinge(k, .185)) }
  flap(-.4, -.06, 1.174, 1.356, [-.35, -.098]); flap(.25, .405, 1.176, 1.357, [.304, .381])
  bolt(fn, [[.08, 1.401], [.079, 1.357], [.075, 1.311], [.072, 1.243], [.069, 1.199], [.067, 1.155], [.242, 1.396], [.241, 1.346], [.236, 1.233], [.234, 1.19], [-.22, 1.14], [-.159, 1.138], [-.114, 1.136], [-.424, 1.237], [-.034, 1.368], [-.042, 1.216], [-.132, 1.164], [.341, 1.159], [.355, 1.139]].map(p => F(...p)))
  if (gun) { panel(k, [F(.113, 1.14), F(.113, 1.412), F(.211, 1.412), F(.211, 1.14)].map(([x, y, z]) => [x, y, z + .002]), { out: fn, m: 'ink', th: .003 }); for (const x of [.112, .212]) beam(k, F(x, 1.135), F(x, 1.415), .012, .014, { b: 0, up: fn }) } else { for (const x of [.113, .211]) seam(k, F(x, 1.135), F(x, 1.414), fn, .006); seam(k, F(.113, 1.306), F(.211, 1.306), fn, .006) }
  k.at(.175, 1.136, .775, () => { brick(k, .125, .022, .05); for (const s of [1, -1]) k.at(s * .056, .01, 0, () => brick(k, .016, .035, .05)) })
  for (const s of [1, -1]) {
    // the flap in each slanting plate
    const U = P => both(P, s), C = U([[-.614, 1.394, .39], [-.545, 1.391, .59], [-.624, 1.155, .578], [-.686, 1.175, .383]].map(([x, y, z]) => [-x, y, z])), n = id['up' + s].n, mid = C.reduce((a, c) => a.map((v, i) => v + c[i] / 4), [0, 0, 0]), W = (u, v) => T(T(C[0], C[1], u), T(C[3], C[2], u), v)
    id['flap' + s] = panel(k, C.map(p => p.map((v, i) => v + n[i] * .018)), { out: n, th: .018 }); id['flap' + s].at = W(.47, .665).map((v, i) => v + n[i] * .018); for (const u of [.28, .74]) put(k, W(u, -.05), n, () => flapHinge(k, .1)); bolt(n, [W(.17, .9), W(.78, .9)].map(p => p.map((v, i) => v + n[i] * .018)), .01); bolt(n, [W(-.12, .42), W(-.1, .54), W(1.12, .1), W(1.11, .36), W(1.05, .88)], .01)
    // the bracket of an aerial, wedged between two plates; its foot stands on the right one only
    const a = [.7, 1.312, -.54], b = [.762, 1.31, -.242], c = [.719, 1.17, -.267], d = [.647, 1.17, -.41], t = [.57, 1.312, -.42], o = [.675, 1.312, -.245], low = [.6, 1.17, -.42]; panel(k, U([a, b, c, d]), { out: [s, -.3, -.2], hi: [0] }); panel(k, U([a, b, o, t]), { out: [0, 1, 0] }); panel(k, U([a, d, low, t]), { out: [0, 0, -1] }); panel(k, U([b, c, [.705, 1.17, -.24], o]), { out: [0, 0, 1] }); bolt(unit([s, -.3, -.2]), U([[.702, 1.242, -.42], [.727, 1.242, -.31]]), .011)
    k.at(s * .672, 1.312, -.37, () => { k.lathe([[.075, 0], [.072, .01], [.052, .035], [.046, .06], [.034, .075], [.045, .085], [.047, .1], [.03, .115], [.034, .125], [.034, .135], [.014, .14], [.012, .175], [0, .178]], { n: 12, m: 'frame', hi: [1, 5] }) })
    // the seam of the tail, its rivets; the bolts that hold the sides
    for (const t of [.05, .19, .32, .4, .7, .85, .98]) { const y = lerp(.851, .288, t), z = lerp(-1.68, -1.333, t); bolt(id.stern.n, [[s * (sideX(y) - .022), y, z - .001]], .012) } bolt(id['tail' + s].n, [[.964, -1.632], [.964, -1.601], [.937, -1.674], [.932, -1.642], [.995, -1.594], [.996, -1.561]].map(([y, z]) => [s * (sideX(y) + .001), y, z]), .011)
    // low on the tail a stop for the axle; the lamp on its post; the lid handle
    k.at(s * .37, .45, -1.22, () => { box(k, .035, .13, .18, { b: .008 }); k.at(s * .035, 0, 0, () => box(k, .05, .05, .14, { b: .008 })) })
    const hp = (x, z) => [s * x, 1.165 - .222 * x + .001, z]; put(k, hp(.2, -1.18), unit([s * .2, 1, 0]), () => pipe(k, [[0, 0, -.05], [0, .022, -.045], [0, .022, .045], [0, 0, .05]], .006, 'main', 4))
    k.at(s * .635, .935, -1.235, () => { brick(k, .075, .085, .07); k.at(0, .05, 0, () => brick(k, .09, .012, .11)); k.at(0, .085, .0, () => { k.lathe([[0, .035], [.03, .025], [.034, -.01], [.034, -.045], [.027, -.05]].reverse(), { axis: 'z', n: 12 }); k.lathe([[0, -.05], [.027, -.048]], { axis: 'z', n: 10, m: 'panel' }) }) })
    // two cans behind each other on the rear mudguard, held by a strap, in their rail
    for (const z of [-.915, -1.085]) k.at(s * .733, .95, z, () => k.at(0, 0, 0, () => flimsy(k), [0, 0, 0], [s, 1, 1])); const q = s * .733; for (const z of [-.828, -1.172]) k.at(q, .958, z, () => brick(k, .245, .022, .008)); k.at(s * .8535, .962, -1.0, () => brick(k, .008, .03, .345)); rivets(k, [s * H, .925, -.87], [s * H, .925, -1.14], 4, [s, 0, 0], .008)
    strap(k, [s * .645, .97, -1.17], [s * .645, 1.23, -1.17], .028, .008, [0, 0, 1], 'frame'); strap(k, [s * .645, 1.229, -1.17], [s * .645, 1.229, -.83], .028, .008, [0, 1, 0], 'frame'); strap(k, [s * .645, .97, -.829], [s * .645, 1.23, -.829], .028, .008, [0, 0, 1], 'frame')
    // the canvas that keeps the mud off, behind the front wheel; the eye to lift by; the padlock of the rear bin
    panel(k, both([[.845, .485, .392], [.48, .485, .41], [.5, .2, .36], [.84, .2, .33]], s), { out: [0, 0, -1], m: 'metal', th: .008 }); k.at(s * .48, .995, .99, () => { k.lathe([[.05, 0], [.05, .008], [0, .009]], { n: 10 }); k.at(0, .045, 0, () => k.lathe([[.024, -.011], [.044, -.011], [.044, .011], [.024, .011], [.024, -.011]], { axis: 'x', n: 14 })) })
    put(k, [s * .745, .93, -.282], unit([s * .6, 0, .8]), () => padlock(k))
    // in front, below the bin: the two brackets with their bolts, and the flat hooks with a hole
    k.at(s * .29, 0, 0, () => { A.prism(k, [[1.36, .72], [1.49, .7], [1.5, .655], [1.42, .58], [1.36, .58]], { w: .085, b: .008 }); k.at(0, .675, 1.494, () => k.lathe([[.026, 0], [.026, .012], [.012, .014], [.012, .02], [0, .02]], { axis: 'z', n: 10 })) }); k.at(s * .25, .603, 1.49, () => { k.plate([[-.06, -.1], [.06, -.1], [.06, .03], [.035, .06], [-.035, .06], [-.06, .03]], .014, { b: .004 }); k.at(0, .0145, .01, () => k.lathe([[.026, 0], [0, .0005]], { n: 10, m: 'ink' })) })
    // width lamp on each mudguard
    k.at(s * .8, .985, 1.11, () => { k.at(0, .012, 0, () => brick(k, .05, .024, .04)); k.at(0, .05, 0, () => { k.lathe([[0, -.045], [.022, -.036], [.033, -.01], [.034, .03], [.028, .034]], { axis: 'z', n: 12, soft: true }); k.lathe([[.029, .033], [0, .038]], { axis: 'z', n: 12, m: 'glass' }) }) })
  }
  bolt(id.stern.n, [[.0, .652, -1.558]], .011); seam(k, [sideX(.65), .65, -1.556], [-sideX(.65), .65, -1.556], id.stern.n, .007); put(k, [0, .483, -1.453], id.stern.n, () => k.lathe([[.019, .002], [0, .002]], { n: 10, m: 'ink' })); bolt(id.low.n, [[.42, .55, 1.401], [.39, .55, 1.401], [.42, .44, 1.364], [.36, .39, 1.347], [-.42, .55, 1.401], [-.38, .55, 1.401], [-.42, .44, 1.364], [-.36, .39, 1.347]])
  // the three hinges of the long bin
  for (const x of [.747, 0, -.747]) { k.at(x, .96, 1.424, () => brick(k, .034, .02, .012)); put(k, [x, .86, 1.413], [0, 0, 1], () => { k.at(0, 0, 0, () => k.plate(A.oblong(.028, .17, .012), .007, { b: .002 })); k.one(() => { for (const z of [.055, .03, -.065]) k.at(0, .007, z, () => k.lathe([[.0075, 0], [0, .006]], { n: 5 })) }) }); k.at(x, .992, 1.285, () => brick(k, .03, .008, .28)) }
  // on the right mudguard: the mirror on its stalk, the siren, the fire extinguisher in its holder
  k.at(-.795, .972, .99, () => { k.lathe([[.03, 0], [.03, .01], [.009, .014], [.0085, .16], [0, .16]], { n: 7 }); k.at(0, .175, 0, () => k.at(0, 0, 0, () => box(k, .155, .105, .012, { b: .003 }), [0, .2, -.16])); k.at(.01, .17, .018, () => k.rod(.011, .02, { n: 7 })) })
  k.at(-.6, .975, 1.1, () => { k.at(0, .012, 0, () => brick(k, .09, .024, .05)); k.at(0, .095, 0, () => { k.lathe([[0, -.05], [.06, -.045], [.075, -.01], [.083, -.008], [.083, .008], [.06, .014], [.056, .005], [.02, .012], [.018, .03], [0, .032]], { axis: 'z', n: 18, hi: [4] }); k.one(() => { for (let i = 0; i < 6; i++) k.at(Math.sin(i / 3 * PI) * .071, Math.cos(i / 3 * PI) * .071, .01, () => k.lathe([[.006, 0], [0, .006]], { axis: 'z', n: 5 })) }) }) })
  k.at(-.72, 1.03, .76, () => { k.at(0, 0, 0, () => { k.lathe([[0, -.12], [.04, -.115], [.047, -.09], [.047, .07], [.035, .1], [.018, .11], [.018, .14], [0, .142]], { axis: 'z', n: 12, m: 'frame', hi: [2] }); k.at(0, .035, .12, () => k.lathe([[.012, -.03], [.012, .05], [0, .052]], { n: 7, m: 'frame' })); for (const z of [-.06, .03]) k.lathe([[.048, z], [.052, z], [.052, z + .022], [.048, z + .022]], { axis: 'z', n: 12, m: 'main' }) }, [-.12, .5, 0]) }); beam(k, [-.835, .96, .69], [-.8, 1.08, .6], .02, .05); beam(k, [-.72, .965, .76], [-.72, 1.0, .76], .05, .03)
  // on the left one: the lamp under its hood, the pick
  k.at(.63, .975, 1.11, () => { k.lathe([[.034, 0], [.034, .012], [.014, .018], [.013, .04], [0, .04]], { n: 9 }); k.at(0, .115, 0, () => { k.lathe([[0, -.085], [.04, -.076], [.068, -.045], [.08, 0], [.082, .03], [.075, .038]], { axis: 'z', n: 18, soft: true }); k.lathe([[.076, .036], [0, .04]], { axis: 'z', n: 18 }); k.at(0, -.022, .042, () => brick(k, .09, .035, .006, { m: 'glass' })); bent(k, [[.03, .036], [.1, .018]], -.058, .058, .006, { inner: 'frame' }); for (const s of [1, -1]) panel(k, [[s * .058, .036, .03], [s * .058, .018, .1], [s * .058, -.004, .07], [s * .058, .0, .036]], { out: [s, 0, 0], th: .005 }) }) })
  pipe(k, [[.66, .99, .62], [.7, 1.21, 1.0]], .017, 'trim', 7); pipe(k, [[.71, .985, .6], [.75, 1.19, .98]], .017, 'trim', 7); k.at(.7, 1.215, 1.005, () => k.at(-.055, 0, 0, () => k.rod(.017, .11, { axis: 'x', n: 7, m: 'trim' }))); for (const [y, z] of [[1.04, .7], [1.13, .86]]) k.at(.705, y - .03, z, () => brick(k, .12, .012, .02)); beam(k, [.77, .97, .86], [.77, 1.11, .86], .012, .012, { b: 0 })
  // behind: the hatch in the back plate with three hinges, the joint above it, the rail for the folded roof, the seat of the man who looks out
  const B = (x, y) => [x, y, lerp(-.655, -.268, (y - 1.072) / .388) - .001], bn = id.rear.n; panel(k, [B(.1, 1.228), B(.14, 1.392), B(-.36, 1.392), B(-.42, 1.228)].map(p => p.map((v, i) => v + bn[i] * .014)), { out: bn, th: .014, hi: [0] }); for (const x of [.06, -.145, -.345]) put(k, B(x, 1.405), bn, () => k.at(0, 0, 0, () => flapHinge(k, .075, { bolts: 1 }), [0, .25, 0])); seam(k, B(.6, 1.44), B(-.6, 1.44), bn, .007); bolt(bn, [-.48, -.3, -.12, .06, .24, .42].map(x => B(x, 1.45)), .008)
  pipe(k, [[.555, 1.505, -.665], [-.555, 1.505, -.665]], .017, 'main', 8); for (const s of [1, -1]) { k.at(s * .43, 1.17, -.57, () => k.lathe([[0, -.02], [.04, -.02], [.04, .02], [0, .02]], { axis: 'x', n: 12 })); pipe(k, [[s * .43, 1.175, -.575], [s * .48, 1.44, -.66], [s * .482, 1.5, -.665]], .015, 'main', 7); k.at(s * .482, 1.5, -.665, () => k.lathe([[.021, -.02], [.021, .02]], { axis: 'x', n: 8 })) }
  k.at(.21, 1.532, -.5, () => { box(k, .565, .018, .27, { b: .004 }); k.at(0, .03, 0, () => k.plate(A.oblong(.57, .275, .05), .042, { b: .012, low: true, m: 'trim' })) }); for (const x of [.455, .215]) { panel(k, [[x, 1.525, -.6], [x, 1.525, -.48], [x, 1.385, -.345], [x, 1.36, -.37]], { out: [1, 0, 0], th: .045 }); put(k, B(x - .02, 1.375), bn, () => brick(k, .06, .016, .045, { m: 'frame' })) }
}
/** The canvas that is laced over the folding roof: it hangs over the edge all round and sags between its frames. */
export function dingoCanvas(k, { m = 'trim' } = {}) {
  const Z = [[.775, .5, 1.423], [.62, .535, 1.435], [.44, .6, 1.447], [.262, .652, 1.462], [.08, .65, 1.463], [-.1, .645, 1.466], [-.268, .636, 1.468], [-.3, .6, 1.452]], wave = i => .008 * Math.sin(i * 2.4)
  const R = Z.map(([z, w, y], i) => { const d = .042 + wave(i), h = [[w + .012, y - d], [w + .016, y - .004], [w - .02, y + .014], [w * .5, y + .022 - (i % 2) * .006], [0, y + .028 - (i % 2) * .005]]; return [...h, ...h.slice(0, -1).reverse().map(([a, b]) => [-a, b])].map(([x, v]) => [x, v, z]) })
  skin(k, R, { m, soft: true, hi: [] }); for (const s of [1, -1]) pipe(k, R.map(r => [s * (r[0][0] + .002), r[0][1] + .006, r[0][2]]), .006, m, 4); pipe(k, [[.5, 1.39, .782], [.2, 1.4, .79], [-.15, 1.393, .788], [-.5, 1.39, .782]], .007, m, 4); panel(k, [[.505, 1.44, .775], [.5, 1.388, .78], [-.5, 1.388, .78], [-.505, 1.44, .775]], { out: [0, 0, 1], m, th: .006 })
}
/** The door, only on the left: a long plate with round corners in the lower half of the hull, hinged in front. */
export function dingoDoor(k, id) {
  const n = id.mid1.n, P = (z, y) => [lerp(.756, .56, (1.1 - y) / .64) + .001, y, z]; put(k, P(.015, .785), n, () => { k.plate(A.oblong(.395, .6, .055), .014, { b: .005 }) }); for (const y of [.95, .64]) put(k, P(.215, y), n, () => { k.at(.03, .018, 0, () => brick(k, .085, .01, .034)); k.at(0, .018, -.024, () => k.rod(.012, .048, { n: 7 })); k.one(() => { for (const x of [.02, .052]) k.at(x, .022, 0, () => k.lathe([[.008, 0], [0, .007]], { n: 5 })) }) })
  k.one(() => { for (const [z, y] of [[-.125, .98], [-.13, .86], [-.14, .74], [-.06, .735], [-.06, .8], [-.135, .8], [-.12, .58], [.14, .8]]) put(k, P(z, y).map((v, i) => v + n[i] * .014), n, () => k.lathe([[.009, 0], [0, .007]], { n: 5 })) }); put(k, P(-.1, .77).map((v, i) => v + n[i] * .014), n, () => k.lathe([[.014, .001], [0, .001]], { n: 8, m: 'ink' }))
}

// Daimler scout car Mk II, the "Marauder" of an armoured car regiment in the Eighth Army, 1942: no higher than a man's chest, a six-sided box for two men under a canvas-covered folding roof, a bin across the whole nose, four wheels of one size with ten round holes, a slatted wedge of a tail.
models['uk-car-daimler-dingo'] = {
  family: 'uk-daimler', real: true, paint: SAND,
  build(rig) {
    dingoGear(rig); const at = v => v.map(x => x * M), g = rig.node(null, at([.163, 1.188, .7]))
    rig.add('body', null, k => real(k, () => {
      const id = dingoHull(k); dingoSideBin(k); dingoFittings(k, id); dingoDoor(k, id); dingoCanvas(k)
      for (const s of [1, -1]) {
        const a = [s * .66, 1.005, .49], n = id['side' + s].n; put(k, [s * .668, 1.01, .5], n, () => letters(k, 'F329813', .088, { m: 'ink', on: id['side' + s].id }))
        put(k, [s * .696, 1.31, .03], id['plain' + s].n, () => painted(k, id['plain' + s].id, () => outline(k, [[0, .07], [.05, 0], [0, -.07], [-.05, 0]], .7)))
      }
      put(k, id['flap-1'].at, id['flap-1'].n, () => lancers(k, .125, { on: id['flap-1'].id })); put(k, [0, .93, -1.7], id.plate.n, () => letters(k, 'F329813', .1, { m: 'ink', on: id.plate.id })); put(k, [0, 1.04, 1.03], id.glacis.n, () => letters(k, 'MARAUDER', .062, { m: 'ink', on: id.glacis.id }))
      put(k, [-.612, .856, 1.413], [0, 0, 1], () => unitSign(k, '76', .175, .185, { on: id.bin.id })); put(k, [-.4, .86, 1.413], [0, 0, 1], () => painted(k, id.bin.id, () => k.one(() => { flatShape(k, disc(.088), 'glow', .006); letters(k, '4', .13, { m: 'ink', w: .46 }) }))); put(k, [.622, .862, 1.413], [0, 0, 1], () => jerboa(k, .172, { on: id.bin.id }))
      const sl = unit([0, .21, -.291].map((v, i) => [0, .585, -.811][i])); for (const s of [1, -1]) put(k, [s * .7, .758 + .003, -1.305 - .002], sl, () => (s < 0 ? unitSign(k, '76', .17, .17) : jerboa(k, .165)))
      put(k, [-.02, .455, 1.37], id.low.n, () => painted(k, id.low.id, () => outline(k, [[-.1, -.03], [.06, -.045], [.1, .03], [-.06, .045]], .68))); put(k, [0, .483, -1.453], id.stern.n, () => painted(k, id.stern.id, () => outline(k, [[-.07, .125], [.115, .02], [.07, -.125], [-.115, -.02]].map(([a, b]) => [a, b]), .66)))
    }))
    rig.main = rig.add('main', g, k => { let r; k.moving('recoil', [0, 0, 0], () => real(k, () => { r = bren(k, { legs: false }); for (const s of [1, -1]) pipe(k, [[s * .012, -.02, .5], [s * .03, -.05, .3], [s * .035, -.055, .2]], .009, 'frame', 5) })); return { mouth: r.mouth.map(at) } })
  },
}
