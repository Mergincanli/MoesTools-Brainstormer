// What only the special troops of Germany wore: the jump smock and the jump boots, the camouflage smock of the army, clothes of the air force, and the camouflage cloth itself. For soldier() in people.js.
//
// Camouflage: SPLINTER, SPLINTER_LW and MARSH are pieces of printed cloth in centimetres. dyed() is cloth() with such a print, dye() prints on any triangles, dyedShell() on a helmet cover, dyedBox() on a pouch.
// The print lies exactly on the drawn cloth with all its folds, and runs on over the pockets. ink says which slot is brown and which green: { b: 'frame', g: 'panel' }; the ground is the slot of the cloth.
import { ShapeUtils, Vector2 } from 'three'
import { cross, sub, unit, lerp } from '../../forms.js'
import { cloth, pen, surf, trunk, skirt, hang, shoulderBoard, blots, grenades, lay, strap, ribbon, cm } from './people.js'

const PI = Math.PI, IN = 17.65, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
/** A place on a smooth line through the places V, t from 0 to 1. */
const curve = (V, t) => { const s = clamp(t, 0, .99999) * (V.length - 1), i = Math.floor(s), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/** Begins a new shape of one surface: k.tri and k.quad inside fn belong to it. id: shapes with the same id have no line between them. */
/** Loose triangles as one piece in one slot. id: that of the piece they lie on, so that they get no line around them. */
export const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }

// ================================================================ printed cloth
/** One piece of cloth that repeats: w wide and h high in centimetres, shapes: [colour, corners [x, y]] with y down, rain: strokes [x, y, long]. slant: how far a stroke leans. */
const print = (w, h, shapes, { rain = [], slant = 0, round = 0 } = {}) => ({ w, h, rain, slant, shapes: shapes.map(([c, P]) => [c, round ? soft(P, round) : P]) })
/** Rounds the corners of an outline. */
const soft = (P, r = .25) => P.flatMap((b, i) => { const n = P.length, a = P[(i + n - 1) % n], c = P[(i + 1) % n], t = (p, q) => [lerp(p[0], q[0], r), lerp(p[1], q[1], r)]; return [t(b, a), t(b, c)] })
const drops = (n, w, h, holes) => Array.from({ length: n }, (_, i) => [(i * .618 * w) % w, (i * .3819 * h + i * i * .11) % h, 2.6 + (i * .37 % 1) * 2.4]).filter(([x, y]) => !holes?.some(([a, b, r]) => Math.hypot(x - a, y - b) < r))
/** Splinter cloth of the army (1931): long shards of brown, green ones between them, rain that falls at a slant. */
export const SPLINTER = print(62, 70, [
  ['b', [[8, -5], [18, -4], [21, 5], [15, 13], [19, 21], [13, 30], [14, 38], [7, 45], [2, 41], [5, 33], [9, 27], [6, 19], [11, 10], [5, 3]]],
  ['b', [[38, 8], [45, 3], [49, 14], [45, 23], [51, 32], [45, 42], [37, 45], [40, 34], [35, 28], [40, 19]]],
  ['b', [[25, 53], [36, 49], [47, 53], [50, 60], [40, 66], [31, 62], [21, 65], [17, 58]]],
  ['g', [[19, 21], [28, 26], [35, 28], [40, 34], [37, 45], [27, 43], [13, 30]]],
  ['g', [[49, 14], [59, 9], [66, 15], [63, 26], [51, 32], [45, 23]]],
  ['g', [[7, 45], [14, 52], [17, 58], [10, 65], [-2, 61], [-7, 49], [2, 41]]],
], { rain: drops(46, 62, 70), slant: .55 })
/** Splinter cloth of the air force (1941): the same shards, smaller and closer, upright rain. */
export const SPLINTER_LW = print(48, 54, [
  ['b', [[1, -3], [9, -6], [15, 0], [12, 7], [19, 13], [14, 20], [6, 17], [7, 10], [-1, 6]]],
  ['b', [[26, 5], [33, 1], [40, 6], [36, 14], [44, 21], [40, 28], [32, 26], [33, 18], [27, 15]]],
  ['b', [[3, 28], [14, 25], [20, 30], [16, 36], [24, 41], [18, 47], [9, 43], [10, 35], [2, 35]]],
  ['b', [[31, 38], [39, 35], [46, 39], [47, 45], [40, 48], [35, 44], [29, 46]]],
  ['g', [[14, 20], [19, 13], [27, 15], [33, 18], [32, 26], [24, 31], [20, 30], [14, 25]]],
  ['g', [[24, 41], [31, 38], [29, 46], [36, 53], [25, 57], [18, 47]]],
  ['g', [[44, 21], [51, 15], [59, 21], [54, 30], [46, 32], [40, 28]]],
], { rain: drops(34, 48, 54), slant: 0 })
/** Marsh cloth of the army (1943 and 1944): the same idea with soft edges: a net of green, islands of red brown at its side, fine upright rain. */
export const MARSH = print(64, 58, [
  ['g', [[-4, 10], [6, 6], [14, 12], [24, 8], [30, 14], [40, 11], [48, 4], [58, 6], [56, 13], [48, 14], [42, 19], [37, 20], [37, 28], [46, 33], [44, 39], [34, 34], [30, 27], [30, 20], [24, 16], [16, 20], [6, 14], [-2, 17]]],
  ['g', [[-6, 34], [4, 28], [12, 31], [20, 38], [30, 40], [38, 47], [50, 46], [58, 52], [54, 57], [42, 54], [32, 55], [24, 47], [12, 45], [2, 39]]],
  ['g', [[48, 27], [56, 23], [66, 27], [62, 33], [54, 33]]],
  ['b', [[3, 20], [9, 22], [17, 23], [21, 27], [17, 31], [9, 27], [2, 26]]],
  ['b', [[50, 16.5], [57, 15], [63, 17], [61, 20.5], [57, 19], [50, 23], [46, 21]]],
  ['b', [[40, 40], [48, 41], [50, 36], [57, 36], [61, 42], [57, 47], [50, 44], [42, 44.5]]],
  ['b', [[10, 48], [20, 50], [26, 56], [22, 62], [13, 59], [6, 53]]],
  ['b', [[33, 0], [41, -1], [44, 3], [38, 8.5], [33, 8]]],
], { rain: drops(30, 64, 58), slant: .06, round: .18 })

