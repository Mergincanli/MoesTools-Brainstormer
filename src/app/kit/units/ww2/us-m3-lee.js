// The riveted M3 medium tank: the Grant with its British turret and the M31 recovery tank on the same hull. Measured on photographs with known cameras and on the manuals. Sizes are in metres; z = 0 is where earlyGear of us-m7-priest.js has it, +X the left side.
// To be used again: studRow and studPath (rivet heads), leeGear (the bogies, wheels and track of 1941), leeNose (three castings), leeHull, leeDeck, leeStern, leeMount and gun75M2 (the gun in the right side), sandGuards, grantTurret.
import { rect, oval } from '../../shape.js'
import { skin, lerp, unit, cross, sub } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { real, put, kit, panel, bent, brick, pipe, painted } from './rolling.js'
import { serial } from './uk-cromwell.js'
import { OLIVE, ringStar } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, m = P => P.map(p => p * M), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), half = P => P.map(([x, y, z]) => [-x, y, z])

// ---------------------------------------------------------------- rivets
/** Rivet heads in a row from a to b, in metres, on a surface that looks along n. */
export const studRow = (k, a, b, count, n, r = .018, s = 'main') => k.one(() => {
  A.begin(k, s); const y = unit(n), u = unit(cross(Math.abs(y[1]) > .9 ? [0, 0, 1] : [0, 1, 0], y)), v = cross(y, u), N = [0, 1, 2, 3, 4].map(j => { const c = Math.cos(j * PI * .4), e = Math.sin(j * PI * .4); return u.map((q, i) => q * c + v[i] * e) })
  for (let i = 0; i < count; i++) { const c = mix(a, b, count > 1 ? i / (count - 1) : 0), P = N.map(d => c.map((q, w) => q + d[w] * r)), T = c.map((q, w) => q + y[w] * r * .8), S = N.map(d => d.map((q, w) => q + y[w] * .5)); for (let j = 0; j < 5; j++) { const l = (j + 1) % 5; k.tri(P[j], P[l], T, [S[j], S[l], y]) } }
})
/** The same along a line with corners, about gap metres apart. */
export const studPath = (k, P, n, gap = .11, r) => { for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(...sub(P[i + 1], P[i])), c = Math.max(1, Math.round(l / gap)); studRow(k, P[i], mix(P[i], P[i + 1], (c - 1) / c), c, n, r) } studRow(k, P[P.length - 1], P[P.length - 1], 1, n, r) }

// ---------------------------------------------------------------- the running gear of 1941
/** A flat rubber block between two rows of end connectors, whose pointed horns run along both edges. */
export const leeLink = (k, w, p) => {
  A.begin(k, 'rubber'); const b = w * .4, l = p * .44, q = (x, y, z) => [x * b, y, z * l]
  k.quad(q(-1, .075, 1), q(1, .075, 1), q(1, .075, -1), q(-1, .075, -1), [0, 1, 0]); k.quad(q(1, -.03, 1), q(-1, -.03, 1), q(-1, -.03, -1), q(1, -.03, -1), [0, -1, 0]); k.quad(q(-1, -.03, 1), q(1, -.03, 1), q(1, .075, 1), q(-1, .075, 1), [0, 0, 1]); k.quad(q(1, -.03, -1), q(-1, -.03, -1), q(-1, .075, -1), q(1, .075, -1), [0, 0, -1])
  for (const s of [1, -1]) k.at(s * w * .45, 0, p / 2, () => { brick(k, w * .11, .1, p * .78, { m: 'metal', low: false }); A.begin(k, 'metal'); const T = [[-.03, .02], [.03, .02], [.03, -.02], [-.03, -.02]].map(([x, z]) => [x, -.25, z]), G = [[-.042, .078], [.042, .078], [.042, -.078], [-.042, -.078]].map(([x, z]) => [x, -.05, z]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(G[j], G[i], T[i], T[j]) } })
}
/** The open road wheel: rubber tyre, dished web with five openings and thin ribs. */
export const openWheel = (k, r) => {
  const lx = (p, o) => k.lathe(p, { axis: 'x', n: 17, ...o }); lx([[r - .065, -.19], [r, -.17], [r, .17], [r - .065, .19]], { m: 'rubber' }); lx([[r - .065, .195], [r - .1, .18], [r - .1, -.17], [r - .065, -.19]], { hi: [0] })
  k.one(() => { A.begin(k); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, R = r - .09, P = (q, d, x) => [x, Math.cos(a + d) * q, Math.sin(a + d) * q]; for (const [x, s] of [[.1, 1], [.02, -1]]) for (const [d0, d1, e0, e1] of [[-.6, 0, -.24, 0], [0, .6, 0, .24]]) { const Q = [P(.11, d0, x + .05), P(.11, d1, x + .05), P(R * .78, e1, x), P(R * .78, e0, x)], Z = [P(R * .78, e0, x), P(R * .78, e1, x), P(R, e1 * 2, x + .02), P(R, e0 * 2, x + .02)]; for (const F of [Q, Z]) s > 0 ? k.quad(F[3], F[2], F[1], F[0], [1, 0, 0]) : k.quad(...F, [-1, 0, 0]) } } })
  k.one(() => { for (let i = 0; i < 5; i++) k.at(.125, 0, 0, () => k.at(0, r * .52, 0, () => brick(k, .06, r * .62, .035)), [i / 5 * PI * 2, 0, 0]) })
  lx([[.12, .1], [.11, .2], [.08, .23], [0, .23]], { n: 10, hi: [1] }); lx([[0, -.12], [.11, -.12], [.12, .05]], { n: 10 })
}
/** The drive wheel: a flat plate with 13 teeth, 13 slots and 9 nuts, and its twin inside. */
const plateSprocket = (k, r) => {
  const P = []; for (let i = 0; i < 13; i++) for (const [d, q] of [[-.17, .87], [-.075, 1.16], [.075, 1.16], [.17, .87]]) P.push([Math.sin((i + d * 1.9) / 13 * PI * 2) * r * q, Math.cos((i + d * 1.9) / 13 * PI * 2) * r * q])
  for (const x of [.27, -.27]) k.at(x - .03, 0, 0, () => k.at(0, 0, 0, () => k.plate(P, .06, { b: 0, low: true }), [0, 0, -PI / 2]))
  k.one(() => { A.begin(k, 'ink'); for (let i = 0; i < 13; i++) { const a = (i + .5) / 13 * PI * 2, at = (u, v) => { const R = r * .66 + u, c = Math.cos(a), s = Math.sin(a); return [.304, c * R - s * v, s * R + c * v] }, O = Array.from({ length: 6 }, (_, j) => at(Math.cos(j * PI / 3) * .07, Math.sin(j * PI / 3) * .034)); for (let j = 1; j < 5; j++) k.tri(O[0], O[j], O[j + 1], [1, 0, 0]) } })
  k.lathe([[.3, -.27], [.3, .25]], { axis: 'x', n: 13 }); k.lathe([[.22, .3], [.21, .33], [.13, .33], [.12, .31], [0, .31]], { axis: 'x', n: 14, hi: [0] }); A.studs(k, 9, .255, .3, .03)
}
/** The idler: six ribs, six openings, a cap with six screws. */
const leeIdler = k => { A.spoked(k, .47, { x: [-.17, .17], rim: .07, spokes: 6, arm: .09, hub: .32, bolts: 0, dome: .05, n: 18 }); A.studs(k, 6, .12, .215, .018) }
/** One bogie of the M3, in metres around the height of its axles: a tapering box with four ribs, the roller in a fork on top, the spring behind it, two arms and two levers with their shoes. */
export const leeBogie = k => real(k, () => {
  A.prism(k, [[-.15, .43], [.15, .43], [.105, .01], [-.105, .01]], { w: .3, b: .008 })
  k.one(() => { for (const s of [1, -1]) { k.at(.165, 0, 0, () => A.prism(k, [[s * .155, .5], [s * .135, .5], [s * .085, -.01], [s * .105, -.01]], { w: .05, b: 0 })); k.at(.17, 0, 0, () => A.prism(k, [[s * .05, .53], [s * .03, .53], [s * .024, 0], [s * .044, 0]], { w: .055, b: 0 })) } k.at(.168, .525, 0, () => brick(k, .06, .05, .1)); k.at(.165, .02, 0, () => brick(k, .05, .07, .2)) })
  k.one(() => { for (const s of [1, -1]) A.prism(k, [[s * .19, .53], [s * .155, .53], [s * .13, .4], [s * .19, .36]], { w: .26, b: 0 }) }); k.at(-.16, .32, 0, () => brick(k, .03, .44, .4))
  k.at(0, .21, 0, () => k.lathe([[.14, 0], [.15, .02], [.15, .1], [.175, .11], [.175, .2], [.15, .22]], { n: 12 }))
  for (const s of [1, -1]) {
    k.at(.03, 0, 0, () => A.prism(k, [[s * .05, .26], [s * .28, .16], [s * .34, .12], [s * .33, .085], [s * .2, .085], [s * .05, .15]], { w: .16, b: .006 }))
    k.at(.14, 0, 0, () => A.prism(k, [[s * .04, .095], [s * .14, .09], [s * .39, .045], [s * .46, .03], [s * .47, -.02], [s * .44, -.045], [s * .38, -.045], [s * .04, .0]], { w: .1, b: .006 })); k.at(.13, .1, s * .255, () => brick(k, .15, .03, .17), [s * .17, 0, 0]); k.at(-.14, .03, s * .24, () => brick(k, .08, .09, .44))
    k.at(.19, 0, s * .4265, () => k.lathe([[.052, 0], [.052, .04], [.026, .045], [.02, .055], [0, .055]], { axis: 'x', n: 6 })); k.at(.19, .025, s * .034, () => k.lathe([[.026, 0], [.026, .018], [0, .02]], { axis: 'x', n: 6 })); k.at(.19, .045, s * .125, () => k.lathe([[.02, 0], [.014, .016], [0, .018]], { axis: 'x', n: 6 }))
  }
})
/** The running gear of the M3, both sides. z moves it along the hull. */
export const leeGear = (rig, { z = 0, link = leeLink } = {}) => {
  const c = [2.71, .285, -2.15].map(q => q + z), y = .59
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link, sag: .012,
    road: [{ at: c.flatMap(q => [q + .725, q - .725]), y, r: .432, look: openWheel }], sprocket: { at: [4.27 + z, 1.34], r: .5, look: plateSprocket }, idler: { at: [-4.13 + z, 1.3], r: .47, look: leeIdler },
    rollers: { at: c.map(q => [q, 1.585]), r: .19, look: k => k.lathe([[0, -.16], [.19, -.16], [.19, .16], [.17, .18], [.1, .17], [.09, .23], [0, .23]], { axis: 'x', n: 12, hi: [2] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => leeBogie(k)); k.at(-.4, 1.3, -4.13 + z, () => { k.rod(.13, .36, { axis: 'x', n: 8 }); k.at(-.06, -.02, .3, () => A.brick(k, .2, .5, .7)) }) },
  })
}

