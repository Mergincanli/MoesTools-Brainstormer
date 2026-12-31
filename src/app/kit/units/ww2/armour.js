// What every armoured vehicle of the war is made of: plates and castings, camouflage, running gears, guns, hatches and the gear on the deck.
// One metre is M units. +X is the LEFT side of the vehicle, +Z its front. Small gear is drawn on a surface: Y points out of it, +Z is the way it lies.
// Colours by slot: main = the paint, panel and trim = camouflage (trim is also wood), frame = bare dark steel, metal = worn steel, rubber = tyres, ink = holes, glass = lamps and periscopes, accent = white marks.
import { Matrix4, ShapeUtils, Vector2, Vector3 } from 'three'
import { Kit, SLOTS, inset, oval, rect, both } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'

export const M = 1.7
const PI = Math.PI, V = a => new Vector3(...a)
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }

/** Starts a shape for single faces that are drawn with k.quad and k.tri. */
export const begin = (k, m = 'main') => k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false })

// ================================================================ placing
/** Puts fn on a surface: at = the place, n = the way the surface looks ([1, 0, 0] = left side, [0, 1, 0] = roof). Then Y points out, +Z goes up the wall (on a roof: forward). up: another way for +Z. */
export function on(k, at, n, fn, up) {
  const y = unit(n), w = up ?? (Math.abs(y[1]) > .95 ? [0, 0, 1] : [0, 1, 0]), d = dot(w, y), z = unit(w.map((v, i) => v - y[i] * d)), was = k.m
  k.m = was.clone().multiply(new Matrix4().makeBasis(V(cross(y, z)), V(y), V(z)).setPosition(...at))
  try { fn(k) } finally { k.m = was }
}

/** Puts fn on a leaning wall with corners A (low, front), B (low, back), C (high, back), D (high, front): u goes from front to back, v from low to high. Y points out of it, +Z up, X along it. */
export function onWall(k, [A, B, C, D], u, v, fn) {
  const at = [0, 1, 2].map(i => lerp(lerp(A[i], B[i], u), lerp(D[i], C[i], u), v)); let n = cross(sub(C, A), sub(D, B)); const c = mean([A, B, C, D]); if (n[0] * c[0] + n[2] * c[2] < 0) n = n.map(x => -x)
  on(k, at, n, fn)
}
/** A small block without worn edges: 12 triangles. For everything thinner than about .2. k.box is for larger ones. */
export const brick = (k, w, h, l, { m = 'main', foot = false } = {}) => k.at(0, foot ? 0 : -h / 2, 0, () => k.loft([{ y: 0, p: rect(w, l) }, { y: h, p: rect(w * .94, l * .94) }], { m }))

// ================================================================ plates and castings
/** Corners of an outline [x, y, z] in rings, from the first ring to the last: strips between them. hi(i, j): a worn edge. soft: round, as cast. */
function strips(k, R, { m = 'main', hi = () => false, by, soft = false, first, last } = {}) {
  begin(k, m)
  const n = R[0].length, F = []; let out = 0
  for (let i = 0; i + 1 < R.length; i++) { const C = mean([mean(R[i]), mean(R[i + 1])]); F.push(R[i].map((A, j) => { const B = R[i][(j + 1) % n], c = R[i + 1][(j + 1) % n], D = R[i + 1][j], N = cross(sub(c, A), sub(D, B)); out += dot(N, sub(mean([A, B, c, D]), C)); return { P: [A, B, c, D], N } })) }
  const s = out < 0 ? -1 : 1; F.flat().forEach(f => { f.N = unit(f.N.map(x => x * s)) })
  const round = (i, j) => { const v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) { const f = F[a]?.[(b + n) % n]; if (f) f.N.forEach((x, q) => { v[q] += x }) } const e = i === 0 ? first : i === R.length - 1 ? last : null; if (e) e.forEach((x, q) => { v[q] += x * 2 }); return v }
  F.forEach((row, i) => row.forEach((f, j) => {
    const h = hi(i, j), ink = h ? by ?? (F[i + 1]?.[j] ?? F[i - 1]?.[j])?.N : undefined, P = [...f.P], N = soft ? [round(i, j), round(i, j + 1), round(i + 1, j + 1), round(i + 1, j)] : [f.N, f.N, f.N, f.N]
    if (s < 0) { P.reverse(); N.reverse() }
    k.quad(...P, N, ink, h ? 1 : 0)
  }))
  return { F, s, round }
}
/**
 * A hull of welded plates, from its side view: side = [[z, y, half width]...] around it, any way round. Every corner has its own half width, so the plates may lean and taper.
 * b: the worn, bevelled edge (0: none). Best for hulls, casemates and boxes with a slope.
 */
export function prism(k, side, { m = 'main', w = 1, b = .05 } = {}) {
  let P = side.map(([z, y, h = w / 2]) => [z, y, h]), a = 0
  P.forEach(([z, y], i) => { const [u, v] = P[(i + 1) % P.length]; a += z * v - u * y }); if (a > 0) P = P.reverse()
  const Q = P.map(p => [p[0], p[1]]), I = b ? inset(Q, b) : Q, n = P.length, at = (q, h, s) => q.map(([z, y], i) => [s * Math.max(0, P[i][2] - h), y, z])
  const R = b ? [at(I, 0, -1), at(Q, b, -1), at(Q, b, 1), at(I, 0, 1)] : [at(Q, 0, -1), at(Q, 0, 1)]
  k.one(() => {
    begin(k, m)
    const N = P.map((_, j) => { const q = b ? 1 : 0, A = R[q][j], B = R[q][(j + 1) % n], D = R[q + 1][j]; return unit(cross(sub(B, A), sub(D, A))) })
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) {
      const A = R[i][j], B = R[i][(j + 1) % n], C = R[i + 1][(j + 1) % n], D = R[i + 1][j], h = b && i !== 1
      if (h) { const x = unit(cross(sub(C, A), sub(D, B))); k.quad(A, B, C, D, x, N[j], N[j][1] > -.3 ? 1 : 0) } else k.quad(A, B, C, D, N[j])
    }
    for (const [a, b2, c] of ShapeUtils.triangulateShape(I.map(q => new Vector2(...q)), [])) for (const s of [1, -1]) {
      const T = [a, b2, c].map(i => (s > 0 ? R[R.length - 1] : R[0])[i]), x = cross(sub(T[1], T[0]), sub(T[2], T[0]))
      if (x[0] * s > 0) k.tri(...T); else k.tri(T[0], T[2], T[1])
    }
  })
}
/** One slice of a turret or hull seen from above: half = [[x, z]...] of the left side from front to back; y: its height, or y(x, z) for a roof that slopes. */
export const slice = (half, y) => both(half).map(([x, z]) => [x, typeof y === 'function' ? y(x, z) : y, z])
/**
 * A turret or superstructure out of slices, from low to high (all with as many corners, both sides alike). b: its worn upper edge. soft: cast, with round shoulders. The roof follows the last slice, also when it slopes.
 */
export function shell(k, slices, { m = 'main', b = .06, soft = false, floor = true } = {}) {
  let R = slices.map(r => [...r])
  if (b && !soft) {
    const T = R[R.length - 1], U = R[R.length - 2], c = mean(T)
    const low = T.map((p, i) => { const d = sub(U[i], p), l = Math.hypot(...d) || 1; return p.map((v, q) => v + d[q] / l * b) }), top = T.map(p => { const d = [c[0] - p[0], 0, c[2] - p[2]], l = Math.hypot(...d) || 1; return [p[0] + d[0] / l * b, p[1], p[2] + d[2] / l * b] })
    R = [...R.slice(0, -1), low, top]
  }
  k.one(() => {
    const S = strips(k, R, { m, soft, hi: i => b && !soft && i === R.length - 2, by: [0, 1, 0], last: [0, 1, 0] }), T = R[R.length - 1], L = R[0]
    // the roof and the floor in bars from left to right
    const caps = (r, up, at) => {
      const n = r.length, pair = r.map(p => r.findIndex(q => Math.abs(q[0] + p[0]) < 1e-4 && Math.abs(q[2] - p[2]) < 1e-4)), l = r.map((_, i) => i).filter(i => r[i][0] > -1e-6)
      // along the left side, from one end to the other
      l.sort((x, y) => x - y)
      for (let i = 0; i + 1 < l.length; i++) {
        const [a, c] = [l[i], l[i + 1]], P = [r[a], r[c], r[pair[c]], r[pair[a]]]; let N = cross(sub(P[2], P[0]), sub(P[3], P[1])); if (Math.hypot(...N) < 1e-6) continue
        const turn = N[1] > 0 === up; N = unit(N.map(v => v * (turn ? 1 : -1))); let W = soft && up ? [a, c, pair[c], pair[a]].map(q => S.round(at, q)) : [N, N, N, N]
        if (!turn) { P.reverse(); W = [...W].reverse() }
        k.quad(...P, W)
      }
    }
    caps(T, true, R.length - 1); if (floor) caps(L, false, 0)
  })
}
/** A plate with an outline of corners [x, z] that lies on a surface and has square, worn edges: a hatch, a flap, an extra plate. */
export const lid = (k, p, h = .09, o = {}) => k.plate(p, h, { b: .035, ...o })
/** A round-cornered oblong for hatches. */
export const oblong = (w, l, r, n = 2) => { const out = []; for (const [sx, sz, a] of [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]]) for (let i = 0; i <= n; i++) { const t = (a + i / n) * PI / 2; out.push([sx * (w / 2 - r) + Math.sin(t) * r, sz * (l / 2 - r) + Math.cos(t) * r]) } return out }
/** A curved sheet around the Z axis (or 'y'), from angle a0 to a1 (0 = up, or forward), between r0 and r1, z0 and z1. */
export function arc(k, [r0, r1], [z0, z1], [a0, a1], { m = 'main', n = 6, axis = 'z' } = {}) {
  const put = (r, z, a) => { const s = Math.sin(a) * r, c = Math.cos(a) * r; return axis === 'z' ? [s, c, z] : [s, z, c] }
  strips(k, Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [put(r0, z0, a), put(r1, z0, a), put(r1, z1, a), put(r0, z1, a)] }), { m })
  for (const [a, w] of [[a0, -1], [a1, 1]]) { const P = [put(r0, z0, a), put(r1, z0, a), put(r1, z1, a), put(r0, z1, a)], N = cross(sub(P[1], P[0]), sub(P[2], P[0])), t = sub(put(1, 0, a + w * .1), put(1, 0, a)); if (dot(N, t) < 0) P.reverse(); k.quad(...P) }
}

// ================================================================ camouflage and the ridged paste
const hash = (i, j, l, s) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(l, 2147483647) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295 }
const noise3 = (x, y, z, s) => { const i = Math.floor(x), j = Math.floor(y), l = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - l), q = (a, b, c) => hash(i + a, j + b, l + c, s); return lerp(lerp(lerp(q(0, 0, 0), q(1, 0, 0), u), lerp(q(0, 1, 0), q(1, 1, 0), u), v), lerp(lerp(q(0, 0, 1), q(1, 0, 1), u), lerp(q(0, 1, 1), q(1, 1, 1), u), v), w) }
/** Camouflage of large patches with a soft outline. size: how wide one is, cover: how much of the paint it takes (0..1), long: stretched along Z, seed: another pattern. m: its colour. */
export const patches = ({ size = 2.2, cover = .4, seed = 1, long = 1.3, m = 'panel' } = {}) => ({ m, grain: size * .42, f: (x, y, z) => noise3(x / size + 7.3, y / size * 1.25 + 3.1, z / size / long + 5.7, seed) - .5 - (.5 - cover) * .62 })
/** Camouflage of wavy bands that run up and over the vehicle. width and gap along Z, slant: how far they lean, wave: how much they bend. */
export const bands = ({ width = 1.1, gap = 1.6, slant = .4, wave = .8, seed = 1, m = 'panel', at = 0 } = {}) => { const p = width + gap; return { m, grain: Math.min(width, gap) * .85, f: (x, y, z) => { const t = z + at + y * slant + (noise3(x * .45 + 9, y * .6, z * .35, seed) - .5) * 2.4 * wave, q = Math.abs(((t / p % 1) + 1) % 1 - .5) * p; return width / 2 - q } } }
/**
 * Everything fn draws in the main colour gets camouflage: camo = a list of patches() and bands(), the later ones on top. The pattern runs on over edges and from shape to shape.
 * paste: the ridged anti-magnetic paste of 1943-44 on steep surfaces. off: moves the pattern, so that a turret differs from its hull.
 */
