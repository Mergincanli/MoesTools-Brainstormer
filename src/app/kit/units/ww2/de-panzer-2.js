// Panzer II Ausf. L "Luchs", from the exact side photo in its handbook, a wartime photo and the two that still stand in museums. One metre is 1.7. +X is the left side, z = 0 is the middle of its length.
import { rect } from '../../shape.js'
import * as A from './armour.js'
import { bent, bigBrake, breech, brick, gunTube, handWheel, kit, painted, panel, pipe, plain, put, real, rivets, seam, slideTrough } from './rolling.js'
import { plates } from './de-stug.js'
import { YELLOW, rod2m, unit2m } from './de-panzer-4.js'
import { starAerial } from './de-panther.js'
import { DAK, GREY, canI, wheelHand } from './de-panzer-1.js'
import { serial } from './uk-cromwell.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, X = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o })
const bolt = (k, r = .04) => k.lathe([[r, 0], [r, r * .7], [r * .5, r * 1.1], [0, r * 1.1]], { n: 6 })

/** The figures 35 in full white with broad strokes, as on the photograph, .18 m high. on: the piece they lie on, so that no ink runs around them. */
function white35(k, on) {
  const way = k.m.determinant() < 0 ? -1 : 1, was = k.piece, t = .078, w = .2, h = .31, R = (x0, x1, z0, z1) => { const x = a => a * way; k.quad([x(x0), .016, z1], [x(x1), .016, z1], [x(x1), .016, z0], [x(x0), .016, z0], [0, 1, 0]) }
  k.piece = on - 1; k.one(() => { A.begin(k, 'accent'); const a = h / 2, m = t * .42
    for (const [o, L] of [[.04, 1], [-.04 - w, 0]]) { R(o, o + w, a - t, a); R(o, o + w, -a, -a + t); R(o + (L ? 0 : .02), o + w * (L ? .74 : 1), -m, m); R(o, o + t, -a + t, L ? a - t : m); if (!L) R(o + w - t, o + w, m, a - t) } }); k.piece = was
}

// ================================================================ the running gear
/** A road wheel of the Luchs: a smooth disc with a thin tyre, its twin on the same axle. x: where it sits, far: its twin, long: the hub is a drum that reaches out past the wheels beside it. */
export function wheelL(k, r = .57, { x = .19, far = -.28, long = false } = {}) {
  const h = .06, q = r - .075
  k.at(x, 0, 0, () => {
    X(k, [[q, -h], [r - .01, -h], [r, h - .015], [r - .015, h], [q, h]], { m: 'rubber', n: 22 }); X(k, [[q + .005, h - .005], [q - .02, h + .018], [q - .05, h + .012], [q - .07, h - .02], [.2, h + .012], [.09, h + .014]], { n: 22, hi: [1] })
    X(k, [[0, -h - .004], [q + .02, -h - .004]], { m: 'frame', n: 12 })
    if (long) { X(k, [[.15, h], [.11, h + .03], [.105, .23], [.085, .25], [0, .25]], { n: 11, hi: [2] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; k.at(.25, Math.cos(a) * .062, Math.sin(a) * .062, () => X(k, [[.02, 0], [0, .025]], { n: 4 })) } }) } else {
      X(k, [[.17, h], [.17, h + .035], [.1, h + .045], [.085, h + .1], [.05, h + .115], [0, h + .115]], { n: 13, hi: [1, 3] }); A.studs(k, 6, .135, h + .035, .024)
    }
  })
  X(k, [[.14, far], [.12, x]], { m: 'frame', n: 7 }); k.at(far, 0, 0, () => { X(k, [[q, -h], [r, -h], [r, h], [q, h]], { m: 'rubber', n: 14 }); X(k, [[0, -h - .004], [q, -h - .004]], { n: 10 }) })
}
/** Six spokes of two bars each that lean together at the rim, round a hub: the drive wheel (teeth) and the idler of the Luchs. */
export function starWheel(k, r, { teeth = 0, x = .12, hub = .17, rim = .1 } = {}) {
  const q = r - rim
  X(k, [[q, x - .16], [r, x - .16], [r, x + .1], [r - .02, x + .12], [q + .02, x + .12], [q, x + .1], [q, x - .16]], { n: 22, hi: [2, 3] }); X(k, [[0, x - .22], [q + .02, x - .22]], { m: 'ink', n: 14 })
  k.one(() => { for (let i = 0; i < 6; i++) for (const s of [1, -1]) { const a = i / 6 * PI * 2, b = a + s * .055, c = a + s * .52, H = hub * .9, P = [[Math.cos(c) * H, Math.sin(c) * H], [Math.cos(b) * (q + .01), Math.sin(b) * (q + .01)]], d = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]); k.at(x + .03, (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2, () => A.brick(k, .12, d, .042), [Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), 0, 0]) } })
  X(k, [[hub, x - .2], [hub, x + .1], [hub * .84, x + .13], [hub * .5, x + .13], [hub * .42, x + .19], [0, x + .2]], { n: 14, hi: [1, 3] }); A.studs(k, teeth ? 12 : 6, hub * .72, x + .12, .024)
  if (teeth) { k.one(() => { for (let i = 0; i < teeth; i++) { const a = i / teeth * PI * 2; k.at(x + .05, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.02, p: rect(.08, .1) }, { y: .085, p: rect(.06, .045) }], { m: 'metal', low: false }), [a, 0, 0]) } }); A.studs(k, 12, r - .05, x + .115, .02) }
}
const cast = A.castLink({ guides: 1, pockets: 2, high: .11, thick: .05 })
/** One link of its narrow-pitched track, with one low tooth in the middle. */
export const linkLuchs = (k, w, p) => k.at(0, 0, 0, () => cast(k, w, p), [0, 0, 0], [1, .7, 1])
/** The running gear of the Luchs, measured: five axles whose wheels overlap (the second and the fourth lie outside), no rollers: the slack track lies on the wheels. */
export const gearLuchs = (rig, { z = 0 } = {}) => A.gear(rig, {
  half: 1.8, w: .6, pitch: .16, in: .05, link: linkLuchs, rest: [.97 + z, -.94 + z], sag: .022,
  road: [{ at: [.97 + z, -.94 + z], y: .68, r: .57, look: k => wheelL(k) }, { at: [1.94 + z, .02 + z, -1.88 + z], y: .68, r: .57, look: k => wheelL(k, .57, { x: .03, far: -.13, long: true }) }],
  sprocket: { at: [2.95 + z, 1.17], r: .545, look: k => starWheel(k, .545, { teeth: 23, hub: .21, x: .13 }) },
  idler: { at: [-2.97 + z, .97], r: .5, look: k => starWheel(k, .5, { hub: .13, x: .1, rim: .085 }) },
  still: k => k.one(() => { for (const q of [2.35, -1.62]) k.at(-.42, 1.75, q + z, () => k.lathe([[0, -.62], [.075, -.62], [.075, 0], [.105, .02], [.105, .45], [0, .47]], { n: 8, hi: [3] }), [.12, 0, 0]); for (const q of [1.94, .97, .02, -.94, -1.88]) k.at(-.4, .82, q + .2 + z, () => A.brick(k, .1, .14, .5, { m: 'frame' }), [.45, 0, 0]) }),
})

