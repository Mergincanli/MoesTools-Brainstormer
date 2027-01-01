// The Czech 38(t) line in German hands: the Hetzer, and the running gear that all of the line share in kind. One metre is 1.7, +X is the left side, z = 0 the middle of the tracks.
// Made to be used again: gear38 (the running gear, with its sizes as numbers), wheel38, sprocket38, sprocketJ, idler38, castSkin (cast shapes with camouflage); of the Hetzer hullJ, skirtsJ, collarJ, gunJ, onSideJ, onDeckJ, onRoofJ, onFrontJ.
import { rect } from '../../shape.js'
import { sheet as folded, unit, cross, sub, dot, mean } from '../../forms.js'
import * as A from './armour.js'
import { plates, mgShield3 } from './de-stug.js'
import { YELLOW } from './fr-hotchkiss.js'

export const models = {}
const PI = Math.PI, sheet = (k, p, h, o) => folded(k, p, h, { b: h * .4, ...o })
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 18, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const holes = (k, n, R, r, x, from = 0) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [0, .006]], { m: 'ink', n: 8 })), from))
// ================================================================ the running gear
/** The large single wheel: a thin dish in a rubber tyre, bolts around its rim and its cap. rim, hub: how many bolts on each, or 0. */
export function wheel38(k, r, { th = .22, tyre = .1, rim = 24, cap = .36, hub = 12, bolt = .026 } = {}) {
  const h = th / 2, q = r - tyre
  lx(k, [[q, -h], [r - .015, -h], [r, -h + .02], [r, h - .02], [r - .015, h], [q, h]], { m: 'rubber', n: 22 }); lx(k, [[0, -h - .004], [q + .01, -h - .004]], { m: 'frame', n: 8 })
  lx(k, [[q + .01, h + .012], [q - .07, h + .014], [q - .09, h - .03], [r * (cap + .08), h - .01], [r * cap, h + .045], [r * .24, h + .05], [r * .2, h + .1], [0, h + .11]], { m: 'main', n: 22, hi: [0, 3] })
  if (rim) k.one(() => ring(rim, a => k.at(h + .012, Math.cos(a) * (q - .03), Math.sin(a) * (q - .03), () => lx(k, [[.026, 0], [0, .026]], { n: 4 })))); if (hub) k.one(() => ring(hub, a => k.at(h + .046, Math.cos(a) * r * (cap - .045), Math.sin(a) * r * (cap - .045), () => lx(k, [[bolt, 0], [0, bolt]], { n: 4 }))))
}
/** The drive wheel: a toothed ring with a flat dish in it, n holes in the dish. */
export function sprocket38(k, r, { n = 8, teeth = 19, x = .2, hole = .055, at = .4 } = {}) {
  lx(k, [[r * .62, -.05], [r, -.05], [r, .05], [r * .62, .05]], { m: 'metal', n: 20 }); k.one(() => ring(teeth, a => k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.02, p: rect(.09, .1) }, { y: .09, p: rect(.07, .045) }], { m: 'metal', low: false }), [a, 0, 0])))
  lx(k, [[r * .9, .04], [r * .93, x - .02], [r * .9, x], [r * .72, x], [r * .66, x - .05], [r * .24, x - .04], [r * .22, x + .03], [r * .14, x + .07], [0, x + .07]], { m: 'main', n: 22, hi: [1, 5] }); holes(k, n, r * at, hole, x - .04); k.one(() => ring(n, a => k.at(x, Math.cos(a) * r * .81, Math.sin(a) * r * .81, () => lx(k, [[.03, 0], [0, .03]], { n: 5 })), PI / n))
}
/** The drive wheel of the Hetzer: a wide smooth dish with a thin lip that nearly hides the teeth, eight round holes and a cap with bolts. */
export function sprocketJ(k, r, { n = 8, teeth = 19, hole = .078, at = .59 } = {}) {
  lx(k, [[r * .62, -.05], [r, -.05], [r, .05], [r * .62, .05]], { m: 'metal', n: 20 }); k.one(() => ring(teeth, a => k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.02, p: rect(.09, .1) }, { y: .09, p: rect(.07, .045) }], { m: 'metal', low: false }), [a, 0, 0])))
  lx(k, [[r * .9, .04], [r * .95, .15], [r * .95, .19], [r * .9, .2], [r * .87, .17], [r * .32, .19], [r * .3, .25], [r * .26, .28], [0, .285]], { m: 'main', n: 24, hi: [2, 6] }); k.one(() => ring(n, a => k.at(.18, Math.cos(a) * r * at, Math.sin(a) * r * at, () => lx(k, [[hole, 0], [0, .012]], { m: 'ink', n: 10 })))); k.one(() => ring(8, a => k.at(.28, Math.cos(a) * r * .22, Math.sin(a) * r * .22, () => lx(k, [[.024, 0], [0, .024]], { n: 4 }))))
}
/** The idler at the back: a dish with a ring of round holes. */
export function idler38(k, r, { n = 12, hole = .045, at = .7, x = .14 } = {}) {
  lx(k, [[r * .84, -x], [r - .02, -x], [r, -x + .03], [r, x - .03], [r - .02, x], [r * .86, x]], { m: 'metal', n: 20, hi: [3] }); lx(k, [[r * .87, x], [r * .82, x - .03], [r * .46, x - .02], [r * .42, x + .03], [r * .2, x + .05], [r * .16, x + .09], [0, x + .09]], { m: 'main', n: 18, hi: [2] }); lx(k, [[0, -x + .01], [r * .9, -x + .01]], { m: 'frame', n: 10 }); holes(k, n, r * at, hole, x - .026)
}
/** A packet of leaf springs between two wheels, on its bracket: what shows between them. */
const spring38 = k => { for (let i = 0; i < 4; i++) k.at(0, .1 - i * .055, 0, () => A.brick(k, .16, .045, 1.3 - i * .24, { m: 'frame' })); A.prism(k, [[-.15, -.16], [.15, -.16], [.12, .3], [-.12, .3]], { w: .24, b: .025 }); k.at(.12, .06, 0, () => lx(k, [[.07, 0], [.07, .04], [0, .06]], { n: 8 })) }
/**
 * The running gear of the 38(t) line: four large wheels in two pairs with leaf springs between them, the drive wheel high in front, one or two small rollers.
 * half, w: the middle and the width of a track; y, r: the axles and radius of the wheels; at: their z; sprocket, idler: [z, y, r]; rollers: [[z, y]...]; springs: their z; wheel, front, back: looks.
 */
