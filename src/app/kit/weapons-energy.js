// The energy weapons. Each is one mechanism in three shapes: cast (soviet), machined (allied), folded (empire).
// Same rules as weapons.js: the root is at 0,0,0, it points along +Z, and it is sized for a medium turret.
import { rect, oval, inset, both } from './shape.js'

export const weapons = {}

// ---------------------------------------------------------------- tools of this file
const { PI, sin, cos, hypot, min } = Math, TAU = PI * 2
const isRed = f => f === 'soviet' || f === 'sand', isBlue = f => f === 'allied'
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], over = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const mid = r => [0, 1, 2].map(i => r.reduce((s, p) => s + p[i], 0) / r.length)

/** n copies around the line of fire. The up of each copy points outwards. */
const turn = (k, n, fn, from = 0) => { for (let i = 0; i < n; i++) k.at(0, 0, 0, () => fn(i), [0, 0, from + i / n * TAU]) }
/** Starts a new piece with surface m, for bare triangles. */
const begin = (k, m) => k.loft([{ y: 0, p: [[0, 0], [0, 0], [0, 0]] }], { m, top: false, low: false })
/** A six-sided outline, pointed at the left and right. */
const hex = (r, h = r) => oval(r, h, 6, PI / 2)
/** A body along the line of fire through outlines of [x, y]: rings = [{ z, p, hi }]. */
const along = (k, rings, o) => k.at(0, 0, 0, () => k.loft(rings.map(({ z, p, hi }) => ({ y: z, p: p.map(([x, y]) => [x, -y]), hi })), o), [PI / 2, 0, 0])
/** A bar along the line of fire from a to b, with worn edges. to: how big its front is. */
const bar = (k, p, a, b, o = {}) => {
  const e = o.b ?? .1, s = o.to ?? 1, q = p.map(([x, y]) => [x * s, y * s])
  along(k, [{ z: a, p: inset(p, e) }, { z: a + e, p: inset(p, 0) }, { z: b - e, p: inset(q, 0) }, { z: b, p: inset(q, e), hi: true }], o)
}
/** A hollow frame along the line of fire, t thick, with a floor at depth d. */
const hood = (k, p, a, b, o = {}) => {
  const e = o.b ?? .08, s = o.to ?? 1, q = p.map(([x, y]) => [x * s, y * s]), t = o.t ?? .2
  along(k, [{ z: a, p: inset(p, e) }, { z: a + e, p: inset(p, 0) }, { z: b - e, p: inset(q, 0) }, { z: b, p: inset(q, e), hi: true }, { z: b, p: inset(q, t) }, { z: b - (o.d ?? .4), p: inset(q, t + .02) }], o)
}
/** A flat ring around the line of fire, from z on, w wide. */
const band = (k, r, z, w, o = {}) => k.lathe([[r * .7, z], [r - .05, z], [r, z + .05], [r, z + w - .05], [r - .05, z + w], [r * .7, z + w]], { axis: 'z', n: 16, hi: [3], ...o })
/** A ring with a round section. */
const donut = (k, R, r, o = {}) => { const n = o.sides ?? 8; k.lathe(Array.from({ length: n + 1 }, (_, i) => { const a = -PI + i / n * TAU; return [R + r * cos(a), r * sin(a)] }), { axis: 'z', n: 22, soft: true, ...o }) }
/** A lit ball with a hot spot on the side of the sun. from, to: which part of it, 0 at the back, 1 at the front. */
const ball = (k, r, o = {}) => k.one(() => {
  const cap = (q, a, b, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [Math.max(0, q * sin(t)), -q * cos(t)] })
  k.lathe(cap(r, (o.from ?? 0) * PI, PI, 9), { axis: o.axis ?? 'z', soft: true, m: o.m ?? 'glow', n: 20 })
  if (o.spot === false) return
  k.at(0, 0, 0, () => k.lathe(cap(r * 1.03, PI - .5, PI, 3), { soft: true, m: 'accent', n: 12 }), o.look ?? [.5, 0, .5])
  k.at(0, 0, 0, () => k.lathe(cap(r * 1.03, PI - .13, PI, 2), { soft: true, m: 'accent', n: 8 }), o.look2 ?? [.95, .3, .95])
})
/** More steps on a curved path of numbers. */
const curve = (P, n = 4) => {
  const out = [], f = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) out.push(P[i].map((_, x) => f((P[i - 1] ?? P[i])[x], P[i][x], P[i + 1][x], (P[i + 2] ?? P[i + 1])[x], j / n)))
  return [...out, P[P.length - 1]]
}
/** A skin over cross-sections, each a list of as many [x, y, z]. edge: { strip: the strip whose line it follows } are the worn edges. dir: which way they go. */
const skin = (k, rings, o = {}) => {
  begin(k, o.m ?? 'main')
  const n = rings[0].length, dir = o.dir ?? less(mid(rings[1]), mid(rings[0])), c = mid(rings[0]), w = [0, 0, 0]
  rings[0].forEach((p, j) => over(less(p, c), less(rings[0][(j + 1) % n], c)).forEach((x, i) => { w[i] += x }))
  const back = w[0] * dir[0] + w[1] * dir[1] + w[2] * dir[2] < 0
  for (let i = 0; i + 1 < rings.length; i++) {
    const A = rings[i], B = rings[i + 1], N = A.map((a, j) => { const b = A[(j + 1) % n], v = over(less(B[(j + 1) % n], a), less(B[j], b)); return back ? v.map(x => -x) : v })
    A.forEach((a, j) => {
      const q = (j + 1) % n, by = o.edge?.[j]
      if (hypot(...N[j]) < 1e-9 || (o.only && !o.only.includes(j))) return
      if (back) k.quad(A[q], a, B[j], B[q], N[j], by === undefined ? undefined : N[by], by === undefined ? 0 : 1); else k.quad(a, A[q], B[q], B[j], N[j], by === undefined ? undefined : N[by], by === undefined ? 0 : 1)
    })
  }
  if (o.ends === false) return
  for (const [r, s] of [[rings[0], !back], [rings[rings.length - 1], back]]) { const m = mid(r); r.forEach((p, j) => { const q = r[(j + 1) % n]; if (s) k.tri(m, q, p); else k.tri(m, p, q) }) }
}
/** The way out from a path [[y, z]...] at step i: [y, z]. */
const off = (P, i) => { const a = P[i - 1] ?? P[i], b = P[i + 1] ?? P[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
/** A curved bar above the line of fire: path = [[y, z, width, thickness]...]. The side away from the line has worn edges. */
const arm = (k, path, o = {}) => skin(k, path.map(([y, z, w, t], i) => {
  const [a, c] = off(path, i), b = min(o.b ?? .1, t * .35, w * .3)
  return [[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2 - b], [w / 2 - b, t / 2], [-w / 2 + b, t / 2], [-w / 2, t / 2 - b]].map(([u, v]) => [u, y + a * v, z + c * v])
}), { edge: { 2: 3, 4: 3 }, ...o })
/** A folded petal on such a path: a ridge along its middle, and a V cut in the tip. inner: the surface of its inside. */
const petal = (k, path, o = {}) => {
  const R = path.map(([y, z, w, t], i) => {
    const [a, c] = off(path, i), last = i === path.length - 1, cut = last ? o.cut ?? .25 : 0, fold = (o.fold ?? .12) * (last ? .4 : 1)
    return [[-w / 2, t / 2], [0, t / 2 + fold], [w / 2, t / 2], [w / 2, -t / 2], [0, -t / 2 + fold], [-w / 2, -t / 2]].map(([u, v], j) => { const s = j === 1 || j === 4 ? cut : 0; return [u, y + a * v + c * s, z + c * v - a * s] })
  })
  if (o.inner) skin(k, R, { ends: false, only: [3, 4], m: o.inner })
  skin(k, R, { edge: { 2: 1, 5: 0 }, ends: false, only: o.inner ? [0, 1, 2, 5] : undefined, ...o })
  const e = R[R.length - 1]; k.quad(e[0], e[1], e[4], e[5]); k.quad(e[1], e[2], e[3], e[4]); k.quad(e[1], e[0], e[5], e[4]); k.quad(e[2], e[1], e[4], e[3])
}
/** A cut crystal along Y: rings = [[radius, height]...], every facet its own piece. m(ring, side) names its surface. plain: no lines inside, for small ones. */
const gem = (k, rings, n, m, o = {}) => {
  const P = rings.map(([r, y], i) => Array.from({ length: n }, (_, j) => { const a = (o.from ?? 0) + j / n * TAU; return [sin(a) * r * (o.sx ?? 1), y + (o.skew ?? 0) * cos(a) * r, cos(a) * r] }))
  const ink = o.plain ? [0, 1, 0] : undefined, all = () => {
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) {
      const q = (j + 1) % n; begin(k, m(i, j))
      if (rings[i + 1][0] < 1e-6) k.tri(P[i][j], P[i][q], P[i + 1][j], undefined, ink)
      else k.quad(P[i][j], P[i][q], P[i + 1][q], P[i + 1][j], over(less(P[i + 1][q], P[i][j]), less(P[i + 1][j], P[i][q])), ink)
    }
  }
  if (o.plain) k.one(all); else all()
}
/** The joint in the turret: a cast bowl, a machined block, or a folded six-sided plate. s: how big. */
const joint = (k, f, s = 1) => {
  if (isRed(f)) {
    k.lathe([[0, -.6], [1.14 * s, -.6], [1.22 * s, 0], [1.16 * s, .35], [.98 * s, .62], [0, .62]], { axis: 'z', n: 16, soft: false, hi: [3] })
    k.lathe([[1.19 * s, -.12], [1.32 * s, -.08], [1.32 * s, .1], [1.17 * s, .14]], { axis: 'z', n: 16, m: 'trim' })
  } else if (isBlue(f)) {
    k.at(0, 0, .1, () => k.box(2.3 * s, 1.5 * s, 1.1, { b: .2 }))
    k.lathe([[.9 * s, .5], [.9 * s, .86], [.8 * s, .94], [0, .94]], { axis: 'z', n: 20, m: 'frame', hi: [1] })
  } else {
    bar(k, hex(1.42 * s, 1.02 * s), -.45, .3, { m: 'frame', b: .12 })
    bar(k, hex(1.12 * s, .84 * s), .2, .72, { b: .12 })
  }
}
/** One flat facet, its own piece, that looks towards out. */
const facet = (k, m, P, out) => {
  const N = over(less(P[1], P[0]), less(P[2], P[0])), back = N[0] * out[0] + N[1] * out[1] + N[2] * out[2] < 0, Q = back ? [...P].reverse() : P, n = back ? N.map(x => -x) : N
  begin(k, m); if (Q.length === 3) k.tri(...Q, n); else k.quad(...Q, n)
}
/** A long glass blade along +Z, w wide, h high, with a slanted end. */
const blade = (k, L, w, h) => {
  const a = [-w * .3, 0, 0], b = [w * .3, 0, 0], c = [-w / 2, 0, L * .4], d = [w / 2, 0, L * .4], e = [-w * .42, 0, L * .78], g = [w * .3, 0, L]
  const r = [0, h * .7, .1], s = [0, h, L * .42], t = [-w * .06, h * .7, L * .74]
  for (const y of [1, -1]) {
    const v = p => [p[0], p[1] * y, p[2]], u = [0, y, 0]
    facet(k, 'glow', [a, c, s, r].map(v), u); facet(k, 'glow', [c, e, t, s].map(v), u); facet(k, 'glass', [b, d, s, r].map(v), u); facet(k, 'glass', [d, g, t, s].map(v), u); facet(k, 'accent', [e, g, t].map(v), u)
  }
  facet(k, 'glass', [a, b, [0, h * .7, .1]], [0, 0, -1])
}
/** A dish that faces forward: its bowl, rim and mirror. */
const mirror = (k, r, o = {}) => {
  const n = o.n ?? 16
  k.lathe([[0, -.42], [r * .5, -.36], [r * .95, -.06], [r, .02]], { axis: 'z', n, m: o.back ?? 'frame', soft: n > 8 })
  k.lathe([[r * .94, -.04], [r * 1.08, 0], [r * 1.08, .16], [r * .98, .22], [r * .84, .22], [r * .84, .1]], { axis: 'z', n, m: o.rim ?? 'trim', hi: [2] })
  k.lathe([[r * .88, .14], [r * .5, .02], [0, -.04]], { axis: 'z', n, m: 'glass' })
}

// ---------------------------------------------------------------- laser: block, fins, housing, rings, lens
weapons.laser = (k, f) => {
  const red = isRed(f), blue = isBlue(f), len = red ? 8.1 : blue ? 9.8 : 9
  joint(k, f, red ? 1.05 : 1)
  if (red) {
    // power block with a pair of storage drums
    k.lathe([[.95, .5], [1.22, .7], [1.22, 1.9], [1.1, 2.05], [.6, 2.05]], { axis: 'z', n: 16, hi: [2] })
    k.mirror(() => k.at(1.28, .12, .62, () => { k.lathe([[0, 0], [.4, 0], [.48, .08], [.48, 1.5], [.4, 1.6], [0, 1.6]], { axis: 'z', n: 14, m: 'panel', hi: [1, 3] }); for (const z of [.3, 1.05]) k.lathe([[.47, z], [.55, z + .02], [.55, z + .2], [.47, z + .22]], { axis: 'z', n: 14, m: 'trim' }) }))
    // cooling discs on a neck
    k.lathe([[.72, 2], [.72, 3.7]], { axis: 'z', m: 'frame' })
    for (let i = 0; i < 3; i++) band(k, 1.14 - i * .04, 2.22 + i * .48, .28, { m: 'metal' })
    // square housing, cast, with a lit slot between two rows of bolts
    bar(k, rect(1.95, 1.75, .38), 3.6, 5.5, { b: .14 })
    k.at(0, .84, 4.55, () => { k.box(.86, .2, 1.4, { m: 'frame', b: .06 }); k.at(0, .1, 0, () => k.box(.4, .06, 1, { m: 'glow', b: 0 })) })
    k.mirror(() => k.bolts([[.6, .87, 4], [.6, .87, 5.1]], .1, { m: 'trim' }))
    k.mirror(() => k.tube([[.95, .75, 1.75], [1.25, 1.12, 2.4], [1.2, 1.1, 3.4], [.93, .55, 4.2]], .15, { m: 'rubber' }))
  } else if (blue) {
    // power block: a wedge with three swept fins at each side
    const p = both([[.62, 2.9], [1.15, 1.7], [1.15, .2], [.9, 0]])
    k.at(0, -.62, 0, () => k.loft([{ y: 0, p: inset(p, .12) }, { y: .2, p: inset(p, 0) }, { y: 1.1, p: inset(p, 0) }, { y: 1.36, p: inset(p, .26), hi: true }]))
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.72, -.18 + i * .02, 2.75 - i * .62, () => k.plate([[0, 0], [1.5 - i * .12, -.95], [1.5 - i * .12, -1.42], [0, -.44]], .3, { m: i % 2 ? 'accent' : 'main', b: .08, low: true })) })
    // long square housing with slanted lit slots
    bar(k, rect(1.25, 1.2, .2), 2.4, 6.9, { b: .12 })
    bar(k, rect(1.45, 1.4, .24), 2.9, 3.4, { m: 'frame' }); bar(k, rect(1.45, 1.4, .24), 6.3, 6.75, { m: 'frame' })
    k.one(() => { for (let i = 0; i < 3; i++) k.at(0, .6, 4.05 + i * .75, () => k.plate([[-.36, .02], [.36, .3], [.36, -.02], [-.36, -.3]], .05, { m: 'glow', b: 0 })) })
    k.mirror(() => k.tube([[.55, .5, 1.9], [.95, .62, 2.4], [.98, .5, 3.6], [.62, .2, 4.4]], .12, { m: 'rubber' }))
  } else {
    // power block: a six-sided box between two frames
    bar(k, hex(1.12, .9), .6, 2.1); bar(k, hex(1.3, 1.04), 1.95, 2.25, { m: 'frame', b: .08 })
    k.at(0, .86, 1.3, () => k.plate([[-.4, -.6], [.4, -.6], [.6, 0], [.3, .55], [0, .3], [-.3, .55], [-.6, 0]], .16, { m: 'panel' }))
    bar(k, hex(.62, .5), 2.2, 4, { m: 'glow' })
    for (let i = 0; i < 3; i++) bar(k, hex(1.24 - i * .14, 1.04 - i * .12), 2.46 + i * .5, 2.72 + i * .5, { m: 'panel', b: .06 })
    // housing with a narrow waist
    const h = hex(.86, .72)
    along(k, [{ z: 3.95, p: inset(h, .1) }, { z: 4.05, p: inset(h, 0) }, { z: 4.9, p: inset(h, .24) }, { z: 5.8, p: inset(h, .04) }, { z: 5.92, p: inset(h, .14), hi: true }])
    k.mirror(() => k.tube([[.8, .5, 1.9], [1.25, .3, 2.7], [1.05, .05, 3.8], [.5, .05, 4.8]], .1, { m: 'rubber' }))
  }
  // from here on it slides back: the lit core, three rings, and the lens in its hood
  const z = red ? 5.45 : blue ? 6.85 : 5.85, r = red ? .5 : blue ? .36 : .36
  k.moving('recoil', [0, 0, 0], () => {
    k.lathe([[r, z - .3], [r, len - .7]], { axis: 'z', m: 'glow' })
    for (let i = 0; i < 3; i++) {
      if (red) band(k, 1.02 - i * .13, z + .2 + i * .52, .26, { m: 'trim' })
      else if (blue) band(k, .84 - i * .1, z + .2 + i * .58, .28, { m: i === 1 ? 'accent' : 'metal' })
      else bar(k, hex(.84 - i * .1, .74 - i * .09), z + .2 + i * .62, z + .46 + i * .62, { m: 'frame', b: .07 })
    }
    k.at(0, 0, len, () => {
      if (red) {
        hood(k, rect(1.9, 1.75, .5), -.95, -.1, { t: .26, d: .3, to: 1.12 })
        k.at(0, 1, -.5, () => k.box(1.5, .2, .8, { m: 'trim', b: .06 }), [.09, 0, 0])
      } else if (blue) {
        hood(k, rect(1.6, 1.55, .28), -1, 0, { t: .2, d: .3, to: 1.16, m: 'main' })
        k.mirror(() => k.at(.95, -.36, -.8, () => k.plate([[-.06, 0], [.18, -.1], [.26, .8], [.04, 1.5], [-.06, .8]], .72, { m: 'trim', b: .07, low: true })))
        k.at(0, .9, -.55, () => k.plate([[-.5, -.4], [.5, -.4], [.62, .3], [0, .12], [-.62, .3]], .16, { m: 'trim', b: .05 }))
      } else {
        hood(k, hex(.86, .8), -.9, -.05, { t: .16, d: .3, to: 1.2, m: 'frame' })
        turn(k, 3, () => petal(k, curve([[.7, -1.15, .5, .14], [1.02, -.75, .8, .14], [1.16, -.2, .72, .14], [1.5, .3, .36, .1]], 3), { m: 'trim', cut: .24, fold: .12 }), PI / 3)
      }
      k.at(0, 0, -.3, () => ball(k, red ? .86 : blue ? .78 : .74, { from: .35 }))
    })
  })
  return { mouth: [[0, 0, len + .4]], len }
}

