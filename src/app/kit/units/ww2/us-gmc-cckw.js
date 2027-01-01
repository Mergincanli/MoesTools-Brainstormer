// The American two-and-a-half-ton lorry, GMC CCKW-353: six driven wheels, a long round hood, a grille of thin upright bars. Long wheelbase, closed steel cab.
import { both } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { begin, wrapMark } from './armour.js'
import { bridgeClass } from './uk-cromwell.js'
import { M, axle, beam, box, brick, dashboard, headlamp, leafSpring, painted, panel, pipe, put, real, roll, seam, steeringWheel, tire, towHook } from './rolling.js'
import { tilt } from './de-trucks.js'
import { pressed } from './us-half-track.js'
import { words } from './us-jeep.js'

export const models = {}
const US = { main: '#62603b', frame: '#3a3a30', trim: '#8f8258', panel: '#a2412f', metal: '#7f7d70', rubber: '#302f2c', glow: '#fff0c4', accent: '#f2efe2', ink: '#14130f', glass: '#d3e4de' }
const PI = Math.PI
/** All parts below count from the front axle: z 0 there, y 0 on the ground. The truck stands this much further forward, so that its middle is at 0. */
export const FRONT = 2.45
const MID = -3.607, REAR = -4.724, WR = .478, WW = .204
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 22, ...o }), around = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2) }
/** The outline P drawn together by d on all sides, for the rows of a round roof: its corners stay round, where inset() by more than their radius would fold them over. */
const drawnIn = (P, d) => { const [X, Z] = [0, 1].map(i => P.map(p => p[i])), f = V => { const a = Math.min(...V), b = Math.max(...V), c = (a + b) / 2; return v => c + (v - c) * (1 - 2 * d / (b - a)) }, x = f(X), z = f(Z); return P.map(p => [x(p[0]), z(p[1])]) }
/** Joins a plate and a hole in it to one row of corners for panel(). */
const wind = P => P.reduce((n, a, i) => { const c = cross(a, P[(i + 1) % P.length]); return n.map((v, q) => v + c[q]) }, [0, 0, 0])
const holed = (P, H) => { const h = dot(wind(P), wind(H)) > 0 ? [...H].reverse() : H; let I = [Infinity]; P.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(...sub(p, q)); if (d < I[0]) I = [d, i, j] })); return [...P.slice(0, I[1] + 1), ...h.slice(I[2]), ...h.slice(0, I[2] + 1), ...P.slice(I[1])] }
/** A flat patch of paint through corners on the piece id. */
const coat = (k, id, P, n, m, d = .004) => painted(k, id, () => { begin(k, m); const Q = P.map(p => p.map((v, q) => v + n[q] * d)), N = cross(sub(Q[1], Q[0]), sub(Q[2], Q[0])); k.quad(...(dot(N, n) > 0 ? Q : [...Q].reverse()), n) })
/** A white star r wide painted on a plate, in metres. */
const whiteStar = (k, r) => k.at(0, 0, 0, () => k.at(0, -.034, 0, () => wrapMark(k, 'us', r * M)), [0, 0, 0], 1 / M)
/** A white star in a ring of five parts, as the trucks had it from 1943 on: r is the outer radius of the ring. Its five breaks lie in line with the points of the star. Y looks out of the plate. */
export const ringStar = (k, id, r) => painted(k, id, () => k.one(() => { whiteStar(k, r * .67); begin(k, 'accent'); around(5, a => { for (let i = 0; i < 4; i++) { const p = (q, t) => { const b = a + .08 + (PI * .4 - .16) * t; return [Math.sin(b) * q, .005, Math.cos(b) * q] }; k.quad(p(r, i / 4), p(r, (i + 1) / 4), p(r * .74, (i + 1) / 4), p(r * .74, i / 4), [0, 1, 0]) } }) }))

