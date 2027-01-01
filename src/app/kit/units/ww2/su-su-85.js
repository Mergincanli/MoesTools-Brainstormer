// The gun carriers on the hull of the T-34 with a fighting room in front: SU-85, and the parts for SU-122 and SU-100.
// Metres inside real(k, ...), the frame of su-t-34.js: +X left, +Z front, y = 0 the ground. Measured with cameras fitted to four photographs and from the side view of the wartime manual.
import * as A from './armour.js'
import { M, beam, box, brick, kit, painted, panel, pipe, put, real, rivets, seam, bent } from './rolling.js'
import { oval } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import { GREEN, T34, flatStar, onBack, spareLinks, t34Back, t34Deck, t34Drum, t34Gear, t34Guards, t34Hatch, t34Number, t34Rail, t34Tub, towHook } from './su-t-34.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

/** The fighting room: roof, its half width in front, the front plate (it runs in one piece from the nose to the roof, 50 degrees), the back wall. */
export const SU = { roof: 1.93, front: 1.164, back: -.08, foot: -.2, lean: .364, slope: 1.19 }
/** A place on the front plate and on the side wall (20 degrees), for put(). d: how far out. */
export const suFront = (x, y, d = 0) => [[x, y + d * .766, 2.12 - (y - 1.127) * SU.slope + d * .643], [0, .766, .643]]
export const suSide = (s, y, z, d = 0) => [[s * (T34.out - (y - T34.shelf) * SU.lean + d * .94), y + d * .342, z], [s * .94, .342, 0]]
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up), X = y => T34.out - (y - T34.shelf) * SU.lean, Z = y => suFront(0, y)[0][2]
/** The corners of a side wall for A.onWall. S: another room. */
export const suWall = (s, S = SU) => [[s * T34.out, T34.shelf, Z(T34.shelf)], [s * T34.out, T34.shelf, S.foot], [s * X(S.roof), S.roof, S.back], [s * X(S.roof), S.roof, S.front]]

/** Tub, gear housings and the sloped back half of the hull. */
export function suHull(k) {
  t34Tub(k, { front: [[2.535, .778], [2.12, 1.127]], beam: [[2.46, .846], [2.545, .8], [2.6, .74], [2.59, .7], [2.5, .64], [2.36, .64]] })
  A.prism(k, [[-.1, T34.shelf, T34.out], [-.1, T34.roof, T34.half], [T34.back, T34.roof, T34.half], [-2.725, T34.shelf, T34.out]], { b: .012 })
}
/** The walls of the fighting room. pit: the round notch at the front edge of the roof for the panorama sight, [x, radius]. Returns the ids of the left and the right wall, for numbers. */
export function suRoom(k, { pit = [.51, .21] } = {}) {
  const { roof: H, front: F, back: B } = SU, x = X(H), [px, r] = pit ?? [], N = 9, cut = pit ? Array.from({ length: N }, (_, i) => PI * i / (N - 1)) : [], ids = {}
  // front: the notch dips into it; roof: the notch goes back into it
  panel(k, [suFront(-T34.out, T34.shelf)[0], suFront(T34.out, T34.shelf)[0], [x, H, F], ...cut.map(a => { const c = Math.cos(a), y = H - Math.sin(a) * r / SU.slope; return [px + c * r, y, Z(y)] }), [-x, H, F]], { out: [0, .77, .64], th: .045, hi: [1] })
  panel(k, [[x, H, F], ...cut.map(a => [px + Math.cos(a) * r, H, F - Math.sin(a) * r]), [-x, H, F], [-x, H, B], [x, H, B]], { out: [0, 1, 0], th: .02, hi: [0, N] })
  if (pit) {
    k.one(() => { A.begin(k, 'main'); const n = 14, y0 = H - r / SU.slope, top = a => (Math.cos(a) > 0 ? H - Math.cos(a) * r / SU.slope : H), P = (a, y) => [px + Math.sin(a) * r, y, F + Math.cos(a) * r]; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, m = (a + b) / 2; k.quad(P(b, y0), P(a, y0), P(a, top(a)), P(b, top(b)), [-Math.sin(m), 0, -Math.cos(m)]) } })
    k.at(px, H - r / SU.slope - .001, F, () => k.lathe([[r, 0], [0, .001]], { n: 14, m: 'frame' }))
  }
  for (const s of [1, -1]) {
    const [a, b, c, d] = suWall(s), P = s > 0 ? [a, b, c, d] : [d, c, b, a]; ids[s] = panel(k, P, { out: [s, .3, 0], th: .045, hi: s > 0 ? [2, 3] : [0, 3] }).id
    // the plug of a pistol port, a bar for riders, a small lug below the edge of the roof
    at(k, suSide(s, 1.887, .76), () => box(k, .09, .02, .022, { b: .004 }))
    at(k, suSide(s, 1.75, 1.06), () => k.lathe([[.05, 0], [.05, .012], [.04, .03], [.016, .075], [0, .078]], { n: 12, hi: [1] }))
    const q = (z, h) => suSide(s, 1.47, z, h)[0]; pipe(k, [q(.8, 0), q(.79, .045), q(.75, .058), q(.22, .058), q(.18, .045), q(.17, 0)], .012, 'main', 6)
  }
  panel(k, [[-x, H, B], [x, H, B], [X(1.5), 1.5, -.145], [T34.out, T34.shelf, SU.foot], [-T34.out, T34.shelf, SU.foot], [-X(1.5), 1.5, -.145]], { out: [0, .1, -1], th: .02, hi: [0] })
  return ids
}
/** The driver's place in the front plate: his hatch, the strip below, the plug of a pistol port in its square frame above, a round plug on the other side. */
export function suDriver(k, { x = .64 } = {}) {
  t34Hatch(k, suFront(x, 1.405)); at(k, suFront(x, 1.17), () => box(k, .62, .036, .03, { b: .008 }))
  at(k, suFront(.79, 1.765), () => { k.plate(A.oblong(.2, .23, .025), .022, { b: .006 }); k.at(0, .02, -.01, () => k.lathe([[.066, 0], [.06, .012], [.044, .014], [.042, .034], [.026, .05], [0, .054]], { n: 14, soft: false, hi: [1] })) })
  at(k, suFront(-.92, 1.6), () => { k.lathe([[.05, 0], [.05, .008], [.02, .012], [.018, .02], [0, .02]], { n: 12 }) })
}
/** Rounded mudguards in front, the shelf and the flaps at the back. line, back: another side view of the front ones and of the flaps, [z, y]. */
export function suGuards(k, { line: L = [[2.985, .78], [2.945, .89], [2.86, .99], [2.74, 1.07], [2.58, 1.12], [2.4, 1.137], [2.08, 1.139]], back } = {}) {
  t34Guards(k, { front: false, back: !back }); if (back) k.mirror(() => { bent(k, back, .905, 1.5, .014, { inner: 'frame' }); panel(k, [...back.map(([z, y]) => [.912, y, z]), [.912, .93, -2.97]], { out: [-1, 0, 0], th: .012 }) })
  k.mirror(() => {
    bent(k, L, .905, 1.5, .014, { soft: true, inner: 'frame' })
    panel(k, [...L.map(([z, y]) => [.912, y - .004, z]), [.912, 1.12, 2.15], [.912, .9, 2.52], [.912, .8, 2.9]], { out: [-1, 0, 0], th: .012 })
    k.one(() => { for (const x of [.98, 1.12, 1.26, 1.4]) k.at(x, 1.14, 2.2, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) })
  })
}
/** Hooks, pegs and seven spare links on the front plate below the gun. */
export function suNose(k, { spare = 7 } = {}) {
  for (const s of [1, -1]) { at(k, suFront(s * .78, .98), () => towHook(k)); at(k, suFront(s * .8, 1.1), () => box(k, .09, .06, .05, { b: .01 })) }
  if (spare) at(k, suFront(-.05, .957), () => spareLinks(k, spare)); rivets(k, suFront(-1.24, 1.135)[0], suFront(-.94, 1.135)[0], 4, [0, .766, .643], .014); rivets(k, suFront(.94, 1.135)[0], suFront(1.24, 1.135)[0], 4, [0, .766, .643], .014)
}
/** The look-out of the commander: a low dome that fills the right front corner of the roof, with a tall periscope and two turning ones. */
export function suDome(k, { x = -.68, z = .83 } = {}) {
  k.at(x, SU.roof, z, () => {
    const o = (w, l, r) => A.oblong(w, l, r, 5); k.loft([{ y: -.05, p: o(.66, .68, .22) }, { y: .035, p: o(.655, .675, .22) }, { y: .1, p: o(.6, .62, .24) }, { y: .135, p: o(.5, .52, .24) }, { y: .15, p: o(.36, .38, .18) }], { soft: true })
    k.at(.02, .148, -.06, () => { k.lathe([[.21, 0], [.21, .014], [.195, .022], [0, .026]], { n: 24, hi: [1] }); seam(k, [-.19, .024, .03], [.19, .024, .03], [0, 1, 0], .01) })
    k.at(-.09, .14, .17, () => { k.lathe([[.085, 0], [.085, .03], [.064, .036], [.062, .19], [.054, .22], [.034, .235], [0, .238]], { n: 14, hi: [1] }); k.at(0, .15, .058, () => k.plate(oval(.026, .045, 10), .008, { m: 'ink', b: 0 }), [PI / 2, 0, 0]) })
    k.at(.14, .13, .17, () => scope(k)); k.at(.13, .155, -.12, () => scope(k), [0, PI * .8, 0], .8)
  })
}
/** A periscope under a square armoured hood. */
export const scope = k => { k.lathe([[.1, 0], [.1, .014], [.085, .02], [0, .02]], { n: 14, hi: [1] }); for (const s of [1, -1]) k.at(s * .072, .055, 0, () => box(k, .022, .075, .13, { b: .005 })); k.at(0, .095, .005, () => box(k, .17, .016, .15, { b: .005 })); k.at(0, .055, .0, () => box(k, .11, .07, .1, { m: 'frame', b: 0 })); k.at(0, .055, .052, () => brick(k, .1, .05, .006, { m: 'glass' })) }
/** What lies on the roof: the lid over the panorama sight, the two lids at the back and the door below them in the back wall, periscopes. */
export function suRoof(k) {
  const H = SU.roof; k.at(.5, H, .655, () => { k.plate(A.oblong(.5, .56, .03), .022, { b: .006 }); for (const z of [-.17, .17]) k.at(.25, .022, z, () => { box(k, .07, .03, .09, { b: .006 }) }); k.at(.272, .02, 0, () => k.rod(.014, .5, { axis: 'z', m: 'metal', n: 6 })); k.at(-.1, .022, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .26, .08), [1, 0, 0])) })
  k.at(.0, H, .13, () => { k.plate(A.oblong(.78, .38, .03), .022, { b: .006 }); seam(k, [0, .022, -.18], [0, .022, .18], [0, 1, 0], .012); for (const s of [1, -1]) { for (const z of [-.1, .1]) k.at(s * .39, .02, z, () => box(k, .09, .03, .06, { b: .006 })); k.at(s * .12, .022, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .22, .07), [1, 0, 0])) } })
  k.at(.86, H, .93, () => scope(k)); k.at(-.8, H, .1, () => scope(k), [0, PI, 0])
  put(k, [0, 1.8, -.105], [0, .16, -.987], () => { k.plate(A.oblong(.74, .17, .02), .018, { b: .005 }); for (const x of [-.22, .22]) k.at(x, .02, -.09, () => box(k, .1, .03, .05, { b: .006 })) })
}
/** On the mudguards: the tool box on the left with the lamp and the horn before it, the towing cable and a rolled sheet on the right. */
export function suStowage(k) {
  kit(k, [1.385, 1.14, .98], [0, 1, 0], () => A.bin(k, .19 * M, .175 * M, 1.22 * M, { straps: 0, lidH: .06 })); k.one(() => { for (const z of [.56, 1.38]) k.at(1.483, 1.268, z, () => box(k, .014, .07, .045, { m: 'frame', b: 0 })) })
  put(k, [1.23, 1.46, 1.57], [0, 1, 0], () => box(k, .17, .03, .06, { b: .006 })); k.at(1.305, 1.46, 1.57, () => k.lathe([[.02, 0], [.016, .05]], { n: 8 })); k.at(1.305, 1.55, 1.63, () => { k.lathe([[0, -.1], [.05, -.085], [.095, -.01], [.11, .02], [.118, .025], [.118, .05], [.1, .054]], { axis: 'z', n: 18, hi: [4] }); k.lathe([[.1, .05], [.06, .058], [0, .062]], { axis: 'z', n: 16, m: 'glass' }) })
  k.at(1.36, 1.27, 1.68, () => { k.lathe([[0, -.1], [.045, -.09], [.05, 0], [.075, .02], [.08, .05], [.062, .06], [0, .056]], { axis: 'z', n: 14, hi: [4] }); k.at(0, -.09, -.02, () => box(k, .06, .1, .05, { b: .008 })) })
  A.cable(k, [[-1.4, 1.165, 2.0], [-1.43, 1.165, 1.4], [-1.42, 1.165, .5], [-1.43, 1.165, -.5], [-1.41, 1.165, -1.6]], { r: .02, eyes: false, step: 2 }); for (const [z, d] of [[2, 1], [-1.6, -1]]) k.at(-1.405, 1.17, z + d * .1, () => k.tube([[0, 0, -d * .12], [.045, 0, -d * .02], [.03, 0, d * .06], [-.03, 0, d * .06], [-.045, 0, -d * .02], [0, 0, -d * .12]], .016, { n: 5, m: 'metal', step: 2 })); k.one(() => { for (const z of [1.5, .3, -.9]) k.at(-1.42, 1.17, z, () => box(k, .09, .05, .035, { b: 0 })) })
  // a long saw in its flat case on the right wall
  at(k, suSide(-1, 1.24, .45), () => k.plate([[-.6, -.045], [.6, -.045], [.6, .03], [.4, .06], [-.4, .06], [-.6, .03]], .028, { m: 'frame', b: .006 }))
}

