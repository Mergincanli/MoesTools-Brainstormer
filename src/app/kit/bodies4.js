// The big ones: airships, land battleships with three turrets, and submarines that surface. Each side has its own shapes.
import { SLOTS, rect, oval, both, inset, scaled, star } from './shape.js'

export const bodies = {}, drives = {}

// ---------------------------------------------------------------- tools for this file, and for cruisers.js
export const PI = Math.PI
const SIDES = [1, -1], lerp = (a, b, t) => a + (b - a) * t
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }
const mean = l => [0, 1, 2].map(i => l.reduce((s, p) => s + p[i], 0) / l.length)

/**
 * A closed skin over rings of corners [x, y, z], every ring with as many. hi(i, j): the strip from corner j to j + 1 behind ring i is a worn edge.
 * by: the way the line of such an edge faces. soft: round, as cast metal. paint(i, j): another surface for a strip.
 */
export function skin(k, rings, { m = 'main', hi = () => false, by, soft = false, paint } = {}) {
  k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }) // only starts a new piece
  const n = rings[0].length, F = []
  let out = 0
  for (let i = 0; i + 1 < rings.length; i++) {
    const c = mean([mean(rings[i]), mean(rings[i + 1])])
    F.push(rings[i].map((A, j) => { const B = rings[i][(j + 1) % n], C = rings[i + 1][(j + 1) % n], D = rings[i + 1][j], N = cross(sub(C, A), sub(D, B)); out += dot(N, sub(mean([A, B, C, D]), c)); return { A, B, C, D, N } }))
  }
  const s = out < 0 ? -1 : 1
  for (const f of F.flat()) f.N = unit(f.N.map(x => x * s))
  const round = (i, j) => { const v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) { const f = F[a]?.[(b + n) % n]; if (f) f.N.forEach((x, q) => { v[q] += x }) } return v }
  F.forEach((row, i) => row.forEach((f, j) => {
    const h = hi(i, j), p = row[(j + n - 1) % n].N, q = row[(j + 1) % n].N, ink = h ? by ?? (p[1] > q[1] ? p : q) : undefined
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
export const sec = (z, [tw, top], [w, y1, y2], [bw, low], b = .12) => both([[tw, top], [tw + b, top - b * .7], [w, y1], [w, y2], [bw, low]]).map(([x, y]) => [x, y, z])
/** A hull through such slices, its shoulders worn. */
export const hull = (k, secs, o = {}) => skin(k, secs, { hi: (i, j) => j === 0 || j === 8, ...o })
/** The slices, d fatter all round, for a shell over a hull. */
const fatter = (secs, d) => secs.map(r => { const c = mean(r); return r.map(([x, y, z]) => [x + Math.sign(x) * d, y + (y > c[1] ? d : -d), z]) })
/** One round slice of a gas body: half width, height above and below its middle y. q below 1 makes it squarer, above 1 sharper. */
const round = (z, w, up, dn, y, n = 16, q = 1) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * PI * 2, s = Math.sin(a), c = Math.cos(a), f = v => Math.sign(v) * Math.abs(v) ** q; return [f(s) * w, y + f(c) * (c > 0 ? up : dn), z] })
/** The slices of a gas body between its stations [z, w, up, down, y], and the one at any z. */
const between = (S, z) => { const i = Math.max(0, Math.min(S.length - 2, S.findIndex((s, j) => j && (s[0] - z) * (S[j - 1][0] - z) <= 0) - 1)), t = (z - S[i][0]) / (S[i + 1][0] - S[i][0]); return S[i].map((v, j) => lerp(v, S[i + 1][j], t)) }
/** A plate that stands on its edge along the unit: corners [z, y], it grows from x outwards. */
export const flank = (k, x, p, h, o) => k.at(x, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), h, o), [0, 0, -PI / 2])
/** A plate that faces forward: corners [x, y], it grows from z to the front. */
const face = (k, z, p, h, o) => k.at(0, 0, z, () => k.plate(p.map(([x, y]) => [x, -y]), h, o), [PI / 2, 0, 0])
/** A standing plate: corners [z, y], th thick, its middle at x = 0. */
export const fin = (k, p, th, o = {}) => flank(k, -th / 2, p, th, { low: true, b: Math.min(.09, th * .3), ...o })
/** A wing through stations from root to tip: [x, y, front, back, thickness]. The front edge is worn. */
const wing = (k, st, o = {}) => skin(k, st.map(([x, y, a, b, t]) => { const e = Math.min(.24, (a - b) * .2); return [[x, y - t * .18, a], [x, y + t * .12, a], [x, y + t * .5, a - e], [x, y + t * .3, b + e * .6], [x, y + .04, b], [x, y - .05, b], [x, y - t * .5, a - e * 1.4]] }), { hi: (i, j) => j === 1, ...o })
/** A feather along +Z: its end is cut at a slant, d says which way. */
export const feather = (w, l, d = 1) => [[-w / 2, 0], [w / 2, 0], [w / 2, d > 0 ? l : l - w * 1.3], [-w / 2, d > 0 ? l - w * 1.3 : l]]
/** A petal along +Z: narrow at the root, with a notch in the tip. */
export const petal = (w, l, root = .3) => both([[0, l * .86], [w * .17, l], [w * .4, l * .9], [w * .5, l * .62], [w * .42, l * .3], [w * root, 0]])
/** A cream petal in a purple frame. */
export const framed = (k, w, l, h = .16, root = .3, rim = .16) => { k.plate(petal(w, l, root), h, { m: 'frame', b: .05, low: true }); k.at(0, h - .02, 0, () => k.plate(inset(petal(w, l, root), rim), .09, { b: .03 })); k.at(0, .02, 0, () => k.plate(inset(petal(w, l, root), rim), .09, { b: .03 }), [0, 0, PI]) }
export const hexagon = (r, from = 0) => oval(r, r, 6, from)
/** The five petals of the badge, r wide, lying flat. */
const blossom = (k, r, { m = 'trim', h = .14 } = {}) => { k.around(5, () => k.at(0, 0, r * .14, () => k.plate(petal(r * .84, r * .86, .16), h, { m, b: Math.min(.05, h * .4) }))); k.lathe([[r * .24, 0], [r * .24, h * 1.4], [0, h * 1.9]], { m: 'accent', n: 10 }) }
/** The end of an engine, blowing along +Z: a rim, a dark throat and the fire in it. */
export function nozzle(k, r, { rim = 'metal', body = 'frame', n = 16, len = .9 } = {}) {
  k.lathe([[r * .9, 0], [r * 1.04, len * .3], [r * .96, len * .72]], { axis: 'z', m: body, n })
  k.lathe([[r * .96, len * .66], [r * 1.12, len * .72], [r * 1.12, len * .92], [r, len], [r * .82, len]], { axis: 'z', m: rim, n, hi: [2] })
  k.lathe([[r * .82, len], [r * .7, len * .6]], { axis: 'z', m: 'ink', n })
  k.lathe([[r * .76, len * .7], [r * .66, len * .84], [r * .34, len * .96], [0, len]], { axis: 'z', m: 'glow', n, soft: true })
}

// ---------------------------------------------------------------- how it hangs together
const TURN = { down: [0, 0, 0], up: [PI, 0, 0], right: [0, 0, PI / 2], left: [0, 0, -PI / 2], back: [PI / 2, 0, 0] }
let shift = 0
/** Adds a part of the drive that leaves to one side when the unit is pulled apart. */
export const go = (rig, dir, node, build, at) => rig.add('drive', node, k => { k.piece = shift = (shift + 61) % 240; k.at(0, 0, 0, () => build(k), TURN[dir].map(a => -a)) }, { at, rot: TURN[dir] })
/** The same for a left and a right one: build(k) makes the one at x above 0. */
export const pair = (rig, node, build, at = [0, 0, 0]) => { for (const d of SIDES) go(rig, d > 0 ? 'right' : 'left', node, k => k.at(0, 0, 0, () => build(k, d), [0, 0, 0], [d, 1, 1]), [at[0] * d, at[1], at[2]]) }
/** A joint at height h that rises and sinks a little on the way. Standing, it is still. */
export function afloat(rig, h, by = .3, speed = .8) {
  const root = rig.node(null, [0, h, 0])
  rig.tick.push(o => { const t = (o.t ?? 0) * speed, go = o.moving ?? 0; root.position.y = h + Math.sin(t) * by * go; root.rotation.z = Math.sin(t * .7) * .014 * go; root.rotation.x = Math.sin(t * .6) * .012 * go })
  return root
}
/** A joint that turns around its own Y as the unit moves. */
const spinner = (rig, node, at, speed, rot) => { const g = rig.node(rig.node(node, at, rot)); rig.tick.push(o => { g.rotation.y = (o.roll ?? 0) * speed }); return g }
/** The joint of a gun that hangs below: pulled apart it goes down, not up into the hull. */
const hanging = (rig, node, at) => { const a = rig.node(node, at); a.scale.set(1, -1, 1); const tur = rig.node(a), up = rig.node(tur); up.scale.set(1, -1, 1); return { tur, up } }
/**
 * The mount under a bow: a ring, a neck and two cheeks that hold the gun. y: how far below the ring the gun turns, z: how far in front, s: the size of the gun.
 * The gun hangs upside down: that way tall weapons point at the ground and do not grow into the hull.
 */
function bowMount(rig, u, up, y, z, s) {
  const f = u.side
  rig.add('turret', up, k => {
    const w = s * 1.3, r = s * 1.7, a = y - s * .62, c = z + s * .7
    if (f === 'soviet') {
      k.lathe([[0, y * .8], [r * .6, y * .74], [r * .95, y * .3], [r, 0], [r * .9, .2], [0, .2]], { n: 18, m: 'panel', soft: true })
      k.lathe([[r, -.14], [r + .2, -.08], [r + .2, .16], [r, .24]], { n: 20, m: 'trim' })
    } else if (f === 'allied') {
      k.lathe([[r * .84, -.3], [r, -.2], [r, .06], [r * .86, .14], [0, .14]], { n: 24, m: 'trim', hi: [2] })
      k.loft([{ y: y * .8, p: rect(w * 1.3, w * 1.1, .14) }, { y: -.16, p: rect(w * 1.7, w * 1.9, .24) }], { m: 'frame' })
    } else {
      k.loft([{ y: y * .8, p: hexagon(r * .5, PI / 6) }, { y: -.2, p: hexagon(r * .9, PI / 6) }, { y: .16, p: hexagon(r * .9, PI / 6) }], { m: 'frame' })
      k.at(0, -.2, 0, () => k.plate(hexagon(r * 1.08, PI / 6), .2, { m: 'panel', low: true }))
    }
    k.mirror(() => k.at(w, 0, 0, () => {
      if (f === 'soviet') { fin(k, [[-.6, -.1], [.6, -.1], [c + .1, y * .55], [c, a], [z - s * .6, a], [-.6, y * .5]], .3); k.at(.15, y, z, () => k.lathe([[s * .46, 0], [s * .46, .12], [s * .28, .2], [0, .2]], { axis: 'x', n: 14, m: 'trim', hi: [1] })) }
      else if (f === 'allied') { fin(k, [[-1, -.1], [.5, -.1], [c, y * .65], [c - s * .3, a], [z - s * .6, a], [-.7, y * .5]], .26); k.at(.13, y, z, () => k.lathe([[s * .4, 0], [s * .34, .12], [0, .12]], { axis: 'x', n: 16, m: 'trim' })) }
      else { fin(k, [[-.6, -.1], [.6, -.1], [c, y * .5], [c + .25, y], [z + s * .2, a], [z, a + s * .24], [z - s * .4, a], [-.65, y * .6]], .24, { m: 'frame' }); k.at(.12, y, z, () => k.lathe([[s * .4, 0], [s * .34, .14], [0, .16]], { axis: 'x', n: 6, m: 'main' })) }
    }))
  })
  return { node: up, at: [0, y, z], scale: s, rot: u.main === 'plasma' ? [0, 0, 0] : [0, 0, PI] }
}

