// What only the special troops of Germany wore: the jump smock and the jump boots, the camouflage smock of the army, clothes of the air force, and the camouflage cloth itself. For soldier() in people.js.
//
// Camouflage: SPLINTER, SPLINTER_LW and MARSH are pieces of printed cloth in centimetres. dyed() is cloth() with such a print, dye() prints on any triangles, dyedShell() on a helmet cover, dyedBox() on a pouch.
// The print lies exactly on the drawn cloth with all its folds, and runs on over the pockets. ink says which slot is brown and which green: { b: 'frame', g: 'panel' }; the ground is the slot of the cloth. rain: the slot of the short upright strokes between the patches (null: none).
import { Euler, Matrix4, Quaternion, ShapeUtils, Vector2, Vector3 } from 'three'
import { cross, sub, unit, lerp } from '../../forms.js'
import { SLOTS } from '../../shape.js'
import { layCollar } from './de-dress.js'
import { bootAnkle, instepLaces } from './de-dress-dak.js'
import { cloth, pen, patch, surf, trunk, skirt, hang, shoulderBoard, blots, grenades, lay, strap, ribbon, cm, CM } from './people.js'

const PI = Math.PI, IN = 17.65, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** A place on a smooth line through the places V, t from 0 to 1. */
const curve = (V, t) => { const s = clamp(t, 0, .99999) * (V.length - 1), i = Math.floor(s), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/** Begins a new shape of one surface: k.tri and k.quad inside fn belong to it. id: shapes with the same id have no line between them. */
/** Loose triangles as one piece in one slot. id: that of the piece they lie on, so that they get no line around them. */
export const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }

/** Runs fn in centimetres at p (in the man's units), its X, Y and Z along the three ways given. */
const placed = (k, p, [x, y, z], fn) => { const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); k.at(...p, fn, [e.x, e.y, e.z], CM) }
/** Everything in fn in the lighter tone of its slot: bare steel on black, grey knitting beside dark cloth. */
const light = (k, fn) => { const own = Object.hasOwn(k, 'tri'), was = k.tri; k.tri = function (a, b, c, n, ink) { return was.call(this, a, b, c, n, ink, 1) }; try { fn() } finally { if (own) k.tri = was; else delete k.tri } }

