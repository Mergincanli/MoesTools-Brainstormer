// The rare weapons: blades, acid, thrown charges, bombs, the drain beam, the magnet, drones and the repair arm.
// Same rules as weapons.js: the root (the trunnion) is at 0,0,0, it points along +Z, and it is sized for a medium turret.
// An aircraft hangs its gun upside down under the chin: what stands on a tank hangs there, so nothing here may need gravity.
import { rect, oval, inset, both, scaled } from './shape.js'

export const weapons = {}

// ---------------------------------------------------------------- tools of this file
const { PI, sin, cos, hypot, min, atan2, asin } = Math, TAU = PI * 2
const isRed = f => f === 'soviet' || f === 'sand', isBlue = f => f === 'allied'
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], over = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const mid = r => [0, 1, 2].map(i => r.reduce((s, p) => s + p[i], 0) / r.length)

/** A turned shape along the line of fire. */
const turn = (k, prof, m = 'main', o = {}) => k.lathe(prof, { axis: 'z', m, ...o })
/** A body along the line of fire: rings [z, outline of [x, y], bright edge]. */
const along = (k, rings, m = 'main', o = {}) => k.at(0, 0, 0, () => k.loft(rings.map(([y, p, hi]) => ({ y, p: p.map(([a, b]) => [a, -b]), hi })), { m, ...o }), [PI / 2, 0, 0])
/** A bar along the line of fire from a to b, with worn edges e wide. to: how big its front is. */
const bar = (k, p, a, b, m = 'main', { e = .1, to = 1, ...o } = {}) => { const q = scaled(p, to); return along(k, [[a, inset(p, e)], [a + e, inset(p, 0)], [b - e, inset(q, 0)], [b, inset(q, e), true]], m, o) }
/** An outline of [x, y] that stands across the line of fire, h thick, its worn edge to the front. */
const wall = (k, z, p, h, m = 'main', o = {}) => k.at(0, 0, z, () => k.plate(p.map(([a, b]) => [a, -b]), h, { m, ...o }), [PI / 2, 0, 0])
/** An outline of [z, y] that stands beside the line of fire at x, h thick, its worn edge outwards. */
const flank = (k, x, p, h, m = 'main', o = {}) => k.at(x, 0, 0, () => k.at(0, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), h, { m, ...o }), [0, 0, -PI / 2]))
/** A plate that lies flat around the height y. */
const flat = (k, y, p, h, m = 'main', o = {}) => k.at(0, y - h / 2, 0, () => k.plate(p, h, { m, low: true, ...o }))
/** n copies around the line of fire. The up of each copy points outwards. */
const round = (k, n, fn, from = 0) => { for (let i = 0; i < n; i++) k.at(0, 0, 0, () => fn(i), [0, 0, from + i / n * TAU]) }
/** Runs fn with +Z turned from a to b. fn gets how far that is. */
const towards = (k, a, b, fn, roll = 0) => { const d = less(b, a), l = hypot(...d); k.at(...a, () => fn(l), [-asin(d[1] / l), atan2(d[0], d[2]), roll]) }
/** A six-sided outline, pointed at the left and right, or (up) at the top. */
const hex = (r, h = r, up = false) => oval(r, h, 6, up ? 0 : PI / 2)
/** A round band around the line of fire, from z on, w wide. */
const band = (k, r, z, w, m = 'trim', o = {}) => turn(k, [[r * .8, z], [r - .05, z], [r, z + .05], [r, z + w - .05], [r - .05, z + w], [r * .8, z + w]], m, { hi: [3], ...o })
/** A ring with a round section. */
const donut = (k, R, r, m = 'trim', o = {}) => { const n = o.sides ?? 6; turn(k, Array.from({ length: n + 1 }, (_, i) => { const a = -PI + i / n * TAU; return [R + r * cos(a), r * sin(a)] }), m, { n: 18, soft: true, ...o }) }
/** A lit ball with a hot spot on the side of the sun. */
const ball = (k, r, m = 'glow', o = {}) => k.one(() => {
  const cap = (q, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [Math.max(0, q * sin(t)), -q * cos(t)] })
  turn(k, cap(r, 0, PI, 10), m, { soft: true, n: 18, ...o })
  if (o.spot !== false) k.at(0, 0, 0, () => k.lathe(cap(r * 1.03, PI - .5, PI, 3), { soft: true, m: 'accent', n: 12 }), [.5, 0, .5])
})
/** More steps on a curved path of numbers. */
const curve = (P, n = 3) => {
  const out = [], f = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) out.push(P[i].map((_, x) => f((P[i - 1] ?? P[i])[x], P[i][x], P[i + 1][x], (P[i + 2] ?? P[i + 1])[x], j / n)))
  return [...out, P[P.length - 1]]
}
/** Starts a new piece with surface m, for bare triangles. */
const begin = (k, m) => k.loft([{ y: 0, p: [[0, 0], [0, 0], [0, 0]] }], { m, top: false, low: false })
/** A skin over cross-sections, each a list of as many [x, y, z]. edge: { strip: the strip whose line it follows } are the worn edges. */
const skin = (k, rings, o = {}) => {
  begin(k, o.m ?? 'main')
  const n = rings[0].length, dir = less(mid(rings[1]), mid(rings[0])), c = mid(rings[0]), w = [0, 0, 0]
  rings[0].forEach((p, j) => over(less(p, c), less(rings[0][(j + 1) % n], c)).forEach((x, i) => { w[i] += x }))
  const back = w[0] * dir[0] + w[1] * dir[1] + w[2] * dir[2] < 0
  for (let i = 0; i + 1 < rings.length; i++) {
    const A = rings[i], B = rings[i + 1], N = A.map((a, j) => { const b = A[(j + 1) % n], v = over(less(B[(j + 1) % n], a), less(B[j], b)); return back ? v.map(x => -x) : v })
    A.forEach((a, j) => {
      const q = (j + 1) % n, by = o.edge?.[j], e = by === undefined ? [undefined, 0] : [N[by], 1]
      if (hypot(...N[j]) < 1e-9 || (o.only && !o.only.includes(j))) return
      if (back) k.quad(A[q], a, B[j], B[q], N[j], ...e); else k.quad(a, A[q], B[q], B[j], N[j], ...e)
    })
  }
  if (o.ends === false) return
  for (const [r, s] of [[rings[0], !back], [rings[rings.length - 1], back]]) { const m = mid(r); r.forEach((p, j) => { const q = r[(j + 1) % n]; if (s) k.tri(m, q, p); else k.tri(m, p, q) }) }
}
/** The way out from a path [[y, z]...] at step i: [y, z]. */
const off = (P, i) => { const a = P[i - 1] ?? P[i], b = P[i + 1] ?? P[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
/** A curved bar above the line of fire: path = [[y, z, width, thickness]...]. The side away from the line has worn edges. */
const limb = (k, path, m = 'main', o = {}) => skin(k, path.map(([y, z, w, t], i) => {
  const [a, c] = off(path, i), b = min(o.b ?? .1, t * .35, w * .3)
  return [[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2 - b], [w / 2 - b, t / 2], [-w / 2 + b, t / 2], [-w / 2, t / 2 - b]].map(([u, v]) => [u, y + a * v, z + c * v])
}), { edge: { 2: 3, 4: 3 }, m, ...o })
/** A folded petal on such a path: a ridge along its middle, and a V cut in the tip. inner: the surface of its inside. */
const petal = (k, path, m = 'main', o = {}) => {
  const R = path.map(([y, z, w, t], i) => {
    const [a, c] = off(path, i), last = i === path.length - 1, cut = last ? o.cut ?? .25 : 0, fold = (o.fold ?? .12) * (last ? .4 : 1)
    return [[-w / 2, t / 2], [0, t / 2 + fold], [w / 2, t / 2], [w / 2, -t / 2], [0, -t / 2 + fold], [-w / 2, -t / 2]].map(([u, v], j) => { const s = j === 1 || j === 4 ? cut : 0; return [u, y + a * v + c * s, z + c * v - a * s] })
  })
  if (o.inner) skin(k, R, { ends: false, only: [3, 4], m: o.inner })
  skin(k, R, { m, edge: { 2: 1, 5: 0 }, ends: false, only: o.inner ? [0, 1, 2, 5] : undefined })
  const e = R[R.length - 1]; k.quad(e[0], e[1], e[4], e[5]); k.quad(e[1], e[2], e[3], e[4]); k.quad(e[1], e[0], e[5], e[4]); k.quad(e[2], e[1], e[4], e[3])
}
/** A flat petal, w wide and l long, with the V in its tip. */
const leaf = (w, l, cut = .2) => [[-w * .3, 0], [w * .3, 0], [w / 2, l * .5], [w * .3, l], [0, l * (1 - cut)], [-w * .3, l], [-w / 2, l * .5]]
/** The five-leaved flower, lying flat, r wide. */
const flower = (k, r, m = 'trim', h = .1) => k.around(5, () => k.at(0, 0, r * .16, () => k.plate(leaf(r * .78, r * .84), h, { m, b: h * .3 })))
/** A square bar from a to b, w wide and h high, to: how thick its far end is. */
const strut = (k, a, b, w, h, m = 'frame', o = {}) => towards(k, a, b, l => bar(k, rect(w, h, min(w, h) * .22), 0, l, m, { e: .06, ...o }), o.roll)
/** A piston from a to b: a thick sleeve and a thin rod. */
const piston = (k, a, b, r = .2, t = .55) => towards(k, a, b, l => { k.rod(r, l * t, { m: 'frame' }); k.at(0, 0, l * t - .06, () => k.rod(r * .6, l * (1 - t) + .06, { m: 'metal' })) })
/** The cap of a hinge on the +X side: a gold ring with a stud, a yellow eye, or a red six-sided nut. */
const hub = (k, f, r) => {
  if (isRed(f)) k.lathe([[r, 0], [r, .14], [r * .84, .22], [r * .46, .22], [r * .46, .32], [0, .32]], { axis: 'x', m: 'trim', n: 16, hi: [1] })
  else if (isBlue(f)) { k.lathe([[r, 0], [r, .1], [r * .84, .18], [r * .6, .18]], { axis: 'x', m: 'frame', n: 18, hi: [1] }); k.lathe([[r * .62, .1], [r * .5, .2], [0, .24]], { axis: 'x', m: 'trim', n: 14 }) }
  else k.at(0, 0, 0, () => k.plate(hex(r), .22, { m: 'trim', b: .07 }), [0, 0, -PI / 2])
}
/** The joint in the turret: a cast bowl, a machined block, or a folded six-sided plate. */
const joint = (k, f, s = 1) => {
  if (isRed(f)) {
    turn(k, [[0, -.6], [1.14 * s, -.6], [1.22 * s, 0], [1.16 * s, .35], [.98 * s, .62], [0, .62]], 'main', { hi: [3] })
    turn(k, [[1.19 * s, -.12], [1.32 * s, -.08], [1.32 * s, .1], [1.17 * s, .14]], 'trim')
  } else if (isBlue(f)) {
    k.at(0, 0, .1, () => k.box(2.3 * s, 1.5 * s, 1.1, { b: .2 }))
    turn(k, [[.9 * s, .5], [.9 * s, .86], [.8 * s, .94], [0, .94]], 'frame', { n: 20, hi: [1] })
  } else {
    bar(k, hex(1.42 * s, 1.02 * s), -.45, .3, 'frame', { e: .12 })
    bar(k, hex(1.12 * s, .84 * s), .2, .72, 'main', { e: .12 })
  }
}
/** The same on both faces of a flat thing: above, and turned over below. */
const faces = (k, fn) => { fn(); k.at(0, 0, 0, fn, [0, 0, PI]) }
/** Three swept fins on the +X side from [x, z] back, the middle one pale: the allied mark. l long, step apart. */
const fins = (k, x, z, y, l, h, { step = .6, dz = .62, c = .46, less: q = .12, m = 'main', dx = 0 } = {}) => { for (let i = 0; i < 3; i++) { const w = l - i * q; k.at(x + i * dx, y - h / 2, z - i * step, () => k.plate([[0, 0], [w, -w * dz], [w, -w * dz - c], [0, -c]], h, { m: i === 1 ? 'accent' : m, b: .07, low: true })) } }
/** The yellow eye of the allied: a small block that looks forward. */
const eye = (k, s = 1) => { k.box(.5 * s, .42 * s, .8 * s, { m: 'frame', b: .07 * s }); k.at(0, .02, .38 * s, () => { turn(k, [[.2 * s, 0], [.22 * s, .12 * s], [.15 * s, .18 * s]], 'frame', { n: 12 }); turn(k, [[.16 * s, .1 * s], [.1 * s, .18 * s], [0, .2 * s]], 'trim', { n: 12 }) }) }
/** Bolts on a flat side: [[x, y, z]...], heads up. */
const studs = (k, list, r = .1) => k.bolts(list, r, { m: 'trim' })

/** Three cuts of 30 degrees, as the feathers of the badge: a flat outline from z0 to z1, w wide, the long side at -x. */
const feather = (w, z0, z1, n = 3) => {
  const p = [[-w / 2, z0], [w / 2, z0]], s = w / n
  for (let i = 0; i < n; i++) { const x = w / 2 - i * s, z = z1 - (n - 1 - i) * s * 1.6; p.push([x, z - s * .9], [x - s, z]) }
  return p
}
/** n places on a circle: [[x, y]...]. */
const ringOf = (n, r, from = 0) => Array.from({ length: n }, (_, i) => { const a = from + i / n * TAU; return [sin(a) * r, cos(a) * r] })

// ---------------------------------------------------------------- blades: a chain saw, a pair of talons that cut like scissors, a long blade that folds
// The kick goes against dir, so a dir that points back makes the blade stab to the front.
const STAB = [0, 0, -1]
weapons.blades = (k, f) => {
  if (isRed(f)) {
    const len = 9.6, r = 1.06, z0 = 2.6, c = len - r - .42, roll = .36
    joint(k, f, 1.05)
    // the engine: a cast block with a round cover at each side, a lid, two stacks
    along(k, [[.4, rect(2.3, 1.6, .5)], [.62, rect(2.9, 2, .6)], [2.7, rect(2.9, 2, .6)], [2.95, rect(2.5, 1.7, .5), true]])
    k.at(0, .94, 1.72, () => { k.loft([{ y: 0, p: rect(1.8, 1.9, .3) }, { y: .34, p: rect(1.6, 1.7, .3) }, { y: .45, p: rect(1.4, 1.5, .26), hi: true }], { m: 'panel' }); studs(k, [[-.48, .44, -.5], [.48, .44, -.5], [-.48, .44, .5], [.48, .44, .5]], .12) })
    k.mirror(() => {
      k.at(1.42, -.04, 1.7, () => { k.lathe([[.84, 0], [.84, .14], [.72, .26], [.3, .26]], { axis: 'x', m: 'panel', n: 16, hi: [1] }); k.lathe([[.3, .2], [.3, .36], [.2, .42], [0, .42]], { axis: 'x', m: 'trim', n: 10 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => k.at(.27, .52, 0, () => k.box(.04, .3, .12, { m: 'ink', b: 0 })), [i * PI / 3, 0, 0]) }) })
      k.at(1.05, .75, .85, () => { k.lathe([[.3, 0], [.3, .8], [.4, .86], [.4, 1.2], [.28, 1.2]], { m: 'metal', n: 12, hi: [3] }); k.lathe([[.28, 1.2], [.28, 1], [0, 1]], { m: 'ink', n: 12 }); k.lathe([[.31, .3], [.39, .33], [.39, .52], [.31, .55]], { m: 'trim', n: 12 }) }, [-.62, 0, -.4])
    })
    // the bow handle
    k.tube([[-1.35, -.3, 2.4], [-1.75, .9, 2.5], [-1, 2.05, 2.6], [1, 2.05, 2.6], [1.75, .9, 2.5], [1.35, -.3, 2.4]], .23, { m: 'rubber' })
    k.at(-.5, 2.13, 2.6, () => k.lathe([[.3, 0], [.3, 1]], { axis: 'x', m: 'trim', n: 10 }))
    // the clamp that holds the bar
    k.at(0, 0, 0, () => { k.at(0, 0, 3.15, () => k.box(2.86, 1.06, .8, { m: 'panel', b: .14 })); faces(k, () => studs(k, [[-.9, .52, 3.15], [.9, .52, 3.15]], .15)) }, [0, 0, roll])
    k.moving('recoil', [0, 0, 0], () => k.at(0, 0, 0, () => {
      const p = (q, a) => [...Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI; return [cos(t) * q, c + sin(t) * q] }), [-q, a], [q, a]]
      flat(k, 0, p(r, z0 - 1.3), .5, 'frame', { b: .08 })
      flat(k, 0, p(r - .24, z0 - 1.3), .74, 'metal', { b: .1 })
      // a long slot, and the wheel in the nose
      faces(k, () => { k.at(0, .365, 0, () => k.plate([[-.17, 4.1], [.17, 4.1], [.17, 6.4], [-.17, 6.4]], .03, { m: 'ink', b: 0 })); k.at(0, .35, c, () => { k.lathe([[.5, 0], [.5, .12], [.42, .18], [0, .18]], { m: 'trim', n: 14, hi: [1] }); k.bolts([0, 1, 2].map(i => [sin(i * TAU / 3) * .24, .16, cos(i * TAU / 3) * .24]), .11, { m: 'frame' }) }) })
      // the teeth lean forward
      const L = c - z0, A = PI * r, all = 2 * L + A, n = 17
      k.one(() => {
        for (let i = 0; i < n; i++) {
          const s = 1 + (all - 2) * i / (n - 1), t = (s - L) / r
          const [x, z, u, w] = s < L ? [r, z0 + s, 1, 0] : s < L + A ? [cos(t) * r, c + sin(t) * r, cos(t), sin(t)] : [-r, c - (s - L - A), -1, 0]
          flat(k, 0, [[-.36, -.12], [.26, -.12], [.38, .54], [.04, .38]].map(([a, b]) => [x - w * a + u * b, z + u * a + w * b]), .42, 'trim', { b: .05 })
        }
      })
    }, [0, 0, roll]))
    return { mouth: [[0, 0, len]], len, dir: STAB }
  }
  if (isBlue(f)) {
    const len = 9.6, z = 3.6
    joint(k, f)
    const p = both([[.62, 3.4], [1.1, 2.5], [1.2, .3], [1, .1]])
    k.at(0, -.66, 0, () => k.loft([{ y: 0, p: inset(p, .14) }, { y: .24, p: inset(p, 0) }, { y: 1.06, p: inset(p, 0) }, { y: 1.32, p: inset(p, .24), hi: true }]))
    k.at(-.35, .82, 1.5, () => eye(k, 1.15))
    k.mirror(() => k.at(1.35, 0, .25, () => k.rod(.27, 1.5, { m: 'frame' })))
    k.moving('recoil', [0, 0, 0], () => {
      for (const s of [1, -1]) k.at(0, s * .2, 0, () => k.at(0, 0, 0, () => {
        // from the lever behind the pin, out in a bow, to the hooked tip
        flat(k, 0, [[-1.75, 1.6], [-1.1, 1.5], [-.1, 2.7], [1, 3], [2.1, 4], [2.6, 5.4], [2.45, 7], [1.65, 8.6], [.3, len], [.95, 8.1], [1.3, 6.8], [1.15, 5.6], [.5, 4.6], [-.6, 4.2], [-1.5, 2.4]], .44, 'metal', { b: .12 })
        flat(k, 0, [[.68, 8.5], [.86, 8], [1.2, 6.8], [1.06, 5.66], [.4, 4.66], [.8, 4.3], [1.5, 5.3], [1.68, 6.8], [1.3, 8.2]], .6, 'accent', { b: .08 })
        // three feathers on its back, and a yellow hook
        for (const [x, q, l, a] of [[2.42, 6.3, 1.35, .15], [2.15, 5.1, 1.5, .42], [1.5, 4.1, 1.6, .72]]) k.at(x, s * .1, q, () => flat(k, 0, [[-.75, .5], [.12, .62], [.62, -l * .6], [.55, -l], [-.3, -.75]], .5, 'main', { b: .1 }), [0, -a, 0])
        flat(k, 0, [[2.54, 7.1], [1.74, 8.7], [.12, len + .3], [.74, 8.1], [1.1, 7]], .74, 'trim', { b: .16 })
      }, [0, 0, 0], [s, 1, 1]))
      k.at(0, -.7, z, () => { k.lathe([[.5, -.14], [.86, 0], [.96, .1], [.96, 1.3], [.84, 1.46], [.6, 1.46]], { m: 'frame', n: 20, hi: [3] }); k.lathe([[.62, 1.38], [.48, 1.56], [0, 1.64]], { m: 'trim', n: 16 }); k.lathe([[0, -.2], [.5, -.14]], { m: 'trim', n: 16 }) })
    })
    return { mouth: [[0, 0, len]], len, dir: STAB }
  }
  const len = 10.2, roll = .36
  joint(k, f)
  bar(k, hex(.62, .56), .6, 2.7, 'frame')
  for (const z of [.95, 1.5, 2.05]) bar(k, hex(.76, .7), z, z + .3, 'main', { e: .06 })
  // the guard: five petals and a red ring
  k.at(0, 0, 2.35, () => round(k, 5, () => petal(k, curve([[.35, -.1, .9, .18], [1, .05, 1.35, .18], [1.6, .4, 1.3, .18], [2.05, 1, .8, .14]]), 'trim', { fold: .14, cut: .3 })))
  bar(k, hex(.8, .74), 2.55, 2.95, 'frame', { e: .08 })
  k.moving('recoil', [0, 0, 0], () => k.at(0, 0, 2.5, () => {
    // three blades: each folds out of the one behind it, on a red pin
    const pin = (x, z, h) => k.at(x, -h / 2, z, () => k.plate(hex(.3, .3, true), h, { m: 'trim', b: .07, low: true }))
    flat(k, 0, [[.4, -1.4], [-.4, -1.4], [-.4, .3], [.4, .3]], .4, 'metal', { b: .06 })
    flat(k, 0, [[.62, 0], [-.62, 0], [-.92, 2.75], [-.2, 2.3], [.62, 2.9]], .62, 'main', { b: .14 })
    faces(k, () => k.at(0, .31, 0, () => k.plate([[.34, .5], [.34, 2.2], [.06, 1.9], [-.1, .5]], .04, { m: 'frame', b: 0 })))
    k.at(.2, 0, 2.5, () => {
      flat(k, 0, [[.4, -.5], [-1.02, -.5], [-1.04, 2.3], [-.4, 1.9], [.42, 2.5]], .44, 'frame', { b: .1 })
      flat(k, 0, [[-.62, -.4], [-1.24, -.4], [-1.24, 2.2], [-.66, 1.95]], .3, 'accent', { b: .08 })
      k.at(.12, 0, 2.2, () => {
        flat(k, 0, [[.32, -.6], [-.96, -.6], [-1.04, 1.5], [-.6, 2.6], [.5, 3.5], [.42, 1.6]], .3, 'accent', { b: .08 })
        flat(k, 0, [[.34, -.6], [-.3, -.6], [-.34, 1.4], [.5, 3.3], [.44, 1.5]], .4, 'metal', { b: .08 })
        pin(-.24, -.2, .8)
      }, [0, .14, 0])
      pin(-.24, -.2, .86)
    }, [0, .12, 0])
  }, [0, 0, roll]))
  return { mouth: [[0, 0, len]], len, dir: STAB }
}

