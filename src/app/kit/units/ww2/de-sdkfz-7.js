// The heavy half-track tractors of the German army: the one for 8 tons with its four-barrelled gun, and the one for 18 tons with its crane. They share one running gear of overlapping wheels.
// EVERYTHING HERE IS IN METRES inside real(k, ...): +X is the LEFT side, +Z the front, y = 0 the ground. In the drawings z = 0 is the front axle. Colours: main = dark yellow, panel and trim = camouflage (trim is also wood), metal = canvas and bare steel.
import { rect } from '../../shape.js'
import { begin, gear, notek, patches } from './armour.js'
import { QUAD, quadGuns, quadMount } from './de-flak.js'
import { husk } from './de-kubelwagen.js'
import { dots, lean, plateWH, rounded, spray } from './de-trucks.js'
import { M, axle, beam, box, brick, chassis, dashboard, headlamp, kit, leafSpring, painted, panel, pipe, plain, put, real, roll, seam, steeringWheel, tire, widthRod } from './rolling.js'

export const models = {}
const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const DE = { main: '#c0a566', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#7f7f63', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const L = f => (k, q) => lean(k, () => real(k, () => f(k, q / M))), toUnits = a => a.map(v => v * M), flip = ([x, y, z]) => [-x, y, z]

// ================================================================ the running gear of overlapping wheels
/** A flat shape on the face of a wheel, at x, its outline [[along the rim, out from the hub]...] around the radius R and the angle a. */
const onFace = (k, x, a, P, m = 'ink') => k.at(x, 0, 0, () => { begin(k, m); const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); P.forEach((p, i) => { const q = P[(i + 1) % P.length], t = [[0, c[1], c[0]], [0, p[1], p[0]], [0, q[1], q[0]]], turn = (p[0] - c[0]) * (q[1] - c[1]) - (p[1] - c[1]) * (q[0] - c[0]); k.tri(...(turn > 0 ? [t[0], t[2], t[1]] : t), [1, 0, 0]) }) }, [a, 0, 0])
/** The outline of an opening with round corners: half as wide at its foot and at its head, from r0 to r1. */
const gapOf = (a, b, r0, r1, c, n = 2) => rounded([[-a, r0], [a, r0], [b, r1], [-b, r1]], c, n)
/** The rubber and the pressed disc of a road wheel. x: where its outer face lies, w: how thick the tyre is. */
function pressed(k, r, x, w, { deep = .018, n = 20 } = {}) {
  lx(k, [[r, x - w], [r, x - .006], [r * .975, x], [r * .885, x]], { m: 'rubber', n }); lx(k, [[r * .9, x - .002], [r * .875, x + .004], [r * .83, x - deep], [r * .29, x - deep], [r * .26, x + .004], [0, x + .004]], { n, hi: [0] }); lx(k, [[0, x - w], [r, x - w]], { m: 'frame', n: 12 })
}
/** Bolts on the face of a wheel, n in a circle of the radius R, at x: a six-sided head that stands out, q its half width. */
const studs6 = (k, n, R, x, q = .015, from = 0, m = 'main') => k.one(() => ring(n, a => k.at(x, 0, 0, () => k.at(0, R, 0, () => { begin(k, m); for (let i = 0; i < 6; i++) { const [b, c] = [i, i + 1].map(j => [0, Math.cos(j / 3 * PI) * q * 1.1, Math.sin(j / 3 * PI) * q * 1.1]), o = (i + .5) / 3 * PI; k.tri(c, [q, 0, 0], b, [.6, Math.cos(o) * .8, Math.sin(o) * .8]) } }), [a, 0, 0]), from))
/** The outer road wheel of the 8-ton tractor: seven triangular openings with round corners, a rib between each two, a bolt below each around a stepped hub with a six-sided nut. */
const outer8 = (k, r, x = .135) => {
  const d = x - .018; pressed(k, r, x, .07)
  k.one(() => ring(7, a => onFace(k, d + .002, a, gapOf(r * .07, r * .18, r * .46, r * .77, [.015, .015, .038, .038]))))
  k.one(() => ring(7, a => { k.at(d, 0, 0, () => k.at(0, r * .5, 0, () => k.loft([{ y: -r * .2, p: rect(.018, .03) }, { y: r * .25, p: rect(.012, .013) }], { low: false })), [a, 0, 0]) }, PI / 7))
  studs6(k, 7, r * .235, x + .003, .0125); lx(k, [[r * .185, x + .004], [r * .175, x + .024], [r * .13, x + .032], [r * .12, x + .05], [0, x + .05]], { n: 12 }); lx(k, [[r * .09, x + .048], [r * .085, x + .07], [0, x + .072]], { n: 6, m: 'frame' })
}
/** An inner road wheel, or the tail wheel: n round holes between n ribs; slots: two small slots near the rim in each field, and three rivets before them. */
const holed = (k, r, x = 0, { n = 8, hole = .09, at = .56, slots = true } = {}) => {
  const d = x - .018, circle = (R, q) => Array.from({ length: 8 }, (_, i) => [Math.sin(i / 4 * PI) * q, R + Math.cos(i / 4 * PI) * q]); pressed(k, r, x, .07); const disc = k.piece - 1
  k.one(() => ring(n, a => onFace(k, d + .002, a, circle(r * at, r * hole)))); if (slots) { k.one(() => ring(n * 2, a => k.at(d + .002, 0, 0, () => { begin(k, 'ink'); k.quad([0, r * .765, -r * .055], [0, r * .81, -r * .055], [0, r * .81, r * .055], [0, r * .765, r * .055], [1, 0, 0]) }, [a, 0, 0]), PI / n / 2)); painted(k, disc, () => ring(n, a => { for (const q of [-.25, 0, .25]) k.at(d, 0, 0, () => k.at(0, r * .69, 0, () => { begin(k); const s = .011, P = [[0, s, 0], [0, 0, s], [0, -s, 0], [0, 0, -s]]; P.forEach((p, i) => { const o = P[(i + 1) % 4]; k.tri(p, o, [s * .8, 0, 0], [.4, (p[1] + o[1]) / s * .7, (p[2] + o[2]) / s * .7], [1, 0, 0]) }) }), [a + q, 0, 0]) })) }
  k.one(() => ring(n, a => { k.at(d, 0, 0, () => k.at(0, r * .55, 0, () => k.loft([{ y: -r * .26, p: rect(.022, .036) }, { y: r * .26, p: rect(.016, .02) }], { low: false })), [a, 0, 0]) }, PI / n)); lx(k, [[r * .22, x], [r * .2, x + .03], [0, x + .03]], { n: 10 }); lx(k, [[r * .12, x + .028], [r * .11, x + .06], [0, x + .065]], { n: 6, m: 'frame' })
}
/** The driving wheel: two rubber-shod rings that carry the track, rollers between them that push it, a dish in the middle, and thin ribs from it to the rim with dark gaps between them. disc: the outline [[radius as a part of r, out]...] of that dish, from its edge to the middle; worn: its bright edges; ribs: how many; pads: gaps between the pieces of rubber; bolts: how many on the dish, at bolt. */
const driver = (k, r, { w = .36, disc = DISH, worn = [3, 5], ribs = 12, pads = 0, bolts = 0, bolt = .45 } = {}) => {
  const h = w / 2 - .03, t = r * .13, R = disc[0][0]; lx(k, [[r, h - .035], [r, h + .035], [r - t, h + .035]], { m: 'rubber', n: 24 }); lx(k, [[r - t, -h - .035], [r, -h - .035], [r, -h + .035], [r - t, -h + .035]], { m: 'rubber', n: 18 })
  lx(k, [[r - t, h + .03], [r - t - .018, h + .034], [r - t - .03, h - .05]], { n: 24, hi: [0] }); lx(k, [[r - t - .03, h - .08], [r * (R - .04), h - .1]], { n: 20, m: 'ink' }); lx(k, disc.map(([q, x]) => [q * r, h + x]), { n: 22, hi: worn })
  k.one(() => ring(ribs, a => k.at(h - .035, 0, 0, () => k.at(0, r * (R + .82) / 2, 0, () => brick(k, .05, r * (.86 - R), .013, { low: false })), [a, 0, 0]))); if (pads) k.one(() => ring(pads, a => k.at(h, 0, 0, () => k.at(0, r - t * .45, 0, () => brick(k, .076, t * 1.15, .016, { m: 'ink' })), [a, 0, 0]))); if (bolts) studs6(k, bolts, r * bolt, h - .024, .0165)
  k.one(() => ring(12, a => k.at(0, Math.cos(a) * (r + .005), Math.sin(a) * (r + .005), () => lx(k, [[.028, -h + .05], [.028, h - .05]], { n: 4, m: 'metal' })))); lx(k, [[r * .84, -h], [r * .84, h - .05]], { m: 'frame', n: 14 }); lx(k, [[0, -h - .03], [r - t, -h - .03]], { m: 'frame', n: 12 })
}
/** The dishes of the two: a wide one that bulges out to a flange with a sunk cap (8 tons), a flat disc with a tall cap (18 tons). */
const DISH = [[.71, -.1], [.7, -.07], [.58, -.025], [.4, .0], [.385, .034], [.32, .034], [.31, .012], [.2, .03], [.16, .05], [0, .052]], DISC18 = [[.54, -.1], [.54, -.03], [.52, -.022], [.33, -.022], [.31, .05], [.26, .062], [.2, .066], [0, .068]]
/** One link of their steel track with needle bearings: an open casting, a thick rubber pad that is bolted on, the tube of the pin, and one tall tooth inside. */
export const needleLink = (k, w, p) => {
  const b = (x, y, z, a, h, l, m) => k.at(x, y, z, () => brick(k, a, h, l, { m, low: false })); k.at(0, 0, 0, () => brick(k, w, .05, p * .6, { m: 'frame', low: false })); b(0, .0, p * .5, w * .96, .046, p * .2, 'metal'); b(0, .045, 0, w * .66, .05, p * .5, 'rubber')
  k.at(0, -.03, 0, () => k.loft([{ y: -.075, p: rect(.025, p * .16) }, { y: .01, p: rect(.055, p * .42) }], { m: 'metal', top: false }))
}
/**
 * The running gear of both tractors, with the true numbers of each: the driving wheel in front, six road wheels that overlap (three behind, three before them) and a tail wheel, one track a side. It stands on y = 0; z moves it, 0 = the front axle.
 * o: { half, w, pitch, y and r of the road wheels, inner, outer: their z, drive, tail: [z, y, r], look: { outer, inner, tail, drive } }
 */