const dice = (i, q) => ((Math.sin(i * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1
/** A triangle that looks the way n, whatever the order of its corners. hi: 1 for the lighter tone. */
export const facing = (k, a, b, c, n, hi) => { const d = cross(sub(b, a), sub(c, a)); if (d[0] * n[0] + d[1] * n[1] + d[2] * n[2] >= 0) k.tri(a, b, c, n, undefined, hi); else k.tri(a, c, b, n, undefined, hi) }
/** As free(), for things that are thin: w is how wide each one is, the ink around them is as thin as that. */
export const thin = (k, m, w, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.tube([[0, 0, 0], [0, 0, w * .01]], w / 2, { m, n: 3 }); fn() }) }
/** A thin blade or strip through the points P, its flat side to N (one for each point), W wide at each: straw, bast, cloth. two: seen from both sides. */
const blade = (k, P, N, W, { two = false, hi, skew = 0 } = {}) => {
  const n = P.length, E = P.map((p, i) => { const t = unit(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), x = unit(cross(N[i], t)), e = i === n - 1 ? skew : 0; return [p.map((q, j) => q + x[j] * W[i] / 2 + t[j] * e), p.map((q, j) => q - x[j] * W[i] / 2 - t[j] * e)] })
  for (let i = 0; i + 1 < n; i++) for (const s of two ? [1, -1] : [1]) { const v = N[i].map(q => q * s); facing(k, E[i][0], E[i][1], E[i + 1][0], v, hi); if (W[i + 1]) facing(k, E[i][1], E[i + 1][1], E[i + 1][0], v, hi) }
}

// ================================================================ printed cloth
/**
 * One piece of cloth that repeats: w wide and h high in centimetres, shapes: [colour, corners [x, y]] with y down. rain: [strokes across, strokes down, long]: they lie on the ground between the patches, where one sees them, and end at the edge of a patch. slant: how far a stroke leans.
 * feather: strokes run a little way into the green, so that its edge looks soft.
 */
const print = (w, h, shapes, { rain: [across, down, long] = [0, 0, 0], slant = 0, round = 0, feather = false } = {}) => {
  const L = shapes.map(([c, P]) => [c, round ? soft(P, round) : P]), r = (i, q) => ((Math.sin(i * 12.99 + q * 78.23) * 43758.5) % 1 + 1) % 1, rain = []
  const inside = ([x, y], P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }
  const hit = (x, y) => { let at = null; for (const [c, P] of L) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (inside([x + i * w, y + j * h], P)) at = c; return at }
  for (let i = 0; i < across; i++) for (let j = 0; j < down; j++) {
    const n = i * down + j; if (r(n, 5) < .12) continue
    const x = (i + .5 + .5 * (r(n, 1) - .5)) * w / across, y0 = (j + ((i * .618) % 1) + .4 * (r(n, 2) - .5)) * h / down, l = long * (.7 + .6 * r(n, 3)), bare = Array.from({ length: 7 }, (_, q) => { const e = q / 6, c = hit(x + (e - .5) * l * slant, y0 + e * l); return !c || (feather && c === 'g' && (q < 2 || q > 4)) })
    let best = [0, 0], a = 0; for (let q = 0; q <= 7; q++) if (!bare[q]) { if (q - a > best[1] - best[0]) best = [a, q]; a = q + 1 }
    const from = best[0] / 6, to = Math.min(1, (best[1] - 1) / 6); if ((to - from) * l < 1.7 || !Array.from({ length: 3 }, (_, q) => hit(x, y0 + l * lerp(from, to, .3 + .2 * q))).some(c => !c)) continue
    rain.push([x + ((from + to) / 2 - .5) * l * slant, y0 + (from + to) / 2 * l, (to - from) * l])
  }
  return { w, h, rain, slant, shapes: L }
}
/** Rounds the corners of an outline. */
const soft = (P, r = .25) => P.flatMap((b, i) => { const n = P.length, a = P[(i + n - 1) % n], c = P[(i + 1) % n], t = (p, q) => [lerp(p[0], q[0], r), lerp(p[1], q[1], r)]; return [t(b, a), t(b, c)] })
/** Splinter cloth of the army (1931): long shards of brown, green ones between them, upright rain. */
export const SPLINTER = print(62, 70, [
  ['b', [[8, -5], [18, -4], [21, 5], [15, 13], [19, 21], [13, 30], [14, 38], [7, 45], [2, 41], [5, 33], [9, 27], [6, 19], [11, 10], [5, 3]]],
  ['b', [[38, 8], [45, 3], [49, 14], [45, 23], [51, 32], [45, 42], [37, 45], [40, 34], [35, 28], [40, 19]]],
  ['b', [[25, 53], [36, 49], [47, 53], [50, 60], [40, 66], [31, 62], [21, 65], [17, 58]]],
  ['g', [[19, 21], [28, 26], [35, 28], [40, 34], [37, 45], [27, 43], [13, 30]]],
  ['g', [[49, 14], [59, 9], [66, 15], [63, 26], [51, 32], [45, 23]]],
  ['g', [[7, 45], [14, 52], [17, 58], [10, 65], [-2, 61], [-7, 49], [2, 41]]],
], { rain: [34, 11, 5], slant: .1 })
/** Splinter cloth of the air force (1941): the same shards, smaller and closer, upright rain. */
export const SPLINTER_LW = print(48, 54, [
  ['b', [[1, -3], [9, -6], [15, 0], [12, 7], [19, 13], [14, 20], [6, 17], [7, 10], [-1, 6]]],
  ['b', [[26, 5], [33, 1], [40, 6], [36, 14], [44, 21], [40, 28], [32, 26], [33, 18], [27, 15]]],
  ['b', [[3, 28], [14, 25], [20, 30], [16, 36], [24, 41], [18, 47], [9, 43], [10, 35], [2, 35]]],
  ['b', [[31, 38], [39, 35], [46, 39], [47, 45], [40, 48], [35, 44], [29, 46]]],
  ['g', [[14, 20], [19, 13], [27, 15], [33, 18], [32, 26], [24, 31], [20, 30], [14, 25]]],
  ['g', [[24, 41], [31, 38], [29, 46], [36, 53], [25, 57], [18, 47]]],
  ['g', [[44, 21], [51, 15], [59, 21], [54, 30], [46, 32], [40, 28]]],
], { rain: [26, 9, 4.6], slant: 0 })
/** Marsh cloth of the army (1943 and 1944): green bands that flow down at a slant, islands of red brown at their sides, soft edges, fine upright rain. */
export const MARSH = print(60, 64, [
  ['g', [[-6, 8], [2, 4], [12, 8], [20, 6], [27, 12], [34, 14], [38, 21], [46, 23], [52, 30], [62, 31], [66, 36], [58, 38], [48, 36], [42, 30], [34, 28], [31, 35], [35, 42], [30, 46], [25, 40], [26, 32], [24, 24], [17, 14], [8, 15], [0, 14]]],
  ['g', [[5, 36], [13, 33], [19, 38], [21, 45], [30, 50], [40, 50], [46, 56], [56, 57], [58, 62], [48, 64], [40, 60], [30, 58], [20, 53], [13, 46], [6, 43]]],
  ['g', [[43, 2], [52, -1], [58, 4], [56, 12], [50, 14], [47, 8]]],
  ['g', [[50, 44], [57, 42], [64, 46], [61, 51], [54, 51]]],
  ['b', [[2, 17.5], [9, 17], [16, 19], [21, 25], [16, 29.5], [8, 27], [1, 24]]],
  ['b', [[38, 11], [46, 12], [50, 17], [48, 21.5], [40, 19.5], [36, 14]]],
  ['b', [[36.5, 33], [44, 35], [50, 39], [48, 46], [41, 47], [37, 41]]],
  ['b', [[9, 52], [18, 55], [25, 59], [23, 66], [14, 66], [7, 60]]],
], { rain: [36, 11, 5.4], slant: .06, round: .2, feather: true })

/** What lies left of the line from A to B. */
const keep = (P, A, B) => { const out = [], s = p => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]); for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = s(p), b = s(q); if (a >= 0) out.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } return out }
/** Prints cloth on triangles T = [{ p: 3 places, n: 3 normals, t: 3 places on the cloth in centimetres }...]. ink: the slots of its colours, id: that of the surface below, d: how far off it, turn: the cloth turned around, by: how large it is printed. */
export function dye(k, T, pat, { ink = { b: 'frame', g: 'panel' }, rain = null, id, d = .009, turn = 0, by = 1, move = [0, 0] } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), out = {}
  for (const { p, n, t } of T) {
    let q = t.map(([x, y]) => [(x * c - y * s) / by + move[0], (x * s + y * c) / by + move[1]]), o = [0, 1, 2]
    const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (Math.abs(area) < 1e-6) continue; if (area < 0) { o = [0, 2, 1]; q = o.map(i => q[i]) }
    const A = Math.abs(area), lo = [0, 1].map(i => Math.min(q[0][i], q[1][i], q[2][i])), hi = [0, 1].map(i => Math.max(q[0][i], q[1][i], q[2][i]))
    for (const [col, S] of pat.shapes) {
      const box = S.box ??= [Math.min(...S.map(v => v[0])), Math.min(...S.map(v => v[1])), Math.max(...S.map(v => v[0])), Math.max(...S.map(v => v[1]))]
      for (let i = Math.ceil((lo[0] - box[2]) / pat.w); i * pat.w + box[0] < hi[0]; i++) for (let j = Math.ceil((lo[1] - box[3]) / pat.h); j * pat.h + box[1] < hi[1]; j++) {
        let P = S.map(([x, y]) => [x + i * pat.w, y + j * pat.h]); for (let e = 0; e < 3 && P.length > 2; e++) P = keep(P, q[e], q[(e + 1) % 3]); if (P.length < 3) continue
        const V = P.map(([x, y]) => { const b1 = ((x - q[0][0]) * (q[2][1] - q[0][1]) - (y - q[0][1]) * (q[2][0] - q[0][0])) / A, b2 = ((q[1][0] - q[0][0]) * (y - q[0][1]) - (q[1][1] - q[0][1]) * (x - q[0][0])) / A, w = [1 - b1 - b2, b1, b2], mix = L => [0, 1, 2].map(a => w[0] * L[o[0]][a] + w[1] * L[o[1]][a] + w[2] * L[o[2]][a]), N = mix(n); return [mix(p).map((a, z) => a + N[z] * d), N] })
        const F = V.length === 3 ? [[0, 1, 2]] : ShapeUtils.triangulateShape(P.map(v => new Vector2(...v)), [])
        for (const [a, b, e] of F) { const w = (P[b][0] - P[a][0]) * (P[e][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[e][0] - P[a][0]); if (Math.abs(w) < .12) continue; (out[col] ??= []).push((w > 0) === (area > 0) ? [V[a], V[b], V[e]] : [V[a], V[e], V[b]]) }
      }
    }
  }
  for (const [col, L] of Object.entries(out)) if (ink[col]) free(k, ink[col], () => { for (const [a, b, e] of L) k.tri(a[0], b[0], e[0], [a[1], b[1], e[1]]) }, id)
  if (rain) wet(k, T, pat, { slot: rain, id, d: d * 1.7, turn, by, move })
}
/** The strokes of rain on such triangles: each a thin splinter with its point down, its corners on the drawn cloth. */
function wet(k, T, pat, { slot, id, d, turn, by, move, w = .4 }) {
  const c = Math.cos(turn), s = Math.sin(turn), N = 6, net = new Map(), cell = (x, y) => Math.floor(x / N) + ',' + Math.floor(y / N), lo = [Infinity, Infinity], hi = [-Infinity, -Infinity]
  for (const { p, n, t } of T) {
    const q = t.map(([x, y]) => [(x * c - y * s) / by + move[0], (x * s + y * c) / by + move[1]]), A = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (Math.abs(A) < 1e-6) continue
    const a = [0, 1].map(i => Math.min(q[0][i], q[1][i], q[2][i])), b = [0, 1].map(i => Math.max(q[0][i], q[1][i], q[2][i])); for (const i of [0, 1]) { lo[i] = Math.min(lo[i], a[i]); hi[i] = Math.max(hi[i], b[i]) }
    for (let x = Math.floor(a[0] / N); x <= Math.floor(b[0] / N); x++) for (let y = Math.floor(a[1] / N); y <= Math.floor(b[1] / N); y++) { const key = x + ',' + y; (net.get(key) ?? net.set(key, []).get(key)).push([p, n, q, A]) }
  }
  /** The place on the cloth that belongs to a place of the print. */
  const find = (x, y) => { for (const [p, n, q, A] of net.get(cell(x, y)) ?? []) { const b1 = ((x - q[0][0]) * (q[2][1] - q[0][1]) - (y - q[0][1]) * (q[2][0] - q[0][0])) / A, b2 = ((q[1][0] - q[0][0]) * (y - q[0][1]) - (q[1][1] - q[0][1]) * (x - q[0][0])) / A; if (b1 < -.001 || b2 < -.001 || b1 + b2 > 1.001) continue; const m = L => [0, 1, 2].map(i => (1 - b1 - b2) * L[0][i] + b1 * L[1][i] + b2 * L[2][i]), v = m(n); return [m(p).map((e, i) => e + v[i] * d), v] } return null }
  const L = []
  pat.rain.forEach(([rx, ry, l]) => { for (let i = Math.ceil((lo[0] - rx) / pat.w); i * pat.w + rx < hi[0]; i++) for (let j = Math.ceil((lo[1] - ry) / pat.h); j * pat.h + ry < hi[1]; j++) {
    const x = rx + i * pat.w, y = ry + j * pat.h, e = l * pat.slant / 2, V = [find(x - e - w / 2, y - l / 2), find(x - e + w / 2, y - l / 2), find(x + e, y + l / 2)]; if (V.every(Boolean)) L.push(V)
  } })
  if (L.length) free(k, slot, () => { for (const [a, b, e] of L) { const u = cross(sub(b[0], a[0]), sub(e[0], a[0])), up = u[0] * a[1][0] + u[1] * a[1][1] + u[2] * a[1][2] > 0; if (up) k.tri(a[0], b[0], e[0], [a[1], b[1], e[1]]); else k.tri(a[0], e[0], b[0], [a[1], e[1], b[1]]) } }, id)
}
/** Two triangles for each cell of a net of places G, normals N and places on the cloth X. */
const cells = (G, N, X) => { const T = []; for (let i = 0; i + 1 < G.length; i++) for (let j = 0; j + 1 < G[0].length; j++) for (const L of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) T.push({ p: L.map(([a, b]) => G[a][b]), n: L.map(([a, b]) => N[a][b]), t: L.map(([a, b]) => X[a][b]) }); return T }
/** The triangles that cloth() drew for S, with where they lie on the printed cloth. n, seg: as given to cloth(), from: the angle where the cloth is sewn together. */
const threads = (S, n, seg, from = 0) => {
  const N = Math.round(S.n * seg), us = Array.from({ length: N + 1 }, (_, i) => i / N * S.n), G = us.map(u => Array.from({ length: n }, (_, j) => S.out(u, (j + 1e-4) / n * 2 * PI))), at = (i, j) => G[clamp(i, 0, N)][((j % n) + n) % n], j0 = Math.round(from / 2 / PI * n)
  let R = 0; { const i = Math.round(N / 2); for (let j = 0; j < n; j++) R += Math.hypot(...sub(at(i, j), at(i, j + 1))) * IN }
  S.wide = R; const X = us.map(u => { const y = -S.at(u)[1] * IN; return Array.from({ length: n + 1 }, (_, j) => [j / n * R, y]) })
  const M = us.map((u, i) => Array.from({ length: n + 1 }, (_, q) => { const j = q + j0, a = S.normal(u, j / n * 2 * PI), b = cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))), l = Math.hypot(...b); return l < 1e-7 ? a : unit(a.map((x, z) => x + 1.9 * (b[z] / l - x))) }))
  return { T: cells(us.map((_, i) => Array.from({ length: n + 1 }, (_, q) => at(i, q + j0))), M, X), at: (y, v) => [((v - from) % (2 * PI) + 2 * PI) % (2 * PI) / 2 / PI * R, -y * IN] }
}
/** cloth() out of printed cloth: the same rows and options, and print: { pat, ink, turn, by, move, from, rain: the slot of the strokes, or null }. S.print goes on to pocketOn(). */
export function dyed(k, rows, o = {}, pr = null) { const S = cloth(k, rows, o); return pr ? dyeOn(k, S, { n: o.n ?? 16, seg: o.seg ?? 1.5, id: o.id }, pr) : S }
/** Prints on a cloth S that is drawn already: n, seg, id as given to cloth(). */
export function dyeOn(k, S, { n = 16, seg = 1.5, id }, pr) {
  const { T, at } = threads(S, n, seg, pr.from ?? 0); S.print = { ...pr, at, id }; dye(k, T, pr.pat, { ...pr, id }); return S
}
/** A piece of cloth sewn on a cloth S, h high: its corners by y [top, bottom] and v [left, right] with turn (radians) around its middle; the print of S runs on over it. edge: it has a line around itself (false: it is only felt). Returns at(p, q) for what lies on it. */
export function patchOn(k, S, [y1, y0], [v0, v1], { m = 'main', h = .05, turn = 0, na = 3, nb = 4, id, r } = {}) {
  const cy = (y1 + y0) / 2, cv = (v0 + v1) / 2, R = r ?? Math.hypot(...S(S.to(cy), cv).filter((_, i) => i !== 1)), c = Math.cos(turn), s = Math.sin(turn)
  const pos = (p, q) => { const y = lerp(y1, y0, p) - cy, x = (lerp(v0, v1, q) - cv) * R; return [cy + y * c + x * s, cv + (x * c - y * s) / R] }, put = ([y, v], d) => { const u = S.to(y), n = S.normal(u, v); return [(S.out ? S.out(u, v) : S(u, v)).map((a, i) => a + n[i] * d), n] }
  const P = [0, 0, ...Array.from({ length: na - 1 }, (_, i) => (i + 1) / na), 1, 1], Q = [0, 0, ...Array.from({ length: nb - 1 }, (_, i) => (i + 1) / nb), 1, 1], E = [P, Q].map(L => L.map((_, i) => i === 0 || i === L.length - 1))
  const G = P.map((p, i) => Q.map((q, j) => put(pos(p, q), E[0][i] || E[1][j] ? -.02 : h))), N = P.map((_, i) => Q.map((_, j) => { const n = G[i][j][1], a = G[Math.min(i + 1, P.length - 1)][j][0], b = G[Math.max(i - 1, 0)][j][0], e = G[i][Math.min(j + 1, Q.length - 1)][0], f = G[i][Math.max(j - 1, 0)][0], w = cross(sub(a, b), sub(e, f)), l = Math.hypot(...w); return l < 1e-7 ? n : unit(n.map((x, z) => x + .9 * (w[z] / l))) }))
  const g = G.map(r1 => r1.map(x => x[0])); free(k, m, () => { for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < Q.length; j++) { if (E[0][i] && E[1][j]) continue; k.quad(g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1], [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]) } }, id)
  if (S.print) { const [x0] = S.print.at(cy, cv), near = ([x, y]) => [x - Math.round((x - x0) / S.wide) * S.wide, y]; dye(k, cells(g, N, P.map(p => Q.map(q => near(S.print.at(...pos(p, q)))))), S.print.pat, { ...S.print, id: id ?? k.piece }) }
  return (p, q) => pos(p, q)
}
/** A flat strap of printed cloth on a cloth S through [y, v] places, w wide in centimetres, d off it. */
export function dyedBand(k, S, pts, w, { m = 'main', pr, d = .06, h = .05, seg = 3, id } = {}) {
  const at = t => { const q = clamp(t, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i, [a, b, c, e] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]], [y, v] = [0, 1].map(z => .5 * (2 * b[z] + (c[z] - a[z]) * f + (2 * a[z] - 5 * b[z] + 4 * c[z] - e[z]) * f * f + (3 * b[z] - a[z] - 3 * c[z] + e[z]) * f ** 3)), u = S.to(y); return [S.out(u, v), S.normal(u, v)] }
  const N = (pts.length - 1) * seg, G = [], M = [], X = [], r = w / 2 / IN; let far = 0, was = null
  for (let i = 0; i <= N; i++) { const [p, n] = at(i / N), t = unit(sub(at((i + .4) / N)[0], at((i - .4) / N)[0])), x = unit(cross(t, n)); if (was) far += Math.hypot(...sub(p, was)) * IN; was = p; G.push([[-1, -.03], [-.94, h], [0, h + .01], [.94, h], [1, -.03]].map(([a, b]) => p.map((e, z) => e + x[z] * a * r + n[z] * (b + (b > 0 ? d : 0))))); M.push([-.8, -.3, 0, .3, .8].map(a => unit(n.map((e, z) => e + x[z] * a)))); X.push([-1, -.94, 0, .94, 1].map(a => [a * w / 2, far])) }
  free(k, m, () => { for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) k.quad(G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1], [M[i][j], M[i + 1][j], M[i + 1][j + 1], M[i][j + 1]]) }, id); if (pr) dye(k, cells(G, M, X), pr.pat, { ...pr, id: id ?? k.piece })
}
/** A pouch or a flap of printed cloth in centimetres: a box w wide, h high and t thick around its middle, Z out of the body. */
export function dyedBox(k, w, h, t, { m = 'main', pr, b = .6, move = [0, 0] } = {}) {
  const x = w / 2, y = h / 2, B = (d, z) => [[-x + d, -y + d, z], [x - d, -y + d, z], [x - d, y - d, z], [-x + d, y - d, z]], A = B(0, 0), C = B(0, t - b), D = B(b, t), T = []
  const face = (P, U) => { const n = unit(cross(sub(P[1], P[0]), sub(P[3], P[0]))); for (const L of [[0, 1, 2], [0, 2, 3]]) T.push({ p: L.map(i => P[i]), n: [n, n, n], t: L.map(i => U[i]) }) }
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, U = (P, e) => P.map(p => [p[0] * (1 + e), -p[1] * (1 + e)]); face([A[i], A[j], C[j], C[i]], [...U([A[i], A[j]], .5), ...U([C[j], C[i]], 0)]); face([C[i], C[j], D[j], D[i]], U([C[i], C[j], D[j], D[i]], 0)) } face(D, D.map(p => [p[0], -p[1]]))
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (const { p, n } of T) k.tri(...p, n) }); if (pr) { const id = k.piece; dye(k, T, pr.pat, { ...pr, move, id, d: .12 }) }
}
/** A soft full pouch of printed or plain cloth in centimetres: w wide, h high and t thick, its back at Z = 0. sag: how much fuller it is below. */
export const softPouch = (k, w, h, t, { m = 'main', pr = null, sag = .18, ps = [0, .08, .5, .92, 1], qs = [0, .06, .35, .65, .94, 1], id, move = [0, 0] } = {}) => {
  const at = (p, q) => { const a = Math.min(1, Math.abs(2 * p - 1)), b = Math.min(1, Math.abs(2 * q - 1)), e = (1 - a ** 4) ** .4 * (1 - b ** 5) ** .4; return [(q - .5) * w * (1 + .03 * Math.sin(p * PI)), (.5 - p) * h * (1 - .05 * (1 - b * b)), t * e * (1 + sag * (p - .5)) + .25 * Math.sin(q * 7 + p * 3) * e] }
  dyedSurf(k, at, { m, ps, qs, wide: w, high: h, id }, pr && { ...pr, move, d: .1 })
}
/** Any shape at(p, q) (p and q from 0 to 1) out of printed cloth. ps, qs: how fine, wide, high: its size in centimetres along q and p, turn: it looks the wrong way out. */
export function dyedSurf(k, at, { m = 'main', ps = 6, qs = 16, wide = 60, high = 30, id, turn = false } = {}, pr = null) {
  const L = n => (Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => i / n)), P = L(ps), Q = L(qs), G = P.map(p => Q.map(q => at(p, q))), e = 1e-3, N = P.map(p => Q.map(q => { const a = clamp(p, e, 1 - e), v = cross(sub(at(a + e, q), at(a - e, q)), sub(at(a, q + e), at(a, q - e))), l = Math.hypot(...v) || 1; return v.map(x => (turn ? -x : x) / l) })), T = cells(G, N, P.map(p => Q.map(q => [q * wide, p * high]))).map(o => (turn ? Object.fromEntries(Object.entries(o).map(([a, [b, c, d]]) => [a, [b, d, c]])) : o))
  free(k, m, () => { for (const { p, n } of T) k.tri(...p, n) }, id); if (pr) dye(k, T, pr.pat, { d: .012, ...pr, id: id ?? k.piece })
}
/** The print on a cloth cover of a helmet H (in dress(k, H)): seen from above, so that it does not shrink at the crown. id: that of the helmet. */
export function dyedShell(k, H, pr, { id, n = 24, from = 0 } = {}) {
  const ps = [0, .08, .2, .34, .48, .62, .75, .88, .985], A = Array.from({ length: n + 1 }, (_, j) => j / n * 2 * PI), G = ps.map(t => A.map(a => H(a, t))), N = ps.map(t => A.map(a => H.normal(a, Math.max(.02, t)))), X = ps.map(t => A.map(a => [Math.sin(a) * t * 23 + 40, Math.cos(a) * t * 26 + 40])); dye(k, cells(G, N, X), pr.pat, { ...pr, id, d: .1 })
}