// ---------------------------------------------------------------- chem: a glass tank with acid in it, hoses, and a wide head full of holes
/** Holes on a face that looks forward: [[x, y]...], r wide. */
const pores = (k, z, list, r, m = 'ink') => k.one(() => { for (const [x, y] of list) k.at(x, y, z, () => turn(k, [[r, 0], [r, .05], [0, .05]], m, { n: 8 })) })
/** Bubbles on the glass of a tank that stands: [[turn, height, size]...]. */
const bubbles = (k, r, list) => k.one(() => { for (const [a, y, s] of list) k.at(0, 0, 0, () => k.at(0, y, r - s * .4, () => turn(k, [[s, 0], [s * .8, s * .5], [0, s * .75]], 'accent', { n: 8, soft: true })), [0, a, 0]) })

weapons.chem = (k, f) => {
  if (isRed(f)) {
    const len = 7.5
    joint(k, f)
    // one great jar in an iron cage
    k.at(0, -.95, 1.95, () => {
      k.lathe([[1.3, 0], [1.56, .1], [1.56, .5], [1.4, .64], [0, .64]], { m: 'frame', n: 18, hi: [2] })
      k.lathe([[1.24, .56], [1.36, .9], [1.36, 2.25]], { m: 'glow', n: 18, soft: true }); k.lathe([[1.36, 2.25], [1.34, 2.7], [.96, 3.3]], { m: 'glass', n: 18, soft: true })
      k.lathe([[1.02, 3.05], [1.12, 3.14], [1.12, 3.5], [.98, 3.66], [0, 3.78]], { m: 'main', n: 16, hi: [2] })
      k.around(4, () => { limb(k, curve([[.4, 1.48, .42, .22], [1.4, 1.5, .42, .22], [2.6, 1.46, .42, .22], [3.35, 1.02, .42, .22]], 2), 'main'); k.at(0, .32, 1.55, () => k.bolts([[0, 0, 0]], .15, { dir: 'z', m: 'trim' })) }, PI / 4)
      k.lathe([[1.38, 1.4], [1.56, 1.44], [1.56, 1.74], [1.38, 1.78]], { m: 'trim', n: 18 })
      bubbles(k, 1.36, [[-.9, 1.05, .16], [-.6, 2, .2], [-1, 2.06, .12], [.2, 2.05, .16], [-.35, 1.12, .12]])
      // valve wheel at the side
      k.mirror(() => k.at(1.5, .3, 0, () => k.lathe([[.3, 0], [.42, .1], [.42, .26], [.3, .34], [.14, .3], [0, .3]], { axis: 'x', m: 'trim', n: 10 })))
    })
    turn(k, [[.66, 3.2], [.66, 5.7]], 'metal', { n: 14 }); for (const z of [3.45, 4.25]) band(k, .86, z, .34, 'main')
    k.tube([[0, 2.7, 1.95], [0, 3.35, 2.6], [0, 2.7, 3.9], [0, 1.2, 4.85], [0, .5, 5.1]], .26, { m: 'rubber' })
    k.at(0, .82, 4.95, () => k.lathe([[.42, -.2], [.42, .2]], { m: 'trim', n: 12 }), [.35, 0, 0])
    // the rose of a watering can
    turn(k, [[.66, 5.3], [.86, 5.5], [1.56, 6.7], [1.8, 6.8], [1.8, 7.12], [1.66, 7.22]], 'main', { n: 20, hi: [4] })
    band(k, 1.16, 5.72, .3)
    turn(k, [[1.68, 7.16], [1.16, 7.42], [0, 7.54]], 'trim', { n: 20, soft: true })
    pores(k, 7.46, ringOf(5, .58), .2); pores(k, 7.31, ringOf(9, 1.22, .3), .2)
    return { mouth: [[0, 0, len + .3]], len }
  }
  if (isBlue(f)) {
    const len = 7.6
    joint(k, f)
    bar(k, rect(1.4, 1.1, .24), .8, 5.9, 'main', { e: .12 })
    k.mirror(() => k.at(.71, 0, 0, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 0, 4.4 + i * .42, () => k.box(.04, .5, .2, { m: 'ink', b: 0 }), [.4, 0, 0]) })))
    // a glass cylinder lies along the back
    k.at(0, 1.42, .7, () => {
      turn(k, [[0, 0], [.7, 0], [1.05, .25], [1.05, .7]], 'main', { n: 20 }); turn(k, [[.98, .6], [.98, 2.9]], 'glow', { n: 20 }); turn(k, [[1.05, 2.8], [1.05, 3.2], [.72, 3.66], [0, 3.66]], 'main', { n: 20, hi: [1] })
      for (const z of [.55, 2.72]) band(k, 1.16, z, .28, 'trim', { n: 20 })
      k.at(0, 0, 1.75, () => k.at(0, 0, 0, () => bubbles(k, .98, [[-.4, -.5, .16], [-.75, .1, .2], [-.3, .5, .12], [.5, .3, .14]]), [-PI / 2, 0, 0]))
    })
    k.at(0, .5, 2.4, () => k.box(1.7, .6, 1.5, { m: 'frame', b: .1 }))
    k.tube([[0, 1.42, 4.3], [0, 1.5, 4.9], [0, 1.15, 5.6], [0, .4, 6]], .26, { m: 'rubber' })
    // the boom, swept back, three feathers behind it, a head at every step
    flat(k, 0, both([[0, 7.1], [.7, 7.1], [4, 5.2], [4.1, 4.6], [3.7, 4.4], [.7, 5.7], [0, 5.7]]), .7, 'main', { b: .16 })
    k.mirror(() => { for (let i = 0; i < 3; i++) flat(k, 0, [[0, .3], [.66, 0], [1.1, -1.2], [.5, -.8], [-.1, -.3]].map(([x, z]) => [1.1 + i * 1.02 + x, 5.5 - i * .52 + z]), .44, i === 1 ? 'accent' : 'panel', { b: .08 }) })
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.72 + i * 1.32, 0, 6.72 - i * .76, () => { k.one(() => { turn(k, [[.34, -.3], [.34, .2], [.84, .46], [.84, .8], [.72, .92], [0, .92]], 'trim', { n: 14 }); pores(k, .9, ringOf(4, .4), .17) }) }) })
    return { mouth: [[0, 0, len + .3]], len }
  }
  const len = 7.2
  joint(k, f)
  // a six-sided lantern full of acid
  k.at(0, -.75, 1.75, () => {
    k.loft([{ y: 0, p: hex(1.2, 1.2, true) }, { y: .12, p: hex(1.4, 1.4, true) }, { y: .42, p: hex(1.4, 1.4, true) }, { y: .54, p: hex(1.2, 1.2, true), hi: true }], { m: 'frame' })
    k.loft([{ y: .5, p: hex(.98, .98, true) }, { y: 1.75, p: hex(1.14, 1.14, true) }], { m: 'glow' }); k.loft([{ y: 1.75, p: hex(1.14, 1.14, true) }, { y: 2.55, p: hex(1.22, 1.22, true) }], { m: 'glass' })
    k.around(6, () => k.at(0, 1.5, 1.16, () => k.box(.26, 2.2, .26, { m: 'frame', b: .05 }), [.12, 0, 0]))
    // a roof with raised corners
    const eave = (r, y, up) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, c = i % 2 === 0; return [sin(a) * r * (c ? 1 : .82), y + (c ? up : 0), cos(a) * r * (c ? 1 : .82)] })
    skin(k, [eave(.9, 2.5, 0), eave(1.76, 2.5, .34), eave(1.8, 2.68, .34), eave(.5, 3.35, 0)], { ends: false, edge: { 0: 0 } })
    k.loft([{ y: 3.2, p: hex(.6, .6, true) }, { y: 3.55, p: hex(.5, .5, true) }, { y: 3.66, p: hex(.36, .36, true), hi: true }], { m: 'trim' })
  })
  // a stalk, and the head of a lotus
  limb(k, curve([[0, .6, .84, .84], [.1, 3, .72, .72], [.4, 4.4, .64, .64], [.24, 5.7, .6, .6]]), 'frame')
  for (const [y, z] of [[.22, 3.4], [.38, 4.3]]) k.at(0, y, z, () => bar(k, hex(.62, .62), 0, .3, 'main', { e: .06 }))
  k.mirror(() => k.tube([[1, .3, 2.6], [1.5, .5, 3.4], [1.3, .55, 4.6], [.5, .3, 5.5]], .17, { m: 'rubber' }))
  k.at(0, .2, 5.4, () => {
    turn(k, [[.5, 0], [.84, .4], [1.56, 1.3], [1.72, 1.45], [1.72, 1.72], [1.56, 1.84]], 'panel', { n: 20, hi: [4] }); turn(k, [[1.58, 1.8], [0, 1.86]], 'main', { n: 20 })
    pores(k, 1.83, [[0, 0], ...ringOf(6, .98)], .32)
    round(k, 5, () => petal(k, curve([[.6, .2, .8, .16], [1.35, .5, 1.45, .16], [2.1, .55, 1.5, .16], [2.75, .1, .8, .12]]), 'trim', { cut: .34, fold: .14 }))
  })
  return { mouth: [[0, .2, len + .3]], len }
}

