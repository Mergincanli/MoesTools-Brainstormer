// German towed guns of the second set, ready to fire: nobody behind them yet. All in metres inside real(): +X is the left of the gun, +Z its muzzle, y = 0 the ground.
import { begin, coat, patches } from './armour.js'
import { SLOTS } from '../../shape.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { M, beam, bent, box, breech, brick, bigBrake, gunTube, handWheel, panel, pipe, plain, put, real, rivets, roll, slideTrough } from './rolling.js'
import { bar, flank } from './uk-gun-17pdr.js'

export const models = {}
const PI = Math.PI
const DE = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const GREY = { ...DE, main: '#747e86', frame: '#3b3e41', trim: '#8a6a48', panel: '#5c666e', metal: '#a3a5a4' }
const SAND = { main: '#c9ae7c', panel: '#a8935f', frame: '#454037' }
const camoOf = (u, seed) => (u.army === 'dak' ? [] : [patches({ size: 1.2, cover: .36, seed, long: 1.2, m: 'panel' }), patches({ size: 1.0, cover: .3, seed: seed + 12, long: 1.1, m: 'trim' })])
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', m: 'main', n: 20, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', m: 'main', n: 18, ...o })
/** A turned part along X that starts at the side s (1 = left) of x = 0 and grows outwards. */
const out = (k, s, prof, o) => k.at(0, 0, 0, () => lx(k, prof, o), [0, 0, 0], [s, 1, 1])
/** Runs fn along a trail leg: its hinge at `at`, +Z runs back along it, +X is the side where the other leg lies when they are closed. It drops by `drop` over its length l. */
const along = (k, at, open, l, drop, fn) => k.at(...at, fn, [Math.asin(drop / l), PI - open, 0])
/** A face that looks along n, whatever way its corners run; N: a normal for each corner. */
const face = (k, a, b, c, d, n, { N, ink, hi = 0 } = {}) => { if (dot(cross(sub(c, a), sub(d, b)), n) < 0) { [a, b, c, d] = [d, c, b, a]; if (N) N = [N[3], N[2], N[1], N[0]] } k.quad(a, b, c, d, N ?? n, ink, hi) }

// ================================================================ the light field howitzer
/** The pressed wheel of motor-drawn German guns (leFH 18, sFH 18): solid rubber with notches in its shoulders, a bolted rim, a bulging disc with six high and six low arms and twelve triangular holes you can see through. */
export function flutedWheel(k, r, w, { notches = 24 } = {}) {
  const h = w / 2, L = (p, o) => lx(k, p.map(([a, x]) => [a * r, x]), { n: 48, ...o }), g = h * .12
  L([[.86, -h * .8], [.965, -h], [1, -h * .78], [1, -g], [.985, -g], [.985, g], [1, g], [1, h * .78], [.965, h], [.88, h * .86]], { m: 'rubber' })
  k.one(() => {
    begin(k, 'ink'); const P = [[.6, 1.004], [.86, .992], [1.01, .966], [1.03, .92]], at = (a, x, q) => [x * h, Math.cos(a) * q * r, Math.sin(a) * q * r]
    for (const s of [1, -1]) for (let i = 0; i < notches; i++) { const a = i / notches * PI * 2, e = .012; for (let j = 0; j + 1 < P.length; j++) { const [[x0, q0], [x1, q1]] = [P[j], P[j + 1]]; face(k, at(a - e, s * x0, q0), at(a + e, s * x0, q0), at(a + e, s * x1, q1), at(a - e, s * x1, q1), [s * (j ? 1 : .5), Math.cos(a) * .7, Math.sin(a) * .7]) } }
  })
  // the rim with its flat ring
  L([[.88, h * .8], [.872, h * .92], [.8, h * .82], [.79, h * .1]], { m: 'main', hi: [0] }); L([[.79, -h * .5], [.87, -h * .82]], { m: 'main' })
  // the disc lies deep; on it six high arms that run out from the dome, and six low ones between them. The holes: from q = .57 to .765 of the radius, wide outside
  const base = q => lerp(-.016, .002, Math.min(1, Math.max(0, (q - .4) / .4))), at = (q, a, x) => [x, Math.cos(a) * q * r, Math.sin(a) * q * r], wide = q => lerp(.03, .098, Math.min(1, Math.max(0, (q - .57) / .195))), rings = [.22, .4, .57, .67, .765, .8]
  for (const [d, m, X] of [[1, 'main', base], [-1, 'main', () => -.045]]) k.one(() => {
    begin(k, m); k.s = SLOTS.indexOf(m)
    for (let i = 0; i < 12; i++) for (const s of [1, -1]) for (let j = 0; j + 1 < rings.length; j++) { const [p, q] = [rings[j], rings[j + 1]], c = i * PI / 6, e = u => c + s * (PI / 12 - wide(u)), f = c + s * PI / 12; face(k, at(p, c, X(p)), at(p, e(p), X(p)), at(q, e(q), X(q)), at(q, c, X(q)), [d, 0, 0]); if (j < 2 || j > 3) face(k, at(p, e(p), X(p)), at(p, f, X(p)), at(q, f, X(q)), at(q, e(q), X(q)), [d, 0, 0]) }
  })
  const arm = (c, st) => k.one(() => {
    begin(k, 'main'); const N = 8, P = st.map(([q, w, x]) => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N - .5) * PI, b = base(q) - .004, z = Math.sin(t) * w, y = q * r; return { p: [b + (x - b) * Math.cos(t) ** .8, Math.cos(c) * y - Math.sin(c) * z, Math.sin(c) * y + Math.cos(c) * z], n: [Math.cos(t), -Math.sin(c) * Math.sin(t) * .9, Math.cos(c) * Math.sin(t) * .9] } }))
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < N; j++) { const Q = [P[i][j], P[i][j + 1], P[i + 1][j + 1], P[i + 1][j]]; face(k, ...Q.map(v => v.p), [Q[0], Q[1]].reduce((v, x) => v.map((y, i2) => y + x.n[i2]), [0, 0, 0]), { N: Q.map(v => unit(v.n)) }) }
  })
  for (let i = 0; i < 6; i++) arm((i + .5) * PI / 3, [[.33, .014, -.012], [.44, .036, .018], [.6, .038, .026], [.76, .028, .018], [.8, .016, .002]])
  k.one(() => { for (let i = 0; i < 6; i++) arm(i * PI / 3, [[.12, .1, .086], [.3, .09, .074], [.54, .06, .05], [.76, .035, .028], [.8, .02, .002]]); k.lathe([[.33, -.02], [.31, .02], [.28, .056], [.22, .08], [.1, .09], [0, .093]].map(([q, x]) => [q * r, x]), { axis: 'x', m: 'main', n: 30, soft: true }) })
  // a raised lip around every hole
  k.one(() => { for (let i = 0; i < 12; i++) { const c = (i + .5) * PI / 6, q0 = .556, q1 = .778, p = (q, t) => at(q, c + t, base(q) + .004), w0 = .045, w1 = .118, P = [p(q0, -w0 * .6), p(q0, w0 * .6), p(q0 + .03, w0), p(q1 - .02, w1), p(q1, w1 * .8), p(q1, -w1 * .8), p(q1 - .02, -w1), p(q0 + .03, -w0)]; P.forEach((a, j) => beam(k, a, P[(j + 1) % P.length], .009, .012, { up: [1, 0, 0], b: 0 })) } })
  k.one(() => { for (let i = 0; i < 12; i++) { const a = i * PI / 6; k.at(h * .84, Math.cos(a) * r * .835, Math.sin(a) * r * .835, () => lx(k, [[.014, 0], [.013, .012], [0, .016]], { n: 6, m: 'metal' })) } })
  // the long hub: two collars, a nut, a pin with its ring
  const o = p => lx(k, p, { n: 18, hi: [1] }); o([[.092, .085], [.09, .118], [.078, .13], [0, .13]]); o([[.06, .125], [.06, .155], [.052, .165], [0, .165]]); lx(k, [[.038, .16], [.038, .2], [.03, .208], [0, .208]], { n: 6, m: 'metal' }); pipe(k, [[.18, -.03, .0], [.185, -.06, .012], [.185, -.085, 0], [.185, -.06, -.012], [.18, -.03, 0]], .006, 'metal', 5)
}
/** One leg of its trail, for the left side: a riveted box girder that runs back from the hinge, its ground spade, and the wide spade for soft ground that is folded up on top. eye: this leg carries the towing eye. */
export function howitzerLeg(k, at, open, { l = 3.23, end = .17, eye = false } = {}) {
  along(k, at, open, l, at[1] - end, () => {
    const top = [[-.02, .13], [2.55, .112], [l - .16, .07], [l, .065]], low = [[l, -.07], [2.5, -.105], [.1, -.14], [-.02, -.12]]
    flank(k, 0, [...top, ...low].map(([z, y]) => [z, y, z > 2.6 ? .066 : .076]), .15, { b: .006 })
    // the flanges stand out a little above and below, with their rivets
    for (const s of [1, -1]) for (const [a, b, n, e] of [[[.02, .127], [2.55, .11], 26, .078], [[.1, -.132], [2.5, -.098], 26, .078], [[2.6, -.088], [l - .05, -.06], 6, .068]]) rivets(k, [s * e, a[1] - Math.sign(a[1]) * .018, a[0] + .05], [s * e, b[1] - Math.sign(b[1]) * .018, b[0] - .05], n, [s, 0, 0], .009)
    for (const s of [1, -1]) { k.at(s * .078, .0, .2, () => box(k, .012, .23, .42, { b: .003 })); k.at(s * .079, .0, 1.02, () => brick(k, .014, .19, .03)) } k.at(0, .128, .2, () => box(k, .17, .012, .44, { b: .003 }))
    // the hinge: two lugs around an upright pin
    k.at(0, 0, 0, () => k.lathe([[0, -.19], [.045, -.19], [.045, .18], [.03, .2], [0, .2]], { n: 12, hi: [2] }))
    // the ground spade: a bent plate below the end, with a small foot at each side
    k.at(0, 0, l, () => { bent(k, [[.05, -.16], [.075, -.1], [.03, -.02], [.02, .07]], -.075, .075, .014, { hi: [2] }); k.at(0, -.075, -.03, () => box(k, .24, .016, .13, { b: .004 })); k.at(0, .03, -.02, () => box(k, .15, .11, .03, { b: .006 })) })
    // the soft ground spade: three facets, two curved arms with a ladder between them, its pivot
    k.at(0, .0, 0, () => {
      bent(k, [[1.96, .135], [2.32, .29], [2.29, .52], [2.09, .62]], -.28, .28, .016, { hi: [2] })
      for (const s of [1, -1]) { flank(k, s * .1, [[3.0, .15], [2.66, .18], [2.47, .29], [2.4, .42], [2.36, .56], [2.12, .665], [2.1, .625], [2.29, .52], [2.32, .29], [2.24, .235], [2.46, .13], [3.0, .08]], .026, { b: .005 }); k.at(s * .272, 0, 0, () => flank(k, 0, [[1.96, .13], [2.33, .285], [2.3, .53], [2.09, .63], [2.08, .605], [2.27, .505], [2.29, .305], [1.965, .155]], .014, { b: 0 })) }
      for (const z of [2.6, 2.76]) k.at(0, .13, z, () => box(k, .2, .035, .035, { b: .006 })); k.at(-.16, .115, 2.95, () => k.rod(.036, .32, { axis: 'x', m: 'metal', n: 12 })); k.at(-.02, .43, 2.33, () => { box(k, .14, .03, .035, { b: .006 }); k.at(-.06, .015, .02, () => box(k, .035, .06, .035, { b: .006 })) }); k.at(0, .65, 2.13, () => box(k, .2, .02, .05, { b: .004 }))
    })
    // lifting handles at the end, a long loop on each side; a short one further forward
    for (const s of [1, -1]) { pipe(k, [[s * .07, .04, l - .5], [s * .14, .045, l - .47], [s * .145, .035, l - .2], [s * .07, .02, l - .16]], .012, 'main', 6); }
    k.at(.1, .0, 2.3, () => { pipe(k, [[-.02, .06, -.12], [.07, .06, -.1], [.075, -.05, -.1], [-.02, -.06, -.12]], .012, 'main', 6); pipe(k, [[-.02, .06, .1], [.07, .06, .1], [.075, -.05, .1], [-.02, -.06, .1]], .012, 'main', 6) }); k.at(.172, 0, 2.29, () => box(k, .012, .12, .22, { b: .003 }))
    if (eye) {
      // left: the lock of the cradle on top, the bent lever that locks both legs, the arm with the flat towing eye
      k.at(.0, .125, 1.42, () => { box(k, .14, .02, .22, { b: .004 }); k.at(.01, .035, 0, () => box(k, .05, .05, .19, { b: .008 })); k.at(.0, .0, .1, () => k.lathe([[.022, 0], [.022, .07], [.03, .075], [.03, .125], [0, .13]], { n: 12, m: 'metal', hi: [3] })) })
      k.at(.04, .09, l + .0, () => { box(k, .1, .08, .14, { b: .01 }); beam(k, [0, 0, .05], [.05, -.01, .22], .05, .045); k.at(.075, -.015, .285, () => { k.lathe([[.032, -.018], [.07, -.018], [.07, .018], [.032, .018], [.032, -.018]], { m: 'metal', n: 16 }) }); k.at(0, .045, -.03, () => { beam(k, [0, 0, 0], [.0, .09, .06], .03, .035); pipe(k, [[-.03, .09, .06], [.02, .1, .08], [.05, .17, .06]], .013, 'metal', 6) }) })
      pipe(k, [[-.09, -.09, .28], [-.12, -.12, .34], [-.12, -.13, .52], [-.15, -.09, .6]], .012, 'metal', 6)
      // the two halves of the cleaning rod along its outer side
      for (const y of [.045, .0]) { k.at(-.098, y, .5, () => lz(k, [[0, 0], [.014, 0], [.014, 1.3], [0, 1.3]], { m: 'trim', n: 8 })) } for (const z of [.62, 1.62]) k.at(-.09, .022, z, () => box(k, .035, .09, .03, { b: .005 }))
    } else {
      // right: the bar that bears the cradle on the road, latched on top; the tool box on the inner side; the pin that takes the eye
      k.at(0, .125, 1.3, () => { beam(k, [0, .03, -.3], [0, .035, .3], .045, .035); k.at(0, .055, 0, () => k.loft([{ y: -.03, p: [[-.025, -.16], [.025, -.16], [.025, .16], [-.025, .16]] }, { y: .035, p: [[-.022, -.04], [.022, -.04], [.022, .04], [-.022, .04]] }], { m: 'main' })); for (const z of [-.3, .3]) k.at(0, .03, z, () => k.lathe([[.032, -.03], [.032, .035], [0, .04]], { n: 10 })); out(k, 1, [[0, .022], [.018, .022], [.018, .032], [0, .034]], { n: 10, m: 'metal' }) })
      k.at(.155, -.005, 1.32, () => { box(k, .15, .2, .42, { b: .01 }); k.at(0, .055, 0, () => box(k, .156, .012, .426, { b: .003 })); for (const z of [-.12, .12]) k.at(.078, .05, z, () => brick(k, .012, .05, .03, { m: 'metal' })) })
      k.at(-.02, .09, l - .02, () => { k.lathe([[0, -.03], [.03, -.03], [.03, .05], [0, .055]], { n: 12, m: 'metal' }); k.at(.03, 0, 0, () => box(k, .08, .05, .1, { b: .008 })) }); beam(k, [-.085, .02, 1.55], [-.085, -.005, 2.0], .03, .04, { m: 'trim' })
    }
  })
}