// ---------------------------------------------------------------- prism: a cut crystal in claws, lit by a mirror on an arm
/** The surfaces of the big crystal's facets, ring by ring: dark ones make it look cut. */
const cut6 = [['dark', 'dark', 'glow', 'accent', 'dark', 'glow'], ['dark', 'glow', 'glass', 'glow', 'glow', 'dark'], ['dark', 'dark', 'glow', 'accent', 'glow', 'dark']]
weapons.prism = (k, f) => {
  const red = isRed(f), blue = isBlue(f)
  joint(k, f, red ? 1.08 : 1)
  if (red) {
    // one huge crystal, tilted up, in three cast claws
    k.at(0, .1, 1, () => {
      k.lathe([[.8, -.9], [1.2, -.4], [1.3, .3], [1.22, .55], [.9, .55], [.8, .3], [0, .3]], { axis: 'z', n: 16, hi: [2] })
      k.lathe([[1.24, -.3], [1.4, -.26], [1.4, .02], [1.28, .06]], { axis: 'z', n: 16, m: 'trim' })
      k.at(0, 0, .3, () => gem(k, [[.62, 0], [1.22, 1.35], [1.06, 2.7], [0, 4.5]], 6, (i, j) => cut6[i][(j + (red ? 0 : 1)) % 6].replace('dark', red ? 'trim' : 'panel')), [PI / 2, 0, 0])
      turn(k, 3, () => {
        arm(k, curve([[1, .1, .86, .5], [1.5, .8, .8, .52], [1.66, 1.8, .64, .46], [1.42, 2.7, .46, .36]], 3))
        arm(k, curve([[1.6, 2.15, .66, .5], [1.5, 2.75, .52, .42], [1.1, 3.35, .24, .2]], 3), { m: 'trim' })
      }, PI)
    }, [-.3, 0, 0])
    arm(k, curve([[.7, -.1, .7, .4], [1.7, -.45, .56, .36], [2.5, -.25, .46, .34], [2.95, .3, .4, .3]], 3), { m: 'frame' })
    k.at(0, 2.95, .55, () => mirror(k, 1.02, { back: 'main' }), [-.2, 0, 0])
  } else if (blue) {
    // a fan of five glass blades, spread like feathers, held by an arc
    k.at(0, -.45, 1.1, () => k.plate([...Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 + i / 12 * PI; return [sin(a) * 1.45, cos(a) * 1.3 + .1] }), [1.2, -.5], [-1.2, -.5]], .95, { b: .2 }))
    k.at(0, .35, .8, () => {
      for (let i = -2; i <= 2; i++) k.at(0, 0, 0, () => k.at(0, 0, .9, () => blade(k, 5.7 - Math.abs(i) * .6, 1.42, .46)), [-.12, i * .43, 0])
      const arc = (r, a) => Array.from({ length: 13 }, (_, i) => { const t = -a + i / 12 * a * 2; return [sin(t) * r, cos(t) * r] })
      for (const [y, h] of [[-.56, .5], [.34, .26]]) k.at(0, y, 0, () => k.plate([...arc(3, 1.12), ...arc(2.5, 1.12).reverse()], h, { m: 'frame', b: .08, low: true }), [-.12, 0, 0])
      // a yellow clip over each blade
      for (let i = -2; i <= 2; i++) k.at(0, 0, 0, () => k.at(0, .58, 2.75, () => k.box(.42, .24, .72, { m: 'trim', b: .06 })), [-.12, i * .43, 0])
      k.mirror(() => k.at(0, -.28, 0, () => k.at(0, 0, 1.6, () => k.box(.44, .5, 2.2, { b: .1 })), [-.12, 1.14, 0]))
    })
    k.mirror(() => k.at(.42, 0, 0, () => arm(k, [[.4, .7, .2, .36], [1.5, .1, .2, .32], [2.05, .3, .2, .3]], { m: 'frame' })))
    k.at(0, 1.95, .55, () => mirror(k, .86, { n: 20, rim: 'trim', back: 'main' }), [-.2, 0, 0])
  } else {
    // a long crystal with five shards around its foot, in a six-sided cup of petals
    k.at(0, .1, .9, () => {
      bar(k, hex(1.05, .95), -.7, .5, { m: 'frame' }); bar(k, hex(1.2, 1.08), .1, .42, { m: 'panel', b: .07 })
      k.at(0, 0, .3, () => gem(k, [[.5, 0], [.8, 1.2], [.66, 3.5], [0, 5.2]], 6, (i, j) => cut6[i][(j + (red ? 0 : 1)) % 6].replace('dark', red ? 'trim' : 'panel')), [PI / 2, 0, 0])
      turn(k, 5, i => {
        k.at(0, .5, .35, () => gem(k, [[.26, 0], [.54, .8], [0, 2.9]], 4, (a, j) => ['panel', 'glow', 'glow', 'panel'][(j + a) % 4], { from: PI / 4 }), [PI / 2 - .72, 0, 0])
      })
      turn(k, 5, () => petal(k, curve([[.86, -.3, .7, .16], [1.24, .2, .9, .16], [1.5, .8, .7, .16], [1.9, 1.2, .3, .1]], 2), { m: 'frame', fold: .14, cut: .2 }), PI / 5)
    }, [-.34, 0, 0])
    arm(k, curve([[.6, 0, .46, .3], [1.6, -.6, .4, .28], [2.7, -.7, .32, .26], [3.3, -.1, .26, .22]], 3), { m: 'frame' })
    k.at(0, 3.2, .15, () => mirror(k, .9, { n: 6, rim: 'trim' }), [-.25, 0, 0])
  }
  const [y, z] = red ? [1.7, 5.9] : blue ? [1, 7.2] : [2, 6.1]
  return { mouth: [[0, y, z]], len: z }
}