// ---------------------------------------------------------------- thrower: a catapult, a drum of satchels, a tail with a bomb in its cup
weapons.thrower = (k, f) => {
  if (isRed(f)) {
    joint(k, f)
    // two beams, a frame with a padded stop
    k.mirror(() => {
      flank(k, 1.1, [[.1, -.7], [5.6, -.7], [6.3, -.3], [6.1, .3], [4.4, .5], [.4, .4]], .56, 'main', { b: .1 })
      k.at(1.66, -.16, 5.3, () => k.lathe([[0, 0], [.32, 0], [.32, .1], [.24, .16], [0, .16]], { axis: 'x', m: 'trim', n: 12 }))
      strut(k, [1.38, 0, 3], [1.38, 2.7, 4.5], .5, .62, 'main'); strut(k, [1.38, .1, 5.8], [1.38, 2.6, 4.6], .4, .46, 'frame')
    })
    k.at(0, 2.75, 4.5, () => { k.lathe([[0, -1.95], [.4, -1.95], [.4, -1.2]], { axis: 'x', m: 'trim', n: 12 }); k.lathe([[.4, 1.2], [.4, 1.95], [0, 1.95]], { axis: 'x', m: 'trim', n: 12 }); k.lathe([[.4, -1.2], [.54, -1.1], [.54, 1.1], [.4, 1.2]], { axis: 'x', m: 'rubber', n: 12 }) })
    k.at(0, -.4, 5.5, () => k.box(2.3, .42, .6, { m: 'frame' }))
    // the twisted spring that drives the arm
    k.mirror(() => k.at(.35, 0, 3.8, () => { for (let i = 0; i < 2; i++) k.at(.2 + i * .36, 0, 0, () => k.at(0, 0, 0, () => donut(k, .56, .19, 'metal', { n: 14 }), [0, PI / 2, 0])) }))
    k.moving('recoil', [0, 0, 0], () => {
      k.at(0, 0, 3.8, () => k.lathe([[0, -.42], [.5, -.42], [.5, .42], [0, .42]], { axis: 'x', m: 'frame', n: 14 }))
      strut(k, [0, 0, 3.8], [0, 2.4, 1.9], .74, .8, 'main', { to: .84 })
      strut(k, [0, .75, 3.21], [0, 1.03, 2.98], .9, .94, 'trim'); strut(k, [0, 1.3, 2.77], [0, 1.58, 2.55], .88, .92, 'trim')
      k.at(0, 2.42, 1.7, () => {
        k.lathe([[.3, -.5], [.8, -.4], [1.24, .1], [1.34, .5], [1.16, .5], [.9, 0], [0, -.1]], { m: 'main', n: 18 }); k.lathe([[1.28, .24], [1.46, .3], [1.46, .56], [1.2, .6]], { m: 'trim', n: 18 })
        // the charge: four fat sticks in a strap
        for (const [x, z] of ringOf(4, .6)) k.at(x, -.1, z, () => k.one(() => { k.lathe([[.46, 0], [.46, 1.6]], { m: 'main', n: 12 }); k.lathe([[.46, 1.6], [.46, 2.1], [.34, 2.22], [0, 2.22]], { m: 'accent', n: 12 }) }))
        k.lathe([[.94, .7], [1.1, .74], [1.1, 1.06], [.94, 1.1]], { m: 'panel', n: 14 })
        k.at(0, .9, 1.06, () => { k.box(.5, .5, .2, { m: 'frame', b: .05 }); k.at(0, 0, .1, () => turn(k, [[.17, 0], [.17, .05], [0, .05]], 'glow', { n: 10 })) })
      }, [-.38, 0, 0])
    })
    return { mouth: [[0, 4.2, 3]], len: 6.2, dir: [0, .3, .95] }
  }
  if (isBlue(f)) {
    const y = 1.45, len = 6.8
    joint(k, f)
    k.at(0, -.66, 2, () => k.box(1.8, .5, 3.4, { m: 'frame' }))
    k.moving('spin', [0, y, 2.5], () => k.at(0, y, 2.5, () => {
      turn(k, [[0, -1.24], [1.1, -1.24], [1.28, -1.05], [1.28, 1.05], [1.1, 1.24], [0, 1.24]], 'main', { n: 18, hi: [1, 3] })
      for (const z of [-1.1, .82]) turn(k, [[1.2, z], [1.5, z + .05], [1.5, z + .23], [1.2, z + .28]], 'frame', { n: 18 })
      // six satchels, each with a strap and a buckle
      round(k, 6, () => k.at(0, 1.62, 0, () => { k.box(1.2, .92, 2.1, { m: 'accent', b: .18 }); k.at(0, 0, 0, () => k.box(1.3, 1.02, .66, { m: 'trim', b: .08 })); k.at(0, .5, 0, () => k.box(.5, .14, .34, { m: 'frame', b: .04 })) }))
    }))
    k.at(0, y, 3.66, () => { turn(k, [[.86, 0], [.86, .3], [.74, .42], [.4, .42]], 'frame', { n: 18, hi: [1] }); turn(k, [[.46, .34], [.32, .5], [0, .56]], 'trim', { n: 14 }) })
    // a short, wide chute with a satchel in it
    bar(k, rect(1.7, 1.44, .24), 3.6, len - .6, 'main'); k.mirror(() => fins(k, .8, 5.1, 0, 1, .5, { step: .42, less: .1 }))
    along(k, [[len - 1.1, rect(1.8, 1.56, .3)], [len - .95, rect(2.1, 1.84, .34)], [len - .1, rect(2.36, 2.06, .36)], [len, rect(2.2, 1.9, .34), true], [len, rect(1.8, 1.5, .26)], [len - .4, rect(1.7, 1.4, .24)]], 'main')
    wall(k, len - .42, rect(1.7, 1.4, .2), .03, 'ink', { b: 0 })
    k.at(0, 0, len - .2, () => { k.box(1.2, .92, 1.3, { m: 'accent', b: .18 }); k.at(0, 0, .2, () => k.box(1.3, 1.02, .5, { m: 'trim', b: .08 })) })
    return { mouth: [[0, 0, len + .4]], len }
  }
  joint(k, f)
  k.mirror(() => { flank(k, .5, [[.2, -.7], [2.6, -.7], [3.8, .2], [2.2, .5], [1.7, 1.5], [.4, .9]], .46, 'main', { b: .1 }); k.at(.94, .3, 1.35, () => hub(k, f, .4)) })
  k.moving('recoil', [0, 0, 0], () => {
    const P = curve([[.2, 1.4, .92, .92], [2, 1.2, .84, .84], [3.6, 2.1, .72, .72], [4.2, 3.6, .6, .6], [3.8, 4.8, .54, .54]], 4)
    limb(k, P, 'frame')
    // plates along the back of the tail, each over the next
    for (const i of [3, 6, 9, 12]) { const [y, z, w] = P[i], [a, c] = off(P, i); k.at(0, y + a * w * .42, z + c * w * .42, () => k.at(0, 0, -.5, () => k.plate(leaf(1.35 - i * .045, 1.35, .26), .2, { m: 'main', b: .07, low: true })), [atan2(c, a), 0, 0]) }
    k.at(0, 3.3, 5.2, () => {
      round(k, 5, () => petal(k, curve([[.3, -.4, .6, .16], [1.05, 0, 1.2, .16], [1.42, .8, 1.25, .16], [1.7, 1.5, .6, .12]]), 'main', { cut: .28, inner: 'panel' }))
      k.at(0, 0, .75, () => ball(k, 1.08, 'trim')); k.at(0, 0, 1.68, () => { bar(k, hex(.5, .5), 0, .3, 'frame', { e: .06 }); turn(k, [[.22, .3], [.22, .32], [0, .32]], 'glow', { n: 6 }) })
    }, [-.3, 0, 0])
  })
  return { mouth: [[0, 3.8, 7]], len: 7, dir: [0, .3, .95] }
}

