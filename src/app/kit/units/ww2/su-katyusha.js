// The Soviet rocket lorry "Katyusha". All in metres inside real(); +X is the left side, +Z the front, y = 0 the ground.
// Drawn from photographs of museum vehicles, measured by several cameras at once, and from wartime photographs; the sizes of the lorry are those of its maker.
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { husk } from './de-kubelwagen.js'
import { M, beam, bent, box, brick, leafSpring, painted, panel, pipe, put, real, roll, seam, steeringWheel } from './rolling.js'
import { GREEN, cut, studs } from './su-guns.js'
import { T60, t60Box, t60Deck, t60Front, t60Gear, t60Guards, t60Hull, t60Lamp, t60Side, t60Spoke, t70Link } from './su-t-70.js'
import { begin, face, flank } from './uk-gun-17pdr.js'
import { pane } from './uk-command-truck.js'

export const models = {}
const PI = Math.PI, add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s), lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A half outline from the outside to the middle, and its mirror image. */
const whole = h => [...h, ...h.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])]
/** The value at t of a table of rows, each beginning with its own t. */
const row = (T, t) => { for (let i = 0; i + 1 < T.length; i++) if (t <= T[i + 1][0]) { const s = Math.max(0, (t - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[i].map((v, j) => lerp(v, T[i + 1][j], s)) } return T.at(-1) }

// ================================================================ the Studebaker US6
const AXLES = [2.4, -1.156, -2.274]
/** A turned disc along +X with N windows cut through it. T: from the rim inwards [radius, x, half the width of the window as an angle, 0 = none]. */
export function dish(k, T, N, { m = 'main', from = 0, th = .008 } = {}) {
  k.one(() => { begin(k, m); const d = PI * 2 / N, at = (a, i, o = 0) => [T[i][1] - o, Math.cos(a) * T[i][0], Math.sin(a) * T[i][0]]
    ring(N, c => { for (let i = 0; i + 1 < T.length; i++) { const h = [T[i][2] ?? 0, T[i + 1][2] ?? 0], s = [T[i + 1][0] - T[i][0], T[i + 1][1] - T[i][1]], e = s[0] > 0 ? 1 : -1, l = Math.hypot(...s) || 1; for (let j = 0; j < 3; j++) { const A = (q, u) => lerp(c + h[q], c + d - h[q], u / 3), an = [A(0, j), A(0, j + 1), A(1, j + 1), A(1, j)], P = [at(an[0], i), at(an[1], i), at(an[2], i + 1), at(an[3], i + 1)], n = an.map(a => [Math.abs(s[0]) / l, -s[1] * e / l * Math.cos(a), -s[1] * e / l * Math.sin(a)]); face(k, ...P, mean(n), n); if (h[0] || h[1]) face(k, ...P.map(p => [p[0] - th, p[1], p[2]]), [-1, 0, 0]) } } }, from) })
}
/** The American cross-country tyre: big bars that run in from both shoulders. n: how many on each side, m: sides of its round. */
export function barTire(k, r, w, { n = 18, m = 24, rim = .6 } = {}) {
  const h = w / 2, R = r * .957, t = r - R; lx(k, [[r * rim, -h * .74], [r * .72, -h * .96], [r * .88, -h * .97], [R, -h * .7], [R, h * .7], [r * .88, h * .97], [r * .72, h * .96], [r * rim, h * .74]], { m: 'rubber', n: m, soft: true })
  k.one(() => { begin(k, 'rubber'); const d = PI / n * .52; for (const s of [1, -1]) ring(n, a => { const p = (x, q, o) => [s * h * x, Math.cos(a + o * d) * q, Math.sin(a + o * d) * q], c = Math.cos(a), e = Math.sin(a), L = [[-.04, r], [.74, r * .996], [1.0, r * .9]]; for (let i = 0; i < 2; i++) { const [u, v] = [L[i], L[i + 1]], n0 = i ? [s * .75, c * .66, e * .66] : [0, c, e]; face(k, p(...u, -1), p(...u, 1), p(...v, 1), p(...v, -1), n0); for (const o of [1, -1]) face(k, p(u[0], u[1], o), p(v[0], v[1], o), p(v[0] * .97, v[1] - t, o), p(u[0], u[1] - t, o), [0, -e * o, c * o]) } }, s > 0 ? 0 : PI / n) })
}
/** The steel wheel of the US6: a disc with six windows near its rim and six big nuts; in front it bulges out, behind (rear) two stand side by side and the outer one is hollow. */
export function us6Wheel(k, r, w, { rear = false } = {}) {
  const h = w / 2, q = r * .6; barTire(k, r, w); if (rear) k.at(-.222, 0, 0, () => { barTire(k, r, w, { n: 13, m: 14 }); lx(k, [[q * 1.02, -h * .7], [q * .8, -h * .5], [0, -h * .3]].reverse(), { m: 'frame', n: 14 }) })
  lx(k, [[q * .92, h * .1], [q * .93, h * .56], [q, h * .6], [q * 1.05, h * .82], [q * .985, h * .88], [q * .92, h * .72], [q * .9, h * .1]], { m: 'main', hi: [3], n: 22 }); const O = (x, R, n, s, N = 6) => k.one(() => ring(N, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, n > 5 ? [[s, 0], [s * .9, s], [0, s * 1.3]] : [[s, 0], [0, s]], { n, m: 'main' })), PI / N))
  if (rear) {
    dish(k, [[q * .9, h * .1], [q * .84, -h * .1], [q * .835, -h * .12, .2], [q * .77, -h * .32, .31], [q * .66, -h * .56, .25], [q * .645, -h * .58], [q * .58, -h * .62], [q * .28, -h * .62]], 6); lx(k, [[0, -h * .9], [q * .95, -h * .9]], { m: 'ink', n: 14 }); O(-h * .62, q * .46, 6, .023)
    lx(k, [[q * .29, -h * .64], [q * .29, h * .1], [q * .25, h * .16], [q * .25, h * .42], [q * .2, h * .5], [0, h * .52]], { m: 'main', n: 14, hi: [1, 3] }); O(h * .13, q * .255, 5, .011, 8)
  } else {
    dish(k, [[q * .9, h * .2], [q * .88, h * .25], [q * .875, h * .26, .2], [q * .82, h * .38, .31], [q * .73, h * .55, .24], [q * .715, h * .58], [q * .63, h * .73], [q * .52, h * .8], [q * .28, h * .8]], 6); lx(k, [[0, -h * .6], [q * .95, -h * .6]], { m: 'ink', n: 14 }); O(h * .8, q * .46, 6, .023)
    lx(k, [[q * .3, h * .78], [q * .29, h * .98], [q * .22, h * 1.02], [q * .2, h * 1.36], [q * .15, h * 1.46], [0, h * 1.48]], { m: 'main', n: 14, hi: [1, 3] }); O(h * 1.0, q * .255, 5, .012, 4)
  }
}

/** The hood at z: [z, half width, height of its middle, how round its shoulders are]. */
const HOOD = [[1.85, .68, 1.688, 1], [2.05, .642, 1.655, .92], [2.4, .572, 1.598, .74], [2.8, .46, 1.505, .36], [2.95, .418, 1.462, .16], [2.99, .405, 1.448, .1]]
const hoodRow = z => { const [, w, t, r] = row(HOOD, z), y0 = 1.392; return [[w, 1.13, z], [w, y0, z], [w - .012 * r, lerp(t - .02, y0 + .1, r), z], [w - .06 * r - .008, lerp(t - .008, t - .1, r), z], [w * .78, lerp(t - .003, t - .042, r), z], [w * .48, lerp(t, t - .015, r), z], [0, t, z]] }
/** The cab at a height y: [y, back wall, front in the middle, half width, front corner, back corner, how far the front falls back to the sides]. */
const CAB = [[.66, .56, 1.64, .85, .03, .17, 0], [.7, .545, 1.645, .862, .03, .18, 0], [1.5, .545, 1.645, .862, .03, .18, 0], [1.645, .548, 1.85, .857, .1, .18, .28], [1.8, .552, 1.775, .83, .12, .18, .28], [1.93, .56, 1.705, .8, .14, .18, .28], [2.02, .575, 1.64, .765, .16, .2, .26], [2.08, .6, 1.57, .72, .18, .2, .22], [2.13, .64, 1.48, .65, .2, .2, .14], [2.17, .71, 1.37, .53, .2, .18, .06], [2.195, .8, 1.25, .38, .16, .14, 0], [2.21, .92, 1.1, .14, .04, .04, 0]]
/** Its outline there, the left half from the middle of the back to the middle of the front. */
const cabRing = y => { const [, b, f, w, rf, rb, v] = row(CAB, y), F = x => f - x * v, o = [[0, b], [w * .5, b]], fz = F(w); for (let i = 0; i <= 4; i++) { const a = i / 4 * PI / 2; o.push([w - rb + Math.sin(a) * rb, b + rb - Math.cos(a) * rb]) } for (let i = 0; i <= 4; i++) { const a = i / 4 * PI / 2, z = fz - rf + Math.sin(a) * rf, x = w - rf + Math.cos(a) * rf; o.push([x, z + (w - x) * v * Math.sin(a)]) } o.push([(w - rf) * .5, F((w - rf) * .5)], [0, f]); return o }
/** Where its side wall is at y and z. */
const cabX = (y, z) => { const R = cabRing(y); for (let i = 1; i + 1 < R.length; i++) if (R[i][1] <= z && R[i + 1][1] >= z && R[i + 1][1] > R[i][1]) return lerp(R[i][0], R[i + 1][0], (z - R[i][1]) / (R[i + 1][1] - R[i][1])); return row(CAB, y)[3] }
const cabZ = (x, y) => { const [, , f, , , , v] = row(CAB, y); return f - x * v }