/** The wooden wheel of horse-drawn German guns (leFH 18): a rubber tyre with two grooves, a felloe of bent ash, twelve oval spokes, each with a ring and a steel shoe with two bolts at its foot, a hub plate with twelve bolts and a long hub with a hexagonal cap. */
export const spokeWheel = (k, R, W) => real(k, () => {
  const r = R / M, w = W / M, h = w / 2, L = (p, o) => lx(k, p.map(([a, x]) => [a * r, x]), { n: 48, ...o }), ri = .745, ro = .875
  L([[ro, -h * .8], [.965, -h], [1, -h * .72], [1, -h * .36], [.984, -h * .34], [.984, -h * .24], [1, -h * .22], [1, h * .22], [.984, h * .24], [.984, h * .34], [1, h * .36], [1, h * .72], [.965, h], [ro, h * .8]], { m: 'rubber' })
  // the steel hoop under the rubber, the felloe
  L([[ro - .012, h * .7], [ro + .012, h * .84], [ro + .004, h * .7]], { m: 'metal' }); L([[ri, -h * .74], [ro, -h * .74]].reverse(), {}); L([[ro, h * .74], [ri + .02, h * .74], [ri, h * .56], [ri, -h * .74]].reverse().map(([a, x]) => [a, x]), {}); L([[ri, -h * .74], [ri, h * .56], [ri + .02, h * .74], [ro, h * .74]].reverse(), { hi: [1] })
  const spoke = [[.09, .05, .03], [.2, .058, .03], [.3, .04, .028], [.45, .026, .026], [.62, .024, .024], [.74, .026, .025]], N = 10
  for (let i = 0; i < 12; i++) k.at(0, 0, 0, () => {
    k.loft(spoke.map(([q, b, d]) => ({ y: q * r, p: Array.from({ length: N }, (_, j) => { const a = j / N * PI * 2; return [Math.sin(a) * d - .004, Math.cos(a) * b * (q < .25 ? r / .64 : 1)] }) })), { soft: true, top: false, low: false })
    k.at(0, .715 * r, 0, () => k.lathe([[.029, 0], [.034, .004], [.034, .016], [.03, .024]], { n: 10 }))
    // the shoe: over the face of the felloe and a strip below it
    k.at(h * .74, (ri + ro) / 2 * r, 0, () => { box(k, .012, (ro - ri) * r - .01, .088, { b: .003 }); for (const z of [-.026, .026]) k.at(.006, .006, z, () => lx(k, [[.008, 0], [.007, .006], [0, .009]], { n: 6, m: 'metal' })) }); k.at(0, ri * r - .002, 0, () => brick(k, w * .8, .012, .088))
  }, [(i + .5) * PI / 6, 0, 0])
  // the hub plate, its bolts, the long hub and the cap
  lx(k, [[.142, .02], [.142, .038], [.136, .046], [.07, .056], [.058, .07], [.056, .15], [.05, .158], [0, .158]], { n: 30, hi: [1, 5] }); lx(k, [[.07, -.06], [.142, -.04], [.142, -.02]], { n: 30 })
  k.one(() => { for (let i = 0; i < 12; i++) { const a = i * PI / 6; k.at(.046, Math.cos(a) * .118, Math.sin(a) * .118, () => lx(k, [[.011, -.002], [.011, .009], [.005, .01], [.005, .02], [0, .021]], { n: 6, m: 'metal' })) } })
  lx(k, [[.046, .15], [.046, .18], [.04, .186], [.03, .186], [.03, .212], [.024, .218], [0, .218]], { n: 6, m: 'metal' })
})
/** The two-chamber brake of the howitzer 18M, its front end at z: a screwed collar, a cone that widens, a cheek above and below, between them on each side a short and a long window that you can see through, a ring with a worn lip in front. */
export function brake18M(k, z) {
  const b = .0525, R = .126, at = q => z - .59 + q, wall = q => (q < .36 ? lerp(.094, R, Math.max(0, q - .17) / .19) : R), half = .97
  lz(k, [[.078, 0], [.087, .004], [.087, .034], [.082, .038], [.082, .1], [.086, .104], [.094, .17]].map(([r, q]) => [r, at(q)]), { n: 26, hi: [1, 2] })
  lz(k, [[b, .172], [.094, .17]].reverse().map(([r, q]) => [r, at(q)]), { n: 26 })
  // the cheeks
  for (const s of [1, -1]) k.one(() => {
    begin(k, 'main'); const Q = [.168, .23, .3, .36, .47, .535], N = 8, P = (q, j, r) => { const a = (j / N - .5) * 2 * half; return [Math.sin(a) * r, s * Math.cos(a) * r, at(q)] }, inr = q => wall(q) * .8
    for (let i = 0; i + 1 < Q.length; i++) { const [p, q] = [Q[i], Q[i + 1]]; for (let j = 0; j < N; j++) { const n = t => { const v = P(p, t, 1); return [v[0], v[1], 0] }; face(k, P(p, j, wall(p)), P(p, j + 1, wall(p)), P(q, j + 1, wall(q)), P(q, j, wall(q)), n(j), { N: [n(j), n(j + 1), n(j + 1), n(j)] }); const m = t => n(t).map(v => -v); face(k, P(p, j, inr(p)), P(p, j + 1, inr(p)), P(q, j + 1, inr(q)), P(q, j, inr(q)), m(j), { N: [m(j), m(j + 1), m(j + 1), m(j)] }) } for (const j of [0, N]) face(k, P(p, j, wall(p)), P(p, j, inr(p)), P(q, j, inr(q)), P(q, j, wall(q)), [j ? 1 : -1, -s * .5, 0]) }
  })
  // the wall between the chambers and the ring in front
  lz(k, [[b, .315], [R * .97, .315], [R * .985, .322], [R * .985, .343], [R * .97, .35], [b, .35], [b, .315]].map(([r, q]) => [r, at(q)]), { n: 26, hi: [2] })
  lz(k, [[.066, .535], [R * .985, .535], [R, .542], [R, .568], [R * .88, .59], [.08, .59], [.068, .575], [.066, .535]].map(([r, q]) => [r, at(q)]), { n: 26, hi: [3, 4] })
  lz(k, [[b * 1.01, .18], [0, .1795]].map(([r, q]) => [r, at(q)]).reverse(), { m: 'ink', n: 16 })
}
/** The light field howitzer 18, ready to fire. late: the form 18M, with a muzzle brake, here on the wooden wheels of the horse-drawn batteries; its shield bears the long can at the right only. */
function lightHowitzer(rig, late) {
  const Y = 1.32, T = -.28, UP = .14, A = .64 // trunnions: height, place; how far the barrel points up; the axle
  roll(rig, [[.781, 0, A, late ? .1 : .11]], late ? spokeWheel : flutedWheel, { steer: 99 })
  const zs = (x, y) => -.06 + (1.88 - y) * .42 - Math.max(0, Math.abs(x) - .485) * .56, p = (x, y, h = 0) => [x, y + h * .387, zs(x, y) + h * .922], FN = unit([0, .42, 1])
  rig.add('body', null, k => real(k, () => {
    // the axle, bent back at its ends, the brake drums, the springs across, the bed that the trails and the top carriage stand on
    k.at(-.62, A, 0, () => k.rod(.05, 1.24, { axis: 'x', m: 'main', n: 14 })); k.mirror(s => {
      k.at(.6, A, 0, () => { lx(k, [[0, -.02], [.09, -.02], [.09, .02], [.2, .035], [.215, .045], [.215, .11], [.2, .115], [0, .115]], { n: 28, hi: [3, 4] }); k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(.034, Math.cos(a) * .15, Math.sin(a) * .15, () => lx(k, [[0, -.014], [.012, -.01], [.014, 0]], { n: 6, m: 'metal' })) } }) })
      k.at(.47, .565, .05, () => { for (let i = 0; i < 4; i++) k.at(-.03 * i / 2, -.018 * i, 0, () => box(k, .34 - i * .06, .014, .07, { m: 'frame', b: .003 })); k.at(-.02, -.02, 0, () => box(k, .05, .1, .1, { b: .008 })) }); k.at(.47, .72, .02, () => { k.lathe([[.04, -.06], [.04, .04], [.028, .05], [.028, .08], [0, .085]], { n: 12, m: 'metal' }); box(k, .13, .05, .13, { b: .01 }) })
      // on top of each brake the small star knob that sets it
      k.at(.66, A + .215, .0, () => { k.lathe([[.016, -.05], [.016, .03], [0, .03]], { n: 8, m: 'metal' }); k.lathe([[0, .028], [.03, .03], [.03, .045], [0, .05]], { n: 6, m: 'metal' }) })
      // the arm by which the cross shaft pulls it
      beam(k, [.565, .5, .17], [.575, .6, .12], .02, .035)
    })
    // one lever at the gun's right works both brakes over a shaft across; two straps go from it up to a ring on the shield
    k.at(-.6, .5, .17, () => k.rod(.017, 1.2, { axis: 'x', m: 'main', n: 8 })); k.at(-.6, .5, .17, () => lx(k, [[0, -.035], [.032, -.035], [.032, .0], [0, .0]], { n: 12 }))
    beam(k, [-.56, .5, .19], [-.585, .92, .13], .022, .038); k.at(-.588, .95, .125, () => k.lathe([[0, -.02], [.026, -.016], [.026, .016], [0, .02]], { n: 8, m: 'metal' })); beam(k, [-.6, .5, .12], [-.6, .62, .2], .014, .06)
    for (const [x, y, z, w] of [[-.59, .93, .12, -.02], [-.6, .72, .19, .03]]) { const a = [x, y, z], b = p(-.63 + w * .3, 1.6, -.025); beam(k, a, [lerp(a[0], b[0], .5) - .015, lerp(a[1], b[1], .5), lerp(a[2], b[2], .5) + w], .022, .005, { m: 'trim' }); beam(k, [lerp(a[0], b[0], .5) - .015, lerp(a[1], b[1], .5), lerp(a[2], b[2], .5) + w], b, .022, .005, { m: 'trim' }) }
    k.at(0, .6, -.12, () => box(k, .54, .24, .3, { b: .03 })); k.at(0, .735, -.14, () => k.lathe([[.22, 0], [.22, .03], [.19, .045], [0, .045]], { n: 26, hi: [1] })); k.mirror(() => { for (const y of [.47, .82]) k.at(.32, y, -.21, () => box(k, .17, .035, .2, { b: .01 })) })
    for (const s of [1, -1]) k.at(0, 0, 0, () => howitzerLeg(k, [.322, .645, -.24], .517, { eye: s > 0 }), [0, 0, 0], [s, 1, 1])
    // the tube between the legs with its sleeve
    k.at(-.46, .43, -.6, () => k.rod(.028, .92, { axis: 'x', m: 'main', n: 10 })); k.at(-.09, .43, -.6, () => k.rod(.045, .18, { axis: 'x', m: 'main', n: 12 })); k.at(.02, .48, -.6, () => k.lathe([[.02, 0], [.02, .04], [0, .045]], { n: 8, m: 'metal' }))
    // the apron: a strip with sloping shoulders and notches, and the flap on three hinges that hangs before the axle
    const z = y => .43 + (.58 - y) * .06, a = panel(k, [[.56, .385], [.56, .5], [.44, .53], [.3, .56], [-.3, .56], [-.44, .53], [-.56, .5], [-.56, .385]].map(([x, y]) => [x, y, z(y)]), { out: [0, 0, 1], th: .012, hi: [3] }); panel(k, [[.565, .375], [.565, .06], [-.565, .06], [-.565, .375]].map(([x, y]) => [x, y, z(y)]), { out: [0, 0, 1], th: .012 })
    for (const x of [-.5, 0, .5]) put(k, [x, .38, z(.38)], a.n, () => { box(k, .1, .018, .1, { b: .004 }); k.at(-.05, .013, 0, () => k.rod(.014, .1, { axis: 'x', m: 'main', n: 8 })) }); rivets(k, [-.42, .41, z(.41)], [.42, .41, z(.41)], 14, a.n, .009); k.at(0, .27, z(.27) + .003, () => brick(k, .035, .04, .01, { m: 'accent' })); for (const s of [1, -1]) { beam(k, [s * .4, .48, .08], [s * .4, .47, .43], .05, .05); put(k, [s * .5, .455, z(.455) + .002], a.n, () => brick(k, .03, .004, .06, { m: 'ink' })) }
  }))
  const tur = rig.node(null, [0, 0, 0])
  rig.add('turret', tur, k => real(k, () => {
    // the shield: two leaves with a wing each, a hump that joins them over the barrel; a window at the left with its flap up
    const P = l => l.map(([x, y]) => p(x, y)), o = { out: FN, th: .012 }, crest = [[.485, 1.745], [.42, 1.752], [.35, 1.77], [.27, 1.805], [.2, 1.838], [.137, 1.862]], foot = [[.485, 1.04], [.41, 1.035], [.37, 1.0], [.375, .93], [.42, .69], [.305, .58], [.17, .58], [.13, .75]], arch = [[.137, 1.66], [.12, 1.72], [.07, 1.765], [0, 1.78]], ridge = [[.137, 1.862], [.07, 1.877], [0, 1.88]], flip = l => l.map(([x, y]) => [-x, y])
    k.one(() => {
      panel(k, P([[.137, 1.48], [.485, 1.48], ...foot]), o); panel(k, P([[.137, 1.48], [.325, 1.48], [.325, 1.66], [.137, 1.66]]), o); panel(k, P([[.468, 1.48], [.485, 1.48], [.485, 1.66], [.468, 1.66]]), o); panel(k, P([[.137, 1.66], [.485, 1.66], ...crest]), { ...o, hi: [2, 3, 4, 5, 6] })
      panel(k, P(flip([[.137, 1.66], [.485, 1.66], ...foot])), o); panel(k, P(flip([[.137, 1.66], [.485, 1.66], ...crest])), { ...o, hi: [2, 3, 4, 5, 6] }); panel(k, P([...ridge, ...flip(ridge).reverse().slice(1), ...flip(arch), ...arch.slice(0, -1).reverse()]), { ...o, hi: [0, 1, 2, 3] })
    })
    const wing = [[.485, 1.745], [.58, 1.737], [.64, 1.72], [.685, 1.675], [.7, 1.6], [.69, 1.52], [.655, 1.4], [.628, 1.28], [.622, 1.12], [.605, 1.06], [.57, 1.04], [.485, 1.04]], wn = [0, 0]
    for (const s of [1, -1]) wn[s > 0 ? 0 : 1] = panel(k, P(s > 0 ? wing : flip(wing)), { out: [s * .4, .3, 1], th: .012, hi: [0, 1, 2] }).n
    panel(k, [p(.47, 1.655), p(.32, 1.655), [.325, 1.75, zs(0, 1.655) + .15], [.465, 1.75, zs(0, 1.655) + .15]], { out: [0, 1, -.4], th: .012 }); k.at(.32, 1.655, zs(0, 1.655), () => k.rod(.01, .15, { axis: 'x', m: 'main', n: 6 }))
    // the hood behind the hump: half a tube over the cylinder
    { const N = 10, ring = z => Array.from({ length: N + 1 }, (_, i) => { const a = (i / N - .5) * PI * 1.06, r = .125; return [Math.sin(a) * r, 1.665 + Math.cos(a) * r * 1.0, z] }), A0 = ring(0).map(v => p(v[0], v[1], -.01)), B0 = ring(-.235).map(([x, y, z]) => [x * .96, y - .02, z]); k.one(() => { begin(k, 'main'); for (let i = 0; i < N; i++) { const n = q => unit([A0[q][0], A0[q][1] - 1.665, .1]), m = [n(i), n(i + 1), n(i + 1), n(i)]; face(k, A0[i], A0[i + 1], B0[i + 1], B0[i], m[0], { N: m }); face(k, ...[A0[i], A0[i + 1], B0[i + 1], B0[i]].map((v, j) => v.map((c, q) => c - m[j][q] * .008)), m[0].map(v => -v), { N: m.map(v => v.map(c => -c)) }) } }) }
    // in front of each fold a long can with its lid, held by a strap; hooks and rivets
    for (const s of [1, -1]) {
      if (!late || s < 0) { const q = p(s * .43, 1.27, .062); k.at(...q, () => { k.lathe([[0, -.21], [.05, -.21], [.054, -.2], [.054, .16], [.06, .165], [.06, .2], [.05, .21], [0, .21]], { m: 'main', n: 18, hi: [4, 5] }); k.at(0, -.09, 0, () => k.lathe([[.056, -.012], [.058, -.012], [.058, .012], [.056, .012]], { n: 18, m: 'metal' })) }, [-Math.atan(.42), 0, 0]) }
      for (const y of [1.36, 1.1]) k.at(...p(s * .43, y, .012), () => box(k, .15, .03, .03, { b: .004 }), [-Math.atan(.42), 0, 0])
      for (const [x, y] of [[.2, 1.72], [.21, 1.42], [.24, .96]]) put(k, p(s * x, y, .001), FN, () => { for (const d of [-.016, .016]) k.at(d, 0, 0, () => box(k, .012, .04, .035, { b: .003 })) }); rivets(k, p(s * .165, 1.55, .001), p(s * .165, .7, .001), 7, FN, .011); rivets(k, p(s * .46, 1.7, .001), p(s * .46, 1.5, .001), 2, FN, .012); for (const [x, y] of [[.35, .75], [.28, .65], [.36, 1.62 - (s > 0 ? .3 : 0)]]) rivets(k, p(s * x, y, .001), p(s * x, y, .001), 1, FN, .016)
      const w = wn[s > 0 ? 0 : 1], on = (x, y) => p(s * x, y).map((v, i) => v + w[i] * .001); rivets(k, on(.52, 1.69), on(.62, 1.68), 4, w, .01); rivets(k, on(.54, 1.63), on(.66, 1.62), 4, w, .01); rivets(k, on(.63, 1.53), on(.63, 1.53), 1, w, .017); rivets(k, on(.575, 1.12), on(.575, 1.12), 1, w, .02)
      // stays behind it: from the trunnions to the ears and to the lower leaf
      const e = on(.6, 1.63).map((v, i) => v - w[i] * .03); pipe(k, [[s * .27, Y + .03, T + .04], e], .018, 'main', 8); put(k, e, w, () => box(k, .07, .03, .07, { b: .006 })); beam(k, [s * .21, .98, -.12], p(s * .3, 1.0, -.02), .05, .05); beam(k, [s * .21, .72, -.02], p(s * .3, .72, -.02), .05, .06); pipe(k, [[s * .28, Y - .06, T], p(s * .56, 1.2, -.02)], .011, 'main', 6)
    }
    { const y = .7; panel(k, [p(.17, .74), p(.17, .6), p(-.17, .6), p(-.17, .74)], { out: FN, th: .012 }); for (const x of [-.07, .07]) put(k, p(x, y - .01, .002), FN, () => k.lathe([[.028, 0], [0, .001]], { m: 'ink', n: 12 })) }
    // the top carriage: two cheeks that narrow down to the pivot, with a rib along their edge, joined by a curved plate behind
    k.mirror(() => { flank(k, .205, [[T - .075, Y + .02], [T - .04, Y + .075], [T + .04, Y + .075], [T + .075, Y + .02], [T + .15, Y - .1], [T + .26, Y - .25], [T + .24, Y - .4], [T + .12, Y - .52], [T + .1, Y - .57], [T - .16, Y - .57], [T - .24, Y - .5], [T - .3, Y - .3], [T - .24, Y - .1]], .035, { b: .008 }); k.at(.225, 0, 0, () => { beam(k, [0, Y - .02, T - .1], [0, Y - .5, T - .24], .05, .025, { up: [0, .2, 1] }); beam(k, [0, Y - .05, T + .1], [0, Y - .26, T + .25], .05, .02, { up: [0, .5, 1] }) }); k.at(.19, Y, T, () => lx(k, [[.085, 0], [.085, .06], [.075, .075], [.05, .075], [.05, .06], [0, .06]], { n: 22, hi: [1] })); k.at(.235, Y - .1, T - .02, () => k.lathe([[.018, 0], [.018, .1], [0, .11]], { n: 8, m: 'metal' })) })
    k.at(0, Y - .53, T - .02, () => box(k, .42, .06, .32, { b: .012 })); bent(k, [[T + .02, Y - .5], [T - .16, Y - .5], [T - .25, Y - .43], [T - .285, Y - .3]].reverse(), -.19, .19, .015)
    // the balancing cylinder at the right: a can with its leather bellows below, in a fork at the trunnion
    const eq = [[-.31, 1.63, -.17], [-.31, .93, .06]], d = Math.atan2(eq[1][2] - eq[0][2], eq[0][1] - eq[1][1]); k.at(...eq[1], () => { k.lathe([[.03, 0], [.03, .1], [.045, .11], ...Array.from({ length: 6 }, (_, i) => [[.058, .13 + i * .035], [.044, .147 + i * .035]]).flat(), [.045, .33]], { m: 'rubber', n: 14 }); k.lathe([[.045, .32], [.062, .325], [.064, .34], [.064, .71], [.056, .735], [0, .74]], { m: 'main', n: 18, hi: [3] }); k.at(0, .44, 0, () => k.lathe([[.064, -.03], [.082, -.03], [.082, .03], [.064, .03]], { m: 'main', n: 18, hi: [2] })) }, [-d, 0, 0]); beam(k, [-.24, Y + .02, T + .03], [-.31, 1.34, -.12], .05, .07); beam(k, [-.24, .9, -.06], [-.31, .93, .06], .05, .06)
    // the right side: the worm of the elevating gear and its large hand wheel
    k.at(-.29, 1.02, -.4, () => { box(k, .1, .13, .16, { b: .02 }); k.at(0, 0, -.08, () => lz(k, [[0, -.05], [.035, -.05], [.045, 0]], { n: 12 })) }); pipe(k, [[-.24, 1.0, -.3], [-.3, 1.02, -.4]], .045, 'main', 10); k.at(-.33, 1.03, -.62, () => { put(k, [0, 0, 0], [-.12, .1, -1], () => handWheel(k, .135, 'main', 4)) }); pipe(k, [[-.3, 1.02, -.46], [-.33, 1.03, -.62]], .02, 'metal', 8)
    // the left side: the hand wheel that turns the gun, its shaft forward; the drum with the range scale; the sight on its tall post
    k.at(.33, .93, -.6, () => put(k, [0, 0, 0], [.1, .08, -1], () => handWheel(k, .125, 'main', 4))); pipe(k, [[.33, .93, -.6], [.31, .91, -.1]], .024, 'metal', 8); k.at(.31, .91, -.14, () => box(k, .09, .11, .16, { b: .015 })); beam(k, [.23, .86, -.2], [.31, .9, -.14], .05, .05)
    k.at(.3, Y + .03, T - .05, () => { lx(k, [[0, 0], [.085, 0], [.09, .01], [.09, .055], [.08, .06], [.055, .06], [.05, .052], [0, .052]], { n: 26, hi: [3] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.at(.058, Math.cos(a) * .066, Math.sin(a) * .066, () => lx(k, [[.008, 0], [0, .008]], { n: 5, m: 'metal' })) } }); lx(k, [[.02, .05], [.02, .075], [0, .08]], { n: 8, m: 'metal' }) }); beam(k, [.21, Y, T - .03], [.31, Y + .03, T - .05], .07, .08)
    k.at(.33, Y + .02, T - .19, () => { k.lathe([[.0, -.22], [.03, -.22], [.03, -.17], [.02, -.15], [.02, -.09], [.045, -.08], [.05, -.02], [.05, .05], [.04, .07], [.03, .08], [.03, .13]], { m: 'main', n: 14, hi: [5, 7] }); out(k, 1, [[0, .04], [.045, .04], [.05, .05], [.05, .07], [0, .075]], { n: 16, m: 'main' }); k.at(0, .13, 0, () => { k.lathe([[.034, 0], [.036, .02], [.036, .06], [.026, .08], [.026, .15], [.033, .16], [.033, .2], [.022, .22], [0, .225]], { m: 'frame', n: 14, hi: [2, 5] }); k.at(0, .18, .02, () => lz(k, [[.02, 0], [.024, .02], [0, .022]], { n: 10, m: 'glass' })); k.at(0, .07, -.02, () => lz(k, [[0, -.09], [.018, -.09], [.014, -.05], [.014, 0]], { n: 10, m: 'frame' })) }) }); beam(k, [.22, Y - .06, T - .12], [.33, Y - .05, T - .19], .05, .06)
    // the guard beside the breech: a long loop with three rungs
    { const x = .245, a = Y + .035, b = Y - .075, z0 = T - .1, z1 = T - .66; pipe(k, [[x, a, z0], [x, a, z1 + .08], [x, a - .03, z1 + .015], [x, (a + b) / 2, z1], [x, b + .03, z1 + .015], [x, b, z1 + .08], [x, b, z0]], .013, 'main', 7); for (const t of [.28, .52, .75]) pipe(k, [[x, a, lerp(z0, z1, t)], [x, b, lerp(z0, z1, t)]], .009, 'main', 6) }
  }))
  const tip = rig.node(tur, [0, Y * M, T * M], [-UP, 0, 0])
  const g = rig.add('main', tip, k => real(k, () => {
    // the cradle: a long riveted trough with rails, the brake cylinder in it with its thick nut in front, the pin that locks it behind
    k.at(0, -.115, 0, () => slideTrough(k, -1.26, 1.5, { w: .2, h: .145, lip: .02 })); k.at(0, -.19, -1.16, () => lz(k, [[0, 0], [.05, 0], [.056, .02], [.056, 2.66]], { n: 14 })); k.at(0, -.195, 1.46, () => { box(k, .225, .165, .07, { b: .015 }); lz(k, late ? [[.07, .03], [.07, .175], [.06, .195], [0, .195]] : [[.066, .03], [.066, .19], [.058, .205], [.03, .205], [.03, .195], [0, .195]], { n: 18, hi: [1] }); if (!late) k.one(() => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.at(Math.cos(a) * .066, Math.sin(a) * .066, .15, () => brick(k, .012, .012, .07, { m: 'metal' }), [0, 0, a]) } }) }); k.at(0, -.265, -1.22, () => { box(k, .11, .05, .06, { b: .008 }); lz(k, [[0, -.09], [.012, -.085], [.025, -.03]], { n: 8, m: 'metal' }) })
    for (const y of [.075]) beam(k, [-.118, -.115 - y, -1.0], [-.118, -.115 - y, -.55], .014, .03, { m: 'metal' })
    for (const s of [1, -1]) { flank(k, s * .135, [[-.24, -.24], [-.2, -.02], [-.07, .08], [.07, .08], [.2, -.02], [.3, -.24]], .03, { b: .006 }); k.at(0, 0, 0, () => out(k, s, [[.055, .14], [.055, .19]], { n: 16 })) }
    bent(k, [[.3, -.3], [.2, -.4], [.05, -.46], [-.1, -.46], [-.24, -.4], [-.34, -.3]].map(([z, y]) => [z, y]), -.03, .03, .025, { m: 'metal' })
    // the air cylinder above: its yoke at the trunnions, its hoop over the barrel in front
    k.at(0, .213, 0, () => { lz(k, [[0, -.17], [.045, -.17], [.07, -.16], [.075, -.13], [.075, -.05], [.06, -.03], [.053, 0], [.053, 1.26], [.06, 1.262], [.06, 1.33], [.048, 1.36], [0, 1.36]], { n: 20, hi: [2, 9] }); k.at(0, .055, 1.2, () => box(k, .03, .02, .05, { b: .004 })) })
    for (const s of [1, -1]) { flank(k, s * .128, [[-.09, .02], [-.11, .12], [-.1, .19], [-.04, .19], [-.02, .12], [.05, .04], [.05, -.02], [-.09, -.02]], .045, { b: .008 }); beam(k, [s * .128, .17, -.07], [s * .055, .235, -.09], .05, .045); pipe(k, [[s * .118, -.27, 1.16], [s * .12, -.05, 1.16], [s * .118, .06, 1.16], [s * .1, .15, 1.16], [s * .055, .2, 1.16]], .015, 'main', 8); k.at(s * .12, -.19, 1.16, () => box(k, .03, .06, .055, { b: .006 })); k.at(s * .12, -.03, 1.16, () => box(k, .035, .045, .05, { b: .006 })) }
    return k.moving('recoil', [0, 0, 0], () => {
      k.at(0, .012, -.13, () => breech(k, .31, .29, .317, { bore: .06, open: 1 })); gunTube(k, [[-.2, .115], [-.06, .115], [-.05, .1], [.09, .098], [.1, .088], [1.22, .086], [1.225, .094], [1.395, .094], [1.4, .083], ...(late ? [[2.27, .078]] : [[2.32, .078], [2.325, .086], [2.46, .086], [2.49, .08]])], { bore: .0525, n: 26 }); if (late) brake18M(k, 2.86)
      // the shoe that slides on the cradle; the lug on the breech that pulls the rod of the air cylinder; the lever of the wedge at the right
      k.at(0, -.095, 1.31, () => { box(k, .2, .045, .19, { b: .008 }); k.one(() => { for (const x of [-.08, .08]) for (const z of [-.06, 0, .06]) k.at(x, .022, z, () => k.lathe([[.012, 0], [.011, .014], [0, .016]], { n: 6, m: 'metal' })) }) })
      k.at(0, .165, -.3, () => { box(k, .12, .03, .16, { b: .006 }); k.at(0, .035, -.01, () => { for (const s of [1, -1]) k.at(s * .035, 0, 0, () => box(k, .02, .07, .07, { b: .006 })); k.at(-.045, .01, 0, () => k.rod(.014, .09, { axis: 'x', m: 'metal', n: 8 })) }) }); lz(k, [[0, -.33], [.018, -.33], [.018, -.16], [0, -.16]].map(([r, z]) => [r, z]), { n: 8, m: 'metal' }); k.at(0, .2, 0, () => lz(k, [[0, -.32], [.017, -.32], [.017, -.15]], { n: 8, m: 'metal' }))
      k.at(-.165, .02, -.27, () => { box(k, .03, .13, .13, { m: 'metal', b: .006 }); k.at(-.02, .03, 0, () => { lx(k, [[0, -.02], [.02, -.02], [.02, 0]], { n: 10, m: 'metal' }); pipe(k, [[-.02, 0, 0], [-.03, .02, -.06], [-.03, .025, -.14]], .012, 'metal', 6) }) })
      return {}
    })
  }))
  rig.main = { ...g, mouth: [[0, 0, (late ? 2.86 : 2.49) * M]] }
  return { tur }
}