// ---------------------------------------------------------------- tesla: transformer, insulators, winding, and a lit top. No barrel
weapons.tesla = (k, f) => {
  const red = isRed(f), blue = isBlue(f)
  joint(k, f, 1)
  /** A stack of pale ceramic discs from y up. */
  const discs = (r, y, n, step = .32, m = 'accent') => { for (let i = 0; i < n; i++) k.lathe([[r * .62, y + i * step], [r, y + .04 + i * step], [r, y + .15 + i * step], [r * .62, y + (i + 1) * step]], { n: 16, m, hi: [2] }) }
  /** Thick turns of wire around a core. */
  const winding = (r, y, n, t, m = 'trim') => { k.lathe([[r - .02, y], [r - .02, y + n * t * 2]], { n: 14, m: 'frame' }); for (let i = 0; i < n; i++) k.at(0, y + t + i * t * 2, 0, () => donut(k, r, t, { axis: 'y', m, sides: 6, n: 16 })) }
  let y, z
  if (red) {
    k.at(0, -.8, 1.75, () => {
      // the transformer: a squat cast box with ribs, and two drums of oil
      const p = rect(2.9, 2.7, .7)
      k.loft([{ y: 0, p: inset(p, .15) }, { y: .25, p: inset(p, 0) }, { y: 1, p: inset(p, .08) }, { y: 1.18, p: inset(p, .3), hi: true }])
      k.mirror(() => k.one(() => { for (let i = 0; i < 4; i++) k.at(1.5, .55, -.66 + i * .44, () => k.box(.5, .8, .2, { m: 'metal', b: .04 })) }))
      k.lathe([[1.16, 1.08], [1.16, 1.34], [1.06, 1.42], [.6, 1.42]], { n: 18, m: 'trim', hi: [1] })
      discs(1.02, 1.4, 2, .36)
      winding(.74, 2.1, 4, .19)
      discs(.86, 3.6, 1, .36)
      k.at(0, 4.25, 0, () => donut(k, 1.22, .36, { axis: 'y', m: 'trim', n: 24 }))
      k.lathe([[.5, 3.9], [1, 4.1], [1, 4.3], [.5, 4.5], [.4, 4.7]], { n: 16, m: 'frame' })
      k.at(0, 5.2, 0, () => ball(k, .78, { axis: 'y' }))
      // four earth prongs, bent towards the ring
      k.around(4, () => arm(k, curve([[.7, 1.2, .5, .34], [1.7, 1.75, .44, .32], [2.9, 1.95, .36, .28], [3.7, 1.75, .2, .16]], 3), { m: 'main' }), PI / 4)
    }, [.1, 0, 0])
    y = 4; z = 2.3
  } else if (blue) {
    // the coil leans forward and carries a big lit ring
    const p = both([[.7, 2.3], [1.25, 1.3], [1.25, -.6], [1, -.9]])
    k.at(0, -.8, 1.1, () => {
      k.loft([{ y: 0, p: inset(p, .14) }, { y: .25, p: inset(p, 0) }, { y: 1.1, p: inset(p, .06) }, { y: 1.35, p: inset(p, .3), hi: true }])
      k.mirror(() => { for (let i = 0; i < 3; i++) k.at(1.1, .35, 1.15 - i * .55, () => k.plate([[0, 0], [1.05 - i * .1, -.66], [1.05 - i * .1, -1.06], [0, -.38]], .42, { m: i === 1 ? 'accent' : 'main', b: .08, low: true })) })
    })
    k.at(0, .25, 1.35, () => {
      k.lathe([[.98, -.3], [.98, .2], [.88, .3], [.5, .3]], { n: 20, m: 'frame', hi: [1] })
      discs(.8, .28, 2, .32)
      winding(.52, .9, 5, .16)
      k.lathe([[.5, 2.45], [.8, 2.6], [.8, 2.9], [.66, 3], [0, 3]], { n: 20, m: 'main', hi: [2] })
      k.around(3, () => arm(k, curve([[2.7, .6, .5, .3], [2.75, 1.25, .5, .3], [3.3, 1.66, .46, .28], [4, 1.62, .3, .2]], 3)), PI)
      k.lathe([[.46, 3], [.4, 5], [.3, 5.2]], { n: 14, m: 'frame' })
      for (let i = 0; i < 3; i++) k.at(0, 3.42 + i * .76, 0, () => donut(k, 1.3 - i * .3, .23 - i * .02, { axis: 'y', m: 'glow', n: 26 }))
      k.at(0, 5.45, 0, () => ball(k, .46, { axis: 'y', m: 'trim' }))
    }, [.62, 0, 0])
    y = 4.4; z = 4.6
  } else {
    // a tower of folded roofs, each smaller, with five fingers around the ball
    const roof = (r, y0, h, m = 'main') => {
      const ring = (s, yy, up) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, c = i % 2 === 0; return [sin(a) * s * (c ? 1 : .84), yy + (c ? up : 0), cos(a) * s * (c ? 1 : .84)] })
      skin(k, [ring(r * .5, y0, 0), ring(r * .98, y0 - .06, r * .2), ring(r, y0 + .1, r * .2), ring(r * .42, y0 + h, 0)], { m, dir: [0, 1, 0], ends: false, edge: { 0: 0 } })
    }
    k.at(0, -.8, 1.6, () => {
      const p = oval(1.55, 1.55, 6)
      k.loft([{ y: 0, p: inset(p, .16) }, { y: .2, p: inset(p, 0) }, { y: .8, p: inset(p, .04) }, { y: .95, p: inset(p, .2), hi: true }], { m: 'frame' })
      k.around(6, () => k.at(0, .5, 1.32, () => k.box(.8, .36, .12, { m: 'main', b: .05 })), PI / 6)
      roof(1.72, 1.02, .62); winding(.6, 1.5, 2, .17)
      roof(1.38, 2.2, .56, 'panel'); winding(.48, 2.62, 2, .16)
      roof(1.06, 3.26, .5)
      k.lathe([[.3, 3.6], [.5, 3.85], [.5, 4], [0, 4]], { n: 6, m: 'frame' })
      k.around(5, () => petal(k, curve([[3.8, .3, .4, .12], [4.05, .75, .56, .12], [4.6, 1.02, .5, .12], [5.2, .86, .3, .1]], 2), { m: 'frame', fold: .08, cut: .18 }))
      k.at(0, 4.72, 0, () => ball(k, .74, { axis: 'y' }))
    })
    y = 3.9; z = 1.8
  }
  return { mouth: [[0, y, z]], len: z }
}