export const gear38 = (rig, { half = 1.5, w = .5, y = .775, r = .64, at = [2.08, .69, -.88, -2.27], sprocket: s = [3.17, 1.29, .48], idler: i = [-3.31, .94, .41], rollers = [[-.1, 1.37]], springs = [1.385, -1.575], pitch = .18, link = A.castLink({ guides: 1, pockets: 2, high: .085, thick: .045 }), wheel = wheel38, front = sprocket38, back = idler38 } = {}) => A.gear(rig, {
  half, w, pitch, in: .045, link, sag: .012, road: [{ at, y, r, look: k => wheel(k, r) }], sprocket: { at: s.slice(0, 2), r: s[2], look: k => front(k, s[2]) }, idler: { at: i.slice(0, 2), r: i[2], look: k => back(k, i[2]) },
  rollers: { at: rollers, r: .16, look: k => { lx(k, [[0, -.12], [.16, -.12], [.16, .12], [.12, .14], [.1, .09], [.05, .1], [.04, .17], [0, .17]], { n: 12, hi: [2] }) } },
  still: k => { for (const z of springs) k.at(-.24, y + .33, z, () => spring38(k)); k.one(() => { for (const z of at) k.at(-.42, y, z, () => k.rod(.1, .32, { axis: 'x', m: 'frame', n: 8 })) }); for (const [z, h] of rollers) k.at(-.32, h, z, () => k.rod(.05, .24, { axis: 'x', m: 'frame', n: 6 })); k.at(-.4, i[1], i[0], () => k.rod(.12, .36, { axis: 'x', m: 'main', n: 8 })); k.at(-.36, s[1], s[0], () => lx(k, [[0, 0], [s[2] * .7, 0], [s[2] * .6, .26], [0, .3]], { n: 14 })) },
})
// ================================================================ the Hetzer (Jagdpanzer 38)
const VH = (() => { const half = [[1.06, 3.08, 1.48], [1.0, 3.18, -.66], [2.06, 1.97, 3.394], [2.06, 2.02, -2.2], [1.42, 2.03, -3.72], [1.17, 2.14, -3.72]]; return [...half, ...half.map(([x, y, z]) => [-x, y, z])] })()
const SIDE = s => [2, 3, 1, 0].map(i => [VH[i][0] * s, VH[i][1], VH[i][2]]), REAR = s => [3, 4, 5, 1].map(i => [VH[i][0] * s, VH[i][1], VH[i][2]])
/** On the long side plate of the Hetzer (u from front to back, v upwards), on its deck, its roof, its front plate. */
export const onSideJ = (k, s, u, v, fn) => A.onWall(k, SIDE(s), u, v, fn), onDeckJ = (k, x, z, fn, up) => A.on(k, [x, 3.18 + (z + .66) * .34, z], [0, .947, -.322], fn, up), onRoofJ = (k, x, z, fn, up) => A.on(k, [x, 3.149 - z * .0467, z], [0, 1, .047], fn, up), onFrontJ = (k, x, z, fn, up) => A.on(k, [x, 3.08 - (z - 1.48) * .58, z], [0, .865, .502], fn, up)
/** The hull: a lower tub that widens upwards, on it the lid of flat plates that lean in from all sides, its last side plates turned in towards the back. */
export function hullJ(k) {
  const lo = [[1.38, 1.6, 4.03], [1.41, 1.97, 3.386], [1.42, 2.05, -3.7], [1.2, .85, -3.42], [1.15, .68, -3.1], [1.15, .68, 3.26]], n = lo.length, F = [[0, 1, 2, 3, 4, 5], [n, n + 1, n + 2, n + 3, n + 4, n + 5], ...lo.map((_, i) => [i, (i + 1) % n, n + (i + 1) % n, n + i])]
  plates(k, [...lo, ...lo.map(([x, y, z]) => [-x, y, z])], F, { b: .035 })
  plates(k, VH, [[0, 1, 7, 6], [0, 2, 8, 6], [0, 1, 3, 2], [6, 7, 9, 8], [1, 3, 4, 5], [7, 9, 10, 11], [1, 5, 11, 7], [4, 5, 11, 10], [2, 3, 4, 10, 9, 8]], { b: .035 })
  // the front is one plate from the roof to the nose: this part lies over the joint of the two bodies, as one piece with the lid, so that no line runs across it
  const was = k.piece; k.piece = was - 1; k.one(() => { A.begin(k, 'main'); const at = (x, z) => [x, 3.08 - (z - 1.48) * .58 + .006, z + .003]; k.quad(at(-1.372, 3.99), at(1.372, 3.99), at(1.372, 3.2), at(-1.372, 3.2), [0, .865, .502]) }); k.piece = was
  return k.piece
}
/** The three thin side plates, bent in at both ends, with their brackets; the fenders before and behind them. */
export function skirtsJ(k) {
  const own = {}
  k.mirror(s => {
    for (const [a, b] of [[3.1, 1.64], [1.61, -.36], [-.39, -2.08]]) { k.at(2.2, 0, 0, () => A.prism(k, [[a, 1.44], [a, 1.985], [b, 2.0], [b, 1.44]], { w: .035, b: 0 })); (own[s] ??= []).push(k.piece) }
    sheet(k, [[2.217, 1.985, 3.1], [2.217, 1.44, 3.1], [2.1, 1.62, 3.42], [2.1, 1.975, 3.42]], .035, { b: .012 }); sheet(k, [[2.217, 2.0, -2.08], [2.217, 1.44, -2.08], [2.09, 1.98, -2.52]], .035, { b: .012 })
    k.at(2.12, 1.99, .45, () => A.brick(k, .18, .03, 5.4)); k.one(() => { for (const z of [3.02, 1.8, 1.42, -.18, -.58, -2.0]) { k.at(2.02, 2.1, z, () => { for (const d of [-.06, .06]) k.at(0, 0, d, () => A.brick(k, .22, .22, .03), [0, 0, .5]); k.at(.06, .02, 0, () => k.rod(.035, .16, { axis: 'z', m: 'frame', n: 5 })) }) } })
    // in front: a ribbed flap that falls away, its inner edge turned up against the hull
    sheet(k, [[1.36, 2.0, 3.36], [2.2, 1.99, 3.36], [2.2, 1.73, 4.05], [1.44, 1.73, 4.05]], .04, { b: .014 }); sheet(k, [[1.36, 2.02, 3.38], [1.44, 1.75, 4.05], [1.32, 1.62, 4.0], [1.3, 2.0, 3.4]], .035, { b: .012 }); k.one(() => { for (const x of [1.62, 1.8, 1.98]) k.at(x, 1.885, 3.7, () => A.brick(k, .05, .03, .62), [.36, 0, 0]) })
    // behind: a flat shelf with a lip and a plate that carries it from below
    k.at(0, 1.97, 0, () => k.plate([[1.42, -4.02], [2.2, -4.05], [2.2, -2.4], [2.02, -2.16], [1.38, -3.7]], .04, { b: .012 })); k.at(2.18, 2.03, -3.24, () => A.brick(k, .03, .08, 1.6)); k.at(1.8, 2.03, -4.03, () => A.brick(k, .8, .08, .03)); sheet(k, [[1.38, 1.98, -3.72], [2.15, 1.98, -3.96], [1.62, 1.5, -3.78], [1.36, 1.3, -3.6]], .035, { b: .012 })
    // towing plates at the four corners
    for (const [z, y, a] of [[3.86, 1.42, .3], [-3.72, 1.36, -.2]]) k.at(1.3, y, z, () => { k.lathe([[0, -.04], [.23, -.04], [.23, .04], [0, .04]], { axis: 'x', n: 12 }); k.at(s > 0 ? .042 : .042, 0, .03 * Math.sign(z), () => k.lathe([[.09, 0], [0, .004]], { axis: 'x', n: 9, m: 'ink' })); A.prism(k, [[-.12 * Math.sign(z), .2], [-.5 * Math.sign(z), .34], [-.5 * Math.sign(z), -.3], [-.12 * Math.sign(z), -.2]], { w: .07, b: 0 }) })
  })
  return own
}
/** Cast shapes: a skin over rings of corners, all with as many, round to the light. camo, off: as for coat(), but with outlines that stay smooth on narrow faces; draw it outside of coat() then. */
export function castSkin(k, rings, { m = 'main', cap = false, camo = [], off = [0, 0, 0] } = {}) {
  const n = rings[0].length, N = rings.map((r, i) => r.map((p, j) => { const a = sub(r[(j + 1) % n], r[(j + n - 1) % n]), q = rings[Math.min(rings.length - 1, i + 1)][j], o = rings[Math.max(0, i - 1)][j]; return unit(cross(a, sub(q, o))) }))
  const c = mean(rings[0]), out = dot(N[0][0], sub(rings[0][0], c)) + dot(N[0][n >> 1], sub(rings[0][n >> 1], c)) < 0 ? -1 : 1, T = []
  const tri = (...v) => T.push(out > 0 ? v : v.reverse()), at = (i, j) => ({ p: rings[i][j % n], n: N[i][j % n].map(x => x * out) })
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const a = at(i, j), b = at(i, j + 1), d = at(i + 1, j + 1), e = at(i + 1, j); tri(a, b, d); tri(a, d, e) }
  if (cap) { const r = rings[rings.length - 1], o = mean(r), w = unit(sub(o, mean(rings[rings.length - 2]))); for (let j = 0; j < n; j++) { const v = [o, r[j], r[(j + 1) % n]].map(p => ({ p, n: w })); T.push(dot(cross(sub(v[1].p, o), sub(v[2].p, o)), w) > 0 ? v : v.reverse()) } }
  const draw = (P, h) => { for (let i = 1; i + 1 < P.length; i++) k.tri(...[P[0], P[i], P[i + 1]].map(v => v.p.map((x, q) => x + v.n[q] * h)), [P[0].n, P[i].n, P[i + 1].n]) }
  k.one(() => {
    A.begin(k, m); for (const t of T) draw(t, 0)
    camo.forEach((l, i) => { A.begin(k, l.m); for (const t of T) { const d = t.map(v => l.f(...v.p.map((x, q) => x + off[q]))), P = []; t.forEach((v, j) => { const o = (j + 1) % 3, w = t[o]; if (d[j] > 0) P.push(v); if (d[j] > 0 !== d[o] > 0) { const e = d[j] / (d[j] - d[o]), mid = q => v[q].map((x, y) => x + (w[q][y] - x) * e); P.push({ p: mid('p'), n: mid('n') }) } }); if (P.length > 2) draw(P, .005 * (i + 1)) } })
  })
}
const pw = (c, e) => Math.sign(c) * Math.abs(c) ** e, loop = (n, fn, e = .72) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return fn(pw(Math.cos(a), e), pw(Math.sin(a), e)) })
/** Where the gun of the Hetzer turns: right of the middle. */
export const GUNJ = [-.646, 2.42, 1.95]
/** The cast collar on the front plate, right of the middle: flat on top, spread out at its foot, open in front, with a lip that lies on the plate. face: the z of its open front, low: how far its foot reaches down. */
export function collarJ(k, camo, { face = 2.86, low = .55 } = {}) {
  const g = y => 1.48 + (3.08 - y) * 1.724, X = GUNJ[0], n = 20, y0 = 2.56, foot = loop(n, (c, s) => { const y = y0 + s * (s > 0 ? .52 : low); return [X + c * .74, y, g(y) - .03] }), rim = loop(n, (c, s) => { const y = y0 + s * (s > 0 ? .5 : .42); return [X + c * .55, y, s > 0 ? face - s * .1 : face - s * .36 ] }, .66)
  const mix = (a, b, side, out) => a.map((p, i) => { const q = b[i]; return [p[0] + (q[0] - p[0]) * side, p[1] + (q[1] - p[1]) * side, p[2] + (q[2] - p[2]) * out]  }), inn = rim.map(([x, y, z]) => [X + (x - X) * .84, y0 + (y - y0) * .84, z + .005])
  castSkin(k, [[0, 0], [.45, .1], [.68, .24], [.8, .4], [.89, .56], [.95, .7], [.98, .85], [1, 1]].map(q => mix(foot, rim, ...q)), { camo }); castSkin(k, [rim, inn], { camo }); castSkin(k, [inn, inn.map(([x, y, z]) => [x, y, z - .5])].reverse(), { m: 'frame' }); k.at(X, y0, 2.5, () => k.plate(rect(.94, .02), .02, { m: 'frame', b: 0 }))
}
/** The gun with the cap over its collar: a broad hood that narrows to a flat snout with a level jaw; a slim barrel without a brake. y = 0 is the bore, z = 0 the trunnions. */
export function gunJ(k, { tip = 4.6, camo = [] } = {}) {
  const n = 20, R = (w, h, d, z, lean, e) => loop(n, (c, s) => [c * w, s > 0 ? s * h : s * d, z + (s < 0 ? -s * lean : 0) - (s > 0 ? s * .06 : 0)], e)
  const rings = [R(.57, .66, .26, .86, .52, .66), R(.59, .68, .29, .92, .52, .66), R(.565, .65, .3, 1.04, .48, .68), R(.52, .58, .305, 1.14, .42, .7), R(.47, .5, .31, 1.24, .36, .72), R(.41, .4, .31, 1.34, .28, .73), R(.36, .31, .31, 1.45, .2, .74), R(.32, .25, .3, 1.62, .08, .74), R(.31, .235, .29, 1.76, 0, .74), R(.27, .2, .25, 1.8, 0, .74)]
  castSkin(k, rings, { cap: true, camo, off: GUNJ }); castSkin(k, [rings[0], rings[0].map(([x, y, z]) => [x * .86, y * .86, z + .02])], {}); k.one(() => { for (const s of [1, -1]) A.on(k, [s * .33, .02, 1.5], [s, .1, .35], () => k.lathe([[.035, 0], [0, .01]], { n: 7, m: 'ink' })) })
  k.lathe([[0, .2], [.24, .2], [.24, 1.2], [0, 1.2]], { axis: 'z', m: 'frame', n: 12 })
  A.coat(k, { camo, off: GUNJ }, () => { k.lathe([[.21, 1.78], [.21, 1.84], [.17, 1.87], [.165, 1.87]], { axis: 'z', n: 14, hi: [1] }); A.barrel(k, [[1.8, .165], [2.6, .15], [2.62, .138], [tip - .42, .125], [tip - .4, .142], [tip, .142]], { bore: .075 }) })
  return { mouth: [0, 0, tip] }
}
/** The sight of the gunner on the middle line of the roof: it swings with the gun, so it looks out of a slide bent around the gun's pivot; a bow of steel rod guards it. */
function sightJ(k, { scope = true } = {}) {
  const G = GUNJ, at = (r, a) => [G[0] + Math.sin(a) * r, G[2] - Math.cos(a) * r], strip = (r0, r1, a0, a1, h, m) => { const n = 7, L = Array.from({ length: n + 1 }, (_, i) => a0 + (a1 - a0) * i / n), P = [...L.map(a => at(r0, a)), ...L.reverse().map(a => at(r1, a))]; onRoofJ(k, 0, .7, () => k.at(0, h[0], -.7, () => k.plate(P, h[1], { m, b: m === 'ink' ? 0 : .012 }))) }
  strip(1.14, 1.62, .2, .76, [0, .035]); strip(1.31, 1.45, .27, .69, [.034, .008], 'ink')
  onRoofJ(k, ...at(1.38, .47), () => { if (scope) { k.lathe([[.075, 0], [.075, .2], [.055, .24], [0, .24]], { n: 9, m: 'frame' }); k.at(0, .17, .07, () => k.lathe([[.042, 0], [.042, .02], [0, .02]], { axis: 'z', n: 8, m: 'glass' })) } for (const z of [.1, -.12]) k.tube([[-.2, .02, z], [-.17, .34, z], [.17, .34, z], [.2, .02, z]], .026, { n: 5, step: 1, m: 'main' }) })
}
/** What stands on the hull: visor, sight with its guard, hatches, spare links, grille and silencer, tools, cable. flame: as on the flame-throwing one, without the sight, the lamp and the cross. */
function kitJ(k, { army, flame = false }) {
  const link = A.castLink({ guides: 1, pockets: 2 })
  // front: the hood over the two slits, the seam, the lamp, a block of wood
  onFrontJ(k, .66, 1.92, () => { k.at(0, .06, 0, () => A.brick(k, .58, .12, .16)); k.at(0, .055, .082, () => A.brick(k, .5, .07, .01, { m: 'ink' })); k.at(0, .055, .088, () => A.brick(k, .05, .07, .01)); k.at(0, .125, .02, () => A.brick(k, .64, .02, .24)) }); k.one(() => { for (const x of [.3, .98]) onFrontJ(k, x, 1.74, () => A.handle(k, .16, .07)) })
  if (flame) k.mirror(() => k.at(2.12, 1.86, 3.66, () => k.rod(.022, .34, { axis: 'y', m: 'frame', n: 5 }))); else k.at(1.8, 1.9, 3.62, () => A.notek(k)); if (!flame) k.at(-1.8, 1.96, 3.66, () => { k.box(.5, .17, .74, { b: .02, m: 'trim' }); k.one(() => { for (const z of [-.2, .2]) k.at(0, 0, z, () => A.brick(k, .53, .19, .05, { m: 'frame' })) }) }, [.36, 0, 0])
  // the roof: the shield and gun, the loader's lids, the slot of the sight and its guard
  onRoofJ(k, .36, .28, () => { k.lathe([[.3, 0], [.3, .05], [.2, .07], [0, .07]], { n: 16, hi: [1] }); k.at(0, .05, 0, () => mgShield3(k)) }); onRoofJ(k, .4, -.32, () => { k.plate(A.oblong(.8, .54, .06), .045, { b: .018 }); k.at(0, .05, 0, () => A.handle(k)) }); sightJ(k, { scope: !flame })
  k.one(() => { for (const x of [-.7, .1, .8]) onRoofJ(k, x, 1.36, () => A.liftEye(k, .05)) })
  // the commander's hatch over the edge between roof and deck, with the hood of the periscope in it
  onDeckJ(k, -.52, -1.05, () => { A.boxHatch(k, .74, .62, { h: .05 }); k.at(0, .1, .06, () => A.prism(k, [[-.2, 0], [.12, 0], [.12, .12], [.04, .2], [-.08, .18]], { w: .26, b: .03 })); k.at(0, .2, .185, () => A.brick(k, .18, .09, .01, { m: 'ink' })) }); onDeckJ(k, .52, -1.02, () => { k.plate(A.oblong(.84, .62, .05), .035, { b: .015 }); k.at(0, .035, -.16, () => A.handle(k)) })
  // the lids over the engine, the grille, the pipe and the silencer in its perforated sleeve
  onDeckJ(k, .62, -2.08, () => { k.plate(rect(.94, 1.24, .04), .03, { b: .013 }); for (const [x, z] of [[.3, .4], [.3, -.4]]) k.at(x, .03, z, () => A.handle(k, .2, .08)) }); onDeckJ(k, .66, -3.2, () => { k.plate(rect(.98, .82, .04), .03, { b: .013 }); k.at(.1, .03, -.22, () => A.handle(k, .24, .08)); k.one(() => { for (const x of [-.2, 0, .2]) k.at(x, .03, .2, () => k.lathe([[.04, 0], [.04, .03], [0, .05]], { n: 6 })) }) })
  onDeckJ(k, -.58, -2.0, () => { k.plate(rect(.92, .96, .04), .03, { b: .013 }); k.at(-.3, .03, .1, () => A.handle(k, .2, .08), [0, PI / 2, 0]) }); onDeckJ(k, -.56, -3.02, () => A.louvre(k, .94, .8, { kind: 'mesh', n: 6, cross: 6, h: .05 }))
  onDeckJ(k, .04, -1.72, () => A.spareTrack(k, 9, link, .42, .18, { bar: false, along: 'z' }))
  onDeckJ(k, -.36, -2.2, () => { k.at(0, .1, .02, () => A.prism(k, [[-.24, -.08], [.2, -.08], [.2, .1], [.08, .2], [-.24, .2]], { w: .32, b: .03 })) }); k.tube([[-.38, 2.78, -2.35], [-.42, 2.74, -2.6], [-.9, 2.52, -3.2], [-1.08, 2.44, -3.5], [-1.16, 2.38, -3.8], [-1.1, 2.33, -3.92], [-.96, 2.32, -3.92]], .085, { n: 7, m: 'frame', step: 2 })
  k.at(-.3, 2.32, -3.92, () => { k.lathe([[0, -.72], [.17, -.72], [.2, -.67], [.2, .62], [.17, .67], [0, .67]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); if (!flame) k.one(() => { for (let r = 0; r < 4; r++) { const a = -.2 + r * .56; for (let i = 0; i < 9; i++) k.at(-.56 + i * .13, Math.cos(a) * .202, -Math.sin(a) * .202, () => k.lathe([[.036, 0], [0, .006]], { n: 5, m: 'ink' }), [-a, 0, 0]) } }); k.tube([[.64, 0, 0], [.8, 0, 0], [.88, -.08, 0], [.9, -.3, -.04]], .075, { n: 7, m: 'frame', step: 2 }) })
  // the back: the round cover with its cone, links on both sides, a coil of cable, bolts
  const back = (x, y, fn) => A.on(k, [x, y, -3.71 + (2.05 - y) * .235], [0, -.229, -.973], fn)
  back(.1, 1.42, () => { k.lathe([[.5, 0], [.5, .025], [.46, .035], [0, .035]], { n: 24, hi: [1] }); k.one(() => ring(10, a => k.at(Math.cos(a) * .43, .035, Math.sin(a) * .43, () => k.lathe([[.03, 0], [0, .025]], { n: 5 })))) ; k.lathe([[.17, .03], [.17, .16], [.11, .36], [.07, .38], [0, .38]], { n: 12, hi: [1, 2] }) }); for (const [x, y] of [[.93, 1.27], [-.86, 1.56]]) back(x, y, () => A.spareTrack(k, 4, link, .4, .18, { bar: true, along: 'z' }))
  back(.1, 1.45, () => { for (const r of [.33, .4]) k.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * PI * 2; return [Math.cos(a) * r, .07, Math.sin(a) * r * 1.1] }), .036, { n: 5, m: 'frame', step: 1 }) }); k.one(() => { for (let i = 0; i < 9; i++) back(-1.12 + i * .28, 1.94, () => k.lathe([[.035, 0], [0, .03]], { n: 5 })) })
  // on the shelves: jack, a box, the block; on the turned-in side plates: shovel and bar
  k.at(1.86, 2.01, -3.3, () => A.bin(k, .52, .36, .96, { straps: 2 })); k.at(1.42, 2.13, -4.0, () => { k.box(.34, .19, .1, { b: .02 }); k.one(() => { for (const x of [-.1, 0, .1]) k.at(x, .02, -.052, () => A.brick(k, .06, .06, .01, { m: 'glass' })) }) }); k.at(-1.84, 2.01, -3.2, () => A.tool(k, 'jack', 1)); A.onWall(k, REAR(1), .42, .5, () => k.at(0, 0, 0, () => A.tool(k, 'shovel', .85), [0, 1.2, 0])); A.onWall(k, REAR(-1), .42, .5, () => k.at(0, 0, 0, () => A.tool(k, 'crank', .85), [0, -1.2, 0]))
  k.mirror(s => { k.one(() => { for (const u of [.2, .38, .56, .74]) onSideJ(k, 1, u, .9, () => A.liftEye(k, .05)); for (const u of [.22, .66]) onSideJ(k, 1, u, .3, () => A.liftEye(k, .055)) }); if (!flame) onSideJ(k, 1, .56, .5, () => A.wrapMark(k, army, .32)) }); A.on(k, [-1.4, 2.735, -1.2], [-.73, .685, 0], () => A.brick(k, .2, .1, .26)); k.at(-1.58, 2.62, -1.2, () => { k.lathe([[.07, 0], [.12, .24], [.125, .27], [0, .27]], { n: 10, hi: [1] }); k.at(0, .27, 0, () => A.aerial(k, 1.9)) })
}
/** The running gear of the Hetzer, for gear38. */
export const GEARJ = { half: 1.79, w: .595, y: .835, r: .7, at: [2.42, .98, -.64, -2.1], sprocket: [3.34, 1.25, .56], idler: [-3.2, 1.15, .56], rollers: [[.17, 1.53]], springs: [1.7, -1.37], pitch: .19, wheel: (k, r) => wheel38(k, r, { th: .26, tyre: .075, rim: 32, cap: .35, hub: 16, bolt: .024 }), front: sprocketJ, back: (k, r) => idler38(k, r, { n: 6, hole: .085, at: .62 }) }
/** The small spots of the camouflage of autumn 1944: light ones on the dark patches, dark ones on the light ground. dark(x, y, z): is there a patch at this place. lid, skirts: the pieces they are painted on, so that no ink runs around them. */
function spotsJ(k, dark, lid, skirts) {
  let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, spot = (at, n) => { const [x, y, z] = at; A.on(k, at, n, () => { const a = rnd() * 6, c = Math.cos(a), t = Math.sin(a), [A0, B, C, D] = [[-.04, .075], [.05, .05], [.035, -.07], [-.04, -.055]].map(([u, v]) => [u * c - v * t, .0115, u * t + v * c]); A.begin(k, dark(x, y, z) ? 'main' : 'panel'); k.quad(A0, B, C, D, [0, 1, 0]) }) }, on = (piece, fn) => { const was = k.piece; k.piece = piece - 1; k.one(fn); k.piece = was }
  on(lid, () => {
    for (const s of [1, -1]) { const S = SIDE(s), n = unit([s * 1.12, 1.0, 0]); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const u = (i + .3 + rnd() * .4) / 9, v = (j + .3 + rnd() * .4) / 3; if (Math.abs(u - .56) < .11 && j === 1) continue; spot([0, 1, 2].map(q => { const a = S[0][q] + (S[1][q] - S[0][q]) * u, b = S[3][q] + (S[2][q] - S[3][q]) * u; return a + (b - a) * v }), n) } }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const z = 1.7 + (i + .3 + rnd() * .4) * .325, x = ((j + .2 + rnd() * .6) / 5 * 2 - 1) * 1.2; if (x < .15 && x > -1.4 && z < 3.2) continue; spot([x, 3.08 - (z - 1.48) * .58, z], [0, .865, .502]) }
  })
  for (const s of [1, -1]) skirts[s].forEach((piece, i) => on(piece, () => { for (let j = 0; j < 5; j++) spot([s * 2.2185, 1.52 + rnd() * .38, [2.95, 1.45, -.52][i] - (j + rnd() * .6) * [.27, .37, .31][i]], [s, 0, 0]) }))
}
// Hetzer: a small low wedge of flat plates that lean in on every side, like an upturned boat; the gun sits right of the middle in a cast collar with a pig's snout and has no brake; four very large wheels, thin side plates bent in at the ends, a shielded machine gun on the roof.
models['de-hetzer'] = { family: 'de-panzer-38t', real: true, paint: YELLOW, build(rig, u) {
  const P = A.patches({ size: 1.45, cover: .42, seed: 8, long: 1.1 }), Q = A.patches({ size: 1.35, cover: .33, seed: 22, long: 1.1, m: 'trim' }), camo = [P, Q], army = u.army ?? 'de'
  gear38(rig, GEARJ)
  rig.add('body', null, k => { let lid, skirts; A.coat(k, { camo }, () => { lid = hullJ(k); skirts = skirtsJ(k); kitJ(k, { army }) }); collarJ(k, camo); spotsJ(k, (x, y, z) => P.f(x, y, z) > 0 || Q.f(x, y, z) > 0, lid, skirts) })
  const gun = rig.node(null, GUNJ)
  rig.main = rig.add('main', gun, k => gunJ(k, { camo }))
  return { gun }
} }

