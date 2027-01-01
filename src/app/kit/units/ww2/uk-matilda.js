// The Matilda II, measured from photographs of 1940-41 and of museum tanks.
// Everything is drawn in metres: x from the middle (+ = the tank's left), y from the ground, z = 0 is the middle of the cupola, + = front. Only the running gear is in units (1.7 to a metre).
import { ShapeUtils, Vector2, Vector3 } from 'three'
import { Kit, SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { bent, brick, kit, painted, pipe, put, real } from './rolling.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, M = A.M, UP = .04, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o }), lz = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o })
const bolt = (k, r = .02) => k.lathe([[r, 0], [0, r * .9]], { n: 5 })
/** Corners [z, y] of a side view, all with their half width h: a ring for skin(), from right to left. */
const across = (P, x) => P.map(([z, y]) => [x, y, z])
/** Draws the hull: metres, and y as it was measured (the ground lies .04 lower). */
const inHull = (k, fn) => real(k, () => k.at(0, UP, 0, fn))

// ---------------------------------------------------------------- paint in straight-edged fields
/** A field of colour m seen from the side: a convex outline [[z, y]...] on the left (s = 1), the right (s = -1) or both (s = 0). from: how far out (x) it begins. */
export const sideField = (m, s, P, from = .5) => ({ m, planes: [...edges(P).map(([a, b, c]) => [0, b, a, c]), s ? [s, 0, 0, -from] : [0, 0, 0, 1]] })
/** The same seen from above: [[x, z]...], above the height y. */
export const topField = (m, P, y = 0) => ({ m, planes: [...edges(P).map(([a, b, c]) => [a, 0, b, c]), [0, 1, 0, -y]] })
/** The same seen from the front: [[x, y]...], in front of z. */
export const frontField = (m, P, z = 0) => ({ m, planes: [...edges(P).map(([a, b, c]) => [a, b, 0, c]), [0, 0, 1, -z]] })
const edges = P => { const c = [0, 1].map(i => P.reduce((s, p) => s + p[i], 0) / P.length); return P.map(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; let a = v - y, b = x - u, d = -(a * x + b * y); if (a * c[0] + b * c[1] + d < 0) { a = -a; b = -b; d = -d } const l = Math.hypot(a, b); return [a / l, b / l, d / l] }) }
/**
 * Everything fn draws in the main colour is cut along the edges of the fields: for patterns with sharp straight borders. The first field of the list that holds a place wins.
 * off: where the origin of this joint lies on the vehicle, in metres.
 */
export function fields(k, list, fn, off = [0, 0, 0]) {
  if (!list?.length) return fn()
  const main = SLOTS.indexOf('main'), draw = Kit.prototype.tri, w = new Vector3(), F = list.map(f => ({ s: SLOTS.indexOf(f.m), p: f.planes })), at = (q, p) => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + p[3]
  const mid = (a, b, t) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], t)), n: a.n.map((v, i) => lerp(v, b.n[i], t)), k: a.k.map((v, i) => lerp(v, b.k[i], t)), q: a.q.map((v, i) => lerp(v, b.q[i], t)) })
  const half = (T, p, s) => { const d = T.map(t => at(t.q, p) * s), e = 1e-4; if (d.every(v => v >= -e)) return T; if (d.every(v => v <= e)) return []; const out = []; T.forEach((a, i) => { const j = (i + 1) % T.length; if (d[i] > 0) out.push(a); if (d[i] > 0 !== d[j] > 0) out.push(mid(a, T[j], d[i] / (d[i] - d[j]))) }); return out }
  const emit = (T, slot, hi) => { k.s = slot; for (let i = 1; i + 1 < T.length; i++) draw.call(k, T[0].p, T[i].p, T[i + 1].p, [T[0].n, T[i].n, T[i + 1].n], [T[0].k, T[i].k, T[i + 1].k], hi) }
  k.tri = (a, b, c, n, ink, hi = 0) => {
    if (k.s !== main) return draw.call(k, a, b, c, n, ink, hi)
    if (!n) { n = cross(sub(b, a), sub(c, a)); if (Math.hypot(...n) < 1e-12) return }
    const N = Array.isArray(n[0]) ? n : [n, n, n], K = ink ? (Array.isArray(ink[0]) ? ink : [ink, ink, ink]) : N, T = [a, b, c].map((p, i) => { w.set(...p).applyMatrix4(k.m); return { p, n: N[i], k: K[i], q: [w.x / M + off[0], w.y / M + off[1], w.z / M + off[2]] } })
    // a small one takes one colour as a whole
    if (Math.max(...[0, 1, 2].map(i => Math.hypot(...sub(T[i].q, T[(i + 1) % 3].q)))) < .12) { const q = mean(T.map(t => t.q)); k.s = F.find(f => f.p.every(p => at(q, p) > 0))?.s ?? main; draw.call(k, a, b, c, N, K, hi); k.s = main; return }
    let rest = [T]; for (const f of F) { const out = []; for (let P of rest) { let I = P; for (const p of f.p) { I = half(I, p, 1); if (I.length < 3) break } if (I.length < 3) { out.push(P); continue } for (const p of f.p) { const o = half(P, p, -1); if (o.length > 2) out.push(o); P = half(P, p, 1) } emit(P, f.s, hi) } rest = out }
    for (const P of rest) emit(P, main, hi)
    k.s = main
  }
  try { fn() } finally { delete k.tri }
}

// ---------------------------------------------------------------- the running gear, in units
/** One shoe of the track of 1940-41: a plate with round ends and two dark hollows in the shape of a cross, a low bar between them. */
export const matildaLink = (k, w, p) => {
  const a = w * .5, b = p * .43, c = p * .16, P = [[a - c, b], [a, b - c], [a, c - b], [a - c, -b], [c - a, -b], [-a, c - b], [-a, b - c], [c - a, b]]
  k.loft([{ y: -.03, p: P }, { y: .045, p: P.map(([x, z]) => [x * .97, z * .9]) }], { m: 'metal', low: false })
  A.begin(k, 'ink'); for (const s of [1, -1]) for (const [u, v] of [[.075, .3], [.135, .13]]) { const x = s * w * .21, q = w * u * 1.25, z = p * v; k.quad([x - q, .049, z], [x + q, .049, z], [x + q, .049, -z], [x - q, .049, -z], [0, 1, 0]) }
  k.at(0, .03, p * .5, () => k.loft([{ y: -.05, p: rect(w * .5, p * .16) }, { y: 0, p: rect(w * .5, p * .1) }], { m: 'frame', low: false }))
}
/** A small steel road wheel with a round hub. */
export const matildaWheel = (k, r) => { lx(k, [[0, -.09], [r, -.09], [r, .07], [r * .84, .08], [r * .78, .03], [r * .42, .03], [r * .4, .1], [r * .28, .12], [0, .12]], { n: 11, hi: [2] }) }
/** The front wheel: a plain rim on a dish. */
const frontWheel = (k, r) => { lx(k, [[0, -.16], [r, -.16], [r, .16], [r - .06, .17], [r - .1, .05], [.2, .05], [.18, .16], [0, .17]], { m: 'frame', n: 18, hi: [2] }) }
/** The drive wheel: two toothed rings. */
const driveWheel = (k, r) => { for (const s of [1, -1]) k.at(s * .15, 0, 0, () => { lx(k, [[.2, -.03], [r - .06, -.03], [r - .06, .03], [.2, .03], [.2, -.03]], { m: 'frame', n: 18 }); k.one(() => ring(16, t => k.at(0, Math.cos(t) * r, Math.sin(t) * r, () => A.brick(k, .06, .12, .07, { m: 'metal' }), [t, 0, 0]))) }); lx(k, [[.26, -.16], [.26, .16], [.2, .2], [0, .2]], { n: 12 }) }
/** The running gear of the Matilda II: behind the skirt on each side five pairs of small steel wheels and one more in front of them, the front wheel, the drive wheel behind. */
export const matildaGear = rig => A.gear(rig, {
  half: 1.07 * M, w: .356 * M, pitch: .152 * M, in: .035, link: matildaLink, sag: .01,
  road: [{ at: [1.75, 1.29, .9, .6, .2, -.08, -.47, -.78, -1.17, -1.47, -1.86].map(z => z * M), y: .155 * M, r: .116 * M, look: matildaWheel }],
  sprocket: { at: [-2.2 * M, .635 * M], r: .375 * M, look: driveWheel }, idler: { at: [2.14 * M, .65 * M], r: .335 * M, look: frontWheel },
  rollers: { at: [1.2, .1, -.95].map(z => [z * M, .775 * M]), r: .08 * M, look: (k, r) => lx(k, [[0, -.14], [r, -.14], [r, .02], [0, .02]], { m: 'frame', n: 8 }) },
  still: k => { k.one(() => { for (const z of [1.095, .4, -.275, -.975, -1.665]) k.at(-.02, .2 * M, z * M, () => A.brick(k, .1, .1, .5, { m: 'frame' })) }); k.at(-.3, .635 * M, -2.2 * M, () => lx(k, [[0, -.2], [.74, -.2], [.77, -.17], [.77, 0], [.74, .03], [0, .03]], { n: 22, hi: [1, 3] })) },
})