export function overlapped(rig, o, z = 0) {
  const row = (at, look) => ({ at: toUnits(at.map(v => v + z)), y: o.y * M, r: o.r * M, look: L(look) })
  return gear(rig, {
    half: o.half * M, w: o.w * M, pitch: o.pitch * M, in: o.in * M, sag: .014, link: (k, w, p) => real(k, () => needleLink(k, w / M, p / M)), rest: toUnits([...o.inner, ...o.outer].map(v => v + z)),
    road: [row(o.inner, o.look.inner), row(o.outer, o.look.outer)], sprocket: { at: toUnits([o.drive[0] + z, o.drive[1]]), r: o.drive[2] * M, look: L(o.look.drive) }, idler: { at: toUnits([o.tail[0] + z, o.tail[1]]), r: o.tail[2] * M, look: L(o.look.tail) },
    still: k => lean(k, () => real(k, () => { for (const q of [...o.inner, ...o.outer]) { k.at(-o.w * .5 - .12, o.y, z + q, () => lx(k, [[.04, 0], [.04, o.w * .5 + .1]], { n: 6, m: 'frame' })); beam(k, [-o.w * .5 - .1, o.y + .14, z + q + .3], [-o.w * .5 - .1, o.y, z + q], .05, .09, { m: 'frame', b: 0 }) } for (const [q, y] of [o.drive, o.tail]) k.at(-o.w * .5 - .16, y, z + q, () => lx(k, [[.1, 0], [.08, .2]], { n: 10, m: 'frame' })) })),
  })
}
/** The numbers of the 8-ton tractor (Sd.Kfz. 7) for overlapped(). */
export const GEAR8 = { half: .925, w: .36, pitch: .2, in: .05, y: .45, r: .33, inner: [-2.265, -3.175, -4.085], outer: [-2.72, -3.63, -4.54], drive: [-1.52, .54, .33], tail: [-5.17, .5, .34], look: { outer: (k, r) => outer8(k, r, .15), inner: (k, r) => holed(k, r, .055, { n: 7 }), tail: (k, r) => holed(k, r, .075, { n: 7 }), drive: (k, r) => driver(k, r) } }