// ---------------------------------------------------------------- bombs: fat bombs in a cradle. A tank carries it upright, an aircraft hangs it upside down. On a shot one bomb slides out
weapons.bombs = (k, f) => {
  if (isRed(f)) {
    joint(k, f)
    const bomb = () => {
      turn(k, [[.36, 0], [.52, .8], [.98, 1.9], [1.05, 2.4], [1.05, 3.7], [.9, 4.4], [.62, 4.9]], 'main', { n: 16, soft: true }); turn(k, [[.7, 4.7], [.5, 5.1], [.24, 5.3]], 'trim', { n: 14 }); turn(k, [[.24, 5.24], [.24, 5.46], [0, 5.46]], 'metal', { n: 8 })
      band(k, 1.12, 3.72, .34)
      // four fins in a drum
      k.one(() => round(k, 4, () => flank(k, -.08, [[-.1, .2], [1.6, .5], [1, 1.02], [-.1, 1.02]], .16, 'panel', { b: 0 }), PI / 4)); turn(k, [[.98, -.1], [1.1, -.1], [1.1, .5], [.98, .5], [.98, -.1]], 'panel', { n: 16, hi: [1] })
    }
    for (const x of [-1.16, 1.16]) k.at(x, .3, .8, bomb)
    k.moving('recoil', [0, 0, 0], () => k.at(0, 2.22, .2, bomb))
    // an iron frame holds the stack
    wall(k, 2.8, [[-.8, 3.2], [.8, 3.2], [2.3, .95], [2.3, -.6], [1.9, -.95], [-1.9, -.95], [-2.3, -.6], [-2.3, .95]], .8, 'frame', { b: .14, low: true })
    k.mirror(() => k.at(1.2, -.92, 2.6, () => k.box(.8, .36, 4, { m: 'frame' })))
    return { mouth: [[0, 0, 6.2]], len: 6.2, dir: STAB }
  }
  if (isBlue(f)) {
    joint(k, f)
    // a swept rack, and three bombs in the order of a flight of birds
    flat(k, -.85, both([[0, 5.2], [.8, 5.2], [3.3, 3], [3.3, 1.6], [1.4, 2.1], [1.2, .6], [0, .6]]), .5, 'main', { b: .12 })
    k.mirror(() => fins(k, 2.7, 2.6, -.85, 1.3, .4, { step: .5, dx: -.2, c: .5 }))
    const bomb = (r, l) => {
      turn(k, [[r * .3, 0], [r * .62, l * .16], [r * .96, l * .38], [r, l * .5], [r, l * .66], [r * .74, l * .86]], 'accent', { n: 18, soft: true }); turn(k, [[r * .8, l * .83], [r * .5, l * .95], [0, l]], 'trim', { n: 18, soft: true })
      band(k, r * 1.06, l * .44, .36, 'frame', { n: 18 })
      round(k, 4, () => flank(k, -.09, [[l * .02, 0], [l * .36, r * .8], [l * .16, r * 1.45], [-l * .06, r * 1.45]], .18, 'main', { b: .05 }), PI / 4)
    }
    k.moving('recoil', [0, 0, 0], () => k.at(0, .62, .5, () => bomb(1.22, 6))); k.mirror(() => k.at(2.3, .3, .1, () => bomb(.98, 4.6)))
    return { mouth: [[0, .6, 6.6]], len: 6.6, dir: STAB }
  }
  joint(k, f)
  // a pod with four round bombs in it, like peas; the first is about to drop
  k.mirror(() => k.at(0, .1, 0, () => petal(k, curve([[.7, .7, .8, .2], [1.24, 2.2, 1.35, .2], [1.32, 4.8, 1.4, .2], [1.2, 7, .9, .14]]), 'main', { cut: .6, inner: 'panel', fold: .16 }), [0, 0, -PI / 2 - .66]))
  k.at(0, -1.12, 0, () => k.plate([[-.6, .4], [.6, .4], [1, 3], [.8, 6.4], [0, 5.8], [-.8, 6.4], [-1, 3]], .5, { m: 'frame', b: .12, low: true }))
  const pea = i => k.at(0, .46, 1.65 + i * 1.72, () => k.at(0, 0, 0, () => {
    ball(k, .9, 'trim', { spot: false }); k.lathe([[.9, -.13], [.97, -.1], [.97, .1], [.9, .13]], { m: 'frame', n: 18 })
    k.at(0, .78, 0, () => { k.plate(hex(.44, .44, true), .28, { m: 'frame', b: .07 }); k.at(0, .27, 0, () => k.plate(hex(.2, .2, true), .04, { m: 'glow', b: 0 })) })
  }, [i === 3 ? .7 : 0, 0, 0]))
  for (let i = 0; i < 3; i++) pea(i)
  k.moving('recoil', [0, 0, 0], () => pea(3))
  for (const z of [2.3, 5.75]) wall(k, z, [[-1.26, .06], [-1, .06], [-.8, -.55], [.8, -.55], [1, .06], [1.26, .06], [1, -1.1], [-1, -1.1]], .34, 'frame', { b: .07, low: true })
  return { mouth: [[0, .3, 7.6]], len: 7.6, dir: STAB }
}