// ---------------------------------------------------------------- the hull
/** A flat plate across X with holes in it: outline and holes as [[z, y]...], its outer face at x, th thick to the inside. */
export function holed(k, P, holes, x, th = .025) {
  const V = l => l.map(q => new Vector2(...q)), all = [P, ...holes].flat(), tri = (a, b, c, n) => (dot(cross(sub(b, a), sub(c, a)), n) < 0 ? k.tri(a, c, b, n) : k.tri(a, b, c, n))
  k.one(() => {
    A.begin(k, 'main'); for (const t of ShapeUtils.triangulateShape(V(P), holes.map(V))) tri(...t.map(i => [x, all[i][1], all[i][0]]), [1, 0, 0])
    for (const [l, f] of [[P, 1], ...holes.map(h => [h, -1])]) { const s = (ShapeUtils.area(V(l)) > 0 ? 1 : -1) * f; l.forEach(([z, y], i) => { const [u, v] = l[(i + 1) % l.length], n = unit([0, (z - u) * s, (v - y) * s]), a = [x, y, z], b = [x, v, u], c = [x - th, v, u], d = [x - th, y, z]; tri(a, b, c, n); tri(a, c, d, n) }) }
  })
}
const SKIRT = 1.295, WALL = .84
/** The five mud chutes [front, back] of a skirt. */
export const CHUTES = [[1.59, .79], [.64, .09], [-.05, -.6], [-.75, -1.28], [-1.43, -1.82]]
const chute = ([a, b], i) => [...(i === 0 ? [[a, .68], [a + .13, .68], [a + .13, .63], [a + .1, .62]] : [[a, .62]]), ...(i === 4 ? [[b - .1, .62], [b - .13, .63], [b - .13, .68], [b, .68]] : [[b, .62]]), [b, .84], [b + .03, .87], [a - .03, .87], [a, .84]]
/** The line of a front mudguard from front to back [z, y]: the long one of 1940 that hangs down in front of the track, and the short one of 1941. */
export const MUDGUARD = { long: [[2.665, .63], [2.62, .76], [2.53, .88], [2.4, .98], [2.23, 1.035], [1.93, 1.085], [1.5, 1.1], [.8, 1.1]], short: [[2.45, .91], [2.36, .97], [2.23, 1.02], [1.93, 1.08], [1.5, 1.1], [.8, 1.1]] }
/** The side of the Matilda II, drawn for the left: the skirt with its five chutes, mud slides behind them, doors with bar handles, the slot of the front axle, the sheets over the track. guard: 'long' (1940) or 'short'. rivet: a row of rivets along the edges (from 1941). */
export function matildaSkirt(k, { guard = 'short', rivet = false } = {}) {
  const S = [[1.83, .18], [2.14, .4], [2.28, .56], [2.44, .91], [2.36, .965], [2.23, 1.015], [1.93, 1.08], [1.5, 1.1], [-2.45, 1.1], [-2.58, 1.1], [-2.66, 1.05], [-2.69, .97], [-2.64, .89], [-2.55, .79], [-2.52, .66], [-2.48, .51], [-2.3, .34], [-2.01, .18]]
  holed(k, S, CHUTES.map(chute), SKIRT); const id = k.piece
  // the slides behind the chutes, their side walls, and the dark behind them
  for (const [a, b] of CHUTES) { k.one(() => { A.begin(k, 'main'); k.quad([SKIRT - .03, .6, a + .02], [SKIRT - .03, .6, b - .02], [.92, .7, b - .02], [.92, .7, a + .02]); A.begin(k, 'frame'); for (const [z, s] of [[a + .02, -1], [b - .02, 1]]) { const P = [[SKIRT - .03, .6, z], [SKIRT - .03, .9, z], [.92, .9, z], [.92, .7, z]]; k.quad(...(s > 0 ? P : P.reverse()), [0, 0, s]) } A.begin(k, 'ink'); k.quad([1.02, .9, a], [1.02, .9, b], [1.02, .67, b], [1.02, .67, a], [1, 0, 0]) }) }
  // doors: one below each chute and the small upright one in front
  const D = [[1.2, .78, .36, .57, 0], [.62, .17, .34, .57, .02], [-.06, -.52, .34, .57, -.02], [-.76, -1.2, .34, .57, .02], [-1.42, -1.78, .36, .56, 0]]
  for (const [a, b, lo, hi, d] of D) { put(k, [SKIRT, (lo + hi) / 2, (a + b) / 2], [1, 0, 0], () => k.plate(rect(a - b, hi - lo, .02), .006, { b: 0 })); k.at(SKIRT + .02, .43, (a + b) / 2 + d, () => { brick(k, .018, .03, .27); brick(k, .05, .05, .04) }) }
  put(k, [SKIRT, .42, 1.5], [1, 0, 0], () => { k.plate(rect(.16, .26, .03), .007, { b: 0 }); k.at(.02, .01, -.1, () => brick(k, .05, .03, .03)) })
  // the slot of the front axle with its big nut
  k.at(SKIRT + .001, .625, 2.13, () => { put(k, [0, 0, 0], [1, 0, 0], () => k.plate([[.16, .055], [-.13, .055], [-.13, -.055], [.13, -.055]].map(([x, z]) => [-x, z]), .004, { b: 0, m: 'ink' })); brick(k, .05, .09, .07); lx(k, [[.038, 0], [.036, .05], [0, .055]], { n: 6 }); k.at(.01, 0, .09, () => brick(k, .03, .04, .09)) })
  k.one(() => {
    for (const [z, y] of [[1.79, .53], [1.97, .5], [1.76, .36], [1.9, .33], [2.07, .46]]) put(k, [SKIRT, y, z], [1, 0, 0], () => k.lathe([[.02, 0], [.016, .008], [0, .008]], { n: 7 }))
    for (const z of [.7, 0, -.68, -1.36]) for (const d of [.028, -.028]) for (const y of rivet ? [.24, .3, .7, .76, .83] : [.27]) put(k, [SKIRT, y, z + d], [1, 0, 0], () => bolt(k, .015))
    if (rivet) { for (let i = 0; i < 38; i++) { const z = 2.15 - i * .123; put(k, [SKIRT, (z > 1.9 ? .99 : 1.055) - .0, z], [1, 0, 0], () => bolt(k, .013)) } for (let i = 0; i < 8; i++) put(k, [SKIRT, .225, 1.6 - i * .48], [1, 0, 0], () => bolt(k, .013)) }
  })
  // the sheets over the track
  const L = MUDGUARD[guard]; bent(k, L, WALL, SKIRT + .002, .018); bent(k, [[.8, 1.1], [-2.45, 1.1], [-2.58, 1.1], [-2.66, 1.05], [-2.69, .97]], WALL, SKIRT - .001, .018)
  k.at(WALL, 0, 0, () => A.prism(k, guard === 'long' ? [[1.4, 1.1], [1.93, 1.085], [2.23, 1.035], [2.4, .98], [2.53, .88], [2.62, .76], [2.665, .63], [2.45, .68], [2.3, .6], [1.9, .55], [1.4, .55]] : [[1.4, 1.1], [1.93, 1.08], [2.23, 1.02], [2.45, .91], [2.3, .6], [1.9, .55], [1.4, .55]], { w: .02, b: 0 }))
  if (guard === 'long') {
    // thick rims on both edges, the outer web and the hinge with its rivets
    for (const x of [WALL, SKIRT + .005]) k.tube(L.slice(0, 5).map(([z, y]) => [x, y + .004, z]), .017, { n: 5, step: 2 })
    k.at(SKIRT - .005, 0, 0, () => A.prism(k, [[2.25, 1.03], [2.4, .98], [2.53, .88], [2.62, .76], [2.665, .63], [2.5, .78], [2.42, .88]], { w: .02, b: 0 }))
    k.at((WALL + SKIRT) / 2, 1.03, 2.27, () => brick(k, SKIRT - WALL, .018, .05), [.42, 0, 0]); k.one(() => { for (let i = 0; i < 5; i++) put(k, [.9 + i * .085, 1.04, 2.27], [0, .9, .42], () => bolt(k, .012)) })
  }
  return id
}
/** A rack on a front mudguard: two flat bars and three half-round straps. In metres, on its surface, front at +Z. */
export function matildaRack(k) {
  for (const s of [1, -1]) k.at(s * .1, .035, 0, () => brick(k, .02, .035, .62)); for (const z of [.3, -.3]) k.at(0, .035, z, () => brick(k, .22, .05, .03))
  k.at(0, .05, .26, () => lx(k, [[.022, -.12], [.022, .12]], { n: 6, m: 'metal' })); k.at(0, .05, -.26, () => lx(k, [[.022, -.12], [.022, .12]], { n: 6, m: 'metal' }))
  for (const z of [.15, 0, -.15]) k.at(0, .035, z, () => A.arc(k, [.052, .06], [-.085, .085], [-PI / 2, PI / 2], { axis: 'z', n: 6, m: 'frame' }), [0, PI / 2, 0])
}
/** The tub between the tracks, the rolled cast nose with its two seams, the tongue of the glacis, the driver's hood with its two hinges, the thick block of his visor, the sloping pits beside the tongue. */
export function matildaNose(k) {
  A.prism(k, [[2.1, .9], [2.1, .28], [-2.35, .3], [-2.62, .5], [-2.62, 1.0], [-2.3, 1.1], [1.5, 1.1]], { w: 1.56, b: 0 })
  const N = [[1.95, .74], [2.12, .715], [2.26, .66], [2.35, .58], [2.385, .48], [2.37, .38], [2.3, .3], [2.18, .26], [1.95, .255]], e = (P, f) => P.map(([z, y]) => [lerp(1.95, z, f), lerp(.5, y, f)])
  skin(k, [across(e(N, .9), -.83), across(N, -.78), across(N, -.3), across(N, .3), across(N, .78), across(e(N, .9), .83)], { soft: true })
  for (const x of [.3, -.3]) k.tube([[x, .255, 2.15], [x, .31, 2.31], [x, .385, 2.38], [x, .48, 2.395], [x, .58, 2.36], [x, .66, 2.27], [x + Math.sign(x) * .12, .795, 2.0], [x + Math.sign(x) * .28, .935, 1.75]], .014, { n: 5, step: 2 })
  // the tongue: half width, height at the edge, z
  const T = [[.84, 1.34, 1.0], [.84, 1.33, 1.2], [.83, 1.25, 1.44], [.76, 1.19, 1.54], [.6, .94, 1.74], [.43, .795, 2.0], [.3, .665, 2.26]], R = ([w, y, z], i) => { const b = i < 2 ? 0 : .012; return [[w * .55, y + b, z], [w, y - .01, z], [w + .03, y - .05, z - .02], [w + .05, .5, z - .03], [-w - .05, .5, z - .03], [-w - .03, y - .05, z - .02], [-w, y - .01, z], [-w * .55, y + b, z]] }
  skin(k, T.map(R), { soft: true })
  // the pits beside it
  k.mirror(() => { k.at(.62, 0, 0, () => A.prism(k, [[1.3, 1.02], [1.6, 1.02], [2.2, .64], [2.2, .4], [1.3, .4]], { w: .46, b: 0 })); put(k, [.71, .945, 1.74], [0, .85, .53], () => { k.plate(rect(.2, .3, .03), .012, { b: 0 }); k.one(() => { for (const z of [.11, -.11]) k.at(0, .012, z, () => bolt(k, .016)) }) })
    // the mounting of the front wheel between nose and track, the lug with its foot on the nose
    k.at(.86, .6, 2.12, () => { brick(k, .09, .17, .3); k.one(() => { for (const z of [.04, -.06]) k.at(0, .03, .16 + z * 0, () => k.at(z, 0, 0, () => lz(k, [[.022, 0], [.02, .03], [0, .035]], { n: 6 }))) }) }); k.at(.84, .4, 2.05, () => A.prism(k, [[.2, .12], [-.2, .12], [-.2, -.12], [.05, -.1]], { w: .05, b: 0 }))
  })
  // the driver's hood: a drum across the tank between two bolted cheeks; the round seat of his periscope; the block of the visor
  k.at(0, 1.24, 1.16, () => { lx(k, [[.15, -.4], [.15, .4]], { n: 18 }); k.mirror(() => { k.at(.4, 0, 0, () => { lx(k, [[0, -.01], [.17, -.01], [.17, .075], [.155, .085], [0, .085]], { n: 18, hi: [2] }); k.one(() => { for (const a of [.15, .75, 1.3]) k.at(.085, Math.cos(a) * .12, Math.sin(a) * .12, () => lx(k, [[.02, 0], [0, .012]], { n: 6, m: 'ink' })) }) }) }) })
  k.at(0, 1.255, 1.42, () => { k.lathe([[.14, -.04], [.14, .0], [.115, .02], [0, .02]], { n: 16, hi: [1] }); k.at(0, .02, 0, () => { k.at(0, .03, -.01, () => brick(k, .15, .06, .09, { m: 'ink' })); k.at(0, .068, 0, () => brick(k, .19, .016, .15), [-.12, 0, 0]) }) })
  k.at(-.19, 1.03, 1.68, () => A.prism(k, [[-.14, .15], [.0, .155], [.11, -.1], [.08, -.15], [-.14, -.15]], { w: .24, b: .012 })); k.at(-.4, 1.13, 1.56, () => A.prism(k, [[-.1, .1], [.06, .08], [.12, -.02], [-.1, -.06]], { w: .1, b: .01 }))
  k.at(0, .775, 2.05, () => pipe(k, [[-.14, -.02, 0], [-.14, .025, .012], [.14, .025, .012], [.14, -.02, 0]], .008, 'frame', 4))
}
/** The upper hull: the platform of the turret, its cast front plates that turn inward, the engine box that falls to the back, the splash rails. */
export function matildaUpper(k) {
  const O = y => (y ? [[0, 1.3], [.84, 1.5], [.92, 1.35], [1.18, .82], [1.21, .8], [1.21, -.58], [0, -.58]] : [[0, 1.3], [.92, 1.51], [.97, 1.46], [1.285, .84], [1.285, .8], [1.285, -.58], [0, -.58]])
  A.shell(k, [A.slice(O(0), 1.09), A.slice(O(1), (x, z) => (z > 1.3 && x ? 1.3 : 1.34))], { b: .018, floor: false }); const id = k.piece
  const E = (z, h, y, a, b) => [[h, y, z], [a, b, z], [1.285, 1.09, z], [-1.285, 1.09, z], [-a, b, z], [-h, y, z]]
  skin(k, [E(-.58, .88, 1.35, 1.21, 1.34), E(-1.5, .88, 1.37, 1.21, 1.335), E(-2.36, .88, 1.2, 1.26, 1.1), E(-2.52, .88, 1.165, 1.27, 1.095)], {})
  k.mirror(() => {
    k.one(() => { A.begin(k, 'ink'); k.quad([1.216, 1.335, .806], [1.216, 1.335, .794], [1.29, 1.1, .794], [1.29, 1.1, .806], [1, .3, 0]) })
    const R = [[.74, -.48], [1.03, -.01], [1.03, .65], [.76, 1.22]]; k.one(() => { for (let i = 0; i < 3; i++) { const [a, b] = [R[i], R[i + 1]], d = [b[0] - a[0], b[1] - a[1]]; k.at((a[0] + b[0]) / 2, 1.365, (a[1] + b[1]) / 2, () => brick(k, .018, .055, Math.hypot(...d)), [0, Math.atan2(d[0], d[1]), 0]) } })
    k.one(() => { for (const [x, z] of [[1.12, .6], [1.12, .2], [1.12, -.2], [.98, 1.0]]) put(k, [x, 1.34, z], [0, 1, 0], () => bolt(k, .018)) }); for (const z of [.34, -.2]) put(k, [1.265, 1.16, z], [1, .3, 0], () => { k.at(0, .012, 0, () => brick(k, .08, .024, .05)); k.at(.03, .03, 0, () => brick(k, .02, .04, .03)) })
  }); return id
}
/** The engine deck: seven flat pads behind the turret, the two covers with twelve long ridges (one, five pairs, one) between their hinge bars, the hoods of the air slots on both sides. */
export function matildaDeck(k) {
  for (let i = 0; i < 7; i++) k.at((i - 3) * .268, 1.35, -.98, () => { k.loft([{ y: 0, p: A.oblong(.19, .84, .05, 1) }, { y: .075, p: A.oblong(.2, .86, .06, 1) }, { y: .11, p: A.oblong(.13, .78, .05, 1) }], { low: false }); k.one(() => { k.at(0, -.0, 0, () => brick(k, .23, .02, .9, { m: 'ink' })) }) })
  const a = [1.385, -1.5], b = [1.185, -2.5], n = [0, 1, -.2], T = (x, t, h, fn) => put(k, [x, lerp(a[0], b[0], t) + h, lerp(a[1], b[1], t) - h * .2], n, fn, [0, .2, 1])
  T(0, .5, .002, () => k.plate(rect(1.72, 1.0), .012, { b: 0, m: 'frame' })); T(0, .5, .01, () => { k.one(() => { for (let i = 0; i < 6; i++) k.at((i - 2.5) * .268 + .0, .008, 0, () => brick(k, .03, .012, .96, { m: 'ink' })) }) })
  const ridge = (x, r) => T(x, .5, .012, () => lz(k, [[0, -.475], [r * .7, -.46], [r, -.42], [r, .43], [r * .75, .47], [0, .48]], { n: 9 })); k.one(() => { for (const x of [-2.93, 2.93]) ridge(x * .268, .068); for (let i = -2; i <= 2; i++) for (const d of [.052, -.052]) ridge(i * .268 + d, .05) })
  for (const t of [-.03, 1.01]) T(0, t, .03, () => { k.one(() => { for (let i = 0; i < 6; i++) k.at((i - 2.5) * .29, 0, 0, () => brick(k, .275, .05, .07)) }) }); k.mirror(() => { k.at(.62, 1.2, -2.6, () => { k.lathe([[.032, -.06], [.032, .05], [0, .055]], { n: 8 }); k.at(-.02, .06, 0, () => lx(k, [[.018, -.13], [.018, .05], [0, .05]], { n: 6, m: 'metal' })) }) })
  // the air slots and their hoods, hinged on the deck and rounded to the outside
  k.mirror(() => { k.at(0, 0, -1.1, () => A.prism(k, [[.44, 1.4], [-.44, 1.4], [-.44, 1.3], [.44, 1.3]].map(([z, y]) => [z, y, 1.2]), { b: 0, m: 'ink' })); const H = [[.93, 1.36], [.98, 1.42], [1.07, 1.445], [1.17, 1.42], [1.25, 1.35], [1.275, 1.285]], sh = (z, d) => [...H, ...[...H].reverse().map(([x, y]) => [x - .02, y - .022])].map(([x, y]) => [x + d, y, z]); skin(k, [sh(-.64, 0), sh(-1.56, 0)], { soft: false }); k.one(() => { for (const z of [-.66, -1.1, -1.54]) k.at(0, 0, z, () => A.prism(k, [[.012, 0], [-.012, 0]].flatMap(([z]) => [[z, 1.31], [z, 1.41]]).map(([z, y]) => [z, y, 1.2]).slice(0, 0).concat([[.01, 1.3, 1.24], [.01, 1.41, 1.12], [-.01, 1.41, 1.12], [-.01, 1.3, 1.24]]), { b: 0, m: 'frame' })) }) })
}
/** The back: a thick rolled beam with two towing eyes, two lugs below it, two silencers lying across in their bands, the lagged pipes that come down from the deck. */
export function matildaStern(k) {
  const B = [[-2.5, 1.16], [-2.64, 1.145], [-2.74, 1.09], [-2.79, 1.0], [-2.79, .9], [-2.75, .8], [-2.5, .8]]; skin(k, [across(B, .86), across(B, -.86)], { soft: true }); A.prism(k, [[-2.55, .82], [-2.55, .36], [-2.4, .28], [-2.3, .3], [-2.3, .82]], { w: 1.5, b: 0 })
  k.mirror(() => {
    put(k, [.355, .97, -2.79], [0, .12, -1], () => { k.plate([[.085, .11], [.085, -.11], [0, -.14], [-.1, -.1], [-.13, 0], [-.1, .1], [0, .14]], .035, { b: .01 }); k.at(-.045, .036, 0, () => { k.lathe([[.045, 0], [.06, .0], [.06, .02], [.045, .025]], { n: 10 }); k.lathe([[.045, .004], [0, .004]], { n: 10, m: 'ink' }) }); k.one(() => { for (const z of [.075, 0, -.075]) k.at(.055, .035, z, () => k.lathe([[.018, 0], [.016, .02], [0, .024]], { n: 6 })) }) })
    k.at(.42, .78, -2.68, () => { A.prism(k, [[.1, .04], [-.07, .04], [-.07, -.06], [-.02, -.13], [.03, -.06]], { w: .04, b: .008 }); k.at(.021, -.06, -.02, () => lx(k, [[.02, 0], [0, .002]], { n: 7, m: 'ink' })) })
    pipe(k, [[.9, 1.405, -1.45], [.98, 1.4, -1.6], [1.0, 1.26, -2.3], [1.0, 1.17, -2.6], [.95, 1.02, -2.76], [.83, .9, -2.83], [.77, .78, -2.82], [.72, .66, -2.74], [.66, .6, -2.68]], .042, 'rubber', 7); k.one(() => { for (const [x, y, z, t] of [[.99, 1.375, -1.75, .2], [1.0, 1.21, -2.46, .3]]) k.at(x, y, z, () => lz(k, [[.043, -.025], [.052, -.025], [.052, .025], [.043, .025]], { n: 10, m: 'frame' }), [-t, 0, 0]) })
  })
  for (const [y, z] of [[.66, -2.7], [.46, -2.66]]) k.at(0, y, z, () => { lx(k, [[0, -.66], [.07, -.66], [.085, -.64], [.085, .64], [.07, .66], [0, .66]], { n: 14, m: 'frame', hi: [2, 3] }); k.one(() => { for (const x of [.24, -.24]) k.at(x - .025, 0, 0, () => lx(k, [[.086, 0], [.092, 0], [.092, .05], [.086, .05]], { n: 14 })) }) })
  k.one(() => { for (let i = 0; i < 8; i++) put(k, [(i - 3.5) * .19, .37, -2.552], [0, 0, -1], () => bolt(k, .014)) })
}
/** A lamp on the inner wall of a mudguard. hat: an old steel helmet hangs over it, as crews did against the glint. */
export function matildaLamp(k, hat = false) {
  lz(k, [[0, -.12], [.07, -.1], [.12, -.02], [.135, .04], [.135, .065], [.118, .07]], { n: 16, hi: [3] }); lz(k, [[.12, .062], [0, .068]], { m: 'frame', n: 14 }); k.at(0, 0, .068, () => brick(k, .12, .035, .006, { m: 'glass' })); k.at(.09, -.04, -.05, () => brick(k, .14, .04, .04)); k.at(-.13, -.06, .0, () => pipe(k, [[0, .1, 0], [-.01, 0, .0], [.03, -.1, -.03]], .009, 'frame', 4))
  if (hat) k.at(0, .01, .085, () => helmet(k), [PI / 2 - .1, 0, 0])
}
/** A British steel helmet lying on a surface, Y out of it: a broad, nearly flat brim, 0.30 m across, and a low round crown that takes up two thirds of it. */
export const helmet = (k, m = 'frame') => { k.lathe([[.146, 0], [.152, .004], [.15, .011], [.106, .027]], { n: 20, hi: [2], m }); k.lathe([[.109, .02], [.107, .04], [.097, .067], [.075, .091], [.042, .106], [0, .111]], { n: 18, soft: true, m }) }