// ================================================================ the 8-ton tractor. z from its front axle
/** Its front wheel, 9.75-20: a deep rim, six broad spokes that end in feet at the rim, a round hub, a tread of blocks with long side bars. */
const spokes8 = (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'bar', rim: .6, n: 22 }); lx(k, [[0, -h * .6], [q, -h * .7]], { m: 'frame', n: 18 }); lx(k, [[q, h * .55], [q * 1.06, h * .8], [q * 1.0, h * .88], [q * .93, h * .8], [q * .9, h * .2], [q * .84, -h * .3]], { hi: [1], n: 20 }); lx(k, [[q * .86, -h * .28], [0, -h * .28]], { m: 'ink', n: 18 })
  k.one(() => ring(6, a => k.at(0, 0, 0, () => { panel(k, [[h * .42, q * .24, .07], [h * .2, q * .64, .034], [h * .12, q * .89, .058], [h * .12, q * .89, -.058], [h * .2, q * .64, -.034], [h * .42, q * .24, -.07]].map(([x, y, z]) => [x, y, z]), { out: [1, .2, 0], th: .05 }) }, [a, 0, 0]), PI / 6)); lx(k, [[q * .36, h * .1], [q * .34, h * .5], [q * .25, h * .62], [q * .24, h * .8], [0, h * .86]], { n: 12, hi: [3] }); studs6(k, 6, q * .8, h * .17, .016, PI / 6)
})
const W8 = z => .465 + (.06 - z) * .272, T8 = z => 1.642 + (.06 - z) * .078, F8 = (y, d = 0) => .296 - (y - .93) * .178 + d
/** A ring of points around the radiator, half as wide at its foot and its head, from y0 to y1, the corners r: it starts and ends in the middle below. */
const frameOf = (w0, w1, y0, y1, r, z, arch = 0) => { const P = rounded([[w0, y0], [w1, y1], [-w1, y1], [-w0, y0]], [r * .7, r, r, r * .7], 3); return [[0, y0], ...P, [0, y0]].map(([x, y]) => [x, y + (y > y1 - r * .6 ? (1 - (x / w1) ** 2) * arch : 0), typeof z === 'function' ? z(y) : z]) }
/** A fender along a line [[z, y]...] from front to back: round across, its outer edge rolled down. xi(z), xo(z): its inner and outer edge, drop(z): how far it falls to the body. */
function wing(k, line, xi, xo, drop) {
  husk(k, line.map(([z, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d, x0 = xi(z), x1 = xo(z), f = drop(z); return [...(drop.flat ? [[x0, 0]] : [[x0, f], [lerp(x0, x1, .3), f * .45], [lerp(x0, x1, .55), 0]]), [x1 - .1, .008], [x1 - .025, .05], [x1, .115]].map(([x, h]) => [x, y - ny * h, z - nz * h]) }), { mid: [.95, .4, line[Math.floor(line.length / 2)][0]], crease: .95 })
  plain(k, () => { begin(k, 'frame'); for (let i = 0; i + 1 < line.length; i += 1) { const P = [i, i + 1].map(j => { const a = line[Math.max(0, j - 1)], b = line[Math.min(line.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d, [z, y] = line[j]; return [[xi(z), drop(z) + .012], [xo(z) - .002, .1]].map(([x, h]) => [x, y - ny * h, z - nz * h]) }); k.quad(P[0][0], P[1][0], P[1][1], P[0][1], [0, -1, 0]); } })
}
/** A round headlamp on a short foot that looks to +Z, its middle at 0. */
const lampOf = (k, r, foot = .09) => { lz(k, [[0, -r], [r * .6, -r * .75], [r * .98, 0], [r * 1.06, r * .16], [r * 1.06, r * .28], [r * .9, r * .33]], { n: 14, hi: [3] }); lz(k, [[r * .9, r * .28], [0, r * .44]], { m: 'glass', n: 14 }); k.at(0, -r - foot / 2, 0, () => brick(k, .03, foot + .02, .03)) }
/** The 8-ton tractor from its bumper to the back of its open cab, without the rear fenders. no: its number. */
export function tractor8(k, { no = '640318' } = {}) {
  // the radiator: a flat leaning face with three openings of five flat bars, its edges rounded into the bonnet
  const at = (y, d = 0) => F8(y, d); husk(k, [frameOf(.322, .322, 1.005, 1.555, .035, y => at(y, -.05)), frameOf(.325, .325, 1.0, 1.56, .04, y => at(y)), frameOf(.37, .395, .95, 1.6, .07, y => at(y)), frameOf(.4, .432, .937, 1.63, .1, y => at(y, -.03)), frameOf(.418, .452, .932, 1.645, .12, y => at(y, -.085)), frameOf(.43, .465, .93, 1.65, .12, .06)], { mid: [0, 1.28, .1], crease: .9 }); const shell = k.piece
  panel(k, [[.33, 1.0], [.33, 1.56], [-.33, 1.56], [-.33, 1.0]].map(([x, y]) => [x, y, at(y, -.036)]), { out: [0, .17, 1], th: .01, m: 'ink', inner: null }); const bar = (x, w, d, h = .014) => beam(k, [x, 1.0, at(1.0, d)], [x, 1.558, at(1.558, d)], w, h, { up: [0, 0, 1], b: 0 })
  plain(k, () => k.one(() => { for (const c of [-.222, 0, .222]) for (let i = 0; i < 5; i++) bar(c + (i - 2) * .039, .019, -.03, .006) })); for (const x of [.111, -.111]) { bar(x, .034, .001); k.at(x, .965, at(.965, .004), () => box(k, .05, .06, .012, { b: .003 })) }
  put(k, [0, 1.603, at(1.603)], [0, .17, 1], () => k.plate(rounded([[-.15, -.019], [.15, -.019], [.15, .019], [-.15, .019]], .004, 1), .01, { b: .003 })); k.at(0, 1.655, .12, () => k.lathe([[.05, 0], [.05, .014], [.066, .018], [.066, .038], [.05, .05], [0, .052]], { n: 14, hi: [3] }))
  // the bonnet with its hinges, and the cowl that widens to the cab
  const S = (z, g = 0, w = W8(z)) => { const y = T8(z) + g, h = [[w + g, .98], [w + g, 1.2], [w + g, y - .13], [w + g - .018, y - .065], [w + g - .065, y - .02], [w + g - .14, y], [w * .4, y + .012], [0, y + .016]]; return [...h, ...h.slice(0, -1).reverse().map(([x, q]) => [-x, q])].map(([x, q]) => [x, q, z]) }
  husk(k, [.06, -.3, -.62, -.94].map(z => S(z)), { mid: [0, 1.2], crease: .9 }); husk(k, [[-.935, .012, W8(-.935)], [-1.0, .016, .765], [-1.12, .018, .82], [-1.28, .02, .9], [-1.34, .022, .93]].map(([z, g, w]) => S(z, g, w)), { mid: [0, 1.2], crease: .9, th: .014, inner: 'frame' })
  seam(k, [0, T8(.05) + .018, .05], [0, T8(-.93) + .018, -.93], [0, 1, 0], .012)
  k.mirror(s => {
    const side = (z, y, d = 0) => [W8(z) + d, y, z], n = [1, 0, .272]; seam(k, side(.05, T8(.05) - .16), side(-.93, T8(-.93) - .16), n, .011); seam(k, side(.05, 1.06), side(-.93, 1.06), n, .011)
    // nineteen pressed louvres, two latches, a handle
    k.one(() => { for (let i = 0; i < 19; i++) { const z = -.02 - i * .0455; put(k, side(z, 1.285, -.002), n, () => k.loft([{ y: 0, p: [[-.016, -.165], [.016, -.165], [.016, .165], [-.016, .165]] }, { y: .024, p: [[-.006, -.145], [.006, -.145], [.006, .15], [-.006, .15]] }], { low: false }), [0, 1, 0]) } }); for (const z of [.0, -.86]) put(k, side(z, 1.085, .002), n, () => { box(k, .02, .024, .04, { b: .004 }); k.at(0, .018, .03, () => box(k, .014, .012, .07, { m: 'metal', b: .003 })) }, [0, 1, 0]); put(k, side(-.455, 1.1, .0), n, () => pipe(k, [[-.05, 0, 0], [-.05, .03, 0], [.05, .03, 0], [.05, 0, 0]], .008))
    // the front fender, the plate between the fenders with its step
    const P = [[.585, .74], [.562, .8], [.54, .87], [.49, .97], [.41, 1.075], [.3, 1.16], [.15, 1.228], [0, 1.25], [-.15, 1.236], [-.3, 1.182], [-.44, 1.09], [-.56, .96], [-.66, .8], [-.75, .62], [-.815, .49]]; wing(k, P, z => (z > .45 ? .785 : z > .36 ? .72 : z > .2 ? .58 : z > -.3 ? W8(z) - .012 : lerp(W8(-.3), .8, Math.min(1, (-.3 - z) / .2)) - .012), () => 1.17, z => (z > .2 ? .2 - (z - .2) * .28 : z > -.3 ? .2 : .1 - Math.min(.07, (-.3 - z) * .3)))
    panel(k, [[.83, 1.1, -.4], [.86, 1.1, -1.3], [.95, .49, -1.0], [.95, .49, -.8]], { out: [1, 0, 0], th: .012, inner: 'frame' }); put(k, [.872, .93, -.72], [1, .13, 0], () => k.plate([[-.05, 0], [0, -.05], [.05, 0], [0, .05]], .008, { b: .002 })); k.at(.98, .475, -.9, () => box(k, .38, .024, .2, { b: .005 })); k.one(() => { for (let i = 0; i < 3; i++) k.at(1.0, .489, -.84 - i * .055, () => brick(k, .3, .006, .012, { m: 'frame' })) })
    panel(k, [[.79, .9, .455], [.72, .945, .4], [.58, .99, .3], [.46, 1.03, .15], [.42, .935, .2], [.42, .9, .42]], { out: [0, 1, .2], th: .01, inner: 'frame' })
    // lamp, width rod, the small lamp on the cowl
    k.at(.63, 1.085, .36, () => lampOf(k, .1)); k.at(1.06, 1.17, .17, () => widthRod(k, .36)); put(k, [.8, 1.56, -1.07], [1, 0, .45], () => { k.lathe([[.045, -.01], [.05, .055], [.042, .068]], { n: 12, hi: [1] }); k.lathe([[.042, .066], [0, .076]], { n: 12, m: 'glass' }) })
    for (const [x, y, z] of [[1.0, .98, .497], [.86, .98, .497]]) put(k, [x, y, z], [0, .5, 1], () => k.lathe([[.02, -.01], [.018, .008], [0, .012]], { n: 8 }))
  })
  // the bumper: a plate across below the radiator, a shelf behind it, two number plates, two stops, the jaw with its pin on a chain
  panel(k, [[.8, .73, .49], [.8, .88, .485], [-.8, .88, .485], [-.8, .73, .49]], { out: [0, 0, 1], th: .016, inner: 'frame' }); panel(k, [[.8, .88, .485], [.78, .93, .25], [-.78, .93, .25], [-.8, .88, .485]], { out: [0, 1, .1], th: .012, inner: 'frame' })
  for (const x of [.5, -.5]) put(k, [x, .805, .494], [0, 0, 1], () => plateWH(k, no, { w: .5, h: .105 })); for (const x of [.19, -.19]) k.at(x, .795, .49, () => lz(k, [[.03, 0], [.03, .02], [.022, .025], [.022, .075], [0, .08]], { n: 10 }))
  k.at(0, .8, .49, () => { box(k, .22, .13, .02, { b: .004 }); for (const y of [.045, -.05]) k.at(0, y, .07, () => k.plate([[-.1, -.07], [.1, -.07], [.07, .05], [.03, .075], [-.03, .075], [-.07, .05]], .016, { b: .003 })); k.at(0, 0, .075, () => k.lathe([[0, -.08], [.02, -.075], [.02, .07], [.03, .075], [.03, .09], [0, .095]], { n: 10 })); pipe(k, [[0, .09, .075], [.0, .12, .06], [.06, .125, .07], [.085, .05, .09], [.07, -.08, .1], [.02, -.13, .09]], .006, 'metal', 4) })
  // night lamp on the left fender; the shovel on the right between fender and bonnet; the search lamp at the left post of the cab
  kit(k, [.97, 1.12, .33], [0, 1, 0], () => notek(k), undefined, .85); pipe(k, [[-.86, 1.12, -.86], [-.79, 1.3, -.1]], .017, 'trim', 7); k.at(-.77, 1.335, .07, () => k.plate(rounded([[-.09, -.15], [.09, -.15], [.06, .14], [-.06, .14]], [.04, .04, .05, .05], 2), .014, { m: 'frame', b: .003 }), [-.2, 0, .5])
  pipe(k, [[.93, 1.72, -1.36], [.95, 1.9, -1.33]], .014, 'main', 6); k.at(.95, 1.96, -1.33, () => { lz(k, [[0, -.07], [.05, -.06], [.075, 0], [.08, .05], [.07, .056]], { n: 16, hi: [3] }); lz(k, [[.072, .05], [0, .058]], { n: 14, m: 'glass' }) })

  // the open cab: side walls with a deep cut to climb in, an upright slot with a grip behind it, a back wall
  const x = .935, cut = [[-1.33, 1.78], [-1.37, 1.775], [-1.39, 1.42], [-1.425, 1.335], [-1.51, 1.295], [-1.83, 1.295], [-1.915, 1.335], [-1.95, 1.42], [-1.95, 1.7], [-1.995, 1.745], [-2.49, 1.745], [-2.49, 1.12], [-1.33, 1.12]]
  k.mirror(() => { panel(k, cut.map(([z, y]) => [x, y, z]), { out: [1, 0, 0], th: .02, inner: 'frame', hi: [2, 5, 9] }); pipe(k, cut.slice(1, 11).map(([z, y]) => [x - .004, y, z]), .013, 'main', 4); put(k, [x + .001, 1.5, -2.33], [1, 0, 0], () => { k.plate(rounded([[-.16, -.04], [.16, -.04], [.16, .04], [-.16, .04]], .012, 1).map(([a, b]) => [b, a]), .006, { b: .002 }); k.at(0, .008, 0, () => brick(k, .035, .003, .26, { m: 'ink' })) }, [0, 1, 0]); put(k, [x + .002, 1.66, -2.06], [1, 0, 0], () => brick(k, .07, .006, .09, { m: 'ink' }), [0, 1, 0]); dots(k, [x, 1.16, -1.42], [x, 1.16, -2.45], 9, [1, 0, 0], .011); dots(k, [x, 1.7, -2.05], [x, 1.7, -2.45], 4, [1, 0, 0], .011) })
  panel(k, [[x, 1.12, -2.49], [x, 1.745, -2.49], [-x, 1.745, -2.49], [-x, 1.12, -2.49]], { out: [0, 0, -1], th: .02 }); pipe(k, [[x, 1.745, -2.49], [-x, 1.745, -2.49]], .013, 'main', 6)
  plain(k, () => {
    panel(k, [[.92, .96, -1.3], [.92, .96, -2.47], [-.92, .96, -2.47], [-.92, .96, -1.3]], { out: [0, 1, 0], m: 'frame', th: .012 }); panel(k, [[.88, .96, -1.2], [.88, 1.72, -1.2], [-.88, 1.72, -1.2], [-.88, .96, -1.2]], { out: [0, 0, -1], m: 'frame', th: .012 }); k.at(0, 1.66, -1.33, () => dashboard(k, 1.7, .15, { dials: 5, at: .42, m: 'panel' })); k.at(.45, 1.66, -1.52, () => steeringWheel(k, .22, { tilt: .9, column: .6 })); for (const [a, b] of [[.08, -1.5], [-.02, -1.45], [.16, -1.56]]) { pipe(k, [[a, .96, b], [a, 1.25, b - .03], [a, 1.47, b - .09]], .011, 'metal', 5); k.at(a, 1.48, b - .09, () => brick(k, .035, .035, .035, { m: 'ink' })) }
    k.at(0, 1.14, -1.86, () => brick(k, 1.78, .34, .46, { m: 'trim' })); for (const a of [.45, -.45]) { k.at(a, 1.355, -1.87, () => box(k, .84, .11, .5, { m: 'frame', b: .035 })); k.at(a, 1.68, -2.14, () => box(k, .84, .52, .12, { m: 'frame', b: .035 }), [.16, 0, 0]) }
  })
  k.at(0, 1.66, -2.21, () => box(k, 1.72, .56, .035, { b: .01 }), [.16, 0, 0])
  // the folded top: two bows of tube that lie back over the wall, and the canvas rolled up between them
  for (const [y, z, h] of [[1.95, -2.86, .2], [2.05, -2.72, .28]]) pipe(k, [[.9, 1.72, -2.16], [.9, y, z], [.84, y + .03, z - .05], [-.84, y + .03, z - .05], [-.9, y, z], [-.9, 1.72, -2.16]], .015, 'main', 4); k.at(0, 1.86, -2.62, () => { lx(k, [[0, -.84], [.07, -.84], [.1, -.78], [.088, -.35], [.104, 0], [.088, .4], [.1, .78], [.07, .84], [0, .84]], { m: 'metal', n: 9, soft: true }); k.one(() => { for (const q of [-.55, 0, .55]) lx(k, [[.1, q - .02], [.112, q - .02], [.112, q + .02], [.1, q + .02]], { m: 'frame', n: 9 }) }) })
  // the screen lies folded on the bonnet, on two rests
  k.at(0, 1.835, -.69, () => { for (const a of [.84, -.84]) k.at(a, 0, 0, () => box(k, .05, .035, .74, { b: .008 })); for (const z of [.35, -.35]) k.at(0, 0, z, () => box(k, 1.72, .035, .05, { b: .008 })); k.at(0, 0, 0, () => box(k, .05, .034, .7, { b: .008 })); for (const a of [.42, -.42]) { k.at(a, 0, 0, () => brick(k, .8, .014, .66, { m: 'glass' })); beam(k, [a - .05, .025, .3], [a + .12, .025, .02], .012, .012, { m: 'ink', b: 0 }) } for (const a of [.5, -.5]) k.at(a, -.06, .25, () => box(k, .05, .11, .05, { m: 'frame', b: .01 })) }, [.05, 0, 0]); for (const a of [.86, -.86]) k.at(a, 1.8, -1.06, () => lx(k, [[0, -.05], [.03, -.045], [.03, .045], [0, .05]], { n: 10 }))
  return { shell }
}
/** What carries the 8-ton tractor: front wheels, axle and spring, the frame to the back. z: where its front axle lies. */
export function under8(rig, z) {
  overlapped(rig, GEAR8, z); roll(rig, [[1.0, z, .47, .26]], spokes8)
  rig.add('drive', null, k => lean(k, () => real(k, () => k.at(0, 0, z, () => {
    k.at(0, .47, 0, () => lx(k, [[0, -.9], [.05, -.88], [.05, .88], [0, .9]], { m: 'frame', n: 10 })); k.at(0, .6, .08, () => k.at(0, 0, 0, () => leafSpring(k, 1.3, { arch: .1, n: 4, w: .08 }), [0, PI / 2, 0])); for (const s of [1, -1]) { beam(k, [s * .78, .45, -.05], [s * .25, .55, -1.1], .05, .06, { m: 'frame' }); k.at(s * .66, .53, .08, () => box(k, .07, .12, .1, { m: 'frame', b: .01 })) } pipe(k, [[.82, .52, .16], [-.82, .52, .16]], .018, 'frame', 6)
    chassis(k, .45, -6.1, .4, .74, { h: .2, cross: [.3, -1.0, -3.0, -5.0, -6.05] }); k.at(0, .7, -.45, () => box(k, .6, .5, 1.1, { m: 'frame', b: .04 })); k.at(0, .72, -3.3, () => box(k, 1.1, .3, 4.3, { m: 'frame', b: .03 })); k.at(0, .54, -1.52, () => lx(k, [[.14, -.6], [.14, .6]], { m: 'frame', n: 12 }))
  }))))
}
/** The long rear fenders of the 8-ton tractor: an arch over the driving wheel, flat to the back, and a flap. */
function rear8(k) {
  const P = [[-.985, .485], [-1.06, .72], [-1.16, .91], [-1.28, 1.04], [-1.42, 1.11], [-1.56, 1.13], [-5.2, 1.13], [-5.37, 1.1], [-5.54, 1.02], [-5.69, .89], [-5.81, .72]]
  const flat = Object.assign(() => 0, { flat: true }); k.mirror(() => { wing(k, P, () => .72, () => 1.17, flat); panel(k, [[.76, .73, -5.8], [1.165, .73, -5.8], [1.165, .24, -6.02], [.76, .24, -6.02]], { out: [0, .4, -1], th: .012, inner: 'frame' }) })
}

// ================================================================ the four-barrelled gun on it
const S8 = 2.9, DECK = 1.24
/** A wall of the gun's deck, folded out flat: a frame of steel around a sheet with rows of long slots. It lies on y = 0 from x = 0 to w, l long along Z. */
function slotted(k, w, l, rows = 5) {
  for (const x of [.02, w - .02]) k.at(x, 0, 0, () => brick(k, .04, .036, l)); const n = Math.round(l / .9); for (let i = 0; i <= n; i++) k.at(w / 2, 0, (i / n - .5) * (l - .04), () => brick(k, w - .04, .034, .04))
  k.at(w / 2, 0, 0, () => brick(k, w - .04, .012, l - .02)); const q = Math.round((l - .1) / .165); k.one(() => { begin(k, 'ink'); for (let j = 0; j < rows; j++) for (let i = 0; i < q; i++) { const x = .04 + (j + .5) * (w - .08) / rows, z = ((i + .5) / q - .5) * (l - .1), a = (w - .08) / rows * .27, b = (l - .1) / q / 2 - .014, y = .0075; k.quad([x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], [0, 1, 0]) } })
}
/** Its deck: the floor of tread plate, the walls folded flat, the lockers below the tail, the foot of the gun, boxes of rounds. */
function flakDeck(k, no) {
  const y = DECK, c = -4.37; k.at(0, y - .03, c, () => brick(k, 2.2, .06, 3.76)); k.mirror(() => { k.at(1.085, y - .055, c, () => brick(k, .05, .11, 3.76)); k.at(1.11, y - .012, c, () => plain(k, () => slotted(k, .54, 3.66))); for (const z of [-2.8, -3.85, -4.9, -5.95]) { beam(k, [1.05, y - .1, z], [1.6, y - .034, z], .04, .022, { m: 'frame', b: 0 }); k.at(1.11, y - .012, z + .3, () => brick(k, .045, .045, .1, { m: 'frame' })) } }); for (const z of [-2.7, -3.6, -4.5, -5.4]) k.at(0, 1.1, z, () => brick(k, 2.0, .1, .07, { m: 'frame' }))
  k.at(0, y - .012, -6.27, () => plain(k, () => k.at(0, 0, 0, () => slotted(k, .54, 2.1), [0, PI / 2, 0])))
  // the lockers across the tail: three lids with their catches, sides that run in below
  k.mirror(() => panel(k, [[1.02, y - .06, -5.4], [1.02, y - .06, -6.25], [1.02, .89, -6.25], [1.02, .89, -5.85]], { out: [1, 0, 0], th: .016 })); panel(k, [[1.02, y - .06, -6.25], [1.02, .89, -6.25], [-1.02, .89, -6.25], [-1.02, y - .06, -6.25]], { out: [0, 0, -1], th: .016 }); panel(k, [[1.02, .89, -6.25], [1.02, .89, -5.85], [-1.02, .89, -5.85], [-1.02, .89, -6.25]], { out: [0, -1, 0], th: .012 }); for (const x of [.68, 0, -.68]) k.at(x, 1.03, -6.258, () => { box(k, .6, .22, .012, { b: .004 }); for (const s of [1, -1]) k.at(s * .18, -.07, -.012, () => box(k, .05, .05, .014, { m: 'metal', b: .003 })); k.at(0, .1, -.01, () => lx(k, [[.012, -.28], [.012, .28]], { n: 6 })) })
  // the tail: coupling, plate, lamps, and the ladder that hangs from the flap
  k.at(0, .74, -6.1, () => { box(k, .5, .2, .06, { m: 'frame', b: .01 }); lz(k, [[0, -.3], [.05, -.3], [.07, -.22], [.05, -.1], [.1, -.06], [.1, 0], [0, 0]], { m: 'frame', n: 12 }); k.at(0, 0, -.24, () => k.lathe([[0, -.12], [.018, -.11], [.018, .11], [.03, .115], [0, .14]], { n: 8, m: 'metal' })) }); put(k, [.74, .78, -6.2], [0, 0, -1], () => plateWH(k, no, { w: .32, h: .2, two: true })); beam(k, [.74, .9, -6.18], [.74, .7, -6.19], .3, .012, { m: 'frame' }); k.at(.42, .82, -6.21, () => { box(k, .18, .08, .05, { m: 'frame', b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .038, -.008, -.027, () => brick(k, .025, .032, .006, { m: 'glass' })) }) }); k.at(-.74, .82, -6.2, () => { lz(k, [[0, .03], [.045, .025], [.05, -.03], [.042, -.038]].reverse(), { n: 12 }); lz(k, [[.042, -.032], [0, -.038]].reverse(), { n: 12, m: 'trim' }) })
  k.at(.72, y - .03, -6.78, () => { for (const x of [.17, -.17]) pipe(k, [[x, .0, 0], [x, -.06, -.02], [x, -.72, -.24]], .013, 'main', 6); for (let i = 0; i < 3; i++) k.at(0, -.2 - i * .22, -.066 - i * .0745, () => box(k, .34, .018, .05, { b: .004 })) })
  // the foot of the gun: a raised plate with round corners, a ring of twelve clamps
  k.at(0, y, -4, () => { k.plate(rounded([[-.86, -.78], [.86, -.78], [.86, .78], [-.86, .78]], .45, 4), .028, { b: 0 }); k.lathe([[.74, .028], [.7, .05], [.62, .055], [.6, .14]], { n: 24, hi: [1] }); k.one(() => ring(12, a => k.at(Math.sin(a) * .7, .06, Math.cos(a) * .7, () => brick(k, .06, .04, .09, { m: 'metal' }), [0, a, 0]))) })
  k.at(0, y + .004, -2.68, () => k.plate([[-.5, -.11], [.5, -.11], [.5, .11], [-.5, .11]], .008, { m: 'frame', b: 0 }))
  // boxes of rounds along the edges, as in the photographs from Africa
  for (const [a, z, t] of [[.9, -5.3, 1], [.9, -5.85, 0], [-.9, -5.4, 0], [-.9, -5.95, 1], [.86, -2.85, 0]]) k.at(a, y, z, () => { k.at(0, .11, 0, () => brick(k, .3, .23, .48, { m: t ? 'main' : 'panel', low: false })); k.at(0, .24, 0, () => { box(k, .32, .03, .5, { m: t ? 'main' : 'panel', b: .004 }); k.at(0, .02, 0, () => brick(k, .03, .02, .14, { m: 'metal' })) }); k.at(.153, .12, 0, () => brick(k, .012, .06, .05, { m: 'metal' })) })
}
/** The plate in the middle of the shield that the gun has on a vehicle, between the two big ones, with its two small flaps. */
function middleShield(k) { const P = (x, y) => [x, y, .955 - Math.max(0, y - .3) * .1]; panel(k, [P(.215, .12), P(.235, .8), P(-.235, .8), P(-.215, .12)], { out: [0, .1, 1], th: .012, hi: [1] }); for (const y of [.2, .46, .74]) dots(k, [-.19, y, P(0, y)[2]], [.19, y, P(0, y)[2]], 3, [0, .1, 1], .013); for (const s of [1, -1]) beam(k, [s * .2, .36, .93], [s * .2, .36, .74], .03, .04) }

// Sd.Kfz. 7/1 of 1940-42 (Krauss-Maffei, KM m 11), the 8-ton half-track with the four-barrelled 2 cm gun: a wide flat deck behind an open cab, its slotted walls folded out flat to fire, a leaning radiator of three openings, six-spoked front wheels, and six overlapping wheels with triangular holes between a dished driving wheel and a tail wheel.
models['de-sdkfz-7-1-flakvierling'] = {
  family: 'de-sdkfz-7', real: true, paint: DE, paints: { dak: { main: '#cdb384', panel: '#b39a68' } },
  build(rig, u) {
    const dak = u.army === 'dak', camo = dak ? [patches({ size: 1.5, cover: .26, seed: 8, long: 1.5 })] : [patches({ size: 1.5, cover: .34, seed: 15, long: 1.3 }), patches({ size: 1.35, cover: .27, seed: 33, long: 1.25, m: 'trim' })], up = .72, y = DECK + .14, no = '640318'
    under8(rig, S8); rig.add('body', null, k => spray(k, camo, () => real(k, () => k.at(0, 0, S8, () => { tractor8(k, { no }); rear8(k); flakDeck(k, no) }))))
    const tur = rig.node(null, toUnits([0, y, S8 - 4])); rig.add('turret', tur, k => spray(k, camo, () => real(k, () => { quadMount(k, { up }); middleShield(k) })))
    let at; const g = rig.add('main', rig.node(tur, toUnits([0, QUAD, 0]), [-up, 0, 0]), k => spray(k, [], () => real(k, () => { at = quadGuns(k) }))); rig.main = { ...g, mouth: at.map(toUnits) }
    return { tur }
  },
}

// ================================================================ the 18-ton tractor. z from its front axle
/** The outer road wheel of the 18-ton tractor: eight round holes, eight ribs, a collar with eight bolts around a domed cap. */
const outer18 = (k, r, x = .18) => {
  const d = x - .022, c = Array.from({ length: 8 }, (_, i) => [Math.sin(i / 4 * PI) * r * .112, r * .57 + Math.cos(i / 4 * PI) * r * .112]); pressed(k, r, x, .09, { deep: .022, n: 22 }); k.one(() => ring(8, a => onFace(k, d + .002, a, c)))
  k.one(() => ring(8, a => k.at(d, 0, 0, () => k.at(0, r * .56, 0, () => k.loft([{ y: -r * .26, p: rect(.036, .05) }, { y: r * .26, p: rect(.02, .022) }], { low: false })), [a, 0, 0]), PI / 8)); studs6(k, 8, r * .205, x + .003, .0165); lx(k, [[r * .155, x + .004], [r * .13, x + .04], [r * .08, x + .065], [0, x + .07]], { n: 10 })
}
/** The numbers of the 18-ton tractor (Sd.Kfz. 9) for overlapped(). */
export const GEAR18 = { half: 1.045, w: .44, pitch: .26, in: .065, y: .585, r: .44, inner: [-2.757, -3.87, -4.96], outer: [-3.31, -4.42, -5.51], drive: [-1.77, .71, .46], tail: [-6.31, .7, .43], look: { outer: (k, r) => outer18(k, r), inner: (k, r) => holed(k, r, .06, { hole: .112, at: .57, slots: false }), tail: (k, r) => holed(k, r, .1, { hole: .112, at: .57, slots: false }), drive: (k, r) => driver(k, r, { w: .44, disc: DISC18, worn: [1, 4], pads: 12, bolts: 6 }) } }
/** Its front wheel, 12.75-20: a broad tyre, a flat ring with six bolts and a slot for the valve, and deep in its opening six spokes that taper from a round cap. */
const split18 = (k, r, w) => lean(k, () => {
  const h = w / 2, q = r * .5; tire(k, r, w, { tread: 'block', rim: .5, n: 20 }); lx(k, [[0, -h * .6], [q, -h * .7]], { m: 'frame', n: 16 }); lx(k, [[q, h * .5], [q * 1.04, h * .8], [q * .96, h * .86], [q * .9, h * .62], [q * .68, h * .62], [q * .65, h * .3], [q * .65, -h * .1]], { hi: [1, 3], n: 22 }); lx(k, [[q * .68, -h * .1], [0, -h * .1]], { m: 'ink', n: 14 }); studs6(k, 6, q * .79, h * .61, .017); onFace(k, h * .625, .52, [[-.05, q * .745], [.05, q * .745], [.062, q * .785], [.05, q * .825], [-.05, q * .825], [-.062, q * .785]])
  k.one(() => ring(6, a => k.at(h * .1, 0, 0, () => k.at(0, q * .18, 0, () => k.loft([{ y: 0, p: rect(.07, .11) }, { y: q * .24, p: rect(.05, .055) }, { y: q * .48, p: rect(.04, .05) }], { low: false, top: false })), [a, 0, 0]), .3)); lx(k, [[q * .24, 0], [q * .22, h * .45], [q * .15, h * .52], [0, h * .53]], { n: 12, hi: [1] })
})
const W18 = z => .55 + (.1 - z) * .2, T18 = z => 1.99 + (.1 - z) * .075, F18 = (y, d = 0) => .41 - (y - 1.05) * .15 + d
/** The 18-ton tractor from its nose to the back of its double cab, with the fenders of its whole length. no: its number; roof: the canvas over the cab. */
export function tractor18(k, { no = '214507', roof = true } = {}) {
  // the radiator: three tall openings of seven bars each
  const at = F18; husk(k, [frameOf(.425, .43, 1.1, 1.93, .03, y => at(y, -.05)), frameOf(.43, .435, 1.095, 1.935, .035, y => at(y)), frameOf(.47, .485, 1.04, 1.97, .06, y => at(y)), frameOf(.5, .518, 1.03, 1.992, .09, y => at(y, -.03)), frameOf(.52, .54, 1.03, 2.0, .11, y => at(y, -.09)), frameOf(.535, .55, 1.03, 2.005, .11, .1)], { mid: [0, 1.5, .15], crease: .9 })
  panel(k, [[.435, 1.09], [.435, 1.94], [-.435, 1.94], [-.435, 1.09]].map(([x, y]) => [x, y, at(y, -.036)]), { out: [0, .15, 1], th: .01, m: 'ink', inner: null }); const bar = (x, w, d, h = .014) => beam(k, [x, 1.095, at(1.095, d)], [x, 1.935, at(1.935, d)], w, h, { up: [0, 0, 1], b: 0 })
  plain(k, () => k.one(() => { for (const c of [-.292, 0, .292]) for (let i = 0; i < 7; i++) bar(c + (i - 3) * .0365, .018, -.03, .006) })); for (const x of [.146, -.146]) bar(x, .034, .001); k.at(0, 2.02, .12, () => k.lathe([[.06, 0], [.06, .014], [.08, .02], [.08, .045], [.06, .058], [0, .06]], { n: 14, hi: [3] }))
  // the bonnet, and the cowl that widens to the cab
  const S = (z, g = 0, w = W18(z)) => { const y = T18(z) + g, h = [[w + g, 1.16], [w + g, 1.5], [w + g, y - .15], [w + g - .02, y - .075], [w + g - .075, y - .022], [w + g - .16, y], [w * .4, y + .014], [0, y + .02]]; return [...h, ...h.slice(0, -1).reverse().map(([x, q]) => [-x, q])].map(([x, q]) => [x, q, z]) }
  husk(k, [.1, -.4, -.9, -1.36].map(z => S(z)), { mid: [0, 1.5], crease: .9 }); husk(k, [[-1.355, .014, W18(-1.355)], [-1.42, .018, .865], [-1.5, .02, .94], [-1.57, .02, 1.01]].map(([z, g, w]) => S(z, g, w)), { mid: [0, 1.5], crease: .9, th: .014, inner: 'frame' }); seam(k, [0, T18(.08) + .024, .08], [0, T18(-1.34) + .024, -1.34], [0, 1, 0], .013)
  k.mirror(s => {
    const side = (z, y, d = 0) => [W18(z) + d, y, z], n = [1, 0, .2]; seam(k, side(.09, 1.915), side(-1.35, 1.93), n, .012); seam(k, side(.09, 1.43), side(-1.35, 1.43), n, .012)
    // eight pressed scoops below the upper joint, narrow above, open to the back; a latch lies before and behind them
    k.one(() => { for (let i = 0; i < 8; i++) { const z = -.09 - i * .15, a = side(z + .022, 1.585, .002), b = side(z - .025, 1.575, .045), c = side(z + .018, 1.8, .002), d = side(z - .025, 1.575, .002), e = side(z - .025, 1.8, .004); begin(k, 'main'); k.tri(a, b, c, [1, 0, .9]); k.tri(a, d, b, [0, -1, 0]); begin(k, 'ink'); k.tri(b, d, e, [.2, 0, -1]); begin(k, 'main'); k.tri(c, b, e, [1, .2, 0]) } }); for (const z of [.0, -1.25]) put(k, side(z, 1.575, .002), n, () => { box(k, .045, .02, .035, { b: .005 }); k.at(.01, .018, 0, () => brick(k, .1, .014, .014, { m: 'metal' })) }, [0, 1, 0])
    // one long fender: over the front wheel, down in a deep curve, over the driving wheel and flat to the tail; below the curve a plate with a foot and an arched opening to step in
    const P = [[.76, .8], [.725, 1.0], [.63, 1.22], [.48, 1.37], [.29, 1.455], [.08, 1.48], [-.12, 1.452], [-.32, 1.375], [-.5, 1.27], [-.68, 1.182], [-.85, 1.147], [-1.0, 1.152], [-1.14, 1.205], [-1.28, 1.31], [-1.43, 1.41], [-1.62, 1.46], [-3.6, 1.46]]; wing(k, P, z => (z > .3 ? .74 : z > .1 ? .6 : z > -1.36 ? W18(z) - .012 : lerp(.84, .98, Math.min(1, (-1.36 - z) / .2))), () => 1.3, z => (z > .1 ? .1 : z > -1.0 ? .16 : Math.max(0, .16 - (-1.0 - z) * .3)))
    const web = panel(k, [[-.46, 1.165], [-.55, 1.125], [-.7, 1.06], [-.85, 1.031], [-.985, 1.034], [-1.1, 1.08], [-1.215, 1.165], [-1.215, 1.0], [-1.2, .8], [-1.165, .66], [-1.1, .59], [-.8, .59], [-.735, .64], [-.66, .84], [-.56, 1.03]].map(([z, y]) => [1.3, y, z]), { out: [1, 0, 0], th: .014, inner: 'frame' }); panel(k, [[-.075, 0], ...Array.from({ length: 7 }, (_, i) => [-Math.cos(i / 6 * PI) * .075, .035 + Math.sin(i / 6 * PI) * .07]), [.075, 0]].map(([z, y]) => [1.304, .64 + y, -.95 + z]), { out: [1, 0, 0], th: .003, m: 'ink', inner: null }); k.at(1.2, .6, -.95, () => box(k, .2, .024, .32, { b: .005 })); for (const [y, w] of [[.985, .24], [.875, .17]]) k.at(1.303, y, -.93, () => brick(k, .014, .014, w)); for (const a of [[[-.62, .99], [-.72, .67]], [[-1.17, .99], [-1.14, .68]]]) dots(k, ...a.map(([z, y]) => [1.301, y, z]), 4, [1, 0, 0], .01)
    // round headlamps low beside the radiator, the small lamp on the cowl, width rods
    k.at(.63, 1.16, .42, () => lampOf(k, .115)); beam(k, [.45, 1.02, .36], [.74, 1.02, .36], .05, .04); k.at(1.12, 1.47, .06, () => widthRod(k, .42)); put(k, [.9, 1.93, -1.46], [1, 0, .9], () => { k.lathe([[.05, -.01], [.055, .06], [.046, .075]], { n: 12, hi: [1] }); k.lathe([[.046, .073], [0, .084]], { n: 12, m: 'glass' }) })
  })
  // below the radiator: a broad plate with the jaw and its chain, two stops, two number plates
  panel(k, [[.74, .8, .44], [.74, 1.04, .4], [-.74, 1.04, .4], [-.74, .8, .44]], { out: [0, .1, 1], th: .02, inner: 'frame' }); panel(k, [[.74, 1.04, .4], [.74, 1.06, .15], [-.74, 1.06, .15], [-.74, 1.04, .4]], { out: [0, 1, 0], th: .012, inner: 'frame' }); for (const x of [.2, -.2]) k.at(x, .93, .42, () => lz(k, [[.034, 0], [.034, .025], [.024, .03], [.024, .085], [0, .09]], { n: 10 }))
  k.at(0, .88, .43, () => { box(k, .26, .2, .03, { b: .005 }); for (const y of [.06, -.06]) k.at(0, y, .09, () => k.plate([[-.11, -.08], [.11, -.08], [.08, .06], [.03, .085], [-.03, .085], [-.08, .06]], .02, { b: .003 })); k.at(0, 0, .1, () => k.lathe([[0, -.1], [.024, -.095], [.024, .09], [.036, .095], [.036, .115], [0, .12]], { n: 10 })); pipe(k, [[0, .11, .1], [.07, .13, .1], [.1, .04, .11], [.07, -.14, .12]], .007, 'metal', 4) })
  for (const x of [1, -1]) put(k, [x * .49, .93, .43], [0, .15, 1], () => plateWH(k, no, { w: .46, h: .1 })); kit(k, [1.0, 1.3, .46], [0, 1, 0], () => notek(k), undefined, .9)

  // the double cab: two openings a side, between them a wall with a slot; two benches, the screen, the canvas
  const x = 1.03, cut = [[-1.55, 2.13], [-1.58, 2.12], [-1.6, 1.75], [-1.65, 1.61], [-1.76, 1.545], [-1.97, 1.545], [-2.07, 1.61], [-2.12, 1.74], [-2.12, 2.04], [-2.19, 2.12], [-2.66, 2.12], [-2.73, 2.04], [-2.73, 1.74], [-2.78, 1.61], [-2.88, 1.545], [-3.02, 1.545], [-3.12, 1.61], [-3.17, 1.74], [-3.17, 2.04], [-3.24, 2.12], [-3.56, 2.12], [-3.6, 2.08], [-3.6, 1.42], [-1.55, 1.42]]
  k.mirror(() => { panel(k, cut.map(([z, y]) => [x, y, z]), { out: [1, 0, 0], th: .022, inner: 'frame', hi: [9, 19] }); pipe(k, cut.slice(1, 22).map(([z, y]) => [x - .005, y, z]), .014, 'main', 4); put(k, [x + .001, 1.84, -2.55], [1, 0, 0], () => { k.plate([[-.042, -.24], [.042, -.24], [.042, .24], [-.042, .24]], .007, { b: 0 }); k.at(0, .006, 0, () => brick(k, .05, .006, .44, { m: 'ink' })); k.at(0, .008, 0, () => brick(k, .014, .008, .4, { m: 'metal' })) }, [0, 1, 0])
    // a grip to climb in by at the front post, at the wall between the openings and at the rear wall
    for (const [q, z] of [[.99, -1.525], [x, -2.2], [x, -3.24]]) pipe(k, [[q - .01, 1.76, z], [q + .034, 1.765, z], [q + .034, 2.045, z], [q - .01, 2.05, z]], .01, 'main', 5); dots(k, [x, 1.47, -1.65], [x, 1.47, -3.5], 11, [1, 0, 0], .012) }); panel(k, [[x, 1.42, -3.6], [x, 2.1, -3.6], [-x, 2.1, -3.6], [-x, 1.42, -3.6]], { out: [0, 0, -1], th: .02 })
  plain(k, () => {
    panel(k, [[1.0, 1.4, -1.5], [1.0, 1.4, -3.58], [-1.0, 1.4, -3.58], [-1.0, 1.4, -1.5]], { out: [0, 1, 0], m: 'frame', th: .012 }); panel(k, [[.97, 1.4, -1.47], [.97, 2.1, -1.47], [-.97, 2.1, -1.47], [-.97, 1.4, -1.47]], { out: [0, 0, -1], m: 'frame', th: .012 }); k.at(0, 2.03, -1.6, () => dashboard(k, 1.9, .16, { dials: 5, at: .5, m: 'panel' })); k.at(.52, 2.06, -1.82, () => steeringWheel(k, .25, { tilt: .8, column: .6 })); for (const [a, b] of [[.1, -1.75], [0, -1.7], [.2, -1.8]]) { pipe(k, [[a, 1.4, b], [a, 1.65, b - .03], [a, 1.87, b - .09]], .012, 'metal', 4); k.at(a, 1.88, b - .09, () => brick(k, .038, .038, .038, { m: 'ink' })) }
    for (const z of [-2.22, -3.26]) { k.at(0, 1.53, z, () => brick(k, 1.96, .25, .46, { m: 'trim' })); k.at(0, 1.71, z, () => box(k, 1.9, .12, .5, { m: 'frame', b: .035 })); k.at(0, 2.04, z - .28, () => box(k, 1.9, .5, .12, { m: 'frame', b: .035 }), [.12, 0, 0]) }
  })
  k.at(0, 2.13, -1.52, () => { const w = 1.9, h = .72; for (const s of [1, -1]) k.at(s * w / 2, h / 2, 0, () => brick(k, .05, h, .035)); for (const y of [.02, h]) k.at(0, y, 0, () => brick(k, w + .05, .05, .035)); k.at(0, h / 2, 0, () => brick(k, .05, h, .034)); k.clear(() => { for (const s of [1, -1]) k.at(s * w / 4, h / 2, 0, () => brick(k, w / 2 - .06, h - .06, .008, { m: 'glass' })) }, { cells: 0, full: .28 }); for (const s of [.3, -.62]) beam(k, [s, h - .03, .03], [s + .2, h * .5, .03], .012, .012, { m: 'ink', b: 0 }) }, [-.13, 0, 0])
  // the search lamp at the left post
  pipe(k, [[1.0, 2.14, -1.54], [1.08, 2.36, -1.5]], .015, 'main', 5); k.at(1.08, 2.42, -1.5, () => { lz(k, [[0, -.08], [.06, -.06], [.085, 0], [.09, .055], [.08, .062]], { n: 14, hi: [3] }); lz(k, [[.08, .056], [0, .064]], { n: 14, m: 'glass' }) }); return { roof: roof && roof18(k) }
}
/** The canvas over the double cab: from the top of the screen to a bow behind the second bench, hanging a little, its sides open, its back let down. */
function roof18(k) {
  const Z = [-1.62, -2.0, -2.35, -2.7, -3.05, -3.4, -3.62], Y = [2.86, 2.845, 2.885, 2.87, 2.905, 2.93, 2.925], H = [.09, .16, .1, .17, .11, .17, .2]
  husk(k, Z.map((z, i) => { const h = [[1.03, Y[i] - H[i]], [1.025, Y[i] - .05], [.97, Y[i] - .005], [.5, Y[i] + .012 - (i % 2 ? .02 : 0)], [0, Y[i] + .018 - (i % 2 ? .02 : 0)]]; return [...h, ...h.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]) }), { mid: [0, 2.5], m: 'metal', inner: 'frame', th: .012, crease: 1.0 })
  panel(k, [[1.03, 2.9, -3.625], [1.07, 1.98, -3.75], [.5, 1.94, -3.78], [0, 1.97, -3.76], [-.5, 1.94, -3.78], [-1.07, 1.98, -3.75], [-1.03, 2.9, -3.625]], { out: [0, .1, -1], m: 'metal', inner: 'frame', th: .012 }); k.mirror(() => { panel(k, [[1.032, 2.88, -3.38], [1.045, 2.3, -3.56], [1.072, 1.98, -3.75], [1.032, 2.9, -3.62]], { out: [1, 0, 0], m: 'metal', inner: 'frame', th: .01 }); for (const [a, b] of [[-3.5, -3.45], [-2.45, -2.4]]) pipe(k, [[.99, 2.1, a], [.99, 2.86, b]], .014, 'main', 5) }); seam(k, [-.9, 2.5, -3.685], [.9, 2.5, -3.685], [0, .1, -1], .012, 'frame')
}
/** What carries the 18-ton tractor. z: where its front axle lies. */
export function under18(rig, z) {
  overlapped(rig, GEAR18, z); roll(rig, [[1.06, z, .595, .33]], split18)
  rig.add('drive', null, k => lean(k, () => real(k, () => k.at(0, 0, z, () => {
    k.at(0, .595, 0, () => lx(k, [[0, -.94], [.06, -.92], [.06, .92], [0, .94]], { m: 'frame', n: 10 })); k.at(0, .74, .08, () => k.at(0, 0, 0, () => leafSpring(k, 1.4, { arch: .1, n: 4, w: .1 }), [0, PI / 2, 0])); for (const s of [1, -1]) beam(k, [s * .8, .57, -.05], [s * .3, .68, -1.2], .06, .07, { m: 'frame', b: 0 })
    chassis(k, .42, -6.9, .42, .92, { h: .26, cross: [.2, -1.2, -3.4, -5.6, -6.85] }); k.at(0, .9, -.6, () => brick(k, .75, .6, 1.4, { m: 'frame' })); k.at(0, .95, -3.9, () => brick(k, 1.3, .5, 5.2, { m: 'frame' })); k.at(0, .71, -1.77, () => lx(k, [[.17, -.7], [.17, .7]], { m: 'frame', n: 12 }))
  }))))
}

// ================================================================ the crane on it
/** The deck of the crane: a flat plate to the tail, fenders at its edges, the two cross beams that the legs slide out of, the tail with its coupling. */
function craneDeck(k, no) {
  const y = 1.43; k.at(0, y - .02, -5.3, () => brick(k, 2.3, .04, 3.4)); k.mirror(() => {
    const P = [[-3.6, 1.46], [-6.3, 1.445], [-6.55, 1.38], [-6.75, 1.25], [-6.91, 1.06], [-7.02, .85]]; wing(k, P, () => 1.0, () => 1.3, Object.assign(() => .01, { flat: true })); panel(k, [[.86, .86, -7.015], [1.29, .86, -7.015], [1.29, .44, -7.08], [.86, .44, -7.08]], { out: [0, .2, -1], th: .014, m: 'rubber' }); panel(k, [[1.0, 1.44, -6.3], [1.0, 1.25, -6.72], [1.0, .86, -7.0], [1.0, .9, -6.4], [1.0, 1.3, -6.0]], { out: [-1, 0, 0], th: .01, m: 'frame' })
    for (const z of [-4.2, -4.75, -5.3, -5.85]) k.at(1.302, 1.395, z, () => { brick(k, .012, .014, .09, { m: 'metal' }); k.at(0, -.02, 0, () => brick(k, .012, .04, .02, { m: 'metal' })) })
  })
  // the cross beams with their open square ends, each with the foot of a leg in it; a crank lies over the rear one
  for (const z of [-3.84, -5.96]) { k.at(0, y + .1, z, () => brick(k, 2.48, .2, .22)); k.mirror(() => k.at(1.245, y + .1, z, () => { k.at(0, 0, 0, () => brick(k, .03, .215, .24)); k.at(.016, 0, 0, () => brick(k, .006, .15, .15, { m: 'ink' })); k.at(.021, 0, 0, () => brick(k, .01, .03, .15, { m: 'metal' })) })) }
  pipe(k, [[1.08, y + .24, -5.5], [1.08, y + .22, -5.68], [1.1, y + .36, -5.8], [1.1, y + .37, -5.92], [1.12, y + .2, -5.99]], .016, 'metal', 5); 
  // over the tail: a wall across, a locker at each side with its lid, and between them planks, a coil of rope and shackles
  panel(k, [[1.16, y, -7.02], [1.16, y + .34, -7.0], [-1.16, y + .34, -7.0], [-1.16, y, -7.02]], { out: [0, 0, -1], th: .03, hi: [1] }); k.mirror(() => { k.at(.89, y + .16, -6.63, () => brick(k, .5, .32, .7)); k.at(.89, y + .33, -6.63, () => { box(k, .54, .03, .72, { b: .006 }); k.at(.0, .02, 0, () => brick(k, .03, .02, .2, { m: 'metal' })) }); for (const z of [-6.45, -6.82]) k.at(1.145, y + .26, z, () => brick(k, .014, .08, .05, { m: 'metal' })) })
  for (const [a, h] of [[-.18, .04], [.06, .04], [-.06, .1]]) k.at(a, y + h, -6.62, () => brick(k, .2, .06, .68, { m: 'trim' })); k.at(.44, y + .02, -6.72, () => { for (const [q, h] of [[.13, 0], [.115, .045], [.13, .09]]) k.lathe([[q - .02, h], [q, h - .018], [q + .02, h], [q, h + .018], [q - .02, h]], { n: 14, m: 'frame' }) })
  // behind the cab: a post, a rolled tarpaulin and blocks of wood on the front beam
  k.mirror(() => k.at(1.16, y + .28, -3.97, () => brick(k, .06, .54, .05))); k.at(0, y + .36, -3.86, () => lx(k, [[0, -1.0], [.1, -1.0], [.14, -.93], [.12, -.4], [.145, .1], [.125, .5], [.14, .93], [.1, 1.0], [0, 1.0]], { m: 'metal', n: 9, soft: true })); for (const q of [-.6, 0, .6]) k.at(0, y + .36, -3.86, () => lx(k, [[.13, q - .02], [.152, q - .02], [.152, q + .02], [.13, q + .02]], { m: 'frame', n: 9 }))
  // the tail: a tall plate with round openings, the coupling between two cheeks, the rollers of the winch rope, plate and lamps
  panel(k, [[.56, 1.41, -6.98], [.56, .86, -6.98], [.4, .7, -6.98], [-.4, .7, -6.98], [-.56, .86, -6.98], [-.56, 1.41, -6.98]], { out: [0, 0, -1], th: .03 }); k.at(0, 1.36, -7.0, () => box(k, 2.1, .1, .08, { b: .01 })); for (const [a, b, q] of [[-.4, 1.18, .06], [-.4, 1.0, .06], [-.14, 1.18, .06], [-.14, 1.02, .05]]) k.at(a, b, -6.982, () => lz(k, [[q, 0], [0, -.002]].reverse(), { n: 12, m: 'ink' }))
  k.at(0, .86, -7.0, () => { box(k, .36, .2, .06, { m: 'frame', b: .01 }); lz(k, [[0, -.34], [.06, -.34], [.085, -.25], [.06, -.12], [.12, -.07], [.12, 0], [0, 0]], { m: 'frame', n: 12 }); k.at(0, 0, -.27, () => k.lathe([[0, -.14], [.022, -.13], [.022, .13], [.036, .135], [0, .165]], { n: 8, m: 'metal' })) }); k.at(.3, 1.12, -7.03, () => { box(k, .34, .3, .05, { b: .01 }); for (const s of [1, -1]) k.at(s * .09, 0, -.05, () => k.lathe([[0, -.11], [.035, -.1], [.035, .1], [0, .11]], { n: 10, m: 'metal' })); for (const s of [1, -1]) k.at(0, s * .1, -.05, () => lx(k, [[0, -.1], [.028, -.1], [.028, .1], [0, .1]], { n: 8, m: 'metal' })) })
  put(k, [1.08, 1.16, -6.97], [0, .35, -1], () => plateWH(k, no, { w: .34, h: .2, two: true })); k.at(1.08, 1.34, -6.78, () => { box(k, .18, .08, .06, { m: 'frame', b: .008 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .038, -.008, -.032, () => brick(k, .025, .032, .006, { m: 'glass' })) }) }); k.at(-1.1, 1.3, -6.84, () => { lz(k, [[0, .04], [.05, .03], [.056, -.03], [.046, -.04]].reverse(), { n: 12 }); lz(k, [[.046, -.034], [0, -.04]].reverse(), { n: 12, m: 'trim' }) })
}
/** A grooved wheel for a rope, around X, its middle at 0. */
const sheave = (k, r, w = .05, m = 'metal') => { lx(k, [[0, -w / 2], [r, -w / 2], [r * .84, 0], [r, w / 2], [0, w / 2]], { n: 16, m }); lx(k, [[r * .25, -w * .9], [r * .25, w * .9], [0, w * .9]], { n: 8 }) }
/**
 * The 6-ton slewing crane of the Sd.Kfz. 9/1 on the road: a riveted housing with shafts for hand cranks at its sides, an arm with a rope wheel at its top, and a long tube for a jib that lies back on a trestle. It stands on the deck at y = 1.43, its ring around z = -4.78.
 */