// ================================================================ the hull
/** The hull: a flat sloped front deck, a nose plate that leans in, the narrow engine part with its back plate that leans in too. */
export function tubLuchs(k) {
  A.prism(k, [[3.42, 1.83], [2.0, 2.33], [-1.2, 2.33], [-1.2, 2.78], [-2.5, 2.72], [-3.62, 2.5], [-3.14, .94], [-2.8, .68], [2.5, .68], [3.02, .95]], { w: 2.52, b: .035 })
  // spare links in a holder low on the nose
  A.on(k, [0, 1.32, 3.21], [0, -.414, .91], () => A.spareTrack(k, 11, linkLuchs, .52, .165))
  // the plates beside the nose with the holes to tow it by, the round housings of the drive
  k.mirror(() => { k.at(1.29, 0, 0, () => A.prism(k, [[2.9, 1.98], [3.44, 1.8], [3.52, 1.4], [3.4, 1.3], [2.9, 1.25]], { w: .07, b: .015 })); k.at(1.33, 1.5, 3.36, () => X(k, [[.065, 0], [0, .003]], { m: 'ink', n: 9 })); k.at(1.2, 1.17, 2.95, () => X(k, [[.5, 0], [.5, .14], [.36, .24], [0, .24]], { n: 14, hi: [1] })) })
}
/** The box in front, 2.8 wide, and the wider one behind it that carries the turret. */
export function boxLuchs(k) {
  A.prism(k, [[2.06, 2.31], [1.96, 2.82], [.9, 2.82], [.9, 2.31]], { w: 2.8, b: .035 })
  const P = [[1.41, 1.14], [1.6, .4], [1.6, -2.5]], roof = z => (z < -1.2 ? 2.82 + (z + 1.2) * .06 : 2.82), V = [], n = P.length
  for (const s of [1, -1]) for (const y of [0, 1]) for (const [x, z] of P) V.push([x * s, y ? roof(z) : 2.24, z])
  V.push([1.6, 2.82, -1.2], [-1.6, 2.82, -1.2]); const a = 0, b = n, c = 2 * n, d = 3 * n
  plates(k, V, [[a, a + 1, b + 1, b], [a + 1, a + 2, b + 2, 12, b + 1], [c, c + 1, d + 1, d], [c + 1, c + 2, d + 2, 13, d + 1], [a + 2, c + 2, d + 2, b + 2], [b, b + 1, 12, 13, d + 1, d], [12, b + 2, d + 2, 13], [a, c, d, b]], { b: .03 })
}
const LINE = [[3.95, 1.46], [3.84, 1.72], [3.66, 1.93], [3.4, 2.09], [3.05, 2.19], [2.6, 2.235], [2.1, 2.24], [-2.95, 2.18], [-3.77, 1.42]]
/** The track guards: rounded down in front, a slope behind, a lip along the outer edge, a low slanted strip across that keeps water from the crew. */
export function fendersLuchs(k) {
  k.mirror(() => {
    bent(k, LINE, 1.24, 2.1, .035); plain(k, () => k.at(2.085, 2.155, -.42, () => A.brick(k, .03, .1, 5.05), [-.012, 0, 0]))
    A.on(k, [1.52, 2.26, 2.78], [0, .98, .19], () => k.at(0, .03, 0, () => A.brick(k, 1.06, .08, .03), [-.35, .13, 0]))
    bent(k, [[-2.98, 2.2], [-3.3, 1.88], [-3.32, 1.98], [-3.06, 2.22]], 1.26, 2.02, .03)
  })
}
const F = (k, x, y, fn) => A.on(k, [x, y, 2.06 - (y - 2.31) * .196], [0, .192, .981], fn), S = (k, s, z, y, fn) => A.on(k, [1.4 * s, y, z], [s, 0, 0], fn)
/** What is on the front: two long flaps with a sliding cover between them, two eye holes over the driver, a cast hood on the deck, a flap in each side, eyes to lift the box. */
export function frontLuchs(k) {
  for (const [x, w, d] of [[-.78, .78, .13], [.71, .78, .13], [-.035, .66, .17]]) F(k, x, 2.43, () => { k.loft([{ y: 0, p: rect(w, .27, .02) }, { y: d * .7, p: rect(w, .2, .02).map(([a, b]) => [a, b + .02]) }, { y: d, p: rect(w - .08, .11, .02).map(([a, b]) => [a, b + .03]), hi: true }], { m: 'main' }); if (d < .15) { k.at(0, .075, -.1, () => A.brick(k, w - .2, .06, .05, { m: 'ink' })); k.one(() => { for (const s of [1, -1]) k.at(s * (w / 2 - .02), .06, .02, () => k.rod(.045, .07, { axis: 'x', m: 'main', n: 7 })) }) } })
  k.one(() => { for (const x of [.58, .73]) F(k, x, 2.66, () => k.lathe([[.032, .006], [0, .006]], { n: 8, m: 'ink' })) })
  A.on(k, [0, 2.24, 2.46], [0, .943, .332], () => { k.plate([[-.2, -.2], [-.2, .12], [-.12, .2], [.12, .2], [.2, .12], [.2, -.2]], .03, { b: .01 }); k.loft([{ y: .02, p: rect(.27, .36, .08) }, { y: .1, p: rect(.25, .32, .08) }, { y: .16, p: rect(.17, .2, .06), hi: true }], { m: 'main' }); k.one(() => { for (const s of [1, -1]) for (const z of [-.15, .1]) k.at(s * .17, .03, z, () => bolt(k, .03)) }) })
  k.one(() => { for (const [x, z] of [[1.0, 2.24], [-1.0, 2.24], [0, 2.98]]) A.on(k, [x, 1.83 + (3.42 - z) * .352, z], [0, .943, .332], () => bolt(k, .05)) })
  for (const s of [1, -1]) S(k, s, 1.41, 2.53, () => { k.loft([{ y: 0, p: rect(.56, .3, .05) }, { y: .05, p: rect(.56, .3, .05) }, { y: .075, p: rect(.5, .24, .04), hi: true }], { m: 'main' }); k.at(0, .076, 0, () => A.brick(k, .24, .012, .025, { m: 'ink' })); k.one(() => { for (const x of [-.12, .12]) k.at(x, 0, .21, () => bolt(k, .032)) }) })
  k.one(() => { for (const [x, z, t] of [[1.2, 1.8, 0], [-1.2, 1.8, 0], [1.42, -.95, PI / 2], [-1.42, -.95, PI / 2]]) k.at(x, 2.82, z, () => A.liftEye(k, .06), [0, t, 0]) })
  // the hatches of driver and radio man, flush with the roof, half under the turret
  k.mirror(() => k.at(.82, 2.815, 1.56, () => { k.plate(A.oblong(.8, .56, .1), .018, { b: .008 }); k.at(.12, .02, .1, () => A.handle(k, .18, .05)) }))
}
/** The lockers of thin sheet on the left with crosses of ribs, cans before and between them, a larger bin behind; mark(): what is painted between the two crosses. */
export function lockersLuchs(k, { mark, bin = true } = {}) {
  const x0 = 1.61, x1 = 2.05, box = (z0, z1, n) => {
    const l = z0 - z1, m = (z0 + z1) / 2; k.at((x0 + x1) / 2, 2.235, m, () => k.plate(rect(x1 - x0, l, .02), .54, { b: .015 })); k.at((x0 + x1) / 2 + .01, 2.765, m, () => k.plate(rect(x1 - x0 + .04, l + .03, .02), .05, { b: .015 }))
    for (let i = 0; i < n; i++) { const w = l / n, c = z0 - (i + .5) * w, a = Math.atan2(.36, w * .78), L = Math.hypot(.36, w * .78); A.on(k, [x1, 2.49, c], [1, 0, 0], () => { k.one(() => { for (const s of [1, -1]) k.at(0, .008, 0, () => A.brick(k, L, .02, .03), [0, s * a, 0]) }); k.at(0, .02, .19, () => { A.brick(k, .06, .04, .16); k.at(0, .02, -.02, () => A.brick(k, .1, .03, .04, { m: 'metal' })) }) }) }
  }
  box(.6, -1.24, 2); box(-1.52, -2.42, 1)
  for (const z of [.75, -1.38]) k.at(1.82, 2.24, z, () => A.jerrycan(k), [0, PI / 2, 0], [.8, .78, .82])
  if (bin) k.at(1.68, 2.22, -3.01, () => { k.plate(rect(.74, 1.08, .02), .5, { b: .02 }); k.at(0, .49, 0, () => k.plate(rect(.78, 1.12, .03), .05, { b: .018 })); k.one(() => { for (const z of [-.3, .3]) k.at(.385, .42, z, () => A.brick(k, .03, .16, .07)) }) })
  if (mark) A.on(k, [x1, 2.49, -.32], [1, 0, 0], mark)
}
/** The engine deck: an air intake under wire on each side, two long rounded covers, a small flap, the wide grating before the back edge. The back: the drum of the silencer, coupling, clevises, the lamp. */
export function backLuchs(k) {
  const D = (x, z, fn) => A.on(k, [x, z > -2.5 ? 2.82 + (z + 1.2) * .06 : 2.735 + (z + 2.5) * .19, z], z > -2.5 ? [0, 1, -.06] : [0, .982, -.186], fn)
  k.mirror(() => D(1.26, -1.86, () => { k.loft([{ y: 0, p: rect(.56, 1.08) }, { y: .05, p: rect(.54, 1.06) }], { m: 'main' }); k.at(0, .035, 0, () => A.louvre(k, .5, 1.02, { kind: 'mesh', n: 9, cross: 5, rim: .05, h: .035 })) }))
  for (const z of [-1.55, -2.02]) D(0, z, () => k.loft([{ y: 0, p: A.oblong(1.6, .4, .12) }, { y: .04, p: A.oblong(1.58, .38, .12) }, { y: .08, p: A.oblong(1.46, .26, .1), hi: true }], { m: 'main' }))
  D(0, -1.78, () => k.one(() => { for (const x of [-.6, .6]) k.at(x, .04, 0, () => A.brick(k, .14, .05, .12)) }))
  D(.1, -2.68, () => { k.plate(A.oblong(.44, .26, .04), .03, { b: .01 }); k.one(() => { for (const x of [-.12, .12]) k.at(x, .04, .15, () => A.brick(k, .08, .04, .08)) }) }); k.mirror(() => D(.95, -2.68, () => A.handle(k, .16, .06)))
  D(0, -3.19, () => { A.louvre(k, 2.3, .68, { kind: 'cast', n: 5, cross: 2, rim: .06, h: .05 }); k.one(() => { for (let i = 0; i < 9; i++) if (i !== 2 && i !== 5) k.at(-1.0 + i * .285 - (i > 5 ? .14 : 0), .05, 0, () => A.brick(k, .025, .03, .6)) }) })
  const B = (x, y, fn) => A.on(k, [x, y, -3.62 + (2.5 - y) * .3077], [0, -.294, -.956], fn)
  // the drum of the silencer lies across under the grating, its pipe comes out of the back plate
  k.at(.5, 2.22, -3.75, () => { X(k, [[0, -.5], [.2, -.5], [.25, -.44], [.25, .44], [.2, .5], [0, .5]], { m: 'frame', n: 16, hi: [1, 3] }); k.one(() => { for (const x of [-.3, .3]) X(k, [[.25, x - .03], [.265, x - .03], [.265, x + .03], [.25, x + .03]], { m: 'main', n: 16 }) }); k.tube([[-.5, 0, 0], [-.66, -.02, .02], [-.74, -.16, .1], [-.74, -.34, .3]], .085, { m: 'frame', n: 8, step: 3 }); k.tube([[.5, .08, -.04], [.62, .1, -.08], [.66, .2, -.16]], .06, { m: 'frame', n: 7, step: 3 }) })
  B(0, 1.1, () => { k.plate(rect(.5, .34, .04), .05, { b: .015 }); for (const z of [-.08, .08]) k.at(0, .13, z, () => A.brick(k, .24, .2, .04)); k.at(.0, .17, -.12, () => k.lathe([[0, 0], [.04, 0], [.04, .26], [0, .28]], { axis: 'z', m: 'metal', n: 6 })) })
  k.mirror(() => { B(.98, 1.1, () => { for (const x of [-.07, .07]) k.at(x, .08, 0, () => A.brick(k, .05, .18, .22)); k.at(0, .12, 0, () => k.rod(.035, .24, { axis: 'x', m: 'metal', n: 6 })) }); k.one(() => { for (const [x, y] of [[1.16, 2.3], [1.16, 1.9], [1.14, 1.5]]) B(x, y, () => bolt(k, .035)) }) })
  B(-.6, 1.86, () => { A.brick(k, .26, .05, .17, { foot: true }); k.at(0, .05, 0, () => A.brick(k, .16, .04, .08, { m: 'glow' })) }); B(-.72, 2.26, () => k.plate(A.oblong(.52, .3, .06), .03, { b: .012 }))
}

// ================================================================ the turret. y = 0 is its foot, z = 0 the middle of its ring
const LEAN = .55, SIDE = y => 1.32 - y * LEAN, T = [[.6, 1.12], [.75, .04], [.73, -.93], [.396, -1.05], [0, -.29], [0, .27], [.3, 1.13]]
/** The bare turret: on each side one large leaning plate with six corners, small ones below it in front and behind, a roof in two planes, a back plate; in front the broad curved shield with its round cheeks. */
export function turretLuchs(k) {
  const H = [...T.map(([y, z]) => [SIDE(y), y, z]), [1.05, 0, 1.22], [.95, 0, -1.2]], n = H.length, V = [...H, ...H.map(([x, y, z]) => [-x, y, z])], both = f => [f, f.map(i => i + n)]
  plates(k, V, [...both([0, 1, 2, 3, 4, 5, 6]), ...both([6, 5, 7]), ...both([3, 8, 4]), [0, n, n + 1, 1], [1, n + 1, n + 2, 2], [2, n + 2, n + 3, n + 8, 8, 3], [0, 6, 7, n + 7, n + 6, n]], { b: .03 }); const id = k.piece
  A.prism(k, [[1.02, .02], [1.22, .02], [1.31, .1], [1.355, .22], [1.36, .32], [1.33, .44], [1.26, .53], [1.14, .61], [1.02, .61]], { w: 2.0, b: .016 })
  k.mirror(() => k.at(.99, .3, 1.06, () => X(k, [[.29, 0], [.24, .05], [.12, .085], [0, .095]], { n: 16, hi: [1] })))
  return id
}
/** Its wall for A.onWall: s 1 the left, -1 the right one. */
export const wallLuchs = (s = 1) => [[SIDE(0) * s, 0, 1.12], [SIDE(0) * s, 0, -1.0], [SIDE(.7) * s, .7, -1.0], [SIDE(.7) * s, .7, 1.12]]
/** What is on it: a round lid each for commander (left) and gunner with its periscope, a vent, a rail, hooks, the hatch in the back plate, a box on the left back corner, the 2 m aerial for the voice radio, a vision flap on the right. */
export function turretKitLuchs(k) {
  const R = (x, z, fn) => A.on(k, [x, z > .04 ? .75 - (z - .04) * .139 : .75 + (z - .04) * .02, z], z > .04 ? [0, 1, .139] : [0, 1, -.02], fn)
  const eye = () => { A.prism(k, [[-.09, 0], [.1, 0], [.1, .12], [-.05, .12]], { w: .2, b: .012 }); k.at(0, .065, .102, () => A.brick(k, .14, .06, .01, { m: 'glass' })) }
  R(.43, -.42, () => { k.lathe([[.4, 0], [.4, .025], [.36, .04]], { n: 20, hi: [1] }); k.lathe([[.35, .03], [.35, .06], [.32, .075], [0, .08]], { n: 20, hi: [1] }); k.at(-.02, .07, .14, eye); k.at(0, .05, -.36, () => A.brick(k, .22, .07, .12)) })
  R(-.42, -.3, () => { k.lathe([[.31, 0], [.31, .03], [.28, .045], [0, .05]], { n: 18, hi: [1] }); k.at(0, .04, .1, eye); k.at(0, .03, -.29, () => A.brick(k, .2, .06, .1)) })
  R(0, -.62, () => k.lathe([[.13, 0], [.13, .03], [.1, .045], [0, .045]], { n: 12, hi: [1] })); R(-.02, .55, () => { A.brick(k, .2, .11, .17, { foot: true }); k.at(-.101, .055, 0, () => A.brick(k, .008, .07, .12, { m: 'ink' })) })
  R(-.36, -.84, () => k.tube([[-.42, 0, 0], [-.42, .1, 0], [-.36, .13, 0], [.36, .13, 0], [.42, .1, 0], [.42, 0, 0]], .022, { n: 5, m: 'main', step: 1 }))
  const B = (x, y, fn) => A.on(k, [x, y, -1.2 + y * .37], [0, .347, -.938], fn)
  B(0, .37, () => { k.plate([[-.66, -.24], [-.6, .24], [.6, .24], [.66, -.24]], .035, { b: .012 }); k.at(0, .035, .05, () => A.handle(k, .2, .07)); k.one(() => { for (const x of [-.48, .48]) k.at(x, .03, -.24, () => { A.brick(k, .2, .06, .1); k.rod(.035, .22, { axis: 'x', m: 'main', n: 6 }) }); for (const x of [-.72, .72]) for (const z of [-.16, .04]) k.at(x, 0, z, () => bolt(k, .028)) }) })
  k.at(.84, .4, -1.18, () => { A.bin(k, .42, .42, .3, { straps: 0, lidH: .06 }) }, [-.3, -.35, 0]); k.at(.8, .72, -.84, () => unit2m(k))
  for (const s of [1, -1]) A.onWall(k, wallLuchs(s), .13, .82, () => k.tube([[-.05, 0, .02], [-.05, .08, .03], [0, .1, -.02], [.05, .08, .03], [.05, 0, .02]], .022, { n: 5, m: 'main', step: 2 }))
  A.onWall(k, wallLuchs(-1), .76, .52, () => { k.loft([{ y: 0, p: rect(.4, .24, .04) }, { y: .04, p: rect(.4, .24, .04) }, { y: .06, p: rect(.34, .18, .03), hi: true }], { m: 'main' }); k.at(0, .062, 0, () => A.brick(k, .22, .012, .03, { m: 'ink' })) })
  A.onWall(k, wallLuchs(), .64, .74, () => { k.lathe([[.06, 0], [.05, .05], [0, .055]], { n: 9, hi: [1] }) })
  A.on(k, [-.66, .32, 1.36], [0, 0, 1], () => k.lathe([[.035, .003], [0, .003]], { n: 8, m: 'ink' }))
}
/** The 2 cm KwK 38: a sleeve like a cone, the thin barrel, the long flash hider with holes. y = 0 is its axis, z = 0 the trunnions, .95 in front of the middle of the ring. */
export function gun20(k) {
  k.lathe([[.17, .36], [.15, .44], [.115, .5], [.105, .66], [.085, .68]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.085, .675], [.045, .675]], { axis: 'z', n: 12, m: 'ink' })
  k.moving('recoil', [0, 0, .4], () => { k.lathe([[.055, .64], [.052, .76], [.042, .78], [.038, 1.76]], { axis: 'z', n: 10 }); k.lathe([[.038, 1.74], [.056, 1.77], [.056, 1.98], [.07, 2.05], [.076, 2.2], [.05, 2.2], [.045, 2.1], [0, 2.1]], { axis: 'z', n: 12, m: 'frame', hi: [4] }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 1.9, () => k.at(0, .057, 0, () => A.brick(k, .03, .008, .1, { m: 'ink' })), [0, 0, i * PI / 2 + PI / 4]) }) })
  return { mouth: [[0, 0, 2.2]] }
}