// ---------------------------------------------------------------- the turret, in the same metres as the hull
const FOOT = [[0, .93], [.56, .96], [.75, .93], [.87, .72], [.93, .49], [.95, .26], [.88, -.03], [.75, -.26], [.55, -.45], [.32, -.56], [0, -.58]]
const HEAD = [[0, .9], [.56, .9], [.68, .76], [.73, .6], [.77, .35], [.75, .12], [.68, -.1], [.52, -.31], [.3, -.43], [.1, -.475], [0, -.48]]
/** The cast turret of the Matilda II with its window for the gun, strips with four bolts beside it, lifting eyes, the swelling on the back, the port and the visor on the right. */
export function matildaTurret(k) {
  k.at(0, 0, .28, () => k.lathe([[.73, 1.33], [.73, 1.375], [.69, 1.38], [.69, 1.44]], { n: 30, hi: [1] }))
  A.shell(k, [A.slice(FOOT, 1.42), A.slice(FOOT.map(([x, z], i) => [lerp(x, HEAD[i][0], .5) + (x ? .01 : 0), lerp(z, HEAD[i][1], .5)]), 1.76), A.slice(HEAD.map(([x, z]) => [x * 1.005, z]), 2.065), A.slice(HEAD.map(([x, z]) => [x * .985, lerp(z, .2, .02)]), 2.1)], { soft: true, b: 0, floor: false })
  A.prism(k, [[.93, 2.095], [.93, 2.103], [-.44, 2.103], [-.44, 2.095]], { w: .5, b: 0 })
  // the front: two round cheeks, a lip above and one below, and the dark hollow between them
  const C = [[.9, 2.12], [1.2, 2.1], [1.28, 2.0], [1.34, 1.86], [1.35, 1.76], [1.31, 1.66], [1.24, 1.55], [1.2, 1.42], [.9, 1.42]], q = (f, d = 0) => C.map(([z, y]) => [lerp(.94, z, z < .93 ? 1 : f), y - d * (y > 2 ? 1 : 0)])
  k.mirror(() => skin(k, [across(q(1), .42), across(q(.97), .455), across(q(.8), .52), across(q(.5), .57), across(q(.16), .6)], { soft: true }))
  skin(k, [[[.9, 2.12], [1.2, 2.1], [1.28, 2.0], [1.24, 1.985], [.9, 1.985]], 1].slice(0, 1).flatMap(P => [across(P, -.43), across(P, .43)]), {}); { const P = [[.9, 1.61], [1.29, 1.61], [1.3, 1.64], [1.24, 1.55], [1.2, 1.42], [.9, 1.42]]; skin(k, [across(P, -.43), across(P, .43)], {}) }
  k.at(0, 1.79, .955, () => brick(k, .86, .42, .01, { m: 'ink' })); k.one(() => { for (const x of [.36, 0, -.36]) k.at(x, 2.115, 1.06, () => A.prism(k, [[-.1, 0], [-.1, .012], [.15, .03], [.15, -.03]], { w: .055, b: .006 })) })
  k.mirror(() => {
    for (const [y0, y1] of [[1.46, 2.08]]) { const a = [.607, y0, .97], b = [.6, y1, .912]; put(k, [.604, (y0 + y1) / 2, .945], [.35, .05, .94], () => k.plate(rect(.075, .62, .015), .02, { b: .006 }), sub(b, a)) } k.one(() => { for (const y of [1.5, 1.68, 1.86, 2.03]) put(k, [.61, y, lerp(.985, .935, (y - 1.46) / .62)], [.35, .05, .94], () => k.lathe([[.024, 0], [.022, .016], [0, .026]], { n: 7 })) })
    eye(k, [.82, 1.84, .5], [1, .27, .12])
  })
  // the swelling behind, left of the middle, with the third eye; the flat upright part above it
  skin(k, [[[.47, 1.44, -.46], [.38, 1.44, -.58], [.02, 1.44, -.62], [-.06, 1.44, -.5], [.2, 1.44, -.3]], [[.46, 1.86, -.4], [.37, 1.87, -.58], [.02, 1.87, -.6], [-.05, 1.86, -.46], [.2, 1.86, -.3]], [[.44, 1.95, -.34], [.36, 1.96, -.44], [.04, 1.96, -.46], [-.03, 1.95, -.4], [.2, 1.95, -.28]]], {}); eye(k, [.2, 1.72, -.605], [0, .03, -1])
  // the right back: a square port and the armoured cover of the visor
  A.on(k, [-.62, 1.88, -.26], [-.78, .1, -.62], () => { k.plate(rect(.19, .2, .03), .03, { b: .01 }); k.at(0, .03, 0, () => k.plate(rect(.12, .13, .02), .03, { b: .01 })); k.one(() => { for (const x of [.07, -.07]) k.at(x, .03, .08, () => bolt(k, .014)) }) })
}
/** A lifting eye: a plate with a round hole above a foot with three bolts. */
const eye = (k, at, n) => put(k, at, n, () => { k.plate([[.1, -.05], [.1, -.015], [.05, .025], [.045, .09], [.025, .12], [-.025, .12], [-.045, .09], [-.05, .025], [-.1, -.015], [-.1, -.05]], .028, { b: .006 }); k.at(0, .029, .07, () => k.lathe([[.026, 0], [0, 0]], { n: 9, m: 'ink' })); k.one(() => { for (const x of [.065, 0, -.065]) k.at(x, .028, -.028, () => bolt(k, .013)) }) })
/** The roof: the high cupola left of the middle with its bolted flange, two flaps and three hooks, the loader's hatch on the right, a strip across, the fan, a periscope, the blade of the vane. open: the flaps of the cupola stand up. */
export function matildaRoof(k, { open = false } = {}) {
  k.at(.27, 0, .015, () => {
    k.lathe([[.4, 2.09], [.4, 2.135], [.385, 2.145], [.335, 2.15]], { n: 26, hi: [1] }); k.lathe([[.335, 2.14], [.33, 2.33], [.32, 2.345], [open ? .29 : 0, 2.35]], { n: 26, hi: [1] }); k.one(() => ring(18, a => k.at(Math.sin(a) * .365, 2.146, Math.cos(a) * .365, () => k.lathe([[.013, 0], [0, .01]], { n: 5, m: 'frame' }))))
    if (open) { k.lathe([[.29, 2.35], [.29, 2.2], [0, 2.2]], { n: 20, m: 'ink' }); for (const s of [1, -1]) k.at(0, 2.35, s * .3, () => { k.at(0, .14, 0, () => { k.at(0, 0, 0, () => k.plate([[-.28, -.13], [-.27, .04], [-.16, .15], [.16, .15], [.27, .04], [.28, -.13]], .025, { b: .008 }), [PI / 2, 0, 0]); for (const x of [.16, -.16]) k.at(x, -.06, s * .01, () => brick(k, .05, .2, .03)) }, [s * .25, 0, 0]) }) }
    else { for (const s of [1, -1]) k.at(0, 2.35, 0, () => k.plate(Array.from({ length: 9 }, (_, i) => { const a = s * PI / 2 + (i / 8 - .5) * PI * .97; return [Math.cos(a) * .305, Math.sin(a) * .3] }), .018, { b: .006 })); for (const s of [1, -1]) for (const x of [.17, -.17]) k.at(x, 2.375, s * .28, () => { brick(k, .05, .025, .12); k.at(0, -.01, s * .05, () => lx(k, [[.018, -.045], [.018, .045]], { n: 6 })) }); k.at(-.02, 2.37, .1, () => periscope(k)) }
    k.one(() => { for (const a of [.35, 2.25, -2.1]) k.at(Math.sin(a + .9) * .335, 2.27, Math.cos(a + .9) * .335, () => k.tube([[0, .03, 0], [0, .035, .05], [0, -.01, .065], [0, -.03, .03]], .011, { n: 4, step: 2 }), [0, a + .9, 0]) })
  })
  k.at(-.53, 2.1, .12, () => { k.plate(rect(.36, .46, .02), .022, { b: .006 }); k.at(0, .022, -.03, () => pipe(k, [[0, 0, -.05], [0, .02, -.05], [0, .02, .05], [0, 0, .05]], .008, 'main', 4)); k.one(() => { for (const z of [.15, -.15]) k.at(-.18, .02, z, () => { brick(k, .1, .02, .07); k.at(-.02, .01, -.04, () => lz(k, [[.014, 0], [.014, .08]], { n: 6 })) }) }) })
  k.at(-.06, 2.112, .45, () => brick(k, 1.1, .022, .035)); k.at(-.27, 2.1, .66, () => { k.lathe([[.1, 0], [.1, .018], [.07, .035], [0, .04]], { n: 14, hi: [1] }); k.at(0, .038, 0, () => bolt(k, .014)) })
  k.at(.17, 2.1, .7, () => { k.lathe([[.11, 0], [.11, .02], [0, .024]], { n: 14, hi: [1] }); k.at(0, .024, 0, () => periscope(k)) })
  k.at(.46, 2.11, .8, () => k.plate([[-.06, .0], [-.05, .06], [-.006, .1], [-.002, .26], [.006, .26], [.01, .1], [.08, .0]].map(([a, b]) => [a, b]), .012, { b: 0 }), [-PI / 2, 0, PI / 2])
}
const periscope = k => { k.at(0, .03, 0, () => brick(k, .13, .07, .08, { m: 'ink' })); k.at(0, .07, .0, () => brick(k, .18, .014, .14), [-.15, 0, 0]) }
/** The bracket of the smoke tubes on the right wall, empty: a plate with two claws and a slanted bar. Y out of the wall, front at -X. */
const smokeRack = k => { k.plate(rect(.2, .2, .02), .02, { b: .006 }); for (const z of [.05, -.06]) k.at(.08, .05, z, () => { brick(k, .15, .05, .05, { m: 'frame' }); k.at(.05, .03, 0, () => brick(k, .05, .1, .07, { m: 'frame' })) }); k.at(-.12, .03, .02, () => brick(k, .03, .03, .25), [0, .35, 0]); k.at(.1, .06, -.14, () => brick(k, .1, .07, .08)) }
/** Two wide smoke tubes side by side in that bracket, steep: they throw up and ahead. Y out of the wall, front at -X. */
export const matildaSmoke = k => { k.plate(rect(.16, .26, .02), .02, { b: .006 }); k.at(.02, .1, -.02, () => brick(k, .05, .2, .04, { m: 'frame' })); for (const y of [.075, .19]) A.on(k, [0, y, -y * .35], [-.43, .05, .9], () => { k.lathe([[0, -.2], [.03, -.2], [.035, -.14], [.056, -.13], [.056, .17], [.049, .17], [.049, .1]], { n: 14, hi: [4, 5] }); k.lathe([[.05, .1], [0, .1]], { n: 12, m: 'ink' }); k.at(0, -.24, 0, () => k.lathe([[.012, 0], [.012, .06]], { n: 5, m: 'metal' })) }, [0, 1, 0]) }