/** What lies left of the line from A to B. */
const keep = (P, A, B) => { const out = [], s = p => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]); for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = s(p), b = s(q); if (a >= 0) out.push(p); if ((a > 0 && b < 0) || (a < 0 && b > 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) } } return out }
/** Prints cloth on triangles T = [{ p: 3 places, n: 3 normals, t: 3 places on the cloth in centimetres }...]. ink: the slots of its colours, id: that of the surface below, d: how far off it, turn: the cloth turned around, by: how large it is printed. */
export function dye(k, T, pat, { ink = { b: 'frame', g: 'panel' }, id, d = .009, turn = 0, by = 1, move = [0, 0] } = {}) {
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
/** cloth() out of printed cloth: the same rows and options, and print: { pat, ink, turn, by, move, from, rain: the slot of the strokes, or null, every: 2 draws half of them }. S.print goes on to pocketOn(). */
export function dyed(k, rows, o = {}, pr = null) { const S = cloth(k, rows, o); return pr ? dyeOn(k, S, { n: o.n ?? 16, seg: o.seg ?? 1.5, id: o.id }, pr) : S }
/** Prints on a cloth S that is drawn already: n, seg, id as given to cloth(). */
export function dyeOn(k, S, { n = 16, seg = 1.5, id }, pr) {
  const { T, at } = threads(S, n, seg, pr.from ?? 0); S.print = { ...pr, at, id }; dye(k, T, pr.pat, { ...pr, id }); if (pr.rain) wet(k, S); return S
}
/** The strokes of rain on a printed cloth. */
const wet = (k, S) => {
  const { pat, rain, move = [0, 0], turn = 0, by = 1, every = 1, id, from = 0 } = S.print, top = S.at(0)[1], low = S.at(S.n)[1], c = Math.cos(-turn), s = Math.sin(-turn); if (!pat.rain.length) return
  free(k, rain, () => { const W = S.wide, H = (top - low) * IN, y0 = -top * IN, m = Math.hypot(W, H) + 80
    pat.rain.forEach(([rx, ry, l], q) => { if (q % every) return; for (let i = -Math.ceil(m / pat.w); i * pat.w < m; i++) for (let j = -Math.ceil(m / pat.h); j * pat.h < m; j++) {
      const X = (rx + i * pat.w - move[0]) * by, Y = (ry + j * pat.h - move[1]) * by, x = X * c - Y * s, y = X * s + Y * c; if (x < 1 || x > W - 1 || y < y0 + 4 || y > y0 + H - 4) continue
      const P = [-1, 0, 1].map(e => { const v = from + (x + e * l * .5 * pat.slant) / W * 2 * PI, u = S.to(-(y + e * l * .5) / IN), nn = S.normal(u, v); return [S.out(u, v).map((a, z) => a + nn[z] * .016), nn] }), t = unit(sub(P[2][0], P[0][0])), r = unit(cross(P[1][1], t)), a = P[1][0].map((e, z) => e + r[z] * .011), b = P[1][0].map((e, z) => e - r[z] * .011)
      k.tri(P[0][0], a, b, P[1][1]); k.tri(P[2][0], b, a, P[1][1])
    } })
  }, id)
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
/** Any shape at(p, q) (p and q from 0 to 1) out of printed cloth. ps, qs: how fine, wide, high: its size in centimetres along q and p, turn: it looks the wrong way out. */
export function dyedSurf(k, at, { m = 'main', ps = 6, qs = 16, wide = 60, high = 30, id, turn = false } = {}, pr = null) {
  const L = n => (Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => i / n)), P = L(ps), Q = L(qs), G = P.map(p => Q.map(q => at(p, q))), e = 1e-3, N = P.map(p => Q.map(q => { const a = clamp(p, e, 1 - e), v = cross(sub(at(a + e, q), at(a - e, q)), sub(at(a, q + e), at(a, q - e))), l = Math.hypot(...v) || 1; return v.map(x => (turn ? -x : x) / l) })), T = cells(G, N, P.map(p => Q.map(q => [q * wide, p * high]))).map(o => (turn ? Object.fromEntries(Object.entries(o).map(([a, [b, c, d]]) => [a, [b, d, c]])) : o))
  free(k, m, () => { for (const { p, n } of T) k.tri(...p, n) }, id); if (pr) dye(k, T, pr.pat, { d: .012, ...pr, id: id ?? k.piece })
}
/** The print on a cloth cover of a helmet H (in dress(k, H)): seen from above, so that it does not shrink at the crown. id: that of the helmet. */
export function dyedShell(k, H, pr, { id, n = 24, from = 0 } = {}) {
  const ps = [0, .08, .2, .34, .48, .62, .75, .88, .985], A = Array.from({ length: n + 1 }, (_, j) => j / n * 2 * PI), G = ps.map(t => A.map(a => H(a, t))), N = ps.map(t => A.map(a => H.normal(a, Math.max(.02, t)))), X = ps.map(t => A.map(a => [Math.sin(a) * t * 23 + 40, Math.cos(a) * t * 26 + 40])); dye(k, cells(G, N, X), pr.pat, { ...pr, id, d: .1 })
}

// ================================================================ cut and collar
const ARM = s => (s > 0 ? 61 : 62)
/** Loose sleeves for soldier(): upper and fore. fat: how wide, pr: the print, cuff(k, S, b): what closes them at the wrist, slim: how narrow the wrist is. */
export const sleeves = ({ m = 'main', fat = .06, pr = null, cuff, slim = .02, n = 16, seg = 2 } = {}) => {
  const p = (s, q) => pr && { ...pr, from: PI, move: [s * 9 + q * 23, q * 31 + (s > 0 ? 5 : 19)] }
  return {
    upper(k, a, s, bent = .6) { const h = .03 + .06 * bent; return dyed(k, [[-.3, 0, .15, .16, .16], [-.2, 0, .27 + fat, .285 + fat, .285 + fat], [0, 0, .355 + fat, .39 + fat, .39 + fat], [.45, 0, .37 + fat, .405 + fat, .395 + fat], [1.1, .01, .35 + fat, .375 + fat, .37 + fat], [a, .03, .34 + fat, .365 + fat, .355 + fat], [a + .16, .05, .28 + fat, .28 + fat, .28 + fat]], { m, n, seg, id: ARM(s), folds: [[-.24, 1.9, 1.0, .5, .05, .1, .8], [-.6, 1.2, 1.2, -.5, .06, .12], [-1.0, .9, 1.0, -.5, .045, .12, 0], [-a + .8, PI - .35, 1.7, .34, h * .8, .11, .8], [-a + .46, PI - .15, 2.1, .2, h * 1.05, .11], [-a + .14, PI, 2.3, .06, h * 1.15, .1], [-a + .3, .5, .9, -.3, .045, .1, .7]] }, p(s, 0)) },
    fore(k, b, s, bent = .6) {
      const h = .03 + .06 * bent, S = dyed(k, [[-.3, .03, .2, .2, .2], [-.18, .04, .3 + fat, .325 + fat, .3 + fat], [.06, .03, .34 + fat, .37 + fat, .345 + fat], [.55, .01, .335 + fat, .35 + fat, .345 + fat], [1.0, 0, .3 + fat, .31 + fat, .31 + fat], [b - .22, 0, .265 + fat * .8, .27 + fat * .8, .27 + fat * .8], [b - .1, 0, .205 + slim, .21 + slim, .21 + slim], [b + .06, 0, .2 + slim, .205 + slim, .205 + slim]], { m, n, seg, id: ARM(s), folds: [[-.14, PI, 2.3, -.06, h * 1.1, .1], [-.42, PI + .15, 2.0, -.2, h * .95, .11], [-.74, PI + .4, 1.6, -.32, h * .7, .11, .8], [-b + .62, .8, 1.5, .2, .055, .1, .7], [-b + .46, -1.6, 1.3, -.15, .05, .09, .7]] }, p(s, 1))
      cuff?.(k, S, b, s); return S
    },
  }
}
/** A collar that lies down, of printed or plain cloth. gap: half the angle that stays open, drop: how far its points hang down, high: its fold, out: how wide, h: how thick, stand: how close to the neck it stands, fall: how far it comes down behind. */
export function lieCollar(k, { m = 'main', gap = .42, drop = .2, high = 2.66, out = .15, h = .045, id = 68, pr = null, n = 16, stand = .4, fall = .3 } = {}) {
  const at = (p, q, d = h) => { const a = lerp(gap, 2 * PI - gap, q), e = Math.exp(-((Math.min(q, 1 - q) / .12) ** 2)), r = lerp(stand, .46 + out + .05 * e, p) + d; return [Math.sin(a) * r * 1.02, high - .06 * e - p * (fall + drop * e) + .05 * Math.sin(p * PI), .06 + Math.cos(a) * r * .94 + e * p * .08] }
  surf(k, at, { m, ps: 3, qs: n, id, turn: true }); surf(k, (p, q) => at(p, q, 0), { m, ps: 1, qs: n, id }); surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: n, id, turn: true }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 3, qs: 1, id, turn: q === 0 })
  if (!pr) return
  const P = [0, 1, 2, 3].map(i => i / 3), Q = Array.from({ length: n + 1 }, (_, i) => i / n), G = P.map(p => Q.map(q => at(p, q))), e = .02, N = P.map(p => Q.map(q => { const v = unit(cross(sub(at(Math.min(1, p + e), q), at(Math.max(0, p - e), q)), sub(at(p, Math.min(1, q + e)), at(p, Math.max(0, q - e))))), o = [Math.sin(lerp(gap, 2 * PI - gap, q)), .3, Math.cos(lerp(gap, 2 * PI - gap, q))]; return v[0] * o[0] + v[1] * o[1] + v[2] * o[2] < 0 ? v.map(x => -x) : v }))
  dye(k, cells(G, N, P.map(p => Q.map(q => [q * 62, p * 9]))), pr.pat, { ...pr, id, d: .012 })
}
/** What shows in an open collar: the shirt, and above it the skin. to: how far down it is open, w: how wide (radians), slot, skin: null when the shirt is shut. */
export const throat = (k, S, { m = 'trim', to = 1.7, w = .42, skin = 'accent', skinTo = 2.02 } = {}) => {
  const V = (y0, w0, slot, d, id) => { const at = (p, q) => { const y = lerp(2.5, y0, p), v = (q * 2 - 1) * w0 * (1 - p * .96), u = S.to(y), n = S.normal(u, v); return S.out(u, v).map((x, i) => x + n[i] * d) }; surf(k, at, { m: slot, ps: 5, qs: 4, id }) }; V(to, w, m, .02, 66); if (skin) V(skinTo, w * .55, skin, .032, 67)
}
/** The trunk in a loose smock that is held by a belt: it hangs over the belt a little. */
export const looseTrunk = (fat = .1, over = .07) => trunk(fat).map(([y, z, w, f, b, e]) => { const q = Math.exp(-(((y + .36) / .3) ** 2)), t = y > -.16 ? .05 * (y + .16) / .16 : 0; return [y, z, w + over * q * .8 - t, f + over * q - t, b + over * q - t, e] })
const SMOCKFOLDS = [[1.55, 1.25, 1.0, .6, .06, .13], [1.55, -1.25, 1.0, -.6, .06, .13], [1.1, 1.1, .9, .5, .045, .12, 0], [1.1, -1.1, .9, -.5, .045, .12, 0], [.7, 1.35, 1.1, -.35, .06, .12], [.64, -1.35, 1.1, .35, .06, .12], [.3, .8, .9, -.14, .06, .11, .7], [.27, -.9, .9, .14, .06, .11, .7], [.3, 2.4, 1.0, -.25, .06, .12], [.33, -2.4, 1.0, .25, .06, .12], [1.3, 2.2, .9, .5, .05, .12, .8], [1.3, -2.2, .9, -.5, .05, .12, .8]]
/** Short gathers above or below a drawn-in place: lines from y0 to y1 at the angles vs. */
export const gathers = (k, S, y0, y1, vs, w = .045) => k.one(() => { for (const v of vs) pen(k, S, [[y0, v], [(y0 + y1) / 2, v * 1.02 + .02], [y1, v * 1.05]], w, { seg: 2 }) })
const stud = (k, S, y, v, { m = 'metal', r = .75, d = .03 } = {}) => lay(k, S, y, v, () => k.lathe([[r, 0], [r * .8, .35], [r * .35, .45], [0, .3]], { axis: 'z', n: 8, m }), { d })