// ================================================================ airships
bodies['soviet envelope'] = (rig, u) => {
  // a whale of riveted iron: a shield for a face, a round back, a grooved belly, a broad fluke
  const root = afloat(rig, 8.6), { tur, up } = hanging(rig, root, [0, -2.95, 4.5])
  const S = [[7.4, 2.5, 2.3, 2.4, 0], [6.4, 3.15, 2.85, 2.95, 0], [4, 3.6, 3.2, 3.25, 0], [1.2, 3.5, 3.1, 3.1, 0], [-1.6, 2.85, 2.6, 2.4, .15], [-4.2, 1.85, 1.8, 1.5, .5], [-6.4, 1, 1.05, .8, 1], [-8, .5, .55, .45, 1.35]], N = 20
  const slice = (z, d = 0, e = 0) => { const [, w, a, b, y] = between(S, z); return round(z + e, w + d, a + d, b + d, y, N, .9) }
  /** Runs fn on the skin at z, a radians from the top: up is outwards. */
  const on = (k, z, a, fn, turn = 0) => { const [, w, t, b, y] = between(S, z), f = v => Math.sign(v) * Math.abs(v) ** .9, h = Math.cos(a) > 0 ? t : b, [, w2, t2] = between(S, z - .5); k.at(f(Math.sin(a)) * w, y + f(Math.cos(a)) * h, z, () => k.at(0, 0, 0, fn, [-Math.atan((t - t2) * 2) * Math.cos(a), turn, 0]), [0, 0, -Math.atan2(Math.sin(a) / w, Math.cos(a) / h)]) }
  rig.add('body', root, k => {
    skin(k, S.map(s => slice(s[0])), { soft: true, paint: (i, j) => (j > 5 && j < 13 && i < 5 ? 'panel' : undefined) })
    // the grooves of the belly
    k.one(() => { for (const a of [PI - .75, PI - .38, PI, PI + .38, PI + .75]) k.tube([6, 4, 1.2, -1.6, -3.4].map(z => { const [, w, , b, y] = between(S, z); return [Math.sin(a) * w * 1.01, y + Math.cos(a) * b * 1.02, z] }), .07, { m: 'ink', step: 2, n: 5 }) })
    // the face: a shield in a gold rim, bent like the bow of an ice breaker
    const p = both([[0, 2.75], [1.7, 2.62], [3.4, 2.1], [3.6, .8], [3.2, -.95], [1.95, -2.35], [0, -3.15]])
    face(k, 7, p, .5, { m: 'trim', b: .14 })
    const q = inset(p, .44), at = (s, z, dy = 0) => q.map(([x, y]) => [x * s, y * s + dy, z])
    skin(k, [at(1, 7.4), at(1, 7.66), at(.64, 8.25, .1), at(.52, 8.32, .1)], { hi: i => i === 2, by: [0, 0, 1] })
    face(k, 8.3, star(1.35, .6).map(([x, y]) => [x, y + .12]), .18, { m: 'trim', b: .05 })
    // paired cuts in the rim, bolts in fours beside the star
    k.one(() => k.mirror(() => { for (const [x, y, t] of [[1.05, 2.44, -.08], [1.35, 2.42, -.08], [3.28, 1.3, 1.45], [3.26, 1, 1.45], [2.5, -1.45, .85], [2.28, -1.7, .85]]) k.at(x, y, 7.5, () => k.box(.08, .5, .06, { m: 'ink', b: 0 }), [0, 0, t]) }))
    k.mirror(() => { for (const [x, y] of [[2.35, 1.35], [1.55, -1.35]]) k.at(x, y, 7.86 - (x > 2 ? .18 : 0), () => k.bolts([[-.17, -.17, 0], [.17, -.17, 0], [-.17, .17, 0], [.17, .17, 0]], .12, { dir: 'z', m: 'trim' }), [.1, .5, 0]) })
    // the ribs: gold hoops
    for (const z of [5.3, 2.5, -.3, -3]) { skin(k, [slice(z, -.05, -.34), slice(z, .26, -.26), slice(z, .26, .26), slice(z, -.05, .34)], { m: 'trim' }) }
    // the eyes: low and far in front, under a heavy lid
    k.mirror(() => on(k, 4.35, PI * .6, () => {
      k.lathe([[.76, -.2], [.8, .2], [.66, .34], [.54, .34]], { n: 16, m: 'trim', hi: [1] }); k.lathe([[.56, .2], [.36, .4], [0, .46]], { n: 14, m: 'accent', soft: true }); k.lathe([[.24, .36], [.2, .52], [0, .54]], { n: 10, m: 'ink' })
      k.at(-.5, .16, 0, () => k.box(.62, .5, 1.8, { m: 'main', b: .14 }), [0, -.22, .35])
    }))
    // four bolts between the ribs
    k.mirror(() => { for (const z of [3.9, 1.1]) on(k, z, .95, () => k.bolts([[-.32, 0, -.32], [.32, 0, -.32], [-.32, 0, .32], [.32, 0, .32]], .17, { m: 'trim' })) })
    // the back: a walkway with a hatch, and two stacks where a whale blows
    k.at(0, 3.02, .6, () => { k.loft([{ y: -.2, p: rect(1.9, 3.6, .4) }, { y: .2, p: rect(1.7, 3.4, .4) }, { y: .3, p: rect(1.54, 3.24, .36), hi: true }], { m: 'panel' }) })
    k.mirror(() => k.at(.72, 2.9, 3.85, () => { k.lathe([[.62, -.3], [.62, .16], [.52, .28], [.42, .28], [.42, 1.15], [.56, 1.25], [.56, 1.7], [.4, 1.7]], { n: 14, m: 'metal', hi: [1, 6] }); k.lathe([[.41, 1.7], [.41, 1.4], [0, 1.4]], { n: 14, m: 'ink' }); k.lathe([[.43, .5], [.52, .54], [.52, .78], [.43, .82]], { n: 14, m: 'trim' }) }, [-.16, 0, -.2]))
    // the gondola: an iron boat with a glass front, hung on short posts
    k.at(0, -3.35, -.2, () => {
      for (const z of [-2.4, -.6, 1.2]) k.mirror(() => k.at(.95, .55, z, () => k.box(.4, .8, .5, { m: 'frame' }), [0, 0, -.2]))
      hull(k, [sec(-3.7, [.7, .5], [1.1, .1, -.3], [.6, -.8]), sec(-2.8, [1.05, .6], [1.6, .2, -.4], [.95, -1.15]), sec(1.7, [1.05, .6], [1.6, .2, -.4], [.95, -1.15]), sec(2.7, [.8, .5], [1.3, .1, -.3], [.75, -.95])])
      k.mirror(() => {
        k.at(1.62, -.08, -.6, () => k.box(.14, .5, 4.5, { m: 'frame', b: .04 }))
        for (let i = 0; i < 5; i++) k.at(1.7, -.08, 1 - i * .82, () => k.box(.1, .34, .56, { m: 'glass', b: .03 }))
        k.at(1.3, -.72, -.6, () => k.box(.16, .2, 4.4, { m: 'trim', b: .05 }), [0, 0, -.6])
      })
    })
    // a wide plate around the root of the tail
    skin(k, [slice(-6.3, -.1), slice(-6.2, .16), slice(-4.7, .16), slice(-4.6, -.1)], { m: 'panel' })
  })
  // the fluke with a gold edge, and a rudder like a shield
  go(rig, 'back', root, k => {
    k.mirror(() => k.at(0, 1.35, -7.4, () => { wing(k, [[.2, 0, 1.3, -.9, .7], [2, .12, .5, -1.4, .6], [3.6, .34, -1, -2.3, .4], [4.1, .42, -1.9, -2.6, .3]]); wing(k, [[.3, .02, -.75, -1.25, .4], [2, .13, -1.2, -1.75, .4], [3.6, .35, -2.1, -2.6, .3], [4.2, .43, -2.4, -2.95, .22]], { m: 'trim' }) }))
    fin(k, [[-4.4, 2.1], [-5.7, 4.3], [-6.5, 4.9], [-7.9, 4.8], [-8.4, 4], [-7.8, 1.6]], .6)
    fin(k, [[-5.6, 4.08], [-6.5, 4.98], [-7.95, 4.88], [-8.48, 4], [-8.38, 3.6]], .74, { m: 'trim' })
    k.mirror(() => k.at(.32, 3.2, -6.9, () => k.at(0, 0, 0, () => k.plate(star(.72), .08, { m: 'trim', b: .03 }), [0, 0, -PI / 2])))
  })
  // the engines: a fat drum in gold straps on a thick arm, two on each side of the wing root
  pair(rig, root, k => {
    wing(k, [[2.2, -.5, 1.1, -1.7, 1.1], [5, -1.4, .8, -1.3, .85]])
    k.at(3.6, -.62, -.2, () => k.box(.24, .3, 2.6, { m: 'trim', b: .06 }), [0, 0, -.3])
    k.at(5.5, -1.5, -.2, () => {
      k.lathe([[.5, -2], [.86, -1.55], [1.02, -.5], [1.02, 1.1]], { axis: 'z', n: 18 }); k.lathe([[1, 1], [1.16, 1.05], [1.16, 1.45], [1, 1.6], [.8, 1.6]], { axis: 'z', n: 18, m: 'trim', hi: [2] })
      k.lathe([[.82, 1.6], [.7, 1.2], [0, 1.2]], { axis: 'z', n: 16, m: 'ink' }); k.lathe([[.32, 1.2], [.3, 1.6], [0, 1.9]], { axis: 'z', n: 10, m: 'metal' })
      for (const z of [-.95, .35]) k.lathe([[1, z - .13], [1.13, z - .1], [1.13, z + .1], [1, z + .13]], { axis: 'z', n: 18, m: 'panel' })
      k.at(.3, .95, -.3, () => { k.lathe([[.26, -.2], [.26, .5], [.36, .56], [.36, .95], [.24, .95]], { n: 12, m: 'metal' }); k.lathe([[.25, .95], [.25, .7], [0, .7]], { n: 12, m: 'ink' }) }, [-.5, 0, -.2])
    })
  }, [0, 0, -1.7])
  for (const d of SIDES) go(rig, 'back', spinner(rig, root, [5.5 * d, -1.5, -4.05], 1.4 * d, [PI / 2, 0, 0]), k => k.at(0, 0, 0, () => { k.lathe([[0, -.5], [.3, -.36], [.44, -.05], [.44, .2], [0, .2]], { n: 12, m: 'trim', soft: true }); k.around(4, () => k.at(0, 0, .3, () => k.plate([[-.22, 0], [.22, 0], [.46, 1.1], [.46, 1.75], [-.46, 1.75], [-.46, 1.1]], .16, { m: 'metal' }), [0, 0, .45])) }, [PI / 2, 0, 0]))
  rig.sockets = {
    main: bowMount(rig, u, up, -1.35, .9, .95), secondary: { node: root, at: [0, 3.15, 5.6], scale: .6 }, coax: { node: root, at: [-1.75, -2.6, 5.2], scale: .5 }, roof: { node: root, at: [0, 3.3, .9], scale: .9 },
    front: { node: root, at: [0, -1.7, 7.9], scale: .8 }, rear: { node: root, at: [0, -3.5, -3.9], scale: .7 }, sides: { node: root, at: [3.55, .3, .5], scale: .75 }, inside: { node: root, at: [0, 2.7, -1.8], scale: .8 }, drive: { node: root, at: [5.5, -2.5, -1.8], scale: .5, low: true },
  }
  return { tur }
}

