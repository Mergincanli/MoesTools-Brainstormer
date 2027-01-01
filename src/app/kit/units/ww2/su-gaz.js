// The light vehicles of the Gorky works: the one-and-a-half-ton lorry GAZ-AA, the ambulance GAZ-55 on its longer-sprung frame, the jeep GAZ-67B.
// EVERYTHING HERE IS IN METRES inside real(k, ...): +X is the LEFT side, +Z the front, y = 0 the ground. Parts of the lorries count from their front axle. Colours: main = 4BO green, trim = bare wood and, on the jeep, canvas, panel = red, metal = bright steel.
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { begin } from './armour.js'
import { husk } from './de-kubelwagen.js'
import { dots, lean, rounded } from './de-trucks.js'
import { M, axle, beam, bent, box, brick, dashboard, headlamp, leafSpring, painted, panel, pipe, put, real, roll, seam, steeringWheel, tire } from './rolling.js'
import { dish } from './su-katyusha.js'

export const models = {}
const PI = Math.PI
/** The green 4BO of Soviet vehicles. */
export const GREEN = { main: '#66744f', frame: '#3b4034', trim: '#a98e5e', panel: '#b2382a', metal: '#8f8c7c', rubber: '#363534', glow: '#ffe9b8', accent: '#f3f1e6', ink: '#14150f', glass: '#c3d8d6' }