// ================================================================ the paratroopers of the air force
/**
 * The third jump smock (from 1942): splinter cloth of the air force, open all the way down under a fly, two steep breast pockets and two level thigh pockets, all with a zip under a long flap; the hem closed with press studs around each thigh for the jump. The collar of the shirt shows in its open neck.
 * Give smockShorts() to the trousers with it. ink, m: the print and its ground, shirt: the slot of the shirt, zip: that of zips and studs.
 */
export const jumpSmock3 = ({ m = 'main', ink = { b: 'frame', g: 'panel' }, shirt = 'trim', zip = 'metal', rain = 'panel', fat = .12, pat = SPLINTER_LW } = {}) => {
  const pr = { pat, ink, rain, every: 2 }
  return {
    ...sleeves({ m, fat: .085, pr, cuff(k, S, b) { strap(k, S, [[-b + .1, 0], [-b + .1, PI], [-b + .1, 2 * PI]], 2.6, { m, h: .35, d: .06, seg: 6, id: 60 }); for (const v of [1.2, 1.7]) stud(k, S, -b + .1, v, { m: zip, d: .035 }); gathers(k, S, -b + .42, -b + .2, [.2, .9, 1.7, 2.5, 3.3, 4.1, 4.9, 5.7], .035) } }),
    torso(k) {
      const S = dyed(k, looseTrunk(fat), { m, n: 24, seg: 1.7, id: 65, folds: SMOCKFOLDS }, { ...pr, move: [3, 9] }); throat(k, S, { m: shirt })
      lieCollar(k, { m: shirt, gap: .42, drop: .1, high: 2.67, out: 0, h: .03, stand: .37, id: 69 }); lieCollar(k, { m, gap: .52, drop: .3, high: 2.6, out: .22, h: .05, pr: { ...pr, move: [8, 3] } })
      patchOn(k, S, [2.12, .02], [-.1, .17], { m, h: .04, na: 6, nb: 1 }); pen(k, S, [[2.1, .13], [1.1, .13], [.05, .13]], .022, { d: .046, even: true }); lay(k, S, 2.02, .03, () => k.lathe([[1.15, 0], [1, .5], [.5, .4], [0, .35]], { axis: 'z', n: 9, m: zip }), { d: .045 })
      k.mirror(s => { patchOn(k, S, [1.9, 1.18], [.42, .76], { m, h: .045, turn: -.32, na: 4, nb: 2 }) }); gathers(k, S, .4, .03, [-1.1, -.7, -.3, .34, .72, 1.15, 1.7, 2.2, 2.8, 3.5, 4.1, 4.6]); return S
    },
    pelvis(k) {
      const f = fat, S = dyed(k, [[-.12, .02, .93 + f, .68 + f, .6 + f, 2.3], [.12, .02, .97 + f, .71 + f, .65 + f, 2.3], [.45, .01, 1.06 + f, .76 + f, .76 + f, 2.3], [.85, 0, 1.12 + f, .73 + f, .8 + f, 2.4], [1.15, 0, 1.04 + f, .62 + f, .7 + f, 2.3], [1.44, 0, .66, .46, .54, 2], [1.56, 0, .2, .2, .2, 2]], { m, n: 22, seg: 1.7, id: 65, folds: [[-.55, .8, .8, .35, .055, .12], [-.6, -.8, .8, -.35, .055, .12], [-.5, 2.6, .8, .2, .05, .11], [-.55, -2.4, .8, -.2, .05, .11], [-.9, PI, .9, .1, .05, .12]] }, { ...pr, move: [3, 47] })
      gathers(k, S, -.22, -.6, [-1.0, -.55, .42, .85, 1.5, 2.4, 3.1, 3.8, 4.7]); patchOn(k, S, [-.14, -1.3], [-.1, .17], { m, h: .04, na: 4, nb: 1 }); return S
    },
  }
}
/** The hem of the jump smock closed around the thighs, like wide shorts over the trousers. T: a trousers(), under: the slot of their cloth, to: how far down they reach, open: how many press studs stay open. */
export const smockShorts = (T, { m = 'main', under = 'trim', ink = { b: 'frame', g: 'panel' }, rain = 'panel', zip = 'metal', to = 1.5, pat = SPLINTER_LW } = {}) => ({
  ...T, thigh(k, a, s) {
    const S = cloth(k, [[to - .5, .02, .4, .42, .44, 2], [to, .03, .5, .54, .53, 2.1], [a, .04, .45, .49, .44, 2], [a + .26, .05, .4, .4, .39, 2]], { m: under, n: 16, seg: 3, id: 63, folds: [[-a + .5, PI, 1.2, .16, .05, .11, .7], [-a + .2, PI - .1, 1.3, -.06, .075, .12], [-a + .16, .1, 1.2, .12, .04, .12, .7]] }), L = dyed(k, [[-.34, 0, .5, .52, .56, 2], [-.05, 0, .7, .7, .78, 2.1], [.4, .02, .76, .77, .82, 2.1], [to * .6, .03, .76, .8, .8, 2.1], [to - .16, .03, .7, .75, .74, 2.05], [to, .03, .64, .68, .67, 2], [to + .05, .03, .52, .56, .55, 2]], { m, n: 18, seg: 1.8, id: 65, folds: [[-.42, -1.0, 1.0, .45, .06, .13], [-to * .6, .4, 1.0, -.3, .06, .12], [-to * .55, PI, 1.0, .2, .06, .12], [-to * .72, 1.7, .9, .3, .055, .11], [-to * .8, -1.6, .9, .25, .055, .11]] }, { pat, ink, rain, every: 2, from: s > 0 ? PI : 0, move: [s > 0 ? 14 : 33, s > 0 ? 22 : 6] })
    // the zipped pocket under its long flap, the gathered hem and its press studs at the inner side
    patchOn(k, L, [-.2, -.54], [-.62, .62], { m, h: .055, na: 2, nb: 5 }); lay(k, L, -.62, .3, () => k.box(.9, 2.6, .5, { m: zip, b: .1 }), { d: .02 }); gathers(k, L, -to + .3, -to + .03, Array.from({ length: 9 }, (_, i) => i * .7 - 2.7), .04)
    for (const v of [-1.2, -.75, 1.9, 2.4]) stud(k, L, -to + .1, v, { m: zip, d: .012 }); return S
  },
})
/** Jump boots of the second kind (from 1941): black, laced in front, a hand higher than the ankle. Give them as wear, with trousers({ to: about y, boots: { m: 'metal', lace } }). y: their upper end, from the knee. */
export const jumpBoots2 = ({ m = 'metal', y = 1.5, lace = 'rubber' } = {}) => (k, b) => {
  const S = cloth(k, [[y - .1, .01, .33, .35, .37, 2], [y, .01, .37, .39, .41, 2], [y + .06, .01, .375, .395, .415, 2], [y + .4, .02, .345, .37, .38, 2], [b - .16, .03, .31, .36, .34, 2], [b + .06, .05, .31, .42, .34, 2]], { m, n: 14, folds: [[-b + .2, 0, 1.4, .06, .035, .07], [-b + .4, .5, 1.1, -.1, .03, .07, .8], [-b + .3, PI, 1.0, .1, .03, .07, .8]] })
  for (const s of [1, -1]) pen(k, S, [[-y - .02, s * .3], [-b, s * .32]], .03, { even: true }); k.one(() => { for (let i = 0; i < 5; i++) { const q = -y - .1 - i * .17; pen(k, S, [[q, -.27], [q - .07, .27]], .05, { m: lace, even: true, seg: 2, d: .03 }); pen(k, S, [[q, .27], [q - .07, -.27]], .05, { m: lace, even: true, seg: 2, d: .036 }) } }); pen(k, S, [[-y - .05, PI], [-b, PI]], .03, { even: true })
}
/** The harness of the paratrooper's helmet: at each side a strap from the temple and one from behind the ear meet at the jaw, one more runs under the chin to its buckle at the right. */
export const jumpHarness = (k, { m = 'metal', buckle = 'metal', w = 1.7 } = {}) => {
  const run = (P, w0 = w) => { const V = P.map(p => p), at = t => { const s = t * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }; ribbon(k, Array.from({ length: 9 }, (_, i) => at(i / 8)).map(p => [p, unit([p[0], (p[1] - 9) * .25, Math.max(0, p[2]) * .55 + .2])]), w0, .4, { m }) }
  k.mirror(() => { run([[8.9, 15.4, 3.4], [8.2, 11, 3.0], [7.3, 6.6, 2.4], [6.7, 4.4, 2.4]]); run([[8.9, 13.6, -6.4], [8.5, 10.4, -3.8], [7.6, 6.8, .2], [6.8, 4.5, 2.2]]); run([[6.9, 5.2, 2.3], [5.9, 2.6, 4.4], [3.4, .6, 6.8], [0, -.2, 7.9]]) })
  k.at(-6.7, 4.3, 3.0, () => k.box(.8, 2.6, 2.6, { m: buckle, b: .2 }), [.5, -.5, .35])
}
/** A net of thin string over a helmet H, tied under its rim. n: how fine, id: that of the helmet, so that its threads get no ink around them. */
export const twineNet = (k, H, { m = 'panel', n = 15, w = .5, id = 72 } = {}) => {
  const p = (a, t, d = .16) => { const v = H.normal(a, clamp(t, .02, .985)); return H(a, clamp(t, 0, .985)).map((x, i) => x + v[i] * d) }
  free(k, m, () => { for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const a = (i + (s > 0 ? 0 : .5)) / n * 2 * PI, wob = .07 * Math.sin(i * 2.3 + s), L = [[a, .1], [a + s * .26, .26], [a + s * (.48 + wob), .46], [a + s * .7, .7], [a + s * (.86 - wob), .97]], R = L.map(([b, t], q) => { const c = p(b, t), v = H.normal(b, t), e = L[q + 1] ?? L[q], f = L[q - 1] ?? L[q], x = unit(cross(v, sub(p(...e), p(...f)))); return [c.map((y, z) => y + x[z] * w / 2), c.map((y, z) => y - x[z] * w / 2), v] })
    for (let q = 0; q < 4; q++) k.quad(R[q][0], R[q][1], R[q + 1][1], R[q + 1][0], [R[q][2], R[q][2], R[q + 1][2], R[q + 1][2]])
  } }, id)
  k.tube(Array.from({ length: 21 }, (_, i) => p(i / 20 * 2 * PI, .96, .2)), .36, { m, n: 4, step: 1 })
}
/** The magazine carrier of the FG 42: a band of splinter cloth around the neck, four level pockets one below the other on each side of the breast, each closed at its outer end by a tongue with two press studs. For chest(k, S). */
export const fg42Bandolier = (k, S, { m = 'main', ink = { b: 'frame', g: 'panel' }, zip = 'metal', w = 16.6, h = 8.8, t = 3.4, gap = .7, top = 1.74, v = .57, pat = SPLINTER_LW } = {}) => {
  const pr = { pat, ink, by: .9 }
  for (const s of [1, -1]) {
    dyedBand(k, S, [[top - .1, v * s], [1.94, .7 * s], [2.12, .98 * s], [2.26, 1.5 * s], [2.3, 2.2 * s], [2.26, PI * s]], 6, { m, d: .07, pr: { ...pr, move: [s * 13, 40] } })
    for (let i = 0; i < 4; i++) { const y = top - (i + .5) * (h + gap) / IN; hang(k, S, Math.max(y, .02), v * s, () => k.at(0, Math.min(0, (y - .02) * IN), 0, () => {
      k.at(0, 0, 0, () => k.box(w * .94, h + gap + 1, 1, { m, b: 0 })); dyedBox(k, w, h, t, { m, pr, move: [i * 17 + s * 9, i * 29] })
      k.at(s * (w / 2 - 2.5), 0, t - .1, () => { dyedBox(k, 5, h - .8, .75, { m, pr, b: .2, move: [i * 7, 11 + i * 5] }); for (const q of [-1, 1]) k.at(.4 * s, q * h * .26, .8, () => k.lathe([[.95, 0], [.8, .35], [.35, .45], [0, .3]], { axis: 'z', n: 8, m: zip })) })
    }, [.04 * (1.5 - i), 0, 0]), { off: 1.2 }) }
  }
}