/** The bolted frame of the D-5S gun on the front plate and the fixed cast ring behind the moving part. x: the middle of the gun, y: its bore. */
export function mountD5S(k, { x = -.16, y = 1.6 } = {}) {
  const c = 1.475, P = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return [Math.cos(a) * .54, -Math.sin(a) * .54] }), hi = (1.915 - c) / .643
  at(k, suFront(x, c), () => {
    k.plate([[.47, hi], [.54, hi * .5], ...P, [-.54, hi * .5], [-.47, hi]], .024, { b: .006 }); k.at(0, .0245, -.03, () => k.plate(oval(.465, .5, 26), .002, { m: 'ink', b: 0 }))
    k.one(() => { for (let i = 0; i <= 10; i++) { const a = (i + .5) / 11 * PI; k.at(Math.cos(a) * .505, .024, -Math.sin(a) * .505, () => k.lathe([[.021, 0], [.021, .014], [0, .018]], { n: 6 })) } for (const s of [1, -1]) for (const v of [.12, .28, .44, .58]) k.at(s * (.505 - v * .06), .024, v, () => k.lathe([[.021, 0], [.021, .014], [0, .018]], { n: 6 })) })
  })
  // the casting grows out of the plate and the edge of the roof and ends in a ring inside the moving part
  const R = (w, up, low, z) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * PI * 2, c = Math.cos(a), v = y + c * (c > 0 ? up : low); return [x + Math.sin(a) * w, v, z ?? Z(v) - .01] })
  skin(k, [R(.475, .33, .36), R(.462, .335, .36).map(p => [p[0], p[1], p[2] + .09]), R(.43, .34, .35, 1.6).map(p => [p[0], p[1], Math.max(p[2], Z(p[1]) + .02)]), R(.385, .325, .33, 1.86).map(p => [p[0], p[1], Math.max(p[2], Z(p[1]) - .05)])], { soft: true })
}
/** The D-5S gun, 85 mm, with its round cast shield, the visor over it and the bolted flange. y = 0 is the bore, z = 0 the pivot (z = 1.5 on the hull); tip: where the barrel ends. */
export function gunD5S(k, { tip = 3.55, visor = true } = {}) {
  k.at(0, 0, 0, () => { k.lathe([[.38, .24], [.408, .25], [.413, .34], [.41, .46], [.402, .58], [.383, .7], [.345, .8], [.29, .865], [.24, .89], [.2, .9]], { axis: 'z', n: 32, soft: true }); k.lathe([[.4, .252], [.3, .254]].reverse(), { axis: 'z', n: 24, m: 'ink' }) }, [0, 0, 0], [1, .9, 1])
  k.lathe([[.215, .87], [.215, .935], [.205, .945], [.12, .945], [.12, .99], [.106, 1.0], [.08, 1.0]], { axis: 'z', n: 26, hi: [1, 4] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .17, Math.cos(a) * .17, .945, () => k.lathe([[.022, 0], [.022, .016], [0, .022]], { axis: 'z', n: 6 })), PI / 6))
  // the visor: a bent sheet that stands clear of the shield, flatter than it, its corners well above the bore. Rows: [z, half width, height of the middle, how far the sides come down]
  if (visor) { const N = 12, TH = .016, P = [[.26, .405, .385, .2], [.42, .44, .405, .215], [.6, .435, .42, .18], [.76, .4, .425, .15]].map(([z, w, y, d]) => Array.from({ length: N + 1 }, (_, i) => { const t = i / N * 2 - 1, n = Math.hypot(2 * d * t, w); return { p: [w * t, y - d * t * t, z], n: [2 * d * t / n, w / n, 0] } })), at = (q, h) => q.p.map((v, i) => v + q.n[i] * h)
    k.one(() => {
      for (const [h, m, o] of [[TH, 'main', 1], [0, 'frame', -1]]) { A.begin(k, m); for (let i = 0; i < 3; i++) for (let j = 0; j < N; j++) { const q = [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]]; if (o < 0) q.reverse(); k.quad(...q.map(v => at(v, h)), q.map(v => v.n.map(x => x * o))) } }
      A.begin(k, 'main'); const edge = (a, b, n) => k.quad(at(a, 0), at(b, 0), at(b, TH), at(a, TH), n)
      for (let j = 0; j < N; j++) { edge(P[3][j], P[3][j + 1], [0, 0, 1]); edge(P[0][j + 1], P[0][j], [0, 0, -1]) } for (let i = 0; i < 3; i++) { edge(P[i][0], P[i + 1][0], [-1, 0, 0]); edge(P[i + 1][N], P[i][N], [1, 0, 0]) }
    })
    k.at(0, .288, .815, () => pipe(k, [[-.03, 0, 0], [-.03, .05, .01], [.03, .05, .01], [.03, 0, 0]], .012, 'main', 5)) }
  put(k, [.346, .164, .645], [.86, .4, .3], () => { k.lathe([[.036, -.02], [.034, .012], [.024, .014]], { n: 12 }); k.lathe([[.024, .013], [0, .014]], { n: 10, m: 'ink' }) })
  k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.95, .098], [1.3, .096], [2.2, .083], [tip - .16, .066], [tip - .155, .069], [tip, .069]], { n: 18, bore: .0425 }))
}