// Panzer II Ausf. L "Luchs", number 35, from a wartime photo in the snow: a small tank on large wheels that overlap, the second and the fourth outside; a wide low turret of leaning plates with a thin 20 mm gun, lockers with crosses of ribs on the left, a star aerial on the right.
models['de-panzer-2-luchs'] = { family: 'de-panzer-2', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.patches({ size: 1.6, cover: .36, seed: 31, m: 'panel' }), A.patches({ size: 1.3, cover: .24, seed: 36, m: 'trim' })], off = [2, 0, 7]
  gearLuchs(rig)
  rig.add('body', null, k => {
    A.coat(k, { camo }, () => { tubLuchs(k); boxLuchs(k); fendersLuchs(k); frontLuchs(k); lockersLuchs(k, { mark: () => A.wrapMark(k, u.army, .19) }); backLuchs(k)
      // right: the long flat chest behind the pot of the aerial
      k.at(-1.83, 2.225, -1.05, () => { k.plate(rect(.42, 2.1, .02), .3, { b: .015 }); k.at(-.01, .29, 0, () => k.plate(rect(.46, 2.14, .03), .05, { b: .015 })); k.one(() => { for (const z of [-.6, .6]) k.at(-.22, .24, z, () => A.brick(k, .03, .14, .07)) }) }) })
    const P = (x, z, fn, turn = 0, y = 2.235) => k.at(x, y, z, fn, [0, turn, 0])
    k.mirror(() => P(1.66, 2.42, () => A.lamp(k, .17, { foot: .14 })))
    // left: a long bar along the edge in clamps and a staff beside it; on both sides a rod with a white ball; right, before the lamp, a flat box
    P(2.0, 0, () => { k.lathe([[0, .72], [.028, .74], [.028, 2.8], [0, 2.86]], { axis: 'z', m: 'frame', n: 7 }); k.one(() => { for (const z of [1.0, 1.9]) k.at(0, 0, z, () => A.brick(k, .11, .12, .06, { m: 'main' })) }) }, 0, 2.285); P(1.83, 0, () => { k.lathe([[0, .74], [.035, .74], [.035, 2.1], [0, 2.1]], { axis: 'z', m: 'trim', n: 7 }); k.lathe([[0, 2.0], [.05, 2.0], [.05, 2.14], [0, 2.16]], { axis: 'z', m: 'metal', n: 7 }) }, 0, 2.285)
    k.mirror(() => k.at(2.05, 2.18, 2.72, () => { k.rod(.014, .36, { axis: 'y', m: 'frame', n: 5 }); k.at(0, .38, 0, () => k.lathe([[0, -.032], [.03, -.012], [.03, .012], [0, .032]], { n: 7, m: 'accent' })) }))
    A.coat(k, { camo }, () => A.on(k, [-1.76, 2.2, 2.9], [0, .985, .17], () => { k.plate(rect(.64, .5, .02), .2, { b: .015 }); k.at(0, .19, 0, () => k.plate(rect(.68, .54, .03), .045, { b: .014 })); k.one(() => { for (const x of [-.18, .18]) k.at(x, .17, .265, () => A.brick(k, .06, .13, .03)) }) })); P(-1.95, 1.6, () => A.tool(k, 'shovel', .85)); P(-1.68, 1.5, () => A.tool(k, 'crank', .7)); P(-1.66, -2.95, () => A.tool(k, 'jack', .75), PI)
    k.at(-1.83, 2.44, .42, () => { k.at(.12, .1, 0, () => A.brick(k, .2, .16, .2)); starAerial(k, { h: 2.05, arm: .86 }) })
  })
  const tur = rig.node(null, [0, 2.835, 0]), g = rig.node(tur, [.03, .33, .95])
  rig.add('turret', tur, k => A.coat(k, { camo, off }, () => { const id = turretLuchs(k); turretKitLuchs(k); for (const s of [1, -1]) A.onWall(k, wallLuchs(s), s > 0 ? .37 : .4, .62, () => white35(k, id)) }))
  rig.main = rig.add('main', g, k => gun20(k))
  rig.add('secondary', g, k => { k.at(.63, 0, 0, () => { k.lathe([[.085, .38], [.065, .43], [.06, .5], [0, .5]], { axis: 'z', n: 10 }); k.lathe([[.032, .48], [.032, .66], [.022, .67], [.022, .72], [0, .72]], { axis: 'z', n: 7, m: 'frame' }) }); return { mouth: [[.63, 0, .72]] } })
  return { tur, gun: g }
} }

// ================================================================ the Ausf. C and what was built on it. From here all numbers are metres, drawn inside real()
const M = A.M, Z = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** The pointed heads of the armour bolts. */
const cone = (k, r = .018) => k.lathe([[r * 1.05, 0], [r * .9, r * .25], [0, r]], { n: 7 })
/** One link of the 300 mm track: the pin with its bolts, a rail in the middle and one on each side with two windows between them, two half-round ears that stand inside on both sides of the wheels. In units. */
export const linkII = (k, w, p) => {
  const b = p / 2, h = .026, face = (a, c, d, e, n) => k.quad(a, c, d, e, n)
  X(k, [[.031, -w / 2 - .016], [.031, w / 2 + .016], [0, w / 2 + .02]], { n: 5, m: 'metal' }); A.begin(k, 'frame')
  for (const [x, t, s] of [[.41, .07, 1], [0, .07, 0], [-.41, .07, -1]]) {
    const a = x * w - t / 2, c = x * w + t / 2
    face([a, h, 0], [c, h, 0], [c, h, -p], [a, h, -p], [0, 1, 0]); face([a, -h, -p], [c, -h, -p], [c, -h, 0], [a, -h, 0], [0, -1, 0])
    if (s >= 0) face([c, -h, -p], [c, h, -p], [c, h, 0], [c, -h, 0], [1, 0, 0]); if (s <= 0) face([a, -h, 0], [a, h, 0], [a, h, -p], [a, -h, -p], [-1, 0, 0])
  }
  face([-w * .41, h, -b + .02], [w * .41, h, -b + .02], [w * .41, h, -b - .02], [-w * .41, h, -b - .02], [0, 1, 0])
  for (const s of [1, -1]) { const x = s * .28 * w, P = [[.95, -.01], [.8, -.085], [.35, -.125], [-.35, -.125], [-.8, -.085], [-.95, -.01]].map(([a, y]) => [y, -b + a * b * .86]); for (const e of [s]) for (const [i, j, l, m] of [[0, 1, 4, 5], [1, 2, 3, 4]]) { const q = [i, j, l, m].map(n => [x + e * .012, ...P[n]]); face(...(e > 0 ? q : q.reverse()), [e, 0, 0]) } }
}
/** A road wheel: a 98 mm tyre with a groove on a smooth domed disc, the hub cap with six bolts. */
export function wheelII(k) {
  X(k, [[.222, -.049], [.272, -.047], [.275, -.005], [.268, 0], [.275, .005], [.272, .047], [.222, .049]], { m: 'rubber', n: 20 }); X(k, [[0, -.05], [.224, -.046]], { m: 'frame', n: 12 })
  X(k, [[.224, .049], [.214, .052], [.2, .03], [.08, .052]], { n: 20, hi: [0] }); X(k, [[.078, .045], [.076, .07], [.045, .078], [.04, .09], [0, .092]], { n: 10, hi: [1] }); k.one(() => ring(6, a => k.at(.074, Math.cos(a) * .06, Math.sin(a) * .06, () => X(k, [[.011, 0], [0, .014]], { n: 4 }))))
}
/** The drive wheel: a smooth disc with 24 teeth, holes around its edge, a raised ring with sixteen bolts. */
export function sprocketII(k) {
  X(k, [[0, -.05], [.33, -.05], [.345, -.03], [.345, -.005], [.33, .012], [.3, .03], [.175, .05], [.17, .062], [.14, .064], [.13, .052], [0, .05]], { n: 26, hi: [3, 6] }); A.studs(k, 16, .155, .062, .012)
  k.one(() => ring(24, a => { k.at(-.012, Math.cos(a) * .342, Math.sin(a) * .342, () => k.loft([{ y: 0, p: rect(.022, .055) }, { y: .05, p: rect(.016, .014) }], { m: 'metal', low: false }), [a, 0, 0]) }))
  k.one(() => ring(24, a => put(k, [.028, Math.cos(a) * .314, Math.sin(a) * .314], [1, 0, 0], () => k.lathe([[.011, .002], [0, .002]], { n: 5, m: 'ink' })), .13))
}
/** The open idler: a wide rim, eight T-shaped spokes, a short stub on the rim between every two of them, a hub with eight bolts. */
export function idlerII(k) {
  X(k, [[.28, -.06], [.335, -.06], [.335, -.045], [.315, -.035], [.315, .035], [.335, .045], [.335, .06], [.28, .06], [.28, -.06]], { n: 24, hi: [6] })
  k.one(() => ring(8, a => { k.at(0, 0, 0, () => { k.loft([{ y: .06, p: rect(.02, .03).map(([x, z]) => [x + .03, z]) }, { y: .285, p: rect(.02, .05).map(([x, z]) => [x + .045, z]) }], { top: false, low: false }); k.at(-.005, .17, 0, () => brick(k, .08, .23, .012)) }, [a, 0, 0]); k.at(0, 0, 0, () => k.loft([{ y: .2, p: rect(.05, .006) }, { y: .285, p: rect(.09, .03) }], { top: false }), [a + PI / 8, 0, 0]) }))
  X(k, [[0, -.07], [.085, -.07], [.085, .06], [.075, .07], [.05, .072], [.045, .095], [0, .1]], { n: 14, hi: [2, 4] }); A.studs(k, 8, .066, .07, .01)
}
/** The closed idler of later ones: a domed disc inside the same rim. */
export function idlerDiscII(k) {
  X(k, [[.28, -.06], [.335, -.06], [.335, -.045], [.315, -.035], [.315, .035], [.335, .045], [.335, .06], [.28, .06], [.28, -.06]], { n: 24, hi: [6] }); X(k, [[.25, -.01], [.25, .022], [.13, .06], [.12, .068], [.035, .09], [.03, .105], [0, .106]], { n: 22, hi: [1, 3] }); X(k, [[0, -.03], [.25, -.03]], { n: 14, m: 'frame' })
  k.one(() => ring(6, a => k.at(0, 0, 0, () => k.at(.0, .265, 0, () => brick(k, .06, .06, .014)), [a, 0, 0])))
}
const rollerII = k => { X(k, [[0, -.05], [.108, -.05], [.108, .045], [.1, .05]], { m: 'rubber', n: 16 }); X(k, [[.085, .048], [.07, .056], [.04, .06], [.036, .078], [0, .08]], { n: 12 }) }
/** What holds one wheel: the crank arm, the tall clamp above its pivot, a fan of leaves that runs back and up to a small roller on the hull. z: the axle. x = 0 is the middle of the track. */
export function springII(k, z) {
  const P = (a, b) => [z + a, b]
  k.at(-.15, 0, 0, () => A.prism(k, [P(.33, .43), P(.35, .5), P(.31, .685), P(.18, .7), P(.165, .6), P(.2, .5), P(.24, .42)], { w: .11, b: .008 })); k.at(-.095, .455, z + .28, () => X(k, [[.045, -.06], [.045, .01], [.025, .016], [.022, .03], [0, .032]], { n: 10 })); beam2(k, [-.1, .44, z + .27], [-.1, .325, z], .05, .075); k.at(0, .325, z, () => X(k, [[.035, -.13], [.035, -.045]], { n: 8 }))
  k.one(() => { for (const s of [1, -1]) k.at(-.15 + s * .035, .695, z + .245, () => k.lathe([[.014, 0], [.014, .02], [0, .024]], { n: 5 })) })
  for (let i = 0; i < 6; i++) { const e = -.36 + i * .07, a = [-.15, .675 - i * .0145, z + .2], b = [-.15, .675 - i * .0145 + (.2 - e) * (.3 - i * .012), z + e]; beam2(k, a, b, .075, .0125) }
  beam2(k, [-.15, .69, z - .08], [-.15, .83, z - .12], .09, .03); k.at(-.15, .855, z - .28, () => X(k, [[0, -.09], [.045, -.09], [.045, .04], [.03, .045], [0, .05]], { n: 11, hi: [2] })); k.at(-.2, .88, z - .28, () => brick(k, .05, .12, .09))
}
const beam2 = (k, a, b, w, h) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d); k.at(...a.map((v, i) => v + d[i] / 2), () => brick(k, w, h, l), [-Math.asin(d[1] / l), Math.atan2(d[0], d[2]), 0]) }
/** The whole running gear. axles, rollers: where they sit along Z; front, back: drive wheel and idler [z, y]; disc: the closed idler. */
export const gearII = (rig, { axles = [1.19, .56, -.055, -.67, -1.3], rollers = [1.07, .24, -.45, -1.155], front = [1.85, .662], back = [-1.97, .565], disc = false } = {}) => { const u = v => v * M, w = fn => k => real(k, () => fn(k)); return A.gear(rig, {
  half: u(.94), w: u(.3), pitch: u(.0925), in: u(.034), link: linkII, sag: .04, road: [{ at: axles.map(u), y: u(.322), r: u(.275), look: w(wheelII) }],
  sprocket: { at: front.map(u), r: u(.352), look: w(sprocketII) }, idler: { at: back.map(u), r: u(.335), look: w(disc ? idlerDiscII : idlerII) }, rollers: { at: rollers.map((q, i) => [u(q), u(.89 - i * .014)]), r: u(.108), look: w(rollerII) },
  still: k => real(k, () => { for (const z of axles) springII(k, z); rollers.forEach((z, i) => k.at(0, .89 - i * .014, z, () => X(k, [[.028, -.24], [.028, -.05]], { n: 7 }))); k.at(0, back[1], back[0], () => X(k, [[.05, -.25], [.05, -.06]], { n: 9 })) }),
}) }