export function coat(k, { camo = [], paste = false, off = [0, 0, 0] } = {}, fn) {
  if (!camo.length && !paste) return fn(k)
  const main = SLOTS.indexOf('main'), draw = Kit.prototype.tri, w = new Vector3()
  const place = p => { w.set(...p).applyMatrix4(k.m); return [w.x + off[0], w.y + off[1], w.z + off[2]] }
  const mid = (a, b, t) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], t)), n: a.n.map((v, i) => lerp(v, b.n[i], t)), k: a.k.map((v, i) => lerp(v, b.k[i], t)), q: a.q.map((v, i) => lerp(v, b.q[i], t)) })
  /** What of the corner list T lies where f > 0. */
  const cut = (T, f) => { const out = [], d = T.map(f); T.forEach((a, i) => { const j = (i + 1) % T.length, b = T[j]; if (d[i] > 0) out.push(a); if (d[i] > 0 !== d[j] > 0) out.push(mid(a, b, d[i] / (d[i] - d[j]))) }); return out }
  const lift = (a, h) => { const l = Math.hypot(...a.n) || 1; return a.p.map((v, i) => v + a.n[i] / l * h) }
  const emit = (T, slot, h, tilt, hi) => { k.s = slot; const e = k.m.elements, q = Math.hypot(e[1], e[5], e[9]) || 1, N = tilt ? T.map(a => { const l = Math.hypot(...a.n) || 1; return a.n.map((v, i) => v / l + tilt * e[1 + i * 4] / q) }) : T.map(a => a.n); for (let i = 1; i + 1 < T.length; i++) draw.call(k, lift(T[0], h), lift(T[i], h), lift(T[i + 1], h), [N[0], N[i], N[i + 1]], [T[0].k, T[i].k, T[i + 1].k], hi) }
  const PROBE = []; for (let i = 0; i <= 4; i++) for (let j = 0; i + j <= 4; j++) PROBE.push([i / 4, j / 4, 1 - (i + j) / 4])
  const spread = (T, layer, h, tilt, hi, deep = 0) => {
    const f = a => layer.f(...a.q), E = [0, 1, 2].map(i => Math.hypot(...sub(T[i].q, T[(i + 1) % 3].q))), l = Math.max(...E), g = layer.grain
    if (l < g * 4) { let up = 0; for (const [a, b, c] of PROBE) if (layer.f(...[0, 1, 2].map(i => T[0].q[i] * a + T[1].q[i] * b + T[2].q[i] * c)) > 0) up++; if (!up) return; if (up === PROBE.length) return emit(T, SLOTS.indexOf(layer.m), h, tilt, hi) }
    if (l > g && deep < 12) { const i = E.indexOf(l), a = T[i], b = T[(i + 1) % 3], c = T[(i + 2) % 3], e = mid(a, b, .5); spread([a, e, c], layer, h, tilt, hi, deep + 1); return spread([e, b, c], layer, h, tilt, hi, deep + 1) }
    const P = cut(T, f); if (P.length > 2) emit(P, SLOTS.indexOf(layer.m), h, tilt, hi)
  }
  /** For what is long and thin (ridges, slats, barrels): the colours change along its length only. */
  const along = (P, l, h, tilt, hi) => {
    const v = unit(P.map((t, j) => sub(P[(j + 1) % P.length].q, t.q)).reduce((x, y) => (Math.hypot(...y) > Math.hypot(...x) ? y : x))), at = t => dot(t.q, v), T = P.map(at), a = Math.min(...T), z = Math.max(...T), c = mean(P.map(t => t.q)), m = dot(c, v), N = Math.max(1, Math.ceil((z - a) / .25))
    const f = Array.from({ length: N + 1 }, (_, j) => l.f(...c.map((x, w) => x + v[w] * (lerp(a, z, j / N) - m)))), put = (from, to) => { let S = P; if (from > a) S = cut(S, y => at(y) - from); if (to < z) S = cut(S, y => to - at(y)); if (S.length > 2) emit(S, SLOTS.indexOf(l.m), h, tilt, hi) }
    let from = f[0] > 0 ? a : null; for (let j = 0; j < N; j++) if (f[j] > 0 !== f[j + 1] > 0) { const t = lerp(a, z, (j + f[j] / (f[j] - f[j + 1])) / N); if (from === null) from = t; else { put(from, t); from = null } } if (from !== null) put(from, z)
  }
  k.tri = (a, b, c, n, ink, hi = 0) => {
    if (k.s !== main) return draw.call(k, a, b, c, n, ink, hi)
    if (!n) { n = cross(sub(b, a), sub(c, a)); if (Math.hypot(...n) < 1e-10) return }
    const N = Array.isArray(n[0]) ? n : [n, n, n], K = ink ? (Array.isArray(ink[0]) ? ink : [ink, ink, ink]) : N, T = [a, b, c].map((p, i) => ({ p, n: N[i], k: K[i], q: place(p) }))
    const size = Math.max(...[0, 1, 2].map(i => Math.hypot(...sub(T[i].q, T[(i + 1) % 3].q))))
    // a small one takes one colour as a whole
    if (size < .55) { const c0 = mean(T.map(t => t.q)), l = camo.findLast(l => l.f(...c0) > 0); if (l) k.s = SLOTS.indexOf(l.m); draw.call(k, a, b, c, N, K, hi); k.s = main; return }
    draw.call(k, a, b, c, N, K, hi); if (N[0][1] / Math.hypot(...N[0]) < -.7) return // nobody looks at it from below
    const thin = Math.hypot(...cross(sub(T[1].q, T[0].q), sub(T[2].q, T[0].q))) / size < .3
    camo.forEach((l, i) => (thin ? along : spread)(T, l, .004 * (i + 1), 0, hi))
    if (paste && !hi) {
      const F = cross(sub(T[1].q, T[0].q), sub(T[2].q, T[0].q)), A = Math.hypot(...F), y = T.map(t => t.q[1]), lo = Math.min(...y), up = Math.max(...y), e = .29
      const tilt = -.5 // grooves that look down a little: dark wherever light falls on the wall
      if (A > .2 && Math.abs(F[1]) / A < .72 && up - lo > .3) for (let i = Math.ceil(lo / e); i * e < up; i++) {
        const P = cut(cut(T, t => t.q[1] - i * e), t => i * e + .12 - t.q[1]); if (P.length < 3) continue
        const h = .004 * (camo.length + 1); emit(P, main, h, tilt, 0); camo.forEach((l, q) => along(P, l, h + .003 * (q + 1), tilt, 0))
      }
    }
    k.s = main
  }
  try { fn(k) } finally { delete k.tri }
}

// ================================================================ running gear
/** The way of a track seen from the side. Circles are [z, y, r]; r reaches to the middle of the links. rest: [z, y] where the upper run lies on something. sag: how deep it hangs. */
function way(rear, front, roadR, roadF, rest, sag) {
  const P = [], tan = (a, b) => { const dz = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dz, dy); return Math.atan2(dy, dz) + Math.acos(Math.max(-1, Math.min(1, (a[2] - b[2]) / d))) }
  const bow = (c, from, to) => { const n = Math.max(2, Math.ceil(Math.abs(from - to) / .13)); for (let i = 0; i <= n; i++) { const a = lerp(from, to, i / n); P.push([c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2], a]) } }
  // where the upper run leaves the rear wheel and lands on the front one
  const S = [...rest].sort((a, b) => a[0] - b[0]); let ar = PI / 2, af = PI / 2
  const edge = () => { const p = [rear[0] + Math.cos(ar) * rear[2], rear[1] + Math.sin(ar) * rear[2]], q = [front[0] + Math.cos(af) * front[2], front[1] + Math.sin(af) * front[2]]; return [p, ...S, q] }
  for (let i = 0; i < 6; i++) { const L = edge(), a = L[0], b = L[1], c = L[L.length - 2], d = L[L.length - 1]; ar = PI / 2 + Math.atan((b[1] - a[1]) / (b[0] - a[0]) - 4 * sag * (b[0] - a[0])); af = PI / 2 + Math.atan((d[1] - c[1]) / (d[0] - c[0]) + 4 * sag * (d[0] - c[0])) }
  const t1 = tan(roadR, rear), t2 = tan(front, roadF)
  bow(roadR, -PI / 2, t1 - (t1 > PI / 2 ? PI * 2 : 0)); let from = t1; while (from > ar + PI * 2) from -= PI * 2; while (from < ar) from += PI * 2; bow(rear, from, ar)
  const L = edge()
  for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], dz = b[0] - a[0], s = sag * dz * dz, n = Math.max(3, Math.ceil(dz / .25)); for (let j = i ? 1 : 0; j <= n; j++) { const u = j / n, slope = (b[1] - a[1]) / dz - 4 * s * (1 - 2 * u) / dz; P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 4 * s * u * (1 - u), PI / 2 + Math.atan(slope)]) } }
  let to = t2; while (to > af) to -= PI * 2; while (to < af - PI * 2) to += PI * 2; bow(front, af, to); bow(roadF, to, -PI / 2)
  // the same steps all along it
  const D = [0]; P.push([...P[0]]); for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  const all = D[D.length - 1], N = 720, G = []; let i = 0
  for (let q = 0; q < N; q++) { const d = q / N * all; while (i + 2 < D.length && D[i + 1] < d) i++; const a = P[i], b = P[i + 1], t = (d - D[i]) / ((D[i + 1] - D[i]) || 1); let x = b[2] - a[2]; while (x > PI) x -= PI * 2; while (x < -PI) x += PI * 2; G.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2] + x * t]) }
  return { length: all, at(u) { const q = ((u % 1) + 1) % 1 * N, a = G[Math.floor(q) % N], b = G[(Math.floor(q) + 1) % N], t = q % 1; let x = b[2] - a[2]; while (x > PI) x -= PI * 2; while (x < -PI) x += PI * 2; return [lerp(a[1], b[1], t), lerp(a[0], b[0], t), a[2] + x * t] } }
}
/**
 * A whole running gear, both sides. Everything is measured from the plans: z along the hull, y above the ground.
 *   half: from the middle of the vehicle to the middle of a track, w: how wide a track is, pitch: from pin to pin, in: from a wheel to the middle of a link, link(k, w, pitch): one link, its outer face at +Y (or a list of links that take turns)
 *   road: rows of road wheels [{ at: [z...], y, r, look(k, r) }...]; sprocket, idler: { at: [z, y], r, look }; rollers: { at: [[z, y]...], r, look }
 *   A look is a wheel around the X axis, its outer face at +X, x = 0 in the middle of the track. rest: z of the road wheels that carry the upper run, when there are no rollers. sag: about .03 for a slack track, .01 for a tight one.
 *   still(k): what does not turn (bogies, arms), drawn for the left side with x = 0 in the middle of the track.
 * Wheels and links turn as it drives. Returns { links: how many links a side has, out: half the width over the tracks, half, w, top: how high the upper run lies }.
 */
export function gear(rig, { half, w, pitch, in: t = .06, link, road, sprocket, idler, rollers, rest, sag = .03, still, node }) {
  const g = rig.node(node ?? null), all = road.flatMap(r => r.at.map(z => [z, r.y, r.r + t])).sort((a, b) => a[0] - b[0]), ends = [sprocket, idler].sort((a, b) => a.at[0] - b.at[0]), c = e => [...e.at, e.r + t]
  const lie = rollers ? rollers.at.map(([z, y]) => [z, y + rollers.r + t]) : (rest ?? []).map(z => { const q = all.reduce((a, b) => (Math.abs(b[0] - z) < Math.abs(a[0] - z) ? b : a)); return [q[0], q[1] + q[2]] })
  const p = way(c(ends[0]), c(ends[1]), all[0], all[all.length - 1], lie, sag), kinds = [link].flat(), n = Math.round(p.length / pitch / kinds.length) * kinds.length, step = p.length / n, sets = []
  let no = 60
  const turning = (s, l, r, look) => { if (!l.length || !look) return; const id = no += 12; sets.push([s, rig.chain('drive', g, l.length, k => { k.piece = id; k.at(0, 0, 0, () => look(k, r), [0, 0, 0], [s, 1, 1]) }, (i, _, d) => [s * half, l[i][1], l[i][0], d / r]), 1]) }
  for (const s of [1, -1]) {
    no = 60; kinds.forEach((one, q) => sets.push([s, rig.chain('drive', g, n / kinds.length, k => { k.piece = 50; k.one(() => k.at(0, 0, 0, () => one(k, w, step), [0, 0, 0], [s, 1, 1])) }, (i, _, d) => { const [y, z, a] = p.at((i * kinds.length + q + d) / n); return [s * half, y, z, PI / 2 - a] }), 1 / step]))
    for (const r of road) turning(s, r.at.map(z => [z, r.y]), r.r, r.look)
    turning(s, [sprocket.at], sprocket.r, sprocket.look); turning(s, [idler.at], idler.r, idler.look); if (rollers) turning(s, rollers.at, rollers.r, rollers.look)
  }
  if (still) rig.add('drive', g, k => { k.piece = 150; k.mirror(() => k.at(half, 0, 0, () => still(k))) })
  rig.tick.push(o => { for (const [s, x, f] of sets) x.set(((o.roll ?? 0) - s * (o.turned ?? 0) * half) * f) })
  return { links: n, out: half + w / 2, half, w, top: p.at(.5)[0], way: p }
}