// ---------------------------------------------------------------- drain: a mouth that sucks: fangs, hooks or spines that point inwards around a lit core
weapons.drain = (k, f) => {
  if (isRed(f)) {
    joint(k, f)
    // a ribbed trunk that rises and bends down again
    const P = curve([[0, .7, .84], [.6, 2, .84], [1, 3.4, .94], [.95, 4.7, 1.16]], 3)
    P.forEach(([y, z, r], i) => { const a = P[i - 1] ?? P[i], b = P[i + 1] ?? P[i]; k.at(0, y, z, () => donut(k, r, .3, i % 2 ? 'metal' : 'rubber'), [-atan2(b[0] - a[0], b[1] - a[1]), 0, 0]) })
    k.at(0, .9, 4.8, () => {
      turn(k, [[1.1, -.3], [1.8, .5], [2.06, 1]], 'main', { n: 20 }); k.at(0, 0, 1.05, () => donut(k, 1.84, .4, 'trim', { n: 22, sides: 8 })); turn(k, [[1.6, 1.2], [1.2, .3], [0, .2]], 'ink', { n: 20 })
      k.at(0, 0, .8, () => ball(k, .86))
      // six fangs, bent over the core
      round(k, 6, () => limb(k, curve([[1.7, .9, .78, .62], [1.8, 1.62, .66, .56], [1.4, 2.1, .44, .4], [.72, 2.1, .06, .06]]), 'accent'), PI / 6)
    }, [.12, 0, 0])
    // two jars that fill up, and the cables to them
    k.mirror(() => {
      k.at(1.7, -.5, 1.5, () => { k.lathe([[.4, -.3], [.66, -.2], [.66, .1], [.5, .16]], { m: 'main', n: 14 }); k.lathe([[.54, .1], [.54, 1]], { m: 'glow', n: 14 }); k.lathe([[.5, .94], [.66, 1], [.66, 1.3], [.5, 1.42], [0, 1.42]], { m: 'main', n: 14, hi: [2] }) })
      k.tube([[1.9, .8, 5.5], [2.7, 1.4, 4.6], [2.8, 2, 3], [2.1, 1.8, 1.8], [1.7, .8, 1.5]], .27, { m: 'rubber' })
    })
    return { mouth: [[0, .8, 7]], len: 7.2 }
  }
  if (isBlue(f)) {
    joint(k, f)
    k.at(0, .45, 0, () => {
      turn(k, [[.8, .8], [.8, 2.3], [1, 2.5], [2, 4.3], [2.24, 4.4], [2.24, 5], [2.04, 5.12]], 'main', { n: 22, hi: [5] }); turn(k, [[2.04, 5.12], [1.8, 5], [1.1, 3.8], [0, 3.6]], 'ink', { n: 22 })
      for (const z of [1.1, 1.7]) band(k, .98, z, .34, z > 1.5 ? 'accent' : 'frame', { n: 20 })
      k.at(0, 0, 4.75, () => ball(k, .86))
      // the vanes turn inwards
      k.moving('spin', [0, 0, 4.7], () => round(k, 7, () => wall(k, 4.6, [[-.1, .7], [.5, 1], [.55, 1.95], [-.42, 1.98]], .16, 'metal', { b: .05 })))
      // three talons with their joints
      round(k, 3, () => {
        limb(k, curve([[1.75, 3.5, 1.1, .56], [2.6, 4.8, 1, .56], [2.74, 6.2, .8, .5], [2.1, 7.4, .6, .46]]), 'main'); limb(k, curve([[2.24, 7.1, .7, .54], [1.6, 7.75, .5, .42], [.55, 7.7, .08, .08]]), 'trim')
        k.at(0, 2.84, 5.1, () => k.lathe([[.4, -.14], [.4, .1], [.3, .18], [0, .2]], { m: 'trim', n: 14 }))
        k.mirror(() => k.at(.5, 2.7, 6, () => k.one(() => { for (let i = 0; i < 2; i++) k.at(-.1, 0, -i * .3, () => k.box(.04, .3, .14, { m: 'ink', b: 0 })) })))
      })
      k.mirror(() => { k.tube([[2.2, .5, 4.7], [2.8, .7, 3.9], [2.6, .6, 2.6], [1.6, .3, 1.6], [.8, .1, 1.4]], .25, { m: 'rubber' }); k.at(2.26, .5, 4.7, () => k.box(.5, .7, .6, { m: 'frame', b: .08 }), [0, 0, .2]) })
    })
    return { mouth: [[0, .45, 7.8]], len: 7.8 }
  }
  joint(k, f)
  bar(k, hex(.7, .62), .6, 3.6, 'frame'); for (const z of [1.2, 1.9]) bar(k, hex(.9, .8), z, z + .34, 'panel', { e: .07 })
  k.at(0, 0, 3.4, () => turn(k, [[.5, 0], [.4, .6], [0, 1]], 'glow', { n: 6 }))
  k.at(0, 0, 5.3, () => ball(k, 1))
  // two leaves that close like a trap, their spines cross in front
  k.mirror(() => {
    k.at(0, 0, 0, () => petal(k, curve([[.4, 2.9, 1.1, .24], [1.8, 3.4, 2.3, .24], [2.76, 5, 3, .24], [2.4, 6.9, 2.3, .2], [1.7, 7.8, 1, .14]]), 'main', { fold: .24, cut: .4, inner: 'panel' }), [0, 0, -PI / 2])
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const q = [[2.45, 1.3, 4.1], [2.62, 1.36, 5.4], [2.3, 1.12, 6.6]][i]; towards(k, [q[0], q[1] * s, q[2]], [.35, s * 1.05, q[2] + .7], l => turn(k, [[.27, 0], [.2, l * .5], [0, l]], 'trim', { n: 8 })) }
    k.tube([[2.7, 0, 4.6], [3.2, 0, 3.4], [2.5, 0, 2.2], [1.3, 0, 1.6], [.7, 0, 1.4]], .22, { m: 'frame' })
  })
  return { mouth: [[0, 0, 7.6]], len: 7.8 }
}

