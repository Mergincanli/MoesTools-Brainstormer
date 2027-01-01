// Italian tanks, drawn from photographs of 1940 to 1944, makers' drawings and museum tanks: the L6/40 and its flame-thrower, the M13/40 with its command tank and the 75/18 on the same hull, and the P26/40.
// EVERYTHING HERE IS IN METRES: +X is the LEFT side, +Z the front, y = 0 the ground, z = 0 the middle of the tracks. Small gear of armour.js goes on with kit().
import { rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { beam, bent, box, brick, kit, painted, panel, pipe, put, real } from './rolling.js'
import { plates } from './de-stug.js'

/** @type {Record<string, any>} */
export const models = {}
const M = A.M, PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o }), lz = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o })
const add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), units = p => p.map(x => x * M)

// ================================================================ for all Italian tanks
/** A flat wall by its corners [below behind, below in front, above in front, above behind]. at(u, v): u from behind to the front, v from below to above. n: the way it looks. */
export const wall = (P, out = [0, .8, 0]) => { let n = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))); if (dot(n, sub(mean(P), out)) < 0) n = n.map(x => -x); return { P, n, at: (u, v) => P[0].map((_, i) => lerp(lerp(P[0][i], P[1][i], u), lerp(P[3][i], P[2][i], u), v)) } }
/** The round bolt heads of Italian armour on a wall, at [u, v] places. r: how large. */
export const heads = (k, W, L, r = .013) => k.one(() => { for (const [u, v] of L) put(k, W.at(u, v), W.n, () => k.lathe([[r, 0], [0, r * .8]], { n: 5 })) })
/** n places in a row from [u, v] to [u, v]. */
export const row = (n, a, b) => Array.from({ length: n }, (_, i) => [lerp(a[0], b[0], n > 1 ? i / (n - 1) : 0), lerp(a[1], b[1], n > 1 ? i / (n - 1) : 0)])
/** Bolt heads in a row between two places [x, y, z] on a plate that looks along n. */
export const line = (k, a, b, n, count, r = .013) => k.one(() => { for (let i = 0; i < count; i++) put(k, add(a, sub(b, a), count > 1 ? i / (count - 1) : 0), n, () => k.lathe([[r, 0], [0, r * .8]], { n: 5 })) })
/** Bolts in a circle around the X axis. */
const nuts = (k, n, R, x, r, from = 0, m = 'main') => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [0, r * .85]], { n: 5, m })), from))
/** A curved plate around the X axis, from angle a0 to a1 (0 = up, PI / 2 = forward), between r0 and r1, x0 and x1. */
export const arcX = (k, r, x, [a0, a1], n = 8) => k.at(0, 0, 0, () => A.arc(k, r, x, [a0 - PI / 2, a1 - PI / 2], { axis: 'y', n }), [0, 0, -PI / 2])
/** The gear() of armour.js with every number in metres. */
export function track(rig, { half, w, pitch, in: t, link, road, sprocket, idler, rollers, still, sag = .012 }) {
  const look = f => (k, r) => real(k, () => f(k, r / M)), one = e => ({ ...e, at: e.at.map(x => (Array.isArray(x) ? units(x) : x * M)), r: e.r * M, look: look(e.look) })
  return A.gear(rig, { half: half * M, w: w * M, pitch: pitch * M, in: t * M, sag, link: (k, a, b) => real(k, () => link(k, a / M, b / M)), road: road.map(r => ({ ...one(r), y: r.y * M })), sprocket: one(sprocket), idler: one(idler), rollers: one(rollers), still: k => real(k, () => still(k)) })
}
/** A road wheel of Ansaldo with two rubber tyres and a gap for the horns: a rim, a shallow dish, a ring of eight bolts and a round hub. */
export function twinWheel(k, r, { h = .1, tyre = .042, gap = .03, hub = .05, bolts = 8, n = 15 } = {}) {
  const q = r - tyre
  lx(k, [[0, -h + .012], [q, -h], [r, -h], [r, -gap], [q, -gap]], { m: 'rubber', n }); lx(k, [[q, gap], [r, gap], [r, h - .01], [r - .01, h], [q, h]], { m: 'rubber', n })
  lx(k, [[q, h - .004], [q - .01, h + .005], [q - .022, h - .018], [hub * 1.1, h - .03], [hub, h - .002], [0, h + .006]], { hi: [0], n }); if (bolts) nuts(k, bolts, hub * 1.5, h - .03, .0085)
}
/** A round cap over a pivot of the running gear with its ring of eight bolts, its outer face at x = 0. */
export const pivotCap = (k, r = .082, d = .12, n = 8) => { lx(k, [[r, -d], [r, -.012], [r - .012, 0], [r * .55, .004], [r * .45, .014], [0, .016]], { n: 14, hi: [1] }); nuts(k, n, r * .74, .001, .0105) }
/** A flat shape of the running gear seen from the side: corners [z, y], th thick, its outer face at x. */
export const shape = (k, P, x, th, { m = 'main', b = .008 } = {}) => k.at(x - th / 2, 0, 0, () => A.prism(k, P, { w: th, b, m }))
/** An open hook as all these tanks have them, on a foot with two bolts; it stands on y = 0 and its mouth looks to -Z. */
export const hook = (k, s = 1) => k.at(0, 0, 0, () => { k.at(0, .008, 0, () => box(k, .07, .016, .13)); k.tube([[0, .012, .05], [0, .05, .055], [0, .085, .03], [0, .088, -.012], [0, .065, -.038]], .015, { n: 6, step: 2 }); k.one(() => { for (const z of [.052, -.052]) k.at(.02, .016, z, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) }, [0, 0, 0], s)
/** A headlamp on a bent foot, it looks to +Z: a deep round bowl with a rim. */
export const lamp = (k, r = .065, { m = 'main' } = {}) => { lz(k, [[0, -r * 1.35], [r * .55, -r * 1.2], [r * .92, -r * .4], [r, 0], [r * 1.12, r * .05], [r * 1.12, r * .3], [r * .9, r * .34]], { m, n: 14, hi: [5] }); lz(k, [[r * .92, r * .24], [r * .5, r * .34], [0, r * .38]], { m: 'glass', n: 14 }) }
/** A lid of sheet with a worn edge lying on a wall: w along the wall, l up the wall, hinges on the side d (1: above, -1: below). */
export function flap(k, w, l, { h = .012, d = 1, hinges = 2, grip = false, m = 'main', c = .02 } = {}) {
  k.plate(rect(w, l, c), h, { m, b: .004 }); k.one(() => { for (let i = 0; i < hinges; i++) k.at((i - (hinges - 1) / 2) * w * .58, h, d * l * .47, () => { k.at(0, .006, 0, () => brick(k, .05, .014, .055)); k.at(-.03, .01, d * .03, () => k.rod(.011, .06, { axis: 'x', m: 'main', n: 6 })) }) })
  if (grip) pipe(k, [[-.05, h - .005, -d * l * .3], [-.05, h + .03, -d * l * .3], [.05, h + .03, -d * l * .3], [.05, h - .005, -d * l * .3]], .007, 'metal', 5)
}
/** A grille on a flat place with corners a, b, c, d (a to b is across the slats): a dark hole, n slats and a frame around it. */
export function slats(k, [a, b, c, d], n, { h = .014, rim = .022, m = 'main' } = {}) {
  let N = unit(cross(sub(b, a), sub(d, a))); if (N[1] < 0) N = N.map(x => -x); const p = (u, v, y) => add(add(add(a, sub(b, a), u), sub(d, a), v), add(sub(c, b), sub(d, a), -1).map(x => x * u * v)).map((x, i) => x + N[i] * y)
  A.begin(k, 'ink'); k.quad(p(0, 0, .003), p(1, 0, .003), p(1, 1, .003), p(0, 1, .003), N); const turn = dot(cross(sub(b, a), sub(d, a)), N) > 0 ? 1 : -1, Q = (e, f, g, l, o) => (turn > 0 ? k.quad(e, f, g, l, o) : k.quad(l, g, f, e, o)), side = unit(sub(a, b))
  k.one(() => { A.begin(k, m); for (let i = 0; i < n; i++) { const u = (i + .28) / n, w = (i + .78) / n; Q(p(u, 0, h), p(w, 0, h), p(w, 1, h), p(u, 1, h), N); k.quad(p(u, 0, 0), p(u, 0, h), p(u, 1, h), p(u, 1, 0), side) } })
  for (const [e, f] of [[a, b], [b, c], [c, d], [d, a]]) beam(k, add(e, N, h * .55), add(f, N, h * .55), rim, h * 1.5, { m, up: N })
}
const SIGNS = { R: '00-04-24-22-02 12-20', E: '24-04-00-20 02-22', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 12-22', 4: '04-02-22 24-20', 5: '24-04-02-22-20-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22' }
/** Painted figures, and the R and E of the Royal Army, h high, on a surface with +Z up. on: the id of the piece below. */
export function serial(k, text, h = .1, { m = 'accent', on, y = .003 } = {}) {
  const u = h / 4, w = h * .19, step = 3.1 * u, all = [...text], way = k.m.determinant() < 0 ? -1 : 1, W = (all.length * 3.1 - 1.1) * u
  painted(k, on, () => k.one(() => { A.begin(k, m); all.forEach((c, i) => { const x0 = W / 2 - i * step; for (const l of (SIGNS[c] ?? '').split(' ')) { const P = l.split('-').filter(Boolean).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, y, z]), [0, 1, 0]) } } }) }))
}
/** The Italian tank mark of 1940 to 1943: a rectangle in the colour of the company with upright white bars for the platoon and the tank's number above it. It lies in the plane of a wall; on: the id of the piece below. */
export function company(k, { w = .2, h = .12, bars = 1, no, m = 'trim', on }) {
  const way = k.m.determinant() < 0 ? -1 : 1, q = (a, b, c, d, y, s) => { A.begin(k, s); k.quad([a, y, d], [b, y, d], [b, y, c], [a, y, c], [0, 1, 0]) }
  painted(k, on, () => k.one(() => { q(-w / 2, w / 2, -h / 2, h / 2, .006, m); for (let i = 0; i < bars; i++) { const x = (i - (bars - 1) / 2) * w * .26; q(x - w * .05, x + w * .05, -h / 2, h / 2, .009, 'accent') } })); if (no) k.at(0, 0, h * 1.12, () => serial(k, no, h * .8, { on })); return way
}
/** A number plate of the Royal Army: white, with a red R and black figures, in one line or two. */
export function plateRE(k, text, { w = .34, h = .1, two = false } = {}) {
  k.plate(rect(w, h, .008), .006, { m: 'accent', b: .002 }); const id = k.piece, s = two ? h * .36 : h * .62; k.at(0, .006, 0, () => { if (two) { k.at(0, 0, h * .24, () => serial(k, 'RE', s, { m: 'ink', on: id })); k.at(0, 0, -h * .22, () => serial(k, text, s, { m: 'ink', on: id })) } else serial(k, 'RE ' + text, s, { m: 'ink', on: id }) })
}
/** The plain cross of the German army on a flat wall, r from its middle to an end. Only for tanks that Germany took over. */
export const cross43 = (k, r = .12, on) => painted(k, on, () => k.one(() => { for (const [m, w, y] of [['accent', .36, .0085], ['ink', .2, .011]]) { A.begin(k, m); const q = (a, b, y) => k.quad([-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b], [0, 1, 0]); q(r, w * r, y); q(w * r, r, y + .001) } }))
/** A short rod aerial on its rubber foot. */
export const whip = (k, h = .55) => { k.lathe([[.024, 0], [.024, .03], [.014, .04], [.014, .11], [.006, .13], [.004, h], [0, h]], { n: 6, m: 'frame' }) }
/** A pole of wood with straps, lying along Z. */
const pole = (k, l, r = .013, m = 'panel') => { k.at(0, r + .012, -l / 2, () => k.rod(r, l, { axis: 'z', m, n: 6 })); k.one(() => { for (const z of [-l * .3, l * .3]) k.at(0, r + .008, z, () => brick(k, r * 2 + .022, r * 2 + .016, .02, { m: 'frame' })) }) }
/** Tools along +Z, lying on y = 0: shovel, bar, pick, sledge. */
export const tools = {
  shovel(k, l = .8) { pole(k, l); k.at(0, .012, l / 2 + .1, () => k.plate([[-.03, -.13], [-.075, -.07], [-.08, .05], [-.05, .1], [0, .13], [.05, .1], [.08, .05], [.075, -.07], [.03, -.13]], .012, { m: 'frame', b: .004 })); k.at(0, .024, -l / 2 - .02, () => brick(k, .1, .024, .026, { m: 'panel' })) },
  bar(k, l = 1.1) { pole(k, l, .011, 'metal') },
  pick(k, l = .75) { pole(k, l, .015); k.at(0, .03, l / 2, () => k.tube([[-.27, 0, -.06], [-.12, 0, 0], [0, 0, .012], [.12, 0, 0], [.27, 0, -.06]], .014, { n: 5, m: 'frame', step: 2 })) },
  sledge(k, l = .7) { pole(k, l, .014); k.at(0, .035, l / 2, () => box(k, .16, .055, .06, { m: 'frame' })) },
}

/** The squat screw jack that the L6 and the medium tanks carry, 23 cm high: a broad round foot, a gear case with the square for the crank on one side, a short thick barrel with a collar. */
export const l6Jack = k => { k.lathe([[.112, 0], [.112, .018], [.1, .026], [.09, .034], [.086, .062], [.07, .074], [.05, .084], [.047, .19], [.056, .194], [.056, .216], [.034, .222], [.03, .232], [0, .234]], { n: 16, hi: [1, 8] }); k.at(.045, .068, 0, () => { lx(k, [[.032, 0], [.032, .045], [.043, .05], [.043, .064], [.018, .068], [.018, .09], [0, .09]], { n: 11, hi: [3] }) }); k.at(-.045, .068, 0, () => lx(k, [[0, -.045], [.028, -.045], [.034, -.038], [.034, 0]], { n: 10 })) }

