// Shapes that more bodies use: hulls through slices, wings, fins, glass roofs, engines, and bent blades and sails.
// What is soft and bent (form, hide, cover, on, taper) comes from beasts.js.
import { SLOTS, both } from './shape.js'

const PI = Math.PI
export const lerp = (a, b, t) => a + (b - a) * t
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
export const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }
export const mean = l => [0, 1, 2].map(i => l.reduce((s, p) => s + p[i], 0) / l.length)

// ---------------------------------------------------------------- shapes that run along the unit
/**
 * A skin over rings of corners [x, y, z], every ring with as many. hi: strips (from corner j to j + 1) that are worn edges.
 * It may be a test (i, j), with by: the way the line of such an edge faces. soft: round, as cast metal. paint(i, j): another surface for the strip j behind ring i.
 */
export function skin(k, rings, { m = 'main', hi = [], by, soft = false, paint } = {}) {
  k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }) // only starts a new piece
  const n = rings[0].length, worn = typeof hi === 'function' ? hi : (i, j) => hi.includes(j), F = []
  let out = 0
  for (let i = 0; i + 1 < rings.length; i++) {
    const c = mean([mean(rings[i]), mean(rings[i + 1])])
    F.push(rings[i].map((A, j) => { const B = rings[i][(j + 1) % n], C = rings[i + 1][(j + 1) % n], D = rings[i + 1][j], N = cross(sub(C, A), sub(D, B)); out += dot(N, sub(mean([A, B, C, D]), c)); return { A, B, C, D, N } }))
  }
  const s = out < 0 ? -1 : 1
  for (const f of F.flat()) f.N = unit(f.N.map(x => x * s))
  const round = (i, j) => { const v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) { const f = F[a]?.[(b + n) % n]; if (f) f.N.forEach((x, q) => { v[q] += x }) } return v }
  F.forEach((row, i) => row.forEach((f, j) => {
    const h = worn(i, j), p = row[(j + n - 1) % n].N, q = row[(j + 1) % n].N, ink = h ? by ?? (p[1] > q[1] ? p : q) : undefined
    if (paint) k.s = SLOTS.indexOf(paint(i, j) ?? m)
    const N = soft ? [round(i, j), round(i, j + 1), round(i + 1, j + 1), round(i + 1, j)] : [f.N, f.N, f.N, f.N], P = [f.A, f.B, f.C, f.D]
    if (s < 0) { N.reverse(); P.reverse() }
    k.quad(...P, N, ink, h ? 1 : 0)
  }))
  for (const [r, to] of [[rings[0], rings[1]], [rings[rings.length - 1], rings[rings.length - 2]]]) {
    const c = mean(r), d = sub(c, mean(to)); let v = [0, 0, 0]
    r.forEach((p, j) => { v = v.map((x, q) => x + cross(sub(p, c), sub(r[(j + 1) % n], c))[q]) })
    if (Math.hypot(...v) < 1e-4) continue
    const t = dot(v, d) < 0 ? -1 : 1, N = unit(v.map(x => x * t))
    if (paint) k.s = SLOTS.indexOf(paint(r === rings[0] ? 0 : rings.length - 2, -1) ?? m)
    r.forEach((p, j) => { const e = r[(j + 1) % n]; if (t > 0) k.tri(c, p, e, N); else k.tri(c, e, p, N) })
  }
}
/** One slice of a hull at z: roof [half width, height], side [half width, upper, lower], floor [half width, height]. */
export const sec = (z, [tw, top], [w, y1, y2], [bw, low], b = .11) => both([[tw, top], [tw + b, top - b * .7], [w, y1], [w, y2], [bw, low]]).map(([x, y]) => [x, y, z])
/** A hull through such slices, its shoulders worn. */
export const hull = (k, secs, o = {}) => skin(k, secs, { hi: [0, 8], ...o })
/** The slices, d fatter all round (below 0: thinner), for a shell over a hull. */
export const fatter = (secs, d) => secs.map(r => { const c = mean(r); return r.map(([x, y, z]) => [x + Math.sign(x) * d, y + (y > c[1] ? d : -d), z]) })
/** A wing through stations from root to tip: [x, y, front, back, thickness]. The front edge is worn. */
export const wing = (k, st, o = {}) => skin(k, st.map(([x, y, a, b, t]) => { const e = Math.min(.2, (a - b) * .2); return [[x, y - t * .18, a], [x, y + t * .12, a], [x, y + t * .5, a - e], [x, y + t * .3, b + e * .6], [x, y + .04, b], [x, y - .05, b], [x, y - t * .5, a - e * 1.4]] }), { hi: [1], ...o })
/** Runs fn on top of a wing: u from root to tip, v from the front to the back edge. It stands up from the surface. */
export function onWing(k, st, u, v, fn) {
  const i = Math.min(st.length - 2, Math.floor(u * (st.length - 1))), t = u * (st.length - 1) - i, [x, y, a, b, h] = st[i].map((q, j) => lerp(q, st[i + 1][j], t)), s = (st[i + 1][1] + st[i + 1][4] / 2 - st[i][1] - st[i][4] / 2) / (st[i + 1][0] - st[i][0])
  k.at(x, y + h * lerp(.5, .3, v) + .01, lerp(a, b, v), fn, [0, 0, Math.atan(s)])
}
/** A standing plate: corners [z, y], th thick, its middle at x = 0. */
export const fin = (k, p, th, o = {}) => k.at(-th / 2, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), th, { low: true, b: .07, ...o }), [0, 0, -PI / 2])
/** A glass roof through slices [z, half width, height, foot], with ribs at some z. */
export function canopy(k, s, ribs = [], { rib = 'frame', soft = false, m = 'glass' } = {}) {
  const ring = ([z, w, h, y], d = 0) => both([[w * .42 + d * .6, y + h + d], [w * .82 + d, y + h * .7 + d], [w + d, y + h * .2], [w + d, y - .15]]).map(([a, b]) => [a, b, z])
  skin(k, s.map(x => ring(x)), { m, soft })
  for (const z of ribs) {
    const i = Math.max(0, s.findIndex((x, j) => j && (x[0] - z) * (s[j - 1][0] - z) <= 0) - 1), at = q => { const t = (q - s[i][0]) / (s[i + 1][0] - s[i][0]); return s[i].map((x, j) => lerp(x, s[i + 1][j], t)) }
    skin(k, [ring(at(z - .09), .06), ring(at(z + .09), .06)], { m: rib })
  }
}
/** The end of an engine, blowing along +Z: a rim, a dark throat and the fire in it. */
export function nozzle(k, r, { rim = 'metal', body = 'frame', n = 14, len = .9 } = {}) {
  k.lathe([[r * .9, 0], [r * 1.04, len * .3], [r * .96, len * .72]], { axis: 'z', m: body, n })
  k.lathe([[r * .96, len * .66], [r * 1.12, len * .72], [r * 1.12, len * .92], [r * 1, len], [r * .82, len]], { axis: 'z', m: rim, n, hi: [2] })
  k.lathe([[r * .82, len], [r * .7, len * .6]], { axis: 'z', m: 'ink', n })
  k.lathe([[r * .76, len * .7], [r * .66, len * .84], [r * .34, len * .96], [0, len]], { axis: 'z', m: 'glow', n, soft: true })
}
/** A feather lying along +Z: its end is cut at a slant, d says which way. */
export const feather = (w, l, d = 1) => [[-w / 2, 0], [w / 2, 0], [w / 2, l - (d > 0 ? 0 : w * 1.3)], [w / 2 - w * .12 * d, l], [-w / 2, l - (d > 0 ? w * 1.3 : 0)]].map(([x, z], i) => (i === 3 ? [d * w / 2 - d * .12, l + .02] : [x, z]))
/** A sheet of folded paper through corners [x, y, z] that lie more or less flat, h thick: its top is where they are. */
export function sheet(k, p, h, { b = .06, ...o } = {}) {
  // a worn edge as thick as the plate would turn its lower face inside out
  if (h <= b) b = h * .4
  const c = mean(p); let n = [0, 0, 0]
  p.forEach((a, i) => { n = n.map((x, q) => x + cross(sub(a, c), sub(p[(i + 1) % p.length], c))[q]) })
  n = unit(n); if (n[1] < 0) n = n.map(x => -x)
  const drop = (a, d) => a.map((x, q) => x - n[q] * d), smaller = a => { const v = unit(sub(c, a)); return a.map((x, q) => x + v[q] * b * 1.3) }
  skin(k, [p.map(a => drop(a, h)), p.map(a => drop(a, b)), p.map(smaller)], { hi: i => i === 1, by: n, ...o })
}
/** The same corners, moved d towards the middle and up by h. */
export const within = (p, d, h) => { const c = mean(p); return p.map(a => { const v = unit(sub(c, a)); return [a[0] + v[0] * d, a[1] + v[1] * d + h, a[2] + v[2] * d] }) }
/** A petal along +Z: narrow at the root, with a notch in the tip. */
export const petal = (w, l, root = .3) => both([[0, l * .86], [w * .17, l], [w * .4, l * .9], [w * .5, l * .62], [w * .42, l * .3], [w * root, 0]])