export function bilsteinCrane(k) {
  const C = -4.78, hw = .42; k.at(0, 1.43, C, () => { k.lathe([[.78, 0], [.78, .02], [.76, .03], [.76, .15], [.72, .165], [0, .165]], { n: 30, hi: [3] }); k.one(() => ring(14, a => k.at(Math.sin(a) * .745, .165, Math.cos(a) * .745, () => brick(k, .03, .014, .03, { m: 'metal' })))) })
  const H = [[-4.01, 2.7], [-4.24, 2.89], [-4.71, 2.85], [-5.02, 2.48], [-5.16, 2.02], [-5.23, 1.6], [-4.26, 1.6], [-4.34, 1.88], [-4.03, 2.17]]
  k.mirror(s => {
    panel(k, H.map(([z, y]) => [hw, y, z]), { out: [1, 0, 0], th: .02, inner: 'frame', hi: [0, 1, 2] }); const near = H.map(([z, y]) => [hw, lerp(y, 2.25, .06), lerp(z, -4.6, .07)]); for (const [i, c] of [[0, 3], [1, 5], [2, 5], [3, 5], [4, 4], [6, 3], [7, 4], [8, 6]]) dots(k, near[i], near[(i + 1) % 9], c, [1, 0, 0], .012)
    // the ends of the shafts in their bearings, a brake lever, the plates with the lifting tables, left blank
    for (const [z, y, q] of [[-4.26, 2.56, .035], [-4.53, 2.56, .05], [-4.45, 2.42, .06], [-4.28, 2.28, .055], [-4.47, 2.28, .045], [-4.62, 2.32, .05], [-4.42, 1.97, .055]]) k.at(hw, y, z, () => lx(k, [[q * 1.3, 0], [q * 1.25, .018], [q * .7, .022], [q * .4, .03], [q * .38, .085], [0, .09]], { n: 10, m: q > .05 ? 'main' : 'metal' }))
    beam(k, [hw + .04, 2.1, -4.48], [hw + .04, 1.68, -4.52], .02, .03, { m: 'metal', b: 0 }); beam(k, [hw + .012, 2.66, -4.18], [hw + .012, 2.64, -4.86], .03, .012, { b: 0 }); for (const [z, y, w, h] of [[-4.72, 1.96, .24, .2], [-4.22, 2.71, .12, .09], [-4.6, 2.74, .15, .08]]) put(k, [hw + .002, y, z], [1, 0, 0], () => { brick(k, w, .006, h, { m: 'ink' }); k.at(0, .004, 0, () => brick(k, w * .8, .003, h * .12, { m: 'metal' })) }, [0, 1, 0])
    // gussets at the foot, the two bars of the arm, the fork of the jib
    panel(k, [[hw + .005, 1.6, -4.34], [hw + .12, 1.6, -4.34], [hw + .005, 1.82, -4.36]], { out: [0, 0, 1], th: .03 }); panel(k, [[.34, 2.79, -4.24], [.34, 2.9, -4.3], [.34, 2.9, -4.75], [.12, 2.78, -5.36], [.12, 2.68, -5.36], [.34, 2.79, -4.8]], { out: [1, 0, .2], th: .025 }); k.at(.36, 2.83, -4.3, () => lx(k, [[.07, 0], [.07, .1], [.04, .11], [0, .11]], { n: 12 }))
    beam(k, [hw + .05, 1.69, -5.14], [.13, 1.93, -5.72], .05, .17, { b: .01 }); k.at(hw + .05, 1.69, -5.14, () => lx(k, [[.085, -.05], [.085, .035], [.04, .045], [.04, .075], [0, .08]], { n: 12 }))
  })
  // the walls between: a door in front, sloping plates, the open back where you see the drums
  const wall = (i, j, m = 'main', out) => panel(k, [[hw, H[i][1], H[i][0]], [hw, H[j][1], H[j][0]], [-hw, H[j][1], H[j][0]], [-hw, H[i][1], H[i][0]]], { th: .014, m, inner: 'frame', from: [0, 2.2, -4.6] }); for (const i of [0, 1, 3, 6, 7, 8]) wall(i, (i + 1) % 9); k.at(0, 2.44, -3.995, () => { box(k, .6, .4, .02, { b: .005 }); for (const s of [1, -1]) k.at(s * .2, .2, .012, () => brick(k, .08, .05, .014, { m: 'metal' })); k.at(0, -.1, .014, () => brick(k, .14, .02, .02, { m: 'metal' })) })
  panel(k, [[hw, 2.48, -5.0], [hw, 2.84, -4.72], [-hw, 2.84, -4.72], [-hw, 2.48, -5.0]], { out: [0, .6, -1], th: .006, m: 'ink', inner: null }); panel(k, [[hw, 2.02, -5.12], [hw, 1.62, -5.19], [-hw, 1.62, -5.19], [-hw, 2.02, -5.12]], { out: [0, 0, -1], th: .006, m: 'ink', inner: null }); k.at(0, 2.66, -4.9, () => lx(k, [[.0, -.36], [.11, -.36], [.11, -.33], [.075, -.32], [.075, .32], [.11, .33], [.11, .36], [0, .36]], { n: 14, m: 'metal' })); k.at(0, 1.82, -5.17, () => lx(k, [[0, -.34], [.07, -.34], [.07, .34], [0, .34]], { n: 12, m: 'metal' }))
  for (const x of [.07, -.07]) k.at(x, 2.73, -5.36, () => sheave(k, .105)); k.at(0, 2.73, -5.36, () => lx(k, [[.025, -.16], [.025, .16], [0, .16]], { n: 8 }))
  // the jib: a thick sleeve, a long tube, a thinner end, the head with its wheels, and a stay with two more that lies on top
  const A = [0, 1.76, -5.36], B = [0, 2.8, -8.26], on = (t, d = 0, x = 0) => { const u = unit3(B, A); return [x, lerp(A[1], B[1], t) - u[2] * d, lerp(A[2], B[2], t) + u[1] * d] }
  for (const [a, b, q, n] of [[.0, .26, .15, 14], [.24, .84, .125, 14], [.83, 1.0, .092, 12]]) put(k, on(a), [0, B[1] - A[1], B[2] - A[2]], () => k.lathe([[0, 0], [q, 0], [q, (b - a) * 3.08], [0, (b - a) * 3.08]], { n, hi: [] })); for (const t of [.25, .5, .835]) put(k, on(t), [0, B[1] - A[1], B[2] - A[2]], () => k.lathe([[.1, -.03], [.145, -.03], [.145, .03], [.1, .03]], { n: 14 })); k.mirror(() => { panel(k, [on(.94, .07, .1), on(1.04, .07, .1), on(1.06, -.02, .1), on(1.03, -.1, .1), on(.94, -.07, .1)], { out: [1, 0, 0], th: .02 }); beam(k, on(1.02, .05, .13), on(.66, .27, .1), .02, .07, { b: 0 }) }); for (const x of [.04, -.04]) { k.at(...on(1.01, 0, x), () => sheave(k, .1, .045)); k.at(...on(.655, .28, x), () => sheave(k, .095, .045)) } k.at(...on(.655, .28), () => lx(k, [[.022, -.13], [.022, .13], [0, .13]], { n: 8 }))
  // the ropes: from the arm to the stay, from the drum along the jib to its head, and the hook block drawn up below the jib
  const rope = (a, b) => pipe(k, [a, b], .0085, 'ink', 4); for (const x of [.07, -.07]) { rope([x, 2.83, -5.38], [x * .6, on(.655, .37)[1], on(.655, .37)[2]]); rope([x, 2.63, -5.38], [x * .6, on(.655, .19)[1], on(.655, .19)[2]]) } rope([.0, 2.2, -5.1], on(.98, .1)); const hook = on(.34, -.3); for (const x of [.05, -.05]) rope(on(1.0, -.09, x), [x, hook[1] + .02, hook[2] - .06])
  k.at(...hook, () => { for (const x of [.035, -.035]) k.at(x, 0, 0, () => sheave(k, .085, .04)); k.mirror(() => panel(k, [[.075, .06, -.1], [.075, .06, .05], [.075, -.05, .12], [.075, -.09, .05], [.075, -.06, -.1]], { out: [1, 0, 0], th: .015 })); pipe(k, [[0, -.02, .1], [0, -.03, .2], [0, -.1, .25], [0, -.16, .19], [0, -.13, .12]], .022, 'metal', 6) })
  // the trestle that carries it on the road
  k.mirror(() => { beam(k, [.17, on(.24)[1] + .12, -6.02], [.3, 1.45, -6.5], .03, .07, { b: 0 }); beam(k, [.17, on(.24)[1] + .1, -6.03], [.26, 1.62, -5.98], .03, .06, { b: 0 }); k.at(.3, 1.45, -6.5, () => lx(k, [[.04, -.03], [.04, .03], [0, .03]], { n: 8 })) }); k.at(0, on(.24)[1] + .12, -6.03, () => lx(k, [[.026, -.2], [.026, .2], [0, .2]], { n: 8 })); k.at(0, on(.24)[1] - .15, -6.1, () => lx(k, [[.035, -.2], [.035, .2], [0, .2]], { n: 8 }))
}
const unit3 = (b, a) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); return d.map(v => v / l) }