// ================================================================ SU-122
/** An open sheet through rows of points [x, y, z]; it looks away from the point `from`. soft: round, as cast metal. */
export function sheet(k, R, from, { m = 'main', soft = true } = {}) {
  const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }
  const F = R.slice(1).map((B, i) => B.slice(1).map((_, j) => { const P = [R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]], n = cross(sub(P[2], P[0]), sub(P[3], P[1])), d = sub(P[0].map((_, q) => (P[0][q] + P[1][q] + P[2][q] + P[3][q]) / 4), from), s = n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0 ? -1 : 1; return { P, s, n: n.map(v => v * s) } }))
  const N = (i, j) => { const v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) F[a]?.[b]?.n.forEach((x, q) => { v[q] += x }); return unit(v) }
  k.one(() => { A.begin(k, m); F.forEach((row, i) => row.forEach(({ P, s, n }, j) => { const Q = soft ? [N(i, j), N(i, j + 1), N(i + 1, j + 1), N(i + 1, j)] : Array(4).fill(unit(n)); if (s < 0) { P.reverse(); Q.reverse() } k.quad(...P, Q) })) })
}
/** The fighting room of the SU-122: as SU, its roof a hand higher. gun: the middle of the howitzer, [x, y, z] of its pivot; slot: half the width of the gap it moves in. */
export const SU122 = { ...SU, roof: 1.99, front: 1.093, back: -.17, foot: -.26, gun: [-.147, 1.36, 1.5], slot: .31 }
/** Tub and back half of the hull, the walls of the room; the front plate has a deep gap for the howitzer. Returns the ids of the left and the right wall. */
export function su122Hull(k) {
  const { roof: H, front: F, back: B, gun: [g], slot: w } = SU122, x = X(H), f = (a, b) => suFront(a, b)[0], L = g + w, R = g - w, ids = {}
  t34Tub(k, { front: [[2.48, .76], [2.24, .9], [1.7, .9], [1.7, 1.127]], beam: [[2.46, .846], [2.545, .8], [2.6, .74], [2.59, .7], [2.5, .64], [2.36, .64]] })
  A.prism(k, [[-.1, T34.shelf, T34.out], [-.1, T34.roof, T34.half], [T34.back, T34.roof, T34.half], [-2.725, T34.shelf, T34.out]], { b: .012 })
  k.one(() => {
    const o = { out: [0, .77, .64], th: .045 }
    panel(k, [f(L, .79), f(.9, .79), f(.9, 1.127), f(T34.out, 1.127), [x, H, F], [L, H, F]], o); panel(k, [f(R, .79), f(-.9, .79), f(-.9, 1.127), f(-T34.out, 1.127), [-x, H, F], [R, H, F]], o); panel(k, [f(R, .79), f(L, .79), f(L, .98), f(R, .98)], o)
  })
  for (const s of [1, -1]) panel(k, [[2.5, .78], [2.12, 1.127], [1.68, 1.127], [1.68, .74]].map(([z, y]) => [s * .9, y, z]), { out: [s, 0, 0], th: .01 })
  for (const [a, s] of [[L, -1], [R, 1]]) panel(k, [[2.3, .975], [1.9, 1.31], [1.68, 1.31], [1.68, .9], [2.3, .9]].map(([z, y]) => [a, y, z]), { out: [s, 0, 0], th: .01 })
  panel(k, [[L, H, F - .04], [R, H, F - .04], [R, .93, 1.5], [L, .93, 1.5]], { out: [0, .6, .8], th: .01, m: 'ink' })
  panel(k, [[x, H, F], [-x, H, F], [-x, H, B], [x, H, B]], { out: [0, 1, 0], th: .02, hi: [0] })
  for (const s of [1, -1]) { const P = suWall(s, SU122); ids[s] = panel(k, s > 0 ? P : P.reverse(), { out: [s, .3, 0], th: .045, hi: s > 0 ? [2, 3] : [0, 3] }).id; at(k, suSide(s, s > 0 ? 1.755 : 1.7, s > 0 ? .94 : .55), () => k.lathe([[.062, 0], [.062, .012], [.05, .03], [.022, .085], [0, .09]], { n: 14, hi: [1] })) }
  panel(k, [[-x, H, B], [x, H, B], [X(1.6), 1.6, -.21], [T34.out, T34.shelf, SU122.foot], [-T34.out, T34.shelf, SU122.foot], [-X(1.6), 1.6, -.21]], { out: [0, .1, -1], th: .02, hi: [0] })
  return ids
}
/** The fixed casting of the howitzer: two thick cheeks that stand out of the front plate beside the gap, one bridge between them at the roof, below them the bolted frame round the gap. */
export function su122Casting(k) {
  const { roof: H, gun: [g], slot: w } = SU122, P = [[1.06, H + .003], [1.4, H + .004], [1.66, H - .002], [1.82, 1.957], [1.925, 1.875], [1.995, 1.735], [2.035, 1.58], [2.055, 1.43], [2.055, 1.285]], foot = [H, 1.93, 1.85, 1.75, 1.64, 1.53, 1.43, 1.345, 1.287], wide = [.43, .445, .47, .495, .52, .533, .522, .475, .37]
  for (const s of [1, -1]) {
    const row = t => P.map(([z, y], i) => { const a = t * PI / 2, c = Math.cos(a) ** .62, q = Z(foot[i]) - .005; return [g + s * lerp(w, wide[i], Math.sin(a) ** 1.25), lerp(foot[i], y, c), lerp(q, z, c)] })
    sheet(k, [0, .3, .5, .66, .8, .91, 1].map(row), [g + s * .2, 1.4, 1.3]); const E = row(0)
    sheet(k, [E, E.map(([x, y, z]) => [x, lerp(y, 1.36, .22), lerp(z, 1.5, .22)])], [g + s * 2, 1.5, 1.5], { soft: false }); panel(k, [0, .5, .8, 1].map(t => row(t)[8]).concat([[g + s * w, 1.285, Z(1.285)]]), { out: [0, -1, 0], th: .012 })
    k.at(g + s * .405, 1.277, Z(1.277) + .035, () => box(k, .2, .024, .08, { b: 0 })); pipe(k, E.map(([x, y, z], i) => [x + s * .03, y + (i < 4 ? .002 : 0), z - .004]), .009, 'main', 4); k.at(g + s * .3, H + .004, 1.5, () => { box(k, .06, .03, .06, { b: .006 }); k.at(-s * .012, .002, .031, () => brick(k, .03, .02, .006, { m: 'ink' })) })
  }
  bent(k, P.slice(0, 3).reverse().map(([z, y]) => [z + .03, y - .001]), g - w - .005, g + w + .005, .03, { soft: true }); eye(k, g + .02, H, 1.2); k.one(() => { for (let i = 0; i < 5; i++) k.at(-.478 + i * .177, H + .004, 1.13, () => k.lathe([[.014, 0], [0, .004]], { n: 8, m: 'ink' })) })
  const o = (a, b) => suFront(g + a, b, .024)[0]; panel(k, [o(w, 1.5), o(.5, 1.5), o(.5, 1.22), o(.445, 1.05), o(.37, .945), o(.31, .91), o(-.31, .91), o(-.37, .945), o(-.445, 1.05), o(-.5, 1.22), o(-.5, 1.5), o(-w, 1.5), o(-w, 1.0), o(-.28, .975), o(.28, .975), o(w, 1.0)], { out: [0, .77, .64], th: .022 })
  k.one(() => { for (const [a, b] of [[.474, 1.315], [.446, 1.22], [.4, 1.075], [.315, .94], [0, .937], [-.315, .94], [-.4, 1.075], [-.446, 1.22], [-.474, 1.315]]) at(k, suFront(g + a, b, .024), () => k.lathe([[.023, 0], [.023, .014], [.012, .02], [0, .021]], { n: 8 })) })
}
/** A ring to lift by, its flat side to the left and right. */
const eye = (k, x, y, z) => pipe(k, [[x, y - .01, z - .026], [x, y + .035, z - .03], [x, y + .062, z], [x, y + .035, z + .03], [x, y - .01, z + .026]], .01, 'main', 5)
/** The howitzer M-30S, 122 mm: a curved shield that turns in the gap, on it the box round the recoil gear with its sloping front of two plates, the short plain barrel. y = 0 is the bore, z = 0 the pivot; tip: where the barrel ends. */
export function gunM30S(k, { tip = 2.256 } = {}) {
  const arc = (a, r) => [Math.cos(a * PI / 180) * r, Math.sin(a * PI / 180) * r]; bent(k, [[-58, .53], [-45, .53], [-30, .53], [-15, .53], [0, .53], [15, .55], [30, .6], [42, .645], [52, .68]].map(([a, r]) => arc(a, r)).concat([[.3, .622], [.2, .7], [.16, .725]]), -.24, .24, .03, { soft: true, inner: 'frame' }); for (const s of [1, -1]) bent(k, [[-58, .505], [-40, .505], [-20, .505], [0, .505], [20, .535], [36, .59], [48, .635], [58, .68]].map(([a, r]) => arc(a, r)), s * .268 - .024, s * .268 + .024, .02, { soft: true, inner: 'frame' })
  // the box: half its width and how far it reaches, by height
  const L = [[.345, .09, 1.165], [.31, .125, 1.188], [.247, .143, 1.23], [.115, .163, 1.318], [-.02, .174, 1.42], [-.06, .175, 1.44], [-.2, .152, 1.445], [-.29, .095, 1.445], [-.33, .03, 1.445]], up = (y, t) => (y < 0 ? y * lerp(.6, 1, t) : y)
  const row = (z, t) => [...L.map(([y, w]) => [w, up(y, t), z]), ...[...L].reverse().map(([y, w]) => [-w, up(y, t), z])], front = [...L.map(([y, w, z]) => [w, y, z]), ...[...L].reverse().map(([y, w, z]) => [-w, y, z])]
  skin(k, [row(.42, 0), row(.95, 1), front], { hi: [17] })
  const q = (i, j, d) => [...L.slice(i, j).map(([y, w, z]) => [w + .004, y, z + d]), ...L.slice(i, j).reverse().map(([y, w, z]) => [-w - .004, y, z + d])]
  panel(k, q(0, 3, .024), { out: [0, .5, .8], th: .026 }); panel(k, q(2, 4, .034), { out: [0, .6, .8], th: .036 });   const slope = y => 1.318 + (.115 - y) * .7556, hole = (a, b, z) => Array.from({ length: 9 }, (_, i) => { const t = (a + (b - a) * i / 8) * PI / 180, y = Math.sin(t) * .098 - .002; return [Math.cos(t) * .098, y, z(y)] }), S = y => slope(y) + .014, F = y => 1.462
  panel(k, [[-.167, .115, S(.115)], [-.178, -.02, S(-.02)], ...hole(190, -10, S), [.178, -.02, S(-.02)], [.167, .115, S(.115)]], { out: [0, .6, .8], th: .02 }); panel(k, [...L.slice(4).map(([y, w]) => [w + .004, y, F(y)]), ...L.slice(4).reverse().map(([y, w]) => [-w - .004, y, F(y)]), ...hole(190, 350, F)], { out: [0, 0, 1], th: .022 })
  panel(k, [[-.12, .11, S(.11) - .006], [.12, .11, S(.11) - .006], [.12, -.02, S(-.02) - .006], [-.12, -.02, S(-.02) - .006]], { out: [0, .6, .8], th: .004, m: 'ink' }); panel(k, [[-.12, -.02, 1.455], [.12, -.02, 1.455], [.12, -.12, 1.455], [-.12, -.12, 1.455]], { out: [0, 0, 1], th: .004, m: 'ink' })
  for (const s of [1, -1]) put(k, [s * .085, .3, 1.222], [0, .55, .83], () => k.lathe([[.02, 0], [.016, .012], [0, .014]], { n: 8 }))
  k.one(() => { for (const s of [1, -1]) { for (const [y, z] of [[-.13, .81], [-.13, 1.235]]) put(k, [s * .163, y, z], [s * .98, -.18, 0], () => { k.lathe([[.036, 0], [.036, .008], [.024, .01]], { n: 12 }); k.lathe([[.024, .008], [.024, .03], [.012, .036], [0, .036]], { n: 6 }) }); for (const [y, z] of [[.265, 1.06], [.12, 1.215]]) put(k, [s * (y > .2 ? .144 : .168), y, z], [s, .1, 0], () => k.lathe([[.013, 0], [.01, .01], [0, .011]], { n: 7 })) } })
  for (const s of [1, -1]) put(k, [s * .135, -.035, 1.462], [0, 0, 1], () => k.lathe([[.02, 0], [.018, .012], [0, .016]], { n: 8 })); put(k, [0, .512, .44], [0, .76, .65], () => { k.lathe([[.076, -.02], [.074, .012], [.056, .026], [.052, .05], [0, .052]], { n: 16, hi: [3] }) }); eye(k, 0, .345, .56)
  k.moving('recoil', [0, 0, .9], () => A.barrel(k, [[1.2, .084], [1.6, .081], [tip - .02, .078], [tip, .076]], { n: 20, bore: .061 }))
}
/** The roof: the tower of the panorama sight with its lids, the fan's low dome, the hatch, the tall periscope of the commander; on the front plate the driver's hatch with its hooded slit, two small lids above it, a round plug. */
export function su122Roof(k) {
  const H = SU122.roof; k.at(.19, H, 0, () => {
    const low = [[0, 1.09], [.31, 1.09], [.345, 1.05], [.325, .5], [.28, .45], [0, .45]], top = [[0, .99], [.245, .99], [.275, .96], [.25, .63], [.215, .59], [0, .59]]; A.shell(k, [A.slice(low, -.01), A.slice(top, .14), A.slice(top.map(([x, z]) => [x * .9, lerp(z, .8, .1)]), .152)], { b: 0 })
    put(k, [.005, .062, 1.045], [0, .1, .15], () => { k.plate([[-.185, -.07], [-.165, -.09], [.165, -.09], [.185, -.07], [.185, .05], [.165, .07], [-.165, .07], [-.185, .05]], .02, { b: .005 }); k.at(-.135, .02, 0, () => k.lathe([[.026, 0], [.024, .014], [.012, .024], [0, .025]], { n: 10 })) })
    k.one(() => { k.at(.015, .147, .965, () => box(k, .24, .02, .05, { b: 0 })); for (const x of [-.07, .01, .09]) k.at(x, .15, .985, () => box(k, .04, .024, .02, { m: 'ink', b: 0 })); for (const s of [1, -1]) k.at(s * .17, .15, .9, () => k.lathe([[.026, 0], [.02, .012], [0, .014]], { n: 9 })) })
    for (const s of [1, -1]) { put(k, [s * .318, .068, .79], [s * .15, .07, 0], () => k.plate([[-.2, -.06], [.2, -.06], [.165, .075], [-.165, .075]], .024, { b: .006 })); k.one(() => { for (const z of [.86, .885, .91, .935]) k.at(s * .268, .155, z, () => k.lathe([[.02, -.011], [.025, 0], [.02, .011]], { axis: 'z', n: 8 })); pipe(k, [[s * .275, .16, .945], [s * .3, .135, 1.0], [s * .345, .03, 1.035]], .01, 'main', 5) }) }
  })
  k.at(.315, H, .03, () => k.lathe([[.215, 0], [.21, .025], [.18, .058], [.12, .082], [.05, .092], [0, .094]], { n: 24, soft: true }))
  k.at(-.3, H, .1, () => { k.plate(A.oblong(.64, .48, .03), .022, { b: .006 }); for (const x of [-.2, .22]) k.at(x, .018, .25, () => box(k, .1, .034, .07, { b: .006 })); k.at(-.13, .03, .1, () => { box(k, .13, .06, .1, { b: .008 }); k.at(0, .005, .051, () => { brick(k, .1, .042, .006, { m: 'ink' }); k.at(0, -.004, .003, () => brick(k, .05, .018, .006)) }) }); k.at(-.25, .02, .1, () => k.lathe([[.04, 0], [.04, .03], [.03, .05], [0, .052]], { n: 10 })); k.at(.12, .024, -.08, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06))) })
  k.at(-.74, H, .9, () => { k.lathe([[.118, 0], [.118, .012], [.106, .022], [.084, .026], [.083, .05], [.079, .15], [.072, .212], [.06, .234], [0, .24]], { n: 20, hi: [1, 6] }); k.at(-.016, .15, .073, () => k.lathe([[.026, 0], [0, .005]], { axis: 'z', n: 12, m: 'ink' })) })
  // driver: his lid is high and narrow, a hooded slit in it; above it a lid with a ball plug, at the edge of the roof a second slit
  at(k, suFront(.545, 1.497), () => {
    k.plate([[-.18, -.2], [-.172, -.25], [-.14, -.28], [.14, -.28], [.172, -.25], [.18, -.2], [.18, .135], [-.18, .135]], .034, { b: .008 }); k.at(0, .012, .195, () => k.plate([[-.165, -.05], [.165, -.05], [.165, .03], [.14, .05], [-.14, .05], [-.165, .03]], .02, { b: .005 })); k.at(0, .034, .14, () => lx3(k, .155))
    k.at(.033, .034, .068, () => { A.prism(k, [[-.065, 0], [.075, 0], [.07, .05], [.04, .07], [-.03, .07], [-.065, .05]], { w: .2, b: .014 }); k.at(0, .028, -.068, () => brick(k, .16, .04, .012, { m: 'ink' })) }); k.at(-.118, .034, .075, () => box(k, .09, .03, .1, { b: .006 })); k.at(.005, .035, -.155, () => k.plate([[-.145, -.05], [-.12, -.075], [.13, -.075], [.145, -.04], [.14, .05], [.02, .075], [-.1, .06]], .01, { b: 0 })); k.at(-.11, .035, -.13, () => k.lathe([[.024, 0], [.02, .02], [0, .024]], { n: 9 }))
  })
  at(k, suFront(.545, 1.296), () => box(k, .37, .03, .04, { b: .006 }))
  at(k, suFront(.475, 1.757), () => { k.plate([[-.09, -.11], [-.07, -.135], [.07, -.135], [.09, -.11], [.085, .135], [-.085, .135]], .024, { b: .006 }); k.at(.005, .034, .085, () => box(k, .15, .05, .085, { b: .01 })); k.at(.005, .03, .038, () => brick(k, .13, .03, .012, { m: 'ink' })); k.at(-.008, .02, -.02, () => k.lathe([[.048, 0], [.046, .014], [.036, .036], [.02, .05], [0, .054]], { n: 14, soft: true })) })
  at(k, suFront(.68, 1.935), () => { k.plate([[-.14, -.07], [-.125, -.1], [-.09, -.12], [.09, -.12], [.125, -.1], [.14, -.07], [.14, .05], [-.14, .05]], .018, { b: .005 }); k.at(0, .034, .048, () => box(k, .25, .05, .1, { b: .01 })); k.at(0, .024, -.024, () => box(k, .2, .03, .06, { b: .006 })); k.at(0, .03, -.056, () => brick(k, .14, .022, .012, { m: 'ink' })) })
  at(k, suFront(-.895, 1.668), () => { k.lathe([[.052, 0], [.052, .008], [.022, .012], [.019, .02], [0, .02]], { n: 14 }) })
}
const lx3 = (k, w) => k.one(() => { for (const x of [-.12, -.04, .04, .12]) k.at(x, 0, 0, () => k.lathe([[0, -.034], [.02, -.034], [.02, .034], [0, .034]], { axis: 'x', n: 7 })); k.at(0, 0, 0, () => k.rod(.012, w * 2, { axis: 'x', m: 'metal', n: 5 })) })
/** On its walls and shelves: two long rods on the left, a rail and two thick tubes for the brush on the right, the aerial's pot, the tool box with lamp and horn, ropes on the left, spurs for the track on the right, drums in pairs, a rail across the back. */
export function su122Stowage(k) {
  const q = (s, y, d) => z => suSide(s, y, z, d)[0]
  for (const [y, z0, z1] of [[1.555, 1.6, -.12], [1.487, 1.62, -.14]]) { const p = q(1, y, .05); pipe(k, [p(z0), p(z1)], .013, 'main', 6) }
  for (const z of [1.5, .72, -.08]) at(k, suSide(1, 1.535, z), () => box(k, .03, .065, .06, { b: .006 })); for (const z of [1.17, .14]) { pipe(k, [suSide(1, 1.5, z, .032)[0], suSide(1, 1.345, z, .032)[0]], .016, 'main', 6) }
  { const p = q(-1, 1.58, .05), a = q(-1, 1.485, .05), b = q(-1, 1.415, .05); pipe(k, [p(1.5), p(-.13)], .012, 'main', 6); pipe(k, [a(1.5), a(-.13)], .026, 'main', 8); pipe(k, [b(1.5), b(-.13)], .028, 'main', 8); k.at(...suSide(-1, 1.45, 1.5, .05)[0], () => { k.lathe([[0, -.03], [.06, -.03], [.062, .03], [.045, .045], [0, .045]], { axis: 'z', n: 14, m: 'frame' }) })
    for (const z of [1.42, .7, -.05]) at(k, suSide(-1, 1.58, z), () => box(k, .03, .06, .06, { b: .006 })); for (const z of [1.02, .18]) pipe(k, [suSide(-1, 1.54, z, .005)[0], suSide(-1, 1.525, z, .075)[0], suSide(-1, 1.375, z, .085)[0], suSide(-1, 1.345, z, .005)[0]], .01, 'main', 5) }
  at(k, suSide(-1, 1.88, .98), () => box(k, .09, .1, .06, { b: .008 })); k.at(-1.12, 1.835, .98, () => { k.lathe([[0, -.035], [.014, -.033], [.014, -.022], [.05, -.008], [.066, .02], [.066, .165], [.054, .17]], { n: 16, hi: [5] }); k.lathe([[.054, .155], [0, .156]], { n: 12, m: 'ink' }); k.lathe([[.022, .14], [.022, .195], [.014, .205], [.014, .225], [.026, .24], [.022, .262], [0, .272]], { n: 10, m: 'accent' }) })
  kit(k, [1.395, 1.14, 1.35], [0, 1, 0], () => A.bin(k, .2 * M, .195 * M, 1.26 * M, { straps: 0, lidH: .05 })); k.one(() => { for (const z of [1.83, .91]) k.at(1.5, 1.31, z, () => box(k, .014, .07, .05, { m: 'frame', b: 0 })) })
  k.at(1.33, 1.14, 1.78, () => { beam(k, [-.06, .12, -.02], [0, .31, .0], .05, .02); k.at(0, .41, .04, () => { k.lathe([[0, -.11], [.045, -.1], [.08, -.07], [.1, -.02], [.104, .005], [.11, .014], [.11, .034], [.095, .038]], { axis: 'z', n: 20, hi: [4] }); k.lathe([[.092, .034], [.05, .05], [0, .054]], { axis: 'z', n: 18, m: 'glass' }) }) })
  k.at(1.27, 1.4, 1.62, () => { k.lathe([[0, -.06], [.035, -.05], [.04, 0], [.056, .02], [.056, .035], [.04, .04], [0, .036]], { axis: 'z', n: 12, hi: [3] }) })
  const loop = (p, d) => k.at(...p, () => k.tube([[0, 0, -d * .13], [.04, 0, -d * .05], [.05, 0, d * .03], [.025, 0, d * .1], [-.025, 0, d * .1], [-.05, 0, d * .03], [-.04, 0, -d * .05], [0, 0, -d * .13]], .019, { n: 5, m: 'metal', step: 2 }))
  A.cable(k, [suFront(.79, .99, .09)[0], suFront(.93, 1.09, .07)[0], suFront(1.12, 1.18, .05)[0], suFront(1.25, 1.24, .035)[0], [1.31, 1.25, 1.95], [1.285, 1.22, 1.72], [1.275, 1.19, .9], [1.3, 1.17, .3], [1.38, 1.165, -.3], [1.42, 1.165, -.95]], { r: .02, eyes: false, step: 2 }); loop([1.42, 1.17, -1.05], -1); loop(suFront(.74, .96, .1)[0], 1)
  A.cable(k, [[.64, .66, -2.95], [.82, .83, -3.1], [1, .99, -3.17], [1.16, 1.09, -3.14], [1.3, 1.17, -2.93], [1.36, 1.168, -2.5], [1.37, 1.165, -1.3]], { r: .02, eyes: false, step: 2 }); k.at(.585, .61, -2.91, () => { k.lathe([[.0, -.03], [.045, -.03], [.05, 0], [.045, .03], [0, .03]], { axis: 'z', n: 12, m: 'metal' }) }); beam(k, [.525, .63, -2.9], [.6, .6, -2.9], .05, .05)
  for (const [a, b] of [[.92, .3], [.2, -.42]]) { k.one(() => { k.at(-1.385, 1.152, (a + b) / 2, () => box(k, .2, .024, a - b, { m: 'frame', b: 0 })); for (let z = a - .05; z > b; z -= .09) { k.at(-1.385, 1.18, z, () => box(k, .2, .035, .05, { m: 'metal', b: 0 })); for (const x of [-1.455, -1.385, -1.315]) k.at(x, 1.225, z, () => box(k, .03, .06, .04, { m: 'metal', b: 0 })) } }); for (const z of [a - .14, b + .14]) pipe(k, [[-1.49, 1.15, z], [-1.49, 1.25, z], [-1.28, 1.265, z], [-1.27, 1.15, z]], .012, 'main', 5) }
  for (const z of [-.6, -.86]) pipe(k, [-90, -40, 10, 60, 100, 140].map(a => [-1.36 + Math.sin(a * PI / 180) * .02, 1.27 + Math.sin(a * PI / 180) * .1, z + Math.cos(a * PI / 180) * .1]), .016, 'metal', 5)
  sheet(k, [[-1.33, 1.16, 1.13], [-1.3, 1.22, 1.1], [-1.25, 1.33, 1.05], [-1.235, 1.38, 1.02]].map(([x, y, z], i) => [[x - .06, y, z - .06], [x - .02, y, z + .03], [x + .05, y, z + .1 - i * .012]]), [0, 1.2, .6]); pipe(k, [[-1.27, 1.3, 1.06], [-1.31, 1.27, .8], [-1.33, 1.22, .3]], .018, 'trim', 6)
  for (const s of [1, -1]) for (const z of [-.5, -1.56]) k.at(0, .055, 0, () => t34Drum(k, s, z, 1.03, .178)); k.one(() => { for (const s of [1, -1]) for (const z of [-.747, -1.283, -1.807, -2.343]) { beam(k, [s * 1.12, 1.27, z], [s * 1.3, 1.335, z], .035, .03); k.at(s * 1.43, 1.53, z, () => box(k, .022, .07, .03, { b: 0 })) } })
  { const p = x => [x, 1.875, -.245]; pipe(k, [p(.9), p(-.9)], .012, 'main', 6); for (const x of [.84, 0, -.85]) k.at(x, 1.865, -.215, () => box(k, .025, .045, .06, { b: 0 })) }
}
/** The sloping back plate with its round lid, two armoured hoods for the exhausts, seven bolts along the foot. */
export function su122Back(k) {
  const D = [[.022, 0], [.019, .014], [0, .02]], dot = (x, y) => at(k, onBack(x, y), () => k.lathe(D, { n: 6 }))
  at(k, onBack(0, 1.255), () => {
    k.lathe([[.282, 0], [.282, .008], [.276, .013], [0, .014]], { n: 30, hi: [1] }); k.one(() => { for (const a of [0, 1, 2, 3, 5, 6, 7]) k.at(Math.sin(a * PI / 4) * .236, .013, Math.cos(a * PI / 4) * .236, () => k.lathe(D, { n: 6 })) })
    pipe(k, [[-.075, .014, .12], [-.05, .045, .15], [.05, .045, .15], [.075, .014, .12]], .008, 'main', 5); k.at(0, .03, -.235, () => k.lathe([[0, -.115], [.024, -.112], [.03, -.1], [.03, .1], [.024, .112], [0, .115]], { axis: 'x', n: 10 })); k.at(0, 0, -.3, () => k.plate([[-.115, -.05], [.115, -.05], [.12, .05], [-.12, .05]], .02, { b: .006 }))
  })
  for (const s of [1, -1]) {
    at(k, onBack(s * .51, 1.255), () => {
      for (const e of [1, -1]) { k.at(e * .125, 0, -.03, () => k.plate([[-.04, -.155], [.04, -.155], [.04, .12], [.025, .14], [-.04, .14]], .018, { b: .004 })); k.one(() => { for (const z of [-.13, -.03, .07]) k.at(e * .128, .018, z, () => k.lathe(D, { n: 6 })) }) }
      const arch = (r, h, z) => Array.from({ length: 9 }, (_, i) => { const a = i * PI / 8; return [Math.cos(a) * r, Math.sin(a) * h, z] }), R = [arch(.06, .012, .175), arch(.085, .055, .15), arch(.098, .1, .08), arch(.104, .135, -.03), arch(.108, .158, -.165)]; sheet(k, R, [0, -.1, 0]); sheet(k, [R[4], arch(.083, .132, -.165), arch(.08, .128, -.05)], [0, .05, -3], { m: 'frame' })
      k.at(0, .062, -.1, () => k.lathe([[0, -.02], [.045, -.02], [.055, -.02], [.055, .03], [.05, .04], [0, .04]].map(([r, t]) => [r, t]), { axis: 'z', n: 14, m: 'metal' })); k.at(0, .05, -.155, () => k.lathe([[0, -.06], [.05, -.06], [.06, -.055], [.06, .1], [0, .1]], { axis: 'z', n: 14, m: 'metal' })); k.at(0, .05, -.217, () => k.lathe([[.048, 0], [.0, .002]], { axis: 'z', n: 12, m: 'ink' }))
    })
    dot(s * .51, 1.435); k.one(() => { for (const [x, y] of [[.875, 1.52], [.96, 1.442], [1.045, 1.364], [1.13, 1.286], [1.215, 1.208], [1.05, 1.2], [.88, 1.195], [.9, 1.075], [.9, .955], [.18, .945], [.36, .945], [.54, .945]]) dot(s * x, y); for (const [x, y] of [[.335, 1.345], [.42, 1.11]]) at(k, onBack(s * x, y), () => box(k, .02, .03, .03, { m: 'metal', b: 0 })) })
    put(k, [s * .72, .925, -2.955], [0, .2, -.98], () => { k.lathe([[0, -.05], [.03, -.05], [.03, .05], [0, .05]], { axis: 'x', n: 8 }); k.at(0, .0, .05, () => box(k, .07, .03, .1, { b: .008 })) }); put(k, [s * .525, .72, -2.77], [0, -.707, -.707], () => towHook(k), [0, 1, 0])
  }
  dot(0, .945); beam(k, [-.93, .905, -2.965], [.93, .905, -2.965], .03, .045, { up: [0, .74, -.67] })
}