// ================================================================ medals
/** The ribbon of a medal sewn slantwise into the second buttonhole. slots: [edge, line, middle], y: at which height, id: one piece. */
export const buttonRibbon = (k, S, { slots = ['metal', 'trim', 'frame'], y = 1.56, id = 73 } = {}) => [[-1.15, 0], [-.72, 1], [0, 2], [.72, 1], [1.15, 0]].forEach(([d, c]) => { const w = c === 2 ? .062 : .03; surf(k, (p, q) => { const a = lerp(-.16, .08, p), v = a * 1.1 - .02, u = S.to(y + a * .5 + d * .075 + (q - .5) * w * 1.3), n = S.normal(u, v); return S.out(u, v).map((x, i) => x + n[i] * .03) }, { m: slots[c], ps: 2, qs: 1, id }) })
/** The black cross with its light edge, in centimetres, looking along Z: r from its middle to the end of an arm (2.4 is true size). Its middle stays blank. */
export const ironCross = (k, { r = 2.8, rim = 'trim', m = 'ink' } = {}) => { const P = (o, i, l) => [0, 1, 2, 3].flatMap(j => { const c = Math.cos(j * PI / 2), s = Math.sin(j * PI / 2); return [[-o, l], [o, l], [i, i]].map(([x, y]) => [x * c + y * s, y * c - x * s]) }), id = k.piece + 1, face = (Q, z, slot, n) => free(k, slot, () => Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; k.tri([0, 0, z], [...q, z], [...p, z]) }), n); k.at(0, 0, 0, () => k.plate(P(r * .64, r * .2, r), .4, { m: rim, b: 0, low: true }), [PI / 2, 0, 0]); face(P(r * .64, r * .2, r), .42, rim, id); face(P(r * .46, r * .1, r * .84), .5, m, id) }
/** The Knight's Cross: on its ribbon that comes out below the closed collar, over the top button. ribbon: its slots [edge, middle]. */
export const neckCross = (k, S, { r = 3.4, y = 1.8, ribbon: [e, c] = ['trim', 'frame'], rim = 'trim', lean = -.12 } = {}) => {
  k.mirror(() => { strap(k, S, [[y + .16, .02], [y + .26, .13], [y + .4, .3]], 3.2, { m: e, h: .3, d: .45, seg: 2, id: 95 }); strap(k, S, [[y + .16, .02], [y + .26, .13], [y + .4, .3]], 1.9, { m: c, h: .3, d: .6, seg: 2, id: 95 }) })
  lay(k, S, y, 0, () => k.at(0, 0, 0, () => { ironCross(k, { r, rim }); k.at(0, r + .5, .3, () => k.lathe([[.55, -.25], [1.05, -.25], [1.05, .25], [.55, .25]], { axis: 'z', n: 8, m: rim })) }, [lean, 0, 0]), { off: 1.5 })
}
/** The badge of the infantry for assaults: an oval wreath with a rifle across it, without the bird on top. m: silver. */
export const assaultBadge = (k, S, y, v, { m = 'trim', d = .03 } = {}) => lay(k, S, y, v, () => { k.at(0, 0, 0, () => k.lathe([[1.5, 0], [2.5, 0], [2.4, .6], [1.6, .6]], { axis: 'z', n: 14, m }), [0, 0, 0], [.92, 1.25, 1]); k.at(0, 0, .5, () => k.box(.8, 5.4, .5, { m, b: 0 }), [0, 0, -.6]) }, { d })
/** The flat silver braid of a sergeant around the collar of tunic(): along its lower edge and up its front, on the closed collar. S: the trunk. */
export function collarBraid(k, S, { m = 'trim', w = .24, h = .035, d = .014, id = 96 } = {}) {
  const F = [[.05, 2.29], [.5, 2.37], [1.1, 2.5], [1.8, 2.59], [2.5, 2.62], [PI, 2.63]], E = [[1.98, .16], [2.05, .42], [2.19, .98], [2.31, 1.57], [2.31, 2.3], [2.28, PI]]
  const at = (p, q) => { const [a, y] = curve(F, q), [ye, ve] = curve(E, q), A = [Math.sin(a) * .425, y, .05 + Math.cos(a) * .425], u = S.to(ye), B = S(u, ve, .045), n = S.normal(u, ve), o = unit([Math.sin(a), .75, Math.cos(a)]), g = unit(o.map((x, i) => x * (1 - p) + n[i] * p)), e = Math.sin(p * PI) * .05 + (p < .12 ? -.03 * (1 - p / .12) : 0) + h + d; return A.map((x, i) => lerp(x, B[i], p) + g[i] * e) }
  k.mirror(() => { surf(k, (p, q) => at(lerp(1 - w, .97, p), lerp(.006, 1, q)), { m, ps: 1, qs: [0, .06, .13, .24, .38, .54, .7, .85, 1], id }); surf(k, (p, q) => at(lerp(.06, 1 - w, p), lerp(.006, .006 + w * .11, q)), { m, ps: 3, qs: 1, id }) })
}