// ---------------------------------------------------------------- wheels: around the X axis, the outer face at +X
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o })
/** Bolts in a circle on the face of a wheel. */
export const studs = (k, n, R, x, r = .045, m = 'main', from = 0) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r * 1.1, 0], [0, r * 1.1]], { n: 4, m })), from))
/** A flat dish with a rubber tyre: Tiger I (open: a dark hole in the hub), Panther (rim: 16 bolts), half-tracks. x: where it sits, th: how thick, partner: the x of its twin on the same axle (only where you can see it). */
export function dish(k, r, { x = 0, th = .15, tyre = .13, deep = .05, bolts = 6, rim = 0, cap = .3, partner, open = false, m = 'main' } = {}) {
  const h = th / 2, q = r - tyre
  k.at(x, 0, 0, () => {
    lx(k, [[q, -h], [r, -h], [r - .015, h], [q, h]], { m: 'rubber' })
    lx(k, [[q, h + .012], [q - .05, h + .012], [q - .1, h - deep], [r * cap, h + .03]], { m, hi: [0] })
    if (open) { lx(k, [[r * cap, h], [r * cap, h + .05], [r * cap * .55, h + .06], [r * cap * .5, h - .02]], { m, n: 12, hi: [0] }); lx(k, [[r * cap * .52, h - .01], [0, h - .01]], { m: 'ink', n: 10 }) } else lx(k, [[r * cap, h], [r * cap, h + .08], [r * cap * .58, h + .1], [0, h + .02]], { m, n: 10, hi: [1] })
    lx(k, [[0, -h - .005], [q + .02, -h - .005]], { m: 'frame', n: 12 })
    if (bolts) studs(k, bolts, r * cap * .8, h + (open ? .05 : .08), .038)
    if (rim) studs(k, rim, q - .05, h, .028)
  })
  if (partner !== undefined) { lx(k, [[r * .3, partner], [r * .26, x]], { m: 'frame', n: 6 }); k.at(partner, 0, 0, () => { lx(k, [[q, -h], [r, -h], [r, h], [q, h]], { m: 'rubber', n: 12 }); lx(k, [[0, -h - .005], [q, -h - .005]], { m, n: 10 }) }) }
}
/** The all-steel wheel with rubber inside: late Tiger I, Tiger II, last Panthers. A smooth steel tyre, a dark groove, a disc with bolts and a round hub cap. */
export function steelDish(k, r, { x = 0, th = .2, partner, bolts = 12, m = 'main' } = {}) {
  const h = th / 2
  k.at(x, 0, 0, () => {
    lx(k, [[r * .9, -h], [r, -h], [r, h - .03], [r - .03, h], [r * .88, h]], { m, hi: [2] }); lx(k, [[r * .88, h - .01], [r * .81, h - .05]], { m: 'rubber' })
    lx(k, [[r * .82, h - .03], [r * .48, h - .06], [r * .44, h + .02], [r * .3, h + .03]], { m, n: 14, hi: [1] })
    lx(k, [[r * .27, h + .02], [r * .27, h + .1], [r * .2, h + .15], [0, h + .16]], { m, n: 10, hi: [1] }); lx(k, [[0, -h], [r * .9, -h]], { m: 'frame', n: 10 })
    if (bolts) studs(k, bolts, r * .63, h - .045, .034)
  })
  if (partner !== undefined) { lx(k, [[r * .3, partner], [r * .26, x]], { m: 'frame', n: 6 }); k.at(partner, 0, 0, () => { lx(k, [[0, -h], [r, -h], [r, h], [r * .8, h]], { m, n: 12 }) }) }
}
/** A small double wheel with a tyre: Panzer III (holes 6), Panzer IV (holes 0, cap .5) and return rollers. gap: between its two halves. */
export function twin(k, r, { w = .42, gap = .1, tyre = .1, holes = 0, cap = .34, m = 'main', bolts = 0 } = {}) {
  const a = (w - gap) / 2, q = r - tyre
  for (const [x0, x1] of [[-w / 2, -w / 2 + a], [w / 2 - a, w / 2]]) lx(k, [[q * .6, x0], [r - .02, x0], [r, x0 + .02], [r, x1 - .02], [r - .02, x1], [q, x1]], { m: 'rubber', n: 16 })
  const h = w / 2
  lx(k, [[q, h - .005], [q * .92, h + .01], [q * .84, h - .05], [q * (cap + .12), h - .03], [q * cap, h + .05], [q * cap * .8, h + .08], [0, h + .08]], { m, n: 16, hi: [0, 4] }); lx(k, [[0, -h], [q, -h]], { m: 'frame', n: 12 })
  if (holes) k.one(() => ring(holes, t => k.at(h - .035, Math.cos(t) * q * .66, Math.sin(t) * q * .66, () => lx(k, [[q * .13, .012], [0, .012]], { m: 'ink', n: 8 }))))
  if (bolts) studs(k, bolts, q * cap * .62, h + .07, .028)
}
/** The big Christie wheel of a T-34. kind: 'disc' (pressed, ribs and holes) or 'spider' (cast spokes, 1942-43). tyre 0: the steel-rimmed one. Two halves with a gap for the guide horns. */
export function christie(k, r, { w = .72, gap = .16, kind = 'disc', tyre = .11, m = 'main' } = {}) {
  const h = w / 2, a = (w - gap) / 2, q = r - (tyre || .08), t = tyre ? 'rubber' : 'metal'
  for (const [x0, x1] of [[-h, -h + a], [h - a, h]]) lx(k, [[q * .9, x0], [r - .02, x0], [r, x0 + .02], [r, x1 - .02], [r - .02, x1], [q, x1]], { m: t, n: 20 })
  lx(k, [[0, -h + .05], [q, -h + .05]], { m: 'frame', n: 16 })
  if (kind === 'disc') {
    lx(k, [[q, h - .01], [q - .05, h + .01], [q - .1, h - .07], [r * .42, h - .1], [r * .34, h - .02], [r * .26, h + .06], [r * .2, h + .08], [0, h + .08]], { m, n: 20, hi: [0, 5] })
    k.one(() => ring(6, b => { k.at(h - .09, 0, 0, () => k.at(0, r * .59, 0, () => brick(k, .07, r * .34, .1, { m, b: .02 })), [b, 0, 0]) }))
    k.one(() => { ring(6, b => k.at(h - .075, Math.cos(b) * r * .62, Math.sin(b) * r * .62, () => lx(k, [[r * .1, .012], [0, .012]], { m: 'ink', n: 8 })), PI / 6); ring(12, b => k.at(h - .07, Math.cos(b) * r * .77, Math.sin(b) * r * .77, () => lx(k, [[r * .045, .012], [0, .012]], { m: 'ink', n: 6 })), PI / 12) })
  } else {
    lx(k, [[q * .84, h - .12], [q, h - .12], [q, h], [q * .84, h], [q * .84, h - .12]], { m, n: 20, hi: [2] }); lx(k, [[q * .84, h - .2], [0, h - .2]], { m: 'ink', n: 16 })
    k.one(() => ring(12, b => k.at(h - .09, 0, 0, () => k.at(0, r * .55, 0, () => brick(k, .12, r * .5, r * .11, { m, b: .025 })), [b, 0, 0]))); lx(k, [[r * .34, h - .2], [r * .34, h - .02], [r * .26, h + .06], [r * .2, h + .08], [0, h + .08]], { m, n: 14, hi: [1] })
  }
  studs(k, 6, r * .23, h + .06, .03)
}
/** A wheel with spokes and, if you like, teeth: every sprocket and idler. x: [from, to] of its rim; spokes; hub: its radius; back: a dark disc behind the spokes; teeth, rows: the x of each toothed ring; broad: how much of the pitch a tooth takes at its foot; arm: how wide a spoke is; pair: two bars for each spoke, this far to both sides. */
export function spoked(k, r, { x = [-.1, .1], rim = .12, spokes = 6, hub = .3, arm = .16, pair = 0, back = true, teeth = 0, tooth = .11, broad = .62, rows, bolts = 6, dome = .1, m = 'main', tm = 'metal', n = 16 } = {}) {
  const [a, b] = x, q = r - rim, H = r * hub
  lx(k, [[q, a], [r, a], [r, b - .02], [r - .02, b], [q, b], [q, a]], { m, n, hi: [2] })
  if (back) lx(k, [[q, b - .1], [0, b - .1]], { m: 'ink', n: 14 }); lx(k, [[0, a + .01], [q, a + .01]], { m: 'frame', n: 14 })
  if (spokes) k.one(() => ring(spokes, t => k.at(b - .07, 0, 0, () => { for (const z of pair ? [-pair, pair] : [0]) k.at(0, (H + q) / 2, z, () => brick(k, .1, q - H + .06, arm, { m, b: .025 })) }, [t, 0, 0])))
  lx(k, [[H, b - .1], [H, b], [H * .86, b + .03], [H * .6, b + .03], [H * .5, b + dome], [0, b + dome]], { m, n: 12, hi: [1] }); if (bolts) studs(k, bolts, H * .74, b + .02, Math.min(.045, H * .16))
  if (teeth) for (const c of [Math.max(...(rows ?? [(a + b) / 2]))]) k.one(() => ring(teeth, t => k.at(c, Math.cos(t) * r, Math.sin(t) * r, () => k.loft([{ y: -.02, p: rect(.09, PI * 2 * r / teeth * broad) }, { y: tooth, p: rect(.07, PI * 2 * r / teeth * broad * .42) }], { m: tm, low: false, top: false }), [t, 0, 0])))
  if (rows && rows.length > 1) for (const c of rows) if (c < a || c > b) lx(k, [[r - .02, c - .04], [r, c - .04], [r, c + .04], [q, c + .04]], { m, n: 12 })
}