// ---------------------------------------------------------------- plasma: a caged sphere, magnet coils, three claws
weapons.plasma = (k, f) => {
  const red = isRed(f), blue = isBlue(f), len = red ? 7.2 : blue ? 8.2 : 7.8
  joint(k, f, red ? 1.08 : 1)
  if (red) {
    k.lathe([[.9, .5], [1.3, .7], [1.3, 1.1], [1.1, 1.3], [.7, 1.3]], { axis: 'z', n: 16, m: 'trim', hi: [2] })
    k.at(0, 0, 2.35, () => ball(k, 1.24))
    turn(k, 6, () => arm(k, curve([[1.05, 1, .4, .34], [1.42, 1.75, .36, .34], [1.42, 2.95, .36, .34], [1, 3.7, .4, .34]], 3), { m: 'main' }), PI / 6)
    band(k, 1.24, 3.5, .5, { m: 'main' })
    k.lathe([[.66, 3.9], [.66, 5.6]], { axis: 'z', m: 'frame' })
    for (let i = 0; i < 3; i++) k.at(0, 0, 4.3 + i * .52, () => donut(k, .88, .25, { m: 'trim', sides: 6 }))
  } else if (blue) {
    band(k, 1.12, .8, .5, { m: 'main', n: 20 })
    k.at(0, 0, 2.4, () => ball(k, 1.08))
    // two round cheeks with a window, and a ring over the middle
    turn(k, 3, () => arm(k, [[.95, 1.1, .6, .24], [1.3, 1.6, .44, .24], [1.3, 3.3, .44, .24], [.95, 3.8, .6, .24]], { m: 'main' }), PI)
    k.at(0, 0, 2.4, () => donut(k, 1.17, .11, { m: 'trim' })); band(k, 1.12, 3.5, .5, { m: 'main', n: 20 })
    k.lathe([[.5, 3.9], [.5, 6.4]], { axis: 'z', m: 'glow' })
    for (let i = 0; i < 4; i++) bar(k, rect(1.44, 1.44, .3), 4.2 + i * .56, 4.52 + i * .56, { m: i % 2 ? 'accent' : 'main', b: .07 })
  } else {
    bar(k, hex(1.18, 1), .6, 1.05, { m: 'frame' })
    k.at(0, 0, 2.5, () => k.at(0, 0, 0, () => ball(k, 1.12), [0, 0, 0], [1, 1, 1.22]))
    turn(k, 5, () => arm(k, curve([[.86, .95, .3, .2], [1.3, 1.8, .22, .2], [1.3, 3.2, .22, .2], [.8, 4.1, .3, .2]], 3)))
    bar(k, hex(1.02, .88), 3.9, 4.3, { m: 'frame' })
    k.lathe([[.46, 4.2], [.46, 6]], { axis: 'z', m: 'glow' })
    for (let i = 0; i < 3; i++) bar(k, hex(.92 - i * .08, .8 - i * .07), 4.5 + i * .46, 4.76 + i * .46, { m: 'panel', b: .06 })
  }
  k.moving('recoil', [0, 0, 0], () => {
    if (red) {
      k.lathe([[.6, 5.4], [1.02, 5.6], [1.08, 6], [.98, 6.12], [.76, 6.12], [.7, 5.9]], { axis: 'z', n: 16, hi: [2] })
      k.at(0, 0, 5.95, () => ball(k, .74, { from: .4 }))
      turn(k, 3, () => {
        arm(k, curve([[.86, 5.4, .7, .4], [1.5, 5.8, .66, .44], [1.72, 6.5, .54, .42]], 3))
        arm(k, curve([[1.7, 6.4, .54, .42], [1.62, 6.95, .42, .36], [1.05, 7.6, .14, .14]], 3))
        k.at(0, 1.71, 6.36, () => k.box(.72, .6, .34, { m: 'trim', b: .08 }))
      }, PI)
    } else if (blue) {
      k.lathe([[.5, 6.3], [.86, 6.45], [.86, 6.9], [.76, 7], [.6, 7], [.6, 6.8]], { axis: 'z', n: 20, m: 'metal', hi: [2] })
      k.at(0, 0, 6.85, () => ball(k, .58, { from: .4 }))
      turn(k, 3, () => {
        arm(k, [[.7, 5.9, .72, .3], [1.36, 6.5, .64, .3], [1.5, 7.2, .5, .28]])
        arm(k, [[1.46, 7.05, .56, .34], [1.36, 7.7, .42, .3], [.8, 8.5, .1, .1]], { m: 'trim' })
      }, PI)
    } else {
      bar(k, hex(.72, .64), 5.85, 6.25, { m: 'trim', b: .08 })
      k.at(0, 0, 6.3, () => ball(k, .56, { from: .4 }))
      turn(k, 3, () => petal(k, curve([[.55, 5.7, .5, .18], [1.3, 6.2, .74, .18], [1.66, 7, .66, .18], [1.4, 7.9, .3, .12]], 3), { fold: .16, cut: .26 }), PI)
    }
  })
  return { mouth: [[0, 0, len]], len }
}