// ---------------------------------------------------------------- the hull
const S = 1.315, T = 2.12, LOW = 1.15, UP = .82, BACK = -2.35
/** z of the slanted plate at the left front, where it is x from the middle and y high. */
const cheek = (x, y) => (1.99 - .82 * x - .33 * y) / .44, CHEEK = [.82, .33, .44]
/** The leaning front: its upper plate, its lower plate; [height, z] of their edges. */
const TOPF = [T, 1.33], KINK = [1.645, 1.668], FOOT = [1.25, 2.205], FU = unit([0, KINK[1] - TOPF[1], T - KINK[0]]), FL = unit([0, FOOT[1] - KINK[1], KINK[0] - FOOT[0]])
/** On the front: x in metres, t = 0..1 down the upper plate, 1..2 down the lower one. Small gear in units. */
export const leeFront = (k, x, t, fn, up) => { const [a, b, n] = t < 1 ? [TOPF, KINK, FU] : [KINK, FOOT, FL], q = t < 1 ? t : t - 1; kit(k, [x, lerp(a[0], b[0], q), lerp(a[1], b[1], q)], n, fn, up) }
/** On the slanted plate at the left front. */
export const leeCheek = (k, x, y, fn, up) => kit(k, [x, y, cheek(x, y)], CHEEK, fn, up)
/** The height of the top of the sponsons (x from S to UP) and of the engine deck behind the crew. */
export const leeTop = (x, z) => { const t = Math.max(0, Math.min(1, (S - Math.abs(x)) / (S - UP))); return lerp(lerp(1.45, 1.70, (z - BACK) / 1.95), lerp(1.64, 1.84, (z - BACK) / 1.39), t) }

const NOSE = [[2.294, 1.247], [2.518, 1.224], [2.718, 1.153], [2.859, 1.024], [2.929, .835], [2.9, .647], [2.788, .506], [2.588, .429], [2.176, .435]]
/** The nose of three castings with a drum at each end. In metres. */
export function leeNose(k) {
  skin(k, [.6, -.6].map(x => NOSE.map(([z, y]) => [x, y, z])), { soft: true }); const c = [2.41, .835], F = NOSE.map(([z, y]) => { const l = Math.hypot(z - c[0], y - c[1]); return [c[0] + (z - c[0]) * (1 + .046 / l), c[1] + (y - c[1]) * (1 + .046 / l)] })
  k.mirror(() => { k.at(0, .765, 2.565, () => k.lathe([[.345, .5], [.385, .54], [.397, .6], [.397, .735], [.35, .8], [0, .81]], { axis: 'x', n: 22, soft: true })); k.at(.47, .71, 2.915, () => A.prism(k, [[-.1, .1], [.05, .035], [.05, -.045], [-.1, -.1]], { w: .05, b: 0 })); kit(k, [.47, .7, 2.95], [0, -.35, 1], () => A.shackle(k, { w: .2, l: .32, r: .045 })) })
  for (const x of [-.285, .285]) k.at(x, 0, 0, () => { A.prism(k, F, { w: .06, b: 0 }); const B = F.map(([z, y]) => [c[0] + (z - c[0]) * .965, c[1] + (y - c[1]) * .965]); for (const s of [1, -1]) for (let i = 0; i + 2 < B.length; i++) studRow(k, [s * .03, ...[B[i], B[i]].map((b, j) => b[1 - j])], [s * .03, lerp(B[i][1], B[i + 1][1], .5), lerp(B[i][0], B[i + 1][0], .5)], 2, [s, 0, 0], .019) })
}
/**
 * The riveted hull without its gun, in metres: the tub between the tracks, the room of the crew with its slanted corners, the low sponsons behind it, the front in two slopes. Returns the ids of its plates, for signs and patches on them.
 */