// 10.5 cm leFH 18 in its first form, as towed by half-tracks from 1939 to 1942: a thick plain barrel with nothing on its muzzle, a long thin cylinder above it and the square cradle below; a tall shield with a hump and round ears; large pressed wheels with a star of arms; two long riveted trails with their wide spades folded up on top.
models['de-lefh-18-early'] = {
  family: 'de-lefh-18', real: true, paint: GREY, paints: { dak: SAND },
  build: rig => lightHowitzer(rig, false),
}
// 10.5 cm leFH 18M, number of the gun unknown, as the British found it in Normandy in the summer of 1944: the howitzer of the horse-drawn infantry artillery with the two-chamber brake that the long-range shell of 1941 needed, on wooden wheels with twelve spokes, in plain dark yellow.
models['de-lefh-18m'] = {
  family: 'de-lefh-18', real: true, paint: DE, paints: { dak: SAND },
  build: rig => lightHowitzer(rig, true),
}

// ================================================================ the light infantry gun
/** The disc wheel of motor-drawn infantry guns: a tyre with rows of small blocks, a rim with two rings, a smooth shallow disc with two holes opposite each other near its edge, five nuts and a long hub. */
export const discWheel = (k, R, W, { hub = .2 } = {}) => real(k, () => {
  const r = R / M, w = W / M, h = w / 2, q = r * .72, L = (p, o) => lx(k, p, { n: 32, ...o })
  L([[q, -h * .7], [r * .8, -h * .96], [r * .9, -h], [r * .965, -h * .84], [r, -h * .62], [r, h * .62], [r * .965, h * .84], [r * .9, h], [r * .8, h * .96], [q, h * .7]], { m: 'rubber', soft: true })
  k.one(() => {
    begin(k, 'ink'); const at = (a, x, u) => [x * h, Math.cos(a) * u * r, Math.sin(a) * u * r], N = 44
    for (const x of [-.4, -.13, .13, .4]) for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, s = i % 2 ? .025 : -.025, n = [0, Math.cos(a), Math.sin(a)]; face(k, at(a, x + s - .022, 1.004), at(a, x + s + .022, 1.004), at(b, x + s + .022, 1.004), at(b, x + s - .022, 1.004), n) }
    for (const s of [1, -1]) for (let i = 0; i < N; i++) { const a = (i + .5) / N * PI * 2, e = .02, P = [[.6, 1.004], [.86, .972], [1.0, .9]]; for (let j = 0; j < 2; j++) { const [[x0, q0], [x1, q1]] = [P[j], P[j + 1]]; face(k, at(a - e, s * x0, q0), at(a + e, s * x0, q0), at(a + e * (1 - j * .8), s * x1, q1), at(a - e * (1 - j * .8), s * x1, q1), [s * .7, Math.cos(a) * .7, Math.sin(a) * .7]) } }
  })
  L([[q * .8, -h * .5], [q, -h * .8]], { m: 'main' }); L([[q * 1.0, h * .62], [q * 1.015, h * .82], [q * .985, h * .88], [q * .93, h * .8], [q * .9, h * .5], [q * .83, h * .36], [q * .8, h * .42], [q * .775, h * .4]], { m: 'main', hi: [1] })
  L([[q * .785, h * .36], [q * .77, h * .16], [q * .5, -h * .02], [q * .32, -h * .1], [q * .3, h * .0], [q * .2, h * .04]], { m: 'main' }); L([[0, -h * .44], [q * .8, -h * .3]], { m: 'main' })
  k.one(() => { for (const a of [.5, .5 + PI]) k.at(h * .1, Math.cos(a) * q * .67, Math.sin(a) * q * .67, () => lx(k, [[.019, 0], [0, .001]], { n: 12, m: 'ink' })) }); k.one(() => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; k.at(-h * .04, Math.cos(a) * q * .39, Math.sin(a) * q * .39, () => lx(k, [[.014, 0], [.012, .016], [0, .02]], { n: 6, m: 'metal' })) } })
  L([[.052, -h * .1], [.05, .02], [.042, .03], [.042, hub - .03], [.047, hub - .028], [.047, hub - .012], [.036, hub - .008]], { m: 'main', n: 18, hi: [3, 5] }); lx(k, [[.034, hub - .014], [.032, hub], [0, hub]], { n: 6, m: 'metal' })
})
/** A line with n round bumps from a to b, standing out h to its left as seen with x to the right and y up. */
const waves = ([x0, y0], [x1, y1], n, h, m = 5) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; return Array.from({ length: n * m }, (_, i) => { const t = i / (n * m), b = Math.abs(Math.sin(t * n * PI)) ** .8 * h; return [lerp(x0, x1, t) + nx * b, lerp(y0, y1, t) + ny * b] }) }