bodies['allied envelope'] = (rig, u) => {
  // a bird of prey that dives: a hooked beak, two folded wings that end in feathers, four swept fins
  const root = afloat(rig, 8.4), { tur, up } = hanging(rig, root, [0, -2.45, 3.9])
  const S = [[7, 1.15, .9, .95, .1], [5.7, 1.85, 1.5, 1.6, .05], [3.6, 2.75, 2.4, 2.45, 0], [1, 3.15, 2.8, 2.75, 0], [-2, 2.8, 2.5, 2.35, .1], [-5, 1.75, 1.6, 1.4, .4], [-7.4, .75, .75, .65, .7]], N = 20
  const slice = (z, d = 0, e = 0) => { const [, w, a, b, y] = between(S, z); return round(z + e, w + d, a + d, b + d, y, N, 1.06) }
  rig.add('body', root, k => {
    skin(k, S.map(s => slice(s[0])), { soft: true, paint: (i, j) => (j > 6 && j < 12 && i < 5 ? 'panel' : undefined) })
    // the hood of the head and the beak
    skin(k, [slice(4.55, -.05), slice(4.7, .12), slice(6.9, .1), slice(7, -.05)], { m: 'main', soft: false })
    hull(k, [sec(6.6, [.6, 1.2], [1.3, .4, -.05], [.7, -.85]), sec(8.1, [.42, .7], [.85, .05, -.35], [.45, -1.05]), sec(9.15, [.14, -.25], [.24, -.55, -.95], [.14, -1.6]), sec(9.4, [.05, -1.25], [.08, -1.5, -1.75], [.05, -2.1])], { m: 'trim' })
    k.mirror(() => k.at(.92, .32, 7.75, () => k.box(.1, .12, .7, { m: 'ink', b: 0 }), [.1, -.3, 0]))
    // an eye on each side under a dark brow
    k.mirror(() => {
      k.at(1.68, .5, 6, () => { k.lathe([[.62, -.3], [.62, .16], [.5, .24]], { axis: 'x', m: 'frame', n: 16, hi: [1] }); k.lathe([[.51, .14], [.3, .32], [0, .38]], { axis: 'x', m: 'trim', n: 16, soft: true }); k.at(.26, .02, .1, () => k.lathe([[.19, 0], [.15, .13], [0, .14]], { axis: 'x', m: 'ink', n: 10 })) }, [0, -.42, .12])
      k.at(1.5, 1.12, 5.9, () => k.plate([[-.5, 1.7], [.2, .9], [.62, -.5], [.7, -2.6], [.1, -1.7], [-.45, -.7]], .3, { m: 'frame', b: .08, low: true }), [.2, .1, -.5])
    })
    // the folded wings: long feathers, one over the other, from the shoulder to beyond the hull
    k.mirror(() => k.at(2.2, 1.35, 2.7, () => {
      for (let i = 0; i < 4; i++) k.at(-.4 + i * .5, .1 - i * .1, -.6 - i * .5, () => k.plate(feather(1.15, 8.6 - i * 1.35, -1), .24, { m: i === 1 ? 'frame' : i === 3 ? 'trim' : 'main', b: .08, low: true }), [.01, PI - .02 - i * .075, 0])
      // the shoulder, a wedge that caps the roots
      k.loft([{ y: .1, p: [[-.9, 1.6], [.5, 1.5], [1.7, -.2], [1.85, -2.6], [.8, -1.9], [.4, -3.1], [-.4, -2.2], [-1, -3.2]] }, { y: .36, p: [[-.9, 1.6], [.5, 1.5], [1.7, -.2], [1.85, -2.6], [.8, -1.9], [.4, -3.1], [-.4, -2.2], [-1, -3.2]] }, { y: .5, p: [[-.8, 1.4], [.42, 1.32], [1.5, -.2], [1.68, -2.2], [.8, -1.6], [.36, -2.7], [-.36, -1.95], [-.84, -2.8]], hi: true }])
      k.at(.5, .5, -.3, () => k.plate(star(.5), .08, { m: 'trim', b: .03 }))
    }, [0, 0, -.72]))
    // a spine, and three cuts in each side of the belly
    k.at(0, 2.62, 1.6, () => k.loft([{ y: -.1, p: both([[0, 2.2], [.7, 1.2], [.7, -4], [.3, -5]]) }, { y: .3, p: both([[0, 1.9], [.55, 1.1], [.55, -3.8], [.2, -4.7]]) }, { y: .38, p: both([[0, 1.7], [.46, 1], [.46, -3.7], [.14, -4.5]]), hi: true }], { m: 'frame' }), [-.02, 0, 0])
    // the gondola: a slim pod with one long window
    k.at(0, -2.75, -.6, () => {
      k.at(0, .7, .1, () => k.loft([{ y: -.4, p: both([[0, 2.2], [.7, 1], [.7, -2], [0, -2.8]]) }, { y: .5, p: both([[0, 2.6], [.9, 1.2], [.9, -2.4], [0, -3.4]]) }], { m: 'frame' }))
      hull(k, [sec(-4.1, [.2, .4], [.4, .25, .1], [.2, 0]), sec(-1.8, [.8, .5], [1.25, .1, -.3], [.7, -.95]), sec(1.2, [.8, .5], [1.25, .1, -.3], [.7, -1.05]), sec(2.9, [.3, .2], [.5, 0, -.2], [.24, -.6])])
      hull(k, [sec(-1.4, [.95, .24], [1.31, .06, -.26], [.95, -.45]), sec(1.2, [.95, .24], [1.31, .06, -.26], [.95, -.45]), sec(2.4, [.55, .14], [.8, .02, -.22], [.5, -.42])], { m: 'glass' })
    })
  })
  // four fins, each cut in three feathers with a yellow edge
  go(rig, 'back', root, k => { for (const a of [.8, -.8, PI - .9, PI + .9]) k.at(0, .5, -4.6, () => { fin(k, [[1.6, 1], [-.5, 3.3], [-2.6, 4.7], [-2.2, 3.55], [-3.6, 3.75], [-3, 2.6], [-4.3, 2.6], [-3, .4]], .34); fin(k, [[-.3, 3.2], [-2.62, 4.76], [-2.42, 4.1], [-.9, 2.9]], .44, { m: 'trim' }); fin(k, [[.4, 1.3], [-.6, 2.3], [-1.6, 2.3], [-.9, 1.3]], .42, { m: 'frame' }) }, [0, 0, a]) })
  go(rig, 'back', root, k => k.at(0, .72, -7.2, () => nozzle(k, .72, { rim: 'trim', len: 1.1 }), [0, PI, 0]))
  // a fan in a ring on each side
  pair(rig, root, k => {
    wing(k, [[1.6, -1.3, 1, -1.1, .6], [4.5, -2, -.1, -1.5, .45]], { m: 'frame' })
    k.at(5.55, -2.05, -.6, () => {
      k.lathe([[1.12, -.95], [1.26, -.95], [1.44, -.3], [1.46, .45], [1.34, .85], [1.16, .95], [1.06, .8], [1.12, -.95]], { axis: 'z', n: 26, hi: [4] }); k.lathe([[1.16, .9], [1.36, .98], [1.32, 1.12], [1.06, 1.12], [1.04, .8]], { axis: 'z', n: 26, m: 'trim' }); k.lathe([[1.3, -.62], [1.44, -.58], [1.48, -.28], [1.36, -.24]], { axis: 'z', n: 26, m: 'panel' })
      k.at(0, 0, -.45, () => { k.box(2.3, .16, .3, { m: 'frame', b: .03 }); k.box(.16, 2.3, .3, { m: 'frame', b: .03 }); k.lathe([[0, -.7], [.3, -.5], [.4, 0], [.3, .4]], { axis: 'z', n: 12, m: 'frame' }) })
      for (let i = 0; i < 3; i++) fin(k, [[-.4 - i * .1, 1.5 - i * .02], [-1.2 - i * .3, 2 - i * .3], [-2.1 - i * .2, 1.9 - i * .4], [-1 - i * .1, 1.1 - i * .1]].map(([z, y]) => [z, y]), .2 + i * .02, { m: i === 1 ? 'frame' : i ? 'trim' : 'main' })
    })
  })
  for (const d of SIDES) go(rig, 'back', spinner(rig, root, [5.55 * d, -2.05, -.4], 2 * d, [PI / 2, 0, 0]), k => k.at(0, 0, 0, () => { k.lathe([[.34, 0], [.34, .3], [.18, .6], [0, .66]], { n: 12, m: 'trim' }); k.around(5, () => k.at(0, .15, .26, () => k.plate([[-.13, 0], [.13, 0], [.3, .8], [-.22, .8]], .1, { m: 'metal', b: .03 }), [0, 0, .4])) }, [0, 0, 0]))
  rig.sockets = {
    main: bowMount(rig, u, up, -1.3, .8, .92), secondary: { node: root, at: [0, 2.75, 3.6], scale: .55 }, coax: { node: root, at: [-1.1, -1.5, 5.2], scale: .45 }, roof: { node: root, at: [0, 3, .6], scale: .85 },
    front: { node: root, at: [0, -1.2, 6.4], scale: .7 }, rear: { node: root, at: [0, -2.5, -4.2], scale: .6 }, sides: { node: root, at: [3.1, -.9, 2.2], scale: .75 }, inside: { node: root, at: [0, 2.7, -2.2], scale: .75 }, drive: { node: root, at: [5.55, -3.4, -.6], scale: .5, low: true },
  }
  return { tur }
}

/** A roof whose corners turn up. C: its corners [x, z], up: how high they go, sag: how far the edges hang in, rise and inner: the height and size of its flat top. */
export function eave(k, C, { up = .5, sag = .05, h = .2, rise = .7, inner = .5, m = 'main', b = .1, rib = 0 } = {}) {
  const n = C.length, S = [0, .25, .5, .75], P = C.flatMap(([x, z], i) => { const [u, w] = C[(i + 1) % n]; return S.map(t => { const s = 1 - sag * Math.sin(t * PI); return [(x + (u - x) * t) * s, (z + (w - z) * t) * s, up * Math.abs(2 * t - 1) ** 1.7] }) })
  const r = (s, y, lift) => P.map(([x, z, q]) => [x * s, y + q * lift, z * s])
  if (rib) for (let i = 0; i < n; i++) { const a = r(1.03, h, 1)[i * 4], b = r((1 + inner) / 2, h + rise * .42 + .03, .35)[i * 4], c = r(inner, h + rise, 0)[i * 4]; k.one(() => { k.tube([a, b], rib, { m: 'frame', n: 6 }); k.tube([b, c], rib, { m: 'frame', n: 6 }) }) }
  skin(k, [r(1, 0, 1), r(1, h - b, 1), r(1 - b / 3, h, 1), r((1 + inner) / 2, h + rise * .42, .35), r(inner, h + rise, 0)], { m, hi: i => i === 1, by: [0, 1, 0] })
}