// ---------------------------------------------------------------- shapes along a bent line
/** Cross-sections for a blade: corners [side, up] from -1 to 1, clockwise from the left. The first and the fifth strip are its two edges. */
export const CUTS = {
  lens: [[-1, -.14], [-1, .14], [-.5, .9], [.5, .9], [1, .14], [1, -.14], [.5, -.9], [-.5, -.9]],
  bar: [[-1, -.6], [-1, .6], [-.72, 1], [.72, 1], [1, .6], [1, -.6], [.72, -1], [-.72, -1]],
  round: Array.from({ length: 12 }, (_, i) => { const a = -PI / 2 + (i - .5) / 12 * PI * 2; return [Math.sin(a), Math.cos(a)] }),
  roof: [[-1, -.2], [-1, .05], [-.12, 1], [.12, 1], [1, .05], [1, -.2], [.4, -.6], [-.4, -.6]],
}
const bend = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
/**
 * A shape along a bent line, smooth along it and sharp across it: a horn, a prong, a rib, the shell of a ship.
 * pts: [x, y, z, half width, up, down = up, roll = 0]. ref: the direction that stays to its side, or up: the direction that stays above it (for a line that turns around). cut: its cross-section. hi: the strips that are worn edges.
 * Returns S(u, a, b, d): the place at u (counted in points), a to the side and b up (-1 to 1), d further out. S.n: the last u.
 */