// ---------------------------------------------------------------- its hull
const NOSE = [[2.25, .915], [2.165, .53], [2.08, .4], [1.92, .33]], TAIL = [[-1.63, .34], [-2.13, .56], [-2.33, .9], [-2.15, 1.12]], onNoseII = (k, x, z, fn) => put(k, [x, .915 + (2.25 - z) * .2566, z], [0, .9686, .2486], fn)
/** The lower hull of the Ausf. C with the welded extra plates: a sharp upper edge, a flat leaning nose plate, the long sloped plate over the gear box with its hatch, the housings of the drive, the tow hooks. */
export function lowerII(k) {
  A.prism(k, [...NOSE, ...TAIL, [1.4, 1.133]], { w: 1.4, b: .01 })
  k.mirror(() => {
    k.at(.69, .662, 1.85, () => { X(k, [[.33, 0], [.33, .03], [.3, .06], [.2, .075], [0, .08]], { n: 20, hi: [1] }); A.studs(k, 12, .285, .066, .012) })
    onNoseII(k, .585, 2.19, () => { k.plate(A.oblong(.1, .15, .02), .014, { b: .004 }); k.one(() => { for (const x of [-.025, .03]) k.at(x, .012, .04, () => cone(k, .018)) }) }); put(k, [.585, .83, 2.235], [0, -.216, .976], () => k.plate(A.oblong(.1, .14, .02), .014, { b: .004 })); pipe(k, [[.585, .99, 2.16], [.585, .985, 2.235], [.585, .925, 2.3], [.585, .85, 2.285], [.585, .8, 2.3]], .021, 'main', 7)
  })
  // the big hatch with round corners before the driver, hinged on the left; the small lid on the right; the plates across
  onNoseII(k, .27, 1.665, () => { k.plate(A.oblong(.58, .41, .11), .012, { b: .004 }); k.one(() => { for (const z of [.14, -.1]) k.at(.3, .006, z, () => { brick(k, .11, .018, .055); X(k, [[.014, -.02], [.014, .02]], { n: 6 }); k.at(.05, .008, 0, () => cone(k, .012)) }) }); pipe(k, [[-.14, .01, -.07], [-.14, .055, -.06], [-.14, .055, .06], [-.14, .01, .07]], .008) })
  onNoseII(k, -.315, 2.085, () => { k.plate(A.oblong(.3, .21, .04), .006, { b: .002 }); k.one(() => { for (const x of [-.1, .1]) k.at(x, .006, 0, () => k.lathe([[.012, .001], [0, .001]], { n: 7, m: 'ink' })) }) }); k.at(0, 1.13, 1.425, () => brick(k, 1.38, .018, .05))
}
/** The long track guards with their raised edge. front: with the round hinged pieces before the drive wheel; the rear flap hangs unless flap is 0. */
export function guardsII(k, { front = true, flap = .5, line = [[2.11, 1.0], [2.0, 1.062], [1.84, 1.112], [1.65, 1.133], [-1.72, 1.122], [-2.2, 1.055]], x1 = 1.11, y = 1.129, ribs = [[1.6, 1.15], [-.75, -1.65]] } = {}) {
  const L = front ? [[2.235, .925], [2.18, .965], ...line] : line, e = line[line.length - 1]
  k.mirror(() => {
    bent(k, L, .7, x1, .01, { soft: true }); bent(k, L.map(([z, y]) => [z, y + .001]), x1 - .006, x1 + .006, .045, { soft: true }); k.at(.9, e[1], e[0] - .01, () => { X(k, [[.011, -.19], [.011, .19]], { n: 6 }); k.at(0, -.08, -.1, () => brick(k, .4, .008, .22), [-flap, 0, 0]) })
    plain(k, () => { for (const [a, b] of ribs) for (let z = a; z > b; z -= .11) seam(k, [.74, y - (1.65 - z) * .0033, z], [x1 - .03, y - (1.65 - z) * .0033, z - .11], [0, 1, 0], .005, 'panel') })
    for (const z of [1.62, .7, -.2, -1.2, -1.9]) beam2(k, [.7, .97, z], [x1 - .03, 1.1, z], .02, .012)
  })
}
/** The box over the hull, 29 cm high: a front plate left of the middle, a slanted plate on its right, the left wall that widens to the back. And the engine part: high with two long doors on the right, flat on the left. Returns the ids { box, engine }. */
const UP = [[.72, 1.385, .725, 1.352], [-.26, 1.385, -.25, 1.352], [-.72, .9, -.715, .845], [-.7, -.69, -.7, -.69], [.985, -.69, .96, -.68], [.985, .42, .955, .3]]
export function boxII(k) {
  const n = UP.length, V = [...UP.map(([x, z]) => [x, 1.128, z]), ...UP.map(([, , x, z]) => [x, 1.43, z])], id = {}
  plates(k, V, [...UP.map((_, i) => [i, (i + 1) % n, (i + 1) % n + n, i + n]), UP.map((_, i) => i + n)], { b: .008 }); id.box = k.piece
  k.at(-.305, 0, 0, () => A.prism(k, [[-.68, 1.13], [-.68, 1.43], [-2.145, 1.207], [-2.16, 1.19], [-2.16, 1.12]], { w: .8, b: .008 })); id.engine = k.piece
  k.at(.395, 1.135, -1.42, () => brick(k, .6, .03, 1.47)); return id
}
const onEng = (k, x, z, fn) => put(k, [x, 1.43 + (z + .68) * .1522, z], [0, .9886, -.1505], fn), onFrontII = (k, x, y, fn) => put(k, [x, y, 1.385 - (y - 1.128) * .109], [0, .1086, .9941], fn), onLeftII = (k, z, y, fn) => { const t = (1.385 - z) / .965, x = .72 + Math.min(1, t) * .265 - (y - 1.128) * .04; put(k, [x, y, z], z > .42 ? [.962, .1, .265] : [.996, .083, 0], fn) }, onSlantII = (k, u, y, fn) => { const x = -.26 - u * .46, z = 1.385 - u * .485 - (y - 1.128) * .14; put(k, [x, y, z], [-.715, .13, .687], fn) }
/** A vision flap with its two hinge blocks and the cast hood below, as before the driver. */
function visorII(k) { k.plate(A.oblong(.36, .15, .02), .01, { b: .003 }); for (const s of [1, -1]) k.at(s * .092, 0, .045, () => { k.plate(A.oblong(.13, .07, .015), .03, { b: .005 }); k.one(() => { for (const x of [-.038, .038]) k.at(x, .028, .01, () => cone(k, .014)) }); k.at(0, .03, -.045, () => brick(k, .045, .03, .06)) }); k.loft([{ y: .008, p: rect(.36, .085, .01).map(([x, z]) => [x, z - .045]) }, { y: .06, p: rect(.33, .05, .01).map(([x, z]) => [x, z - .05]), hi: true }], { low: false }); k.at(0, .035, -.012, () => brick(k, .26, .02, .008, { m: 'ink' })) }
/** A plain flap with a slit, closed. */
export const flapII = (k, w = .3, l = .2) => { k.plate(A.oblong(w + .03, l + .03, .03), .006, { b: .002 }); k.at(0, .006, 0, () => k.plate(A.oblong(w, l, .025), .016, { b: .004 })); k.at(0, .023, 0, () => brick(k, w * .42, .004, .01, { m: 'ink' })); k.one(() => { for (const x of [-.045, .045]) k.at(x, .022, l * .28, () => cone(k, .01)) }) }
/** What is on that box: visor and two holes before the driver, flaps in the slanted plate and the left wall, bolts of the extra plates, the strips that keep splinters from the turret ring, lifting hooks, the locker on the right. */
export function boxKitII(k) {
  onFrontII(k, .26, 1.245, () => visorII(k)); k.one(() => { for (const x of [-.032, .032]) onFrontII(k, .26 + x, 1.385, () => k.lathe([[.011, .001], [0, .001]], { n: 8, m: 'ink' })) }); k.one(() => { for (const [x, y] of [[-.2, 1.39], [-.2, 1.17], [-.07, 1.28], [.56, 1.28], [.665, 1.39], [.665, 1.17]]) onFrontII(k, x, y, () => cone(k, .02)) })
  onSlantII(k, .5, 1.28, () => flapII(k, .28, .19)); k.one(() => { for (const u of [.1, .88]) for (const y of [1.17, 1.385]) onSlantII(k, u, y, () => cone(k, .019)) }); onLeftII(k, 1.02, 1.3, () => flapII(k, .3, .19))
  const T = [[.72, 1.07], [.18, 1.17], [-.44, 1.03], [-.6, .55]]; for (let i = 0; i < 3; i++) strip(k, T[i], T[i + 1]); for (const [a, b] of [[[.8, .98], [.86, .45]], [[.62, -.45], [.2, -.55]]]) strip(k, a, b)
  k.one(() => { for (const [x, z] of [[.84, .98], [-.62, .88], [.8, -.55], [-.55, -.58]]) k.at(x, 1.432, z, () => hook(k)) })
  // the locker on the right guard with its two lids and the four clips
  const B = [[-.745, .94], [-1.095, .88], [-1.09, -.42], [-.72, -.42]], top = [[-.745, .86], [-1.05, .82], [-1.045, -.4], [-.72, -.4]]; plates(k, [...B.map(([x, z]) => [x, 1.128, z]), ...top.map(([x, z]) => [x, 1.4, z])], [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]], { b: .006 }); const id = k.piece
  for (const [z, l] of [[.505, .58], [-.1, .6]]) k.at(-.89, 1.4, z, () => { k.plate(A.oblong(.34, l, .01), .016, { b: .004 }); k.one(() => { for (const e of [-.19, .19]) k.at(-.168, -.02, e, () => { brick(k, .014, .07, .035); k.at(-.008, -.02, 0, () => brick(k, .012, .05, .016, { m: 'metal' })) }) }) }); return id
}
const strip = (k, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); k.at((a[0] + b[0]) / 2, 1.43, (a[1] + b[1]) / 2, () => A.prism(k, [[-.035, 0], [-.012, .055], [.005, .055], [.022, 0]], { w: l + .01, b: .003 }), [0, Math.atan2(-d[1], d[0]), 0]) }
const hook = k => { k.plate(A.oblong(.07, .045, .01), .008, { b: 0 }); k.at(0, .03, 0, () => brick(k, .05, .045, .012)); k.at(.022, .05, 0, () => brick(k, .03, .014, .012)) }
/** The engine part: two doors with hinges and hooks, the grating before the back edge, the openings along the right side; on the flat left half two gratings and a filler. The back: smoke candles in their armoured box, silencer behind its jacket, coupling, lamp. mark(): what is painted on the box. */
export function backII(k, { mark, holes = true } = {}) {
  onEng(k, -.24, -1.2, () => { k.plate(A.oblong(.62, 1.06, .04), .01, { b: .003 }); k.at(0, .011, -.02, () => brick(k, .62, .003, .008, { m: 'ink' })); k.at(0, .02, .0, () => brick(k, .06, .02, .09)); k.one(() => { for (const z of [.53, -.53]) for (const x of [-.16, .16]) k.at(x, .008, z, () => { brick(k, .1, .016, .1); X(k, [[.015, -.045], [.015, .045]], { n: 6 }); for (const q of [-.035, .035]) k.at(0, .008, q, () => cone(k, .012)) }) }) })
  const grate = (w, l, n, c) => { brick(k, w, .006, l, { m: 'ink' }); k.one(() => { for (const s of [1, -1]) { k.at(s * w / 2, .004, 0, () => brick(k, .014, .012, l)); k.at(0, .004, s * l / 2, () => brick(k, w, .012, .014)) } for (let i = 1; i < n; i++) k.at(-w / 2 + i * w / n, .004, 0, () => brick(k, .007, .01, l)); for (let i = 1; i < c; i++) k.at(0, .004, -l / 2 + i * l / c, () => brick(k, w, .01, .007)) }) }
  onEng(k, -.37, -1.96, () => grate(.5, .27, 11, 2)); k.at(.44, 1.151, -1.93, () => grate(.37, .2, 7, 2)); k.at(.6, 1.151, -.95, () => grate(.13, .27, 2, 7)); k.at(.35, 1.15, -1.45, () => { k.plate(A.oblong(.3, .42, .03), .01, { b: .003 }); k.at(0, .01, .1, () => k.lathe([[.05, 0], [.045, .02], [0, .024]], { n: 10 })) })
  put(k, [-.706, 1.14, -1.18], [-1, 0, 0], () => { k.plate([[-.62, -.01], [.63, -.01], [.63, .1], [-.62, .005]], .002, { m: 'ink', b: 0 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(-.36 + i * .25, .004, .005 + (i + 1) * .01, () => brick(k, .012, .01, .02 + i * .024)) }) }); k.at(-.305, 1.125, -2.165, () => brick(k, .8, .012, .05)); k.at(.395, 1.125, -2.165, () => brick(k, .6, .012, .05)); rivets(k, [-.64, 1.131, -2.17], [.64, 1.131, -2.17], 9, [0, 1, 0], .012)
  // the back
  k.at(.32, .955, -2.33, () => { k.box(.58, .28, .2, { b: .01 }); const id = k.piece; if (mark) put(k, [-.01, 0, -.101], [0, 0, -1], () => painted(k, id, mark)); k.one(() => { for (const x of [-.24, .24]) put(k, [x, .1, -.1], [0, 0, -1], () => cone(k, .012)) }) })
  k.at(-.31, .935, -2.36, () => { X(k, [[0, -.3], [.1, -.3], [.125, -.27], [.125, .27], [.1, .3], [0, .3]], { m: 'frame', n: 16 }); k.at(.0, 0, 0, () => A.arc(k, [.137, .143], [-.24, .24], [PI * .55, PI * 1.5], { n: 9, axis: 'y' }), [0, 0, -PI / 2]); if (holes) plain(k, () => k.one(() => { for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const a = -.95 + j * .36; put(k, [-.21 + i * .05 + (j % 2) * .025, Math.sin(a) * .1445, -Math.cos(a) * .1445], [0, Math.sin(a), -Math.cos(a)], () => { A.begin(k, 'ink'); k.quad([-.011, .001, .011], [.011, .001, .011], [.011, .001, -.011], [-.011, .001, -.011], [0, 1, 0]) }) } })) })
  pipe(k, [[-.6, .96, -2.36], [-.68, .96, -2.38], [-.73, .93, -2.42]], .032, 'frame', 9)
  put(k, [0, .62, -2.17], [0, -.5, -.866], () => { k.plate(A.oblong(.3, .24, .04), .016, { b: .004 }); for (const s of [1, -1]) k.at(0, .07, s * .035, () => brick(k, .1, .12, .018)); k.at(0, .085, .07, () => k.lathe([[.014, -.17], [.014, 0], [.022, .005], [0, .02]], { n: 7, m: 'metal' })) }); k.mirror(() => put(k, [.5, .66, -2.2], [0, -.5, -.866], () => { for (const s of [1, -1]) k.at(s * .035, .05, 0, () => A.prism(k, [[-.06, -.05], [.06, -.05], [.04, .05], [-.04, .05]], { w: .016, b: 0 })); X(k, [[.014, -.06], [.014, .06]], { n: 7, m: 'metal' }) }))
  k.at(-.58, 1.17, -2.17, () => { k.box(.1, .07, .05, { b: .01 }); k.at(0, .0, -.027, () => brick(k, .07, .035, .006, { m: 'glow' })) })
}