// 7.5 cm le.IG 18 as towed by motor vehicles, about 1943: tiny, on air tyres with plain disc wheels; its stub of a barrel lies in a square block; a shield of three leaves with wavy edges, bent back, of which the middle one tips with the gun; one flat riveted box trail with an ammunition box on it.
models['de-le-ig-18-75mm'] = {
  family: 'de-le-ig-18', real: true, paint: DE, paints: { dak: SAND },
  build(rig, u) {
    const A = .43, UP = .17, PY = .64, PZ = -.12, camo = camoOf(u, 31), X = .155 // the axle; how far the barrel points up; the trunnions; half of the trail
    roll(rig, [[.598, 0, A, .156]], discWheel, { steer: 99 })
    const top = z => (z > -.3 ? .51 : lerp(.51, .3, (-.3 - z) / 1.75)), low = z => (z > -.5 ? .33 : lerp(.33, .205, (-.5 - z) / 1.55)), ang = Math.atan(.21 / 1.75)
    rig.add('body', null, k => real(k, () => coat(k, { camo }, () => {
      // the axle with a thick drum beside each wheel and the housing in the middle; two springs in leather bellows stand on it
      k.at(-.52, A, 0, () => k.rod(.032, 1.04, { axis: 'x', m: 'main', n: 12 })); k.mirror(() => { k.at(.3, A, 0, () => lx(k, [[0, -.02], [.05, -.02], [.055, 0], [.072, .02], [.072, .17], [.078, .175], [.078, .2], [.06, .21], [0, .21]], { n: 22, hi: [3, 5] })); k.at(.2, A - .01, .01, () => box(k, .16, .12, .15, { b: .02 })) }); k.at(0, A - .06, .04, () => box(k, .3, .13, .2, { b: .03 }))
      for (const [x, z, r] of [[-.085, .05, .046], [.085, .05, .046], [0, .12, .04]]) k.at(x, A + .02, z, () => k.lathe([[.0, 0], ...Array.from({ length: 6 }, (_, i) => [[r, .012 + i * .032], [r * .76, .028 + i * .032]]).flat(), [r * .7, .2], [0, .2]], { m: 'frame', n: 14 }), [-.16, 0, 0])
      // the two sides of the trail with their edges and rivets, two cross plates, the floor in front
      for (const s of [1, -1]) {
        flank(k, s * X, [[.06, top(0)], [-.3, top(-.3)], [-2.04, top(-2.04)], [-2.04, low(-2.04)], [-.5, low(-.5)], [.06, low(0) + .02]], .012, { b: 0 })
        beam(k, [s * (X + .012), top(-.3) - .003, -.3], [s * (X + .012), top(-2.04) - .003, -2.04], .036, .01, { b: 0 }); beam(k, [s * (X + .012), low(-.5) + .003, -.5], [s * (X + .012), low(-2.04) + .003, -2.04], .036, .01, { b: 0 }); beam(k, [s * (X + .012), top(0) - .003, .05], [s * (X + .012), top(-.3) - .003, -.3], .036, .01, { b: 0 })
        rivets(k, [s * (X + .006), top(-.35) - .022, -.35], [s * (X + .006), top(-2) - .022, -2], 26, [s, 0, 0], .0075); rivets(k, [s * (X + .006), low(-.55) + .022, -.55], [s * (X + .006), low(-2) + .022, -2], 24, [s, 0, 0], .0075)
        for (const [a, b] of [[-.62, -.86], [-1.12, -.86], [-1.12, -1.4], [-1.68, -1.4]]) beam(k, [s * (X + .012), top(a) - .012, a], [s * (X + .012), low(b) + .012, b], .01, .022, { b: 0, up: [0, 1, 0] })
      }
      const roof = (z, fn, y = 0) => k.at(0, top(z) + y, z, fn, [-ang, 0, 0])
      for (const z of [-1.19, -1.43]) roof(z, () => box(k, .33, .008, .045, { b: 0 })); roof(-1.43, () => box(k, .08, .014, .075, { b: 0 }), .003); for (const s of [1, -1]) { beam(k, [s * .02, top(-1.43) + .003, -1.42], [s * .13, top(-1.2) + .003, -1.2], .024, .01, { b: 0 }); beam(k, [s * .02, top(-1.43) + .003, -1.44], [s * .13, top(-1.7) + .003, -1.7], .024, .01, { b: 0 }); roof(-1.43, () => k.at(s * .135, .005, 0, () => box(k, .06, .008, .1, { b: 0 }))) }
      k.at(0, (top(-1.17) + low(-1.17)) / 2, -1.17, () => box(k, X * 2, .15, .01, { b: 0 })); k.at(0, (top(-1.72) + low(-1.72)) / 2, -1.72, () => box(k, X * 2, .11, .01, { b: 0 })); k.at(0, (top(-2.03) + low(-2.03)) / 2, -2.035, () => box(k, X * 2 + .02, .1, .012, { b: 0 })); beam(k, [0, low(-1.2) + .01, -.5], [0, low(-1.2) + .0, -1.17], .3, .01, { b: 0 }); k.at(0, low(-1.4) + .006, -1.45, () => box(k, .31, .01, .06, { b: 0 }))
      // the ammunition box with its lid; the small flat box at the end
      roof(-.84, () => { k.at(0, .03, 0, () => box(k, .322, .07, .575, { b: .008 })); k.at(0, .072, 0, () => box(k, .34, .02, .6, { b: .006 })); k.one(() => { for (const [x, z] of [[.05, -.1], [-.02, -.1], [.03, -.17], [-.04, -.17]]) k.at(x, .083, z, () => brick(k, .012, .002, .012, { m: 'ink' })) }); for (const s of [1, -1]) k.at(s * .09, .055, -.303, () => box(k, .05, .04, .012, { m: 'metal', b: .003 })) })
      roof(-1.885, () => { box(k, .3, .03, .3, { b: .005 }); k.at(.0, .02, 0, () => box(k, .31, .012, .3, { b: .004 })); k.at(-.02, .012, .155, () => { k.rod(.009, .07, { axis: 'x', m: 'metal', n: 8 }); box(k, .04, .02, .02, { b: 0 }) }) })
      // the end: two handles of bent tube, the towing eye, the folding spade on its two arms
      for (const s of [1, -1]) {
        pipe(k, [[s * (X + .025), .245, -1.86], [s * (X + .03), .33, -1.88], [s * (X + .035), .39, -1.95], [s * (X + .04), .385, -2.04], [s * (X + .04), .3, -2.1], [s * (X + .04), .24, -2.115]], .013, 'main', 7)
        flank(k, s * (X + .04), [[-1.84, .27], [-1.86, .215], [-2.02, .175], [-2.06, .03], [-2.14, .015], [-2.14, .035], [-2.1, .06], [-2.06, .2], [-2.14, .235], [-2.13, .27], [-2.0, .245]], .016, { b: 0 }); k.at(s * (X + .03), .24, -1.87, () => out(k, s, [[.024, -.01], [.024, .025], [0, .03]], { n: 12, m: 'metal' }))
      }
      const P = [[-.18, .235], [.18, .235], [.235, .13], [.17, .0], [-.17, .0], [-.235, .13]].map(([x, y]) => [x, y, -2.0 - (.235 - y) * .22]); panel(k, P, { out: [0, 0, -1], th: .014, hi: [3] }); for (const x of [-.09, 0, .09]) beam(k, [x, .22, -2.0], [x, .03, -2.04], .022, .012, { b: 0, up: [0, 0, 1] })
      k.at(.045, .275, -2.04, () => { box(k, .09, .05, .04, { b: .01 }); k.at(0, 0, -.065, () => k.lathe([[.022, -.014], [.046, -.014], [.046, .014], [.022, .014], [.022, -.014]], { n: 18 })) })
      // left: the aiming stakes in their clips, a cup for the swab. right: two buckles for the straps
      k.at(X + .04, 0, 0, () => { const p = z => [0, lerp(top(z), low(z), .42), z], C = ['ink', 'accent', 'ink', 'accent']; C.forEach((m, i) => pipe(k, [p(-.86 - i * .24), p(-1.1 - i * .24)], .013, m, 8)); for (const z of [-.9, -1.76]) k.at(-.01, p(z)[1], z, () => box(k, .05, .045, .02, { b: 0 })) }); roof(-1.3, () => k.at(X + .005, .03, 0, () => lz(k, [[0, -.022], [.02, -.018], [.03, .02], [.026, .02], [.015, -.01], [0, -.012]], { n: 12 })))
      for (const [z, t] of [[-1.0, .3], [-1.12, .75]]) k.at(-X - .022, lerp(top(z), low(z), t), z, () => { box(k, .03, .04, .055, { b: .004 }); k.at(-.012, -.01, 0, () => box(k, .012, .05, .04, { m: 'metal', b: 0 })) })
      // the tall guard plate at the left of the breech
      flank(k, X - .004, [[-.18, .49], [-.2, .69], [-.48, .69], [-.515, .675], [-.535, .64], [-.54, .47]], .01, { b: 0 }); beam(k, [X + .004, .692, -.2], [X + .004, .692, -.49], .026, .01, { b: 0 }); rivets(k, [X + .001, .515, -.2], [X + .001, .515, -.52], 8, [1, 0, 0], .0075); rivets(k, [X + .001, .6, -.22], [X + .001, .57, -.52], 7, [1, 0, 0], .0075)
      // the carriage: a riveted cheek on each side that rises to the trunnion, with a round cap
      for (const s of [1, -1]) { flank(k, s * (X - .012), [[.1, .5], [.08, .56], [-.05, .66], [-.09, .69], [-.15, .69], [-.185, .655], [-.34, .5]], .016, { b: 0 }); beam(k, [s * (X + .004), .51, -.36], [s * (X + .004), .655, -.19], .034, .014, { b: 0, up: [0, 1, 1] }); beam(k, [s * (X + .004), .52, .1], [s * (X + .004), .66, -.05], .034, .014, { b: 0 }); k.at(s * (X - .004), PY, PZ, () => out(k, s, [[.048, 0], [.048, .03], [.036, .04], [.036, .052], [0, .054]], { n: 16, hi: [1] })); rivets(k, [s * (X + .012), .535, -.335], [s * (X + .012), .635, -.215], 5, unit([s, .3, -.3]), .0075) }

      // the shield: two fixed leaves with wavy edges that lean back, a rivet row across, a strip straight down below the fold, the flap that hangs to the ground
      const L = (x, t) => [x, .61 + t * .783, .505 - t * .622], FN = unit([0, .622, .783]), O = { th: .009 }
      for (const s of [1, -1]) {
        // the outline as seen from the front, with x outwards: up the inner edge, over the top, down the outer edge
        const flap = s > 0 ? [[.155, .5], [.292, .5]] : [], edge = [...flap, ...waves(s > 0 ? [.292, .615] : [.155, .605], [.475, .612], s > 0 ? 3 : 4, .017), ...waves([.478, .61], [.512, .02], 5, .016), [.51, 0], [.155, 0]]
        panel(k, edge.map(([x, t]) => L(s * x, t)), { ...O, out: FN, hi: Array.from({ length: 20 }, (_, i) => i) })
        panel(k, [[.51, .61], ...waves([.512, .605], [.505, .4], 2, .014).slice(1), [.505, .395], [.155, .395], [.155, .61]].map(([x, y]) => [s * x, y, .502]), { ...O, out: [0, 0, 1] }); beam(k, [s * .155, .608, .497], [s * .51, .608, .497], .02, .02, { b: 0 })
        rivets(k, L(s * .185, .018), L(s * .49, .018), 9, FN, .0085); rivets(k, L(s * .172, .28), L(s * .485, .28), 8, FN, .0085); rivets(k, L(s * .172, .05), L(s * .172, s > 0 ? .5 : .57), 11, FN, .0085); rivets(k, [s * .19, .585, .503], [s * .48, .585, .503], 7, [0, 0, 1], .0075)
        // its flange turns back along the inner edge
        panel(k, [[.0, .012], [.6, .012], [.61, .03], [.56, .075], [.06, .075], [.0, .03]].map(([t, d]) => { const p = L(s * .158, t); return [p[0], p[1] - d * .622, p[2] - d * .783] }), { ...O, out: [-s, 0, 0] })
        for (const [x, t] of s > 0 ? [[.43, .55], [.32, .375], [.2, .045], [.45, .04]] : [[.43, .5], [.21, .52], [.335, .36], [.47, .04], [.235, .045]]) k.at(...L(s * x, t), () => { lz(k, [[.013, -.002], [.012, .034], [.016, .036], [.016, .044], [0, .046]], { n: 9 }) }, [-.05, 0, 0])
        // a latch at the lower inner corner; behind the leaf a rail and two stays down to the axle
        put(k, L(s * .2, .045), FN, () => { box(k, .035, .018, .06, { b: .004 }); k.at(-s * .02, .016, -.005, () => k.rod(.009, .06, { axis: 'x', m: 'metal', n: 8 })) }); const B = (x, t, d) => { const p = L(s * x, t); return [p[0], p[1] - d * .622, p[2] - d * .783] }; beam(k, B(.17, .3, .02), B(.47, .3, .02), .03, .012, { b: 0 }); for (const [a, b] of [[.22, .24], [.4, .32]]) beam(k, B(a, .29, .03), [s * b, .48, .04], .012, .03, { b: 0, up: [0, 1, 0] }); pipe(k, [[s * .3, .45, .05], [s * .44, .42, .49]], .01, 'main', 6); pipe(k, [[s * .16, .37, .06], [s * .2, .41, .49]], .01, 'main', 6)
        for (const x of [.21, .475]) k.at(s * x, .39, .507, () => { box(k, .09, .04, .008, { b: 0 }); k.at(-.045, 0, .006, () => k.rod(.01, .09, { axis: 'x', m: 'main', n: 8 })) })
      }
      // left: the little sight flap with its two hinges. right: the round holder on its plate
      for (const t of [.52, .635]) put(k, L(.29, t), FN, () => { box(k, .035, .008, .04, { b: 0 }); k.at(0, .008, -.02, () => lz(k, [[0, 0], [.007, 0], [.007, .04], [0, .04]], { n: 8 })) }); panel(k, [[.158, .507], [.285, .507], [.286, .64], [.28, .672], [.257, .69], [.215, .697], [.18, .688], [.16, .66]].map(([x, t]) => L(x, t)), { ...O, out: FN, hi: [2, 3, 4, 5] })
      panel(k, [[-.245, .16], [-.245, .27], [-.27, .3], [-.36, .3], [-.38, .27], [-.38, .19], [-.34, .13], [-.27, .12]].map(([x, t]) => L(x, t).map((v, i) => v + FN[i] * .008)), { th: .008, out: FN }); k.at(-.31, .765, .34, () => { lz(k, [[.047, 0], [.047, .155], [.05, .157], [.05, .165], [.038, .165], [.036, .1]], { n: 20, hi: [2] }); lz(k, [[.037, .11], [0, .11]], { n: 18, m: 'ink' }); lz(k, [[.02, .105], [.02, .128], [0, .13]], { n: 14, m: 'metal' }) })
      // the piece between them with its bay, the plate behind it
      panel(k, [[-.158, .395], [-.158, .575], [.158, .575], [.158, .395], [.1, .395], [.08, .5], [-.08, .5], [-.1, .395]].map(([x, y]) => [x, y, .512]), { ...O, out: [0, 0, 1] }); rivets(k, [-.14, .56, .513], [.14, .56, .513], 6, [0, 0, 1], .0075); panel(k, [[-.14, .5, .46], [-.14, .72, .36], [.14, .72, .36], [.14, .5, .46]], { ...O, out: [0, .4, 1] })
      panel(k, [[.505, .385], [.505, .15], [.49, .135], [-.49, .135], [-.505, .15], [-.505, .385]].map(([x, y]) => [x, y, .503]), { ...O, out: [0, 0, 1], hi: [2] }); k.at(0, .175, .506, () => { box(k, .06, .035, .008, { b: 0 }); k.at(0, 0, .012, () => { k.at(-.03, 0, 0, () => k.rod(.008, .06, { axis: 'x', m: 'metal', n: 8 })); box(k, .014, .04, .016, { b: 0 }) }) }); for (const s of [1, -1]) k.at(s * .3, .155, .504, () => brick(k, .014, .014, .004, { m: 'ink' })); rivets(k, [-.1, .2, .504], [-.1, .3, .504], 2, [0, 0, 1], .0075); rivets(k, [.1, .2, .504], [.1, .3, .504], 2, [0, 0, 1], .0075)
    })))
    const tur = rig.node(null, [0, 0, 0])
    rig.add('turret', tur, k => real(k, () => coat(k, { camo }, () => {
      // right: the fat cylinder of the elevating gear on its hinge at the trail, its thin rod up to the trunnion, and beside it the shaft with the large hand wheel
      const x = -.225; k.at(x + .035, .43, -.79, () => { box(k, .06, .07, .06, { b: .01 }); k.at(-.02, 0, .03, () => lx(k, [[0, -.04], [.018, -.04], [.018, .03], [0, .03]], { n: 10, m: 'metal' })) }); { const a = [x, .43, -.76], b = [x, .57, -.17], q = t => a.map((v, i) => lerp(v, b[i], t)); pipe(k, [q(0), q(.1)], .042, 'main', 14); pipe(k, [q(.1), q(.62)], .036, 'main', 14); pipe(k, [q(.62), q(1)], .013, 'metal', 8); } k.at(x, .585, -.15, () => box(k, .05, .15, .06, { b: .015 }))
      pipe(k, [[x - .03, .565, -.62], [x - .01, .6, -.17]], .015, 'main', 8); k.at(x - .032, .562, -.64, () => put(k, [0, 0, 0], [-.05, -.06, -1], () => { k.lathe([[.098, 0], [.11, -.012], [.122, 0], [.11, .012], [.098, 0]], { n: 24 }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 0, .055, () => box(k, .024, .012, .1, { b: 0 })), [0, i * PI / 2 + .3, 0]) }); k.lathe([[.026, -.03], [.026, .012], [.014, .02], [0, .02]], { n: 12 }) })); k.at(x - .06, .47, -.66, () => lz(k, [[0, -.075], [.015, -.075], [.017, -.02], [.013, 0]], { n: 9, m: 'frame' }))
      // the tin with its strap that hangs below
      k.at(-.265, .3, -.47, () => { k.lathe([[0, 0], [.052, 0], [.054, .01], [.054, .085], [.057, .088], [.057, .108], [0, .112]], { n: 18, hi: [4] }); k.at(-.03, .055, 0, () => box(k, .062, .125, .02, { m: 'trim', b: 0 })) }); pipe(k, [[-.265, .41, -.47], [-.235, .45, -.47]], .008, 'trim', 5)
      // left: the traversing gear with a smaller hand wheel; the arm that carries the sight
      k.at(.245, .54, -.2, () => box(k, .09, .08, .12, { b: .015 })); pipe(k, [[.26, .54, -.24], [.3, .56, -.46]], .013, 'main', 8); k.at(.302, .562, -.47, () => put(k, [0, 0, 0], [.12, .04, -1], () => handWheel(k, .085, 'main', 4))); beam(k, [.17, .62, -.12], [.27, .76, -.1], .05, .06)
      plain(k, () => {
        k.at(.285, .775, -.17, () => lz(k, [[0, 0], [.04, 0], [.05, .01], [.05, .04], [.056, .045], [.056, .09], [.05, .095], [.05, .15], [.043, .16], [.034, .16], [.03, .14], [0, .14]], { m: 'main', n: 20, hi: [4, 9] })); k.at(.285, .845, -.1, () => { box(k, .09, .035, .1, { b: .008 }); k.at(.045, .0, 0, () => out(k, 1, [[.018, 0], [.018, .03], [0, .034]], { n: 12, m: 'metal' })); k.at(-.03, .0, -.06, () => lz(k, [[0, -.03], [.013, -.03], [.013, 0]], { n: 8, m: 'metal' })) })
        // the panoramic telescope: its foot with the eyepiece, a thin neck, the head that looks over the shield
        k.at(.285, .86, -.1, () => { k.lathe([[.034, 0], [.034, .05], [.044, .055], [.044, .085], [.03, .095], [.024, .11], [.021, .19], [.026, .195], [.026, .215], [.034, .22], [.034, .245], [.028, .25], [.028, .295], [.018, .31], [0, .31]], { m: 'frame', n: 14, hi: [3, 9] }); k.at(0, .03, -.03, () => lz(k, [[0, -.075], [.017, -.075], [.02, -.06], [.014, -.05], [.014, 0]], { n: 10, m: 'frame' }), [.2, 0, 0]); k.at(0, .272, .022, () => { box(k, .034, .034, .02, { m: 'frame', b: .004 }); k.at(0, 0, .011, () => lz(k, [[.013, 0], [0, .001]], { n: 10, m: 'glass' })) }); k.at(.044, .07, 0, () => out(k, 1, [[.012, 0], [.014, .02], [0, .024]], { n: 8, m: 'metal' })) })
      })
    })))
    const tip = rig.node(tur, [0, PY * M, PZ * M], [-UP, 0, 0]), Y = .115, F = .834
    const g = rig.add('main', tip, k => real(k, () => coat(k, { camo, off: [0, PY * M, PZ * M] }, () => {
      // the cradle that does not jump back: a trough with the brake housing in front, an eight-sided face with two large nuts; the bracket on the trunnions
      const W = .088; bar(k, [[-.07, .055], [.07, .055], [.075, -.03], [.055, -.075], [-.055, -.075], [-.075, -.03]], -.1, .7, { b: .008 }); bar(k, [[-W, .06], [W, .06], [W, -.045], [W - .03, -.078], [-W + .03, -.078], [-W, -.045]], .69, .775, { b: .006 }); bar(k, [[-W + .008, .052], [-W + .024, .062], [W - .024, .062], [W - .008, .052], [W - .008, -.04], [W - .038, -.07], [-W + .038, -.07], [-W + .008, -.04]], .77, .812, { b: .012 })
      for (const [x, y, r] of [[-.035, .015, .018], [.03, .0, .022]]) k.at(x, y, .81, () => lz(k, [[r, 0], [r, .014], [r * .6, .016], [r * .5, .03], [0, .032]], { n: 6, m: 'metal' })); for (const [x, y] of [[-.062, .03], [.062, .03], [-.05, -.045], [.05, -.045]]) k.at(x, y, .811, () => lz(k, [[.008, 0], [0, .007]], { n: 6, m: 'metal' })); k.at(0, -.09, .72, () => { box(k, .05, .03, .06, { b: .006 }); k.at(-.03, -.012, 0, () => k.rod(.008, .06, { axis: 'x', m: 'metal', n: 8 })) })
      for (const s of [1, -1]) { k.at(s * .07, 0, 0, () => out(k, s, [[.05, 0], [.05, .05], [0, .05]], { n: 14 })); beam(k, [s * .082, .035, .12], [s * .082, .035, .66], .016, .022, { b: 0 }); beam(k, [s * .09, -.02, .45], [s * .12, .0, .62], .014, .04, { b: 0 }) }
      // the middle leaf: taller than the others, wavy on both sides, open around the block of the barrel; it is held by plates that turn back
      const Q = (x, t) => [x, -.04 + t * .793, .782 - t * .61], N = unit([0, .61, .793]), hole = .097, ct = .275, E = [[hole, .0], [hole, ct], [-hole, ct], [-hole, .0], ...waves([-.17, .0], [-.172, .64], 5, .014), ...waves([-.172, .643], [.172, .643], 4, .015), ...waves([.172, .64], [.17, .0], 5, .014), [.17, 0]]
      panel(k, E.map(([x, t]) => Q(x, t)), { th: .009, out: N, hi: Array.from({ length: 20 }, (_, i) => 29 + i) })
      for (const s of [1, -1]) {
        panel(k, [[.02, .012], [.62, .012], [.66, .06], [.62, .11], [.5, .13], [.3, .1], [.1, .05]].map(([t, d]) => { const p = Q(s * .145, t); return [p[0], p[1] - d * .61, p[2] - d * .793] }), { th: .009, out: [s, 0, 0] }); beam(k, [s * .14, .02, .66], [s * .09, .02, .5], .012, .06, { b: 0 }); beam(k, [s * .14, .27, .44], [s * .092, .15, .3], .012, .04, { b: 0 })
        rivets(k, Q(s * .145, .03), Q(s * .145, .6), 13, N, .0078); rivets(k, Q(s * .112, .03), Q(s * .112, .24), 5, N, .0078); for (const [x, t] of [[.145, .06], [.125, .4]]) k.at(...Q(s * x, t), () => lz(k, [[.013, -.002], [.012, .034], [.016, .036], [.016, .044], [0, .046]], { n: 9 }), [.0, 0, 0])
      }
      k.at(...Q(0, .59), () => lz(k, [[.013, -.002], [.012, .034], [.016, .036], [.016, .044], [0, .046]], { n: 9 }))
      return k.moving('recoil', [0, 0, 0], () => {
        // the square block around the barrel with its flat lid; the stub of the barrel with a thick lip; the breech, a plain block with a round stud
        bar(k, [[-W, .05], [-W, -.05], [W, -.05], [W, .05]].map(([x, y]) => [x, y + Y]), -.045, F - .09, { b: .006 }); k.at(0, Y + .056, (F - .09) / 2 - .02, () => box(k, .192, .012, F - .07, { b: .004 })); k.one(() => { for (const s of [1, -1]) for (const z of [.02, .16, .56, .7]) k.at(s * .06, Y + .062, z, () => k.lathe([[.009, 0], [0, .004]], { n: 8, m: 'metal' })) })
        k.at(0, Y, 0, () => gunTube(k, [[F - .1, .05], [F - .085, .047], [F - .02, .046], [F - .017, .049], [F, .048]], { bore: .0375, n: 24 })); k.at(0, Y, 0, () => lz(k, [[.0372, F - .075], [0, F - .075]], { m: 'ink', n: 16 }))
        for (const s of [1, -1]) { beam(k, [s * .096, Y - .035, .0], [s * .096, Y - .035, .7], .014, .02, { b: 0 }); k.at(s * .095, Y + .005, .62, () => box(k, .016, .05, .03, { b: .003 })) }
        bar(k, [[-.095, .062], [.095, .062], [.095, -.1], [.08, -.115], [-.08, -.115], [-.095, -.1]].map(([x, y]) => [x, y + Y]), -.215, -.05, { b: .012 }); k.at(0, Y - .02, -.215, () => { lz(k, [[0, -.012], [.026, -.012], [.03, -.002], [.03, 0]], { n: 16, hi: [1] }); k.at(0, 0, -.0125, () => brick(k, .05, .008, .003, { m: 'ink' })) }); k.at(.075, Y + .035, -.216, () => lz(k, [[0, -.004], [.009, -.004], [.009, 0]], { n: 8, m: 'metal' })); k.at(0, -.03, -.17, () => { box(k, .1, .06, .08, { b: .01 }); k.at(0, 0, -.04, () => lz(k, [[0, -.008], [.024, -.008], [.026, 0]], { n: 14, m: 'metal' })) })
        // right: the plate with the firing lever and the crank that opens the breech; left: a stud
        k.at(-.102, Y - .01, -.05, () => { flank(k, 0, [[-.14, -.05], [-.14, .035], [-.09, .06], [-.02, .03], [.16, .035], [.2, .0], [.05, -.045], [-.05, -.06]], .012, { b: 0 }); k.at(-.006, -.025, -.1, () => out(k, -1, [[.022, 0], [.022, .02], [.014, .026], [0, .026]], { n: 14, m: 'metal' })); k.at(-.006, .0, .03, () => { out(k, -1, [[.026, 0], [.026, .025], [.018, .03], [0, .03]], { n: 14, m: 'metal' }); flank(k, -.03, [[-.018, -.015], [.018, -.015], [.045, .07], [.035, .13], [.065, .19], [.045, .205], [.01, .14], [.015, .075]], .016, { m: 'metal', b: 0 }); k.at(-.03, .19, .05, () => k.lathe([[0, -.02], [.018, -.02], [.021, .01], [.019, .075], [0, .08]], { m: 'frame', n: 10 }), [.4, 0, 0]) }) })
        k.at(.095, Y + .01, -.12, () => out(k, 1, [[.018, 0], [.018, .015], [0, .018]], { n: 10, m: 'metal' }))
        return {}
      })
    })))
    rig.main = { ...g, mouth: [[0, Y * M, F * M]] }
    return { tur }
  },
}