bodies['empire envelope'] = (rig, u) => {
  // a long lantern: cream paper on a purple frame with six edges, bent upwards at both ends, over a boat with a roof. A red flower opens on its bow
  const root = afloat(rig, 9), { tur, up } = hanging(rig, root, [0, -4.15, 4.3])
  const lift = z => .042 * z * z, size = z => 3.45 * (1 - (Math.abs(z) / 9) ** 2.3), E = 6.1, bay = 2 * E / 4, tip = E * .084
  /** A slice of the lantern: six corners and the middles of its sides, where the paper hangs in. */
  const slice = (z, d = 0, e = 0) => { const r = size(z) + d, t = Math.abs((z + E) / bay % 1 - .5) * 2, hang = lerp(.9, 1, t * t); return Array.from({ length: 12 }, (_, i) => { const a = i / 12 * PI * 2, q = i % 2 ? r * .866 * (d ? 1 : hang) : r; return [Math.sin(a) * q, lift(z) + Math.cos(a) * q * .96, z + e] }) }
  rig.add('body', root, k => {
    skin(k, Array.from({ length: 17 }, (_, i) => slice(-E + i * E / 8)))
    // the frame: six long ribs and the hoops between them
    k.one(() => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.tube(Array.from({ length: 9 }, (_, j) => { const z = -E + j * E / 4, r = size(z) + .06; return [Math.sin(a) * r, lift(z) + Math.cos(a) * r * .96, z] }), .17, { m: 'frame', step: 2, n: 6 }) } })
    for (const z of [-bay, 0, bay]) skin(k, [slice(z, .02, -.2), slice(z, .2, -.15), slice(z, .2, .15), slice(z, .02, .2)], { m: 'frame' })
    for (const s of SIDES) k.at(0, lift(E), s * E, () => k.at(0, 0, 0, () => {
      // the caps: a purple collar in steps, and leaves that lie back over the paper
      k.lathe([[0, -.3], [2.15, -.3], [2.35, 0], [2.35, .42], [1.7, .75], [1.5, 1.35], [.9, 1.7], [0, 1.75]], { axis: 'z', n: 6, from: 0, m: 'frame', hi: [3, 5] })
      // the red flower opens on the bow
      if (s > 0) {
        for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .75, 1.5, () => { k.plate(petal(2.05, 2.5, .24), .24, { m: 'trim', b: .07, low: true }); k.at(0, -.04, .1, () => k.plate(both([[0, 1.5], [.22, .8], [.1, 0]]), .08, { m: 'accent', b: 0 })) }, [-PI / 2 - .32, 0, 0]), [0, 0, i / 5 * PI * 2])
        k.lathe([[.85, 1.3], [.85, 1.75], [.5, 2.1], [0, 2.2]], { axis: 'z', n: 10, m: 'accent' })
      }
      for (let i = 0; i < 6; i++) k.at(0, 0, 0, () => k.at(0, 2, .5, () => framed(k, 1.9, 3, .15, .34), [-.12, PI, 0]), [0, 0, (i + .5) / 6 * PI * 2])
    }, [-tip * .8, s > 0 ? 0 : PI, 0], [1, 1, 1]))
    // a saddle on the ridge
    k.at(0, 3.2, 0, () => k.loft([{ y: -.5, p: hexagon(1.5).map(([x, z]) => [x, z * 1.5]) }, { y: .2, p: hexagon(1.3).map(([x, z]) => [x, z * 1.5]) }, { y: .3, p: hexagon(1.18).map(([x, z]) => [x, z * 1.5]), hi: true }], { m: 'frame' }))
    // the boat, on four cords, with a roof
    k.at(0, -4.5, 0, () => {
      hull(k, [sec(-5.2, [.14, 1.7], [.2, 1.6, 1.4], [.08, 1.2]), sec(-3.9, [.6, .7], [.95, .5, .2], [.36, -.2]), sec(-2, [1, .3], [1.45, .15, -.15], [.7, -.8]), sec(2, [1, .3], [1.45, .15, -.15], [.7, -.8]), sec(3.9, [.6, .7], [.95, .5, .2], [.36, -.2]), sec(5.2, [.14, 1.7], [.2, 1.6, 1.4], [.08, 1.2])], { m: 'frame' })
      k.loft([{ y: .2, p: rect(1.9, 3.9, .3) }, { y: 1, p: rect(1.8, 3.7, .3) }], { m: 'main' })
      k.mirror(() => {
        for (const z of [-1.2, 0, 1.2]) k.at(.93, .62, z, () => k.box(.1, .44, .8, { m: 'glass', b: .03 }))
        for (const z of [-3.5, 3.5]) k.tube([[.6, .6, z], [1.4, 2.7, z * .9]], .12, { m: 'frame' })
        k.at(1.32, .02, 0, () => k.box(.24, .16, 4, { m: 'main', b: .05 }))
        // a shelf on each side, for a gun
        k.at(1.7, .06, 2, () => k.loft([{ y: -.4, p: hexagon(.4) }, { y: .12, p: hexagon(.72) }, { y: .3, p: hexagon(.72) }, { y: .38, p: hexagon(.62), hi: true }], { m: 'frame' }))
      })
      k.at(0, .95, 0, () => eave(k, [[1.9, 2.6], [1.9, -2.6], [-1.9, -2.6], [-1.9, 2.6]], { up: .45, rise: .5, inner: .45, h: .18 }))
    })
  })
  // three petals stand around the tail as fins
  go(rig, 'back', root, k => { for (const a of [0, 1.75, -1.75]) k.at(0, lift(5), -4.9, () => k.at(0, 0, 0, () => k.at(0, size(5) - .35, 0, () => framed(k, 2.7, 4.4, .22), [-.78, PI, 0]), [0, 0, a]), [.3, 0, 0]) })
  // the flower that drives it
  go(rig, 'back', spinner(rig, root, [0, lift(E) + .75, -E - 1.55], .5, [PI / 2 + tip * .8, 0, 0]), k => {
    k.lathe([[.9, -.2], [.9, .3], [.5, .5]], { n: 10, m: 'frame' })
    k.around(5, () => k.at(0, .1, .5, () => k.plate(petal(1.6, 2.4, .2), .22, { m: 'panel', b: .07, low: true }), [-.1, 0, .35]))
    k.lathe([[.6, .3], [.6, .7], [.3, 1], [0, 1.05]], { n: 10, m: 'main' })
  })
  // half a flower on each side for a wing, with an engine like a small lantern under it
  pair(rig, root, k => {
    for (let i = 0; i < 3; i++) k.at(2.6, -.9 + (2 - i) * .16, .4 - i * .5, () => framed(k, 2.1, 5.2 - i * .7, .2, .24), [-.16, PI * (.45 + i * .14), 0])
    k.at(4.6, -1.35, -.7, () => {
      k.lathe([[0, -1.5], [.42, -1.45], [.55, -1.2], [.8, -.4], [.8, .4], [.55, 1.2], [.42, 1.35], [0, 1.4]], { axis: 'z', n: 6, from: 0 })
      for (const z of [-1.1, 0, 1.1]) k.lathe([[.5, z - .14], [z ? .7 : .94, z - .1], [z ? .7 : .94, z + .1], [.5, z + .14]], { axis: 'z', n: 6, from: 0, m: 'frame' })
      k.at(0, .7, 0, () => k.box(.4, .9, .9, { m: 'frame' }))
    })
  })
  for (const d of SIDES) go(rig, 'back', spinner(rig, root, [4.6 * d, -1.35, -2.3], 2 * d, [PI / 2, 0, 0]), k => k.around(5, () => k.at(0, 0, .1, () => k.plate(petal(.6, 1.25, .2), .1, { m: 'panel', b: .03 }), [0, 0, .4])))
  rig.sockets = {
    main: bowMount(rig, u, up, -.95, .8, .85), secondary: { node: root, at: [-1.75, -4.05, 2.1], scale: .52 }, coax: { node: root, at: [-1.1, -3.9, 3.9], scale: .45 }, roof: { node: root, at: [0, 3.5, 0], scale: .85 },
    front: { node: root, at: [0, -2.2, 6.1], scale: .7 }, rear: { node: root, at: [0, -3.6, -4.2], scale: .6 }, sides: { node: root, at: [3.1, .1, 2.6], scale: .7 }, inside: { node: root, at: [0, 3.2, -2.4], scale: .7 }, drive: { node: root, at: [4.6, -2.3, -.7], scale: .5, low: true },
  }
  return { tur }
}

// ================================================================ land battleships: one long hull, a main turret that turns and two small ones that stand fixed
/** Wheels and hover pods bring their own covers, so the hull leaves out its skirts. */
const skirts = u => !['wheels', 'hover'].includes(u.base)
/** A small gun that belongs to the body, along +Z. r: how thick it is. */
function popgun(k, f, r, len) {
  if (f === 'soviet') {
    k.lathe([[0, -.1], [r * 1.7, -.1], [r * 1.7, len * .22], [r * 1.2, len * .28], [r, len * .3], [r * .94, len * .74]], { axis: 'z', n: 12, m: 'frame' })
    k.lathe([[r * .9, len * .7], [r * 1.45, len * .72], [r * 1.45, len * .98], [r * 1.25, len], [r * .62, len]], { axis: 'z', n: 12, m: 'trim', hi: [2] }); k.lathe([[r * .64, len], [r * .5, len * .8], [0, len * .8]], { axis: 'z', n: 10, m: 'ink' })
  } else if (f === 'allied') {
    k.at(0, 0, len * .3, () => k.box(r * 2.3, r * 2.3, len * .62, { b: r * .3 })); k.lathe([[r * .8, len * .5], [r * .8, len * .82]], { axis: 'z', n: 12, m: 'metal' })
    k.at(0, 0, len * .9, () => k.box(r * 2, r * 1.7, len * .2, { m: 'trim', b: r * .24 })); k.at(0, 0, len, () => k.box(r * 1.1, r * .8, .06, { m: 'ink', b: 0 }))
  } else {
    k.lathe([[0, -.1], [r * 1.5, -.1], [r * 1.3, len * .24], [r, len * .26], [r * .7, len * .8], [r * 1.3, len], [r * .7, len], [r * .5, len * .84], [0, len * .84]], { axis: 'z', n: 10, m: 'main' })
    for (const t of [.26, .5]) k.lathe([[r * .8, len * t - .1], [r * 1.3, len * t - .07], [r * 1.3, len * t + .07], [r * .8, len * t + .1]], { axis: 'z', n: 10, m: 'frame' })
  }
}