// ================================================================ the L6/40
/** One shoe of the light Ansaldo track: an open frame, a ridge across it with two small teeth, a hinge tube, and one horn inside. */
export const l6Link = (k, w, p) => {
  const flat = (x, z, a, y, c) => { for (const d of [1, -1]) { const q = [[x - a / 2, d * y, z + c / 2], [x + a / 2, d * y, z + c / 2], [x + a / 2, d * y, z - c / 2], [x - a / 2, d * y, z - c / 2]]; d > 0 ? k.quad(...q) : k.quad(...q.reverse()) } }
  A.begin(k, 'frame'); for (const s of [1, -1]) flat(s * w * .34, 0, w * .3, .008, p * .98); k.at(0, .001, p * .14, () => brick(k, w * .98, .036, p * .26, { m: 'metal', low: false })); A.begin(k, 'frame'); flat(0, -p * .38, w * .5, .012, p * .24)
  A.begin(k, 'frame'); const a = .024, b = p * .26, t = [[a * .5, -.062, b * .25], [-a * .5, -.062, b * .25], [-a * .5, -.062, -b * .25], [a * .5, -.062, -b * .25]], f = [[a, -.006, b], [-a, -.006, b], [-a, -.006, -b], [a, -.006, -b]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = cross(sub(f[j], f[i]), sub(t[i], f[i])), c = mean([f[i], f[j]]); k.quad(...(n[0] * c[0] + n[2] * c[2] > 0 ? [f[i], f[j], t[j], t[i]] : [f[j], f[i], t[i], t[j]])) }
}
/** The drive wheel of the L6, in front: a toothed ring of sixteen on a flat disc with a ring of eight bolts and a castle nut. */
export function l6Sprocket(k, r) {
  const o = r - .012; k.one(() => ring(16, t => k.at(0, Math.cos(t) * o, Math.sin(t) * o, () => k.at(0, .006, 0, () => brick(k, .05, .05, .03, { m: 'metal', low: false })), [t, 0, 0]))); lx(k, [[0, -.06], [o, -.05], [o, .046], [o - .024, .055], [o - .03, .036], [.1, .026], [.095, .05], [.06, .055], [.05, .075], [.04, .075], [.032, .105], [0, .108]], { n: 22, hi: [2] })
  nuts(k, 8, .135, .027, .012); nuts(k, 8, .075, .052, .007, .2); lx(k, [[.006, .108], [0, .109]], { m: 'ink', n: 6 })
}
/** The wheel behind, just off the ground: a flat disc with eight slots near the rim, eight bolts between them and eight inside. */
export function l6Idler(k, r) {
  lx(k, [[r - .014, -.05], [r, -.045], [r, .03], [r - .014, .036], [r - .02, .022], [.07, .022], [.06, .05], [.03, .056], [.03, .1], [0, .102]], { n: 24, hi: [2] }); lx(k, [[0, -.05], [r - .014, -.05]], { m: 'frame', n: 16 })
  k.one(() => ring(8, t => k.at(.0235, Math.cos(t) * (r - .043), Math.sin(t) * (r - .043), () => { A.begin(k, 'ink'); const P = [[.014, -.03], [.014, .03], [0, .042], [-.014, .03], [-.014, -.03], [0, -.042]].map(([y, z]) => [0, y, z]); for (let i = 1; i < 5; i++) k.tri(P[0], P[i], P[i + 1], [1, 0, 0]) }, [t, 0, 0]))); nuts(k, 8, r - .045, .023, .0105, PI / 8); nuts(k, 8, .105, .023, .0105, PI / 8)
  nuts(k, 6, .012, .1, .012, 0, 'frame')
}
/** The L6's running gear: on each side two bogies of two wheels, each hung on a swing arm that arches over a wheel, three small wheels above, the drive in front, a trailing wheel on its own arm behind. */
export const l6Gear = rig => track(rig, {
  half: .83, w: .26, pitch: .0923, in: .022, sag: .008, link: l6Link,
  road: [{ at: [1.013, .455, -.1, -.65], y: .235, r: .19, look: (k, r) => twinWheel(k, r, { h: .085, hub: .042 }) }],
  sprocket: { at: [1.65, .675], r: .24, look: l6Sprocket }, idler: { at: [-1.65, .29], r: .245, look: l6Idler },
  rollers: { at: [[1.21, .76], [.165, .735], [-.86, .63]], r: .1, look: (k, r) => twinWheel(k, r, { h: .07, tyre: .034, gap: .022, hub: .028, bolts: 0, n: 11 }) },
  still: k => {
    const inner = -.225
    for (const [z, d] of [[1.335, 1], [-.985, -1]]) { const Z = t => z + t * d, y0 = d > 0 ? .485 : .43, c = d > 0 ? [.734, .333] : [-.375, .333]
      // the swing arm, like a neck that bends over the wheel down to the middle of the bogie
      const W = d > 0 ? 1.013 : -.65, bow = (r, t) => [W + d * Math.sin(t) * r, .24 + Math.cos(t) * r], from = d > 0 ? .86 : .98, out = [0, .2, .4, .6, .8, 1].map(q => lerp(from, -1.08, q)), E = [[c[0] + d * -.05, .31], [c[0], .28], [c[0] + d * .05, .31]], order = P => (d > 0 ? P : P.reverse())
      shape(k, order([...out.map(t => bow(.385, t)), ...E, ...[-1.0, -.6, -.2, .2, .7].map(t => bow(.212, t))]), .05, .075, { b: .01 }); shape(k, order([...out.map(t => bow(.392, t)), ...[...out].reverse().map(t => bow(.35, t))]), .065, .105, { b: .01 })
      k.at(.115, y0, z, () => pivotCap(k, .085, .3)); k.at(inner, y0, z, () => k.rod(.06, .2, { axis: 'x', n: 10 })); k.at(inner, c[1], c[0], () => k.rod(.03, .36, { axis: 'x', n: 8 }))
      // the frame of the bogie: an outer plate with a rib along it, and its twin inside
      const a = d > 0 ? 1.013 : -.65, b = d > 0 ? .455 : -.1, lo = Math.min(a, b), hi = Math.max(a, b), B = [[hi + .035, .2], [hi + .042, .245], [hi + .01, .275], [c[0] + .05, .385], [c[0], .405], [c[0] - .05, .385], [lo - .01, .275], [lo - .042, .245], [lo - .035, .2], [lo + .1, .165], [hi - .1, .165]]
      shape(k, B, .115, .022, { b: .006 }); k.at(.116, .212, c[0], () => { k.loft([{ y: -.011, p: [[0, -.25], [.03, -.1], [.034, 0], [.03, .1], [0, .25]] }, { y: .011, p: [[0, -.25], [.026, -.1], [.03, 0], [.026, .1], [0, .25]] }]) })
      k.at(.113, c[1], c[0], () => lx(k, [[.042, 0], [.042, .016], [.018, .02], [.014, .028], [0, .028]], { n: 12 })); for (const w of [a, b]) { k.at(.113, .235, w, () => lx(k, [[.026, 0], [.026, .01], [.015, .012], [.013, .026], [0, .026]], { n: 7 })) }
    }
    // the lug with the third small wheel, the axles of the other two
    shape(k, [[-.8, .58], [-.82, .655], [-.86, .68], [-.9, .655], [-.94, .57]], .1, .03); for (const [z, y] of [[1.21, .76], [.165, .735], [-.86, .63]]) k.at(inner, y, z, () => k.rod(.02, z < 0 ? .34 : .31, { axis: 'x', m: 'frame', n: 7 }))
    // the arm of the trailing wheel with its stop below
    shape(k, [[-1.13, .49], [-1.13, .36], [-1.2, .325], [-1.66, .235], [-1.705, .27], [-1.7, .315], [-1.36, .47], [-1.24, .51]], .095, .04, { b: .01 }); k.at(.118, .43, -1.21, () => pivotCap(k, .085, .1)); k.at(inner, .43, -1.21, () => k.rod(.06, .3, { axis: 'x', n: 10 })); k.at(.12, .29, -1.27, () => { box(k, .07, .1, .1); k.at(0, -.06, 0, () => k.lathe([[.045, -.025], [.03, .0], [.03, .03]], { n: 8 })) })
    k.at(-.02, .29, -1.65, () => k.rod(.03, .13, { axis: 'x', m: 'metal', n: 8 })); k.at(.095, .285, -1.65, () => lx(k, [[.032, 0], [.032, .012], [.02, .014], [.018, .04], [0, .04]], { m: 'frame', n: 8 }))
    // the lever and rod of the front damper, the twin links behind the front arm
    k.at(inner + .02, 0, 0, () => { beam(k, [.03, .72, .5], [.03, .66, .36], .035, .03); pipe(k, [[.03, .66, .36], [.03, .36, .42]], .012); k.at(.0, .72, .5, () => k.rod(.03, .06, { axis: 'x', n: 8 })); for (const z of [.64, .7]) beam(k, [.02, .74, z + .04], [.02, .52, z], .03, .02) })
    k.at(-.235, .675, 1.65, () => lx(k, [[.215, 0], [.215, .06], [.2, .075], [.13, .08], [.13, .18], [0, .18]], { n: 20 })); k.at(0, .675, 1.65, () => nuts(k, 10, .185, -.16, .011))
  },
})
const L6 = { NOSE: [1.763, .853], ROOF: 1.522, x: .14, z: .24 }, guard = z => .915 + .071 * z
/** The L6's hull without turret: the nose and its slant, the box for the crew with its slanted corners, the engine under a low gable. Returns the walls by name and the id of the box. */
export function l6Hull(k) {
  // the tub with the nose, and the gable over the engine
  A.prism(k, [[1.763, .853], [1.73, .504], [1.197, .4], [-1.5, .43], [-1.517, .45], [-1.517, 1.15], [-1.165, 1.2], [-.4, 1.2], [.9, 1.12], [.855, 1.11]], { w: 1.22, b: .01 })
  const gable = [[-.4, 1.2, 1.393], [-1.165, 1.2, 1.393], [-1.52, 1.14, 1.29]], G = gable.flatMap(([z, e, t]) => [[.635, e, z], [.07, t, z], [-.07, t, z], [-.635, e, z]]), F = []; for (const i of [0, 4]) F.push([i, i + 1, i + 5, i + 4], [i + 1, i + 2, i + 6, i + 5], [i + 2, i + 3, i + 7, i + 6]); F.push([0, 1, 2, 3], [8, 9, 10, 11], [0, 4, 7, 3], [4, 8, 11, 7]); plates(k, G, F, { b: .008 })
  // the crew's box
  const t = L6.ROOF, V = [[.58, 1.09, .855], [.8, .957, .6], [.8, .885, -.42], [.56, t, .774], [.73, t, .56], [.73, t, -.4], [.58, .95, .855]], P = [...V, ...V.map(([x, y, z]) => [-x, y, z])], m = 7; plates(k, P, [[0, m, m + 3, 3], [0, 3, 4, 1], [6, 0, 1], [m + 1, m, m + 6], [1, 4, 5, 2], [m, m + 1, m + 4, m + 3], [m + 1, m + 2, m + 5, m + 4], [2, 5, m + 5, m + 2], [3, m + 3, m + 4, m + 5, 5, 4], [6, m + 6, m, 0], [6, 1, 2, m + 2, m + 1, m + 6]], { b: .009 })
  const id = k.piece, side = s => wall([[s * .8, .885, -.42], [s * .8, .957, .6], [s * .73, t, .56], [s * .73, t, -.4]]), cheek = s => wall([[s * .8, .957, .6], [s * .58, 1.09, .855], [s * .56, t, .774], [s * .73, t, .56]])
  return { id, left: side(1), right: side(-1), cheeks: [cheek(1), cheek(-1)], front: wall([[-.58, 1.09, .855], [.58, 1.09, .855], [.56, t, .774], [-.56, t, .774]]), nose: wall([[-.61, .504, 1.73], [.61, .504, 1.73], [.61, .853, 1.763], [-.61, .853, 1.763]]), slope: wall([[-.61, .853, 1.763], [.61, .853, 1.763], [.58, 1.11, .855], [-.58, 1.11, .855]], [0, .5, .8]), stern: wall([[.61, .45, -1.517], [-.61, .45, -1.517], [-.61, 1.15, -1.517], [.61, 1.15, -1.517]]) }
}
/** All bolt heads of the L6's hull, as many as the photographs show. */
export function l6Bolts(k, W) {
  for (const w of [W.left, W.right]) heads(k, w, [...row(8, [.05, .95], [.97, .95]), ...row(8, [.05, .06], [.97, .06]), [.035, .64], [.035, .35]])
  heads(k, W.left, [[.965, .64], [.965, .35], [.8, .88], [.67, .88], [.8, .15], [.3, .15]]); heads(k, W.right, [[.1, .8], [.1, .48], [.1, .2], [.4, .9], [.62, .9]])
  for (const w of W.cheeks) heads(k, w, [[.12, .93], [.45, .93], [.1, .6], [.1, .3], [.9, .6], [.9, .3], [.2, .07], [.5, .07], [.8, .07]])
  heads(k, W.front, [...row(7, [.03, .06], [.97, .06]), [.03, .93], [.08, .95], [.5, .95], [.62, .95], [.74, .95], [.87, .95], [.97, .93], [.03, .5], [.97, .5], [.48, .8], [.48, .62]])
  heads(k, W.nose, [...row(8, [.03, .92], [.97, .92]), ...row(15, [.1, .1], [.9, .1])], .014); heads(k, W.slope, [...[.14, .23, .36, .48, .6, .74, .84].map(u => [u, .035]), ...[.03, .97].flatMap(u => [[u, .18], [u, .4], [u, .62], [u, .84]]), ...row(6, [.16, .965], [.86, .965])])
  heads(k, W.stern, [...row(15, [.05, .04], [.95, .04]), [.06, .95], [.94, .95], [.2, .96], [.8, .96], [.5, .93], [.35, .95], [.65, .95]])
}
/** The front: the plate at the nose with its ring, flanges with ribs, two hooks, the big lid over the gearbox, the driver's flap with its hooded slit, and the lamps. */
export function l6Front(k, W) {
  put(k, W.nose.at(.5, .48), W.nose.n, () => { k.plate(rect(.13, .13, .02), .014, { b: .004 }); k.one(() => { for (const x of [.045, -.045]) for (const z of [.045, -.045]) k.at(x, .014, z, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }); k.at(0, .03, -.005, () => k.tube([[-.04, -.02, .015], [-.04, .02, .0], [-.02, .045, -.012], [.02, .045, -.012], [.04, .02, 0], [.04, -.02, .015]], .009, { n: 5, m: 'frame', step: 2 })) })
  for (const s of [1, -1]) { put(k, W.nose.at(.5 + s * .465, .42), W.nose.n, () => { box(k, .07, .014, .27); k.one(() => { for (const z of [.1, .03, -.04, -.11]) k.at(s * .005, .012, z, () => brick(k, .055, .03, .012)); for (const z of [.065, -.005, -.075]) k.at(-s * .014, .007, z, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) }); put(k, W.slope.at(.5 + s * .33, .065), W.slope.n, () => hook(k), [0, 0, 1]) }
  put(k, W.slope.at(.5, .32), W.slope.n, () => { k.plate([[-.4, -.16], [.4, -.16], [.36, .17], [-.36, .17]], .009, { b: .003 }); k.one(() => { for (const x of [-.22, -.17, .17, .22]) k.at(x, .009, .14, () => k.lathe([[.01, 0], [0, .009]], { n: 5 })) }) }, [0, 1, -3])
  // the driver sits on the right: his flap, closed, with the hood over the slit; a notch in the roof above it
  put(k, W.front.at(.255, .58), W.front.n, () => { k.plate(rect(.42, .26, .03), .02, { b: .005 }); k.at(0, .02, -.04, () => { A.prism(k, [[-.035, 0], [.045, 0], [.03, .035], [-.02, .03]], { w: .2, b: .005 }); k.at(0, .016, -.0362, () => brick(k, .14, .014, .004, { m: 'ink' })) }); k.one(() => { for (const [x, z] of [[-.17, .09], [-.06, .1], [.06, .1], [.17, .09], [-.15, .01], [.15, .01], [-.17, -.1], [.17, -.1]]) k.at(x, .02, z, () => k.lathe([[.012, 0], [0, .011]], { n: 5 })) }) })
  k.at(-.3, L6.ROOF, .745, () => { box(k, .2, .012, .07, { m: 'ink' }); k.at(0, .012, -.045, () => box(k, .22, .03, .03)) })
  for (const [i, s] of [1, -1].entries()) { const w = W.cheeks[i], p = w.at(.5, .66); put(k, p, w.n, () => k.lathe([[.045, 0], [.045, .012], [.03, .02], [.024, .07], [0, .07]], { n: 10 })); k.at(p[0] + w.n[0] * .09 + s * .005, p[1] + .025, p[2] + w.n[2] * .09 + .03, () => { k.at(0, -.05, -.03, () => box(k, .03, .06, .03)); lamp(k, .068) }) }
}
/** The guards, one even sheet with a rolled edge on each side, a step that hangs below them, a small upright plate in front, and marker rods. */
export function l6Guards(k) {
  k.mirror(() => {
    bent(k, [[1.86, guard(1.86) - .012], [1.8, guard(1.8)], [-1.74, guard(-1.74)], [-1.8, guard(-1.8) - .012]], .6, .945, .016); beam(k, [.945, guard(1.84) - .02, 1.84], [.945, guard(-1.78) - .02, -1.78], .024, .05, { b: .006 })
    k.at(.625, 0, 0, () => A.prism(k, [[1.86, guard(1.86)], [1.77, .85], [1.1, 1.0], [.9, guard(.9)]], { w: .012, b: 0 })); k.at(.6325, .965, 1.72, () => lx(k, [[.03, 0], [0, 0]], { m: 'ink', n: 10 })); pipe(k, [[.935, .9, .36], [.948, .84, .35], [.948, .53, .32], [.948, .505, .29], [.948, .505, -.11], [.948, .53, -.14], [.948, .84, -.155], [.935, .87, -.16]], .0115, 'main', 6)
    for (const z of [.36, -.16]) k.at(.915, guard(z) + .004, z, () => box(k, .1, .016, .035)); k.at(.9, guard(1.72), 1.72, () => k.lathe([[.007, 0], [.005, .26], [0, .26]], { n: 5, m: 'frame' }))
    k.one(() => { for (const z of [1.5, 1.05, .6, -.5, -.95, -1.4]) k.at(.915, guard(z), z, () => k.lathe([[.011, 0], [0, .009]], { n: 5 })) })
  })
}
/** The engine deck: two lids with a raised mesh, two slatted grilles on the slant behind, two slanted air boxes at the crew's box, and the boxes for tools on the guards. */
export function l6Deck(k) {
  k.mirror(() => {
    const u = (t, z) => z > -1.165 ? [lerp(.07, .635, t), lerp(1.393, 1.2, t), z] : [lerp(.07, .635, t), lerp(lerp(1.393, 1.29, (-1.165 - z) / .355), lerp(1.2, 1.14, (-1.165 - z) / .355), t), z], n = unit([.193, .565, 0])
    put(k, u(.47, -.79), n, () => { k.plate(rect(.5, .46, .02), .014, { b: .004 }); k.at(-.01, .014, -.03, () => { k.plate(rect(.3, .25, .01), .01, { b: .003 }); k.at(0, .01, 0, () => slats(k, [[-.125, 0, -.1], [-.125, 0, .1], [.125, 0, .1], [.125, 0, -.1]], 8, { h: .006, rim: .012 })) }); k.one(() => { for (const z of [.14, -.14]) k.at(.27, .012, z, () => brick(k, .09, .018, .03)); for (const z of [.14, -.14]) k.at(-.24, .018, z, () => k.rod(.011, .08, { axis: 'z', m: 'main', n: 5 })) }) }, [0, 0, 1])
    slats(k, [u(.1, -1.5), u(.8, -1.5), u(.8, -1.19), u(.1, -1.19)], 22, { h: .016, rim: .03 })
    // the air box against the crew's box
    k.at(.52, 0, 0, () => A.prism(k, [[-.4, 1.475], [-.46, 1.465], [-.5, 1.43], [-.58, 1.27], [-.58, 1.2], [-.4, 1.2]], { w: .36, b: .018 }))
    // the box on the guard, its outer back corner cut off
    const y = guard(-.8); k.at(0, y - .02, 0, () => k.plate([[.61, -.42], [.61, -1.18], [.8, -1.12], [.92, -.98], [.92, -.42]].reverse(), 1.19 - y, { b: .005 })); k.at(0, 1.17, 0, () => k.plate([[.6, -.42], [.6, -1.19], [.81, -1.13], [.935, -.985], [.935, -.42]].reverse(), .03, { b: .006 })); k.at(.938, 1.15, -.66, () => { box(k, .012, .08, .03, { m: 'metal' }) })
  })
  k.one(() => { for (const s of [1, -1]) for (const z of [-.45, -.62, -.8, -1.0, -1.15]) put(k, [s * .05, 1.394, z], [0, 1, 0], () => k.lathe([[.01, 0], [0, .009]], { n: 5 })) })
}
/** The back: the round domed cover over the cooling fan with sixteen bolts, the plate for the crank with the hook below it, two hooks, angle plates, the number, a lamp. */
export function l6Stern(k, W, no) {
  put(k, [0, .81, -1.517], [0, 0, -1], () => { k.lathe([[.325, 0], [.325, .012], [.3, .02], [.262, .022], [.25, .05], [.22, .078], [.16, .096], [0, .104]], { n: 26, hi: [0] }); k.one(() => ring(16, t => k.at(Math.sin(t) * .292, .02, Math.cos(t) * .292, () => k.lathe([[.0125, 0], [0, .011]], { n: 5 })), .1)); k.at(0, .096, 0, () => { k.plate([[-.07, .06], [-.08, .03], [-.04, -.08], [.04, -.08], [.08, .03], [.07, .06]].reverse(), .014, { b: .004 }); k.one(() => { for (const [x, z] of [[.055, .04], [-.055, .04], [.045, -.02], [-.045, -.02], [.028, -.062], [-.028, -.062]]) k.at(x, .014, z, () => k.lathe([[.009, 0], [0, .008]], { n: 5 })) }); k.lathe([[.036, .012], [.036, .04], [.022, .044], [.022, .02]], { n: 12, hi: [1] }); k.lathe([[.022, .025], [0, .025]], { n: 10, m: 'ink' }); k.at(0, .03, -.1, () => k.tube([[.012, 0, .03], [.012, 0, -.03], [0, .0, -.055], [-.012, 0, -.03], [-.012, 0, .03]], .009, { n: 5, step: 2, m: 'metal' })) }) })
  for (const s of [1, -1]) { put(k, [s * .5, .66, -1.517], [0, 0, -1], () => hook(k, .9), [0, 1, 0]); put(k, [s * .565, .83, -1.518], [0, 0, -1], () => { k.plate(rect(.08, .17, .01), .01, { b: .003 }); k.one(() => { for (const z of [.055, 0, -.055]) k.at(0, .01, z, () => k.lathe([[.01, 0], [0, .009]], { n: 5 })) }) }) }
  if (no) put(k, [.46, 1.0, -1.522], [0, 0, -1], () => plateRE(k, no, { w: .2, h: .14, two: true })); k.at(.38, 1.13, -1.54, () => { box(k, .05, .05, .04); lz(k, [[0, -.05], [.026, -.05], [.026, -.02]], { m: 'glow', n: 10 }) }); put(k, [0, 1.1, -1.517], [0, 0, -1], () => k.lathe([[.03, 0], [.03, .01], [.016, .014], [.016, .035], [0, .035]], { n: 10 }))
}
/** What lies on the guards: bar and shovel on the left in front, the jack on the right, a spare wheel on its bracket behind on the left, the silencer on the right. */
export function l6Stowage(k) {
  const lie = (x, z, fn) => k.at(x, guard(z), z, fn, [-.071, 0, 0]); lie(.72, 1.22, () => tools.bar(k, 1.15)); lie(.83, 1.14, () => tools.shovel(k, .78)); lie(-.79, 1.16, () => l6Jack(k))
  const y = guard(-1.47); k.at(.79, y, -1.47, () => { for (const s of [1, -1]) A.on(k, [s * .085, .1, 0], [s, 0, 0], () => k.plate([[-.05, -.1], [.05, -.1], [.018, .14], [-.018, .14]], .012, { b: .003 })); k.at(-.09, .215, 0, () => k.rod(.012, .18, { axis: 'x', m: 'metal', n: 6 })); k.at(0, .215, 0, () => twinWheel(k, .178, { h: .072, gap: .012, hub: .042 })) })
  k.at(-.775, y + .145, -1.4, () => { lz(k, [[0, -.31], [.07, -.31], [.098, -.285], [.103, -.27], [.103, .27], [.098, .285], [.07, .31], [0, .31]], { hi: [2, 4], n: 16 }); k.at(0, 0, -.3, () => lz(k, [[.02, 0], [.05, -.13], [.056, -.13]].reverse(), { n: 10, m: 'frame' })); k.at(0, 0, -.43, () => lz(k, [[0, 0], [.052, 0]], { n: 10, m: 'ink' })); k.one(() => { for (const z of [-.19, .19]) { k.at(0, -.12, z, () => box(k, .05, .07, .03)); lz(k, [[.105, z - .014], [.108, z - .014], [.108, z + .014], [.105, z + .014]], { n: 16 }) } }) })
  k.at(-.69, 1.06, -1.13, () => k.at(0, 0, 0, () => k.lathe([[.09, 0], [.085, .05], [.055, .09], [0, .1]], { n: 12, soft: true })))
}
/** The one-man turret of the L6, from its foot up, z = 0 in the middle of its ring: eight sides, the corners below the gun cut away, a slanted roof in front, a door behind and a square lid with a round periscope. flat: with the one flat plate in front of the flame-thrower. Returns its walls. */
export function l6Turret(k, { flat = false } = {}) {
  const R = .45, C = [.52, 0, .12], D = [.43, R, .075], E = [.52, 0, -.37], F = [.43, R, -.335], G = [.3, 0, -.6], H = [.262, R, -.475], a = flat ? [.345, 0, .55] : [.278, 0, .53], b = flat ? [.322, .2, .525] : [.335, .185, .47], c = flat ? [.295, .4, .5] : [.28, .4, .5]
  const V = [C, D, E, F, G, H, a, b, c], P = [...V, ...V.map(([x, y, z]) => [-x, y, z])], m = 9, S = o => [[o, o + 1, o + 3, o + 2], [o + 2, o + 3, o + 5, o + 4], [o + 7, o, o + 1, o + 8], [o + 6, o, o + 7]]
  plates(k, P, [...S(0), ...S(m), [4, 5, m + 5, m + 4], [6, 7, m + 7, m + 6], [7, 8, m + 8, m + 7], [1, m + 1, m + 8, 8], [1, 3, 5, m + 5, m + 3, m + 1], [0, 2, 4, m + 4, m + 2, m, m + 6, 6]], { b: .008 }); const id = k.piece
  k.at(0, -.014, -.01, () => k.lathe([[.49, -.012], [.49, .02]], { n: 24, m: 'frame' }))
  const f = s => wall([[s * .52, 0, -.37], [s * .52, 0, .12], [s * .43, R, .075], [s * .43, R, -.335]], [0, .2, -.1]), r = s => wall([[s * .3, 0, -.6], [s * .52, 0, -.37], [s * .43, R, -.335], [s * .262, R, -.475]], [0, .2, -.1]), side = s => p => p.map(([x, y, z]) => [s * x, y, z]), q = s => wall(side(s)([b, C, D, c]), [0, .2, -.1]), low = s => wall(side(s)([a, C, C, b]), [0, .2, -.1]), back = wall([[.3, 0, -.6], [-.3, 0, -.6], [-.262, R, -.475], [.262, R, -.475]], [0, .2, -.1])
  for (const s of [1, -1]) { heads(k, f(s), [...[.07, .93].flatMap(u => [[u, .13], [u, .4], [u, .66], [u, .93]]), [.36, .14], [.64, .14], [.5, .94]]); heads(k, r(s), [[.1, .13], [.9, .13], [.1, .4], [.9, .4], [.1, .66], [.9, .66], [.1, .93], [.9, .93], [.5, .13], [.5, .93]])
    heads(k, q(s), [[.9, .2], [.9, .5], [.92, .84], [.09, .35], [.09, .72], [.5, .93]]); heads(k, low(s), [[.3, .1], [.68, .1], [.3, .82], [.62, .8]])
    // the pistol port with its four bolts
    const w = f(s); put(k, w.at(.36, .6), w.n, () => { k.plate(rect(.06, .035, .012), .006, { m: 'ink', b: 0 }) }); heads(k, w, [[.28, .52], [.44, .52], [.28, .72], [.44, .72]], .01) }
  // the door behind, hung from two hinges above
  put(k, back.at(.5, .55), back.n, () => { k.plate(rect(.43, .34, .03), .016, { b: .004 }); k.one(() => { for (const x of [-.18, 0, .18]) for (const z of [-.135, .135]) k.at(x, .016, z, () => k.lathe([[.0115, 0], [0, .01]], { n: 5 })); for (const x of [-.18, .18]) k.at(x, .016, 0, () => k.lathe([[.0115, 0], [0, .01]], { n: 5 })) }); for (const x of [.13, -.13]) k.at(x, .014, .165, () => { brick(k, .05, .018, .07); k.at(-.025, .012, .03, () => k.rod(.012, .05, { axis: 'x', m: 'main', n: 6 })) }) }); heads(k, back, [[.05, .1], [.95, .1], [.06, .5], [.94, .5], [.07, .93], [.93, .93], [.35, .1], [.65, .1]])
  // the roof
  k.at(0, R, -.17, () => { k.plate(rect(.56, .48, .03), .012, { b: .004 }); k.at(0, .012, -.03, () => k.plate(rect(.48, .38, .03), .016, { b: .005 })); k.one(() => { for (const x of [-.16, .16]) { k.at(x, .03, .14, () => brick(k, .06, .02, .1)); k.at(x - .035, .036, .185, () => k.rod(.012, .07, { axis: 'x', m: 'main', n: 6 })) } }); k.at(.15, .028, -.1, () => k.lathe([[.03, 0], [.03, .014], [0, .018]], { n: 10 })) })
  k.at(-.02, R, .17, () => { k.lathe([[.072, 0], [.072, .012], [.056, .02], [.052, .05], [.026, .095], [.022, .11], [.022, .14], [.015, .145], [.015, .165], [0, .165]], { n: 14, hi: [1, 7] }) })
  k.one(() => { for (const s of [1, -1]) for (const [x, y, z] of [[.4, R, .05], [.4, R, -.3], [.3, R, .08], [.27, .405, .46], [.1, .405, .46]]) k.at(s * x, y - .002, z, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) })
  return { id, left: f(1), right: f(-1), back }
}
/** The drum the gun turns in: half round, with end plates, a sill below and a lip of the roof above. */
export function l6Drum(k) {
  k.at(0, .212, .46, () => { lx(k, [[0, -.262], [.212, -.262], [.212, .262], [0, .262]], { n: 26, hi: [1] }); for (const s of [1, -1]) k.at(s * .267, .0, -.02, () => { k.at(0, 0, 0, () => A.on(k, [0, 0, 0], [s, 0, 0], () => k.plate([[0, .1], [.07, -.05], [-.07, -.05]].map(([x, z]) => [x, z]).reverse(), .016, { b: .004 }), [0, 0, 1])); nuts(k, 3, .05, s * .016, .009) }) })
  k.at(0, .05, .6, () => A.prism(k, [[.07, .05], [.05, -.05], [-.16, -.05], [-.16, .05]], { w: .54, b: .006 })); beam(k, [.27, .418, .5], [-.27, .418, .5], .05, .018, { up: [0, 1, 0] })
}
/** The Breda 20/65 with the 8 mm gun below it, in one long oval housing; (0, 0) is the axle of the drum. Returns the muzzle. */
export function breda20(k) {
  k.at(0, 0, 0, () => { arcX(k, [.205, .224], [-.11, .11], [PI * .24, PI * .74]) })
  k.at(0, -.008, .19, () => { const o = (w, h, y) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i / 12 * PI * 2; return [Math.sin(a) * w, Math.cos(a) * w + (Math.cos(a) > 0 ? h : Math.cos(a) < -.01 ? -h : 0) + y] }); k.at(0, 0, 0, () => A.on(k, [0, 0, 0], [0, 0, 1], () => { k.loft([{ y: 0, p: o(.088, .05, 0) }, { y: .05, p: o(.066, .042, 0) }, { y: .41, p: o(.062, .042, 0) }, { y: .425, p: o(.052, .042, 0), hi: true }]); k.at(0, .424, -.046, () => k.lathe([[.03, 0], [.03, .018], [.018, .02], [.018, 0]], { n: 10, m: 'frame' })) }, [0, 1, 0])) })
  k.at(0, .03, .6, () => { lz(k, [[.034, 0], [.034, .03], [.024, .04], [.0215, .1], [.0195, .62], [.024, .63], [.024, .68], [.011, .68]], { m: 'frame', n: 12 }); lz(k, [[0, .67], [.012, .67]], { m: 'ink', n: 8 }) }); k.mouth([0, .03, 1.28])
}
/** The aerial of the L6 on the roof of the crew's box, at the right edge beside the front half of the turret, on a foot that folds. */
export const l6Aerial = k => k.at(-.65, L6.ROOF, .38, () => { k.at(0, .09, 0, () => k.lathe([[.034, -.09], [.034, .06], [.024, .07], [.016, .1]], { n: 10 })); k.at(.05, .05, 0, () => box(k, .07, .05, .05)); k.at(0, .16, 0, () => k.lathe([[.012, 0], [.005, .05], [.003, .6], [0, .6]], { n: 5, m: 'frame' })) })
const SAND = { main: '#c9aa6e', panel: '#8a6238', trim: '#9c2f22', frame: '#4b4239', metal: '#8f867a', rubber: '#34302c', glow: '#c8402c', accent: '#f1ecdf', ink: '#181410', glass: '#b9cfd2' }
const TAKEN = { ...SAND, main: '#c3a468', panel: '#66703f', trim: '#7b4a32', glow: '#c8402c' }
/** Green and brown patches over the sand, as Germany painted what it took over in Italy. */
const patched = (k, seed, fn) => A.coat(k, { camo: [A.patches({ size: 1.45, cover: .46, seed, m: 'panel' }), A.patches({ size: 1.25, cover: .36, seed: seed + 5, m: 'trim' })] }, fn)
const dress = (k, army, seed, fn) => (army === 'de' ? patched(k, seed, fn) : fn(k))
/** Makes a function that draws a gun in metres ready for rig.add(). */
const gun = fn => k => { real(k, () => fn(k)); return { mouth: k.mouths } }
/** The L6's hull. no: its number; bare: as the flame-thrower in its one photograph, no plate on the nose and no aerial. */
const l6Body = (k, army, no, bare = false) => dress(k, army, 3, () => real(k, () => { const W = l6Hull(k); if (army === 'de') no = null; l6Bolts(k, W); l6Front(k, W); l6Guards(k); l6Deck(k); l6Stern(k, W, no); l6Stowage(k); if (!bare) l6Aerial(k)
  // the entrance on the right: its hinges in front, a handle behind, the pistol port
  const d = W.right; put(k, d.at(.575, .53), d.n, () => { k.plate(rect(.64, .43, .03), .016, { b: .005 }); k.one(() => { for (const [x, z] of [[-.28, .17], [-.06, .18], [.14, .18], [.28, .17], [.28, 0], [.28, -.17], [.1, -.185], [-.1, -.185], [-.29, -.02], [-.03, .09], [-.03, 0], [-.19, .09], [-.19, 0]]) k.at(x, .016, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }); k.at(-.11, .016, .045, () => k.plate(rect(.07, .04, .014), .004, { m: 'ink', b: 0 })); k.at(.24, .016, .03, () => pipe(k, [[0, 0, .055], [0, .03, .055], [0, .03, -.055], [0, 0, -.055]], .008, 'metal', 5)); for (const z of [.145, -.145]) k.at(-.31, .016, z, () => { box(k, .11, .022, .045); k.at(.01, .016, -.035, () => k.rod(.015, .07, { axis: 'z', m: 'main', n: 7 })); k.at(-.05, .012, 0, () => box(k, .04, .03, .06)) }) })
  if (army === 'de') for (const w of [W.left, W.right]) put(k, w.at(w === W.left ? .5 : .12, w === W.left ? .5 : .68), w.n, () => cross43(k, w === W.left ? .13 : .1, W.id)); else if (!bare) put(k, W.nose.at(.245, .42), W.nose.n, () => plateRE(k, no, { w: .35, h: .09 })) }))

// L6/40, built by Fiat and Ansaldo from 1941; RE 3825 as the makers photographed it. Known by its one-man turret set to the left, the two swing arms that arch over the wheels, and the trailing wheel just off the ground.
models['it-tank-l6-40'] = { family: 'it-l6-40', real: true, paint: SAND, paints: { de: TAKEN }, build(rig, { army } = {}) {
  l6Gear(rig); rig.add('body', null, k => l6Body(k, army, '3825')); const tur = rig.node(null, units([L6.x, L6.ROOF + .005, L6.z]))
  rig.add('turret', tur, k => dress(k, army, 4, () => real(k, () => { const W = l6Turret(k); if (army === 'de') put(k, W.left.at(.72, .5), W.left.n, () => cross43(k, .09, W.id)); else for (const w of [W.left, W.right]) put(k, w.at(.74, .5), w.n, () => company(k, { w: .17, h: .1, bars: 2, no: '3', on: W.id })) })))
  rig.add('turret', tur, k => real(k, () => l6Drum(k))); rig.main = rig.add('main', rig.node(tur, units([0, .212, .46])), gun(breda20)); return { tur }
} }

/** The front of the L6 flame-thrower's turret: a flat bolted plate with a raised frame like a shield and a dark opening in it. */
export function l6FlamePlate(k) {
  const W = wall([[-.345, 0, .55], [.345, 0, .55], [.295, .4, .5], [-.295, .4, .5]], [0, .2, -.1]); heads(k, W, [...row(5, [.05, .95], [.95, .95]), ...row(4, [.06, .05], [.94, .05]), [.05, .3], [.95, .3], [.05, .62], [.95, .62]])
  put(k, W.at(.5, .5), W.n, () => { const f = [[-.17, .172], [.17, .172], [.19, .15], [.205, .02], [.185, -.07], [.1, -.15], [0, -.175], [-.1, -.15], [-.185, -.07], [-.205, .02], [-.19, .15]].reverse(), g = f.map(([x, z]) => [x * .72, z * .76]); k.plate(f, .026, { b: .006 }); k.at(0, .026, 0, () => k.plate(g, .002, { m: 'ink', b: 0 })); k.one(() => { for (const [x, z] of [[-.165, .13], [.165, .13], [-.178, .03], [.178, .03], [-.13, -.09], [.13, -.09]]) k.at(x, .026, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) })
}
/** The flame-thrower: a small drum, a thick tube wrapped in canvas, and the nozzle with the igniter bent up at its end. Returns the mouth. */
export function l6Flamer(k) {
  lx(k, [[0, -.125], [.1, -.125], [.1, .125], [0, .125]], { n: 20 }); k.at(0, .01, .05, () => k.at(0, 0, 0, () => {
    lz(k, [[.05, 0], [.06, .05], [.052, .1], [.055, .16], [.062, .24], [.058, .34], [.05, .4], [.06, .44], [.072, .52], [.07, .62], [.055, .69], [.05, .72], [0, .73]], { m: 'metal', n: 12, soft: true }); k.one(() => { for (const z of [.1, .4]) lz(k, [[.058, z - .01], [.062, z - .01], [.062, z + .01], [.058, z + .01]], { m: 'frame', n: 12 }) })
    k.at(0, .03, .7, () => k.lathe([[.045, -.06], [.05, 0], [.042, .07], [.055, .1], [.055, .13], [.034, .13]], { m: 'frame', n: 10 })); k.at(0, .03, .7, () => k.lathe([[.036, .125], [0, .125]], { m: 'ink', n: 8 }))
  }, [-.13, 0, 0])); k.mouth([0, .2, .78])
}
// L6/40 flame-thrower, 1942: the trial vehicle of Ansaldo, RE 3812, with the fuel inside the hull. Known by the flat front of its turret with a raised shield-like frame and a thick wrapped tube with a bent-up end.
models['it-tank-l6-40-flame'] = { family: 'it-l6-40', real: true, paint: SAND, paints: { de: TAKEN }, build(rig, { army } = {}) {
  l6Gear(rig); rig.add('body', null, k => l6Body(k, army, '3812', true)); const tur = rig.node(null, units([L6.x, L6.ROOF + .005, L6.z]))
  rig.add('turret', tur, k => dress(k, army, 4, () => real(k, () => { const W = l6Turret(k, { flat: true }); l6FlamePlate(k); if (army === 'de') put(k, W.left.at(.72, .5), W.left.n, () => cross43(k, .09, W.id)) })))
  rig.main = rig.add('main', rig.node(tur, units([0, .225, .5])), gun(l6Flamer)); return { tur }
} }

// ================================================================ the medium hull: M13/40, its command tank and the 75/18
/** One shoe of the medium track: a frame with two windows, a ridge across it, a hinge bar and one horn inside. */
export const m13Link = (k, w, p) => {
  const flat = (x, z, a, y, c) => { for (const d of [1, -1]) { const q = [[x - a / 2, d * y, z + c / 2], [x + a / 2, d * y, z + c / 2], [x + a / 2, d * y, z - c / 2], [x - a / 2, d * y, z - c / 2]]; d > 0 ? k.quad(...q) : k.quad(...q.reverse()) } }
  A.begin(k, 'frame'); for (const s of [-1, 0, 1]) flat(s * w * .42, 0, w * (s ? .13 : .2), .008, p * .98); k.at(0, .002, p * .22, () => brick(k, w * .98, .034, p * .2, { m: 'metal', low: false })); k.at(0, .001, -p * .34, () => brick(k, w * .86, .026, p * .24, { m: 'frame', low: false }))
  A.begin(k, 'frame'); const a = .03, b = p * .2, t = [[a * .5, -.072, b * .3], [-a * .5, -.072, b * .3], [-a * .5, -.072, -b * .3], [a * .5, -.072, -b * .3]], f = [[a, -.006, b], [-a, -.006, b], [-a, -.006, -b], [a, -.006, -b]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = cross(sub(f[j], f[i]), sub(t[i], f[i])), c = mean([f[i], f[j]]); k.quad(...(n[0] * c[0] + n[2] * c[2] > 0 ? [f[i], f[j], t[j], t[i]] : [f[j], f[i], t[i], t[j]])) }
}
/** The drive wheel of the medium tanks: twenty-one teeth, a flat rim, a sunken cover with eight bolts, a small oval cover with six, and a round hub. */
export function m13Sprocket(k, r) {
  k.one(() => ring(21, t => k.at(0, Math.cos(t) * r, Math.sin(t) * r, () => k.loft([{ y: -.012, p: rect(.045, .05) }, { y: .042, p: rect(.04, .016) }], { m: 'metal', low: false }), [t, 0, 0])))
  lx(k, [[0, -.07], [r - .01, -.06], [r - .01, .05], [r - .016, .056], [r - .072, .056], [r - .078, .036], [.1, .03], [.09, .062], [.05, .08], [.045, .1], [0, .104]], { n: 24, hi: [3] }); nuts(k, 8, .225, .032, .0125); nuts(k, 4, .112, .034, .012, .4)
  k.at(.03, .16, .03, () => { A.on(k, [0, 0, 0], [1, 0, 0], () => k.plate(rect(.13, .1, .03), .009, { b: .003 })); k.one(() => { for (const [y, z] of [[.035, .05], [.035, -.05], [-.035, .05], [-.035, -.05], [0, .058], [0, -.058]]) k.at(.009, y, z, () => lx(k, [[.01, 0], [0, .009]], { n: 5 })) }) })
}
/** The trailing wheel of the medium tanks: a broad rim and six cast spokes with open gaps. */
export function m13Idler(k, r) {
  lx(k, [[r - .07, -.05], [r, -.05], [r, .05], [r - .01, .056], [r - .06, .05], [r - .07, .04], [r - .07, -.05]], { n: 24, hi: [3] }); lx(k, [[.07, -.05], [.085, .04], [.07, .05], [.05, .052], [.045, .08], [0, .084]], { n: 14, hi: [1] }); nuts(k, 6, .06, .05, .008)
  k.one(() => ring(6, t => k.at(0, 0, 0, () => k.loft([{ y: .06, p: rect(.05, .1).map(([x, z]) => [x + .012, z]) }, { y: .13, p: rect(.03, .042).map(([x, z]) => [x + .02, z]) }, { y: r - .062, p: rect(.045, .11).map(([x, z]) => [x + .01, z]) }], { top: false, low: false }), [t, 0, 0]), .52))
}
/** A road wheel of the medium tanks: a thick rubber tyre, a steel rim, a deep dish with a ring of sixteen small windows under the rim and a hub. */
export function m13Wheel(k, r) {
  const h = .102, q = r - .044; lx(k, [[0, -h + .02], [q, -h], [r, -h], [r, -.026], [q, -.026]], { m: 'rubber', n: 15 }); lx(k, [[q, .026], [r, .026], [r, h - .012], [r - .012, h], [q, h]], { m: 'rubber', n: 15 })
  lx(k, [[q, h - .004], [q - .007, h + .003], [q - .014, h - .02]], { hi: [0], n: 15 }); lx(k, [[q - .012, h - .042], [q - .04, h - .034], [.05, h - .034]], { n: 15 }); lx(k, [[.056, h - .034], [.05, h - .012], [0, h - .01]], { n: 10 })
  k.one(() => { A.begin(k, 'ink'); ring(16, t => { const c = Math.cos(t), s = Math.sin(t), p = (a, b) => [h - .0335 - (a > q - .025 ? .003 : 0), c * a - s * b, s * a + c * b]; k.quad(p(q - .036, -.0095), p(q - .0125, -.0125), p(q - .0125, .0125), p(q - .036, .0095), [1, 0, 0]) }) })
}
/** One spring unit of the medium tanks around z: two bogies of two wheels on bent arms, and the leaf spring over them in its four long bolts. c: from its middle to the middle of a bogie, h: half the distance of the two wheels, Y: their height. */
export function leafUnit(k, z, { c: reach = .385, h = .195, Y = .212 } = {}) {
  const by = Y + .095, inner = -.178; k.at(0, 0, z, () => {
    for (const d of [1, -1]) {
      const c = d * reach, lo = c - h, hi = c + h
      // the frame of the bogie: a sunken plate in a raised border, a bar below
      shape(k, [[hi + .035, Y - .02], [hi + .03, Y + .03], [c + .03, by + .045], [c - .03, by + .045], [lo - .03, Y + .03], [lo - .035, Y - .02], [lo, Y - .04], [hi, Y - .04]], .104, .016, { b: 0 })
      for (const [a, b] of [[[hi + .02, Y + .026], [c + .02, by + .04]], [[lo - .02, Y + .026], [c - .02, by + .04]], [[lo, Y - .032], [hi, Y - .032]], [[lo + .02, Y - .004], [hi - .02, Y - .004]]]) beam(k, [.11, a[1], a[0]], [.11, b[1], b[0]], .018, .016, { up: [1, 0, 0] })
      for (const w of [lo, hi]) k.at(.104, Y, w, () => lx(k, [[.036, 0], [.036, .012], [.016, .016], [.014, .028], [0, .028]], { n: 7 })); k.at(.1, by, c, () => lx(k, [[.034, 0], [.034, .018], [.02, .024], [0, .024]], { n: 8 }))
      // the bent arm, the shackle and the end of the spring
      const S = P => (d > 0 ? P : P.map(([a, b]) => [-a, b]).reverse()); shape(k, S([[.09, .345], [.09, .41], [.16, .44], [.24, .435], [reach - .065, .4], [reach, .345], [reach + .035, .3], [reach - .025, .27], [.28, .33], [.19, .355]]), .06, .07, { b: 0 })
      k.at(0, .483, d * (reach + .03), () => k.rod(.033, .11, { axis: 'x', n: 7 })); beam(k, [.045, .483, d * (reach + .03)], [.045, .345, d * reach], .075, .05)
      k.at(.04, .55, d * .215, () => brick(k, .1, .1, .022))
    }
    // the cast middle with its three caps, and the axle into the hull
    shape(k, [[.085, .49], [.17, .405], [.165, .36], [.13, .325], [-.13, .325], [-.165, .36], [-.17, .405], [-.085, .49]], .088, .13, { b: .014 }); k.at(.084, .415, 0, () => { lx(k, [[.06, 0], [.06, .018], [.05, .026], [0, .03]], { n: 11, hi: [1] }); nuts(k, 7, .045, .027, .009) }); for (const s of [1, -1]) k.at(.084, .386, s * .111, () => lx(k, [[.042, 0], [.042, .02], [.03, .026], [.012, .026], [0, .016]], { n: 9 })); k.at(inner, .41, 0, () => k.rod(.07, .2, { axis: 'x', n: 8 }))
    // nine leaves, the plate over them and the long bolts
    k.one(() => { for (let i = 0; i < 9; i++) k.at(.035, .497 + i * .0155, 0, () => brick(k, .085, .0125, .8 - i * .078 - (i > 6 ? .03 : 0))) }); k.at(.035, .65, 0, () => box(k, .15, .022, .14)); k.one(() => { for (const x of [-.03, .1]) for (const s of [1, -1]) { k.at(x, .48, s * .05, () => k.lathe([[.0095, 0], [.0095, .23], [0, .23]], { n: 4 })); k.at(x, .661, s * .05, () => k.lathe([[.018, 0], [.018, .018], [0, .018]], { n: 5 })) } })
  })
}
const UNIT = { at: [.845, -.807], c: .408, h: .204, Y: .204 }
/** The running gear of the medium tanks: two spring units whose eight wheels stand evenly (41 cm from hub to hub, 43 in the middle), three small wheels above, drive in front; 84 shoes a side. */
export const m13Gear = rig => track(rig, {
  half: .963, w: .26, pitch: .1262, in: .02, sag: .01, link: m13Link,
  road: [{ at: UNIT.at.flatMap(z => [3, 1, -1, -3].map(i => z + i * UNIT.h)), y: UNIT.Y, r: .169, look: m13Wheel }], sprocket: { at: [2.065, .695], r: .35, look: m13Sprocket }, idler: { at: [-2.13, .53], r: .285, look: m13Idler },
  rollers: { at: [[1.37, .84], [.048, .79], [-1.34, .73]], r: .13, look: (k, r) => twinWheel(k, r, { h: .08, tyre: .034, gap: .022, hub: .03, bolts: 0, n: 12 }) },
  still: k => {
    for (const z of UNIT.at) leafUnit(k, z, UNIT); const inner = -.178; for (const [z, y] of [[1.37, .84], [.048, .79], [-1.34, .73]]) k.at(inner, y, z, () => k.rod(.024, .26, { axis: 'x', m: 'frame', n: 7 }))
    k.at(inner, .695, 2.065, () => { lx(k, [[.33, 0], [.33, .04], [.3, .06], [.18, .07], [.18, .11], [0, .11]], { n: 20 }); nuts(k, 12, .31, .052, .013) })
    // the crank and the tightening gear of the trailing wheel
    k.at(inner, .54, -1.66, () => lx(k, [[.07, 0], [.07, .2], [.055, .215], [.03, .218], [.026, .23], [0, .23]], { n: 12 })); beam(k, [-.12, .54, -1.7], [-.12, .53, -2.1], .05, .09); k.at(-.14, .53, -2.13, () => k.rod(.04, .18, { axis: 'x', m: 'metal', n: 8 }))
  },
})
const M13 = { ROOF: 1.665 }, guard13 = z => 1.119 + (z - .905) * .0505
/** The lower hull of the medium tanks: a tub with a round nose, the slant over the gearbox with its two lids, and the back that leans under. no: the number plate on the nose. */
export function m13Tub(k, { no } = {}) {
  A.prism(k, [[2.19, 1.06], [2.2, .6], [1.59, .43], [-1.95, .41], [-2.01, .44], [-2.21, 1.0], [-2.02, 1.12], [-1.99, 1.2], [-.4, 1.245], [1.1, 1.33], [1.5, 1.172]], { w: 1.57, b: .01 }); bent(k, [[1.59, .43], [2.05, .495], [2.16, .535], [2.26, .615], [2.315, .73], [2.325, .85], [2.29, .97], [2.25, 1.03], [2.205, 1.07]], -.786, .786, .03, { soft: true })
  for (const s of [1, -1]) k.at(s * .78, 0, 0, () => A.prism(k, [[2.205, 1.066], [2.25, 1.03], [2.29, .97], [2.325, .85], [2.315, .73], [2.26, .615], [2.16, .535], [2.05, .495], [1.9, .6], [1.9, 1.0]], { w: .016, b: 0 }))
  const W = wall([[-.78, 1.066, 2.205], [.78, 1.066, 2.205], [.78, 1.172, 1.5], [-.78, 1.172, 1.5]], [0, .5, 1.8]), U = wall([[-.78, 1.172, 1.5], [.78, 1.172, 1.5], [.78, 1.33, 1.1], [-.78, 1.33, 1.1]], [0, .5, 1])
  for (const s of [1, -1]) put(k, W.at(.5 + s * .275, .47), W.n, () => { k.plate(rect(.5, .5, .02), .01, { b: .003 }); k.at(0, .01, .17, () => { k.at(0, .01, 0, () => box(k, .09, .02, .035)); k.at(.01, .025, 0, () => k.lathe([[.016, 0], [.016, .012], [0, .018]], { n: 8 })) }); k.one(() => { for (const [x, z] of [[-.16, -.3], [-.11, -.3], [.11, -.3], [.16, -.3], [-.135, -.26], [.135, -.26], [-.11, -.22], [.11, -.22]]) k.at(x, z > -.25 ? .01 : 0, z, () => k.lathe([[.013, 0], [0, .011]], { n: 5 })) }) }, [0, 0, 1])
  heads(k, W, [...row(9, [.03, .05], [.97, .05]), ...[.02, .5, .98].flatMap(u => [[u, .3], [u, .6], [u, .9]]), ...row(8, [.06, .95], [.94, .95])], .015); heads(k, U, [...row(7, [.04, .14], [.96, .14]), [.03, .5], [.97, .5]], .015)
  line(k, [-.75, .99, 2.288], [.75, .99, 2.288], [0, .35, .94], 11, .016); for (const s of [1, -1]) for (const y of [.9, .7, .6]) line(k, [s * .765, y, y > .8 ? 2.318 : y > .65 ? 2.308 : 2.255], [s * .765, y, 2.3], [0, y > .8 ? .1 : -.4, 1], 1, .015)
  if (no) put(k, [0, .935, 2.302], [0, .3, 1], () => plateRE(k, no, { w: .43, h: .1 }))
  // two hooks and the ring between them
  for (const s of [1, -1]) put(k, [s * .62, .78, 2.327], [0, 0, 1], () => { k.at(0, .006, .01, () => k.plate(rect(.15, .15, .015), .01, { b: .003 })); k.at(s * -.01, .015, 0, () => hook(k, 1.25)); k.one(() => { for (const x of [.055, -.055]) for (const z of [.065, -.045]) k.at(x, .016, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) }, [0, 1, 0])
  put(k, [0, .78, 2.325], [0, 0, 1], () => { k.plate(rect(.16, .13, .02), .016, { b: .004 }); k.at(0, .03, .0, () => k.tube([[-.045, -.02, .02], [-.045, .03, .01], [-.02, .065, -.005], [.02, .065, -.005], [.045, .03, .01], [.045, -.02, .02]], .012, { n: 6, step: 2 })); k.one(() => { for (const x of [.06, -.06]) for (const z of [.045, -.045]) k.at(x, .016, z, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) })
}
/** The short guards over the front of the tracks, one pressed piece each with a rolled edge; long: they run to the back, as on tanks from 1942. The step hangs at the side. */
export function m13Guards(k) {
  k.mirror(s => {
    const L = [[2.37, 1.02], [2.35, 1.085], [2.28, 1.145], [2.18, 1.178], [2.06, 1.186], [1.22, guard13(1.22)], [.89, guard13(.89)]]; bent(k, L, .79, 1.13, .014, { wide: [[.79, 1.1], [.79, 1.13], [.79, 1.13], [.79, 1.13], [.79, 1.13], [.79, 1.13], [1.09, 1.13]] }); bent(k, L.map(([z, y]) => [z, y + .003]), 1.118, 1.14, .05); k.at(.79, 0, 0, () => A.prism(k, [[2.3, 1.14], [2.35, 1.085], [2.37, 1.02], [2.32, .95], [2.2, 1.06], [1.5, 1.165], [1.5, 1.172]], { w: .014, b: 0 }))
    A.on(k, [.799, 1.11, 2.16], [1, 0, 0], () => k.plate(rect(.1, .035, .015), .002, { m: 'ink', b: 0 })); k.one(() => { for (const z of [1.9, 1.45, 1.1]) k.at(1.07, guard13(z) + .001, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) })
    // the edge under the crew's box, and the step: a frame of pipe with a plate in its upper half
    beam(k, [1.1, guard13(.88) - .02, .88], [1.1, guard13(-.94) - .02, -.94], .05, .022, { b: 0 }); pipe(k, [[1.13, 1.09, .345], [1.135, .78, .34], [1.135, .75, .31], [1.135, .75, .045], [1.135, .78, .015], [1.13, 1.09, .01]], .0115, 'main', 6); k.at(1.134, 1.0, .178, () => box(k, .01, .16, .32, { b: .003 })); for (const z of [.345, .01]) k.at(1.115, 1.095, z, () => box(k, .03, .05, .05))
  })
}
/** The back of the medium tanks: the plate with starter cover, tow bar, hinges, number; above it on the slant the jack (left), the spare wheel (right), the tool for the track between them and the steel rope. */
export function m13Stern(k, { no, unit: mark } = {}) {
  const W = wall([[.785, .44, -2.01], [-.785, .44, -2.01], [-.785, 1.0, -2.21], [.785, 1.0, -2.21]], [0, .8, 0]), at = (x, v, fn, up) => put(k, W.at(.5 - x / 1.57, v), W.n, fn, up), S = [0, .878, -.48]
  heads(k, W, [...row(10, [.05, .06], [.95, .06]), ...[.03, .97].flatMap(u => [[u, .25], [u, .5], [u, .75]]), [.1, .93], [.9, .93], [.42, .95], [.58, .95]], .014); if (no) at(.43, .72, () => plateRE(k, no, { w: .26, h: .16, two: true }))
  at(0, .58, () => { k.plate([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => [Math.sin(i / 6 * PI) * .1, Math.cos(i / 6 * PI) * .07]), .016, { b: .004 }); k.at(0, .012, .005, () => k.lathe([[.06, 0], [.056, .03], [.03, .055], [0, .06]], { n: 12, soft: true })); k.one(() => ring(8, t => k.at(Math.sin(t) * .084, .016, Math.cos(t) * .057, () => k.lathe([[.01, 0], [0, .009]], { n: 5 })))) })
  at(0, .17, () => { for (const s of [1, -1]) k.at(s * .12, 0, 0, () => { k.plate([[-.06, -.05], [.06, -.05], [.035, .065], [-.035, .065]], .016, { b: .004 }); k.at(0, .035, 0, () => box(k, .035, .05, .075)) }); k.at(-.12, .05, 0, () => k.rod(.019, .24, { axis: 'x', m: 'metal', n: 7 })) })
  for (const s of [1, -1]) { at(s * .22, .97, () => { k.at(0, .012, 0, () => box(k, .08, .022, .07)); k.at(-.045, .024, .035, () => k.rod(.012, .09, { axis: 'x', m: 'metal', n: 6 })) }); at(s * .7, .3, () => box(k, .12, .03, .16)); k.at(s * .8, .53, -2.07, () => box(k, .09, .13, .2)) }
  if (mark) at(-.44, .62, () => mark(k, W)); k.at(.5, 1.05, -2.2, () => { k.at(0, 0, 0, () => k.rod(.022, .03, { axis: 'z', m: 'main', n: 9 })); k.at(0, 0, -.006, () => lz(k, [[0, -.004], [.019, -.004], [.019, .0]], { m: 'glow', n: 9 })) })
  // on the slant: n looks up and back
  const on = (x, fn) => put(k, [x, 1.065, -2.13], S, fn, [0, .48, .878]); on(-.45, () => { k.at(0, .012, 0, () => k.lathe([[.03, 0], [.03, .2], [0, .2]], { n: 8, m: 'metal' })); k.at(0, .11, 0, () => k.at(0, 0, 0, () => m13Wheel(k, .169), [0, 0, PI / 2])) }); on(.47, () => k.at(0, 0, 0, () => l6Jack(k), [0, PI, 0], 1.1))
  on(0, () => { for (const s of [1, -1]) { k.tube([[s * .17, 0, .07], [s * .17, .08, .08], [s * .17, .1, .02], [s * .17, .07, -.06], [s * .17, 0, -.07]], .013, { n: 6, step: 2 }) } k.tube([[-.13, .03, .06], [-.06, .03, .1], [0, .03, .115], [.06, .03, .1], [.13, .03, .06]], .016, { n: 6, m: 'frame', step: 2 }); k.at(0, .035, .055, () => box(k, .28, .024, .03, { m: 'frame' })) })
  for (const [d, r] of [[0, .013], [.028, .013]]) pipe(k, [[.7, 1.16 + d, -2.06], [.45, 1.2 + d, -2.045], [0, 1.24 + d, -2.04], [-.45, 1.2 + d, -2.045], [-.7, 1.15 + d, -2.06], [-.74, 1.1 + d, -2.09]], r, 'metal', 6); k.one(() => { for (const x of [.35, .05, -.3]) k.at(x, 1.235 - Math.abs(x) * .09, -2.042, () => box(k, .025, .085, .045, { m: 'frame' })) })
}
/** The engine deck of the medium tanks: two large lids on a flat gable with the tools between them, the raised box over the radiator with its round cap, a slatted grille on each side. grilles: the lids have an opening with twelve slats too. */
export function m13Deck(k, { grilles = false } = {}) {
  const gab = (z, r, e, h = .785) => [[h, e, z], [.1, r, z], [-.1, r, z], [-h, e, z]], V = [...gab(-.42, 1.5, 1.25), ...gab(-1.571, 1.45, 1.225)], F = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [0, 1, 2, 3], [4, 5, 6, 7], [0, 4, 7, 3]]; plates(k, V, F, { b: .008 })
  const R = [...gab(-1.571, 1.34, 1.215), ...gab(-1.995, 1.315, 1.195)]; plates(k, R, F, { b: .006 })
  k.at(0, 0, 0, () => k.loft([{ y: 1.3, p: rect(.33, .43, .02).map(([x, z]) => [x, z - 1.77]) }, { y: 1.4, p: rect(.33, .43, .02).map(([x, z]) => [x, z - 1.77]) }, { y: 1.44, p: rect(.27, .37, .03).map(([x, z]) => [x, z - 1.765]), hi: true }])); k.at(0, 1.44, -1.76, () => k.lathe([[.05, 0], [.05, .016], [.072, .018], [.075, .032], [.055, .046], [.024, .05], [.02, .06], [0, .06]], { n: 14, hi: [3] }))
  k.mirror(() => {
    const at = (t, z, d = 0) => { const q = (z + .42) / -1.151; return [lerp(.1, .785, t), lerp(lerp(1.5, 1.45, q), lerp(1.25, 1.225, q), t) + d, z] }, W = wall([at(1, -1.5), at(1, -.62), at(0, -.62), at(0, -1.5)], [0, .5, -1])
    put(k, W.at(.5, .53), W.n, () => { k.plate(rect(.6, .86, .05), .016, { b: .005 }); if (grilles) k.at(-.02, .016, .03, () => { k.plate(rect(.36, .5, .01), .008, { b: .002 }); k.at(0, .008, 0, () => slats(k, [[-.15, 0, -.21], [-.15, 0, .21], [.15, 0, .21], [.15, 0, -.21]], 12, { h: .018, rim: .02 })) }); k.one(() => { for (const z of [.27, -.27]) { k.at(-.3, .018, z, () => brick(k, .06, .02, .1)); k.at(-.325, .024, z - .05, () => k.rod(.012, .1, { axis: 'z', m: 'main', n: 6 })); k.at(.31, .014, z, () => brick(k, .09, .022, .035)); k.at(.335, .02, z, () => k.lathe([[.013, 0], [.013, .03], [.03, .034], [.03, .042], [0, .044]], { n: 6, m: 'metal' })) } }) }, [0, 0, 1])
    line(k, at(.985, -.6, .002), at(.985, -1.5, .002), W.n, 7, .012)
    const g = (t, z) => [lerp(.1, .785, t), lerp(lerp(1.34, 1.315, (-1.571 - z) / .424), lerp(1.215, 1.195, (-1.571 - z) / .424), t), z]; slats(k, [g(.14, -1.95), g(.9, -1.95), g(.9, -1.62), g(.14, -1.62)], 17, { h: .018, rim: .028 })
    // the box on the side behind the crew's box, with its hasp; the silencer with its elbow in front and a slot behind
    k.at(.945, 1.14, -.75, () => { box(k, .31, .19, .39, { b: .008 }) }); k.at(.945, 1.236, -.75, () => box(k, .33, .028, .4, { b: .006 })); k.at(1.104, 1.19, -.73, () => box(k, .012, .1, .03, { m: 'metal' }))
    k.at(.91, 1.15, -1.44, () => { lz(k, [[.05, -.31], [.088, -.3], [.1, -.285], [.1, .285], [.088, .3], [.05, .31], [0, .31]], { n: 16, hi: [2] }); k.at(0, 0, -.31, () => lz(k, [[0, 0], [.088, .002]], { n: 14, m: 'metal' })); k.at(0, -.005, -.318, () => brick(k, .12, .03, .01, { m: 'ink' })); k.at(0, -.1, -.3, () => box(k, .035, .05, .02, { m: 'metal' })); for (const z of [-.16, .16]) { lz(k, [[.1, z - .018], [.105, z - .018], [.105, z + .018], [.1, z + .018]], { n: 16 }); k.at(-.09, -.04, z, () => box(k, .12, .03, .035)) } })
    k.tube([[.91, 1.15, -1.14], [.91, 1.15, -1.05], [.88, 1.15, -.99], [.83, 1.15, -.965], [.76, 1.15, -.96]], .068, { n: 10, step: 3 }); k.at(.785, 1.15, -.96, () => lx(k, [[.095, 0], [.095, .012], [.07, .016]], { n: 12 }))
  })
  // tools between the lids
  k.at(.055, 1.5, -.92, () => tools.shovel(k, .72), [0, PI, 0]); k.at(-.02, 1.497, -.98, () => tools.bar(k, .95)); k.at(-.075, 1.5, -.95, () => tools.pick(k, .7)); k.at(.0, 1.55, -.9, () => tools.sledge(k, .6)); k.one(() => { for (const z of [-.68, -1.18]) k.at(0, 1.53, z, () => box(k, .22, .07, .03, { m: 'frame' })) })
}
/** The crew's box of the M13/40: slanted walls, the driver's plate on the left, on the right the cast step for the machine guns standing out, behind two narrow corner plates and a broad wall over the whole engine deck. Returns the walls by name and the id of the box. */
export function m13Box(k) {
  const t = M13.ROOF, L = [[.818, 1.14, 1.205], [1.1, 1.085, .92], [1.1, 1.055, -.42], [.82, 1.055, -.605], [.75, t, 1.11], [.985, t, .9], [.985, t - .01, -.4], [.735, t - .01, -.58]], V = [...L, ...L.map(([x, y, z]) => [-x, y, z])], m = 8
  plates(k, V, [[0, m, m + 4, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, m + 7, m + 3], [m, m + 1, m + 5, m + 4], [m + 1, m + 2, m + 6, m + 5], [m + 2, m + 3, m + 7, m + 6], [4, m + 4, m + 5, m + 6, m + 7, 7, 6, 5], [0, 1, 2, 3, m + 3, m + 2, m + 1, m]], { b: .01 }); const id = k.piece
  const B = [[-.25, 1.15, 1.395], [-.795, 1.15, 1.395], [-1.1, 1.085, .92], [-.17, 1.085, .92], [-.17, 1.15, 1.2]], T = [[-.3, 1.62, 1.285], [-.745, 1.62, 1.285], [-.985, t - .004, .9], [-.22, t - .004, .9], [-.22, t - .004, 1.1]]; plates(k, [...B, ...T], [[0, 1, 6, 5], [1, 2, 7, 6], [2, 3, 8, 7], [3, 4, 9, 8], [4, 0, 5, 9], [5, 6, 7, 8, 9], [0, 1, 2, 3, 4]], { b: .012 })
  const side = s => wall([[s * 1.1, 1.055, -.42], [s * 1.1, 1.085, .92], [s * .985, t, .9], [s * .985, t, -.4]]), back = s => wall([[s * .799, 1.2, -.599], [s * 1.073, 1.2, -.415], [s * .985, t, -.4], [s * .734, t, -.58]])
  return { id, left: side(1), right: side(-1), back: [back(1), back(-1)], stern: wall([[.799, 1.2, -.599], [-.799, 1.2, -.599], [-.734, t, -.58], [.734, t, -.58]]), driver: wall([[-.17, 1.3, 1.172], [.79, 1.3, 1.172], [.75, t, 1.11], [-.2, t, 1.11]]), cheek: wall([[1.1, 1.085, .92], [.818, 1.14, 1.205], [.75, t, 1.11], [.985, t, .9]]), rcheek: wall([[-1.1, 1.085, .92], [-.795, 1.15, 1.395], [-.745, 1.62, 1.285], [-.985, t, .9]]), guns: wall([[-.795, 1.2, 1.384], [-.25, 1.2, 1.384], [-.3, 1.62, 1.285], [-.745, 1.62, 1.285]]), step: wall([[-.17, 1.25, 1.185], [-.25, 1.2, 1.384], [-.3, 1.62, 1.285], [-.22, t, 1.1]], [-.5, .8, 1]) }
}
/** The round hole for a pistol with its shutter inside, in a wall: six bolts around it; d: to which side of them it sits (1: local +X). oval: as in the turret. */
export const pistolPort = (k, d = 1, oval = false) => {
  k.at(d * .03 * !oval, 0, .024, () => { if (oval) k.plate(oval2(.04, .023), .004, { m: 'ink', b: 0 }); else { k.lathe([[.024, 0], [.024, .003], [0, .003]], { n: 11, m: 'ink' }) } })
  k.one(() => { for (const [x, z] of [[0, .086], [0, -.086], [.075, .042], [-.075, .042], [.075, -.044], [-.075, -.044]]) k.at(x, 0, z, () => k.lathe([[.0145, 0], [0, .0115]], { n: 5 })) })
}
/** The six pairs and the rows of bolts of a corner plate behind the crew's box, the same on all medium tanks. */
const CORNER = [[.1, .9], [.5, .9], [.9, .9], [.1, .78], [.9, .78], ...[.58, .45].flatMap(v => [.1, .27, .73, .9].map(u => [u, v])), [.1, .21], [.9, .21]]
/** The flat hood over the air inlet in the wall behind the crew, with a flange and two bolts at each end; (0, 0) is its middle, its foot goes down into the gable of the engine deck. */
export const inletHood = k => { k.plate(rect(.92, .17, .025), .012, { b: .004 }); k.at(0, .01, 0, () => k.plate(rect(.8, .165, .03), .062, { b: .02 })); k.one(() => { for (const x of [-.43, .43]) for (const z of [.045, -.04]) k.at(x, .012, z, () => k.lathe([[.0145, 0], [0, .0115]], { n: 5 })) }) }
/** The bolts of the crew's box as counted on photographs, with the pistol ports in the right wall and in the wall behind. */
export function m13Bolts(k, W) {
  const r = .016; heads(k, W.left, [...[.975, .875, .57, .44, .305, .18, .045].map(u => [u, .91]), ...[.966, .859, .753, .56, .425, .297, .168, .037].map(u => [u, .05]), [.965, .57], [.962, .36], [.96, .16], ...[.82, .69, .57, .34, .12].map(v => [.037, v])], r)
  heads(k, W.right, [...row(10, [.03, .91], [.965, .91]), ...row(10, [.02, .05], [.968, .05]), ...[.82, .7, .58, .34, .12].map(v => [.027, v]), [.963, .6], [.965, .37], [.967, .14], [.48, .61], [.64, .61]], r); put(k, W.right.at(.145, .68), W.right.n, () => pistolPort(k))
  for (const w of W.back) heads(k, w, CORNER, r); heads(k, W.stern, [...row(12, [.03, .87], [.97, .87]), ...[.022, .978].flatMap(u => [[u, .61], [u, .43]])], r); for (const s of [1, -1]) put(k, W.stern.at(.5 - s * .4, .55), W.stern.n, () => pistolPort(k, s)); put(k, W.stern.at(.5, .64), W.stern.n, () => inletHood(k))
  heads(k, W.driver, [...row(6, [.1, .93], [.95, .93]), ...row(6, [.1, .07], [.95, .07]), [.95, .36], [.95, .65]], r); heads(k, W.cheek, [[.1, .93], [.5, .93], [.9, .93], [.9, .6], [.9, .3], [.1, .07], [.5, .07], [.1, .4]], r); heads(k, W.rcheek, [[.08, .93], [.4, .93], [.92, .6], [.92, .3], [.3, .07], [.7, .07], [.92, .9]], r); heads(k, W.guns, [...row(4, [.08, .95], [.92, .95]), [.05, .6], [.95, .6], [.05, .3], [.95, .3], ...row(4, [.08, .06], [.92, .06])], r); heads(k, W.step, [[.6, .9], [.6, .1], [.5, .5]], r)
}
/** Two Breda 38 machine guns in one cast mount, its foot on y = 0, they look to +Y: a shield with ten bolts, a round drum and two thick sleeves. lean: how far the wall leans back, the guns stay level. */
export function twinBreda(k, lean = .23) {
  k.plate([[-.15, .19], [.15, .19], [.185, .14], [.185, -.12], [.13, -.185], [-.13, -.185], [-.185, -.12], [-.185, .14]].reverse(), .024, { b: .006 }); k.one(() => { for (const [x, z] of [[-.11, .165], [0, .17], [.11, .165], [-.16, .07], [.16, .07], [-.16, -.05], [.16, -.05], [-.12, -.145], [0, -.16], [.12, -.145]]) k.at(x, .024, z, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) })
  k.at(0, .02, 0, () => { k.lathe([[.125, -.14], [.125, .14], [.1, .15], [0, .15]], { axis: 'z', n: 18, hi: [1] }); k.at(0, .03, .155, () => box(k, .2, .06, .03)) })
  k.at(0, 0, -.01, () => { for (const s of [1, -1]) k.at(s * .062, 0, 0, () => { k.lathe([[.05, .1], [.046, .2], [.038, .24], [.036, .36], [.024, .365], [.024, .3]], { n: 12, hi: [3] }); k.lathe([[.024, .31], [0, .31]], { m: 'ink', n: 8 }); k.lathe([[.012, .3], [.012, .395], [0, .395]], { m: 'frame', n: 7 }) }) }, [-lean, 0, 0])
}
/** The front of the M13/40's box: the driver's flap with its slit, lamps on both cheeks, the eye of the driver's periscope. */
export function m13Face(k, W) {
  put(k, W.driver.at(.62, .55), W.driver.n, () => { k.plate(rect(.44, .17, .03), .03, { b: .007 }); k.at(0, .03, .0, () => k.plate(rect(.15, .022, .005), .002, { m: 'ink', b: 0 })); k.one(() => { for (const x of [.17, -.17]) for (const z of [.05, -.05]) k.at(x, .03, z, () => k.lathe([[.013, 0], [0, .011]], { n: 5 })); for (const x of [.12, -.12]) k.at(x, .016, .095, () => brick(k, .08, .03, .04)) }) })
  k.at(.42, M13.ROOF, 1.03, () => { k.plate(rect(.16, .09, .02), .012, { b: .003 }); k.at(0, .012, 0, () => k.plate(rect(.09, .035, .01), .002, { m: 'ink', b: 0 })) })
  for (const [w, s] of [[W.cheek, 1], [W.rcheek, -1]]) { const p = w.at(.38, .74); put(k, p, w.n, () => { k.plate(rect(.07, .11, .015), .012, { b: .003 }); k.lathe([[.02, .01], [.02, .075], [0, .075]], { n: 8 }) }); k.at(p[0] + w.n[0] * .11, p[1] + .005, p[2] + w.n[2] * .11, () => lamp(k, .062)) }
}
/** The entrance in the left wall, +X is the front: a plate on a long hinge pin at its front edge, a pistol port with its six bolts near that edge, a handle at the rear edge. */
export const m13Door = (k, W, { at: [u, v] = [.44, .5] } = {}) => put(k, W.at(u, v), W.n, () => {
  k.plate(rect(.7, .37, .035), .02, { b: .006 }); k.at(-.005, .02, .005, () => k.plate(rect(.62, .31, .025), .004, { b: .002 })); k.at(.372, .035, -.235, () => k.rod(.017, .47, { axis: 'z', m: 'main', n: 8 }))
  for (const z of [.2, -.2]) { k.at(.35, .02, z, () => box(k, .12, .035, .05)); k.one(() => { for (const x of [.325, .392]) k.at(x, .037, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) }
  k.at(.215, .024, .014, () => pistolPort(k)); k.at(-.103, .024, .03, () => k.lathe([[.014, 0], [.014, .003], [0, .003]], { n: 9, m: 'ink' })); k.one(() => { for (const [x, z] of [[-.139, .073], [-.067, -.023]]) k.at(x, .024, z, () => k.lathe([[.0125, 0], [0, .011]], { n: 5 })) }); k.at(-.227, .024, .028, () => pipe(k, [[0, 0, .096], [0, .04, .096], [0, .04, -.096], [0, 0, -.096]], .009, 'metal', 5)) })
/** The turret of the M13/40 from its foot up (the foot stands at 1.69), z = 0 in its middle: flat walls in front with the corners below the gun cut away, one bent plate around the back, a two-leaf hatch and two round periscopes. Returns the walls by name. */
export function m13Turret(k) {
  const H = .575, low = [[.385, .97], [.76, .43], [.85, .2], [.877, 0], [.85, -.25], [.765, -.46], [.6, -.63], [.33, -.74], [0, -.767]], top = [[.355, .83], [.6, .22], [.648, .04], [.658, -.08], [.635, -.23], [.57, -.37], [.445, -.485], [.245, -.55], [0, -.565]], b = [.45, .2, .93]
  const P = low.map(([x, z]) => [x, .005 - .025 * z, z]), T = top.map(([x, z]) => [x, H, z]), flat = (q, s) => { const n = unit(cross(sub(q[2], q[0]), sub(q[3], q[1]))); return dot(n, [q[0][0], 0, q[0][2] * .5]) < 0 ? n.map(v => -v) : n }, seg = [...Array(7).keys()].map(i => flat([P[i + 1], P[i + 2], T[i + 2], T[i + 1]]))
  const nat = i => { const a = seg[Math.max(0, i - 2)], c = seg[Math.min(6, i - 1)]; return i === 8 ? [0, c[1], c[2]] : i === 1 ? seg[0] : add(a, c) }
  k.one(() => k.mirror(() => { A.begin(k, 'main'); const q = (Q, N) => { const n = cross(sub(Q[2], Q[0]), sub(Q[3], Q[1])), m = Array.isArray(N[0]) ? N[0] : N; dot(n, m) > 0 ? k.quad(...Q, N) : k.quad(...[...Q].reverse(), Array.isArray(N[0]) ? [...N].reverse() : N) }
    const up = flat([b, P[1], T[1], T[0]]), lo = unit(cross(sub(P[1], P[0]), sub(b, P[0]))); q([b, P[1], T[1], T[0]], up); const l = lo[0] < 0 ? lo.map(v => -v) : lo; dot(cross(sub(P[1], P[0]), sub(b, P[0])), l) > 0 ? k.tri(P[0], P[1], b, l) : k.tri(P[0], b, P[1], l)
    for (let i = 1; i < 8; i++) q([P[i], P[i + 1], T[i + 1], T[i]], [nat(i), nat(i + 1), nat(i + 1), nat(i)]) })); const id = k.piece
  // the front with its opening, the roof, the foot
  const f = [P[0], b, T[0]], g = f.map(([x, y, z]) => [-x, y, z]), fn = unit([0, .2, 1]); k.one(() => { A.begin(k, 'main'); k.quad(g[0], f[0], f[1], g[1], fn); k.quad(g[1], f[1], f[2], g[2], fn) }); A.shell(k, [A.slice(top, H - .012), A.slice(top, H), A.slice([[.24, .56], [.42, .2], [.44, .06], [.44, -.05], [.43, -.16], [.38, -.25], [.28, -.32], [.15, -.36], [0, -.37]], H + .05)], { b: 0, floor: false }); k.at(0, -.03, 0, () => k.lathe([[.8, 0], [.8, .03]], { n: 30, m: 'frame' }))
  const W = s => wall([P[1], b, T[0], T[1]].map(([x, y, z]) => [s * x, y, z]), [0, .2, 0]), low3 = s => wall([P[1], P[0], b, P[1]].map(([x, y, z]) => [s * x, y, z]), [0, .2, 0])
  for (const s of [1, -1]) { const w = W(s); heads(k, w, [...[.9, .75, .59, .416, .25].map(u => [u, .95]), [.94, .84], [.945, .56], [.92, .14], ...[.68, .44, .22].map(u => [u, .09])], .0145); heads(k, low3(s), [...row(4, [.2, .12], [.9, .1]), [.55, .7], [.93, .5], [.8, .82]], .0145)
    // bolts around the bent plate: two double seams that lean back, the rows above and below; the port with its six bolts in the flat plate, close to the front seam
    const on = (B, i) => { const a = Math.min(7, Math.floor(i)), t = i - a; return B[a].map((x, j) => lerp(x, B[a + 1][j], t)) }, idx = (B, z) => { let a = 0; while (a < 7 && B[a + 1][2] > z) a++; return a + (z - B[a][2]) / (B[a + 1][2] - B[a][2]) }
    const dot1 = (i, q, v) => { const c = on(P, i), d = on(T, q), g = Math.max(1, i), e = Math.min(7, Math.floor(g)), n = unit(nat(e).map((x, j) => lerp(x, nat(e + 1)[j], g - e))), p = c.map((x, j) => lerp(x, d[j], v)); put(k, [s * p[0], p[1], p[2]], [s * n[0], n[1], n[2]], () => k.lathe([[.0145, 0], [0, .0115]], { n: 5 })) }
    k.one(() => { for (const [l, t] of [[.35, .28], [.3, .225]]) for (const v of [.11, .22, .55, .85, .955]) dot1(idx(P, l), idx(T, t), v); for (const [l, t] of [[-.523, -.39], [-.566, -.43]]) for (const v of [.15, .25, .545, .84, .955]) dot1(idx(P, l), idx(T, t), v); for (const z of [.1, -.03, -.167, -.29, -.505, -.556]) dot1(idx(T, z), idx(T, z), .955); for (const z of [.157, .009, -.15, -.293, -.423, -.646, -.7, -.752]) dot1(idx(P, z), idx(P, z), .06) })
    put(k, w.at(.166, .44), w.n, () => pistolPort(k, 1, true)) }
  const F = wall([[-.385, 0, .97], [.385, 0, .97], [.355, H, .83], [-.355, H, .83]], [0, .2, 0]); heads(k, F, [...[.05, .95].flatMap(u => [[u, .2], [u, .55], [u, .8]]), ...row(6, [.06, .05], [.94, .05])], .0145)
  // the sill, the drum's hood, the raised plate in the roof, the hatch, the periscopes
  k.at(0, H + .035, .36, () => { k.plate(rect(.27, .34, .03), .035, { b: .01 }); k.one(() => { for (const x of [-.1, .1]) for (const z of [-.13, .13]) k.at(x, .035, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) })
  k.at(0, H + .035, -.13, () => { k.plate(rect(.88, .48, .03), .018, { b: .005 }); for (const s of [1, -1]) k.at(s * .203, .018, 0, () => { k.plate(rect(.395, .41, .03), .018, { b: .005 }); for (const z of [.12, -.12]) { k.at(s * .17, .022, z, () => box(k, .11, .022, .045)); k.at(s * .215, .026, z - .035, () => k.rod(.014, .07, { axis: 'z', m: 'main', n: 6 })) } }); k.at(.2, .036, 0, () => box(k, .16, .012, .03, { m: 'frame' })); k.at(-.2, .036, .05, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06))) })
  for (const [x, z] of [[-.47, .2], [.53, .02]]) k.at(x, H + .008, z, () => { k.plate(rect(.14, .2, .04), .014, { b: .004 }); k.lathe([[.058, .012], [.055, .05], [.045, .1], [.028, .13], [0, .135]], { n: 12, soft: true }); k.at(0, .06, .05, () => box(k, .05, .03, .012, { m: 'ink' })) })
  return { id, left: W(1), right: W(-1), at: (s, i, v) => { const a = Math.floor(i), t = i - a; return P[a].map((x, j) => lerp(lerp(x, P[a + 1][j], t), lerp(T[a][j], T[a + 1][j], t), v) * (j ? 1 : s)) } }
}
const oval2 = (a, b) => Array.from({ length: 10 }, (_, i) => [Math.sin(i / 5 * PI) * a, Math.cos(i / 5 * PI) * b])
/** The round shield that moves with the 47 mm gun: a curved plate with a slot for the machine gun on the left, one for the sight on the right. (0, 0) is its axle. */
export function m13Shield(k) {
  lx(k, [[0, -.335], [.25, -.335], [.25, .335], [0, .335]], { n: 24, hi: [1] }); arcX(k, [.245, .268], [-.305, .305], [PI * .04, PI * .72], 10)
  const on = (x, a, fn) => put(k, [x, Math.cos(a) * .268, Math.sin(a) * .268], [0, Math.cos(a), Math.sin(a)], fn, [0, Math.sin(a), -Math.cos(a)]); k.one(() => { for (const x of [.205, -.205]) for (const a of [1.15, 1.37, 1.59]) on(x, a, () => k.at(0, .001, 0, () => brick(k, .026, .006, .062, { m: 'ink' }))) })
  on(0, 1.5, () => k.plate(oval2(.075, .105), .008, { m: 'ink', b: 0 })); for (const x of [.2, -.2]) on(x, 1.37, () => { for (const s of [1, -1]) k.at(s * .022, .004, 0, () => box(k, .01, .016, .2)) }); on(.205, 1.42, () => k.lathe([[.011, -.02], [.011, .06], [0, .06]], { n: 7, m: 'frame' }))
}
/** The Ansaldo 47/32 in the turret, from the axle of its shield: a stepped sleeve, a slim barrel, a ring at the muzzle. */
export function gun47(k) { k.at(0, 0, 0, () => A.barrel(k, [[.2, .056], [.34, .056], [.36, .05], [.47, .047], [.49, .04], [1.21, .034], [1.215, .041], [1.275, .041]], { bore: .0235, n: 14 })); k.mouth([0, 0, 1.28]) }
const BLUE = { ...SAND, trim: '#2f4f86' }
/** A rod aerial of 1941 on its foot, a round drum with a round cap beside it on the inner side; h: how long it is drawn (the real one is 1.8 m); lift: how much higher the cap stands on a slope. */
export const rod = (k, x, y, z, h = .6, lift = 0) => k.at(x, y, z, () => { k.lathe([[.05, 0], [.05, .012], [.037, .018], [.035, .13], [.039, .134], [.039, .146], [.012, .155], [.005, .19], [.003, h], [0, h]], { n: 10 }); k.at(-Math.sign(x) * .1, lift, 0, () => k.lathe([[.06, 0], [.06, .024], [.05, .034], [.03, .05], [0, .054]], { n: 12, hi: [1] })); k.at(-Math.sign(x) * .05, .03 + lift * .7, 0, () => brick(k, .07, .04, .05)) })
/** The two hull machine guns as a part of their own: where they stand, and how to draw them around that place. */
export const GUNS = { at: [-.5225, 1.4, 1.337], draw: k => { put(k, [0, 0, 0], [0, .2297, .9733], () => twinBreda(k)); for (const s of [1, -1]) k.mouth([s * .062, .02, .4]) } }
const m13Body = (k, army, { no, front, mark, door = true, grilles, seed = 7, bare, more } = {}) => dress(k, army, seed, () => real(k, () => { if (army === 'de') no = front = null; m13Tub(k, { no: front }); m13Guards(k); m13Deck(k, { grilles }); m13Stern(k, { no, unit: mark }); const W = m13Box(k); m13Bolts(k, W); m13Face(k, W); if (door) m13Door(k, W.left)
  // the aerial's foot at the front of the roof on the right
  if (!bare) rod(k, -.91, M13.ROOF, .8); if (army === 'de') { put(k, W.right.at(.5, .5), W.right.n, () => cross43(k, .15, W.id)) } more?.(W) }))

// M13/40 of the third series, built by Ansaldo from spring to autumn 1941; number 1 of a second platoon as photographed in Africa. Known by the twin machine guns beside the driver, the riveted horseshoe turret with a 47 mm gun, and eight small wheels under leaf springs.
models['it-tank-m13-40'] = { family: 'it-m13-40', real: true, paint: BLUE, paints: { de: TAKEN }, build(rig, { army } = {}) {
  m13Gear(rig); rig.add('body', null, k => m13Body(k, army, { no: '3123', mark: army === 'de' ? null : k => company(k, { w: .24, h: .15, bars: 2 }) })); const tur = rig.node(null, units([0, 1.69, 0]))
  rig.add('turret', tur, k => dress(k, army, 9, () => real(k, () => { const W = m13Turret(k); for (const w of [W.left, W.right]) put(k, w.at(.66, .5), w.n, () => (army === 'de' ? cross43(k, .11, W.id) : company(k, { w: .185, h: .128, bars: 2, no: '1', on: W.id }))) })))
  rig.main = rig.add('main', rig.node(tur, units([0, .31, .78])), gun(k => { m13Shield(k); gun47(k) })); rig.add('secondary', rig.node(null, units(GUNS.at)), gun(GUNS.draw)); return { tur }
} }

/** A fork for a folded aerial to lie in: a thin post q high and two arms. */
const fork = (k, q) => { k.lathe([[.01, 0], [.01, q], [0, q]], { n: 6 }); for (const s of [1, -1]) pipe(k, [[0, q - .012, 0], [s * .055, q + .11, 0]], .0095, 'main', 6) }
/** The roof of the command tank where the turret was: the old guard ring, cut straight in front and behind, a large hatch of four leaves with its hinges, a round periscope on the left, a low cap behind it, on the right an aerial at each end of the roof with the fork and a rail between them, and a taller fork on the engine deck. */
export function commandRoof(k) {
  const y = M13.ROOF - .004; k.at(0, y, .1, () => {
    const f = Math.acos(.69 / .77), c = Math.acos(-.66 / .77), P = [1, -1].flatMap(s => Array.from({ length: 12 }, (_, i) => { const a = s > 0 ? lerp(f, c, i / 11) : -lerp(c, f, i / 11); return [Math.sin(a) * .77, 0, Math.cos(a) * .77] })); k.one(() => P.forEach((p, i) => beam(k, [p[0], .028, p[2]], [P[(i + 1) % 24][0], .028, P[(i + 1) % 24][2]], .026, .056, { b: 0 })))
    for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) k.at(0, .004, .03, () => { const P = (z > 0 ? [[.006, .006], [.62, .006], [.62, .2], [.48, .46], [.22, .6], [.006, .6]] : [[.006, .006], [.62, .006], [.62, .12], [.42, .36], [.2, .5], [.006, .5]]).map(([a, b]) => [a * x, b * z]); k.plate(P, .016, { b: .005 }); for (const [a, b] of z > 0 ? [[.59, .1], [.53, .31]] : [[.59, .07], [.47, .25]]) { k.at(a * x, .018, b * z, () => box(k, .08, .022, .045)); k.at((a + .035) * x, .022, b * z - .03, () => k.rod(.013, .06, { axis: 'z', m: 'main', n: 6 })) } })
    for (const s of [1, -1]) k.at(s * .2, .02, .24, () => box(k, .03, .014, .12, { m: 'frame' }))
  })
  k.at(.53, y, -.36, () => { k.plate(rect(.13, .15, .04), .014, { b: .004 }); k.lathe([[.056, .012], [.053, .05], [.045, .1], [.028, .13], [0, .135]], { n: 12, soft: true }); k.at(0, .06, .05, () => box(k, .05, .03, .012, { m: 'ink' })) }); k.at(.85, y, -.29, () => { k.lathe([[.06, 0], [.06, .02], [.08, .03], [.075, .045], [0, .06]], { n: 14, hi: [2] }) })
  rod(k, -.91, y, .8); rod(k, -.91, y, -.25); k.at(-.93, y, .1, () => fork(k, .035)); k.at(-.86, 1.24, -1.5, () => fork(k, .4)); pipe(k, [[-.9, y, .225], [-.94, y + .025, .235], [-.94, y + .025, .445], [-.9, y, .455]], .011, 'main', 6)
  line(k, [.9, y, .8], [.9, y, -.34], [0, 1, 0], 7, .014)
}
// The command tank of the self-propelled gun batteries, Carro Armato Comando Semoventi M40, 1941; RE 4636 as photographed when new. Known by the M13/40 hull without a turret: the bare guard ring on a flat roof with a hatch of four leaves, two aerials on the right, and only the twin machine guns.
models['it-tank-m13-40-command'] = { family: 'it-m13-40', real: true, paint: SAND, paints: { de: TAKEN }, build(rig, { army } = {}) {
  m13Gear(rig); rig.add('body', null, k => m13Body(k, army, { no: '4636', front: '4636', bare: true, more: () => commandRoof(k) })); rig.main = rig.add('main', rig.node(null, units(GUNS.at)), gun(GUNS.draw)); return {}
} }

/** The crew's box of the 75/18 on the medium hull: a broad upright front plate, slanted corners in front, narrow corner plates behind and a broad back wall, a flat roof with slopes at its sides that falls to the back and grows wider there. Returns the walls by name and the id of the box. */
export function semBox(k) {
  const L = [[.81, 1.14, 1.185], [1.1, 1.085, .96], [1.1, 1.055, -.42], [.82, 1.055, -.61], [.76, 1.61, 1.075], [.985, 1.6, .9], [.985, 1.555, -.39], [.715, 1.645, -.588], [.42, 1.775, 1.045], [.62, 1.673, -.587]], V = [...L, ...L.map(([x, y, z]) => [-x, y, z])], m = 10
  const S = [[0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [8, 9, 7, 6, 5, 4]]; plates(k, V, [...S, ...S.map(f => f.map(i => i + m)), [0, m, m + 4, m + 8, 8, 4], [3, 7, 9, m + 9, m + 7, m + 3], [8, m + 8, m + 9, 9], [0, 1, 2, 3, m + 3, m + 2, m + 1, m]], { b: .01 }); const id = k.piece
  const side = s => wall([[s * 1.1, 1.055, -.42], [s * 1.1, 1.085, .96], [s * .985, 1.6, .9], [s * .985, 1.555, -.39]]), back = s => wall([[s * .794, 1.2, -.605], [s * 1.067, 1.2, -.411], [s * .985, 1.555, -.39], [s * .715, 1.645, -.588]]), cheek = s => wall([[s * 1.1, 1.085, .96], [s * .81, 1.14, 1.185], [s * .76, 1.61, 1.075], [s * .985, 1.6, .9]])
  return { id, left: side(1), right: side(-1), back: [back(1), back(-1)], cheeks: [cheek(1), cheek(-1)], front: wall([[-.795, 1.3, 1.147], [.795, 1.3, 1.147], [.76, 1.61, 1.075], [-.76, 1.61, 1.075]]), stern: wall([[.785, 1.25, -.603], [-.785, 1.25, -.603], [-.715, 1.645, -.588], [.715, 1.645, -.588]]), slope: s => wall([[s * .98, 1.557, -.37], [s * .98, 1.603, .9], [s * .42, 1.775, 1.04], [s * .615, 1.676, -.54]], [0, 1, 0]) }
}
/** The bolts of that box, as on photographs of the first vehicles. */
export function semBolts(k, W) {
  const r = .016; for (const w of [W.left, W.right]) heads(k, w, [...[.037, .164, .29, .42, .557, .69, .82, .975].map(u => [u, .88]), ...[.025, .168, .314, .417, .523, .634, .747, .86, .975].map(u => [u, .05]), ...[.79, .66, .54, .33, .12].map(v => [.03, v]), ...[.58, .39, .19].map(v => [.967, v]), [.266, .57], [.123, .55]], r)
  for (const w of W.back) heads(k, w, CORNER, r); for (const w of W.cheeks) heads(k, w, [[.12, .93], [.5, .93], [.88, .93], [.88, .7], [.88, .48], [.12, .48], [.12, .27], [.88, .25], [.15, .07], [.5, .07], [.85, .07]], r)
  heads(k, W.front, [...row(15, [.02, .07], [.98, .07]), ...[.35, .65, .95].flatMap(v => [[.025, v], [.975, v]])], r); const n = W.front.n, at = (x, y) => [x, y, lerp(1.147, 1.075, (y - 1.3) / .31)]
  for (const s of [1, -1]) { line(k, at(s * .7, 1.605), at(s * .445, 1.73), n, 4, r); line(k, at(s * .66, 1.56), at(s * .69, 1.4), n, 3, r) } for (const x of [-.39, -.31, .05, .17, .25, .36]) line(k, at(x, 1.748), at(x, 1.748), n, 1, r); line(k, at(.14, 1.66), at(.14, 1.58), n, 2, r)
  heads(k, W.stern, [...row(11, [.03, .9], [.97, .9]), [.045, .8], [.955, .8], [.28, .79], [.395, .79], [.64, .79], [.72, .79], ...[.022, .978].flatMap(u => [[u, .52], [u, .34]])], r)
}
/** The fittings of that box: the driver's flap (left of the gun), the ring of the ball mount, lamps, the ports behind, the air inlet, the roof with its two-leaf hatch, the lid of the sight, periscopes, the aerial on the left. */
export function semFittings(k, W) {
  const n = W.front.n, at = (x, y) => [x, y, lerp(1.147, 1.075, (y - 1.3) / .31)]
  put(k, at(.38, 1.5), n, () => { k.plate(rect(.44, .19, .03), .03, { b: .007 }); k.one(() => { for (const x of [.16, -.16]) for (const z of [.018, -.018]) k.at(x, .03, z, () => k.lathe([[.013, 0], [0, .011]], { n: 5 })) }) })
  // the ring of the ball with its eight small bolts; outside it the large bolts that hold the gun's two brackets inside, four above and two below, two more low on the ring
  put(k, at(-.105, 1.482), n, () => {
    k.lathe([[.21, 0], [.21, .017], [.202, .025], [.182, .027], [.18, 0]], { n: 28, hi: [1] }); k.lathe([[.18, .004], [0, .004]], { n: 22, m: 'ink' }); k.one(() => { ring(8, t => k.at(Math.sin(t) * .196, .0262, Math.cos(t) * .196, () => k.lathe([[.0115, 0], [0, .01]], { n: 5 })), PI / 8)
      for (const [x, z] of [[-.11, .247], [.1, .247], [-.15, .188], [.14, .192], [-.152, -.178], [.14, -.178]]) k.at(x, 0, z, () => k.lathe([[.019, 0], [.014, .012], [0, .015]], { n: 6 })) })
  })
  for (const s of [1, -1]) { const w = s > 0 ? W.left : W.right, p = w.at(.82, .86); put(k, p, w.n, () => k.lathe([[.03, 0], [.05, .03], [.045, .065], [0, .08]], { n: 11, soft: true })); pipe(k, [[p[0] + s * .05, p[1], p[2]], [p[0] + s * .08, p[1], p[2] + .09]], .018, 'main', 6); k.at(p[0] + s * .085, p[1] + .01, p[2] + .16, () => lamp(k, .062)) }
  for (const s of [1, -1]) put(k, W.stern.at(.5 - s * .4, .4), W.stern.n, () => pistolPort(k, s)); put(k, W.stern.at(.5, .46), W.stern.n, () => inletHood(k))
  // the roof falls 10 cm to the back
  const up = [0, .998, -.0634], top = (x, z, fn) => put(k, [x, lerp(1.675, 1.775, (z + .55) / 1.595), z], up, fn, [0, 0, 1])
  for (const s of [1, -1]) top(s * .215, .02, () => { k.plate([[-.205, -.5], [.205, -.5], [.205, .36], [s * .205, .44], [-s * .205, .3], [-.205, .3]].filter((p, i, l) => l.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])), .014, { b: .004 }); for (const x of [.12, -.12]) { k.at(x, .014, -.47, () => box(k, .045, .024, .1)); k.at(x - .035, .02, -.515, () => k.rod(.013, .07, { axis: 'x', m: 'main', n: 6 })) } k.at(0, .014, .2, () => box(k, .03, .014, .13, { m: 'frame' })) })
  top(-.24, .76, () => { k.plate([[-.17, -.14], [.17, -.14], [.17, .1], [.1, .17], [-.1, .17], [-.17, .1]], .014, { b: .004 }); k.at(0, .014, 0, () => box(k, .05, .03, .09)) }); top(.3, .86, () => k.plate(rect(.09, .05, .01), .004, { m: 'ink', b: 0 }))
  const dome = h => { k.plate(rect(.14, .18, .04), .014, { b: .004 }); k.lathe([[.06, .012], [.056, .05], [.044, .1], [.03, .12], [.03, .15], [0, .155]], { n: 12 }) }; { const w = W.slope(-1); put(k, w.at(.64, .74), w.n, dome, [0, 0, 1]) }
  for (const s of [1, -1]) { const w = W.slope(s); put(k, w.at(.52, .12), w.n, () => pipe(k, [[0, 0, -.1], [0, .035, -.085], [0, .035, .085], [0, 0, .1]], .009, 'main', 5), [0, 0, 1]) } const w = W.slope(1), a = w.at(.29, .25); put(k, a, w.n, () => { k.plate(rect(.17, .15, .03), .014, { b: .004 }); k.one(() => { for (const x of [-.065, .065]) for (const z of [-.055, .055]) k.at(x, .014, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) }, [0, 0, 1]); rod(k, a[0], a[1] + .012, a[2], .55, .034)
  k.at(.88, 1.24, -1.38, () => fork(k, .38))
}
/** The howitzer 75/18 from the middle of its ball: the ball with its slot, a thick sleeve, a short barrel and the brake with four rows of holes. */
export function gun7518(k) {
  k.lathe([[0, .045], [.1, .075], [.15, .045], [.172, .01], [.176, -.06]].reverse(), { axis: 'z', n: 24, soft: true }); lz(k, [[.088, .0], [.086, .1], [.07, .12], [.07, .36], [.062, .37], [.06, .5], [.074, .505], [.076, .52], [.076, .675], [.068, .685], [.0385, .685]], { n: 18, hi: [7] }); lz(k, [[.038, .684], [.036, .5], [0, .5]], { m: 'ink', n: 12 })
  k.one(() => { for (let j = 0; j < 4; j++) ring(10, t => put(k, [Math.sin(t) * .0762, Math.cos(t) * .0762, .545 + j * .032], [Math.sin(t), Math.cos(t), 0], () => k.lathe([[.0095, .0012], [0, .0012]], { n: 5, m: 'ink' }), [0, 0, 1]), j % 2 * PI / 10) }); k.mouth([0, 0, .69])
}
// Semovente M40 da 75/18, the first sixty, Ansaldo, 1941; RE 4459 as photographed at the works. Known by the low wide box with one broad bolted front plate, the short howitzer in a ball right of the driver, the brake like a pepper pot, and the short front guards of the M13/40.
models['it-semovente-75-18'] = { family: 'it-m13-40', real: true, paint: SAND, paints: { de: TAKEN }, build(rig, { army } = {}) {
  m13Gear(rig); rig.add('body', null, k => dress(k, army, 12, () => real(k, () => { const no = army === 'de' ? null : '4459'; m13Tub(k, { no }); m13Guards(k); m13Deck(k); m13Stern(k, { no }); const W = semBox(k); semBolts(k, W); semFittings(k, W); if (army === 'de') for (const w of [W.left, W.right]) put(k, w.at(.45, .5), w.n, () => cross43(k, .15, W.id)) })))
  rig.main = rig.add('main', rig.node(null, units([-.105, 1.482, 1.11])), gun(gun7518)); return {}
} }

// ================================================================ the heavy tank P26/40
/** The drive wheel of the P26/40: two toothed rings of seventeen teeth, in front of them a smaller flat cover with nine bolts near its edge, so that the ring and the teeth show all round it, in its middle a raised cap with cast letters around a knob. */
export function p40Sprocket(k, r) {
  k.one(() => { for (const x of [-.115, .115]) ring(17, t => k.at(x, Math.cos(t) * r, Math.sin(t) * r, () => k.loft([{ y: -.018, p: rect(.036, .074) }, { y: .036, p: rect(.03, .02) }], { m: 'metal', low: false }), [t, 0, 0])) })
  lx(k, [[0, -.14], [r - .008, -.135], [r - .008, -.095], [r - .09, -.09], [r - .09, .09], [r - .008, .095], [r - .008, .134], [r - .016, .139], [.335, .139], [.333, .118]], { n: 22, hi: [7] }); lx(k, [[.318, .11], [.325, .122], [.325, .156], [.317, .163], [.168, .166], [.166, .182], [.158, .188], [.062, .188], [.056, .204], [0, .212]], { n: 24, hi: [3] }); nuts(k, 9, .303, .162, .0145, .18)
  k.one(() => ring(14, t => k.at(.192, Math.cos(t) * .112, Math.sin(t) * .112, () => brick(k, .012, .066, .02), [t, 0, 0])))
}
/** The trailing wheel of the P26/40: two discs with six openings each and a hub. */
export function p40Idler(k, r) { for (const x of [-.085, .075]) k.at(x, 0, 0, () => (x > 0 ? m13Idler(k, r) : lx(k, [[r - .07, -.05], [r, -.05], [r, .05], [r - .07, .05], [r - .07, -.05]], { n: 17 }))); k.at(-.17, 0, 0, () => k.rod(.05, .3, { axis: 'x', n: 9 })) }
/** A road wheel of the P26/40: two rubber tyres, a deep dish with twelve ribs, a broad stepped hub with eight bolts around it. */
export function p40Wheel(k, r) {
  const h = .125, q = r - .048; lx(k, [[0, -h], [r, -h], [r, -.032], [q, -.032]], { m: 'rubber', n: 14 }); lx(k, [[q, .032], [r, .032], [r, h - .014], [r - .014, h], [q, h]], { m: 'rubber', n: 14 })
  lx(k, [[q, h - .004], [q - .012, h + .003], [q - .024, h - .02]], { hi: [0], n: 14 }); lx(k, [[q - .02, h - .05], [.06, h - .05]], { m: 'frame', n: 9 }); lx(k, [[.088, h - .05], [.088, h - .026], [.066, h - .022], [.062, h + .004], [0, h + .012]], { n: 9 })
  k.one(() => { A.begin(k, 'main'); ring(12, t => { const c = Math.cos(t), s = Math.sin(t), p = (a, b) => [h - .034, c * a - s * b, s * a + c * b]; k.quad(p(.085, -.01), p(q - .02, -.01), p(q - .02, .01), p(.085, .01), [1, 0, 0]) }) })
}
const UP = 1.22, grown = (k, fn, at = [0, 0, 0]) => k.at(at[0], at[1], at[2], fn, [0, 0, 0], UP), ROLL = [[1.573, .995], [.385, .92], [-.59, .85], [-1.83, .79]]
/** The running gear of the P26/40: the two spring units of the medium tanks a fifth larger, four small wheels above, drive in front. */
export const p40Gear = rig => track(rig, {
  half: 1.14, w: .39, pitch: .1536, in: .024, sag: .008, link: m13Link,
  road: [{ at: [.962, -1.013].flatMap(z => [.58, .19, -.19, -.58].map(d => z + d * UP)), y: .2586, r: .22, look: p40Wheel }], sprocket: { at: [2.417, .785], r: .402, look: p40Sprocket }, idler: { at: [-2.58, .53], r: .29, look: p40Idler },
  rollers: { at: ROLL, r: .115, look: (k, r) => twinWheel(k, r, { h: .11, tyre: .034, gap: .03, hub: .034, bolts: 0, n: 10 }) },
  still: k => {
    for (const z of [.962, -1.013]) grown(k, () => leafUnit(k, 0), [0, 0, z]); const inner = -.21; k.one(() => { for (const [z, y] of ROLL) k.at(inner, y, z, () => k.rod(.028, .3, { axis: 'x', m: 'frame', n: 7 })) })
    k.at(inner, .785, 2.417, () => { lx(k, [[.385, 0], [.385, .03], [.36, .045], [0, .055]], { n: 20 }); nuts(k, 15, .368, .038, .014) })
    k.at(inner, .6, -2.1, () => lx(k, [[.085, 0], [.085, .17], [.06, .19], [0, .19]], { n: 12 })); beam(k, [-.1, .6, -2.12], [-.1, .53, -2.56], .06, .1)
  },
})
const P40 = { ROOF: 1.706, z: .52 }, guard40 = z => 1.364 + (z - 2.518) * .069
/** The lower hull of the P26/40: a low tub, its nose of three plates with two shackles, and the straight walls around the engine. */
export function p40Tub(k) {
  A.prism(k, [[2.46, 1.062], [2.62, .84], [2.36, .43], [-2.22, .4], [-2.6, 1.02], [-2.6, 1.25], [-1.84, 1.42], [-.3, 1.46], [1.95, 1.226]], { w: 1.86, b: .012 }); for (const s of [1, -1]) k.at(s * .94, 0, 0, () => A.prism(k, [[2.5, 1.07], [2.66, .845], [2.6, .6], [2.34, .41], [2.0, .6], [2.0, 1.15]], { w: .035, b: .005 }))
  const G = wall([[-.93, 1.062, 2.46], [.93, 1.062, 2.46], [.93, 1.226, 1.95], [-.93, 1.226, 1.95]], [0, .5, 1.8]), H = wall([[-.93, .84, 2.62], [.93, .84, 2.62], [.93, 1.062, 2.46], [-.93, 1.062, 2.46]], [0, .7, 1.8])
  heads(k, G, [...row(11, [.06, .09], [.94, .09]), ...[.025, .975].flatMap(u => [[u, .3], [u, .55], [u, .8]])], .016); heads(k, H, [...row(7, [.26, .88], [.74, .88]), ...row(8, [.26, .3], [.74, .3]), ...[.03, .97].flatMap(u => [[u, .85], [u, .35]])], .017)
  // the plate over the brakes, the shackles with a long plate beside each
  put(k, G.at(.5, .62), G.n, () => { k.plate(rect(.5, .2, .03), .012, { b: .004 }) }, [0, 0, -1])
  for (const s of [1, -1]) put(k, H.at(.5 + s * .375, .42), H.n, () => {
    k.plate(rect(.17, .26, .02), .016, { b: .004 }); for (const x of [.04, -.04]) k.at(x, .012, .03, () => A.on(k, [0, 0, 0], [1, 0, 0], () => k.plate([[-.0, -.07], [.045, -.06], [.07, 0], [.045, .06], [0, .07]], .016, { b: .003, })))
    k.at(-.07, .05, .03, () => k.rod(.017, .14, { axis: 'x', m: 'metal', n: 7 })); k.tube([[.062, .05, .03], [.068, .045, -.05], [.05, .035, -.12], [0, .03, -.145], [-.05, .035, -.12], [-.068, .045, -.05], [-.062, .05, .03]], .018, { n: 7, step: 2 })
  }, [0, .8, -.57])
}
/** The guards of the P26/40: flat sheets that fall to the back, a slanting front cover, and the high side aprons, each of five sheets with two pressed beads, bolted together at narrow seams; a step hangs under each apron. */
export function p40Guards(k) {
  const seams = [1.825, .697, -.44, -1.605], low = z => .991 + (z - 2.373) * .06
  k.mirror(s => {
    bent(k, [[2.72, 1.232], [2.518, 1.364], [-2.9, guard40(-2.9)]], .9, 1.395, .014); shape(k, [[2.518, 1.366], [2.722, 1.232], [2.373, .991], [-2.59, .693], [-2.9, .99]].reverse(), 1.405, .014, { b: 0 }); shape(k, [[2.72, 1.232], [2.518, 1.364], [1.86, 1.318], [1.95, 1.225], [2.46, 1.062], [2.52, 1.05]].reverse(), .942, .012, { b: 0 })
    // the rolled lower edge, two beads in each sheet, the seams with their bolts
    k.one(() => { for (const [a, b] of [[[2.722, 1.235], [2.373, .995]], [[2.373, .995], [-2.59, .697]], [[-2.59, .697], [-2.89, .985]]]) beam(k, [1.408, a[1], a[0]], [1.408, b[1], b[0]], .022, .022, { up: [1, 0, 0], b: 0 }) })
    const E = [2.48, ...seams, -2.76], y = (z, v) => lerp(low(z), guard40(z), v); k.one(() => { for (let i = 0; i < 5; i++) for (const v of [.63, .2]) { const a = i ? E[i] - .11 : v > .5 ? 2.5 : 2.3, b = i < 4 ? E[i + 1] + .11 : v > .5 ? -2.68 : -2.5; beam(k, [1.408, y(a, v), a], [1.408, y(b, v), b], .028, .016, { up: [1, 0, 0], b: 0 }) } })
    k.one(() => { for (const z of seams) for (const v of [.1, .45, .88]) for (const d of [.04, -.04]) A.on(k, [1.412, y(z + d, v), z + d], [1, 0, 0], () => k.lathe([[.011, 0], [0, .009]], { n: 5 })) }); for (const z of seams) beam(k, [1.4115, low(z) + .012, z], [1.4115, guard40(z) - .004, z], .009, .003, { up: [1, 0, 0], b: 0, m: 'ink' })
    pipe(k, [[1.38, .91, .88], [1.385, .75, .88], [1.385, .725, .855], [1.385, .725, .685], [1.385, .75, .66], [1.38, .895, .66]], .012, 'main', 6)
  })
}
/** The fighting box of the P26/40: front plate at 45 degrees, sides 35 degrees from upright that reach out over the tracks. Returns its walls. */
export function p40Box(k) {
  const t = P40.ROOF, x = y => 1.016 + (t - y) * .7, a = 1.318, b = guard40(-.434), L = [[x(1.22), 1.22, 1.956], [x(b), b, -.434], [1.016, t, 1.456], [1.016, t, -.434]], V = [...L, ...L.map(([p, y, z]) => [-p, y, z])]
  plates(k, V, [[0, 2, 6, 4], [0, 1, 3, 2], [4, 5, 7, 6], [1, 5, 7, 3], [2, 3, 7, 6], [0, 1, 5, 4]], { b: .012 }); const id = k.piece
  const side = s => wall([L[1], [x(a), a, 1.857], L[2], L[3]].map(([p, y, z]) => [s * p, y, z]), [0, .8, 0]); return { id, left: side(1), right: side(-1), front: wall([[-.93, 1.22, 1.955], [.93, 1.22, 1.955], [.93, t, 1.456], [-.93, t, 1.456]], [0, .8, 0]), back: wall([[x(b), b, -.434], [-x(b), b, -.434], [-1.016, t, -.434], [1.016, t, -.434]], [0, .8, 0]) }
}
/** What sits on the fighting box: the bolts, the driver's large flap with the cut for the periscope above it, two lamps on arms, and the clamps for spare shoes: four on the left, three on the right. */
export function p40Face(k, W) {
  const r = .017, F = W.front; heads(k, F, [...row(10, [.04, .07], [.96, .07]), ...[[.06, .94], [.2, .94], [.34, .94], [.47, .94], [.92, .94]], ...[.035, .965].flatMap(u => [[u, .3], [u, .55], [u, .78]])], r)
  for (const s of [1, -1]) { const w = s > 0 ? W.left : W.right, z = s > 0 ? [.075, .235, .41, .7] : [.1, .235, .4]; heads(k, w, [...row(12, [.03, .94], [.84, .94]), ...[.03, .075].flatMap(u => [[u, .2], [u, .45], [u, .7]]), ...[[.95, .22], [.91, .42], [.87, .62], [.83, .82]], ...row(8, [.03, .07], [.95, .07]), ...[.38, .62].map(u => [u, .6])], r)
    for (const u of z) { const len = lerp(.67, .474, u), at = (d, fn) => put(k, w.at(u, d / len), w.n, fn, [0, .8, 0]); at(.28, () => { brick(k, .035, .014, .36); k.at(0, .018, .14, () => { brick(k, .05, .03, .06); k.at(0, .02, -.11, () => brick(k, .018, .014, .2, { m: 'frame' }), [-.12, 0, 0]) }); k.at(0, .012, -.03, () => brick(k, .055, .014, .03)) }); at(.15, () => { k.at(0, .012, 0, () => brick(k, .3, .012, .036)) }) } }
  // driver's flap with its hinges and lock; the cut in the edge of the roof
  put(k, F.at(.752, .535), F.n, () => { k.plate(rect(.6, .42, .03), .034, { b: .007 }); k.one(() => { for (const [x, z] of [[.22, .1], [-.22, .1], [.2, .05], [-.2, .05], [.17, -.1], [-.17, -.1]]) k.at(x, .034, z, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) }); k.at(0, .034, -.06, () => box(k, .06, .02, .06)) }, [0, .8, -.6])
  put(k, F.at(.768, .935), F.n, () => { k.plate(rect(.23, .075, .004), .003, { m: 'ink', b: 0 }); k.one(() => { for (const s of [1, -1]) k.at(s * .15, 0, 0, () => box(k, .055, .014, .09)) }) }, [0, .8, -.6]); k.at(.498, P40.ROOF, 1.4, () => k.plate(rect(.23, .1, .004), .003, { m: 'ink', b: 0 }))
  for (const s of [1, -1]) { const p = [s * 1.08, 1.375, 1.796]; put(k, p, F.n, () => { k.plate(rect(.11, .15, .02), .014, { b: .004 }); k.lathe([[.026, .01], [.026, .09], [0, .09]], { n: 8 }) }); k.at(p[0] + s * .02, p[1] + .085, p[2] + .13, () => lamp(k, .078)) }
}
/** The engine deck of the P26/40: a raised middle with a grille that widens to the back, a lid on each slope, behind it a broad slatted panel that falls to the stern. */
export function p40Deck(k) {
  const V = [[.95, 1.47, -.434], [.31, 1.7, -.434], [-.31, 1.7, -.434], [-.95, 1.47, -.434], [.95, 1.436, -1.8], [.66, 1.54, -1.8], [-.66, 1.54, -1.8], [-.95, 1.436, -1.8]]; plates(k, V, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [0, 1, 2, 3], [4, 5, 6, 7], [0, 4, 7, 3]], { b: .008 })
  const mid = z => 1.7 + (z + .434) * .1171; slats(k, [[-.56, mid(-1.6) + .004, -1.6], [-.36, mid(-.93) + .004, -.93], [.36, mid(-.93) + .004, -.93], [.56, mid(-1.6) + .004, -1.6]], 10, { h: .035, rim: .045 }); k.at(0, mid(-.66), -.66, () => { k.lathe([[.085, 0], [.085, .02], [.07, .035], [0, .04]], { n: 14, hi: [1] }) }); line(k, [-.62, mid(-1.72), -1.72], [.62, mid(-1.72), -1.72], [0, 1, .1], 9, .015)
  // the slatted panel behind: a slab over the whole width with two fields of eight slats
  const a = [1.545, -1.79], b = [1.285, -2.615], y = z => lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])), N = unit([0, .825, -.26]); A.prism(k, [[a[1], a[0]], [b[1], b[0]], [b[1], b[0] - .03], [a[1], a[0] - .05]], { w: 1.95, b: .005 })
  k.mirror(() => slats(k, [[.015, y(-2.46) + .002, -2.46], [.015, y(-1.9) + .002, -1.9], [.86, y(-1.9) + .002, -1.9], [.86, y(-2.46) + .002, -2.46]], 8, { h: .03, rim: .035 })); line(k, [-.9, y(-1.83), -1.83], [.9, y(-1.83), -1.83], N, 12, .015); line(k, [-.9, y(-2.57), -2.57], [.9, y(-2.57), -2.57], N, 11, .016); for (const s of [1, -1]) line(k, [s * .93, y(-1.95), -1.95], [s * .93, y(-2.4), -2.4], N, 4, .014)
  k.mirror(() => {
    const W = wall([[.95, 1.448, -1.35], [.95, 1.468, -.5], [.35, 1.684, -.5], [.55, 1.59, -1.35]], [0, .5, -1]); put(k, [.72, 1.542, -.93], W.n, () => { k.plate([[-.34, .32], [-.24, -.34], [.2, -.34], [.2, .32]].reverse(), .016, { b: .005 }); k.one(() => { for (const z of [.2, -.2]) { k.at(-.27 + (z < 0 ? .06 : -.03), .02, z, () => box(k, .09, .026, .05)); k.at(-.3 + (z < 0 ? .06 : -.03), .026, z - .05, () => k.rod(.014, .1, { axis: 'z', m: 'main', n: 6 })) } }); pipe(k, [[.08, .012, .09], [.08, .055, .09], [.08, .055, -.09], [.08, .012, -.09]], .011, 'metal', 5) }, [0, 0, 1]); line(k, [.938, 1.47, -.5], [.938, 1.442, -1.7], W.n, 8, .013); line(k, [.936, 1.36, -1.3], [.936, 1.34, -1.9], [1, 0, 0], 4, .015)
  })
}
/** The pump jack of the P26/40, 24 cm high: a thick smooth cylinder on a square foot, its cap on top, the pump with its lever beside it. */
export const pumpJack = k => { k.at(0, .014, 0, () => box(k, .17, .028, .13)); k.lathe([[.05, .026], [.047, .034], [.047, .2], [.041, .208], [.021, .209], [.021, .234], [0, .236]], { n: 14, hi: [3] }); k.at(.075, .028, .01, () => { k.lathe([[.02, 0], [.02, .075], [0, .08]], { n: 8 }); beam(k, [0, .07, -.02], [.02, .085, .05], .02, .024); k.at(-.03, .03, -.03, () => box(k, .012, .07, .024)) }) }
/** What lies on the guards beside the engine, the same on both sides: the air filter in its box with a fat pipe out of the engine room, and the silencer under a half round shield with a cut-off tail pipe; behind it a box, larger on the right. The jack stands on the left. */
export function p40Stowage(k) {
  k.mirror(s => {
    const y = guard40(-.88); k.at(1.16, y, -.86, () => { k.loft([{ y: 0, p: rect(.38, .42, .02) }, { y: .25, p: rect(.36, .4, .02) }]); k.at(0, .25, 0, () => k.plate(rect(.4, .44, .02), .02, { b: .005 })); k.one(() => { for (const z of [.13, -.13]) k.at(.19, .2, z, () => brick(k, .014, .1, .03, { m: 'metal' })) }) })
    k.tube([[.93, 1.34, -1.22], [1.03, 1.35, -1.22], [1.07, 1.4, -1.22], [1.075, 1.5, -1.215], [1.08, 1.565, -1.17], [1.09, 1.585, -1.08], [1.11, 1.58, -.95], [1.12, 1.545, -.88], [1.12, 1.46, -.86], [1.12, 1.4, -.86]], .066, { n: 9, step: 2 }); k.at(1.12, y + .27, -.86, () => k.lathe([[.09, 0], [.09, .02], [.07, .026]], { n: 12 })); k.at(.935, 1.34, -1.22, () => lx(k, [[.1, 0], [.1, .014], [.07, .02]], { n: 12 }))
    const Y = guard40(-1.6) + .15; k.at(1.15, Y, -1.66, () => { lz(k, [[.06, -.34], [.105, -.33], [.115, -.31], [.115, .29], [.1, .31], [0, .32]], { n: 14 }); A.arc(k, [.125, .135], [-.2, .33], [-.1, PI + .1], { axis: 'z', n: 8 }); k.one(() => { for (const z of [.3, -.16]) k.at(.13, -.07, z, () => brick(k, .014, .16, .03)) }); k.tube([[0, 0, -.3], [.04, -.005, -.38], [.1, -.02, -.44], [.19, -.045, -.48]], .058, { n: 9, step: 2 }); k.at(.19, -.045, -.48, () => k.at(0, 0, 0, () => lx(k, [[0, 0], [.05, .001]], { n: 10, m: 'ink' }), [0, .42, 0])) })
    const Z = -2.45, big = s < 0, h = big ? .4 : .36, g = guard40(Z); k.at(1.1, g - .01, Z, () => { k.loft([{ y: 0, p: rect(big ? .3 : .27, big ? .56 : .5, .015) }, { y: h, p: rect(.24, big ? .5 : .46, .015).map(([x, z]) => [x - .02, z + .02]) }]); k.at(-.02, h, .02, () => k.plate(rect(.26, big ? .53 : .48, .015), .016, { b: .004 })); if (!big) k.at(-.02, h + .014, .05, () => k.lathe([[.07, 0], [.07, .02], [.055, .03], [.02, .034], [0, .034]], { n: 12, hi: [1] })); k.at(.11, h * .86, 0, () => box(k, .016, .09, .04, { m: 'metal' })) })
  })
  const a = guard40(-2.77); k.at(1.2, a + .008, -2.772, () => { pumpJack(k); k.one(() => ring(12, t => beam(k, [Math.sin(t) * .125, .014, Math.cos(t) * .125], [Math.sin(t + PI / 6) * .125, .014, Math.cos(t + PI / 6) * .125], .012, .036, { b: 0 }))) }); k.at(1.345, guard40(-1.5) + .006, -1.5, () => tools.shovel(k, .6), [.069, PI, 0]); k.at(-1.345, guard40(-1.5) + .006, -1.5, () => tools.bar(k, .9), [-.069, 0, 0])
  // the aerial on its ribbed foot behind the fighting box on the left
  k.at(1.3, guard40(-.52), -.52, () => { k.at(0, 0, 0, () => box(k, .05, .5, .05, { b: .004 })); k.at(0, .25, 0, () => box(k, .11, .014, .11)); k.at(0, .255, 0, () => { k.lathe([[.05, 0], [.05, .015], [.026, .02], ...[0, 1, 2, 3].flatMap(i => [[.026, .03 + i * .035], [.04, .04 + i * .035], [.04, .052 + i * .035], [.026, .06 + i * .035]]), [.007, .18], [.004, .62], [0, .62]], { n: 7 }) }) })
}
/** The stern of the P26/40: a plate leaning under with the round starter cover, two shackles, and above it two boxes with the spare wheel between them. */
export function p40Stern(k) {
  const W = wall([[.93, .42, -2.232], [-.93, .42, -2.232], [-.93, 1.02, -2.6], [.93, 1.02, -2.6]], [0, .8, 0]), at = (x, v, fn, up) => put(k, W.at(.5 - x / 1.86, v), W.n, fn, up); heads(k, W, [...row(9, [.05, .06], [.95, .06]), ...[.03, .97].flatMap(u => [[u, .3], [u, .6], [u, .88]])], .015)
  at(0, .6, () => { k.lathe([[.19, 0], [.19, .018], [.15, .022], [.13, .05], [.09, .075], [.05, .08], [.045, .11], [0, .112]], { n: 18, hi: [1] }); k.one(() => ring(12, t => k.at(Math.sin(t) * .17, .018, Math.cos(t) * .17, () => k.lathe([[.0125, 0], [0, .011]], { n: 5 })))) })
  for (const s of [1, -1]) at(s * .47, .72, () => { k.plate(rect(.15, .22, .02), .016, { b: .004 }); for (const x of [.035, -.035]) k.at(x, .04, .02, () => brick(k, .016, .07, .11)); k.at(-.06, .055, .02, () => k.rod(.015, .12, { axis: 'x', m: 'metal', n: 7 })); k.tube([[.055, .055, .02], [.06, .06, -.06], [.03, .06, -.12], [-.03, .06, -.12], [-.06, .06, -.06], [-.055, .055, .02]], .016, { n: 6, step: 2 }) }, [0, .8, -.5])
  k.at(.74, 1.0, -2.63, () => { box(k, .08, .07, .07); lz(k, [[0, -.055], [.028, -.055], [.028, -.03]], { m: 'glow', n: 10 }) })
  for (const [x, w] of [[.46, .74], [-.85, .78]]) k.at(x, 1.145, -2.715, () => { box(k, w, .21, .2, { b: .006 }); k.at(0, .115, 0, () => box(k, w + .02, .022, .22, { b: .005 })); k.one(() => { for (const d of x > 0 ? [.36] : [.32, 0, -.32]) k.at(d * w, .07, -.108, () => { brick(k, .03, .11, .014, { m: 'metal' }); k.at(0, -.05, -.006, () => brick(k, .05, .03, .02, { m: 'metal' })) }) }) })
  k.at(-.19, 1.16, -2.6, () => { k.at(0, 0, .0, () => lz(k, [[.05, -.26], [.05, 0]], { m: 'metal', n: 8 })); k.at(0, 0, -.14, () => p40Wheel(k, .22), [0, PI / 2, 0]) })
}
/** The turret of the P26/40, drawn around the middle of its ring: flat plates 25 degrees from upright, cut away below in front, a half round shield across the front, a small tail with a lid, one broad hatch. Returns its walls. */
export function p40Turret(k) {
  const q = P40.ROOF + .01, v = ([x, y, z]) => [x, y - q, z - P40.z], L = [[.58, 2.263, 1.268], [.65, 2.386, .5], [.655, 2.386, .0175], [.53, 2.35, -.245], [.65, 1.728, 1.386], [.98, 1.728, .58], [.98, 1.728, -.03], [.65, 1.728, -.63], [.717, 1.98, 1.33]].map(v), n = L.length, V = [...L, ...L.map(([x, y, z]) => [-x, y, z])], f = F => F.map(i => i + n)
  const S = [[0, 1, 5, 8], [8, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6]]; plates(k, V, [...S, ...S.map(f), [0, 8, 4, 4 + n, 8 + n, n], [0, 1, 1 + n, n], [1, 2, 2 + n, 1 + n], [2, 3, 3 + n, 2 + n], [3, 7, 7 + n, 3 + n], [4, 5, 6, 7, 7 + n, 6 + n, 5 + n, 4 + n]], { b: .01 }); const id = k.piece; k.at(0, -.006, 0, () => k.lathe([[.74, 0], [.74, .025]], { n: 28, m: 'frame' }))
  const T = [[.625, 1.728, -.675], [.55, 1.985, -.627], [.44, 2.05, -.42], [.64, 1.728, -.6]].map(v), B = [...T, ...T.map(([x, y, z]) => [-x, y, z])]; plates(k, B, [[0, 1, 5, 4], [1, 2, 6, 5], [0, 1, 2, 3], [4, 5, 6, 7], [2, 3, 7, 6], [0, 3, 7, 4]], { b: .008 })
  const W = (s, I) => wall(I.map(i => L[i]).map(([x, y, z]) => [s * x, y, z]), [0, .3, -.1]), r = .0165, R = wall([L[7], [-L[7][0], L[7][1], L[7][2]], [-L[3][0], L[3][1], L[3][2]], L[3]], [0, .3, 0]), walls = {}
  for (const s of [1, -1]) {
    const a = W(s, [5, 8, 0, 1]), b = W(s, [6, 5, 1, 2]), c = W(s, [7, 6, 2, 3]), d = W(s, [5, 4, 8, 5]); walls[s > 0 ? 'left' : 'right'] = b; walls[s > 0 ? 'fleft' : 'fright'] = a
    heads(k, a, [...row(5, [.16, .95], [.95, .95]), ...[.07].flatMap(u => [[u, .1], [u, .28], [u, .46], [u, .64], [u, .82]]), ...row(4, [.3, .07], [.9, .07]), [.96, .35], [.96, .65]], r); heads(k, d, [...row(4, [.25, .12], [.9, .12]), [.93, .55]], r)
    heads(k, b, [...[.07, .93].flatMap(u => [[u, .06], [u, .24], [u, .42], [u, .6], [u, .78], [u, .94]]), ...row(4, [.24, .95], [.76, .95]), ...row(4, [.24, .06], [.76, .06]), ...[[.38, .7], [.64, .7], [.34, .55], [.68, .55], [.4, .42], [.62, .42]]], r); heads(k, c, [...[.93].flatMap(u => [[u, .06], [u, .24], [u, .42], [u, .6], [u, .78], [u, .94]]), ...row(4, [.1, .95], [.75, .95]), ...[[.45, .06], [.7, .06]]], r)
    put(k, b.at(.5, .57), b.n, () => k.plate([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [Math.sin(i / 5 * PI) * .05, Math.cos(i / 5 * PI) * .024]), .004, { m: 'ink', b: 0 }), [0, .8, 0])
  }
  // the fixed half round shield with the opening for the gun and two slits, the bolts beside and below it
  const c = [0, .314, .75], [x0, x1] = [.155, .526]; k.at(...c, () => {
    for (const s of [1, -1]) arcX(k, [.1, .212], s > 0 ? [x0, x1] : [-x1, -x0], [-.1, PI + .1], 14); arcX(k, [.19, .212], [-x0, x0], [-.1, .62], 4); arcX(k, [.19, .212], [-x0, x0], [2.25, PI + .1], 4)
    const on = (x, a, fn) => put(k, [x, Math.cos(a) * .212, Math.sin(a) * .212], [0, Math.cos(a), Math.sin(a)], fn, [0, Math.sin(a), -Math.cos(a)]); k.one(() => { for (const x of [.3, -.3]) for (const a of [1.1, 1.37, 1.64]) on(x, a, () => brick(k, .036, .006, .064, { m: 'ink' })) }); on(.3, 1.42, () => k.lathe([[.012, -.02], [.012, .05], [0, .05]], { n: 7, m: 'frame' }))
  })
  const F = wall([[-.65, 1.728, 1.386], [.65, 1.728, 1.386], [.58, 2.263, 1.268], [-.58, 2.263, 1.268]].map(v), [0, .3, 0]); heads(k, F, [...row(8, [.06, .07], [.94, .07]), ...[.04, .96].flatMap(u => [[u, .28], [u, .5], [u, .72], [u, .92]])], r)
  // the hatch over the whole roof, two periscopes, the bow for the machine gun on the roof
  const H = 2.386 - q; k.at(0, H, -.26, () => { k.plate(rect(1.2, .46, .03), .026, { b: .006 }); k.one(() => { for (const x of [.42, -.42]) { k.at(x, .02, .24, () => box(k, .12, .03, .05)); k.at(x - .05, .026, .262, () => k.rod(.015, .1, { axis: 'x', m: 'main', n: 6 })) } }); k.at(.15, .024, -.1, () => pipe(k, [[-.08, 0, 0], [-.08, .045, 0], [.08, .045, 0], [.08, 0, 0]], .01, 'metal', 5)) })
  const slope = z => H - (z + .02) * .16; for (const s of [1, -1]) k.at(s * .43, slope(.12) - .01, .12, () => { k.lathe([[.115, 0], [.115, .022], [.095, .026], [.09, .125], [.1, .13], [.1, .145], [0, .148]], { n: 16, hi: [1, 5] }); k.at(0, .09, .092, () => box(k, .09, .05, .012, { m: 'ink' })) })
  k.at(0, H - .01, .02, () => { k.tube([[-.11, 0, 0], [-.105, .07, 0], [-.07, .13, 0], [0, .155, 0], [.07, .13, 0], [.105, .07, 0], [.11, 0, 0]], .011, { n: 6, step: 2 }); k.at(0, .155, 0, () => box(k, .04, .04, .035, { m: 'metal' })); for (const s of [1, -1]) k.at(s * .11, .01, 0, () => box(k, .05, .02, .05)) })
  // the hood over the slit in the back, hinges and grips on the tail
  put(k, R.at(.5, .8), R.n, () => { k.loft([{ y: 0, p: rect(.6, .13, .01) }, { y: .1, p: rect(.58, .07, .01).map(([x, z]) => [x, z + .02]) }]) }, [0, .8, .5]); put(k, R.at(.5, .62), R.n, () => k.plate(rect(.12, .03, .01), .003, { m: 'ink', b: 0 }), [0, .8, .5]); heads(k, R, [[.1, .92], [.1, .68], [.9, .92], [.9, .68]], r)
  k.one(() => { for (const x of [.36, -.36]) k.at(x, 2.0 - q, -.63 - P40.z, () => box(k, .05, .05, .03, { m: 'metal' })) }); return { id, ...walls }
}
/** The Ansaldo 75/34 with the round block that turns in the shield: a thick sleeve, a collar with its ring, a slim barrel. (0, 0) is its axle. */
export function gun7534(k) { lx(k, [[0, -.15], [.19, -.15], [.19, .15], [0, .15]], { n: 22 }); k.at(0, -.03, 0, () => { k.lathe([[.115, .15], [.115, .21], [.1, .225]], { axis: 'z', n: 16, hi: [1] }); A.barrel(k, [[.16, .088], [.5, .084], [.88, .08], [.885, .096], [.925, .096], [.93, .074], [1.06, .072], [1.07, .058], [1.78, .051], [1.785, .06], [1.86, .06]], { bore: .0375, n: 16 }) }); k.mouth([0, -.03, 1.865]) }
// P26/40 as Ansaldo built it in 1943 and 1944, used by German units in Italy only. Known by slanted bolted armour all round, a low turret with a half round shield and the 75/34 gun, high aprons with pressed beads, and eight wheels under leaf springs.
models['it-tank-p26-40'] = { family: 'it-p26-40', real: true, paint: SAND, paints: { de: TAKEN }, build(rig, { army } = {}) {
  p40Gear(rig); rig.add('body', null, k => dress(k, army, 15, () => real(k, () => { p40Tub(k); p40Guards(k); const W = p40Box(k); p40Face(k, W); p40Deck(k); p40Stowage(k); p40Stern(k) }))); const tur = rig.node(null, units([0, P40.ROOF + .01, P40.z]))
  rig.add('turret', tur, k => dress(k, army, 21, () => real(k, () => { const W = p40Turret(k); if (army === 'de') for (const w of [W.left, W.right]) put(k, w.at(w === W.left ? .5 : .5, .3), w.n, () => cross43(k, .1, W.id), [0, .8, 0]) }))); rig.main = rig.add('main', rig.node(tur, units([0, .314, .75])), gun(gun7534)); return { tur }
} }