// ---------------------------------------------------------------- cryo: frosted tanks, thick hoses, a ribbed cone, ice at the tip
/** Rime with a ragged edge on a ball of radius r, down to the angle a from the top. */
const rime = (k, r, a, m = 'accent') => {
  begin(k, m)
  const jag = [0, .34, .06, .42, .12, .26, -.04, .38, .1, .3, 0, .44, .04, .24, .1, .36], n = jag.length
  const at = (t, j) => { const b = j / n * TAU; return [sin(t) * sin(b), cos(t), sin(t) * cos(b)] }, up = v => v.map(x => x * r)
  for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) {
    const t = (u, q) => (a + jag[q % n]) * u / 4, P = [at(t(i + 1, j), j), at(t(i + 1, j + 1), j + 1), at(t(i, j + 1), j + 1), at(t(i, j), j)]
    if (i) k.quad(...P.map(up), P); else k.tri(up(P[0]), up(P[1]), up(P[2]), [P[0], P[1], P[2]])
  }
}
/** Ice needles around the muzzle, leaning out. */
const ice = (k, n, r, z, l, w = .22) => turn(k, n, i => k.at(0, r, z, () => gem(k, [[w * .6, 0], [w, l * .3], [0, l * (i % 2 ? .7 : 1)]], 4, (a, j) => j % 2 ? 'accent' : 'glass', { plain: true }), [PI / 2 - .5, 0, 0]), PI / n)
/** Icicles that hang from [x, y, z] places. */
const drips = (k, list) => k.one(() => { for (const [x, y, z, l] of list) k.at(x, y, z, () => k.lathe([[0, -l * 1.25], [.2, -.05], [.16, .12]], { n: 6, m: 'accent' })) })

weapons.cryo = (k, f) => {
  const red = isRed(f), blue = isBlue(f), len = red ? 7 : blue ? 8 : 7.4
  joint(k, f, red ? 1.02 : .96)
  /** The cone: its core is pale, its ribs get smaller. */
  const cone = (a, b, r0, r1, n, rib) => {
    k.lathe([[r0 * .74, a], [r1 * .7, b]], { axis: 'z', n: 14, m: blue ? 'glow' : 'accent' })
    for (let i = 0; i < n; i++) { const t = (i + .1) / n; rib(a + (b - a) * t, r0 + (r1 - r0) * t, i) }
  }
  if (red) {
    k.lathe([[1, .5], [1.14, .62], [1.14, 2.5], [1, 2.66], [.6, 2.66]], { axis: 'z', n: 16, hi: [2] })
    band(k, 1.26, 2.2, .32, { m: 'trim' })
    // two round flasks, white with frost
    k.mirror(() => k.at(1.62, .2, 1.45, () => {
      ball(k, .98, { axis: 'y', m: 'panel', spot: false }); rime(k, 1.03, 1)
      k.at(0, -.1, 0, () => k.lathe([[.97, -.13], [1.1, -.1], [1.1, .1], [.97, .13]], { n: 18, m: 'trim' }))
      k.lathe([[.34, .9], [.34, 1.16], [.24, 1.24], [0, 1.24]], { n: 10, m: 'metal', hi: [1] })
    }))
    k.mirror(() => k.tube([[1.62, 1.36, 1.45], [1.6, 1.75, 1.9], [1.15, 1.6, 2.8], [.62, .8, 3.3]], .22, { m: 'rubber' }))
    cone(2.6, 6.5, 1.3, .62, 6, (z, r, i) => band(k, r, z, .32, { m: i % 2 ? 'metal' : 'main', n: 14 }))
    drips(k, [[-.3, -.95, 3.3, .45], [.25, -.85, 3.8, .9], [-.1, -.75, 4.5, .6], [.1, -.6, 5.3, .75]])
    k.lathe([[.5, 6.3], [.74, 6.4], [.74, 6.85], [.6, 6.95], [.4, 6.95]], { axis: 'z', n: 14, m: 'trim', hi: [2] })
    k.at(0, 0, 6.8, () => ball(k, .5, { from: .4 }))
    ice(k, 6, .62, 6.7, 1.75, .42)
  } else if (blue) {
    // one long tank across the root, its ends white with frost
    k.at(0, .62, 1.25, () => {
      const e = Array.from({ length: 6 }, (_, i) => { const a = i / 5 * PI / 2; return [cos(a) * .82, 1.55 + sin(a) * .8] })
      k.lathe([[.82, -1.55], [.82, 1.55]], { axis: 'x', n: 20 })
      k.mirror(() => { k.lathe(e, { axis: 'x', n: 20, m: 'accent', soft: true }); k.lathe([[.8, 1.3], [.94, 1.34], [.94, 1.62], [.8, 1.66]], { axis: 'x', n: 20, m: 'trim' }) })
      k.lathe([[.8, -.42], [.92, -.38], [.92, .38], [.8, .42]], { axis: 'x', n: 20, m: 'frame' })
      drips(k, [[1.75, -.7, .1, .55], [2.05, -.55, -.05, .4], [-1.8, -.7, 0, .6], [-1.5, -.78, .1, .4]])
    })
    bar(k, rect(1.5, 1.4, .28), .9, 3.5, { b: .14 }); bar(k, rect(1.66, 1.56, .3), 3.1, 3.45, { m: 'accent', b: .07 })
    k.mirror(() => k.tube([[1.9, .7, 1.85], [2, .7, 2.6], [1.5, .6, 3.6], [.75, .3, 4.2]], .19, { m: 'rubber' }))
    cone(3.5, 7.5, 1.12, .5, 6, (z, r, i) => band(k, r, z, .24, { m: i % 3 === 1 ? 'accent' : 'main', n: 20 }))
    drips(k, [[-.2, -.75, 4.2, .7], [.2, -.65, 5, .55], [0, -.52, 5.9, .7]])
    k.lathe([[.4, 7.3], [.62, 7.4], [.62, 7.8], [.52, 7.9], [.36, 7.9]], { axis: 'z', n: 18, m: 'trim', hi: [2] })
    k.at(0, 0, 7.75, () => ball(k, .44, { from: .4 }))
    ice(k, 6, .54, 7.65, 1.75, .4)
  } else {
    bar(k, hex(1.1, .9), .6, 2.6); bar(k, hex(1.28, 1.05), 2.3, 2.62, { m: 'frame', b: .08 })
    // two gourds in a sash
    k.mirror(() => k.at(1.45, -.55, 1.5, () => {
      k.lathe([[0, 0], [.5, .06], [.84, .42], [.86, .8], [.6, 1.2], [.36, 1.42], [.44, 1.66], [.58, 1.94], [.5, 2.3], [.22, 2.5], [.2, 2.7], [0, 2.7]], { n: 18, soft: true })
      k.lathe([[.4, 1.26], [.54, 1.3], [.54, 1.52], [.4, 1.56]], { n: 16, m: 'trim' })
      k.at(0, 1.98, 0, () => rime(k, .63, .95)); k.lathe([[.26, 2.55], [.3, 2.6], [.3, 2.8], [.2, 2.88], [0, 2.88]], { n: 6, m: 'frame' })
      k.lathe([[.87, .5], [.92, .54], [.92, .7], [.87, .74]], { n: 18, m: 'frame' })
    }, [.12, 0, -.3]))
    k.mirror(() => k.tube([[2.2, 2.05, 1.75], [2.15, 2.3, 2.3], [1.5, 1.7, 3], [.7, .7, 3.4]], .15, { m: 'frame' }))
    cone(2.6, 6.8, 1.3, .5, 5, (z, r, i) => bar(k, hex(r, r * .86), z, z + .3, { m: i % 2 ? 'frame' : 'main', b: .08, to: 1.08 }))
    drips(k, [[-.25, -.9, 3.1, .7], [.2, -.75, 4, .6], [0, -.6, 5, .8]])
    bar(k, hex(.62, .56), 6.6, 7.1, { m: 'frame', b: .08 })
    k.at(0, 0, 7, () => ball(k, .44, { from: .4 }))
    ice(k, 5, .5, 6.9, 2, .46)
  }
  return { mouth: [[0, 0, len + .3]], len }
}

// ---------------------------------------------------------------- flame: two fuel tanks, a pressure bottle, a pierced heat shield, a wide bell with a pilot
/** Dark holes around a tube of radius r: rows along the line of fire. */
const holes = (k, r, list, n, size = .15) => k.one(() => list.forEach((z, i) => turn(k, n, () => k.at(0, r, z, () => k.lathe([[size, 0], [size, .03], [0, .03]], { n: 8, m: 'ink' })), i % 2 * PI / n)))
/** A small flame: a drop with a point. */
const spark = (k, r) => k.one(() => { k.lathe([[0, 0], [r * .8, r * .4], [r, r], [r * .6, r * 2], [0, r * 3.4]], { axis: 'z', n: 10, m: 'glow', soft: true }) })