// ---------------------------------------------------------------- the gun. y = 0 is its axis, z = 0 the trunnions, 1.0 in front of the cupola
/** The 2-pounder of British tanks in metres: a thick sleeve, a plain thin barrel without a brake. from and tip: where it leaves the mantlet and where it ends. Returns the muzzle. */
export function gun2pdr(k, { from = .2, sleeve = .56, tip = 1.53 } = {}) {
  k.moving('recoil', [0, 0, from], () => A.barrel(k, [[from, .052], [sleeve, .05], [sleeve, .039], [tip - .5, .035], [tip - .04, .033], [tip - .035, .037], [tip, .037]], { bore: .02, n: 14 })); return [0, 0, tip]
}
/** The thick cast mantlet inside the window: flat on the right with the square hole of the machine gun, swollen around the gun, a round sight hole on the left. mg: its barrel is mounted. */
export function matildaMantlet(k, { mg = false } = {}) {
  const S = (x, t, b, z) => [[x, t, -.04], [x, t, z - .06], [x, t - .05, z], [x, b + .05, z], [x, b, z - .06], [x, b, -.04]]; skin(k, [S(-.375, .17, -.13, .17), S(-.35, .2, -.15, .2), S(-.14, .2, -.14, .2), S(-.08, .21, -.19, .22), S(.08, .21, -.19, .22), S(.17, .17, -.15, .2), S(.35, .13, -.14, .18), S(.375, .1, -.11, .15)], {})
  lz(k, [[.125, .15], [.125, .235], [.11, .25], [.06, .255]], { n: 18, hi: [1] }); k.at(-.02, .09, .25, () => lz(k, [[.02, 0], [.016, .016], [0, .018]], { n: 7, m: 'frame' }))
  k.at(-.26, .0, .2, () => brick(k, .075, .075, .006, { m: 'ink' })); k.at(.3, 0, .165, () => { lz(k, [[.05, 0], [.05, .03], [.042, .035], [.02, .03]], { n: 12 }); lz(k, [[.022, .032], [0, .032]], { n: 8, m: 'ink' }) })
  if (mg) k.at(-.26, 0, .18, () => lz(k, [[.02, 0], [.02, .12], [.014, .13], [.014, .24], [.02, .25], [.02, .27], [0, .27]], { n: 8, m: 'frame' }))
}
/** A mast with its flags on the right back of the turret: flags: [height, colour slot, how far the tip hangs below the top, how far it blows back]. */
function mast(k, h, flags, lean = 0) {
  k.at(-.47, 2.02, -.42, () => { k.at(.02, .0, .05, () => brick(k, .12, .02, .14)); k.lathe([[.04, .01], [.04, .03], [.025, .05], [.022, .12], [.03, .14], [0, .16]], { n: 8, m: 'frame' }); k.at(0, .14, 0, () => { k.lathe([[.011, 0], [.007, h], [0, h]], { n: 5, m: 'frame' }); flags.forEach(([y, m, down = .2, back = .15]) => { k.one(() => { A.begin(k, m); const P = [[0, y, 0], [0, y - .17, 0], [.02, y - down, -back]], n = [1, 0, .08]; k.tri(P[0], P[1], P[2], unit(n)); k.tri(P[0], P[2], P[1], unit(n.map(v => -v))) }) }) }, [0, 0, lean]) })
}