// ---------------------------------------------------------------- small helpers
export const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 22, ...o }), lz = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const wind = P => P.reduce((n, a, i) => { const c = cross(a, P[(i + 1) % P.length]); return n.map((v, q) => v + c[q]) }, [0, 0, 0]), mid = P => [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length)
/** One flat triangle that looks along n, whichever way its corners run. */
export const tri3 = (k, a, b, c, n) => { const N = unit(cross(sub(b, a), sub(c, a))); if (dot(N, n) > 0) k.tri(a, b, c, N); else k.tri(a, c, b, N.map(v => -v)) }
/** A line for pipe() that stays straight between its bends: it gets a point close to each end of a long part. */
export const taut = (P, d = .02) => P.flatMap((p, i) => { const q = P[i + 1]; if (!q) return [p]; const l = Math.hypot(...sub(q, p)); return l < d * 4 ? [p] : [p, p.map((v, j) => lerp(v, q[j], d / l)), p.map((v, j) => lerp(v, q[j], 1 - d / l))] })
/** Joins a plate and a window in it to one row of corners for panel(). */
export const holed = (P, H) => { const o = mid(P), c = Q => wind(Q.map(p => sub(p, o))), h = dot(c(P), c(H)) > 0 ? [...H].reverse() : H; let I = [Infinity]; P.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(...sub(p, q)); if (d < I[0]) I = [d, i, j] })); return [...P.slice(0, I[1] + 1), ...h.slice(I[2]), ...h.slice(0, I[2] + 1), ...P.slice(I[1])] }
/** Glass you can see through in a hole with the corners P, and its dark seal. */
export function lights(k, P, out, { seal = .009, m = 'frame', deep = .012, full = .3 } = {}) { const n = unit(out); if (seal) pipe(k, taut([...P, P[0]]).map(p => p.map((v, i) => v + n[i] * .002)), seal, m, 4); k.clear(() => panel(k, P.map(p => p.map((v, i) => v - n[i] * deep)), { out, th: .005, m: 'glass' }), { cells: 0, full }) }
/** Takes half a cut [[x, y, z]...] from the edge to the middle and gives the whole one. */
export const twin = h => [...h, ...[...h].reverse().filter(([x]) => Math.abs(x) > 1e-6).map(([x, y, z]) => [-x, y, z])]
/** A part of an oval for the signs below: its middle, its two radii, from the angle a to b (0 = up, clockwise). */
const arcTo = (x, y, rx, ry, a, b, n = Math.max(3, Math.round(Math.abs(b - a) / .6))) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [x + Math.sin(t) * rx, y + Math.cos(t) * ry] }), OVAL = arcTo(1, 2, 1, 2, 0, PI * 2, 12), BOWL = (y, r) => [[0, y + r], [.9, y + r], ...arcTo(.9, y, 1, r, .5, PI - .5, 4), [.9, y - r], [0, y - r]]
/** Signs on a field 2 wide and 4 high, each a list of strokes. */
const SIGNS = { 'Ф': [[[1, 0], [1, 4]], arcTo(1, 2.25, 1.1, 1.05, 0, PI * 2, 10)], 'В': [[[0, 0], [0, 4]], BOWL(3.05, .95), BOWL(1.05, 1.05)], 'У': [[[0, 4], [1, 1.7]], [[2, 4], [.9, .5], [.1, 0]]], 'Я': [[[2, 0], [2, 4]], BOWL(2.9, 1.1).map(([x, y]) => [2 - x, y]), [[.9, 1.8], [0, 0]]], 'Б': [[[1.9, 4], [0, 4], [0, 0]], BOWL(1.15, 1.15)], 'Г': [[[0, 0], [0, 4], [1.9, 4]]], 'А': [[[0, 0], [1, 4], [2, 0]], [[.4, 1.3], [1.6, 1.3]]], 'К': [[[0, 0], [0, 4]], [[2, 4], [.1, 1.9]], [[.7, 2.5], [2, 0]]], 'М': [[[0, 0], [.1, 4], [1, 1.2], [1.9, 4], [2, 0]]], 'Т': [[[0, 4], [2, 4]], [[1, 0], [1, 4]]], 'С': [arcTo(1, 2, 1, 2, 1, -PI - 1, 9)], 'О': [OVAL], 'Р': [[[0, 0], [0, 4]], BOWL(2.9, 1.1)], 'Н': [[[0, 0], [0, 4]], [[2, 0], [2, 4]], [[0, 2], [2, 2]]], 'Е': [[[1.9, 4], [0, 4], [0, 0], [1.9, 0]], [[0, 2.1], [1.6, 2.1]]], 'П': [[[0, 0], [0, 4], [2, 4], [2, 0]]], 'И': [[[0, 4], [0, 0], [2, 4], [2, 0]]], 'З': [[...BOWL(3.05, .95).slice(0, -1).map(([x, y]) => [x + .1, y]), [.9, 2.1]], BOWL(1.05, 1.05).map(([x, y]) => [x + .1, y])], '-': [[[.2, 2], [1.8, 2]]], 0: [OVAL], 1: [[[.1, 3], [1, 4], [1, 0]]], 2: [[...arcTo(1, 2.95, 1, 1.05, -1.3, 2.1, 6), [0, 0], [2, 0]]], 3: [[...arcTo(.95, 2.98, .9, 1.02, -1.2, PI - .1, 7), ...arcTo(.95, 1.02, 1.05, 1.02, .1, PI + 1.2, 7)]], 4: [[[1.5, 0], [1.5, 4], [0, 1.2], [2, 1.2]]], 5: [[[1.8, 4], [.3, 4], [.15, 2.2], ...arcTo(.95, 1.25, 1.05, 1.25, -.2, PI + 1.1, 8)]], 6: [[[1.6, 4], [.5, 2.7], ...arcTo(1, 1.2, 1, 1.2, -1.2, PI * 2 - 1.2, 10)]], 7: [[[0, 4], [2, 4], [.8, 0]]], 8: [arcTo(1, 3, .88, 1, 0, PI * 2, 9), arcTo(1, 1, 1, 1.02, 0, PI * 2, 9)], 9: [[[.4, 0], [1.5, 1.3], ...arcTo(1, 2.8, 1, 1.2, 1.9, 1.9 + PI * 2, 10)]] }
/** The numbers of Soviet vehicles in painted signs, h high, Cyrillic capitals and figures: on a surface with +Z up, read from outside. wide: how wide a sign is for its height. w: how thick the brush. on: the id of the plate below. */
export function soviet(k, text, h, { on, m = 'accent', w = h * .15, wide = .52, gap = .2 } = {}) {
  const q = h * wide / 2, all = [...text], size = c => (c === '1' || c === ' ' ? .62 : c === '-' ? .9 : 1) * h * wide + h * gap, W = all.reduce((a, c) => a + size(c), 0), way = k.m.determinant() < 0 ? -1 : 1; let x = W / 2
  painted(k, on, () => k.one(() => { begin(k, m); for (const c of all) { const x0 = x - size(c) / 2 + q; x -= size(c); for (const l of SIGNS[c] ?? []) { const P = l.map(v => [(x0 - v[0] * q) * way, (v[1] - 2) * h / 4 * (1 - w / h)]); const D = P.slice(1).map((b, j) => { const d = [b[0] - P[j][0], b[1] - P[j][1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l] }), ring = Math.hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < 1e-6, over = (u, v) => (u && v ? Math.min(.5, Math.tan(Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2) / 2) : .5) * w
      D.forEach((d, j) => { const a = P[j], b = P[j + 1], p = over(D[j - 1] ?? (ring ? D.at(-1) : 0), d), q2 = over(d, D[j + 1] ?? (ring ? D[0] : 0)), e = [d[0] * w / 2, d[1] * w / 2]; k.quad(...[[a[0] - d[0] * p - e[1], a[1] - d[1] * p + e[0]], [b[0] + d[0] * q2 - e[1], b[1] + d[1] * q2 + e[0]], [b[0] + d[0] * q2 + e[1], b[1] + d[1] * q2 - e[0]], [a[0] - d[0] * p + e[1], a[1] - d[1] * p - e[0]]].map(([u, z]) => [u, .006, z]), [0, 1, 0]) }) } } }))
}

// ================================================================ the lorry GAZ-AA. All of it counts from the front axle
/** Where the front axle stands, the way back to the rear axle, the size of a tyre 6.50-20. */
export const FA = 1.89, BASE = -3.34, WR = .425, WW = .18
/** The wheel of the one-and-a-half-tonner: a disc with five windows near its rim and five nuts. In front it bulges out; of the twins behind the outer one is hollow. bare: only tyre and rim, for the inner twin. hub: false for a spare wheel. */
export const gazWheel = ({ rear = false, bare = false, hub = true } = {}) => (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .595, n: bare ? 16 : 22 }); lx(k, [[0, -h * .5], [q * .9, -h * .74]], { m: 'frame', n: 16 }); if (bare) return
  lx(k, [[q * .9, rear ? -h * .1 : h * .2], [q * .92, h * .5], [q, h * .6], [q * 1.05, h * .84], [q * .985, h * .9], [q * .94, h * .7], [q * .9, h * .5], [q * .89, rear ? -h * .1 : h * .2]], { hi: [3], n: 24 })
  const nut = (x, R) => k.one(() => ring(5, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[.0165, 0], [.0155, .016], [.009, .02], [.008, .028], [0, .028]], { n: 6, m: 'metal' })), .3))
  if (rear) {
    dish(k, [[q * .9, h * .1], [q * .88, -h * .25], [q * .87, -h * .3, .24], [q * .76, -h * .52, .3], [q * .62, -h * .64, .2], [q * .6, -h * .66], [q * .42, -h * .7], [q * .41, -h * .6], [q * .2, -h * .6]], 5, { from: .3 + PI / 5 }); lx(k, [[0, -h * .95], [q * .9, -h * .95]], { m: 'ink', n: 14 }); if (!hub) { lx(k, [[q * .2, -h * .59], [0, -h * .59]], { m: 'ink', n: 12 }); k.one(() => ring(5, a => k.at(-h * .59, Math.cos(a) * q * .31, Math.sin(a) * q * .31, () => lx(k, [[.014, .002], [0, .002]], { n: 7, m: 'ink' })), .3)); return } nut(-h * .6, q * .31)
    lx(k, [[q * .2, -h * .62], [q * .2, -h * .2], [q * .15, -h * .12], [q * .12, h * .2], [q * .09, h * .26], [0, h * .26]], { n: 12, hi: [1] }); lx(k, [[q * .07, h * .24], [q * .065, h * .42], [0, h * .42]], { n: 6, m: 'metal' })
  } else {
    dish(k, [[q * .9, h * .45], [q * .88, h * .5], [q * .87, h * .52, .24], [q * .76, h * .68, .3], [q * .62, h * .84, .2], [q * .6, h * .86], [q * .44, h * 1.0], [q * .42, h * 1.06], [q * .2, h * 1.08]], 5, { from: .3 + PI / 5 }); lx(k, [[0, -h * .3], [q * .9, -h * .3]], { m: 'ink', n: 14 }); nut(h * 1.06, q * .31)
    lx(k, [[q * .2, h * 1.05], [q * .195, h * 1.3], [q * .15, h * 1.36], [q * .14, h * 1.5], [0, h * 1.52]], { n: 12, hi: [1] }); lx(k, [[q * .085, h * 1.5], [q * .08, h * 1.72], [0, h * 1.74]], { n: 6, m: 'metal' })
  }
})
/** All the lorry stands on: wheels, frame, axles on their springs, shaft. end: where the frame ends. */
export function gazChassis(rig, { end = -4.42 } = {}) {
  roll(rig, [[.7, FA, WR, WW]], gazWheel()); roll(rig, [[.905, FA + BASE, WR, WW]], gazWheel({ rear: true }), { steer: 99 }); roll(rig, [[.695, FA + BASE, WR, WW]], gazWheel({ bare: true }), { steer: 99 })
  rig.add('drive', null, k => real(k, () => k.at(0, 0, FA, () => lean(k, () => {
    k.mirror(() => { bent(k, [[.44, .615], [.3, .66], [-.2, .68], [end, .7]], .36, .43, .14, { m: 'frame' }) }); for (const z of [-.06, -.9, -2.0, -2.9, -3.7, end + .05]) k.at(0, .625, z, () => box(k, .76, .1, .07, { m: 'frame', b: 0 }))
    // in front a beam that dips in the middle hangs on one spring across the car and is held by two rods that meet far behind
    pipe(k, [[-.62, WR, 0], [-.5, .36, 0], [-.3, .34, 0], [.3, .34, 0], [.5, .36, 0], [.62, WR, 0]], .032, 'frame', 7); k.mirror(() => { beam(k, [.44, .36, -.03], [.03, .47, -1.35], .035, .05, { m: 'frame', b: 0 }); k.at(.62, WR, 0, () => k.lathe([[0, -.1], [.035, -.09], [.035, .09], [0, .1]], { n: 8, m: 'frame' })) })
    k.at(0, .46, .0, () => { for (let i = 0; i < 6; i++) { const l = .48 - i * .07, P = Array.from({ length: 7 }, (_, j) => { const t = j / 3 - 1; return [t * l, .11 - t * t * (l / .48) ** 2 * .13 + i * .012] }); for (let j = 0; j < 6; j++) beam(k, [P[j][0], P[j][1], 0], [P[j + 1][0], P[j + 1][1], 0], .05, .01, { m: 'frame', b: 0 }) } }); pipe(k, [[-.56, .4, -.13], [.56, .4, -.13]], .016, 'frame', 6)
    // behind: the tube around the shaft, the axle, long springs that lie along the frame
    k.at(0, WR, BASE, () => axle(k, .7, { r: .055 })); pipe(k, [[0, .5, -1.4], [0, WR, BASE + .2]], .045, 'frame', 8); k.mirror(() => { for (let i = 0; i < 6; i++) bent(k, [[BASE + .02, .5 + i * .013], [BASE + .35, .545 + i * .013], [BASE + .7, .56 + i * .013], [BASE + 1.2 - i * .1, .535 + i * .014]], .45, .51, .011, { m: 'frame' }); k.at(.45, .6, BASE + .72, () => box(k, .13, .12, .14, { m: 'frame', b: .01 })); beam(k, [.3, WR - .04, BASE + .05], [.04, .47, -1.6], .03, .045, { m: 'frame', b: 0 }) })
    k.at(0, .6, -.45, () => box(k, .42, .36, .62, { m: 'frame', b: .05 })); k.at(0, .56, -1.1, () => box(k, .3, .28, .5, { m: 'frame', b: .05 })); pipe(k, [[-.2, .62, -.5], [-.28, .45, -.9], [-.3, .42, -1.5]], .024, 'frame', 7); k.at(-.3, .42, -1.9, () => lz(k, [[0, -.36], [.062, -.34], [.062, .34], [0, .36]], { m: 'frame' })); pipe(k, [[-.3, .42, -2.24], [-.32, .44, -2.7], [-.34, .4, -3.1]], .02, 'frame', 7)
  }))))
}
/** The line of its bonnet: [z, half width, joint at the side, bead above it, height of the middle]. */
const HOOD = [[-.03, .27, 1.165, 1.235, 1.378], [-.3, .342, 1.184, 1.254, 1.393], [-.56, .411, 1.202, 1.272, 1.407], [-.826, .481, 1.22, 1.29, 1.42]]
const hoodW = z => lerp(.27, .481, (-.03 - z) / .796), arch = (w, y, top, n = 7) => Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * PI / 2; return [w * Math.cos(a) ** .82, y + (top - y) * Math.sin(a) ** .9] })
/** The fender from its tip to the step: [z at the outer edge, y there, height of the crown, x and y of its inner edge, how far the inner side lies behind the outer one]. */
const WING = [[.425, .845, .86, .42, .6, .12, .868], [.41, .862, .9, .405, .6, .12, .878], [.36, .89, .952, .39, .61, .1, .89], [.27, .92, 1.005, .375, .63, .05], [.16, .94, 1.042, .355, .67, 0], [.05, .955, 1.066, .345, .7, 0], [-.1, .948, 1.072, .36, .72, 0], [-.24, .915, 1.045, .395, .72, 0], [-.38, .85, .98, .43, .71, 0], [-.5, .772, .905, .46, .7, 0], [-.62, .68, .795, .485, .68, 0], [-.74, .59, .685, .51, .64, 0], [-.86, .525, .59, .53, .57, 0], [-.98, .487, .522, .55, .515, 0], [-1.1, .478, .497, .56, .497, 0]]
/** Everything in front of the cab of a GAZ-AA: shell and radiator, bonnet, cowl, curved fenders with the steps, lamps, horn, bumper. plate: fn(k) on the plate of the bumper. step: where the steps end. apron: a sheet closes the gap between grille and bumper. */
export function gazNose(k, { plate, step = -1.93, apron = false } = {}) {
  // the shell: a flat frame around the grille, its top an arch, its sides running back to the bonnet
  const G = (w, y0, c, top, z) => twin([[w, y0], [w, (y0 + c) / 2], [w, c], ...[[.985, .36], [.9, .6], [.7, .76], [.4, .9], [0, 1.04]].map(([a, b]) => [w * a, lerp(c, top, b)])]).map(([x, y]) => [x, y, z])
  husk(k, [G(.223, .7, 1.262, 1.285, .06), G(.226, .697, 1.262, 1.29, .088), G(.246, .68, 1.27, 1.372, .1), G(.262, .672, 1.262, 1.39, .088), G(.27, .67, 1.25, 1.394, .05), G(.27, .67, 1.245, 1.39, -.03)], { mid: [0, .9, 0], crease: .8 }); const shell = k.piece
  panel(k, G(.226, .7, 1.262, 1.287, .066), { out: [0, 0, 1], th: .01, m: 'ink', inner: null }); k.one(() => { for (let i = 1; i < 17; i++) { const x = lerp(-.223, .223, i / 17); k.at(x, .99, .07, () => brick(k, .0055, .58, .006, { m: 'frame', low: false })) } for (let i = 1; i < 26; i++) k.at(0, lerp(.71, 1.275, i / 26), .073, () => brick(k, .44, .0045, .006, { m: 'frame', low: false })) })
  // the apron below it with the bracket for the crank, the cap of the radiator
  panel(k, [[.262, .69, .088], [.262, .655, .088], [.17, .625, .09], [.07, .59, .09], [-.07, .59, .09], [-.17, .625, .09], [-.262, .655, .088], [-.262, .69, .088]], { out: [0, 0, 1], th: .012 }); k.at(0, .65, .1, () => { box(k, .09, .085, .02, { b: .006 }); lz(k, [[.03, .0], [.03, .028], [.016, .028], [.016, 0]], { m: 'metal' }) }); k.at(0, 1.392, .03, () => k.lathe([[.036, 0], [.036, .012], [.05, .016], [.05, .032], [.03, .042], [0, .043]], { n: 12, hi: [3] }))
  if (apron) { husk(k, [[.1, .69, .7], [.2, .67, .672], [.31, .628, .625], [.35, .6, .585], [.352, .575, .555]].map(([z, y, c]) => twin([[.44, y - .01], [.4, y], [.2, lerp(y, c, .6)], [0, c]]).map(([x, h]) => [x, h, z - Math.abs(x) * .08])), { mid: [0, .5, .1], th: .01, inner: 'frame' }); k.mirror(() => { for (const [x, z] of [[.3, .2], [.37, .28]]) k.at(x, .645, z, () => k.lathe([[.014, 0], [.014, .012], [0, .014]], { n: 6, m: 'metal' })) }) }
  // the bonnet: a lid on each side, hinged in the middle, and below it the side with its louvres
  husk(k, HOOD.map(([z, w, s, b, t]) => twin([[w, .69], [w, s], [w, b - .006], ...arch(w - .002, b, t)]).map(([x, y]) => [x, y, z])), { mid: [0, .8], crease: .6 }); const hood = k.piece
  beam(k, [0, 1.381, -.04], [0, 1.423, -.82], .018, .009, { b: 0 }); for (const z of [-.16, -.68]) k.at(0, lerp(1.378, 1.42, (-z - .03) / .796) + .006, z, () => brick(k, .05, .008, .07))
  k.mirror(() => {
    const at = (z, y, d = 0) => [hoodW(z) + d, y, z], n = [1, 0, .265], sy = z => lerp(1.165, 1.22, (-.03 - z) / .796); beam(k, at(-.035, sy(-.035) + .07, .003), at(-.82, sy(-.82) + .07, .003), .012, .014, { b: 0 }); seam(k, at(-.035, sy(-.035), .001), at(-.82, sy(-.82), .001), n, .009); seam(k, at(-.8265, .7), at(-.8265, 1.285), [1, 0, 0], .01)
    k.one(() => { for (let i = 0; i < 22; i++) { const z = lerp(-.165, -.735, i / 21), y = 1.118 + (-z - .165) * .05; beam(k, at(z, .84, .003), at(z, y, .003), .013, .014, { up: n, b: 0 }); k.at(...at(z + .01, .98, .0015), () => brick(k, .002, .275, .008, { m: 'ink' })) } })
    pipe(k, [at(-.12, 1.1, .002), at(-.135, 1.142, .002), at(-.17, 1.148, .002), at(-.72, 1.178, .002), at(-.765, 1.17, .002), at(-.778, 1.13, .002)], .006, 'main', 4); for (const z of [-.13, -.77]) put(k, at(z, .92, .003), n, () => box(k, .022, .014, .05, { m: 'metal', b: .003 }))
    // the fender, pressed in one piece: it rises from the frame to its crown and bends down to its outer edge
    husk(k, WING.map(([z, e, c, x, y, b, o = .9]) => [[x, y], [lerp(x, .58, .28), lerp(y, c, .45)], [lerp(x, .6, .7), lerp(y, c, .82)], [.655, c - .012], [.72, c], [.79, lerp(c, e, .12)], [o - .05, lerp(c, e, .4)], [o - .015, lerp(c, e, .75)], [o, e], [o, e - .018]].map(([u, v]) => [u, v, z - b * Math.max(0, (.72 - u) / .32) ** 1.4])), { mid: [.62, .55, -.1], th: .01, inner: 'frame', crease: .9 })
    // the step with its ribs of rubber, the apron between it and the frame
    bent(k, [[-1.09, .498], [step + .02, .498], [step, .485], [step, .46]], .585, .9, .02); beam(k, [.9, .486, -1.08], [.9, .486, step], .012, .03, { b: 0 }); k.one(() => { for (let i = 0; i < 9; i++) k.at(.645 + i * .028, .5, (step - 1.13) / 2, () => brick(k, .014, .006, -1.2 - step, { m: 'frame', low: false })) })
    panel(k, [[.46, .7, -.62], [.57, .7, -1.18], [.635, .705, step], [.6, .5, step], [.57, .5, -1.05], [.5, .6, -.68]], { out: [1, -.1, 0], th: .01, m: 'frame' }); for (const z of [-1.25, step + .15]) beam(k, [.4, .58, z], [.8, .47, z], .05, .02, { m: 'frame', b: 0 })
    // the lamps on the bar that runs from fender to fender
    k.at(.396, 1.143, .17, () => { headlamp(k, .094, { rim: 'main' }); k.at(0, -.1, .0, () => k.lathe([[.014, -.02], [.014, .03], [0, .03]], { n: 8 })) })
    // the bumper: two flat bars, clamped together
    for (const y of [.558, .626]) bumper(k, y); k.at(.77, .592, bowZ(.77) + .004, () => box(k, .045, .15, .026, { m: 'frame', b: .005 })); k.at(.4, .592, bowZ(.4) + .004, () => box(k, .05, .15, .026, { m: 'frame', b: .005 })); pipe(k, [[.4, .6, bowZ(.4) - .01], [.41, .6, .5], [.395, .61, .36]], .02, 'frame', 6); pipe(k, [[.395, .6, .42], [.395, .58, .5], [.395, .62, .53], [.395, .66, .5]], .016, 'frame', 6)
  })
  const bar = [[-.6, 1.05, .1], [-.52, 1.03, .14], [-.396, 1.035, .175], [-.24, 1.075, .2], [0, 1.095, .21]]; pipe(k, [...bar, ...bar.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])], .0125, 'frame', 7)
  k.at(.37, .955, .2, () => { beam(k, [.03, .08, -.02], [0, .0, -.02], .02, .03, { m: 'frame' }); lz(k, [[0, -.1], [.045, -.095], [.06, -.06], [.06, -.03], [.03, .0], [.03, .08], [.045, .13], [.047, .13], [.02, .08]], { m: 'frame', n: 14, hi: [6] }) })
  if (plate) k.at(0, .595, bowZ(0) + .014, () => put(k, [0, 0, 0], [0, 0, 1], () => plate(k)))
  // the cowl, which is also the tank for the petrol: from the bonnet to the screen and the doors
  const C = [[-.828, .482, 1.29, 1.42], [-.93, .512, 1.292, 1.43], [-1.02, .54, 1.3, 1.44], [-1.088, .562, 1.31, 1.45]]; husk(k, C.map(([z, w, b, t]) => twin(arch(w, b, t, 8)).map(([x, y]) => [x, y, z - Math.abs(x) * .05])), { mid: [0, 1], crease: .7 })
  k.mirror(() => { husk(k, [-.828, -.95, -1.07, -1.178].map(z => { const w = lerp(.483, .574, (-.828 - z) / .35); return [[w - .012, .7], [w, .76], [w, 1.2], [w + .002, 1.29], [w - .004, 1.305], [w - .05, 1.31]].map(([x, y]) => [x, y, z]) }), { mid: [0, 1], crease: .7 }); beam(k, [.487, 1.292, -.83], [.578, 1.292, -1.178], .011, .016, { b: 0 }) }); k.at(0, 1.446, -1.0, () => k.lathe([[.045, 0], [.045, .01], [.034, .014], [.034, .03], [0, .032]], { n: 12, hi: [3] }))
  return { shell, hood }
}
const bowZ = x => .655 - .115 * (x / .823) ** 2
/** Half of one of its flat bars. */
const bumper = (k, y) => { for (let i = 0; i < 5; i++) { const a = i * .823 / 5, b = (i + 1) * .823 / 5; beam(k, [a, y, bowZ(a)], [b, y, bowZ(b)], .01, .056, { m: 'frame', b: 0 }) } }
/** How far out the side of its steel cab stands at a height y and a place z. */
const cabX = (y, z) => { const t = Math.max(0, Math.min(1, (-1.18 - z) / .76)), f = y < 1.29 ? lerp(.566, .578, (y - .7) / .59) : .578 + (y - 1.29) * .012, b = y < .95 ? lerp(.645, .69, (y - .7) / .25) : y < 1.29 ? lerp(.69, .7, (y - .95) / .34) : lerp(.7, .662, (y - 1.29) / .54); return lerp(f, b, t) }
/** The screen of its cab: one pane in a frame that follows the cowl below; the wiper hangs from above. */
function gazScreen(k) {
  // the screen: its frame follows the cowl below; one pane; the wiper hangs from above
  const fz = y => -1.094 - (y - 1.4) * .045, A = (w, y, t) => Array.from({ length: 9 }, (_, i) => { const x = lerp(-w, w, i / 8); return [x, lerp(t, y, (x / w) ** 2)] }), P3 = L => L.map(([x, y]) => [x, y, fz(y)])
  const H = P3([...A(.525, 1.408, 1.487), [.525, 1.79], [-.525, 1.79]]); panel(k, holed(P3([...A(.566, 1.33, 1.44), [.57, 1.85], [-.57, 1.85]]), H), { out: [0, .04, 1], th: .03, inner: 'frame' }); lights(k, H, [0, .04, 1]); pipe(k, [[.06, 1.79, fz(1.79) + .012], [.06, 1.765, fz(1.77) + .03], [.19, 1.565, fz(1.56) + .018]], .005, 'ink', 4); beam(k, [.11, 1.69, fz(1.69) + .012], [.23, 1.5, fz(1.5) + .012], .006, .014, { m: 'ink', b: 0 })
}
/** What is in front inside: floor, board, bench, wheel, levers. */
function gazSeats(k) {
  // inside: floor, board, the bench, the wheel on the left, two levers
  k.at(0, .74, -1.5, () => box(k, 1.08, .03, .86, { m: 'frame', b: 0 })); k.at(0, 1.35, -1.13, () => dashboard(k, 1.1, .13, { dials: 3, at: 0, m: 'frame' })); k.at(.29, 1.37, -1.4, () => steeringWheel(k, .205, { tilt: .72, column: .62, spokes: 4 })); k.at(0, 1.02, -1.71, () => box(k, 1.18, .15, .42, { m: 'ink', b: .04 })); k.at(0, .85, -1.71, () => box(k, 1.15, .2, .4, { m: 'frame', b: 0 })); k.at(0, 1.26, -1.93, () => box(k, 1.18, .4, .1, { m: 'ink', b: .03 }), [-.1, 0, 0]); pipe(k, [[0, .78, -1.3], [.01, 1.14, -1.42]], .01, 'metal', 5); k.at(.01, 1.15, -1.422, () => k.lathe([[0, -.02], [.02, 0], [0, .02]], { n: 8, m: 'ink' })); pipe(k, [[-.06, .78, -1.28], [-.06, 1.08, -1.34]], .009, 'metal', 5)
}
/** The round mirror on the upper hinge of the left door; mirror it for the right one. */
const gazMirror = k => { pipe(k, [[.6, 1.7, -1.17], [.66, 1.71, -1.17], [.8, 1.7, -1.18]], .01, 'main', 5); put(k, [.835, 1.7, -1.175], [-.28, 0, -1], () => { k.lathe([[0, -.026], [.045, -.022], [.074, -.006], [.076, .004], [.07, .007]], { n: 16, soft: true }); k.lathe([[.07, .005], [0, .006]], { m: 'glass', n: 16 }) }) }
/** The steel cab of 1934: two doors with their windows, one pane in front, a deep visor, a roof that rises to the back. Glass you can see through; inside a bench, the wheel, the levers. sign(k, side): paint on a door. */
export function gazCab(k, { sign, mirror = true } = {}) {
  const at = (z, y, d = 0) => [cabX(y, z) + d, y, z], DF = -1.182, DR = -1.945, BK = -2.03, top = 1.836
  k.mirror(s => {
    const W = rounded([[-1.235, 1.412], [-1.235, 1.805], [-1.885, 1.805], [-1.885, 1.412]], .04, 3), O = [[DF, .725], [DF, 1.29], [DF, top], [-1.56, top], [DR, top], [DR, 1.29], [DR, .95], [DR, .76], [DR, .725]]
    const id = panel(k, holed(O.map(p => at(...p)), W.map(p => at(...p))), { out: [1, 0, 0], th: .03, inner: 'frame' }).id; lights(k, W.map(p => at(...p)), [1, 0, 0]); sign?.(k, s, id, at)
    const S = rounded([[-1.212, 1.375], [-1.212, 1.83], [-1.912, 1.83], [-1.912, 1.375]], .05, 3); pipe(k, taut([...S, S[0]].map(p => at(...p, .001))), .0075, 'main', 4)
    for (const [a, b] of [[DF + .002, .722], [DF + .002, 1.29], [DF + .002, top], [DR, top], [DR, 1.29], [DR, .95], [DR, .76], [DR, .722], [DF + .002, .722]].map((p, i, L) => [p, L[i + 1]]).filter(q => q[1])) seam(k, at(...a, .001), at(...b, .001), [1, 0, 0], .01)
    // two beads at the belt, hinges in front, the handle behind
    for (const y of [1.292, 1.335]) beam(k, at(DF, y, .003), at(DR, y, .003), .011, .014, { b: 0 }); for (const y of [.84, 1.215, 1.7]) k.at(...at(DF + .006, y, .012), () => k.lathe([[0, -.045], [.014, -.042], [.014, .042], [0, .045]], { n: 8 })); k.at(...at(-1.88, 1.314, .014), () => k.rod(.012, .03, { axis: 'x', n: 8, m: 'metal' })); beam(k, at(-1.885, 1.314, .042), at(-1.775, 1.314, .04), .014, .02, { m: 'metal', b: .004 })
    // behind the door the side runs round into the back; in front the post of the screen; below the sill
    const K = [[0, DR], [.004, -1.965], [.02, -1.995], [.05, -2.017], [.1, BK]]; husk(k, [.7, .76, .95, 1.29, 1.6, 1.836].map(y => K.map(([d, z], i) => [cabX(y, DR) - d, y, z + Math.max(0, .9 - y) * .045 * i])), { mid: [0, 1.2, -1.5], th: .014, inner: 'frame', crease: .9 })
    beam(k, [.566, 1.3, -1.125], [.57, top, -1.14], .03, .075, { up: [0, 0, 1], b: .006 }); beam(k, at(-1.19, .708, -.01), at(-1.95, .708, -.012), .03, .03, { b: 0 }); beam(k, at(-1.27, 1.315, .006), at(-1.95, 1.315, .004), .004, .03, { b: 0 })
  })
  // the wall behind with its window
  const V = rounded([[.3, 1.47], [.3, 1.745], [-.3, 1.745], [-.3, 1.47]], .05, 3).map(([x, y]) => [x, y, BK]); panel(k, holed(twin([[.546, .7, BK + .03], [.57, .76, BK + .02], [.59, .95, BK], [.6, 1.29, BK], [.563, 1.84, BK]]), V), { out: [0, 0, -1], th: .014, inner: 'frame' }); lights(k, V, [0, 0, -1])
  gazScreen(k)
  // the roof with its visor, one sheet: low in front, highest just before the back
  const R = [[-.938, .578, 1.792, 1.822, .2], [-.95, .582, 1.798, 1.842, .2], [-1.0, .588, 1.812, 1.888, .2], [-1.06, .59, 1.826, 1.906, .18], [-1.14, .592, 1.832, 1.912, .15], [-1.36, .606, 1.836, 1.922, .13], [-1.65, .632, 1.838, 1.945, .12], [-1.88, .653, 1.838, 1.965, .12], [-1.96, .655, 1.836, 1.962, .12], [-2.01, .645, 1.832, 1.938, .13], [-2.036, .62, 1.828, 1.895, .14], [-2.045, .59, 1.826, 1.836, .16]]
  husk(k, R.map(([z, w, e, t, r]) => twin([[w - .004, e - .012], [w, e + .004], [w - r * .12, lerp(e, t, .34)], [w - r * .4, lerp(e, t, .62)], [w - r, lerp(e, t, .82)], [w * .5, lerp(e, t, .96)], [0, t]]).map(([x, y]) => [x, y, z])), { mid: [0, 1.5], th: .012, inner: 'frame', crease: .75 })
  k.mirror(() => { pipe(k, [[.592, 1.836, -1.15], ...[-1.36, -1.65, -1.95].map(z => [lerp(.608, .66, (-1.36 - z) / .59), 1.842, z])], .009, 'main', 5); seam(k, [.602, 1.85, -1.155], [.575, 1.885, -1.155], [.8, .5, 0], .008) })
  gazSeats(k); if (mirror) gazMirror(k)
}
/** The wooden bed with its four boards to a side, which fold down on iron straps with eyes, and the screw latches at its corners. z0, z1: front and back. */
export function gazBed(k, z0 = -2.055, z1 = -4.5, { w = 1.003, foot = .97, top = 1.524, straps = [-2.21, -3.02, -3.73, -4.455] } = {}) {
  const h = top - foot, l = z0 - z1, c = (z0 + z1) / 2, B = 4, th = .034; k.at(0, foot + .012, c, () => box(k, w * 2 - .03, .05, l - .02, { b: .006 })); k.one(() => { for (let i = 0; i < 11; i++) k.at((i - 5) * (w * 2 - .1) / 11, foot + .04, c, () => brick(k, (w * 2 - .1) / 11 - .01, .012, l - .08, { m: 'trim', low: false })) })
  const wall = len => { for (let i = 0; i < B; i++) k.at(0, foot + (i + .5) * h / B, 0, () => box(k, th, h / B - .007, len, { b: .005 })) }, strap = (x, y0, y1) => { k.at(x, (y0 + y1) / 2, 0, () => brick(k, .012, y1 - y0, .042)); k.one(() => { for (let i = 0; i < 5; i++) k.at(x + Math.sign(x) * .005, lerp(y0 + .05, y1 - .03, i / 4), 0, () => k.lathe([[.011, 0], [0, .008]], { axis: 'x', n: 6 })) }); k.at(x, y0 - .012, 0, () => lz(k, [[0, -.05], [.021, -.046], [.021, .046], [0, .05]], { n: 8 })) }
  for (const s of [1, -1]) k.mirror(t => { if (t !== s) return; k.at(w - th / 2, 0, c, () => wall(l)); for (const z of straps) k.at(w, 0, z, () => strap(.006, foot, top + .004)) })
  for (const s of [1, -1]) k.at(0, 0, s > 0 ? z0 - th / 2 : z1 + th / 2, () => k.at(0, 0, 0, () => wall(w * 2 - th * 2 - .004), [0, PI / 2, 0]))
  // uprights on the front wall, straps with long hooks on the tail board
  k.one(() => { for (const x of [-.62, 0, .62]) k.at(x, (foot + top) / 2, z0 - th - .012, () => brick(k, .07, h, .024)) }); for (const x of [-.8, 0, .8]) k.at(x, 0, z1, () => k.at(0, 0, 0, () => strap(.006, foot, top + .004), [0, PI / 2, 0]))
  // the latches: a threaded bolt with a bent handle in two lugs, one at each corner
  k.mirror(() => { for (const [z, d] of [[z0, 1], [z1, -1]]) { const y = top - .075, e = z - d * .02; k.at(w + .016, y, z - d * .1, () => box(k, .022, .05, .075, { m: 'frame', b: .004 })); k.at(w + .016, y, z - d * .1, () => box(k, .02, .1, .02, { m: 'frame', b: .004 })); pipe(k, [[w + .032, y, z - d * .15], [w + .032, y, z + d * .04]], .0125, 'frame', 6); pipe(k, [[w + .032, y, z + d * .035], [w + .03, y - .02, z + d * .06], [w + .02, y - .13, z + d * .05], [w + .025, y - .17, z + d * .06]], .009, 'frame', 5); k.at(w - .05, y, z + d * .012, () => box(k, .1, .045, .02, { m: 'frame', b: .003 })); k.at(w + .004, y, e, () => box(k, .03, .035, .03, { m: 'frame', b: .003 })) } })
  // what it lies on: five beams across over two along the frame
  for (const z of [z0 - .09, -2.55, -2.92, -3.37, -3.88, z1 + .1]) k.at(0, foot - .05, z, () => box(k, w * 2 - .05, .075, .07, { b: .006 })); k.mirror(() => k.at(.395, foot - .175, c, () => box(k, .07, .18, l - .06, { b: .006 })))
}
// GAZ-AA of the Gorky works with the steel cab, number ФВ-08-13, as it stood on a road on the Karelian front in the summer of 1941: a little Ford-like nose with two lamps on a bar, round fenders that sweep down to the steps, a deep visor over one pane, a low bed of four boards, twin wheels behind.
models['su-gaz-aa-truck'] = {
  family: 'su-gaz-aa', real: true, paint: GREEN,
  build(rig) {
    gazChassis(rig)
    const g = rig.add('body', null, k => lean(k, () => real(k, () => k.at(0, 0, FA, () => {
      gazNose(k, { plate: k => { box(k, .33, .012, .1, { m: 'ink', b: .003 }); k.at(0, .006, 0, () => soviet(k, 'ФВ-08-13', .06, { on: k.piece, wide: .46 })) } })
      gazCab(k, { sign: (k, s, id, at) => put(k, at(-1.45, 1.175, .002), [1, 0, .15], () => k.at(0, 0, 0, () => soviet(k, 'ФВ-08-13', .105, { on: id, wide: .45 })), [0, 1, 0]) })
      gazBed(k)
      // on its tail the lamp with the hook beside it, the spare wheel below
      k.at(.56, .8, -4.34, () => { beam(k, [0, .08, .1], [0, 0, .02], .03, .03, { m: 'frame' }); lz(k, [[0, .05], [.045, .045], [.045, -.03], [.04, -.035], [0, -.035]], { m: 'frame' }); lz(k, [[.036, -.034], [0, -.042]], { m: 'panel', n: 12 }) }); pipe(k, [[0, .63, -4.44], [0, .62, -4.54], [0, .665, -4.59], [0, .71, -4.56]], .018, 'frame', 7)
    }))))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 1.6 * M, 2.4 * M]] }
    return {}
  },
}