// ---------------------------------------------------------------- links: y = 0 is the middle, +Y the side on the ground, -Y the side of the wheels
const bar = (k, w, l, y0, y1, x, z, m, t = .8) => k.loft([{ y: y0, p: rect(w, l).map(([a, b]) => [a + x, b + z]) }, { y: y1, p: rect(w * (t + (1 - t) * .6), l * t).map(([a, b]) => [a + x, b + z]) }], { m, low: false })
const horn = (k, x, w, l, h, m = 'frame') => { begin(k, m); const a = w / 2, b = l / 2, y = -.03, c = w * .25; for (const s of [1, -1]) { k.quad(...(s > 0 ? [[x - a, y, b], [x - c, -h, 0], [x + c, -h, 0], [x + a, y, b]] : [[x + a, y, -b], [x + c, -h, 0], [x - c, -h, 0], [x - a, y, -b]])); k.tri(...(s > 0 ? [[x + a, y, b], [x + c, -h, 0], [x + a, y, -b]] : [[x - a, y, -b], [x - c, -h, 0], [x - a, y, b]])) } }
const flat = (k, x, z, w, l, y, m = 'ink', t = 1) => { begin(k, m); k.quad([x - w / 2, y, z + l / 2], [x + w / 2, y, z + l / 2], [x + w * t / 2, y, z - l / 2], [x - w * t / 2, y, z - l / 2], [0, 1, 0]) }
/** A low ridge along X with two slopes and its ends: 6 triangles. */
const ridge = (k, w, l, h, m) => { begin(k, m); const a = w / 2, b = l / 2, c = a * .94; k.quad([-a, 0, b], [a, 0, b], [c, h, 0], [-c, h, 0]); k.quad([a, 0, -b], [-a, 0, -b], [-c, h, 0], [c, h, 0]); k.tri([a, 0, b], [a, 0, -b], [c, h, 0]); k.tri([-a, 0, -b], [-a, 0, b], [-c, h, 0]) }
/** The plate of a link: its two faces and its ends; the next link hides the rest. */
const plate = (k, w, l, y0, y1, m = 'frame') => { begin(k, m); const a = w / 2, b = l / 2; k.quad([-a, y1, b], [a, y1, b], [a, y1, -b], [-a, y1, -b]); k.quad([-a, y0, -b], [a, y0, -b], [a, y0, b], [-a, y0, b]); k.quad([a, y0, -b], [a, y1, -b], [a, y1, b], [a, y0, b]); k.quad([-a, y0, b], [-a, y1, b], [-a, y1, -b], [-a, y0, -b]) }
/** A cast steel link: Panzer III and IV (guides 1), Tiger I and Panther (guides 2). A worn bar across it, dark pockets behind it, pins that stand out at the ends. */
export const castLink = ({ guides = 2, pockets = 3, high = .1, thick = .05, teeth = 1 } = {}) => (k, w, p) => {
  plate(k, w * .97, p * .92, -thick, thick * .5)
  bar(k, w, p * .36, 0, high, 0, p * .14, 'metal', .72)
  for (let i = 0; i < pockets; i++) flat(k, (i - (pockets - 1) / 2) * w * .94 / pockets, -p * .24, w * .6 / pockets, p * .34, thick * .5 + .004, 'ink', .6)
  if (guides === 1) horn(k, 0, .15, p * .6, .24); else for (const x of [-.2, .2]) horn(k, x * w, .1, p * .6, .2)
  if (teeth) { begin(k, 'metal'); const x = w / 2 + .05, a = -p * .36, b = p * .16, y = high * .8, u = w / 2 - .06; k.quad([x, -.03, b], [x, -.03, a], [x, y, a], [x, y, b]); k.quad([u, y, b], [x, y, b], [x, y, a], [u, y, a]); k.quad([u, -.03, b], [x, -.03, b], [x, y, b], [u, y, b]); k.quad([x, -.03, a], [u, -.03, a], [u, y, a], [x, y, a]) }
}
/** The two links of a Tiger II, in turn: a shoe with two bars and horns, and a narrow connector that does not touch the ground. */
export const royalLinks = [(k, w, p) => {
  plate(k, w * .97, p * .92, -.06, .02)
  for (const z of [-.32, .32]) bar(k, w, p * .26, 0, .13, 0, p * z, 'metal', .7)
  for (let i = 0; i < 5; i++) flat(k, (i - 2) * w * .19, 0, w * .1, p * .3, .026)
  for (const x of [-.2, .2]) horn(k, x * w, .12, p * .7, .24)
}, (k, w, p) => {
  plate(k, w * .9, p, -.05, .03)
  for (let i = 0; i < 4; i++) flat(k, (i - 1.5) * w * .2, 0, w * .09, p * .34, .034)
}]
/** The Sherman's narrow track (VVSS, 16.5 inch): a block between two rows of end connectors, whose horns run along both edges. face: 'chevron' (rubber, T48), 'flat' (rubber, T51) or 'steel' (steel chevron, T54E1). duck: wide grousers on the outer edge. */
export const blockLink = ({ face = 'chevron', duck = false } = {}) => (k, w, p) => {
  const steel = face === 'steel', b = w * .8, m = steel ? 'metal' : 'rubber'
  plate(k, b, p * .84, -.05, .045, steel ? 'frame' : 'rubber')
  if (face !== 'flat') for (const s of [1, -1]) k.at(s * b * .24, .045, 0, () => ridge(k, b * .53, p * .34, .06, m), [0, s * .42, 0])
  for (const s of [1, -1]) k.at(s * w * .45, 0, p / 2, () => { bar(k, w * .13, p * .74, -.05, .05, 0, 0, 'metal', .9); horn(k, -s * .01, .08, p * .56, .21, 'metal') })
  if (duck) k.at(w * .6, 0, p / 2, () => bar(k, w * .24, p * .7, -.03, .06, 0, 0, 'metal', .8))
}
/** The Sherman's wide track (HVSS, 23 inch): two half blocks, a row of guides down the middle and connectors at the edges. */
export const wideLink = (k, w, p) => {
  for (const s of [1, -1]) { k.loft([{ y: -.05, p: rect(w * .42, p * .84).map(([x, z]) => [x + s * w * .25, z]) }, { y: .045, p: rect(w * .42, p * .8).map(([x, z]) => [x + s * w * .25, z]) }], { m: 'rubber' }); k.at(s * w * .24, .045, 0, () => ridge(k, w * .42, p * .32, .06, 'rubber'), [0, s * .3, 0]); bar(k, w * .06, p * .7, -.05, .05, s * w * .49, p / 2, 'metal', .9) }
  bar(k, w * .1, p * .8, -.05, .04, 0, p / 2, 'metal', .9); k.at(0, 0, p / 2, () => horn(k, 0, .11, p * .7, .26, 'metal'))
}
/** The two plates of a T-34, in turn: both with a waffle pattern, the first with the horn that the drive wheel takes. */
export const waffleLinks = [true, false].map(horned => (k, w, p) => {
  plate(k, w, p * .94, -.04, .03)
  for (const z of [-.36, .36]) bar(k, w * .92, p * .14, .02, .08, 0, p * z, 'metal', .8)
  for (const x of [-.4, 0, .4]) bar(k, w * .09, p * .62, .02, .075, x * w, 0, 'metal', .8)
  if (horned) horn(k, 0, .15, p * .8, .32)
})