weapons.flame = (k, f) => {
  const red = isRed(f), blue = isBlue(f), len = red ? 6.8 : blue ? 8 : 7.4
  joint(k, f, red ? 1 : .94)
  if (red) {
    k.lathe([[.9, .5], [.9, 3.2], [.7, 3.4]], { axis: 'z', n: 14, m: 'frame' })
    // two fat drums and a bottle in the saddle between them
    k.mirror(() => k.at(1.02, .62, .45, () => {
      k.lathe([[0, 0], [.7, 0], [.84, .14], [.84, 2.66], [.7, 2.8], [0, 2.8]], { axis: 'z', n: 18, m: 'panel', hi: [1, 3] })
      for (const z of [.5, 2]) k.lathe([[.82, z], [.94, z + .03], [.94, z + .29], [.82, z + .32]], { axis: 'z', n: 18, m: 'trim' })
      k.lathe([[.3, 2.78], [.3, 2.94], [.2, 3], [0, 3]], { axis: 'z', n: 10, m: 'metal' })
    }))
    k.at(0, 1.42, .7, () => { k.lathe([[0, 0], [.2, .03], [.36, .2], [.36, 1.6], [.2, 1.8], [.13, 1.84], [.13, 2.05], [0, 2.05]], { axis: 'z', n: 12, m: 'metal', soft: false, hi: [2] }); k.at(0, 0, 2.05, () => donut(k, .26, .08, { m: 'trim', sides: 6, n: 12 })) })
    k.tube([[1.02, .62, 3.4], [1.05, .7, 3.75], [.9, .5, 4.1], [.6, .3, 4.3]], .17, { m: 'rubber' }); k.tube([[-1.02, .62, 3.4], [-1.05, .7, 3.75], [-.9, .5, 4.1], [-.6, .3, 4.3]], .17, { m: 'rubber' })
    k.lathe([[.76, 3.2], [.76, 5.3]], { axis: 'z', n: 16, m: 'metal' }); band(k, .92, 4.05, .3, { m: 'main' })
    holes(k, .755, [3.7, 4.65, 5.05], 8)
    k.lathe([[.8, 5.1], [1, 5.2], [1.06, 5.6], [1.3, 6.1], [1.72, 6.55], [1.78, 6.75], [1.66, 6.86], [1.5, 6.86]], { axis: 'z', n: 18, hi: [6] })
    k.lathe([[1.5, 6.86], [1.1, 6.2], [.7, 5.7]], { axis: 'z', n: 18, m: 'frame' })
    k.lathe([[1.74, 6.4], [1.92, 6.46], [1.92, 6.74], [1.78, 6.8]], { axis: 'z', n: 18, m: 'trim' })
    k.at(0, 0, 5.95, () => k.lathe([[.98, 0], [.5, -.2], [0, -.1]], { axis: 'z', n: 16, m: 'ink' })); k.at(0, 0, 5.75, () => ball(k, .56, { from: .3 }))
  } else if (blue) {
    bar(k, rect(1.4, 1.2, .24), .8, 3.4, { b: .14 })
    // two drop tanks with pointed noses and small fins
    k.mirror(() => k.at(1.4, .3, .4, () => {
      k.lathe([[0, 0], [.42, .1], [.66, .5], [.7, 1], [.7, 2.4], [.56, 3.1], [.26, 3.7], [0, 3.95]], { axis: 'z', n: 18, soft: true })
      k.lathe([[.69, 1.9], [.77, 1.93], [.77, 2.2], [.69, 2.23]], { axis: 'z', n: 18, m: 'trim' }); k.lathe([[.69, .95], [.77, .98], [.77, 1.12], [.69, 1.15]], { axis: 'z', n: 18, m: 'accent' })
      k.at(.5, .1, 1.1, () => k.plate([[0, 0], [.9, -.7], [.9, -1.05], [0, -.7]], .16, { b: .05, low: true }))
      k.at(-.55, -.2, 1.9, () => k.box(.5, .4, 1, { m: 'frame' }))
    }))
    k.at(0, .92, .8, () => k.lathe([[0, 0], [.3, .1], [.4, .3], [.4, 1.7], [.26, 2], [0, 2.1]], { axis: 'z', n: 14, m: 'accent', soft: true })); k.at(0, .92, 1.3, () => k.lathe([[.39, 0], [.47, .03], [.47, .25], [.39, .28]], { axis: 'z', n: 14, m: 'trim' }))
    k.tube([[0, .92, 2.8], [0, 1.02, 3.3], [0, .9, 3.8], [0, .5, 4.2]], .15, { m: 'rubber' })
    // square heat shield with slanted slots, and a jet nozzle of folded plates
    bar(k, rect(1.16, 1.16, .3), 3.3, 6.3, { m: 'metal', b: .1 })
    k.one(() => { for (const a of [0, PI / 2, -PI / 2]) k.at(0, 0, 0, () => { for (let i = 0; i < 4; i++) k.at(0, .57, 4.25 + i * .45, () => k.plate([[-.34, -.02], [.34, .22], [.34, .02], [-.34, -.22]], .04, { m: 'ink', b: 0 })) }, [0, 0, a]) })
    bar(k, rect(1.4, 1.4, .34), 6, 6.4, { m: 'frame', b: .08 })
    k.lathe([[.7, 6.3], [.9, 6.4], [1.5, 7.7], [1.4, 7.7], [.8, 6.7]], { axis: 'z', n: 20, m: 'frame' })
    turn(k, 10, i => petal(k, [[.82, 6.3, .5, .12], [1.2, 6.9, .72, .12], [1.68, 8, .92, .12]], { fold: .04, cut: 0, m: i % 2 ? 'panel' : 'main' }))
    k.at(0, 0, 7.1, () => k.lathe([[1.16, 0], [.5, -.2], [0, -.1]], { axis: 'z', n: 16, m: 'ink' })); k.at(0, 0, 6.9, () => ball(k, .58, { from: .3 }))
  } else {
    bar(k, hex(.98, .84), .6, 3.2, { m: 'frame' })
    // two six-sided casks, thick in the middle, in purple hoops
    k.mirror(() => k.at(1.42, .28, .4, () => {
      const h = hex(.86, .8), q = v => inset(h, v)
      along(k, [{ z: 0, p: q(.42) }, { z: .1, p: q(.3) }, { z: 1.4, p: q(0) }, { z: 2.7, p: q(.3) }, { z: 2.8, p: q(.42), hi: true }])
      bar(k, hex(.76, .7), .32, .56, { m: 'frame', b: .05 }); bar(k, hex(.95, .88), 1.26, 1.54, { m: 'frame', b: .06 }); bar(k, hex(.76, .7), 2.24, 2.48, { m: 'frame', b: .05 })
    }))
    k.at(0, 1, .8, () => { bar(k, hex(.4, .4), 0, 1.7, { m: 'metal' }); k.lathe([[.16, 1.7], [.16, 2], [0, 2]], { axis: 'z', n: 8, m: 'frame' }) })
    k.tube([[0, 1, 2.8], [0, 1.05, 3.2], [0, .8, 3.7], [0, .5, 4]], .13, { m: 'rubber' }); k.mirror(() => k.tube([[1.42, .28, 3.1], [1.42, .3, 3.5], [1.1, .2, 3.9], [.6, .1, 4.1]], .14, { m: 'rubber' }))
    // slim shield, and a mouth of five petals
    bar(k, hex(.72, .64), 3.1, 5.5, { to: .92 }); holes(k, .58, [4.4, 4.95], 6, .14); bar(k, hex(.86, .78), 3.6, 3.9, { m: 'frame', b: .07 })
    bar(k, hex(.84, .76), 5.3, 5.7, { m: 'frame', b: .08 })
    k.lathe([[.6, 5.6], [.86, 6], [1.3, 6.7], [1.2, 6.7], [.7, 6.1]], { axis: 'z', n: 15, m: 'frame' })
    turn(k, 5, () => petal(k, curve([[.66, 5.55, .7, .14], [.98, 6.1, 1.15, .14], [1.5, 6.8, 1.5, .14], [2.15, 7.2, .9, .1]], 3), { m: 'trim', fold: .1, cut: .34 }))
    k.at(0, 0, 6.35, () => k.lathe([[.98, 0], [.5, -.2], [0, -.1]], { axis: 'z', n: 15, m: 'ink' })); k.at(0, 0, 6.15, () => ball(k, .54, { from: .3 }))
  }
  // the pilot: a small tube beside the bell, always lit
  const [r, z0, z1, a] = red ? [1.98, 4.2, 6.9, -.75] : blue ? [1.75, 5.7, 8.1, -.75] : [1.5, 4.6, 7.2, -TAU / 10]
  k.at(0, 0, 0, () => {
    k.tube([[0, .6, z0], [0, r * .8, z0 + .5], [0, r, z0 + 1.2], [0, r, z1]], .13, { m: 'metal', step: 4 })
    k.at(0, r, z1 - .5, () => k.lathe([[.14, 0], [.23, .05], [.23, .6], [.12, .6]], { axis: 'z', n: 10, m: red ? 'trim' : 'frame' })); k.at(0, r, z1 + .05, () => spark(k, .19))
  }, [0, 0, a])
  return { mouth: [[0, 0, len]], len }
}