/** The tent cloth of the army as a roll, in centimetres around its middle, lying across: l long, r thick, printed all round with its rain. ties: where its straps are (parts of its half length), tie: their slot. */
export function tentRoll(k, { l = 34, r = 5.8, m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', pat = SPLINTER, tie = 'metal', ties = [-.5, .5], n = 12 } = {}) {
  k.at(0, 0, 0, () => {
    const R = r * CM, L = l * CM, S = dyed(k, [[-L / 2, 0, R * .8, R * .8, R * .8, 2], [-L / 2 + .06, 0, R * .98, R * .98, R * .98, 2], [-L * .25, 0, R * 1.03, R, R, 2], [0, 0, R * .98, R * 1.02, R, 2], [L * .25, 0, R * 1.03, R, R * 1.02, 2], [L / 2 - .06, 0, R * .98, R * .98, R * .98, 2], [L / 2, 0, R * .8, R * .8, R * .8, 2]], { m, n, seg: 1, id: 71 }, { pat, ink, rain, turn: PI / 2, by: .8, from: PI, move: [11, 7] })
    // the edge of the cloth that ends the roll, and the turns one sees at its two ends
    pen(k, S, [[-L * .47, .8], [0, .88], [L * .47, .76]], .03, { even: true })
    for (const s of [1, -1]) k.at(0, s * L / 2, 0, () => cm(k, () => { for (const q of [.55, .25]) k.lathe([[r * q + .14, 0], [r * q + .14, .2], [r * q - .14, .2]], { n: 10, m: 'ink' }) }), [s > 0 ? 0 : PI, 0, 0])
    for (const t of ties) strap(k, S, [[t * L / 2, 0], [t * L / 2, PI], [t * L / 2, 2 * PI]], 2, { m: tie, h: .4, d: .2, seg: 5 })
  }, [0, 0, PI / 2], 1 / CM)
}

// ================================================================ cut and collar
const ARM = s => (s > 0 ? 61 : 62)
/** Loose sleeves for soldier(): upper and fore. fat: how wide, pr: the print, cuff(k, S, b): what closes them at the wrist, slim: how narrow the wrist is. */
export const sleeves = ({ m = 'main', fat = .06, pr = null, cuff, slim = .02, n = pr ? 14 : 16, seg = pr ? 1.6 : 2 } = {}) => {
  const p = (s, q) => pr && { ...pr, from: PI, move: [s * 9 + q * 23, q * 31 + (s > 0 ? 5 : 19)] }
  return {
    upper(k, a, s, bent = .6) { const h = .03 + .06 * bent; return dyed(k, [[-.3, 0, .15, .16, .16], [-.2, 0, .27 + fat, .285 + fat, .285 + fat], [0, 0, .355 + fat, .39 + fat, .39 + fat], [.45, 0, .37 + fat, .405 + fat, .395 + fat], [1.1, .01, .35 + fat, .375 + fat, .37 + fat], [a, .03, .34 + fat, .365 + fat, .355 + fat], [a + .16, .05, .28 + fat, .28 + fat, .28 + fat]], { m, n, seg, id: ARM(s), folds: [[-.24, 1.9, 1.0, .5, .05, .1, .6], [-.6, 1.2, 1.2, -.5, .06, .12, .6], [-1.0, .9, 1.0, -.5, .045, .12, 0], [-a + .8, PI - .35, 1.7, .34, h * .8, .11, .8], [-a + .46, PI - .15, 2.1, .2, h * 1.05, .11], [-a + .14, PI, 2.3, .06, h * 1.15, .1], [-a + .3, .5, .9, -.3, .045, .1, 0]] }, p(s, 0)) },
    fore(k, b, s, bent = .6) {
      const h = .03 + .06 * bent, S = dyed(k, [[-.3, .03, .2, .2, .2], [-.18, .04, .3 + fat, .325 + fat, .3 + fat], [.06, .03, .34 + fat, .37 + fat, .345 + fat], [.55, .01, .335 + fat, .35 + fat, .345 + fat], [1.0, 0, .3 + fat, .31 + fat, .31 + fat], [b - .22, 0, .265 + fat * .8, .27 + fat * .8, .27 + fat * .8], [b - .1, 0, .205 + slim, .21 + slim, .21 + slim], [b + .06, 0, .2 + slim, .205 + slim, .205 + slim]], { m, n, seg, id: ARM(s), folds: [[-.14, PI, 2.3, -.06, h * 1.1, .1], [-.42, PI + .15, 2.0, -.2, h * .95, .11], [-.74, PI + .4, 1.6, -.32, h * .7, .11, .8], [-b + .62, .8, 1.5, .2, .055, .1, 0], [-b + .46, -1.6, 1.3, -.15, .05, .09, 0]] }, p(s, 1))
      cuff?.(k, S, b, s); return S
    },
  }
}
/**
 * A collar that lies on the cloth S it is sewn to, plain or printed. Half of it: fold: [angle around the neck, height] of its upper line from the front to the back, edge: [height, angle on S] of its lower edge from its front point to the back. r: how far its fold is from the middle of the neck, off: how far its edge lies off S.
 * COLLAR has the lines for a shirt and for a jacket worn open, and for one that is buttoned up.
 */
export function lyingCollar(k, S, { fold, edge, m = 'main', pr = null, r = .42, off = .045, h = .035, n = 9, id = 68 } = {}) {
  const at = (p, q, d = 0) => {
    const [a, y] = curve(fold, q), [ye, ve] = curve(edge, q), A = [Math.sin(a) * r, y, .05 + Math.cos(a) * r], u = S.to(ye), B = S(u, ve, off), nn = S.normal(u, ve), o = unit([Math.sin(a), .75, Math.cos(a)]), g = unit(o.map((x, i) => x * (1 - p) + nn[i] * p)), b = Math.sin(p * PI) * .05 + (p < .12 ? -.03 * (1 - p / .12) : 0)
    return A.map((x, i) => lerp(x, B[i], p) + g[i] * (b + d))
  }
  const Q = Array.from({ length: n }, (_, i) => (i / (n - 1)) ** 1.25)
  k.mirror(s => {
    if (pr) dyedSurf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: Q, wide: 26, high: 9, id }, { ...pr, move: [(pr.move?.[0] ?? 0) + s * 17, pr.move?.[1] ?? 0] }); else surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: Q, id })
    surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: Q, id }); surf(k, (p, q) => at(q, 0, h * (1 - p)), { m, ps: 1, qs: 4, id, turn: true })
    surf(k, (p, q) => { const [a, y] = curve(fold, q), R = lerp(r, r * .9, p); return [Math.sin(a) * R, y + .01 - p * .2, .05 + Math.cos(a) * R] }, { m, ps: 1, qs: Q, id, turn: true })
  })
  return at
}
export const COLLAR = {
  shirt: { r: .41, fold: [[.44, 2.27], [.8, 2.4], [1.35, 2.52], [2.0, 2.59], [2.6, 2.62], [PI, 2.63]], edge: [[1.96, .3], [2.06, .54], [2.22, 1.05], [2.33, 1.6], [2.34, 2.3], [2.32, PI]] },
  open: { r: .455, fold: [[.62, 2.2], [.95, 2.34], [1.4, 2.46], [2.0, 2.54], [2.6, 2.57], [PI, 2.59]], edge: [[1.8, .5], [1.9, .8], [2.1, 1.22], [2.23, 1.64], [2.22, 2.3], [2.18, PI]] },
  shut: { r: .425, fold: [[.05, 2.29], [.5, 2.37], [1.1, 2.5], [1.8, 2.59], [2.5, 2.62], [PI, 2.63]], edge: [[1.98, .16], [2.05, .42], [2.19, .98], [2.31, 1.57], [2.31, 2.3], [2.28, PI]] },
}
/** The V of an open neck on a trunk S that begins at the neck (OPEN rows): first the shirt, in it the skin. to, skinTo: how far down each is open, w: half its width above, as an angle. */
export function openNeck(k, S, { m = 'trim', skin = 'accent', to = 1.72, skinTo = 1.98, w = .95 } = {}) {
  const V = (y, v, slot, d) => patch(k, S, [[2.4, -v], [2.4, v], [2.26, v * .62], [lerp(y, 2.26, .5), v * .3], [y, 0], [lerp(y, 2.26, .5), -v * .3], [2.26, -v * .62]], slot, { d, size: .3 })
  if (m) V(to, w, m, .022); if (skin) V(skinTo, w * .72, skin, .036)
}
/** The trunk in a loose smock that is held by a belt: it hangs over the belt a little. */
export const looseTrunk = (fat = .1, over = .07) => trunk(fat).map(([y, z, w, f, b, e]) => { const q = Math.exp(-(((y + .36) / .3) ** 2)), t = y > -.16 ? .05 * (y + .16) / .16 : 0; return [y, z, w + over * q * .8 - t, f + over * q - t, b + over * q - t, e] })
const SMOCKFOLDS = [[1.55, 1.25, 1.0, .6, .06, .13], [1.55, -1.25, 1.0, -.6, .06, .13], [1.1, 1.1, .9, .5, .045, .12, 0], [1.1, -1.1, .9, -.5, .045, .12, 0], [.7, 1.35, 1.1, -.35, .06, .12], [.64, -1.35, 1.1, .35, .06, .12], [.3, .8, .9, -.14, .06, .11, .7], [.27, -.9, .9, .14, .06, .11, .7], [.3, 2.4, 1.0, -.25, .06, .12], [.33, -2.4, 1.0, .25, .06, .12], [1.3, 2.2, .9, .5, .05, .12, .8], [1.3, -2.2, .9, -.5, .05, .12, .8]]
/** Short gathers above or below a drawn-in place: lines from y0 to y1 at the angles vs. */
export const gathers = (k, S, y0, y1, vs, w = .045) => k.one(() => { for (const v of vs) pen(k, S, [[y0, v], [(y0 + y1) / 2, v * 1.02 + .02], [y1, v * 1.05]], w, { seg: 2 }) })
const stud = (k, S, y, v, { m = 'metal', r = .75, d = .03 } = {}) => lay(k, S, y, v, () => k.lathe([[r, 0], [r * .75, .4], [0, .45]], { axis: 'z', n: 6, m }), { d })