// ================================================================ the heavy anti-tank gun
/** The cross that the Pak 43 fires from, its two bogies taken off: two beams that narrow to their ends, two side legs with bails of bent tube, a jack and a round pad under each, the lock for the barrel laid down in front. The pivot is at 0. */
export function pakCross(k) {
  const slab = (p, y0, y1) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), q = p.map(([x, z]) => [x + Math.sign(c[0] - x) * .012, z + Math.sign(c[1] - z) * .012]); k.loft([{ y: y0, p: q }, { y: y0 + .012, p }, { y: y1 - .012, p, hi: 1 }, { y: y1, p: q }], { m: 'main' }) }
  const pad = () => { k.lathe([[0, .0], [.235, .0], [.25, .012], [.24, .026], [.1, .045], [.06, .07], [0, .07]], { n: 26, hi: [2] }) }, jack = () => { k.lathe([[.062, 0], [.058, .012], [.058, .1], [.05, .115], [0, .115]], { n: 16, hi: [3] }); k.at(0, .115, 0, () => { k.lathe([[.026, 0], [.026, .012], [0, .012]], { n: 10 }); k.at(0, .03, 0, () => box(k, .03, .045, .03, { m: 'metal', b: 0 })) }) }
  // the middle and the beams to the front and to the back; the ends that the bogies grip are thinner and stand higher
  slab([[.34, .46], [-.34, .46], [-.46, .3], [-.46, -.3], [-.34, -.46], [.34, -.46], [.46, -.3], [.46, .3]], .055, .235)
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    slab([[.255, .4], [-.255, .4], [-.13, 1.86], [.13, 1.86]], .065, .232); slab([[.125, 1.8], [-.125, 1.8], [-.1, 2.36], [-.07, 2.4], [.07, 2.4], [.1, 2.36]], .115, .225); k.at(0, .235, 2.375, () => box(k, .12, .06, .035, { b: .008 }))
    k.at(0, .0, 1.95, pad); k.at(0, .225, 1.95, jack); k.at(0, .1, 1.95, () => k.lathe([[.05, -.05], [.05, .03]], { n: 14, m: 'metal' })); for (const d of [1, -1]) { k.at(d * .115, .165, 2.12, () => out(k, d, [[.032, 0], [.032, .05], [.024, .056], [0, .056]], { n: 12 })); beam(k, [d * .262, .1, .5], [d * .165, .1, 1.7], .014, .02, { b: 0 }) }
    k.at(.045, .238, 2.13, () => { k.lathe([[.04, 0], [.04, .012], [.026, .016], [.026, .045], [0, .048]], { n: 8 }) }); k.at(0, .236, 1.62, () => box(k, .2, .012, .2, { b: 0 }))
    // hooks for the crane on both sides
    for (const d of [1, -1]) k.at(d * .21, .235, 1.18, () => { box(k, .05, .05, .06, { b: .01 }); pipe(k, [[0, .02, 0], [d * .02, .08, 0], [d * .07, .1, 0], [d * .1, .05, 0], [d * .1, .0, 0]], .013, 'main', 6) })
  }, [0, s > 0 ? 0 : PI, 0])
  // the side legs on their flat hinge plates
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    slab([[.44, .23], [.44, -.23], [.95, -.165], [2.16, -.115], [2.22, -.1], [2.26, -.05], [2.26, .05], [2.22, .1], [2.16, .115], [.95, .165]], .06, .225)
    k.at(.6, .236, 0, () => k.loft([{ y: 0, p: [[-.2, .21], [-.2, -.21], [.05, -.19], [.14, -.14], [.17, 0], [.14, .14], [.05, .19]] }, { y: .024, p: [[-.2, .2], [-.2, -.2], [.045, -.18], [.13, -.13], [.16, 0], [.13, .13], [.045, .18]] }], { m: 'main' })); for (const z of [.12, -.12]) k.at(.66, .261, z, () => { k.lathe([[.055, 0], [.055, .006], [.042, .007]], { n: 18 }); k.lathe([[.042, .003], [0, .003]], { n: 16, m: 'ink' }) })
    k.at(2.0, 0, 0, pad); k.at(2.03, .222, 0, jack); k.at(2.16, .236, .0, () => k.lathe([[.026, 0], [.024, .02], [0, .022]], { n: 6, m: 'metal' }))
    // the bail: a shaft through the leg with a bent tube on each side; a round grip at its upper end
    k.at(1.74, .185, -.19, () => k.rod(.02, .38, { axis: 'z', m: 'main', n: 10 })); for (const d of [1, -1]) { pipe(k, [[1.52, .285, d * .165], [1.6, .285, d * .175], [1.7, .25, d * .185], [1.75, .185, d * .19], [1.83, .04, d * .195], [1.84, .02, d * .195]], .024, 'main', 8); k.at(1.515, .285, d * .165, () => lx(k, [[0, -.03], [.045, -.026], [.05, -.01], [.045, .008], [.024, .012]], { n: 14 })) }
  }, [0, 0, 0], [s, 1, 1])
  // the lock that holds the barrel on the road, laid down to the front: two arms that meet under a split ring
  k.at(0, .2, 1.72, () => {
    const L = .98; for (const s of [1, -1]) { beam(k, [s * .19, .0, 0], [s * .17, 0, L * .55], .035, .05); beam(k, [s * .17, 0, L * .54], [s * .085, .0, L * .84], .035, .05); k.at(s * .19, 0, 0, () => out(k, s, [[0, -.03], [.042, -.03], [.042, .03], [0, .034]], { n: 14 })) }
    k.at(0, 0, L * .8, () => k.loft([{ y: -.012, p: [[-.11, -.1], [.11, -.1], [.075, .1], [-.075, .1]] }, { y: .012, p: [[-.11, -.1], [.11, -.1], [.075, .1], [-.075, .1]] }], { m: 'main' })); k.at(0, .013, L * .79, () => k.lathe([[.032, 0], [0, .001]], { m: 'ink', n: 14 })); k.at(0, .0, L + .02, () => { k.lathe([[.085, -.035], [.108, -.035], [.108, .035], [.085, .035], [.085, -.035]], { n: 22, hi: [2] }) }); for (const s of [1, -1]) k.at(s * .115, 0, L + .02, () => box(k, .04, .05, .05, { b: .008 })); k.at(.14, 0, L - .1, () => k.lathe([[.012, 0], [.012, .11], [0, .115]], { n: 8, m: 'metal' }))
  }, [-.34, 0, 0])
}