// ================================================================ the ambulance GAZ-55
/** Half the width of its body at the belt, how far it tucks in below, where the joint of the roof runs, from front to back. */
const BODY = [[-1.18, .58, .012, 1.925], [-1.5, .69, .05, 1.95], [-1.83, .785, .08, 1.965], [-2.14, .825, .07, 1.985], [-2.91, .862, .045, 2.0], [-3.63, .885, .022, 2.0], [-4.3, .897, .006, 1.995], [-4.44, .893, 0, 1.992]], ROOF = [[-1.16, .602, 1.925, 2.028], [-1.3, .635, 1.938, 2.055], [-1.5, .69, 1.95, 2.09], [-1.83, .785, 1.965, 2.14], [-2.14, .825, 1.985, 2.17], [-2.91, .862, 2.0, 2.2], [-3.63, .885, 2.0, 2.2], [-4.1, .895, 1.997, 2.18], [-4.32, .897, 1.995, 2.14], [-4.43, .895, 1.992, 2.085], [-4.49, .88, 1.985, 2.03], [-4.505, .86, 1.975, 1.99]]
const bodyAt = z => { for (let i = 0; i + 1 < BODY.length; i++) if (z >= BODY[i + 1][0]) { const t = Math.max(0, Math.min(1, (BODY[i][0] - z) / (BODY[i][0] - BODY[i + 1][0]))); return BODY[i].map((v, j) => lerp(v, BODY[i + 1][j], t)) } return BODY.at(-1) }, bodyX = (y, z) => { const [, w, d] = bodyAt(z); return y > 1.25 ? w : w - d * ((1.25 - y) / .5) ** 1.8 }
/** A red cross on a white field, flat as paint: r is the size of the field, the place looks along +Y. */
export function redCross(k, r, on) { painted(k, on, () => k.one(() => { begin(k, 'accent'); for (let i = 0; i < 24; i++) { const p = j => [Math.sin(j / 12 * PI) * r, .005, Math.cos(j / 12 * PI) * r]; k.tri([0, .005, 0], p(i), p(i + 1), [0, 1, 0]) } begin(k, 'panel'); const a = r * .7, b = r * .19, q = (x, z) => k.quad([-x, .008, z], [x, .008, z], [x, .008, -z], [-x, .008, -z], [0, 1, 0]); q(b, a); k.quad([b, .008, b], [a, .008, b], [a, .008, -b], [b, .008, -b], [0, 1, 0]); k.quad([-a, .008, b], [-b, .008, b], [-b, .008, -b], [-a, .008, -b], [0, 1, 0]) })) }
/** The body of the ambulance from the screen to its two doors behind. */
function ambulance(k) {
  const at = (z, y, d = 0) => [bodyX(y, z) + d, y, z], DF = -1.182, DR = -1.83, E = -4.505; gazScreen(k); gazSeats(k)
  k.mirror(() => {
    // the door
    const W = rounded([[-1.235, 1.425], [-1.235, 1.797], [-1.772, 1.797], [-1.772, 1.425]], .04, 3), dx = (z, y, d = 0) => { const t = (DF - z) / (DF - DR), a = at(DF, y)[0], b = at(DR, y)[0]; return [lerp(a, b, t) + d, y, z] }, N = [1, 0, .32]
    panel(k, holed([[DF, .735], [DF, 1.25], [DF, 1.855], [DR, 1.855], [DR, 1.25], [DR, .95], [DR, .8], [DR, .735]].map(p => dx(...p)), W.map(p => dx(...p))), { out: N, th: .03, inner: 'frame' }); lights(k, W.map(p => dx(...p)), N)
    for (const [a, b] of [[[DF, .735], [DF, 1.855]], [[DR, 1.855], [DR, 1.25]], [[DR, 1.25], [DR, .95]], [[DR, .95], [DR, .735]], [[DR, .735], [DF, .735]]]) seam(k, dx(...a, .001), dx(...b, .001), N, .01); const S = rounded([[-1.21, 1.385], [-1.21, 1.825], [-1.8, 1.825], [-1.8, 1.385]], .05, 3); pipe(k, taut([...S, S[0]].map(p => dx(...p, .001))), .0075, 'main', 4)
    for (const y of [.84, 1.215, 1.7]) k.at(...dx(DF + .006, y, .012), () => k.lathe([[0, -.045], [.014, -.042], [.014, .042], [0, .045]], { n: 8 })); for (const y of [1.292, 1.335]) beam(k, dx(DF, y, .003), dx(DR, y, .003), .011, .014, { b: 0 }); beam(k, dx(DF + .01, 1.866, .006), dx(DR - .02, 1.866, .006), .02, .014, { b: 0 })
    k.at(...dx(-1.79, 1.314, .014), () => k.rod(.012, .03, { axis: 'x', n: 8, m: 'metal' })); beam(k, dx(-1.8, 1.314, .044), dx(-1.7, 1.314, .044), .014, .02, { m: 'metal', b: .004 }); gazMirror(k); beam(k, [.566, 1.3, -1.125], [.57, 1.9, -1.14], .03, .075, { up: [0, 0, 1], b: .006 })
    // the wall: below the belt one sheet with the strip over the door, above it pressed panels on both sides of the window
    const low = [.735, .8, .95, 1.1, 1.25, 1.3], Z = [DR, -2.14, -2.91, -3.63, -4.3, -4.44]; husk(k, Z.map(z => low.map(y => at(z, y))), { mid: [0, 1, -3], th: .014, inner: 'frame' }); husk(k, [-1.15, -1.5, DR].map(z => [1.855, 1.9, bodyAt(z)[3] + .004].map(y => dx(Math.min(z, DF + .03), y, 0))), { mid: [0, 1.5, -1.5], th: .014, inner: 'frame' })
    const up = (a, b) => [a, b].map(z => [1.3, 1.5, 1.8, bodyAt(z)[3] + .004].map(y => at(z, y))); husk(k, up(DR, -2.14), { mid: [0, 1.5, -2], th: .014, inner: 'frame' }); const wall = k.piece; husk(k, up(-2.14, -2.91), { mid: [0, 1.5, -2.5], th: .014, inner: 'frame' }); husk(k, up(-3.63, -4.3).concat(up(-4.44, -4.44).slice(1)), { mid: [0, 1.5, -4], th: .014, inner: 'frame' })
    const V = rounded([[-2.965, 1.44], [-2.965, 1.79], [-3.585, 1.79], [-3.585, 1.44]], .02, 2).map(p => at(...p)); panel(k, holed([[-2.91, 1.3], [-2.91, 2.004], [-3.63, 2.004], [-3.63, 1.3]].map(p => at(...p)), V), { out: [1, 0, 0], th: .02, inner: 'frame' }); lights(k, V, [1, 0, 0], { seal: .008 })
    for (const z of [-2.918, -3.62]) beam(k, at(z, 1.425, .005), at(z, 1.81, .005), .045, .014, { up: [1, 0, 0], b: .004 }); for (const [a, b] of [[-2.16, -2.875], [-3.67, -4.33]]) { const P = [[a, 1.42], [a, 1.805], [b, 1.805], [b, 1.42]]; P.forEach((p, i) => seam(k, at(...p, .001), at(...P[(i + 1) % 4], .001), [1, 0, 0], .012)); beam(k, at(a, 1.812, .003), at(b, 1.812, .003), .01, .01, { b: 0 }); beam(k, at(a, 1.413, .003), at(b, 1.413, .003), .01, .01, { b: 0 }) }
    for (const [a, b] of [[1.292, 1.31], [1.335, 1.36]]) for (let i = 0; i + 1 < Z.length; i++) beam(k, at(Z[i], lerp(a, b, i / 4), .003), at(Z[i + 1], lerp(a, b, (i + 1) / 4), .003), .011, .014, { b: 0 }); beam(k, at(DR, .735, -.006), at(-2.8, .735, -.006), .03, .03, { b: 0 })
    put(k, at(-1.975, 1.62, .002), [1, 0, .128], () => redCross(k, .145, wall), [0, 1, 0])
    // the corner to the back and the frame of the doors there
    husk(k, [.78, 1.3, 1.985].map(y => [[.893, -4.44], [.891, -4.475], [.878, -4.497], [.855, E], [.83, E]].map(([x, z]) => [x, y, z])), { mid: [0, 1.2, -3], th: .014, inner: 'frame' }); husk(k, [[-4.44, 0], [-4.3, 0]].map(([z]) => [[.893, .735, z], [.893, .8, z]]), { mid: [0, .8, -3] })
    panel(k, [[.826, .84, E - .004], [.826, 1.955, E - .004], [.006, 1.955, E - .004], [.006, .84, E - .004]], { out: [0, 0, -1], th: .03, inner: 'frame' }); for (const y of [.97, 1.4, 1.83]) k.at(.838, y, E - .012, () => k.lathe([[0, -.05], [.015, -.046], [.015, .046], [0, .05]], { n: 8 }))
    // the box for tools on the frame, the round fender behind
    k.at(.825, .598, -2.3, () => { box(k, .25, .185, .9, { b: .008 }); k.at(0, .1, 0, () => box(k, .265, .018, .915, { b: .005 })); k.at(.13, .045, .0, () => { box(k, .012, .09, .03, { m: 'metal', b: .003 }); k.at(.012, -.02, 0, () => k.rod(.014, .012, { axis: 'x', m: 'metal', n: 8 })) }); pipe(k, [[.02, .108, .2], [.02, .135, .19], [.02, .135, .11], [.02, .108, .1]], .006, 'metal', 5) })
    const A = [[-.0, -.1], ...Array.from({ length: 13 }, (_, i) => [i / 12 * 1.03, 0])].map(([t, d]) => { const a = -PI / 2 + t * PI; return [-3.355 - Math.sin(a) * .527, .5 + Math.cos(a) * .527 + d, a] }); husk(k, A.map(([z, y, a]) => { const r = d => [y - Math.cos(a) * d, z + Math.sin(a) * d]; return [[.84, 0], [.95, 0], [.985, .012], [1.0, .04], [1.0, .075]].map(([x, d]) => [x, ...r(d)]) }), { mid: [.9, .5, -3.355], th: .01, inner: 'frame', crease: .9 })
    panel(k, [[.84, .4, -2.828], [1.0, .4, -2.828], [1.0, .4, -2.9], [.84, .4, -2.9]], { out: [0, -1, 0], th: .006 })
    // the spare wheel in the well of the front fender
    k.at(.69, 1.035, -.81, () => gazWheel({ rear: true, hub: false })(k, WR, WW), [0, -.1, 0]); beam(k, [.5, 1.06, -.81], [.7, 1.04, -.81], .03, .03, { m: 'frame', b: 0 }); k.at(.665, 1.035, -.812, () => k.rod(.03, .03, { axis: 'x', m: 'metal', n: 6 }))
  })
  // the front over the screen, the roof with its three vents, the lip and the sill at the back
  husk(k, ROOF.map(([z, w, e, t]) => twin([[w, e], [w - .006, lerp(e, t, .2)], [w - .03, lerp(e, t, .42)], [w - .09, lerp(e, t, .66)], [w - .26, lerp(e, t, .85)], [w * .45, lerp(e, t, .96)], [0, t]]).map(([x, y]) => [x, y, z])), { mid: [0, 1.5, -2.7], th: .014, inner: 'frame', crease: .8 })
  husk(k, [[-1.045, .582, 1.842], [-1.018, .59, 1.9], [-1.02, .596, 1.94], [-1.04, .599, 1.97], [-1.075, .601, 1.995], [-1.16, .603, 2.022], [-1.19, .605, 2.03]].map(([z, w, t]) => { const q = Math.min(1, (t - 1.838) / .1), c = 1.838; return twin([[w, c], [w, lerp(c, t - .082, q)], [w - .012, t - .054 * q], [w - .04, t - .03 * q], [w - .1, t - .014 * q], [w * .5, t - .004 * q], [0, t]]).map(([x, y]) => [x, Math.max(c, y), z - Math.abs(x) * .03]) }), { mid: [0, 1.5, -2], th: .014, inner: 'frame', crease: .8 })
  k.mirror(() => { for (let i = 0; i + 2 < ROOF.length; i++) { const [a, b] = [ROOF[i], ROOF[i + 1]]; beam(k, [a[1] + .003, a[2] + .004, a[0]], [b[1] + .003, b[2] + .004, b[0]], .012, .012, { b: 0 }) } }); 
  for (const [z, y, way] of [[-2.3, 2.17, 1], [-3.05, 2.193, 1], [-3.8, 2.19, -1]]) k.at(0, y, z, () => { bent(k, [[.14, .066], [.0, .074], [-.11, .062], [-.14, .0]], -.2, .2, .012, { inner: 'ink' }); k.mirror(() => panel(k, [[.2, -.02, .13], [.2, .066, .14], [.2, .074, 0], [.2, .062, -.11], [.2, -.02, -.14]], { out: [1, 0, 0], th: .012, inner: 'ink' })); k.at(0, .03, .08, () => brick(k, .38, .07, .006, { m: 'ink' })) }, [0, way > 0 ? 0 : PI, 0])
  k.at(0, 1.912, -1.013, () => put(k, [0, 0, 0], [0, .1, 1], () => { k.lathe([[.056, -.004], [.056, .004], [.05, .006]], { n: 18, m: 'metal' }); redCross(k, .051) }))
  beam(k, [-.9, .8, E + .01], [.9, .8, E + .01], .06, .05); beam(k, [-.86, 1.97, E - .002], [.86, 1.97, E - .002], .02, .02, { b: 0 }); seam(k, [0, .84, E - .006], [0, 1.955, E - .006], [0, 0, -1], .012)
  k.at(-.05, 1.36, E - .01, () => { box(k, .05, .09, .012, { m: 'metal', b: .003 }); k.at(0, 0, -.03, () => k.rod(.01, .03, { axis: 'z', m: 'metal', n: 6 })); k.at(-.045, 0, -.035, () => box(k, .12, .018, .014, { m: 'metal', b: .004 })) })
  // inside: a floor, the wall behind the driver, benches along the sides, stretchers on them and two hung above
  k.at(0, .84, -3.15, () => box(k, 1.38, .04, 2.66, { m: 'frame', b: 0 })); k.at(.36, 1.2, -2.0, () => box(k, .66, .7, .025, { m: 'frame', b: 0 })); k.mirror(() => { k.at(.58, 1.1, -3.35, () => box(k, .42, .12, 1.9, { m: 'ink', b: .03 })); k.at(.78, 1.38, -3.35, () => box(k, .06, .2, 1.9, { m: 'ink', b: .02 })); for (const x of [.24, .78]) pipe(k, [[x, 1.58, -2.3], [x, 1.58, -4.4]], .017, 'trim', 6); panel(k, [[.24, 1.585, -2.4], [.5, 1.55, -2.4], [.78, 1.585, -2.4], [.78, 1.585, -4.3], [.5, 1.55, -4.3], [.24, 1.585, -4.3]], { out: [0, 1, 0], th: .006, m: 'metal' }) })
}
// GAZ-55, the ambulance of the Red Army, as the green one at Padikovo near Moscow: the nose and the round fenders of the one-and-a-half-tonner, a spare wheel in each of them, and behind the screen one long rounded body with a belt line, a door, a red cross and a small window on each side, flat vents on its roof, tool boxes on its frame, round fenders over the twin wheels.
models['su-gaz-55'] = {
  family: 'su-gaz-aa', real: true, paint: GREEN,
  build(rig) {
    gazChassis(rig, { end: -4.4 })
    const g = rig.add('body', null, k => lean(k, () => real(k, () => k.at(0, 0, FA, () => {
      gazNose(k, { step: -1.86, apron: true }); ambulance(k)
      k.at(.62, .71, -4.53, () => { lz(k, [[0, .05], [.045, .045], [.045, -.03], [.04, -.035], [0, -.035]], { m: 'frame' }); lz(k, [[.036, -.034], [0, -.042]], { m: 'panel', n: 12 }) })
    }))))
    rig.main = { ...g, mouth: [[0, 1.6 * M, 2.4 * M]] }
    return {}
  },
}