// ================================================================ the flame-throwing Hetzer
/** The idler that S 14 had: a dish with a large cap, eight round holes and a rib between each two. */
const idlerS = (k, r) => {
  lx(k, [[r * .84, -.14], [r - .02, -.14], [r, -.11], [r, .11], [r - .02, .14], [r * .9, .14]], { m: 'main', n: 22, hi: [3] }); lx(k, [[r * .91, .14], [r * .88, .09], [r * .3, .1], [r * .29, .16], [r * .25, .18], [0, .18]], { m: 'main', n: 22, hi: [3] }); lx(k, [[0, -.13], [r * .9, -.13]], { m: 'frame', n: 10 })
  k.one(() => ring(8, a => k.at(.1, Math.cos(a) * r * .6, Math.sin(a) * r * .6, () => lx(k, [[r * .15, 0], [0, .008]], { m: 'ink', n: 10 })))); k.one(() => ring(8, a => k.at(.115, 0, 0, () => k.at(0, r * .59, 0, () => A.brick(k, .05, r * .6, .03)), [a, 0, 0]), PI / 8))
}
/** Where the flame gun turns: low in the collar. */
export const FLAMEJ = [-.646, 2.39, 2.1]
/** The cast collar without its pig's snout, a smooth round dome that bulges out of the front plate, its flat foot around it; the thick round plug stands a little out of its front, with the hole of the flame gun low in its face; on top the lid that shields the periscope. */
export function plugJ(k, camo) {
  const X = FLAMEJ[0], y0 = 2.56, g = y => 1.48 + (3.08 - y) * 1.724, n = 24, yc = 2.47, foot = loop(n, (c, s) => { const y = y0 + s * (s > 0 ? .51 : .5); return [X + c * .76, y, g(y) - .03] }, .8), rim = loop(n, (c, s) => [X + c * .45, yc + s * .45, 2.7], 1)
  castSkin(k, [0, .14, .3, .46, .6, .73, .85, .94, 1].map(t => { const w = t * PI / 2, side = 1 - Math.cos(w) ** .85, out = Math.sin(w) ** .8; return foot.map((p, i) => { const q = rim[i]; return [p[0] + (q[0] - p[0]) * side, p[1] + (q[1] - p[1]) * side, p[2] + (q[2] - p[2]) * out] }) }), { camo })
  const L = (w, z) => loop(20, (c, s) => [X + c * w, yc + s * w, z], 1); castSkin(k, [L(.41, 2.6), L(.41, 2.76), L(.395, 2.785), L(.36, 2.79)], { camo, cap: true }); A.on(k, [X, FLAMEJ[1], 2.785], [0, 0, 1], () => k.lathe([[.235, 0], [.235, .014], [.205, .016], [.2, .006], [0, .006]], { n: 18, m: 'frame' })); A.on(k, [X, FLAMEJ[1], 2.76], [0, 0, 1], () => k.lathe([[.19, 0], [.17, .07], [.1, .11], [0, .12]], { n: 16, soft: true }))
  // the foot of the casting, flat on the plate, with rounded corners below
  A.coat(k, { camo }, () => onFrontJ(k, X, g(y0), () => k.plate(loop(28, (c, s) => [c * .82, s > 0 ? s * 1.16 : s * .7], .6), .05, { b: .02 })))
  k.at(X + .06, 3.02, 2.12, () => { k.at(0, .05, .02, () => A.prism(k, [[-.18, -.1], [.14, -.1], [.12, .12], [-.18, .12]], { w: .26, b: .025, m: 'frame' })); k.at(0, .09, .165, () => A.brick(k, .19, .09, .012, { m: 'glass' })); for (const x of [.22, -.22]) k.at(x, .05, -.03, () => A.brick(k, .04, .2, .34)); k.at(0, .15, .02, () => k.plate(A.oblong(.58, .58, .1), .05, { b: .018 }), [-.05, 0, 0]) })
}
/** The flame gun in its false barrel of sheet steel: a round plate, a cone, a tube of even width that is open below near its end; the jet pipe lies in it. y = 0 is its axis, z = 0 the pivot. */
export function flameJ(k, { base = .83, m = 'panel' } = {}) {
  const r = .13, c = base + .497, a = base + .905, tip = base + 1.425
  k.lathe([[0, .55], [.075, .55], [.075, base], [0, base]], { axis: 'z', n: 10, m: 'frame' })
  k.lathe([[0, base], [.25, base], [.25, base + .035], [r + .005, c - .01], [r + .005, c + .01], [r, c + .012], [r, a]], { axis: 'z', n: 20, hi: [1], m })
  // the last part: a tube with a slot along its lower side
  const n = 14, at = (R, i, z) => { const t = lerpA(i / n); return [Math.sin(t) * R, Math.cos(t) * R, z] }, lerpA = u => (u - .5) * 2 * PI * .84, N = (i, s) => { const t = lerpA(i / n); return [Math.sin(t) * s, Math.cos(t) * s, 0] }
  k.one(() => { A.begin(k, m); for (let i = 0; i < n; i++) { k.quad(at(r, i, a), at(r, i, tip), at(r, i + 1, tip), at(r, i + 1, a), [N(i, 1), N(i, 1), N(i + 1, 1), N(i + 1, 1)]); k.quad(at(r, i, tip), at(r - .022, i, tip), at(r - .022, i + 1, tip), at(r, i + 1, tip), [0, 0, 1], undefined, 1) } })
  k.one(() => { A.begin(k, 'ink'); for (let i = 0; i < n; i++) k.quad(at(r - .022, i + 1, a), at(r - .022, i + 1, tip), at(r - .022, i, tip), at(r - .022, i, a), [N(i + 1, -1), N(i + 1, -1), N(i, -1), N(i, -1)]) })
  k.at(0, 0, a - .01, () => k.lathe([[0, 0], [r - .01, 0], [r - .01, .012], [0, .014]], { axis: 'z', n: 12, m: 'ink' })); k.lathe([[.062, a], [.062, tip - .24], [.045, tip - .235], [0, tip - .26]], { axis: 'z', n: 10, m: 'frame', hi: [1] })
  k.one(() => { for (const s of [1, -1]) A.on(k, [s * .2, -.04, base + .18], [s, 0, .45], () => k.lathe([[.026, 0], [0, .012]], { n: 6, m: 'ink' })) })
  return { mouth: [[0, 0, tip]] }
}
/** "S 14" as it was painted on with a stencil, .4 m high, with the gaps of the stencil. on: the piece it lies on, so that no ink runs around it. */
function stencilS14(k, on) {
  const w = .034, way = k.m.determinant() < 0 ? -1 : 1, was = k.piece, bend = (cx, cz, a, b) => Array.from({ length: 8 }, (_, i) => { const t = a + (b - a) * i / 7; return [cx - Math.sin(t) * .19, cz + Math.cos(t) * .15] })
  const L = [[...bend(.45, .15, 1.15, 0), ...bend(.49, .15, 0, -1.45)], [...bend(.49, .15, -1.75, -PI), [.47, 0], ...bend(.45, -.15, 0, 1.4)], [...bend(.45, -.15, 1.75, PI), ...bend(.49, -.15, PI, PI + 1.15)], [[.0, .04], [-.15, .25]], [[-.19, .25], [-.19, -.3]], [[-.57, .26], [-.45, -.08]], [[-.43, -.13], [-.7, -.13]], [[-.62, .07], [-.62, -.07]], [[-.62, -.19], [-.62, -.3]]]
  k.piece = on - 1; k.one(() => { A.begin(k, 'accent'); for (const P of L) for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]].map(([x, z]) => [x * way, z]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1e-4) continue; const e = [(b[0] - a[0]) / d * w, (b[1] - a[1]) / d * w]; k.quad(...[[a[0] - e[0] * .6 - e[1], a[1] - e[1] * .6 + e[0]], [b[0] + e[0] * .6 - e[1], b[1] + e[1] * .6 + e[0]], [b[0] + e[0] * .6 + e[1], b[1] + e[1] * .6 - e[0]], [a[0] - e[0] * .6 + e[1], a[1] - e[1] * .6 - e[0]]].map(([x, z]) => [x, .016, z]), [0, 1, 0]) } }); k.piece = was
}
// Flammpanzer 38(t), "S 14" of Panzer-Flamm-Kompanie 353, lost at Gros-Rederching on 13 January 1945: a Hetzer of December 1944 without gun and pig's snout; a flat round plug fills the collar, from its lower half comes a short false barrel, a cone and a tube without a brake; two rows of spare links on the right side.
models['de-hetzer-flamm'] = { family: 'de-panzer-38t', real: true, paint: YELLOW, build(rig, u) {
  // as on the photographs: mostly two dark colours in wavy lobes, the yellow shows only in narrow wavy stripes
  const light = A.bands({ width: .54, gap: 1.85, slant: -.1, wave: 1, seed: 12, at: -.35 }).f, lobe = A.patches({ size: 1.25, cover: .5, seed: 31, long: .8 }).f
  const camo = [{ m: 'trim', grain: .42, f: (x, y, z) => -light(x, y, z) }, { m: 'panel', grain: .36, f: (x, y, z) => Math.min(lobe(x, y, z), -light(x, y, z) * .6 - .02) }], army = u.army ?? 'de', link = A.castLink({ guides: 1, pockets: 2 })
  gear38(rig, { ...GEARJ, front: (k, r) => sprocketJ(k, r, { hole: .056, at: .49 }), back: idlerS })
  rig.add('body', null, k => {
    let lid; A.coat(k, { camo }, () => { lid = hullJ(k); skirtsJ(k); kitJ(k, { army, flame: true }) }); plugJ(k, camo)
    onSideJ(k, 1, .743, .57, () => stencilS14(k, lid)); onSideJ(k, 1, .69, .27, () => { for (const z of [0, -.1]) k.at(0, .05, z, () => A.brick(k, .24, .1, .035)) })
    for (const v of [.42, .68]) onSideJ(k, -1, .27, v, () => A.spareTrack(k, 8, link, .36, .18))
  })
  const gun = rig.node(null, FLAMEJ)
  rig.main = rig.add('main', gun, k => flameJ(k))
  return { gun }
} }