// 8.8 cm Pak 43 of 1944 in firing position: a barrel of 6.6 m with a collar half way along it, only knee high on a flat cross, both bogies taken off; a wide sharply sloped shield with a wing at each side and a separate leaf that tips with the gun; a big eight-sided breech.
models['de-pak-43-cruciform'] = {
  family: 'de-pak-43', real: true, paint: DE,
  build(rig, u) {
    const PY = .95, PZ = -.72, UP = .07, camo = camoOf(u, 53)
    rig.add('body', null, k => real(k, () => coat(k, { camo }, () => pakCross(k))))
    const tur = rig.node(null, [0, 0, 0]), q = (x, y, z) => [x, PY + y, PZ + z] // from here on everything is measured from the trunnions
    rig.add('turret', tur, k => real(k, () => coat(k, { camo }, () => {
      // the turntable; on it two tall cheeks that lean back to the trunnions, each with a large bolted cap
      k.lathe([[.5, .236], [.5, .26], [.485, .27], [.485, .31], [.47, .325], [0, .325]], { n: 40, hi: [3] }); k.one(() => { for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; k.at(Math.sin(a) * .435, .325, Math.cos(a) * .435, () => k.lathe([[.012, 0], [0, .01]], { n: 6, m: 'metal' })) } })
      const side = [[-.115, -.05], [-.09, .07], [-.02, .115], [.06, .11], [.13, .05], [.94, -.47], [.97, -.63], [.52, -.63], [.0, -.13]]
      for (const s of [1, -1]) k.at(0, PY, PZ, () => { flank(k, s * .262, side, .034, { b: .006 }); k.at(s * .279, 0, 0, () => { out(k, s, [[.118, 0], [.118, .02], [.112, .024], [.118, .03], [.118, .05], [.108, .058], [0, .058]], { n: 28, hi: [4] }); k.one(() => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; k.at(s * .058, Math.cos(a) * .084, Math.sin(a) * .084, () => out(k, s, [[.015, 0], [.014, .01], [0, .011]], { n: 6, m: 'metal' })) } }) }); k.at(s * .281, -.52, .72, () => out(k, s, [[.055, 0], [.052, .008], [0, .008]], { n: 18 })); beam(k, [s * .262, -.05, -.02], [s * .262, -.6, .5], .075, .016, { b: 0, up: [0, .7, .7] }); beam(k, [s * .262, .02, .18], [s * .262, -.46, .93], .075, .016, { b: 0, up: [0, .85, .5] }) })
      k.at(...q(0, -.5, .8), () => box(k, .5, .22, .04, { b: .008 })); k.at(...q(0, -.52, .5), () => k.rod(.045, .5, { axis: 'x', n: 12 })); k.at(0, .4, .12, () => box(k, .46, .12, .3, { b: .03 }))

      // the shield, in one piece from edge to edge with an opening for the gun: U runs up its slope, V out along the swept sides
      const U = [0, .704, -.71], V = [.649, -.083, -.756], FN = unit([0, .71, .704]), A = [.82, -.728, 1.529], O = { th: .013 }, f = (x, t) => q(x, A[1] + U[1] * t, A[2] + U[2] * t), g = (s, a, b) => { const v = A.map((c, i) => c + U[i] * a + V[i] * b); return q(s * v[0], v[1], v[2]) }, H = 1.83
      const slot = { x: .55, w: .05, a: .97, b: 1.27 }, arch = Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI; return [Math.cos(a) * .165, 1.42 + Math.sin(a) * .15] })
      k.one(() => {
        const P = l => panel(k, l.map(([x, t]) => f(x, t)), { ...O, out: FN }); P([[.82, 0], [.165, 0], [.165, .9], [.82, .9]]); P([[.82, .9], [slot.x + slot.w, .9], [slot.x + slot.w, slot.b], [.82, slot.b]]); P([[slot.x - slot.w, .9], [.165, .9], [.165, slot.b], [slot.x - slot.w, slot.b]]); P([[slot.x + slot.w, .9], [slot.x - slot.w, .9], [slot.x - slot.w, slot.a], [slot.x + slot.w, slot.a]])
        P([[-.82, 0], [-.165, 0], [-.165, slot.b], [-.82, slot.b]]); P([[.82, slot.b], [.165, slot.b], ...arch, [-.165, slot.b], [-.82, slot.b], [-.82, H], [.82, H]]); P([[.165, 0], [-.165, 0], [-.165, .36], [.165, .36]]); panel(k, [[.82, H - .02], [-.82, H - .02], [-.82, H], [.82, H]].map(([x, t]) => f(x, t).map((v, i) => v + FN[i] * .002)), { th: .004, out: FN, hi: [2] })
      })
      for (const s of [1, -1]) {
        const n = unit(cross(U, V)).map((v, i) => (i ? v : v * s)), N = n[2] < 0 ? n.map(v => -v) : n, lift = (p, d) => p.map((v, i) => v + N[i] * d)
        panel(k, [[0, 0], [H, 0], [1.72, .4], [-.03, .4]].map(([a, b]) => g(s, a, b)), { ...O, out: N, hi: [1] }); panel(k, [[-.03, .42], [1.7, .42], [1.4, .755], [.56, .755]].map(([a, b]) => g(s, a, b)), { ...O, out: N, hi: [1, 2] })
        // the hinges across the gap, rivets, bolts of the frame inside
        for (const a of [.12, .62, 1.12, 1.6]) put(k, g(s, a, .41), N, () => { box(k, .07, .01, .05, { b: 0 }); k.at(0, .008, -.025, () => lz(k, [[0, 0], [.009, 0], [.009, .05], [0, .05]], { n: 8 })) }, U)
        for (const [a, b] of [[.13, .1], [.13, .2], [.2, .1], [.2, .2], [.18, .15]]) rivets(k, lift(g(s, a, b), 0), lift(g(s, a, b), 0), 1, N, .013); for (const a of [.45, .9, 1.35]) rivets(k, g(s, a, .06), g(s, a, .06), 1, N, .012); rivets(k, g(s, 1.05, .55), g(s, 1.05, .55), 1, N, .016)
        rivets(k, f(s * .2, .06), f(s * .2, 1.7), 8, FN, .012); rivets(k, f(s * .78, .06), f(s * .78, 1.72), 6, FN, .012); rivets(k, f(s * .3, .06), f(s * .7, .06), 3, FN, .012); rivets(k, f(s * .24, .52), f(s * .24, .64), 2, FN, .012); rivets(k, f(s * .32, .52), f(s * .32, .64), 2, FN, .012); rivets(k, f(s * .36, 1.72), f(s * .7, 1.72), 3, FN, .012)
      }
      k.one(() => { for (let i = 0; i < 4; i++) rivets(k, f(-.12, .06 + i * .08), f(.12, .06 + i * .08), 4, FN, .009) })
      // left: the slot for the sight with its plate slid up between two rails, a small deflector; right: a grip low at the side
      put(k, f(slot.x, 1.42), FN, () => { box(k, .13, .014, .26, { b: .003 }); for (const s of [1, -1]) k.at(s * .068, .006, -.12, () => box(k, .014, .012, .56, { b: 0 })) }, U); rivets(k, f(slot.x - .1, .95), f(slot.x - .1, 1.58), 3, FN, .012); rivets(k, f(slot.x + .1, .95), f(slot.x + .1, 1.58), 3, FN, .012); put(k, f(.69, 1.12), FN, () => k.loft([{ y: 0, p: [[-.045, -.03], [0, -.05], [.045, -.03], [.045, .04], [-.045, .04]] }, { y: .012, p: [[-.045, -.03], [0, -.05], [.045, -.03], [.045, .04], [-.045, .04]] }], { m: 'main' }), U); { const w = (a, b, d) => { const p = g(-1, a, b), n = unit([-.76, .5, .5]); return p.map((v, i) => v + n[i] * d) }; pipe(k, [w(.32, .1, 0), w(.32, .1, .04), w(.32, .27, .04), w(.32, .27, 0)], .011, 'main', 6) }
      // behind it: the rail across the top, the stays up from the cheeks, the balancing cylinder at the left
      const B = (x, t, d) => f(x, t).map((v, i) => v - FN[i] * (d + .013)); beam(k, B(.7, 1.62, .012), B(-.7, 1.62, .012), .02, .05, { b: 0, up: U }); for (const s of [1, -1]) { pipe(k, [q(s * .275, .08, .12), B(s * .45, 1.5, .03)], .027, 'main', 10); put(k, B(s * .45, 1.5, .0), FN.map(v => -v), () => k.lathe([[.07, 0], [.065, .012], [.04, .016], [.035, .04], [0, .042]], { n: 16 })); pipe(k, [q(s * .3, -.55, .85), B(s * .6, .2, .01)], .03, 'main', 10); pipe(k, [q(s * .3, -.52, .85), B(s * .3, .1, .01)], .02, 'main', 8) }
      pipe(k, [q(.205, .24, .34), q(.205, .05, .5)], .062, 'main', 16); pipe(k, [q(.205, .05, .5), q(.205, -.42, .88)], .05, 'main', 14)
      // right: the large locker on the back of the shield with its lid, a grip, the cup with its strap on the cheek
      k.at(-.625, PY, PZ, () => { flank(k, 0, [[.37, .4], [.1, .15], [.93, -.57], [1.28, -.5]], .43, { b: .008 }); beam(k, [0, .408, .31], [0, .165, .085], .45, .018, { b: .004, up: [0, .7, -.7] }); for (const x of [-.12, .12]) { beam(k, [x, .43, .31], [x, .317, .205], .014, .024, { b: 0, up: [0, .7, -.7] }); k.at(x, .152, .068, () => box(k, .03, .05, .02, { m: 'metal', b: 0 }), [.7, 0, 0]) } k.at(-.2, .428, .317, () => k.rod(.016, .4, { axis: 'x', n: 8 })); for (const x of [-.2, .2]) k.at(x, .428, .32, () => box(k, .03, .04, .04, { b: .004 }), [.78, 0, 0]); pipe(k, [[.0, -.1, .37], [.0, -.13, .33], [.0, -.27, .5], [.0, -.25, .54]], .012, 'main', 6) }); pipe(k, [q(-.355, -.06, .43), q(-.355, -.34, .74)], .052, 'main', 16); put(k, q(-.355, -.058, .428), [0, .67, -.74], () => { k.lathe([[.056, -.02], [.056, .004], [.046, .004]], { n: 18, hi: [1] }); k.lathe([[.046, 0], [0, 0]], { n: 16, m: 'ink' }) }); pipe(k, [q(-.28, -.16, .52), q(-.36, -.1, .52), q(-.42, -.15, .56), q(-.36, -.22, .6), q(-.28, -.24, .6)], .01, 'metal', 6)
      // left: the round casing of the gears with its post, the arm of the sight, the telescope at the slot, the hand wheels, the tray for papers
      k.at(...q(.44, -.61, .42), () => { k.lathe([[0, 0], [.1, .0], [.135, .04], [.14, .14], [.11, .22], [.06, .26], [.06, .275], [.08, .28], [.08, .3], [.04, .305], [.04, .58], [.055, .585], [.055, .64], [0, .645]], { n: 20, hi: [8, 12] }); pipe(k, [[0, .1, -.03], [0, .05, -.2]], .05, 'main', 14); beam(k, [-.15, .08, 0], [-.03, .12, 0], .12, .12) }, [-.06, 0, 0]); pipe(k, [q(.42, -.5, .3), q(.41, -.4, .02)], .017, 'metal', 8)
      k.at(...q(.41, -.4, -.02), () => put(k, [0, 0, 0], [.2, .12, -1], () => { k.lathe([[.112, 0], [.125, -.014], [.138, 0], [.125, .014], [.112, 0]], { n: 26 }); for (const s of [1, -1]) k.at(0, .0, s * .06, () => box(k, .03, .012, .12, { b: 0 })); k.lathe([[.03, -.05], [.03, .012], [0, .014]], { n: 12 }); k.at(0, 0, -.125, () => k.lathe([[.014, 0], [.018, .07], [0, .076]], { m: 'trim', n: 8 })) })); k.at(...q(.36, -.58, .05), () => { pipe(k, [[0, .0, .12], [.0, .0, -.02]], .02, 'main', 8); pipe(k, [[-.05, 0, -.02], [.05, 0, -.02]], .012, 'metal', 6) })
      plain(k, () => { const y = -.02; pipe(k, [q(.44, -.04, .46), q(.5, y - .05, .5), q(.55, y - .03, .55)], .025, 'main', 8); beam(k, q(.55, y - .035, .28), q(.55, y - .035, .72), .06, .03, { b: 0 }); k.at(...q(.55, y + .02, .22), () => { lz(k, [[0, 0], [.024, 0], [.03, .012], [.03, .07], [.022, .08], [.022, .3], [.032, .32], [.032, .5], [0, .5]], { m: 'frame', n: 14, hi: [2, 6] }); lz(k, [[.027, .501], [0, .502]], { n: 12, m: 'glass' }) }) })
      k.at(...q(.66, -.44, .78), () => { box(k, .3, .2, .012, { b: 0 }); k.at(0, -.095, -.05, () => box(k, .3, .012, .1, { b: 0 })); for (const s of [1, -1]) k.at(s * .145, -.03, -.045, () => box(k, .012, .14, .09, { b: 0 })) }, [-.5, 0, 0]); pipe(k, [q(.5, -.5, .85), q(.33, -.5, .85)], .02, 'main', 8)
      // the gunner's low seat on its arm, with a small pad for the back
      pipe(k, [q(.4, -.63, .3), q(.52, -.68, .2), q(.6, -.69, .16)], .022, 'main', 8); k.at(...q(.62, -.675, .12), () => k.loft([{ y: 0, p: [[-.16, -.13], [.0, -.155], [.17, -.12], [.19, .02], [.12, .12], [.03, .09], [-.05, .12], [-.17, .06]] }, { y: .02, p: [[-.17, -.14], [.0, -.165], [.18, -.13], [.2, .02], [.125, .13], [.03, .1], [-.05, .13], [-.18, .065]], hi: 1 }, { y: .03, p: [[-.15, -.12], [.0, -.145], [.16, -.11], [.18, .02], [.11, .11], [.03, .08], [-.05, .11], [-.16, .055]] }], { m: 'main' })); pipe(k, [q(.62, -.69, .0), q(.62, -.69, -.12), q(.62, -.64, -.15), q(.62, -.42, -.2)], .013, 'main', 7); k.at(...q(.62, -.4, -.2), () => box(k, .2, .11, .016, { b: .004 }), [-.2, 0, 0])
    })))
    const tip = rig.node(tur, [0, PY * M, PZ * M], [-UP, 0, 0]), Y = .101, E = 5.76
    const gun = rig.add('main', tip, k => real(k, () => coat(k, { camo, off: [0, PY * M, PZ * M] }, () => {
      // the cradle: a deep casing with a round back that carries the barrel, open at the breech; its front plate is bolted on
      const cas = (w, r, y0) => [[-w, y0 + .035], [-w + .035, y0], [w - .035, y0], [w, y0 + .035], ...Array.from({ length: 9 }, (_, i) => { const a = PI / 2 - i / 8 * PI; return [Math.sin(a) * r, Y + Math.cos(a) * r] })]
      bar(k, cas(.142, .142, -.24), -.14, 1.44, { b: .008 }); bar(k, cas(.15, .148, -.25), 1.435, 1.5, { b: .01 }); k.one(() => { for (const s of [1, -1]) for (const y of [-.2, -.08, .05]) k.at(s * .125, y, 1.5, () => lz(k, [[.011, 0], [0, .01]], { n: 6, m: 'metal' })) }); k.at(0, -.262, 1.44, () => { box(k, .07, .03, .07, { b: .006 }); k.at(0, -.0, .035, () => lz(k, [[.018, 0], [.016, .02], [0, .024]], { n: 6, m: 'metal' })) })
      for (const s of [1, -1]) { k.at(0, 0, 0, () => out(k, s, [[.09, .13], [.09, .26]], { n: 20 })); flank(k, s * .165, [[-.13, .1], [.3, .32], [.4, .33], [.44, .27], [.4, .2], [.2, .06], [-.1, .0]], .014, { b: 0 }); for (const z of [.95, 1.2]) k.at(0, -.1, z, () => out(k, s, [[.024, .142], [.02, .148], [0, .148]], { n: 12, m: 'frame' })) } k.at(-.23, .27, .37, () => { k.rod(.032, .46, { axis: 'x', n: 14 }); for (const x of [0, .46]) k.at(x, 0, 0, () => lx(k, [[0, -.03], [.045, -.03], [.045, .03], [0, .034]], { n: 6, m: 'metal' })) })
      // the leaf of the shield that tips with the gun, its upper end rolled back a little
      { const Q = (x, t) => [x, -.434 + t * .617, 1.645 - t * .787], N = unit([0, .787, .617]); k.one(() => { panel(k, [[.305, 0], [.305, 1.4], [-.305, 1.4], [-.305, 0]].map(([x, t]) => Q(x, t)), { th: .012, out: N, hi: [3] }); const a = Q(0, 1.4), b = [0, a[1] + .095, a[2] - .19]; panel(k, [[.305, a[1], a[2]], [.3, b[1] - .02, b[2] + .03], [.2, b[1], b[2]], [-.2, b[1], b[2]], [-.3, b[1] - .02, b[2] + .03], [-.305, a[1], a[2]]], { th: .012, out: N, hi: [1, 2, 3] }) }); for (const s of [1, -1]) { rivets(k, Q(s * .2, .12), Q(s * .2, 1.35), 6, N, .012); beam(k, [s * .16, -.2, 1.25], Q(s * .26, .2).map((v, i) => v - N[i] * .02), .014, .05, { b: 0 }) } }
      // the toothed arc of the elevating gear below, the guide arm beside the breech at the left, the tube with its switch box at the right, the bent guard under it
      k.at(-.06, 0, 0, () => { const R = .5, arc = (r, n, a, b) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.sin(t) * r, -Math.cos(t) * r] }); flank(k, 0, [...arc(R, 10, -.5, .75), ...arc(R - .08, 10, .75, -.5)], .04, { b: 0 }); k.one(() => { for (let i = 0; i < 22; i++) { const t = -.48 + i * .057; k.at(0, -Math.cos(t) * (R + .012), Math.sin(t) * (R + .012), () => brick(k, .038, .028, .015), [-t, 0, 0]) } }); for (const t of [-.42, .65]) beam(k, [0, -.2, t * .3], [0, -Math.cos(t) * (R - .05), Math.sin(t) * (R - .05)], .035, .07) })
      beam(k, [.2, .02, -.05], [.2, .035, -.3], .05, .11, { b: .006 }); beam(k, [.2, .035, -.29], [.2, .0, -.7], .05, .12, { b: .006 }); k.one(() => { for (const [y, z] of [[.03, -.5], [-.03, -.52], [.03, -.58], [-.03, -.6], [.02, -.66], [-.035, -.67]]) k.at(.225, y, z, () => out(k, 1, [[.016, 0], [.014, .014], [0, .016]], { n: 6, m: 'metal' })) }); k.at(.2, .1, -.2, () => { box(k, .05, .06, .07, { b: .006 }); k.at(0, .035, 0, () => box(k, .055, .012, .08, { m: 'metal', b: 0 })) })
      pipe(k, [[-.195, -.13, .04], [-.195, -.13, -.36]], .032, 'main', 14); k.at(-.195, -.135, -.41, () => { box(k, .06, .085, .15, { b: .01 }); k.at(0, .05, .0, () => box(k, .05, .03, .06, { m: 'metal', b: .004 })) }); pipe(k, [[.1, -.2, .02], [.1, -.3, -.02], [.1, -.33, -.1], [.1, -.3, -.4], [.1, -.24, -.44], [-.1, -.24, -.44], [-.1, -.3, -.4], [-.1, -.33, -.1], [-.1, -.3, -.02], [-.1, -.2, .02]], .018, 'main', 7)
      return k.moving('recoil', [0, 0, 0], () => {
        // the barrel in two parts: thick up to the collar, slimmer beyond it, the big two-chamber brake
        k.at(0, Y, 0, () => { gunTube(k, [[-.3, .132], [-.12, .132], [-.12, .125], [1.4, .125], [1.4, .115], [2.6, .108], [2.605, .128], [2.665, .13], [2.67, .112], [2.7, .108], [2.705, .096], [4.0, .084], [5.33, .073]], { bore: .044, n: 26 }); k.one(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.at(Math.sin(a) * .13, Math.cos(a) * .13, 2.635, () => brick(k, .03, .012, .03, { m: 'metal' }), [0, 0, -a]) } }); bigBrake(k, E - .45, .074, { R: .132, l: .45, bore: .07 }) })
        // the breech: eight-sided, with a trough at the back that is open above, between two horns; the wedge in its slot
        const o = (w, h, c, d) => [[-w, -h + d], [-w + d, -h], [w - d, -h], [w, -h + d], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c]].map(([x, y]) => [x, y + Y]); bar(k, o(.162, .192, .07, .03), -.6, -.2, { b: .01 })
        { const r = .075, e = o(.162, .192, .07, .03), u2 = Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + i / 8 * PI; return [Math.sin(a) * r, Y + Math.cos(a) * r] }); bar(k, [...e.slice(0, 5), [.162 - .07, Y + .192], [r, Y + .192], ...u2, [-r, Y + .192], [-.162 + .07, Y + .192], e[7]], -.81, -.6, { b: 0 }) } k.at(0, Y, -.6, () => { lz(k, [[0, -.004], [.072, -.004]], { m: 'metal', n: 20 }); lz(k, [[0, -.006], [.014, -.006]], { m: 'ink', n: 10 }); k.at(0, .11, -.002, () => brick(k, .145, .14, .004, { m: 'metal' })) }); k.at(0, Y + .194, -.42, () => { box(k, .15, .008, .12, { m: 'ink', b: 0 }); k.at(0, .012, .1, () => box(k, .12, .03, .05, { m: 'metal', b: .004 })); k.at(.03, .012, .24, () => k.lathe([[.014, 0], [.014, .02], [0, .024]], { n: 6, m: 'metal' })) }); beam(k, [.03, Y + .205, -.18], [.03, Y + .16, .1], .03, .01, { b: 0 })
        // the rod of the brake below; the plates and the lever at the right side, a boss at the left
        k.at(0, -.14, 0, () => lz(k, [[0, -.845], [.03, -.84], [.03, -.82], [.042, -.815], [.042, .1]], { n: 14, hi: [3] })); k.at(0, -.12, -.72, () => box(k, .12, .06, .12, { b: .01 })); k.at(-.163, Y - .07, -.66, () => { flank(k, -.004, [[-.07, -.02], [-.02, .1], [.03, .1], [.1, .02], [.06, -.05], [-.03, -.07]], .01, { b: 0 }); k.at(-.008, .06, .0, () => out(k, -1, [[.018, 0], [.016, .008], [0, .009]], { n: 12, m: 'metal' })); k.at(-.01, -.06, -.02, () => { out(k, -1, [[.034, 0], [.034, .03], [.028, .036], [0, .036]], { n: 16, m: 'metal' }); beam(k, [-.03, 0, 0], [-.035, -.075, .2], .018, .04, { m: 'metal' }) }) }); k.at(.163, Y - .13, -.72, () => out(k, 1, [[.036, 0], [.034, .006], [0, .007]], { n: 16 })); k.at(.163, Y + .02, -.42, () => box(k, .012, .05, .1, { b: 0 }))
        return {}
      })
    })))
    rig.main = { ...gun, mouth: [[0, Y * M, E * M]] }
    return { tur }
  },
}

