// The M29 Weasel, measured from photographs with fitted cameras. Sizes are in metres, turned into units by M. z = 0 is the middle of the road wheels, +X its left side.
// To be used again (an M29 with its top up, the floating M29C): weaselGear (wheels, hangers, the 20-inch track), weaselTub (the pressed tub), weaselFront (lamp guard, air scoop, filler), weaselInside.
import * as A from './armour.js'
import { mark } from './marks.js'
import { bent, box, kit, painted, panel, pipe, put, real, rivets, seam, stencil } from './rolling.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
/** Olive drab. trim is canvas and bare wood. */
const OLIVE = { main: '#6a6a42', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

/** One flat face that looks along n, whatever way its corners run: three or four of them. */
function face(k, P, n) {
  const [a, b, c, d] = P, u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], e = d ?? a, v = [e[0] - b[0], e[1] - b[1], e[2] - b[2]]
  const s = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2], Q = s < 0 ? [...P].reverse() : P
  if (d) k.quad(...Q, n); else k.tri(...Q, n)
}
const faces = (k, m, l) => k.one(() => { A.begin(k, m); for (const [P, n] of l) face(k, P, n) })
/** A turned part around the X axis, its outer face at +X. */
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 14, ...o })

// ---------------------------------------------------------------- the running gear
const HUBS = [.965, .672, .423, .13, -.129, -.431, -.67, -.96], HANGERS = [.8185, .2765, -.28, -.815]
/** One plate of the 20-inch track: pressed steel on rubber bands, a rib across, two straps beside the hole for the drive wheel, a saddle inside that runs between the wheels. */
export const weaselLink = (k, W, P) => k.at(0, 0, 0, () => {
  const w = W / M / 2, p = P / M / 2, e = p * .84, c = [[w, .018], [w - .03, e], [-w + .03, e], [-w, .018], [-w, -.018], [-w + .03, -e], [w - .03, -e], [w, -.018]], t = .007
  k.one(() => {
    A.begin(k, 'rubber'); const top = c.map(([x, z]) => [x, t, z]), low = c.map(([x, z]) => [x, 0, z])
    face(k, [top[1], top[2], top[5], top[6]], [0, 1, 0]); for (const s of [0, 4]) face(k, [top[(s + 7) % 8], top[s], top[s + 1], top[(s + 6) % 8]], [0, 1, 0]); face(k, [low[1], low[2], low[5], low[6]], [0, -1, 0])
    for (const i of [1, 5]) face(k, [top[i], top[i + 1], low[i + 1], low[i]], [0, 0, i === 1 ? 1 : -1]); for (const i of [0, 7, 6, 4, 3, 2]) { const j = (i + 1) % 8; face(k, [top[i], top[j], low[j], low[i]], [i > 5 || !i ? 1 : -1, 0, [1, 0, 1, 1, 0, 1][[0, 7, 6, 2, 3, 4].indexOf(i)] * (i < 3 ? 1 : -1)]) }
    // the two bands it lies on: under the wheels and along the edges
    for (const [x, b] of [[.066, .03], [-.066, .03], [w - .034, .024], [.034 - w, .024]]) { face(k, [[x - b, -.008, p], [x + b, -.008, p], [x + b, -.008, -p], [x - b, -.008, -p]], [0, -1, 0]); for (const s of [1, -1]) face(k, [[x + s * b, -.008, p], [x + s * b, 0, p], [x + s * b, 0, -p], [x + s * b, -.008, -p]], [s, 0, 0]) }
    // the rib across
    A.begin(k, 'metal'); for (const s of [1, -1]) { const a = .092 * s, b = (w - .012) * s, h = .021; for (const q of [1, -1]) face(k, [[a, t, q * .01], [b, t, q * .01], [b, h, q * .003], [a, h, q * .003]], [0, .4, q]); face(k, [[a, h, .003], [b, h, .003], [b, h, -.003], [a, h, -.003]], [0, 1, 0]); face(k, [[b, t, .01], [b, t, -.01], [b, h, 0]], [s, 0, 0]) }
    for (const x of [.15, .215, -.15, -.215]) for (const z of [.026, -.026]) face(k, [[x - .006, t + .002, z - .006], [x + .006, t + .002, z - .006], [x + .006, t + .002, z + .006], [x - .006, t + .002, z + .006]], [0, 1, 0])
    // the straps and the hole
    A.begin(k, 'frame'); for (const x of [.064, -.064]) { const b = .019, h = .017; face(k, [[x - b, h, .03], [x + b, h, .03], [x + b, h, -.03], [x - b, h, -.03]], [0, 1, 0]); for (const s of [1, -1]) { face(k, [[x - b, h, s * .03], [x + b, h, s * .03], [x + b, 0, s * (p * .98)], [x - b, 0, s * (p * .98)]], [0, .5, s]); face(k, [[x + s * b, h, .03], [x + s * b, h, -.03], [x + s * b, t, -e], [x + s * b, t, e]], [s, 0, 0]) } }
    { const y = -.058, a = .046, b = .018; for (const s of [1, -1]) { face(k, [[s * .02, 0, a], [s * .02, 0, -a], [s * .016, y, -b], [s * .016, y, b]], [s, 0, 0]); face(k, [[.02, 0, s * a], [-.02, 0, s * a], [-.016, y, s * b], [.016, y, s * b]], [0, -.5, s]) } A.begin(k, 'ink'); face(k, [[.016, y, b], [-.016, y, b], [-.016, y, -b], [.016, y, -b]], [0, -1, 0]) }
    A.begin(k, 'ink'); face(k, [[-.035, t + .002, .017], [.035, t + .002, .017], [.035, t + .002, -.017], [-.035, t + .002, -.017]], [0, 1, 0])
  })
}, [0, 0, 0], M)
/** A pair of small dished wheels with thin rubber tyres on one axle; the saddles of the track run between them. r in units. */
const twin = (k, r) => k.at(0, 0, 0, () => {
  const R = r / M, a = .026, b = .068
  for (const s of [1, -1]) k.at(s > 0 ? 0 : -a - b, 0, 0, () => {
    lx(k, [[R - .003, a], [R, (a + b) / 2], [R - .003, b - .002], [R - .019, b]], { m: 'rubber', n: 16 }); lx(k, [[0, a], [R - .003, a]], { m: 'frame', n: 12 })
    if (s > 0) lx(k, [[R - .019, b], [R - .024, b - .003], [R - .031, b - .016], [.036, b - .018], [.031, b - .009], [.015, b - .007], [.013, b + .012], [0, b + .015]], { n: 14, hi: [0] }); else lx(k, [[R - .019, b], [0, b - .01]], { n: 10 })
  })
  k.one(() => { A.begin(k, 'metal'); for (let i = 0; i < 6; i++) { const t = i / 6 * PI * 2, x = b - .007, y = Math.cos(t) * .024, z = Math.sin(t) * .024, q = .0035; face(k, [[x, y - q, z - q], [x, y + q, z - q], [x, y + q, z + q], [x, y - q, z + q]], [1, 0, 0]) } })
}, [0, 0, 0], M)
/** The whole running gear: eight double wheels on four hangers a side, the low front wheel, the higher drive wheel behind, two rollers. */
export const weaselGear = rig => A.gear(rig, {
  half: .5915 * M, w: .523 * M, pitch: .11 * M, in: .008 * M, link: weaselLink, sag: .012 * M,
  road: [{ at: HUBS.map(z => z * M), y: .123 * M, r: .094 * M, look: twin }],
  // the front wheel: a pressed disc with six openings between two rims
  idler: { at: [1.293 * M, .289 * M], r: .136 * M, look: (k, r) => k.at(0, 0, 0, () => {
    const R = r / M; for (const s of [1, -1]) lx(k, [[R - .02, s * .08 - .012], [R, s * .08 - .012], [R, s * .08 + .012], [R - .02, s * .08 + .012], [R - .02, s * .08 - .012]], { n: 18, hi: [1] })
    lx(k, [[R - .02, .084], [R - .032, .07], [.05, .062], [.046, .086], [.03, .09], [.026, .104], [0, .106]], { n: 18 }); lx(k, [[0, -.07], [R - .02, -.07]], { m: 'frame', n: 12 }); lx(k, [[.06, -.07], [.06, .06]], { m: 'frame', n: 8 })
    k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => { A.begin(k, 'ink'); face(k, [[.069, .06, -.015], [.069, .06, .015], [.074, .095, .027], [.074, .095, -.027]], [1, 0, 0]) }, [i / 6 * PI * 2, 0, 0]) }); k.one(() => { for (let i = 0; i < 6; i++) k.at(.09, Math.cos(i * PI / 3) * .037, Math.sin(i * PI / 3) * .037, () => lx(k, [[.005, 0], [0, .007]], { n: 4, m: 'metal' })) })
  }, [0, 0, 0], M) },
  // the drive wheel: two rings, a disc with round holes, the hub with its eight bolts; the teeth stand in the middle
  sprocket: { at: [-1.289 * M, .378 * M], r: .14 * M, look: (k, r) => k.at(0, 0, 0, () => {
    const R = r / M; for (const s of [1, -1]) lx(k, [[R - .03, s * .085 - .012], [R, s * .085 - .012], [R, s * .085 + .012], [R - .012, s * .085 + .016], [R - .026, s * .085 + .012], [R - .03, s * .085 - .012]], { n: 20, hi: [2] })
    lx(k, [[R - .026, .082], [R - .034, .05], [.07, .046]], { n: 18 }); k.one(() => { A.begin(k, 'ink'); for (let i = 0; i < 8; i++) { const t = (i + .5) / 8 * PI * 2, at = (d, e) => { const q = .0955 + d * .0155, u = t + e * .017 / .0955; return [.0535, Math.cos(u) * q, Math.sin(u) * q] }; face(k, [at(-1, -.5), at(-1, .5), at(0, 1), at(0, -1)], [1, 0, 0]); face(k, [at(0, -1), at(0, 1), at(1, .5), at(1, -.5)], [1, 0, 0]) } }); lx(k, [[0, -.06], [R - .03, -.06]], { m: 'frame', n: 14 }); lx(k, [[.078, .05], [.078, .078], [.068, .086], [.03, .088], [.028, .096], [0, .097]], { n: 16, hi: [1] })
    k.one(() => { for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2; k.at(.085, Math.cos(t) * .055, Math.sin(t) * .055, () => lx(k, [[.009, 0], [.008, .01], [0, .012]], { n: 6, m: 'metal' })) } })
    k.one(() => { for (let i = 0; i < 8; i++) k.at(0, 0, 0, () => k.at(0, R, 0, () => A.brick(k, .04, .05, .028, { m: 'metal' })), [(i + .5) / 8 * PI * 2, 0, 0]) })
  }, [0, 0, 0], M) },
  rollers: { at: [[.55 * M, .386 * M], [-.545 * M, .424 * M]], r: .068 * M, look: (k, r) => k.at(0, 0, 0, () => {
    const R = r / M; for (const s of [1, -1]) lx(k, [[R - .012, s * .066 - .016], [R, s * .066 - .016], [R, s * .066 + .016], [R - .012, s * .066 + .016]], { m: 'rubber', n: 12 }); lx(k, [[R - .012, .082], [R - .02, .068], [.026, .066], [.024, .084], [0, .086]], { n: 12 }); lx(k, [[0, -.082], [R - .012, -.082]], { n: 8, m: 'frame' }); lx(k, [[.02, -.06], [.02, .06]], { n: 6, m: 'frame' })
  }, [0, 0, 0], M) },
  // what stands still: on each axle pair a hanger with a hole in it, the spring across from the hull, the beam between the axles; the arms of the rollers
  still: k => k.at(0, 0, 0, () => {
    for (const z of HANGERS) k.at(0, 0, z, () => {
      k.at(.05, .115, 0, () => { A.prism(k, [[-.038, .215], [.038, .215], [.042, .12], [.036, .07], [.021, -.012], [-.021, -.012], [-.036, .07], [-.042, .12]], { w: .034, b: 0 }); A.begin(k, 'ink'); face(k, [[.0185, .2, -.006], [.0185, .2, .006], [.0185, .165, .016], [.0185, .165, -.016]], [1, 0, 0]); k.at(.012, .105, 0, () => A.brick(k, .03, .045, .062)); face(k, [[.0185, .07, -.018], [.0185, .07, .018], [.0185, .056, .013], [.0185, .056, -.013]], [1, 0, 0]) })
      for (const [y, r] of [[.325, .02], [.118, .017]]) k.at(.05, y, 0, () => lx(k, [[r, -.03], [r, .026], [r * .5, .032], [0, .032]], { n: 8 })); for (const e of [1, -1]) k.at(.05, .222, e * .045, () => A.brick(k, .016, .016, .018, { m: 'metal' }))
      k.at(-.13, .322, 0, () => A.brick(k, .36, .034, .05, { m: 'frame' })); k.at(0, .123, 0, () => A.brick(k, .03, .04, .25, { m: 'frame' }))
    })
    for (const [z, y] of [[.55, .386], [-.545, .424]]) for (const s of [1, -1]) pipe(k, [[-.03, y, z], [-.2, y + .06, z + s * .13]], .013, 'frame', 5)
    for (const [z, y] of [[1.293, .289], [-1.289, .378]]) k.at(-.2, y, z, () => lx(k, [[.036, -.12], [.036, .14]], { m: 'frame', n: 10 }))
  }, [0, 0, 0], M),
})