// ---------------------------------------------------------------- magnet: a horseshoe, a yoke with two coils and pole plates, a crescent
weapons.magnet = (k, f) => {
  if (isRed(f)) {
    joint(k, f, 1.05)
    const w = 1.5, h = 1.36
    k.mirror(() => {
      k.at(0, 0, 0, () => {
        limb(k, curve([[0, 1.7, w, h], [1.3, 2.05, w, h], [2.1, 3.2, w, h], [2.16, 4.6, w, h], [2.1, 6.3, w, h]], 4), 'main', { b: .16 })
        limb(k, [[2.1, 6.1, w + .12, h + .1], [2.08, 7.7, w + .12, h + .1]], 'accent', { b: .18 })
        limb(k, [[2.1, 5.94, w + .22, h + .22], [2.1, 6.24, w + .22, h + .22]], 'trim', { b: .08 })
      }, [0, 0, -PI / 2])
      // the winding: three thick turns
      for (let i = 0; i < 3; i++) k.at(2.13, 0, 3.6 + i * .68, () => along(k, [[0, rect(1.7, 1.8, .4)], [.1, rect(1.92, 2.02, .46)], [.5, rect(1.92, 2.02, .46)], [.6, rect(1.7, 1.8, .4)]], 'trim', { soft: true }))
    })
    // an iron saddle holds it to the joint
    k.at(0, 0, 1.62, () => { k.box(1.7, 1.94, 1.9, { m: 'panel', b: .16 }); faces(k, () => studs(k, [[-.55, .96, -.6], [.55, .96, -.6], [-.55, .96, .6], [.55, .96, .6]], .14)) })
    return { mouth: [[0, 0, 7.8]], len: 7.8 }
  }
  if (isBlue(f)) {
    joint(k, f)
    // a swept yoke
    flat(k, 0, both([[0, 2.7], [1.1, 2.7], [1.5, 3.6], [2.9, 3.6], [3, 2.6], [2, 1.2], [0, 1]]), 1.3, 'main', { b: .18 })
    k.at(-.5, .86, 1.9, () => eye(k, 1.1))
    k.mirror(() => {
      fins(k, 2.5, 3.3, 0, 1.3, .6, { step: .56, dx: -.28, c: .5 })
      // a coil on each arm
      k.at(2.2, 0, 0, () => {
        turn(k, [[.9, 3.4], [.9, 5.9]], 'frame', { n: 16 }); for (let i = 0; i < 4; i++) k.at(0, 0, 3.86 + i * .44, () => donut(k, .98, .24, 'trim'))
        turn(k, [[.8, 5.38], [1.26, 5.42], [1.34, 5.5], [1.34, 5.72], [1.26, 5.8], [.8, 5.8]], 'metal', { n: 20, hi: [3] })
      })
      // the poles: white, cut at 30 degrees, a lit plate on each cut
      flat(k, 0, [[3.02, 5.8], [3.02, 7], [1.38, 7.95], [1.38, 5.8]], 1.6, 'accent', { b: .18 })
      k.at(2.2, 0, 7.5, () => k.box(1.2, .9, .14, { m: 'glow', b: .05 }), [0, .525, 0])
    })
    return { mouth: [[0, 0, 7.6]], len: 7.6 }
  }
  joint(k, f)
  k.at(0, .1, 0, () => {
    k.mirror(() => k.at(0, 0, 0, () => {
      limb(k, curve([[0, 1.7, 1.3, 1], [1.7, 2.2, 1.3, 1.15], [2.56, 4, 1.3, 1.15], [2, 5.8, 1.3, 1]], 4), 'main', { b: .18 })
      limb(k, curve([[2.06, 5.66, 1.42, 1.14], [1.56, 6.6, 1.4, 1.06], [2, 7.8, 1.2, .8]], 3), 'trim', { b: .18 })
      limb(k, [[1.93, 7.62, 1.36, 1], [2.02, 7.86, 1.36, 1]], 'accent', { b: .08 })
      // windings in two places
      for (const [y, z, a] of [[1.62, 2.2, 1], [2.5, 4.2, -.02]]) k.at(0, y, z, () => { for (const q of [-.44, .04]) along(k, [[q, rect(1.5, 1.3, .3)], [q + .08, rect(1.66, 1.46, .36)], [q + .32, rect(1.66, 1.46, .36)], [q + .4, rect(1.5, 1.3, .3)]], 'panel', { soft: true }) }, [-a, 0, 0])
    }, [0, 0, -PI / 2]))
    k.at(0, .52, 1.9, () => { k.plate(hex(.86, .86), .24, { m: 'frame', b: .07 }); k.at(0, .24, 0, () => flower(k, .62)) })
  }, [.04, 0, 0])
  return { mouth: [[0, 0, 7.8]], len: 7.8 }
}