// ================================================================ the rocket launcher on wheels
/** The wheel of the Raketenwerfer 43: a round solid tyre with two grooves, a deep rim with twenty-four rivets, a pressed disc with ten arms, a raised ring around the hub and four nuts. */
export const dollWheel = (k, R, W, { arms = 10 } = {}) => real(k, () => {
  const r = R / M, h = W / M / 2, L = (p, o) => lx(k, p, { n: 40, ...o }), at = (q, a, x) => [x, Math.cos(a) * q, Math.sin(a) * q], P = PI / arms, X = -.012
  L([[.296, -h * .9], [.32, -h], [.336, -h * .84], [r, -h * .34], [r, -.012], [r - .006, -.01], [r - .006, -.005], [r, -.003], [r, .003], [r - .006, .005], [r - .006, .01], [r, .012], [r, h * .34], [.336, h * .84], [.32, h], [.3, h * .94]], { m: 'rubber' })
  L([[.302, h * .9], [.298, h * 1.06], [.286, h * 1.06], [.279, h * .8], [.279, X]], { hi: [1] }); L([[.279, X - .004], [.284, -h * .8], [.3, -h * .96]])
  // the disc with its teardrop holes, front and back
  const ring = [[.05, 0], [.15, 0], [.158, .42], [.17, .52], [.2, .56], [.226, .6], [.238, .42], [.245, 0], [.28, 0]]
  for (const [d, x] of [[1, X], [-1, X - .006]]) k.one(() => { begin(k, 'main'); for (let i = 0; i < arms; i++) for (const s of [1, -1]) for (let j = 0; j + 1 < ring.length; j++) { const [[p, a], [q, b]] = [ring[j], ring[j + 1]], c = i * P * 2; face(k, at(p, c, x), at(p, c + s * P * (1 - a), x), at(q, c + s * P * (1 - b), x), at(q, c, x), [d, 0, 0]) } })
  for (let i = 0; i < arms; i++) k.one(() => {
    begin(k, 'main'); const c = i * P * 2, N = 6, st = [[.135, .03, .03], [.165, .025, .024], [.2, .024, .018], [.23, .027, .012], [.246, .034, .002], [.254, .036, X + .001]].map(([q, w, x]) => Array.from({ length: N + 1 }, (_, j) => { const t = (j / N - .5) * PI, z = Math.sin(t) * w; return { p: [X + .001 + (x - X) * Math.cos(t) ** .7, Math.cos(c) * q - Math.sin(c) * z, Math.sin(c) * q + Math.cos(c) * z], n: [Math.cos(t), -Math.sin(c) * Math.sin(t) * .9, Math.cos(c) * Math.sin(t) * .9] } }))
    for (let a = 0; a + 1 < st.length; a++) for (let j = 0; j < N; j++) { const Q = [st[a][j], st[a][j + 1], st[a + 1][j + 1], st[a + 1][j]]; face(k, ...Q.map(v => v.p), Q[0].n.map((v, q) => v + Q[1].n[q]), { N: Q.map(v => unit(v.n)) }) }
  })
  L([[.158, .0], [.15, .018], [.136, .032], [.12, .036], [.108, .032], [.1, .014], [.092, .008], [.03, .008]], { hi: [2] }); lx(k, [[.04, .006], [.039, .03], [.03, .034], [.03, .05], [.026, .056], [0, .056]], { n: 18, hi: [3] })
  k.one(() => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; k.at(.008, Math.cos(a) * .064, Math.sin(a) * .064, () => lx(k, [[.013, 0], [.013, .012], [.008, .014], [.007, .022], [0, .023]], { n: 6, m: 'metal' })) } }); k.one(() => { for (let i = 0; i < 24; i++) { const a = (i + .5) * PI / 12; k.at(X, Math.cos(a) * .265, Math.sin(a) * .265, () => lx(k, [[.006, 0], [0, .006]], { n: 5, m: 'metal' })) } })
  L([[0, X - .03], [.05, X - .03], [.05, X - .006]], { n: 14, m: 'frame' })
})