// ---------------------------------------------------------------- paint
/** Colours of the three-colour pattern of 1940-41: light stone, silver grey, slate. Canvas and lagging are 'rubber': this tank has no tyres. */
export const CAUNTER = { main: '#cfae78', frame: '#54574a', trim: '#66705f', panel: '#aab59a', metal: '#8b8272', rubber: '#a8946a', glow: '#ffc54a', accent: '#f4f1e6', ink: '#15140f', glass: '#b6d0d2' }
// Seen from the side. Left (after another tank of the battalions in the desert): stone at the foot, a silver-grey wedge above it, a slate wedge from the top edge down to the front.
// Right (T6980 itself): stone, silver grey from a line that falls from the platform to the front axle, a slate corner at the foot of the mudguard.
const HULL = [
  sideField('trim', 1, [[2.9, 1.13], [1.15, 1.13], [1.15, 1.07], [2.3, .68], [2.9, .5]], .83), sideField('panel', 1, [[2.9, 1.12], [-2.05, 1.12], [-2.05, 1.07], [1.7, .5], [2.9, .3]], 1.24),
  frontField('trim', [[-1.32, 1.0], [-.86, .62], [-.86, .55], [-1.32, .55]], 2.28), sideField('panel', -1, [[.72, 1.115], [2.9, 1.115], [2.9, .3], [2.34, .5]], .83), sideField('panel', -1, [[-.9, 1.115], [-2.9, 1.115], [-2.9, .9], [-2.4, .9]], .83),
  // right: slate with the name on the cast plate, silver grey with the number, stone behind; left: silver grey along the whole side, slate and stone on the cast plate
  sideField('trim', -1, [[.8, 1.1], [.8, 1.36], [1.42, 1.36], [1.5, 1.1]], .8), sideField('panel', -1, [[.8, 1.1], [.8, 1.36], [-.75, 1.36], [-.1, 1.1]], 1.0),
  sideField('trim', 1, [[.78, 1.36], [1.03, 1.36], [1.15, 1.1], [.78, 1.1]], .8), sideField('panel', 1, [[.78, 1.36], [.78, 1.1], [-2.6, 1.1], [-2.2, 1.36]], .9), sideField('panel', 1, [[1.3, 1.36], [1.6, 1.36], [1.6, 1.1], [1.36, 1.1]], .75),
  // the deck, slanted across the ridges
  topField('panel', [[1.0, -1.0], [1.0, -1.9], [-.2, -3], [-.9, -3], [.5, -1.0]], 1.1), topField('trim', [[-.2, -.5], [.5, -.5], [-.5, -2.2], [-1.3, -2.2]], 1.1),
  // the glacis: slate above, then stone; silver grey on the left of it
  frontField('trim', [[-.84, 1.2], [.34, 1.2], [.2, .9], [-.62, .9], [-.84, 1.0]], 1.5), frontField('panel', [[.34, 1.25], [.84, 1.25], [.84, .68], [.34, .72], [.2, .9]], 1.45),
]
const TURRET = [
  // right: silver grey, stone behind, slate in front; left: stone in front, silver grey behind
  sideField('panel', -1, [[.9, 2.1], [-.05, 2.1], [-.45, 1.42], [.98, 1.42]], .5), sideField('panel', 1, [[.55, 2.1], [-.8, 2.1], [-.8, 1.42], [.62, 1.42]], .0),
  frontField('trim', [[-.64, 2.2], [-.3, 2.2], [-.46, 1.4], [-.64, 1.4]], .93), frontField('panel', [[-.3, 2.2], [.12, 2.2], [-.12, 1.4], [-.46, 1.4]], .93),
  topField('trim', [[-.2, .5], [.8, .2], [.8, -.5], [.15, -.5]], 2.08), topField('panel', [[-.9, .9], [-.35, .9], [-.35, -.6], [-.9, -.6]], 2.08),
]
const GUN = [frontField('trim', [[-.5, 2.0], [-.2, 2.0], [-.08, 1.86], [-.1, 1.5], [-.5, 1.5]], .9)]