// ---------------------------------------------------------------- rail: two rails with a lit gap, yokes, a bank of capacitors
/** A yoke under both rails: w wide, h high, l long. It grips each rail from above and leaves the gap (g wide) open. */
const yoke = (k, z, w, h, l, m, g) => k.one(() => {
  k.mirror(() => {
    k.at(w / 2 - .17, 0, z, () => k.box(.34, h, l, { m, b: .07 }))
    k.at((w + g) / 4, h / 2 - .1, z, () => k.box((w - g) / 2 - .02, .22, l, { m, b: .06 }))
  })
  k.at(0, -h / 2 + .1, z, () => k.box(w - .3, .26, l * .8, { m, b: .05 }))
})
weapons.rail = (k, f) => {
  const red = isRed(f), blue = isBlue(f), len = red ? 8.6 : blue ? 11 : 10
  joint(k, f, red ? 1.02 : 1)
  if (red) {
    bar(k, rect(2.5, 1.7, .4), .5, 2.9, { b: .16 }); k.at(0, .86, 1.7, () => { k.box(.7, .14, 1.7, { m: 'frame', b: .04 }); k.at(0, .08, 0, () => k.box(.34, .05, 1.3, { m: 'glow', b: 0 })) })
    // six standing capacitors, three at each side
    k.mirror(() => { k.at(1.55, -.5, 1.75, () => k.box(1, .3, 2.7, { m: 'frame', b: .08 })); for (let i = 0; i < 3; i++) k.at(1.6, -.4, .85 + i * .9, () => { k.lathe([[.42, 0], [.42, 1.15], [.34, 1.24], [0, 1.24]], { n: 14, m: 'panel', hi: [1] }); k.lathe([[.41, .7], [.48, .72], [.48, .9], [.41, .92]], { n: 14, m: 'trim' }); k.lathe([[.17, 1.2], [.17, 1.42], [0, 1.42]], { n: 8, m: 'metal' }) }) })
    k.mirror(() => k.tube([[1.6, 1, 2.65], [1.6, 1.25, 3.1], [1.35, .9, 3.7], [1.05, .35, 4]], .16, { m: 'rubber' }))
    k.at(0, -.12, 0, () => k.at(0, 0, 0, () => k.plate([[-.34, 2.7], [.34, 2.7], [.34, 6.6], [0, 7.9], [-.34, 6.6]], .4, { m: 'glow', b: 0, low: true })))
    k.moving('recoil', [0, 0, 0], () => {
      k.mirror(() => {
        k.at(.9, 0, 0, () => bar(k, rect(.66, 1.05, .12), 2.6, len, { m: 'metal', b: .1 }))
        k.at(.92, 0, len - .75, () => k.box(.92, 1.34, .9, { m: 'trim', b: .12 }))
      })
      for (let i = 0; i < 4; i++) { yoke(k, 3.4 + i * 1.22, 2.84, 1.5, .62, 'main', 1.14); k.mirror(() => k.bolts([[1, .76, 3.4 + i * 1.22]], .13, { m: 'trim' })) }
    })
  } else if (blue) {
    const p = both([[.8, 3.1], [1.2, 2.2], [1.2, .3], [1, .2]])
    k.at(0, -.62, 0, () => k.loft([{ y: 0, p: inset(p, .12) }, { y: .2, p: inset(p, 0) }, { y: 1.05, p: inset(p, 0) }, { y: 1.3, p: inset(p, .24), hi: true }]))
    // six capacitors, swept back like feathers
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.85, .02, 2.75 - i * .78, () => { k.lathe([[0, 0], [.33, 0], [.33, 1.75 - i * .15], [.24, 1.86 - i * .15], [0, 1.86 - i * .15]], { axis: 'z', n: 14, m: 'accent', hi: [2] }); k.lathe([[.32, 1.2], [.39, 1.22], [.39, 1.44], [.32, 1.46]], { axis: 'z', n: 14, m: 'trim' }) }, [0, PI - .85, 0]) })
    k.at(0, -.08, 0, () => k.plate([[-.27, 2.8], [.27, 2.8], [.27, 8.3], [0, 9.9], [-.27, 8.3]], .3, { m: 'glow', b: 0, low: true }))
    k.moving('recoil', [0, 0, 0], () => {
      k.mirror(() => k.at(.46, 0, 0, () => {
        k.at(0, -.42, 0, () => k.plate([[0, 2.8], [.5, 2.8], [.5, len - 1.1], [.36, len], [.2, len], [0, len - 1.9]], .84, { b: .12, low: true }))
        k.one(() => { for (let i = 0; i < 3; i++) k.at(.24, .42, 8.3 + i * .3, () => k.plate([[-.2, 0], [.2, .22], [.2, .08], [-.2, -.14]], .03, { m: 'ink', b: 0 })) })
        k.at(.27, 0, len - .75, () => k.box(.56, .98, .5, { m: 'trim', b: .07 }))
      }))
      // five yokes, their sides swept back
      for (let i = 0; i < 5; i++) k.one(() => {
        const m = i % 2 ? 'accent' : 'frame', z = 3.7 + i * 1.12
        k.mirror(() => { k.at(.94, -.6, z, () => k.plate([[-.12, .2], [.34, -.14], [.34, -.66], [-.12, -.24]], 1.2, { m, b: .07, low: true })); k.at(.74, .5, z, () => k.box(.5, .2, .42, { m, b: .05 })) })
        k.at(0, -.52, z, () => k.box(1.7, .2, .36, { m, b: .04 }))
      })
    })
    k.mirror(() => k.tube([[.75, .5, 1.6], [1.1, .75, 2.4], [1.05, .6, 3], [.8, .4, 3.4]], .12, { m: 'rubber' }))
  } else {
    bar(k, hex(1.25, .95), .6, 2.9, { m: 'frame', b: .12 }); bar(k, hex(1, .78), 2.7, 3.2)
    // five capacitors laid around the breech as a fan
    for (let i = -2; i <= 2; i++) k.at(0, 0, 0, () => k.at(0, 1.12, .75, () => { bar(k, hex(.4, .4), 0, 1.95, { b: .08 }); bar(k, hex(.46, .46), .75, 1.05, { m: 'panel', b: .05 }); k.lathe([[.16, 1.9], [.16, 2.15], [0, 2.15]], { axis: 'z', n: 6, m: 'trim' }) }), [0, 0, i * .68])
    k.at(0, -.06, 0, () => k.plate([[-.28, 3], [.28, 3], [.32, 7.2], [0, 9.2], [-.32, 7.2]], .3, { m: 'glow', b: 0, low: true }))
    k.moving('recoil', [0, 0, 0], () => {
      // two slim rails that part at the end like horns
      k.mirror(() => {
        k.at(0, 0, 0, () => skin(k, curve([[.68, 0, 3, .52, .84], [.68, 0, 6.6, .48, .76], [.8, .05, 8.2, .44, .68], [1.15, .2, 9.4, .36, .54], [1.4, .55, 10.5, .1, .14]], 3).map(([x, y, z, w, h]) => [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2 - .08, z], [x + w / 2 - .08, y + h / 2, z], [x - w / 2, y + h / 2, z]]), { edge: { 2: 3 } }))
        k.at(.83, .06, 8.25, () => k.box(.68, .92, .46, { m: 'trim', b: .08 }), [0, .2, 0])
      })
      // four folded yokes with raised points at the sides
      for (let i = 0; i < 4; i++) k.one(() => k.at(0, 0, 3.65 + i * 1.14, () => {
        k.mirror(() => {
          k.at(.95, -.5, 0, () => k.plate([[-.08, -.24], [.22, -.2], [.42, 0], [.22, .2], [-.08, .24]], .98, { m: 'frame', b: .07, low: true }))
          k.at(.78, .5, 0, () => k.box(.72, .18, .42, { m: 'frame', b: .05 }), [0, 0, .24])
        })
        k.at(0, -.48, 0, () => k.box(1.9, .2, .36, { m: 'frame', b: .05 }))
      }))
    })
  }
  return { mouth: [[0, 0, len]], len }
}