// ================================================================ the camouflage smock of the army
/** A cord tied in a bow at [y, v]. */
const bow = (k, S, y, v, m) => { for (const q of [-1, 1]) { pen(k, S, [[y, v], [y + .05, v + q * .09], [y - .01, v + q * .15], [y - .02, v + q * .03]], .036, { m, even: true, d: .075 }); pen(k, S, [[y, v], [y - .1, v + q * .05], [y - .2, v + q * .07 + .02]], .036, { m, even: true, d: .075 }) } }
/**
 * The camouflage smock of the army (from late 1942): pulled over the head, a slit on the breast tied with a cord, two upright openings beside it to reach the pockets of the tunic, a cord in a tunnel at the waist, sleeves with a tab at the wrist, long to the thighs. No collar.
 * pat: SPLINTER or MARSH, ink, m: the print and its ground, rain: the slot of its strokes, lace: the cords, belt: a belt goes over it (else its own cord draws it in), hood: 'down' lies on the back, null: none (made without from 1944 on, or it is up: marshHood). collar: the slot of the tunic's collar that lies over its neck, or null. long: from the waist to the hem.
 */
export const armySmock = ({ m = 'main', ink = { b: 'frame', g: 'panel' }, pat = MARSH, rain = null, lace = 'trim', stud = 'metal', fat = .13, long = 1.2, belt = false, hood = null, collar = null, ties = 4 } = {}) => {
  const pr = { pat, ink, rain, every: 2, from: PI }, w = belt ? 0 : -.05
  return {
    ...sleeves({ m, fat: .1, pr, cuff(k, S, b) { strap(k, S, [[-b + .16, -.4], [-b + .16, .5], [-b + .16, 1.5]], 3, { m, h: .35, d: .06, seg: 3, id: 60 }); for (const v of [.9, 1.3]) lay(k, S, -b + .16, v, () => k.lathe([[.8, 0], [.6, .4], [0, .4]], { axis: 'z', n: 7, m: stud }), { d: .05 }); gathers(k, S, -b + .5, -b + .27, [.2, 1.1, 2.0, 2.9, 3.8, 4.7, 5.6], .035) } }),
    torso(k) {
      const S = dyed(k, looseTrunk(fat, .1), { m, n: 24, seg: 1.7, id: 65, folds: SMOCKFOLDS }, { ...pr, move: [21, 9] })
      patchOn(k, S, [2.3, .8], [-.13, .13], { m, h: .035, na: 5, nb: 2 }); pen(k, S, [[2.3, .01], [1.5, 0], [.84, .01]], .034, { d: .05, even: true })
      for (let i = 0; i < ties; i++) { const y = 2.06 - i * 1.12 / Math.max(1, ties - 1); pen(k, S, [[y, -.1], [y - .02, .1]], .04, { m: lace, even: true, d: .06 }); i % 2 || bow(k, S, y - .02, .01, lace) }
      k.mirror(() => patchOn(k, S, [1.78, .92], [.5, .64], { m, h: .045, turn: -.1, na: 4, nb: 1 })); gathers(k, S, .42, .04, [-1.2, -.8, -.4, .1, .5, .9, 1.35, 1.9, 2.4, 2.9, 3.5, 4.0, 4.5]); pen(k, S, [[2.2, PI], [1.2, PI], [.1, PI]], .026, { even: true })
      if (hood === 'down') dyedSurf(k, (p, q) => { const a = lerp(.42, 2 * PI - .42, q), b = (1 - Math.cos(a)) / 2, r = .08 + .17 * b ** 1.6, R = .52 + .13 * b, f = p * 2 * PI + .5, c = R + r * Math.cos(f) * 1.1; return [Math.sin(a) * c * 1.12, 2.36 - .12 * b + r * Math.sin(f) * (1 + .5 * b) - .3 * b * b * Math.max(0, Math.cos(f)), Math.cos(a) * c + .02] }, { m, ps: 8, qs: 16, wide: 90, high: 40, id: 68, turn: true }, { ...pr, move: [31, 12] }); if (collar) lieCollar(k, { m: collar, gap: .3, drop: .14, high: 2.68, out: .04, h: .035, stand: .37, id: 69 }); return S
    },
    pelvis(k) {
      const S = dyed(k, [[-.12, .02, .97 + fat + w, .72 + fat + w, .63 + fat + w, 2.3], [.02, .02, .94 + fat + w, .69 + fat + w, .6 + fat + w, 2.3], [.22, .02, 1.03 + fat, .76 + fat, .7 + fat, 2.3], [long * .5, .01, 1.1 + fat, .8 + fat, .8 + fat, 2.4], [long, 0, 1.13 + fat, .82 + fat, .84 + fat, 2.5]], { m, n: 24, seg: 1.7, id: 65, folds: [[-.4, .9, .7, .1, .05, .12], [-.42, -.9, .7, -.1, .05, .12], [-.4, 2.4, .8, .1, .05, .12], [-.42, -2.4, .8, -.1, .05, .12]] }, { ...pr, move: [21, 41] })
      gathers(k, S, -.1, -.5, [-1.0, -.6, -.2, .25, .7, 1.15, 1.7, 2.3, 2.9, 3.5, 4.1, 4.7]); pen(k, S, [[-long + .1, -PI], [-long + .1, -PI / 2], [-long + .1, 0], [-long + .1, PI / 2], [-long + .1, PI]], .022, { even: true, d: .03, seg: 5 })
      if (!belt) { pen(k, S, [[-.02, -PI], [-.02, -PI / 2], [-.02, 0], [-.02, PI / 2], [-.02, PI]], .05, { m: lace, even: true, d: .03, seg: 6 }); bow(k, S, -.04, .06, lace) } return S
    },
  }
}
/** The hood of that smock drawn up over the field cap and tied under the chin, wide enough for a helmet, so that it bags at the cheeks. cap: the slot of the peak that looks out of it, null for none. Give it as head, after face(k). */
export const marshHood = (k, { m = 'main', ink = { b: 'frame', g: 'panel' }, pat = MARSH, lace = 'trim', cap = 'rubber' } = {}) => cm(k, () => {
  // each ring: height and depth of its middle, half width, up, down
  const R = [[11.8, 8.2, 7.9, 10.8, 11.2], [12.4, 8.2, 10.2, 12.2, 13.6], [12.6, 4.4, 12.8, 14.8, 16.4], [12.8, -2, 13.6, 16.2, 18.6], [12.2, -8.4, 12.2, 15, 19], [10.6, -13.4, 8.4, 10.8, 17], [8.6, -15.4, 0, 0, 0]]
  const at = (p, q) => { const [y, z, w, u, d] = curve(R, p), a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), b = Math.exp(-(((c + .35) / .5) ** 2)), e = Math.sin(a * 6 + p * 7) * p * (1 - p) * 3; return [s * (w * (1 - .3 * Math.max(0, -c) ** 2) + b * 1.6 * Math.sin(p * PI) + e), y + c * (c > 0 ? u : d) + e * c, z + (c > 0 ? 1.8 : .4) * c * (1 - p)] }
  dyedSurf(k, at, { m, ps: [0, .05, .16, .3, .46, .62, .78, .91, 1], qs: 24, wide: 74, high: 34, id: 74, turn: true }, { pat, ink, d: .16, move: [12, 20] })
  surf(k, (p, q) => { const a = at(0, q); return [a[0] * lerp(1, .9, p), lerp(a[1], 12 + (a[1] - 12) * .93, p), lerp(a[2], -1, p)] }, { m: 'ink', ps: 1, qs: 20 }); k.tube(Array.from({ length: 21 }, (_, i) => at(.015, i / 20)), .6, { m, n: 5, step: 1 })
  // the seam over the crown, and the knot below the chin
  k.tube([.1, .3, .5, .7, .9].map(p => at(p, 0).map((x, i) => x + (i === 1 ? .1 : 0))), .22, { m: 'ink', n: 3, step: 2 }); k.mirror(() => { k.tube([[0, .2, 9.6], [2.6, 1.4, 10.4], [3.6, -.2, 10.6], [.4, 0, 10]], .38, { m: lace, n: 4, step: 3 }); k.tube([[0, .2, 9.8], [1.2, -2.6, 10.8], [1.8, -5.6, 11.4]], .38, { m: lace, n: 4, step: 2 }) })
  if (cap) { const pk = d => (p, q) => { const g = (q * 2 - 1) * 1.0, w = Math.cos((q * 2 - 1) * PI / 2) ** .55; return [Math.sin(g) * 8.8 * (1 + .03 * p), 18.4 - 2.2 * p * w - d, 1.4 + Math.cos(g) * 8 + 6 * p * w] }; surf(k, pk(0), { m: cap, ps: 3, qs: 8 }); surf(k, pk(.6), { m: 'ink', ps: 1, qs: 8, turn: true }); surf(k, (p, q) => pk(.6 * p)(1, q), { m: cap, ps: 1, qs: 8 }) }
})
/** A leaf that grows along Y from here, bent a little: l long, w wide, seen from both sides. */
const leaf = (k, l, w) => { for (const s of [1, -1]) { const p = [[0, 0, 0], [s * w / 2, l * .45, -w * .16], [0, l, -l * .12]], c = [0, l * .5, w * .12]; k.tri(p[0], p[1], c); k.tri(p[1], p[2], c); k.tri(p[1], p[0], c); k.tri(p[2], p[1], c); } }
/** A bunch of oak and beech leaves in centimetres, standing out along Z: n leaves, l long. m: their slots by turns. */
export const sprig = (k, { n = 5, l = 9, m = ['trim', 'panel'], spread = .9, seed = 0 } = {}) => m.forEach((slot, j) => k.one(() => { k.lathe([[0, 0], [0, 0]], { m: slot }); for (let i = j; i < n; i += m.length) { const a = (i * 2.4 + seed) % (2 * PI), q = spread * (.35 + .65 * ((i * .618 + seed) % 1)); k.at(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0, () => { k.lathe([[0, 0], [0, 0]], { m: slot }); leaf(k, l * (.75 + .5 * ((i * .37 + seed) % 1)), l * .52) }, [PI / 2 - Math.sin(a) * q, Math.cos(a) * q, i * 1.3]) } }))
/** Bunches of leaves on a helmet H (in dress(k, H)): L = [[angle, t, size]...], t from 0 the crown to 1 the rim. loop: the slot of the cloth loop that holds each one, or null. */
export const leafy = (k, H, L, { loop = null, ...o } = {}) => L.forEach(([a, t, s = 1], i) => { const p = H(a, t), n = H.normal(a, t), r = [-Math.asin(clamp(n[1] * .8 + .12, -1, 1)), Math.atan2(n[0], n[2]), 0]; if (loop) k.at(...p, () => k.box(4.4, 1.6, 1.2, { m: loop, b: 0 }), [-Math.asin(clamp(n[1], -1, 1)), r[1], 0]); k.at(...p, () => sprig(k, { l: 8.5 * s, seed: i * 1.7, ...o }), [r[0], r[1], i * 1.1]) })
/** A fringe of cloth strips that hangs from the edge of a cap or a helmet over the face, as marksmen and assault troops wore it. from, to: the angles, l: how long, m: the slots of the strips by turns, t: at which height of H. In front of the eyes the strips are short. */
export const faceFringe = (k, H, { from = -1.75, to = 1.75, n = 13, l = 12, w = 1.7, m = ['main', 'panel', 'frame'], t = .985, out = .6 } = {}) => {
  for (let i = 0; i < n; i++) { const a = lerp(from, to, i / (n - 1)), p = H(a, t), o = [Math.sin(a), 0, Math.cos(a)], L = l * (.62 + .38 * Math.min(1, Math.abs(a) / 1.1) + .16 * Math.sin(i * 2.7)), sway = .7 * Math.sin(i * 1.9); ribbon(k, [0, .5, 1].map(q => [[p[0] + o[0] * (out - q * .6) + sway * q * o[2], p[1] + .3 - L * q, p[2] + o[2] * (out - q * .4) - sway * q * o[0]], o]), w, .3, { m: m[i % m.length] }) }
}
/** A charge for bunkers and tanks: six heads of stick grenades wired around a whole one, in centimetres, its handle down along Y. m: heads, wire, wood: their slots. */
export const grenadeBundle = (k, { m = 'rubber', wire = 'metal', wood = 'frame' } = {}) => {
  grenades.stick(k, { m, wood }); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; k.at(Math.sin(a) * 6.6, 5, Math.cos(a) * 6.6, () => k.lathe([[0, 0], [3.3, 0], [3.5, .4], [3.5, 7], [3.2, 7.6], [0, 7.7]], { n: 9, m })) }
  for (const y of [6.6, 10.4]) k.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 2 * PI, r = 10.2 - .5 * Math.abs(Math.sin(a * 3)); return [Math.sin(a) * r, y, Math.cos(a) * r] }), .32, { m: wire, n: 4, step: 1 })
}
/** Long straw that hangs in a ring, bound together at its upper end. at(v, p): a place on it and which way is out there, [place, out], v from 0 to 1 around, p from 0 (bound) to 1 (its tips). n: ragged ends, m: its colour, slots: the darker blades in it. */
export const strawRing = (k, at, { n = 13, m = 'trim', slots = ['panel', 'rubber'], d = .012, id = 78 } = {}) => {
  const r = (i, q) => ((Math.sin(i * 12.99 + q * 78.23) * 43758.5) % 1 + 1) % 1, V = Array.from({ length: n + 1 }, (_, i) => (i + (i % n ? (r(i, 1) - .5) * .5 : 0)) / n), tip = i => [lerp(V[i], V[i + 1], .25 + .5 * r(i, 2)), [1.25, .85, 1.05, .75][i % 4] + .25 * r(i, 3) - .1], P = Q => Q.map(q => at(...q))
  free(k, m, () => { for (let i = 0; i < n; i++) { const [A, B, C, D, E] = P([[V[i], 0], [V[i + 1], 0], [V[i + 1], .5], [V[i], .5], tip(i)]); k.quad(A[0], D[0], C[0], B[0], [A[1], D[1], C[1], B[1]]); k.tri(D[0], E[0], C[0], [D[1], E[1], C[1]]); k.tri(C[0], E[0], D[0]); k.quad(B[0], C[0], D[0], A[0]) } }, id)
  slots.forEach((c, z) => free(k, c, () => { for (let i = 0; i < n * 2; i++) { const j = i >> 1, [tv, tp] = tip(j), v = lerp(V[j], V[j + 1], (i % 2 + .25 + .5 * r(i, 4 + z)) / 2), w = .11 / n, a = .04 + .3 * r(i, 6 + z), e = lerp(.55, tp - .12, r(i, 8 + z)), x = lerp(v, tv, Math.max(0, (e - .5) / (tp - .5)) * .9), [A, B, C] = P([[v - w, a], [x, e], [v + w, a + .04]]).map(([p, o]) => [p.map((y, q) => y + o[q] * d), o]); k.tri(A[0], B[0], C[0], [A[1], B[1], C[1]]) } }, id))
}