/** The wheels: 'front' a disc that bulges out with six gaps at the rim, six nuts and the driven hub; 'outer' the outer one of the twins, its disc turned in with six holes; 'inner' only the tyre and its rim. */
export function cckwWheel(k, r, w, kind = 'front') {
  const h = w / 2, n = kind === 'front' ? 24 : 18; tire(k, r, w, { tread: 'bar', rim: .58, n: kind === 'inner' ? 16 : 20 }); lx(k, [[0, -h * .5], [r * .3, -h * .5], [r * .58, -h * .74]], { m: 'frame', n: 16 }); if (kind === 'inner') return
  if (kind === 'front') {
    lx(k, [[r * .59, h * .6], [r * .6, h * .84], [r * .565, h * .88], [r * .54, h * .62], [r * .47, h * .5], [r * .42, h * .62], [r * .36, h * .86], [r * .29, h * .92], [r * .2, h * .86], [r * .165, h * .9], [r * .165, h * 1.1], [r * .15, h * 1.14], [r * .095, h * 1.16], [r * .085, h * 1.36], [r * .07, h * 1.42], [0, h * 1.42]], { n, hi: [1, 6, 10] })
    k.one(() => around(6, a => k.at(0, 0, 0, () => { begin(k, 'ink'); const P = [[.525, -.085], [.525, .085], [.475, .075], [.44, .03], [.44, -.03], [.475, -.075]].map(([y, z]) => [h * (.64 + (y < .46 ? .03 : 0)), y * r, z * r]); for (let i = 1; i < 5; i++) k.tri(P[0], P[i], P[i + 1], [1, 0, 0]) }, [a, 0, 0]), PI / 6))
    k.one(() => around(6, a => k.at(h * .9, Math.cos(a) * r * .245, Math.sin(a) * r * .245, () => lx(k, [[r * .036, 0], [r * .034, r * .045], [0, r * .05]], { n: 6, m: 'metal' }))))
    k.one(() => around(12, a => k.at(h * 1.13, Math.cos(a) * r * .128, Math.sin(a) * r * .128, () => lx(k, [[r * .013, 0], [0, r * .02]], { n: 4, m: 'metal' }))))
  } else {
    lx(k, [[r * .59, h * .6], [r * .6, h * .84], [r * .565, h * .88], [r * .54, h * .5], [r * .53, -h * .35], [r * .46, -h * .62], [r * .3, -h * .7], [r * .2, -h * .62], [r * .19, -h * .1], [r * .165, 0], [r * .1, h * .05], [r * .09, h * .3], [0, h * .32]], { n, hi: [1] })
    k.one(() => around(6, a => k.at(0, 0, 0, () => k.at(-h * .64, r * .39, 0, () => lx(k, [[1, 0], [0, .01]], { n: 8, m: 'ink' }), [0, 0, 0], [1, r * .055, r * .085]), [a, 0, 0])))
    k.one(() => around(10, a => k.at(h * .01, Math.cos(a) * r * .15, Math.sin(a) * r * .15, () => lx(k, [[r * .018, 0], [0, r * .024]], { n: 5, m: 'metal' }))))
  }
}
/** The ten wheels with axles, springs, frame and shafts. end: where the frame ends behind. */
export function cckwWheels(rig, { end = -5.5 } = {}) {
  const F = FRONT; roll(rig, [[.79, F, WR, WW]], (k, r, w) => cckwWheel(k, r, w)); roll(rig, [[.996, F + MID, WR, WW], [.996, F + REAR, WR, WW]], (k, r, w) => cckwWheel(k, r, w, 'outer'), { steer: 99 }); roll(rig, [[.752, F + MID, WR, WW], [.752, F + REAR, WR, WW]], (k, r, w) => cckwWheel(k, r, w, 'inner'), { steer: 99 })
  rig.add('drive', null, k => real(k, () => k.at(0, 0, F, () => {
    k.at(0, WR, 0, () => axle(k, .72, { off: -.2, r: .05 })); for (const z of [MID, REAR]) k.at(0, WR, z, () => axle(k, .68, { off: -.12, r: .055 }))
    k.mirror(() => {
      k.at(.42, .85, (end + .5) / 2, () => box(k, .07, .16, .5 - end, { m: 'frame', b: .008 })); k.at(.44, .62, 0, () => leafSpring(k, 1.1, { arch: .07, n: 4 })); k.at(.5, .7, (MID + REAR) / 2, () => leafSpring(k, 1.12, { arch: -.1, n: 4, w: .07 })); k.at(.45, .68, (MID + REAR) / 2, () => box(k, .14, .22, .16, { m: 'frame', b: .01 }))
    }); for (const z of [-.95, -2.1, (MID + REAR) / 2, end + .04]) k.at(0, .85, z, () => box(k, .8, .12, .07, { m: 'frame', b: 0 }))
    k.at(0, .72, -.3, () => box(k, .5, .42, 1.1, { m: 'frame', b: .05 })); k.at(-.06, .62, -2.35, () => box(k, .5, .3, .34, { m: 'frame', b: .05 })); pipe(k, [[-.1, .66, -.9], [-.1, .62, -2.2]], .035, 'frame', 7); pipe(k, [[-.14, .58, -2.5], [-.12, WR, MID + .15]], .035, 'frame', 7); pipe(k, [[.1, .62, -2.5], [.05, WR + .06, REAR + .2]], .035, 'frame', 7); pipe(k, [[-.2, .56, -2.2], [-.2, WR, -.12]], .03, 'frame', 7)
  })))
}
/** The line of the front fender from tip to foot: [z, y, how far out it reaches]. */
const WING = [[.515, 1.135, .86], [.5, 1.175, .9], [.4, 1.215, .945], [.22, 1.25, .97], [0, 1.262, .985], [-.25, 1.258, .99], [-.44, 1.225, .99], [-.57, 1.155, .985], [-.66, 1.04, .98], [-.72, .88, .975], [-.78, .69, .97]]
/** Half the width of the hood at z, along its lower seam; the height of that seam; the height of its middle. */
const HW = z => (z > .3 ? .352 : lerp(.61, .352, (z + .7) / 1)), seamY = z => lerp(1.595, 1.5, (z + .7) / 1.08), TOP = [[.425, 1.478, .345], [.405, 1.505, .352], [.34, 1.572, .36], [.15, 1.655, .395], [-.06, 1.713, .448], [-.28, 1.76, .504], [-.5, 1.795, .56], [-.7, 1.818, .61]]
/** Letters along both sides of the hood, one by one on its round shoulder, so that they follow it: from z on backwards, h high. up: how near to the middle (1 = at the seam). at: from the option hood of cckwNose. */
export function hoodWords(k, id, at, text, h, z, { up = .9, wide = .5 } = {}) {
  // at a bend of the sheet the letter stands between its two faces, just clear of them
  const all = [...text], size = c => (c === ' ' || c === '1' ? .55 : 1) * h * wide + h * .26, W = all.reduce((a, c) => a + size(c), 0)
  k.mirror(s => { let t = 0; for (const c of all) { const d = size(c), q = s > 0 ? z - t - d / 2 : z - W + t + d / 2, { p, n: a } = at(HW(q) * up - .004, q), { n: b } = at(HW(q) * up + .004, q), n = unit(a.map((v, i) => v + b[i])); t += d; put(k, p.map((v, i) => v + n[i] * h * Math.max(0, 1 - dot(a, b)) ** .5 * .36), n, () => words(k, c, h, { on: id, wide }), [0, 1, 0]) } })
}
/** Everything before the cab: hood with its lid, twelve louvres a side, radiator behind thirteen bars, fenders, lamps with their guards, bumper with two hooks. text: painted on the right and the left end of the bumper. hood(k, id, at): paint on the lid, at(x, z) is a place on it with the way it looks. */
export function cckwNose(k, { text = [], star = false, hood } = {}) {
  const row = ([z, y, w]) => { const s = Math.min(y - .03, seamY(Math.min(.38, z))), d = y - s, P = [[w, s], [w * .985, s + d * .32], [w * .9, s + d * .64], [w * .72, s + d * .87], [w * .4, s + d * .975], [0, y]]; return [...P.map(([x, h]) => [x, h, z]), ...P.slice(0, -1).reverse().map(([x, h]) => [-x, h, z])] }
  pressed(k, TOP.map(row), { th: .014 }); const lid = k.piece, line = TOP.map(row)
  const at = (x, z) => { let i = 0; while (i + 2 < TOP.length && TOP[i + 1][0] > z) i++; const t = (z - TOP[i][0]) / (TOP[i + 1][0] - TOP[i][0]), R = line[i].map((p, j) => p.map((v, q) => lerp(v, line[i + 1][j][q], t))); let j = 0; while (j + 2 < R.length && R[j + 1][0] > x) j++; const u = (x - R[j][0]) / (R[j + 1][0] - R[j][0]), a = sub(R[j + 1], R[j]), b = sub(line[i + 1][j], line[i][j]), n = unit(cross(a, b)); return { p: R[j].map((v, q) => lerp(v, R[j + 1][q], u)), n: n[1] < 0 ? n.map(v => -v) : n } }
  hood?.(k, lid, at)
  // the front edge of the lid closes down on the grille; the two catches at its corners
  k.mirror(s => {
    const S = [[HW(.38), seamY(.38) - .005, .38], [.35, .86, .36], [.43, .86, -.1], [.6, .98, -.7], [.61, 1.59, -.7]], side = panel(k, S, { out: [1, .0, .25], th: .012, inner: 'frame' }), n = side.n
    const X = z => HW(z) + .004; k.one(() => { for (let i = 0; i < 12; i++) { const z = .03 - i * .0485; put(k, [X(z), 1.345, z], n, () => k.at(0, .004, 0, () => brick(k, .036, .018, .235), [0, 0, .32], 1)) } }); k.one(() => { for (let i = 0; i < 12; i++) { const z = .012 - i * .0485; seam(k, [X(z) + .002, 1.455, z], [X(z) + .002, 1.235, z], n, .006) } })
    for (const [a, b] of [[[.06, 1.49], [-.56, 1.52]], [[-.56, 1.52], [-.56, 1.2]], [[-.56, 1.2], [.06, 1.2]], [[.06, 1.2], [.06, 1.49]]]) seam(k, [X(a[0]), a[1], a[0]], [X(b[0]), b[1], b[0]], n, .007)
    put(k, [.372, 1.5, .3], n, () => { box(k, .03, .03, .08, { m: 'metal', b: .005 }); pipe(k, [[0, .015, .02], [0, .05, .05], [0, .05, .09]], .009, 'metal', 5) })
    // the fender with its lip, the apron under it
    const C = [[0, -.006], [.35, .006], [.7, .004], [.9, -.012], [.97, -.032], [1, -.064]], D = WING.map((_, i) => { const a = WING[Math.max(0, i - 1)], b = WING[Math.min(WING.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] })
    pressed(k, WING.map(([z, y, x1], i) => { const x0 = Math.max(.34, HW(z) - .02); return C.map(([t, d]) => [lerp(x0, x1, t), y + D[i][1] * d, z + D[i][0] * d]) }))
    panel(k, [[.4, 1.2, .36], [.4, .8, .3], [.5, .72, -.6], [.56, .72, -.76], [.58, 1.2, -.6]], { out: [1, 0, .2], m: 'frame', inner: 'frame', th: .01 })
    // the lamp against the hood, the guard of bent bars before it, the small lamp beside it
    k.at(.475, 1.335, .2, () => { k.lathe([[0, -.12], [.045, -.115], [.085, -.075], [.106, -.01], [.108, .03], [.1, .036]], { axis: 'z', n: 16, soft: true }); k.at(0, 0, .0, () => headlamp(k, .1, { rim: 'metal' })) }); k.at(.475, 1.245, .18, () => box(k, .07, .05, .07, { b: .01 }))
    if (s > 0) { k.at(.6, 1.275, .31, () => { k.lathe([[0, -.06], [.026, -.055], [.04, -.02], [.042, .03], [.036, .036], [0, .036]], { axis: 'z', n: 12 }); k.at(0, .004, .037, () => brick(k, .05, .018, .004, { m: 'glass' })) }); pipe(k, [[.6, 1.245, .3], [.6, 1.21, .28]], .012) } else k.at(.6, 1.27, .29, () => { k.lathe([[0, -.05], [.025, -.045], [.034, 0], [.034, .025], [0, .026]], { axis: 'z', n: 10 }); pipe(k, [[0, -.03, 0], [0, -.06, -.01]], .01) })
    const G = [[.345, 1.47, .43], [.43, 1.475, .425], [.54, 1.44, .405], [.625, 1.37, .385], [.665, 1.29, .375], [.675, 1.2, .37]]; pipe(k, G, .0105, 'main', 5); for (const y of [1.4, 1.315, 1.225]) { const i = G.findIndex(p => p[1] <= y && p[0] > .5), t = (G[i - 1][1] - y) / (G[i - 1][1] - G[i][1]), x = lerp(G[i - 1][0], G[i][0], t); pipe(k, [[.345, y, .43], [x, y, lerp(.43, .378, (x - .345) / .33)]], .007, 'main', 4) } pipe(k, [[.46, 1.47, .422], [.465, 1.225, .417]], .007, 'main', 4)
    // tow hooks on the bumper, its horns
    k.at(.33, .955, .62, () => { k.at(0, -.005, 0, () => box(k, .13, .02, .1, { b: .004 })); pipe(k, [[-.005, 0, 0], [0, .07, -.01], [0, .125, .03], [0, .115, .075], [0, .085, .085]], .021, 'main', 7); k.bolts([[.045, .005, .03], [.045, .005, -.03], [-.045, .005, .03], [-.045, .005, -.03]], .012) }); beam(k, [.42, .86, .4], [.42, .86, .63], .07, .14)
  })
  // the bumper: a channel open behind
  k.at(0, .85, .695, () => { box(k, 1.56, .2, .016, { b: .004 }); const on = k.piece; for (const y of [.094, -.094]) k.at(0, y, -.045, () => box(k, 1.56, .012, .09, { b: 0 })); k.bolts([[.7, .05, .008], [.7, -.05, .008], [-.7, .05, .008], [-.7, -.05, .008]], .011, { dir: 'z' }); put(k, [0, 0, .009], [0, 0, 1], () => { if (text[0]) k.at(.45, 0, 0, () => words(k, text[0], .09, { on })); if (text[1]) k.at(-.45, 0, 0, () => words(k, text[1], .09, { on })); if (star) painted(k, on, () => whiteStar(k, .075)) }) })
  // the grille: frame, thirteen bars, one across; the plate of the maker; the dark core behind
  k.at(0, 1.12, .3, () => box(k, .64, .62, .05, { m: 'ink', b: 0 })); k.at(0, 1.455, .37, () => box(k, .68, .05, .09, { b: .006 })); k.at(0, .8, .37, () => box(k, .69, .035, .1, { b: .005 })); k.mirror(() => k.at(.338, 1.13, .385, () => box(k, .02, .68, .07, { b: .004 })))
  k.one(() => { for (let i = 0; i < 13; i++) { const x = (i - 6) * .0535; beam(k, [x, .8, .425], [x, 1.475, .43], .02, .022, { up: [0, 0, 1], b: 0 }); if (i && i < 12) { beam(k, [x, 1.475, .43], [x, 1.478, .38], .02, .012, { b: 0 }); beam(k, [x, .8, .425], [x, .79, .36], .02, .012, { b: 0 }) } } }); k.at(0, 1.13, .418, () => box(k, .68, .022, .014, { b: 0 }))
  k.at(0, 1.435, .446, () => { box(k, .17, .065, .018, { b: .006 }); put(k, [0, 0, .009], [0, 0, 1], () => words(k, 'GMC', .042, { m: 'metal', wide: .7 })) })
}
// ---------------------------------------------------------------- the closed cab
const DF = -.87, DR = -1.72, BK = -1.93
/** How far out the side of the cab is at height y and z: straight to the belt, then leaning in. */
export const cabX = (y, z) => lerp(.785, .72, Math.max(0, Math.min(1, (z - DR) / (DF - DR)))) - Math.max(0, y - 1.61) * .175
/** How far the back of the cab has come forward at height y, where it runs round into the roof. */
const nape = y => .3 * (1 - Math.sqrt(1 - Math.min(1, Math.max(0, (y - 1.95) / .37)) ** 2))
/** The closed steel cab: cowl, two doors with their windows, split screen with the wipers hung from above, round roof, rear wall with its window. door(k, id, at): paint on the doors, at(z, y) is a place there. Returns the ids of the doors. */
export function closedCab(k, { door } = {}) {
  // the cowl
  const rim = (x, d = 0) => [x, x < .5 ? 1.825 - .03 * (x / .5) ** 2 : x < .62 ? lerp(1.795, 1.74, (x - .5) / .12) : lerp(1.74, 1.6, (x - .62) / .1), -.885 - .05 * (x / .7) ** 2 + d]
  const C = (w, y, z, b) => { const P = [[w, .92], [w, 1.3], [w, 1.595], [w * .985, 1.66], [w * .9, y - .065], [w * .7, y - .028], [w * .4, y - .008], [0, y]]; return [...P.map(([x, h]) => [x, h, z - b * (x / w) ** 2]), ...P.slice(0, -1).reverse().map(([x, h]) => [-x, h, z - b * (x / w) ** 2])] }
  pressed(k, [C(.612, 1.818, -.7, 0), C(.64, 1.822, -.77, .01), C(.685, 1.825, -.83, .025), C(.72, 1.825, -.885, .02)], { th: .014 }); k.at(0, 1.828, -.79, () => box(k, .26, .012, .1, { b: .003 }), [.05, 0, 0])
  const ids = {}
  k.mirror(s => {
    const at = (z, y, d = 0) => [cabX(y, z) + d, y, z], W = [[-.984, 1.79], [-.992, 1.85], [-1.04, 1.97], [-1.09, 2.055], [-1.13, 2.092], [-1.19, 2.108], [-1.33, 2.113], [-1.43, 2.106], [-1.5, 2.083], [-1.545, 2.042], [-1.568, 1.985], [-1.58, 1.83], [-1.574, 1.788], [-1.548, 1.767], [-1.5, 1.76], [-1.05, 1.76], [-1.004, 1.766]]
    const O = [[DF, .9], [DF, 1.6], [-.915, 1.72], [-.985, 1.9], [-1.055, 2.07], [-1.12, 2.15], [-1.22, 2.172], [-1.42, 2.17], [-1.54, 2.148], [-1.63, 2.097], [-1.688, 2.02], [-1.713, 1.93], [DR, 1.85], [DR, .9]]
    ids[s] = panel(k, holed(O.map(p => at(...p)), W.map(p => at(...p))), { out: [1, 0, 0], th: .035, inner: 'frame' }).id; door?.(k, ids[s], at, s)
    pipe(k, [...W, W[0]].map(p => at(...p, .003)), .011, 'main', 5); k.clear(() => panel(k, W.map(p => at(...p, -.016)), { out: [1, 0, 0], th: .006, m: 'glass' }), { cells: 0, full: .3 })
    beam(k, at(DF + .01, 1.605, .003), at(BK + .1, 1.605, .003), .014, .03, { b: .004 }); beam(k, at(-1.46, 1.69, .022), at(-1.66, 1.69, .022), .02, .022, { m: 'metal', b: .004 }); k.at(...at(-1.47, 1.69, .01), () => k.rod(.02, .02, { axis: 'x', m: 'metal', n: 8 })); k.one(() => { for (const y of [1.0, 1.5, 1.72]) k.at(...at(y > 1.6 ? -.93 : DF + .012, y, .01), () => box(k, .03, .08, .03, { b: .005 })) })
    // behind the door the side runs round into the back; the piece over the round corner of the door
    panel(k, [[-1.4, 2.15], [-1.53, 2.12], [-1.61, 2.075], [-1.665, 2.0], [-1.69, 1.92], [-1.7, 1.85], [DR - .004, 1.85], [DR + .03, 2.175], [-1.4, 2.175]].map(p => at(...p, -.006)), { out: [1, 0, 0], th: .012, inner: 'frame' })
    const K = [[DR, 0], [-1.8, .004], [-1.865, .03], [-1.91, .09], [BK, .2]], R = y => { const q = y > 1.61 ? (y - 1.61) * .08 : 0, e = nape(y); return [...K.map(([z, d]) => [cabX(y, DR) - d, y, z + q + e * (DR - z) / (DR - BK)]), [.3, y, BK - .005 + q + e], [0, y, BK - .006 + q + e]] }; pressed(k, [.72, 1.2, 1.61, 1.95, 2.06, 2.13, 2.172].map(R), { up: [1, 0, -.6], th: .014 })
    // below the door: the sill, the step
    pressed(k, [[DF + .03, .9], [-1.3, .9], [-1.86, .9]].map(([z]) => [[cabX(1, z), .905, z], [cabX(1, z) + .004, .8, z], [cabX(1, z) + .035, .72, z]]), { up: [1, 0, 0], th: .012 }); k.at(.845, .685, -1.32, () => box(k, .25, .03, 1.08, { b: .006 })); k.one(() => { for (let i = 0; i < 9; i++) k.at(.86, .702, -.88 - i * .108, () => box(k, .16, .004, .05, { m: 'frame', b: 0 })) }); for (const z of [-1.0, -1.65]) beam(k, [.45, .8, z], [.9, .665, z], .05, .03, { m: 'frame', b: 0 })
    // half of the screen, its black seal, its pane, the wiper
    const S = [[0, 2.168, -1.03], [.3, 2.168, -1.045], [.5, 2.16, -1.085], [.6, 2.135, -1.125], [.645, 2.07, -1.085], [.68, 1.9, -1.0], [.705, 1.72, -.93], rim(.66), rim(.55), rim(.3), rim(0)], G = [[.016, 2.118, -1.012], [.34, 2.114, -1.03], [.5, 2.1, -1.062], [.548, 2.065, -1.068], [.572, 1.96, -1.03], [.578, 1.885, -.992], [.55, 1.855, -.97], [.3, 1.858, -.922], [.016, 1.866, -.903]]
    panel(k, holed(S, G), { out: [0, .3, 1], th: .02, inner: 'frame' }); pipe(k, [...G, G[0]].map(([x, y, z]) => [x, y, z + .005]), .008, 'ink', 4); k.clear(() => panel(k, G.map(([x, y, z]) => [x, y, z - .01]), { out: [0, .3, 1], th: .006, m: 'glass' }), { cells: 0, full: .3 })
    k.at(.33, 2.17, -1.02, () => box(k, .03, .06, .05, { b: .006 })); pipe(k, [[.33, 2.165, -.995], [.25, 2.03, -.965], [.17, 1.92, -.915]], .006, 'ink', 4); beam(k, [.37, 2.1, -1.0], [.16, 1.9, -.915], .008, .014, { m: 'ink', b: 0 })
    // the mirror on its arm, its foot at the upper hinge of the door
    k.at(cabX(1.55, DF) + .02, 1.55, DF, () => box(k, .05, .06, .05, { m: 'metal', b: .006 })); if (s > 0) { pipe(k, [[cabX(1.55, DF) + .04, 1.55, DF], [1.03, 1.77, -1.03]], .011, 'main', 6); put(k, [1.06, 1.79, -1.045], [-.15, 0, -1], () => { k.lathe([[0, -.022], [.05, -.016], [.07, 0], [.07, .01], [.063, .012]], { n: 16, soft: true }); k.at(0, .01, 0, () => k.lathe([[.063, 0], [0, .001]], { m: 'glass', n: 16 })) }) }
  })
  beam(k, [0, 2.13, -1.006], [0, 1.85, -.89], .03, .014, { up: [0, 0, 1], b: 0 })
  // the roof
  const P = both([[0, -1.018], [.3, -1.032], [.5, -1.075], [.6, -1.13], [.655, -1.21], [.686, -1.35], [.69, -1.55], [.688, -1.7], [.665, -1.8], [.6, -1.865], [.45, -1.888], [0, -1.892]]); k.loft([[2.155, 0], [2.2, .012], [2.245, .05], [2.282, .12], [2.306, .21], [2.316, .32]].map(([y, d]) => ({ y, p: drawnIn(P, d).map(([x, z]) => [x, z + nape(y) * Math.max(0, Math.min(1, (-1.3 - z) / .55))]) })), { soft: true, low: false })
  panel(k, [[.25, 2.0, BK - .01], [.25, 1.84, BK - .016], [-.25, 1.84, BK - .016], [-.25, 2.0, BK - .01]].map(([x, y, z]) => [x, y, z + (y - 1.61) * .08]), { out: [0, 0, -1], th: .006, m: 'ink', inner: 'ink' })
  // inside: floor, board with its dials, wheel, one bench for two
  k.at(0, .93, -1.3, () => box(k, 1.44, .03, 1.1, { m: 'frame', b: 0 })); k.at(0, 1.66, -.99, () => dashboard(k, 1.3, .2, { dials: 4, at: .3 })); k.at(.34, 1.62, -1.2, () => steeringWheel(k, .2, { tilt: .75, column: .5 })); k.at(0, 1.26, -1.56, () => box(k, 1.3, .18, .44, { m: 'trim', b: .04 })); k.at(0, 1.56, -1.79, () => box(k, 1.3, .52, .12, { m: 'trim', b: .04 }), [-.1, 0, 0]); pipe(k, [[0, .95, -1.15], [.02, 1.45, -1.3]], .012, 'metal', 5)
  return ids
}
/** Under the body: on the right the tank in its two straps and the box of the battery, on the left the spare wheel lying on its carrier, flaps before and behind the twin wheels. low: how much lower all that hangs under a body with a deep floor. */
export function cckwBelly(k, { end = -5.45, low = 0 } = {}) {
  k.at(-.775, .865 - low * .6, -2.64, () => { box(k, .43, .4, .84, { b: .03 }); k.one(() => { for (const z of [-.3, .3]) k.at(0, 0, z, () => box(k, .446, .416, .05, { b: .004 })) }); k.at(-.12, .2, .15, () => k.lathe([[.05, 0], [.05, .03], [.03, .035], [0, .035]], { n: 12 })) }); k.at(-.76, .78 - low * .2, -2.07, () => { box(k, .38, .32, .27, { b: .012 }); k.at(0, .163, 0, () => box(k, .4, .012, .29, { b: 0 })) })
  k.at(.64, 1.02 - low, -2.57, () => cckwWheel(k, WR, WW, 'outer'), [0, 0, PI / 2]); beam(k, [.2, .9 - low, -2.57], [1.05, .9 - low, -2.57], .07, .03, { m: 'frame', b: 0 })
  k.mirror(() => { for (const [z, y0, y1, e] of [[-3.0, .5, 1.14 - low, .36], [end, .46, 1.14 - low, -.34]]) { k.at(.87, (y0 + y1) / 2, z, () => box(k, .47, y1 - y0, .012, { b: 0 })); k.one(() => { for (const x of [.75, .99]) k.at(x, (y0 + y1) / 2, z + Math.sign(e) * .01, () => box(k, .03, y1 - y0, .01, { b: 0 })) }); beam(k, [1.08, .78, z], [1.08, 1.15 - low, z - e], .016, .02, { b: 0 }) } })
}
/** The steel cargo body: a floor on cross sills, low pressed sides with five posts, slatted racks above them whose lower part folds down as benches, a tailgate on chains. racks: false leaves the sides bare. Gives the id of the tailgate, to paint on it. */
export function cargoBody(k, { z0 = -1.98, z1 = -5.63, racks = true } = {}) {
  const X = 1.118, l = z0 - z1, c = (z0 + z1) / 2, posts = [z0 - .05, -2.93, -3.805, -4.68, z1 + .05], F = 1.225
  k.at(0, F - .02, c, () => box(k, X * 2 - .1, .035, l - .04, { b: 0 })); k.at(0, 1.1, c, () => box(k, 1.0, .1, l - .2, { m: 'frame', b: 0 })); k.one(() => { for (let i = 0; i < 7; i++) k.at(0, 1.14, z0 - .25 - i * .53, () => box(k, 2.05, .06, .07, { m: 'frame', b: 0 })) })
  k.mirror(() => {
    panel(k, [[X - .05, 1.585, z0], [X - .05, 1.2, z0], [X - .05, 1.2, z1], [X - .05, 1.585, z1]], { out: [1, 0, 0], th: .012 }); k.at(X - .035, 1.195, c, () => box(k, .07, .085, l, { b: .012 })); k.at(X - .04, 1.59, c, () => box(k, .085, .045, l, { b: .01 })); k.one(() => { for (const z of posts) k.at(X - .03, 1.39, z, () => box(k, .05, .37, .07, { b: .008 })) })
    k.one(() => { for (const z of [-2.5, -3.37, -4.24, -5.1]) { k.at(X - .046, 1.33, z, () => pipe(k, [[0, .03, -.05], [.035, .0, 0], [0, .03, .05]], .009, 'metal', 4)) } }); for (const z of [z0 - .14, z1 + .16]) k.at(X - .043, 1.3, z, () => k.lathe([[.034, 0], [.034, .008], [.028, .012], [0, .012]], { axis: 'x', m: 'panel', n: 12 }))
    if (racks) {
      k.one(() => { for (const z of posts) k.at(X - .09, 1.88, z, () => box(k, .05, .56, .065, { b: 0 })) }); k.one(() => { for (const y of [1.72, 1.82, 1.94, 2.03, 2.12]) k.at(X - .12, y, c, () => box(k, .022, .062, l - .05, { m: 'trim', b: 0 })) })
      k.one(() => { for (const x of [.66, .76, .86, .96]) k.at(x, 1.665, c, () => box(k, .075, .025, l - .12, { m: 'trim', b: 0 })); for (const z of posts) { k.at(.82, 1.642, z + (z < -5.5 ? .03 : 0), () => box(k, .42, .025, .05, { b: 0 })); beam(k, [.66, 1.64, z + (z < -5.5 ? .03 : 0)], [.7, F, z + (z < -5.5 ? .03 : 0)], .03, .04, { b: 0 }) } })
    }
    pipe(k, [[X - .05, 1.56, z1 + .02], [X - .06, 1.45, z1 - .05], [X - .1, 1.38, z1 - .035]], .008, 'metal', 4); k.at(.93, 1.0, z1 + .1, () => { box(k, .1, .07, .05, { b: .008 }); k.at(0, 0, -.026, () => k.lathe([[0, -.012], [.026, -.01], [.026, 0]], { axis: 'z', m: 'panel', n: 10 })) })
  })
  // front wall, tailgate with its rod, hinges and three pressed fields, the hook for a trailer, the two bumperettes
  for (const y of [1.28, 1.42, 1.56]) k.at(0, y, z0 - .01, () => box(k, X * 2 - .1, .125, .03, { b: .005 })); if (racks) { k.one(() => { for (const y of [1.72, 1.84, 1.96, 2.08]) k.at(0, y, z0 - .02, () => box(k, X * 2 - .16, .085, .022, { m: 'trim', b: 0 })) }) }
  let gate; k.at(0, 1.41, z1 - .012, () => { box(k, X * 2 - .02, .4, .025, { b: .006 }); gate = k.piece; k.one(() => { for (const x of [-.74, 0, .74]) for (const [w, h, y, q] of [[.66, .016, .13, 0], [.66, .016, -.13, 0], [.016, .26, 0, .325], [.016, .26, 0, -.325]]) k.at(x + q, y, -.016, () => box(k, w, h, .012, { b: 0 })) }) }); k.at(-1.06, 1.215, z1 - .03, () => k.lathe([[0, 0], [.013, 0], [.013, 2.12], [0, 2.12]], { axis: 'x', n: 6, m: 'metal' })); k.one(() => { for (const x of [-.85, -.3, .3, .85]) k.at(x, 1.215, z1 - .03, () => box(k, .1, .05, .04, { b: 0 })) })
  k.at(0, .86, -5.53, () => towHook(k, 1.5), [0, PI, 0]); k.mirror(() => k.at(.4, .86, -5.56, () => { box(k, .22, .2, .012, { b: 0 }); k.at(.0, 0, .05, () => box(k, .2, .03, .1, { b: 0 })) })); return gate
}
/** Half the outline of the tarpaulin of this truck from its hem to the ridge. */
const hump = (w, y0, top) => [[w, y0], [w, y0 + .3], [w - .004, top - .52], [w - .03, top - .34], [w - .095, top - .19], [w - .22, top - .085], [w * .48, top - .022], [0, top]]
/** The tarpaulin over its five bows with its ends gathered in folds around the end walls. */
export function cckwTilt(k, { top = 2.77, rolled = true, w = 1.128, y0 = 1.535, bows = [-1.955, -2.88, -3.79, -4.7, -5.61] } = {}) {
  const id = tilt(k, { w, y0, top, bows, rolled, m: 'trim', inside: 'frame', sag: .045, hook: .1, shape: hump })
  // the folds of the cord around both ends
  for (const [z, s] of [[bows[0] + .004, 1], ...(rolled ? [] : [[bows[bows.length - 1] - .002, -1]])]) { const H = hump(w, y0, top), P = [...H.slice(1), ...H.slice(1, -1).reverse().map(([x, y]) => [-x, y])], c = [0, lerp(y0, top, .45)], In = P.map(([x, y]) => [x * .885, c[1] + (y - c[1]) * .83]); k.one(() => { for (let i = 0; i + 1 < P.length; i++) { const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = Math.max(1, Math.round(L / .09)); for (let j = 0; j < n; j++) { const t = (j + .5) / n, a = [lerp(P[i][0], P[i + 1][0], t) * .985, lerp(P[i][1], P[i + 1][1], t) - .01, z], b = [lerp(In[i][0], In[i + 1][0], t), lerp(In[i][1], In[i + 1][1], t), z]; seam(k, a, b, [0, 0, s], .008, 'frame') } } }); for (let i = 0; i + 1 < In.length; i++) beam(k, [...In[i], z], [...In[i + 1], z], .012, .012, { m: 'trim', b: 0 }) }
  return id
}
// GMC CCKW-353 as a troop truck: 4130384-S with the closed steel cab, a long low steel body, slatted racks with benches, and a tarpaulin on five bows gathered in folds at its front end.
models['us-gmc-cckw-troop'] = {
  family: 'us-gmc-cckw', real: true, paint: US, paints: { uk: { main: '#525a38' }, su: { main: '#6a6a3c' }, ca: { main: '#525a38' } },
  build(rig, u) {
    const army = u.army ?? 'us'; cckwWheels(rig)
    const g = rig.add('body', null, k => real(k, () => k.at(0, 0, FRONT, () => {
      cckwNose(k, { hood: army === 'su' ? undefined : (k, id, at) => { hoodWords(k, id, at, '4130384-S', .135, .11, { wide: .44 }); hoodWords(k, id, at, 'USA', .055, -.24, { up: .6 }) } })

      closedCab(k, { door: army === 'su' ? undefined : (k, id, at) => put(k, at(-1.3, 1.32), [1, 0, .076], () => ringStar(k, id, .22)) }); cckwBelly(k); const gate = cargoBody(k); if (army !== 'su') put(k, [0, 1.41, -5.656], [0, 0, -1], () => painted(k, gate, () => whiteStar(k, .1))); cckwTilt(k)
    })))
    rig.main = { ...g, mouth: [[0, 1.2 * M, 1.6 * M]] }; return {}
  },
}

// ---------------------------------------------------------------- the van body ST-6
const VX = 1.207, V0 = -2.2, V1 = -5.66, VL = .97
/** A window with its frame and wire mesh between a and b [along, up] on a wall: at(a, b, d) gives the place, n the way it looks. */
function meshed(k, at, [a0, b0], [a1, b1], n, step = .1) {
  panel(k, [[a0, b0], [a0, b1], [a1, b1], [a1, b0]].map(([a, b]) => at(a, b, .004)), { out: n, th: .004, m: 'glass', inner: null })
  // two sets of slanting wires, cut at the frame
  k.one(() => { for (const q of [1, -1]) { const w = a1 - a0, h = b1 - b0, K = 1.5; for (let c = -h / K + step / 2; c < w; c += step) { let P = [0, 1].map(t => [c + t * h / K, t * h]).map(([x, y]) => [x, y]); const f = x => (x - c) * K, lo = Math.max(0, c), hi = Math.min(w, c + h / K); if (hi - lo < .02) continue; P = [[lo, f(lo)], [hi, f(hi)]].map(([x, y]) => at(q > 0 ? a0 + x : a1 - x, b0 + y, .006)); seam(k, P[0], P[1], n, .006, 'metal') } } })
  for (const [p, q] of [[[a0, b0], [a0, b1]], [[a1, b0], [a1, b1]], [[a0, b0], [a1, b0]], [[a0, b1], [a1, b1]]]) beam(k, at(...p, .008), at(...q, .008), .024, .02, { up: n, b: 0 })
}
/** The closed steel body ST-6: round corners and roof edges, six meshed windows a side, rails pressed out below them, an air scoop and a window in front, two unequal doors behind. rear(k, id): paint on the back. steps: the ladder hung under the right door. */
export function vanST6(k, { steps = true } = {}) {
  const c = (V0 + V1) / 2, l = V0 - V1, q = .1, arc = []; for (const [x, z, a] of [[VX - q, l / 2 - q, 0], [VX - q, -l / 2 + q, PI / 2], [-VX + q, -l / 2 + q, PI], [-VX + q, l / 2 - q, PI * 1.5]]) for (let i = 0; i <= 3; i++) arc.push([x + Math.sin(a + i / 3 * PI / 2) * q, c + z + Math.cos(a + i / 3 * PI / 2) * q])
  k.loft([[VL, 0], [2.625, 0], [2.68, .014], [2.718, .046], [2.738, .1], [2.752, .32], [2.758, .62]].map(([y, d]) => ({ y, p: drawnIn(arc, d) })), { soft: true }); const id = k.piece
  k.at(0, VL - .03, c, () => box(k, 2.2, .06, l - .1, { m: 'frame', b: 0 }))
  const ring = (y, w = .009) => { const R = [[VX, V0 - q], [VX, V1 + q]]; for (const s of [1, -1]) seam(k, [s * VX, y, R[0][1]], [s * VX, y, R[1][1]], [s, 0, 0], w); seam(k, [VX - q, y, V0], [-VX + q, y, V0], [0, 0, 1], w) }; ring(2.47, .007); ring(1.005, .007)
  k.mirror(s => {
    const n = [1, 0, 0], at = (z, y, d = 0) => [VX + d, y, z]
    for (let i = 0; i < 6; i++) { const z = -2.61 - i * .553; meshed(k, at, [z - .232, 1.955], [z + .232, 2.42], n); if (i < 5) k.at(VX + .01, 2.19, z - .2765, () => box(k, .022, .5, .05, { b: .004 })) } k.one(() => { for (let i = 0; i < 6; i++) for (const y of [2.05, 2.33]) k.at(VX + .022, y, -2.61 - i * .553 - .245, () => box(k, .014, .05, .02, { b: 0 })) })
    // the louvres over the first window, two hooks for the cloth, the rails
    k.at(VX - .002, 2.565, -2.61, () => { box(k, .02, .13, .46, { b: .004 }); k.one(() => { for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) k.at(.012, -.046 + j * .023, (i - 1) * .15, () => box(k, .01, .006, .12, { m: 'ink', b: 0 })) }) }); k.one(() => { for (const z of [-3.05, -4.95]) k.at(VX + .01, 2.56, z, () => box(k, .03, .06, .04, { m: 'metal', b: 0 })) })
    const rail = (y, a, b, h) => k.loft([[0, 0], [.006, .014]].map(([d, e]) => ({ y: 0, p: [[0, 0]] })).slice(0, 0).concat([{ y: b, p: [[VX - .002, y - h], [VX + .016, y - h * .45], [VX + .016, y + h * .45], [VX - .002, y + h]] }, { y: a, p: [[VX - .002, y - h], [VX + .016, y - h * .45], [VX + .016, y + h * .45], [VX - .002, y + h]] }]), {})
    for (const [y, a, b, h] of [[1.885, V0 - .12, V1 + .12, .03], [1.45, V0 - .12, -2.83, .024], [1.45, -2.9, V1 + .12, .024], [1.66, V0 - .12, -2.85, .018]]) k.at(0, 0, 0, () => beam(k, [VX + .004, y, a], [VX + .004, y, b], .03, h * 2, { b: .009 }))
    k.one(() => { for (let i = 0; i < 7; i++) for (const y of [1.795, 1.705]) k.at(VX, y, -2.33 - i * .553 - (i ? 0 : .02), () => k.lathe([[.012, 0], [0, .01]], { axis: 'x', n: 5 })); for (let i = 0; i < 17; i++) k.at(VX, 1.02, V0 - .15 - i * .2, () => k.lathe([[.01, 0], [0, .008]], { axis: 'x', n: 4 })) }); seam(k, at(-2.865, 1.84), at(-2.865, 1.01), n, .007)
  })
  // the front wall: window over the cab, scoop, two boxes
  { const n = [0, 0, 1], at = (x, y, d = 0) => [x, y, V0 + d]; meshed(k, at, [-.28, 2.25], [.28, 2.44], n); k.at(-.42, 2.58, V0 + .05, () => k.loft([{ y: -.13, p: [[-.13, -.06], [-.13, .02], [-.07, .075], [.07, .075], [.13, .02], [.13, -.06]] }, { y: .1, p: [[-.13, -.06], [-.13, .02], [-.07, .075], [.07, .075], [.13, .02], [.13, -.06]] }, { y: .135, p: [[-.11, -.06], [-.11, 0], [-.06, .04], [.06, .04], [.11, 0], [.11, -.06]] }], { soft: true })); k.at(-.42, 2.452, V0 + .05, () => box(k, .2, .004, .09, { m: 'ink', b: 0 })); k.at(.82, 2.36, V0 + .035, () => box(k, .1, .16, .07, { b: .014 })); k.at(-.9, 1.57, V0 + .05, () => box(k, .28, .3, .1, { b: .012 })) }
  // the back: doors, their windows, hinges, handle, the box beside them
  const n = [0, 0, -1], at = (x, y, d = 0) => [x, y, V1 - d], D = [[.543, -.05], [-.056, -.857]], W = [[.42, .015], [-.225, -.715]]
  for (const [i, [a, b]] of D.entries()) { const door = panel(k, [at(a, 1.04, .014), at(a, 2.655, .014), at(b, 2.655, .014), at(b, 1.04, .014)], { out: n, th: .016, hi: [1] }); k.at(0, 0, 0, () => meshed(k, (x, y, d = 0) => at(x, y, d + .014), [W[i][1], 1.94], [W[i][0], 2.455], n)); const h = i ? b : a; k.one(() => { for (const y of [1.2, 1.55, 1.9, 2.5]) k.at(h, y, V1 - .02, () => box(k, .05, .1, .03, { b: .004 })) }); if (i) { put(k, at(-.47, 1.69, .014), n, () => painted(k, door.id, () => whiteStar(k, .115))); for (const [y, t] of [[1.44, 'USA'], [1.33, '0013672']]) put(k, at(-.455, y, .014), n, () => words(k, t, .075, { on: door.id, wide: .44 })) } }
  for (const y of [2.47, 1.93]) { seam(k, at(VX - q, y), at(.57, y), n, .007); seam(k, at(-.88, y), at(-VX + q, y), n, .007) } k.at(-.1, 1.83, V1 - .03, () => { box(k, .03, .07, .03, { m: 'metal', b: .004 }); pipe(k, [[0, 0, -.015], [0, 0, -.045], [-.01, -.1, -.05]], .01, 'metal', 5) }); k.at(.83, 1.65, V1 - .05, () => { box(k, .24, .15, .1, { b: .01 }); k.at(0, .078, 0, () => box(k, .26, .01, .12, { b: 0 })) })
  for (const [x, L] of [[.84, [[1.42, 'MAXIMUM'], [1.355, 'SPEED'], [1.235, '30 M.P.H.']]], [-1.015, [[1.56, 'CAUTION'], [1.495, 'LEFT'], [1.43, 'HAND'], [1.365, 'DRIVE'], [1.215, 'NO SIGNAL']]]]) for (const [y, t] of L) put(k, at(x, y), n, () => words(k, t, x < 0 ? .046 : .052, { on: id, wide: .38 }))
  // under it: the cross beam, hook, the two plates, the lamps; the steps on their hooks
  k.at(0, .9, V1 + .06, () => box(k, 1.9, .07, .06, { m: 'frame', b: 0 })); k.at(0, .8, V1 + .1, () => towHook(k, 1.5), [0, PI, 0]); k.mirror(s => { k.at(.33, .76, V1 + .04, () => { box(k, .24, .24, .014, { b: 0 }); k.at(0, 0, .05, () => box(k, .22, .03, .1, { b: 0 })) }); k.at(.87, .86, V1 + .08, () => { box(k, .1, .07, .05, { b: .008 }); k.at(0, 0, -.026, () => k.lathe([[0, -.012], [.026, -.01], [.026, 0]], { axis: 'z', m: 'panel', n: 10 })) }) })
  if (steps) k.at(-.66, .96, V1 - .03, () => { for (const x of [.24, -.24]) beam(k, [x, .03, .0], [x, -.66, -.32], .03, .06); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, -.16 - i * .215, -.085 - i * .1, () => box(k, .48, .025, .17, { b: 0 })) }) })
  return id
}
// GMC CCKW-353 with the shop van body ST-6 as a rolling office: USA 0013672. The same nose and closed cab, behind them a tall steel box with round edges, a row of six meshed windows along each side, two doors behind with warnings in white and a ladder.
models['us-gmc-cckw-command'] = {
  family: 'us-gmc-cckw', real: true, paint: { ...US, glow: '#e6bb3c' }, paints: { uk: { main: '#525a38' }, ca: { main: '#525a38' } },
  build(rig) {
    cckwWheels(rig, { end: -5.55 })
    const g = rig.add('body', null, k => real(k, () => k.at(0, 0, FRONT, () => {
      cckwNose(k, { text: ['3A-ORD', '794-15'], hood: (k, id, at) => {
        hoodWords(k, id, at, 'USA 0013672', .088, -.03, { wide: .42 }); const q = at(.001, -.22); put(k, [0, q.p[1] + .008, q.p[2]], [0, q.n[1], q.n[2]], () => ringStar(k, id, .23))
      } })
      put(k, [-.56, 1.29, .46], [0, 0, 1], () => { k.lathe([[.1, -.006], [.1, .004], [0, .005]], { m: 'glow', n: 18 }); bridgeClass(k, '10', .1) })
      closedCab(k, { door: (k, id, at) => put(k, at(-1.3, 1.25), [1, 0, .076], () => painted(k, id, () => whiteStar(k, .205))) }); cckwBelly(k, { low: .17, end: -5.52 }); vanST6(k)
    })))
    rig.main = { ...g, mouth: [[0, 1.2 * M, 1.6 * M]] }; return {}
  },
}