/** What drives and carries: frame, axles, springs, shafts, silencer (on the right, or none). */
export function us6Frame(k, { silencer = true } = {}) {
  k.mirror(() => { beam(k, [.385, .735, 3.2], [.4, .735, 1.7], .05, .2, { m: 'main', b: .01 }); beam(k, [.4, .785, 1.7], [.4, .785, -3.02], .05, .2, { m: 'main', b: .01 }); k.at(.48, .5, 2.4, () => leafSpring(k, 1.05, { arch: .1, n: 2, w: .07 }))
    k.at(.52, .58, (AXLES[1] + AXLES[2]) / 2, () => { k.at(0, 0, 0, () => leafSpring(k, 1.05, { arch: -.1, n: 2, w: .08 })); k.at(-.02, .03, 0, () => box(k, .12, .16, .2, { m: 'frame', b: .02 })) }) })
  for (const z of [2.75, 1.5, .2, -1.0, -2.4]) k.at(0, .78, z, () => box(k, .76, .14, .07, { m: 'frame', b: 0 })); for (const z of AXLES) { k.at(0, .467, z, () => { lx(k, [[0, -.74], [.055, -.74], [.055, .74], [0, .74]], { m: 'frame', n: 9 }); k.at(.12, 0, 0, () => lz(k, [[0, -.17], [.09, -.15], [.15, -.05], [.15, .05], [.09, .15], [.05, .22], [0, .22]], { m: 'frame', n: 11, soft: true })) }) }
  k.at(.12, .5, 0, () => lz(k, [[0, -2.2], [.035, -2.2], [.035, .5], [0, .5]], { m: 'frame', n: 8 })); k.at(.12, .5, 1.5, () => lz(k, [[0, -.7], [.035, -.7], [.035, .8], [0, .8]], { m: 'frame', n: 8 })); k.at(.08, .55, .62, () => box(k, .36, .3, .34, { m: 'frame', b: .05 })); k.at(0, .8, 2.3, () => box(k, .46, .5, 1.0, { m: 'frame', b: .05 }))
  if (silencer) k.at(-.7, .5, 0, () => { lz(k, [[0, -.13], [.1, -.12], [.11, -.1], [.11, .56], [.1, .58], [0, .59]], { m: 'frame', n: 16, hi: [1, 3] }); pipe(k, [[.02, .02, .58], [.1, .02, .9], [.3, .08, 1.2]], .028, 'frame', 7); pipe(k, [[0, 0, -.12], [0, .0, -.3], [-.12, -.02, -.42], [-.26, -.03, -.46]], .026, 'frame', 7) })
  // the cross box behind with its two bumpers and the hook
  k.at(0, .858, -2.9, () => box(k, 1.0, .195, .36, { b: .008 })); k.mirror(() => k.at(.36, .858, -3.1, () => box(k, .2, .2, .06, { b: .02 }))); k.at(0, .9, -3.09, () => { box(k, .1, .09, .06, { m: 'frame', b: .01 }); pipe(k, [[0, .02, -.03], [0, .0, -.1], [0, -.06, -.11], [0, -.08, -.06]], .02, 'frame', 7); k.at(0, .05, -.05, () => box(k, .035, .05, .09, { m: 'frame', b: .008 })) }); for (const s of [1, -1]) k.at(s * .22, .7, -3.0, () => box(k, .04, .14, .04, { m: 'frame', b: 0 }))
}
/** The mudguard as a bent sheet with a lip outside. L: its line [z, y] from front to back. */
const guard = (k, L, x0, x1, lip = .05) => { const C = [[x0, 0], [x1 - .035, 0], [x1 - .008, -.01], [x1, -.026], [x1, -lip]]; husk(k, L.map(([z, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; return C.map(([x, h]) => [x, y + ny * h, z + nz * h]) }), { mid: [(x0 + x1) / 2, .3, mean(L)[0]], th: .012, crease: .85 }) }

/** Bumper, grille, lamps, hood, mudguards: all in front of the cab. */
export function us6Front(k) {
  bent(k, [[3.14, .822], [3.2, .826], [3.22, .812], [3.22, .655], [3.2, .642], [3.14, .646]], -.93, .93, .012, { hi: [1] }); k.mirror(s => {
    k.at(.385, .843, 3.07, () => box(k, .1, .022, .2, { b: .004 })); pipe(k, [[.385, .858, 2.98], [.385, .872, 3.08], [.385, .885, 3.16], [.385, .922, 3.19], [.385, .958, 3.16], [.385, .962, 3.11], [.385, .942, 3.09]], .021, 'main', 8); for (const z of [3.0, 3.1]) k.at(.415, .86, z, () => k.lathe([[.016, 0], [.014, .014], [0, .016]], { n: 6, m: 'main' })); for (const z of [2.75, 2.95, 3.12]) for (const y of [.69, .78]) k.at(.413, y, z, () => lx(k, [[.011, 0], [0, .009]], { n: 5, m: 'main' }))
    // the net of flat bars that guards the lamp
    const R = (x, y) => [x, y, 2.95 - Math.max(0, x - .45) * .08], Q = [[.405, 1.43], [.6, 1.432], [.72, 1.42], [.83, 1.375], [.92, 1.3], [.975, 1.215], [.985, 1.175], [.96, 1.155], [.85, 1.15], [.6, 1.15], [.405, 1.15]].map(p => R(...p)); for (let i = 0; i + 1 < Q.length; i++) { const [a, b] = [Q[i], Q[i + 1]]; beam(k, a, b, i < 5 ? .014 : .01, i < 5 ? .034 : .014, { b: 0, up: [0, 0, 1] }) }
    const topAt = x => row([[.405, 1.43], [.6, 1.432], [.72, 1.42], [.83, 1.375], [.92, 1.3], [.975, 1.215]], x)[1], right = y => row([[1.15, .96], [1.215, .97], [1.3, .92], [1.375, .83], [1.42, .72]], y)[1]; k.one(() => { for (const x of [.5, .59, .68, .77, .86]) beam(k, R(x, 1.15), R(x, topAt(x)), .008, .008, { b: 0 }); for (const y of [1.225, 1.3, 1.37]) beam(k, R(.405, y), R(right(y), y), .008, .008, { b: 0 }) })
    // the lamp, a bowl on a foot, and what stands beside it
    k.at(.665, 1.3, 2.79, () => { lz(k, [[0, -.155], [.035, -.145], [.07, -.11], [.095, -.05], [.103, .02], [.103, .055]], { m: 'main', n: 20, soft: true }); lz(k, [[.103, .05], [.109, .055], [.109, .07], [.096, .078]], { m: 'metal', n: 22, hi: [1] }); lz(k, [[.097, .074], [.05, .088], [0, .092]], { m: 'glass', n: 20, soft: true }) }); k.at(.665, 1.17, 2.77, () => k.lathe([[.045, -.02], [.035, .01], [.024, .03], [.024, .07]], { n: 10, m: 'main' }))
    k.at(.87, 1.205, 2.9, () => { lz(k, [[0, -.03], [.026, -.02], [.028, .02]], { m: 'main', n: 10 }); lz(k, [[.026, .02], [0, .026]], { m: 'glass', n: 10 }); k.at(0, -.035, -.005, () => box(k, .016, .05, .016, { b: 0 })) })
    // the mudguard: flat, then straight down behind the wheel
    guard(k, [[2.935, 1.128], [2.2, 1.146], [1.9, 1.155], [1.8, 1.15], [1.735, 1.12], [1.695, 1.06], [1.68, .98], [1.668, .8], [1.66, .575]], .42, 1.09); k.at(.74, 1.105, 2.94, () => box(k, .69, .05, .012, { b: 0 })); panel(k, [[.4, 1.08, 2.93], [.72, 1.08, 2.93], [.4, .9, 2.93]], { out: [0, 0, 1], th: .01 })
    // the wall of the engine room above the frame
    panel(k, [[.43, 1.14, 2.9], [.43, 1.14, 1.68], [.43, .83, 1.68], [.43, .83, 2.9]], { out: [1, 0, 0], th: .012 }); for (const z of [2.45, 2.0]) seam(k, [.43, 1.12, z], [.43, .89, z], [1, 0, 0], .012); beam(k, [.45, .9, 1.95], [.84, 1.13, 1.78], .05, .012, { b: 0 })
  })
  k.at(.9, 1.235, 2.8, () => { lz(k, [[0, -.06], [.03, -.05], [.046, -.01], [.046, .03]], { m: 'main', n: 14, soft: true }); lz(k, [[.046, .03], [.04, .034], [0, .034]], { m: 'frame', n: 14 }); k.at(0, .025, .055, () => box(k, .085, .008, .06, { b: 0 })); k.at(0, .0, .036, () => brick(k, .05, .012, .006, { m: 'glass' })); k.at(0, -.06, -.01, () => box(k, .022, .05, .022, { b: 0 })) })
  // the grille: twelve upright bars before a dark cooler
  panel(k, [[-.4, 1.44, 2.9], [.4, 1.44, 2.9], [.4, .84, 2.9], [-.4, .84, 2.9]], { out: [0, 0, 1], th: .02, m: 'ink' }); k.mirror(() => { k.at(.404, 1.14, 2.91, () => box(k, .03, .6, .09, { b: .004 })); k.at(.445, 1.14, 2.9, () => box(k, .07, .6, .014, { b: 0 })); for (const y of [.88, 1.13, 1.38]) k.at(.45, y, 2.907, () => lz(k, [[.012, 0], [0, .01]], { n: 5, m: 'main' })) }); k.one(() => { for (let i = 0; i < 12; i++) k.at((i - 5.5) * .064, 1.14, 2.942, () => brick(k, .014, .6, .03)); for (const y of [.845, 1.436]) k.at(0, y, 2.94, () => brick(k, .8, .014, .034)) }); k.one(() => { for (let i = 0; i < 24; i++) k.at((i - 11.5) * .032 + .008, 1.14, 2.903, () => brick(k, .006, .58, .006, { m: 'frame' })) });
  // the hood: narrow and low in front, wide and round at the cab
  husk(k, [[2.997, .012, .985], [2.99, 0, 1], [2.95, 0, 1], [2.8, 0, 1], [2.6, 0, 1], [2.4, 0, 1], [2.2, 0, 1], [2.05, 0, 1], [1.85, 0, 1]].map(([z, d, s]) => whole(hoodRow(Math.min(z, 2.99)).map(([x, y]) => [x * s, y - d, z]))), { mid: [0, 1.0], crease: .8 }); panel(k, whole(hoodRow(2.99).slice(1)).map(([x, y]) => [x * .985, y - .012, 2.995]), { out: [0, 0, 1], th: .01 })
  k.mirror(() => { for (const [a, b] of [[2.975, 2.8], [2.8, 2.4], [2.4, 2.05], [2.05, 1.86]]) seam(k, [row(HOOD, a)[1] + .001, 1.392, a], [row(HOOD, b)[1] + .001, 1.392, b], [1, 0, .16], .013) })
  // the joint with the cowl, all round, and the cowl that widens to the doors
  const J = hoodRow(1.85); k.mirror(() => { for (let i = 0; i + 1 < J.length; i++) seam(k, add(J[i], [0, .001, -.006]), add(J[i + 1], [0, .001, -.006]), i < 2 ? [1, 0, 0] : unit([J[i][1] - J[i + 1][1], J[i][0] - J[i + 1][0], 0].map(Math.abs)), .012) })
  const C = [[.862, 1.0], [.862, 1.392], [.86, 1.5], [.852, 1.585], [.8, 1.65], [.5, 1.69], [0, 1.705]]; husk(k, [0, .25, .6, 1].map(t => whole(J.map(([x, y], i) => [lerp(x, C[i][0], t * t * (3 - 2 * t)), lerp(y, C[i][1], t), lerp(1.85, 1.62, t)]))), { mid: [0, 1.0], crease: .8 }); k.mirror(() => seam(k, [.69, 1.392, 1.843], [.84, 1.392, 1.68], [.5, 0, .5], .012))
}

/** The cab: a door on each side, the screen in two panes, round shoulders. Returns the number of its skin, for marks on the doors. */
export function us6Cab(k) {
  const Y = [.66, .7, 1.1, 1.5, 1.645, 1.8, 1.93, 2.02, 2.08, 2.13, 2.17, 2.195, 2.21]; husk(k, Y.map(y => { const h = cabRing(y); return [...h, ...h.slice(1, -1).reverse().map(([x, z]) => [-x, z]), h[0]].map(([x, z]) => [x, y, z]) }), { mid: [0, 1.4, 1.1], crease: .7 }); const skin = k.piece; k.at(0, 2.2095, 1.01, () => k.plate([[-.14, -.07], [.14, -.07], [.14, .07], [-.14, .07]], .004, { b: 0 }))
  const S = (z, y, o = .001) => [cabX(y, z) + o, y, z], W = (x, y, o = .002) => [x, y, cabZ(x, y) + o]
  k.mirror(s => {
    // the door: its joint, its hinges, its handle, the window with an upright bar
    const D = [[1.625, .828], [1.625, 1.3], [1.622, 1.55], [1.595, 1.64], [1.49, 1.78], [1.385, 1.915], [1.3, 2.0], [1.17, 2.034], [.9, 2.032], [.82, 2.0], [.782, 1.93], [.767, 1.75], [.757, 1.3], [.757, .828], [1.625, .828]]; for (let i = 0; i + 1 < D.length; i++) { const [a, b] = [S(...D[i]), S(...D[i + 1])]; seam(k, a, b, D[i][1] < 1.6 && D[i + 1][1] < 1.6 ? [1, 0, 0] : [1, .24, D[i][0] > 1.35 ? .25 : 0], .013) }
    const n = [1, .22, .02]; pane(k, [[1.49, 1.645], [1.35, 1.835], [1.262, 1.945], [1.225, 1.966], [.87, 1.972], [.85, 1.95], [.846, 1.66], [.86, 1.642]].map(([z, y]) => S(z, y, -.001)), n, .02); beam(k, S(1.21, 1.65, .014), S(1.2, 1.955, .014), .018, .01, { m: 'frame', b: 0 }); const L = [[.76, 1.61], [1.6, 1.61]]; beam(k, S(...L[0], -.002), S(...L[1], -.002), .014, .016, { b: 0 })
    k.at(.876, 1.505, .86, () => { box(k, .02, .03, .05, { b: .004 }); beam(k, [.018, .0, .02], [.03, -.005, -.12], .012, .024, { b: .003 }) }); k.one(() => { for (const y of [.95, 1.42]) k.at(.87, y, 1.63, () => box(k, .03, .09, .05, { b: .006 })) }); seam(k, [.863, .705, 1.6], [.863, .705, .74], [1, 0, 0], .01)
    // the mirror on its long arm
    pipe(k, [[.87, 1.46, 1.625], [.93, 1.58, 1.6], [1.02, 1.78, 1.53], [1.05, 1.84, 1.5]], .009, 'main', 5); k.at(1.05, 1.845, 1.49, () => { lz(k, [[.08, -.004], [.077, .008], [.05, .028], [0, .035]], { m: 'main', n: 18, soft: true }); lz(k, [[0, -.006], [.076, -.006]], { m: 'glass', n: 18 }) }, [0, -.25, 0])
    // the pane of the screen, its wiper, the running board
    pane(k, [[.022, 1.712], [.655, 1.7], [.682, 1.73], [.625, 1.96], [.595, 1.985], [.022, 2.008]].map(([x, y]) => W(x, y, 0)), [.28, .56, 1], .024); beam(k, W(.35, 2.035, .035), W(.13 + (s < 0 ? .28 : 0), 1.8, .032), .012, .014, { m: 'metal', b: 0 }); k.at(...W(.35, 2.035, .022), () => box(k, .035, .035, .05, { b: .006 }))
    k.at(.8, .628, 1.1, () => { box(k, .4, .032, 1.08, { b: .005 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(-.12 + i * .05, .018, 0, () => brick(k, .016, .006, 1.0, { m: 'frame', low: false })) }) }); for (const z of [.75, 1.45]) beam(k, [.4, .7, z], [.95, .6, z], .04, .04, { m: 'frame', b: 0 })
  })
  beam(k, W(0, 1.7, .012), W(0, 2.02, .012), .03, .012, { b: 0 }); k.at(.34, 1.6, 1.42, () => steeringWheel(k, .2, { tilt: .75, column: .4, m: 'frame' })); return skin
}

// Made for the launcher: a band round the roof with two armoured screens for the panes, folded up on it, and the sheets behind the cab that keep off the fire of the rockets. full: only what is behind, with a wall that goes from side to side and down to the frame.
function screens(k, full = false) {
  if (!full) k.mirror(s => {
    cut(k, [[.72, 2.075], [.76, 2.14], [.84, 2.2], [.97, 2.226], [1.15, 2.205], [1.4, 2.16], [1.4, 2.07], [1.1, 2.14], [.9, 2.12]].map(([z, y]) => [.63, y, z]), [], { out: [1, 0, 0], th: .012 }); panel(k, [[.0, 2.07, 1.56], [.63, 2.07, 1.4], [.63, 2.165, 1.4], [.0, 2.175, 1.56]], { out: [.2, 0, 1], th: .012 })
    // the screen: a plate as wide as its pane, hinged in front, with a slit to look through
    const up = s > 0 ? .13 : .075, at = (x, t) => [x, lerp(2.185, 2.2 + up, t), lerp(1.6 - x * .24, 1.02 - x * .05, t)], n = [0, 1, .2]; cut(k, [at(.012, 0), at(.63, 0), at(.6, .8), at(.52, 1), at(.03, 1)], [], { out: n, th: .012, hi: [0] }); k.one(() => { for (const x of [.12, .5]) k.at(...at(x, .02), () => lx(k, [[0, -.045], [.013, -.045], [.013, .045], [0, .045]], { m: 'main', n: 7 })) }); beam(k, add(at(.2, .62), [0, .008, 0]), add(at(.44, .62), [0, .008, 0]), .05, .01, { b: 0 }); beam(k, [.3, 2.19, 1.06], add(at(.3, .92), [0, -.01, 0]), .016, .016, { m: 'frame', b: 0 })
  })
  // behind: a roof sheet, a wall on the left, narrow cheeks
  panel(k, [[-.72, 2.09, .7], [.72, 2.09, .7], [.72, 2.035, .385], [-.72, 2.035, .385]], { out: [0, 1, 0], th: .01 }); k.mirror(s => { panel(k, [[.72, 2.09, .7], [.72, 2.035, .385], [.895, 1.9, .385], [.895, 1.9, .6]], { out: [.6, .8, 0], th: .01 }); if (s > 0 || full) panel(k, [[.895, 1.9, .6], [.895, 1.9, .385], [.895, 1.27, .385], [.895, 1.185, .57]], { out: [1, 0, 0], th: .01, hi: [3] }); else panel(k, [[.895, 1.9, .6], [.895, 1.9, .5], [.895, 1.24, .53], [.895, 1.185, .57]], { out: [1, 0, 0], th: .01 }) })
  if (full) { const P = [[.895, 1.9], [.72, 2.035], [-.72, 2.035], [-.895, 1.9], [-.895, 1.27], [-.85, 1.2], [-.85, .7], [.85, .7], [.85, 1.2], [.895, 1.27]]; cut(k, P.map(([x, y]) => [x, y, .383]), [.5, -.5].map(x => [[x - .017, 1.6], [x + .017, 1.6], [x + .017, 1.75], [x - .017, 1.75]].map(([u, v]) => [u, v, .383])), { out: [0, 0, -1], th: .01 }); return }
  panel(k, [[.895, 1.27, .383], [.895, 1.9, .383], [.72, 2.035, .383], [.0, 2.035, .383], [.0, 1.27, .383]], { out: [0, 0, -1], th: .01 }); studs(k, [.88, 1.32, .374], [.88, 1.85, .374], 6, [0, 0, -1], .01); studs(k, [.05, 1.32, .374], [.05, 1.98, .374], 7, [0, 0, -1], .01)
}
/** Behind the cab: the spare wheel, the layer's platform, the box on the left, mudguards, the frame that turns. */
function middle(k) {
  k.at(-.5, 1.53, .45, () => k.at(0, 0, 0, () => us6Wheel(k, .467, .19), [0, PI / 2, 0])); beam(k, [-.5, 1.05, .45], [-.5, .9, .45], .2, .06); beam(k, [-.5, 1.53, .55], [-.5, .95, .55], .08, .04, { m: 'frame' })
  // the platform with its hoops, its back rest and the box under it
  k.at(.5, 1.205, .24, () => box(k, .82, .025, .4, { b: .004 })); for (const z of [.43, .05]) { beam(k, [.9, 1.195, z], [.62, .92, z], .035, .035, { b: 0 }); beam(k, [.1, 1.19, z], [.9, 1.19, z], .03, .04, { b: 0 }); beam(k, [.62, .92, z], [.14, .92, z], .035, .035, { b: 0 }) } k.at(.36, 1.06, .24, () => { box(k, .46, .25, .32, { b: .006 }); for (const e of [1, -1]) k.at(0, 0, 0, () => beam(k, [-.2, -.1, -.164], [.2, .1, -.164], .014, .012, { b: 0 }), [0, 0, 0], [e, 1, 1]) })
  const H = (a, b, h) => pipe(k, [a, add(a, [0, h * .75, 0]), add(add(a, [0, h, 0]), sub(b, a), .12), add(add(b, [0, h, 0]), sub(a, b), .12), add(b, [0, h * .75, 0]), b], .012, 'main', 6); H([.14, 1.215, .4], [.88, 1.215, .4], .33); H([.88, 1.215, .37], [.88, 1.215, .08], .22); H([.14, 1.215, .37], [.14, 1.215, .08], .22); k.at(.51, 1.49, .4, () => box(k, .74, .13, .035, { b: .008 }))
  k.at(.73, .79, .03, () => { box(k, .44, .43, 1.12, { b: .008 }); k.at(0, .222, 0, () => box(k, .46, .02, 1.14, { b: .004 })); for (const z of [-.42, .3]) { k.at(.222, .03, z, () => box(k, .012, .1, .035, { b: 0 })); k.at(.23, .0, z, () => pipe(k, [[0, .03, -.03], [.015, -.02, -.03], [.015, -.02, .03], [0, .03, .03]], .006, 'metal', 5)) } })
  // mudguards over the bogie, tail lamps
  k.mirror(() => { guard(k, [[-2.87, .56], [-2.76, .76], [-2.66, .935], [-2.57, 1.04], [-2.46, 1.115], [-2.3, 1.155], [-2.1, 1.163], [-1.7, 1.155], [-1.2, 1.145], [-1.05, 1.12], [-.93, 1.06], [-.81, .94], [-.72, .78], [-.63, .54]].reverse(), .5, 1.1, .075); beam(k, [.42, .94, -1.6], [.9, 1.13, -1.6], .05, .04, { m: 'frame', b: 0 }); beam(k, [.44, .745, -2.785], [1.06, .745, -2.785], .014, .034, { b: 0 }) }); k.mirror(s => put(k, [.62, .9, -2.695], [0, .45, -.9], () => { k.lathe([[.045, 0], [.045, .03], [.04, .035]], { n: 14, m: 'main' }); k.lathe([[.04, .034], [0, .036]], { n: 14, m: 'frame' }) }))
  underframe(k)
}
/** The lower frame on the lorry with the ring that the launcher turns on. */
function underframe(k) {
  k.mirror(() => { beam(k, [.4, .965, -.2], [.4, .965, -2.95], .1, .125); for (const z of [-.5, -1.4, -2.6]) k.at(.462, .92, z, () => box(k, .02, .2, .07, { b: 0 })) }); for (const z of [-.24, -1.3, -2.5]) k.at(0, .965, z, () => box(k, .76, .11, .09, { b: 0 })); k.at(0, 1.03, -1.3, () => k.lathe([[.4, 0], [.4, .05], [.36, .06], [.3, .06]], { n: 26, m: 'metal' }))
  studs(k, [-.3, .955, -3.0 + .044], [.3, .955, -2.956], 5, [0, 0, -1], .012)
}

// ================================================================ the launcher
const PIVOT = [1.47, -2.29], NUT = [.15, 1.51, -.6]
/** The frame that turns on the lorry: two beams, the brackets of the pivot, the foot of the lifting screw, two cranks for the layer. */
function traverse(k, lift) {
  k.mirror(() => {
    beam(k, [.42, 1.17, -.22], [.42, 1.17, -2.44], .06, .13); k.at(.42, 1.243, -1.33, () => box(k, .13, .014, 2.24, { b: 0 })); cut(k, [[-2.44, 1.1], [-2.0, 1.1], [-1.9, 1.24], [-2.06, 1.28], [-2.13, 1.43], [-2.2, 1.53], [-2.38, 1.53], [-2.43, 1.43]].map(([z, y]) => [.5, y, z]), [[-2.33, 1.34], [-2.15, 1.36]].map(([z, y]) => Array.from({ length: 8 }, (_, i) => [.5, y + Math.cos(i * PI / 4) * .035, z + Math.sin(i * PI / 4) * .035])), { out: [1, 0, 0], th: .02 })
    panel(k, [[.49, 1.25, -2.4], [.49, 1.45, -2.4], [.25, 1.25, -2.4]], { out: [0, 0, -1], th: .012 }); panel(k, [[.44, 1.25, -2.05], [.44, 1.25, -1.55], [.44, 1.4, -2.08]], { out: [1, 0, 0], th: .012 })
  })
  k.at(0, 1.14, -.3, () => box(k, 1.04, .18, .18, { b: .01 })); k.at(0, 1.17, -2.42, () => box(k, .84, .15, .04, { b: .006 })); k.at(0, 1.17, -2.448, () => box(k, .3, .07, .014, { b: .002 })); k.at(0, 1.17, -1.7, () => box(k, .82, .12, .08, { b: 0 })); k.at(0, 1.245, -.62, () => box(k, .84, .016, .5, { b: 0 })); k.at(0, 1.2, -2.2, () => box(k, .84, .016, .5, { b: 0 })); k.at(0, 1.21, -1.3, () => k.lathe([[.17, -.02], [.17, .05], [.13, .08], [0, .085]], { n: 18, m: 'main', hi: [1] }))
  // the screw: a round case on the frame, the thread out of it
  k.at(NUT[0], 1.25, NUT[2], () => { k.lathe([[.135, 0], [.135, .13], [.125, .14], [.05, .145], [.05, .16], [0, .16]], { n: 20, m: 'main', hi: [1] }); k.lathe([[.034, .15], [.034, lift - 1.25]], { n: 12, m: 'metal' }); k.one(() => { for (let y = .185; y < lift - 1.27; y += .034) k.at(0, y, 0, () => k.lathe([[.034, -.01], [.043, 0], [.034, .01]], { n: 8, m: 'metal' })) }) })
  k.at(.56, 1.3, -.93, () => { box(k, .06, .24, .2, { b: .012 }) }); k.at(-.56, 1.24, -.92, () => box(k, .03, .24, .16, { b: .008 }))
  // the cranks: for the height in front, for the side behind it
  const crank = (y, z, x0, x1, a) => { k.at(0, y, z, () => { lx(k, [[0, x0], [.016, x0], [.016, x1], [0, x1]], { m: 'panel', n: 8 }); lx(k, [[0, x1 - .03], [.026, x1 - .03], [.026, x1], [0, x1]], { m: 'panel', n: 10 }); const e = [x1 - .015, Math.cos(a) * .2, Math.sin(a) * .2]; beam(k, [x1 - .015, 0, 0], e, .018, .032, { m: 'panel', b: .003 }); k.at(...e, () => lx(k, [[0, -.01], [.014, -.01], [.018, .04], [.018, .1], [.012, .115], [0, .115]], { m: 'panel', n: 9 })) }) }
  crank(1.12, -.55, .4, .98, 2.2); crank(1.3, -.98, .45, .86, 2.75); k.at(.5, 1.12, -.55, () => { lx(k, [[0, -.12], [.075, -.12], [.085, -.1], [.085, .02], [.05, .04], [0, .04]], { m: 'panel', n: 16, hi: [3] }) })
}
/** The slope of the rails in the travelling position, their upper front end [y, z], the height of their middle line at z, where they stand from side to side, how long they are. */
const SLOPE = .1011, FRONT = [2.746, 1.51], rail = z => FRONT[0] + (z - FRONT[1]) * Math.tan(SLOPE) - .1, RAILS = [.15, .4, .725, .975], LONG = 5.036
/** One rail: a web with round holes between two flanges with the guides of the rockets, closed and ribbed at its rear end. */
function beam13(k) {
  const y0 = -.187, y1 = -.013, c = (y0 + y1) / 2, P = .1445, N = 31, R = .053, z0 = -.012
  k.one(() => {
    begin(k, 'main'); const tri = (a, b, d) => { for (const s of [1, -1]) { const [p, q, r] = [a, b, d].map(([z, y]) => [s * .001, y, z]), n = [s, 0, 0]; if (dot(cross(sub(q, p), sub(r, p)), n) < 0) k.tri(p, r, q, n); else k.tri(p, q, r, n) } }
    for (let i = 0; i < N; i++) { const zc = z0 - P * (i + .5), a = zc + P / 2, b = zc - P / 2, O = Array.from({ length: 8 }, (_, j) => { const t = (j + .5) * PI / 4; return [zc + Math.cos(t) * R, c + Math.sin(t) * R] }), K = [[a, y1], [b, y1], [b, y0], [a, y0]]; for (let q = 0; q < 4; q++) { const [u, v, w, C, D] = [O[q * 2], O[q * 2 + 1], O[(q * 2 + 2) % 8], K[q], K[(q + 1) % 4]]; tri(C, u, v); tri(C, v, D); tri(D, v, w) } }
    const e = z0 - P * N; tri([e, y1], [-LONG, y1], [-LONG, y0]); tri([e, y1], [-LONG, y0], [e, y0])
  })
  for (const [y, s] of [[-.007, 1], [-.193, -1]]) { k.at(0, y, -LONG / 2, () => { brick(k, .092, .014, LONG); k.at(0, s * .013, 0, () => brick(k, .04, .012, LONG, { m: 'metal' })) }) }
  k.one(() => { for (let i = 0; i < 4; i++) k.at(0, c, -LONG + .02 + i * .1, () => brick(k, .07, .172, .012)) }); k.at(.0, c, -LONG + .55, () => box(k, .1, .13, .1, { m: 'panel', b: .012 }))
}
/** The rocket M-13, its tail at 0, along +Z: a body with a pointed head, a narrow tail and four fins. */
export function m13(k) {
  lz(k, [[0, .03], [.046, .0], [.05, .2], [.066, .35], [.066, 1.0], [.05, 1.21], [.032, 1.31]], { m: 'panel', n: 10, soft: true }); lz(k, [[.032, 1.31], [.018, 1.385], [.0, 1.4]], { m: 'metal', n: 8 }); for (const z of [.44, .92]) lz(k, [[.0675, z - .006], [.0675, z + .006]], { m: 'ink', n: 11 })
  k.one(() => { begin(k, 'panel'); ring(4, a => { const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], p = (r, z, t) => [u[0] * r + v[0] * t, u[1] * r + v[1] * t, z], F = [[.045, .19], [.15, .13], [.15, -.03], [.046, .0]]; for (const t of [.003, -.003]) face(k, ...F.map(([r, z]) => p(r, z, t)), [v[0] * t, v[1] * t, 0]); face(k, p(...F[1], .003), p(...F[2], .003), p(...F[2], -.003), p(...F[1], -.003), [...u, 0]); face(k, p(...F[2], .003), p(...F[3], .003), p(...F[3], -.003), p(...F[2], -.003), [0, 0, -1]) }, PI / 4) })
}
/** The rack in its travelling position: the truss of tubes on the pivot, the nut of the screw, the eight rails. */
function rack(k, up) {
  const T = (a, b, r = .03, m = 'main') => pipe(k, [a, b], r, m, 8), X = .6, G = (P, x, out = 1) => panel(k, P.map(([z, y]) => [x, y, z]), { out: [out, 0, 0], th: .014 })
  k.mirror(s => {
    const p = (y, z, x = X) => [x, y, z]
    T(p(1.47, -2.29), p(1.45, -.9), .034); T(p(1.54, -2.34), p(2.13, -2.94)); T(p(1.54, -2.17), p(2.21, -1.39)); T(p(1.5, -.93), p(2.2, -1.085)); T(p(1.49, -.84), p(2.38, .0)); T(p(rail(-3.02) - .135, -3.02), p(rail(.732) - .135, .732), .026)
    // gusset plates below and under the rails
    G([[-2.69, 1.73], [-2.6, 1.72], [-2.36, 1.53], [-2.24, 1.53], [-2.23, 1.69], [-2.02, 1.655], [-1.97, 1.42], [-2.2, 1.4], [-2.36, 1.42], [-2.46, 1.53]], X + .028); G([[-1.12, 1.42], [-.8, 1.4], [-.64, 1.52], [-.66, 1.62], [-1.02, 1.64], [-1.13, 1.54]], X + .028)
    G([[-1.62, 2.21], [-1.56, 2.09], [-1.4, 2.03], [-1.12, 2.02], [-.98, 2.1], [-.9, 2.27]], X + .01); G([[-3.1, 2.06], [-3.02, 1.98], [-2.86, 1.98], [-2.7, 2.12]], X + .01); G([[-.32, 2.33], [-.16, 2.2], [.02, 2.27], [.3, 2.4]], X + .01)
    // the V in each slanting plane: from the middle below to the outside above
    T([.05, 1.62, -2.42], p(2.03, -2.84), .024); T([.05, 1.62, -2.08], p(2.1, -1.52), .024); T([.3, 1.56, -.76], [.22, 2.08, -.28], .022)
    k.at(X, PIVOT[0], PIVOT[1], () => { lx(k, [[.0, -.03], [.1, -.03], [.1, .045], [.05, .05], [.05, .09], [.04, .1], [0, .1]], { m: 'main', n: 20, hi: [2, 5] }); k.one(() => ring(6, a => k.at(.045, Math.cos(a) * .076, Math.sin(a) * .076, () => lx(k, [[.013, 0], [.011, .012], [0, .013]], { n: 6, m: 'main' })))) }); k.at(X, 1.45, -.9, () => lx(k, [[0, -.02], [.042, -.02], [.042, .05], [.024, .055], [.024, .075], [0, .076]], { m: 'main', n: 14, hi: [2] }))
    k.at(X, rail(.732), .732, () => { k.at(0, -.09, -.02, () => box(k, .07, .13, .1, { b: .015 })) }); pipe(k, [[.5, rail(.05) + .1, .1], [.5, rail(.05) + .17, .05], [.5, rail(0) + .21, -.04], [.5, rail(-.1) + .22, -.16], [.5, rail(-.25) + .21, -.28], [.5, rail(-.3) + .16, -.36], [.5, rail(-.4) + .09, -.4]], .024, 'main', 7)
  })
  // cross tubes
  T([-X, 1.47, -2.29], [X, 1.47, -2.29], .045); for (const [y, z, r] of [[1.635, -2.44, .028], [1.635, -2.07, .028], [2.045, -2.86, .026], [2.12, -1.5, .026], [2.1, -.27, .026], [1.45, -.9, .034]]) T([-X, y, z], [X, y, z], r); k.at(0, 1.63, -2.25, () => box(k, .22, .03, .36, { b: .004 })); k.at(0, 1.5, -.76, () => { box(k, 1.2, .1, .03, { b: .004 }); k.at(0, -.05, -.03, () => box(k, 1.2, .016, .08, { b: 0 })) })
  k.one(() => { for (const z of [-3.02, -1.196, .732]) { const y = rail(z), W = 1.055, prof = [[0, -W], [.05, -W], [.056, -W + .012], [.056, -W + .05], [.036, -W + .052]]; for (const x of [...RAILS.map(v => -v).reverse(), ...RAILS]) prof.push([.036, x - .05], [.05, x - .048], [.05, x + .048], [.036, x + .05]); prof.push([.036, W - .052], [.056, W - .05], [.056, W - .012], [.05, W], [0, W]); k.at(0, y, z, () => lx(k, prof.filter((q, i) => !i || q[1] >= prof[i - 1][1] - 1e-9), { m: 'main', n: 8 })) } })
  // the nut of the screw between two cheeks; its tube stays upright when the rack goes up
  for (const e of [1, -1]) flank(k, NUT[0] + e * .085, [[-.76, 1.46], [-.76, 1.74], [-.68, 1.74], [-.555, 1.54], [-.555, 1.47], [-.62, 1.45]], .02, { b: .003 }); k.at(NUT[0], NUT[1], NUT[2], () => { lx(k, [[0, -.12], [.034, -.12], [.034, .12], [0, .12]], { m: 'main', n: 14 }); k.at(0, 0, 0, () => { box(k, .12, .13, .12, { b: .015 }); k.lathe([[.05, .06], [.05, .84], [.04, .85], [0, .85]], { n: 16, m: 'main', hi: [1] }) }, [up, 0, 0]) })
  // the bar of the sight on the left end of the pivot
  k.at(.7, PIVOT[0], PIVOT[1], () => { box(k, .1, .09, .11, { b: .012 }); k.at(0, -.03, -.03, () => lx(k, [[0, 0], [.018, 0], [.018, .3], [.027, .305], [.027, .37], [0, .372]], { m: 'main', n: 9, hi: [3] })); pipe(k, [[.04, .02, 0], [.12, .16, .02], [.14, .2, .02]], .02, 'main', 7); k.at(.15, .25, .02, () => { k.lathe([[.0, -.06], [.03, -.055], [.036, .0], [.028, .07], [.034, .075], [.034, .12], [0, .125]], { m: 'panel', n: 12, hi: [4] }); k.at(0, .09, -.03, () => lz(k, [[0, -.05], [.02, -.05], [.02, .05], [0, .05]], { m: 'panel', n: 10 })) }) })
}
/** Runs fn in the frame of the rails: 0 = their upper front end, they run back along -Z. */
const pack = (k, fn) => k.at(0, FRONT[0], FRONT[1], fn, [-SLOPE, 0, 0])