// ================================================================ the air force on foot
/**
 * The flight blouse of the air force: short, ends a hand below the belt, no breast pockets, its buttons hidden under the edge, two slanting pockets at the hips. Below it the rolled neck and the wrist warmers of a knitted pullover.
 * m: blue-grey cloth, wool: the pullover, knit: the wrist warmers (null: none), tab: the tabs and the edge of the shoulder straps, gull: the gulls on the tabs, gulls: how many (his rank), medal: the slots of a ribbon in the second buttonhole [edge, line, middle] (null: none), long: from the belt to the hem.
 */
export const flightBlouse2 = ({ m = 'main', wool = 'rubber', knit = 'rubber', tab = 'panel', gull = 'trim', stud = 'metal', gulls = 3, medal = null, long = .8, fat = .07 } = {}) => ({
  ...sleeves({ m, fat: .05, slim: .05, cuff(k, S, b) { pen(k, S, [[-b + .34, 0], [-b + .34, PI * .66], [-b + .34, PI * 1.33], [-b + .34, 2 * PI]], .026, { even: true, d: .03 }); if (knit) { cloth(k, [[b - .02, 0, .19, .2, .2], [b + .04, 0, .2, .21, .21], [b + .14, 0, .19, .2, .2]], { m: knit, n: 12, seg: 1 }) } } }),
  torso(k) {
    const S = cloth(k, looseTrunk(fat, .06), { m, n: 24, seg: 1.7, id: 65, folds: SMOCKFOLDS })
    cloth(k, [[-2.76, .11, .34, .34, .34, 2], [-2.7, .11, .4, .41, .4, 2], [-2.58, .1, .41, .43, .41, 2], [-2.4, .07, .4, .43, .4, 2]], { m: wool, n: 14, seg: 1, id: 71 }); throat(k, S, { m: wool, to: 1.94, w: .36, skin: null })
    lieCollar(k, { m, gap: .34, drop: .26, high: 2.62, out: .2, h: .05 })
    k.mirror(() => k.at(.4, 2.2, .6, () => cm(k, () => { k.box(5, 7.4, .5, { m: tab, b: 0 }); k.one(() => { for (let i = 0; i < gulls; i++) for (const s of [1, -1]) k.at(s * 1.05, 2.2 - i * 2.1, .4, () => k.box(2.2, .75, .3, { m: gull, b: 0 }), [0, 0, s * .55]) }) }), [-.5, .5, .42]))
    k.mirror(() => shoulderBoard(k, S, { m, edge: tab, stud }))
    pen(k, S, [[2.02, .02], [1.9, .1], [1.2, .11], [.05, .11]], .036, { even: true }); pen(k, S, [[2.2, PI], [1.1, PI], [.05, PI]], .026, { even: true })
    if (medal) buttonRibbon(k, S, { slots: medal })
    return S
  },
  pelvis(k) {
    const S = cloth(k, skirt(long, .02, fat), { m, n: 22, seg: 1.7, id: 65, folds: [[-.42, .6, .6, .2, .03, .1], [-.42, -.7, .6, -.2, .03, .1], [-.4, 2.6, .7, .2, .03, .1], [-.36, -2.3, .7, -.2, .03, .1]] })
    pen(k, S, [[-.1, .11], [-long + .02, .11]], .036, { even: true });  k.mirror(() => strap(k, S, [[-.26, .62], [-.42, .84], [-.6, 1.02]], 3.6, { m, h: .5 })); return S
  },
})
/** Two stick grenades pushed slantwise under the belt from his left side, their heads on the right of the buckle. m: the heads, wood: the handles. */
export const beltGrenades = (k, S, { m = 'rubber', wood = 'frame' } = {}) => { for (const [v, y, t, off] of [[-.16, .2, .95, 3.4], [.16, .3, .84, 5.8]]) lay(k, S, y, v, () => k.at(0, 0, 0, () => grenades.stick(k, { m, wood }), [.06, 0, t]), { off }) }
/** White winter paint that has nearly worn off a helmet H (in dress(k, H)): flakes left in a band around it. id: that of the helmet, so that they get no line. */
export const wornWhite = (k, H, { m = 'trim', id = 72, n = 26 } = {}) => blots(k, H, Array.from({ length: n }, (_, i) => { const r = q => (Math.sin(i * 12.9 + q * 78.2) * 43758.5 % 1 + 1) % 1, big = .35 + r(1) ** 2; return [i / n * 2 * PI + r(2) * .2, .2 + r(3) * .62, .09 * big, .075 * big, r(4) * 3, 5 + (i % 3)] }), m, { id })
