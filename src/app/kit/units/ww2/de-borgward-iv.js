// The Borgward B IV, a small tracked carrier, as the rocket carrier "Wanze" of 1945. ALL IN METRES inside real(); z = 0 is the middle of the road wheels, +X is the left side.
// To be used again: gearB4 (wheels and tracks), hullB4 (tub, hood, rear deck of the short hull, Ausf. A and B, with open places for the crew), fendersB4, driverBoxB4 (the driver's armour at the right), rackB4 (six rocket tubes in their frame with a shield).
import { rect } from '../../shape.js'
import * as A from './armour.js'
import { castSkin } from './de-panzer-38t.js'
import { rod2m } from './de-panzer-4.js'
import { beam, box, brick, handWheel, kit, painted, panel, plain, put, real, rivets, seam } from './rolling.js'

export const models = {}
const PI = Math.PI, M = A.M
const STEEL = { frame: '#4a423b', metal: '#8e8577', rubber: '#34312f', glow: '#ffc54a', accent: '#f3efe4', ink: '#17130f', glass: '#a9c6cc' }
/** Dark yellow with green and red-brown, as in 1945. */
const YELLOW = { ...STEEL, main: '#bfa167', panel: '#5e6b41', trim: '#75452f' }
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

// ---------------------------------------------------------------- wheels and tracks (in units, one metre is 1.7)
/** One link: a raised bar as wide as the track with its two pins, a narrow web with two ribs, a horn in the middle. */
function link(k, w, p) {
  A.brick(k, w * .9, .026, p * .86, { m: 'rubber' })
  k.at(0, 0, p * .16, () => k.loft([{ y: -.02, p: rect(w * 1.06, p * .36) }, { y: .05, p: rect(w * 1.02, p * .24) }], { m: 'metal', low: false }))
  for (const x of [-.24, .24]) k.at(x * w, 0, -p * .2, () => k.loft([{ y: 0, p: rect(.03, p * .6) }, { y: .032, p: rect(.022, p * .6) }], { m: 'frame', low: false }))
  k.loft([{ y: -.02, p: rect(.05, p * .6) }, { y: -.15, p: rect(.028, p * .2) }].reverse(), { m: 'frame', low: true, top: false })
}
/** A double wheel of steel: two rims, six round spokes and a bolted hub; you can look through it. The idler is the same, only smaller. */
function wheel(k, r) {
  const X = (p, o) => k.lathe(p, { axis: 'x', n: 18, ...o }), q = r - .052
  X([[q, .05], [r, .05], [r, .135], [r - .015, .15], [q + .01, .145], [q, .12], [q, .05]], { hi: [2] }); X([[q, -.14], [r, -.14], [r, -.05], [q, -.05], [q, -.14]], { n: 14 })
  const h = r * .24; X([[h * .8, -.15], [h, -.1], [h, .1], [h * 1.1, .11], [h * 1.1, .14], [h * .6, .15], [h * .55, .2], [0, .205]], { n: 12, hi: [3] })
  k.one(() => ring(6, a => k.at(0, 0, 0, () => k.tube([[.1, h * .8, 0], [.125, (h + q) * .55, 0], [.095, q + .01, 0]], r * .058, { n: 5, step: 1 }), [a, 0, 0])))
  k.one(() => ring(6, a => k.at(0, 0, 0, () => k.tube([[-.08, h * .8, 0], [-.095, q + .01, 0]], r * .058, { n: 4 }), [a, 0, 0]))); A.studs(k, 8, h * .86, .14, .016)
}
/** The drive wheel: two toothed rings, ten thin ribs, a plain round hub. */
function sprocket(k, r) {
  const X = (p, o) => k.lathe(p, { axis: 'x', n: 24, ...o }), q = r * .72, tooth = PI * 2 * r / 17
  for (const x of [.1, -.1]) X([[q, x - .016], [r, x - .016], [r, x + .016], [q, x + .016], [q, x - .016]], { m: 'main', n: x > 0 ? 34 : 17 })
  for (const x of [.1, -.1]) k.one(() => ring(17, a => k.at(x, 0, 0, () => k.at(0, r - .01, 0, () => k.loft([{ y: 0, p: rect(.03, tooth * .66) }, { y: .05, p: rect(.03, tooth * .56) }, { y: .088, p: rect(.026, tooth * .3) }], { m: 'metal', low: false })), [a, 0, 0])))
  X([[q + .02, -.09], [q + .02, .09]].reverse(), { m: 'frame', n: 17 }); X([[0, -.13], [q + .02, -.13]], { m: 'frame', n: 17 })
  k.one(() => ring(10, a => k.at(.02, 0, 0, () => k.at(0, (r * .28 + q) / 2, 0, () => A.brick(k, .12, q - r * .28 + .04, .026)), [a, 0, 0]), PI / 10))
  X([[r * .34, -.1], [r * .33, .1], [r * .33, .16], [r * .29, .185], [r * .18, .19], [r * .16, .165], [0, .165]], { n: 16, hi: [2] }); X([[.03, .165], [.02, .19], [0, .195]], { n: 7 }); A.studs(k, 10, r * .87, .118, .02, 'main', PI / 10)
}
/** The running gear: the drive wheel in front, five large wheels that also carry the upper run, a raised idler. */
export const gearB4 = rig => A.gear(rig, {
  half: .8 * M, w: .2 * M, pitch: .087 * M, in: .05, link, sag: .02, rest: [.913, .485, .057, -.371].map(z => z * M),
  road: [{ at: [.913, .485, .057, -.371, -.799].map(z => z * M), y: .27 * M, r: .21 * M, look: wheel }],
  sprocket: { at: [1.417 * M, .39 * M], r: .2 * M, look: sprocket }, idler: { at: [-1.222 * M, .375 * M], r: .17 * M, look: wheel },
  still: k => { for (const [z, y] of [[.913, .27], [.485, .27], [.057, .27], [-.371, .27], [-.799, .27], [-1.222, .375]]) k.at(0, y * M, z * M, () => k.lathe([[.055, -.42], [.055, -.1]], { axis: 'x', n: 8, m: 'frame' })) },
})