bodies['soviet multi-turret'] = (rig, u) => {
  // a fortress in steps: a low bowl on the bow, the great turret on a wall, a round tower behind it that sees over both
  const L = u.base === 'legs-biped' ? 11.6 : 15.4, e = L / 2, d = rig.drive(u, { half: 3.65, l: L, tw: 1.8 }), T = d.top, W = d.out, hub = rig.node(null)
  rig.add('body', hub, k => {
    const tub = (w, f, b) => both([[w - .5, f], [w, f - .5], [w, -b + .5], [w - .5, -b]])
    k.loft([{ y: T - 2.15, p: tub(2.2, e - 1.8, e - 1.6) }, { y: T - 1.4, p: tub(2.6, e - .8, e - .5) }, { y: T, p: tub(2.6, e - 1.4, e - .4) }], { m: 'frame' })
    // the lower hull: the plan of the shield, a gold rim all round
    const low = both([[W - .5, -e - .1], [W, -e + .5], [W, e * .45], [W - .5, e * .74], [2.1, e + .7], [0, e + 1.15]]), dk = both([[W - 1.1, -e + .4], [W - .75, -e + .8], [W - .75, e * .4], [W - 1.15, e * .62], [1.7, e - .5], [0, e - .1]])
    k.loft([{ y: T - .3, p: inset(low, .2) }, { y: T - .12, p: low }, { y: T + .16, p: low }, { y: T + .24, p: inset(low, .1) }], { m: 'trim' })
    k.loft([{ y: T + .2, p: inset(low, .16) }, { y: T + .95, p: dk }, { y: T + 1.05, p: inset(dk, .12), hi: true }], { m: 'main' })
    k.one(() => k.mirror(() => { for (const z of [-.62, -.58, -.1, -.06, .34, .38]) k.at(W, T + .02, z * e, () => k.box(.08, .3, .09, { m: 'ink', b: 0 })) }))
    // the wall: a citadel with a sloped front
    const a = both([[W - 1.2, -e + .7], [W - .95, -e + 1.2], [W - .95, 1.2], [2.3, 2.7], [0, 2.9]]), b = both([[W - 1.9, -e + 1.2], [W - 1.6, -e + 1.6], [W - 1.6, .9], [1.8, 1.9], [0, 2.05]])
    k.loft([{ y: T + .95, p: a }, { y: T + 1.3, p: a }, { y: T + 2.5, p: b }, { y: T + 2.62, p: inset(b, .14), hi: true }], { m: 'main' })
    // the bowl on the bow, with two short guns
    k.at(0, T + 1, e * .56, () => {
      k.lathe([[1.75, -.1], [1.75, .1], [1.62, .2], [1.4, .2]], { n: 20, m: 'trim', hi: [1] })
      k.lathe([[1.5, .15], [1.52, .5], [1.36, .95], [.9, 1.28], [.74, 1.34], [0, 1.34]], { n: 18, m: 'main', soft: true })
      k.at(-.2, 1.3, -.2, () => { k.lathe([[.5, 0], [.5, .16], [.4, .24], [0, .26]], { n: 12, m: 'panel', hi: [1] }) })
      k.mirror(() => k.at(.56, .62, .95, () => popgun(k, 'soviet', .31, 2)))
    })
    // the tower: drums on drums, a gold ring between them, slits under the lid, and a small turret on top
    k.at(0, T + 2.55, -e * .72, () => {
      k.lathe([[1.75, -.1], [1.75, .3], [1.5, .5], [1.42, .5], [1.42, 1.9]], { n: 18, m: 'panel', hi: [1] })
      k.lathe([[1.4, 1.8], [1.66, 1.86], [1.66, 2.14], [1.4, 2.2]], { n: 18, m: 'trim' })
      k.lathe([[1.4, 2.15], [1.75, 2.5], [1.75, 2.95], [1.55, 3.1]], { n: 18, m: 'main', hi: [2] }); k.around(8, i => { if (i !== 4) k.at(0, 2.72, 1.72, () => k.box(.7, .24, .14, { m: 'glass', b: .04 })) })
      k.lathe([[1.35, 3], [1.42, 3.4], [1.2, 3.9], [.7, 4.2], [0, 4.25]], { n: 16, m: 'main', soft: true })
      k.at(0, 3.5, 1, () => popgun(k, 'soviet', .38, 2.5))
      // the long eyes of the range finder
      k.at(0, 3.85, -.45, () => { k.lathe([[0, -2.3], [.24, -2.3], [.3, -2.2], [.3, 2.2], [.24, 2.3], [0, 2.3]], { axis: 'x', n: 10, m: 'metal' }); k.mirror(() => k.at(2.05, 0, 0, () => { k.box(.5, .66, .66, { m: 'trim', b: .08 }); k.at(0, 0, .3, () => k.lathe([[.2, 0], [.2, .1], [0, .14]], { axis: 'z', n: 10, m: 'glass' })) })) })
    })
    // the bow: a shield of its own on the slope, a slit for the driver, two lamps
    k.at(0, T + .62, e + .28, () => {
      const q = both([[1.35, -.75], [1.5, -.5], [1.35, .1], [.8, .55], [0, .8]])
      k.plate(q, .2, { m: 'trim', b: .06 }); k.at(0, .03, 0, () => k.plate(inset(q, .2), .24, { m: 'main', b: .06 })); k.at(0, .24, -.1, () => k.plate(star(.45), .08, { m: 'trim', b: .02 }))
    }, [.52, 0, 0])
    k.mirror(() => {
      k.at(2.35, T + .85, e * .72, () => { k.at(0, .1, -.1, () => k.box(.6, .4, .4, { m: 'frame' })); k.at(0, .4, .05, () => { k.lathe([[0, -.4], [.36, -.28], [.42, .1], [.42, .22], [.32, .22]], { axis: 'z', m: 'frame', n: 12, hi: [3] }); k.lathe([[.33, .16], [.2, .28], [0, .3]], { axis: 'z', m: 'glow', n: 12, soft: true }) }) }, [0, -.25, 0])
      k.at(1.3, T - .55, e + .1, () => { k.box(.36, .6, .5, { m: 'metal' }); k.at(0, -.12, .4, () => k.lathe([[.24, -.08], [.36, 0], [.24, .08], [.14, 0], [.24, -.08]], { axis: 'x', m: 'trim', n: 10 })) })
      // on the wall: two round plugs to fire through, spare links between them, bolts in fours
      k.at(W - 1.24, T + 1.92, 0, () => {
        for (const z of [.2, -e * .52]) k.at(0, -.05, z, () => { k.lathe([[.6, 0], [.6, .16], [.48, .28], [0, .28]], { n: 14, m: 'panel', hi: [1] }); k.lathe([[.2, .24], [.2, .55], [.3, .55], [.3, .8], [0, .82]], { n: 10, m: 'metal' }) })
        k.at(0, .05, -e * .2, () => k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .08, (i - 1.5) * .6, () => { k.box(.95, .22, .52, { m: 'rubber', b: .04 }); k.at(0, .14, 0, () => k.box(.5, .12, .3, { m: 'metal', b: .03 })) }) }))
      }, [0, 0, -PI / 2 + .5])
      k.bolts([[W - 1.36, T + .98, e * .3], [W - 1.36, T + .98, e * .3 - .45], [W - 1.3, T + .98, e * .3 - .9], [W - 1.3, T + .98, e * .3 - 1.35]], .14, { m: 'trim' })
      // two stacks beside the tower
      k.at(2.25, T + 1.9, -e * .74, () => { k.lathe([[.72, 0], [.72, 1], [.6, 1.1], [.54, 1.1], [.54, 2.6], [.72, 2.7], [.72, 3.3], [.52, 3.3]], { m: 'metal', n: 14, hi: [1, 6] }); k.lathe([[.52, 3.3], [.52, 3], [0, 3]], { m: 'ink', n: 14 }); k.lathe([[.56, 1.7], [.64, 1.75], [.64, 2], [.56, 2.05]], { m: 'trim', n: 14 }) }, [-.14, 0, -.1])
      if (skirts(u)) {
        const n = 4, w = (L - 2.6) / n
        for (let i = 0; i < n; i++) flank(k, W - .04 + (i % 2) * .12, [[-e + .9 + i * w, T - 1.35], [-e + .75 + (i + 1) * w, T - 1.35], [-e + 1 + (i + 1) * w, T - 1], [-e + 1 + (i + 1) * w, T - .02], [-e + .9 + i * w, T - .02]], .26, { m: i % 2 ? 'main' : 'panel', b: .08 })
        for (let i = 0; i < n; i++) k.bolts([[W + .24 + (i % 2) * .12, T - .3, -e + 1.3 + i * w], [W + .24 + (i % 2) * .12, T - .3, -e + .5 + (i + 1) * w]], .15, { dir: 'x', m: 'trim' })
      }
    })
    k.at(0, T + .4, -e - .05, () => k.at(0, 0, 0, () => k.grille(3.2, 1, 7), [-PI / 2, 0, 0]))
    // drums on the back, when nothing else is there, and hatches on the wall behind the tower
    if (!u.parts?.some(p => p.at === 'rear')) k.mirror(() => k.at(2.7, T + .8, -e - .25, () => { k.lathe([[0, -1.3], [.6, -1.3], [.68, -1.2], [.68, 1.2], [.6, 1.3], [0, 1.3]], { axis: 'x', m: 'panel', n: 16, hi: [1, 3] }); for (const x of [-.65, .65]) k.lathe([[.66, x - .12], [.76, x - .12], [.76, x + .12], [.66, x + .12]], { axis: 'x', m: 'trim', n: 16 }) }))
  })
  const tur = rig.node(hub, [0, T + 2.6, -.5])
  rig.add('turret', tur, k => {
    k.lathe([[2.5, -.1], [2.5, .12], [2.36, .22], [2.1, .22]], { n: 24, m: 'trim', hi: [1] })
    const p = both([[1.3, -2.5], [2.1, -2.2], [2.75, -1.2], [2.85, .3], [2.5, 1.5], [1.5, 2.4], [0, 2.7]]), s = (a, dz = 0) => scaled(p, a, a, 0, dz)
    k.loft([{ y: .16, p: s(.86) }, { y: .5, p: s(1) }, { y: 1.05, p: s(.98, -.02) }, { y: 1.55, p: s(.84, -.1) }, { y: 1.85, p: s(.68, -.16) }, { y: 1.93, p: s(.62, -.18), hi: true }], { soft: true, m: 'main' })
    k.at(.85, 1.92, .1, () => k.plate(star(.8), .1, { m: 'trim', b: .03 }))
    k.at(-.85, 1.86, -.6, () => { k.lathe([[.86, 0], [.86, .38], [.78, .46], [.6, .46]], { n: 14, m: 'main', hi: [1] }); k.around(7, () => k.at(0, .24, .84, () => k.box(.34, .2, .16, { m: 'glass', b: .04 }))); k.lathe([[.6, .4], [.6, .54], [.5, .62], [0, .66]], { n: 12, m: 'panel', hi: [1] }) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .95, 2.4], scale: 1.08 }, secondary: { node: tur, at: [2.4, 1.4, -.5], scale: .5 }, coax: { node: tur, at: [-1.5, .85, 1.8], scale: .42 }, roof: { node: tur, at: [0, 1.95, -.9], scale: .9 },
    front: { node: hub, at: [0, T - .6, e + .7] }, rear: { node: hub, at: [0, T + .4, -e] }, sides: { node: hub, at: [W + .2, T - .2, 0] }, inside: { node: hub, at: [-2.2, T + 2.62, -e * .53], scale: .5 },
  }
  return { tur }
}

bodies['allied multi-turret'] = (rig, u) => {
  // an eagle on the ground: a long beak, and two raised wings that carry a round turret each, higher than the great one
  const L = u.base === 'legs-biped' ? 11.4 : 15, e = L / 2, d = rig.drive(u, { half: 3.5, l: L, tw: 1.5 }), T = d.top, W = d.out, hub = rig.node(null)
  rig.add('body', hub, k => {
    k.loft([
      { y: T - 2.1, p: both([[0, e - 1.4], [1.3, e - 2], [2.1, e - 3.4], [2.1, -e + 1], [1.5, -e + .5]]) }, { y: T - 1.2, p: both([[0, e - .4], [1.4, e - 1.1], [2.5, e - 2.8], [2.5, -e + .5], [1.8, -e]]) },
      { y: T - .4, p: both([[0, e + 1.4], [.9, e + .4], [2.5, e - 2.4], [2.6, -e + .3], [2, -e - .2]]) }], { m: 'frame' })
    // the hull: a neck in front, broad shoulders, three steps behind
    const p = both([[0, e + 2.2], [.9, e + .7], [1.9, e * .5], [W - .4, e * .2], [W, 0], [W, -e * .52], [W - .8, -e * .6], [W - .7, -e * .74], [W - 1.6, -e * .82], [W - 1.6, -e * .96], [1.4, -e - .1]]), q = both([[0, e - .6], [.5, e - 1.1], [1.2, e * .4], [2.3, e * .12], [2.7, -.2], [2.7, -e * .42], [2.2, -e * .5], [2.2, -e * .64], [1.7, -e * .72], [1.7, -e * .84], [1, -e + .5]])
    k.loft([{ y: T - .45, p: inset(p, .3) }, { y: T - .1, p: inset(p, .12) }], { m: 'frame' })
    k.loft([{ y: T - .12, p }, { y: T + .14, p }, { y: T + .24, p: inset(p, .1), hi: true }, { y: T + 1.15, p: q }, { y: T + 1.25, p: inset(q, .1), hi: true }], { m: 'main' })
    // the hook of the beak
    hull(k, [sec(e + .9, [.3, T + .42], [.98, T + .16, T - .16], [.6, T - .5]), sec(e + 2, [.16, T + .2], [.52, T + .06, T - .24], [.3, T - .7]), sec(e + 2.9, [.04, T - .4], [.12, T - .55, T - .8], [.06, T - 1.15])], { m: 'trim' })
    // the drum of the main turret
    k.lathe([[2.9, 1.1], [2.9, 1.55], [2.6, 1.95], [0, 1.95]].map(([r, y]) => [r, y + T]), { n: 28, m: 'panel', hi: [1] }, 0)
    k.at(0, T + 1.2, -e * .66, () => k.grille(1.9, e * .22, 5))
    k.mirror(() => {
      // eyes in the slope of the neck, each under a dark brow
      k.at(1.42, T + .78, e * .52, () => { k.lathe([[.44, -.2], [.44, .12], [.36, .2]], { n: 16, m: 'frame', hi: [1] }); k.lathe([[.37, .1], [.2, .22], [0, .26]], { n: 14, m: 'trim', soft: true }); k.lathe([[.13, .2], [.1, .3], [0, .31]], { n: 8, m: 'ink' }) }, [.1, 0, -.85])
      k.at(1.05, T + 1.1, e * .52, () => k.plate([[-.28, 1.3], [.14, .8], [.42, -.4], [.5, -1.9], [.06, -1.2], [-.26, -.5]], .24, { m: 'frame', b: .06, low: true }), [.05, -.06, -.5])
      // the raised wing: a thick blade that leans out and back, three feathers behind it
      const st = [[0, 0, 2.6, -2.5, 1.1], [1.9, 0, .7, -2.7, .9], [3.4, 0, -.9, -3, .7]]
      k.at(2.2, T + .9, -e * .2, () => {
        wing(k, st); wing(k, [[.7, .1, 1.5, .6, .9], [2.6, .1, -.4, -1.1, .8]], { m: 'trim' })
        for (let i = 0; i < 3; i++) k.at(.75 + i * 1.02, .1 - i * .06, -1.6 - i * .3, () => k.plate(feather(1.2, e * .3 + 1 + i * .55, 1), .3, { m: i === 1 ? 'frame' : 'main', b: .08, low: true }), [0, PI - .04, 0])
      }, [0, 0, .82])
      // the round turret on its tip, with one long gun
      k.at(4.75, T + 3.35, -e * .2 - 1.75, () => {
        k.lathe([[.5, -.7], [1.1, -.3], [1.56, -.1], [1.56, .14], [1.42, .24], [1.1, .24]], { n: 24, m: 'trim', hi: [3] }); k.lathe([[1.3, .18], [1.4, .45], [1.4, .85], [1.12, 1.22], [1, 1.28], [0, 1.28]], { n: 22, hi: [3] }); k.lathe([[.62, 1.24], [.62, 1.4], [.52, 1.48], [0, 1.48]], { n: 16, m: 'panel', hi: [1] })
        k.at(0, .66, 1.15, () => popgun(k, 'allied', .32, 3)); k.at(0, .66, -1.3, () => k.box(.9, .6, .7, { m: 'frame', b: .1 }))
      })
      if (skirts(u)) for (let i = 0; i < 4; i++) { const w = (L - 3) / 4, z = e - 1.6 - i * w, y = T - .3; flank(k, W - .02 + (3 - i) * .04, [[z, y], [z - w - .1, y], [z - w - .9, y - 1.2], [z - 1, y - 1.2], [z - .15, y - .45]], .18, { m: i % 2 ? 'panel' : 'main', b: .06 }) }
      // three cuts in the shoulder
      k.one(() => { for (let i = 0; i < 3; i++) k.at(W - .55, T + .62, e * .06 - i * .5, () => k.box(.7, .06, .2, { m: 'ink', b: 0 }), [0, .5, -.75]) })
      k.at(.85, T + .55, -e + .4, () => nozzle(k, .72, { rim: 'trim', len: 1.3 }), [0, PI, 0])
    })
  })
  const tur = rig.node(hub, [0, T + 1.95, .9])
  rig.add('turret', tur, k => {
    k.lathe([[2.5, -.06], [2.5, .1], [2.38, .2], [2, .2]], { n: 26, m: 'trim', hi: [1] })
    k.lathe([[1.9, .1], [2.05, .4], [2.05, .95], [1.7, 1.5], [1.6, 1.58], [0, 1.58]], { n: 22, m: 'main', hi: [3] }); k.lathe([[1.1, 1.55], [1.1, 1.7], [1, 1.78], [0, 1.78]], { n: 18, m: 'panel', hi: [1] })
    k.mirror(() => {
      const lo = [[1.15, 3.5], [1.45, 3.4], [2.5, .9], [2.7, -.8], [2.3, -1.7], [1.4, -2.2], [1.15, .5]], hi = [[1.15, 2], [1.3, 1.95], [1.9, .5], [2.1, -.7], [1.8, -1.4], [1.35, -1.7], [1.2, .4]]
      k.loft([{ y: .3, p: scaled(lo, .97, .94) }, { y: .55, p: lo }, { y: 1.7, p: hi }, { y: 1.78, p: inset(hi, .07), hi: true }], { m: 'main' })
      k.one(() => { for (let i = 0; i < 3; i++) k.at(2.22 - i * .02, 1.05, .35 - i * .5, () => k.box(.08, .8, .2, { m: 'trim', b: 0 }), [.45, .1, .52]) })
    })
    // the back of the turret ends in three feathers
    for (const [x, m] of [[-.62, 'frame'], [.62, 'frame'], [0, 'main']]) k.at(x, x ? .7 : .9, -1.3, () => k.plate(x ? feather(1, 2.2, -Math.sign(x)) : both([[0, 2.9], [.5, 2.1], [.5, 0]]), .3, { m, b: .08 }), [0, PI - x * .25, 0])
  })
  rig.sockets = {
    main: { node: tur, at: [0, .95, 2.1], scale: 1.08 }, secondary: { node: tur, at: [1.75, 1.75, -.5], scale: .5 }, coax: { node: tur, at: [1.7, .95, 2.4], scale: .4 }, roof: { node: tur, at: [0, 1.78, -.2], scale: .9 },
    front: { node: hub, at: [0, T - .7, e + .5] }, rear: { node: hub, at: [0, T + .1, -e - .2] }, sides: { node: hub, at: [W + .2, T - .25, e * .1] }, inside: { node: hub, at: [0, T + 1.25, -e * .6], scale: .8 },
  }
  return { tur }
}