// ================================================================ the paratroopers of the air force
/**
 * The third jump smock (from 1942): splinter cloth of the air force, open all the way down under a fly, two steep breast pockets and two level thigh pockets, all with a zip under a long flap; the hem closed with press studs around each thigh for the jump. The collar of the shirt shows in its open neck.
 * Give smockShorts() to the trousers with it. ink, m: the print and its ground, shirt: the slot of the shirt, zip: that of zips and studs.
 */
export const jumpSmock3 = ({ m = 'main', ink = { b: 'frame', g: 'panel' }, shirt = 'trim', zip = 'metal', rain = 'panel', fat = .12, pat = SPLINTER_LW, breast = true, eagle = null } = {}) => {
  const pr = { pat, ink, rain }
  return {
    ...sleeves({ m, fat: .085, pr, cuff(k, S, b) { strap(k, S, [[-b + .1, 0], [-b + .1, PI], [-b + .1, 2 * PI]], 2.6, { m, h: .35, d: .75, seg: 6, id: 60 }); for (const v of [1.2, 1.7]) stud(k, S, -b + .1, v, { m: zip, d: .065 }); gathers(k, S, -b + .42, -b + .2, [.2, .9, 1.7, 2.5, 3.3, 4.1, 4.9, 5.7], .035) } }),
    torso(k) {
      const S = dyed(k, looseTrunk(fat).slice(1), { m, n: 22, seg: 1.7, id: 65, folds: SMOCKFOLDS }, { ...pr, move: [3, 9] }); openNeck(k, S, { m: shirt, to: 1.78 })
      lyingCollar(k, S, { ...COLLAR.open, m, pr: { ...pr, move: [8, 3] }, off: .085 }); lyingCollar(k, S, { ...COLLAR.shirt, r: .435, m: shirt, id: 69, h: .03, off: .14 })
      patchOn(k, S, [1.84, .02], [-.06, .19], { m, h: .035, na: 5, nb: 1 }); stud(k, S, 1.74, .02, { m: zip, r: .8, d: .04 })
      if (breast) k.mirror(() => { patchOn(k, S, [1.9, 1.18], [.42, .76], { m, h: .045, turn: -.32, na: 4, nb: 2 }) }); if (eagle) flyingEagle(k, S, { m: eagle, y: 1.64, v: -.3, s: .82 }); gathers(k, S, .4, .03, [-1.1, -.7, -.3, .34, .72, 1.15, 1.7, 2.2, 2.8, 3.5, 4.1, 4.6]); return S
    },
    pelvis(k) {
      const f = fat, S = dyed(k, [[-.12, .02, .93 + f, .68 + f, .6 + f, 2.3], [.12, .02, .97 + f, .71 + f, .65 + f, 2.3], [.45, .01, 1.06 + f, .76 + f, .76 + f, 2.3], [.85, 0, 1.12 + f, .73 + f, .8 + f, 2.4], [1.15, 0, 1.04 + f, .62 + f, .7 + f, 2.3], [1.44, 0, .66, .46, .54, 2], [1.56, 0, .2, .2, .2, 2]], { m, n: 22, seg: 1.7, id: 65, folds: [[-.55, .8, .8, .35, .055, .12], [-.6, -.8, .8, -.35, .055, .12], [-.5, 2.6, .8, .2, .05, .11], [-.55, -2.4, .8, -.2, .05, .11], [-.9, PI, .9, .1, .05, .12]] }, { ...pr, move: [3, 47] })
      gathers(k, S, -.22, -.6, [-1.0, -.55, .42, .85, 1.5, 2.4, 3.1, 3.8, 4.7]); patchOn(k, S, [-.14, -1.3], [-.1, .17], { m, h: .04, na: 4, nb: 1 }); return S
    },
  }
}
/** The hem of the jump smock closed around the thighs, like wide shorts over the trousers. T: a trousers(), drawn whole below it so that no seam shows at a bent knee, to: how far down they reach, open: how many press studs stay open. */
export const smockShorts = (T, { m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', zip = 'metal', to = 1.5, pat = SPLINTER_LW } = {}) => ({
  ...T, thigh(k, a, s) {
    const S = T.thigh(k, a, s), L = dyed(k, [[-.34, 0, .5, .52, .56, 2], [-.05, 0, .7, .7, .78, 2.1], [.4, .02, .76, .77, .82, 2.1], [to * .6, .03, .76, .8, .8, 2.1], [to - .16, .03, .7, .75, .74, 2.05], [to, .03, .64, .68, .67, 2], [to + .05, .03, .52, .56, .55, 2]], { m, n: 18, seg: 1.8, id: 65, folds: [[-.42, -1.0, 1.0, .45, .06, .13], [-to * .6, .4, 1.0, -.3, .06, .12], [-to * .55, PI, 1.0, .2, .06, .12], [-to * .72, 1.7, .9, .3, .055, .11], [-to * .8, -1.6, .9, .25, .055, .11]] }, { pat, ink, rain, from: s > 0 ? PI : 0, move: [s > 0 ? 14 : 33, s > 0 ? 22 : 6] })
    // the zipped pocket under its long flap, the gathered hem and its press studs at the inner side
    patchOn(k, L, [-.2, -.54], [-.62, .62], { m, h: .055, na: 2, nb: 5 }); lay(k, L, -.62, .3, () => k.box(.9, 2.6, .5, { m: zip, b: .1 }), { d: .02 }); gathers(k, L, -to + .3, -to + .03, Array.from({ length: 9 }, (_, i) => i * .7 - 2.7), .04)
    for (const v of [-1.1, 2.1]) stud(k, L, -to + .1, v, { m: zip, d: .012 }); return S
  },
})
/** posed() leaves out all of a boot that stands more than 2 cm over the ankle, also an ankle that leans with the shin, as this one. So when the man has a list k.late, fn waits in it until he is done: see withAnkles(). */
const atLast = (k, fn) => { if (!k.late) return fn(); const { m, shin } = k; k.late.push(() => { const was = k.m; k.m = m; k.shin = shin; try { fn() } finally { k.m = was; k.shin = undefined } }) }
/** Draws a man with posed() in jumpBoots2(): withAnkles(k, () => posed(k, { ... })). */
export const withAnkles = (k, fn) => {
  const late = k.late = []; try { fn() } finally { k.late = undefined }
  const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri; k.tri = function (a, b, c, n, ink, hi) { return tri.call(this, a, b, c, n, ink, hi ? .8 : .3) }; try { for (const f of late) f() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
}
/** Jump boots of the second kind (from 1941): black, laced in front from above the toes to a hand over the ankle with a dark lace. Give them as wear, with trousers({ to: about y, boots: { m: 'metal' } }). y: their upper end, from the knee, lace: the slot of the lace. */
export const jumpBoots2 = ({ m = 'metal', y = 1.5, lace = 'ink' } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .1, .01, .33, .35, .37, 2], [y, .01, .37, .39, .41, 2], [y + .06, .01, .375, .395, .415, 2], [y + .4, .02, .345, .375, .39, 2], [b - .36, .01, .318, .36, .385, 2], [b - .12, .02, .27, .3, .31, 2], [b, .02, .2, .22, .22, 2]], { m, n: 14, id: 72, folds: [[-b + .2, 0, 1.4, .06, .03, .07, 0], [-b + .42, 1.75, 1.1, -.1, .03, .07, .6], [-b + .36, -1.75, 1.1, .1, .03, .07, .6], [-b + .3, PI, 1.0, .1, .03, .07, .6]] })
  // the two edges of the slit, the crosses of the lace, which go on over the instep without a break
  const n = 5, H = i => -y - .07 - i * (b - y - .285) / (n - 1), W = .29; for (const s of [1, -1]) pen(k, S, [[-y - .02, s * .1], [(-y - b) / 2, s * .1], [-b + .1, s * .1]], .012, { even: true }); k.one(() => { for (let i = 0; i + 1 < n; i++) for (const s of [1, -1]) pen(k, S, [[H(i), s * W], [H(i + 1), -s * W]], .03, { m: lace, even: true, seg: 2, d: s > 0 ? .03 : .036 }) }); pen(k, S, [[-y - .05, PI], [-b, PI]], .03, { even: true, seg: 5 })
}, { foot: k => atLast(k, () => { bootAnkle(k, { m }); cm(k, () => instepLaces(k, { lace, eye: null, off: .62, w: .5, wide: [1.35, 1.85], slit: [-1.9, 5] })) }), boots: { shaft: -.6, id: 72, laces: false } })
/** A boot whose toes bend, for posed() with dug: its sole is made of triangles from heel to toe, which would cut through the foot. Here they are parted where the bend is. bentSole(k, () => boot(k)). */
export const bentSole = (k, fn, { at = [12.3, 14.2, 16], m = 'ink' } = {}) => {
  const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri, slot = SLOTS.indexOf(m), mixed = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
  k.tri = function (a, b, c, n, ink, hi) {
    if (this.s !== slot || n && Array.isArray(n[0])) return tri.call(this, a, b, c, n, ink, hi)
    let L = [[a, b, c]]; for (const z of at) L = L.flatMap(P => { const A = [], B = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], f = p[2] - z, g = q[2] - z; (f <= 0 ? A : B).push(p); if (f * g < 0) { const e = mixed(p, q, f / (f - g)); A.push(e); B.push(e) } }); return [A, B].filter(x => x.length > 2) })
    for (const P of L) for (let i = 1; i + 1 < P.length; i++) tri.call(this, P[0], P[i], P[i + 1], n, ink, hi)
  }
  try { fn() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
}
/** A net of knotted string over a helmet H, pulled together under its rim: uneven meshes of dull cord that stand off the steel. n: how many meshes around, w: how thick the cord is, m: its slot, id: that of the helmet, so that its cords get no ink around them. */
export const twineNet = (k, H, { m = 'frame', n = 13, w = .62, id = 72, h = .42 } = {}) => {
  const r = (i, q) => ((Math.sin(i * 12.99 + q * 78.23) * 43758.5) % 1 + 1) % 1, T = [.07, .22, .37, .52, .67, .82, .965], at = (i, j) => { const e = j > 0 && j < T.length - 1 ? 1 : 0, c = (i % n + n) % n; return [(i + (j % 2) / 2 + e * .34 * (r(c, j) - .5)) / n * 2 * PI, T[j] + e * .05 * (r(c, j + 9) - .5)] }
  const place = ([a, t]) => { const v = H.normal(a, clamp(t, .02, .985)); return [H(a, clamp(t, 0, .985)), v] }
  free(k, m, () => {
    // one cord: a low roof from knot to knot
    const cord = (A, B) => { const [p, v] = place(A), [q, u] = place(B), x = unit(cross(v, sub(q, p))), R = (c, n) => [c.map((y, z) => y + x[z] * w / 2 + n[z] * .1), c.map((y, z) => y + n[z] * h), c.map((y, z) => y - x[z] * w / 2 + n[z] * .1)], [a, b, c] = R(p, v), [d, e, f] = R(q, u), N = (o, g) => unit(o.map((y, i) => y + x[i] * g)); k.quad(a, b, e, d, [N(v, .8), v, u, N(u, .8)]); k.quad(b, c, f, e, [v, N(v, -.8), N(u, -.8), u]) }
    for (let j = 0; j + 1 < T.length; j++) for (let i = 0; i < n; i++) { const s = j % 2 ? 1 : 0; if (j || i % 2) cord(at(i, j), at(i + s, j + 1)); cord(at(i, j), at(i + s - 1, j + 1)) }
    // the knots
    for (let j = 1; j + 1 < T.length; j++) for (let i = 0; i < n; i++) { const [p, v] = place(at(i, j)), x = unit(cross(v, [0, 1, 0])), y = cross(v, x), c = p.map((a, z) => a + v[z] * (h + .16)), P = [0, 1, 2].map(q => { const b = q * PI / 1.5 + i, d = w * .85; return p.map((a, z) => a + (x[z] * Math.cos(b) + y[z] * Math.sin(b)) * d + v[z] * .2) }); for (let q = 0; q < 3; q++) k.tri(c, P[(q + 1) % 3], P[q], v) }
  }, id)
  k.tube(Array.from({ length: 21 }, (_, i) => { const [p, v] = place([i / 20 * 2 * PI, .965]); return p.map((x, z) => x + v[z] * .24) }), .42, { m, n: 5, step: 1 })
}
/** The magazine carrier of the FG 42: a band of splinter cloth around the neck, four soft level pockets one below the other on each side of the breast, stacked close, each closed at its outer end by a tongue with two press studs. For chest(k, S). */
export const fg42Bandolier = (k, S, { m = 'main', ink = { b: 'frame', g: 'panel' }, rain = 'panel', zip = 'metal', w = 15.6, h = 9.1, t = 4.2, gap = -.3, top = 1.47, v = .52, pat = SPLINTER_LW, tongues = ['frame', 'panel', 'main', 'frame'] } = {}) => {
  const pr = { pat, ink, rain, by: .85 }
  for (const s of [1, -1]) {
    dyedBand(k, S, [[top - .16, v * s], [1.9, .66 * s], [2.13, 1.0 * s], [2.26, 1.5 * s], [2.3, 2.2 * s]], 5, { m, d: .05, h: .04, pr: { ...pr, move: [s * 13, 40] } })
    for (let i = 0; i < 4; i++) { const y = top - (i + .5) * (h + gap) / IN; hang(k, S, Math.max(y, .02), v * s, () => k.at(0, Math.min(0, (y - .02) * IN), 0, () => {
      softPouch(k, w, h, t, { m, pr, move: [i * 17 + s * 9, i * 29 + 4] })
      // the tongue at its outer end
      k.at(s * (w / 2 - 2.3), -.3, t * .62, () => { k.box(4.4, h * .72, t * .72, { m: tongues[(i + (s > 0 ? 0 : 2)) % 4], b: .3 }); for (const q of [-1, 1]) k.at(.3 * s, q * h * .2, t * .36, () => k.lathe([[.72, 0], [.6, .3], [0, .42]], { axis: 'z', n: 6, m: zip })) })
    }, [.05 * (1.5 - i), 0, .03 * s * Math.sin(i * 2.1)]), { off: .8 }) }
  }
}
/** The bird of the air force on the right breast: its wings bent in flight, nothing in its claws. m: its slot, y, v: where, s: how large. */
export const flyingEagle = (k, S, { m = 'trim', y = 1.74, v = -.52, s = 1, d = .03 } = {}) => {
  const u = S.to(y), w = Math.hypot(...sub(S(u, v + .02), S(u, v - .02))) / .04, P = [[-5.4, 1.9], [-3.4, 1.7], [-1.5, .7], [-.5, .9], [.1, 1.5], [.9, 1.2], [1.5, .5], [3.6, .9], [5.2, .2], [3.8, -.2], [1.9, -.5], [.6, -.7], [-.4, -1.9], [-1.2, -1.7], [-.9, -.5], [-2.2, .1], [-3.8, .8]]
  light(k, () => patch(k, S, P.map(([a, b]) => [y + b * s / IN, v + a * s / IN / w]), m, { d, size: .3 }))
}