// ================================================================ SU-100
/** The fighting room of the SU-100: longer than that of the SU-85, its back wall almost upright. gun: pivot of the gun; dome: the middle of the commander's tower, [x, z]. */
export const SU100 = { ...SU, roof: 1.955, front: 1.134, back: -.3, foot: -.36, gun: [-.16, 1.475, 1.5], dome: [-.87, .66] }
/** Hull and room; returns the ids of the left wall (1), the right wall (-1) and the front plate (0). */
export function su100Hull(k) {
  const { roof: H, front: F, back: B, foot } = SU100, x = X(H), ids = {}; suHull(k)
  ids[0] = panel(k, [suFront(-T34.out, T34.shelf)[0], suFront(T34.out, T34.shelf)[0], [x, H, F], [-x, H, F]], { out: [0, .77, .64], th: .045, hi: [1] }).id; panel(k, [[x, H, F], [-x, H, F], [-x, H, B], [x, H, B]], { out: [0, 1, 0], th: .02, hi: [0] })
  for (const s of [1, -1]) { const P = suWall(s, SU100); ids[s] = panel(k, s > 0 ? P : P.reverse(), { out: [s, .3, 0], th: .045, hi: s > 0 ? [2, 3] : [0, 3] }).id }
  // the weld along the end of the thick front plate
  for (const s of [1, -1]) { const q = y => suSide(s, y, Z(y) - .05)[0]; painted(k, ids[s], () => seam(k, q(1.15), q(H - .015), [s * .94, .342, 0], .014, 'frame')) }
  panel(k, [[-x, H, B], [x, H, B], [T34.out, T34.shelf, foot], [-T34.out, T34.shelf, foot]], { out: [0, .1, -1], th: .02, hi: [0] })
  return ids
}
/** The commander's tower in the right wall: a cast drum with five slits that runs down outside the wall and narrows there, the lid in two halves, a periscope, a grip across the drum. */
export function su100Dome(k, { slits = [-7, 65, 137, 209, 281] } = {}) {
  const { roof: H, dome: [x, z] } = SU100; k.at(x, 0, z, () => {
    k.lathe([[.3, 1.27], [.332, 1.38], [.352, 1.478], [.38, 1.62], [.4, 1.762], [.406, 1.768], [.406, 1.782], [.402, 1.788], [.4, 1.96], [.392, 2.15], [.384, 2.175], [.37, 2.186], [.352, 2.19], [.352, 2.2], [.335, 2.208], [0, 2.212]], { n: 28, hi: [5, 9, 13] })
    k.one(() => { for (const d of slits) { const a = d * PI / 180; k.at(-Math.sin(a) * .398, 2.085, Math.cos(a) * .398, () => { box(k, .15, .045, .02, { b: .004 }); k.at(0, 0, .011, () => brick(k, .12, .014, .006, { m: 'ink' })) }, [0, -a, 0]) } })
    const c = .5; k.at(0, 2.21, 0, () => { k.at(0, .006, 0, () => box(k, .03, .018, .68, { b: .004 })); for (const s of [1, -1]) for (const e of [1, -1]) { k.at(s * .215, .02, e * .19, () => k.rod(.021, .1, { axis: 'z', n: 7 })); k.at(s * .15, .012, e * .19, () => box(k, .12, .012, .016, { b: 0 })) } }, [0, c, 0])
    k.at(-.03, 2.205, .17, () => { k.lathe([[.085, 0], [.085, .014], [.07, .02], [0, .02]], { n: 14 }); k.at(0, .05, 0, () => box(k, .13, .075, .11, { b: .01 })); k.at(0, .055, .056, () => brick(k, .1, .045, .006, { m: 'ink' })) })
    pipe(k, [[-.3, 1.735, -.24], [-.38, 1.735, -.2], [-.43, 1.735, -.08], [-.43, 1.735, .08], [-.38, 1.735, .2], [-.3, 1.735, .24]], .012, 'main', 5)
  })
  k.at(x + .03, H, z, () => k.lathe([[.45, 0], [.44, .008], [.4, .016]], { n: 26 }))
}
/** Two fans under domes like bells that grow into one another; the gap for the air is open below the rim. */
export const su100Fans = k => { for (const [x, z] of [[-.785, -.08], [-.44, .03]]) k.at(x, SU100.roof, z, () => { k.lathe([[.15, 0], [.15, .035]], { n: 18, m: 'ink' }); k.lathe([[.14, .036], [.194, .036], [.197, .044], [.184, .07], [.152, .1], [.112, .138], [.076, .175], [.038, .198], [0, .204]], { n: 22, hi: [2], soft: true }); k.at(0, .018, .13, () => box(k, .2, .034, .05, { b: 0 })) }) }
const coil = (k, a, l, r = .022) => k.one(() => { k.at(0, 0, 0, () => k.rod(r * .7, l, { axis: a, n: 6, m: 'metal' })); for (let i = 0; i < 3; i++) { const t = (i - 1) * l / 3.2; k.at(a === 'x' ? t : 0, 0, a === 'z' ? t : 0, () => k.lathe([[r, -l * .13], [r * 1.12, 0], [r, l * .13]], { axis: a, n: 7 })) } })
/** The roof: the two lids over the gunner's sight, the raised box over the breech, the big lid at the back with its two hinges, stops for the lids, a round cap, a grip, the domes, the tower. back: the second half of the big lid, in the back wall, as built until February 1945. */
export function su100Roof(k, { back = false } = {}) {
  const H = SU100.roof, B = SU100.back
  k.at(.3, H, .79, () => { for (const s of [1, -1]) k.at(s * .149, 0, 0, () => k.plate(A.oblong(.292, .54, .03), .02, { b: .005 })); k.at(.155, .02, .05, () => k.plate([[-.1, -.13], [.1, -.13], [.1, .13], [-.1, .13]], .008, { b: 0 })); k.at(-.03, .022, -.02, () => k.lathe([[.024, 0], [.02, .008], [0, .01]], { n: 8 })); for (const s of [1, -1]) for (const z of [-.15, .15]) k.at(s * .31, .012, z, () => { box(k, .09, .026, .11, { b: .006 }); k.at(0, .026, 0, () => coil(k, 'z', .13)) }) })
  k.at(.155 + .3, H + .03, .86, () => { box(k, .14, .05, .1, { b: .008 }); k.at(0, .002, .051, () => brick(k, .1, .03, .006, { m: 'ink' })) })
  k.at(-.225, H, .745, () => { const o = (w, l) => [[-w, -l], [w, -l], [w, l], [-w, l]]; k.loft([{ y: -.01, p: o(.165, .32) }, { y: .03, p: o(.14, .3) }, { y: .045, p: o(.115, .28) }]); for (const z of [.17, -.14]) k.at(0, .044, z, () => k.lathe([[.06, 0], [.06, .003], [.048, .004], [0, .004]], { n: 16, hi: [1] })) })
  k.one(() => { for (const x of [.6, 0]) k.at(x, H + .02, .415, () => { box(k, .07, .04, .05, { b: .004 }); k.at(.02, .02, 0, () => box(k, .014, .05, .04, { b: 0 })) }) })
  k.at(.115, H, -.065, () => {
    k.plate([[-.39, -.235], [.385, -.235], [.385, .19], [.35, .235], [-.355, .235], [-.39, .19]], .018, { b: .005 }); k.at(.2, .024, .235, () => { box(k, .22, .03, .09, { b: .006 }); k.at(0, .02, 0, () => coil(k, 'x', .2, .026)) })
    k.at(-.2, .024, .235, () => { box(k, .2, .03, .1, { b: .006 }); k.at(.04, .025, 0, () => coil(k, 'x', .09, .026)); for (const x of [-.03, -.085]) k.at(x, .03, 0, () => box(k, .022, .05, .1, { b: 0 })) }); k.at(-.045, .018, -.11, () => { k.lathe([[.055, 0], [.05, .014], [.03, .022], [.028, .05], [0, .052]], { n: 12 }); k.at(0, .05, 0, () => k.lathe([[.016, 0], [0, .003]], { n: 8, m: 'ink' })) })
  })
  k.at(.8, H, -.175, () => { k.lathe([[.095, 0], [.09, .01], [.05, .02], [0, .022]], { n: 18, hi: [1] }); k.at(0, .02, 0, () => k.lathe([[.018, 0], [0, .003]], { n: 8, m: 'ink' })); k.one(() => { for (const x of [-.1, .05]) k.at(x, .02, .1, () => k.rod(.01, .05, { axis: 'x', n: 5 })) }) })
  pipe(k, [[-.42, H, -.235], [-.43, H + .045, -.24], [-.94, H + .045, -.24], [-.95, H, -.235]], .012, 'main', 5); k.one(() => { for (const x of [.235, .035, -.165, -.37, -.575]) k.at(x, H - .012, SU100.front + .035, () => k.lathe([[.021, 0], [.019, .02], [0, .024]], { n: 6 })) })
  put(k, [-.36, 1.755, B - .035], [0, .1, -1], () => k.lathe([[.05, 0], [.048, .012], [.03, .04], [0, .048]], { n: 12, hi: [1] })); pipe(k, [[-.56, 1.76, B - .01], [-.57, 1.76, B - .06], [-.76, 1.76, B - .06], [-.77, 1.76, B - .01]], .011, 'main', 5)
  if (back) put(k, [.115, 1.83, B - .01], [0, .1, -1], () => { k.plate([[-.39, -.1], [.39, -.1], [.39, .1], [-.39, .1]], .018, { b: .005 }); for (const x of [-.2, .2]) k.at(x, .02, -.1, () => { box(k, .15, .02, .06, { b: .005 }); k.at(0, .02, 0, () => coil(k, 'x', .14)) }) })
}
/** The fixed casting of the D-10S and its bolted frame: flat above, level with the roof, round below, on its right side a groove for the key at every bolt. */
export function su100Mount(k) {
  const o = (x, y, d = .032) => suFront(x, y, d)[0]; panel(k, [o(-.6, 1.93), o(-.685, 1.62), o(-.715, 1.38), o(-.69, 1.22), o(-.6, 1.125), o(-.45, 1.075), o(-.2, 1.055), o(.05, 1.07), o(.2, 1.12), o(.27, 1.2), o(.29, 1.34), o(.285, 1.93)], { out: [0, .77, .64], th: .03, hi: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] })
  const P = Array.from({ length: 19 }, (_, i) => { const a = i / 18 * PI; return o(-.205 - Math.cos(a) * .435, 1.5 - Math.sin(a) ** .8 * .36, .035) }); panel(k, P, { out: [0, .77, .64], th: .004, m: 'ink' })
  const R = (w, t, up, low, z, c = -.19) => Array.from({ length: 30 }, (_, i) => { const a = i / 30 * PI * 2, s = Math.sin(a), q = Math.cos(a), y = Math.min(1.49 + q * (q > 0 ? up : low), 1.94); return [c + Math.sign(s) * Math.abs(s) ** .8 * (q > 0 ? lerp(w, t, q ** 2) : w), y, z ? Math.max(z, Z(y) + .01) : Z(y)] })
  skin(k, [R(.445, .4, .5, .35), R(.44, .4, .49, .35).map(p => [p[0], p[1], p[2] + .07]), R(.415, .37, .455, .345, 1.58), R(.395, .33, .42, .34, 1.68), R(.365, .3, .32, .335, 1.78), R(.345, .28, .26, .33, 1.86), R(.3, .25, .22, .3, 2.12)], { soft: true })
  const side = [[-.648, 1.885], [-.662, 1.764], [-.675, 1.653], [-.682, 1.532], [-.685, 1.415], [-.68, 1.305]], foot = [[-.645, 1.2], [-.55, 1.135], [-.41, 1.1], [-.26, 1.088], [-.1, 1.09], [.05, 1.108], [.17, 1.15], [.235, 1.225], [.245, 1.87]]
  k.one(() => { for (const [x, y] of [...side, ...foot]) at(k, suFront(x, y, .032), () => k.lathe([[.021, 0], [.019, .018], [0, .023]], { n: 6 })) }); // where the right side of the casting lies, by height and depth
  const W = [[0, .445, .5, .35], [.08, .44, .49, .35], [1.58, .415, .455, .345], [1.68, .395, .42, .34], [1.78, .365, .32, .335], [1.86, .345, .26, .33], [2.12, .3, .22, .3]], skinAt = (y, z) => { const w = W.map(([q, ...r], i) => [i < 2 ? Z(y) + q : Math.max(q, Z(y) + .07 + i * .01), ...r]), i = Math.max(1, w.findIndex((r, j) => j && r[0] >= z)) - 1, t = (z - w[i][0]) / (w[i + 1][0] - w[i][0]), [a, up, low] = [1, 2, 3].map(j => lerp(w[i][j], w[i + 1][j], t)), q = Math.min(1, Math.abs(y - 1.49) / (y > 1.49 ? up : low)); return -.19 - Math.sqrt(1 - q * q) ** .8 * a }
  for (const [, y] of side.slice(1, 5)) pipe(k, [0, .3, .6, 1].map(t => { const v = y + .01 + t * .15, z = Z(y) + .03 + t * .1; return [skinAt(v, z) + .003, v, z] }), .013, 'frame', 5)
}
/** The gun D-10S, 100 mm: a cast pot that widens on the left round the sight and is cut away below it, a flange with six bolts, a bent sheet above with a flat wing on the left, the long plain barrel. y = 0 is the bore, z = 0 the pivot. white: the left half of the pot painted white. */
export function gunD10S(k, { tip = 4.82, white = false } = {}) {
  const P = [[.52, 0], [.52, .12], [.49, .2], [.4, .265], [.27, .3], [.1, .315], [-.1, .305], [-.24, .262], [-.34, .18], [-.372, .05], [-.376, -.1], [-.366, -.2], [-.32, -.28], [-.2, -.332], [0, -.345], [.14, -.34], [.25, -.315], [.305, -.28], [.325, -.232], [.42, -.225], [.49, -.185], [.52, -.1]], n = 36
  const ray = a => { const c = Math.cos(a), s = Math.sin(a); let r = 0; P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length], d = c * (v - y) - s * (u - x); if (!d) return; const t = (x * (v - y) - y * (u - x)) / d, w = (x * s - y * c) / d; if (t > 0 && w >= -1e-6 && w <= 1 + 1e-6) r = Math.max(r, t) }); return r }
  const ring = (z, t, u, k0 = 1) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * PI * 2, e = a > PI ? a - PI * 2 : a, q = Math.max(0, 1 - Math.abs(e - .05) / .75), r = lerp(ray(a) * k0, .195, lerp(t, u, Math.min(1, q * 2))); return [Math.cos(a) * r, Math.sin(a) * r, z - Math.cos(a) * r * .13 * Math.max(0, Math.min(1, (.8 - z) / .15))] })
  skin(k, [ring(.598, 0, 0, .97), ring(.6, 0, 0, .97)], { m: 'ink' }); skin(k, [ring(.6, 0, 0), ring(.66, 0, 0), ring(.72, .03, .05), ring(.77, .1, .2), ring(.815, .25, .46), ring(.85, .46, .7), ring(.885, .74, .9), ring(.91, 1, 1)], { soft: true })
  if (white) painted(k, k.piece, () => sheet(k, [[.605, 0, 0], [.66, 0, 0], [.72, .03, .05], [.77, .1, .2], [.815, .25, .46], [.85, .46, .7], [.885, .74, .9], [.908, .98, 1]].map(q => { const r = ring(...q); return [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(i => r[(i + n) % n].map((v, j) => v * (j < 2 ? 1.008 : 1) + (j === 2 ? .003 : 0))) }), [0, 0, .3], { m: 'accent' }))
  const F = (z, r0 = .172, r1 = .036) => Array.from({ length: 36 }, (_, i) => { const a = i / 36 * PI * 2, r = r0 + r1 * Math.max(0, Math.cos(a * 6)) ** 1.4; return [Math.cos(a) * r, Math.sin(a) * r, z] }); skin(k, [F(.9), F(.934)], { hi: [1] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.at(Math.cos(a) * .176, Math.sin(a) * .176, .934, () => k.lathe([[.019, 0], [.019, .016], [.008, .022], [0, .022]], { axis: 'z', n: 7 })) } })
  pipe(k, [[0, .19, .925], [0, .245, .92], [0, .268, .885], [0, .262, .85], [0, .225, .82]], .019, 'main', 6)
  put(k, [.352, -.045, .838], [.55, 0, .83], () => { k.lathe([[.045, -.03], [.042, .004], [.032, .006]], { n: 12 }); k.lathe([[.032, .005], [0, .006]], { n: 12, m: 'ink' }) })
  // the sheet over it. Rows: [z, half width right, left, height, how far the sides come down]
  const V = [[.15, .36, .4, .455, .1, .13], [.31, .43, .44, .45, .18, .19], [.47, .45, .45, .436, .205, .195], [.62, .43, .445, .406, .2, .17], [.75, .36, .4, .362, .15, .12]].map(([z, r, l, y, d, e]) => Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return [t * (t < 0 ? r : l), y - (t < 0 ? d : e) * Math.abs(t) ** 2, z] })), low = V.map(r => r.map(([x, y, z]) => [x, y - .018, z])), rim = R => [...R[0], ...R.slice(1).map(r => r[10]), ...R[4].slice(0, -1).reverse(), ...R.slice(0, -1).reverse().map(r => r[0])]
  sheet(k, V, [0, -.3, .45]); sheet(k, low, [0, 3, .45], { m: 'frame' }); sheet(k, [rim(V), rim(low)], [0, .36, .47], { soft: false })
  panel(k, [[.41, .275, .4], [.575, .255, .4], [.575, .255, .73], [.4, .265, .735]], { out: [.12, 1, 0], th: .014, inner: 'frame' }); panel(k, [[.575, .255, .4], [.6, .165, .44], [.6, .155, .66], [.575, .255, .73]], { out: [1, .25, 0], th: .014, inner: 'frame' }); panel(k, [[.4, .265, .735], [.575, .255, .73], [.6, .155, .66], [.43, .16, .7]], { out: [.2, 0, 1], th: .014, inner: 'frame' })
  k.at(-.03, .432, .46, () => k.lathe([[.016, 0], [.016, .05], [.01, .055], [0, .055]], { n: 7 }))
  k.moving('recoil', [0, 0, .8], () => A.barrel(k, [[.93, .13], [1.0, .12], [1.12, .102], [1.5, .096], [2.6, .088], [3.6, .077], [tip - .1, .069], [tip, .069]], { n: 20, bore: .05 }))
}
/** The driver's lid of the later vehicles: round corners below, two wide hoods side by side at its upper edge, no grip outside. */
export function suLid(k, place) {
  at(k, place, () => {
    k.plate([[-.285, .265], [-.285, -.16], [-.27, -.215], [-.235, -.252], [-.18, -.27], [.18, -.27], [.235, -.252], [.27, -.215], [.285, -.16], [.285, .265]], .055, { b: .014 }); k.at(0, .055, -.005, () => k.at(0, 0, 0, () => box(k, .36, .014, .012, { b: 0 })))
    for (const s of [1, -1]) { k.at(s * .114, .05, .175, () => { A.prism(k, [[-.085, 0], [.1, 0], [.1, .05], [.07, .078], [0, .084], [-.06, .07], [-.085, .035]], { w: .21, b: .02 }); k.at(0, .018, -.087, () => brick(k, .16, .02, .01, { m: 'ink' })) }); k.at(s * .265, .05, .25, () => box(k, .05, .05, .06, { b: .01 })); k.at(s * .2, .055, -.17, () => k.lathe([[.028, 0], [.026, .006], [0, .007]], { n: 10 })) }
  })
}
/** On front, walls and shelves: the driver's lid, a ring and a plug in the front plate, lamp and horn, the tool box on the left, a flat box and five clips for spurs on the right, grips, the arm with the pot of the aerial, ropes at the hooks, two drums on each side. box: the middle of the tool box, which sat further back from February 1945 on. */
export function su100Stowage(k, { box: bz = .825 } = {}) {
  suLid(k, suFront(.604, 1.42)); at(k, suFront(-.02, 1), () => spareLinks(k, 7)); at(k, suFront(.61, 1.19), () => box(k, .56, .036, .034, { b: .008 })); at(k, suFront(-.895, 1.63), () => { k.lathe([[.05, 0], [.05, .008], [.02, .012], [.018, .022], [0, .022]], { n: 12 }) }); pipe(k, Array.from({ length: 9 }, (_, i) => { const a = PI + i * PI / 8; return suFront(.455 + Math.cos(a) * .062, 1.79 + Math.sin(a) * .05, .012)[0] }), .012, 'main', 5)
  put(k, [1.24, 1.37, 1.66], [0, 1, 0], () => box(k, .14, .03, .06, { b: .006 })); beam(k, [1.24, 1.38, 1.66], [1.31, 1.42, 1.67], .04, .025); k.at(1.315, 1.475, 1.7, () => { k.lathe([[0, -.1], [.05, -.088], [.09, -.03], [.103, .02], [.11, .026], [.11, .046], [.096, .05]], { axis: 'z', n: 20, hi: [4] }); k.lathe([[.096, .046], [.05, .058], [0, .062]], { axis: 'z', n: 16, m: 'glass' }) })
  k.at(1.33, 1.255, 1.72, () => { k.lathe([[0, -.1], [.04, -.09], [.046, 0], [.07, .02], [.076, .045], [.06, .055], [0, .05]], { axis: 'z', n: 14, hi: [4] }); k.at(0, -.07, -.02, () => box(k, .06, .09, .05, { b: .008 })) })
  kit(k, [1.395, 1.14, bz], [0, 1, 0], () => A.bin(k, .19 * M, .195 * M, 1.25 * M, { straps: 0, lidH: .05 })); k.one(() => { for (const z of [bz - .455, bz + .445]) k.at(1.493, 1.295, z, () => box(k, .014, .07, .045, { m: 'frame', b: 0 })) })
  k.at(-1.39, 1.14, 1.59, () => { k.at(0, .04, 0, () => box(k, .19, .075, .9, { b: .006 })); k.one(() => { for (const z of [-.28, .28]) k.at(-.097, .05, z, () => box(k, .01, .05, .05, { m: 'frame', b: 0 })) }) })
  k.one(() => { for (const z of [-.3, -.07, .2, .5, .79]) { const q = (d, y) => suSide(-1, y, z + d, .03)[0]; pipe(k, [q(-.035, 1.165), q(-.035, 1.205), q(.035, 1.205), q(.035, 1.165)], .013, 'metal', 5) } })
  const grip = (s, y, a, b) => { const q = (z, h) => suSide(s, y, z, h)[0]; pipe(k, [q(a, 0), q(a + .01, .05), q(b - .01, .05), q(b, 0)], .012, 'main', 6) }; grip(1, 1.475, .16, .66); grip(-1, 1.66, -.27, .15); at(k, suSide(-1, 1.56, .22), () => k.lathe([[.045, 0], [.042, .014], [.024, .05], [0, .058]], { n: 12, hi: [1] }))
  beam(k, [-1.06, 1.85, .96], [-1.29, 1.81, 1.12], .07, .09); at(k, suSide(-1, 1.84, .95), () => box(k, .12, .14, .03, { b: .008 })); k.at(-1.33, 1.67, 1.15, () => { k.lathe([[0, 0], [.03, .003], [.055, .03], [.062, .07], [.062, .19], [.05, .2], [.026, .205], [.022, .25], [.028, .26], [.024, .29], [0, .292]], { n: 14, hi: [4] }) })
  const loop = (p, d, r) => k.at(...p, () => k.tube([[0, 0, -d * .12], [.045, 0, -d * .02], [.03, 0, d * .07], [-.03, 0, d * .07], [-.045, 0, -d * .02], [0, 0, -d * .12]], .017, { n: 5, m: 'metal', step: 2 }), r)
  A.cable(k, [suFront(-.86, 1.08, .09)[0], suFront(-1.02, 1.18, .08)[0], suFront(-1.18, 1.225, .05)[0], [-1.33, 1.255, 1.98], [-1.42, 1.235, 1.8], [-1.43, 1.235, 1.3], [-1.42, 1.17, .95], [-1.43, 1.165, .2]], { r: .021, eyes: false, step: 2 }); pipe(k, [suFront(-.84, 1.06, .09)[0], suFront(-.99, 1.165, .085)[0]], .034, 'metal', 7); loop(suFront(-.78, 1.0, .09)[0], 1, [.7, 0, 0]); loop([-1.43, 1.17, .08], -1)
  A.cable(k, [[.64, .66, -2.95], [.82, .83, -3.1], [1, .99, -3.17], [1.16, 1.09, -3.14], [1.3, 1.17, -2.93], [1.36, 1.168, -2.5], [1.41, 1.165, -1.3], [1.42, 1.165, bz - 1]], { r: .021, eyes: false, step: 2 }); loop([1.42, 1.17, bz - .87], 1); k.at(.585, .61, -2.91, () => k.lathe([[0, -.03], [.045, -.03], [.05, 0], [.045, .03], [0, .03]], { axis: 'z', n: 12, m: 'metal' }))
  k.mirror(() => pipe(k, [[.74, 1.66, -.72], [.74, 1.77, -.74], [.74, 1.77, -1.17], [.74, 1.66, -1.19]], .013, 'main', 6))
  for (const s of [1, -1]) for (const z of [-.52, -1.58]) k.at(0, .055, 0, () => t34Drum(k, s, z, 1.02, .182)); k.one(() => { for (const s of [1, -1]) for (const z of [-.765, -1.295, -1.825, -2.355]) { beam(k, [s * 1.12, 1.27, z], [s * 1.3, 1.335, z], .035, .03); k.at(s * 1.434, 1.53, z, () => box(k, .022, .07, .03, { b: 0 })) } })
}
/** The marks of spring 1945 before Berlin: a white band round the room that runs on over the front plate, above it on the left a rhombus cut by a line; the small figures in its upper half are a mere white patch on the photograph. ids: from su100Hull. */
export function su100Marks(k, ids) {
  const sh = (p, n, h) => p.map((v, i) => v + n[i] * h), flat = (P, n, h = .006) => { const c = [0, 1, 2].map(i => P.reduce((a, p) => a + p[i], 0) / P.length), a = P[0].map((v, i) => v - c[i]), b = P[1].map((v, i) => v - c[i]), q = P.map(p => sh(p, n, h)); if ((a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2] < 0) q.reverse(); k.quad(...q, n) }
  for (const s of [1, -1]) {
    const w = (y, z) => suSide(s, y, z)[0], n = suSide(s, 1.5, 0)[1], line = (a, b, t = .022) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) * 2 / t, [p, q] = [d[1] / l, -d[0] / l]; flat([w(a[0] + p, a[1] + q), w(b[0] + p, b[1] + q), w(b[0] - p, b[1] - q), w(a[0] - p, a[1] - q)], n) }
    painted(k, ids[s], () => k.one(() => {
      A.begin(k, 'accent'); flat([w(1.315, .76), w(1.545, .72), w(1.55, Z(1.55)), w(1.315, Z(1.315))], n)
      if (s > 0) { line([1.672, .935], [1.84, .745]); line([1.84, .755], [1.672, .565]); line([1.672, .565], [1.54, .7]); line([1.672, .935], [1.54, .74]); line([1.672, 1.0], [1.672, .92]); line([1.672, .58], [1.672, .51]); line([1.674, .87], [1.674, .635]); flat([w(1.686, .835), w(1.686, .67), w(1.738, .69), w(1.738, .825)], n) }
    }))
    painted(k, ids[0], () => k.one(() => { A.begin(k, 'accent'); const [a, b] = s > 0 ? [.925, .87] : [.735, .735], q = (x, y) => suFront(s * x, y)[0]; flat([q(a, 1.315), q(X(1.315), 1.315), q(X(1.55), 1.55), q(b, 1.55)], [0, .766, .643]) }))
  }
}
/** The 7 in the lower half of the rhombus; outside real(). */
export const su100Seven = (k, ids) => { const w = (y, z) => suSide(1, y, z)[0]; t34Number(k, '7', [w(1.505, .845), w(1.505, .645), w(1.705, .645), w(1.705, .845)], [.5, .5], .08, { on: ids[1], wide: .045 * M, w: .015 * M }) }