// ---------------------------------------------------------------- its turret: y = 0 is its foot, z = 0 the middle of the ring
const sideT = (y, z) => .63 - .24 * y - .1152 * (z + .24), ROLL = [[.46, .42], [.58, .4], [.655, .345], [.695, .27], [.7, .19], [.68, .1]]
/** The turret of the Ausf. C: two leaning plates a side that meet in an upright edge behind the middle, a small facet below each end, a roof that falls to the front, a front that is rolled like a drum between two cheeks. Returns the ids of its sides. */
export function turretII(k) {
  const H = [[sideT(0, .15), 0, .15], [.63, 0, -.24], [.51, .5, -.24], [sideT(.5, .08), .5, .08], ...ROLL.map(([z, y]) => [sideT(y, z), y, z]), [.42, .0, .61], [.617, 0, -.42], [.562, .16, -.656], [.49, .5, -.52], [.535, 0, -.72]], n = H.length, V = [...H, ...H.map(([x, y, z]) => [-x, y, z])], both = f => [f, f.map(i => i + n)], m = i => i + n, id = {}
  const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (const s of [0, 1]) id[s ? -1 : 1] = panel(k, a.map(i => V[i + s * n]), { th: .012, inner: null, from: [0, .2, 0], hi: [2] }).id
  plates(k, V, [...both([0, 9, 10]), ...both([1, 11, 12, 13, 2]), ...both([11, 14, 12]), [13, 12, 14, m(14), m(12), m(13)], [2, 13, m(13), m(2)], [2, 3, m(3), m(2)], [3, 4, m(4), m(3)], ...[4, 5, 6, 7, 8].map(i => [i, i + 1, m(i + 1), m(i)]), [9, 10, m(10), m(9)]], { b: .006 })
  return id
}
/** What is on it: the cheeks beside the moving part, the strip with bolts above it, visors in front and in the walls, the flat cupola with its eight glass blocks and lid, hooks, the pistol flap behind. right: how many visors in the right wall. */
export function turretKitII(k) {
  const L = ROLL.map(([z, y]) => [z + .009, y + .007]); for (const [x0, x1] of [[.325, .47], [-.47, -.285]]) bent(k, L, x0, x1, .02, { soft: true }); k.one(() => { for (const x of [.4, -.38]) for (const [y, z, a] of [[.15, .714, 0], [.385, .625, .6]]) put(k, [x, y, z], [0, a, 1], () => cone(k, .016)) })
  k.at(.02, .445, .4, () => { brick(k, .58, .014, .07); k.one(() => { for (let i = 0; i < 6; i++) k.at(-.25 + i * .1, .007, 0, () => cone(k, .01)) }) }, [.21, 0, 0]); k.one(() => { for (const x of [-.3, -.05, .2, .33]) put(k, [x, .05, .65], [0, -.5, .87], () => cone(k, .015)) })
  // the two visors of the drum: a small one beside the machine gun, the gunner's
  const F = (x, y, fn) => put(k, [x, y, .702], [0, .1, 1], fn); for (const [x, w] of [[-.2, .1], [.07, .19]]) F(x, .27, () => { k.plate(A.oblong(w, .13, .02), .02, { b: .005 }); k.at(0, .022, -.01, () => brick(k, w * .6, .004, .012, { m: 'ink' })) }); F(-.095, .24, () => k.lathe([[.011, .003], [0, .003]], { n: 7, m: 'ink' }))
  for (const [s, z, y, w] of [[-1, -.36, .27, .2], [-1, .28, .25, .22], [1, -.38, .27, .2]]) { const x = z > -.24 ? sideT(y, z) : .63 - .24 * y - (-.24 - z) * .0714; put(k, [s * x, y, z], z > -.24 ? [s * .967, .232, .111] : [s * .969, .233, -.07], () => flapII(k, w, .14)) }
  put(k, [0, .22, -.632], [0, .371, -.928], () => { k.plate(A.oblong(.26, .17, .03), .018, { b: .005 }); k.at(0, .02, 0, () => brick(k, .12, .005, .01, { m: 'ink' })); k.one(() => { for (const x of [-.06, .06]) k.at(x, .018, .05, () => cone(k, .011)) }) })
  k.one(() => { for (const [x, y, z] of [[.4, .47, .2], [-.4, .47, .2], [.05, .42, -.56]]) k.at(x, y, z, () => hook(k)) })
  k.at(-.03, .5, -.2, () => {
    k.lathe([[.34, 0], [.34, .022], [.3, .026]], { n: 24, hi: [1] }); k.lathe([[.3, .02], [.3, .07]], { n: 24, m: 'frame' }); k.one(() => ring(8, a => k.at(Math.sin(a) * .297, .048, Math.cos(a) * .297, () => brick(k, .13, .038, .02, { m: 'glass' }), [0, a, 0]), .2)); k.one(() => ring(8, a => k.at(Math.sin(a) * .31, .046, Math.cos(a) * .31, () => brick(k, .03, .045, .03), [0, a, 0]), .2 + PI / 8)); k.lathe([[.36, .07], [.36, .085], [.245, .085]], { n: 26, hi: [1] })
    k.lathe([[.24, .07], [.24, .1], [.225, .11], [0, .112]], { n: 22, hi: [1] }); k.at(0, .11, .0, () => { pipe(k, [[-.07, 0, .1], [-.065, .035, .1], [.065, .035, .1], [.07, 0, .1]], .008); k.at(0, -.006, .24, () => { brick(k, .12, .03, .06); X(k, [[.017, -.075], [.017, .075]], { n: 7 }) }) })
  })
}
/** The 2 cm KwK 30: a thick root in its ball, the slim barrel that grows thinner, the flash hider like a funnel. y = 0 is its axis, z = 0 the front of the drum. */
export function gunKwK30(k) {
  Z(k, [[.058, -.03], [.058, .03], [.046, .05], [.042, .1], [.036, .105]], { n: 13, hi: [1] })
  k.moving('recoil', [0, 0, 0], () => { Z(k, [[.034, .08], [.03, .3], [.023, .66], [.021, .72]], { n: 11 }); Z(k, [[.021, .7], [.031, .705], [.031, .745], [.022, .75], [.022, .77], [.036, .86], [.03, .86], [.018, .78], [0, .78]], { n: 12, m: 'frame', hi: [2] }) }); return { mouth: [[0, 0, .86 * M]] }
}
/** The machine gun beside it: its jacket with holes. */
export function mgII(k) { Z(k, [[.045, -.03], [.045, .02], [.034, .035]], { n: 11 }); Z(k, [[.026, .03], [.026, .25], [.02, .262], [.02, .285], [.026, .31], [0, .31]], { n: 9, m: 'frame' }); k.one(() => { for (let i = 0; i < 4; i++) for (const a of [.6, 1.6, 2.6]) put(k, [Math.cos(a) * .0262, Math.sin(a) * .0262, .07 + i * .045], [Math.cos(a), Math.sin(a), 0], () => brick(k, .012, .002, .024, { m: 'ink' })) }) ; return { mouth: [[0, 0, .31 * M]] } }