export function leeHull(k) {
  leeNose(k); const id = {}, V = (P, o) => panel(k, P, { inner: undefined, th: .03, ...o }).id
  // the tub: a closed box between the tracks, its back below the overhang
  A.prism(k, [[2.35, 1.24], [2.35, .46], [-1.95, .46], [-2.35, .72], [-2.35, 1.5], [-1, 1.5]], { w: 1.58, b: 0 }); k.mirror(() => { studPath(k, [[.79, .5, 1.9], [.79, .5, -1.9], [.79, .76, -2.28]], [1, 0, 0], .16); studPath(k, [[.79, .56, 2.0], [.79, 1.1, 2.0]], [1, 0, 0], .12) })
  k.mirror(() => k.at(1.05, LOW + .01, -.1, () => brick(k, .5, .03, 4.4, { m: 'frame' })))
  // left and right walls of the room, and the low walls behind
  const W = [[-.4, T], [-.4, LOW], [1.21, LOW], [cheek(S, T), T]]; id.left = V(W.map(([z, y]) => [S, y, z]), { out: [1, 0, 0] }); id.right = V([[-.4, T], [-.4, LOW], [1.02, LOW], [1.02, T]].map(([z, y]) => [-S, y, z]), { out: [-1, 0, 0] })
  studPath(k, [[S, T - .05, -.3], [S, T - .05, cheek(S, T) - .08], [S, LOW + .06, 1.1]], [1, 0, 0]); studPath(k, [[-S, T - .05, -.3], [-S, T - .05, .94], [-S, LOW + .06, .94]], [-1, 0, 0])
  k.mirror(s => {
    V([[S, 1.70, -.402], [S, LOW, -.402], [S, LOW, BACK + .02], [S, 1.45, BACK]], { out: [1, 0, 0] }); id[s > 0 ? 'lowL' : 'lowR'] = k.piece
    studPath(k, [[S, LOW + .06, 1.0], [S, LOW + .06, BACK + .07]], [1, 0, 0]); studPath(k, [[S, 1.655, -.5], [S, 1.405, BACK + .07], [S, LOW + .1, BACK + .07]], [1, 0, 0]); studPath(k, [[S, 1.6, -.3], [S, LOW + .15, -.3]], [1, 0, 0], .13)
    V([[S, 1.70, -.4], [S, 1.45, BACK], [UP, 1.64, BACK], [UP, 1.84, -.96]], { out: [0, 1, 0] }); const n = [.35, .93, -.1]; studPath(k, [[S - .06, 1.675, -.6], [S - .06, 1.475, BACK + .08]], n); studPath(k, [[UP + .06, 1.805, -1.05], [UP + .06, 1.62, BACK + .08]], n)
    // the slanted plate at the back of the room
    const d = [.745, 0, -.667]; V([[UP, T, -.96], [S, T, -.4], [S, 1.69, -.4], [UP, 1.83, -.96]], { out: d }); studPath(k, [mix([UP, T - .05, -.965], [S, T - .05, -.405], .1), mix([UP, T - .05, -.965], [S, T - .05, -.405], .92)], d); studPath(k, [mix([UP, 1.9, -.965], [S, 1.76, -.405], .1), mix([UP, 1.9, -.965], [S, 1.76, -.405], .92)], d)
  })
  V([[UP, T, -.96], [-UP, T, -.96], [-UP, 1.83, -.96], [UP, 1.83, -.96]], { out: [0, 0, -1] }); studPath(k, [[UP - .05, T - .05, -.96], [-UP + .05, T - .05, -.96]], [0, 0, -1]); studPath(k, [[UP - .05, 1.89, -.96], [-UP + .05, 1.89, -.96]], [0, 0, -1])
  // the front: the slanted plate on the left, the two slopes, the plate that runs back to the gun
  const C = (x, y) => [x, y, cheek(x, y)]; id.cheek = V([C(S, T), C(.86, T), C(.87, 1.645), C(.74, 1.25), C(.74, LOW), C(S, LOW)], { out: CHEEK })
  studPath(k, [C(S - .07, 1.25), C(S - .07, T - .05), C(.92, T - .05), C(.93, 1.645), C(.8, 1.26)], CHEEK)
  id.front = V([[.86, ...TOPF], [-.3, ...TOPF], [-.4, ...KINK], [.87, ...KINK]], { out: FU }); id.slope = V([[.87, ...KINK], [-.4, ...KINK], [-.5, ...FOOT], [.74, ...FOOT]], { out: FL })
  const u = (x, t) => [x, lerp(T, KINK[0], t), lerp(TOPF[1], KINK[1], t)], v = (x, t) => [x, lerp(KINK[0], FOOT[0], t), lerp(KINK[1], FOOT[1], t)]
  studPath(k, [u(-.34, .9), u(-.25, .09), u(.81, .09), u(.82, .9)], FU); studRow(k, u(-.24, .9), u(.72, .9), 8, FU); studRow(k, v(.8, .2), v(.7, .8), 4, FL); studRow(k, v(-.37, .2), v(-.45, .8), 4, FL); studRow(k, [-.44, 1.262, 2.25], [.68, 1.262, 2.25], 13, [0, .8, .6], .026)
  const w = [-.985, .05, -.165], Q = [[-.3, ...TOPF], [-.4, ...KINK], [-.5, ...FOOT], [-.5, 1.2, 1.3], [-.36, T, 1.15]]; V(Q, { out: [-1, 0, 0] }); studRow(k, [-.38, 2.02, 1.32], [-.44, 1.6, 1.61], 4, w); studRow(k, [-.45, 1.56, 1.7], [-.51, 1.3, 2.06], 4, w); studRow(k, [-.41, 1.95, 1.27], [-.49, 1.3, 1.5], 7, w)
  // the roof
  id.roof = V([[S, .482], [.86, 1.33], [-.3, 1.33], [-.6, 1.2], [-S, 1.02], [-S, -.4], [-UP, -.96], [UP, -.96], [S, -.4]].map(([x, z]) => [x, T, z]), { out: [0, 1, 0] })
  return id
}
/** The engine deck from above: mesh behind the room, caps, the big round plate; the overhang at the back with its rivets. */
export function leeDeck(k, { ring = true } = {}) {
  panel(k, [[UP, 1.84, -.96], [-UP, 1.84, -.96], [-UP, 1.64, BACK], [UP, 1.64, BACK]], { out: [0, 1, 0], inner: undefined }); const n = [0, .99, -.143]
  k.at(0, 0, 0, () => A.prism(k, [[BACK + .02, 1.645], [-2.65, 1.63], [-2.65, 1.36], [BACK + .02, 1.36]], { w: 1.72, b: .008 })); studRow(k, [-.8, 1.59, -2.65], [.8, 1.59, -2.65], 19, [0, 0, -1]); k.mirror(() => { studRow(k, [.8, 1.5, -2.65], [.8, 1.42, -2.65], 2, [0, 0, -1]); studRow(k, [.86, 1.59, -2.42], [.86, 1.59, -2.6], 2, [1, 0, 0]); studRow(k, [.86, 1.42, -2.42], [.86, 1.42, -2.6], 2, [1, 0, 0]) })
  k.at(.16, 1.53, -2.652, () => { brick(k, .05, .02, .006, { m: 'ink' }); brick(k, .02, .05, .006, { m: 'ink' }) })
  studRow(k, [UP - .05, 1.645, BACK + .05], [-UP + .05, 1.645, BACK + .05], 15, n); kit(k, [0, leeTop(0, -1.1), -1.1], n, () => A.louvre(k, .88 * M, .22 * M, { kind: 'mesh', n: 4, cross: 14, rim: .05, h: .06 }))
  for (const x of [.57, -.6, .93, -.93]) kit(k, [x, leeTop(x, -1.08), -1.08], Math.abs(x) > UP ? [Math.sign(x) * .36, .93, -.1] : n, () => { k.lathe([[.15, 0], [.15, .05], [.12, .08], [0, .1]], { n: 10, hi: [1] }); A.brick(k, .12, .1, .42, { foot: true }) })
  if (ring) kit(k, [0, leeTop(0, -1.7) + .004, -1.7], n, () => { k.lathe([[.5 * M, 0], [.49 * M, .03], [0, .035]], { n: 26, hi: [0] }); A.handle(k, .3, .12) })
  return n
}
/** The back plate under the overhang: two doors for the engine with a strap, two air cleaners with bent pipes, lugs, lamps under the corners of the sponsons. skirt: the overhang reaches down at both sides around an arch, over round tins with snaps instead of the bent pipes, as on the later tanks. */
export function leeStern(k, { skirt = false } = {}) {
  const Z = BACK - .005, out = [0, 0, -1]
  k.mirror(s => {
    panel(k, [[S, 1.45, BACK], [S, LOW, BACK + .02], [UP, LOW, BACK + .02], [UP, 1.64, BACK]], { out, inner: undefined }); studPath(k, [[S - .05, LOW + .08, BACK], [S - .05, 1.42, BACK], [UP + .1, 1.57, BACK]], out); studPath(k, [[.93, LOW + .08, BACK], [1.2, LOW + .08, BACK]], out)
    k.at(.235, .93, Z - .005, () => { brick(k, .45, .74, .03); for (const y of [-.25, .25]) k.at(.17, y, -.02, () => brick(k, .17, .05, .02)) }); k.at(.07, .98, Z - .035, () => kit(k, [0, 0, 0], out, () => A.handle(k, .22, .08), [1, 0, 0]))
    if (!skirt) {
      k.at(.56, 1.21, Z - .17, () => { k.lathe([[0, -.19], [.07, -.19], [.085, -.15], [.15, -.14], [.155, -.11], [.155, .15], [0, .15]], { n: 14, m: 'main' }) });
      k.at(0, 0, Z, () => k.tube([[.56, 1.04, -.17], [.56, .93, -.165], [.575, .87, -.12], [.6, .84, .02]], .065, { n: 9, step: 3 })); kit(k, [.6, .84, Z], out, () => k.lathe([[.2, 0], [.18, .03], [0, .03]], { n: 12 }))
    } else {
      k.at(.56, 1.19, Z - .17, () => { k.lathe([[0, -.2], [.12, -.2], [.15, -.14], [.15, -.07]], { n: 16 }); k.lathe([[.15, -.065], [.165, -.06], [.165, -.045], [.15, -.04], [.15, .16]], { n: 16, hi: [1] }); for (const a of [-.9, .2, 1.3]) k.at(0, 0, 0, () => k.at(0, -.06, -.168, () => brick(k, .02, .11, .012, { m: 'metal' })), [0, a, 0]) })
      panel(k, [[.86, 1.37, -2.645], [.55, 1.37, -2.645], [.79, .96, -2.645], [.86, .96, -2.645]], { out, inner: 'main', th: .02 }); panel(k, [[.86, 1.45, BACK], [.86, 1.37, -2.65], [.86, .96, -2.65], [.86, .96, BACK]], { out: [1, 0, 0], inner: 'main', th: .02 })
    }
    studPath(k, [[.74, 1.3, Z], [.74, .8, Z]], out, .12); k.at(.66, .56, Z - .03, () => A.prism(k, [[.1, .14], [-.07, .05], [-.07, -.05], [.1, -.12]], { w: .05, b: 0 })); kit(k, [.66, .55, Z - .06], [0, -.3, -1], () => A.shackle(k, { w: .2, l: .3, r: .045 }))
    k.at(.97, 1.32, BACK - .03, () => { k.lathe([[0, -.12], [.035, -.12], [.045, -.1], [.05, .0], [.03, .06]].map(([r, z]) => [r, z]), { axis: 'z', n: 10 }); for (const y of [.02, -.02]) k.at(0, y, -.1215, () => k.lathe([[.016, 0], [0, -.002]], { axis: 'z', n: 8, m: s > 0 && y > 0 ? 'glow' : 'ink' })) })
  })
  k.at(0, .93, Z - .03, () => { brick(k, .06, .76, .025); for (const y of [-.3, -.1, .1, .3]) studRow(k, [0, y, -.014], [0, y, -.014], 1, out, .014) }); k.at(0, 1.32, BACK - .15, () => brick(k, .95, .02, .22, { m: 'ink' }))
  k.at(0, .5, BACK + .02, () => { brick(k, .5, .05, .1) })
}
/** The round housing of the 75 mm gun in the right side: a casting around a tall opening, the round cover with the periscope on top. In metres. */
export function leeMount(k, { lid: top = true } = {}) {
  const Y = [1.19, 2.05], wall = P => k.one(() => skin(k, Y.map(y => P.map(([x, z]) => [x, y, z])), { soft: false })); const arc = [], n = 7; for (let i = 0; i <= n; i++) { const a = i / n * PI * .46; arc.push([-.9 - Math.cos(a) * .411, 1.0 + Math.sin(a) * .4]) }
  k.one(() => { A.begin(k); for (let i = 0; i < n; i++) { const a = arc[i], b = arc[i + 1], N = t => { const q = t / n * PI * .46; return [-Math.cos(q), 0, Math.sin(q)] }; k.quad([a[0], Y[0], a[1]], [b[0], Y[0], b[1]], [b[0], Y[1], b[1]], [a[0], Y[1], a[1]], [N(i), N(i + 1), N(i + 1), N(i)]) } const e = arc[n]; k.quad([e[0], Y[0], e[1]], [-.99, Y[0], 1.15], [-.99, Y[1], 1.15], [e[0], Y[1], e[1]], [1, 0, .2]) })
  wall([[-.635, 1.4], [-.62, 1.15], [-.38, 1.1], [-.42, 1.3], [-.52, 1.39]])
  k.at(-.81, 0, 1.06, () => { k.lathe([[.3, 1.28], [.3, 2.03]], { n: 20 }) }); k.at(-.81, 1.235, 1.3, () => brick(k, .9, .06, .5)); k.at(-.81, 2.02, 1.25, () => brick(k, .7, .05, .3))
  if (top) { k.at(-.8, 0, 1.0, () => { k.lathe([[.42, 2.04], [.5, 2.04], [.505, 2.055], [.505, 2.1], [.49, 2.128], [.0, 2.145]], { n: 28, hi: [3] }) }); k.at(-.84, 2.12, 1.05, () => { k.plate([[-.25, -.18], [-.13, -.3], [.14, -.3], [.27, -.17], [.27, .12], [.1, .24], [-.12, .24], [-.25, .1]], .03, { b: .008 }); for (const [x, z] of [[-.19, -.16], [.2, -.15], [.2, .09], [-.18, .07], [0, -.25]]) studRow(k, [x, .03, z], [x, .03, z], 1, [0, 1, 0], .016); k.at(.02, .03, 0, () => { k.loft([{ y: 0, p: [[-.1, -.15], [.1, -.15], [.12, .05], [.1, .1], [-.1, .1], [-.12, .05]] }, { y: .09, p: [[-.09, -.11], [.09, -.11], [.11, .04], [.09, .09], [-.09, .09], [-.11, .04]] }, { y: .115, p: [[-.07, -.07], [.07, -.07], [.08, .02], [.07, .06], [-.07, .06], [-.08, .02]], hi: true }]); k.at(0, .055, .096, () => brick(k, .13, .05, .008, { m: 'glass' })) }) }) }
}
/** The 75 mm gun M2 and the rounded shield that turns with it. y = 0 and z = 0: the pivot, in metres. tip: how far the muzzle reaches. */
export function gun75M2(k, { tip = 1.56 } = {}) {
  const R = (w, z, q) => A.oblong(w, .3, .07).map(([x, l]) => [x, l + z - .15 + q])
  k.loft([{ y: -.4, p: R(.3, .3, 0) }, { y: -.36, p: R(.34, .345, 0) }, { y: -.1, p: R(.35, .365, 0) }, { y: .15, p: R(.35, .365, 0) }, { y: .27, p: R(.34, .35, 0) }, { y: .3, p: R(.3, .32, 0) }], { soft: false })
  k.moving('recoil', [0, 0, .3], () => { A.barrel(k, [[.3, .088], [.42, .083], [.6, .074], [tip - .03, .061], [tip - .02, .066], [tip, .066]], { n: 16, bore: .038 }) }); return [0, 0, tip]
}
/** British guards over the tracks: a curved top, a flat end in front, a skirt along the side that falls deeper at both ends, a slanted end behind. */
export function sandGuards(k) {
  const a = .73, b = 1.4, top = [[2.2, 1.195], [2.46, 1.195], [2.66, 1.155], [2.81, 1.065], [2.94, .93], [2.94, .69]]
  k.mirror(() => {
    bent(k, [[1.0, 1.185], ...top].reverse(), a, b, .02); k.at(b - .01, 0, 0, () => { A.prism(k, [...top, [2.37, .69], [1.62, .95], [1.0, .97], [1.0, 1.185]], { w: .02, b: 0 }); A.prism(k, [[.995, 1.185], [.995, .97], [-1.6, .97], [-1.6, 1.185]], { w: .02, b: 0 }); A.prism(k, [[-1.605, 1.185], [-1.605, .97], [-1.72, .86], [-2.89, .86], [-2.5, 1.19]], { w: .02, b: 0 }) })
    k.at(a + .01, 0, 0, () => A.prism(k, [...top.slice(1), [2.62, .69], [2.46, 1.0]], { w: .02, b: 0 })); bent(k, [[-2.2, 1.19], [-2.5, 1.19], [-2.89, .86]], .84, b, .02)
    k.at((S + b) / 2, 1.178, -.5, () => brick(k, b - S + .02, .02, 3.5)); studPath(k, [[b, 1.15, 2.2], [b, 1.15, -2.45]], [1, 0, 0], .2, .013); studPath(k, [[b, 1.12, 2.52], [b, .96, 2.82], [b, .73, 2.88]], [1, 0, 0], .1, .013); for (const z of [.96, -1.64]) studRow(k, [b, 1.1, z], [b, 1.02, z], 2, [1, 0, 0], .013)
    pipe(k, [[a + .06, 1.2, 1.9], [a + .3, 1.205, 1.95], [b - .12, 1.2, 1.8]], .008, 'main', 4)
  })
}
/** A door in the side of the room, shut, with its three hinges in front, the flap to look and shoot through, and the grip over it. s = 1 left, -1 right. */
export const leeDoor = (k, s, { flap = true } = {}) => k.at(s * S, 0, 0, () => {
  k.at(.012, 1.595, .083, () => k.at(0, 0, 0, () => k.plate(A.oblong(.62, .62, .05), .02, { b: .006 }), [0, 0, -s * PI / 2])); for (const y of [1.76, 1.575, 1.39]) k.at(s * .035, y, .43, () => { brick(k, .035, .09, .1); k.at(0, 0, .02, () => k.rod(.018, .11, { axis: 'y', n: 6 })) })
  kit(k, [s * .005, 1.97, .12], [s, 0, 0], () => A.handle(k, .5, .07)); if (flap) kit(k, [s * .03, 1.73, .135], [s, 0, 0], () => visor(k)); kit(k, [s * .03, 1.56, -.17], [s, 0, 0], () => A.brick(k, .12, .1, .16))
}, [0, 0, 0], [1, 1, 1])
/** The hinged flap with a slit, in units: +Z up. open: lifted. */
export const visor = (k, { w = .44, h = .5 } = {}) => {
  k.plate(A.oblong(w + .1, h + .1, .07), .04, { b: .012 }); k.at(0, .03, 0, () => k.plate([[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h * .36], [w * .4, -h / 2], [-w * .4, -h / 2], [-w / 2, -h * .36]], .1, { b: .03 })); k.at(0, .132, .05, () => A.brick(k, w * .6, .012, .075, { m: 'ink' })); k.at(0, .1, h * .5, () => k.at(-w * .36, 0, 0, () => k.rod(.035, w * .72, { axis: 'x', n: 6 })))
}

