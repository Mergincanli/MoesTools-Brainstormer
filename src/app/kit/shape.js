// Builds hard-surface shapes for the ink look. Every shape is a "piece": the ink draws a line where two pieces meet.
// Y is up and Z is forward. Corners of a plan are [x, z]. One unit is about 60 cm.
import { BufferGeometry, BufferAttribute, Matrix4, Matrix3, Vector3, ShapeUtils, Vector2, Quaternion, Euler } from 'three'

/** What a surface is made of. The faction's paint decides the colour. */
export const SLOTS = ['main', 'frame', 'trim', 'panel', 'metal', 'rubber', 'glow', 'accent', 'ink', 'glass']
const slotNo = s => { const i = SLOTS.indexOf(s); if (i < 0) throw new Error('no such surface: ' + s); return i }

const area = p => { let a = 0; for (let i = 0, n = p.length; i < n; i++) { const [x, z] = p[i], [u, w] = p[(i + 1) % n]; a += x * w - u * z } return a / 2 }
/** The corners in the order that makes faces point outwards. */
const wound = p => (area(p) > 0 ? [...p].reverse() : p)
/** The same outline, d smaller on every side. */
export function inset(p, d) {
  const q = wound(p), n = q.length, out = []
  for (let i = 0; i < n; i++) {
    const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n]
    let e = [b[0] - a[0], b[1] - a[1]], f = [c[0] - b[0], c[1] - b[1]]
    const le = Math.hypot(...e) || 1, lf = Math.hypot(...f) || 1
    e = [e[0] / le, e[1] / le]; f = [f[0] / lf, f[1] / lf]
    // the inside is to the right of each side
    const n1 = [e[1], -e[0]], n2 = [f[1], -f[0]], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], s = d / Math.max(.35, k)
    out.push([b[0] + (n1[0] + n2[0]) * s, b[1] + (n1[1] + n2[1]) * s])
  }
  return out
}

export const oval = (rx, rz = rx, n = 16, from = 0) => Array.from({ length: n }, (_, i) => { const a = from + i / n * Math.PI * 2; return [Math.sin(a) * rx, Math.cos(a) * rz] })
export const rect = (w, l, c = 0) => (c ? [[-w / 2 + c, -l / 2], [w / 2 - c, -l / 2], [w / 2, -l / 2 + c], [w / 2, l / 2 - c], [w / 2 - c, l / 2], [-w / 2 + c, l / 2], [-w / 2, l / 2 - c], [-w / 2, -l / 2 + c]] : [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]])
export const scaled = (p, sx, sz = sx, dx = 0, dz = 0) => p.map(([x, z]) => [x * sx + dx, z * sz + dz])
/** Adds the mirrored half: give the corners of one side from front to back, x above 0 (x = 0 is not doubled). */
export const both = half => [...half, ...[...half].reverse().filter(([x]) => Math.abs(x) > 1e-6).map(([x, z]) => [-x, z])]
/** A star with n points. */
export const star = (r, inner = r * .42, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, k = i % 2 ? inner : r; return [Math.sin(a) * k, Math.cos(a) * k] })

export class Kit {
  constructor() { this.subs = { '': { p: [], n: [], k: [], i: [], w: [], pivot: [0, 0, 0] } }; this.sub = this.subs['']; this.m = new Matrix4(); this.piece = 0; this.held = false; this.shape = null }