/** The figure 8 in black with a broad white edge, h high, from two rings. */
function eight(k, h, on) {
  painted(k, on, () => k.one(() => { for (const [m, e, y] of [['accent', .022, .009], ['ink', 0, .0115]]) { A.begin(k, m); for (const s of [1, -1]) { const R = h / 4 + .018, c = s * (h / 4 - .016), a = R + e, b = Math.max(.02, R - .058 - e), n = 14; for (let i = 0; i < n; i++) { const p = i / n * PI * 2, q = (i + 1) / n * PI * 2, P = (r, t) => [Math.sin(t) * r * .8, y + (s > 0 ? .0005 : 0), c + Math.cos(t) * r]; k.quad(P(b, p), P(a, p), P(a, q), P(b, q), [0, 1, 0]) } } } }))
}
/** On the guards of number 8. Left: the slanting trough for the aerial, its foot, bar and shovel below; behind it a rack with seven cans. Right: a rolled canvas before the slanted plate, the jack and a small chest behind the locker. Two lamps on brackets, the flat one, spare track and the tow cable on the nose. */
function kit8(k) {
  const P = (x, z, fn, t = 0, y = 1.13) => kit(k, [x, y, z], [0, 1, 0], () => k.at(0, 0, 0, fn, [0, t, 0]))
  beam3(k, [1.075, 1.172, 1.42], [1.05, 1.288, -.58]); k.one(() => { for (const [z, h] of [[.82, .075], [.17, .113], [-.5, .152]]) k.at(1.06, 1.13 + h / 2, z, () => brick(k, .05, h, .03)) })
  k.at(1.03, 1.215, -.69, () => { brick(k, .035, .17, .05); k.at(0, .09, 0, () => { brick(k, .085, .03, .085); k.at(0, .015, 0, () => rod2m(k)) }) })
  P(1.05, .15, () => A.tool(k, 'bar', .8)); P(1.0, .42, () => A.tool(k, 'shovel', .62))
  // the rack: two cans side by side along the edge, five across
  for (const z of [-.95, -1.31]) k.at(1.0, 1.14, z, () => canI(k), [0, PI / 2, 0]); for (let i = 0; i < 5; i++) k.at(.93, 1.14, -1.6 - i * .168, () => canI(k))
  for (const y of [1.17, 1.42]) { k.at(1.105, y, -1.57, () => brick(k, .012, .035, 1.66)); for (const z of [-.74, -2.4]) k.at(.9, y, z, () => brick(k, .42, .035, .012)) } k.one(() => { for (const z of [-.74, -1.5, -2.4]) k.at(1.105, 1.29, z, () => brick(k, .016, .32, .03)) })
  // lamps, each on an upright strip across the guard
  k.mirror(() => { k.at(.98, 1.14, 1.78, () => { A.prism(k, [[-.14, 0], [.14, 0], [.19, .03], [.06, .05], [-.14, .02]], { w: .008, b: 0 }) }, [0, -PI / 2 - .1, 0]); P(.9, 1.74, () => A.lamp(k, .14, { foot: .12 })) }); P(.82, 2.0, () => A.notek(k), 0, 1.06)
  for (let i = 0; i < 14; i++) onNoseII(k, -.6 + i * .0925, 2.06, () => k.at(0, .03, 0, () => linkII(k, .3 * M, .0925 * M), [0, PI / 2, 0], [1 / M, 1 / M, 1 / M]))
  for (const e of [0, .025]) pipe(k, [[-.55, .95, 2.24], [-.6, .87, 2.28 + e], [-.42, .78 - e, 2.245 + e], [-.1, .74 - e, 2.235 + e], [.25, .78 - e, 2.245 + e], [.5, .86 - e, 2.265 + e], [.6, .88, 2.3 + e], [.62, .8, 2.27]], .012, 'metal', 5)
  // the rolled canvas, straps around it
  k.at(-.45, 1.205, 1.53, () => { X(k, [[0, -.32], [.08, -.33], [.11, -.28], [.095, -.12], [.112, .04], [.096, .18], [.108, .28], [.08, .33], [0, .32]], { n: 11, m: 'panel' }); for (const x of [-.2, .2]) k.at(x, 0, 0, () => X(k, [[.113, -.016], [.113, .016]], { n: 11, m: 'frame' })) }, [0, .22, 0])
  P(-.93, -1.0, () => A.tool(k, 'jack', .8)); k.at(-.92, 1.13, -1.62, () => { k.box(.3, .17, .55, { b: .008 }); k.at(0, .09, 0, () => k.plate(A.oblong(.32, .57, .01), .014, { b: .004 })) ; k.one(() => { for (const z of [-.16, .16]) k.at(-.155, .05, z, () => brick(k, .012, .07, .03, { m: 'metal' })) }) }, [0, 0, 0]); P(-1.0, 1.35, () => A.tool(k, 'extinguisher', .8))
  k.at(-.835, 1.41, -.51, () => k.at(0, 0, 0, () => wheelII(k), [0, PI / 2, 0]))
}
const beam3 = (k, a, b) => { beam2(k, a, b, .09, .012); for (const s of [1, -1]) beam2(k, a.map((v, i) => i ? v + (i === 1 ? .03 : 0) : v + s * .045), b.map((v, i) => i ? v + (i === 1 ? .03 : 0) : v + s * .045), .01, .07) }

// Panzer II Ausf. C number 8 of the Afrika Korps, near the coast road in Libya, spring 1941 (from a wartime photo of its left front): five large road wheels on fans of leaf springs, four rollers, the turret left of the middle with a front like a drum and two thin barrels side by side, the welded sharp nose, a slanting trough for the aerial on the left and seven cans behind it.
models['de-panzer-2-c'] = { family: 'de-panzer-2', real: true, paint: GREY, paints: { dak: DAK }, build(rig, u) {
  const camo = u.army === 'dak' ? [A.patches({ size: .8, cover: .13, seed: 27, long: 1.6 })] : [], mark = (k, r) => A.wrapMark(k, u.army === 'dak' ? 'dak' : 'de', r)
  gearII(rig, { disc: true })
  rig.add('body', null, k => { real(k, () => A.coat(k, { camo }, () => { lowerII(k); guardsII(k, { front: false, flap: -.15 }); const wall = boxII(k).box, id = boxKitII(k); onLeftII(k, .03, 1.292, () => painted(k, wall, () => mark(k, .112))); backII(k, { mark: () => mark(k, .115) }); put(k, [-1.072, 1.262, .3], [-.988, .155, 0], () => painted(k, id, () => mark(k, .11))) })); real(k, () => kit8(k)) })
  const tur = rig.node(null, [.2 * M, 1.43 * M, .3 * M]), g = rig.node(tur, [.29 * M, .265 * M, .69 * M])
  rig.add('turret', tur, k => real(k, () => A.coat(k, { camo, off: [1, 0, 3] }, () => { const id = turretII(k); turretKitII(k); for (const s of [1, -1]) put(k, [s * sideT(.24, .0), .24, .0], [s * .967, .232, .111], () => eight(k, .33, id[s])); binT(k) })))
  rig.main = rig.add('main', g, k => { let r; real(k, () => { r = gunKwK30(k) }); return r })
  const mg = rig.node(g, [-.56 * M, .0, 0]); rig.add('secondary', mg, k => { let r; real(k, () => { r = mgII(k) }); return r })
  return { tur, gun: g }
} }
/** The bin of thin sheet at the back of the turret of number 8, a canvas on it. */
function binT(k) { k.at(.02, .12, -.84, () => { k.box(.86, .3, .22, { b: .008 }); k.at(0, .155, 0, () => k.plate(A.oblong(.89, .25, .01), .014, { b: .004 })); k.at(0, .215, 0, () => X(k, [[0, -.36], [.05, -.37], [.065, -.3], [.06, 0], [.066, .3], [.05, .37], [0, .36]], { n: 9, m: 'panel' })); for (const x of [-.25, .25]) k.at(x, .1, -.115, () => brick(k, .03, .1, .012, { m: 'metal' })) }) }