// ---------------------------------------------------------------- the British turret: y = 0 is the roof of the hull, x = 0 and z = 0 the middle of its ring; numbers below are measured from the hull
const RX = .32, RZ = -.08
const CREASE = 2.33, WIDE = [[.14, .71], [-.27, .67], [-.51, .50], [-.67, .20], [-.71, -.10], [-.69, -.46], [-.58, -.84], [-.28, -1.24], [.03, -1.40], [.28, -1.38], [.52, -1.25], [.78, -1.03], [1.04, -.74], [1.27, -.42], [1.375, -.08], [1.28, .24], [1.0, .52], [.56, .69]]
const ROOF = [[.12, .33, 2.74], [-.24, .32, 2.72], [-.42, .18, 2.70], [-.50, -.02, 2.70], [-.53, -.22, 2.70], [-.50, -.46, 2.70], [-.39, -.72, 2.70], [-.17, -.95, 2.70], [.06, -1.07, 2.71], [.28, -1.06, 2.72], [.50, -.98, 2.74], [.74, -.82, 2.78], [.96, -.60, 2.82], [1.12, -.36, 2.85], [1.17, -.10, 2.86], [1.08, .10, 2.85], [.84, .27, 2.81], [.49, .34, 2.78]]
/** A place on the flank of the turret: i = along its outline (0 front, 4 right, 9 back, 14 left), t = 0 at the widest line, 1 at the roof. Small gear in units. */
const flank = (k, i, t, fn) => { const a = Math.floor(i), f = i - a, n = WIDE.length, W = mix(WIDE[a % n], WIDE[(a + 1) % n], f), R = mix(ROOF[a % n], ROOF[(a + 1) % n], f), y0 = CREASE, p = [lerp(W[0], R[0], t), lerp(y0, R[2], t), lerp(W[1], R[1], t)], along = sub([...WIDE[(a + 1) % n], 0], [...WIDE[a % n], 0]), d = [R[0] - W[0], R[2] - y0, R[1] - W[1]]; let N = cross([along[0], 0, along[1]], d); if (N[0] * (W[0] - RX) + N[2] * (W[1] - RZ) < 0) N = N.map(v => -v); kit(k, p, N, fn) }
/** The cast turret with the bulge at the back, its two flaps, hatch and bolted front plate. Returns the id of the casting. In metres, drawn where the hull has it. */
export function grantTurret(k) {
  const o = WIDE.map((_, i) => { const p = WIDE[i], a = Math.atan2(p[0] - RX, p[1] - RZ); return [RX + Math.sin(a) * .74, RZ + Math.cos(a) * .74] }), at = (P, y) => P.map(([x, z, h], i) => [x, typeof y === 'function' ? y(h, i) : y, z]), blend = (P, Q, t) => P.map((p, i) => [...mix(p.slice(0, 2), Q[i].slice(0, 2), t), Q[i][2]])
  const c = [.33, -.2], roof = (q, d) => ROOF.map(([x, z, h]) => [lerp(x, c[0], q), h + d, lerp(z, c[1], q)]), belly = ROOF.map(([x, z, h], i) => { const p = mix(WIDE[i], [x, z], .5), f = i && i < 17 && i !== 1 ? .02 : 0; return [p[0] + (p[0] - c[0]) * f, lerp(CREASE, h, .54), p[1] + (p[1] - c[1]) * f] })
  skin(k, [at(o, 2.13), at(o, 2.19), at(blend(o, WIDE, .8), 2.235), at(blend(o, WIDE, .98), 2.285), at(WIDE, CREASE), belly, at(blend(WIDE, ROOF, .95), h => h - .045), roof(.07, .012), roof(.2, .05), roof(.5, .07)], { soft: true }); const id = k.piece
  return id
}
/** The bolted plate in the front of the Grant's turret: boss with the hole of the machine gun, sight slot; the gun itself is gun37. In metres. */
const FACE = [0, .31, .41], faceAt = (x, t) => [x, lerp(2.33, 2.74, t), lerp(.685, .355, t)]
export function grantFace(k) {
  const O = [[-.34, .97], [.44, .97], [.55, .88], [.6, .55], [.5, .2], [.36, .1], [-.28, .1], [-.38, .2], [-.42, .5], [-.42, .88]], at = (x, t, d) => { const n = unit(FACE); return faceAt(x, t).map((v, i) => v + n[i] * d) }, c = [.08, .5]
  skin(k, [O.map(([x, t]) => at(x, t, -.05)), O.map(([x, t]) => at(x, t, .012)), O.map(([x, t]) => at(lerp(x, c[0], .03), lerp(t, c[1], .03), .02))], { hi: i => i === 1, by: unit(FACE) })
  studPath(k, O.slice(0, -1).concat([O[9], O[0]]).map(([x, t]) => at(lerp(x, c[0], .09), lerp(t, c[1], .1), .02)).slice(1, 10), FACE, .085, .013)
  // the boss right of the gun, the sight slot left of it
  put(k, at(-.19, .42, .01), FACE, () => { k.lathe([[.135, 0], [.13, .05], [.1, .1], [.05, .125], [0, .13]], { n: 14, soft: true }) }); put(k, at(-.2, .36, .1), [0, .1, 1], () => k.lathe([[.045, 0], [.035, .035], [.0, .035]], { n: 9 }))
  put(k, at(.32, .58, .015), FACE, () => { k.loft([{ y: 0, p: A.oblong(.36, .2, .07) }, { y: .05, p: A.oblong(.3, .15, .06) }, { y: .06, p: A.oblong(.27, .12, .05) }], { soft: false }); k.at(0, .061, 0, () => brick(k, .17, .004, .06, { m: 'ink' })); k.at(0, .066, .045, () => brick(k, .2, .02, .025)) })
}
/** The 37 mm gun M5 in its square box, with the machine gun beside it. y = 0 and z = 0: the pivot behind the front plate, in metres. */
export function gun37(k, { tip = 1.22 } = {}) {
  A.prism(k, [[-.1, .07], [.25, .065], [.3, .03], [.3, -.14], [.26, -.18], [.1, -.2]], { w: .22, b: .012 }); k.at(0, -.2, .24, () => brick(k, .18, .03, .16, { m: 'ink' })); k.at(0, -.1, .302, () => k.lathe([[.028, 0], [.024, .02], [0, .02]], { axis: 'z', n: 8 }))
  k.at(-.16, .01, .14, () => { k.lathe([[.018, 0], [.018, .29]], { axis: 'z', n: 7, m: 'metal' }); k.lathe([[.018, .29], [0, .28]], { axis: 'z', n: 7, m: 'ink' }) })
  k.moving('recoil', [0, 0, .3], () => A.barrel(k, [[.29, .054], [.34, .05], [.51, .048], [.515, .039], [tip, .03]], { n: 12, bore: .019 })); return [0, 0, tip]
}
/** The British ring with two half lids, around its middle, in metres. open: the rear half lies back. scope: the periscope in the front half. */
export function splitRing(k, { open = true, scope = true } = {}) {
  const P = [[.325, .008]]; for (let i = 0; i <= 9; i++) { const a = i / 9 * PI; P.push([Math.cos(a) * .325, .01 + Math.sin(a) * .315]) }
  k.lathe([[.43, -.06], [.42, .06], [.405, .085], [.34, .09]], { n: 26, hi: [1] }); k.lathe([[.34, .09], [.335, .07], [0, .07]], { n: 22, m: 'ink' })
  for (const s of [1, -1]) k.at(0, s < 0 && open ? .035 : .075, s < 0 && open ? -.345 : 0, () => { k.plate(P.map(([x, z]) => [x, z * s]), .035, { b: .01 }); k.at(0, .035, s * .17, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .24, .08))) }, s < 0 && open ? [-.12, 0, 0] : undefined); for (const x of [.27, -.27]) k.at(x, .1, -.02, () => brick(k, .05, .04, .09))
  if (scope) k.at(-.02, .1, .17, () => { brick(k, .16, .03, .14); k.at(0, .055, 0, () => brick(k, .1, .09, .1)); k.at(0, .06, .051, () => brick(k, .07, .045, .006, { m: 'glass' })) })
}
/** What stands on the turret: the ring of the split hatch (its rear half lies open when open), the periscope, two flaps, the port of the smoke mortar, the air outlet; stand: two posts with a plate in front of the hatch. In metres. */
export function grantTop(k, { open = true, stand = true } = {}) {
  k.at(.70, 2.855, -.3, () => splitRing(k, { open }))
  if (stand) k.at(-.02, 2.79, .12, () => { for (const x of [-.055, .055]) k.at(x, .09, 0, () => brick(k, .022, .2, .03, { m: 'frame' })); k.at(0, .2, 0, () => brick(k, .22, .022, .07, { m: 'frame' }), [0, 0, .1]) }, [0, .9, 0])
  k.at(-.27, 2.72, .1, () => k.loft([{ y: 0, p: A.oblong(.19, .19, .04) }, { y: .06, p: A.oblong(.15, .15, .04), hi: true }])); k.at(-.27, 2.782, .1, () => k.lathe([[.045, 0], [0, .001]], { n: 8, m: 'ink' }))
  k.at(-.25, 2.735, -.5, () => k.lathe([[.1, 0], [.1, .045], [.085, .06], [0, .065]], { n: 12, hi: [1] }))
  flank(k, 13.85, .26, () => visor(k)); flank(k, 6.45, .3, () => visor(k))
}
/** A split iron that stands on the roof before the ring of a turret, and the guard of a periscope, in metres. */
const roofIrons = k => {
  for (const P of [[[-.5, .8], [-.52, -.9]], [[-.22, 1.05], [.55, 1.05], [1.0, .55]]]) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at((a[0] + b[0]) / 2, T + .025, (a[1] + b[1]) / 2, () => { brick(k, .012, .05, l); k.at(.025, -.02, 0, () => brick(k, .05, .01, l)) }, [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0]) }
  k.at(.28, T, 1.2, () => { k.one(() => { for (const x of [-.1, .1]) k.at(x, .04, 0, () => brick(k, .02, .08, .1)); k.at(0, .075, 0, () => brick(k, .22, .015, .1)) }); k.at(0, .035, 0, () => brick(k, .17, .05, .06, { m: 'ink' })) })
}
/** The roof hatch on the right, the rear wall with its box of air holes and its flap. In metres. */
export const leeRoof = k => {
  roofIrons(k); k.at(-.84, T, 0, () => { k.plate(A.oblong(.5, .55, .04), .022, { b: .006 }); for (const x of [-.14, .14]) k.at(x, .025, -.27, () => brick(k, .05, .03, .14)); kit(k, [0, .02, .2], [0, 1, 0], () => A.handle(k, .24, .08)) })
  kit(k, [-.55, 1.975, -.965], [0, 0, -1], () => visor(k, { w: .42, h: .36 })); k.at(.625, 1.9, -.98, () => { brick(k, .22, .1, .06); for (const x of [-.05, .05]) k.at(x, 0, -.032, () => brick(k, .08, .07, .004, { m: 'ink' })) })
}
/** A headlamp under its hoop on the front of the hull, in metres. */
export const leeLamp = k => { kit(k, [0, 0, 0], [0, 1, 0], () => A.lamp(k, .16, { foot: .12, cover: false })); k.one(() => { for (const s of [1, -1]) pipe(k, [[s * .11, 0, .09], [s * .115, .2, .05], [s * .09, .31, .02], [0, .345, .01]], .012, 'main', 4); for (const s of [1, -1]) pipe(k, [[s * .11, .0, -.12], [s * .115, .2, .05]], .01, 'main', 4) }) }
/** The casting at the foot of the front plate for the two fixed machine guns beside the driver: a wedge .36 m wide with two round openings that look level to the front, a raised field between them, rivets around it. Here the guns are out, as in every museum picture. In units, on the lower plate, +Z up it. */
const gunPort = k => {
  const u = .936; A.prism(k, [[.19, -.02], [.17, .045], [-.1, .135], [-.185, .0], [-.185, -.02]], { w: .6, b: .012 })
  k.at(0, 0, 0, () => A.prism(k, [[.13, .05], [.1, .075], [-.11, .17], [-.19, .03]], { w: .17, b: .012 }))
  for (const x of [-.185, .185]) k.at(x, .06, -.06, () => { k.lathe([[.092, -.12], [.097, .1], [.084, .116], [.072, .113]], { n: 14, hi: [2] }); k.lathe([[.074, .112], [0, .1]], { n: 12, m: 'ink' }) }, [-u, 0, 0])
  k.one(() => { for (const [x, z] of [[.25, .25], [.03, .25], [.37, .02]]) k.at(x, .0, z, () => k.lathe([[.03, 0], [.024, .018], [0, .024]], { n: 6 })) })
}
/** The front of the M3: the door before the driver with its flap, the two holes of the fixed machine guns, lamps, patches on the slanted plate. In metres. */
export function leeFace(k, { lamps = true } = {}) {
  leeFront(k, -.01, .42, () => { k.plate(A.oblong(.53 * M, .4 * M, .07), .045, { b: .015 }); k.at(0, .05, .02, () => visor(k, { w: .36, h: .26 })); k.at(-.3, .05, .33, () => k.rod(.04, .6, { axis: 'x', n: 6 })); k.at(.38, .05, -.28, () => A.brick(k, .1, .1, .12)) })
  leeFront(k, .58, 1.8, () => gunPort(k))
  if (lamps) k.mirror(() => k.at(1.08, 1.2, 2.33, () => leeLamp(k)))
}