// BM-13N, the unified launcher of 1943, on the American lorry Studebaker US6 6x6 with the long wheelbase, as it drove from 1943 to 1945: a long hood that rises to a round cab with a screen in two panes, an upright grille with nets before the lamps, flat mudguards, twin tyres behind; on the roof two armoured screens, folded up; behind the cab a truss of tubes that carries eight rails full of round holes, with sixteen rockets on and under their rear ends. Raised a little to fire.
models['su-bm-13'] = {
  family: 'su-katyusha', real: true, paint: GREEN,
  build(rig) {
    const up = .14, turn = (y, z) => { const [a, b] = [y - PIVOT[0], z - PIVOT[1]]; return [PIVOT[0] + a * Math.cos(up) + b * Math.sin(up), PIVOT[1] + b * Math.cos(up) - a * Math.sin(up)] }
    roll(rig, [[.79, AXLES[0], .467, .19]], us6Wheel, { steer: 1 }); roll(rig, [[.971, AXLES[1], .467, .19], [.971, AXLES[2], .467, .19]], (k, r, w) => us6Wheel(k, r, w, { rear: true }), { steer: 99 })
    rig.add('drive', null, k => real(k, () => us6Frame(k))); rig.add('body', null, k => real(k, () => { us6Front(k); us6Cab(k); screens(k); middle(k) }))
    const tur = rig.node(null, [0, 0, 0]); rig.add('turret', tur, k => real(k, () => traverse(k, turn(NUT[1], NUT[2])[0])))
    const mouth = [], g = rig.add('main', tur, k => real(k, () => k.at(0, ...PIVOT, () => k.at(0, -PIVOT[0], -PIVOT[1], () => {
      rack(k, up); pack(k, () => { for (const s of [1, -1]) for (const x of RAILS) k.at(s * x, 0, 0, () => { k.one(() => beam13(k)); for (const y of [.096, -.296]) k.at(0, y, -5.3, () => m13(k)) }) })
    }), [-up, 0, 0])))
    for (const s of [1, -1]) for (const x of RAILS) for (const y of [.096, -.296]) { const z = -3.9, a = FRONT[0] + y * Math.cos(SLOPE) + z * Math.sin(SLOPE), b = FRONT[1] + z * Math.cos(SLOPE) - y * Math.sin(SLOPE), [p, q] = turn(a, b); mouth.push([s * x * M, p * M, q * M]) }
    rig.main = { ...g, mouth }; return { tur }
  },
}