// ---------------------------------------------------------------- whole running gears, measured. Each takes { rig, z: moves it along the hull, node } and what is said below; see gear() for what comes back.
const shift = (l, z) => l.map(a => a + z)
/** Tiger I: eight axles. steel: the overlapping steel wheels of 1944, else rows of rubber-tyred dishes. The outer dishes sit on the first axle and every other one, the outer steel wheels on the second one and every other one. */
export const tigerGear = (rig, { steel = false, z = 0 } = {}) => {
  const odd = shift([3.33, 1.56, -.18, -1.95], z), even = shift([2.43, .68, -1.07, -2.83], z), y = .84, r = .68
  // the idler: a closed dish with eight thin ribs and a round cap; .70 m wide, on the last ones .60 m
  const back = steel ? .51 : .595, idler = k => {
    lx(k, [[back - .07, .06], [back, .06], [back, .3], [back - .02, .32], [back - .07, .32], [back - .09, .2], [back * .42, .22]], { m: 'main', n: 18, hi: [2] }); lx(k, [[0, .07], [back - .05, .07]], { m: 'frame', n: 14 })
    k.one(() => ring(8, t => k.at(.24, 0, 0, () => k.at(0, back * .64, 0, () => brick(k, .09, back * .44, .04)), [t, 0, 0]))); lx(k, [[back * .44, .2], [back * .44, .36], [back * .36, .4], [back * .2, .46], [0, .48]], { m: 'main', n: 14, hi: [1] }); studs(k, 6, back * .39, .37, .032)
  }
  return gear(rig, {
    half: 2.41, w: 1.23, pitch: .221, in: .055, link: castLink({ guides: 2 }), rest: shift([-2.83, -1.95, -1.07, -.18, .68, 1.56, 2.43], z), sag: .035,
    road: steel ? [{ at: even, y, r, look: k => steelDish(k, r, { x: .3 }) }, { at: odd, y, r, look: k => steelDish(k, r, { x: .1, bolts: 0 }) }]
      : [{ at: odd, y, r, look: k => dish(k, r, { x: .47, tyre: .1, cap: .33, open: true }) }, { at: even, y, r, look: k => dish(k, r, { x: .22, tyre: .1, cap: .33, open: true }) }],
    sprocket: { at: [4.47 + z, 1.27], r: .66, look: k => { spoked(k, .66, { x: [.28, .46], rows: [-.36, .38], teeth: 20, spokes: 10, arm: .1, hub: .46, rim: .13, bolts: 5, tooth: .09, dome: .05 }); studs(k, 20, .595, .455, .022); lx(k, [[.06, .5], [0, .56]], { m: 'main', n: 6 }) } },
    idler: { at: [-3.94 + z, 1.03], r: back, look: idler },
  })
}
/** Tiger II and Jagdtiger (longer by one axle: give its own rows): nine axles with overlapping steel wheels. */
export const royalGear = (rig, { z = 0, near = [3.94, 2.11, .28, -1.52, -3.33], far = [3.02, 1.2, -.62, -2.41], idler = -4.68 } = {}) => {
  const y = .9, r = .68, a = shift(near, z), b = shift(far, z)
  return gear(rig, {
    half: 2.48, w: 1.36, pitch: .258, in: .07, link: royalLinks, rest: [...a, ...b].sort((p, q) => p - q).slice(0, -1), sag: .03,
    road: [{ at: a, y, r, look: k => steelDish(k, r, { x: .3 }) }, { at: b, y, r, look: k => steelDish(k, r, { x: .08, bolts: 0 }) }],
    sprocket: { at: [5.13 + z, 1.58], r: .72, look: k => { spoked(k, .72, { x: [.26, .46], rows: [-.4, .36], teeth: 9, broad: .42, spokes: 5, arm: .24, hub: .42, rim: .14, tooth: .12, bolts: 10, dome: .05 }); studs(k, 20, .65, .455, .022); lx(k, [[.07, .5], [0, .57]], { m: 'main', n: 6 }) } },
    idler: { at: [idler + z, 1.18], r: .56, look: k => spoked(k, .56, { x: [.12, .42], spokes: 6, arm: .055, pair: .07, hub: .38, rim: .1, bolts: 0, dome: .1 }) },
  })
}
/** Panther, Jagdpanther: eight axles, large dishes with a ring of bolts; the outer ones on axles 2, 4, 6, 8. rim: 16 bolts early, 24 later. steel: the last ones with steel wheels. */
export const pantherGear = (rig, { z = 0, rim = 16, steel = false } = {}) => {
  const r = .73, y = .9, a = Array.from({ length: 8 }, (_, i) => 3.33 - i * .952 + z), near = a.filter((_, i) => i % 2), far = a.filter((_, i) => i % 2 === 0), look = (x, p) => k => (steel ? steelDish(k, r, { x, partner: p }) : dish(k, r, { x, partner: p, tyre: .1, bolts: 8, rim, cap: .27, deep: .07 }))
  return gear(rig, {
    half: 2.22, w: 1.12, pitch: .255, in: .055, link: castLink({ guides: 2, pockets: 6 }), rest: a.slice(1), sag: .03,
    road: [{ at: near, y, r, look: look(.36) }, { at: far, y, r, look: look(.14) }],
    sprocket: { at: [4.62 + z, 1.4], r: .66, look: k => { spoked(k, .66, { x: [.26, .42], rows: [-.34, .34], teeth: 17, broad: .5, spokes: 6, arm: .17, hub: .48, rim: .14, bolts: 0, dome: .1 }); studs(k, 18, .59, .415, .024); studs(k, 6, .385, .37, .034) } },
    idler: { at: [-4.28 + z, 1.12], r: .5, look: k => spoked(k, .5, { x: [.06, .3], spokes: 7, arm: .11, hub: .34, rim: .1, bolts: 0 }) },
  })
}
/** Panzer III, StuG III and what was built on them: six wheels, three rollers. early: the sprocket and idler of Ausf. E to G are alike but for the rings. rubber: false for all-steel rollers (1943 on). */
export const panzer3Gear = (rig, { z = 0, w = .68, rubber = true } = {}) => {
  const at = Array.from({ length: 6 }, (_, i) => 2.25 - i * .972 + z), r = .442, y = .58
  return gear(rig, {
    half: 2.12, w, pitch: .204, in: .05, link: castLink({ guides: 1, pockets: 3 }), sag: .02, road: [{ at, y, r, look: k => twin(k, r, { w: .44, holes: 8, cap: .3, bolts: 5 }) }],
    sprocket: { at: [3.72 + z, 1.22], r: .58, look: k => spoked(k, .58, { x: [.14, .26], rows: [-.18, .2], teeth: 21, spokes: 8, arm: .16, hub: .5, rim: .13, bolts: 8, dome: .08, tooth: .08 }) },
    idler: { at: [-3.72 + z, 1.12], r: .52, look: k => spoked(k, .52, { x: [-.16, .2], spokes: 8, arm: .07, hub: .3, rim: .09, bolts: 0, dome: .12, back: true }) },
    rollers: { at: [[2.2 + z, 1.5], [.1 + z, 1.46], [-2.1 + z, 1.42]], r: .26, look: k => (rubber ? twin(k, .26, { w: .36, tyre: .07, cap: .5 }) : spoked(k, .26, { x: [-.16, .16], spokes: 6, arm: .06, hub: .4, bolts: 0, rim: .06 })) },
    still: k => { k.one(() => at.forEach(q => k.at(-.34, y, q, () => k.rod(.09, .4, { axis: 'x', m: 'frame', n: 8 })))); for (const q of [at[0], at[5]]) k.at(-.36, y + .5, q + (q > z ? -.36 : .36), () => k.rod(.1, .5, { axis: 'y', m: 'main', n: 8 }), [q > z ? .5 : -.5, 0, 0]) },
  })
}
/** T-34, SU-85, SU-122, SU-100: five big wheels, the smooth idler in front, the drive wheel at the back. w: .85 (500 mm) or .94 (550 mm). wheels: a list of five 'disc', 'spider' or 'steel'. */
export const t34Gear = (rig, { z = 0, w = .85, wheels = ['disc', 'disc', 'disc', 'disc', 'disc'] } = {}) => {
  const at = [2.95, 1.4, -.33, -1.88, -3.43].map(q => q + z), r = .706, y = .83, kinds = [...new Set(wheels)]
  return gear(rig, {
    half: 2.08, w, pitch: .2925, in: .045, link: waffleLinks, rest: at, sag: .02, road: kinds.map(q => ({ at: at.filter((_, i) => wheels[i] === q), y, r, look: k => christie(k, r, { kind: q === 'spider' || q === 'steel' ? 'spider' : 'disc', tyre: q === 'steel' ? 0 : .11 }) })),
    sprocket: { at: [-4.6 + z, 1.12], r: .53, look: k => { spoked(k, .53, { x: [.16, .3], rim: .1, spokes: 6, arm: .16, hub: .4, bolts: 6, dome: .08, rows: [-.24, .24] }); k.one(() => ring(6, t => k.at(-.2, Math.cos(t) * .44, Math.sin(t) * .44, () => k.rod(.08, .4, { axis: 'x', m: 'metal', n: 6 })))) } },
    idler: { at: [4.3 + z, 1.14], r: .42, look: k => spoked(k, .42, { x: [.08, .32], rim: .08, spokes: 8, arm: .07, hub: .42, bolts: 6, dome: .06, rows: [-.2, .2] }) },
  })
}
/** The Sherman's bogie with its upright spring, seen from the outside (VVSS): the bracket with its ribs, two arms with sliding shoes, and the arm of the return roller behind it. early: the roller sits on top of the bracket (M3 and first M4). Drawn with the axle height at y = 0. */
export function springBogie(k, { early = false } = {}) {
  const s = (x, fn) => k.at(x, 0, 0, fn)
  // the arms go out to both wheels, on the outer and the inner side
  k.one(() => { for (const x of [.3, -.3]) for (const d of [1, -1]) s(x, () => { prism(k, [[d * .1, .3], [d * .1, .08], [d * .6, -.09], [d * .78, -.11], [d * .86, 0], [d * .78, .11], [d * .6, .12]], { m: 'main', w: .1, b: .025 }) }) })
  for (const d of [1, -1]) k.at(0, .27, d * .4, () => brick(k, .62, .13, .36, { m: 'main', b: .03 }), [d * .26, 0, 0])
  for (const x of [.3, -.3]) k.one(() => { for (const d of [1, -1]) k.at(x > 0 ? x + .02 : x - .12, 0, d * .743, () => lx(k, [[.09, 0], [.09, .06], [.06, .1], [0, .1]], { m: 'main', n: 8 })) })
  prism(k, [[-.42, .94], [.42, .94], [.42, .64], [.3, .56], [.2, .06], [-.2, .06], [-.3, .56], [-.42, .64]], { w: .74, b: .03 })
  k.one(() => { for (const z of [-.24, 0, .24]) k.at(.38, .5, z * .9, () => brick(k, .1, .78, .1, { m: 'main', b: .025 }), [z * -.42, 0, 0]) })
  k.at(.36, .1, 0, () => brick(k, .12, .16, .4, { m: 'main', b: .03 }))
  if (early) { for (const x of [.24, -.24]) k.at(x, 1.02, 0, () => brick(k, .08, .22, .3, { m: 'main', b: .02 })) } else {
    k.at(0, .93, 0, () => prism(k, [[-.36, 0], [.36, 0], [.24, .16], [-.12, .18]], { w: .3, b: .02 }))
    for (const x of [.22, -.22]) s(x, () => prism(k, [[-.36, .96], [-.4, .7], [-.72, .9], [-.8, 1.0], [-.72, 1.04]], { w: .08, b: .02 }))
  }
}
/** M4 Sherman, M3, M7, M10, M36 with upright springs (VVSS): three bogies of two wheels, the sprocket with 13 teeth in front. link: blockLink({ face }). long: the M4A4's longer spacing. spokes: open wheels, else pressed ones. */
export const shermanGear = (rig, { z = 0, early = false, face = 'chevron', spokes = false, duck = false, long = 0 } = {}) => {
  const c = [2.71 + long, .285, -2.15 - long].map(q => q + z), at = c.flatMap(q => [q + .725, q - .725]), r = .432, y = .59
  return gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link: blockLink({ face, duck }), sag: .014,
    road: [{ at, y, r, look: k => { lx(k, [[r - .1, -.19], [r - .01, -.19], [r, .16], [r - .03, .19], [r - .1, .19]], { m: 'rubber', n: 17 }); spokes ? spoked(k, r - .09, { x: [-.17, .17], rim: .06, spokes: 5, arm: .1, hub: .3, bolts: 0, dome: .03 }) : (lx(k, [[r - .1, .18], [r - .14, .18], [r * .62, .08], [r * .34, .05], [r * .28, .13], [0, .14]], { m: 'main', n: 16, hi: [0] }), k.one(() => ring(5, t => k.at(.1, 0, 0, () => k.at(0, r * .5, 0, () => brick(k, .05, r * .4, .06, { m: 'main', b: .015 })), [t, 0, 0]))), lx(k, [[0, -.18], [r - .1, -.18]], { m: 'main', n: 12 })) } }],
    sprocket: { at: [4.27 + long + z, 1.34], r: .5, look: k => { for (const x of [.26, -.26]) k.at(x, 0, 0, () => { lx(k, [[.0, -.035], [.44, -.035], [.44, .035], [.2, .035]], { m: 'main', n: 18 }); k.one(() => ring(13, t => k.at(0, Math.cos(t) * .42, Math.sin(t) * .42, () => k.loft([{ y: -.03, p: rect(.07, .21) }, { y: .14, p: rect(.06, .08) }], { m: 'main', low: false }), [t, 0, 0]))) }); lx(k, [[.3, -.3], [.3, .3], [.26, .36], [.12, .37], [.1, .32], [0, .32]], { m: 'main', n: 14, hi: [1] }); studs(k, 9, .2, .36, .035) } },
    idler: { at: [-4.13 - long + z, 1.3], r: .47, look: k => spoked(k, .47, { x: [-.16, .16], rim: .08, spokes: 6, arm: .08, hub: .34, bolts: 0, dome: .1, back: !spokes }) },
    rollers: { at: c.map(q => [q - (early ? 0 : .76), 1.56]), r: .18, look: k => { lx(k, [[0, -.18], [.18, -.18], [.18, .18], [.13, .18], [.11, .12], [.06, .12], [.05, .2], [0, .2]], { m: 'main', n: 12, hi: [1] }) } },
    still: k => { for (const q of c) k.at(0, y, q, () => springBogie(k, { early })); k.at(-.36, 1.3, -4.13 - long + z, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => brick(k, .2, .5, .7, { m: 'main', b: .05 })) }) },
  })
}
/** M4A3E8 and other late Shermans with level springs (HVSS): three bogies of two double wheels, the wide track, five rollers. */
export const wideShermanGear = (rig, { z = 0, long = 0 } = {}) => {
  const c = [2.71 + long, .285, -2.15 - long].map(q => q + z), at = c.flatMap(q => [q + .74, q - .74]), r = .435, y = .6, w = 1.0
  const tyred = (k, x) => k.at(x, 0, 0, () => { lx(k, [[r - .11, -.12], [r - .02, -.12], [r, -.1], [r, .1], [r - .02, .12], [r - .11, .12]], { m: 'rubber', n: 18 }); lx(k, [[r - .11, .11], [r - .14, .11], [r * .6, .04], [r * .46, .02], [r * .4, .06], [r * .2, .07], [0, .12]], { m: 'main', n: 16, hi: [0] }); lx(k, [[0, -.11], [r - .1, -.11]], { m: 'frame', n: 12 }) })
  return gear(rig, {
    half: 1.92, w, pitch: .259, in: .055, link: wideLink, sag: .012, road: [{ at, y, r, look: k => { tyred(k, .27); tyred(k, -.27); studs(k, 8, r * .52, .31, .034) } }],
    sprocket: { at: [4.27 + long + z, 1.34], r: .5, look: k => { spoked(k, .46, { x: [.3, .38], rows: [-.34, .34], rim: .2, spokes: 0, back: false, hub: .56, bolts: 9, teeth: 13, tooth: .14, tm: 'main', dome: .06 }); lx(k, [[.26, -.3], [.26, .32]], { m: 'main', n: 12 }) } },
    idler: { at: [-4.13 - long + z, 1.28], r: .47, look: k => { for (const x of [.24, -.24]) k.at(x, 0, 0, () => twin(k, .47, { w: .22, gap: .01, tyre: .06, cap: .4, bolts: 8 })) } },
    rollers: { at: [2.9, 1.6, .28, -1.1, -2.5].map((q, i) => [q * (1 + long * .2) + z, i % 2 ? 1.58 : 1.6]), r: .17, look: k => { lx(k, [[0, -.16], [.17, -.16], [.17, .16], [.12, .16], [.1, .1], [.06, .1], [.05, .18], [0, .18]], { m: 'main', n: 12, hi: [1] }) } },
    still: k => { for (const q of c) k.at(0, y, q, () => {
      // the spring lies between two arms, the damper above it
      for (const d of [1, -1]) prism(k, [[d * .7, -.1], [d * .8, .04], [d * .5, .22], [d * .42, .58], [d * .3, .6], [d * .26, .16], [d * .16, -.1]], { w: .22, b: .03 })
      k.at(0, .36, -.3, () => k.lathe([[0, 0], [.15, 0], [.15, .12], [.12, .14], [.15, .2], [.12, .26], [.15, .32], [.12, .38], [.15, .46], [.15, .6], [0, .6]], { axis: 'z', m: 'main', n: 10 })); k.at(.1, .62, -.4, () => k.rod(.075, .8, { m: 'main', n: 8 })); k.at(0, .02, 0, () => brick(k, .5, .34, .4, { m: 'main', b: .05 })); k.at(-.42, .3, 0, () => brick(k, .3, .7, .5, { m: 'main', b: .06 }))
    }) },
  })
}

// ================================================================ guns
/** A barrel along +Z from its steps: [[z, r]...] from the breech on. Two entries at the same z make a step. bore: the radius of its hole. */
export function barrel(k, steps, { m = 'main', n = 14, bore = .075, open = true } = {}) {
  const e = steps[steps.length - 1], p = steps.map(([z, r]) => [r, z]); if (open) p.push([bore, e[0]])
  k.lathe(p, { axis: 'z', m, n, hi: p.map((_, i) => i).filter(i => p[i + 1] && Math.abs(p[i][1] - p[i + 1][1]) < .02 && Math.abs(p[i][0] - p[i + 1][0]) > .01) })
  if (open) k.lathe([[bore, e[0]], [bore * .9, e[0] - .3], [0, e[0] - .3]], { axis: 'z', m: 'ink', n: 10 })
}
/**
 * A muzzle brake that starts at z on a barrel of radius r; the windows on both sides are open. Returns where it ends.
 * form: 'double' (two chambers: KwK 36, 40, 42, 43, US 76 mm, D-25), 'single' (one chamber: first long Panzer IV, US 90 mm), 'ball' (17-pounder), 'slots' (a thick tube with rows of slits: ZiS-3 has the double one, ML-20 and SU-152 this). R: its radius, l: its length.
 */
export function brake(k, z, r, { form = 'double', R = r * 1.9, l = R * 3.6, m = 'main', bore = .075 } = {}) {
  const L = p => k.lathe(p.map(([a, b]) => [a, z + b * l]), { axis: 'z', m, n: 12, hi: [p.length - 3] }), hole = (a, b) => { for (const s of [0, PI]) arc(k, [R * .74, R * .97], [z + a * l, z + b * l], [s - .85, s + .85], { m, n: 4 }) }
  const dark = (a, b) => k.lathe([[bore, z + a * l], [bore, z + b * l]], { axis: 'z', m: 'ink', n: 8 })
  k.lathe([[bore, z + l], [bore * .9, z + l - .16], [0, z + l - .16]], { axis: 'z', m: 'ink', n: 10 })
  if (form === 'ball') { L([[r, 0], [r * 1.25, .06], [r * 1.25, .14], [R * .9, .26], [R, .38], [R * .7, .5]]); hole(.44, .74); dark(.4, .8); L([[R * .7, .68], [R, .72], [R, .9], [R * .84, 1], [bore, 1]]); return z + l }
  if (form === 'single') { L([[r, 0], [r * 1.3, .05], [r * 1.3, .2], [R * .95, .4], [R, .46], [bore, .52]]); hole(.48, .82); dark(.46, .86); L([[bore, .76], [R * .98, .78], [R, .82], [R * .96, .98], [R * .86, 1], [bore, 1]]); return z + l }
  if (form === 'slots') { L([[r, 0], [R, .06], [R, .97], [R * .9, 1], [bore, 1]]); k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 6; i++) k.at(s * R * .96, 0, z + l * (.16 + i * .135), () => brick(k, .05, R * 1.15, l * .05, { m: 'ink' }), [0, s * -.35, 0]) }); return z + l }
  // two chambers: a neck that swells to the first ring, a ring between them, and the front ring
  L([[r, 0], [r * 1.35, .02], [r * 1.35, .12], [r * 1.2, .14], [R * .92, .3], [R, .37], [R * .98, .4], [bore, .42]]); hole(.38, .62); dark(.38, .96)
  L([[bore, .56], [R * .95, .57], [R, .6], [R, .66], [R * .94, .68], [bore, .7]]); hole(.64, .9)
  L([[bore, .86], [R * .94, .87], [R, .9], [R * .97, .975], [R * .84, 1], [bore, 1]]); return z + l
}