// ---------------------------------------------------------------- the hull, in metres
/** How high the hood is at z. */
const hood = z => .87 + (1.69 - z) * .179, UP = [0, 1, .179]
/** The whole hull: a tub whose sides lean out to a thick rim, a hood that narrows to the back, sloping shoulders, and the raised lids behind. Open above the driver (right) and the gunner (left). Returns the id of its nose, for marks. */
export function hullB4(k) {
  A.prism(k, [[1.67, .68, .525], [1.67, .38, .525], [1.25, .30, .53], [-1.1, .30, .57], [-1.60, .48, .60], [-1.66, .76, .615], [.60, .76, .60], [.64, .68, .53]], { b: .01 })
  A.prism(k, [[1.69, .36, .53], [1.69, .87, .53], [.60, hood(.60), .376], [.60, .36, .376]], { b: .01 }); const nose = k.piece
  A.prism(k, [[-.34, .75, .61], [-.34, 1.0, .645], [-1.735, 1.0, .645], [-1.655, .75, .615]], { b: 0 })
  k.mirror(s => {
    // the walls beside the crew, the shoulders beside the hood, the rim
    const a = [.645, 1.0, .62], b = [.372, hood(.62) - .012, .62], c = [.532, .79, 1.50], d = [.60, .79, 1.14], o = { inner: 'frame', th: .012, from: [0, .5, .3] }
    panel(k, [[.60, .74, .62], [.61, .74, -.34], [.645, 1.0, -.34], a], o); panel(k, [a, b, c], o); panel(k, [a, c, d], o); panel(k, [a, d, [.60, .74, .62]], o)
    beam(k, [.655, .982, .63], [.655, .982, -1.75], .026, .046); rivets(k, [.625, 1.001, .58], [.625, 1.001, -1.68], 13, [0, 1, 0], .009)
    // the corner plates on the hood
    panel(k, [[.525, hood(1.685) + .012, 1.685], [.525, hood(1.55) + .012, 1.55], [.40, hood(1.685) + .012, 1.685]], { out: [0, 1, 0], th: .012 }); panel(k, [[.37, hood(.64) + .014, .64], [.20, hood(.64) + .014, .64], [.395, hood(.80) + .014, .80]], { out: [0, 1, 0], th: .014 })
    rivets(k, [.64, .826, .95], [.64, .791, -1.2], 9, [0, 1, 0], .008)
    // behind the drive wheel: the case of the final drive with its bolts, and the eye to tow by
    const E = [[1.62, .47], [1.56, .64], [1.42, .73], [1.22, .755], [1.02, .74], [.87, .68], [.82, .59], [.87, .50], [1.02, .42], [1.3, .25], [1.52, .28]]
    k.at(.55, 0, 0, () => A.prism(k, E, { w: .05, b: .008 })); k.one(() => E.forEach(([z, y], i) => { const [v, w] = E[(i + 1) % E.length]; for (const t of [.25, .75]) put(k, [.575, .05 * .5 + (y + (w - y) * t) * .95, .05 * 1.25 + (z + (v - z) * t) * .95], [1, 0, 0], () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }))
    k.at(.5, .59, .93, () => k.lathe([[.045, .07], [.045, .1], [.03, .115], [0, .115]], { axis: 'x', n: 12, hi: [1] })); k.at(0, .39, 1.417, () => k.lathe([[.16, .55], [.155, .66], [.11, .7], [.1, .74]], { axis: 'x', n: 18, hi: [1] }))
    k.at(.59, 0, 0, () => A.prism(k, [[1.50, .80], [1.66, .80], [1.68, .64], [1.745, .54], [1.75, .44], [1.70, .41], [1.64, .45], [1.58, .58], [1.50, .60]], { w: .018, b: .004 })); for (const x of [1, -1]) k.at(.59 + x * .0095, .5, 1.70, () => k.lathe(x > 0 ? [[.02, 0], [0, .001]] : [[0, -.001], [.02, 0]], { axis: 'x', n: 10, m: 'ink' }))
    k.at(.60, .80, 1.63, () => brick(k, .12, .035, .07)); k.at(.575, .81, 1.64, () => k.lathe([[.012, 0], [.012, .07], [.02, .07], [.02, .085], [0, .09]], { n: 7, m: 'metal' }))
    k.at(.48, .70, 1.70, () => k.plate([[-.09, 0], [.065, 0], [.065, .05], [.03, .05]].map(([x, z]) => [x, z - .005]), .012, { b: 0 }))
    // rods along the hood to the drive wheels, a lever at their end, a stowage box under the rim
    k.tube([[.585, .975, .86], [.58, .955, .98], [.575, .905, 1.28], [.565, .86, 1.58]], .009, { n: 5, m: 'metal', step: 1 }); k.at(.577, .922, 1.18, () => box(k, .03, .03, .07)); beam(k, [.60, .93, .84], [.60, 1.035, .90], .014, .03); k.at(.60, 1.035, .90, () => k.lathe([[.022, -.012], [.022, .012], [0, .012]], { axis: 'x', n: 8 }))
    k.at(.66, 0, 0, () => A.prism(k, [[.85, .855], [.62, .855], [.59, .955], [.86, .945]], { w: .11, b: .008 }))
  })
  beam(k, [-.668, .982, -1.748], [.668, .982, -1.748], .026, .046, { up: [0, 1, 0] }); rivets(k, [-.5, 1.001, -1.715], [.5, 1.001, -1.715], 5, [0, 1, 0], .009)
  // the floor and what is open
  plain(k, () => { k.at(0, .768, .14, () => brick(k, 1.18, .012, .95, { m: 'frame' })); k.at(0, .88, .612, () => brick(k, 1.2, .23, .012, { m: 'frame' })); k.at(0, .88, -.332, () => brick(k, 1.2, .23, .012, { m: 'frame' })) })
  const deck = (x0, x1, z0, z1) => panel(k, [[x0, 1, z0], [x1, 1, z0], [x1, 1, z1], [x0, 1, z1]], { out: [0, 1, 0], th: .012, inner: 'frame' })
  k.one(() => { deck(-.645, .645, .42, .62); deck(.44, .645, -.34, .42); deck(0, .2, -.34, .42); deck(.2, .44, -.34, .08); deck(-.645, -.59, -.34, .42) })
  // the cover on the hood with its rivets and lock, the seams of the nose
  const on = (x, z, h = 0) => [x, hood(z) + h, z]; panel(k, [on(-.345, 1.665, .013), on(.345, 1.665, .013), on(.18, .68, .013), on(-.18, .68, .013)], { out: UP, th: .014 })
  for (const s of [1, -1]) rivets(k, on(s * .315, 1.60, .013), on(s * .165, .72, .013), 8, UP, .009); rivets(k, on(-.26, 1.635, .013), on(.26, 1.635, .013), 6, UP, .009); rivets(k, on(-.11, .71, .013), on(.11, .71, .013), 3, UP, .009)
  put(k, on(-.03, .84, .013), UP, () => { k.plate(rect(.15, .15), .008, { b: 0 }); k.at(0, .008, 0, () => box(k, .035, .05, .10)); for (const [x, z] of [[-.055, .05], [-.055, 0], [-.055, -.05], [.055, .05]]) k.at(x, .008, z, () => k.lathe([[.011, 0], [.011, .012], [0, .014]], { n: 6 })) })
  for (const [x, X] of [[-.40, -.33], [.40, .33]]) seam(k, [x, .672, 1.69], [X, .365, 1.69], [0, 0, 1], .008)
  // behind, over the engine: a raised box with two lids on a long hinge, a flap in its slope, the silencer along the left corner
  A.prism(k, [[-.40, .99, .605], [-.493, 1.18, .505], [-1.391, 1.18, .505], [-1.70, .99, .605]], { b: .008 })
  for (const s of [1, -1]) k.at(s * .285, 1.18, -.945, () => k.plate(rect(.43, .88), .012, { b: .004 })); k.at(0, 1.18, -.945, () => k.plate(rect(.115, .90), .01, { b: 0 }))
  for (const s of [1, -1]) { k.at(s * .036, 1.198, -.945, () => k.lathe([[0, -.44], [.009, -.44], [.009, .44], [0, .44]], { axis: 'z', n: 6 })); rivets(k, [s * .018, 1.19, -.54], [s * .018, 1.19, -1.36], 7, [0, 1, 0], .008) }
  k.mirror(() => { for (const z of [-.66, -1.23]) put(k, [.557, 1.085, z], [.19, .10, 0], () => { box(k, .035, .02, .09); k.at(0, .018, -.03, () => box(k, .05, .03, .025, { m: 'metal' })) }); put(k, [.557, 1.085, -.945], [.19, .10, 0], () => k.tube([[-.07, 0, 0], [-.06, .03, 0], [.06, .03, 0], [.07, 0, 0]], .007, { n: 4, step: 1 })) })
  const slope = [0, .309, -.19]; put(k, [.05, 1.085, -1.5455], slope, () => {
    for (const [z, l] of [[.075, .09], [-.05, .15]]) k.at(0, 0, z, () => k.plate(rect(.70, l), .01, { b: .003 }))
    for (const x of [-.345, .345]) for (const z of [.025, .11]) k.at(x, .012, z, () => { box(k, .05, .018, .018); k.at(Math.sign(x) * .015, .012, 0, () => box(k, .016, .03, .03, { m: 'metal' })) })
  })
  k.at(.18, 1.0, -1.805, () => { k.lathe([[0, -.41], [.053, -.41], [.058, -.40], [.058, .40], [.053, .41], [.034, .41], [.03, .39], [0, .39]], { axis: 'x', n: 16, hi: [1, 3] }); k.lathe([[.032, .392], [0, .394]], { axis: 'x', n: 10, m: 'ink' }); for (const x of [-.25, .25]) k.at(x, -.04, .04, () => brick(k, .04, .05, .07)) }); k.tube([[.545, 1.05, -1.47], [.56, 1.045, -1.62], [.56, 1.03, -1.76]], .019, { n: 7, step: 2 })
  // the back plate: an eye at each corner, the convoy light, a round cap
  k.mirror(() => { k.at(.585, 0, 0, () => A.prism(k, [[-1.70, .95], [-1.80, .95], [-1.825, .90], [-1.80, .855], [-1.765, .855], [-1.755, .89], [-1.69, .885]], { w: .03, b: .005 })); for (const x of [1, -1]) k.at(.585 + x * .0155, .905, -1.79, () => k.lathe(x > 0 ? [[.015, 0], [0, .001]] : [[0, -.001], [.015, 0]], { axis: 'x', n: 8, m: 'ink' })) })
  k.at(.44, .83, -1.715, () => { box(k, .15, .085, .06, { m: 'frame' }); for (const x of [-.035, .035]) k.at(x, 0, -.032, () => brick(k, .045, .04, .004, { m: 'glass' })) }); k.at(.16, .56, -1.625, () => k.lathe([[0, -.02], [.02, -.02], [.035, -.012], [.035, .02]], { axis: 'z', n: 12 }))
  return nose
}
/** The two fenders, smooth sheets with a turned edge that bend down at both ends. Draw them outside coat() and real(): the camouflage keeps smooth outlines this way. */
export function fendersB4(k, camo) {
  const L = [[1.67, .68], [1.635, .735], [1.55, .778], [1.42, .808], [1.25, .823], [1.05, .826], [-1.25, .79], [-1.42, .772], [-1.53, .735], [-1.596, .685]], P = [], X = [.535, .62, .71, .80, .895, .907]
  L.forEach(([z, y], i) => { if (!i) return P.push([z, y]); const [a, b] = L[i - 1], n = Math.ceil(Math.hypot(z - a, y - b) / .1); for (let j = 1; j <= n; j++) P.push([a + (z - a) * j / n, b + (y - b) * j / n]) })
  for (const s of [1, -1]) castSkin(k, P.map(([z, y]) => [...X.map(x => [x, y]), [.907, y - .04], [.895, y - .04], [.893, y - .012], [.535, y - .012]].map(([x, h]) => [s * x * M, h * M, z * M])), { camo })
}
/** The driver's place at the right: a front and two sides of thin armour that lean in, each with a slit, open behind and above; the seat and two levers are inside. */
export function driverBoxB4(k) {
  const b = .99, t = 1.43, F = .416, R = -.34, o = { th: .014, inner: 'frame', from: [-.3, 1, .05], hi: [2] }
  const P = { front: [[-.60, b, F], [0, b, F], [-.109, t, .237], [-.473, t, .237]], out: [[-.60, b, F], [-.60, b, R], [-.473, t, -.285], [-.473, t, .237]], inn: [[0, b, F], [0, b, R], [-.109, t, -.285], [-.109, t, .237]] }
  for (const [w, q] of Object.entries(P)) { const { n } = panel(k, q, o), c = [0, 1, 2].map(i => (q[0][i] + q[1][i]) * .22 + (q[2][i] + q[3][i]) * .28); put(k, c, n, () => { brick(k, .10, .005, .016, { m: 'ink' }) }); if (w !== 'front') for (const u of [.2, .8]) put(k, [0, 1, 2].map(i => (q[0][i] * (1 - u) + q[1][i] * u) * .93 + (q[3][i] * (1 - u) + q[2][i] * u) * .07), n, () => { for (const x of [-.022, .022]) k.at(x, .004, .01, () => brick(k, .018, .012, .085)); k.at(0, .008, -.03, () => k.lathe([[0, -.04], [.009, -.04], [.009, .04], [0, .04]], { axis: 'x', n: 6 })) }) }
  plain(k, () => {
    k.at(-.29, .88, .07, () => k.box(.34, .09, .32, { m: 'frame', b: .02 })); k.at(-.29, 1.07, -.13, () => k.box(.34, .36, .07, { m: 'frame', b: .02 }), [-.12, 0, 0])
    for (const x of [-.37, -.20]) { k.tube([[x, .78, .34], [x, 1.02, .31], [x, 1.12, .26]], .01, { n: 5, m: 'metal', step: 1 }); k.at(x, 1.12, .26, () => k.lathe([[0, -.01], [.016, 0], [.016, .05], [0, .06]], { n: 7, m: 'rubber' })) }
  })
}
/** The low armour in front of the gunner, at the left: a plate that leans back, rounded at the corner, and a side wall with a step; his cushion behind it. */
export function gunnerShieldB4(k) {
  const o = { th: .012, inner: 'frame', from: [.2, .9, 0] }, z = y => .55 - .45 * (y - 1)
  panel(k, [[.02, .99, z(.99)], [.56, .99, z(.99)], [.49, 1.30, z(1.3)], [.25, 1.30, z(1.3)], [.22, 1.37, z(1.37)], [-.085, 1.37, z(1.37)]], { ...o, hi: [4] }); panel(k, [[.56, .99, z(.99)], [.627, .99, .47], [.555, 1.30, .345], [.49, 1.30, z(1.3)]], o)
  k.one(() => { panel(k, [[.627, .99, .47], [.627, .99, -.20], [.555, 1.30, -.20], [.555, 1.30, .345]], o); panel(k, [[.627, .99, -.20], [.627, .99, -.37], [.603, 1.10, -.345], [.575, 1.22, -.24], [.555, 1.30, -.20]], o) })
  plain(k, () => k.at(.34, 1.05, -.11, () => k.box(.30, .10, .33, { m: 'frame', b: .03 })))
  for (const q of [-.03, .05]) beam(k, [.655, 1.0, q], [.605, 1.24, q + .06], .012, .016); k.at(.43, 1.31, .2, () => k.lathe([[0, -.02], [.05, -.02], [.05, 0], [.22, 0], [.225, .01], [.22, .022], [0, .022]], { n: 20, hi: [4] })); k.at(.43, 1.0, .2, () => k.lathe([[.06, 0], [.05, .3]], { n: 10, m: 'frame' }))
}
/** Six tubes for 8.8 cm rockets in two rows of three, in a frame of plates and channels with a shield at its inner side. Drawn where it stands on the hull. Returns where the tubes end. */
export function rackB4(k) {
  const X = [.415, .545, .675], Y = [1.42, 1.57], tip = .85, end = -.50, mouth = []
  for (const x of X) for (const y of Y) {
    plain(k, () => k.at(x, y, 0, () => {
      k.lathe([[.032, end - .004], [.048, end - .004], [.054, end + .004], [.054, tip - .004], [.052, tip], [.046, tip]], { axis: 'z', n: 16, hi: [3] }); k.lathe([[.046, tip - .001], [.046, tip - .05], [0, tip - .05]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[0, end + .012], [.036, end + .012]], { axis: 'z', n: 10, m: 'ink' })
      k.at(0, .055, end + .035, () => box(k, .05, .022, .05)); k.at(.05, -.012, end + .03, () => brick(k, .02, .035, .03)); k.tube([[.054, -.01, end + .04], [.054, -.022, end + .18], [.05, .0, end + .44]], .005, { n: 4, m: 'metal', step: 1 })
    })); mouth.push([x, y, tip])
  }
  const plate = (z, P, o) => panel(k, P.map(([x, y]) => [x, y, z]), { th: .012, out: [0, 0, 1], ...o })
  plate(.505, [[.742, 1.335], [.742, 1.68], [.026, 1.68], [.026, 1.36], [.04, 1.31], [.09, 1.285], [.33, 1.285], [.33, 1.335]], { hi: [1] }); plate(-.03, [[.742, 1.335], [.742, 1.68], [.33, 1.68], [.33, 1.335]])
  for (const x of [.736, .336]) { beam(k, [x, 1.655, .50], [x, 1.655, -.03], .012, .05); beam(k, [x, 1.35, .50], [x, 1.35, -.03], .012, .03) }
  for (const [x, s] of [[.747, 1], [.325, -1]]) { k.at(x + s * .012, 1.465, .14, () => { brick(k, .012, .45, .075); for (const q of [-1, 1]) k.at(s * .012, 0, q * .032, () => brick(k, .022, .45, .01)) }); k.at(x + s * .010, 1.505, -.03, () => { for (const q of [-1, 1]) k.at(0, 0, q * .028, () => brick(k, .035, .35, .012)) }) }
  beam(k, [.757, 1.245, .14], [.64, 1.20, .14], .06, .014); beam(k, [.315, 1.245, .14], [.40, 1.20, .14], .06, .014)
  // on the shield: a flap with its hinges, a stay below; the base of a sight on the frame; the hand wheel
  k.at(.18, 1.575, .512, () => { brick(k, .14, .15, .012); for (const x of [-.06, .06]) k.at(x, .07, .006, () => brick(k, .02, .035, .016)) }); beam(k, [.14, 1.44, .52], [.14, 1.44, .63], .025, .022); beam(k, [.14, 1.45, .62], [.27, 1.45, .62], .022, .03); beam(k, [.27, 1.46, .60], [.27, 1.30, .56], .025, .02)
  k.at(.335, 1.70, .14, () => box(k, .05, .03, .09)); put(k, [.225, 1.215, .11], [-1, 0, 0], () => handWheel(k, .075, 'metal', 4)); beam(k, [.235, 1.215, .11], [.33, 1.235, .11], .02, .02, { m: 'metal' }); beam(k, [.24, 1.215, .11], [.24, 1.225, .36], .018, .018, { m: 'metal' })
  return { mouth: mouth.map(p => p.map(v => v * M)) }
}
/** Three tubes for smoke on small shelves across the nose. */
const smokeB4 = k => plain(k, () => { for (const [x, turn] of [[-.41, -.2], [-.01, 0], [.41, .2]]) {
  k.at(x, .685, 1.705, () => box(k, .10, .09, .03)); k.at(x, .735, 1.725, () => box(k, .12, .016, .07)); for (const s of [1, -1]) k.at(x + s * .05, .765, 1.72, () => brick(k, .01, .06, .05))
  k.at(x, .785, 1.725, () => { k.lathe([[0, -.03], [.045, -.03], [.045, .2], [.05, .205], [.05, .235], [.034, .237]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.034, .236], [.034, .205], [0, .205]], { axis: 'z', n: 10, m: 'ink' }) }, [-.33, turn, 0])
} })