// ================================================================ medals
/** The ribbon of a medal sewn slantwise into the second buttonhole. slots: [edge, line, middle], y: at which height, id: one piece. */
export const buttonRibbon = (k, S, { slots = ['metal', 'trim', 'frame'], y = 1.5, v: v0 = -.09, to = .17, rise = .16, id = 73 } = {}) => [[-1.15, 0], [-.72, 1], [0, 2], [.72, 1], [1.15, 0]].forEach(([d, c]) => { const w = c === 2 ? .062 : .03; surf(k, (p, q) => { const v = lerp(v0, to, p), u = S.to(y + p * rise + d * .075 + (q - .5) * w * 1.3), n = S.normal(u, v); return S.out(u, v).map((x, i) => x + n[i] * (.03 - .02 * p)) }, { m: slots[c], ps: 2, qs: 1, id }) })
/** The black cross with its light edge, in centimetres, looking along Z: r from its middle to the end of an arm (2.4 is true size). Its middle stays blank. */
export const ironCross = (k, { r = 2.8, rim = 'trim', m = 'ink' } = {}) => { const P = (o, i, l) => [0, 1, 2, 3].flatMap(j => { const c = Math.cos(j * PI / 2), s = Math.sin(j * PI / 2); return [[-o, l], [o, l], [i, i]].map(([x, y]) => [x * c + y * s, y * c - x * s]) }), id = k.piece + 1, face = (Q, z, slot, n) => free(k, slot, () => Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; k.tri([0, 0, z], [...q, z], [...p, z]) }), n); k.at(0, 0, 0, () => k.plate(P(r * .64, r * .2, r), .4, { m: rim, b: 0, low: true }), [PI / 2, 0, 0]); face(P(r * .64, r * .2, r), .42, rim, id); face(P(r * .46, r * .1, r * .84), .5, m, id) }
/** The Knight's Cross: on its ribbon that comes out below the closed collar, over the top button. r: from its middle to the end of an arm, in centimetres (2.4 is true size). ribbon: its slots [edge, middle]. */
export const neckCross = (k, S, { r = 2.6, y = 1.72, ribbon: [e, c] = ['trim', 'frame'], rim = 'trim', lean = -.1 } = {}) => {
  k.mirror(() => { strap(k, S, [[y + .15, .02], [y + .22, .06], [y + .32, .15]], 3, { m: e, h: .3, d: .5, seg: 2, id: 95 }); strap(k, S, [[y + .15, .02], [y + .22, .06], [y + .32, .15]], 1.8, { m: c, h: .3, d: .65, seg: 2, id: 95 }) })
  lay(k, S, y, 0, () => k.at(0, 0, 0, () => { ironCross(k, { r, rim }); k.at(0, r + .5, .3, () => k.lathe([[.5, -.2], [.95, -.2], [.95, .2], [.5, .2]], { axis: 'z', n: 8, m: rim })) }, [lean, 0, 0]), { off: 1.3 })
}
/** The badge of the infantry for assaults, true size: an oval wreath of oak leaves, across it a rifle with its bayonet and the bow of its sling, the bird on top left out. m: silver. */
export const assaultBadge = (k, S, y, v, { m = 'trim', d = .03 } = {}) => lay(k, S, y, v, () => {
  const id = k.piece + 1, X = 2, Y = 2.7, on = (a, r, z) => [Math.sin(a) * (X + r), -Math.cos(a) * (Y + r), z]
  thin(k, m, 1, () => { const N = 22; for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, b = (i + 1) / N * 2 * PI, L = [[-.55, .1], [-.1, .45], [.5, .1]]; for (let j = 0; j < 2; j++) { const [r, z] = L[j], [R, Z] = L[j + 1], n = unit([Math.sin(a) * (j ? .5 : -.5), -Math.cos(a) * (j ? .5 : -.5), 1]); facing(k, on(a, r, z), on(b, r, z), on(b, R, Z), n); facing(k, on(a, r, z), on(b, R, Z), on(a, R, Z), n) } }
    // the leaves: pairs of lobes that lie outward and up both branches
    for (const s of [1, -1]) for (let i = 0; i < 7; i++) { const a = s * (.28 + i * .4), t = s * .2; for (const [r, q] of [[.62, 1], [-.62, .7]]) facing(k, on(a - t * .7, r * .25, .5), on(a + t * .6, r * .25, .5), on(a + t * 1.5, r * 1.35 * q, .34), [Math.sin(a) * .3 * Math.sign(r), -Math.cos(a) * .3 * Math.sign(r), 1], 1) } }, id)
  // the rifle: its butt low on the outer side, the bayonet up to the other
  k.at(0, 0, .3, () => { thin(k, m, .5, () => { const f = (L, z) => { for (let i = 1; i + 1 < L.length; i++) facing(k, [...L[0], z], [...L[i], z], [...L[i + 1], z], [0, 0, 1], 1) }; f([[-.62, -2.5], [.56, -2.5], [.42, -1.0], [.36, 1.3], [-.36, 1.3], [-.34, -1.0]], .4); f([[-.18, 1.3], [.18, 1.3], [.04, 2.8]], .4) }); k.tube([[.2, -1.7, .3], [.85, -1, .3], [.75, .1, .3], [.2, .8, .3]], .2, { m, n: 3, step: 1 }) }, [0, 0, .52])
}, { d })