/** Letters by brush for the slogans, as lines in a box of 1 by 1. */
const HAND = (() => {
  const E = (x, y, w, h, a, b) => Array.from({ length: 9 }, (_, i) => { const t = (a + (b - a) * i / 8) * PI / 180; return [x + Math.sin(t) * w, y + Math.cos(t) * h] }), L = (...p) => p, v = x => L([x, 0], [x, 1]), h = (y, a = 0, b = 1) => L([a, y], [b, y]), O = E(.5, .5, .5, .5, 0, 372), bow = (x, y, w, h) => L([x, y + h], ...E(1 - w, y, w, h, 0, 180), [x, y - h])
  return { 1: [v(.5)], O: [O], A: [L([0, 0], [.5, 1], [1, 0]), h(.3, .2, .8)], C: [E(.52, .5, .5, .5, 50, -230)], E: [L([1, 1], [0, 1], [0, 0], [1, 0]), h(.52, 0, .8)], T: [h(1), v(.5)], K: [v(0), L([1, 1], [.05, .48], [1, 0])], U: [L([0, 1], ...E(.5, .4, .5, .4, 270, 90), [1, 1])], N: [L([0, 0], [0, 1], [1, 0], [1, 1])], D: [L([0, 0], [0, 1], ...E(.45, .5, .55, .5, 0, 180), [0, 0])], S: [L(...E(.5, .75, .45, .25, 70, -180), ...E(.5, .25, .5, .25, 20, 250))], I: [v(.5)], G: [L(...E(.52, .5, .5, .5, 50, -270), [.6, .48])],
    Õ: [E(.5, .38, .5, .38, 0, 372), L([.15, .9], [.38, 1], [.62, .9], [.85, 1])], З: [L(...E(.46, .75, .42, .25, -60, 180), ...E(.46, .26, .5, .26, 0, 240))], В: [L([0, 0], [0, 1], ...bow(.1, .75, .45, .25), [.1, .5], ...bow(.1, .25, .5, .25), [0, 0])], У: [L([0, 1], [.5, .42]), L([1, 1], [.5, .42], [.25, 0])], Ю: [v(0), h(.5, 0, .4), E(.68, .5, .3, .5, 0, 372)], Э: [E(.45, .5, .52, .5, -55, 235), h(.5, .35, .95)], И: [L([0, 1], [0, 0], [1, 1], [1, 0])], Н: [v(0), v(1), h(.5)] }
})()
/** SU-85 of the Uralmash works, spring and summer 1944: the hull of the T-34 with a flat-roofed fighting room in front, one plate from the nose to the roof, the long 85 mm gun in a round shield right of the middle, a low dome in the right corner. */
models['su-su-85-d5s'] = { family: 'su-su-85', real: true, paint: GREEN, build(rig) {
  t34Gear(rig); let ids
  rig.add('body', null, k => {
    real(k, () => {
      suHull(k); suGuards(k); ids = suRoom(k); suDriver(k); suNose(k); suDome(k); suRoof(k); mountD5S(k); t34Deck(k); t34Back(k); suStowage(k)
      for (const s of [1, -1]) t34Drum(k, s, -.36); t34Drum(k, 1, -1.4); t34Drum(k, -1, -1.4)
      // the star is a white outline around red
      for (const s of [1, -1]) A.onWall(k, suWall(s), .83, .615, () => painted(k, ids[s], () => { flatStar(k, .13); flatStar(k, .082, 'panel', .009) }))
    })
    // the number between two slogans in duller paint: "For Soviet Estonia" in Russian under the roof, "Soviet Estonia" in Estonian above the tool box
    for (const s of [1, -1]) {
      t34Number(k, '1021', suWall(s), [.515, .62], .235, { s, on: ids[s], wide: .105 * M, w: .034 * M, gap: .034 * M, hand: { 1: HAND[1] } })
      for (const [text, u, v, h, wide, gap] of [['ЗА СОВЕТСКУЮ ЭСТОНИЮ', .511, .868, .078, .043, .016], ['NÕUKOGUDE EESTI', .382, .325, .1, .053, .022]]) t34Number(k, [...text].map(c => 'АСЕТКО'.includes(c) ? 'ACETKO'['АСЕТКО'.indexOf(c)] : c).join(''), suWall(s), [u, v], h, { s, on: ids[s], m: 'metal', hand: HAND, wide: wide * M, w: .013 * M, gap: gap * M })
    }
  })
  const g = rig.node(null, [-.16 * M, 1.6 * M, 1.5 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gunD5S(k))), mouth: [[0, 0, 3.55 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
} }
/** SU-122 number U-304272 of the Uralmash works, May 1943, as photographed on trial the same month: the short 122 mm howitzer in a long box on a curved shield between two thick cast cheeks, a high room without a cupola, a low tower for the sight at the front of the roof, drums in pairs along the back. No number was painted on it. */
models['su-su-122'] = { family: 'su-su-85', real: true, paint: GREEN, build(rig) {
  t34Gear(rig)
  rig.add('body', null, k => real(k, () => { su122Hull(k); suGuards(k, { line: [[3.03, .8], [2.995, .93], [2.935, 1.03], [2.85, 1.095], [2.72, 1.13], [2.5, 1.139], [2.08, 1.14]], back: [[-2.72, 1.14], [-2.87, 1.135], [-3.13, 1.02]] }); su122Casting(k); su122Roof(k); suNose(k, { spare: 0 }); for (const [x, r] of [[-.775, .02], [.85, .045]]) at(k, suFront(x, .925), () => { k.lathe([[r, 0], [r, .006], [r - .012, .008]], { n: 14 }); k.lathe([[.02, 0], [.016, .014], [0, .015]], { n: 7 }) }); t34Deck(k); su122Back(k); su122Stowage(k) }))
  const g = rig.node(null, SU122.gun.map(v => v * M)); rig.main = { ...rig.add('main', g, k => real(k, () => gunM30S(k))), mouth: [[0, 0, 2.256 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
} }
/** SU-100 of the Uralmash works, built between February and April 1945, with the marks of the one photographed in a wood before Berlin on 30 April 1945 (white band, a rhombus with a 7): the very long 100 mm gun without a brake in a cast pot, the commander's round tower that bulges out of the right wall, two domes of fans like bells behind it, seven spare links on the thick front plate, wheels with plain tyres. */
models['su-su-100'] = { family: 'su-su-85', real: true, paint: GREEN, build(rig) {
  t34Gear(rig, { perf: false })
  rig.add('body', null, k => { let ids; real(k, () => { ids = su100Hull(k); suGuards(k, { line: [[3.03, .8], [2.995, .93], [2.935, 1.03], [2.85, 1.095], [2.72, 1.13], [2.5, 1.139], [2.08, 1.14]], back: [[-2.72, 1.14], [-2.87, 1.135], [-3.13, 1.02]] }); su100Mount(k); su100Dome(k); su100Fans(k); su100Roof(k); suNose(k, { spare: 0 }); for (const s of [1, -1]) at(k, suFront(s * .8, .935), () => { k.lathe([[.04, 0], [.04, .006], [.022, .01]], { n: 12 }); k.lathe([[.022, 0], [.022, .02], [0, .021]], { n: 6 }) }); t34Deck(k); su122Back(k); su100Stowage(k, { box: .34 }); su100Marks(k, ids) }); su100Seven(k, ids) })
  const g = rig.node(null, SU100.gun.map(v => v * M)); rig.main = { ...rig.add('main', g, k => real(k, () => gunD10S(k, { white: true }))), mouth: [[0, 0, 4.82 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
} }