// ================================================================ BM-8-24: twelve rails on the small tank T-60
/** Middle of the plate that turns (y, z); the pivot seen from it [y, z], how far the rails rise; x of the rails of one half; from the pivot along the rails: their front and rear end, top and bottom. */
const P8 = { ring: [1.307, -.18], pivot: [.343, -.32], rise: .05, xs: [.0735, .2205, .3675, .5725, .7425, .9125], front: 1.525, rear: -.775, top: .644, low: .467 }, MID8 = (P8.top + P8.low) / 2
/** A web with round holes between two flanges, both sides of it. y0, y1: its edges; N holes of radius R, P apart, the first behind z0; a, b: its front and rear end. */
function girder(k, { y0, y1, z0, P, N, R, a: front, b: rear }) {
  const c = (y0 + y1) / 2; k.one(() => {
    begin(k, 'main'); const tri = (a, b, d) => { for (const s of [1, -1]) { const [p, q, r] = [a, b, d].map(([z, y]) => [s * .001, y, z]), n = [s, 0, 0]; if (dot(cross(sub(q, p), sub(r, p)), n) < 0) k.tri(p, r, q, n); else k.tri(p, q, r, n) } }, box4 = (a, b) => { tri([a, y1], [b, y1], [b, y0]); tri([a, y1], [b, y0], [a, y0]) }
    for (let i = 0; i < N; i++) { const zc = z0 - P * (i + .5), a = zc + P / 2, b = zc - P / 2, O = Array.from({ length: 8 }, (_, j) => { const t = (j + .5) * PI / 4; return [zc + Math.cos(t) * R, c + Math.sin(t) * R] }), K = [[a, y1], [b, y1], [b, y0], [a, y0]]; for (let q = 0; q < 4; q++) { const [u, v, w, C, D] = [O[q * 2], O[q * 2 + 1], O[(q * 2 + 2) % 8], K[q], K[(q + 1) % 4]]; tri(C, u, v); tri(C, v, D); tri(D, v, w) } }
    box4(front, z0); box4(z0 - P * N, rear)
  })
}
/** One rail of the BM-8-24 with its bent contacts for the two rockets. N: how many of its 17 holes are drawn; the last five of the inner rails are hidden among the rockets. */
function rail8(k, N = 17) {
  const { front: F, rear: B, top: T, low: L } = P8, l = F - B, c = (F + B) / 2; girder(k, { y0: L + .012, y1: T - .012, z0: F - .025, P: .11, N, R: .036, a: F, b: B })
  for (const s of [1, -1]) { const y = s > 0 ? T - .006 : L + .006; k.at(0, y, c, () => { brick(k, .078, .012, l); k.at(0, s * .012, 0, () => brick(k, .032, .012, l, { m: 'metal' })) }) }
  k.one(() => { k.at(0, MID8, B + .006, () => brick(k, .07, T - L - .024, .012)); for (const z of [.1, .155, .21]) for (const e of [1, -1]) k.at(0, MID8 + e * .05, B + z, () => brick(k, .05, .05, .01)) }); for (const e of [1, -1]) k.tube([[0, MID8 + e * .03, B], [0, MID8 + e * .05, B - .05], [0, MID8 + e * .1, B - .062], [0, MID8 + e * .143, B - .045], [0, MID8 + e * .145, B + .03]], .007, { m: 'frame', n: 3, step: 1 })
}
/** The rocket M-8, .86 long with its fins, its tail at 0, along +Z: a thin body with a long pointed head, four broad fins that lean back. */
export function m8(k) {
  lz(k, [[0, .07], [.028, .05], [.041, .235], [.041, .6], [.036, .7], [.019, .79]], { m: 'panel', n: 7, soft: true }); lz(k, [[.019, .79], [0, .86]], { m: 'ink', n: 6 })
  k.one(() => { begin(k, 'frame'); ring(4, a => { const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], F = [[.036, .225], [.085, .19], [.1, .15], [.1, .02], [.085, .0], [.03, .08]]; for (const t of [.003, -.003]) { const q = ([r, z]) => [u[0] * r + v[0] * t, u[1] * r + v[1] * t, z], n = [v[0] * t, v[1] * t, 0]; face(k, ...[0, 1, 2, 5].map(i => q(F[i])), n); face(k, ...[2, 3, 4, 5].map(i => q(F[i])), n) } }, PI / 4) })
}
/** Half a disc that stiffens a joint of the truss. */
const half8 = (k, x, y, z, r, a = .1) => panel(k, Array.from({ length: 9 }, (_, i) => { const t = a + i / 8 * PI; return [x, y + Math.sin(t) * r, z + Math.cos(t) * r] }), { out: [1, 0, 0], th: .012 })
/** What goes up and down: two trusses of tubes, the tubes between them, the two tubes through all the rails. y = z = 0 the pivot, +Z along the rails. */
function truss8(k) {
  const X = .47, T = (a, b, r = .022) => pipe(k, [a, b], r, 'main', 8), A = [.428, -.29], B = [.412, 1.446], N = [-.04, .794], C = [.397, .583], D = [.386, .683], F = [.19, 1.165]
  k.mirror(() => {
    const p = ([y, z], x = X) => [x, y, z]; T(p(A), p(B)); T(p([0, 0]), p(N), .025); T(p([.02, .02]), p(C)); T(p(N), p(D)); T(p(N), p(B)); T(p([.02, -.02]), p(A))
    // plates from the truss up to the rails and into its corners
    for (const P of [[[.5, -.206], [.5, -.034], [.4, -.034], [.267, -.223]], [[.5, 1.12], [.5, 1.3], [.4, 1.3], [.237, 1.145]], [[.397, .38], [.397, .53], [.32, .47]], [[.386, .73], [.386, .88], [.31, .75]]]) panel(k, P.map(q => p(q, X + .014)), { out: [1, 0, 0], th: .028, inner: 'main' })
    half8(k, X - .02, .0, 0, .125, .5); half8(k, X - .02, -.04, .794, .125, .0); k.at(X, 0, 0, () => { lx(k, [[0, -.02], [.09, -.02], [.09, .022], [.048, .024], [.048, .1], [.042, .108], [0, .108]], { n: 18, hi: [2, 4] }) }); lx2(k, [X, B[0], B[1]])
    // the bars of sheet from the nut up to the front
    beam(k, [.07, -.03, .81], [.13, .19, 1.15], .05, .02, { b: 0 }); T([X, .2, -.15], [.0, .0, .0], .018); T([X, .0, .36], [.0, -.04, .78], .018)
    // the tubes through the rails with a collar at the last one
    for (const z of [1.215, -.055]) k.at(.95, MID8, z, () => lx(k, [[.05, -.012], [.05, .02], [.038, .022], [.038, .096], [.03, .1], [0, .101]], { n: 12, hi: [3] }))
  })
  T([-X, N[0], N[1]], [X, N[0], N[1]], .026); T([-X, F[0], F[1]], [X, F[0], F[1]], .024); T([-X, .2, -.15], [X, .2, -.15], .018); T([-.4, 0, 0], [.4, 0, 0], .03); for (const z of [1.215, -.055]) T([-.95, MID8, z], [.95, MID8, z], .037)
  for (const s of [1, -1]) k.at(s * .055, N[0], N[1], () => box(k, .02, .11, .11, { b: .004 }))
}
const lx2 = (k, [x, y, z]) => k.at(x, y, z + .01, () => lz(k, [[.022, -.02], [.022, .004], [.012, .006], [.012, .022], [0, .022]], { n: 8 }))
/** What turns under it: the plate, two brackets of two cheeks each, the lifting screw. y = 0 the roof, z = 0 the middle of the plate. */
function plate8(k) {
  const [y, z] = P8.pivot, e = P8.rise, b = .1, nut = [y + .857 * Math.sin(e) - .01, z + .857 * Math.cos(e)]; k.at(0, b - .012, 0, () => k.plate([[-.4, -.42], [-.36, -.46], [.36, -.46], [.4, -.42], [.4, .5], [.3, .6], [-.3, .6], [-.4, .5]], .014, { b: .003, low: true })); k.lathe([[.34, .075], [.34, .09]], { n: 20, m: 'metal' })
  k.mirror(() => {
    for (const [x, f] of [[.41, .19], [.3, .29]]) panel(k, [[b, z - .07], [b, z + f], [y - .03, z + .08], [y + .03, z + .065], [y + .07, z], [y + .03, z - .06], [y - .03, z - .07]].map(([v, w]) => [x, v, w]), { out: [1, 0, 0], th: .014, hi: [1], inner: 'main' }); panel(k, [[.41, b, z - .07], [.29, b, z - .07], [.29, y - .02, z - .07], [.41, y - .02, z - .07]], { out: [0, 0, -1], th: .012 }); k.at(.355, b + .008, z + .06, () => box(k, .17, .014, .34, { b: .003 }))
  })
  // the screw in its tube, leaning forward to the nut between the trusses
  const a = [b, z + .72], d = sub([0, ...nut], [0, ...a]), at = t => [0, a[0] + d[1] * t, a[1] + d[2] * t]; k.at(0, b + .02, a[1], () => box(k, .12, .04, .1, { b: .006 })); pipe(k, [at(.1), at(.62)], .034, 'main', 10); pipe(k, [at(.6), at(1.5)], .019, 'metal', 8); k.one(() => { const u = unit(d), L = Math.hypot(...d); for (let t = .66; t < 1.46; t += .036 / L) put(k, at(t), u, () => k.lathe([[.019, -.01], [.026, 0], [.019, .01]], { n: 5, m: 'metal' })) })
  // the gear on the left with the crank for the height, the one for the side behind it
  k.at(.3, b + .07, .3, () => { box(k, .14, .12, .15, { b: .012 }); k.at(.07, 0, 0, () => { lx(k, [[.05, 0], [.05, .03], [.02, .035], [.02, .09], [0, .09]], { n: 12 }); beam(k, [.085, 0, 0], [.085, .12, -.05], .014, .026, { b: 0 }); k.at(.085, .12, -.05, () => lx(k, [[.012, 0], [.014, .03], [.014, .075], [0, .08]], { n: 7, m: 'rubber' })) }) })
}
/** The commander's shelter on the left edge of the roof: a plate to the left and one to the front, each with a slit; behind them the hatch with his seat. */
function shelter8(k) {
  const R = T60.roof, H = .255, L = [[.75, R, -.19], [.75, R, -.73], [.69, R + H, -.69], [.69, R + H, -.24]], F = [[.75, R, -.19], [.44, R, -.01], [.455, R + H, -.11], [.69, R + H, -.24]]
  for (const [P, n] of [[L, [1, .24, 0]], [F, [.5, .3, .86]]]) { panel(k, P, { out: n, th: .014, hi: [2], inner: 'frame' }); const c = mean(P); put(k, add(add(c, unit(n), .003), [0, .01, 0]), n, () => { k.plate([[-.06, -.01], [.06, -.01], [.06, .01], [-.06, .01]], .002, { m: 'ink', b: 0 }); for (const x of [-.08, .08]) k.at(x, 0, 0, () => k.lathe([[.009, 0], [0, .008]], { n: 5 })) }) }
  beam(k, [.752, R + .008, -.2], [.752, R + .008, -.73], .02, .016); k.at(.6, R + .002, -.5, () => { k.plate([[-.13, -.24], [.11, -.24], [.11, .26], [-.13, .26]], .003, { m: 'ink', b: 0 }); for (const z of [-.25, .27]) k.at(-.01, .008, z, () => box(k, .27, .02, .014, { b: 0 })); k.at(-.137, .008, 0, () => box(k, .014, .02, .53, { b: 0 })); k.at(-.01, .02, -.1, () => box(k, .2, .035, .2, { m: 'rubber', b: .01 })); k.at(-.01, .11, -.215, () => box(k, .2, .14, .03, { m: 'rubber', b: .01 }), [-.15, 0, 0]) })
}
/** BM-8-24 of autumn 1941 on the T-60 with spoked wheels: no turret, on the roof twelve short rails full of round holes side by side on a truss of tubes, a thin rocket on and one under each; left behind the driver's hood the low shelter of the commander, two leaning plates with slits. */
models['su-bm-8-24'] = { family: 'su-katyusha', real: true, paint: GREEN, build(rig) {
  t60Gear(rig, { look: k => t60Spoke(k) })
  rig.add('body', null, k => real(k, () => {
    t60Hull(k); t60Deck(k); t60Guards(k); t60Side(k); t60Lamp(k); t60Box(k, 1, -.65, -1.42); shelter8(k)
    k.at(0, T60.roof + .038, P8.ring[1], () => { box(k, .84, .076, 1.24, { b: .008 }); k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 6; i++) put(k, [s * .42, -.0, -.5 + i * .2], [s, 0, 0], () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) })
    // four spare links on the front plate, right of the hood
    for (let i = 0; i < 4; i++) { const [p, n] = t60Front(-.62, 1.275 - i * .032, .03); put(k, p, n, () => k.at(0, 0, 0, () => t70Link(k, .2, .098), [PI, 0, 0])) }
  }))
  const tur = rig.node(null, [0, P8.ring[0] * M, P8.ring[1] * M]), g = rig.node(tur, [0, P8.pivot[0] * M, P8.pivot[1] * M]); g.rotation.x = -P8.rise; rig.add('turret', tur, k => real(k, () => plate8(k)))
  const mouth = [], up = [P8.top + .056, P8.low - .056]; for (const s of [1, -1]) for (const x of P8.xs) for (const y of up) mouth.push([s * x * M, y * M, (P8.rear + .87) * M])
  rig.main = { ...rig.add('main', g, k => real(k, () => { truss8(k); for (const s of [1, -1]) for (const x of P8.xs) k.at(s * x, 0, 0, () => { rail8(k, x > .9 ? 17 : 12); for (const y of up) k.at(0, y, P8.rear + .01, () => m8(k)) }) })), mouth }
  return { tur }
} }

