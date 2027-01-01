// The Soviet rocket lorry "Katyusha". All in metres inside real(); +X is the left side, +Z the front, y = 0 the ground.
// Drawn from photographs of museum vehicles, measured by several cameras at once, and from wartime photographs; the sizes of the lorry are those of its maker.
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { husk } from './de-kubelwagen.js'
import { M, beam, bent, box, brick, leafSpring, panel, pipe, put, real, roll, seam, steeringWheel } from './rolling.js'
import { GREEN, cut, studs } from './su-guns.js'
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

/** What drives and carries: frame, axles, springs, shafts, silencer. */
export function us6Frame(k) {
  k.mirror(() => { beam(k, [.385, .735, 3.2], [.4, .735, 1.7], .05, .2, { m: 'main', b: .01 }); beam(k, [.4, .785, 1.7], [.4, .785, -3.02], .05, .2, { m: 'main', b: .01 }); k.at(.48, .5, 2.4, () => leafSpring(k, 1.05, { arch: .1, n: 2, w: .07 }))
    k.at(.52, .58, (AXLES[1] + AXLES[2]) / 2, () => { k.at(0, 0, 0, () => leafSpring(k, 1.05, { arch: -.1, n: 2, w: .08 })); k.at(-.02, .03, 0, () => box(k, .12, .16, .2, { m: 'frame', b: .02 })) }) })
  for (const z of [2.75, 1.5, .2, -1.0, -2.4]) k.at(0, .78, z, () => box(k, .76, .14, .07, { m: 'frame', b: 0 })); for (const z of AXLES) { k.at(0, .467, z, () => { lx(k, [[0, -.74], [.055, -.74], [.055, .74], [0, .74]], { m: 'frame', n: 9 }); k.at(.12, 0, 0, () => lz(k, [[0, -.17], [.09, -.15], [.15, -.05], [.15, .05], [.09, .15], [.05, .22], [0, .22]], { m: 'frame', n: 11, soft: true })) }) }
  k.at(.12, .5, 0, () => lz(k, [[0, -2.2], [.035, -2.2], [.035, .5], [0, .5]], { m: 'frame', n: 8 })); k.at(.12, .5, 1.5, () => lz(k, [[0, -.7], [.035, -.7], [.035, .8], [0, .8]], { m: 'frame', n: 8 })); k.at(.08, .55, .62, () => box(k, .36, .3, .34, { m: 'frame', b: .05 })); k.at(0, .8, 2.3, () => box(k, .46, .5, 1.0, { m: 'frame', b: .05 }))
  k.at(-.7, .5, 0, () => { lz(k, [[0, -.13], [.1, -.12], [.11, -.1], [.11, .56], [.1, .58], [0, .59]], { m: 'frame', n: 16, hi: [1, 3] }); pipe(k, [[.02, .02, .58], [.1, .02, .9], [.3, .08, 1.2]], .028, 'frame', 7); pipe(k, [[0, 0, -.12], [0, .0, -.3], [-.12, -.02, -.42], [-.26, -.03, -.46]], .026, 'frame', 7) })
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

/** The cab: a door on each side, the screen in two panes, round shoulders. */
export function us6Cab(k) {
  const Y = [.66, .7, 1.1, 1.5, 1.645, 1.8, 1.93, 2.02, 2.08, 2.13, 2.17, 2.195, 2.21]; husk(k, Y.map(y => { const h = cabRing(y); return [...h, ...h.slice(1, -1).reverse().map(([x, z]) => [-x, z]), h[0]].map(([x, z]) => [x, y, z]) }), { mid: [0, 1.4, 1.1], crease: .7 }); k.at(0, 2.2095, 1.01, () => k.plate([[-.14, -.07], [.14, -.07], [.14, .07], [-.14, .07]], .004, { b: 0 }))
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
  beam(k, W(0, 1.7, .012), W(0, 2.02, .012), .03, .012, { b: 0 }); k.at(.34, 1.6, 1.42, () => steeringWheel(k, .2, { tilt: .75, column: .4, m: 'frame' }))
}

// Made for the launcher: a band round the roof with two armoured screens for the panes, folded up on it, and the sheets behind the cab that keep off the fire of the rockets.
function screens(k) {
  k.mirror(s => {
    cut(k, [[.72, 2.075], [.76, 2.14], [.84, 2.2], [.97, 2.226], [1.15, 2.205], [1.4, 2.16], [1.4, 2.07], [1.1, 2.14], [.9, 2.12]].map(([z, y]) => [.63, y, z]), [], { out: [1, 0, 0], th: .012 }); panel(k, [[.0, 2.07, 1.56], [.63, 2.07, 1.4], [.63, 2.165, 1.4], [.0, 2.175, 1.56]], { out: [.2, 0, 1], th: .012 })
    // the screen: a plate as wide as its pane, hinged in front, with a slit to look through
    const up = s > 0 ? .13 : .075, at = (x, t) => [x, lerp(2.185, 2.2 + up, t), lerp(1.6 - x * .24, 1.02 - x * .05, t)], n = [0, 1, .2]; cut(k, [at(.012, 0), at(.63, 0), at(.6, .8), at(.52, 1), at(.03, 1)], [], { out: n, th: .012, hi: [0] }); k.one(() => { for (const x of [.12, .5]) k.at(...at(x, .02), () => lx(k, [[0, -.045], [.013, -.045], [.013, .045], [0, .045]], { m: 'main', n: 7 })) }); beam(k, add(at(.2, .62), [0, .008, 0]), add(at(.44, .62), [0, .008, 0]), .05, .01, { b: 0 }); beam(k, [.3, 2.19, 1.06], add(at(.3, .92), [0, -.01, 0]), .016, .016, { m: 'frame', b: 0 })
  })
  // behind: a roof sheet, a wall on the left, narrow cheeks
  panel(k, [[-.72, 2.09, .7], [.72, 2.09, .7], [.72, 2.035, .385], [-.72, 2.035, .385]], { out: [0, 1, 0], th: .01 }); k.mirror(s => { panel(k, [[.72, 2.09, .7], [.72, 2.035, .385], [.895, 1.9, .385], [.895, 1.9, .6]], { out: [.6, .8, 0], th: .01 }); if (s > 0) panel(k, [[.895, 1.9, .6], [.895, 1.9, .385], [.895, 1.27, .385], [.895, 1.185, .57]], { out: [1, 0, 0], th: .01, hi: [3] }); else panel(k, [[.895, 1.9, .6], [.895, 1.9, .5], [.895, 1.24, .53], [.895, 1.185, .57]], { out: [1, 0, 0], th: .01 }) })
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
  // the lower frame on the lorry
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