// 8.8 cm Raketenwerfer 43 "Püppchen" of 1943-44 on its wheels: barely 90 cm high; a thin smooth tube with a cone around its muzzle, an eight-sided little shield, wheels with ten pressed arms, two ribbed pistol grips behind instead of hand wheels, one box trail with a towing fork and a cross handle. In one colour, as the captured guns in the photographs are.
models['de-raketenwerfer-43-puppchen'] = {
  family: 'de-raketenwerfer-43', real: true, paint: DE,
  build(rig) {
    const A = .347, TY = .3, UP = .13, camo = [], q = (x, y, z) => [x, A + y, z] // the axle; the trunnions over it; how far the tube points up. Everything is measured from the axle
    roll(rig, [[.446, 0, A, .08]], dollWheel, { steer: 99 })
    rig.add('body', null, k => real(k, () => coat(k, { camo }, () => {
      // the trail, one box that is deepest under the breech and runs down to the spade
      k.at(0, A, 0, () => { flank(k, 0, [[.2, -.03], [.13, .05], [.1, .068], [-.27, .06], [-1.1, -.148], [-1.12, -.16], [-1.12, -.232], [-.97, -.234], [-.38, -.212], [-.2, -.18], [.0, -.145], [.2, -.14]], .13, { b: .008 }); for (const s of [1, -1]) k.at(s * .066, -.03, -.02, () => box(k, .012, .17, .3, { b: .003 })) })
      // the cross beam with the axle, two round cans in front of it, the box between them
      k.at(...q(0, -.05, .03), () => k.loft([{ y: -.12, p: [[-.21, -.05], [.21, -.05], [.21, .05], [-.21, .05]] }, { y: -.02, p: [[-.265, -.06], [.265, -.06], [.265, .06], [-.265, .06]] }, { y: .07, p: [[-.265, -.06], [.265, -.06], [.265, .06], [-.265, .06]], hi: 1 }, { y: .078, p: [[-.255, -.05], [.255, -.05], [.255, .05], [-.255, .05]] }], { m: 'main' })); k.at(-.41, A, 0, () => k.rod(.022, .82, { axis: 'x', m: 'main', n: 12 }))
      for (const s of [1, -1]) {
        k.at(...q(s * .108, -.05, 0), () => { lz(k, [[.046, .06], [.046, .185], [.05, .187], [.05, .2], [.044, .204], [0, .204]], { n: 20, hi: [3] }); k.at(0, 0, .206, () => box(k, .055, .012, .006, { b: 0 }), [0, 0, s * .7]) })
        // the firing segment beside each wheel, on which it stands when the wheels are off; the pin that locks the wheel
        bent(k, [[.0, .06], [.075, .045], [.112, .01], [.128, -.045], [.118, -.105], [.075, -.15], [.015, -.165], [-.045, -.15], [-.085, -.11], [-.1, -.055], [-.09, .0], [-.05, .035]].map(([z, y]) => [z, y + A]).reverse(), s * .335 - .036, s * .335 + .036, .006, { soft: true }); for (const d of [-.018, .018]) k.at(...q(s * .335 + d, .046, .078), () => k.lathe([[.0065, 0], [0, .001]], { m: 'ink', n: 8 }), [.4, 0, 0])
        k.at(...q(s * .372, .02, 0), () => { k.lathe([[.012, 0], [.01, .045], [0, .048]], { n: 8, m: 'metal' }); k.at(-.03, .05, 0, () => k.rod(.007, .06, { axis: 'x', m: 'metal', n: 6 })) }); k.at(...q(s * .39, 0, 0), () => lx(k, [[.03, -.012], [.036, -.01], [.036, .014], [.03, .016]], { n: 16 }))
      }
      // the bed of the turning fork; the two lugs that hold the cradle on the road
      k.at(...q(0, .062, .0), () => k.lathe([[.115, -.004], [.115, .018], [.105, .024], [0, .024]], { n: 26, hi: [1] })); for (const s of [1, -1]) k.at(...q(s * .035, -.065, -.74), () => box(k, .008, .035, .045, { b: 0 }), [-.24, 0, 0]); k.at(...q(0, -.1, -.88), () => { box(k, .06, .014, .05, { b: 0 }); k.at(0, .012, 0, () => k.rod(.008, .05, { axis: 'z', m: 'metal', n: 8 })) }, [-.24, 0, 0])
      // right: a clamp with its small hand wheel, a buckle, two rods in a clip, held at the back by a strap. left: two bails
      k.at(...q(-.066, -.0, -.28), () => { out(k, -1, [[.042, 0], [.04, .022], [.028, .03], [.0, .032]], { n: 16 }); k.at(-.034, .035, .02, () => k.at(0, 0, 0, () => { k.lathe([[.022, 0], [.026, -.004], [.03, 0], [.026, .004], [.022, 0]], { n: 16, m: 'metal' }); box(k, .05, .006, .008, { m: 'metal', b: 0 }) }, [.3, 0, 1.1])); k.at(-.03, -.045, -.01, () => lx(k, [[0, -.02], [.017, -.02], [.017, .02], [0, .02]], { n: 6, m: 'metal' })) })
      for (const [y0, y1] of [[-.062, -.174], [-.1, -.206]]) pipe(k, [q(-.09, y0, -.03), q(-.082, y1, -.96)], .0125, 'main', 8)
      k.at(...q(-.084, -.085, -.13), () => { box(k, .034, .095, .035, { b: .004 }); pipe(k, [[-.012, .05, -.015], [-.02, .1, -.015], [-.02, .1, .015], [-.012, .05, .015]], .004, 'metal', 5) }); for (const z of [-.62, -.98]) k.at(...q(0, lerp(.06, -.148, (-.27 - z) / .83) - .055, z), () => { box(k, .142, .125, .032, { m: 'frame', b: .004 }); k.at(-.088, -.045, 0, () => box(k, .046, .09, .034, { m: 'frame', b: .006 })) }, [-.24, 0, 0]); k.at(...q(-.075, -.175, -.93), () => box(k, .03, .07, .02, { b: 0 }))
      for (const z of [-.5, -.8]) { const y = lerp(.06, -.148, (-.27 - z) / .83) - .045; pipe(k, [q(.064, y, z + .03), q(.088, y - .02, z + .025), q(.088, y - .034, z - .025), q(.064, y - .02, z - .03)], .005, 'main', 5) }

      // the end: the spade across it with a carrying loop at each side, the bent tube with the towing fork, the lever: two tubes in a narrow V up to the cross handle
      panel(k, [[.2, -.2], [.135, -.345], [-.135, -.345], [-.2, -.2]].map(([x, y]) => q(x, y, -1.19 + (y + .2) * .12)), { out: [0, 0, -1], th: .008, hi: [1] }); beam(k, q(-.205, -.195, -1.185), q(.205, -.195, -1.185), .012, .035, { b: 0 }); for (const s of [1, -1]) { panel(k, [q(s * .06, -.21, -1.05), q(s * .06, -.23, -1.05), q(s * .15, -.31, -1.195), q(s * .195, -.205, -1.185)], { out: [s, .5, 1], th: .006 }); pipe(k, [q(s * .195, -.185, -1.19), q(s * .2, -.18, -1.3), q(s * .175, -.172, -1.36), q(s * .13, -.166, -1.37), q(s * .085, -.16, -1.32), q(s * .05, -.155, -1.24)], .0125, 'main', 8) }
      pipe(k, [q(0, -.125, -1.04), q(0, -.15, -1.2)], .027, 'main', 14); pipe(k, [q(0, -.146, -1.18), q(0, -.158, -1.26), q(0, -.152, -1.33), q(0, -.045, -1.574)], .034, 'main', 14); k.at(...q(-.04, -.11, -1.09), () => lx(k, [[0, -.02], [.017, -.02], [.017, .01], [0, .01]], { n: 6, m: 'metal' }))
      k.at(...q(0, -.045, -1.575), () => { box(k, .07, .075, .014, { b: .003 }); for (const y of [-.034, .034]) k.at(0, y, -.045, () => { box(k, .05, .01, .06, { b: 0 }); k.at(0, 0, -.02, () => k.lathe([[.022, -.008], [.04, -.008], [.04, .008], [.022, .008], [.022, -.008]], { n: 18, m: 'metal' })) }) }, [.2, 0, 0])
      for (const s of [1, -1]) k.at(s * .034, A, 0, () => flank(k, 0, [[-1.43, -.075], [-1.455, .005], [-1.485, .02], [-1.51, .0], [-1.53, -.035]], .008, { b: 0 })); k.at(...q(-.05, -.002, -1.483), () => k.rod(.02, .1, { axis: 'x', m: 'metal', n: 12 })); pipe(k, [q(-.045, .0, -1.483), q(-.05, -.04, -1.40)], .009, 'metal', 6); for (const s of [1, -1]) pipe(k, [q(s * .017, .002, -1.483), q(s * .068, .158, -1.72)], .0155, 'main', 10); pipe(k, [q(-.24, .168, -1.725), q(.24, .168, -1.725)], .0175, 'main', 10); for (const s of [1, -1]) k.at(...q(s * .241, .168, -1.725), () => out(k, s, [[.013, 0], [0, .001]], { n: 10, m: 'ink' }))
    })))
    const tur = rig.node(null, [0, 0, 0]), U = [0, .893, -.45], FN = unit([0, .45, .893]), f = (x, t, h = 0) => q(x, .079 + U[1] * t + FN[1] * h, .264 + U[2] * t + FN[2] * h)
    rig.add('turret', tur, k => real(k, () => coat(k, { camo }, () => {
      // the fork: a plate on each side that narrows up to the trunnion, with a clamp around it
      k.at(...q(0, .094, 0), () => box(k, .26, .018, .13, { b: .004 })); for (const s of [1, -1]) { k.at(0, A, 0, () => flank(k, s * .124, [[.065, .09], [.055, .2], [.03, .3], [.0, .328], [-.03, .3], [-.05, .2], [-.065, .09]], .014, { b: 0 })); k.at(...q(s * .1, TY, 0), () => out(k, s, [[.034, 0], [.034, .045], [.03, .05], [.024, .052], [.024, .09], [.02, .096], [0, .096]], { n: 18, hi: [2] })); k.at(...q(s * .124, TY + .038, 0), () => box(k, .02, .02, .016, { m: 'metal', b: 0 })) }
      // the shield: one flat plate with cut corners, a slot for the tube and a window for the sight
      const sl = .0575, arc = (c, d) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.cos(a) * sl, c + d * Math.sin(a) * sl] }), a = arc(.16, -1), b = arc(.274, 1), w = [.087, .2, .276, .392], rd = .012, O = { th: .007, out: FN }, P = (l, o) => panel(k, l.map(([x, t]) => f(x, t)), { ...O, ...o })
      k.one(() => {
        P([[.243, 0], [.334, .09], [.3355, .16], ...a, [-.3355, .16], [-.334, .09], [-.243, 0]]); for (const s of [1, -1]) P([[s * sl, .16], [s * .3355, .16], [s * .338, .274], [s * sl, .274]])
        P([[.338, .274], [w[1], .274], [w[1], w[3] - rd], [w[1] - rd, w[3]], [w[0] + rd, w[3]], [w[0], w[3] - rd], [w[0], .274], ...b, [-.338, .274], [-.342, .421], [-.25, .518], [.25, .518], [.342, .421]], { hi: [17, 18, 19] })
      })
      // grips for branches and ropes, rivets in pairs, two small trays at the lower edge
      const grip = (x, t, a, l = .05) => { const c = Math.cos(a) * l / 2, d = Math.sin(a) * l / 2; pipe(k, [f(x - c, t - d), f(x - c, t - d, .018), f(x + c, t + d, .018), f(x + c, t + d)], .0036, 'metal', 5) }; grip(0, .496, 0); for (const s of [1, -1]) { grip(s * .296, .403, -s * .8); grip(s * .204, .248, PI / 2); grip(s * .294, .134, -s * .7) }
      for (const s of [1, -1]) for (const t of [.297, .212, .091]) if (s < 0 || t < .25) rivets(k, f(s * .134, t), f(s * .154, t), 2, FN, .006); for (const s of [1, -1]) { const x0 = s * .045, x1 = s * .195, y = [[.004, 0], [.012, .032], [.04, .046]]; for (let i = 0; i < 2; i++) panel(k, [f(x0, ...y[i]), f(x1, ...y[i]), f(x1, ...y[i + 1]), f(x0, ...y[i + 1])], { out: i ? FN : [0, -1, .2], th: .004 }); for (const x of [x0, x1]) panel(k, [f(x, .004, 0), f(x, .012, .032), f(x, .04, .046), f(x, .036, 0)], { out: [x === x1 ? s : -s, 0, 0], th: .004 }) }
      // behind it: the stays from the fork, the plate with the firing table
      for (const s of [1, -1]) { beam(k, q(s * .15, TY + .01, .02), f(s * .15, .3, -.01), .026, .01, { b: 0 }); beam(k, q(s * .124, .13, .06), f(s * .124, .09, -.01), .03, .012, { b: 0 }) } panel(k, [[-.035, .29], [-.2, .29], [-.2, .46], [-.035, .46]].map(([x, t]) => f(x, t, -.0085)), { m: 'frame', out: FN.map(v => -v), th: .002 })
    })))
    const tip = rig.node(tur, [0, (A + TY) * M, 0], [-UP, 0, 0]), E = 1.27, Y = .012
    const g = rig.add('main', tip, k => real(k, () => coat(k, { camo, off: [0, (A + TY) * M, 0] }, () => {
      // the cradle: a flat plate with a folded rim under the breech, wider at the left behind; two rails run forward from it to the arch that hangs in the trunnions
      const plate = [[-.02, -.635], [.115, -.635], [.13, -.61], [.13, -.44], [.105, -.31], [.085, -.17], [-.085, -.17], [-.112, -.32], [-.1, -.42]], pl = (y0, y1, o) => k.loft([{ y: y0, p: plate.map(([x, z]) => [x * .97, z]) }, { y: y1 - .004, p: plate }, { y: y1, p: plate.map(([x, z]) => [x * .98, z]), hi: 1 }], { m: 'main', ...o }); pl(-.108, -.082)
      for (const s of [1, -1]) { beam(k, [s * .08, -.09, -.2], [s * .08, -.085, .035], .02, .028, { b: 0 }); flank(k, s * .08, [[-.19, -.085], [-.165, -.07], [-.065, .062], [-.055, .074], [.03, .074], [.045, .05], [.045, -.085]], .012, { b: 0 }) } k.at(0, .078, -.012, () => box(k, .172, .012, .09, { b: .003 })); for (const s of [1, -1]) beam(k, [s * .055, .068, -.05], [s * .08, .03, -.09], .02, .014, { b: 0 })
      // the collar of the tube before the arch; the balance spring at the left, the rod in its clips at the right
      k.at(0, Y, 0, () => lz(k, [[.052, .05], [.064, .052], [.068, .06], [.068, .1], [.062, .108], [.052, .108]], { n: 24, hi: [2] })); k.at(.112, -.035, 0, () => { lz(k, Array.from({ length: 9 }, (_, i) => [[.013, -.25 + i * .022], [.018, -.239 + i * .022]]).flat(), { n: 12, m: 'metal' }); lz(k, [[0, -.29], [.008, -.29], [.008, -.03], [0, -.03]], { n: 8, m: 'metal' }) }); beam(k, [.09, -.075, -.285], [.112, -.03, -.285], .012, .02, { b: 0 }); pipe(k, [[-.112, -.07, -.3], [-.106, -.066, -.02]], .009, 'frame', 8); for (const z of [-.27, -.1]) k.at(-.105, -.074, z, () => box(k, .03, .024, .022, { m: 'frame', b: 0 }))
      // the front sight in its bent hood on the arch, the rear sight on its post at the left
      k.at(.085, .108, -.03, () => { for (const [y, w] of [[-.022, .1], [.022, .1]]) k.at(0, y, 0, () => box(k, w, .005, .034, { b: 0 })); for (const x of [-.05, .05]) k.at(x, 0, 0, () => box(k, .005, .048, .034, { b: 0 })); k.at(0, -.008, 0, () => box(k, .006, .024, .006, { m: 'frame', b: 0 })) }); k.at(-.005, .084, -.02, () => { k.lathe([[.009, 0], [.009, .02], [.013, .024], [.013, .034], [0, .038]], { n: 8, m: 'frame' }) })
      k.at(.052, 0, -.455, () => { k.at(0, .0, 0, () => box(k, .014, .17, .014, { m: 'frame', b: 0 })); k.at(0, .092, .0, () => { box(k, .032, .018, .024, { m: 'frame', b: 0 }); k.at(.0, .014, 0, () => box(k, .01, .01, .01, { m: 'metal', b: 0 })) }); k.at(-.012, .06, 0, () => box(k, .02, .014, .02, { m: 'frame', b: 0 })) })
      // the bent sheet that carries the two ribbed pistol grips; the right one fires
      bent(k, [[-.625, .015], [-.545, .062], [-.462, .062], [-.462, -.082]].reverse(), .034, .122, .005, {}); for (const s of [0, 1]) { const x = s ? .112 : .044; flank(k, x, [[-.62, .012], [-.545, .056], [-.47, .056], [-.47, -.03], [-.5, .02], [-.56, .02]], .004, { b: 0 }); k.at(x, 0, -.615, () => { k.lathe([[.0, -.084], [.016, -.084], ...Array.from({ length: 9 }, (_, i) => [[.0165, -.078 + i * .0105], [.0145, -.073 + i * .0105]]).flat(), [.0155, .018], [0, .02]], { n: 12 }) }, [.12, 0, 0]); k.at(x, -.035, -.592, () => box(k, .008, .085, .008, { m: 'metal', b: 0 }), [.12, 0, 0]) }
      // the tube: thin and smooth, two bands before the breech, a thin-walled cone around its muzzle that ends level with it, clamped on with a bolt below
      k.at(0, Y, 0, () => {
        gunTube(k, [[-.36, .06], [-.305, .06], [-.3, .056], [-.27, .056], [-.265, .06], [-.25, .06], [-.245, .0515], [E - .02, .0515], [E - .001, .0505]], { bore: .046, n: 28 }); lz(k, [[.0455, E - .12], [0, E - .12]], { m: 'ink', n: 18 })
        lz(k, [[.0525, E - .215], [.057, E - .214], [.0575, E - .172], [.0585, E - .168], [.07, E - .075], [.086, E]], { n: 30, soft: false, hi: [1] }); lz(k, [[.086, E], [.083, E + .0005]], { n: 30, hi: [0] }); lz(k, [[.083, E], [.068, E - .075], [.0525, E - .14]], { n: 30, m: 'frame' }); k.at(0, -.066, E - .193, () => { box(k, .028, .02, .026, { b: .003 }); k.at(-.026, 0, 0, () => k.rod(.006, .052, { axis: 'x', m: 'metal', n: 6 })) })
        // the breech: a dark block with the long handle across its top; the hammer, the safety and the catch behind
        bar(k, [[-.072, .064], [.072, .064], [.072, -.09], [-.072, -.09]], -.462, -.345, { m: 'frame', b: .006 }); k.at(-.075, -.01, -.4, () => brick(k, .006, .12, .07, { m: 'frame' })); beam(k, [.05, .077, -.47], [-.03, .08, -.32], .03, .012, { m: 'frame', b: 0 }); beam(k, [-.028, .08, -.325], [-.075, .086, -.19], .02, .012, { m: 'frame', b: 0 }); k.at(-.078, .0865, -.18, () => k.lathe([[.014, -.008], [.014, .008], [0, .01]], { n: 10, m: 'frame' })); for (const [x, z] of [[.03, -.435], [-.012, -.355]]) k.at(x, .084, z, () => k.lathe([[.012, 0], [.012, .008], [0, .012]], { n: 8, m: 'metal' }))
        k.at(0, 0, -.462, () => { lz(k, [[0, -.024], [.016, -.024], [.02, -.01], [.026, -.008], [.026, 0]], { n: 14, m: 'metal' }); k.at(.042, .0, 0, () => lz(k, [[0, -.016], [.01, -.016], [.01, 0]], { n: 10, m: 'metal' })); k.at(.045, -.045, -.012, () => box(k, .04, .02, .03, { m: 'metal', b: 0 })); k.at(.04, .04, -.01, () => box(k, .045, .018, .022, { m: 'metal', b: 0 })) })
      })
    })))
    rig.main = { ...g, mouth: [[0, Y * M, E * M]] }
    return { tur }
  },
}