export function blade(k, pts, { m = 'main', cut = CUTS.lens, ref = [1, 0, 0], up: high, seg = 4, hi = cut === CUTS.round ? [] : [0, 4], flat = false } = {}) {
  const n = pts.length - 1, P = pts.map(p => [p[0], p[1], p[2], p[3], p[4], p[5] ?? p[4], p[6] ?? 0]), memo = new Map()
  const at = u => { const i = Math.min(n - 1, Math.max(0, Math.floor(u))), t = u - i, b = P[i], c = P[i + 1], a = P[i - 1] ?? b, d = P[i + 2] ?? c; return b.map((_, j) => { const x = flat ? lerp(b[j], c[j], t) : bend(a[j], b[j], c[j], d[j], t); return j > 2 && j < 6 ? Math.max(.004, x) : x }) }
  const axes = u => {
    let r = memo.get(u); if (r) return r
    const t = unit(sub(at(Math.min(n, u + .02)), at(Math.max(0, u - .02))).slice(0, 3)), q = dot(ref, t), s = high ? unit(cross(high, t)) : unit(ref.map((x, i) => x - t[i] * q)), up = cross(t, s), c = at(u), co = Math.cos(c[6]), si = Math.sin(c[6])
    r = { c, t, s: s.map((x, i) => x * co + up[i] * si), up: up.map((x, i) => x * co - s[i] * si) }; memo.set(u, r); return r
  }
  const S = (u, a, b, d = 0) => { const { c, s, up } = axes(u), y = b * (b > 0 ? c[4] : c[5]) + d; return [0, 1, 2].map(i => c[i] + s[i] * a * c[3] + up[i] * y) }
  const N = n * seg, R = Array.from({ length: N + 1 }, (_, i) => cut.map(([a, b]) => S(i / seg, a, b))), w = cut.length
  const F = R.slice(0, N).map((r, i) => r.map((A, j) => { const B = r[(j + 1) % w], C = R[i + 1][(j + 1) % w], D = R[i + 1][j]; return cross(sub(C, A), sub(D, B)) }))
  k.one(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false })
    const s = dot(F[N >> 1][2], axes((N >> 1) / seg).up) * (cut[2][1] + cut[3][1]) < 0 ? -1 : 1
    const nrm = (i, j) => { const a = F[Math.max(0, i - 1)][j], b = F[Math.min(N - 1, i)][j], la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1; return unit(a.map((x, q) => s * (x / la + b[q] / lb))) }
    const soft = cut === CUTS.round, mix = (i, j) => (soft ? unit(nrm(i, (j + w - 1) % w).map((x, q) => x + nrm(i, j)[q])) : null)
    for (let i = 0; i < N; i++) for (let j = 0; j < w; j++) {
      const q = (j + 1) % w, V = [R[i][j], R[i][q], R[i + 1][q], R[i + 1][j]], K = soft ? [mix(i, j), mix(i, q), mix(i + 1, q), mix(i + 1, j)] : [nrm(i, j), nrm(i, j), nrm(i + 1, j), nrm(i + 1, j)], h = hi.includes(j)
      // the line of a worn edge goes with the side next to it
      const l = h ? [nrm(i, q), nrm(i, q), nrm(i + 1, q), nrm(i + 1, q)] : undefined
      if (s < 0) { V.reverse(); K.reverse() }
      k.quad(...V, K, l, h ? 1 : 0)
    }
    for (const [i, e] of [[0, -1], [N, 1]]) { const { c, t } = axes(i / seg); if (c[3] > .02) R[i].forEach((p, j) => { const q = R[i][(j + 1) % w]; if (e * s > 0) k.tri(c.slice(0, 3), q, p, t.map(x => x * e)); else k.tri(c.slice(0, 3), p, q, t.map(x => x * e)) }) }
  })
  return Object.assign(S, { n, at, axes })
}
/** A strip let into the top of a blade: u from, to; w: half its width (-1 to 1), or [left, right]. It ends in points, unless blunt. low: on the underside. */
export function inlay(k, S, { u: [a, b], w = .34, m = 'panel', h = .05, sink = .12, seg = 5, blunt = false, side = .9, low = false } = {}) {
  const [l, r] = typeof w === 'number' ? [-w, w] : w, N = Math.max(2, Math.round((b - a) * seg)), c = (l + r) / 2, y = low ? -side : side, e = low ? -1 : 1
  skin(k, Array.from({ length: N + 1 }, (_, i) => { const t = i / N, u = lerp(a, b, t), f = blunt ? 1 : Math.min(1, Math.sin(PI * t) * 1.6 + .02), x0 = lerp(c, l, f), x1 = lerp(c, r, f); return [S(u, x0, y, -sink * e), S(u, x0, y, h * e), S(u, x1, y, h * e), S(u, x1, y, -sink * e)] }), { m })
}
/** A ball. */
export const ball = (k, r, o = {}) => k.lathe(Array.from({ length: (o.rings ?? 10) + 1 }, (_, i) => { const a = i / (o.rings ?? 10) * PI; return [Math.sin(a) * r, -Math.cos(a) * r] }), { n: 20, soft: true, ...o })
/** The upper part of a ball: r wide, h high. */
export const dome = (k, r, h, o = {}) => k.lathe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI / 2; return [Math.cos(a) * r, Math.sin(a) * h] }), { n: 28, soft: true, ...o })
/** A ring, R wide, whose bar is w wide and h high. */
export const hoop = (k, R, w, h, o = {}) => k.lathe([[R - w, -h * .5], [R - w * .5, -h], [R + w * .5, -h], [R + w, -h * .5], [R + w, h * .5], [R + w * .5, h], [R - w * .5, h], [R - w, h * .5], [R - w, -h * .5]], { n: 32, hi: [5], ...o })
/** A sail that you can see through, both sides of it: rows of points [x, y, z], every row with as many. */
export function sail(k, rows, { m = 'glass', cells = .7, full = .42 } = {}) {
  k.clear(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false })
    const G = rows.map((r, i) => r.map((_, j) => { const a = rows[Math.max(0, i - 1)][j], b = rows[Math.min(rows.length - 1, i + 1)][j], c = r[Math.max(0, j - 1)], d = r[Math.min(r.length - 1, j + 1)]; return unit(cross(sub(b, a), sub(d, c))) }))
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < rows[i].length; j++) {
      const P = [rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]], N = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]
      k.quad(...P, N); k.quad(...[...P].reverse(), [...N].reverse().map(v => v.map(x => -x)))
    }
  }, { cells, full })
}
