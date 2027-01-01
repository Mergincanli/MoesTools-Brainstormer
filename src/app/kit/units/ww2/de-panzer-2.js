// Panzer II Ausf. L "Luchs", from the exact side photo in its handbook, a wartime photo and the two that still stand in museums. One metre is 1.7. +X is the left side, z = 0 is the middle of its length.
import { rect } from '../../shape.js'
import * as A from './armour.js'
import { bent, plain } from './rolling.js'
import { plates } from './de-stug.js'
import { YELLOW } from './de-panzer-4.js'
import { starAerial } from './de-panther.js'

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
  k.at(.84, .4, -1.18, () => { A.bin(k, .42, .42, .3, { straps: 0, lidH: .06 }) }, [-.3, -.35, 0]); k.at(.8, .72, -.84, () => A.aerial(k, 2.1, { r: .017, foot: .2 }))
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