// ================================================================ the Wespe: the same running gear, three rollers, the engine in the middle, the gun room open above and behind
const YD = 1.455, NOSEW = [2.24, .93], onSlopeW = (k, x, z, fn) => put(k, [x, .93 + (2.24 - z) * .3125, z], [0, .9545, .2983], fn), slopeW = z => .93 + (2.24 - z) * .3125
/** The hull: the nose, one long slope up to the deck over the engine, behind it an open tub with a floor; on both sides a box over the tracks. Returns the ids of the rear walls { 1, -1 }. */
export function hullW(k) {
  const id = {}, B = -.94
  A.prism(k, [NOSEW, [2.155, .545], [2.07, .415], [1.91, .345], [B, .345], [B, YD], [.56, YD]], { w: 1.39, b: .01 })
  for (const s of [1, -1]) { panel(k, [[s * .695, 1.15, B], [s * .695, .345, B], [s * .695, .345, -1.72], [s * .695, .5, -2.2], [s * .695, 1.15, -2.33]], { th: .014, out: [s, 0, 0] }); k.at(s * .69, .662, 2.0, () => k.at(0, 0, 0, () => { X(k, [[.33, 0], [.33, .03], [.3, .06], [.2, .075], [0, .08]], { n: 20, hi: [1] }); A.studs(k, 12, .285, .066, .012) }, [0, s > 0 ? 0 : PI, 0])) }
  panel(k, [[.695, .5, -2.2], [-.695, .5, -2.2], [-.695, 1.15, -2.33], [.695, 1.15, -2.33]], { th: .014, out: [0, 0, -1] }); panel(k, [[.695, .345, -1.72], [-.695, .345, -1.72], [-.695, .5, -2.2], [.695, .5, -2.2]], { th: .012, out: [0, -1, -.3] }); k.at(0, .36, -1.33, () => brick(k, 1.38, .02, .8)); k.at(0, .62, -1.58, () => brick(k, 1.37, .02, 1.28, { m: 'frame' }))
  // the side boxes: a slanted part beside the engine, a straight one beside the gun room, both with a set of louvres
  for (const s of [1, -1]) {
    const P = (x, y, z) => [s * x, y, z], q = [[.695, .56], [1.072, -.32]]; panel(k, [P(.695, 1.145, .56), P(1.072, 1.145, -.32), P(1.072, YD, -.32), P(.695, YD, .56)], { th: .012, out: [s, 0, .4] })
    id[s] = panel(k, [P(1.072, 1.145, -.32), P(1.072, 1.145, -2.335), P(1.072, YD, -2.335), P(1.072, YD, -.32)], { th: .012, out: [s, 0, 0] }).id; panel(k, [P(.695, YD, .56), P(1.072, YD, -.32), P(1.072, YD, -.94), P(.695, YD, -.94)], { th: .01, out: [0, 1, 0] })
    const n = [s * .9193, 0, .3937]; put(k, [s * .906, 1.3, .073], n, () => vents(k, .47, .25, true)); put(k, [s * 1.072, 1.3, -.675], [s, 0, 0], () => vents(k, .64, .25)); seam(k, [s * 1.073, 1.15, -1.0], [s * 1.073, YD, -1.0], [s, 0, 0], .006)
  }
  panel(k, [[1.072, 1.145, -2.335], [-1.072, 1.145, -2.335], [-1.072, YD, -2.335], [1.072, YD, -2.335]], { th: .012, out: [0, 0, -1] })
  // the edge bolts of the deck
  k.one(() => { for (let i = 0; i < 7; i++) for (const s of [1, -1]) k.at(s * .66, YD, .5 - i * .21, () => cone(k, .01)); for (let i = 0; i < 6; i++) k.at(-.55 + i * .22, YD, .52, () => cone(k, .01)) })
}
/** Five slats of sheet over dark openings, w long and h high. round: flush with the plate and with round upper corners; else each slat leans out. */
function vents(k, w, h, round = false) { const q = (h - .016) / 5; k.at(0, .002, 0, () => k.plate(round ? A.oblong(w, h, .035) : rect(w, h), .003, { m: 'ink', b: 0 })); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, round ? .007 : .014, -h / 2 + .002 + (i + .36) * q, () => brick(k, w - .012, .006, q * .68), [round ? 0 : .38, 0, 0]) }) }
/** The driver's box on the slope, left of the middle: a leaning flap with a hood over its slit, hinged above, two facets on the left, one on the right, a door in two halves on its roof. */
export function driverW(k) {
  const T = YD + .003, V = [[.02, slopeW(1.745), 1.745], [.41, slopeW(1.745), 1.745], [.56, slopeW(1.56), 1.56], [.6, T - .008, .57], [-.17, T - .008, .57], [.03, T, 1.565], [.35, T, 1.565], [.455, T, 1.46], [.595, T, .56], [-.16, T, .56]]
  plates(k, V, [[0, 1, 6, 5], [1, 2, 7, 6], [2, 3, 8, 7], [0, 4, 9, 5], [5, 6, 7, 8, 9]], { b: .006 }); const n = [0, .455, .8905], at = (x, y) => [x, y, 1.745 - (y - slopeW(1.745)) * .5108]
  put(k, at(.205, 1.255), n, () => { k.plate([[-.19, -.185], [.19, -.185], [.155, .2], [-.165, .2]], .012, { b: .004 }); k.at(.0, .013, .02, () => brick(k, .26, .004, .035, { m: 'ink' })); k.at(0, .03, .055, () => brick(k, .3, .008, .05), [-.3, 0, 0]); k.one(() => { for (const x of [-.09, .08]) k.at(x, .01, .2, () => { k.plate([[-.045, 0], [-.045, -.035], [0, -.07], [.045, -.035], [.045, 0]], .016, { b: .003 }); k.at(0, .015, .015, () => X(k, [[.017, -.05], [.017, .05]], { n: 7 })) }) }) }); onSlopeW(k, .2, 1.765, () => brick(k, .42, .03, .035))
  put(k, [.572, 1.35, 1.2], [.965, .12, .18], () => brick(k, .12, .004, .016, { m: 'ink' }))
  for (const [z, l] of [[1.235, .33], [.895, .33]]) k.at(.22, T, z, () => { k.plate(A.oblong(.5, l, .05), .014, { b: .004 }); k.one(() => { for (const x of [-.17, .17]) k.at(x, .012, z > 1 ? .15 : -.15, () => { brick(k, .07, .014, .08); X(k, [[.013, -.04], [.013, .04]], { n: 6 }) }) }) })
  onSlopeW(k, -.24, 1.95, () => { k.lathe([[.14, 0], [.14, .006], [0, .006]], { n: 20, hi: [0] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .115, .006, Math.cos(a) * .115, () => cone(k, .009)))) })
}
// the walls of the gun room: front edge, bend, back corner, each low and high
const WT = (() => { const a = [.69, 1.5, .17], d = [.42, 2.29, -.11], c = [.835, 2.29, -.65], u = d.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], on = (x, y) => [x, y, a[2] - (n[0] * (x - a[0]) + n[1] * (y - a[1])) / n[2]]; return { a: on(.69 + .012, YD), d, c, b: on(1.072, YD), r: [1.072 - (1.96 - YD) * .2838, 1.96, -2.11], l: [1.072, YD, -2.335], n } })()
/** The thin walls of the gun room: on each side a plate that stands across and a long one that falls to the back, and the back flap; braces, hooks and boxes inside. Returns { 1, -1 }: the ids of the long ones. */
export function wallsW(k) {
  const id = {}, m = (p, s) => [p[0] * s, p[1], p[2]], W = WT
  for (const s of [1, -1]) {
    panel(k, [W.a, W.b, W.c, W.d].map(p => m(p, s)), { th: .01, from: [0, 1.8, -1.2], hi: [2] }); id[s] = panel(k, [W.b, W.l, W.r, W.c].map(p => m(p, s)), { th: .01, from: [0, 1.8, -1.2], hi: [2] }).id
    // the stiff strip along the front edge with its bolts, hooks for the canvas, the girder and the strut inside
    const o = W.n.map(v => v / -Math.hypot(...W.n)), e = (t, d = 0, h = 0) => m(W.a.map((v, i) => v + (W.d[i] - v) * t + (W.b[i] - W.a[i]) * d + o[i] * h), s), c = [o[0] * s, o[1], o[2]]
    beam2(k, e(.03, .07, .012), e(.99, .07, .012), .09, .018); k.one(() => { for (const t of [.1, .35, .62, .9]) put(k, e(t, .07, .018), c, () => cone(k, .011)) }); beam2(k, e(.0, .45, -.07), e(.9, .5, -.07), .07, .03)
    beam2(k, m([.5, 2.24, -.25], s), m([.9, 2.1, -.95], s), .03, .05); k.one(() => { for (const [z, x, y] of [[-.3, .67, 2.255], [-.95, .855, 2.19], [-1.35, .875, 2.1], [-1.75, .9, 2.01]]) k.at(s * x, y, z, () => brick(k, .035, .012, .03)) })
  }
  const B = panel(k, [W.l, m(W.l, -1), m(W.r, -1), W.r], { th: .01, from: [0, 1.7, -1], hi: [2] }); const q = (x, t) => [x, W.l[1] + (W.r[1] - W.l[1]) * t, W.l[2] + (W.r[2] - W.l[2]) * t]
  for (const s of [1, -1]) { seam(k, q(s * .7, .0), q(s * .7, 1), B.n, .006); put(k, q(s * .45, .0), B.n, () => { brick(k, .08, .02, .12); X(k, [[.016, -.045], [.016, .045]], { n: 7 }) }); k.at(s * .37, 1.31, -2.345, () => brick(k, .035, .02, .12)) } rivets(k, q(.64, .9), q(-.64, .9), 2, B.n, .012)
  // the box for the sight on the back flap
  put(k, q(-.02, .55), B.n, () => A.prism(k, [[-.2, 0], [-.2, .1], [-.12, .15], [.2, 0]], { w: .2, b: .006 })); return id
}
/** The gun room: walls of the tub, the bulkhead of the engine with slots and levers, racks with shells over both tracks, two lockers with lids, a seat. */
export function roomW(k) {
  k.at(0, .88, -.948, () => brick(k, 1.36, .54, .012)); k.at(0, 1.3, -.948, () => brick(k, 1.36, .3, .012)); k.at(0, 1.155, -.97, () => brick(k, 1.36, .03, .05)); k.one(() => { for (let i = 0; i < 4; i++) k.at(.42 - i * .085, 1.03, -.957, () => brick(k, .022, .14, .004, { m: 'ink' })) })
  k.at(-.1, 1.02, -.96, () => { k.plate([[-.07, -.07], [.07, -.07], [.07, .07], [-.07, .07]], .01, { b: 0 }); Z(k, [[0, -.1], [.02, -.1], [.02, 0]], { n: 9, m: 'metal' }) }); for (const x of [.45, -.5]) k.at(x, 1.3, -.97, () => { brick(k, .06, .09, .02); pipe(k, [[0, .02, 0], [.02, .05, -.05], [.03, .1, -.06]], .01, 'metal', 5) })
  // the recess before the breech, in which the gun's foot stands
  k.at(0, YD - .003, -.72, () => brick(k, .56, .004, .44, { m: 'ink' }))
  for (const [s, z0, z1] of [[1, -1.0, -1.62], [-1, -1.0, -1.46], [-1, -1.5, -2.05]]) { const l = z0 - z1, c = (z0 + z1) / 2; k.at(s * .89, 1.3, c, () => k.box(.32, .28, l, { b: .006 })); const N = l > .6 ? 4 : 3; k.one(() => { for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const z = c + (i - (N - 1) / 2) * l / N, y = 1.235 + j * .13; put(k, [s * .729, y, z], [-s, 0, 0], () => { k.lathe([[.06, .001], [0, .001]], { n: 10, m: 'ink' }); if ((i + j * 2) % 3) { k.lathe([[.053, .002], [.05, .012], [0, .012]], { n: 10, m: 'metal' }); k.lathe([[.014, .012], [0, .0125]], { n: 5, m: 'frame' }) } }) } }) }
  for (const [x, w] of [[.42, .42], [-.4, .5]]) k.at(x, .63, -1.2, () => { k.at(0, .2, 0, () => k.box(w, .4, .36, { b: .006 })); k.at(0, .405, 0, () => k.plate(A.oblong(w + .02, .38, .01), .014, { b: .004 })); pipe(k, [[-.05, .415, 0], [-.045, .44, 0], [.045, .44, 0], [.05, .415, 0]], .008); k.one(() => { for (const q of [-.13, .13]) k.at(q, .33, -.184, () => brick(k, .05, .09, .012, { m: 'metal' })) }) })
  k.at(0, .63, -1.25, () => { k.lathe([[.06, 0], [.06, .13], [.064, .135], [.064, .15], [0, .152]], { n: 12 }) }); k.at(.9, 1.6, -1.2, () => k.box(.16, .24, .3, { b: .008 })); k.at(-.93, 1.2, -2.2, () => { k.at(0, .14, 0, () => k.box(.16, .28, .16, { b: .01 })) })
  // the long rounds that stand in a frame in the left back corner
  k.one(() => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.at(.6 - j * .125, .63, -1.72 - i * .125, () => k.lathe([[.052, 0], [.052, .34], [.03, .48], [0, .53]], { n: 8, m: i % 2 ? 'frame' : 'panel' })) }); k.at(.54, .95, -1.9, () => { for (const x of [.13, -.13]) k.at(x, 0, 0, () => brick(k, .012, .03, .52)); for (const z of [.26, -.26]) k.at(0, 0, z, () => brick(k, .27, .03, .012)) })
}
// the pivot of the gun
const PIV = [0, YD, -.576], TRW = [0, 1.865, -.62]
/** What turns with the gun: two halves of a curved shield that leans back, the ring it runs on, the carriage, the balance cylinder on the right, sight and hand wheels. y = 0 is the deck, z = 0 the pivot. */
export function carriageW(k) {
  const N = 7, a0 = .15, a1 = 1.42, lo = (a, d = 0) => [Math.sin(a) * (.9 - d), .075, Math.cos(a) * (.9 - d)], hi = (a, d = 0) => [Math.sin(a) * (.565 - d), .87, Math.cos(a) * (.565 - d)], ta = a => a + .06 * (a1 - a) / (a1 - a0), m = (p, s) => [p[0] * s, p[1], p[2]]
  for (const s of [1, -1]) k.one(() => { for (let i = 0; i < N; i++) { const a = a0 + (a1 - a0) * i / N, b = a0 + (a1 - a0) * (i + 1) / N, c = (a + b) / 2, n = [Math.sin(c) * .92 * s, .39, Math.cos(c) * .92]; for (const [d, e, mt] of [[0, 1, 'main'], [.012, -1, 'main']]) { A.begin(k, mt); const q = [lo(a, d), lo(b, d), hi(ta(b), d), hi(ta(a), d)].map(p => m(p, s)); k.quad(...((s > 0) === (e > 0) ? q : q.reverse()), n.map(v => v * e)) } } const p = [hi(a0 + .06), hi(a0 + .06, .012), lo(a0, .012), lo(a0)].map(p => m(p, s)), g = a => m(hi(a), s); A.begin(k, 'main'); k.quad(...(s > 0 ? p : p.reverse()), [-s, 0, 0]); for (let i = 0; i < N; i++) { const a = ta(a0 + (a1 - a0) * i / N), b = ta(a0 + (a1 - a0) * (i + 1) / N), q = [g(a), g(b), m(hi(b, .012), s), m(hi(a, .012), s)]; k.quad(...(s > 0 ? q : q.reverse()), [0, 1, 0], undefined, 1) } })
  // the carriage: two cheeks on a foot, joined behind
  for (const s of [1, -1]) k.at(s * .2, 0, 0, () => A.prism(k, [[-.1, .44], [-.06, .47], [.02, .47], [.07, .42], [.16, .2], [.12, .04], [-.28, .04], [-.3, .16], [-.16, .32]], { w: .04, b: .006 })); k.at(0, .14, -.12, () => k.loft([{ y: -.12, p: rect(.2, .24, .03) }, { y: .16, p: rect(.36, .3, .04) }], {})); k.at(0, .12, -.3, () => brick(k, .3, .2, .02)); k.lathe([[.3, 0], [.3, .03], [.27, .045], [0, .045]], { n: 22, hi: [1] })
  // right: the balance cylinder, the wheel for height. left: the one for the side, the sight on its post, the loop that keeps the loader off
  k.at(-.3, .42, .14, () => { k.lathe([[.035, -.3], [.035, -.12], [.055, -.1], [.055, .2], [.068, .21], [.068, .36], [.055, .39], [0, .39]], { n: 13, hi: [3, 5] }); k.at(0, -.3, 0, () => brick(k, .08, .05, .1)) }, [-.42, 0, 0]); beam2(k, [-.3, .73, 0], [-.21, .47, -.03], .05, .05)
  k.at(-.35, .28, -.28, () => { k.box(.1, .12, .14, { b: .015 }); k.at(-.02, 0, -.16, () => k.at(0, 0, 0, () => handWheel(k, .1, 'main', 5), [-PI / 2, 0, 0])); pipe(k, [[0, 0, .05], [.06, -.03, .12], [.14, -.04, .14]], .03, 'main', 7) })
  k.at(.32, .18, -.34, () => { k.at(0, 0, -.1, () => k.at(0, 0, 0, () => handWheel(k, .115, 'main', 5), [-PI / 2, 0, 0])); k.at(0, 0, .06, () => k.box(.09, .1, .16, { b: .015 })); beam2(k, [-.1, -.02, .1], [0, 0, .08], .05, .05) })
  k.at(.33, .44, -.16, () => { k.lathe([[0, -.16], [.03, -.16], [.03, -.1], [.045, -.09], [.045, .0], [.06, .01], [.06, .08], [.04, .09], [.028, .11], [.028, .22], [.04, .23], [.04, .3], [.028, .31], [.028, .38], [0, .385]], { n: 11, hi: [5, 11] }); k.at(-.06, .04, 0, () => X(k, [[.045, -.07], [.045, .06]], { n: 11 })); k.at(.0, .34, .035, () => brick(k, .035, .035, .012, { m: 'glass' })); k.at(0, .27, -.06, () => Z(k, [[0, -.06], [.02, -.06], [.024, .05]], { n: 8, m: 'frame' })) })
  pipe(k, [[.23, .5, -.12], [.23, .5, -.5], [.23, .47, -.57], [.23, .4, -.57], [.23, .37, -.5], [.23, .37, -.12]], .013, 'main', 7); for (const z of [-.28, -.42]) pipe(k, [[.23, .5, z], [.23, .37, z]], .01, 'main', 5)
}
/** The brake of the howitzer 18M from z on: a collar, a cone that widens, two cheeks above and below with a short and a long window between them, a ring in front. Returns its front end. */
function brakeW(k, z) {
  const b = .0525, R = .1, cheek = (a, c) => { for (const s of [1, -1]) k.at(0, 0, z + a, () => k.loft([0, c - a].map(y => { const o = Array.from({ length: 7 }, (_, i) => { const t = (i / 6 - .5) * 1.75; return [Math.sin(t) * R, -s * Math.cos(t) * R] }), n = o.map(([x, v]) => [x * .74, v * .74]).reverse(); return { y, p: [...o, ...n] } }), {}), [PI / 2, 0, 0]) }
  Z(k, [[.07, 0], [.08, .008], [.08, .07], [.074, .078], [.074, .09], [R, .2], [b, .2]].map(([r, q]) => [r, z + q]), { n: 20, hi: [1, 3] }); cheek(.195, .47); Z(k, [[b, .295], [R * .985, .295], [R * .985, .318], [b, .318]].map(([r, q]) => [r, z + q]), { n: 20 })
  Z(k, [[b, .455], [R, .455], [.109, .468], [.109, .49], [.1, .505], [b, .505]].map(([r, q]) => [r, z + q]), { n: 20, hi: [2, 3] }); Z(k, [[b, z + .201], [0, z + .202]], { n: 12, m: 'ink' }); return z + .505
}
/** The 10.5 cm light field howitzer 18M as it sits in the Wespe, on its trunnions: the barrel with its two-chamber brake, the long riveted cradle, the brake cylinder in it, the air cylinder above with its hoop. Returns where the muzzle is. */
export function howitzer18M(k) {
  const Y = .09
  k.at(0, Y - .115, 0, () => { slideTrough(k, -1.24, 1.38, { w: .2, h: .145, lip: .02 }); k.at(0, -.075, 0, () => Z(k, [[0, -1.16], [.05, -1.16], [.05, 1.4]], { n: 12 })); k.at(0, -.08, 1.36, () => { k.box(.225, .165, .07, { b: .012 }); Z(k, [[.07, .03], [.07, .16], [.058, .18], [.03, .185], [.03, .2], [0, .2]], { n: 14, hi: [1] }); k.one(() => { for (const x of [-.09, .09]) for (const y of [-.06, .06]) k.at(x, y, .036, () => Z(k, [[.013, 0], [0, .014]], { n: 5 })) }) }) })
  X(k, [[.06, -.25], [.06, .25]], { n: 12 }); for (const s of [1, -1]) k.at(s * .135, 0, 0, () => A.prism(k, [[-.24, -.2], [-.18, 0], [-.06, .07], [.07, .07], [.2, -.02], [.3, -.2]], { w: .03, b: .006 }))
  k.at(0, Y + .215, 0, () => { Z(k, [[0, -.3], [.045, -.3], [.06, -.28], [.06, -.2], [.05, -.18], [.053, 0], [.053, 1.22], [.064, 1.225], [.064, 1.32], [.05, 1.355], [0, 1.355]], { n: 16, hi: [2, 9] }) }); for (const s of [1, -1]) { beam2(k, [s * .12, .04, -.12], [s * .05, Y + .2, -.2], .045, .05); pipe(k, [[s * .128, -.24, 1.16], [s * .13, -.02, 1.16], [s * .122, .14, 1.16], [s * .06, Y + .23, 1.16]], .016, 'main', 6); k.at(s * .12, -.22, 1.16, () => brick(k, .07, .1, .09)) } k.at(0, -.28, 1.16, () => brick(k, .32, .025, .12)); k.at(0, Y + .215, 1.16, () => Z(k, [[.06, -.02], [.06, .02]], { n: 13 }))
  let z = 0; k.moving('recoil', [0, 0, 0], () => { k.at(0, Y, 0, () => {
    k.at(0, .012, -.19, () => breech(k, .27, .29, .3, { bore: .055, open: 1 })); gunTube(k, [[-.24, .115], [-.08, .115], [-.06, .1], [1.1, .09], [1.105, .096], [1.3, .096], [1.305, .08], [2.28, .068]], { bore: .0525, n: 20 }); z = brakeW(k, 2.26)
    k.at(0, -.1, 1.2, () => { k.box(.2, .05, .19, { b: .008 }); k.one(() => { for (const s of [1, -1]) for (const q of [-.06, 0, .06]) put(k, [s * .1, .0, q], [s, 0, 0], () => cone(k, .013)) }) }); k.at(0, .175, -.33, () => brick(k, .12, .05, .14)); Z(k, [[0, -.36], [.018, -.36], [.018, -.2]].map(([a, b]) => [a, b]), { n: 7, m: 'metal' })
  }) }); return { mouth: [[0, Y * M, z * M]] }
}
/** The raised ring on the deck before the shield, the folding clamp that holds the barrel on the march, lifting hooks. */
function deckKitW(k) {
  k.at(0, YD, PIV[2], () => { A.arc(k, [.9, 1.0], [0, .068], [-.79, .79], { n: 14, axis: 'y' }) })
  k.at(0, YD, .5, () => { brick(k, .22, .03, .12); for (const s of [1, -1]) { k.at(s * .075, .09, 0, () => brick(k, .025, .17, .05)); k.at(s * .075, .185, .0, () => brick(k, .04, .05, .06)) } X(k, [[.018, -.1], [.018, .1]], { n: 7 }); k.at(0, .12, 0, () => X(k, [[.016, -.11], [.016, .13]], { n: 7, m: 'metal' })); pipe(k, [[.13, .12, 0], [.15, .12, 0], [.155, .07, .02], [.19, .07, .02]], .009, 'metal', 5) })
  k.one(() => { for (const s of [1, -1]) k.at(s * .5, YD, .38, () => hook(k)) })
}
/** On the guards, the nose and the back: one lamp, left a long bar; right a bundle of planks with two straps, the axe and a block; a strip of spare track behind its bar between the tow hooks; the silencer across the back, coupling, lamp, rod aerial. */
function kitW(k) {
  const G = y => 1.157, P = (x, z, fn, t = 0) => kit(k, [x, G(z), z], [0, 1, 0], () => k.at(0, 0, 0, fn, [0, t, 0]))
  for (const s of [1, -1]) { onSlopeW(k, s * .5, 2.17, () => { k.plate(A.oblong(.1, .15, .02), .014, { b: .004 }); k.one(() => { for (const x of [-.03, .03]) k.at(x, .012, .04, () => cone(k, .018)) }) }); pipe(k, [[s * .5, 1.01, 2.14], [s * .5, 1.005, 2.22], [s * .5, .945, 2.285], [s * .5, .87, 2.265], [s * .5, .82, 2.28]], .021, 'main', 7); k.at(s * .5, .76, 2.23, () => brick(k, .1, .22, .02)) }
  const nn = [0, -.2155, .9765]; k.at(0, .7, 2.24, () => brick(k, 1.06, .07, .05)); k.one(() => { for (const x of [-.25, .25]) put(k, [x, .7, 2.265], [0, 0, 1], () => { k.lathe([[.026, 0], [.026, .02], [.012, .022], [.012, .05], [0, .052]], { n: 6 }) }) }); for (let i = 0; i < 10; i++) put(k, [-.43 + i * .0925, .705, 2.192], nn, () => k.at(0, .018, 0, () => k.at(0, 0, 0, () => linkII(k, .3 * M, .0925 * M), [0, PI / 2, 0]), [0, 0, PI], [1 / M, 1 / M, 1 / M]))
  for (const s of [1, -1]) k.at(s * .91, 1.145, 1.86, () => A.prism(k, [[-.2, 0], [.18, 0], [.22, .035], [.1, .055], [-.2, .02]], { w: .01, b: 0 }), [0, s * -PI / 2 - s * .1, 0])
  P(.9, 1.6, () => A.lamp(k, .17, { foot: .14 })); P(1.03, 1.05, () => A.tool(k, 'bar', .95)); P(.93, 1.0, () => A.tool(k, 'shovel', .7)); P(-1.04, 1.3, () => A.tool(k, 'axe', .8))
  k.at(-.89, 1.157, .98, () => { for (const [x, y, t] of [[-.055, .02, .01], [.055, .02, -.012], [0, .056, .006]]) k.at(x, y, t * 8, () => brick(k, .1, .032, 1.5, { m: 'trim' }), [0, t, 0]); for (const z of [-.45, .5]) k.at(0, .04, z, () => brick(k, .23, .09, .03, { m: 'frame' })) })
  // the back
  k.at(-.34, .98, -2.43, () => { X(k, [[0, -.28], [.09, -.28], [.105, -.26], [.105, .26], [.09, .28], [0, .28]], { m: 'frame', n: 16, hi: [1, 3] }); k.one(() => { for (const x of [-.18, .18]) X(k, [[.109, x - .015], [.109, x + .015]], { n: 16 }) }); for (const x of [-.18, .18]) k.at(x, .06, .07, () => brick(k, .03, .1, .08)) }); pipe(k, [[-.62, 1.0, -2.43], [-.68, 1.0, -2.43], [-.71, 1.03, -2.44], [-.72, 1.09, -2.46]], .03, 'frame', 8); pipe(k, [[-.6, .92, -2.4], [-.68, .9, -2.36], [-.7, .88, -2.3]], .03, 'frame', 8)
  const B = (x, y, fn) => put(k, [x, y, -2.2 - (y - .5) * .2], [0, -.196, -.98], fn); B(0, .66, () => { k.plate(A.oblong(.3, .2, .04), .016, { b: .004 }); for (const q of [.035, -.035]) k.at(0, .07, q, () => brick(k, .1, .12, .018)); k.at(0, .085, .07, () => k.lathe([[.014, -.15], [.014, 0], [.022, .005], [0, .02]], { n: 7, m: 'metal' })) })
  for (const s of [1, -1]) B(s * .55, .66, () => { for (const q of [1, -1]) k.at(q * .035, .05, 0, () => A.prism(k, [[-.06, -.05], [.06, -.05], [.04, .05], [-.04, .05]], { w: .016, b: 0 })); X(k, [[.014, -.06], [.014, .06]], { n: 7, m: 'metal' }) }); B(.45, .82, () => { k.at(0, .025, 0, () => k.box(.2, .05, .1, { b: .008 })); k.one(() => { for (const x of [-.06, -.02, .02, .06]) k.at(x, .052, 0, () => brick(k, .025, .004, .045, { m: x < 0 ? 'glow' : 'ink' })) }) })
  // the aerial inside the left wall, on a bent strip that runs from the bend of the wall down to the stiff strip in front
  const E0 = [.775, 2.275, -.69], E1 = [.53, 2.235, -.33]; beam2(k, E0, E1, .09, .008); k.at(.78, 2.258, -.69, () => brick(k, .11, .05, .012)); k.at(.745, 2.272, -.64, () => { brick(k, .07, .014, .07); k.at(0, .006, 0, () => rod2m(k, { h: 1.45, foot: 'drum' })) })
}