bodies['empire multi-turret'] = (rig, u) => {
  // a temple on three hexagons: a tall tower that turns in the middle, a low house before it and one behind it that looks back
  const L = u.base === 'legs-biped' ? 11.4 : 15, e = L / 2, d = rig.drive(u, { half: 3.4, l: L, tw: 1.45 }), T = d.top, W = d.out, hub = rig.node(null), Z = e * .66
  const hex = (r, l, z = 0) => [[0, l + z], [r, l * .5 + z], [r, -l * .5 + z], [0, -l + z], [-r, -l * .5 + z], [-r, l * .5 + z]]
  rig.add('body', hub, k => {
    k.loft([{ y: T - 2.1, p: both([[1.2, e - 1.6], [2, e - 3], [1.5, 0], [2, -e + 3], [1.2, -e + 1.6]]) }, { y: T - .3, p: both([[1.4, e - .4], [2.6, e - 2.6], [1.9, 0], [2.6, -e + 2.6], [1.4, -e + .4]]) }], { m: 'frame' })
    // the deck: three hexagons in a row
    const deck = both([[0, e + 1.5], [W - .6, e * .72], [W - .3, e * .5], [2.6, e * .34], [W + .3, e * .2], [W + .3, -e * .2], [2.6, -e * .34], [W - .3, -e * .5], [W - .6, -e * .72], [0, -e - 1.2]])
    k.loft([{ y: T - .4, p: inset(deck, .4) }, { y: T, p: deck }, { y: T + .3, p: deck }, { y: T + .4, p: inset(deck, .12), hi: true }], { m: 'frame' })
    k.at(0, T + .36, 0, () => k.plate(inset(deck, .42), .22, { m: 'main', b: .07 }))
    // the two houses
    for (const [z, y, s] of [[Z, 0, 1], [-Z, .9, -1]]) k.at(0, T + .5 + y, z, () => {
      if (y) k.loft([{ y: -y, p: hex(2.4, 2.4) }, { y: .06, p: hex(2, 2) }], { m: 'frame' })
      k.loft([{ y: 0, p: hex(1.7, 1.8) }, { y: 1.1, p: hex(1.5, 1.6) }], { m: 'frame' })
      k.at(0, .95, 0, () => eave(k, hex(2.4, 2.6), { up: .5, rise: .62, inner: .4, h: .18, rib: .1 }))
      k.lathe([[.5, 1.6], [.5, 1.95], [.3, 2.05], [.16, 2.5], [0, 2.7]], { n: 6, from: 0, m: 'frame' })
      k.at(0, .6, 1.2, () => popgun(k, 'empire', .32, 2.7))
      k.mirror(() => { k.at(1.62, .52, 0, () => k.box(.12, .5, 1.1, { m: 'glass', b: .04 })); k.at(.84, .52, -1.28, () => k.box(1, .5, .12, { m: 'main', b: .04 }), [0, .53, 0]) })
    }, [0, s > 0 ? 0 : PI, 0])
    k.lathe([[2.7, T + .5], [2.7, T + .9], [2.5, T + 1], [0, T + 1]], { n: 6, from: 0, m: 'frame', hi: [1] })
    // the ends of the deck: a leaf that turns up
    for (const [z, a] of [[e - .5, 0], [-e + .3, PI]]) k.at(0, T + .34, z, () => framed(k, 2.2, 2.9, .26, .4), [-.24, a, 0])
    k.mirror(() => { if (skirts(u)) for (const z of [-e * .56, 0, e * .56]) for (let i = 0; i < 3; i++) k.at(0, 0, z, () => flank(k, W - .25 + i * .13, [[-1.9 + i * .1, T - .1 - i * .42], [1.9 - i * .1, T - .1 - i * .42], [2.1 - i * .1, T - .62 - i * .42], [.3, T - .62 - i * .42], [0, T - .46 - i * .42], [-.3, T - .62 - i * .42], [-2.1 + i * .1, T - .62 - i * .42]], .16, { m: i === 1 ? 'frame' : 'main', b: .05 })) })
  })
  const tur = rig.node(hub, [0, T + 1, 0])
  rig.add('turret', tur, k => {
    k.loft([{ y: 0, p: hex(2.1, 2.4) }, { y: 1, p: hex(1.8, 2.1) }], { m: 'frame' })
    k.at(0, .85, 0, () => { eave(k, hex(3.1, 3.5), { m: 'frame', up: .6, rise: .1, inner: .6 }); k.at(0, .18, 0, () => eave(k, hex(2.86, 3.24), { up: .55, rise: .5, inner: .55, h: .18, rib: .12 })) })
    k.loft([{ y: 1.4, p: hex(1.6, 1.9) }, { y: 3.1, p: hex(1.5, 1.8) }], { m: 'frame' })
    k.mirror(() => { k.at(1.56, 2.35, 0, () => k.box(.12, .7, 1.1, { m: 'glass', b: .04 })); k.at(.8, 2.35, -1.42, () => k.box(1, .7, .12, { m: 'main', b: .04 }), [0, .53, 0]); k.at(1, .55, 1.72, () => k.box(1.2, .5, .14, { m: 'glass', b: .04 }), [0, .53, 0]); k.at(1.98, .55, 0, () => k.box(.14, .5, 1.6, { m: 'ink', b: .04 })) })
    k.at(0, 3, 0, () => { eave(k, hex(2.5, 2.9), { m: 'frame', up: .55, rise: .1, inner: .6 }); k.at(0, .18, 0, () => eave(k, hex(2.3, 2.66), { up: .5, rise: .6, inner: .45, h: .18, rib: .12 })) })
    // the crest: the red flower, leaning back in a purple cup
    k.at(0, 3.75, -.1, () => { k.loft([{ y: 0, p: hex(1, 1.2) }, { y: .5, p: hex(.6, .7) }, { y: .9, p: hex(.8, .9) }], { m: 'frame' }); k.at(0, 1.2, 0, () => { k.lathe([[.4, -.4], [.85, 0], [.7, .14]], { n: 10, m: 'frame' }); blossom(k, 1.5, { h: .24 }) }, [.55, 0, 0]) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, 2.3, 1.65], scale: 1.05 }, secondary: { node: tur, at: [2, 1.7, -.1], scale: .5 }, coax: { node: tur, at: [-1.2, 2.2, 1.5], scale: .4 }, roof: { node: tur, at: [0, 3.75, -1.4], scale: .7 },
    front: { node: hub, at: [0, T - .5, e + .4] }, rear: { node: hub, at: [0, T - .3, -e + .2] }, sides: { node: hub, at: [W + .3, T - .3, 0] }, inside: { node: hub, at: [0, T + .6, -e * .3], scale: .7 },
  }
  return { tur }
}

// ================================================================ submarines on the surface: the ground is the water, and nothing goes below it
/** How deep a hull lies: a boat that can dive lies lower, with its eyes up, a ship lies higher and has rails and a mast light. */
const trim = u => ({ dives: u.base !== 'naval', sink: u.base === 'naval' ? 0 : .4 })
/** The joint of a hull in the water: on the way it rises a little and rocks. */
function rides(rig, sink) {
  const hub = rig.node(null, [0, -sink, 0])
  rig.tick.push(o => { const t = o.t ?? 0, go = o.moving ?? 0; hub.position.y = -sink + (.06 + Math.sin(t * 1.6) * .05) * go; hub.rotation.z = Math.sin(t * 1.1) * .014 * go })
  return hub
}
/** White water around a hull with the half widths P = [[z, w]...] from bow to stern: a ring with round bumps, wider at the bow and behind the stern. */
function foam(rig, P, { out = .75, bump = .34, n = 11 } = {}) {
  const at = z => { const i = Math.max(0, Math.min(P.length - 2, P.findIndex((p, j) => j && p[0] <= z) - 1)), t = (z - P[i][0]) / (P[i + 1][0] - P[i][0]); return lerp(P[i][1], P[i + 1][1], t) }
  const z0 = P[0][0], z1 = P[P.length - 1][0], half = [[0, z0 + out * 1.7]]
  for (let i = 0; i < n; i++) for (const s of [.08, .3, .5, .7, .92]) { const z = lerp(z0 + out * .9, z1 - out * 2.6, (i + s) / n), b = Math.sin(s * PI) ** .8 * bump; half.push([at(Math.max(z1, Math.min(z0, z))) + out * (i < 2 ? 1.2 : i > n - 3 ? 1.5 : 1) - bump * .6 + b * 1.6, z]) }
  half.push([0, z1 - out * 2])
  const sea = rig.node(null); rig.add('drive', sea, k => k.plate(both(half), .16, { m: 'accent', b: .05 }))
  rig.tick.push(o => { const s = 1 + Math.sin((o.t ?? 0) * 2.4) * .018 * (o.moving ?? 0); sea.scale.set(s, 1, s) })
}
/** A ring standing in the water: only its upper half. It is h long, from z forward, and y is where the water is. */
const gate = (k, x, y, z, r, R, h, o) => { const a = Array.from({ length: 13 }, (_, i) => -PI / 2 + i / 12 * PI), p = [...a.map(t => [Math.sin(t) * R, Math.cos(t) * R]), ...a.reverse().map(t => [Math.sin(t) * r, Math.cos(t) * r])]; k.at(x, y, 0, () => face(k, z, p, h, o)) }
/** The rails along a deck: posts at the places zs, x(z) from the middle, on height y. */
const rails = (k, zs, x, y, m = 'metal') => k.mirror(() => k.one(() => { for (const z of zs) k.at(x(z), y, z, () => k.lathe([[.08, 0], [.08, .8]], { n: 6, m })); k.tube(zs.map(z => [x(z), y + .8, z]), .08, { m, n: 6, step: 3 }) }))

bodies['soviet ship'] = (rig, u) => {
  // a fat iron cigar with drums at its sides, a saw on the bow, and a tower of drums with two eyes on stalks
  const { dives, sink } = trim(u), hub = rides(rig, sink), o = sink + .02
  const S = [[8.7, .5, .8], [7.6, 1.5, 1.3], [5.2, 2.3, 1.65], [1, 2.55, 1.8], [-3, 2.35, 1.7], [-6, 1.55, 1.3], [-8.4, .5, .7]]
  const slice = (z, d = 0, e = 0) => { const [, w, up] = between(S, z); return round(z + e, w + d, up + d - sink, 0, o, 14, .92) }, X = 2.75, tank = (z, w, up) => round(z, w, up - sink * .4, 0, o, 12, .92).map(([a, b, c]) => [a + X, b, c])
  foam(rig, [[8.9, .5], [7.4, 1.5], [5, 2.3], [3.5, 2.6], [3, 3.7], [-3.5, 3.7], [-4, 2.4], [-6, 1.6], [-8.6, .7]])
  rig.add('body', hub, k => {
    skin(k, S.map(([z]) => slice(z)), { soft: true })
    for (const z of [5.9, 3.6, -4.6]) skin(k, [slice(z, -.05, -.3), slice(z, .18, -.24), slice(z, .18, .24), slice(z, -.05, .3)], { m: 'trim' })
    // the deck, with a hatch and bollards in pairs
    const p = both([[0, 7.8], [.85, 6.8], [1.2, 4], [1.2, -4.6], [.65, -6.8]])
    k.loft([{ y: 1.1, p }, { y: 1.86, p }, { y: 1.98, p: inset(p, .12), hi: true }], { m: 'panel' })
    k.at(0, 1.96, -5.2, () => { k.lathe([[.55, 0], [.55, .2], [.44, .3], [0, .32]], { n: 14, m: 'main', hi: [1] }); k.at(0, .34, 0, () => k.box(.6, .12, .16, { m: 'trim', b: .03 })) })
    k.mirror(() => k.at(.55, 1.95, 5.9, () => k.lathe([[.16, 0], [.16, .3], [.24, .34], [.24, .5], [0, .5]], { n: 10, m: 'metal' })))
    // the saw on the bow, and two lids for torpedoes below it
    fin(k, [[5.2, 1.9], [5.8, 2.75], [6.3, 2.4], [6.7, 2.95], [7.2, 2.5], [7.6, 2.95], [8.1, 2.45], [8.6, 2.7], [9.6, 1.4], [8.9, .5], [7.6, 1.2]], .4, { m: 'trim' })
    k.mirror(() => k.at(.98, 1 , 7.85, () => { k.lathe([[.4, -.3], [.44, .2], [.34, .3], [0, .34]], { axis: 'z', n: 14, m: 'frame', hi: [1] }) }, [0, .5, 0]))
    // the drums at the sides, in gold straps
    k.mirror(() => {
      skin(k, [tank(3.3, .5, .75), tank(2.95, .9, 1.12), tank(-3.4, .9, 1.12), tank(-3.75, .5, .75)], { m: 'panel', hi: i => i === 0 || i === 2, by: [0, 1, 0] })
      for (const z of [1.7, -2.1]) skin(k, [tank(z - .3, .84, 1.06), tank(z - .24, 1.04, 1.28), tank(z + .24, 1.04, 1.28), tank(z + .3, .84, 1.06)], { m: 'trim' })
      k.bolts([[X, 1.1, .35], [X, 1.1, -.05], [X, 1.1, -.45], [X, 1.1, -.85]], .15, { m: 'trim' })
    })
    // the tower: a step, a drum, a gold ring, and a bridge with windows
    k.at(0, 1.85, -1.2, () => {
      k.loft([{ y: 0, p: oval(1.75, 3, 20) }, { y: .5, p: oval(1.75, 3, 20) }, { y: .64, p: oval(1.58, 2.82, 20), hi: true }])
      k.loft([{ y: .5, p: oval(1.42, 2, 20) }, { y: 2.3, p: oval(1.3, 1.85, 20) }])
      k.loft([{ y: 2.2, p: oval(1.4, 1.95, 20) }, { y: 2.32, p: oval(1.62, 2.15, 20) }, { y: 2.62, p: oval(1.62, 2.15, 20) }, { y: 2.74, p: oval(1.46, 2, 20) }], { m: 'trim' })
      k.loft([{ y: 2.68, p: oval(1.2, 1.65, 18) }, { y: 3.55, p: oval(1.1, 1.52, 18) }, { y: 3.7, p: oval(.94, 1.36, 18), hi: true }])
      for (const a of [-.95, -.32, .32, .95]) k.at(Math.sin(a) * 1.13, 3.14, Math.cos(a) * 1.56, () => k.box(.52, .36, .16, { m: 'glass', b: .05 }), [0, a * .8, 0])
      k.mirror(() => {
        k.at(1.36, 1.42, .2, () => k.at(0, 0, 0, () => { k.plate(star(.72), .16, { m: 'trim', b: .04 }) }, [0, PI, 0]), [0, 0, -PI / 2 + .06])
        // rungs
        k.one(() => { for (let i = 0; i < 4; i++) k.at(1.22, .85 + i * .38, -1.05, () => k.box(.3, .1, .6, { m: 'metal', b: 0 }), [0, .35, 0]) })
      })
      // the eyes: up to dive, down when it only sails
      for (const [x, z, h] of dives ? [[.45, -.4, 2.3], [-.45, -.4, 1.5]] : [[.45, -.4, .7]]) k.at(x, 3.6, z, () => { k.lathe([[.24, 0], [.24, h]], { n: 10, m: 'metal' }); k.lathe([[.36, -.1], [.36, .4], [.24, .5]], { n: 12, m: 'trim' }); k.at(0, h, .1, () => { k.box(.6, .6, .8, { m: 'metal', b: .12 }); k.at(0, 0, .41, () => k.lathe([[.22, 0], [0, .08]], { axis: 'z', n: 12, m: 'glow' })) }) })
      if (!dives) k.at(-.45, 3.6, -.5, () => { k.lathe([[.16, 0], [.1, 2.2], [0, 2.2]], { n: 8, m: 'metal' }); k.at(0, 1.3, 0, () => k.box(1.5, .14, .14, { m: 'metal', b: .03 })); k.at(0, 2.3, 0, () => k.lathe([[0, -.2], [.22, 0], [0, .24]], { n: 10, m: 'glow', soft: true })) })
    })
    if (!dives) rails(k, [6.4, 4.9], z => 1.1 - (z - 4.9) * .1, 1.9)
  })
  go(rig, 'back', hub, k => {
    fin(k, [[-6, .9], [-6.6, 2.7], [-7.3, 3.3], [-8.8, 3.2], [-9.2, 2.4], [-8.8, o], [-7, o]], .46); fin(k, [[-6.55, 2.5], [-7.3, 3.4], [-8.84, 3.3], [-9.28, 2.4], [-9.2, 2.05]], .6, { m: 'trim' })
    k.mirror(() => { wing(k, [[.4, .85, -6.1, -7.7, .46], [2.7, .85, -6.6, -7.9, .36]]); wing(k, [[.7, .86, -7.55, -8.1, .32], [2.75, .86, -7.8, -8.3, .26]], { m: 'trim' }) })
  })
  const tur = rig.node(hub, [0, 1.92, 3.1])
  rig.add('turret', tur, k => {
    k.lathe([[1.55, -.1], [1.55, .14], [1.4, .24], [0, .24]], { n: 20, m: 'trim', hi: [1] }); k.lathe([[.85, .2], [.6, .7], [0, .7]], { n: 12, m: 'frame' })
    k.mirror(() => { k.at(.85, .2, .3, () => fin(k, [[-.7, 0], [.6, 0], [.3, 1], [-.3, 1]], .22, { m: 'panel' })) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .95, .3], scale: .85 }, secondary: { node: hub, at: [-2.75, 1.36, 2.2], scale: .5 }, coax: { node: hub, at: [1.15, 2.5, 1.1], scale: .4 }, roof: { node: hub, at: [0, 5.5, -2], scale: .62 },
    front: { node: hub, at: [0, 1.25, 7.9], scale: .62 }, rear: { node: hub, at: [0, 1.7, -5.7], scale: .62 }, sides: { node: hub, at: [3.7, 1.35, -.2], scale: .62 }, inside: { node: hub, at: [0, 1.96, -4.9], scale: .62 }, drive: { node: hub, at: [2.2, 1.35, -5.9], scale: .42, low: true },
  }
  return { tur }
}

bodies['allied ship'] = (rig, u) => {
  // a sea bird that has just come up: a hooked beak, a round back, wings laid on the water, a swept sail that ends in feathers
  const { dives, sink } = trim(u), hub = rides(rig, sink), o = sink + .02
  const S = [[7.6, .95, 1.05], [5.6, 1.7, 1.65], [2.4, 2.35, 2.05], [-1, 2.45, 2.1], [-4.6, 1.85, 1.65], [-7.4, 1, 1.05]]
  const slice = (z, d = 0, e = 0) => { const [, w, up] = between(S, z); return round(z + e, w + d, up + d - sink, 0, o, 16, 1) }
  foam(rig, [[8.6, .6], [7.2, 1.2], [5.6, 1.7], [2.4, 2.35], [-1, 2.5], [-4.6, 2], [-8.4, 1.8]])
  rig.add('body', hub, k => {
    skin(k, S.map(([z]) => slice(z)), { soft: true })
    // the beak, its eyes and dark brows
    hull(k, [sec(7.2, [.5, 1.25], [1.08, .75, o], [.8, o]), sec(8.6, [.32, .95], [.66, .55, o], [.46, o]), sec(9.6, [.1, .4 + sink * .5], [.2, .3 + sink * .5, o], [.12, o])], { m: 'trim' })
    k.mirror(() => {
      k.at(1.36, 1.25, 6.1, () => { k.lathe([[.5, -.25], [.5, .14], [.4, .22]], { axis: 'x', m: 'frame', n: 16, hi: [1] }); k.lathe([[.41, .12], [.24, .26], [0, .3]], { axis: 'x', m: 'trim', n: 16, soft: true }); k.at(.22, .02, .06, () => k.lathe([[.15, 0], [.12, .1], [0, .11]], { axis: 'x', m: 'ink', n: 8 })) }, [0, -.36, .5])
      k.at(1.02, 1.72, 5.9, () => k.plate([[-.4, 1.5], [.16, .9], [.5, -.4], [.6, -2.2], [.1, -1.5], [-.36, -.6]], .26, { m: 'frame', b: .07, low: true }), [.12, -.1, -.55])
      // feathers along the back, one over the other, in threes
      for (let i = 0; i < 3; i++) k.at(.75 + i * .5, 2.02 - i * .2, -1.6 - i * .35, () => k.plate(feather(.78, 4.6 - i * .7, -1), .18, { m: i === 1 ? 'frame' : i ? 'panel' : 'main', b: .06 }), [-.09, PI + .02 - i * .03, -.42 - i * .16])
    })
    // a round hatch in a yellow ring
    k.at(0, 1.78, -5.2, () => { k.lathe([[.66, -.2], [.66, .1], [.56, .18], [.5, .18]], { n: 20, m: 'trim', hi: [1] }); k.lathe([[.52, .1], [.4, .24], [0, .26]], { n: 18, m: 'panel' }) }, [-.12, 0, 0])
    // the sail: swept back, a band of glass in front, three feathers behind, small wings at its sides
    const s = (w, f, b, y, hi) => ({ y, hi, p: both([[0, f], [w * .62, f - .5], [w, f - 1.5], [w * .75, b + .9], [.12, b]]) })
    k.loft([s(1.35, 1.7, -3.4, 1.7), s(1.25, 1.35, -3.6, 2.3), s(1, .1, -4, 4.3), s(.88, -.1, -3.95, 4.46, true)])
    k.loft([s(1.2, .98, -1.2, 3.1), s(1.1, .6, -1.5, 3.65)], { m: 'glass' })
    for (let i = 0; i < 3; i++) fin(k, [[-2.6, 4.4 - i * .8], [-5.7 + i * .55, 5 - i * .85], [-4.9 + i * .45, 4.05 - i * .8], [-2.6, 3.6 - i * .75]], .42 - i * .04, { m: i === 1 ? 'frame' : i ? 'main' : 'trim' })
    k.mirror(() => k.at(.95, 2.9, -.7, () => { wing(k, [[0, 0, .8, -.9, .3], [1.9, .1, -.5, -1.5, .22]]); wing(k, [[1.75, .09, -.36, -1.5, .3], [2.3, .13, -.9, -1.75, .22]], { m: 'trim' }) }))
    // three cuts in the side of the sail
    k.mirror(() => k.one(() => { for (let i = 0; i < 3; i++) k.at(1.13 - i * .035, 2.7 + i * .06, -1.9 - i * .5, () => k.box(.1, .95, .2, { m: 'trim', b: 0 }), [-.5, -.1, .11]) }))
    // masts: a slim eye for diving, a turning bar for sailing
    k.at(0, 4.4, -1, () => { k.box(.5, .5, 1, { m: 'frame', b: .1 }); if (dives) { k.at(0, .9, 0, () => k.box(.3, 1.7, .5, { m: 'metal', b: .08 })); k.at(0, 1.75, .12, () => { k.box(.6, .6, .85, { m: 'frame', b: .12 }); k.at(0, 0, .43, () => k.lathe([[.22, 0], [0, .1]], { axis: 'z', n: 12, m: 'trim' })) }) } else { k.lathe([[.14, 0], [.14, 1.1]], { n: 8, m: 'metal' }); k.at(0, 1.2, 0, () => { k.box(1.9, .42, .3, { m: 'panel', b: .08 }); k.at(0, 0, .16, () => k.box(1.6, .2, .06, { m: 'trim', b: 0 })) }) } })
    if (!dives) rails(k, [-4.2, -5.6, -7], z => 1.2 + (z + 4.2) * .14, 1.45 , 'metal')
  })
  // wings on the water, each of three feathers
  pair(rig, hub, k => {
    wing(k, [[1.7, 1, 3, -1.2, .7], [3.7, .85, 1.3, -1.5, .5]])
    for (let i = 0; i < 3; i++) k.at(3.6 - i * .8, .72 + i * .06, .9 - i * .45, () => k.plate(feather(1.1, 4.9 - i * .6, -1), .26, { m: i === 1 ? 'frame' : i ? 'trim' : 'main', b: .07 }), [0, PI * .8 + i * .1, 0])
    k.at(2.7, 1.22, .75, () => k.plate(star(.45), .1, { m: 'trim', b: .02 }), [0, 0, -.08])
  })
  // two jets in rings, half in the water, and leaning fins
  go(rig, 'back', hub, k => k.mirror(() => {
    gate(k, .98, o, -9, .62, 1.05, 2.2, { m: 'main', b: .12 }); gate(k, .98, o, -9.2, .56, .92, .4, { m: 'trim', b: .05 }); k.at(.98, o, -7.8, () => k.box(1.3, .7, .3, { m: 'ink', b: 0, foot: true }))
    k.at(1.1, 1.05, -6.6, () => { fin(k, [[1.2, 0], [-.3, 1.7], [-2.1, 2.6], [-1.8, 1.5], [-2.5, 1.4], [-1.6, 0]], .3); fin(k, [[-.2, 1.6], [-2.14, 2.66], [-2, 2], [-.6, 1.2]], .4, { m: 'trim' }) }, [0, 0, -.55])
  }))
  const tur = rig.node(hub, [0, 2, 3.3])
  rig.add('turret', tur, k => {
    k.lathe([[1.45, -.2], [1.45, .1], [1.32, .22], [0, .22]], { n: 26, m: 'trim', hi: [1] }); k.lathe([[1, .15], [.85, .75], [0, .75]], { n: 20, m: 'frame' })
    k.mirror(() => k.at(.92, .2, .1, () => fin(k, [[-1.4, .5], [-.7, 0], [.7, 0], [.4, 1.05], [-.4, 1.15]], .24)))
  })
  rig.sockets = {
    main: { node: tur, at: [0, .95, .3], scale: .85 }, secondary: { node: hub, at: [-2.85, 1.3, .9], scale: .5 }, coax: { node: hub, at: [1.3, 2.3, 1.1], scale: .4 }, roof: { node: hub, at: [0, 4.45, -2.5], scale: .6 },
    front: { node: hub, at: [0, 1.15, 7.4], scale: .62 }, rear: { node: hub, at: [0, 1.4, -7], scale: .6 }, sides: { node: hub, at: [2.35, 1.4, 3.4], scale: .6 }, inside: { node: hub, at: [0, 1.85, -5.2], scale: .6 }, drive: { node: hub, at: [2.1, 1.3, -4.4], scale: .42, low: true },
  }
  return { tur }
}

bodies['empire ship'] = (rig, u) => {
  // a carp of lacquered leaves: a mouth that turns up, scales along the back and sides, a lantern for a tower, and a red tail
  const { dives, sink } = trim(u), hub = rides(rig, sink), o = sink + .02
  const six = (z, w, top, low = o) => sec(z, [w * .45, top], [w, lerp(o, top, .55), lerp(o, top, .35)].map((v, i) => (i ? Math.max(v, low) : v)), [w * .7, low])
  foam(rig, [[8, .7], [6, 1.6], [3.4, 2.25], [-.4, 1.7], [-3.6, 2.2], [-6.4, 1], [-7.4, .7]])
  rig.add('body', hub, k => {
    hull(k, [six(-7.6, .35, 1.5, .6), six(-6, 1, 1.4), six(-3.6, 2.1, 1.75), six(-.4, 1.5, 1.6), six(3.2, 2.25, 1.9), six(6, 1.5, 1.8, Math.max(o, .1)), six(7.9, .8, 2.3, 1), six(9.3, .16, 3.6, 2.9)], { m: 'frame' })
    // the scales on the back
    for (const [z, y, w, l, t] of [[9.1, 3.1, 1.5, 2.9, .42], [6.9, 2, 2.9, 3.6, .04], [-2.6, 1.75, 2.9, 2.7, .02], [-4.3, 1.75, 2.7, 3.4, -.09]]) k.at(0, y, z, () => framed(k, w, l, .24, .3), [t, PI, 0])
    k.mirror(() => {
      // and on the sides: leaves that hang back
      for (const [z, x, w, l, a] of [[6.3, 1.36, 1.3, 2.5, -.28], [4.3, 2, 1.4, 2.6, -.02], [-2.2, 1.98, 1.3, 2.4, .14], [-4.1, 1.75, 1.2, 2.3, .42]]) k.at(x, 1.24 + sink * .35, z, () => k.at(0, 0, 0, () => framed(k, w, l, .16, .36, .14), [0, PI + a, 0]), [0, 0, -1.02])
      // a round eye on each cheek
      k.at(1.02, 1.72, 7.2, () => { k.lathe([[.42, -.2], [.42, .12], [.3, .2]], { axis: 'x', n: 6, m: 'main', hi: [1] }); k.lathe([[.32, .12], [.18, .24], [0, .26]], { axis: 'x', n: 10, m: 'glass', soft: true }); k.at(.2, 0, .04, () => k.lathe([[.12, 0], [0, .08]], { axis: 'x', n: 8, m: 'ink' })) }, [0, -.42, .3])
    })
    // the tower: a room with windows, one wide roof, a lantern of glass under a small roof
    k.at(0, 1.55, -.5, () => {
      const h = r => hexagon(r).map(([x, z]) => [x, z * 1.4])
      k.loft([{ y: 0, p: h(1.6) }, { y: .3, p: h(1.6) }, { y: 1.7, p: h(1.25) }], { m: 'frame' }); k.mirror(() => k.at(1.26, 1, 0, () => k.box(.14, .7, 1.2, { m: 'main', b: .05 }), [0, 0, .24]))
      k.at(0, 1.55, 0, () => eave(k, h(2.15), { up: .55, rise: .55, inner: .5, h: .2, rib: .12 }))
      k.loft([{ y: 2.2, p: h(1.02) }, { y: 3, p: h(.94) }], { m: 'glass' }); k.one(() => { for (const [x, z] of h(1)) k.at(x, 2.2, z, () => k.lathe([[.12, 0], [.12, .85]], { n: 6, m: 'frame' })) })
      k.at(0, 2.9, 0, () => eave(k, h(1.6), { up: .5, rise: .6, inner: .35, h: .18, rib: .12 }))
      k.lathe([[.4, 3.5], [.4, 3.75], [.26, 3.85]], { n: 6, m: 'frame' })
      // the eye on its stalk bends forward like a neck; a ship has a pole with rings
      if (dives) { k.tube([[0, 3.7, -.1], [0, 4.7, -.35], [0, 5.5, -.15], [0, 5.75, .5]], .18, { m: 'frame', step: 4, n: 8 }); k.at(0, 5.75, .55, () => { k.lathe([[.18, -.1], [.36, .1], [.42, .5], [.32, .55]], { axis: 'z', n: 6, m: 'main', hi: [2] }); k.lathe([[.33, .5], [0, .62]], { axis: 'z', n: 8, m: 'glow' }) }) }
      else { k.lathe([[.14, 3.7], [.1, 6], [0, 6]], { n: 8, m: 'frame' }); for (const y of [4.3, 4.75, 5.2]) k.lathe([[.1, y - .1], [.42 - (y - 4.3) * .16, y], [.1, y + .1]], { n: 10, m: 'main' }) }
    })
    if (!dives) rails(k, [5.6, 6.6, 7.6], z => 1.25 - (z - 5.6) * .22, 1.85, 'main')
  })
  // side fins: petals on the water
  pair(rig, hub, k => { k.at(1.8, .85, 2.6, () => framed(k, 1.9, 3.8, .2), [-.05, PI * .62, 0]); k.at(1.7, .8, -3.8, () => framed(k, 1.4, 2.8, .18), [-.05, PI * .66, 0]) })
  // the tail: three red petals, one of them raised
  go(rig, 'back', hub, k => { for (const [a, t, l] of [[.72, .16, 4], [-.72, .16, 4], [0, .8, 4.3]]) k.at(0, 1.05, -6.8, () => { k.plate(petal(2.4, l, .2), .28, { m: 'trim', b: .08, low: true }); k.at(0, .26, .5, () => k.plate(both([[0, l * .62], [.2, l * .34], [.08, 0]]), .07, { m: 'accent', b: 0 })) }, [-t, PI + a, 0]) })
  const tur = rig.node(hub, [0, 1.95, 3.5])
  rig.add('turret', tur, k => {
    k.lathe([[1.5, -.15], [1.5, .14], [1.34, .24], [0, .24]], { n: 6, from: 0, m: 'panel', hi: [1] }); k.lathe([[.95, .2], [.65, .75], [0, .75]], { n: 6, from: 0, m: 'frame' })
    k.mirror(() => k.at(.95, .25, .2, () => k.at(0, 0, 0, () => framed(k, 1.2, 1.5, .16, .4, .13), [0, PI / 2, 0]), [0, 0, 1.35]))
  })
  rig.sockets = {
    main: { node: tur, at: [0, .95, .3], scale: .85 }, secondary: { node: hub, at: [-1.45, 1.75, 1.5], scale: .5 }, coax: { node: hub, at: [1.05, 2.4, 1.2], scale: .4 }, roof: { node: hub, at: [0, 5, -1.3], scale: .56 },
    front: { node: hub, at: [0, 1.2, 7.4], scale: .58 }, rear: { node: hub, at: [0, 1.9, -6], scale: .58 }, sides: { node: hub, at: [2.3, 1.4, .3], scale: .58 }, inside: { node: hub, at: [0, 1.95, -3.8], scale: .58 }, drive: { node: hub, at: [2, 1.4, -4.6], scale: .42, low: true },
  }
  return { tur }
}