// Borgward B IV "Wanze", number 333, as it stood in Berlin in the spring of 1945: a carrier hardly larger than a car, its drive wheel in front of five spoked wheels, three smoke tubes across the nose, a little box of armour round the driver at the right and, at the left, a frame with two rows of three rocket tubes that stands out over the track.
models['de-borgward-iv-wanze'] = { family: 'de-borgward-iv', real: true, paint: { ...YELLOW, glow: '#7fae86' }, build(rig) {
  const camo = [A.patches({ size: 1.05, cover: .36, seed: 12, long: 1.2 }), A.patches({ size: .95, cover: .27, seed: 41, long: 1.2, m: 'trim' })].map(l => ({ ...l, grain: .2 }))
  gearB4(rig)
  rig.add('body', null, k => { fendersB4(k, camo); real(k, () => {
    A.coat(k, { camo }, () => {
      const nose = hullB4(k); driverBoxB4(k); gunnerShieldB4(k); smokeB4(k)
      // a small housing with two windows behind the hood
      k.at(-.09, 0, 0, () => A.prism(k, [[.74, 1.04], [.74, 1.10], [.70, 1.145], [.61, 1.145], [.575, 1.11], [.575, 1.04]], { w: .17, b: .008 })); for (const x of [-.13, -.05]) k.at(x, 1.085, .7425, () => brick(k, .05, .035, .004, { m: 'ink' }))
      // the rod with a disc that shows the driver where the back is
      k.at(0, 1.195, -1.43, () => { box(k, .09, .04, .06); k.lathe([[.011, 0], [.009, .34]], { n: 7 }); k.at(0, .365, 0, () => k.lathe([[0, -.008], [.032, -.008], [.032, .008], [0, .008]], { axis: 'z', n: 14, hi: [1] })) }, [-.06, 0, 0])
      // the small sign on the nose, a heart (greyer than the number in the photo, its green is a guess) with six short arrows, one straight up, one straight down; under it the number in thin figures with a flat top
      put(k, [.21, .735, 1.6905], [0, 0, 1], () => painted(k, nose, () => { k.at(0, .008, 0, () => k.plate([[0, -.054], [.03, -.028], [.05, .004], [.053, .03], [.04, .047], [.018, .048], [0, .034], [-.018, .048], [-.04, .047], [-.053, .03], [-.05, .004], [-.03, -.028]], .002, { m: 'glow', b: 0 })); for (let i = 0; i < 6; i++) k.at(0, .008, 0, () => k.plate([[-.007, .052], [.007, .052], [.007, .078], [.016, .076], [0, .099], [-.016, .076], [-.007, .078]], .002, { m: 'accent', b: 0 }), [0, i * PI / 3, 0]) }))
      const three = [[-.5, 1], [.45, 1], [-.02, .6], [.34, .52], [.5, .3], [.36, .06], [0, 0], [-.38, .07], [-.52, .22]].map(([x, z]) => [-x * .034, z * .078])
      for (const q of [-.072, 0, .072]) put(k, [.21 + q, .505, 1.6905], [0, 0, 1], () => painted(k, nose, () => k.at(0, .008, 0, () => { for (let i = 0; i + 1 < three.length; i++) { const [[a, b], [c, d]] = [three[i], three[i + 1]], l = Math.hypot(c - a, d - b), u = (c - a) / l * .0058, v = (d - b) / l * .0058; k.plate([[a - u - v, b - v + u], [a - u + v, b - v - u], [c + u + v, d + v - u], [c + u - v, d + v + u]], .002, { m: 'accent', b: 0 }) } })))
    })
    kit(k, [.77, .79, 1.53], [0, 1, 0], () => A.notek(k))
    // the rod aerial on its ribbed foot, on a small bracket between the seat and the lids, as the maker of the scale model found it
    k.at(.12, 1.0, -.365, () => { brick(k, .10, .02, .07); k.at(0, .012, 0, () => rod2m(k)) })
  }) })
  const at = [.43, 1.31, .2], tur = rig.node(null, at.map(v => v * M)); rig.tick.push(q => { tur.rotation.y = Math.max(-.14, Math.min(.14, q.aim ?? 0)) })
  rig.main = rig.add('main', rig.node(tur, [0, 0, 0]), k => { let out; real(k, () => k.at(...at.map(v => -v), () => A.coat(k, { camo, off: at.map(v => v * M) }, () => { out = rackB4(k) }))); return { mouth: out.mouth.map(p => p.map((v, i) => v - at[i] * M)) } })
  return { tur }
} }