const LATER = [
  ...[1, -1].map(s => sideField('panel', s, [[2.9, 1.12], [-2.05, 1.12], [-2.05, 1.07], [1.7, .62], [2.9, .4]], 1.24)), ...[1, -1].map(s => sideField('trim', s, [[1.05, 1.1], [1.25, 1.36], [1.6, 1.36], [1.6, 1.1]], .7)),
  topField('panel', [[1.3, -.7], [1.3, -1.9], [-.2, -3], [-1.0, -3], [.5, -.7]], 1.1), topField('trim', [[-.2, -.5], [.5, -.5], [-.5, -2.2], [-1.3, -2.2]], 1.1),
  frontField('panel', [[-.2, 1.25], [.84, 1.25], [.84, .68], [.1, .72]], 1.45),
]
const LATER_TURRET = [
  sideField('panel', -1, [[.42, 2.1], [-.8, 2.1], [-.8, 1.42], [.72, 1.42]], .0), sideField('panel', 1, [[.3, 2.1], [-.8, 2.1], [-.8, 1.42], [.6, 1.42]], .0), frontField('panel', [[-.64, 2.2], [-.46, 2.2], [-.3, 1.4], [-.64, 1.4]], .93), sideField('trim', 0, [[.3, 2.14], [-.5, 2.14], [-.5, 2.45], [.05, 2.45]]),
]
/** Places on the side plate of the upper hull (right) at z and height y, and on the cast plate in front of it: u from the corner at the side plate to the front, v from its foot up; CAST: the way that one looks. */
const sidePlate = (z, y) => [-lerp(1.285, 1.21, (y - 1.09) / .25), y, z], castPlate = (u, v) => [-lerp(lerp(1.285, 1.0, u), lerp(1.18, .93, u), v), lerp(1.09, 1.33, v), lerp(lerp(.84, 1.42, u), lerp(.82, 1.33, u), v)], CAST = [-.86, .28, .44]
/** The bent hook for the lamp cable on the left of the turret. */
const hook = k => k.at(.77, 1.62, -.2, () => pipe(k, [[0, 0, 0], [.16, -.02, -.02], [.22, .1, -.03], [.27, .12, -.03], [.3, -.03, -.03]], .016, 'frame', 5))