// ================================================================ BM-31-12: twelve frames for the big rocket M-31 on the same lorry
/** The rack, seen from the middle of its front frame at the lower edge: half its width, height, length, half the gap in the middle, the cut corner of a cell, where the frames stand; the pivot on the lorry [y, z], how far it lies under and behind that point; how far the rack rises on the road; the nut of the screw [y, z] in the rack and the foot of the screw (z) on the lorry. */
const R31 = { W: 1.1, H: .755, L: 3.03, gap: .045, cut: [.09, .1], Z: [0, -.74, -1.32, -1.46, -2.23, -3.03], pivot: [1.38, -2.2], low: .45, back: 2.5, rise: .15, nut: [-.65, -.84], foot: -.6 }, CELL = [(R31.W - R31.gap) / 3, R31.H / 2]
/** Runs fn(x, y) for the middle of each of the twelve cells. */
const cells = fn => { for (const s of [1, -1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) fn(s * (R31.gap + CELL[0] * (i + .5)), CELL[1] * (j + .5)) }
/** One frame across the rack at z: two blocks of three by two cells with eight sides each, of flat bars d deep. o: how thick its outer bars are. */
function lattice31(k, z, { d = .04, o = .034 } = {}) {
  const { W, H, gap, cut: [a, b] } = R31, [w, h] = CELL
  const bar = (p, q, t, e = d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), v = [-(q[1] - p[1]) / l * t / 2, (q[0] - p[0]) / l * t / 2], at = (c, s, f) => [c[0] + v[0] * s, c[1] + v[1] * s, z + f * e / 2]; for (const s of [1, -1]) { face(k, at(p, s, -1), at(q, s, -1), at(q, s, 1), at(p, s, 1), [v[0] * s, v[1] * s, 0]); face(k, at(p, -1, s), at(q, -1, s), at(q, 1, s), at(p, 1, s), [0, 0, s]) } }
  k.one(() => {
    begin(k, 'main'); for (const y of [o / 2, H - o / 2]) bar([-W, y], [W, y], o, d + .006)
    for (const s of [1, -1]) { for (const x of [gap, W - o / 2]) bar([s * x, o], [s * x, H - o], o, d + .006); for (let i = 1; i < 3; i++) for (let j = 0; j < 2; j++) bar([s * (gap + w * i), h * j + b], [s * (gap + w * i), h * (j + 1) - b], .012) }
    cells((x, y) => { if (y < h) bar([x - w / 2 + a, h], [x + w / 2 - a, h], .012); for (const e of [1, -1]) for (const f of [1, -1]) bar([x + e * (w / 2 - a), y + f * h / 2], [x + e * w / 2, y + f * (h / 2 - b)], .012) })
  })
}
/** The rocket M-31, 1.83 long with its fuse, its tail at 0, along +Z: a head like an egg with a welded joint round its middle, a thin motor tube with three collars, eight broad wings in a ring. */
export function m31(k) {
  lz(k, [[.05, .07], [.072, .36], [.083, .365], [.083, .405], [.073, .41], [.073, 1.13], [.083, 1.135], [.083, 1.235]], { m: 'main', n: 9 }); lz(k, [[.083, .74], [.083, .8]], { m: 'main', n: 9 }); lz(k, [[.078, 1.235], [.116, 1.33], [.143, 1.43], [.15, 1.5], [.143, 1.59], [.112, 1.69], [.06, 1.76]], { m: 'main', n: 10, soft: true }); lz(k, [[.153, 1.485], [.153, 1.505]], { m: 'ink', n: 10 }); lz(k, [[.05, 1.755], [.02, 1.82], [0, 1.83]], { m: 'metal', n: 7 })
  k.one(() => { begin(k, 'main'); ring(8, a => { const u = [Math.cos(a), Math.sin(a)], F = [[.068, .35], [.12, .375], [.148, .33], [.148, .01], [.055, .09]], p = ([r, z], t) => [u[0] * r - u[1] * t, u[1] * r + u[0] * t, z]; for (const t of [.003, -.003]) { const n = [-u[1] * t, u[0] * t, 0]; face(k, ...[F[0], F[1], F[2], F[0]].map(q => p(q, t)), n); face(k, ...[F[0], F[2], F[3], F[4]].map(q => p(q, t)), n) } }, PI / 8) })
  k.one(() => { lz(k, [[.143, .05], [.143, .0], [.151, .0], [.151, .05]], { m: 'main', n: 10 }) })
}
/** All that goes up and down: the frames with their tubes, the beams under them, the tubes down to the pivot and to the nut of the screw, the grids behind the rockets. */
function rack31(k, lean) {
  const { W, H, L, gap, Z, low, back, nut } = R31, T = (a, b, r = .034) => pipe(k, [a, b], r, 'main', 8), y0 = -.06
  // the frames, and four round tubes in each cell, each on a cut corner: one piece, so that no lines are drawn inside it
  k.one(() => { Z.forEach((z, i) => lattice31(k, z, i === 2 ? { d: .06, o: .046 } : {})); cells((x, y) => { for (const e of [1, -1]) for (const f of [1, -1]) { const p = [x + e * .119, y + f * .121]; pipe(k, [[...p, .025], [...p, -L - .03]], .017, 'main', 5); k.at(...p, .027, () => lz(k, [[.011, 0], [0, .001]], { m: 'ink', n: 5 })) } }) })
  // under each frame a low bar with pairs of blocks; the four long beams
  for (const z of Z.filter((_, i) => i !== 3)) { k.at(0, -.062, z, () => box(k, 1.92, .07, .05, { b: 0 })); k.one(() => { for (const s of [1, -1]) for (const x of [.4, .75]) for (const e of [-.04, .04]) k.at(s * x + e, -.014, z, () => brick(k, .014, .03, .04)) }) }
  k.mirror(() => { beam(k, [.93, y0, .03], [.93, y0, -L - .03], .05, .1, { b: .006 }); beam(k, [.62, y0, -.02], [.62, y0, -L], .05, .09, { b: 0 }) })
  // the heavy frame: a bar on top, a link on each side to the rod along the rack
  k.at(0, H + .035, Z[2], () => box(k, W * 2 + .07, .07, .08, { b: .008 })); k.mirror(() => {
    k.at(W + .018, H / 2, Z[2], () => box(k, .036, H + .07, .07, { b: .004 })); pipe(k, [[W + .035, .35, -.74], [W + .035, .35, -L - .05]], .018, 'main', 8); beam(k, [W + .05, .37, -1.4], [W + .05, .1, -1.27], .014, .045, { b: .003 }); for (const [y, z] of [[.35, -1.39], [.1, -1.27]]) k.at(W + .03, y, z, () => lx(k, [[.034, 0], [.034, .034], [.016, .038], [.016, .05], [0, .05]], { n: 10 })); beam(k, [W + .035, .1, -1.27], [.66, .02, -1.02], .02, .05, { b: 0 })
    for (const z of [-.76, -2.25]) k.at(W + .024, .35, z, () => box(k, .05, .06, .05, { b: .006 }))
    // the arms at the rear corners and the hinges of the grids
    for (const x of [W + .022, W + .046]) beam(k, [x, -.03, -L - .03], [x, H + .09, -L - .03], .01, .055, { b: 0, up: [0, 0, 1] }); k.at(W + .01, H + .065, -L - .03, () => lx(k, [[0, -.15], [.016, -.15], [.016, .05], [0, .05]], { n: 8 })); k.at(.1, H + .03, -L - .03, () => lx(k, [[0, -.06], [.014, -.06], [.014, .1], [0, .1]], { n: 8 }))
    // the grid: two double bars with a lock behind each rocket
    for (const x of [gap + .05, W - .05]) beam(k, [x, .0, -L - .07], [x, H + .03, -L - .07], .045, .014, { b: 0, up: [0, 0, 1] }); k.one(() => { for (const y of [.155, .535]) for (const e of [-.036, .036]) k.at((W + gap) / 2, y + e, -L - .083, () => brick(k, W - gap + .06, .024, .03)) })
    for (let i = 0; i < 3; i++) for (const y of [.155, .535]) k.at(gap + CELL[0] * (i + .5), y, -L - .1, () => k.one(() => { brick(k, .022, .2, .014); k.at(.0, .1, .02, () => brick(k, .07, .016, .06), [.5, 0, 0]); k.at(0, 0, .05, () => lz(k, [[0, -.02], [.034, -.02], [.034, .03]], { n: 8 })) }))
    // the plate with holes that holds the pivot: it runs out to the rear end of the beams
    const X = .635, q = [-low, -back], hole = (y, z, r) => Array.from({ length: 7 }, (_, i) => [X, y + Math.cos(i * PI / 3.5) * r, z + Math.sin(i * PI / 3.5) * r]); cut(k, [[-.1, -2.1], [-.1, -3.06], [-.17, -3.0], [-.47, -2.68], [-.53, -2.55], [-.5, -2.38], [-.2, -2.17]].map(([y, z]) => [X, y, z]), [hole(-.24, -2.36, .05), hole(-.24, -2.62, .045), hole(-.18, -2.82, .035)], { out: [1, 0, 0], th: .014 }); panel(k, [[X + .002, -.2, -2.17], [X + .002, -.5, -2.38], [X - .07, -.5, -2.38], [X - .07, -.2, -2.17]], { out: [0, -.5, 1], th: .012 })
    k.at(X, ...q, () => lx(k, [[0, -.06], [.066, -.06], [.066, .03], [.05, .034], [.05, .075], [0, .08]], { n: 14, hi: [3] }))
    // under the front half: one tube bent like a U from beam to beam below the nut, a bent one on each side from the front down to it, a thin cross bar on two hangers
    pipe(k, [[0, -.64, -1.12], [.36, -.63, -1.14], [.43, -.59, -1.16], [.48, -.48, -1.2], [.64, -.1, -1.37]], .035, 'main', 8); pipe(k, [[.1, -.64, -1.09], [.1, -.47, -.95], [.18, -.38, -.9], [.38, -.16, -.78], [.45, -.06, -.74]], .03, 'main', 8); k.at(.45, -.09, -.745, () => box(k, .1, .05, .09, { b: 0 })); beam(k, [.84, -.1, -.84], [.84, -.31, -.84], .03, .014, { b: 0 })
  })
  T([-.64, -low, -back], [.64, -low, -back], .045); T([-.85, -.3, -.84], [.85, -.3, -.84], .015)
  // the nut in the front corner of two cheeks; the tube that hides the thread of the screw stands on it, in the gap of the rack
  for (const e of [1, -1]) flank(k, e * .07, [[-1.07, -.69], [-.93, -.44], [-.84, -.54], [-.785, -.62], [-.785, -.68], [-.83, -.715], [-.96, -.72]], .016, { b: .003 }); k.at(0, ...nut, () => { lx(k, [[0, -.1], [.04, -.1], [.04, .1], [0, .1]], { n: 12 }); k.at(0, 0, 0, () => { box(k, .11, .14, .11, { b: .014 }); k.lathe([[.034, .06], [.034, .98], [.026, .99], [0, .99]], { n: 12, hi: [1] }); k.lathe([[.044, .06], [.044, .12], [.034, .13]], { n: 12 }) }, [lean, 0, 0]) }); }