// ---------------------------------------------------------------- drones: small machines with rotors, birds or wasps, half out of their cells, noses to the front. On a shot they leap out
weapons.drones = (k, f) => {
  if (isRed(f)) {
    joint(k, f)
    /** Four pale rotors on a cross, a round body with one eye. It looks the same from below. */
    const drone = () => {
      k.one(() => { for (const a of [PI / 4, -PI / 4]) k.at(0, .2, 0, () => k.box(.4, .3, 2.8, { m: 'main', b: .06 }), [0, a, 0]) })
      k.one(() => { for (const [x, z] of [[-1.02, -1.02], [1.02, -1.02], [-1.02, 1.02], [1.02, 1.02]]) k.at(x, .2, z, () => { k.lathe([[0, -.16], [.74, -.12], [.82, -.04], [.82, .04], [.74, .12], [0, .16]], { m: 'accent', n: 14 }); for (const s of [1, -1]) k.at(0, s * .14, 0, () => k.lathe(s > 0 ? [[.28, 0], [.22, .16], [0, .18]] : [[0, -.18], [.22, -.16], [.28, 0]], { m: 'trim', n: 8 })) }) })
      k.lathe([[0, -.42], [.44, -.3], [.68, 0], [.68, .3], [.44, .62], [0, .74]], { m: 'main', n: 14, soft: true }); k.lathe([[.66, .04], [.76, .08], [.76, .24], [.66, .28]], { m: 'trim', n: 14 }); k.at(0, .18, .62, () => ball(k, .34, 'glow', { spot: false }))
    }
    // two vaults with a gold lip, a beam out of each, and a drone at its end
    const vault = (r, h) => [[-r, -h], [r, -h], ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [cos(a) * r, sin(a) * r * .86] })]
    k.mirror(() => k.at(1.86, .1, 0, () => {
      along(k, [[.3, vault(1.2, .7)], [.6, vault(1.44, .84)], [2.7, vault(1.44, .84)]], 'main')
      along(k, [[1.5, vault(1.54, .9)], [1.8, vault(1.54, .9)]], 'panel')
      along(k, [[2.6, vault(1.52, .9)], [2.7, vault(1.62, .96)], [3.1, vault(1.62, .96)], [3.2, vault(1.48, .88), true], [3.2, vault(1.24, .7)], [2.8, vault(1.2, .66)]], 'trim'); wall(k, 2.8, vault(1.2, .66), .03, 'ink', { b: 0 })
      k.at(0, .14, 2.7, () => { ball(k, .62, 'main', { spot: false }); k.at(0, 0, .5, () => ball(k, .28, 'glow', { spot: false })) })
      k.at(0, -.56, 4, () => k.box(.7, .34, 3, { m: 'frame', b: .08 }))
      k.moving('recoil', [0, 0, 0], () => k.at(0, -.06, 5.15, drone))
      studs(k, [[-.5, 1.17, 1], [.5, 1.17, 1]], .12)
    }))
    return { mouth: [[-1.86, 0, 6.4], [1.86, 0, 6.4]], len: 6.6, dir: STAB }
  }
  if (isBlue(f)) {
    joint(k, f)
    // three boxes spread like a tail; the middle one is higher
    for (const [a, y, z] of [[-.46, .2, 0], [.46, .2, 0], [0, .75, .5]]) k.at(0, y, .1 + z, () => {
      along(k, [[.7, rect(1.5, 1.2, .3)], [1, rect(1.8, 1.5, .34)], [2.8, rect(1.8, 1.5, .34)]], a ? 'main' : 'panel')
      along(k, [[2.75, rect(1.9, 1.6, .36)], [2.8, rect(2.1, 1.8, .4)], [3.2, rect(2.1, 1.8, .4)], [3.2, rect(1.6, 1.3, .26)], [2.9, rect(1.5, 1.2, .24)]], 'frame'); wall(k, 2.9, rect(1.5, 1.2, .24), .03, 'ink', { b: 0 })
      // a bird that leaves its box: beak, eye, swept wings, tail
      k.moving('recoil', [0, 0, 0], () => k.at(0, .05, a ? 4.5 : 4.9, () => {
        k.one(() => { turn(k, [[.4, -1.4], [.6, -.2], [.64, .4], [.56, .8]], 'main', { n: 12, soft: true }); turn(k, [[.62, .7], [.5, 1.3], [0, 2.2]], 'trim', { n: 12 }) })
        k.at(0, .58, .2, () => k.box(.6, .36, .8, { m: 'glow', b: .12 }), [.1, 0, 0])
        k.one(() => k.mirror(() => flat(k, .02, [[.1, .8], [.5, .7], [1.5, -.2], [1.8, -1.1], [1, -.8], [.1, -.95]], .24, 'accent', { b: .06 })))
      }, [0, 0, 0], 1.08))
    }, [0, a, 0])
    k.at(0, 1.5, 1.7, () => { k.plate(feather(1, -.9, 1.1), .16, { m: 'main', b: .05 }) })
    return { mouth: [[0, .8, 7.4]], len: 7.4, dir: STAB }
  }
  joint(k, f)
  // the hive: a small roofed hub, and three six-sided cells with a wasp in each
  k.at(0, .1, 0, () => {
    along(k, [[.5, hex(1.3, .9)], [1.1, hex(2.1, 1.05)], [2, hex(2.1, 1.05)]], 'frame')
    k.at(0, .98, 1.5, () => { k.plate(leaf(2, 1.9, .3), .22, { m: 'trim', b: .07 }) }, [.16, PI, 0])
    for (const [a, x, y, z] of [[-.34, -1.7, 0, 1.2], [.34, 1.7, 0, 1.2], [0, 0, .5, 1.7]]) k.at(x, y, z, () => {
      along(k, [[-.3, hex(.9, .84)], [0, hex(1.16, 1.06)], [1.5, hex(1.16, 1.06)]], 'main')
      along(k, [[1.4, hex(1.2, 1.1)], [1.48, hex(1.3, 1.2)], [1.76, hex(1.3, 1.2)], [1.84, hex(1.2, 1.1), true], [1.84, hex(1, .92)], [1.6, hex(.96, .88)]], 'frame'); wall(k, 1.6, hex(.96, .88), .03, 'ink', { b: 0 })
      // a wasp: a striped tail, two broad wings, a pointed head with a red eye on each side
      k.moving('recoil', [0, 0, 0], () => k.at(0, .12, 3.3, () => {
        k.one(() => { turn(k, [[.4, -1.5], [.7, -1.1], [.74, -.5], [.5, .1]], 'main', { n: 12, soft: true }); turn(k, [[.5, .1], [.64, .3], [.5, .56]], 'main', { n: 12, soft: true }) })
        turn(k, [[.4, .5], [.54, .8], [.46, 1.3], [.16, 1.9], [0, 1.96]], 'frame', { n: 6 })
        k.mirror(() => k.at(.46, .16, 1.04, () => ball(k, .44, 'trim', { spot: false })))
        k.one(() => k.mirror(() => k.at(.05, .5, .34, () => k.at(0, 0, 0, () => k.plate([[-.24, 0], [.24, 0], [.7, 1], [.5, 1.7], [.02, 1.5], [-.46, 1.7], [-.66, 1]], .14, { m: 'accent', b: .05, low: true }), [-.16, PI - 1, 0]))))
      }, [0, 0, 0], 1.06))
    }, [0, a, 0])
  })
  return { mouth: [[0, .7, 6.2]], len: 6.4, dir: STAB }
}