/** A whole Matilda II. guard, rivet: see matildaSkirt. hull, turret, gun: the fields of its paint. more: what else lies on the hull and hangs on the turret. */
function build(rig, { guard, rivet, hull, turret, gun, open, mg, body, head }) {
  matildaGear(rig); let id, skirt
  rig.add('body', null, k => inHull(k, () => {
    fields(k, hull, () => { k.mirror(s => { const n = matildaSkirt(k, { guard, rivet }); if (s < 0) skirt = n }); matildaNose(k); id = matildaUpper(k); matildaDeck(k); matildaStern(k); body.fields?.(k) }, [0, -UP, 0]); body.plain(k, id, skirt)
  }))
  const at = [0, 1.42, .28], tur = rig.node(null, [0, (at[1] + UP) * M, at[2] * M]), inTurret = (k, fn) => real(k, () => k.at(-at[0], -at[1], -at[2], fn))
  rig.add('turret', tur, k => inTurret(k, () => { fields(k, turret, () => { matildaTurret(k); matildaRoof(k, { open }); head.fields?.(k) }, at); head.plain(k) }))
  rig.main = rig.add('main', rig.node(tur, [0, .34 * M, .72 * M]), k => { let e; real(k, () => { fields(k, gun, () => matildaMantlet(k, { mg }), [0, 1.76, 1.0]); e = gun2pdr(k) }); return { mouth: [e.map(v => v * M)] } })
  return { tur }
}