// ---------------------------------------------------------------- dish: a driver, ribs, and a bowl, a stack of rings or a horn, with a spike
weapons.dish = (k, f) => {
  const red = isRed(f), blue = isBlue(f)
  joint(k, f, red ? 1.02 : 1)
  if (red) {
    k.at(0, .15, .6, () => {
      k.lathe([[.9, -.5], [1.02, -.2], [1.02, .2], [.7, .4], [.7, 1.8]], { axis: 'z', n: 16, m: 'frame' })
      for (let i = 0; i < 3; i++) band(k, 1.12, .35 + i * .42, .28, { m: 'metal' })
      k.at(0, 0, 1.7, () => {
        // the bowl: cast, with eight ribs behind it and a gold rim
        k.lathe([[.6, -.1], [1.2, .1], [1.8, .6], [2.16, 1.3]], { axis: 'z', n: 24, soft: true })
        turn(k, 8, () => arm(k, [[.7, -.2, .3, .4], [1.35, .1, .3, .4], [1.98, .72, .26, .36], [2.22, 1.25, .2, .24]], { m: 'panel' }), PI / 8)
        k.lathe([[2.1, 1.1], [2.34, 1.14], [2.34, 1.42], [2.24, 1.5], [2, 1.5]], { axis: 'z', n: 24, m: 'trim', hi: [2] })
        k.lathe([[2.02, 1.48], [1.55, .92]], { axis: 'z', n: 24, m: 'panel' }); k.lathe([[1.62, .98], [1.5, .84], [1.05, .5]], { axis: 'z', n: 24, m: 'main' }); k.lathe([[1.1, .54], [.95, .4], [0, .2]], { axis: 'z', n: 20, m: 'panel' })
        k.one(() => { for (const a of [-.2, .2]) turn(k, 4, () => k.at(0, 2.35, 1.28, () => k.box(.1, .06, .32, { m: 'ink', b: 0 })), a) })
        // the spike, with rings of falling size and a lit ball
        k.lathe([[.42, .2], [.3, 1], [.2, 2]], { axis: 'z', n: 12, m: 'metal' })
        for (let i = 0; i < 3; i++) k.at(0, 0, .72 + i * .4, () => donut(k, .62 - i * .12, .15, { m: 'trim', sides: 6, n: 16 }))
        k.at(0, 0, 2.2, () => ball(k, .5))
      })
    }, [-.38, 0, 0])
  } else if (blue) {
    k.at(0, .1, .6, () => {
      bar(k, rect(1.6, 1.5, .3), -.4, 1.5, { b: .14 }); k.lathe([[.86, 1.4], [.86, 1.7], [.7, 1.8], [.4, 1.8]], { axis: 'z', n: 20, m: 'frame', hi: [1] })
      k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.7, -.2, 1.35 - i * .5, () => k.plate([[0, 0], [.95 - i * .1, -.6], [.95 - i * .1, -.98], [0, -.36]], .4, { m: i === 1 ? 'accent' : 'main', b: .08, low: true })) })
      // three flat rings, each wider, on three swept bars, around a lit spike
      for (let i = 0; i < 3; i++) { const R = 1.1 + i * .5, z = 2.3 + i * 1.1; k.lathe([[R - .4, z], [R - .06, z], [R, z + .07], [R, z + .4], [R - .07, z + .48], [R - .4, z + .48], [R - .44, z + .4], [R - .44, z + .08], [R - .4, z]], { axis: 'z', n: 26, m: ['main', 'metal', 'accent'][i], hi: i ? [] : [3] }) }
      k.lathe([[2, 4.9], [1.97, 5.06], [1.79, 5.06], [1.76, 4.9]], { axis: 'z', n: 26, m: 'glow' })
      turn(k, 3, () => arm(k, [[.62, 1.4, .46, .24], [1.02, 2.15, .4, .24], [2.24, 4.6, .4, .26], [2.26, 5.3, .12, .2]], { m: 'trim' }), PI / 3)
      k.lathe([[.44, 1.7], [.36, 3.6], [.2, 4.8]], { axis: 'z', n: 14, m: 'glow' }); k.at(0, 0, 5.1, () => ball(k, .54))
    }, [-.24, 0, 0])
  } else {
    k.at(0, .15, .6, () => {
      bar(k, hex(1.1, .94), -.4, .5, { m: 'frame' }); bar(k, hex(.8, .7), .4, 2, {})
      for (let i = 0; i < 2; i++) bar(k, hex(1.05 - i * .1, .92 - i * .08), .8 + i * .55, 1.08 + i * .55, { m: 'panel', b: .07 })
      // a horn that opens in five petals, five narrow ones in the gaps behind
      turn(k, 5, () => petal(k, curve([[.5, 1.7, .5, .12], [.95, 2.2, .8, .12], [1.75, 2.85, 1.1, .12], [2.5, 3.1, .5, .1]], 3), { m: 'frame', cut: .3, fold: .1 }), PI / 5)
      turn(k, 5, () => petal(k, curve([[.5, 1.8, .7, .16], [.86, 2.5, 1.15, .16], [1.4, 3.3, 1.72, .16], [2.05, 3.85, 1.7, .16], [2.5, 3.95, 1, .12]], 3), { fold: .1, cut: .4, inner: 'panel' }))
      k.lathe([[1.24, 3.2], [.84, 2.7], [0, 2.5]], { axis: 'z', n: 15, m: 'frame' })
      k.lathe([[.4, 2.5], [.3, 3.4], [.16, 4.3]], { axis: 'z', n: 6, m: 'frame' })
      for (let i = 0; i < 2; i++) bar(k, hex(.56 - i * .13), 2.95 + i * .5, 3.15 + i * .5, { m: 'trim', b: .05 })
      k.at(0, 0, 4.4, () => ball(k, .46))
    }, [-.42, 0, 0])
  }
  const [y, z] = red ? [1.6, 4.3] : blue ? [1.3, 5.6] : [2, 4.8]
  return { mouth: [[0, y, z]], len: z }
}

// ---------------------------------------------------------------- orb: a floating ball that looks at you, held by arms that do not touch it
weapons.orb = (k, f) => {
  const red = isRed(f), blue = isBlue(f)
  joint(k, f, red ? 1.06 : 1)
  /** The ball, with rings on it that draw the eye in. */
  const mind = r => {
    ball(k, r, { look: [.3, 0, .9], look2: [.75, .3, 1.15] })
    k.at(0, 0, 0, () => {
      const ring = (a, b, m) => k.lathe([[r * 1.05 * sin(a), -r * 1.05 * cos(a)], [r * 1.055 * sin((a + b) / 2), -r * 1.055 * cos((a + b) / 2)], [r * 1.05 * sin(b), -r * 1.05 * cos(b)]], { axis: 'z', n: 22, soft: true, m })
      ring(PI - .98, PI - .78, 'panel'); ring(PI - .52, PI - .26, 'panel')
    }, [-.72, -.35, 0])
  }
  if (red) {
    k.lathe([[.9, .5], [1.16, .7], [1.16, 1.2], [.8, 1.5], [.5, 1.5]], { axis: 'z', n: 16, m: 'frame', hi: [1] })
    for (let i = 0; i < 2; i++) k.at(0, 0, 1.55 + i * .36, () => donut(k, .62 - i * .12, .2, { m: 'trim', sides: 6, n: 16 }))
    k.lathe([[.4, 1.4], [.26, 2.1], [0, 2.5]], { axis: 'z', n: 12, m: 'glow' })
    k.at(0, 0, 4.05, () => mind(1.36))
    // two heavy pincers
    k.mirror(() => k.at(0, 0, 0, () => {
      arm(k, curve([[.7, .5, 1.3, .7], [1.75, 1.5, 1.25, .74], [2.2, 3, 1.1, .66], [2.1, 4.3, .9, .56]], 3), { b: .14 })
      arm(k, curve([[2.18, 4, 1, .7], [2, 4.9, .8, .6], [1.35, 5.85, .3, .26]], 3), { m: 'trim', b: .12 })
      k.at(0, 2.42, 2.9, () => k.box(.9, .2, 1, { m: 'panel', b: .07 }))
      k.bolts([[-.3, 2.52, 2.55], [.3, 2.52, 2.55], [-.3, 2.52, 3.25], [.3, 2.52, 3.25]], .1, { m: 'trim' })
    }, [0, 0, -PI / 2]))
  } else if (blue) {
    bar(k, rect(1.7, 1.4, .3), .6, 1.7, { b: .14 }); k.lathe([[.56, 1.6], [.4, 2.1], [0, 2.5]], { axis: 'z', n: 16, m: 'glow' })
    // two swept arms carry a wide ring; a second ring turns inside it
    k.mirror(() => k.at(0, -.26, 0, () => k.plate([[.6, 1], [1.6, 1.2], [2.55, 2.7], [2.55, 4.5], [2.05, 4.1], [2, 3], [1.3, 1.95], [.6, 1.9]], .52, { b: .12, low: true })))
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(1.95 + i * .1, -.18, 2.1 + i * .52, () => k.plate([[0, 0], [1.05, -.6], [1.05, -.96], [0, -.4]], .34, { m: i === 1 ? 'accent' : 'main', b: .07, low: true })) })
    k.at(0, 0, 4.3, () => {
      mind(1.2)
      k.at(0, 0, 0, () => k.lathe([[1.86, -.2], [2.14, -.2], [2.2, -.12], [2.2, .12], [2.14, .2], [1.86, .2], [1.8, .12], [1.8, -.12], [1.86, -.2]], { n: 30, m: 'accent' }))
      k.mirror(() => k.at(2, 0, 0, () => k.lathe([[.3, -.36], [.36, -.3], [.36, .3], [.3, .36], [0, .36]], { n: 14, m: 'trim', hi: [2] })))
      k.moving('spin', [0, 0, 0], () => k.at(0, 0, 0, () => donut(k, 1.56, .13, { m: 'trim', n: 28 }), [0, .5, 0]))
    })
  } else {
    k.at(0, .1, .7, () => {
      bar(k, hex(1.05, .92), -.4, .7, { m: 'frame' }); bar(k, hex(.74, .66), .6, 1.3)
      k.lathe([[.5, 1.2], [.34, 1.7], [0, 2.1]], { axis: 'z', n: 6, m: 'glow' })
      k.at(0, 0, 3.5, () => mind(1.26))
      // five petals close around it, five red leaves stand between them
      turn(k, 5, () => petal(k, curve([[.6, .9, .6, .18], [1.6, 1.4, 1, .18], [2.16, 2.6, 1.08, .18], [2.1, 3.8, .8, .16], [1.8, 4.8, .3, .1]], 3), { fold: .14, cut: .2, inner: 'panel' }), PI / 5)
      turn(k, 5, () => petal(k, curve([[.6, 1, .4, .14], [1.3, 1.4, .8, .14], [2.1, 1.7, .8, .14], [2.8, 1.6, .3, .1]], 3), { m: 'trim', fold: .1, cut: .22 }))
    }, [-.4, 0, 0])
  }
  const [y, z] = red ? [0, 5.6] : blue ? [0, 5.8] : [1.8, 4.8]
  return { mouth: [[0, y, z]], len: z }
}