// ---------------------------------------------------------------- the vehicles
/** Light stone with brown patches in a pale edge. trim is canvas, glow a faded red. */
const DESERT = { main: '#cdb88a', frame: '#7d6c4d', trim: '#9c8a5c', panel: '#8c7350', metal: '#7f7a6c', rubber: '#45423d', glow: '#7c2c1e', accent: '#ece3cb', ink: '#17150f', glass: '#b6d0d2' }
/** A tin with a handle, in metres: w along x, h high, l along z. sign: a letter on its outer side (+x). */
const tin = (k, [w, h, l], sign) => { k.plate(rect(w, l, .02), h, { b: .012, m: 'frame' }); k.at(0, h + .012, 0, () => brick(k, .02, .022, l * .6, { m: 'metal' })); if (sign) kit(k, [w / 2 + .004, h * .5, 0], [1, 0, 0], () => serial(k, sign, .2)) }
/** A steel helmet from above, in metres; net: with a net over it. */
const helmet = (k, net) => { k.lathe([[.155, 0], [.15, .014], [.122, .032], [.112, .07], [.082, .108], [.03, .124], [0, .125]], { n: 14, m: net ? 'trim' : 'frame', soft: true }); if (net) k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .004, 0, () => k.tube([[-.13, .02, 0], [-.108, .075, 0], [-.05, .123, 0], [.05, .123, 0], [.108, .075, 0], [.13, .02, 0]], .006, { n: 3, m: 'frame', step: 1 }), [0, i * PI / 4, 0]) }) }
/** What the crew carries on the left front guard: three tins in a rack, rolled blankets and a bag over them, two helmets on the edge. */
const loadLeft = k => {
  for (const [i, s] of [[0, ''], [1, 'W'], [2, '']]) k.at(1.27, 1.2, 2.34 - i * .165, () => tin(k, [.2, .25, .15], s)); k.one(() => { for (const y of [1.215, 1.27]) k.at(1.385, y, 2.18, () => brick(k, .012, .022, .54)); for (const z of [2.44, 2.26, 2.095, 1.92]) k.at(1.385, 1.32, z, () => brick(k, .014, .24, .02)) })
  const roll = (x, y, r, o = 0) => pipe(k, [[x, y - .03, 2.5 + o], [x, y + .01, 2.35 + o], [x + .01, y + .03, 2.1 + o], [x + .02, y, 1.86 + o], [x + .03, y - .1, 1.66 + o], [x + .03, y - .25, 1.52 + o]], r, 'trim', 7); roll(1.33, 1.53, .06); roll(1.22, 1.55, .062, .01); roll(1.28, 1.62, .055, -.06)
  pipe(k, [[1.27, 1.47, 1.9], [1.3, 1.42, 1.76], [1.33, 1.32, 1.66], [1.34, 1.25, 1.6]], .085, 'panel', 8); for (const z of [1.94, 1.62]) k.at(1.41, 1.11, z, () => k.at(0, 0, 0, () => helmet(k, z < 1.8), [0, 0, -PI / 2 - .12]))
}
/** On the right front guard: two large tins, a cooking pot, a box under a sheet. */
const loadRight = k => {
  for (const z of [2.42, 2.17]) k.at(-1.24, 1.195, z, () => tin(k, [.24, .34, .23])); k.at(-1.2, 1.35, 1.9, () => k.lathe([[0, -.1], [.1, -.1], [.14, -.06], [.15, .06], [.13, .1], [0, .11]], { axis: 'x', n: 14, m: 'frame' })); k.at(-1.2, 1.22, 1.9, () => brick(k, .22, .05, .26, { m: 'trim' })); k.at(-1.12, 1.3, 1.62, () => k.box(.34, .2, .26, { b: .02, m: 'frame' })); pipe(k, [[-1.28, 1.43, 1.7], [-1.1, 1.45, 1.68], [-.92, 1.4, 1.66]], .06, 'trim', 7)
}
/** The sheet over the opening of the gun, held up in front by two stays. */
const gunSheet = k => { bent(k, [[1.52, 2.11], [1.37, 2.17], [1.14, 2.19], [.98, 2.175]], -1.12, -.52, .012, { m: 'trim', wide: [[-1.02, -.6], [-1.08, -.55], [-1.12, -.52], [-1.05, -.56]] }); for (const x of [-1.01, -.61]) pipe(k, [[x, 2.1, 1.48], [x + .03, 1.62, 1.44]], .01, 'metal', 4) }
/** A box on a sponson from z0 to z1, its top at the heights h0 and h1, in metres, with lid, hasps and hinges. s = 1 left, -1 right. */
export const sponsonBox = (k, s, { z0 = -1.36, z1 = -2.23, h0 = 2.06, h1 = 2.02, x0 = .85, x1 = 1.27 } = {}) => k.at(s * (x0 + x1) / 2, 0, 0, () => {
  A.prism(k, [[z0, h0], [z1, h1], [z1, 1.47], [z0, 1.58]], { w: x1 - x0, b: .008 }); k.at(0, 0, 0, () => A.prism(k, [[z0 + .015, h0 + .018], [z1 - .015, h1 + .018], [z1 - .015, h1 - .025], [z0 + .015, h0 - .025]], { w: x1 - x0 + .03, b: .006 })); for (const t of [.2, .8]) k.at(s * ((x1 - x0) / 2 + .018), lerp(h0, h1, t) - .05, lerp(z0, z1, t), () => { brick(k, .02, .1, .05); k.at(s * .01, -.03, 0, () => brick(k, .03, .03, .07)) })
  kit(k, [0, lerp(h0, h1, .5) + .018, lerp(z0, z1, .5)], [0, 1, 0], () => A.handle(k, .26, .07))
})
/** A line in paint on the flank of the turret through corners [i, t]; w: its width in metres. */
const flankLine = (k, P, w, s, on) => painted(k, on, () => k.one(() => {
  A.begin(k, s); const n = WIDE.length, at = (i, t) => { const a = Math.floor(i), f = i - a, W = mix(WIDE[a % n], WIDE[(a + 1) % n], f), R = mix(ROOF[a % n], ROOF[(a + 1) % n], f), y = lerp(CREASE, R[2], t), b = 1 + .02 * (1 - Math.abs(t - .5) * 2); return [RX + (lerp(W[0], R[0], t) - RX) * b * 1.022, y, RZ + (lerp(W[1], R[1], t) - RZ) * b * 1.022] }
  for (let e = 0; e + 1 < P.length; e++) { const A0 = at(...P[e]), B0 = at(...P[e + 1]), N = unit([(A0[0] + B0[0]) / 2 - RX, .25, (A0[2] + B0[2]) / 2 - RZ]); for (let q = 0; q < 4; q++) { const a = at(...mix(P[e], P[e + 1], q / 4)), b = at(...mix(P[e], P[e + 1], (q + 1) / 4)), d = unit(cross(N, sub(b, a))).map(x => x * w / 2); k.quad(...[a.map((x, i) => x - d[i]), b.map((x, i) => x - d[i]), b.map((x, i) => x + d[i]), a.map((x, i) => x + d[i])], N) } }
}))
/** The patches of the photographed tank: some where the picture shows them (the left side), the rest by chance; each in a pale edge. Places in metres. */
const desertCoat = () => {
  const B = [[1.15, 2.5, .3, .2, .15, .24], [.9, 2.6, -.85, .5, .2, .4], [1.12, 1.45, 1.3, .25, .17, .25], [1.3, 1.34, -.12, .3, .2, .42], [1.3, 1.22, .75, .3, .18, .4], [1.3, 1.65, -.78, .3, .32, .2], [1.2, 1.95, -2.05, .4, .24, .34], [1.35, 1.05, 2.5, .2, .2, .3], [1.38, 1.1, 1.35, .2, .2, .42], [1.38, 1.05, -1.6, .2, .3, .5]], noise = A.patches({ size: 1.9, cover: .4, seed: 11, long: 1.1 }).f
  const f = (x, y, z) => { x /= M; y /= M; z /= M; let b = -9; for (const [a, c, d, e, g, h] of B) b = Math.max(b, 1 - Math.hypot((x - a) / e, (y - c) / g, (z - d) / h)); return Math.max(b * .25, noise(x * M, y * M, z * M) - Math.max(0, x - .55) * .6) }
  return [{ m: 'accent', grain: .7, f: (x, y, z) => f(x, y, z) + .03 }, { m: 'panel', grain: .7, f }]
}
// Grant I of an armoured regiment in the Gazala battle, Libya, 6 June 1942, as photographed beside a burnt-out Panzer I: riveted hull with the radial engine, the short 75 mm gun M2, British guards over the tracks, tins, rolled sheets and helmets on the front guards, a high box on the left, light stone with brown patches in pale edges, the triangle of A Squadron on the turret. What the photograph hides follows the early Grant of the Tank Museum.
models['uk-m3-grant'] = { family: 'us-m3-lee', real: true, paint: DESERT, build(rig, u) {
  leeGear(rig); const camo = desertCoat()
  rig.add('body', null, k => A.coat(k, { camo }, () => real(k, () => {
    leeHull(k); leeDeck(k); leeStern(k); leeMount(k); leeRoof(k); leeFace(k); sandGuards(k); leeDoor(k, 1); leeDoor(k, -1)
    leeCheek(k, .99, 1.78, () => visor(k, { w: .42, h: .46 })); sponsonBox(k, 1, { h0: 2.09, h1: 2.04 }); sponsonBox(k, -1, { h0: 1.88, h1: 1.77 }); loadLeft(k); loadRight(k); gunSheet(k)
    pipe(k, [[.45, 1.9, -1.2], [.7, 1.89, -1.22], [.95, 1.83, -1.2], [1.18, 1.82, -1.18]], .075, 'trim', 8); kit(k, [1.24, 1.66, -1.25], [0, 1, 0], () => A.aerial(k, 2.7, { r: .013 }))
  })))
  const gun = rig.node(null, m([-.81, 1.75, 1.1])); rig.main = rig.add('main', gun, k => { let r; A.coat(k, { camo, off: m([-.81, 1.75, 1.1]) }, () => real(k, () => { r = gun75M2(k) })); return { mouth: [m(r)] } })
  const o = [RX, T, RZ], tur = rig.node(null, m(o)); rig.add('turret', tur, k => A.coat(k, { camo, off: m(o) }, () => real(k, () => k.at(-RX, -T, -RZ, () => { const id = grantTurret(k); grantFace(k); grantTop(k); flankLine(k, [[12.35, .92], [12.9, .22], [11.8, .22], [12.35, .92]], .03, 'glow', id); k.at(.5, 2.9, .1, () => k.at(0, 0, 0, () => k.lathe([[0, -.1], [.08, -.085], [.12, -.02], [.11, .06], [.05, .1], [0, .105]], { n: 9, m: 'frame' }))); kit(k, [-.1, 2.78, -.55], [0, 1, 0], () => A.aerial(k, 1.9, { r: .013 })) }))))
  const p = [-.04, 2.5, .40], small = rig.node(tur, m(sub(p, o))); rig.second = rig.add('secondary', small, k => { let r; A.coat(k, { camo, off: m(p) }, () => real(k, () => { r = gun37(k) })); return { mouth: [m(r)] } })
  rig.tick.push(q => { gun.rotation.y = Math.max(-.25, Math.min(.25, q.aim ?? 0)) })
  return { tur }
} }