/** What turns on the lorry: two beams, the brackets of the pivot with holes, the foot of the screw, two shafts to the left with cranks for the layer, the arm of the sight. lean: how the screw leans, tall: how high its nut is. */
function traverse31(k, lean, tall) {
  const [py, pz] = R31.pivot, hole = (x, y, z, r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * PI / 4) * r, y + Math.sin(i * PI / 4) * r, z])
  k.mirror(() => { beam(k, [.45, 1.155, -.3], [.45, 1.155, -2.47], .07, .13, { b: .01 }); k.at(.45, 1.228, -1.38, () => box(k, .13, .014, 2.18, { b: 0 })); k.at(.43, 1.238, pz, () => box(k, .38, .014, .42, { b: 0 })); k.at(.5, 1.09, -2.3, () => box(k, .14, .05, .2, { b: .006 }))
    // the bracket: two walls with a hole that widen to the inside, a rim on their outer edge
    for (const e of [1, -1]) { const z = y => pz + e * lerp(.17, .05, (y - 1.245) / (py - 1.245)), P = [[.58, 1.245], [.26, 1.245], [.44, py + .01], [.58, py + .03]]; cut(k, P.map(([x, y]) => [x, y, z(y)]), [hole(.49, 1.31, 0, .032)].map(h => h.map(([x, y]) => [x, y, z(y)])), { out: [0, .2, e], th: .012 }); beam(k, [.588, 1.245, z(1.245)], [.588, py + .02, z(py)], .014, .045, { b: 0, up: [0, 0, 1] }) }
    k.at(.52, py, pz, () => { lx(k, [[.046, -.07], [.068, -.07], [.068, .065], [.046, .065]], { n: 14, hi: [1] }) }) })
  for (const [z, w, h] of [[-.34, .1, .15], [-1.55, .08, .12], [-2.44, .06, .15]]) k.at(0, 1.155, z, () => box(k, .84, h, w, { b: h > .13 ? .01 : 0 })); k.at(0, 1.235, R31.foot, () => box(k, .84, .018, .44, { b: 0 })); k.at(0, 1.2, -1.3, () => k.lathe([[.17, -.02], [.17, .05], [.13, .08], [.05, .085], [.05, .12], [0, .125]], { n: 16, hi: [1] })); for (const s of [1, -1]) k.at(s * .3, 1.24, -2.44, () => k.lathe([[.03, -.14], [.03, .02], [.018, .025], [.018, .05], [0, .05]], { n: 6, m: 'metal' }))
  // the screw in its house
  k.at(0, 1.245, R31.foot, () => { box(k, .34, .07, .24, { b: .01 }); k.at(0, .04, 0, () => k.lathe([[.1, 0], [.1, .035], [.09, .045], [.05, .05], [.05, .07], [0, .07]], { n: 18, hi: [1] })); k.at(0, .055, 0, () => { const top = (tall - 1.3) / Math.cos(lean); k.lathe([[.022, .05], [.022, top]], { n: 9, m: 'metal' }) }, [lean, 0, 0]) })
  // the shafts and cranks
  const crank = (y, z, x0, x1, a) => k.at(0, y, z, () => { lx(k, [[0, x0], [.019, x0], [.019, x1], [0, x1]], { m: 'main', n: 8 }); lx(k, [[0, x1 - .04], [.03, x1 - .04], [.03, x1 + .012], [0, x1 + .012]], { n: 10 }); const e = [x1, Math.cos(a) * .21, Math.sin(a) * .21]; beam(k, [x1, 0, 0], e, .018, .034, { m: 'panel', b: .003 }); k.at(...e, () => lx(k, [[0, -.01], [.013, -.01], [.017, .04], [.017, .11], [.011, .125], [0, .125]], { m: 'panel', n: 8 })) })
  crank(1.13, -.44, .3, .84, 3.6); crank(1.29, -1.05, .2, .95, PI); k.at(.5, 1.14, -.44, () => box(k, .18, .17, .2, { b: .016 })); k.at(.26, 1.28, -1.05, () => { box(k, .22, .11, .13, { b: .014 }) }); k.at(.62, 1.27, -1.05, () => box(k, .05, .12, .06, { b: .006 }))
  // the arm of the sight on the left end of the pivot
  k.at(.73, py, pz, () => { lx(k, [[0, -.02], [.04, -.02], [.04, .05], [0, .05]], { n: 10 }); pipe(k, [[.03, .0, .0], [.16, .02, .0], [.36, .06, .02]], .024, 'main', 8); k.at(.38, .08, .02, () => { lx(k, [[0, -.05], [.034, -.05], [.034, .03], [0, .03]], { n: 10 }); k.lathe([[.03, .03], [.03, .07], [.05, .08], [.054, .11], [.044, .11], [.04, .09], [0, .09]], { n: 14, hi: [3] }) }) })
}
/** Behind the cab and over the rear wheels: the guard of the fuel tank, the boxes, the spare wheel, tools, mudguards. */
function middle31(k) {
  // the guard of the tank: its left half opens; the cap comes out behind on the right
  const G = { x0: -.58, x1: .5, z0: -.08, z1: .32, y0: .86, y1: 1.335 }, gx = (G.x0 + G.x1) / 2, gz = (G.z0 + G.z1) / 2, gw = G.x1 - G.x0, gl = G.z1 - G.z0; k.at(gx, (G.y0 + G.y1) / 2, gz, () => box(k, gw, G.y1 - G.y0, gl, { b: .006 })); k.at(gx, G.y1 + .005, gz, () => box(k, gw + .03, .012, gl + .03, { b: .003 })); seam(k, [gx, G.y1 + .005, G.z0 - .01], [gx, G.y1 + .005, G.z1 + .01], [0, 1, 0], .01)
  for (const z of [.02, .22]) k.at(gx, G.y1 + .016, z, () => { k.lathe([[.045, -.004], [.045, .003], [0, .004]], { n: 10 }); lx(k, [[0, -.035], [.011, -.035], [.011, .035], [0, .035]], { n: 6 }) }); put(k, [-.47, 1.21, G.z0], [0, 0, -1], () => { k.plate([[-.045, -.14], [.045, -.14], [.05, -.1], [.05, .1], [.03, .14], [-.03, .14], [-.05, .1], [-.05, -.1]], .01, { b: .002 }); k.at(0, 0, .06, () => k.lathe([[.045, 0], [.045, .05], [.055, .055], [.055, .1], [.045, .11], [0, .11]], { n: 14, hi: [3] })) })
  panel(k, [[G.x0, G.y0, G.z0], [G.x1, G.y0, G.z0], [G.x1, G.y0 - .03, G.z0 - .09], [G.x0, G.y0 - .03, G.z0 - .09]], { out: [0, 1, -.3], th: .01 }); k.mirror(() => beam(k, [.42, .84, .32], [.42, .84, -.16], .06, .05, { b: 0 }))
  // the post on its left end that the rack rests on
  k.at(.42, G.y1 + .012, .0, () => { box(k, .14, .016, .12, { b: 0 }); k.lathe([[.024, 0], [.024, .32]], { n: 8 }); k.at(0, .5, 0, () => box(k, .08, .42, .05, { b: .006 })); for (const e of [1, -1]) k.at(e * .045, .735, 0, () => box(k, .014, .08, .06, { b: 0 })) })
  // the box of the batteries on it, its lid wider than the box
  k.at(-.34, 1.49, .13, () => { box(k, .47, .28, .34, { b: .006 }); k.at(0, .148, 0, () => box(k, .5, .03, .37, { b: .005 })); for (const x of [-.14, .14]) k.at(x, .1, -.176, () => box(k, .03, .07, .012, { b: 0 })) })
  // the tools: a shovel on the wall, a pick and an axe on the guard
  pipe(k, [[.68, .98, .36], [.68, 1.66, .36]], .016, 'trim', 7); k.at(.68, .9, .362, () => k.plate([[-.1, -.13], [.1, -.13], [.11, .06], [.05, .13], [-.05, .13], [-.11, .06]].map(([x, z]) => [x, -z]), .008, { m: 'frame', b: .002 }), [-PI / 2, 0, 0]); for (const y of [1.15, 1.5]) k.at(.68, y, .36, () => box(k, .06, .025, .05, { b: 0 }))
  pipe(k, [[-.3, 1.05, -.11], [.42, 1.05, -.11]], .016, 'trim', 7); pipe(k, [[.38, .84, -.15], [.38, 1.12, -.11], [.36, 1.24, -.11]], .015, 'metal', 5); pipe(k, [[-.3, 1.18, -.105], [.3, 1.18, -.105]], .015, 'trim', 7); k.at(.24, 1.15, -.105, () => box(k, .05, .16, .03, { m: 'metal', b: .006 })); for (const x of [-.2, .1]) k.at(x, 1.115, -.1, () => box(k, .03, .18, .05, { b: 0 }))
  // the box of spare parts beside the running board: four ribs, two clasps
  k.at(.91, .7075, .16, () => { box(k, .27, .265, .53, { b: .006 }); k.at(0, .137, 0, () => box(k, .29, .012, .55, { b: .003 })); k.one(() => { for (const y of [-.09, -.03, .03, .09]) k.at(.137, y, 0, () => brick(k, .012, .022, .5)) }); for (const e of [1, -1]) k.at(0, .09, e * .27, () => box(k, .035, .09, .012, { b: 0 })) }); for (const z of [.02, .3]) beam(k, [.42, .74, z], [.85, .585, z], .035, .035, { m: 'frame', b: 0 })
  // the spare wheel on the right, its hollow side out, on a carrier from the guard
  k.at(-.9, 1.03, .17, () => k.at(0, 0, 0, () => { const r = .467, h = .095, q = r * .6; barTire(k, r, .19, { n: 16, m: 20 }); lx(k, [[q * .92, h * .1], [q * .93, h * .56], [q, h * .6], [q * 1.05, h * .82], [q * .985, h * .88], [q * .92, h * .72], [q * .9, h * .1]], { m: 'main', hi: [3], n: 20 }); dish(k, [[q * .9, h * .1], [q * .84, -h * .1], [q * .835, -h * .12, .2], [q * .77, -h * .32, .31], [q * .66, -h * .56, .25], [q * .645, -h * .58], [q * .58, -h * .62], [q * .3, -h * .62]], 6); lx(k, [[0, -h * .9], [q * .95, -h * .9]], { m: 'ink', n: 14 }); k.at(-h * .6, 0, 0, () => { box(k, .02, .22, .05, { m: 'frame', b: 0 }); lx(k, [[.03, 0], [.03, .05], [.014, .055], [.014, .09], [0, .09]], { n: 6, m: 'frame' }) }) }, [0, PI, 0])); for (const y of [.94, 1.12]) beam(k, [-.57, y, .17], [-.83, y, .17], .07, .04, { b: 0 })
  // mudguards over the bogie, the sheet that hangs behind, tail lamps
  const L = [[-.565, .68], [-.57, .88], [-.66, .985], [-.78, 1.075], [-.92, 1.135], [-1.1, 1.168], [-1.3, 1.175], [-2.25, 1.175], [-2.42, 1.145], [-2.57, 1.06], [-2.7, .92], [-2.8, .76], [-2.86, .62]]; k.mirror(() => { guard(k, L, .5, 1.09, .095); beam(k, [.42, .94, -1.6], [.9, 1.14, -1.6], .05, .04, { m: 'frame', b: 0 }); beam(k, [.42, .94, -2.3], [.9, 1.14, -2.3], .05, .04, { m: 'frame', b: 0 }); studs(k, [.56, .7, -2.84], [1.04, .7, -2.84], 5, [0, .4, -.9], .011); put(k, [.64, .9, -2.72], [0, .45, -.9], () => { k.lathe([[.045, 0], [.045, .03], [.04, .035]], { n: 12 }); k.lathe([[.04, .034], [0, .036]], { n: 12, m: 'frame' }) }) })
}
/** At the rear: the sheet on the frame, two open buckets, the jacks turned up with their plates on top, the bar between them. */
function jacks31(k) {
  k.at(0, .965, -2.99, () => box(k, 1.0, .012, .22, { b: 0 })); k.mirror(() => {
    k.one(() => { for (const x of [.25, .47]) k.at(x, .83, -3.17, () => brick(k, .012, .2, .17)); k.at(.36, .83, -3.255, () => brick(k, .232, .2, .012)); k.at(.36, .735, -3.17, () => brick(k, .22, .01, .17)) })
    pipe(k, [[.36, .78, -3.12], [.36, .98, -3.1], [.31, 1.06, -3.11], [.3, 1.13, -3.11]], .016, 'main', 6)
    k.at(.56, 0, -3.13, () => { k.lathe([[0, .54], [.03, .54], [.042, .56], [.046, .6], [.046, 1.17], [.056, 1.18], [.056, 1.27], [.05, 1.285], [.022, 1.29], [.022, 1.325], [0, 1.325]], { n: 14, hi: [5] }); k.lathe([[.03, 1.315], [.2, 1.345], [.2, 1.352], [.03, 1.335], [0, 1.335]], { n: 22, hi: [1] }); k.one(() => { for (const a of [PI / 4, -PI / 4]) k.at(0, 1.348, 0, () => brick(k, .014, .012, .34), [0, a, 0]) }); for (const y of [.7, .88, 1.08]) k.at(0, y, 0, () => k.lathe([[.053, -.02], [.053, .02]], { n: 12 })) })
    k.at(.495, .88, -3.11, () => box(k, .025, .48, .1, { b: .004 })); k.at(.47, .88, -3.06, () => box(k, .06, .14, .06, { b: 0 }))
  })
  pipe(k, [[-.5, 1.08, -3.12], [-.38, 1.08, -3.12], [-.26, 1.14, -3.12], [0, 1.15, -3.12], [.26, 1.14, -3.12], [.38, 1.08, -3.12], [.5, 1.08, -3.12]], .024, 'main', 8)
}
/** The armour hood of the cab, open: a fixed roof with a skirt at its sides and in front, the two screens for the panes folded back on it, the side plates folded in over them, with their hinges; under the floor the pipe of the engine, there is no silencer. */
function folded31(k) {
  k.mirror(s => {
    panel(k, [[0, 2.235, .58], [0, 2.235, 1.6], [.6, 2.2, 1.43], [.67, 2.195, 1.32], [.67, 2.195, .58]], { out: [0, 1, 0], th: .01 }); panel(k, [[.67, 2.195, .58], [.67, 2.195, 1.32], [.8, 2.08, 1.4], [.8, 2.08, .5]], { out: [1, .8, 0], th: .01, hi: [2] }); panel(k, [[0, 2.235, 1.6], [.6, 2.2, 1.43], [.72, 2.08, 1.48], [0, 2.085, 1.69]], { out: [0, .5, 1], th: .01, hi: [2] }); panel(k, [[.6, 2.2, 1.43], [.67, 2.195, 1.32], [.8, 2.08, 1.4], [.72, 2.08, 1.48]], { out: [1, .6, 1], th: .01 })
    cut(k, [[.02, 2.25, 1.585], [.6, 2.216, 1.425], [.55, 2.22, .95], [.02, 2.262, 1.02]], [], { out: [0, 1, 0], th: .01, hi: [0] }); k.one(() => { for (const t of [.2, .8]) k.at(lerp(.02, .6, t), lerp(2.25, 2.216, t), lerp(1.6, 1.44, t), () => lx(k, [[0, -.045], [.014, -.045], [.014, .045], [0, .045]], { n: 6 })) })
    const h = s > 0 ? .012 : 0; panel(k, [[.655, 2.222, .6], [.655, 2.222, 1.3], [.04, 2.288 + h, 1.63], [.04, 2.288 + h, .64]], { out: [.1, 1, 0], th: .01, hi: [0, 1, 2, 3] }); k.one(() => { for (const z of [.78, 1.13]) { k.at(.67, 2.218, z, () => k.at(0, 0, 0, () => lz(k, [[0, -.05], [.016, -.05], [.016, .05], [0, .05]], { n: 6 }))); k.at(.65, 2.245, z, () => box(k, .03, .05, .035, { b: 0 })) } })
  })
  pipe(k, [[-.45, .6, 1.5], [-.6, .545, 1.25], [-.6, .54, -.32], [-.62, .56, -.46], [-.66, .64, -.58], [-.68, .72, -.66]], .04, 'frame', 9)
}
/** White lines on a surface with +Z up, read from outside: L = lines of points [to the right, up], w wide. on: the number of the piece below. */
const strokes = (k, L, w, on) => painted(k, on, () => k.one(() => { begin(k, 'accent'); for (const P of L) for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; face(k, ...[[a, -1, -1], [a, -1, 1], [b, 1, 1], [b, 1, -1]].map(([p, e, f]) => [-(p[0] + u[0] * e - u[1] * f), .006, p[1] + u[1] * e + u[0] * f]), [0, 1, 0]) } }))
/** The marks of the lorry in the photograph: its number, under it a square with the letters of its unit round a cross (both read off the door, a thousandth of a metre for a unit, from the left end of the number and the top of the square), a small star. */
const NUMBER31 = [[[6, 208], [49, 208]], [[27, 208], [27, 76]], [[34, 114], [64, 114]], [[111, 151], [75, 151], [73, 117], [102, 117], [111, 99], [102, 78], [73, 76]], [[120, 140], [134, 151], [153, 143], [151, 122], [123, 78], [155, 78]], [[168, 114], [207, 114]], [[264, 153], [283, 142], [290, 114], [283, 86], [264, 75], [245, 86], [238, 114], [245, 142], [264, 153]], [[340, 127], [325, 114], [307, 122], [305, 142], [322, 152], [340, 142], [341, 107], [328, 78], [307, 78]], [[357, 148], [394, 149], [374, 122], [395, 107], [391, 83], [371, 75], [355, 83]]]
const SIGN31 = [[[0, 0], [362, 0], [362, -351], [0, -351], [0, 0]], [[134, -107], [220, -107]], [[149, -105], [155, -39], [177, -26], [203, -39], [208, -105]], [[83, -139], [268, -139]], [[174, -139], [174, -312]], [[79, -185], [79, -283]], [[49, -182], [79, -234], [109, -182]], [[49, -281], [79, -234], [109, -281]], [[283, -221], [254, -213], [225, -234], [223, -263], [254, -279], [283, -268]]]
function marks31(k, doors) {
  const mm = L => L.map(P => P.map(p => p.map(v => v / 1000))), star = [[0, 0]]
  for (const s of [1, -1]) {
    put(k, [s * .8625, 1.357, s > 0 ? 1.355 : .975], [s, 0, 0], () => { strokes(k, mm(NUMBER31), .013, doors); strokes(k, mm(SIGN31), .013, doors) })
    put(k, [s * .8625, 1.576, 1.46], [s, 0, 0], () => painted(k, doors, () => k.one(() => { begin(k, 'accent'); ring(5, a => { const p = (t, r) => [Math.sin(t) * r, .006, Math.cos(t) * r], [c, u, v, w] = [[0, .006, 0], p(a - PI / 5, .012), p(a, .03), p(a + PI / 5, .012)]; face(k, c, u, v, w, [0, 1, 0]) }) })))
    // white edges: the front mudguard, the running board
    k.one(() => { begin(k, 'accent'); const L = [[2.94, 1.128], [2.2, 1.146], [1.9, 1.155], [1.8, 1.15], [1.735, 1.12], [1.695, 1.06], [1.68, .98], [1.668, .8], [1.66, .575]]; L.slice(1).forEach((b, i) => { const a = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d], at = (p, h) => [s * 1.093, p[1] + n[1] * h, p[0] + n[0] * h]; face(k, at(a, -.018), at(b, -.018), at(b, -.054), at(a, -.054), [s, 0, 0]) }); face(k, [s * 1.003, .613, .57], [s * 1.003, .643, .57], [s * 1.003, .643, 1.63], [s * 1.003, .613, 1.63], [s, 0, 0]) })
  }
  k.one(() => { begin(k, 'accent'); face(k, [-.925, .662, 3.2345], [.925, .662, 3.2345], [.925, .806, 3.2345], [-.925, .806, 3.2345], [0, 0, 1]) })
}
/** BM-31-12, the heavy launcher of 1944, on the American lorry Studebaker US6, as one of them stood in Berlin in spring 1945 with the number T-52-093: behind the cab a deep rack of open steel frames, two blocks of three by two cells with eight sides and a gap between them, in each four round guide tubes and a rocket with a thick head like an egg; spare wheel upright behind the right door, a box on the guard of the fuel tank, two jacks turned up at the rear. */
models['su-bm-31-12'] = { family: 'su-katyusha', real: true, paint: GREEN, build(rig) {
  const { pivot: [py, pz], rise: up, low, back, nut } = R31, v = [nut[0] + low, nut[1] + back], at = [py + v[0] * Math.cos(up) + v[1] * Math.sin(up), pz + v[1] * Math.cos(up) - v[0] * Math.sin(up)], lean = Math.atan2(at[1] - R31.foot, at[0] - 1.3)
  roll(rig, [[.79, AXLES[0], .467, .19]], us6Wheel, { steer: 1 }); roll(rig, [[.971, AXLES[1], .467, .19], [.971, AXLES[2], .467, .19]], (k, r, w) => us6Wheel(k, r, w, { rear: true }), { steer: 99 })
  rig.add('drive', null, k => real(k, () => us6Frame(k, { silencer: false }))); rig.add('body', null, k => real(k, () => { us6Front(k); const doors = us6Cab(k); screens(k, true); folded31(k); middle31(k); underframe(k); jacks31(k); marks31(k, doors) }))
  const tur = rig.node(null, [0, 0, 0]), g = rig.node(tur, [0, py * M, pz * M]); g.rotation.x = -up; rig.add('turret', tur, k => real(k, () => traverse31(k, lean, at[0])))
  const mouth = []; cells((x, y) => mouth.push([x * M, (y + low) * M, (back + .03) * M])); rig.main = { ...rig.add('main', g, k => real(k, () => k.at(0, low, back, () => { rack31(k, lean + up); cells((x, y) => k.at(x, y, -2.99, () => m31(k))) }))), mouth }
  return { tur }
} }