// ---------------------------------------------------------------- gun shields. y = 0 is the axis of the gun, z = 0 the trunnions; the shield looks to +Z. Draw them in 'main', so that they rise with the gun.
const eye = (k, x, y, z, r = .05) => on(k, [x, y, z], [0, 0, 1], () => k.lathe([[r, 0], [r, .02], [0, .02]], { n: 8, m: 'ink' }))
/** The flat cast slab of a Tiger I: as wide as the turret, thick ends, a stepped collar. two: the two holes of the first sight. */
export function slabMantlet(k, { w = 2.66, h = .98, two = true } = {}) {
  on(k, [0, .03, .02], [0, 0, 1], () => { k.plate(oblong(w, h, .1), .26, { b: .05 }); k.mirror(() => k.at(w * .42, .25, 0, () => k.box(w * .135, .1, h * .82, { b: .04 }))) })
  k.lathe([[.62, .24], [.6, .32], [.48, .5], [.34, .51], [.34, .6], [.31, .64], [.31, .74], [.28, .77]], { axis: 'z', n: 20, hi: [1, 3] }); k.one(() => ring(6, a => k.at(Math.cos(a) * .41, Math.sin(a) * .41, .5, () => k.lathe([[.052, 0], [.052, .03], [0, .06]], { axis: 'z', n: 6 }))))
  eye(k, -w * .293, .1, .28, .07); for (const x of two ? [.56, .7] : [.62]) eye(k, x, .12, .28)
}
/** The pig's snout: a cast bell with a ring at its end (Tiger II, Jagdpanther, StuG and Jagdpanzer IV). r: where it starts, l: its length, neck: its end. */
export function snoutMantlet(k, { r = .66, l = 1.76, neck = .35 } = {}) {
  const q = (a, b) => [lerp(neck, r, a), l * b]
  k.lathe([[r, -.1], q(1, .057), q(.87, .148), q(.48, .284), q(.16, .443), q(.03, .625), [neck, l * .86]], { axis: 'z', n: 20, soft: true }); k.lathe([[neck, l * .85], [neck + .04, l * .86], [neck + .04, l * .98], [neck - .01, l], [neck * .6, l]], { axis: 'z', n: 18, hi: [3] })
}
/** The half-round roll of a Panther. w: how wide, r: its radius. chin: the flat lower half of late 1944, which keeps shells off the hull roof. two: the two sight holes of 1943. */
export function rollMantlet(k, { w = 2.3, r = .54, chin = false, two = false } = {}) {
  const P = chin ? [[-.2, -r], [.42, -r], [.52, -.05], [.46, .26], [.28, .46], [0, r], [-.2, r]] : [[-.2, -r], [0, -r], [.28, -.46], [.46, -.26], [.53, 0], [.46, .26], [.28, .46], [0, r], [-.2, r]]
  prism(k, P.map(([z, y]) => [z * r / .54, y]), { w, b: .04 }); k.lathe([[.36, r * .7], [.34, r * 1.15], [.27, r * 1.3], [.26, r * 1.75], [.2, r * 1.8]], { axis: 'z', n: 18, hi: [3] })
  for (const x of two ? [.33, .25] : [.225]) eye(k, w * x, .1, r * .94); eye(k, -w * .29, .06, r * .95, .06)
}
/** The box shield of a Panzer III or IV: a flat plate with a round-edged block and the sleeve of the recoil gear. */
export function boxMantlet(k, { w = 1.5, h = .74, d = .3, sleeve = .22, l = .85 } = {}) {
  prism(k, [[-.1, -h / 2], [d * .7, -h / 2], [d, -h * .3], [d, h * .3], [d * .7, h / 2], [-.1, h / 2]], { w, b: .04 }); k.lathe([[sleeve * 1.35, d - .02], [sleeve * 1.3, d + .1], [sleeve, d + .16], [sleeve, d + l], [sleeve * .8, d + l + .04]], { axis: 'z', n: 16, hi: [1, 3] })
  eye(k, w * .32, .08, d + .002); eye(k, -w * .3, .04, d + .002, .06)
}
/** The wide cast shield of a 75 mm Sherman (M34A1): curved from side to side, a raised ring around the gun, ears with lifting eyes, holes for the sight (left) and the machine gun (right). wide false: the narrow one of 1942 (M34). */
export function shermanMantlet(k, { w = 2.36, h = 1.02, wide = true } = {}) {
  const W = wide ? w : w * .5, half = W / 2, bow = x => .34 - (x / 1.18) ** 2 * .34
  const row = (y, d, q) => Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * half * q; return [x, y, bow(x) + d] })
  k.one(() => { strips(k, [[-h / 2, -.16, .93], [-h / 2, .0, .95], [-h * .36, .1, 1], [0, .14, 1], [h * .36, .08, 1], [h / 2, -.03, .95], [h / 2, -.16, .93]].map(([y, d, q]) => [...row(y, d, q), ...row(y, -.3, q).reverse()]), { soft: true }) })
  k.lathe([[.5, .34], [.47, .5], [.4, .56], [.33, .6], [.31, .78], [.24, .82]], { axis: 'z', n: 20, hi: [3] })
  if (wide) { k.at(.62, .12, .34, () => k.lathe([[.17, -.1], [.15, .08], [.09, .1]], { axis: 'z', n: 12 }), [0, .26, 0]); on(k, [.645, .12, .437], [.26, 0, .966], () => k.lathe([[.09, 0], [0, .005]], { n: 10, m: 'ink' })); k.at(-.6, .06, .3, () => { k.lathe([[.14, 0], [.12, .14], [.07, .16]], { axis: 'z', n: 12 }); k.lathe([[.045, .1], [.045, .36], [0, .36]], { axis: 'z', n: 7, m: 'frame' }) }); k.mirror(() => k.at(half * .7, h * .5 - .02, .1, () => liftEye(k, .1))) }
}
/** The round cast bulge of a T-34 (76 mm: a riveted hood with 'hood'; 85 mm: a smooth ball). */
export function ballMantlet(k, { r = .56, l = .95, neck = .24, hood = false } = {}) {
  if (hood) { prism(k, [[-.2, -.42], [.3, -.42], [.62, -.24], [.66, 0], [.62, .2], [.3, .4], [-.2, .44]], { w: .92, b: .05 }); k.lathe([[.3, .6], [.28, .9], [neck, .94], [neck, l], [neck * .8, l + .03]], { axis: 'z', n: 16, hi: [1, 3] }); eye(k, .3, .1, .6, .04); return }
  k.lathe([[r, -.2], [r * 1.02, 0], [r * .93, l * .24], [r * .7, l * .5], [neck * 1.25, l * .8], [neck * 1.1, l]], { axis: 'z', n: 20, soft: true })
}

// ================================================================ the roof: cupolas, hatches, periscopes. They stand on y = 0, +Z looks forward.
/** The tall drum of the first Tiger I (and, lower, of early Panthers): five slits, a flat lid that swings up. */
export function drumCupola(k, { r = .72, h = .48, slits = 5, open = false } = {}) {
  k.lathe([[r, 0], [r, h * .36], [r - .02, h * .4], [r - .02, h * .84], [r - .05, h * .88], [r - .05, h], [r - .09, h + .03], [r - .2, h + .03], [r - .22, h - .02]], { n: 24, hi: [5] })
  k.one(() => ring(slits, a => k.at(0, h * .62, 0, () => k.at(0, 0, r - .015, () => brick(k, .36, .07, .04, { m: 'ink', b: 0 })), [0, a, 0]), PI / slits * .3)); 
  k.at(0, h - .02, 0, () => { k.lathe([[r - .23, 0], [r - .23, .07], [r - .27, .1], [0, .1]], { n: 20, hi: [1] }); k.at(-.1, .1, -r + .3, () => brick(k, .36, .1, .36, { b: .03 })); k.at(.12, .13, .14, () => k.tube([[-.13, 0, 0], [-.12, .09, 0], [.12, .09, 0], [.13, 0, 0]], .025, { n: 5, m: 'frame' })) })
}
/** The low cast cupola of 1943 on (Tiger I late, Tiger II, Panther A and G): seven periscopes under hoods, a lid that swings aside, and the rail for a machine gun. mg: the gun is fitted. */
export function castCupola(k, { r = .78, h = .4, mg = false } = {}) {
  k.lathe([[r, 0], [r, .05], [r * .9, h * .45], [r * .86, h * .5]], { n: 17, hi: [1] }); k.lathe([[r * .8, h * .3], [r * .66, h * .55], [r * .66, h * .92], [r * .6, h], [0, h]], { n: 17, hi: [2] })
  ring(7, a => k.at(0, h * .42, 0, () => k.at(0, 0, r * .7, () => { prism(k, [[-.16, 0], [.2, 0], [.14, h * .5], [-.16, h * .56]], { w: .3, b: 0 }); k.at(0, h * .24, .185, () => brick(k, .2, h * .24, .03, { m: 'ink', b: 0 })) }), [0, a, 0]))
  k.lathe([[r * .84, h * .98], [r * .9, h * .98], [r * .9, h * 1.1], [r * .84, h * 1.1], [r * .84, h * .98]], { n: 17, m: 'frame', hi: [2] }); k.at(0, h, 0, () => { k.lathe([[r * .56, 0], [r * .56, .05], [r * .5, .08], [0, .08]], { n: 18, hi: [1] }); k.at(-r * .3, .1, -r * .3, () => brick(k, .14, .1, .62, { b: .03 }), [0, .7, 0]) })
  if (mg) k.at(0, h * 1.1, r * .87, () => { k.at(0, .16, 0, () => brick(k, .12, .36, .12, { m: 'frame', b: .03 })); k.at(0, .42, -.1, () => mg34(k)) })
}
/** The drum of the Panzer III and IV: five shutters around it and a lid of two halves. */
export function shutterCupola(k, { r = .62, h = .46 } = {}) {
  k.lathe([[r * .94, 0], [r * .94, h * .2], [r * .88, h * .24], [r * .88, h * .8], [r * .94, h * .84], [r * .94, h], [r * .84, h + .03], [r * .7, h + .03]], { n: 24, hi: [5] })
  ring(5, a => k.at(0, h * .5, 0, () => k.at(0, 0, r * .92, () => { brick(k, .44, h * .56, .14, { b: .04 }); k.at(0, 0, .072, () => brick(k, .32, .06, .02, { m: 'ink', b: 0 })) }), [0, a, 0])); for (const s of [1, -1]) k.at(0, h + .01, 0, () => k.plate([[s * .02, -r * .66], [s * r * .4, -r * .54], [s * r * .64, -r * .2], [s * r * .64, r * .2], [s * r * .4, r * .54], [s * .02, r * .66]], .06, { b: .02 }))
}
/** The Sherman commander's cupola of 1944: a cast ring with six windows of thick glass and a domed lid with a periscope. */
export function visionCupola(k, { r = .8 } = {}) {
  k.lathe([[r, 0], [r, .06], [r * .97, .09], [r * .74, .3], [r * .66, .34], [r * .5, .34]], { n: 28, hi: [1, 3] }); ring(6, a => k.at(0, .17, 0, () => k.at(0, 0, r * .88, () => { brick(k, .4, .13, .1, { b: .03 }); k.at(0, .015, .045, () => brick(k, .31, .08, .04, { m: 'glass', b: 0 })) }, [-.75, 0, 0]), [0, a, 0]))
  k.at(0, .33, 0, () => { k.lathe([[r * .6, 0], [r * .6, .05], [r * .5, .12], [r * .24, .16], [0, .165]], { n: 24, hi: [1], soft: false }); k.at(0, .04, -r * .62, () => { brick(k, .5, .14, .2, { b: .04 }); k.at(-.3, .02, 0, () => k.rod(.07, .6, { axis: 'x', m: 'main', n: 8 })) }); k.at(0, .15, r * .16, () => periscope(k, { s: .9 })) })
}
/** The Sherman's first hatch: a turning ring with a lid of two halves. The loader's hatch of late turrets is ovalHatch. */
export function splitHatch(k, { r = .8 } = {}) {
  k.lathe([[r, 0], [r, .1], [r * .94, .16], [r * .76, .16], [r * .74, .1]], { n: 28, hi: [1] }); for (const s of [1, -1]) k.at(0, .1, 0, () => { k.plate(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [s * (Math.sin(a) * r * .72 + .015), Math.cos(a) * r * .72] }), .08, { b: .03 }); k.at(s * r * .68, .08, 0, () => brick(k, .16, .1, .34, { b: .03 })) }); k.at(r * .36, .18, 0, () => periscope(k, { s: .9 })); k.at(-r * .3, .18, .1, () => handle(k))
}
/** An oval lid with a hinge at its outer side and a spring beside it. */
export function ovalHatch(k, { w = .62, l = .94, h = .1 } = {}) { k.plate(oval(w / 2 + .09, l / 2 + .09, 22), .07, { b: .025 }); k.at(0, .06, 0, () => k.plate(oval(w / 2, l / 2, 22), h, { b: .04 })); k.at(w / 2 + .02, .1, 0, () => brick(k, .16, .14, .4, { b: .04 })); k.at(-.06, .16, .16, () => handle(k)) }
/** A round lid with a hinge and a handle: driver's hatches, engine hatches. hinge: the angle where it hangs, none: no hinge. */
export function roundHatch(k, r = .47, { h = .08, rimmed = true, hinge = 0, grip = true } = {}) { const n = r > .3 ? 18 : 12; if (rimmed) k.lathe([[r + .07, 0], [r + .07, .03], [r + .03, .045], [r, .045]], { n, hi: [1] }); k.lathe([[r, 0], [r, h], [r - .04, h + .025], [0, h + .035]], { n, hi: [1] }); if (hinge !== undefined && hinge !== null) k.at(0, h * .7, 0, () => k.at(0, 0, r, () => brick(k, .34, .1, .2, { b: .03 })), [0, hinge, 0]); if (grip) k.at(0, h + .03, -r * .5, () => handle(k)) }
/** A box lid with round corners and two strap hinges on its +X side. */
export function boxHatch(k, w, l, { h = .09, hinges = true, grip = true } = {}) { k.plate(oblong(w + .12, l + .12, .16), .05, { b: .02 }); k.at(0, .04, 0, () => k.plate(oblong(w, l, .13), h, { b: .035 })); if (hinges) for (const z of [-l * .25, l * .25]) k.at(w * .36, .04 + h, z, () => { brick(k, w * .5, .05, .11, { b: .015 }); k.at(w * .22, .01, -.09, () => k.rod(.05, .18, { m: 'main', n: 8 })) }); if (grip) k.at(-w * .24, .04 + h, 0, () => handle(k)) }
/** A bent handle, w wide across X. */
export const handle = (k, w = .22, h = .09, m = 'main') => k.tube([[-w / 2, -.02, 0], [-w / 2, h * .8, 0], [-w * .3, h, 0], [w * .3, h, 0], [w / 2, h * .8, 0], [w / 2, -.02, 0]], .026, { n: 4, m, step: 1 })
/** A periscope under its armoured hood; it looks to +Z. s: its size. */
export function periscope(k, { s = 1, turning = true } = {}) { k.at(0, 0, 0, () => { if (turning) k.lathe([[.19, 0], [.19, .04], [.16, .06], [0, .06]], { n: 12, hi: [1] }); prism(k, [[-.1, .04], [.13, .04], [.1, .2], [-.05, .22]], { w: .26, b: .025 }); k.at(0, .125, .122, () => brick(k, .19, .09, .03, { m: 'glass', b: 0 }), [-.18, 0, 0]) }, [0, 0, 0], s) }
/** A mushroom over a fan or an opening. */
export const mushroom = (k, r = .24, h = .14) => { k.lathe([[r * .78, 0], [r * .78, h * .4]], { n: 10, m: 'frame' }); k.lathe([[r * .74, h * .4], [r, h * .4], [r, h * .62], [r * .7, h], [0, h * 1.1]], { n: 14, hi: [1] }) }
/** An eye to lift a turret or a deck by. */
export const liftEye = (k, r = .12, m = 'main') => k.at(0, r * .5, 0, () => k.tube([[-r, -r * .6, 0], [-r, r * .3, 0], [0, r * 1.1, 0], [r, r * .3, 0], [r, -r * .6, 0]], r * .32, { n: 5, m, step: 2 }))