// ================================================================ the camouflage smock of the army
/** A cord tied in a bow at [y, v]. */
const bow = (k, S, y, v, m) => { for (const q of [-1, 1]) { pen(k, S, [[y, v], [y + .05, v + q * .09], [y - .01, v + q * .15], [y - .02, v + q * .03]], .036, { m, even: true, d: .075 }); pen(k, S, [[y, v], [y - .1, v + q * .05], [y - .2, v + q * .07 + .02]], .036, { m, even: true, d: .075 }) } }
/**
 * The camouflage smock of the army (from late 1942): pulled over the head, a slit on the breast tied with a cord, two upright openings beside it to reach the pockets of the tunic, a cord in a tunnel at the waist, sleeves with a tab at the wrist, long to the thighs. No collar.
 * pat: SPLINTER or MARSH, ink, m: the print and its ground, rain: the slot of its strokes, lace: the cords, belt: a belt goes over it (else its own cord draws it in), hood: 'down' lies on the back, null: none (made without from 1944 on, or it is up: marshHood). collar: the slot of the tunic's collar that lies over its neck, or null. long: from the waist to the hem.
 */
export const armySmock = ({ m = 'main', ink = { b: 'frame', g: 'panel' }, pat = MARSH, rain = null, lace = 'trim', stud = 'metal', fat = .13, long = 1.2, belt = false, hood = null, collar = null, bars = null, laces = 5 } = {}) => {
  const pr = { pat, ink, rain, from: PI }, w = belt ? 0 : -.05
  return {
    ...sleeves({ m, fat: .1, pr, cuff(k, S, b) { strap(k, S, [[-b + .16, -.4], [-b + .16, .5], [-b + .16, 1.5]], 3, { m, h: .35, d: .06, seg: 3, id: 60 }); for (const v of [.9, 1.3]) lay(k, S, -b + .16, v, () => k.lathe([[.8, 0], [.6, .4], [0, .4]], { axis: 'z', n: 7, m: stud }), { d: .05 }); gathers(k, S, -b + .5, -b + .27, [.5, 1.9, 3.3, 4.7], .035) } }),
    torso(k) {
      const S = dyed(k, looseTrunk(fat, .1).slice(1), { m, n: 22, seg: 1.4, id: 65, folds: SMOCKFOLDS }, { ...pr, move: [21, 9] })
      if (collar) openNeck(k, S, { m: collar, to: 1.86, skinTo: 2.08, w: .8 }); patchOn(k, S, [collar ? 1.9 : 2.3, .8], [-.13, .13], { m, h: .035, na: 5, nb: 2 }); pen(k, S, [[collar ? 1.86 : 2.3, .01], [1.5, 0], [.84, .01]], .034, { d: .05, even: true })
      // the cord: from eyelet to eyelet across the slit, tied at the throat
      const Y = i => lerp(1.98, 1.06, i / (laces - 1)); for (let i = 0; i < laces; i++) { for (const q of [-.095, .095]) lay(k, S, Y(i), q, () => thin(k, stud, .5, () => { for (let j = 0; j < 6; j++) { const g = u => [Math.sin(u * PI / 3) * .62, Math.cos(u * PI / 3) * .62, .15]; facing(k, [0, 0, .3], g(j), g(j + 1), [0, 0, 1]) } }), { d: .05 }); if (i + 1 < laces) for (const q of [-1, 1]) pen(k, S, [[Y(i), q * .095], [(Y(i) + Y(i + 1)) / 2, 0], [Y(i + 1), -q * .095]], .034, { m: lace, even: true, d: .062 + q * .006 }) }
      pen(k, S, [[Y(0), -.095], [Y(0) + .01, .095]], .036, { m: lace, even: true, d: .07 }); bow(k, S, Y(0) + .01, .01, lace)
      k.mirror(() => patchOn(k, S, [1.78, .92], [.5, .64], { m, h: .045, turn: -.1, na: 4, nb: 1 })); gathers(k, S, .42, .04, [-1.2, -.8, -.4, .1, .5, .9, 1.35, 1.9, 2.4, 2.9, 3.5, 4.0, 4.5]); pen(k, S, [[2.2, PI], [1.2, PI], [.1, PI]], .026, { even: true })
      if (hood === 'down') dyedSurf(k, (p, q) => { const a = lerp(.8, 2 * PI - .8, q), b = (1 - Math.cos(a)) / 2, r = .08 + .17 * b ** 1.6, R = .52 + .13 * b, f = p * 2 * PI + .5, c = R + r * Math.cos(f) * 1.1; return [Math.sin(a) * c * 1.12, 2.36 - .12 * b + r * Math.sin(f) * (1 + .5 * b) - .3 * b * b * Math.max(0, Math.cos(f)), Math.cos(a) * c + .02] }, { m, ps: 6, qs: 12, wide: 90, high: 40, id: 68, turn: true }, { ...pr, move: [31, 12] }); if (collar) layCollar(k, S, { m: collar, open: true, tabs: bars, over: .08 }); return S
    },
    pelvis(k) {
      const S = dyed(k, [[-.12, .02, .97 + fat + w, .72 + fat + w, .63 + fat + w, 2.3], [.02, .02, .94 + fat + w, .69 + fat + w, .6 + fat + w, 2.3], [.22, .02, 1.03 + fat, .76 + fat, .7 + fat, 2.3], [long * .5, .01, 1.1 + fat, .8 + fat, .8 + fat, 2.4], [long, 0, 1.13 + fat, .82 + fat, .84 + fat, 2.5]], { m, n: 22, seg: 1.4, id: 65, folds: [[-.4, .9, .7, .1, .05, .12], [-.42, -.9, .7, -.1, .05, .12], [-.4, 2.4, .8, .1, .05, .12], [-.42, -2.4, .8, -.1, .05, .12]] }, { ...pr, move: [21, 41] })
      gathers(k, S, -.1, -.5, [-1.0, -.6, -.2, .25, .7, 1.15, 1.7, 2.3, 2.9, 3.5, 4.1, 4.7]); pen(k, S, [[-long + .1, -PI], [-long + .1, -PI / 2], [-long + .1, 0], [-long + .1, PI / 2], [-long + .1, PI]], .022, { even: true, d: .03, seg: 5 })
      if (!belt) { pen(k, S, [[-.02, -PI], [-.02, -PI / 2], [-.02, 0], [-.02, PI / 2], [-.02, PI]], .05, { m: lace, even: true, d: .03, seg: 6 }); bow(k, S, -.04, .06, lace) } return S
    },
  }
}
/** The hood of that smock drawn up over the field cap and tied under the chin, wide enough for a helmet, so that it bags at the cheeks. cap: the slot of the peak that looks out of it, null for none. Give it as head, after face(k). */
export const marshHood = (k, { m = 'main', ink = { b: 'frame', g: 'panel' }, pat = MARSH, rain = 'panel', lace = 'trim', cap = 'rubber' } = {}) => cm(k, () => {
  // each ring: height and depth of its middle, half width, up, down
  const R = [[11.8, 8.2, 7.9, 10.8, 11.2], [12.4, 8.2, 10.2, 12.2, 13.6], [12.6, 4.4, 12.8, 14.8, 16.4], [12.8, -2, 13.6, 16.2, 18.6], [12.2, -8.4, 12.2, 15, 19], [10.6, -13.4, 8.4, 10.8, 17], [8.6, -15.4, 0, 0, 0]]
  const at = (p, q) => { const [y, z, w, u, d] = curve(R, p), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), b = Math.exp(-(((c + .35) / .5) ** 2)), e = Math.sin(a * 6 + p * 7) * p * (1 - p) * 3; return [s * (w * (1 - .3 * Math.max(0, -c) ** 2) + b * 1.6 * Math.sin(p * PI) + e), y + c * (c > 0 ? u : d) + e * c, z + (c > 0 ? 3.8 * c * c : .4 * c) * (1 - p) ** 2] }
  dyedSurf(k, at, { m, ps: [0, .05, .16, .3, .46, .62, .78, .91, 1], qs: 24, wide: 74, high: 34, id: 74, turn: true }, { pat, ink, rain, d: .16, move: [12, 20] })
  surf(k, (p, q) => { const a = at(0, q); return [a[0] * lerp(1, .9, p), lerp(a[1], 12 + (a[1] - 12) * .93, p), lerp(a[2], -1, p)] }, { m: 'ink', ps: 1, qs: 20 }); k.tube(Array.from({ length: 21 }, (_, i) => at(.015, i / 20)), .6, { m, n: 5, step: 1 })
  // the seam over the crown, and the knot below the chin
  k.tube([.1, .3, .5, .7, .9].map(p => at(p, 0).map((x, i) => x + (i === 1 ? .1 : 0))), .22, { m: 'ink', n: 3, step: 2 }); k.mirror(() => { k.tube([[0, .2, 9.6], [2.6, 1.4, 10.4], [3.6, -.2, 10.6], [.4, 0, 10]], .38, { m: lace, n: 4, step: 3 }); k.tube([[0, .2, 9.8], [1.2, -2.6, 10.8], [1.8, -5.6, 11.4]], .38, { m: lace, n: 4, step: 2 }) })
  if (cap) { const pk = d => (p, q) => { const g = (q * 2 - 1) * 1.0, w = Math.cos((q * 2 - 1) * PI / 2) ** .55; return [Math.sin(g) * 8.8 * (1 + .03 * p), 18.2 - 1.5 * p * w - d, 1.4 + Math.cos(g) * 8 + 2.7 * p * w] }; surf(k, pk(0), { m: cap, ps: 3, qs: 8 }); surf(k, pk(.6), { m: 'ink', ps: 1, qs: 8, turn: true }); surf(k, (p, q) => pk(.6 * p)(1, q), { m: cap, ps: 1, qs: 8 }) }
})
/** A bunch of twigs with small oak leaves in centimetres: they grow along Z from here, spread out and bend over. l: how long, twigs: how many, n: the leaves on each, leaf: how long they are, m: their slots by turns, wood: that of the stems. */
export const sprig = (k, { l = 9, twigs = 3, n = 6, m = ['trim', 'panel'], wood = 'frame', leaf: q = 3.7, seed = 0, droop = .3 } = {}) => {
  const T = Array.from({ length: twigs }, (_, i) => { const c = seed + i * 1.9, h = l * (.75 + .5 * dice(i, seed)), e = new Euler(-.25 + .5 * dice(i, seed + 3), (i - (twigs - 1) / 2) * .55, i * 2.1, 'YXZ'), way = v => new Vector3(...v).applyEuler(e).toArray(); return { c, way, on: t => way([Math.sin(c * 3 + t * 2.2) * h * .09, -droop * h * t * t + h * .1 * Math.sin(t * 3), h * t]) } })
  thin(k, wood, .4, () => { for (const { on, way } of T) blade(k, [0, .5, 1].map(on), [0, 0, 0].map(() => way([0, 1, 0])), [.55, .45, .2], { two: true }) })
  m.forEach((slot, j) => thin(k, slot, 1, () => { for (const { c, way, on } of T) for (let i = j; i < n; i += m.length) {
    const t = .22 + .78 * i / (n - 1), a = i * 2.4 + c, o = on(Math.min(1, t)), s = q * (.75 + .5 * dice(i, c)), d = unit([Math.cos(a) * .9, Math.sin(a) * .75, i === n - 1 ? 1.6 : .55]), f = unit(cross(d, [-Math.sin(a), Math.cos(a), .3])), e = unit(cross(f, d)), D = way(d), L = way(f), E = way(e), P = u => o.map((x, h) => x + D[h] * s * u), w = s * .3, A = P(.5).map((g, h) => g + E[h] * w + L[h] * w * .3), B = P(.5).map((g, h) => g - E[h] * w + L[h] * w * .3)
    for (const u of [1, -1]) { const v = L.map(g => g * u); facing(k, P(0), A, P(1), v, i % 3 ? 0 : 1); facing(k, P(0), P(1), B, v, i % 4 ? 0 : 1) }
  } }))
}
/** Bunches of leaves on a helmet H (in dress(k, H)): L = [[angle, t, size, how far it leans to the side]...], t from 0 the crown to 1 the rim. loop: the slot of the cloth loop that holds each one, or null. */
export const leafy = (k, H, L, { loop = null, ...o } = {}) => L.forEach(([a, t, s = 1, lean], i) => {
  const turn = lean ?? (i % 2 ? .75 : -.75)
  // each bunch is pushed through its loop, so that it lies along the helmet and leaves it only at its ends
  const p = H(a, t), n = H.normal(a, t), e = unit(cross([0, 1, 0], n)), up = cross(n, e), d = unit(n.map((x, h) => x * .5 + up[h] * .34 + e[h] * turn)); if (loop) k.at(...p, () => k.box(4.4, 1.6, 1.2, { m: loop, b: 0 }), [-Math.asin(clamp(n[1], -1, 1)), Math.atan2(n[0], n[2]), 0]); k.at(...p.map((x, h) => x - d[h] * 2), () => sprig(k, { l: 9.5 * s, seed: i * 1.7 + .4, ...o }), [-Math.asin(clamp(d[1], -1, 1)), Math.atan2(d[0], d[2]), 0])
})
/** A fringe of torn strips of tent cloth that hangs from the edge of a cap or a helmet over the face, as marksmen and assault troops wore it: thin and limp, no two alike, two layers deep. from, to: the angles, n: how many, l: how long, m: the slots of the strips, t: at which height of H. */
export const faceFringe = (k, H, { from = -1.85, to = 1.85, n = 42, l = 12.5, m = ['main', 'panel', 'frame'], t = .985, out = .5 } = {}) => m.forEach((slot, j) => thin(k, slot, .9, () => { for (let i = 0; i < n; i++) {
  if (Math.floor(dice(i, 7) * m.length * .999) !== j) continue
  const a = lerp(from, to, (i + .7 * dice(i, 1)) / n), p = H(a, t), o = [Math.sin(a), 0, Math.cos(a)], e = [o[2], 0, -o[0]], near = Math.exp(-((a / .55) ** 2)), L = l * (1 - .3 * near) * (.5 + .68 * dice(i, 2)), w = .75 + .8 * dice(i, 3), g = out + (i % 2 ? .5 : 0), sway = 1.6 * (dice(i, 4) - .5), turn = .9 * (dice(i, 5) - .5)
  const at = q => [p[0] + o[0] * (g - 1.1 * q * q) + e[0] * (sway * q * q + .35 * Math.sin(q * 5 + i)), p[1] + .3 - L * q, p[2] + o[2] * (g - 1.1 * q * q) + e[2] * (sway * q * q + .35 * Math.sin(q * 5 + i))]
  blade(k, [0, .5, 1].map(at), [0, .5, 1].map(q => unit(o.map((x, h) => x + e[h] * turn * Math.sin(q * 4 + i)))), [w, w * .95, w * .65], { two: true, hi: dice(i, 6) > .6 ? 1 : 0, skew: (dice(i, 8) - .5) * 1.6 })
} }))
/** A charge for bunkers and tanks: six heads of stick grenades wired around a whole one, in centimetres, its handle down along Y. m: heads, wire, wood: their slots. */
export const grenadeBundle = (k, { m = 'rubber', wire = 'metal', wood = 'frame' } = {}) => {
  grenades.stick(k, { m, wood }); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; k.at(Math.sin(a) * 6.6, 5, Math.cos(a) * 6.6, () => k.lathe([[0, 0], [3.45, 0], [3.5, 7], [3.1, 7.7], [0, 7.7]], { n: 8, m })) }
  for (const y of [6.6, 10.4]) k.tube(Array.from({ length: 10 }, (_, i) => { const a = i / 9 * 2 * PI, r = 10.1; return [Math.sin(a) * r, y, Math.cos(a) * r] }), .32, { m: wire, n: 3, step: 1 })
}
/** Long dry straw tied around a limb, thick and ragged: at(v, p) gives a place and the way out of the cloth there, v from 0 to 1 around the limb, p from 0 at the cord to 1 at its end. n: how many blades, lift: how far they stand off at their ends, m and dark: their slots. */
export const strawRing = (k, at, { n = 170, m = 'trim', dark = 'panel', lift = .16, w = .05, id = 78 } = {}) => [[dark, 0], [m, 0], [m, 1]].forEach(([slot, hi], j) => thin(k, slot, w, () => { for (let i = 0; i < n; i++) {
  const low = i < n * .3; if ((low ? 0 : dice(i, 9) > .5 ? 2 : 1) !== j) continue
  const v0 = (i * .618) % 1, p0 = low ? .02 * dice(i, 1) : .3 * dice(i, 1) ** 2, L = low ? .8 + .15 * dice(i, 2) : .4 + .62 * dice(i, 2), dv = (dice(i, 3) - .5) * (low ? .05 : .2), up = (low ? .15 : .35 + dice(i, 4)) * lift, wild = !low && dice(i, 5) > .88 ? .22 : 0, P = [], N = []
  for (const t of [0, .5, 1]) { const [p, o] = at((v0 + dv * t * t + 1) % 1, Math.min(1.12, p0 + L * t * (1 - wild))); P.push(p.map((x, h) => x + o[h] * (.02 + (low ? 0 : .03 * dice(i, 6)) + (up + wild) * t))); N.push(o) }
  blade(k, P, N, low ? [w * 3.4, w * 3.4, w * .8] : [w, w * .8, 0], { hi })
} }, id))
/** A loose bunch of straw in centimetres, tied around something here that lies along Z: most of it hangs down, some stands out all round. l: how long, r: how thick the thing is. */
export const strawBunch = (k, { n = 54, l = 25, r = 1.5, m = 'trim', dark = 'panel', cord = 'panel', id } = {}) => {
  k.lathe([[r, -1.8], [r + .9, -1.2], [r + .9, 1.2], [r, 1.8]], { axis: 'z', n: 8, m }); k.lathe([[r + .8, -.4], [r + 1.15, 0], [r + .8, .4]], { axis: 'z', n: 8, m: cord })
  for (const [slot, hi] of [[dark, 0], [m, 0], [m, 1]]) thin(k, slot, .45, () => { for (let i = 0; i < n; i++) {
    const kind = dice(i, 1), c = dice(i, 2); if (slot === dark ? c > .2 : hi ? c < .6 : c <= .2 || c >= .6) continue
    const a = dice(i, 3) * 2 * PI, b = dice(i, 4) - .5, d = unit(kind < .62 ? [.34 * Math.sin(a), -1, .5 * b] : kind < .84 ? [Math.sin(a), Math.cos(a) * .8, b * 1.4] : [Math.sin(a) * .3, Math.cos(a) * .25, b > 0 ? 1 : -1]), L = l * (kind < .62 ? .55 + .5 * dice(i, 5) : .25 + .3 * dice(i, 5)), g = kind < .62 ? .05 : .4
    const P = [0, .5, 1].map(t => [Math.sin(a) * r * .8 + d[0] * L * t, Math.cos(a) * r * .8 + d[1] * L * t - g * L * t * t, (b + .1) * 2 + d[2] * L * t]), o = unit(cross(d, [Math.cos(a), .2, Math.sin(a)])); blade(k, P, [o, o, o], [.62, .5, 0], { two: true, hi })
  } }, id)
}