// 10.5 cm howitzer on the lengthened Panzer II, "Wespe", of a tank division near Cisterna in Italy, spring 1944: five wheels but only three rollers, one long slope from the nose to the deck with the driver's box on its left half, two sets of five louvres a side, a tall thin-walled room that is open above and behind with its shells in racks, the howitzer with the cylinder above it and a brake with two chambers; planks tied on the right guard.
models['de-wespe'] = { family: 'de-panzer-2', real: true, paint: YELLOW, build(rig, u) {
  const camo = [A.patches({ size: .95, cover: .3, seed: 43, m: 'panel', long: 1.6 })]
  gearII(rig, { axles: [1.35, .74, .127, -.49, -1.117], rollers: [1.25, .17, -.96], front: [2.0, .662], back: [-1.84, .585], disc: true })
  rig.add('body', null, k => { real(k, () => A.coat(k, { camo }, () => { const w = hullW(k); driverW(k); guardsII(k, { front: false, flap: .25, x1: 1.138, y: 1.16, ribs: [[1.75, .65]], line: [[2.28, 1.02], [2.2, 1.075], [2.08, 1.12], [1.95, 1.148], [1.75, 1.157], [-1.9, 1.15], [-2.3, 1.08]] }); const id = wallsW(k); deckKitW(k); plain(k, () => roomW(k)); const nl = Math.hypot(1, .2838); for (const s of [1, -1]) put(k, [s * (1.072 - (1.72 - YD) * .2838), 1.72, -1.87], [s / nl, .2838 / nl, 0], () => painted(k, id[s], () => A.wrapMark(k, 'de', .115))) })); real(k, () => kitW(k)) })
  const g = rig.node(null, PIV.map(v => v * M)); rig.tick.push(q => { g.rotation.y = Math.max(-.3, Math.min(.3, q.aim ?? 0)) }); rig.add('turret', g, k => real(k, () => A.coat(k, { camo, off: [3, 0, 2] }, () => carriageW(k))))
  const e = rig.node(g, TRW.map((v, i) => (v - PIV[i]) * M)); e.rotation.x = -.1
  rig.main = rig.add('main', e, k => { let r; real(k, () => { r = howitzer18M(k) }); return r })
  return { gun: g }
} }