// Sd.Kfz. 9/1 of 1941-43 (FAMO), the 18-ton half-track of the recovery platoons with a 6-ton crane that turns on its flat deck: a tall leaning radiator of three openings, one long fender that dips between the front wheel and the driving wheel, a double cab under canvas, six big overlapping wheels with eight round holes each, a riveted crane housing, and a long tube for a jib that reaches far over the tail.
const S9 = 3.75
models['de-sdkfz-9-recovery'] = {
  family: 'de-sdkfz-9', real: true, paint: DE, paints: { dak: { main: '#cdb384', panel: '#b39a68' } },
  build(rig, u) {
    const dak = u.army === 'dak', camo = dak ? [patches({ size: 1.6, cover: .26, seed: 5, long: 1.5 })] : [patches({ size: 1.6, cover: .34, seed: 22, long: 1.3 }), patches({ size: 1.4, cover: .27, seed: 41, long: 1.25, m: 'trim' })], no = '214507'
    under18(rig, S9); const g = rig.add('body', null, k => spray(k, camo, () => real(k, () => k.at(0, 0, S9, () => { tractor18(k, { no }); craneDeck(k, no); bilsteinCrane(k) }))))
    // it carries no gun: a shot would leave over the bonnet
    rig.main = { ...g, mouth: [[0, 2.2 * M, (S9 + .5) * M]] }; return {}
  },
}