  // ---------------------------------------------------------------- where things go
  /** Runs fn with everything moved to [x, y, z], turned by rot (radians, order YXZ) and scaled. */
  at(x, y, z, fn, rot = [0, 0, 0], scale = 1) {
    const was = this.m, s = typeof scale === 'number' ? new Vector3(scale, scale, scale) : new Vector3(...scale)
    this.m = was.clone().multiply(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(...rot, 'YXZ')), s))
    try { fn(this) } finally { this.m = was }
    return this
  }
  /** Runs fn twice: as it is, and mirrored left to right. fn gets the side: 1 or -1. */
  mirror(fn) {
    fn(1)
    const was = this.m; this.m = was.clone().multiply(new Matrix4().makeScale(-1, 1, 1))
    try { fn(-1) } finally { this.m = was }
    return this
  }
  /** n copies around the Y axis. */
  around(n, fn, from = 0) { for (let i = 0; i < n; i++) this.at(0, 0, 0, () => fn(i), [0, from + i / n * Math.PI * 2, 0]); return this }
  /** Everything in fn is one piece: only creases get a thin line, no joints. */
  one(fn) { if (this.held) return fn(); this.piece++; this.held = true; try { fn() } finally { this.held = false } }
  /** Everything in fn can move by itself, around the point [x, y, z] (here and now). Names in use: 'recoil', 'spin', 'gun', 'rotor'. */
  moving(name, [x, y, z], fn) {
    const was = this.sub, at = new Vector3(x, y, z).applyMatrix4(this.m)
    this.sub = this.subs[name] ??= { p: [], n: [], k: [], i: [], w: [], pivot: at.toArray() }
    try { fn() } finally { this.sub = was }
    return this
  }

  /** Everything in fn can be seen through: a dome, a ball of energy, a sail. cells: the width of its honeycomb, 0: none. full: 0..1, how much it hides. */
  clear(fn, { cells = 0, full = .3 } = {}) { const name = `clear ${cells} ${full}`; this.moving(name, [0, 0, 0], fn); this.subs[name].clear = { cells, full }; return this }

  /** Notes that a barrel ends here: this.mouths has the place in the part's own frame. */
  mouth(at) { (this.mouths ??= []).push(new Vector3(...at).applyMatrix4(this.m)) }

  // ---------------------------------------------------------------- triangles
  /** wide: how thick the shape is, when the box around it does not tell. */
  #start(o, wide) {
    this.#measure()
    if (!this.held) this.piece++; this.flip = this.m.determinant() < 0; this.nm = new Matrix3().getNormalMatrix(this.m); this.s = slotNo(o.m ?? 'main')
    const e = this.m.elements
    this.shape = { sub: this.sub, from: this.sub.w.length, lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity], k: [0, 4, 8].map(i => Math.hypot(e[i], e[i + 1], e[i + 2])), wide }
  }
  /** Writes how thick the last shape is on all its corners: the ink around a small shape is thinner. A bar is as thick as it is wide, not as long. */
  #measure() {
    const h = this.shape
    if (!h) return
    const size = h.wide === undefined ? h.k.map((k, i) => k * (h.hi[i] - h.lo[i])).sort((a, b) => a - b)[1] : h.wide * Math.max(...h.k)
    h.sub.w.fill(size, h.from)
    this.shape = null
  }
  #v(p, n, ink, hi) {
    const s = this.sub, h = this.shape, a = new Vector3(...p).applyMatrix4(this.m), b = new Vector3(...n).applyMatrix3(this.nm).normalize(), c = ink === n ? b : new Vector3(...ink).applyMatrix3(this.nm).normalize()
    s.p.push(a.x, a.y, a.z); s.n.push(b.x, b.y, b.z); s.k.push(c.x, c.y, c.z); s.i.push(this.s, this.piece % 250 + 1, hi); s.w.push(1)
    if (h) for (let i = 0; i < 3; i++) { h.lo[i] = Math.min(h.lo[i], p[i]); h.hi[i] = Math.max(h.hi[i], p[i]) }
  }
  /** One triangle. n: one normal, or one for each corner. ink: the normal the lines go by. hi: 1 on an edge that catches the light. */
  tri(a, b, c, n, ink, hi = 0) {
    if (!n) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (Math.hypot(...n) < 1e-10) return }
    const N = Array.isArray(n[0]) ? n : [n, n, n], K = ink ? (Array.isArray(ink[0]) ? ink : [ink, ink, ink]) : N
    const o = this.flip ? [0, 2, 1] : [0, 1, 2], P = [a, b, c]
    for (const j of o) this.#v(P[j], N[j], K[j], hi)
  }
  quad(a, b, c, d, n, ink, hi) {
    const N = n && Array.isArray(n[0]) ? n : null, K = ink && Array.isArray(ink[0]) ? ink : null
    this.tri(a, b, c, N ? [N[0], N[1], N[2]] : n, K ? [K[0], K[1], K[2]] : ink, hi)
    this.tri(a, c, d, N ? [N[0], N[2], N[3]] : n, K ? [K[0], K[2], K[3]] : ink, hi)
  }

  // ---------------------------------------------------------------- shapes
  /**
   * A body through outlines stacked upwards: rings = [{ y, p: [[x, z]...], hi }], every outline with as many corners.
   * hi: the band below this ring is a worn edge that catches the light. soft: round sides, as cast metal.
   */
  loft(rings, o = {}) {
    this.#start(o)
    const R = rings.map(r => ({ ...r, p: r.p })), turn = area(R[0].p) > 0
    if (turn) for (const r of R) r.p = [...r.p].reverse()
    const n = R[0].p.length
    for (let i = 0; i + 1 < R.length; i++) {
      const lo = R[i], hi = R[i + 1], face = []
      for (let j = 0; j < n; j++) {
        const a = lo.p[j], b = lo.p[(j + 1) % n], c = hi.p[(j + 1) % n], d = hi.p[j]
        const A = [a[0], lo.y, a[1]], B = [b[0], lo.y, b[1]], C = [c[0], hi.y, c[1]], D = [d[0], hi.y, d[1]]
        const u = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], v = [D[0] - B[0], D[1] - B[1], D[2] - B[2]]
        const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...N) || 1
        face.push({ A, B, C, D, N: N.map(x => x / L) })
      }
      face.forEach((f, j) => {
        const ink = hi.hi ? [0, 1, 0] : undefined
        if (o.soft) {
          const p = face[(j + n - 1) % n].N, q = face[(j + 1) % n].N, m = (x, y) => [x[0] + y[0], x[1] + y[1], x[2] + y[2]]
          const l = m(p, f.N), r = m(f.N, q)
          this.quad(f.A, f.B, f.C, f.D, [l, r, r, l], ink, hi.hi ? 1 : 0)
        } else this.quad(f.A, f.B, f.C, f.D, f.N, ink, hi.hi ? 1 : 0)
      })
    }
    const cap = (r, up) => {
      if (r.p.length < 3) return
      const t = ShapeUtils.triangulateShape(r.p.map(q => new Vector2(...q)), [])
      for (const [a, b, c] of t) {
        const P = [a, b, c].map(i => [r.p[i][0], r.y, r.p[i][1]])
        const s = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2])
        if ((s > 0) === up) this.tri(P[0], P[1], P[2], [0, up ? 1 : -1, 0]); else this.tri(P[0], P[2], P[1], [0, up ? 1 : -1, 0])
      }
    }
    if (o.top !== false) cap(R[R.length - 1], true)
    if (o.low !== false) cap(R[0], false)
    return this
  }
  /** A plate: an outline with a thickness h, from y = 0 up. b: how wide the worn edge on top is. low: also one below. */
  plate(p, h, o = {}) {
    const b = o.b ?? Math.min(.12, h * .35), r = [{ y: 0, p }]
    if (o.low) { r[0].p = inset(p, b); r.push({ y: b, p: wound(p) }) } else r[0].p = wound(p)
    if (b > 0) r.push({ y: h - b, p: wound(p) }, { y: h, p: inset(p, b), hi: 1 }); else r.push({ y: h, p: wound(p) })
    return this.loft(r, { ...o, low: undefined })
  }
  /** A block w wide, h high and l long around its middle, with worn edges. foot: it stands on y = 0. */
  box(w, h, l, o = {}) {
    const b = o.b ?? Math.min(.12, Math.min(w, h, l) * .2), p = rect(w, l, b * .9)
    return this.at(0, o.foot ? 0 : -h / 2, 0, () => this.plate(p, h, { low: true, ...o, b }))
  }
  /**
   * A turned shape: prof = [[radius, along]...] from start to end, n sides, along 'y' (up), 'z' (forward) or 'x'.
   * soft: round along the axis too, as a dome. hi: the numbers of the steps that catch the light.
   */
  lathe(prof, o = {}) {
    this.#start(o)
    const n = o.n ?? 16, axis = o.axis ?? 'y', hi = new Set(o.hi ?? []), from = o.from ?? Math.PI / n
    const put = (r, y, a) => { const s = Math.sin(a) * r, c = Math.cos(a) * r; return axis === 'y' ? [s, y, c] : axis === 'z' ? [c, s, y] : [y, c, s] }
    const slope = i => { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1; return [(y1 - y0) / l, -(r1 - r0) / l] }
    const S = prof.slice(0, -1).map((_, i) => slope(i))
    for (let i = 0; i + 1 < prof.length; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]
      if (r0 === r1 && y0 === y1) continue
      const mix = (a, b) => (a && b ? [a[0] + b[0], a[1] + b[1]] : a ?? b), lo = o.soft ? mix(S[i - 1], S[i]) : S[i], up = o.soft ? mix(S[i], S[i + 1]) : S[i]
      const N = (s, a) => put(s[0], s[1], a)
      // a worn edge gets one line, on its outer side: it goes with the flatter of its neighbours
      const p = S[i - 1], q = S[i + 1], by = hi.has(i) ? (p && q ? (Math.abs(p[1]) > Math.abs(q[1]) ? p : q) : p ?? q) : undefined
      for (let j = 0; j < n; j++) {
        const a = from + j / n * Math.PI * 2, b = from + (j + 1) / n * Math.PI * 2
        const A = put(r0, y0, a), B = put(r0, y0, b), C = put(r1, y1, b), D = put(r1, y1, a)
        // on flat rings the line must not follow the fan
        this.quad(A, B, C, D, [N(lo, a), N(lo, b), N(up, b), N(up, a)], by && [N(by, a), N(by, b), N(by, b), N(by, a)], hi.has(i) ? 1 : 0)
      }
    }
    return this
  }
  /** A round bar along Z (or another axis), closed at both ends, with a worn edge. */
  rod(r, len, o = {}) { const b = Math.min(o.b ?? r * .16, len / 3); return this.lathe([[0, 0], [r - b, 0], [r, b], [r, len - b], [r - b, len], [0, len]], { axis: 'z', n: 12, hi: [1, 3], ...o }) }
  /** A pipe or cable through points. */
  tube(pts, r, o = {}) {
    this.#start(o, r * 2)
    const n = o.n ?? 8, P = [], V = pts.map(p => new Vector3(...p)), step = o.step ?? 6
    for (let i = 0; i + 1 < V.length; i++) for (let k = 0; k < (V.length > 2 ? step : 1); k++) P.push(spline(V, i, k / step))
    P.push(V[V.length - 1])
    let up = new Vector3(0, 1, 0), was = null
    P.forEach((p, i) => {
      const d = (P[i + 1] ?? p).clone().sub(P[i - 1] ?? p).normalize()
      if (Math.abs(d.dot(up)) > .95) up = new Vector3(1, 0, 0)
      const s = d.clone().cross(up).normalize(), u = s.clone().cross(d).normalize(); up = u
      const ring = Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2, q = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a)); return [p.clone().addScaledVector(q, r).toArray(), q.toArray()] })
      if (was) for (let j = 0; j < n; j++) { const a = was[j], b = was[(j + 1) % n], c = ring[(j + 1) % n], e = ring[j]; this.quad(b[0], a[0], e[0], c[0], [b[1], a[1], e[1], c[1]]) }
      was = ring
    })
    return this
  }
  /** Bolt heads at [x, y, z] places, pointing up (or along dir: 'x', 'z'). */
  bolts(places, r = .09, o = {}) { this.one(() => { for (const [x, y, z] of places) this.at(x, y, z, () => this.lathe([[r, 0], [r, r * .7], [0, r * .8]], { n: 6, axis: o.dir ?? 'y', m: 'metal', ...o })) }); return this }
  /** Short ink strokes on a surface that faces up: [[x, z, length, angle]...] at height y. */
  strokes(y, list, w = .05) { this.one(() => { for (const [x, z, l, a] of list) this.at(x, y, z, () => { this.#start({ m: 'ink' }); this.quad([-w / 2, .012, l / 2], [w / 2, .012, l / 2], [w / 2, .012, -l / 2], [-w / 2, .012, -l / 2], [0, 1, 0]) }, [0, a, 0]) }); return this }
  /** A grille: slats across a dark hole, w wide and l long, facing up. */
  grille(w, l, n = 5, o = {}) {
    this.plate(rect(w, l, .08), .1, { m: 'ink', b: 0 })
    this.one(() => { for (let i = 0; i < n; i++) this.at(0, .08, -l / 2 + (i + .5) * l / n, () => this.box(w * .94, .1, l / n * .5, { m: o.m ?? 'metal', b: .03 }), [.35, 0, 0]) })
    const t = .14
    for (const [x, z, a, b] of [[0, l / 2, w + t, t], [0, -l / 2, w + t, t], [w / 2, 0, t, l + t], [-w / 2, 0, t, l + t]]) this.at(x, 0, z, () => this.box(a, .22, b, { m: o.rim ?? 'frame', b: .04, foot: true }))
    return this
  }

  /** The finished geometry of each moving group: { name: { geo, pivot } }. */
  done() {
    this.#measure()
    const out = {}
    for (const [name, s] of Object.entries(this.subs)) {
      if (!s.p.length) continue
      const g = new BufferGeometry(), p = new Float32Array(s.p), [x, y, z] = s.pivot
      for (let i = 0; i < p.length; i += 3) { p[i] -= x; p[i + 1] -= y; p[i + 2] -= z }
      g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(s.n), 3))
      g.setAttribute('inkN', new BufferAttribute(new Float32Array(s.k), 3)); g.setAttribute('info', new BufferAttribute(new Float32Array(s.i), 3)); g.setAttribute('thick', new BufferAttribute(new Float32Array(s.w), 1))
      g.computeBoundingBox(); g.computeBoundingSphere()
      out[name] = { geo: g, pivot: s.pivot, clear: s.clear }
    }
    return out
  }
}

function spline(V, i, t) {
  const a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
  return new Vector3(f('x'), f('y'), f('z'))
}
