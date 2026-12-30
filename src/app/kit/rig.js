// Puts a unit together from its parts: every part is its own group, so it can be lit up, swapped, pulled apart and moved.
import { Group, Mesh, InstancedMesh, Matrix4, Vector3, Quaternion, Euler, Box3 } from 'three'
import { Kit } from './shape.js'
import { paintOf, clearOf, CLEAR_LAYER } from './ink.js'

export class Rig {
  constructor(side, paint = side) { this.side = side; this.paint = paint; this.group = new Group(); this.parts = new Map(); this.sockets = {}; this.tick = []; this.clears = [] }
  mat(tag) {
    let p = this.parts.get(tag)
    if (!p) this.parts.set(tag, p = { tag, mat: paintOf(this.paint), groups: [], away: new Vector3() })
    return p
  }
  /** A bare joint to hang parts on: it can turn. */
  node(parent, at = [0, 0, 0], rot = [0, 0, 0], scale = 1) { const g = new Group(); g.position.set(...at); g.rotation.set(rot[0], rot[1], rot[2], 'YXZ'); g.scale.setScalar(scale); (parent ?? this.group).add(g); return g }
  /** Builds a part with a Kit. tag: whose part it is ('body', 'drive', 'main', 'front'...). Returns its group and its moving groups. */
  add(tag, parent, build, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
    const p = this.mat(tag), g = this.node(parent, at, rot, scale), k = new Kit(), more = build(k) ?? {}, move = {}
    for (const [name, { geo, pivot, clear }] of Object.entries(k.done())) {
      const m = new Mesh(geo, clear ? clearOf(this.paint, clear) : p.mat); m.position.set(...pivot); m.userData.tag = tag; g.add(m)
      if (clear) { m.layers.set(CLEAR_LAYER); this.clears.push(m) } else if (name) { move[name] = m; m.userData.home = m.position.clone() }
    }
    p.groups.push(g); if (k.mouths) g.userData.mouths = k.mouths
    return { group: g, move, ...more }
  }
  /** Many copies of one small shape, such as the links of a track. place(i, n, shift) gives [x, y, z, angle about x]. */
  chain(tag, parent, n, build, place) {
    const p = this.mat(tag), k = new Kit(); build(k); const { '': { geo } } = k.done(), m = new InstancedMesh(geo, p.mat, n), q = new Quaternion(), e = new Euler(), v = new Vector3(), one = new Vector3(1, 1, 1), M = new Matrix4()
    m.frustumCulled = false; m.userData.tag = tag; parent.add(m); p.groups.push(m)
    const set = shift => { for (let i = 0; i < n; i++) { const [x, y, z, a] = place(i, n, shift); m.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromEuler(e.set(a, 0, 0)), one)) } m.instanceMatrix.needsUpdate = true }
    set(0); return { mesh: m, set }
  }
  /** What the unit moves on: from the list of drives. Returns { top, half, tw, out }: the height of the hull's shoulders, the middle and width of a track, and the half width over all. */
  drive(u, o = {}) { return (this.drives[u.base] ?? this.drives.tracks)(this, u, o) }
  box(exact = false) { this.group.updateMatrixWorld(true); return new Box3().setFromObject(this.group, exact) }
  dispose() { this.group.traverse(o => { o.geometry?.dispose(); o.dispose?.() }); for (const p of this.parts.values()) p.mat.dispose(); for (const m of this.clears) m.material.dispose() }
}

/** The loop of a track seen from the side: circles [[z, y, r]...] in order, as a function from 0..1 to [y, z, angle]. */
export function loop(circles) {
  // straight runs between the outer tangents of neighbouring wheels, and arcs around the wheels
  const n = circles.length, seg = []
  const tan = (a, b) => { const dz = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dz, dy), base = Math.atan2(dy, dz), off = Math.acos(Math.max(-1, Math.min(1, (a[2] - b[2]) / d))); const t = base + off; return { p: [a[0] + Math.cos(t) * a[2], a[1] + Math.sin(t) * a[2]], q: [b[0] + Math.cos(t) * b[2], b[1] + Math.sin(t) * b[2]], t } }
  const T = circles.map((c, i) => tan(c, circles[(i + 1) % n]))
  for (let i = 0; i < n; i++) {
    const s = T[i], next = T[(i + 1) % n], c = circles[(i + 1) % n]
    seg.push({ k: 'line', a: s.p, b: s.q, len: Math.hypot(s.q[0] - s.p[0], s.q[1] - s.p[1]), t: s.t })
    let turn = next.t - s.t; while (turn > 1e-6) turn -= Math.PI * 2; while (turn < -Math.PI * 2) turn += Math.PI * 2
    seg.push({ k: 'arc', c, from: s.t, turn, len: Math.abs(turn) * c[2] })
  }
  const all = seg.reduce((x, s) => x + s.len, 0)
  return { length: all, at(u) {
    let d = ((u % 1) + 1) % 1 * all
    for (const s of seg) {
      if (d <= s.len || s === seg[seg.length - 1]) {
        if (s.k === 'line') { const k = s.len ? d / s.len : 0; return [s.a[1] + (s.b[1] - s.a[1]) * k, s.a[0] + (s.b[0] - s.a[0]) * k, s.t] }
        const t = s.from + s.turn * (s.len ? d / s.len : 0); return [s.c[1] + Math.sin(t) * s.c[2], s.c[0] + Math.cos(t) * s.c[2], t]
      }
      d -= s.len
    }
  } }
}