// ================================================================ on the outside
/** A headlamp that looks to +Z on a short foot. cover: only a slit is left open. */
export function lamp(k, r = .17, { foot = .16, cover = true, m = 'main' } = {}) { if (foot) k.at(0, foot / 2, 0, () => brick(k, .09, foot + .1, .12, { m, b: .02 })); k.at(0, foot + r * .8, 0, () => { k.lathe([[0, -r * .95], [r * .5, -r * .8], [r * .9, -r * .2], [r, r * .2], [r, r * .45], [r * .9, r * .52], [r * .82, r * .5]], { axis: 'z', m, n: 14, hi: [4] }); k.lathe([[r * .84, r * .46], [0, r * .52]], { axis: 'z', m: cover ? 'frame' : 'glass', n: 14 }); if (cover) k.at(0, 0, r * .52, () => brick(k, r * 1.0, r * .3, .03, { m: 'glass', b: 0 })) }) }
/** Two bent bars around a lamp: the Sherman's brush guard. */
export const lampGuard = (k, w = .5, h = .5, l = .5, m = 'main') => { for (const s of [1, -1]) k.tube([[s * w / 2, 0, -l * .4], [s * w / 2, h * .85, -l * .3], [s * w * .42, h, 0], [s * w * .42, h * .6, l * .42], [s * w * .4, 0, l * .5]], .033, { n: 5, m, step: 3 }); k.tube([[-w * .42, h * .98, 0], [w * .42, h * .98, 0]], .03, { n: 5, m }) }
/** The flat blackout lamp of German vehicles from 1939 on. */
export const notek = (k, m = 'main') => { k.at(0, .1, 0, () => brick(k, .08, .24, .08, { m, b: .02 })); k.at(0, .24, 0, () => { k.lathe([[0, -.02], [.17, 0], [.18, .06], [.1, .14], [0, .16]], { m, n: 14, hi: [1] }); k.at(0, .02, .12, () => brick(k, .24, .08, .14, { m, b: .02 })); k.at(0, .015, .195, () => brick(k, .18, .04, .02, { m: 'ink', b: 0 })) }) }
/** A towing cable through points [x, y, z], with an eye at each end. */
export function cable(k, pts, { r = .05, eyes = true, m = 'frame', step = 3 } = {}) {
  k.tube(pts, r, { n: 4, m, step })
  if (eyes) for (const [a, b] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) { const d = unit(sub(a, b)), at = q => a.map((v, i) => v + d[i] * q); k.tube([at(-.3), at(.02)], r * 1.6, { n: 5, m: 'metal' }); on(k, at(.17), [0, 1, 0], () => { k.lathe([[.08, -.04], [.15, -.04], [.15, .04], [.08, .04], [.08, -.04]], { n: 8, m: 'metal', hi: [2] }) }) }
}
/** A shackle that hangs from its pin: the pin lies along X, the bow hangs to -Z (down a wall). */
export function shackle(k, { w = .26, l = .4, r = .05, m = 'main' } = {}) { k.tube([[-w / 2, 0, .02], [-w / 2, .02, -l * .55], [-w * .32, .03, -l * .88], [0, .03, -l], [w * .32, .03, -l * .88], [w / 2, .02, -l * .55], [w / 2, 0, .02]], r, { n: 4, m, step: 1 }); lx(k, [[0, -w / 2 - .08], [r * 1.2, -w / 2 - .08], [r * 1.2, w / 2 + .08], [0, w / 2 + .08]], { m: 'metal', n: 7 }) }
const clasp = (k, z, w = .16, h = .1) => k.at(0, h / 2, z, () => brick(k, w, h + .02, .07, { b: .02, m: 'main' }))
const pole = (k, l, z = 0, r = .04, m = 'trim', y = .07) => k.at(0, y, z, () => k.lathe([[0, -l / 2], [r, -l / 2], [r, l / 2], [0, l / 2]], { axis: 'z', m, n: 5 }))
/** Tools that lie along Z with their clasps. name: 'shovel', 'axe', 'pick', 'sledge', 'bar', 'crank', 'cutter', 'jack', 'block', 'extinguisher', 'rods' (for the barrel), 'wrench'. s: its size. */
export function tool(k, name, s = 1) {
  k.at(0, 0, 0, () => k.one(() => ({
    shovel() { pole(k, 1.5, -.2); k.at(0, .07, .72, () => { k.plate([[-.13, -.2], [-.17, .1], [-.13, .3], [0, .4], [.13, .3], [.17, .1], [.13, -.2]], .045, { m: 'frame', b: .015 }) }); k.at(0, .07, -.96, () => brick(k, .2, .07, .07, { m: 'trim', b: .02 })); clasp(k, .2); clasp(k, -.6) },
    axe() { pole(k, 1.4); k.at(.08, .07, .62, () => k.plate([[-.12, -.07], [.16, -.13], [.2, 0], [.16, .13], [-.12, .07]], .07, { m: 'frame', b: .02 })); clasp(k, .2); clasp(k, -.4) },
    pick() { k.at(0, .07, 0, () => k.tube([[-.45, 0, -.1], [-.2, .02, .02], [0, .02, .04], [.2, .02, .02], [.45, 0, -.1]], .045, { n: 6, m: 'frame', step: 2 })); pole(k, 1.4, -.7); clasp(k, -.3); clasp(k, -1.1) },
    sledge() { pole(k, 1.3, -.1); k.at(0, .08, .56, () => brick(k, .36, .15, .16, { m: 'frame', b: .03 })); clasp(k, .1); clasp(k, -.5) },
    bar() { pole(k, 2.2, 0, .035, 'metal', .06); clasp(k, .6, .12, .08); clasp(k, -.6, .12, .08) },
    rods() { for (const x of [-.1, 0, .1]) k.at(x, 0, 0, () => pole(k, 2.6, 0, .038, 'trim', .06)); clasp(k, .8, .34); clasp(k, -.8, .34) },
    crank() { k.tube([[0, .07, -.7], [0, .07, .5], [0, .07, .6], [.26, .07, .62], [.3, .07, .7], [.3, .07, .95]], .04, { n: 6, m: 'metal', step: 3 }); clasp(k, 0); clasp(k, -.5) },
    cutter() { for (const d of [1, -1]) { k.tube([[d * .12, .06, -.55], [d * .1, .06, -.1], [d * .02, .06, .2]], .035, { n: 6, m: 'frame', step: 3 }) } k.at(0, .06, .32, () => brick(k, .16, .07, .3, { m: 'metal', b: .03 })); clasp(k, -.05, .3) },
    jack() { k.at(0, .16, -.45, () => { k.rod(.15, .75, { m: 'main', n: 10 }); k.at(0, 0, .7, () => k.rod(.08, .3, { m: 'metal', n: 8 })) }); k.at(0, .16, -.5, () => brick(k, .4, .3, .1, { m: 'main', b: .03 })); clasp(k, -.2, .38, .3); clasp(k, .2, .38, .3) },
    block() { k.at(0, .13, 0, () => brick(k, .5, .26, .5, { m: 'trim', b: .04 })); clasp(k, .12, .56, .26); clasp(k, -.12, .56, .26) },
    extinguisher() { k.at(0, .13, -.3, () => { k.lathe([[0, 0], [.1, 0], [.12, .05], [.12, .5], [.06, .6], [.05, .68], [0, .68]], { axis: 'z', m: 'main', n: 10, hi: [1] }) }); clasp(k, -.12, .3, .15); clasp(k, .1, .3, .15) },
    wrench() { pole(k, 1.2, 0, .035, 'metal', .06); k.at(0, .06, .58, () => brick(k, .18, .08, .2, { m: 'metal', b: .03 })); clasp(k, 0) },
  })[name]()), [0, 0, 0], s)
}
/** n spare links in a row along X on a surface, with the bar that holds them. link: the same as the vehicle's. m: they may be painted over. */
export function spareTrack(k, n, link, w, pitch, { bar: held = true, along = 'x' } = {}) { for (let i = 0; i < n; i++) k.at(...(along === 'x' ? [(i - (n - 1) / 2) * pitch * 1.03, .07, 0] : [0, .07, (i - (n - 1) / 2) * pitch * 1.03]), () => k.one(() => link(k, w, pitch)), along === 'x' ? [0, PI / 2, 0] : [0, 0, 0]); if (held) for (const s of [1, -1]) k.at(...(along === 'x' ? [0, .1, s * w * .36] : [s * w * .36, .1, 0]), () => brick(k, ...(along === 'x' ? [n * pitch + .16, .1, .07] : [.07, .1, n * pitch + .16]), { m: 'main', b: .02 })) }
/** A box for kit with a lid, straps and a lip: w across, h high, l long, foot on y = 0. */
export function bin(k, w, h, l, { m = 'main', straps = 2, lidH = .1 } = {}) { k.plate(rect(w, l, .04), h - lidH, { m, b: .02 }); k.at(0, h - lidH - .01, 0, () => k.plate(rect(w + .06, l + .06, .05), lidH, { m, b: .035 })); if (straps) k.one(() => { for (let i = 0; i < straps; i++) { const x = (i - (straps - 1) / 2) * w * .56; k.at(x, h - lidH * 1.6, l / 2 + .03, () => brick(k, .09, .22, .05, { m: 'frame', b: .015 })) } }) }
/** A fuel or water can, standing, with its three handles and the pressed cross. */
export function jerrycan(k, { m = 'main', cross: white = false } = {}) { k.loft([{ y: 0, p: rect(.27, .56, .06) }, { y: .04, p: rect(.29, .58, .07) }, { y: .64, p: rect(.29, .58, .07) }, { y: .7, p: rect(.27, .5, .06), hi: true }], { m }); k.one(() => { for (const s of [1, -1]) for (const a of [.72, -.72]) k.at(s * .148, .34, 0, () => brick(k, .02, .58, .05, { m, b: .008 }), [a, 0, 0]) }); k.one(() => { for (const x of [-.08, 0, .08]) k.at(x, .8, -.06, () => brick(k, .035, .035, .3, { m, b: .01 })); for (const z of [-.2, .08]) k.at(0, .75, z, () => brick(k, .2, .12, .035, { m, b: .01 })) }); k.at(0, .7, .19, () => k.lathe([[.06, 0], [.07, .1], [0, .12]], { n: 8, m: white ? 'accent' : m })) }
/** A rolled tarpaulin or bedding along X, with two straps. */
export function bedroll(k, l = 1.4, r = .17, m = 'trim') { k.at(-l / 2, r, 0, () => { k.lathe([[0, 0], [r * .8, 0], [r, .05], [r * 1.02, l / 2], [r, l - .05], [r * .8, l], [0, l]], { axis: 'x', m, n: 12, soft: false }); k.one(() => { for (const x of [.24, .76]) k.at(l * x - .03, 0, 0, () => k.lathe([[r * 1.0, 0], [r * 1.12, 0], [r * 1.12, .06], [r * 1.0, .06]], { axis: 'x', m: 'frame', n: 12 })) }) }) }
/** An upright exhaust with its curved shield, as on the back of a Tiger: it stands on y = 0, h high. shield: 'full', 'half' or none. */
export function exhaust(k, { r = .22, h = 1.5, shield = 'full', bend = false } = {}) {
  k.lathe([[0, 0], [r * .7, 0], [r, .1], [r, h * .86], [r * .8, h * .94], [r * .5, h * .95]], { n: 11, m: 'frame', hi: [3] }); k.lathe([[r * .5, h * .9], [r * .5, h * 1.02], [r * .4, h * 1.02], [r * .36, h * .8]], { n: 8, m: 'frame' })
  if (shield) { const lo = shield === 'half' ? h * .4 : 0; arc(k, [r * 1.42, r * 1.62], [lo - .05, h * 1.02], [PI * .52, PI * 1.48], { axis: 'y', n: 5, m: 'main' }); arc(k, [r * .7, r * 1.62], [h * 1.02, h * 1.07], [PI * .52, PI * 1.48], { axis: 'y', n: 5, m: 'main' }) }
  if (bend) k.tube([[0, h * .94, 0], [0, h * 1.14, 0], [0, h * 1.26, -r * .5], [0, h * 1.28, -r * 1.7]], r * .4, { m: 'frame', n: 7, step: 3 })
}
/** Slats over a dark opening, w across and l long. kind: 'slats' (across, tilted), 'mesh' (a net of thin bars), 'cast' (thick bars both ways). n: how many. rim: its frame. */
export function louvre(k, w, l, { kind = 'slats', n = Math.round(l / .2), cross: q = 2, rim = .09, m = 'main', h = .07 } = {}) {
  k.plate(rect(w - rim, l - rim), .02, { m: 'ink', b: 0 }); k.one(() => { for (const [x, z, a, b] of [[0, (l - rim) / 2, w, rim], [0, -(l - rim) / 2, w, rim], [(w - rim) / 2, 0, rim, l], [-(w - rim) / 2, 0, rim, l]]) k.at(x, 0, z, () => brick(k, a, h, b, { m, foot: true })) })
  const lw = w - rim * 2, ll = l - rim * 2, put = (x, z, a, b, y, t = 0) => k.at(x, y, z, () => k.loft([{ y: -.02, p: rect(a, b) }, { y: .02, p: rect(a, b * .8) }], { m, low: false }), [t, 0, 0])
  k.one(() => { for (let i = 0; i < n; i++) put(0, -ll / 2 + (i + .5) * ll / n, lw, ll / n * (kind === 'slats' ? .5 : kind === 'cast' ? .42 : .34), kind === 'slats' ? .04 : .035, kind === 'slats' ? .3 : 0); for (let i = 0; i < q; i++) put(-lw / 2 + (i + 1) * lw / (q + 1), 0, kind === 'mesh' ? .05 : .09, ll, .05) })
}
/** A round grating over a fan. */
export function fanGrille(k, r = .5, { spokes = 8, rings = 2, m = 'main' } = {}) { k.lathe([[r - .02, .015], [0, .015]], { n: 16, m: 'ink' }); k.lathe([[r + .08, 0], [r + .07, .07], [r - .03, .08], [r - .03, .02]], { n: 18, m, hi: [1] }); k.one(() => { ring(spokes, a => k.at(0, 0, 0, () => flat(k, 0, r * .6, .055, r * .82, .068, m), [0, a, 0])); for (let i = 1; i <= rings; i++) { const q = r * i / (rings + 1); k.lathe([[q - .02, .068], [q + .035, .066]].reverse(), { n: 14, m }) } }); k.lathe([[r * .2, .04], [r * .2, .08], [0, .09]], { n: 8, m }) }
/** A row of three smoke throwers on a bracket: the tubes point out (+X) and up. */
export const smokeTubes = (k, { n = 3, m = 'main' } = {}) => { k.at(-.05, 0, 0, () => brick(k, .12, .5, .2, { m, b: .03 }), [0, 0, -.4]); for (let i = 0; i < n; i++) k.at(-.02 + i * .1, .2 - i * .19, 0, () => { k.lathe([[0, -.12], [.085, -.12], [.085, .24], [.1, .25], [.1, .32], [.07, .32]], { m, n: 8, hi: [4] }); k.lathe([[.075, .322], [0, .322]], { m: 'ink', n: 6 }) }, [.35, 0, -.95]) }
/** An aerial on its rubber foot. */
export const aerial = (k, h = 3.2, { r = .02, foot = .16 } = {}) => { k.lathe([[.08, 0], [.08, .04], [.05, .06], [.045, foot], [0, foot + .02]], { n: 8, m: 'rubber' }); k.lathe([[r * 1.3, foot], [r * .7, h], [0, h]], { n: 5, m: 'frame' }) }
/** The ball of a machine gun in a front plate, on the surface: the gun looks out of it. r: the armour ball around it. lean: how far the plate leans back (0 = upright), so that the gun still points ahead. */
export function ballMount(k, { r = .3, gun = .55, hood = false, lean = 0, m = 'main' } = {}) {
  k.lathe([[r * 1.12, 0], [r * 1.05, r * .16], [r * .9, r * .5], [r * .62, r * .74], [r * .3, r * .82], [0, r * .84]], { n: 18, m, soft: true })
  k.at(0, r * .1, 0, () => { if (hood) k.at(0, r * .45, -.02, () => brick(k, r * .9, r * .8, r * .8, { m, b: .05 })); k.at(0, r * (hood ? .8 : .7), 0, () => { brick(k, r * .5, .06, r * .42, { m: 'ink', b: 0 }); k.lathe([[.055, 0], [.055, gun * .7], [.038, gun * .74], [.038, gun], [0, gun]], { m: 'frame', n: 8 }) }) }, [-lean, 0, 0])
}
/** A star or cross painted on a wall: at(u, v) gives the place on it for u to the front (or right) and v up, both in units; r: its size. For cast turrets. Without at it lies flat on Y = 0, +Z up, like mark(), but with broader white edges that still read when small. */
export function wrapMark(k, army, r, at) {
  const flatly = !at; at ??= (u, v) => [u, 0, v]
  const P = (u, v, h = .045) => { const e = .02, p = at(u, v), a = sub(at(u + e, v), p), b = sub(at(u, v + e), p); let n = unit(cross(a, b)); if ((flatly ? n[1] : n[0] * p[0] + n[2] * p[2]) < 0) n = n.map(x => -x); return [p.map((x, i) => x + n[i] * h), n] }
  const face = (q, h) => { const [A, B, C] = q.map(([u, v]) => P(u, v, h)), N = cross(sub(B[0], A[0]), sub(C[0], A[0])); dot(N, A[1]) > 0 ? k.tri(A[0], B[0], C[0], [A[1], B[1], C[1]]) : k.tri(A[0], C[0], B[0], [A[1], C[1], B[1]]) }
  k.one(() => {
    if (army === 'de' || army === 'dak') { for (const [m, w, h] of [['accent', .4, .04], ['ink', .17, .055]]) { begin(k, m); for (const f of [(a, b) => [a, b], (a, b) => [b, a]]) for (let i = 0; i < 4; i++) { const y0 = (i / 2 - 1) * r, y1 = y0 + r / 2, x = w * r; face([f(-x, y0), f(x, y0), f(x, y1)], h); face([f(-x, y0), f(x, y1), f(-x, y1)], h) } } return }
    begin(k, army === 'su' ? 'trim' : 'accent')
    const S = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2, q = i % 2 ? r * .382 : r; return [Math.sin(a) * q, Math.cos(a) * q] }), O = [0, 0], half = p => p.map(x => x / 2)
    for (let i = 0; i < 10; i++) { const a = S[i], b = S[(i + 1) % 10]; face([O, half(a), half(b)]); face([half(a), a, b]); face([half(a), b, half(b)]) }
  })
}
/** The MG 34 / 42 along +Z, held at 0: 1.2 m long. */
export function mg34(k, { drum = true } = {}) { k.at(0, 0, -.2, () => brick(k, .11, .16, .76, { m: 'frame', b: .02 })); k.at(0, -.01, -.86, () => k.loft([{ y: -.12, p: rect(.07, .5) }, { y: .06, p: rect(.07, .56) }], { m: 'frame' })); k.lathe([[0, .16], [.06, .16], [.06, .98], [.035, 1.0], [.035, 1.12], [.055, 1.14], [.055, 1.24], [0, 1.24]], { axis: 'z', m: 'frame', n: 8 }); if (drum) k.at(.12, .02, -.04, () => lx(k, [[0, -.05], [.12, -.05], [.12, .08], [0, .08]], { m: 'frame', n: 10 })) }
/** The heavy Browning .50 on its post: the post stands on y = 0, h high; the gun looks to +Z. box: with its box of rounds. light: the small .30. */
export function browning(k, { h = .5, light = false, box = true, tip = 0 } = {}) {
  const s = light ? .72 : 1
  k.lathe([[.09, 0], [.09, .08], [.06, .12], [.06, h - .1], [.08, h - .06], [0, h]], { n: 8, m: 'main' })
  k.at(0, h + .06, 0, () => { k.at(0, 0, -.32, () => brick(k, .15, .2, .86, { m: 'frame', b: .03 })); k.at(0, .02, -.82, () => { for (const x of [.07, -.07]) k.at(x, 0, 0, () => brick(k, .05, .2, .06, { m: 'frame', b: .015 })) }); k.lathe([[0, .1], [.075, .1], [.075, .62], [.035, .66], [.032, 1.62], [.05, 1.64], [.05, 1.72], [0, 1.72]], { axis: 'z', m: 'frame', n: 8, hi: [1] }); k.at(0, -.09, -.1, () => brick(k, .2, .1, .5, { m: 'frame', b: .02 })); if (box) k.at(.24, -.02, -.12, () => brick(k, .22, .28, .38, { m: 'main', b: .03 })) }, [tip, 0, 0], s)
}
/** A turning ring with a rail for a gun (trucks, half-tracks): R wide. */
export const gunRing = (k, R = .6, m = 'main') => { k.lathe([[R - .07, 0], [R, 0], [R, .1], [R - .07, .1], [R - .07, 0]], { n: 26, m, hi: [2] }); k.one(() => ring(3, a => k.at(0, -.18, 0, () => k.at(0, 0, R - .03, () => brick(k, .08, .4, .08, { m, b: .02 })), [0, a, 0]))) }