// ---------------------------------------------------------------- the recovery tank M31
/** White or yellowish strokes of a stencil: A S V 5 7 9 and a dash; h high, in units, +Z up. on: the id of the plate below. */
const stencilled = (k, text, h, on, m = 'accent') => painted(k, on, () => k.one(() => {
  const L = { A: '00-14-20 05-15', S: '24-04-02-22-20-00', V: '04-10-24', 5: '24-04-02-22-20-00', 7: '04-24-10', 9: '22-02-04-24-20-00', '-': '02-12' }, u = h / 4, w = h * .17, all = [...text], way = k.m.determinant() < 0 ? -1 : 1
  A.begin(k, m); all.forEach((c, i) => { const x0 = (all.length / 2 - i) * 2.9 * u - u * .4; for (const l of (L[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => [(x0 - q[0] * u) * way, (q[1] === '5' ? -.7 : q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .012, z]), [0, 1, 0]) } } })
}))
/** The American cast turret, turned round as on the M31: [x, z] of its widest line, [x, z, height] of its roof. Its left front stands to the left here, the slope of the gun looks back. */
const TW = [[.35, .69], [.70, .60], [.99, .36], [1.15, .04], [1.19, -.30], [1.09, -.64], [.84, -.90], [.55, -1.0], [.10, -1.0], [-.16, -.88], [-.36, -.62], [-.46, -.28], [-.47, .04], [-.40, .34], [-.22, .56], [.06, .67]]
const TR = [[.35, .60, 2.77], [.66, .50, 2.73], [.90, .28, 2.68], [1.02, .02, 2.65], [1.02, -.18, 2.65], [.93, -.34, 2.67], [.74, -.40, 2.70], [.54, -.41, 2.73], [.12, -.41, 2.77], [-.12, -.39, 2.79], [-.31, -.28, 2.80], [-.42, -.10, 2.80], [-.43, .08, 2.80], [-.36, .32, 2.80], [-.19, .52, 2.80], [.07, .60, 2.79]]
const TB = 2.25, turretAt = (i, t, d = 0) => { const n = TW.length, a = Math.floor(i), f = i - a, W = mix(TW[(a + n) % n], TW[(a + 1 + n) % n], f), R = mix(TR[(a + n) % n], TR[(a + 1 + n) % n], f), b = 1 + .055 * Math.sin(Math.min(1, t) * PI) * (a > 4 && a < 9 ? 0 : 1) + d; return [.35 + (lerp(W[0], R[0], t) - .35) * b, lerp(TB, R[2], t), -.15 + (lerp(W[1], R[1], t) + .15) * b] }
/** The turret of the M31 with the ring of its hatch, the flap on the left, the false 37 mm gun in front. In metres. Returns the id of the casting. */
export function m31Turret(k) {
  const n = TW.length, ring = (t, d) => TW.map((_, i) => turretAt(i, t, d)), low = (y, q) => TW.map(([x, z]) => [lerp(x, .35, q), y, lerp(z, -.15, q)]), flat = (q, d) => TR.map(([x, z, h]) => [lerp(x, .32, q), h + d, lerp(z, .05, q)])
  skin(k, [low(2.12, .05), low(2.2, .01), ring(0), ring(.33), ring(.66), ring(.93), flat(.06, .005), flat(.2, .03), flat(.6, .045)], { soft: true }); const id = k.piece
  const at = (i, t, fn) => { const p = turretAt(i, t), a = sub(turretAt(i + .2, t), p), b = sub(turretAt(i, t + .1), p); let N = cross(a, b); if (N[0] * (p[0] - .35) + N[2] * (p[2] + .15) < 0) N = N.map(v => -v); kit(k, p, N, fn) }
  at(2.45, .32, () => visor(k, { w: .42, h: .46 })); k.at(.72, 2.735, .02, () => k.lathe([[.14, -.06], [.14, .03], [.12, .045], [0, .05]], { n: 14, hi: [1] }), [0, 0, -.16])
  for (const i of [.2, 14.5]) at(i, .86, () => A.liftEye(k, .09)); k.at(.05, 2.8, .19, () => k.at(0, 0, 0, () => splitRing(k, { scope: false }), [0, .55, 0]))
  // the false gun: a plain pipe that leans up a little
  k.at(.1, 2.5, .55, () => { k.lathe([[.06, 0], [.06, .12], [.035, .13], [.033, .92], [.025, .92], [.02, .8], [0, .8]], { axis: 'z', n: 10 }); k.lathe([[.085, .06], [.085, .1], [0, .11]], { axis: 'z', n: 10 }) }, [-.19, 0, 0])
  // the bolted plate on the slope, with the brackets of the boom
  put(k, [.33, 2.46, -.735], [0, .78, -.62], () => { k.plate(A.oblong(.74, .6, .09), .03, { b: .008 }); for (const P of [[[-.33, 0, .2], [-.33, 0, -.2]], [[.33, 0, .2], [.33, 0, -.2]], [[-.26, 0, .265], [.26, 0, .265]], [[-.26, 0, -.265], [.26, 0, -.265]]]) studRow(k, ...P.map(([x, , z]) => [x, .03, z]), 5, [0, 1, 0], .016) })
  return id
}
/** The boom from its hinge (y = 0, z = 0) to its tip along +Z, in metres: two channels that run together, crossed bars, the gusset with the two deeper tips, the towers with the screw and the two cables, the folded jack legs under it. */
export function m31Boom(k) {
  const X = s => lerp(.3, .165, s / 3.1), beam = (s0, s1, y0, y1, o = 0) => { const a = X(s0) + o, b = X(s1) + o, l = Math.hypot(s1 - s0, b - a), yaw = Math.atan2(b - a, s1 - s0); k.at((a + b) / 2, 0, (s0 + s1) / 2, () => { k.at(0, (y0 + y1) / 2, 0, () => brick(k, .018, y1 - y0, l)); for (const y of [y0, y1]) k.at(.03, y, 0, () => brick(k, .065, .018, l)) }, [0, yaw, 0]) }
  const bar = (x0, s0, x1, s1, y, w = .045) => { const l = Math.hypot(x1 - x0, s1 - s0); k.at((x0 + x1) / 2, y, (s0 + s1) / 2, () => brick(k, w, .02, l), [0, Math.atan2(x1 - x0, s1 - s0), 0]) }
  for (const q of [1, -1]) k.at(0, 0, 0, () => { beam(-.02, 3.1, -.055, .12) }, [0, 0, 0], [q, 1, 1])
  k.one(() => { for (const [a, b] of [[.45, 1.0], [1.05, 1.6], [1.65, 2.2]]) { bar(X(a), a, -X(b), b, .11); bar(-X(a), a, X(b), b, .11); bar(-X(a), a, X(a), a, .11) } }); k.at(0, .03, 2.65, () => brick(k, .36, .02, .8)); k.at(0, -.06, .1, () => k.lathe([[.03, -.36], [.03, .36]], { axis: 'x', n: 8, m: 'metal' }))
  // the gusset and the two halves of the tip with the wheel between them
  for (const q of [1, -1]) {
    k.at(q * .2, 0, 0, () => A.prism(k, [[2.93, .17], [3.2, .17], [3.33, .07], [3.33, -.13], [3.22, -.2], [3.16, -.27], [3.04, -.27], [2.93, -.1]], { w: .03, b: .006 })); for (const [s, y] of [[3.0, .12], [3.1, -.2]]) k.at(q * .22, y, s, () => k.lathe([[0, -.02], [.035, -.02], [.035, .03], [0, .04]].map(([r, x]) => [r, x]), { axis: 'x', n: 8, m: 'metal' }))
    k.at(q * .12, 0, 0, () => { A.prism(k, [[3.1, .11], [3.98, .11], [4.12, .02], [4.12, -.06], [3.72, -.14], [3.1, -.14]], { w: .03, b: 0 }); for (const [P, o] of [[[[3.12, .125], [3.99, .125], [3.99, .105], [3.12, .105]], 0], [[[3.12, -.125], [3.74, -.125], [3.74, -.145], [3.12, -.145]], 0], [[[3.98, .125], [4.135, .02], [4.12, .01], [3.97, .105]], 0], [[[4.135, .025], [4.135, -.065], [4.115, -.065], [4.115, .025]], 0], [[[4.135, -.06], [3.73, -.145], [3.73, -.125], [4.12, -.045]], 0]]) k.at(q * .035, 0, 0, () => A.prism(k, P, { w: .1, b: 0 })) })
  }
  k.at(0, -.0, 3.95, () => { k.lathe([[.11, -.03], [.11, -.02], [.08, -.01], [.08, .01], [.11, .02], [.11, .03], [0, .03]], { axis: 'x', n: 16, m: 'metal' }); k.lathe([[.025, -.17], [.025, .17]], { axis: 'x', n: 7, m: 'metal' }) })
  // the hook at its clevis
  A.cable(k, [[0, .11, 3.95], [0, .05, 4.05], [0, -.1, 4.06], [0, -.2, 4.05]], { r: .016, step: 2, eyes: false }); k.at(0, -.27, 4.05, () => { brick(k, .07, .14, .06, { m: 'metal' }); k.tube([[0, -.06, 0], [0, -.13, .01], [0, -.2, .05], [0, -.24, 0], [0, -.2, -.06]], .018, { n: 5, m: 'metal', step: 2 }) })
  // three spare rings for the drive wheels, flat on the two channels from the towers on, their teeth in each other
  for (const s of [.59, 1.195, 1.8]) k.at(0, .131, s, () => spareRing(k))
  // the towers over the hinge, the roller between them, the screw from the turret, the cables to the gusset
  for (const q of [1, -1]) for (const o of [-.055, .055]) k.at(q * .27 + o, 0, 0, () => A.prism(k, [[-.16, .1], [.19, .1], [.24, .54], [.02, .61], [-.13, .38]], { w: .022, b: 0 })); k.one(() => { for (const q of [1, -1]) { k.at(q * .27, .58, .13, () => brick(k, .15, .02, .22), [-.3, 0, 0]); k.at(q * .27, .3, .205, () => brick(k, .12, .36, .02)) } })
  k.at(0, .42, .05, () => k.lathe([[.06, -.22], [.06, .22]], { axis: 'x', n: 12, m: 'metal' })); k.at(0, .3, .1, () => k.lathe([[.025, -.3], [.025, .3]], { axis: 'x', n: 7, m: 'metal' })); k.at(0, .3, .28, () => { k.lathe([[0, 0], [.13, 0], [.14, .03], [.14, .07], [.11, .1], [0, .11]], { n: 16 }) })
  pipe(k, [[-.02, .5, -.55], [-.01, .44, .0]], .032, 'metal', 8); k.at(-.01, .43, -.08, () => k.lathe([[.05, 0], [.05, .1]], { axis: 'z', n: 8 }))
  for (const q of [1, -1]) { pipe(k, [[q * .27, .47, .2], [q * .215, .16, 2.95]], .012, 'metal', 5); k.at(q * .262, .43, .36, () => k.lathe([[.0, 0], [.025, .02], [.025, .2], [0, .22]], { axis: 'z', n: 6, m: 'metal' }), [.11, 0, 0]) }
  // the jack legs, folded forward
  for (const q of [1, -1]) { const P = s => [q * (X(s) + .025), -.13, s]; k.at(0, 0, 0, () => { k.tube([P(3.12), P(1.15)], .048, { n: 9, step: 1 }); k.tube([P(1.2), P(.95)], .038, { n: 8, step: 1, m: 'metal' }) }); for (const s of [3.05, 1.18]) { const p = P(s); k.at(...p, () => k.lathe([[.06, -.05], [.06, .05], [0, .05]], { axis: 'z', n: 9 })) } for (const s of [1.5, 1.66]) k.at(...P(s), () => k.at(0, -.07, 0, () => brick(k, .02, .07, .02, { m: 'metal' }))); k.at(q * X(1.4), -.05, 1.4, () => brick(k, .05, .05, .04)) }
  // the winch rope under the boom, and its wheel under the hinge
  pipe(k, [[.02, -.3, .12], [.0, -.1, 1.2], [0, -.07, 2.6], [0, -.07, 3.9]], .014, 'metal', 5); k.at(0, -.28, .12, () => { k.lathe([[.14, -.035], [.14, -.022], [.1, -.01], [.1, .01], [.14, .022], [.14, .035], [0, .04]], { axis: 'x', n: 14, m: 'metal' }); for (const x of [-.06, .06]) k.at(x, .12, -.02, () => brick(k, .018, .34, .09), [.12, 0, 0]) })
}
/** The round housing in the right side with its door, the false 75 mm gun on it and the box on top. In metres. */
const falseGun = k => {
  leeMount(k); k.at(-.81, 1.64, 1.38, () => A.prism(k, [[.06, .39], [.075, .37], [.075, -.37], [.06, -.39], [-.04, -.39], [-.04, .39]], { w: .5, b: .006 })); for (const y of [1.9, 1.66, 1.42]) k.at(-.555, y, 1.46, () => { brick(k, .13, .07, .02); k.at(.03, 0, .01, () => k.lathe([[.02, -.045], [.02, .045]], { n: 7 })) }); kit(k, [-1.0, 1.55, 1.458], [0, 0, 1], () => A.handle(k, .2, .07), [1, 0, 0])
  k.at(-.86, 1.77, 1.4, () => { k.lathe([[.1, 0], [.1, .07], [.075, .09], [.068, .4], [.062, 1.14], [.07, 1.15], [.07, 1.2], [.045, 1.2], [.045, 1.0]], { axis: 'z', n: 16, hi: [6] }); k.lathe([[.045, 1.0], [0, 1.0]], { axis: 'z', n: 10, m: 'ink' }) }, [-.19, 0, 0])
  k.at(-.9, 2.15, 1.06, () => { k.plate(rect(.56, .54, .01), .3, { b: .006 }); k.at(0, .295, 0, () => k.plate(rect(.585, .565, .01), .03, { b: .008 })); k.at(.05, .25, .283, () => brick(k, .05, .1, .02)) })
}
/** A spare road wheel on its post, flat on the front. In metres around its foot. */
const spareWheel = k => { const r = .254; k.lathe([[r - .04, .03], [r, .045], [r, .225], [r - .04, .24]], { n: 18, m: 'rubber' }); k.lathe([[r - .04, .03], [r - .04, .245], [r - .06, .245], [r - .065, .16]], { n: 18, hi: [1] }); k.lathe([[r - .065, .15], [.07, .19], [.065, .25], [0, .255]], { n: 12 }); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .175, 0, () => k.at(0, 0, .13, () => brick(k, .03, .05, .13)), [0, i / 5 * PI * 2, 0]) }); k.lathe([[.02, 0], [.02, .3], [.045, .3], [.045, .33], [0, .33]], { n: 8, m: 'metal' }) }
/** A tall box on a sponson with straight walls: x from and to, z from and to, its top at the height h. Its foot follows the sponson. Returns its id. */
const tallBox = (k, x0, x1, z0, z1, h) => { const s = Math.sign(x0), a = (x0 + x1) / 2, w = Math.abs(x1 - x0), f = z => leeTop(s * Math.max(Math.abs(x0), Math.abs(x1)), z) - .03; k.at(a, 0, 0, () => A.prism(k, [[z0, h], [z1, h], [z1, f(z1)], [z0, f(z0)]], { w, b: .008 })); const id = k.piece; k.at(a, h - .005, (z0 + z1) / 2, () => k.plate(rect(w + .02, Math.abs(z1 - z0) + .02, .01), .025, { b: .008 })); return id }
/** What the M31 has behind: the boxes, the frame that carries the boom, the sockets of the jack legs, pipes, hooks, cans, ropes. */
function m31Rear(k, id) {
  const box = tallBox(k, .80, 1.325, -1.30, -2.37, 2.27); tallBox(k, -.79, -1.3, -1.35, -2.39, 2.27); tallBox(k, -1.0, -1.3, -.36, -1.34, 2.27)
  for (const z of [-1.55, -2.1]) k.at(-1.305, 2.23, z, () => brick(k, .02, .09, .05)); for (const z of [-.6, -1.1]) k.at(-1.305, 2.23, z, () => brick(k, .02, .09, .05)); k.at(.79, 2.22, -1.85, () => brick(k, .02, .09, .05))
  // a faint ring with a star on the left box
  ringStar(k, .31 * M, (u, v) => m([1.325, 1.935, -1.83]).map((q, i) => q + [0, v, -u][i]).map(q => q / M), { on: box, gaps: [0], rim: .8, tip: .62 })
  // two water cans in a rack on its back, a sheet over the edge
  for (const y of [1.56, 1.75]) k.at(1.06, y, -2.47, () => { k.box(.44, .17, .17, { b: .02, m: 'trim' }); k.at(0, 0, -.088, () => { brick(k, .36, .02, .012, { m: 'trim' }) }); k.at(.235, .02, .02, () => k.lathe([[0, 0], [.03, 0], [.03, .035], [0, .04]], { axis: 'x', n: 7, m: 'metal' })) }); k.one(() => { for (const x of [.86, 1.27]) k.at(x, 1.72, -2.47, () => brick(k, .02, .54, .03)); for (const x of [.86, 1.27]) k.at(x, 1.46, -2.47, () => brick(k, .03, .02, .2)) })
  bent(k, [[-2.1, 2.305], [-2.37, 2.31], [-2.42, 2.24], [-2.41, 2.08]], .92, 1.16, .012, { m: 'trim', wide: [[.95, 1.12], [.92, 1.16], [.94, 1.18], [1.0, 1.1]] })
  // the plate that leans over the edge of the deck, its four lugs, the sockets of the jack legs at both corners
  const n = [0, .72, -.69]; panel(k, [[.8, 1.645, -2.645], [-.8, 1.645, -2.645], [-.8, 1.79, -2.49], [.8, 1.79, -2.49]], { out: n, inner: 'main' }); const deckId = k.piece; for (const x of [.42, .1, -.3, -.58]) put(k, [x, 1.72, -2.568], n, () => A.prism(k, [[-.09, 0], [.1, 0], [.13, .07], [.1, .08], [-.07, .05]], { w: .025, b: 0 }))
  kit(k, [.36, 1.715, -2.572], n, () => stencilled(k, '5A-755A', .19, deckId)); kit(k, [-.47, 1.715, -2.572], n, () => stencilled(k, 'SV-99', .19, deckId))
  for (const s of [1, -1]) k.at(s * .7, 1.66, -2.52, () => { k.at(0, .02, 0, () => brick(k, .2, .03, .26)); for (const x of [-.085, .085]) k.at(x, .12, 0, () => A.prism(k, [[-.14, -.1], [.14, -.1], [.14, .02], [.05, .14], [-.05, .14], [-.14, .04]], { w: .022, b: 0 })) })
  // the frame that carries the boom in the middle of the deck
  const y0 = leeTop(0, -1.95); k.at(.19, 0, -1.95, () => { for (const x of [-.2, .2]) k.at(x, (y0 + 2.17) / 2, 0, () => brick(k, .05, 2.17 - y0, .06)); k.at(0, 2.16, 0, () => brick(k, .56, .04, .1)); k.at(0, y0 + .02, 0, () => brick(k, .6, .03, .14)); const a = Math.atan2(.4, 2.12 - y0); for (const s of [1, -1]) k.at(0, (y0 + 2.14) / 2, 0, () => brick(k, .035, .58, .02), [0, 0, s * a]) })
  // on the deck: a crate of boards, the upturned foot with its lugs, coils of rope
  k.at(-.5, leeTop(-.5, -1.62), -1.62, () => { k.box(.5, .25, .62, { b: .01, m: 'trim', foot: true }); k.at(0, .25, 0, () => { for (const x of [-.17, 0, .17]) k.at(x, .008, 0, () => brick(k, .16, .018, .66, { m: 'trim' })) }); for (const z of [-.24, .24]) k.at(0, .13, z * 1.33, () => brick(k, .46, .05, .015, { m: 'frame' })) }, [0, .12, .03])
  k.at(-.28, 1.83, -2.28, () => { brick(k, .62, .16, .03); k.at(0, -.08, .1, () => brick(k, .62, .03, .22)); for (const x of [-.18, .18]) k.at(x, 0, -.05, () => A.prism(k, [[.04, .06], [-.05, .03], [-.05, -.04], [.04, -.06]], { w: .05, b: 0 })) }, [.3, 0, 0])
  A.cable(k, [[.6, 1.72, -1.5], [.3, 1.78, -1.35], [.05, 1.76, -1.6], [.3, 1.74, -2.1], [.62, 1.76, -2.2], [.5, 1.78, -1.7], [.1, 1.82, -1.75], [-.1, 1.86, -2.2], [-.3, 1.84, -2.5], [-.42, 1.6, -2.69], [-.5, 1.36, -2.72], [-.52, .95, -2.7], [-.5, .68, -2.62], [-.44, .6, -2.5]], { r: .018, step: 2, m: 'metal', eyes: false })
  // on the back: the two turning bars, the tow box with the pintle
  for (const [y, a, b, r] of [[1.5, .66, -.66, .035], [1.41, .5, -.6, .032]]) { k.at(0, y, -2.69, () => k.lathe([[0, b], [r, b], [r, a], [0, a]], { axis: 'x', n: 9 })); for (const x of [.35, -.35]) k.at(x, y, -2.685, () => brick(k, .03, .1, .09)) } k.at(.57, 1.41, -2.69, () => { for (const y of [.03, -.03]) k.at(0, y, 0, () => brick(k, .12, .02, .07)); k.at(.03, 0, 0, () => k.lathe([[.018, -.06], [.018, .06]], { n: 6, m: 'metal' })) })
  k.at(0, .56, -2.5, () => { k.box(.56, .2, .34, { b: .015 }); k.at(0, 0, -.175, () => { k.lathe([[.085, 0], [.085, -.02], [0, -.03]].reverse(), { axis: 'z', n: 10 }); k.at(0, 0, -.05, () => brick(k, .07, .09, .1, { m: 'metal' })); k.at(0, .05, -.11, () => brick(k, .05, .08, .05, { m: 'metal' })) }); for (const s of [1, -1]) k.at(s * .36, .02, .1, () => A.prism(k, [[.1, .1], [-.16, .04], [-.16, -.08], [.1, -.1]], { w: .03, b: 0 }), [0, s * .5, 0]) })
  // the round cover on the back wall, the aerial beside the box, the lids of the tanks
  kit(k, [.62, 1.985, -.965], [0, 0, -1], () => k.lathe([[.22, 0], [.22, .1], [.15, .3], [0, .34]], { n: 14, soft: true })); kit(k, [1.2, leeTop(1.2, -1.12), -1.12], [0, 1, 0], () => A.aerial(k, 2.9, { r: .013 }))
}
/** The frame for towing low on the nose of the M31, between its two seams: a box of plate that leans out to the front, with a slot in its upper side, the pintle hook on its face and the roller for the winch cable under it. In metres. */
const towFrame = k => {
  A.prism(k, [[2.86, .785], [2.93, .77], [3.07, .7], [3.055, .44], [2.98, .415], [2.78, .46]], { w: .5, b: .008 })
  k.at(0, .7445, 2.985, () => brick(k, .3, .006, .055, { m: 'ink' }), [.47, 0, 0]); k.one(() => { for (const x of [-.2, .2]) k.at(x, .752, 2.97, () => k.lathe([[.018, 0], [.012, .014], [0, .016]], { n: 6 }), [.47, 0, 0]) })
  // the roller under it, with its nuts outside
  k.at(0, .425, 2.93, () => { k.lathe([[.035, -.24], [.035, .24]], { axis: 'x', n: 9, m: 'metal' }); for (const s of [1, -1]) k.at(s * .255, 0, 0, () => k.lathe(s > 0 ? [[.032, 0], [.032, .03], [0, .034]] : [[0, -.034], [.032, -.03], [.032, 0]], { axis: 'x', n: 6, m: 'metal' })) })
  // the hook that turns in its bearing: a thick collar, the lower jaw, the latch over it
  k.at(0, .575, 3.062, () => {
    k.lathe([[.085, 0], [.085, .02], [.06, .03], [.055, .055], [0, .055]], { axis: 'z', n: 12, hi: [1] })
    A.prism(k, [[.05, -.045], [.05, .045], [.1, .05], [.115, .005], [.14, -.01], [.165, .03], [.19, .02], [.19, -.05], [.14, -.085], [.08, -.075]], { m: 'frame', w: .08, b: .006 }); A.prism(k, [[.05, .05], [.05, .08], [.15, .085], [.19, .05], [.185, .015], [.15, .035], [.1, .05]], { m: 'frame', w: .055, b: .005 }); k.at(0, .06, .09, () => k.lathe([[.016, -.06], [.016, .06]], { axis: 'x', n: 7, m: 'metal' }))
  })
}
/** A spare toothed ring of the drive wheel, flat on its back, in metres: 13 pointed teeth, inside as many lugs with a bolt hole. */
const spareRing = k => {
  const P = []; for (let i = 0; i < 13; i++) for (const [d, o, q] of [[-.5, .255, .16], [-.33, .26, .165], [-.24, .275, .212], [-.07, .32, .22], [.07, .32, .22], [.24, .275, .212], [.33, .26, .165]]) { const a = (i + d) / 13 * PI * 2; P.push([Math.sin(a), Math.cos(a), o, q]) }
  k.one(() => { A.begin(k); P.forEach(([x, z, o, q], i) => { const [X, Z, O, Q] = P[(i + 1) % P.length], h = .032, f = (c, e, l, y) => [c * l, y, e * l]; k.quad(f(x, z, q, h), f(x, z, o, h), f(X, Z, O, h), f(X, Z, Q, h), [0, 1, 0]); k.quad(f(x, z, o, h), f(x, z, o, 0), f(X, Z, O, 0), f(X, Z, O, h)); k.quad(f(X, Z, Q, h), f(X, Z, Q, 0), f(x, z, q, 0), f(x, z, q, h)) }) })
  k.one(() => { for (let i = 0; i < 13; i++) { const a = (i + .5) / 13 * PI * 2; k.at(Math.sin(a) * .183, .0325, Math.cos(a) * .183, () => k.lathe([[.01, 0], [0, .0008]], { n: 5, m: 'ink' })) } })
}
/** What the M31 has in front and along its sides: short mudguards, the boxes, three spare wheels on posts, the tow rope with its clips. */
function m31Front(k) {
  k.mirror(() => { bent(k, [[2.88, 1.06], [2.76, 1.125], [2.5, 1.18], [.95, 1.2]], .8, 1.31, .018, { wide: [[.95, 1.2], [.88, 1.3], [.8, 1.31], [.8, 1.31]] }); k.at(1.3, 1.17, 1.6, () => brick(k, .02, .05, 1.2)); k.at(1.08, 1.195, 2.3, () => leeLamp(k)) })
  leeFace(k, { lamps: false }); towFrame(k)
  // the box on the slope, open at its front edge, and the one on the roof
  leeFront(k, .03, 1.27, () => { k.plate(rect(.8 * M, .46 * M, .02), .2 * M, { b: .012 }); k.at(0, .2 * M - .01, 0, () => k.plate(rect(.82 * M, .48 * M, .02), .045, { b: .012 })); for (const x of [-.4, .4]) k.at(x, .2 * M - .08, -.46 * M / 2 - .02, () => A.brick(k, .09, .18, .05)) })
  k.at(.17, T, 1.03, () => { k.plate(rect(.68, .46, .01), .17, { b: .006 }); k.at(0, .165, 0, () => k.plate(rect(.7, .48, .01), .025, { b: .008 })) }, [0, -.14, 0])
  leeFront(k, .66, 1.42, () => real(k, () => k.at(0, 0, 0, () => spareWheel(k), [0, 0, 0]))); for (const x of [-.05, -.58]) k.at(x, 1.2, 2.56, () => spareWheel(k), [.3, 0, 0])
  A.cable(k, [[1.1, 1.42, 1.93], [1.24, 1.4, 1.62], [1.34, 1.41, 1.35], [1.345, 1.46, 1.0], [1.345, 1.44, .5], [1.345, 1.35, .0], [1.345, 1.27, -.5], [1.345, 1.24, -1.2], [1.345, 1.22, -1.9], [1.345, 1.25, -2.28], [1.26, 1.36, -2.42], [1.0, 1.5, -2.5], [.8, 1.62, -2.56]], { r: .018, step: 2, m: 'metal', eyes: false }); k.at(1.06, 1.425, 1.99, () => { k.lathe([[.032, -.018], [.06, -.018], [.06, .018], [.032, .018], [.032, -.018]], { axis: 'x', n: 10, m: 'metal' }); k.at(0, 0, -.05, () => brick(k, .03, .05, .1, { m: 'metal' })) }, [0, -.6, 0]); k.one(() => { for (const [z, y] of [[1.0, 1.46], [.25, 1.395], [-.5, 1.27], [-1.3, 1.235], [-2.1, 1.235]]) k.at(1.335, y, z, () => brick(k, .05, .07, .04)) })
  // the doors in the sides are welded shut: only their outline is left
  for (const s of [1, -1]) k.at(s * S, 1.6, .06, () => { k.at(0, 0, 0, () => k.plate(A.oblong(.66, .66, .05), .014, { b: .005 }), [0, 0, -s * PI / 2]); if (s > 0) k.at(s * .012, .12, -.01, () => k.at(0, 0, 0, () => { k.plate(A.oblong(.28, .3, .05), .02, { b: .006 }) }, [0, 0, -s * PI / 2])) }); kit(k, [-S - .012, 1.74, .1], [-1, 0, 0], () => visor(k))
}
// M31 of the service company of the 755th Tank Battalion, Fifth Army, on the road near Cassino, Italy, on 8 February 1944, as photographed while it carried off a German steel pillbox; here with its boom down on the frame for the road: M3 hull with false guns in the side and on the turret, the turret turned round, tall tool boxes, ring and star, the code 5A-755 SV-99 on the back. Its front, which the photograph hides, follows the manual.
models['us-lee-m31-recovery'] = { family: 'us-m3-lee', real: true, paint: { ...OLIVE, main: '#6b6845', trim: '#a39670', accent: '#e6dfbf' }, build(rig, u) {
  leeGear(rig)
  rig.add('body', null, k => real(k, () => { const id = leeHull(k); leeDeck(k, { ring: false }); leeStern(k, { skirt: true }); falseGun(k); leeRoof(k); leeCheek(k, .99, 1.78, () => visor(k, { w: .42, h: .46 })); m31Front(k); m31Rear(k, id) }))
  rig.add('turret', null, k => real(k, () => { const id = m31Turret(k); ringStar(k, .27 * M, (x, v) => turretAt(1.35 + x / M * 2.9, .52 + v / M * 2.3, .004), { on: id, gaps: [0], rim: .7, tip: .64 }); k.at(.28, 2.28, -.88, () => m31Boom(k), [.042, PI + .075, 0]) }))
  const tur = rig.node(null, m([.05, 2.87, .19])); rig.main = rig.add('main', tur, k => { k.at(0, 0, .4 * M, () => { A.brick(k, .2, .1, .16, { foot: true }); A.browning(k, { h: .22, light: true, tip: -.05 }) }); return { mouth: [[0, .3, .4 * M + 1.25]] } })
  return { tur }
} }