// ---------------------------------------------------------------- arm: shoulder, elbow and wrist, with a tool, a cable and a lamp
/** A lamp in a cup, that looks forward. */
const lamp = (k, r, m = 'frame') => { turn(k, [[0, -r], [r * .8, -r * .8], [r * 1.1, r * .3], [r * 1.1, r * .6], [r * .86, r * .6]], m, { n: 12, hi: [2] }); turn(k, [[r * .9, r * .52], [r * .5, r * .74], [0, r * .8]], 'glass', { n: 12, soft: true }) }
weapons.arm = (k, f) => {
  const red = isRed(f), blue = isBlue(f)
  /** Two halves of an arm: S shoulder, E elbow, W wrist. The front half slides in and out. */
  const S = [0, .1, 1], E = red ? [0, 2.7, 3.1] : blue ? [0, 2.5, 3.6] : [0, 3.3, 2.7], W = red ? [0, .8, 5.7] : blue ? [0, .6, 6.7] : [0, 1.1, 6]
  const d = less(W, E), l = hypot(...d), dir = d.map(x => x / l)
  joint(k, f)
  if (red) {
    strut(k, S, E, 1.3, 1.3, 'main'); strut(k, [0, .8, 1.55], [0, 1.3, 1.95], 1.5, 1.5, 'trim')
    k.mirror(() => { k.at(.7, E[1], E[2], () => { hub(k, f, .95); k.bolts([0, 1, 2, 3].map(i => [.2, sin(i * PI / 2 + .8) * .64, cos(i * PI / 2 + .8) * .64]), .12, { dir: 'x', m: 'frame' }) }); piston(k, [.86, -.3, 1.5], [.86, 1.9, 4.1], .22); k.at(.62, .1, 1.05, () => hub(k, f, .66)) })
    k.at(0, E[1], E[2], () => k.lathe([[.86, -.76], [.86, .76]], { axis: 'x', m: 'panel', n: 16 }))
    towards(k, E, W, () => bar(k, rect(1.3, 1.3, .24), .4, 2.1, 'main'))
    k.moving('recoil', [0, 0, 0], () => towards(k, E, W, () => {
      bar(k, rect(.96, .96, .16), .9, l, 'metal')
      k.at(0, 0, l, () => {
        // a jaw as wide as a spanner
        turn(k, [[.62, -.5], [.84, -.4], [.84, .1], [.7, .2]], 'frame', { n: 14 })
        flat(k, 0, both([[0, 1.3], [.46, 1.3], [.62, 2.6], [1.1, 2.7], [1.66, 1.6], [1.2, .2], [.6, -.1], [0, -.1]]), .96, 'trim', { b: .16 })
        k.one(() => k.mirror(() => { for (let i = 0; i < 2; i++) k.at(.56 + i * .07, 0, 1.7 + i * .44, () => k.box(.2, 1.02, .14, { m: 'ink', b: 0 })) }))
        faces(k, () => k.at(0, .48, .62, () => k.lathe([[.4, 0], [.4, .1], [.3, .16], [0, .16]], { m: 'main', n: 12 })))
      })
    }))
    k.tube([[.5, 2.2, 2.2], [.74, 3.7, 2.4], [.8, 3.9, 3.7], [.6, 2.7, 4.7], [.4, 1.7, 5]], .18, { m: 'rubber' })
    k.at(-.95, 2.6, 4.2, () => { k.at(.2, -.3, 0, () => k.box(.4, .5, .3, { m: 'frame' })); lamp(k, .44) }, [.5, 0, 0])
  } else if (blue) {
    strut(k, S, E, 1, 1.1, 'main', { to: .9 })
    k.mirror(() => { k.at(.55, E[1], E[2], () => hub(k, f, .82)); k.at(.5, .1, 1, () => hub(k, f, .7)) })
    k.at(0, E[1], E[2], () => k.lathe([[.74, -.6], [.74, .6]], { axis: 'x', m: 'panel', n: 18 }))
    towards(k, E, W, () => { bar(k, rect(1.1, 1.16, .2), .3, 2.4, 'main', { to: .9 }); k.mirror(() => fins(k, .5, 1.9, 0, .9, .4, { step: .46, c: .34 })) })
    k.moving('recoil', [0, 0, 0], () => towards(k, E, W, () => {
      turn(k, [[.4, 1.4], [.4, l]], 'metal', { n: 14 })
      k.at(0, 0, l, () => {
        turn(k, [[.5, -.7], [.72, -.6], [.72, .1], [.6, .2], [.4, .2]], 'frame', { n: 18, hi: [2] })
        // a torch between two fingers
        turn(k, [[.46, .1], [.5, .7], [.26, 1.5], [.2, 2]], 'trim', { n: 14 }); k.at(0, 0, 2.2, () => ball(k, .36))
        k.mirror(() => k.at(0, 0, 0, () => { limb(k, curve([[.5, -.3, .74, .34], [1.16, .5, .74, .38], [1.24, 1.4, .64, .34], [.72, 2.4, .24, .16]]), 'accent') }, [0, 0, -PI / 2]))
      })
    }))
    k.tube([[.4, 2.1, 2.7], [.6, 3.4, 3], [.66, 3.5, 4.2], [.5, 2.5, 5.2], [.3, 1.4, 5.9]], .16, { m: 'rubber' })
    k.at(-.86, 2.35, 4.6, () => { k.at(.25, 0, -.1, () => k.box(.4, .3, .3, { m: 'frame' })); lamp(k, .36) }, [.45, 0, 0])
  } else {
    strut(k, S, E, .94, 1, 'main', { to: .8 }); towards(k, S, E, q => { for (const t of [.35, .62]) bar(k, hex(.72, .72), q * t, q * t + .3, 'frame', { e: .06 }) })
    k.mirror(() => { k.at(.46, E[1], E[2], () => hub(k, f, .72)); k.at(.42, .1, 1.05, () => hub(k, f, .6)) })
    k.at(0, E[1], E[2], () => k.lathe([[.62, -.5], [.62, .5]], { axis: 'x', m: 'frame', n: 6 }))
    k.at(0, E[1] + .3, E[2] - .3, () => flank(k, -.1, [[-.3, -.3], [.6, .1], [.1, .62], [-.8, .8], [-.8, .1]], .2, 'trim'))
    towards(k, E, W, () => bar(k, hex(.66, .66), .3, 2.2, 'main', { to: .86 }))
    k.moving('recoil', [0, 0, 0], () => towards(k, E, W, () => {
      bar(k, hex(.42, .42), 1, l, 'frame')
      k.at(0, 0, l, () => {
        bar(k, hex(.76, .76), -.4, .1, 'frame', { e: .08 })
        // a hand of three broad petals around a spark
        k.at(0, 0, 1.2, () => ball(k, .62))
        round(k, 3, () => { limb(k, curve([[.4, -.1, .7, .26], [1.2, .5, .96, .3], [1.42, 1.3, .9, .28]]), 'main'); limb(k, curve([[1.42, 1.2, 1, .36], [1.24, 1.9, .74, .3], [.6, 2.6, .1, .1]]), 'trim') })
      })
    }))
    k.tube([[.4, 2.6, 2], [.6, 4, 2], [.66, 4.2, 3.2], [.5, 3.1, 4.3], [.3, 1.9, 5.1]], .15, { m: 'rubber' })
    k.at(-.8, 3, 3.9, () => { k.at(.25, 0, -.1, () => k.box(.4, .26, .3, { m: 'frame' })); lamp(k, .36, 'panel') }, [.5, 0, 0])
  }
  return { mouth: [W.map((x, i) => x + dir[i] * 2.4)], len: W[2] + 2, dir }
}