// ---------------------------------------------------------------- the tub
const X = .743, FRONT = 1.433, BACK = -1.474, ROUND = .05, TUCK = .737, EDGE = .85, BOX = .28
/** The height of the deck, of the bend above the lip and of the edge of the lip at z. */
const deck = z => lerp(.996, 1.04, (z - BACK) / (FRONT - BACK)), LOW = 1.305, bend = z => lerp(.69, .61, (z - BACK) / (LOW - BACK)), edge = z => lerp(.634, .546, (z + 1.38) / 2.62)
/** The plane under the front: how far forward it is at y, how high at z; chin: the steeper front of the box between the tracks. */
const under = y => FRONT - (TUCK - y) * 1.01, chin = y => FRONT - (TUCK - y) * .3, tuck = z => TUCK - (FRONT - z) / 1.01
/** The pressed tub with its flared lip, round front corners and the box between the tracks. Gives the ids of its plates for what is painted on them. */
export function weaselTub(k) {
  const ids = {}, both = fn => { for (const s of [1, -1]) fn(s) }, c = X - ROUND, arc = Array.from({ length: 6 }, (_, i) => [c + Math.sin(i / 5 * PI / 2) * ROUND, FRONT - ROUND + Math.cos(i / 5 * PI / 2) * ROUND]), zc = FRONT - ROUND
  // the walls, seen from both sides
  both(s => { const p = panel(k, [[X, deck(BACK), BACK], [X, deck(zc), zc], [X, tuck(zc), zc], [X, bend(LOW), LOW], [X, bend(BACK), BACK]].map(([x, y, z]) => [s * x, y, z]), { out: [s, 0, 0], th: .012, inner: 'frame', hi: [0], edge: .009 }); ids[s] = p.id })
  ids.front = panel(k, [[c, deck(FRONT), FRONT], [-c, deck(FRONT), FRONT], [-c, TUCK, FRONT], [c, TUCK, FRONT]], { out: [0, 0, 1], th: .012, inner: 'frame', hi: [0], edge: .009 }).id
  ids.back = panel(k, [[X, deck(BACK), BACK], [-X, deck(BACK), BACK], [-X, .612, BACK], [X, .612, BACK]], { out: [0, 0, -1], th: .012, inner: 'frame', hi: [0], edge: .009 }).id
  // the round corners in front: soft, cut off below by the slope under the front
  k.one(() => { A.begin(k, 'main'); both(s => { for (let i = 0; i < 5; i++) { const [a, b] = [arc[i], arc[i + 1]], n = j => [s * Math.sin(j / 5 * PI / 2), 0, Math.cos(j / 5 * PI / 2)], P = [[s * a[0], tuck(a[1]), a[1]], [s * b[0], tuck(b[1]), b[1]], [s * b[0], deck(b[1]), b[1]], [s * a[0], deck(a[1]), a[1]]], N = [n(i), n(i + 1), n(i + 1), n(i)]; if (s > 0) k.quad(...P, N); else k.quad(...[...P].reverse(), N.reverse()) } }) })
  // the slope under the front left and right of the box, the lip along the walls and its closed end, the floor over the tracks
  const S = [[BOX, TUCK], ...arc.map(([x, z]) => [x, tuck(z)]), [X, bend(LOW)], [EDGE, .546], [BOX, .546]], n = [0, -.7, .7]
  both(s => {
    k.one(() => { A.begin(k, 'main'); const P = S.map(([x, y]) => [s * x, y, under(y)]), m = P[P.length - 1]; for (let i = 0; i + 2 < P.length; i++) face(k, [m, P[i], P[i + 1]], n) })
    ids['lip' + s] = panel(k, [[X, bend(LOW), LOW], [EDGE, edge(1.24), 1.24], [EDGE, edge(-1.38), -1.38], [X, bend(BACK), BACK]].map(([x, y, z]) => [s * x, y, z]), { out: [s, .9, 0], th: .008, inner: 'frame', hi: [1], edge: .008 }).id
    faces(k, 'main', [[[[s * X, bend(BACK), BACK], [s * EDGE, edge(-1.38), -1.38], [s * X, .612, BACK]], [s * .5, 0, -1]], [[[s * BOX, .546, 1.24], [s * EDGE, .546, 1.24], [s * EDGE, edge(-1.38), -1.38], [s * BOX, .625, -1.38]], [0, -1, 0]], [[[s * BOX, .625, -1.38], [s * EDGE, edge(-1.38), -1.38], [s * X, .612, BACK], [s * BOX, .612, BACK]], [0, -1, 0]]])
    // two step plates pressed into the lip, dark below
    for (const [a, b] of [[.59, .44], [-.22, -.37]]) { const at = (z, t) => [s * lerp(X, EDGE, t), lerp(bend(z), edge(z), t) + .004, z + .004]; faces(k, 'ink', [[[at(a, .32), at(b, .32), at(b + .03, .8), at(a - .03, .8)], [s, .9, 0]]]); faces(k, 'main', [[[at(a - .012, .3), at(b + .012, .3), [s * (X + .068), at(b, .42)[1], b + .02], [s * (X + .068), at(a, .42)[1], a - .02]], [0, 1, 0]]]) }
    // seams and bolts of the front corner, four bolts at the back corner
    seam(k, [s * (c - .004), deck(FRONT) - .004, FRONT], [s * (c - .004), TUCK, FRONT], [0, 0, 1], .005); rivets(k, [s * X, .985, zc - .03], [s * X, .72, zc - .03], 4, [s, 0, 0], .007); rivets(k, [s * .722, .955, BACK], [s * .722, .665, BACK], 4, [0, 0, -1], .008)
    seam(k, [s * X, bend(LOW) + .01, LOW + .01], [s * X, bend(BACK) + .01, BACK + .01], [s, 0, 0], .004)
  })
  rivets(k, [.66, TUCK + .012, FRONT], [-.66, TUCK + .012, FRONT], 24, [0, 0, 1], .004)
  // the box between the tracks: in front it goes on below the slope, behind it is flush with the back and bends under
  const L = [[1.433, .737], [1.302, .3], [1.285, .285], [1.25, .275], [-.85, .235], [-1.0, .18], [-1.13, .165], [-1.25, .195], [-1.34, .25], [-1.41, .31], [BACK + .03, .362], [BACK - .03, .362], [BACK - .03, .52], [BACK, .548], [BACK, .612]], box2 = [[FRONT, TUCK], ...L.slice(1), [1.3, .62]]
  bent(k, [[1.25, .275], [1.285, .285], [1.302, .3], [1.433, .737]], -BOX, BOX, .01, { inner: 'frame', hi: [] }); ids.chin = k.piece
  k.one(() => { A.begin(k, 'main'); for (let i = 3; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], d = [b[0] - a[0], b[1] - a[1]]; face(k, [[BOX, a[1], a[0]], [-BOX, a[1], a[0]], [-BOX, b[1], b[0]], [BOX, b[1], b[0]]], [0, d[1] > 0 && d[0] < -.02 && i > 9 ? .3 : d[0] > 0 ? .7 : -Math.abs(d[0]), d[1] < 0 ? .3 * d[1] : -Math.abs(d[1])]) } })
  both(s => { k.one(() => { A.begin(k, 'main'); const P = box2.map(([z, y]) => [s * BOX, y, z]), m = [s * BOX, .6, 0]; for (let i = 0; i < P.length; i++) face(k, [m, P[i], P[(i + 1) % P.length]], [s, 0, 0]) }); panel(k, [[-1.43, .605], [-1.445, .565], [-1.44, .525], [-1.405, .495], [-1.405, .46], [-1.44, .42], [-1.44, .385], [-1.395, .34], [-1.3, .27], [-1.15, .26], [-1.15, .605]].map(([z, y]) => [s * (BOX + .014), y, z]), { out: [s, 0, 0], th: .014 }); for (const [y, z] of [[.565, -1.42], [.478, -1.38], [.4, -1.42], [.33, -1.35]]) rivets(k, [s * (BOX + .014), y, z], [s * (BOX + .014), y, z], 1, [s, 0, 0], .009) })
  seam(k, [BOX, .6, BACK], [-BOX, .6, BACK], [0, 0, -1], .005); rivets(k, [.24, .44, BACK - .03], [-.24, .44, BACK - .03], 4, [0, 0, -1], .008); rivets(k, [.265, .375, chin(.375)], [-.265, .375, chin(.375)], 22, [0, -.3, 1], .0045); seam(k, [BOX, .36, chin(.36)], [-BOX, .36, chin(.36)], [0, -.3, 1], .004)
  both(s => rivets(k, [s * .262, .69, chin(.69)], [s * .262, .69, chin(.69)], 1, [0, -.3, 1], .01, 'metal'))
  return ids
}
/** The rim around the opening: a plate on edge with its turned top, bolts and small loops along its foot; behind on the right the box of the radiator under its wire cover. Gives the id of that box. */
const CX = .729, CF = .987, CB = -1.22, rim = z => lerp(1.098, 1.136, (z - CB) / (CF - CB))
function coaming(k) {
  // the deck in front of it, behind it and the narrow strips beside it
  const a = [1, 3, 5].map(i => [X - .004 - ROUND + Math.sin(i / 5 * PI / 2) * ROUND, FRONT - .004 - ROUND + Math.cos(i / 5 * PI / 2) * ROUND]), y = ([x, z]) => [x, deck(z), z]
  panel(k, [[.693, FRONT - .004], ...a, [X - .004, CF], [-X + .004, CF], ...[...a].reverse().map(([x, z]) => [-x, z]), [-.693, FRONT - .004]].map(y), { out: [0, 1, 0], th: .008, inner: 'frame' }); panel(k, [[X - .004, CB], [X - .004, BACK + .004], [.004 - X, BACK + .004], [.004 - X, CB]].map(y), { out: [0, 1, 0], th: .008, inner: 'frame' })
  for (const s of [1, -1]) {
    faces(k, 'main', [[[y([s * X, CF]), y([s * X, CB]), y([s * CX, CB]), y([s * CX, CF])], [0, 1, 0]]])
    panel(k, [[s * CX, rim(CF), CF], [s * CX, rim(CB), CB], [s * CX, deck(CB), CB], [s * CX, deck(CF), CF]], { out: [s, 0, 0], th: .008, hi: [0], edge: .007 }); pipe(k, [[s * (CX - .004), rim(CF), CF], [s * (CX - .004), rim(CB), CB]], .007, 'main', 5)
    rivets(k, [s * CX, rim(.9) - .035, .9], [s * CX, rim(-1.15) - .035, -1.15], 14, [s, 0, 0], .0075); rivets(k, [s * CX, deck(.85) + .025, .85], [s * CX, deck(-1.1) + .025, -1.1], 9, [s, 0, 0], .0055)
    for (const z of [.05, -.235, -.57, -.8, -1.17]) pipe(k, [[s * (X - .004), deck(z), z + .028], [s * (X + .006), deck(z) + .024, z + .018], [s * (X + .006), deck(z) + .024, z - .018], [s * (X - .004), deck(z), z - .028]], .0045, 'metal', 4)
    k.at(s * (X + .01), .972, -.73, () => { box(k, .02, .018, .1, { b: .004 }); k.at(s * .012, .01, .012, () => box(k, .014, .016, .05, { b: 0 })) })
  }
  // in front it leans: the sill the screen is hinged on, its bolts and hinge
  panel(k, [[CX, rim(CF), CF], [-CX, rim(CF), CF], [-CX, deck(CF), CF + .012], [CX, deck(CF), CF + .012]], { out: [0, 0, 1], th: .01, hi: [0], edge: .007 }); rivets(k, [.66, 1.064, CF + .011], [-.66, 1.064, CF + .011], 13, [0, 0, 1], .006); k.at(0, 1.1, CF + .008, () => box(k, 1.42, .012, .012, { b: 0 })); rivets(k, [.62, 1.118, CF + .004], [-.62, 1.118, CF + .004], 9, [0, 0, 1], .008)
  // behind: low on the left; from the middle of the left half to the right wall the box steps back to the edge of the deck
  const h = rim(CB), Z = BACK + .01, t = 1.1, id = panel(k, [[.292, t, Z], [-X + .012, t, Z], [-X + .012, deck(Z), Z], [.292, deck(Z), Z]], { out: [0, 0, -1], th: .008, hi: [0], edge: .007 }).id
  panel(k, [[CX, h, CB], [.31, h, CB], [.31, deck(CB), CB], [CX, deck(CB), CB]], { out: [0, 0, -1], th: .008, hi: [0], edge: .007 }); for (const [a, b] of [[[.31, CB, h], [.3, CB - .03, h]], [[.3, CB - .03, h], [.292, Z, t]]]) panel(k, [[a[0], a[2], a[1]], [b[0], b[2], b[1]], [b[0], deck(b[1]), b[1]], [a[0], deck(a[1]), a[1]]], { out: [1, 0, -.3], th: .008, hi: [0], edge: .007 }); rods(k, [[CX, h, CB], [.31, h, CB], [.3, h, CB - .03], [.292, t, Z], [-X + .012, t, Z]], .006)
  panel(k, [[-X + .012, t, Z], [-X + .012, h, CB], [-X + .012, deck(CB), CB], [-X + .012, deck(Z), Z]], { out: [-1, 0, 0], th: .008 })
  // its cover of wire cloth on a frame
  const Y = t + .042, W = [[.275, Z + .012], [-.715, Z + .012], [-.715, -1.1], [.275, -1.1]]
  k.at(0, t + .02, 0, () => faces(k, 'ink', [[W.map(([x, z]) => [x, 0, z]), [0, 1, 0]]])); mesh(k, W.map(([x, z]) => [x, Y, z]), [0, 1, 0], 26, 9); for (let i = 0; i < 4; i++) { const [p, q] = [W[i], W[(i + 1) % 4]], n = [q[1] - p[1], 0, p[0] - q[0]].map(v => -v); mesh(k, [[p[0], Y, p[1]], [q[0], Y, q[1]], [q[0], t, q[1]], [p[0], t, p[1]]], [[0, 0, -1], [-1, 0, 0], [0, 0, 1], [1, 0, 0]][i] ?? n, i % 2 ? 9 : 26, 2) }
  rods(k, [...W, W[0]].map(([x, z]) => [x, Y, z]), .006); for (const [x, z] of W) pipe(k, [[x, Y, z], [x, t - .01, z]], .006, 'main', 4); for (const x of [.25, -.52]) k.at(x, t + .005, Z - .002, () => { box(k, .026, .085, .006, { b: 0 }); put(k, [0, -.035, -.004], [0, 0, -1], () => k.lathe([[.009, 0], [0, .007]], { n: 6, m: 'metal' })) })
  return id
}
/** A round bar with sharp corners: one straight piece after another. */
const rods = (k, P, r, m = 'main', n = 4) => { for (let i = 0; i + 1 < P.length; i++) pipe(k, [P[i], P[i + 1]], r, m, n) }
/** Wire cloth over four corners: a x b thin bars, and dark between them. */
function mesh(k, [p, q, r, s], n, a, b) {
  const at = (u, v) => [0, 1, 2].map(i => lerp(lerp(p[i], q[i], u), lerp(s[i], r[i], u), v)), up = P => P.map(c => c.map((x, i) => x + n[i] * .002)), l = []
  for (let i = 0; i <= a; i++) { const u = i / a, d = .14 / a; l.push([up([at(Math.max(0, u - d), 0), at(Math.min(1, u + d), 0), at(Math.min(1, u + d), 1), at(Math.max(0, u - d), 1)]), n]) }
  for (let i = 0; i <= b; i++) { const v = i / b, d = .14 / b; l.push([up([at(0, Math.max(0, v - d)), at(1, Math.max(0, v - d)), at(1, Math.min(1, v + d)), at(0, Math.min(1, v + d))]), n]) }
  faces(k, 'ink', [[[p, q, r, s], n]]); faces(k, 'metal', l)
}
/** On the front deck: the filler, the air scoop, the lamp behind its guard of bars, the fire extinguisher. */
export function weaselFront(k) {
  const D = deck(1.3)
  k.at(-.58, D, 1.27, () => { k.lathe([[.1, 0], [.1, .005], [0, .005]], { n: 20 }); k.lathe([[.062, .005], [.062, .026], [.052, .028], [.052, .04], [.058, .043], [.06, .074], [.054, .082], [0, .084]], { n: 16, hi: [4] }); k.one(() => { for (let i = 0; i < 6; i++) { const t = i / 6 * PI * 2 + .3; k.at(Math.sin(t) * .086, .005, Math.cos(t) * .086, () => k.lathe([[.008, 0], [0, .006]], { n: 5 })) } }) })
  // the scoop: a low wall, round at its corners, open above; its front steps back left and right of the post
  const r = .05, half = [[0, 1.36], [.055, 1.36], [.075, 1.345], [.08, 1.325], [.2, 1.325], [.235, 1.312], [.255, 1.27], [.255, 1.0]], P = [...[...half].reverse().map(([x, z]) => [-x, z]), ...half.slice(1)], h = .062
  k.one(() => { A.begin(k, 'main'); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], n = [-(b[1] - a[1]), 0, b[0] - a[0]], Q = [[a[0], D - .004, a[1]], [b[0], D - .004, b[1]], [b[0], D + h, b[1]], [a[0], D + h, a[1]]], d = n.map(v => -v / Math.hypot(...n) * .008), I = Q.map(p => p.map((v, j) => v + d[j])); face(k, Q, n); face(k, I, n.map(v => -v)); face(k, [Q[2], Q[3], I[3], I[2]], [0, 1, 0]) } })
  faces(k, 'ink', [[[[-.25, D + .004, 1.31], [.25, D + .004, 1.31], [.25, D + .004, 1.0], [-.25, D + .004, 1.0]], [0, 1, 0]]]); k.at(.007, D + h, 1.335, () => k.lathe([[.014, 0], [.012, .012], [.027, .016], [.028, .026], [.02, .034], [0, .035]], { n: 12 }))
  // the lamp: half a ball behind a wide glass, on a box
  k.at(.325, D + .028, 1.2, () => box(k, .085, .056, .07, { b: .008 })); k.at(.325, 1.168, 1.215, () => { k.lathe([[0, -.085], [.032, -.08], [.06, -.062], [.076, -.03], [.08, .002], [.081, .03], [.076, .036], [.07, .034]], { axis: 'z', n: 20, soft: true }); k.lathe([[.072, .032], [.05, .041], [0, .046]], { axis: 'z', n: 18, m: 'glass' }) })
  // the guard: seven bars, three rails, two stays; the last bay is lower, in front of the lamp
  const z = 1.375, b = .0062, bar = (...p) => pipe(k, p.map(([x, y]) => [x, y, z]), b, 'main', 5)
  bar([-.3, D - .01], [-.3, 1.318], [-.29, 1.33], [.225, 1.33], [.235, 1.318], [.24, 1.275], [.255, 1.268], [.405, 1.268], [.415, 1.255], [.415, D - .01]); bar([-.3, 1.208], [.24, 1.208]); bar([-.3, 1.1], [.415, 1.1]); for (const x of [-.2, -.095, .007, .11]) bar([x, 1.33], [x, 1.1]); bar([.238, 1.28], [.245, 1.1])
  for (const [x, y] of [[-.3, 1.29], [.415, 1.24]]) { const s = Math.sign(x); panel(k, [[x + s * .008, y + .012, z - .002], [x + s * .008, y - .014, z - .002], [x + s * .008, D + .002, 1.17], [x + s * .008, D + .002, 1.2]], { out: [s, 0, 0], th: .005 }); k.at(x + s * .01, D + .004, 1.18, () => box(k, .05, .006, .05, { b: 0 })) } for (const x of [-.255, .2]) k.at(x, 1.341, z, () => box(k, .035, .012, .022, { b: 0 })); for (const [x, w] of [[-.285, .02], [.222, .02]]) k.at(x, 1.255, z - .012, () => box(k, w, .085, .014, { b: .003 }))
  // the extinguisher in its clamp, a little askew
  k.at(.59, D + .058, 1.2, () => { k.lathe([[0, -.13], [.03, -.128], [.044, -.118], [.046, -.1], [.046, .1], [.042, .112], [0, .114]], { axis: 'z', n: 14, hi: [3] }); for (const q of [.06, -.06]) k.lathe([[.0475, q - .009], [.0495, q - .009], [.0495, q + .009], [.0475, q + .009]], { axis: 'z', n: 14 }); k.at(.0, .0, .12, () => k.lathe([[.014, 0], [.012, .016], [0, .018]], { axis: 'z', n: 8, m: 'metal' })); k.at(.01, -.026, .135, () => box(k, .05, .03, .03, { b: .005, m: 'metal' })); for (const q of [.07, -.07]) k.at(0, -.052, q, () => box(k, .09, .012, .03, { b: 0 })) }, [0, .12, 0])
  // bolts along the edge of the deck
  rivets(k, [.66, D, 1.408], [-.66, D, 1.408], 10, [0, 1, 0], .007); for (const s of [1, -1]) rivets(k, [s * .715, D, 1.33], [s * .715, deck(1.05), 1.05], 3, [0, 1, 0], .007)
}
/** The screen laid forward on the guard, its two panes dark, with the cover of canvas stretched over it. */
function foldedScreen(k) {
  k.at(0, rim(CF) + .012, CF - .004, () => {
    // here y runs from the hinge to the top of the screen, +Z is the side that now looks down
    for (const s of [1, -1]) k.at(s * .715, .225, 0, () => box(k, .03, .45, .026, { b: .005 })); for (const y of [.012, .438]) k.at(0, y, 0, () => box(k, 1.46, .026, .026, { b: .005 })); k.at(0, .225, 0, () => box(k, .042, .42, .024, { b: .005 }))
    for (const s of [1, -1]) k.at(s * .36, .225, 0, () => box(k, .67, .405, .006, { m: 'glass', b: 0 })); for (const s of [1, -1]) { k.at(s * .36, .225, .004, () => faces(k, 'ink', [[[[-.31, -.19, 0], [.31, -.19, 0], [.31, -.187, 0], [-.31, -.187, 0]], [0, 0, 1]]])); pipe(k, [[s * .64, .03, .018], [s * .5, .3, .02]], .006, 'metal', 5) }
    // the canvas: it sags between the frame, with folds and a hem
    const nx = 12, ny = 4, P = (i, j) => { const u = i / nx, v = j / ny, e = Math.sin(u * PI) * Math.sin(v * PI); return [lerp(-.692, .692, u), lerp(.012, .452, v), -.027 + e * .009 + (i % 2 ? .008 : 0) * Math.sin(v * PI) - (i % 5 === 2 ? .007 : 0)] }
    k.one(() => { A.begin(k, 'trim'); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { face(k, [P(i, j), P(i + 1, j), P(i + 1, j + 1)], [0, 0, -1]); face(k, [P(i, j), P(i + 1, j + 1), P(i, j + 1)], [0, 0, -1]) } for (let i = 0; i < nx; i++) { const a = P(i, ny), b = P(i + 1, ny), o = i % 2 ? .035 : .046, q = i % 2 ? .046 : .035; face(k, [a, b, [b[0], .462, q - .01], [a[0], .462, o - .01]], [0, 1, 0]) } })
    for (const [a, b, c, d] of [[-.69, .415, .69, .415], [-.42, .41, -.33, .06], [-.3, .4, -.12, .2], [.12, .41, .08, .1], [.5, .41, .4, .09]]) seam(k, [a, b, -.03], [c, d, -.03], [0, 0, -1], .0055, 'frame'); rivets(k, [.66, .436, -.03], [-.66, .436, -.03], 8, [0, 0, -1], .007, 'metal')
  }, [(90 - 26) / 180 * PI, 0, 0])
}
/** A crate with rope handles for two rounds of the 4.2-inch mortar; plain: one that lies under others. */
const crate = (k, { l = .65, w = .31, h = .192, plain: low } = {}) => k.at(0, h / 2, 0, () => {
  box(k, w, h - .006, l, { m: 'trim', b: low ? 0 : .006 }); for (const e of [1, -1]) k.at(0, h * .2, e * (l / 2 + .008), () => box(k, w, .055, .016, { m: 'trim', b: 0 })); if (low) return
  for (const s of [1, -1]) { for (const e of [1, -1]) k.at(s * (w / 2 + .006), 0, e * (l / 2 - .07), () => box(k, .012, h - .01, .07, { m: 'trim', b: 0 })); seam(k, [s * w / 2, 0, -l / 2 + .1], [s * w / 2, 0, l / 2 - .1], [s, 0, 0], .005, 'frame'); pipe(k, [[-.06, -.02, s * (l / 2 + .01)], [0, -.05, s * (l / 2 + .028)], [.06, -.02, s * (l / 2 + .01)]], .008, 'frame', 4) }
  for (const x of [-.05, .05]) seam(k, [x, h / 2 - .003, -l / 2], [x, h / 2 - .003, l / 2], [0, 1, 0], .004, 'frame')
})
/** Inside: the driver's place left in front, the engine under its cover right of it, the frame across the middle, three seats behind. */
export function weaselInside(k, { seats = true } = {}) {
  // the low floor between the tracks, the shelves over them
  const W = X - .053 // well inside the wall, or its ink line shows through when small
  faces(k, 'frame', [[[[BOX, .34, .98], [-BOX, .34, .98], [-BOX, .34, -1.2], [BOX, .34, -1.2]], [0, 1, 0]], [[[W, .66, CF], [W, .66, CB], [BOX, .66, CB], [BOX, .66, CF]], [0, 1, 0]], [[[-W, .66, CF], [-W, .66, CB], [-BOX, .66, CB], [-BOX, .66, CF]], [0, 1, 0]], [[[BOX, .66, .98], [BOX, .34, .98], [BOX, .34, -1.2], [BOX, .66, -1.2]], [-1, 0, 0]], [[[-BOX, .66, .98], [-BOX, .34, .98], [-BOX, .34, -1.2], [-BOX, .66, -1.2]], [1, 0, 0]], [[[W, .99, CB - .01], [-W, .99, CB - .01], [-W, .34, CB - .01], [W, .34, CB - .01]], [0, 0, 1]], [[[W, 1.02, CF + .01], [-W, 1.02, CF + .01], [-W, .34, CF + .01], [W, .34, CF + .01]], [0, 0, -1]]])
  // the cover of the engine with its two lids and handles, the dials in its side
  k.at(-.33, .86, .5, () => { box(k, .56, .4, .92, { b: .012 }); faces(k, 'frame', [[[[-.26, .202, .43], [.26, .202, .43], [.26, .202, .436], [-.26, .202, .436]], [0, 1, 0]]]); for (const z of [-.25, .25]) pipe(k, [[.2, .2, z - .04], [.2, .225, z - .03], [.2, .225, z + .03], [.2, .2, z + .04]], .006, 'metal', 4); k.at(.0, .206, 0, () => box(k, .52, .008, .012, { b: 0, m: 'frame' })) })
  put(k, [-.049, .92, .62], [1, 0, 0], () => { box(k, .3, .012, .2, { b: 0 }); k.one(() => { for (const [x, z, r] of [[-.06, .01, .04], [.035, .05, .024], [.095, .05, .024], [.035, -.02, .024], [.095, -.02, .024], [-.06, -.07, .016]]) k.at(x, .007, z, () => { k.lathe([[r, 0], [r, .006], [r * .85, .006]], { n: 10, m: 'metal' }); k.lathe([[r * .88, .005], [0, .005]], { n: 10, m: 'ink' }) }) }) })
  // the two levers that steer it, the pedals, the driver's seat
  for (const x of [.33, .45]) { pipe(k, [[x, .66, .77], [x, .8, .74], [x, .93, .66]], .01, 'metal', 5); pipe(k, [[x, .93, .66], [x, 1.02, .6]], .016, 'ink', 6) }
  const chair = (x, z, back = .3) => k.at(x, .68, z, () => { k.at(0, .05, 0, () => box(k, .38, .08, .36, { m: 'trim', b: .02 })); k.at(0, .24, -.19, () => box(k, .38, back, .06, { m: 'trim', b: .018 }), [-.16, 0, 0]); for (const s of [1, -1]) pipe(k, [[s * .2, .02, .14], [s * .2, .02, -.18], [s * .2, .36, -.25], [s * .12, .4, -.255]], .01, 'main', 5) })
  chair(.42, .22)
  // the frame across the middle that carries the bows, its braces
  k.at(0, 1.07, .0, () => box(k, 1.36, .035, .03, { b: .006 })); k.at(0, .95, .0, () => box(k, 1.0, .03, .025, { b: 0 })); for (const x of [.235, -.235]) k.at(x, .86, 0, () => box(k, .03, .42, .025, { b: 0 }))
  if (seats) for (const x of [.44, 0, -.44]) chair(x, -.83)
}
/** On the back: the tow hook, hooks for axe and shovel, the tail lamp and the cover beside it. */
function weaselStern(k) {
  // the hook for a trailer, turned on its side: plate, jaw, latch
  k.at(.015, .565, BACK - .006, () => { box(k, .11, .13, .014, { b: .004 }); for (const [x, y] of [[.04, .05], [-.04, .05], [.04, -.05], [-.04, -.05]]) put(k, [x, y, -.007], [0, 0, -1], () => k.lathe([[.011, 0], [0, .008]], { n: 6, m: 'metal' })); k.at(0, 0, -.03, () => box(k, .046, .1, .05, { b: .008 })); pipe(k, [[0, -.01, -.04], [0, -.062, -.05], [0, -.088, -.085], [0, -.065, -.122], [0, -.015, -.13]], .02, 'main', 7); pipe(k, [[0, .02, -.035], [0, .066, -.045], [0, .085, -.08], [0, .055, -.112], [0, .005, -.122]], .017, 'main', 7); k.at(.03, .03, -.07, () => box(k, .012, .05, .05, { b: .003, m: 'metal' })) })
  for (const [x, y] of [[.21, .9], [-.055, .735], [-.185, .74], [-.52, .9]]) { k.at(x, y, BACK - .004, () => box(k, .02, .04, .008, { b: 0 })); pipe(k, [[x, y - .01, BACK - .006], [x, y - .018, BACK - .03], [x, y + .012, BACK - .034]], .005, 'metal', 4) }
  // the strap that hangs there without its tool, and the one to the left
  bent(k, [[BACK - .02, .742], [BACK - .03, .738], [BACK - .03, .722], [BACK - .02, .718]], -.185, -.055, .004, { m: 'frame' }); pipe(k, [[.47, .885, BACK - .004], [.485, .85, BACK - .012], [.483, .74, BACK - .008], [.49, .68, BACK - .004]], .006, 'frame', 4)
  k.at(.712, deck(-1.42) - .006, -1.425, () => { k.lathe([[.034, 0], [.034, .006], [.014, .012], [.014, .02]], { n: 10 }); k.at(0, .042, 0, () => { k.lathe([[0, .036], [.024, .034], [.036, .018], [.038, -.02], [.034, -.03], [0, -.03]], { axis: 'z', n: 14 }); k.at(0, .004, -.0315, () => { box(k, .044, .018, .004, { m: 'ink', b: 0 }); for (const s of [1, -1]) k.at(s * .011, 0, -.003, () => box(k, .01, .01, .002, { m: 'glow', b: 0 })) }) }) })
  k.at(.565, deck(-1.38), -1.38, () => k.lathe([[.046, 0], [.046, .006], [.03, .009], [0, .009]], { n: 14 }))
}