// Matilda II, T6980 "Gamecock" of the 7th Royal Tank Regiment in the Western Desert, 19 December 1940: stone, silver grey and slate in straight-edged fields; the smooth rolled nose, skirts with five mud chutes over small steel wheels, the long front mudguards of that winter with helmets hung over the lamps, the thick round turret with a high cupola and the thin 2-pounder.
models['uk-matilda-2'] = { family: 'uk-matilda', real: true, paint: CAUNTER, build(rig) {
  return build(rig, {
    guard: 'long', hull: HULL, turret: TURRET, gun: GUN,
    body: {
      fields(k) { k.mirror(() => k.at(.68, .92, 2.24, () => matildaLamp(k, true))) },
      plain(k, id) {
        for (const s of [1, -1]) k.at(s * 1.06, 1.1, 1.72, () => matildaRack(k), [.07, 0, 0])
        // right: name and number, a helmet on the plate, the flap that stands upright on the back
        put(k, sidePlate(.5, 1.28), [-1, .3, 0], () => name(k, 'T.6980', .085, { on: id })); put(k, castPlate(.2, .45), CAST, () => name(k, 'GAMECOCK', .085, { on: id }))
        put(k, castPlate(.62, .5), CAST, () => k.at(0, .03, 0, () => helmet(k))); k.at(-1.07, 1.28, -2.56, () => brick(k, .44, .34, .025))
        // left: the shackle bolted to the nose with five bars behind it, rope and a lamp box on the mudguard
        put(k, [.52, .775, 2.03], [0, .8, .6], () => { k.one(() => { for (let i = 0; i < 5; i++) k.at((i - 2) * .05, .04, .19, () => brick(k, .018, .03, .3, { m: 'frame' })) }); kit(k, [0, .05, -.02], [0, 1, 0], () => A.shackle(k, { w: .2, l: .34, r: .045 })); for (const z of [.0, -.13]) k.at(-.06 - z * .4, .05, z, () => k.lathe([[.032, 0], [.03, .04], [0, .045]], { n: 6, m: 'metal' })) })
        k.at(1.17, 1.2, 1.28, () => { brick(k, .1, .18, .12); k.at(0, .11, 0, () => brick(k, .07, .05, .08, { m: 'frame' })) }); k.one(() => { for (const d of [0, .03, .06]) k.tube([[.86, 1.35, 1.05], [.93, 1.3 + d * .3, 1.4], [1.0 + d, 1.14, 1.62], [1.05 + d, 1.13, 1.86 - d], [.97 + d, 1.13, 1.9], [.93 + d, 1.14, 1.65]], .014, { n: 4, m: 'rubber', step: 3 }) })
        // folded canvas in front of the right lamp
        put(k, [-.5, .74, 2.12], [0, .8, .6], () => { k.at(0, .03, 0, () => brick(k, .2, .06, .15, { m: 'rubber' }), [0, .3, 0]); k.at(.05, .07, -.05, () => brick(k, .16, .05, .1, { m: 'rubber' }), [0, -.3, .1]) })
      },
    },
    head: {
      fields(k) { put(k, [-.8, 1.91, .22], [-1, .2, 0], () => smokeRack(k)) },
      plain(k) {
        put(k, [-.84, 1.74, .44], [-1, .2, .1], () => helmet(k), [0, 1, 0]); hook(k)
        put(k, [.57, 2.25, -.02], [1, .25, .2], () => helmet(k)); mast(k, 1.5, [[1.43, 'trim', .19, .07]])
      },
    },
  })
} }

// Matilda II, T6849 "Defiance" near Tobruk, 28 November 1941, with the two pennants of a leader on its aerial: the same tank a year later, with short front mudguards, a row of rivets along the skirts, two smoke tubes over two helmets on the right of the turret, the flaps of the cupola open and the barrel of the machine gun beside the gun.
models['uk-matilda-2-command'] = { family: 'uk-matilda', real: true, paint: { ...CAUNTER, main: '#d3b98c', panel: '#b3b79c', trim: '#7b8069' }, build(rig) {
  return build(rig, {
    guard: 'short', rivet: true, hull: LATER, turret: LATER_TURRET, gun: null, open: true, mg: true,
    body: {
      fields(k) { k.mirror(() => k.at(.68, .92, 2.24, () => matildaLamp(k))) },
      plain(k, id, skirt) {
        for (const s of [1, -1]) { k.at(s * 1.06, 1.1, 1.72, () => matildaRack(k), [.07, 0, 0]); k.at(s * .45, .70, 2.22, () => A.on(k, [0, 0, 0], [0, .75, .66], () => kit(k, [0, .05, 0], [0, 1, 0], () => A.shackle(k, { w: .2, l: .34, r: .045 })))) }
        put(k, sidePlate(.52, 1.255), [-1, .3, 0], () => name(k, 'T.6849', .1, { on: id })); put(k, [-SKIRT, .985, -.05], [-1, 0, 0], () => name(k, 'DEFIANCE', .085, { on: skirt }))
        // the bar with its grip on the foot of the cast plate, a roll of canvas behind the air hood, a tin on the back
        put(k, castPlate(.45, .12), CAST, () => k.at(0, .03, 0, () => lx(k, [[0, -.15], [.016, -.14], [.016, .14], [0, .15]], { n: 7, m: 'frame' }))); k.at(.6, 1.45, -.9, () => { lx(k, [[0, -.32], [.09, -.3], [.095, 0], [.09, .3], [0, .32]], { n: 10, m: 'rubber' }); k.one(() => { for (const x of [.17, -.2]) k.at(x, 0, 0, () => lx(k, [[.097, 0], [.1, 0], [.1, .03], [.097, .03]], { n: 10, m: 'frame' })) }) })
      },
    },
    head: {
      plain(k) {
        put(k, [-.83, 1.84, .26], [-1, .25, 0], () => { matildaSmoke(k); k.at(.06, .07, -.3, () => lz(k, [[0, -.13], [.07, -.12], [.085, 0], [.075, .1], [0, .12]], { n: 8, m: 'rubber' }), [0, .2, 0]) }); put(k, [-.8, 1.9, .5], [-1, .2, .15], () => k.at(0, .01, 0, () => helmet(k, 'main'))); put(k, [-.85, 1.66, .46], [-1, .2, .15], () => k.at(0, .01, 0, () => helmet(k, 'main')))
        put(k, [-.845, 1.56, .72], [-1, .25, .35], () => { A.begin(k, 'accent'); const P = (q, i) => [Math.sin(i / 3 * PI * 2) * q, .012, Math.cos(i / 3 * PI * 2) * q]; for (let i = 0; i < 3; i++) k.quad(P(.11, i), P(.11, i + 1), P(.06, i + 1), P(.06, i), [0, 1, 0]) })
        // left: a helmet and a bag at the front edge, the rolled canvas in its frame
        put(k, [.82, 1.75, .62], [1, .15, .3], () => { k.at(0, .01, 0, () => helmet(k, 'main')); k.at(.02, .05, -.2, () => brick(k, .12, .09, .2, { m: 'rubber' })) }); hook(k)
        k.at(.83, 1.66, .0, () => lz(k, [[0, -.3], [.1, -.28], [.12, -.1], [.115, .2], [.09, .28], [0, .3]], { n: 9, m: 'rubber' }), [0, -.3, 0]); mast(k, 1.3, [[1.23, 'frame', .2, .16], [.84, 'frame', .33, .11]])
      },
    },
  })
} }
/** Names and numbers in painted letters, each from strokes on a field 2 wide and 4 high. h: how high, on: the id of the plate below. In metres, +Z up. */
const LETTERS = { T: '04-24 14-10', H: '00-04 24-20 02-22', R: '00-04-24-22-02 12-20', U: '04-00-20-24', L: '04-00-20', '.': '00-01', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-12-21-10-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22', A: '00-04-24-20 02-22', C: '24-14-03-01-10-20', E: '24-04-00-20 02-22', F: '24-04-00 02-22', D: '00-04-14-23-21-10-00', G: '24-04-00-20-22-12', I: '10-14', K: '04-00 24-02-20', M: '00-04-12-24-20', N: '00-04-20-24', O: '00-20-24-04-00', S: '24-14-03-21-10-00' }
export function name(k, text, h = .1, { m = 'accent', on } = {}) {
  const u = h / 4, w = h * .17, step = 2.9 * u; let W = 0; const at = [...text].map(c => (W += c === '.' ? step * .4 : step) - (c === '.' ? step * .4 : step)) // a full stop takes little room
  painted(k, on, () => k.one(() => { A.begin(k, m); [...text].forEach((c, i) => { const x0 = W / 2 - at[i]; for (const l of (LETTERS[c] ?? '').split(' ')) { const P = l.split('-').map(q => [x0 - q[0] * u, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .007, z]), [0, 1, 0]) } } }) }))
}