// ================================================================ the air force on foot
/**
 * The flight blouse of the air force: short, ends a hand below the belt, no breast pockets, its buttons hidden under the edge, two slanting pockets at the hips. Below it the rolled neck and the wrist warmers of a knitted pullover.
 * m: blue-grey cloth, wool: the pullover, knit: the wrist warmers (null: none), tab: the tabs and the edge of the shoulder straps, gull: the gulls on the tabs, gulls: how many (his rank), medal: the slots of a ribbon in the second buttonhole [edge, line, middle] (null: none), long: from the belt to the hem.
 */
export const flightBlouse2 = ({ m = 'main', wool = 'rubber', knit = 'rubber', tab = 'panel', gull = 'trim', stud = 'metal', gulls = 3, medal = null, long = .8, fat = .07 } = {}) => ({
  ...sleeves({ m, fat: .05, slim: .05, cuff(k, S, b) {
    pen(k, S, [[-b + .34, 0], [-b + .34, PI * .66], [-b + .34, PI * 1.33], [-b + .34, 2 * PI]], .022, { even: true, d: .02 })
    // the knitted wrist warmer stands out of the sleeve
    if (knit) light(k, () => cloth(k, [[b - .06, 0, .2, .21, .21], [b + .03, 0, .22, .225, .225], [b + .11, 0, .195, .19, .19], [b + .2, 0, .175, .15, .15]], { m: knit, n: 12, seg: 1 }))
  } }),
  torso(k) {
    const S = cloth(k, looseTrunk(fat, .06).slice(1), { m, n: 24, seg: 1.7, id: 65, folds: SMOCKFOLDS })
    // the rolled neck of the pullover fills the collar
    light(k, () => cloth(k, [[-2.72, .1, .35, .36, .35, 2], [-2.68, .1, .41, .43, .41, 2], [-2.55, .09, .425, .45, .425, 2], [-2.42, .07, .41, .44, .41, 2], [-2.2, .05, .4, .42, .4, 2]], { m: wool, n: 16, seg: 1, id: 71 })); patch(k, S, [[2.41, -.8], [2.41, .8], [2.26, .42], [2.06, .02], [2.26, -.42]], wool, { d: .02, id: 71, size: .3 })
    const C = { fold: [[.3, 2.24], [.7, 2.39], [1.25, 2.52], [1.9, 2.6], [2.6, 2.63], [PI, 2.64]], edge: [[1.9, .2], [1.98, .5], [2.15, 1.05], [2.27, 1.6], [2.28, 2.3], [2.25, PI]] }, at = lyingCollar(k, S, { ...C, m, r: .44 })
    k.mirror(() => {
      surf(k, (p, q) => at(lerp(.2, .9, p), lerp(.015, .2, q), .05), { m: tab, ps: 3, qs: 2, id: 68 })
      // each gull is one bent stroke: the wings go up from the body and bend down at their tips
      for (let i = 0; i < gulls; i++) { const c = .55 + (i - (gulls - 1) / 2) * .19, L = [[-1, .3], [-.55, .02], [0, .5], [.55, .02], [1, .3]].map(([x, y]) => [c + (y - .25) * .17, .108 + x * .068]); surf(k, (p, q) => { const t = q * 4, j = clamp(Math.floor(t), 0, 3), f = t - j; return at(lerp(L[j][0], L[j + 1][0], f) + (p - .5) * .075 * (1.15 - .6 * Math.abs(q * 2 - 1)), lerp(L[j][1], L[j + 1][1], f), .064) }, { m: gull, ps: 1, qs: 8, id: 68 }) }
    })
    k.mirror(() => shoulderBoard(k, S, { m, edge: tab, stud }))
    // the left front lies over the right one, the buttons are hidden below its edge
    pen(k, S, [[1.98, -.06], [1.85, -.1], [1.1, -.105], [.05, -.105]], .028, { even: true }); pen(k, S, [[1.8, .1], [1.0, .1], [.1, .1]], .014, { even: true }); pen(k, S, [[2.2, PI], [1.1, PI], [.05, PI]], .022, { even: true })
    if (medal) buttonRibbon(k, S, { slots: medal })
    return S
  },
  pelvis(k) {
    const S = cloth(k, skirt(long, .02, fat), { m, n: 22, seg: 1.7, id: 65, folds: [[-.42, .6, .6, .2, .03, .1], [-.42, -.7, .6, -.2, .03, .1], [-.4, 2.6, .7, .2, .03, .1], [-.36, -2.3, .7, -.2, .03, .1]] })
    pen(k, S, [[-.1, -.105], [-long + .02, -.105]], .028, { even: true }); pen(k, S, [[-long + .13, -PI], [-long + .13, -PI / 2], [-long + .13, 0], [-long + .13, PI / 2], [-long + .13, PI]], .014, { even: true, seg: 5 }); k.mirror(() => strap(k, S, [[-.26, .62], [-.42, .84], [-.6, 1.02]], 3.6, { m, h: .5 })); return S
  },
})
/** Two stick grenades pushed slantwise behind the belt: their heads above the buckle on his right, the handles behind the pouches on his left, their caps below them. m: the heads, wood: the handles. S: the trunk, draw it with chest(k, S). at: for each one where its head is and the way down to its cap [v, y, off, v, y, off], off in centimetres. */
export const beltGrenades = (k, S, { m = 'rubber', wood = 'frame', at = [[-.3, .36, 4.6, .5, -.86, 2.6], [-.02, .42, 4.9, .68, -.84, 2.8]] } = {}) => {
  const put = (v, y, off) => { const u = S.to(y), n = S.normal(u, v), p = S(u, v), q = unit([n[0], 0, n[2]]); return p.map((x, i) => x + q[i] * off * CM) }
  for (const [v, y, o, w, z, e] of at) { const A = put(v, y, o), B = put(w, z, e), up = unit(sub(A, B)), side = unit(cross(up, [0, 0, 1])), out = cross(side, up); placed(k, A.map((x, i) => x - up[i] * 9 * CM), [side, up, out], () => grenades.stick(k, { m, wood })) }
}
/** White winter paint that has nearly worn off a helmet H (in dress(k, H)): ragged flakes, thickest on the crown, with specks and scratches around them. id: that of the helmet, so that they get no line. n: how many. */
export const wornWhite = (k, H, { m = 'trim', id = 72, n = 84 } = {}) => {
  const r = (i, q) => ((Math.sin(i * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1
  free(k, m, () => { for (let i = 0; i < n; i++) {
    const big = i < 18 ? 1 : i < 44 ? .55 : .27, t = big === 1 ? .06 + .36 * r(i, 1) : .1 + .74 * r(i, 1) ** 1.25, a = i * 2.39996 + r(i, 2), R = big * (1.1 + .8 * r(i, 3)), tilt = r(i, 4) * PI, c = big === 1 ? 9 : big > .3 ? 6 : 4, long = big > .3 ? 1.3 : 2.4, round = Math.max(3, 12.5 * Math.sin(t * PI / 2))
    const on = (x, y, h) => { const e = clamp(t - y / 17, .015, .97), f = a + x / round, o = H.normal(f, e); return H(f, e).map((g, z) => g + o[z] * h) }, v = H.normal(a, t), mid = on(0, 0, .12)
    const P = Array.from({ length: c }, (_, j) => { const b = j / c * 2 * PI, q = R * (.55 + .75 * r(i * 9 + j, 5)), e = Math.cos(b) * q * long, f = Math.sin(b) * q * .7; return on(e * Math.cos(tilt) - f * Math.sin(tilt), e * Math.sin(tilt) + f * Math.cos(tilt), .11) })
    for (let j = 0; j < c; j++) { const A = P[j], B = P[(j + 1) % c], d = cross(sub(A, mid), sub(B, mid)); if (d[0] * v[0] + d[1] * v[1] + d[2] * v[2] > 0) k.tri(mid, A, B, v); else k.tri(mid, B, A, v) }
  } }, id)
}
/**
 * A rifle g that hangs on its sling over his right shoulder, the muzzle up, one hand on the sling. All places as soldier() has them in pose, from the waist: at: where the rifle's own zero is, rot: how it is turned, hand: where he holds the sling, back: the way the back of that hand looks, path: the sling from its front end to its rear end. slot: that of the sling.
 * Gives { gun, pose } for soldier(); the other arm hangs down.
 */
export function slungRifle(g, { at: O, rot, hand: H, back = [-.5, .1, .9], pole = [-.8, -1, -.5], path, slot = 'frame', w = 2.8, ...more } = {}) {
  const q = new Quaternion().setFromEuler(new Euler(...rot, 'YXZ')).invert(), dir = v => new Vector3(...v).applyQuaternion(q).toArray(), own = p => dir(sub(p, O)).map(x => x * IN), N = (path.length - 1) * 4, P = Array.from({ length: N + 1 }, (_, i) => curve(path, i / N)), near = P.reduce((a, p, i) => (Math.hypot(...sub(p, H)) < Math.hypot(...sub(P[a], H)) ? i : a), 0), run = unit(sub(P[Math.max(0, near - 1)], P[Math.min(N, near + 1)]))
  return {
    pose: { free: true, place: H, rot, right: pole, ...more },
    gun: { ...g, trigger: false, grip: { at: own(H), bar: dir(run), back: dir(back), thick: 1.1 }, draw(k, o) { g.draw(k, { ...o, strap: null }); ribbon(k, P.map((p, i) => { const e = curve(path, clamp(i / N, 0, 1)), n = unit([e[0] * .55, e[1] > 2 ? .9 : 0, e[2] + .05]); return [own(p), dir(n)] }), w, .45, { m: slot, under: true }) } },
  }
}