// ================================================================ the jeep GAZ-67B. It counts from its front axle too
const JF = 1.2, JB = -2.1
/** Its wheel 6.50-16: a deep disc whose dome stands in a ring of pressed ribs, five nuts. front: with the cap of the driven front hub. spare: without a hub. */
export const jeepWheel = ({ front = false, spare = false } = {}) => (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .61; tire(k, r, w, { tread: 'bar', rim: .6, n: 20 }); lx(k, [[0, -h * .7], [q, -h * .76]], { m: 'frame', n: 16 })
  lx(k, [[q * .99, h * .6], [q * 1.05, h * .84], [q * .98, h * .9], [q * .93, h * .66], [q * .9, h * .3], [q * .86, h * .1], [q * .84, -h * .22], [q * .66, h * .02], [q * .6, h * .1], [q * .55, h * .06], [q * .52, -h * .12], [q * .26, -h * .1], [q * .25, h * .12], [q * .2, h * .16], [0, h * .16]], { n: 26, hi: [1, 8] })
  k.one(() => ring(16, a => k.at(0, 0, 0, () => { begin(k); const t = .07, p = (R, x, z) => [h * x, R * q, z]; tri3(k, p(.86, .03, 0), p(.63, .09, t * q), p(.63, .09, -t * q), [1, .4, 0]); tri3(k, p(.86, .03, 0), p(.63, .09, t * q), p(.72, -.1, t * 1.6 * q), [.5, 0, 1]); tri3(k, p(.86, .03, 0), p(.63, .09, -t * q), p(.72, -.1, -t * 1.6 * q), [.5, 0, -1]) }, [a, 0, 0])))
  k.one(() => ring(5, a => k.at(-h * .11, Math.cos(a) * q * .39, Math.sin(a) * q * .39, () => lx(k, spare ? [[.013, .002], [0, .002]] : [[.015, 0], [.014, .014], [.007, .016], [.007, .026], [0, .026]], { n: 6, m: spare ? 'ink' : 'metal' })), .3)); if (spare) lx(k, [[q * .2, h * .17], [0, h * .17]], { m: 'ink', n: 14 }); else lx(k, front ? [[q * .2, h * .1], [q * .19, h * .7], [q * .24, h * .74], [q * .24, h * .92], [q * .13, h * 1.0], [q * .12, h * 1.12], [0, h * 1.14]] : [[q * .2, h * .1], [q * .18, h * .5], [q * .1, h * .6], [q * .1, h * .8], [0, h * .82]], { n: 12, hi: [3] })
})
/** What the jeep stands on. */
function jeepChassis(rig) {
  roll(rig, [[.723, JF, .37, .17]], jeepWheel({ front: true })); roll(rig, [[.723, JF + JB, .37, .17]], jeepWheel(), { steer: 99 })
  rig.add('drive', null, k => real(k, () => k.at(0, 0, JF, () => lean(k, () => {
    k.mirror(() => { k.at(.37, .49, -1.1, () => box(k, .05, .1, 3.1, { m: 'frame', b: .008 })); for (const z of [0, JB]) k.at(.43, .44, z, () => leafSpring(k, .8, { arch: z ? .06 : .05, n: 4 })); k.at(.6, .37, 0, () => k.lathe([[0, -.09], [.05, -.07], [.06, 0], [.05, .07], [0, .09]], { n: 10, m: 'frame' })); k.at(.44, .62, -.2, () => k.at(0, 0, 0, () => lx(k, [[0, -.05], [.07, -.045], [.07, .045], [0, .05]], { m: 'frame', n: 12 }), [0, .2, 0])) }); for (const z of [.3, -.9, -1.7, -2.5]) k.at(0, .49, z, () => box(k, .72, .08, .06, { m: 'frame', b: 0 }))
    k.at(0, .37, 0, () => axle(k, .62, { off: -.12, r: .04 })); k.at(0, .37, JB, () => axle(k, .62, { off: 0, r: .042 })); pipe(k, [[-.6, .29, .13], [.6, .29, .13]], .014, 'frame', 6); pipe(k, [[-.02, .46, -.95], [-.12, .38, -.1]], .024, 'frame', 7); pipe(k, [[0, .46, -1.1], [0, .38, JB + .1]], .028, 'frame', 7)
    k.at(0, .56, -.35, () => box(k, .36, .3, .6, { m: 'frame', b: .04 })); k.at(0, .5, -.95, () => box(k, .3, .22, .42, { m: 'frame', b: .04 })); pipe(k, [[-.2, .52, -.5], [-.28, .36, -.9], [-.3, .34, -1.3]], .022, 'frame', 7); k.at(-.3, .34, -1.5, () => lz(k, [[0, -.25], [.055, -.24], [.055, .24], [0, .25]], { m: 'frame' })); pipe(k, [[-.3, .34, -1.74], [-.33, .34, -2.1], [-.33, .36, -2.6]], .018, 'frame', 7)
  }))))
}
/** Its hood: [z, half width, height of the middle]; the last rows are the cowl. */
const JH = [0, .25, .5, .75, 1].map(t => [lerp(.195, -.63, t), lerp(.25, .49, t), lerp(1.138, 1.19, t)]), jeepCut = (w, t) => [[w, .96], [w, 1.045], [w - .018, 1.072], [w - .11, t - .012 - (w - .25) * .05], [w * .42, t - .003], [0, t]]
/** The body of the jeep: sheets folded in straight lines, open at the sides. text: the number on both sides of the hood. */
function jeepBody(k, { text } = {}) {
  // the shell with its ten rods and the rod across
  const G = (w, y0, y1, r, z) => rounded([[w, y0], [w, y1], [-w, y1], [-w, y0]], [.03, r, r, .03], 4).map(([x, y]) => [x, y + (y > y1 - r * .7 ? (1 - (x / w) ** 2) * .014 : 0), z]), loop = P => [...P, P[0]]
  husk(k, [G(.207, .604, 1.03, .05, .225), G(.209, .602, 1.034, .052, .25), G(.222, .592, 1.05, .066, .262), G(.238, .584, 1.118, .1, .256), G(.248, .58, 1.126, .11, .235), G(.25, .58, 1.126, .112, .19)].map(loop), { mid: [0, .85, .1], crease: .7 }); panel(k, G(.212, .6, 1.036, .05, .205), { out: [0, 0, 1], th: .01, m: 'ink', inner: null })
  k.one(() => { for (let i = 1; i < 20; i++) k.at(0, lerp(.64, 1.03, i / 20), .212, () => brick(k, .4, .005, .006, { m: 'frame', low: false })) }); k.at(0, .63, .214, () => brick(k, .4, .05, .01, { m: 'frame' })); k.one(() => { for (let i = 0; i < 10; i++) { const x = (i - 4.5) * .0408; beam(k, [x, .6, .243], [x, 1.045 - (Math.abs(i - 4.5) > 4 ? .03 : 0), .243], .011, .011, { b: 0 }) } })
  pipe(k, [[-.3, .925, .215], [-.285, .925, .28], [.285, .925, .28], [.3, .925, .215]], .009, 'metal', 6); k.at(0, 1.095, .262, () => lz(k, [[0, -.01], [.034, -.008], [.034, .002], [.03, .005], [0, .005]], { n: 14, hi: [2] }))
  // the hood: two lids hinged in the middle; four pointed ears let the air out; then the cowl, which runs into the dash
  const H = JH.map(([z, w, t]) => twin(jeepCut(w, t)).map(([x, y]) => [x, y, z])); husk(k, H, { mid: [0, .8], crease: .55 }); const hood = k.piece; beam(k, [0, 1.143, .18], [0, 1.193, -.62], .014, .009, { b: 0 })
  husk(k, [[-.635, .49, 1.19], [-.76, .508, 1.206], [-.9, .505, 1.214], [-.985, .495, 1.218]].map(([z, w, t]) => twin(jeepCut(w, t)).map(([x, y]) => [x, y, z])), { mid: [0, .8], crease: .55 }); k.one(() => { const r = H[4]; for (let i = 0; i + 1 < r.length; i++) seam(k, r[i], r[i + 1], i < 2 ? [1, 0, 0] : i > r.length - 4 ? [-1, 0, 0] : [0, 1, 0], .012) })
  for (const x of [-.29, -.11, .11, .29]) { const y = x ** 2 * .22, t = z => 1.19 + (z + .63) * -.055 - y - (Math.abs(x) > .2 ? .008 : 0); k.one(() => { begin(k); const a = [x, t(-.4) + .001, -.4], b = [x, t(-.56) + .055, -.565]; for (const s of [1, -1]) { const c = [x + s * .03, t(-.57), -.57]; tri3(k, a, b, c, [s, .5, .1]); tri3(k, b, c, [x, t(-.57), -.57], [0, 0, -1]) } }) }; k.at(0, 1.207, -.76, () => k.lathe([[.045, 0], [.045, .012], [.034, .016], [0, .017]], { n: 12, hi: [1] }))
  // the dash under the screen: one plate across the car
  panel(k, [[.7, 1.09, -.99], [.7, 1.222, -.99], [-.7, 1.222, -.99], [-.7, 1.09, -.99]], { out: [0, 0, 1], th: .02 })
  k.mirror(s => {
    const side = (z, y, d = 0) => { const t = (.195 - z) / .825; return [lerp(.25, .49, t) + d, y, z] }, n = [1, 0, .29]; seam(k, side(.19, 1.035, .002), side(-.62, 1.035, .002), n, .009)
    for (const z of [-.06, -.46]) { put(k, side(z, 1.0, .004), n, () => { box(k, .03, .012, .05, { m: 'metal', b: .003 }); pipe(k, [[0, .01, -.02], [0, .03, .0], [0, .034, .045], [.01, .018, .062]], .006, 'metal', 5) }) } pipe(k, [side(-.2, 1.012, .002), side(-.205, 1.012, .025), side(-.3, 1.016, .025), side(-.305, 1.016, .002)], .006, 'metal', 5)
    // the number lies on the flat part of its shoulder
    if (text) { const z = -.13, t = (.195 - z) / .825, w = lerp(.25, .49, t), m = lerp(1.138, 1.19, t), a = [w - .018, 1.072], b = [w - .11, m - .012 - (w - .25) * .05], N = unit(cross([.29, 0, -1], [b[0] - a[0], b[1] - a[1], 0])).map(v => -v); const o = N[1] < 0 ? N.map(v => -v) : N; put(k, [(a[0] + b[0]) / 2 + o[0] * .004, (a[1] + b[1]) / 2 + o[1] * .004, z + o[2] * .004], o, () => soviet(k, text, .1, { on: hood, wide: .48, gap: .15, w: .0145 }), [0, 1, 0]) }
    // the front fender: a flat top, its edge bent out and down, straight down to the step behind the wheel; the lid of a bin in it
    const A = [.724, .953, .213], B = [.724, .963, -.393], C = [.724, .443, -.78], Al = [.828, .828, .213], Bl = [.828, .838, -.344], Cl = [.828, .443, -.647]
    panel(k, [[.27, .953, .19], [.335, .953, .213], [.36, .953, .145], [.5, .953, .145], [.525, .953, .213], A, B, [.4, .963, -.393]], { out: [0, 1, 0], th: .014, inner: 'frame', hi: [] }); panel(k, [A, B, Bl, Al], { out: [1, .8, 0], th: .012, inner: 'frame' }); panel(k, [B, C, Cl, Bl], { out: [1, .5, .5], th: .012, inner: 'frame' }); panel(k, [[.3, .963, -.393], B, C, [.3, .443, -.78]], { out: [0, .3, 1], th: .012, m: 'frame' })
    for (const [a, b] of [[[.5, -.13], [.7, -.13]], [[.7, -.13], [.7, -.37]], [[.7, -.37], [.47, -.37]]]) seam(k, [a[0], .9585, a[1]], [b[0], .9605, b[1]], [0, 1, 0], .01); dots(k, [.727, .94, -.43], [.727, .49, -.765], 7, [1, 0, 0], .009)
    // the plate in front that carries the lamp, with the bowl under it
    panel(k, [[.63, .95, .2], [.3, .556, .2], [.262, .556, .2], [.262, .95, .2]], { out: [0, 0, 1], th: .014, inner: 'frame' }); for (const [a, b] of [[[.61, .936], [.31, .578]], [[.275, .58], [.275, .9]]]) beam(k, [a[0], a[1], .203], [b[0], b[1], .203], .012, .01, { up: [0, 0, 1], b: 0 }); panel(k, [[.34, .95, -.05], [.34, .5, -.05], [.34, .5, .2], [.34, .95, .2]], { out: [1, 0, 0], th: .01, m: 'frame' })
    husk(k, [[.03, -.12], [.08, -.09], [.103, -.03], [.106, .088], [.1, .09]].map(([r, z]) => Array.from({ length: 11 }, (_, i) => { const a = PI * (.47 + i / 10 * 1.06); return [.431 + Math.sin(a) * r, 1.0 + Math.cos(a) * r, .12 + z] })), { mid: [.431, 1.0], crease: 1 }); k.at(.431, 1.0, .13, () => { headlamp(k, .09, { m: 'frame', rim: 'frame' }); k.at(0, 0, .03, () => headlamp(k, .088, { m: 'frame', rim: 'metal' })) })
    // the wing of the scuttle between cowl and side
    panel(k, [[.724, .963, -.39], [.724, .975, -.62], [.4, .975, -.62], [.4, .963, -.39]], { out: [0, 1, 0], th: .012, inner: 'frame' }); panel(k, [[.724, .975, -.62], [.705, 1.135, -.985], [.48, 1.105, -.985], [.47, .975, -.62]], { out: [.1, 1, .5], th: .012, inner: 'frame' })
    // the side of the body with its low way in, in one piece with the wall behind, and the rolled edge around it
    const E = [[-1.0, 1.138], [-1.003, .66], [-1.03, .612], [-1.131, .583], [-1.253, .587], [-1.375, .641], [-1.469, .744], [-1.562, .867], [-1.656, .998], [-1.721, 1.093], [-1.768, 1.125], [-1.843, 1.133]], X = z => (z > -1.843 ? .722 : lerp(.722, .664, (-1.843 - z) / .797)), q = ([z, y], d = 0) => [X(z) + d, y, z]
    panel(k, [[-.4, .962], [-.62, .974], ...E, [-1.843, .919], [-1.811, .919], [-1.654, .455], [-.78, .443]].map(p => q(p)), { out: [1, 0, 0], th: .016 }); panel(k, [[-1.843, 1.133], [-2.57, 1.118], [-2.57, .545], [-2.379, .919], [-1.843, .919]].map(p => q(p)), { out: [1, 0, 0], th: .016 })
    pipe(k, [...E.slice(1), [-2.2, 1.126], [-2.57, 1.118]].map(p => q(p, -.004)), .0125, 'main', 6); seam(k, q([-.998, 1.13], .001), q([-.998, .45], .001), [1, 0, 0], .01)
    husk(k, [.556, .85, 1.112].map(y => [[.668, -2.57], [.66, -2.6], [.642, -2.625], [.61, -2.638], [.58, -2.64]].map(([x, z]) => [x, y, z])), { mid: [0, .8, -2], th: .016, inner: 'main' }); panel(k, [[.668, .556, -2.6], [.668, .556, -2.56], [.664, .6, -2.56]], { out: [1, 0, 0], th: .01 })
    // the step, the rear fender: a plate out from the side with a lip, in three straight parts
    k.at(.775, .447, -1.15, () => box(k, .115, .02, 1.02, { b: .004 })); k.at(.828, .435, -1.15, () => brick(k, .012, .035, 1.02)); const T = [[-1.64, .45], [-1.811, .919], [-2.379, .919], [-2.57, .5]], U = [[-1.69, .45], [-1.845, .872], [-2.345, .872], [-2.52, .5]]
    for (let i = 0; i < 3; i++) { const a = T[i], b = T[i + 1], c = U[i], d = U[i + 1], x = .802; panel(k, [[X(a[0]) - .004, a[1], a[0]], [x, a[1], a[0]], [x, b[1], b[0]], [X(b[0]) - .004, b[1], b[0]]], { out: [0, i === 1 ? 1 : .4, i === 0 ? 1 : i === 2 ? -1 : 0], th: .012, inner: 'frame' }); panel(k, [[x, a[1], a[0]], [x, b[1], b[0]], [x, d[1], d[0]], [x, c[1], c[0]]], { out: [1, 0, 0], th: .012, inner: 'frame' }) }
    pipe(k, [q([-1.88, 1.0], .002), q([-1.89, 1.0], .034), q([-2.23, 1.003], .034), q([-2.24, 1.003], .002)], .009, 'frame', 6)
    // the bin over the rear wheel, the floor in front of it
    k.at(.55, .93, -2.1, () => box(k, .22, .02, 1.0, { b: 0 })); panel(k, [[.44, .52, -1.62], [.44, .94, -1.62], [.44, .94, -2.6], [.44, .52, -2.6]], { out: [-1, 0, 0], th: .012 }); panel(k, [[.44, .52, -1.62], [.44, .94, -1.62], [.7, .94, -1.62], [.7, .52, -1.62]], { out: [0, 0, 1], th: .012 })
    // the front seats: a cushion on a frame, a bent back rest
    k.at(.34, .77, -1.34, () => box(k, .43, .11, .43, { m: 'ink', b: .035 })); k.mirror(() => 0); for (const [x, z] of [[.17, -1.18], [.51, -1.18], [.17, -1.5], [.51, -1.5]]) pipe(k, [[x, .51, z], [x, .73, z]], .011, 'main', 5); put(k, [.34, 1.0, -1.67], [0, .28, 1], () => k.loft([{ y: -.03, p: rounded([[-.2, -.19], [.2, -.19], [.2, .16], [-.2, .16]], [.03, .03, .1, .1]) }, { y: .035, p: rounded([[-.2, -.19], [.2, -.19], [.2, .16], [-.2, .16]], [.03, .03, .1, .1]) }, { y: .055, p: rounded([[-.16, -.15], [.16, -.15], [.16, .12], [-.16, .12]], [.03, .03, .08, .08]), hi: true }], { m: 'ink' }))
    // the knobs the screen turns on, the arms of the folded top
    k.at(.7, 1.238, -.985, () => lx(k, [[0, -.03], [.022, -.028], [.022, .012], [.012, .016], [.012, .05], [.02, .054], [.02, .064], [0, .066]], { m: 'metal', n: 8 })); beam(k, [.69, 1.13, -2.02], [.69, 1.25, -2.0], .03, .03, { m: 'metal', b: 0 }); pipe(k, [[.69, 1.24, -2.0], [.69, 1.2, -2.3], [.66, 1.2, -2.62]], .012, 'metal', 6); pipe(k, [[.69, 1.17, -2.0], [.69, 1.26, -1.6]], .01, 'metal', 6)
  })
  // the back wall with lamp and plate left, the coupling in the middle, the channel below
  panel(k, [[.582, .556, -2.64], [.582, 1.112, -2.64], [-.582, 1.112, -2.64], [-.582, .556, -2.64]], { out: [0, 0, -1], th: .016 }); pipe(k, [[.668, 1.117, -2.57], [.645, 1.117, -2.622], [.59, 1.117, -2.637], [-.59, 1.117, -2.637], [-.645, 1.117, -2.622], [-.668, 1.117, -2.57]], .0125, 'main', 6); k.at(0, .535, -2.63, () => box(k, 1.3, .05, .05, { m: 'frame', b: .006 }))
  k.at(.335, .885, -2.655, () => { lz(k, [[.02, .02], [.045, .0], [.048, -.045], [.044, -.055]].reverse(), { m: 'frame', n: 14 }); lz(k, [[0, -.056], [.041, -.053]], { m: 'panel', n: 14 }) }); k.at(.378, .72, -2.66, () => { box(k, .27, .165, .01, { m: 'ink', b: .003 }); k.at(0, 0, -.006, () => brick(k, .25, .145, .003, { m: 'ink' })) })
  k.at(0, .6, -2.66, () => { box(k, .1, .2, .02, { m: 'frame', b: .005 }); k.at(0, .01, -.03, () => lz(k, [[.028, .02], [.028, -.03], [0, -.03]].reverse(), { m: 'frame', n: 10 })); for (const y of [.05, -.035]) k.at(0, y, -.1, () => box(k, .075, .018, .11, { m: 'frame', b: .005 })); k.at(0, .01, -.065, () => box(k, .07, .08, .03, { m: 'frame', b: .005 })); k.at(0, 0, -.125, () => k.lathe([[0, -.07], [.012, -.065], [.012, .065], [.024, .07], [0, .085]], { n: 8, m: 'metal' })); pipe(k, [[0, .08, -.125], [-.05, .06, -.13], [-.06, -.05, -.13], [-.03, -.11, -.12], [0, -.06, -.12]], .006, 'metal', 5) })
  // the spare wheel on its arm, hollow side out
  k.at(-.37, 1.012, -2.79, () => k.at(0, 0, 0, () => jeepWheel({ spare: true })(k, .37, .17), [0, PI / 2, 0])); k.at(-.37, 1.0, -2.67, () => box(k, .16, .2, .06, { m: 'frame', b: .01 })); k.at(-.37, 1.012, -2.83, () => k.rod(.022, .05, { axis: 'z', m: 'metal', n: 6 }))
  // the floor, the bench behind between the bins, the panel, wheel and levers
  k.at(0, .5, -1.82, () => box(k, 1.4, .025, 1.62, { m: 'frame', b: 0 })); k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .14, .516, -1.28, () => brick(k, .05, .008, .5, { m: 'ink' })) }); panel(k, [[.7, .5, -1.0], [.7, 1.1, -1.0], [-.7, 1.1, -1.0], [-.7, .5, -1.0]], { out: [0, 0, -1], th: .01, m: 'frame' })
  k.at(0, .66, -2.2, () => box(k, .84, .26, .44, { m: 'frame', b: 0 })); k.at(0, .82, -2.19, () => box(k, .86, .11, .48, { m: 'ink', b: .035 })); k.at(0, 1.02, -2.52, () => box(k, .86, .34, .1, { m: 'ink', b: .035 }), [-.12, 0, 0])
  k.at(.33, 1.13, -1.03, () => { box(k, .34, .12, .03, { b: .02 }); for (const x of [-.09, .02, .1]) k.at(x, .0, -.017, () => lz(k, [[0, -.004], [.034, -.004], [.036, 0]], { n: 12, m: 'metal' })) }); k.at(.33, 1.155, -1.2, () => steeringWheel(k, .2, { tilt: 1.1, column: .45, spokes: 3 })); pipe(k, [[0, .56, -1.05], [.01, .8, -1.15], [.01, 1.0, -1.22]], .01, 'metal', 5); k.at(.01, 1.01, -1.222, () => k.lathe([[0, -.022], [.022, 0], [0, .022]], { n: 8, m: 'ink' })); for (const x of [-.06, -.1]) pipe(k, [[x, .54, -1.1], [x, .78, -1.2]], .008, 'metal', 5); for (const x of [.24, .42]) k.at(x, .62, -1.04, () => box(k, .05, .07, .012, { m: 'metal', b: .003 }), [.5, 0, 0])
  // the screen in its frame of tube: two panes, two wipers that hang from above
  const S = (x, y) => [x, y, -.99 - (y - 1.23) * .163], Q = rounded([[.68, 1.238], [.655, 1.572], [-.655, 1.572], [-.68, 1.238]], [0, .07, .07, 0], 5).map(p => S(...p)); pipe(k, taut(Q), .0155, 'main', 7); beam(k, S(0, 1.24), S(0, 1.57), .03, .02, { up: [0, 0, 1], b: 0 }); beam(k, [-.7, 1.232, -.992], [.7, 1.232, -.992], .03, .024, { b: .004 })
  for (const s of [1, -1]) { const P = rounded([[.018, 1.252], [.018, 1.556], [.64, 1.556], [.662, 1.252]], [0, 0, .06, 0], 4).map(([x, y]) => S(x * s, y)); lights(k, P, [0, .16, 1], { seal: .006, deep: .002 }) } for (const x of [.3, -.31]) { beam(k, [x, 1.57, -1.025], [x - .03, 1.34, -.994], .006, .012, { m: 'ink', b: 0 }); k.at(x, 1.58, -1.035, () => box(k, .03, .03, .05, { m: 'metal', b: .004 })) }
  // the mirror on the left, the top folded behind: a roll of canvas around its bows
  pipe(k, [[.705, 1.15, -.98], [.77, 1.19, -.97], [.86, 1.23, -.98]], .008, 'metal', 5); put(k, [.895, 1.242, -.985], [-.2, 0, -1], () => { k.lathe([[0, -.022], [.045, -.018], [.07, -.004], [.072, .004], [.066, .007]], { n: 16, soft: true, m: 'frame' }); k.lathe([[.066, .005], [0, .006]], { m: 'glass', n: 16 }) })
}
/** The canvas top of the jeep as it lies folded over the back of the body. */
function foldedCanvas(k) {
  const R = Array.from({ length: 15 }, (_, i) => { const t = i / 14, x = lerp(-.69, .69, t), a = Math.sin(i * 2.4) * (i > 1 && i < 13 ? .01 : 0), e = i === 0 || i === 14 ? .45 : i === 1 || i === 13 ? .85 : 1; return [[x, 1.13, -2.5], [x, 1.14 + a, -2.34 + a], [x, 1.14 + .1 * e + a, -2.3 - a], [x, 1.14 + .17 * e - a, -2.42 + a], [x, 1.14 + .12 * e + a, -2.56], [x, 1.14 + .16 * e, -2.64 + a], [x, 1.14 + .05 * e, -2.72 - a], [x, 1.1 + a, -2.67], [x, 1.13, -2.5]].map(p => p) })
  husk(k, R, { mid: [0, 1.18, -2.5], m: 'trim', crease: 1.1, caps: [true, true] }); for (const x of [-.45, 0, .45]) { const r = R[Math.round((x + .7) / 1.4 * 14)]; k.one(() => { for (let i = 1; i < 7; i++) seam(k, r[i], r[i + 1], sub(mid([r[i], r[i + 1]]), [x, 1.18, -2.5]), .03, 'frame') }) }
  k.mirror(() => { husk(k, [[-1.95, .025], [-2.1, .05], [-2.3, .07], [-2.5, .085], [-2.6, .05]].map(([z, r]) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [.66 + Math.sin(a) * r * .8, 1.2 + Math.cos(a) * r, z] })), { mid: [.66, 1.2], m: 'trim', crease: 1.2, caps: [true, true] }) })
}
// GAZ-67B of 1944, number У 14-269: everything on it is folded in straight lines, flat fenders with bent edges on a wide track, ten thin rods before the radiator, two lamps sunk into the fenders, four pointed ears on the hood, no doors but a deep scoop in each side, the spare wheel behind on the right and the canvas top folded beside it.
models['su-gaz-67b'] = {
  family: 'su-gaz-67', real: true, paint: { ...GREEN, trim: '#a79d78' },
  build(rig) {
    jeepChassis(rig)
    const g = rig.add('body', null, k => lean(k, () => real(k, () => k.at(0, 0, JF, () => {
      jeepBody(k, { text: 'У14-269' }); foldedCanvas(k)
      // the bumper: a channel across with two hooks and the guide of the crank
      k.at(0, .558, .47, () => { box(k, 1.12, .066, .05, { m: 'frame', b: .005 }); for (const y of [.03, -.03]) k.at(0, y, -.03, () => brick(k, 1.12, .008, .06, { m: 'frame' })) }); k.mirror(() => { k.at(.37, .535, .36, () => box(k, .05, .06, .2, { m: 'frame', b: .006 })); pipe(k, [[.26, .6, .42], [.26, .6, .36], [.26, .66, .33], [.26, .705, .37], [.26, .69, .43], [.26, .655, .44]], .014, 'frame', 7) }); k.at(0, .617, .47, () => lz(k, [[.034, -.02], [.034, .02], [.018, .02], [.018, -.02]], { m: 'frame', n: 12 }))
    }))))
    rig.main = { ...g, mouth: [[0, 1.4 * M, 1.6 * M]] }
    return {}
  },
}