/** The star in front: most of it on the upright plate, its two lower points over the edge onto the box between the tracks. R: its radius, y0 the height of its middle. */
function frontStar(k, ids, R, y0) {
  const P = (i, r) => [Math.sin(i * PI / 5) * r, y0 + Math.cos(i * PI / 5) * r], cut = (Q, d) => Q.flatMap((p, i) => { const q = Q[(i + 1) % Q.length], a = (p[1] - TUCK) * d, b = (q[1] - TUCK) * d, o = a >= 0 ? [p] : []; if (a * b < 0) o.push([lerp(p[0], q[0], a / (a - b)), TUCK]); return o }), T = []
  for (let i = 0; i < 10; i += 2) for (const e of [1, -1]) T.push([[0, y0], P(i, R), P(i + e, R * .382)])
  for (const [id, d, z, n] of [[ids.front, 1, () => FRONT + .004, [0, 0, 1]], [ids.chin, -1, y => chin(y) + .004, [0, -.3, 1]]]) painted(k, id, () => faces(k, 'accent', T.map(t => cut(t, d)).flatMap(Q => Array.from({ length: Math.max(0, Q.length - 2) }, (_, i) => [[Q[0], Q[i + 1], Q[i + 2]].map(([x, y]) => [x, y, z(y)]), n]))))
}
// M29 Weasel "USA 40176338-S", bringing 4.2-inch mortar ammunition up through the hedgerows of Normandy, 24 July 1944: windscreen folded forward under its canvas, no top, crates inside. Front after sister vehicles of the same year.
models['us-weasel-m29'] = {
  family: 'us-weasel', real: true, paint: OLIVE,
  build(rig) {
    weaselGear(rig)
    const g = rig.add('body', null, k => real(k, () => {
      const ids = weaselTub(k), hind = coaming(k); weaselInside(k); weaselFront(k); foldedScreen(k); weaselStern(k)
      // the eye in front for a tow rope
      k.at(0, .7, chin(.7) + .006, () => { box(k, .07, .07, .012, { b: .004 }); pipe(k, [[0, .012, 0], [0, .012, .026]], .012, 'metal', 6); k.at(0, -.018, .024, () => k.lathe([[.019, 0], [.026, -.007], [.033, 0], [.026, .007], [.019, 0]], { axis: 'z', n: 14, m: 'metal' })) })
      // stars on both walls, in front and behind; the number and what else is painted on it
      for (const s of [1, -1]) {
        kit(k, [s * (X + .001), .825, .05], [s, 0, 0], () => painted(k, ids[s], () => mark(k, 'us', .19 * M)))
        put(k, [s * (X + .002), .925, 1.145], [s, 0, 0], () => { k.at(0, 0, 0, () => stencil(k, 'USA', .1, { on: ids[s], gap: .6 }), [0, 0, 0], [.8, 1, 1]) })
        put(k, [s * (X + .002), .785, 1.055], [s, 0, 0], () => k.at(0, 0, 0, () => stencil(k, '40176338-S', .105, { on: ids[s], gap: .24 }), [0, 0, 0], [.8, 1, 1]))
      }
      frontStar(k, ids, .18, .81); kit(k, [.018, .84, BACK - .001], [0, 0, -1], () => painted(k, ids.back, () => mark(k, 'us', .132 * M)))
      put(k, [.064, 1.048, BACK + .009], [0, 0, -1], () => stencil(k, 'USA', .074, { on: hind }))
      painted(k, ids.back, () => faces(k, 'panel', [[[[.54, .94, BACK - .003], [.33, .945, BACK - .003], [.325, .885, BACK - .003], [.53, .88, BACK - .003]], [0, 0, -1]]])); painted(k, ids.back, () => faces(k, 'accent', [[[[.707, .955, BACK - .003], [.693, .955, BACK - .003], [.693, .895, BACK - .003], [.707, .895, BACK - .003]], [0, 0, -1]]]))
      // the load: two stacks of crates with mortar rounds
      for (const [x, z, a] of [[.5, -.345, .006], [-.38, -.36, -.03]]) for (const y of [0, 1, 2]) k.at(x, .665 + y * .192, z, () => crate(k, { plain: y < 2 }), [0, a * (y - 1) * 2, 0])
    }))
    // it has no gun: a shot would leave over the folded screen
    rig.main = { ...g, mouth: [[0, 1.45 * M, 1.5 * M]] }
    return {}
  },
}
