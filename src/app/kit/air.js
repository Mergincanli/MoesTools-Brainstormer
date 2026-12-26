// What flies: gunships, strike aircraft and discs, and the micro bot. Each side has its own shapes.
// These bodies bring their own rotors, wings and engines (tag 'drive'). Everything hangs on one joint that bobs in the air.
import { SLOTS, rect, oval, both, inset, scaled, star } from './shape.js'
import { loop } from './rig.js'

export const bodies = {}
const PI = Math.PI, SIDES = [1, -1]
const lerp = (a, b, t) => a + (b - a) * t
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }
const mean = l => [0, 1, 2].map(i => l.reduce((s, p) => s + p[i], 0) / l.length)

// ---------------------------------------------------------------- shapes that run along the unit
/**
 * A skin over rings of corners [x, y, z], every ring with as many. hi: strips (from corner j to j + 1) that are worn edges.
 * It may be a test (i, j), with by: the way the line of such an edge faces. soft: round, as cast metal. paint(i, j): another surface for the strip j behind ring i.
 */
function skin(k, rings, { m = 'main', hi = [], by, soft = false, paint } = {}) {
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
const sec = (z, [tw, top], [w, y1, y2], [bw, low], b = .11) => both([[tw, top], [tw + b, top - b * .7], [w, y1], [w, y2], [bw, low]]).map(([x, y]) => [x, y, z])
/** A hull through such slices, its shoulders worn. */
const hull = (k, secs, o = {}) => skin(k, secs, { hi: [0, 8], ...o })
/** The slices, d fatter all round (below 0: thinner), for a shell over a hull. */
const fatter = (secs, d) => secs.map(r => { const c = mean(r); return r.map(([x, y, z]) => [x + Math.sign(x) * d, y + (y > c[1] ? d : -d), z]) })
/** A wing through stations from root to tip: [x, y, front, back, thickness]. The front edge is worn. */
const wing = (k, st, o = {}) => skin(k, st.map(([x, y, a, b, t]) => { const e = Math.min(.2, (a - b) * .2); return [[x, y - t * .18, a], [x, y + t * .12, a], [x, y + t * .5, a - e], [x, y + t * .3, b + e * .6], [x, y + .04, b], [x, y - .05, b], [x, y - t * .5, a - e * 1.4]] }), { hi: [1], ...o })
/** Runs fn on top of a wing: u from root to tip, v from the front to the back edge. It stands up from the surface. */
function onWing(k, st, u, v, fn) {
  const i = Math.min(st.length - 2, Math.floor(u * (st.length - 1))), t = u * (st.length - 1) - i, [x, y, a, b, h] = st[i].map((q, j) => lerp(q, st[i + 1][j], t)), s = (st[i + 1][1] + st[i + 1][4] / 2 - st[i][1] - st[i][4] / 2) / (st[i + 1][0] - st[i][0])
  k.at(x, y + h * lerp(.5, .3, v) + .01, lerp(a, b, v), fn, [0, 0, Math.atan(s)])
}
/** A standing plate: corners [z, y], th thick, its middle at x = 0. */
const fin = (k, p, th, o = {}) => k.at(-th / 2, 0, 0, () => k.plate(p.map(([z, y]) => [-y, z]), th, { low: true, b: .07, ...o }), [0, 0, -PI / 2])
/** A glass roof through slices [z, half width, height, foot], with ribs at some z. */
function canopy(k, s, ribs = [], { rib = 'frame', soft = false, m = 'glass' } = {}) {
  const ring = ([z, w, h, y], d = 0) => both([[w * .42 + d * .6, y + h + d], [w * .82 + d, y + h * .7 + d], [w + d, y + h * .2], [w + d, y - .15]]).map(([a, b]) => [a, b, z])
  skin(k, s.map(x => ring(x)), { m, soft })
  for (const z of ribs) {
    const i = Math.max(0, s.findIndex((x, j) => j && (x[0] - z) * (s[j - 1][0] - z) <= 0) - 1), at = q => { const t = (q - s[i][0]) / (s[i + 1][0] - s[i][0]); return s[i].map((x, j) => lerp(x, s[i + 1][j], t)) }
    skin(k, [ring(at(z - .09), .06), ring(at(z + .09), .06)], { m: rib })
  }
}
/** The end of an engine, blowing along +Z: a rim, a dark throat and the fire in it. */
function nozzle(k, r, { rim = 'metal', body = 'frame', n = 14, len = .9 } = {}) {
  k.lathe([[r * .9, 0], [r * 1.04, len * .3], [r * .96, len * .72]], { axis: 'z', m: body, n })
  k.lathe([[r * .96, len * .66], [r * 1.12, len * .72], [r * 1.12, len * .92], [r * 1, len], [r * .82, len]], { axis: 'z', m: rim, n, hi: [2] })
  k.lathe([[r * .82, len], [r * .7, len * .6]], { axis: 'z', m: 'ink', n })
  k.lathe([[r * .76, len * .7], [r * .66, len * .84], [r * .34, len * .96], [0, len]], { axis: 'z', m: 'glow', n, soft: true })
}
/** A feather lying along +Z: its end is cut at a slant, d says which way. */
const feather = (w, l, d = 1) => [[-w / 2, 0], [w / 2, 0], [w / 2, l - (d > 0 ? 0 : w * 1.3)], [w / 2 - w * .12 * d, l], [-w / 2, l - (d > 0 ? w * 1.3 : 0)]].map(([x, z], i) => (i === 3 ? [d * w / 2 - d * .12, l + .02] : [x, z]))
/** A sheet of folded paper through corners [x, y, z] that lie more or less flat, h thick: its top is where they are. */
function sheet(k, p, h, { b = .06, ...o } = {}) {
  const c = mean(p); let n = [0, 0, 0]
  p.forEach((a, i) => { n = n.map((x, q) => x + cross(sub(a, c), sub(p[(i + 1) % p.length], c))[q]) })
  n = unit(n); if (n[1] < 0) n = n.map(x => -x)
  const drop = (a, d) => a.map((x, q) => x - n[q] * d), smaller = a => { const v = unit(sub(c, a)); return a.map((x, q) => x + v[q] * b * 1.3) }
  skin(k, [p.map(a => drop(a, h)), p.map(a => drop(a, b)), p.map(smaller)], { hi: i => i === 1, by: n, ...o })
}
/** The same corners, moved d towards the middle and up by h. */
const within = (p, d, h) => { const c = mean(p); return p.map(a => { const v = unit(sub(c, a)); return [a[0] + v[0] * d, a[1] + v[1] * d + h, a[2] + v[2] * d] }) }
/** A petal along +Z: narrow at the root, with a notch in the tip. */
const petal = (w, l, root = .3) => both([[0, l * .86], [w * .17, l], [w * .4, l * .9], [w * .5, l * .62], [w * .42, l * .3], [w * root, 0]])

/** A cream petal in a purple frame. */
const framed = (k, w, l, h = .12, root = .3) => { k.plate(petal(w, l, root), h, { m: 'frame', b: .05 }); k.at(0, h - .02, 0, () => k.plate(inset(petal(w, l, root), .13), .08, { b: .03 })) }

// ---------------------------------------------------------------- how it hangs together
const TURN = { down: [0, 0, 0], up: [PI, 0, 0], right: [0, 0, PI / 2], left: [0, 0, -PI / 2], back: [PI / 2, 0, 0] }
let shift = 0
/** Adds a part of the drive that leaves to one side when the unit is pulled apart. */
const go = (rig, dir, node, build, { at, tag = 'drive' } = {}) => rig.add(tag, node, k => { k.piece = shift = (shift + 61) % 240; k.at(0, 0, 0, () => build(k), TURN[dir].map(a => -a)) }, { at, rot: TURN[dir] })
/** The same for a left and a right one: build(k) makes the one at x above 0. */
const pair = (rig, node, build, at = [0, 0, 0]) => { for (const d of SIDES) go(rig, d > 0 ? 'right' : 'left', node, k => k.at(0, 0, 0, () => build(k, d), [0, 0, 0], [d, 1, 1]), { at: [at[0] * d, at[1], at[2]] }) }
/** The joint of a flying unit, at height h: it bobs and rolls a little. */
function afloat(rig, h, by = .22, speed = 1.1) {
  const root = rig.node(null, [0, h, 0])
  rig.tick.push(o => { const t = (o.t ?? 0) * speed; root.position.y = h + Math.sin(t) * by; root.rotation.z = Math.sin(t * .7 + 1) * .018; root.rotation.x = Math.cos(t * .6) * .014 })
  return root
}
/** A joint that turns around its own Y. */
const spinner = (rig, node, at, speed, rot) => { const s = rig.node(node, at, rot), g = rig.node(s); rig.tick.push(o => { g.rotation.y = (o.t ?? 0) * speed }); return g }
/** The joint of a gun that hangs below: pulled apart it goes down, not up into the hull. */
const hanging = (rig, node, at) => { const a = rig.node(node, at); a.scale.set(1, -1, 1); const tur = rig.node(a), up = rig.node(tur); up.scale.set(1, -1, 1); return { tur, up } }
/**
 * The mount under a nose: a ring, a neck and two cheeks that hold the gun. y: how far below the ring the gun turns, s: the size of the gun.
 * The gun hangs upside down: that way tall weapons point at the ground and do not grow into the hull.
 */
function chin(rig, u, up, y, z, s) {
  rig.add('turret', up, k => {
    const w = s * 1.32, red = u.side === 'soviet', blue = u.side === 'allied', r = s * 1.55
    if (red) { k.lathe([[0, y * .75], [r * .5, y * .72], [r * .9, y * .3], [r, .02], [r * .88, .14], [0, .14]], { n: 16, m: 'panel' }); k.lathe([[r, -.08], [r + .14, -.04], [r + .14, .14], [r, .18]], { n: 18, m: 'trim' }) }
    else if (blue) { k.lathe([[r * .8, -.24], [r, -.16], [r, .04], [r * .86, .1], [0, .1]], { n: 20, m: 'frame', hi: [2] }); k.loft([{ y: y * .7, p: rect(w * 1.3, w * .9, .1) }, { y: -.1, p: rect(w * 1.6, w * 1.5, .16) }]) }
    else { k.loft([{ y: y * .7, p: hexagon(r * .5, PI / 6) }, { y: -.1, p: hexagon(r * .95, PI / 6) }, { y: .12, p: hexagon(r * .95, PI / 6) }], { m: 'frame' }); k.at(0, -.14, 0, () => k.plate(hexagon(r * 1.08, PI / 6), .15, { m: 'main' })) }
    k.mirror(() => k.at(w, 0, 0, () => {
      const a = y - s * .5, c = z + s * .6
      if (red) { fin(k, [[-.35, -.05], [.45, -.05], [c + .1, y * .6], [c, a], [z - s * .5, a], [-.4, y * .5]], .2); k.at(.1, y, z, () => k.lathe([[s * .42, 0], [s * .42, .1], [s * .26, .16], [0, .16]], { axis: 'x', n: 12, m: 'trim', hi: [1] })) }
      else if (blue) { fin(k, [[-.7, -.1], [.3, -.1], [c, y * .7], [c - s * .3, a], [z - s * .5, a], [-.5, y * .5]], .18, { m: 'frame' }); k.at(.09, y, z, () => k.lathe([[s * .36, 0], [s * .3, .08], [0, .08]], { axis: 'x', n: 14, m: 'trim' })) }
      else { fin(k, [[-.4, -.05], [.4, -.05], [c, y * .55], [c + .15, y], [z + s * .2, a], [z, a + s * .22], [z - s * .3, a], [-.45, y * .6]], .16, { m: 'frame' }); k.at(.08, y, z, () => k.lathe([[s * .36, 0], [s * .3, .1], [0, .12]], { axis: 'x', n: 5, m: 'trim' })) }
    }))
  })
  return { node: up, at: [0, y, z], scale: s, rot: u.main === 'plasma' || u.main === 'drones' ? [0, 0, 0] : [0, 0, PI] }
}
const wheel = (k, r, w, hub = 'trim') => {
  k.lathe([[r * .5, -w / 2], [r * .86, -w / 2], [r, -w * .3], [r, w * .3], [r * .86, w / 2], [r * .5, w / 2]], { axis: 'x', m: 'rubber', n: 14 })
  for (const s of SIDES) k.at(s * w * .5, 0, 0, () => k.lathe([[r * .58, -.02], [r * .5, .06], [r * .22, .06], [r * .16, .14], [0, .14]], { axis: 'x', m: hub, n: 10 }), [0, s > 0 ? 0 : PI, 0])
}

// ================================================================ gunships
bodies['soviet rotorcraft'] = (rig, u) => {
  const root = afloat(rig, 6.8), { tur, up } = hanging(rig, root, [0, -1.3, 3.9])
  const main = [
    sec(-3, [.7, 1.1], [1.2, .6, -.2], [.75, -.85]), sec(-1.9, [1.2, 1.45], [1.85, .7, -.5], [1.2, -1.35]), sec(2.3, [1.25, 1.45], [1.9, .7, -.5], [1.25, -1.4]),
    sec(3.4, [1.1, .95], [1.75, .35, -.55], [1.15, -1.4]), sec(5.5, [.85, .25], [1.35, -.15, -.7], [.8, -1.3]), sec(6.2, [.6, 0], [1.05, -.35, -.8], [.6, -1.15])]
  rig.add('body', root, k => {
    hull(k, main)
    // the blunt nose: a gold collar and two lamps
    hull(k, fatter([sec(5.95, [.68, .08], [1.14, -.3, -.78], [.66, -1.2]), sec(6.3, [.58, -.02], [1.03, -.36, -.8], [.58, -1.14])], .06), { m: 'trim' })
    k.mirror(() => k.at(.45, -.6, 6.3, () => { k.lathe([[.3, -.1], [.3, .14], [.22, .16]], { axis: 'z', m: 'frame', n: 12 }); k.lathe([[.23, .1], [.12, .2], [0, .22]], { axis: 'z', m: 'glow', n: 12, soft: true }) }))
    // two glass bowls, one behind the other
    for (const [y, z, r] of [[.28, 4.72, .74], [.98, 3.02, .92]]) k.at(0, y, z, () => {
      k.lathe([[r + .02, -.3], [r + .16, -.1], [r + .16, .1], [r + .04, .18], [r - .1, .18]], { m: 'frame', n: 16, hi: [2] })
      k.lathe([[r, .1], [r * .97, r * .36], [r * .8, r * .7], [r * .45, r * .94], [0, r * 1.02]], { m: 'glass', n: 16, soft: true })
      k.one(() => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => k.tube(Array.from({ length: 7 }, (_, i) => { const b = i / 6 * PI; return [Math.cos(b) * r * 1.02, .1 + Math.sin(b) * r * .97, 0] }), .06, { m: 'frame', step: 2, n: 5 }), [0, a, 0]) })
    }, [.18, 0, 0])
    k.mirror(() => {
      // slabs around the cockpit, one over the other, four bolts each
      k.at(1.78, -.12, 3.2, () => { fin(k, [[-1.1, .5], [.95, .32], [1.15, -.5], [-1.1, -.62]], .2, { m: 'panel' }); k.bolts([[.1, .26, -.85], [.1, .16, .72], [.1, -.4, -.85], [.1, -.34, .85]], .09, { dir: 'x', m: 'trim' }) }, [0, -.12, 0])
      k.at(1.94, -.02, .9, () => { fin(k, [[-1.5, .62], [1.25, .62], [1.25, -.6], [-1.5, -.6]], .16); k.bolts([[.08, .4, -1.25], [.08, .4, 1], [.08, -.4, -1.25], [.08, -.4, 1]], .09, { dir: 'x', m: 'trim' }) })
      k.at(1.86, .06, -1.75, () => { k.lathe([[.4, -.04], [.4, .12], [.28, .14]], { axis: 'x', m: 'trim', n: 12, hi: [1] }); k.lathe([[.3, .08], [0, .1]], { axis: 'x', m: 'glass', n: 12 }) }, [0, .3, 0])
      // the wheels, on thick legs
      k.at(1.35, -1.2, -1.2, () => { k.at(.3, -.35, 0, () => k.box(.34, 1, .44, { m: 'frame' }), [0, 0, .5]); k.at(.62, -.95, 0, () => wheel(k, .56, .5)) })
    })
    // the boom, with two gold bands
    hull(k, [sec(-6.5, [.3, 1.05], [.46, .85, .45], [.28, .25]), sec(-2.7, [.62, 1.12], [1, .65, -.1], [.55, -.6])])
    for (const z of [-3.9, -4.3]) { const t = (z + 6.5) / 3.8, a = sec(-6.5, [.3, 1.05], [.46, .85, .45], [.28, .25]), b = sec(-2.7, [.62, 1.12], [1, .65, -.1], [.55, -.6]), r = q => a.map((p, i) => p.map((x, j) => (j === 2 ? z + q : lerp(x, b[i][j], t)))); hull(k, fatter([r(-.09), r(.09)], .06), { m: 'trim' }) }
    // the tail: a bar and two shields
    k.at(0, .75, -5.75, () => {
      k.mirror(() => {
        wing(k, [[.2, 0, .6, -.7, .34], [2.3, .05, .45, -.65, .26]])
        k.at(2.4, .1, 0, () => { fin(k, [[.75, -.7], [.95, .2], [.2, 1.5], [-.65, 1.75], [-1, .9], [-.8, -.55]], .26); fin(k, [[.2, 1.44], [-.68, 1.68], [-.82, 1.28], [.42, 1.06]], .34, { m: 'trim' }) }, [0, 0, -.12])
      })
      k.at(0, .1, -.85, () => k.lathe([[0, .1], [.2, .1], [.2, -.2], [.1, -.32], [0, -.32]].reverse(), { axis: 'z', m: 'frame', n: 10 }))
    })
    // the housing below the mast
    k.at(0, 1.35, .2, () => k.loft([{ y: 0, p: rect(1.5, 3.6, .3) }, { y: 1, p: rect(1.1, 2.4, .3) }, { y: 1.1, p: rect(.95, 2.2, .25), hi: true }], { m: 'frame' }))
    k.at(0, 1.4, -2.05, () => k.grille(1.1, .9, 4))
  })
  // the engines: two fat drums on the back
  pair(rig, root, k => k.at(.98, 1.82, 0, () => {
    k.lathe([[0, -2.1], [.5, -2.1], [.68, -1.7], [.74, -.4], [.74, 1.5], [.66, 1.75], [.5, 1.75]], { axis: 'z', n: 16, hi: [1, 4] })
    for (const z of [-1.1, .7]) k.at(0, 0, z, () => k.lathe([[.72, -.1], [.82, -.08], [.82, .08], [.72, .1]], { axis: 'z', m: 'trim', n: 16 }))
    k.lathe([[.5, 1.6], [.62, 1.7], [.62, 1.95], [.46, 2.02], [.4, 1.7]], { axis: 'z', m: 'trim', n: 16, hi: [2] })
    k.lathe([[.45, 1.75], [0, 1.75]], { axis: 'z', m: 'ink', n: 14 })
    k.lathe([[.12, 1.7], [.12, 2.05], [.36, 2.1], [.34, 2.3], [.2, 2.48], [0, 2.54]], { axis: 'z', m: 'metal', n: 12 })
    k.at(.35, .12, -1.35, () => { k.lathe([[.3, 0], [.3, .7], [.4, .78], [.4, 1.1], [.28, 1.1]], { axis: 'z', m: 'metal', n: 12, hi: [2] }); k.lathe([[.29, 1.1], [.29, .8], [0, .8]], { axis: 'z', m: 'ink', n: 12 }) }, [-.25, PI * .62, 0])
  }))
  // stub wings that hang down a little, with a star on each
  const st = [[1.7, .3, 1.55, -1.25, .62], [4.5, -.3, 1.2, -1, .46]]
  pair(rig, root, k => {
    wing(k, st)
    onWing(k, st, .56, .5, () => { k.plate(star(.8), .08, { m: 'trim', b: .03 }); k.at(0, .08, 0, () => k.plate(star(.5), .03, { m: 'main', b: 0 })) })
    k.at(4.6, -.32, .1, () => fin(k, [[1.45, .1], [1.1, .42], [-1.15, .42], [-1.35, .1], [-1.1, -.55], [1, -.55]], .28, { m: 'trim' }), [0, 0, -.2])
    k.at(2.75, -.42, .1, () => k.loft([{ y: -.75, p: rect(.36, 1.3, .1) }, { y: .45, p: rect(.5, 1.9, .1) }], { m: 'frame' }))
  })
  // two rotors on one mast, turning against each other
  for (const [y, s] of [[2.95, 2.2], [3.85, -2.2]]) go(rig, 'up', spinner(rig, root, [0, y, .2], s, [0, 0, 0]), k => {
    k.lathe([[.24, -.6], [.24, -.2], [.6, -.18], [.66, .06], [.5, .16], [.3, .18]], { m: 'metal', n: 12, hi: [3] })
    k.lathe(s > 0 ? [[.3, .1], [.26, .5], [0, .5]] : [[.44, .12], [.36, .34], [.16, .46], [0, .48]], { m: s > 0 ? 'frame' : 'trim', n: 12 })
    k.around(3, () => {
      k.at(0, 0, .95, () => k.box(.36, .3, 1, { m: 'frame', b: .06 }))
      k.at(0, .02, 1.3, () => { k.plate([[-.18, 0], [.18, 0], [.27, .7], [.27, 3.9], [-.27, 3.9], [-.27, .7]], .15, { m: 'metal', b: .05 }); k.at(0, 0, 3.9, () => k.plate([[-.27, 0], [.27, 0], [.27, .85], [.08, 1.05], [-.27, .95]], .15, { m: 'trim', b: .05 })) }, [-.02, 0, .14])
    }, s > 0 ? .5 : 1.4)
  })
  rig.sockets = {
    main: chin(rig, u, up, -1, .45, .62), secondary: { node: root, at: [-1.95, -.95, 2.6], scale: .45 }, coax: { node: root, at: [1.55, -1.1, 4.2], scale: .36 }, roof: { node: root, at: [0, 1.75, -1.6], scale: .6 },
    front: { node: root, at: [0, -.6, 6.35], scale: .6 }, rear: { node: root, at: [0, -.2, -2.95], scale: .55 }, sides: { node: root, at: [2.95, -.95, .1], scale: .62 }, inside: { node: root, at: [0, 1.12, -3.3], scale: .6 },
  }
  return { tur }
}

bodies['allied rotorcraft'] = (rig, u) => {
  const root = afloat(rig, 6.1, .26), { tur, up } = hanging(rig, root, [0, -1, 2.7])
  const secs = [
    sec(-4.6, [.28, 1.05], [.55, .7, .4], [.28, .15]), sec(-2.8, [.62, 1.2], [1.25, .55, .15], [.6, -.5]), sec(-.4, [.95, 1.3], [1.8, .35, -.1], [.9, -.95]),
    sec(2, [.85, 1.05], [1.6, .15, -.25], [.8, -1]), sec(4.3, [.6, .5], [1.1, -.1, -.4], [.55, -.8]), sec(5.7, [.36, .1], [.66, -.28, -.5], [.32, -.75])]
  rig.add('body', root, k => {
    hull(k, secs)
    // the beak: a yellow wedge that hooks down
    hull(k, [sec(5.6, [.42, .16], [.76, -.26, -.52], [.4, -.8]), sec(6.5, [.26, -.12], [.42, -.42, -.62], [.2, -.95]), sec(7.15, [.05, -.72], [.08, -.86, -1], [.05, -1.22])], { m: 'trim' })
    k.mirror(() => k.at(.62, -.18, 6.0, () => k.box(.1, .08, .42, { m: 'ink', b: 0 }), [0, -.3, 0]))
    // the undercut chin
    hull(k, [sec(-.6, [.8, -.6], [1.05, -.9, -1.05], [.7, -1.3]), sec(3.6, [.6, -.5], [.8, -.8, -1], [.5, -1.15]), sec(5, [.4, -.5], [.5, -.7, -.8], [.3, -.95])], { m: 'frame' })
    // the brows, swept back like the feathers over an eagle's eye, and the eyes below them
    k.mirror(() => {
      k.at(.95, .28, 4.05, () => { k.plate([[-.34, 1.35], [.12, .7], [.5, -.4], [.62, -1.9], [.1, -1.3], [-.3, -.6]], .2, { m: 'frame' }) }, [.2, .06, -.5])
      k.at(.93, .02, 4.5, () => { k.lathe([[.46, -.2], [.46, .1], [.36, .15]], { axis: 'x', m: 'frame', n: 14 }); k.lathe([[.37, .08], [.22, .2], [0, .24]], { axis: 'x', m: 'trim', n: 14, soft: true }); k.at(.17, .02, .06, () => k.lathe([[.13, 0], [.1, .09], [0, .1]], { axis: 'x', m: 'ink', n: 8 })) }, [0, -.3, .3])
    })
    canopy(k, [[4.35, .3, .12, .42], [3.4, .62, .62, .55], [2, .74, .86, .85], [.6, .66, .62, 1.12], [-.3, .4, .2, 1.24]], [2.5, .5])
    // the spine and the panels behind the glass, stepped in threes
    k.at(0, 1.22, -.5, () => k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.5 + i * .36, -.02 - i * .16, -.1 - i * .5, () => k.at(0, 0, 0, () => k.plate(feather(.32, 1.9 - i * .2, 1), .14, { m: i === 1 ? 'frame' : 'main' }), [0, PI, 0]), [0, 0, -.42]) }))
    fin(k, [[.2, 1.1], [-1.2, 1.75], [-3, 1.7], [-3.6, 1.2], [-3.4, .9], [0, 1]], .34, { m: 'frame' })
    // panel lines on the flank
    k.mirror(() => k.at(1.84, .1, .4, () => { k.one(() => { for (let i = 0; i < 3; i++) k.at(0, 0, -i * .34, () => k.box(.05, .62, .12, { m: 'ink', b: 0 }), [.5, 0, 0]) }) }))
    // the slits the engine blows through
    k.mirror(() => k.at(.95, .82, -2.9, () => { k.box(.5, .42, 1.3, { m: 'frame', b: .08 }); k.at(0, 0, -.64, () => k.box(.36, .26, .06, { m: 'glow', b: 0 })) }, [0, .16, -.5]))
  })
  // the tail: two leaning fins of three feathers each
  go(rig, 'back', root, k => k.mirror(() => k.at(.45, .7, -3.6, () => {
    fin(k, [[.7, -.1], [-.1, 1.5], [-1, 2.5], [-1.1, 1.3], [-.9, -.1]], .26)
    k.at(.02, 0, -.55, () => fin(k, [[.1, -.1], [-.3, 1.2], [-1.3, 2.15], [-1.35, 1.1], [-1, -.1]], .2, { m: 'frame' }))
    k.at(.02, 0, -1.2, () => fin(k, [[.2, -.1], [-.1, .8], [-1.1, 1.65], [-1.15, .8], [-.6, -.1]], .16, { m: 'trim' }))
  }, [0, 0, -.55])))
  // an arm on each side, with a fan in a ring at its end
  const R = 2.25, arm = [[1.3, .3, 1.5, -1.5, .7], [3.1, .5, .8, -1.3, .5]], cx = 4.9, cz = -.3
  pair(rig, root, k => {
    wing(k, arm)
    onWing(k, arm, .5, .42, () => k.plate([[-.5, .8], [.5, .5], [.5, -.4], [.1, -.75], [-.5, -.5]], .1, { m: 'panel' }))
    k.at(2.4, -.05, -.2, () => k.loft([{ y: -.65, p: rect(.34, 1.1, .1) }, { y: .3, p: rect(.5, 1.9, .1) }], { m: 'frame' }))
    k.at(cx, .55, cz, () => {
      k.lathe([[R - .36, -.5], [R - .2, -.58], [R - .02, -.4], [R + .1, .1], [R, .44], [R - .16, .55], [R - .32, .5], [R - .4, .36], [R - .36, -.5]], { n: 28, hi: [4] })
      k.lathe([[R - .36, .5], [R - .3, .62], [R - .42, .6], [R - .46, .4]], { n: 28, m: 'trim' })
      // what holds the ring, and what holds the motor
      k.at(-R - .1, -.05, 0, () => k.box(.8, .72, 1.5, { m: 'frame', b: .12 }))
      k.lathe([[0, -.5], [.4, -.45], [.46, -.1], [.3, .1]], { m: 'frame', n: 12 })
      for (const a of [.4, .4 + PI / 2]) k.at(0, -.34, 0, () => k.box(R * 1.8, .14, .2, { m: 'frame', b: .03 }), [0, a, 0])
      // three feathers behind each ring
      for (let i = 0; i < 3; i++) k.at(-.15 + i * .82, .12 - i * .07, -Math.sqrt(R * R - (i * .82 - .15) ** 2) + .16, () => k.plate(feather(.8, 2.1 - i * .3, 1), .22, { m: i === 1 ? 'frame' : i ? 'trim' : 'main' }), [.05, PI - .2 - i * .06, 0])
    })
  })
  for (const d of SIDES) go(rig, 'up', spinner(rig, root, [cx * d, .55, cz], 3 * d), k => {
    k.lathe([[.5, 0], [.5, .2], [.34, .4], [0, .5]], { m: 'trim', n: 14, hi: [1] })
    k.around(5, () => k.at(0, .08, .4, () => k.plate([[-.16, 0], [.16, 0], [.36, 1.38], [-.26, 1.38]], .1, { m: 'metal', b: .03 }), [0, 0, .3 * d]))
  })
  rig.sockets = {
    main: chin(rig, u, up, -.95, .4, .6), secondary: { node: root, at: [-1.35, -.75, 3.1], scale: .42 }, coax: { node: root, at: [1.05, -.85, 3.7], scale: .36 }, roof: { node: root, at: [0, 1.25, -1.2], scale: .56 },
    front: { node: root, at: [0, -.6, 5.6], scale: .5 }, rear: { node: root, at: [0, .4, -4.6], scale: .55 }, sides: { node: root, at: [2.55, -.7, -.2], scale: .6 }, inside: { node: root, at: [0, 1.2, -2.6], scale: .56 },
  }
  return { tur }
}

/** The five-petalled flower of the purple side, lying flat. */
const flower = (k, r, h = .14, { m = 'trim', heart = 'accent' } = {}) => { k.around(5, () => k.at(0, 0, r * .16, () => k.plate(petal(r * .82, r * .84, .16), h, { m, b: Math.min(.05, h * .4) }))); k.lathe([[r * .26, 0], [r * .26, h * 1.4], [r * .12, h * 2], [0, h * 2.1]], { m: heart, n: 10 }) }
const hexagon = (r, from = 0) => oval(r, r, 6, from)
bodies['empire rotorcraft'] = (rig, u) => {
  const root = afloat(rig, 6.5, .3, .9), { tur, up } = hanging(rig, root, [0, -1.15, 2.2])
  const secs = [
    sec(-7, [.08, 2.5], [.16, 2.4, 2.3], [.08, 2.15]), sec(-5.2, [.18, 1.5], [.36, 1.3, 1.1], [.18, .9]), sec(-3.5, [.4, 1.05], [.8, .7, .45], [.34, .05]), sec(-1.9, [.8, 1.2], [1.65, .4, .15], [.7, -.75]),
    sec(-.3, [.62, 1.05], [1.1, .25, 0], [.55, -.85]), sec(1.5, [.85, 1.1], [1.8, .1, -.15], [.75, -1.2]), sec(3.8, [.62, .62], [1.4, -.15, -.35], [.6, -1.1]), sec(5.8, [.14, -.2], [.26, -.34, -.42], [.14, -.6])]
  rig.add('body', root, k => {
    hull(k, secs, { m: 'frame' })
    // folded cream shells over the purple hull, front and back, with the waist left bare
    const shell = (list, d) => fatter(list, d).map(r => r.map(([x, y, z]) => [x, Math.max(y, -.42 + d * 0), z]))
    skin(k, shell([sec(1.05, [.8, 1.1], [1.68, .14, -.1], [1.3, -.4]), sec(1.6, [.86, 1.12], [1.84, .1, -.15], [1.4, -.42]), sec(3.7, [.64, .64], [1.44, -.14, -.34], [1.1, -.46]), sec(5.5, [.2, -.08], [.42, -.3, -.42], [.3, -.44])], .1), { hi: [0, 8] })
    skin(k, shell([sec(-3.4, [.44, 1.08], [.88, .7, .4], [.7, .2]), sec(-1.9, [.82, 1.24], [1.7, .4, .12], [1.3, -.12]), sec(-1.2, [.74, 1.16], [1.46, .34, .08], [1.1, -.14])], .1), { hi: [0, 8] })
    // the glass: a faceted lantern
    canopy(k, [[4.7, .28, .14, .3], [3.9, .62, .5, .52], [2.6, .74, .72, .9], [1.5, .5, .3, 1.16]], [3.2])
    // the crest
    fin(k, [[.1, 1.1], [-.7, 1.55], [-2.2, 1.7], [-3.4, 1.35], [-3.2, .9], [0, .9]], .24, { m: 'frame' })
    // runners, turned up at the front
    k.mirror(() => k.at(1.35, -2.1, .4, () => { fin(k, [[-2.4, .1], [-2.2, -.12], [1.8, -.12], [2.6, .3], [2.85, .85], [2.6, .8], [2.2, .42], [1.6, .16], [-1.9, .16]], .32, { m: 'frame' }); for (const z of [-1.1, 1.1]) k.at(-.3, .55, z, () => fin(k, [[-.28, -.5], [.22, -.5], [.4, .75], [-.4, .75]], .2, { m: 'frame' }), [0, 0, .5]) }))
  })
  // the tail: a six-sided ring with a small fan, and a crest above it
  go(rig, 'back', root, k => k.at(.0, 2.05, -6.1, () => {
    k.at(-.2, 0, 0, () => { k.loft([{ y: 0, p: hexagon(1.35) }, { y: .4, p: hexagon(1.35) }, { y: .48, p: hexagon(1.24), hi: true }], { m: 'frame', top: false }); k.loft([{ y: .49, p: hexagon(1.24) }, { y: .3, p: hexagon(1.0) }], { m: 'main', top: false, low: false }); k.at(0, .28, 0, () => k.plate(hexagon(1), .02, { m: 'ink', b: 0 })); k.at(0, .3, 0, () => flower(k, .95, .1)) }, [0, 0, -PI / 2])
    k.mirror(() => k.at(.2, -.1, .1, () => k.at(0, 0, 0, () => k.plate(petal(1, 2.1, .3), .13, { b: .05 }), [-.35, PI * .7, 0])))
    fin(k, [[.3, 1], [-.7, 2.5], [-1.25, 2.75], [-1.05, 2.2], [-1.2, 1.6], [-.75, .7]], .24)
  }))
  // half a flower on each side for wings: three framed petals, one over the other
  pair(rig, root, k => {
    for (let i = 0; i < 3; i++) k.at(.75, .38 - i * .13, .35 - i * .42, () => framed(k, 1.7 - i * .1, 3.7 - i * .5, .16, .2), [-.07, PI * (.45 + i * .15), 0])
    k.at(2.35, -.3, -.3, () => k.loft([{ y: -.5, p: hexagon(.36) }, { y: .4, p: hexagon(.55) }], { m: 'frame' }))
  })
  // the rotor is a flower
  go(rig, 'up', spinner(rig, root, [0, 2.3, -.1], 1.7), k => {
    k.lathe([[.5, -1.2], [.3, -.7], [.24, -.1]], { m: 'frame', n: 6 })
    k.lathe([[.3, -.14], [.66, -.1], [.66, .1], [.4, .2]], { m: 'frame', n: 10, hi: [2] })
    k.at(0, .16, 0, () => flower(k, .62, .12, { m: 'main', heart: 'trim' }))
    k.around(5, () => k.at(0, 0, .5, () => {
      k.plate(both([[.15, 3], [.2, 2.4], [.17, 0]]), .16, { m: 'frame', b: .05 })
      k.at(0, .03, 2.1, () => { k.plate(petal(1.24, 3.5, .1), .13, { m: 'trim', b: .05 }); k.at(0, .13, .3, () => k.plate(both([[0, 2], [.2, 1.5], [.08, 0]]), .05, { m: 'accent', b: 0 })) })
    }, [-.05, 0, .1]))
  })
  rig.sockets = {
    main: chin(rig, u, up, -.95, .4, .6), secondary: { node: root, at: [-1.3, -.85, 3], scale: .42 }, coax: { node: root, at: [1.1, -.95, 3.2], scale: .36 }, roof: { node: root, at: [0, 1.36, -1.7], scale: .56 },
    front: { node: root, at: [0, -.5, 5.1], scale: .5 }, rear: { node: root, at: [0, .2, -3.4], scale: .5 }, sides: { node: root, at: [2.55, -.65, -.45], scale: .6 }, inside: { node: root, at: [0, 1.2, -2.7], scale: .56 },
  }
  return { tur }
}

// ================================================================ strike aircraft
bodies['soviet fixed-wing'] = (rig, u) => {
  const root = afloat(rig, 6.4, .2, .9), { tur, up } = hanging(rig, root, [0, -1.45, 3])
  rig.add('body', root, k => {
    // a barrel with an open mouth: gold lip, dark throat, a cone in the middle
    k.lathe([[0, -5.6], [.5, -5.6], [.8, -5.2], [1.3, -3.6], [1.62, -1.4], [1.68, .8], [1.6, 3.4], [1.36, 5.3]], { axis: 'z', n: 18 })
    k.lathe([[1.34, 5.1], [1.52, 5.2], [1.52, 5.75], [1.36, 5.95], [1.12, 5.95]], { axis: 'z', n: 18, m: 'trim', hi: [2] })
    k.lathe([[1.12, 5.95], [1, 4.9], [0, 4.9]], { axis: 'z', n: 18, m: 'ink' })
    k.lathe([[.62, 4.9], [.66, 5.5], [.6, 5.7]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.6, 5.66], [.42, 6.2], [.14, 6.75], [0, 6.85]], { axis: 'z', n: 14, m: 'metal', soft: true })
    for (const z of [4.1, 4.42]) k.at(0, 0, z, () => k.lathe([[1.5, -.08], [1.62, -.06], [1.6, .06], [1.48, .08]], { axis: 'z', n: 18, m: 'trim' }))
    // the greenhouse and the hump behind it
    hull(k, [sec(-4.4, [.2, 1.35], [.5, .9, .7], [.3, .6]), sec(-1.6, [.5, 2.15], [1, 1.35, 1], [.6, .8]), sec(.9, [.62, 2.4], [1.1, 1.4, 1], [.6, .8]), sec(1.15, [.6, 2.3], [1.08, 1.4, 1], [.6, .8])])
    k.at(0, 1.4, 0, () => k.plate(both([[.62, 4.3], [1.12, 3.4], [1.16, 1]]), .22, { m: 'frame' }))
    canopy(k, [[4.05, .5, .14, 1.62], [3.2, .84, .72, 1.6], [2.2, .92, .9, 1.6], [1.1, .86, .82, 1.6]], [3.2, 2.2, 1.24])
    // slabs of armour on the flanks, bolts in fours
    k.mirror(() => {
      k.at(1.72, .12, 2.6, () => { fin(k, [[-1.2, .7], [1.1, .6], [1.35, -.4], [-1.2, -.62]], .22, { m: 'panel' }); k.bolts([[.11, .42, -.95], [.11, .36, .85], [.11, -.36, -.95], [.11, -.26, 1]], .1, { dir: 'x', m: 'trim' }) }, [0, -.05, .12])
      k.at(.62, 2.2, -.3, () => k.bolts([[0, 0, .6], [0, 0, .3], [0, 0, 0], [0, 0, -.3]], .09, { m: 'trim' }), [0, 0, -.6])
    })
    k.at(0, 2.32, -.55, () => k.grille(.8, 1.3, 4), [-.1, 0, 0])
  })
  // wings as thick as a door, with two flaps each and a drum at the tip
  const st = [[1.2, -.3, 2.5, -1.5, .95], [6.5, -.05, 1.5, -.75, .56]]
  pair(rig, root, k => {
    wing(k, st)
    const y = x => lerp(st[0][1], st[1][1], (x - 1.2) / 5.3), z = x => lerp(-1.62, -.87, (x - 1.2) / 5.3), t = x => lerp(.5, .3, (x - 1.2) / 5.3)
    for (const [a, b, m] of [[1.5, 3.85, 'panel'], [4.05, 6.3, 'main']]) wing(k, [[a, y(a), z(a), z(a) - 1.15, t(a)], [b, y(b), z(b), z(b) - 1, t(b)]], { m })
    onWing(k, st, .62, .5, () => { k.plate(star(.98), .09, { m: 'trim', b: .03 }); k.at(0, .09, 0, () => k.plate(star(.64), .03, { m: 'main', b: 0 })) })
    // a fence, and two guns in the front edge
    onWing(k, st, .34, .3, () => fin(k, [[.95, -.1], [.8, .3], [-1.4, .22], [-1.5, -.1]], .12, { m: 'trim' }))
    for (const x of [3.6, 4.2]) k.at(x, y(x), 1.75, () => { k.rod(.16, 1.1, { m: 'metal' }); k.at(0, 0, 1, () => k.rod(.22, .3, { m: 'frame' })) })
    k.at(6.75, 0, .2, () => {
      k.lathe([[0, -2.2], [.3, -2.1], [.5, -1.7], [.56, -1.55], [.56, 1.25], [.5, 1.4], [.24, 2.15], [0, 2.2]], { axis: 'z', n: 14, m: 'panel', hi: [2, 4] })
      for (const z of [-.9, .7]) k.lathe([[.54, z - .1], [.65, z - .1], [.65, z + .1], [.54, z + .1]], { axis: 'z', n: 14, m: 'trim' })
    })
    k.at(2.95, -.65, .3, () => k.loft([{ y: -.55, p: rect(.4, 1.5, .1) }, { y: .35, p: rect(.6, 2.2, .1) }], { m: 'frame' }))
  })
  // two engines against the hull
  pair(rig, root, k => k.at(1.75, .62, 0, () => {
    k.lathe([[.72, -4.9], [.86, -3.6], [.9, -1.2], [.86, .2], [.74, .75]], { axis: 'z', n: 16 })
    k.lathe([[.7, .6], [.86, .7], [.86, 1], [.74, 1.14], [.58, 1.1]], { axis: 'z', n: 16, m: 'trim', hi: [2] })
    k.lathe([[.6, 1.1], [.5, .5], [0, .5]], { axis: 'z', n: 14, m: 'ink' }); k.lathe([[.24, .5], [.2, .9], [0, 1.1]], { axis: 'z', n: 10, m: 'metal' })
    for (const z of [-.9, -2.6]) k.at(0, 0, z, () => k.lathe([[.86, -.1], [.97, -.08], [.97, .08], [.86, .1]], { axis: 'z', m: z > -1 ? 'trim' : 'frame', n: 16 }))
    k.at(0, 0, -4.8, () => nozzle(k, .8, { rim: 'trim', len: 1.2 }), [0, PI, 0])
  }))
  // the tail: a shield with a gold cap, and a bar through it
  go(rig, 'back', root, k => {
    fin(k, [[-2.5, 1.2], [-3.9, 3.7], [-4.6, 4.2], [-5.9, 4.1], [-6.4, 3.5], [-5.9, 1.6], [-5.4, .2]], .4, { b: .09 })
    fin(k, [[-3.86, 3.55], [-4.58, 4.24], [-5.94, 4.16], [-6.42, 3.58]], .5, { m: 'trim' })
    k.mirror(() => {
      k.at(.21, 2.75, -5, () => k.at(0, 0, 0, () => k.plate(star(.6), .07, { m: 'trim', b: .03 }), [0, 0, -PI / 2]))
      const s = [[.1, 1.35, -4.3, -5.55, .36], [2.9, 1.5, -4.9, -5.75, .26]]; wing(k, s); wing(k, [[.4, 1.36, -5.64, -6.3, .22], [2.75, 1.5, -5.84, -6.4, .16]], { m: 'panel' })
    })
  })
  rig.sockets = {
    main: chin(rig, u, up, -1.05, .45, .7), secondary: { node: root, at: [-1.75, -.75, 3.1], scale: .45 }, coax: { node: root, at: [1.3, -1.15, 3.9], scale: .36 }, roof: { node: root, at: [0, 2.3, -.6], scale: .56 },
    front: { node: root, at: [0, -1.1, 5.7], scale: .5 }, rear: { node: root, at: [0, .2, -5.5], scale: .5 }, sides: { node: root, at: [3.15, -.85, .3], scale: .7 }, inside: { node: root, at: [0, 1.95, -2.2], scale: .6 },
  }
  return { tur }
}

bodies['allied fixed-wing'] = (rig, u) => {
  const root = afloat(rig, 6, .24), { tur, up } = hanging(rig, root, [0, -.95, 2.4])
  const secs = [
    sec(-4.6, [.7, .7], [1.35, .3, .05], [.7, -.35]), sec(-2.4, [.9, 1.05], [1.75, .35, 0], [.9, -.7]), sec(.6, [.95, 1.2], [1.7, .3, -.1], [.9, -.95]), sec(2.8, [.75, .95], [1.25, .15, -.2], [.65, -.9]),
    sec(4.6, [.56, .55], [.98, 0, -.3], [.5, -.75]), sec(5.8, [.36, .2], [.66, -.2, -.42], [.32, -.7])]
  rig.add('body', root, k => {
    hull(k, secs)
    hull(k, [sec(5.7, [.42, .27], [.76, -.18, -.44], [.4, -.76]), sec(6.6, [.27, 0], [.44, -.34, -.54], [.22, -.92]), sec(7.3, [.05, -.66], [.08, -.8, -.94], [.05, -1.2])], { m: 'trim' })
    k.mirror(() => k.at(.63, -.08, 6.1, () => k.box(.1, .09, .46, { m: 'ink', b: 0 }), [0, -.3, 0]))
    hull(k, [sec(-2, [.8, -.4], [1, -.75, -.95], [.6, -1.15]), sec(3.4, [.55, -.5], [.75, -.75, -.95], [.45, -1.1]), sec(5, [.34, -.5], [.44, -.65, -.75], [.26, -.9])], { m: 'frame' })
    // brows and eyes
    k.mirror(() => {
      k.at(.86, .36, 4.35, () => k.plate([[-.3, 1.35], [.1, .75], [.46, -.3], [.6, -1.7], [.1, -1.15], [-.28, -.5]], .2, { m: 'frame' }), [.2, .08, -.5])
      k.at(.86, .08, 4.75, () => { k.lathe([[.44, -.2], [.44, .1], [.34, .15]], { axis: 'x', m: 'frame', n: 14 }); k.lathe([[.35, .08], [.2, .2], [0, .24]], { axis: 'x', m: 'trim', n: 14, soft: true }); k.at(.17, .02, .06, () => k.lathe([[.12, 0], [.1, .09], [0, .1]], { axis: 'x', m: 'ink', n: 8 })) }, [0, -.3, .3])
    })
    canopy(k, [[4.75, .26, .1, .5], [3.8, .55, .55, .64], [2.4, .66, .78, .9], [1, .56, .5, 1.1], [.3, .34, .16, 1.2]], [2.7, 1])
    // feathers of the back, in threes
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.24 + i * .42, 1.22 - i * .1, .5 - i * .55, () => k.plate(feather(.4, 2.6 - i * .35, -1), .14, { m: i === 1 ? 'frame' : i ? 'panel' : 'main' }), [.05, PI, 0], 1) })
    // the mouths of the engines
    k.mirror(() => k.at(1.62, .2, 1.9, () => {
      hull(k, [sec(-2.6, [.3, .5], [.5, .3, -.1], [.3, -.3]), sec(.2, [.42, .56], [.62, .36, -.3], [.4, -.6]), sec(.7, [.42, .56], [.62, .36, -.3], [.4, -.6])])
      hull(k, [sec(.62, [.44, .6], [.67, .38, -.32], [.42, -.64]), sec(.9, [.44, .6], [.67, .38, -.32], [.42, -.64])], { m: 'trim' })
      hull(k, [sec(.6, [.34, .48], [.55, .3, -.26], [.32, -.52]), sec(.93, [.34, .48], [.55, .3, -.26], [.32, -.52])], { m: 'ink' })
    }))
  })
  // wings bent like those of a bird that dives: the wrist forward, the long feathers swept back
  const st = [[1.4, .2, 1.7, -2, .7], [3.2, .55, 2.35, -.7, .6], [4.7, .5, 1.3, -.5, .42]]
  pair(rig, root, k => {
    wing(k, st)
    for (let i = 0; i < 5; i++) { const t = i / 4; k.at(lerp(4.75, 3.05, t), .46 - i * .055, lerp(1.05, -.45, t), () => { const l = lerp(4.1, 3.3, t); k.plate(feather(1.08, l, -1), .2, { m: i % 2 ? 'frame' : 'main', b: .06 }); if (!i) k.at(.2, .18, .5, () => k.plate(feather(.3, l - 1.5, -1), .05, { m: 'trim', b: 0 })) }, [.045, lerp(PI * .775, PI * .95, t), 0]) }
    // shorter ones near the hull work as flaps
    for (let i = 0; i < 2; i++) k.at(2.35 - i * .8, .22 - i * .05, -1.0 - i * .4, () => k.plate(feather(.82, 2.3 - i * .1, -1), .22, { m: i ? 'main' : 'trim' }), [.06, PI * .985, 0])
    onWing(k, st, .55, .34, () => k.plate([[-1, .3], [.9, .62], [1.2, -.1], [.7, -.5], [-.9, -.75]], .1, { m: 'panel' }))
    k.at(2.75, -.1, .6, () => k.loft([{ y: -.6, p: rect(.36, 1.2, .1) }, { y: .35, p: rect(.5, 2, .1) }], { m: 'frame' }))
  })
  // the engines and the tail that spreads like a fan
  go(rig, 'back', root, k => {
    k.mirror(() => {
      k.at(.72, .15, -4.4, () => { k.loft([{ y: 0, p: rect(1.2, .95, .2) }, { y: .8, p: rect(1.05, .75, .16) }], { m: 'frame' }); k.at(0, .7, 0, () => { k.plate(rect(1.16, .86, .18), .2, { m: 'metal' }); k.at(0, .19, 0, () => k.plate(rect(.84, .54, .12), .04, { m: 'glow', b: 0 })) }) }, [-PI / 2, 0, 0])
      for (let i = 1; i < 3; i++) k.at(.1 + i * .3, .72 - i * .07, -3.4, () => k.plate(feather(.8, 3.5 - i * .35, -1), .16, { m: i % 2 ? 'frame' : 'main' }), [-.05, PI - i * .24, 0])
      k.at(1.25, .5, -2.6, () => { fin(k, [[.9, -.1], [-.6, 1.5], [-1.9, 2.3], [-1.8, 1.2], [-1.4, -.1]], .24); k.at(0, 0, 0, () => fin(k, [[-.55, 1.46], [-1.94, 2.36], [-1.88, 1.7]], .3, { m: 'trim' })) }, [0, 0, -.5])
    })
    k.at(0, .78, -3.4, () => k.plate(both([[0, 3.6], [.42, 2.9], [.42, 0]]), .18, { m: 'main' }), [-.05, PI, 0])
  })
  rig.sockets = {
    main: chin(rig, u, up, -1.05, .4, .64), secondary: { node: root, at: [-1.15, -.8, 3], scale: .42 }, coax: { node: root, at: [.95, -.85, 3.6], scale: .36 }, roof: { node: root, at: [0, 1.2, -.9], scale: .56 },
    front: { node: root, at: [0, -.6, 5.6], scale: .5 }, rear: { node: root, at: [0, -.5, -4.4], scale: .5 }, sides: { node: root, at: [2.92, -.6, .6], scale: .66 }, inside: { node: root, at: [0, 1.05, -2.3], scale: .56 },
  }
  return { tur }
}

bodies['empire fixed-wing'] = (rig, u) => {
  const root = afloat(rig, 6, .3, .8), { tur, up } = hanging(rig, root, [0, -.85, 1.7])
  const secs = [
    sec(-5.2, [.3, .75], [.6, .45, .2], [.3, 0]), sec(-3.4, [.5, .85], [1, .35, .1], [.5, -.35]), sec(-1.2, [.45, .8], [.8, .25, 0], [.4, -.6]), sec(1.4, [.6, .95], [1.25, .15, -.1], [.55, -.85]),
    sec(3.6, [.42, .6], [.8, 0, -.2], [.38, -.65]), sec(6.2, [.14, .02], [.3, -.16, -.26], [.12, -.42]), sec(7.4, [.03, .02], [.05, -.02, -.06], [.03, -.1])]
  rig.add('body', root, k => {
    hull(k, secs, { m: 'frame' })
    const flat = (l, d, y) => fatter(l, d).map(r => r.map(([a, b, c]) => [a, Math.max(b, y), c]))
    skin(k, flat([sec(.7, [.56, .92], [1.12, .16, -.08], [.8, -.2]), sec(1.5, [.6, .95], [1.26, .15, -.1], [.9, -.22]), sec(3.6, [.42, .6], [.8, 0, -.2], [.6, -.26]), sec(6, [.16, .06], [.34, -.14, -.24], [.24, -.28])], .1, -.36), { hi: [0, 8] })
    canopy(k, [[4.3, .2, .1, .4], [3.4, .46, .46, .56], [2.2, .54, .62, .82], [1.2, .34, .2, 1]], [2.7])
    fin(k, [[.9, .9], [-.6, 1.35], [-2.6, 1.5], [-4, 1.15], [-4, .6], [.6, .7]], .22, { m: 'frame' })
    // two leaves on each side of the back, one over the other
    k.mirror(() => { for (let i = 0; i < 2; i++) k.at(.62 + i * .08, .8 + i * .03, .35 - i * 1.6, () => k.plate(petal(.95, 2.1, .3), .1, { b: .04 }), [.04, PI - .06, -.62]) })
    // small wings near the nose
    k.mirror(() => { const p = [[.55, -.05, 4.7], [1.9, .35, 3.7], [1.95, .38, 3.1], [1.5, .22, 3.35], [.7, -.02, 3.4]]; sheet(k, p, .14, { m: 'frame' }); sheet(k, within(p, .16, .06), .1, { m: 'trim', b: .03 }) })
  })
  // wings of folded paper: up, down, and up again at the tip. Cream sheets in purple frames
  pair(rig, root, k => {
    const R = [[.7, .35, 1.7], [.7, .3, -2.4]], A = [[2.7, 1.25, .75], [2.6, 1.15, -2.7]], B = [[5.1, .35, -.75], [4.9, .3, -3.1]], T = [[7.1, 1.35, -2.7], [6.8, 1.2, -4.1]]
    const notch = (p, q, d) => { const c = p.map((x, i) => (x + q[i]) / 2); c[2] += d; return c }
    for (const [[a, b], [c, d], n] of [[R, A, .55], [A, B, .6], [B, T, .55]]) { const p = [a, c, d, notch(b, d, n), b]; sheet(k, p, .2, { m: 'frame' }); sheet(k, within(p, .36, .08), .14, { b: .04 }) }
    k.at(4.0, .74, -1.95, () => flower(k, .5, .07), [0, 0, -.37])
    k.at(2.55, .5, -.6, () => k.loft([{ y: -.9, p: hexagon(.38) }, { y: .5, p: hexagon(.55) }], { m: 'frame' }))
  })
  // a red flower opens around the fire at the back
  go(rig, 'back', root, k => {
    k.at(0, .38, -5.1, () => {
      k.lathe([[.62, -.1], [.8, .15], [.72, .5]], { axis: 'z', n: 10, m: 'frame' })
      k.lathe([[.7, .5], [.3, .5], [0, .75]], { axis: 'z', n: 10, m: 'glow' })
      for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => k.at(0, .6, .1, () => k.plate(petal(1.05, 1.7, .3), .12, { m: 'trim', b: .04 }), [-.42, 0, 0]), [0, 0, i / 5 * PI * 2])
    }, [0, PI, 0])
    k.mirror(() => k.at(.5, .6, -3.1, () => k.at(0, 0, 0, () => framed(k, 1.15, 3.5, .13, .25), [-.62, PI * .84, .5])))
  })
  rig.sockets = {
    main: chin(rig, u, up, -.85, .4, .6), secondary: { node: root, at: [-.95, -.7, 2.5], scale: .42 }, coax: { node: root, at: [.8, -.7, 2.9], scale: .36 }, roof: { node: root, at: [0, 1.2, -1.2], scale: .5 },
    front: { node: root, at: [0, -.4, 5.2], scale: .45 }, rear: { node: root, at: [0, -.2, -4], scale: .5 }, sides: { node: root, at: [2.75, -.3, -.6], scale: .64 }, inside: { node: root, at: [0, .95, -2.6], scale: .5 },
  }
  return { tur }
}

// ================================================================ discs
/** A piece of a ring from angle a to b, as an outline. */
const arc = (r0, r1, a, b, n = 4) => [...Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n)).map(t => [Math.sin(t) * r1, Math.cos(t) * r1]), ...Array.from({ length: n + 1 }, (_, i) => lerp(b, a, i / n)).map(t => [Math.sin(t) * r0, Math.cos(t) * r0])]
/** The ring that keeps a disc in the air: lit, between two dark hoops. */
const liftRing = (k, r, w, y, n = 24) => {
  k.lathe([[r - w, y], [r - w * .7, y - .3], [r + w * .7, y - .3], [r + w, y]], { n, m: 'glow' })
  for (const q of [r - w, r + w]) k.lathe([[q - .14, y + .1], [q - .14, y - .3], [q + .14, y - .3], [q + .14, y + .1]], { n, m: 'frame' })
}

bodies['soviet disc'] = (rig, u) => {
  const root = afloat(rig, 5.5, .24, .9)
  rig.add('body', root, k => {
    k.lathe([[0, -1], [1.5, -1.05], [2.9, -.7], [3.9, -.15], [3.9, .3]], { n: 24, m: 'frame' })
    k.lathe([[3.8, .3], [3.72, .52], [3.55, .62], [2.5, .98], [2.3, 1], [0, 1]], { n: 24, hi: [1] })
    k.lathe([[2.36, .92], [2.36, 1.1], [2.22, 1.18], [2, 1.18]], { n: 24, m: 'trim', hi: [1] })
    // on the deck: drums and stacks in pairs, a grille, bolts in fours
    k.mirror(() => {
      k.at(1.45, 1.05, -2.45, () => { k.lathe([[0, -.95], [.36, -.95], [.44, -.86], [.44, .86], [.36, .95], [0, .95]], { axis: 'x', n: 14, m: 'panel', hi: [1, 3] }); for (const x of [-.45, .45]) k.lathe([[.43, x - .08], [.52, x - .08], [.52, x + .08], [.43, x + .08]], { axis: 'x', n: 14, m: 'trim' }) }, [0, .5, 0])
      k.at(2.75, .72, -1.3, () => { k.lathe([[.34, -.2], [.34, .5], [.44, .58], [.44, .95], [.3, .95]], { n: 12, m: 'metal', hi: [2] }); k.lathe([[.31, .95], [.31, .7], [0, .7]], { n: 12, m: 'ink' }) }, [-.2, 0, -.35])
      k.at(2.95, .8, .9, () => { k.box(1, .3, 1.2, { m: 'frame', foot: true, b: .08 }); k.bolts([[.3, .3, .4], [-.3, .3, .4], [.3, .3, -.4], [-.3, .3, -.4]], .09, { m: 'trim' }) }, [0, 1.27, -.32])
    })
    k.at(0, .86, -2.85, () => k.grille(1.1, .8, 4), [-.33, 0, 0])
    k.around(12, i => { if (i % 3 === 1) k.at(0, .74, 3.15, () => k.bolts([[-.42, 0, 0], [-.14, 0, 0], [.14, 0, 0], [.42, 0, 0]], .09, { m: 'trim' }), [.33, 0, 0]) }, PI / 12)
  })
  // the rim: ten slabs, a pair of gold clamps on every second joint. It turns slowly
  go(rig, 'down', spinner(rig, root, [0, 0, 0], .22), k => {
    const n = 10, w = PI * 2 / n
    k.around(n, i => {
      const p = arc(3.72, i % 2 ? 4.62 : 4.5, -w / 2 + .02, w / 2 - .02), q = arc(3.72, 4.2, -w / 2 + .02, w / 2 - .02)
      k.loft([{ y: -.38, p: q }, { y: -.16, p }, { y: .34, p }, { y: .46, p: arc(3.8, i % 2 ? 4.5 : 4.38, -w / 2 + .05, w / 2 - .05), hi: true }], { m: i % 2 ? 'main' : 'panel' })
      if (i % 2) for (const a of [-.24, .24]) k.at(0, .06, 0, () => k.at(0, 0, 4.2, () => k.box(.2, .98, 1.08, { m: 'trim', b: .06 })), [0, a, 0])
    })
  })
  go(rig, 'down', root, k => {
    liftRing(k, 2.05, .42, -1)
    // three legs with a round foot and three toes
    k.around(3, () => k.at(0, -.55, 3.1, () => {
      k.at(0, -.35, .2, () => k.box(.66, 1, .7, { m: 'panel', b: .1 }), [-.4, 0, 0]); k.at(0, -.95, .5, () => k.lathe([[.2, -.3], [.2, .5]], { n: 10, m: 'metal' }), [-.25, 0, 0])
      k.at(0, -1.3, .6, () => { k.lathe([[.3, -.12], [.42, 0], [.3, .24], [0, .3]], { n: 12, m: 'trim' }); for (const a of [-.75, 0, .75]) k.at(0, 0, .2, () => k.loft([{ y: -.34, p: [[-.08, .5], [.08, .5], [.1, .36], [-.1, .36]] }, { y: -.05, p: [[-.15, .62], [.15, .62], [.18, .1], [-.18, .1]] }, { y: .16, p: [[-.12, .4], [.12, .4], [.16, 0], [-.16, 0]] }], { m: 'frame' }), [0, a, 0]) })
    }))
  })
  const tur = rig.node(root, [0, 1.1, 0])
  rig.add('turret', tur, k => {
    k.lathe([[2, 0], [2.06, .3], [1.96, .8], [1.62, 1.35], [1.1, 1.72], [1, 1.76], [0, 1.76]], { n: 20, soft: false, hi: [4] })
    k.around(9, i => { if (i) k.at(0, .62, 1.94, () => { k.lathe([[.31, -.1], [.31, .12], [.21, .16]], { axis: 'z', n: 10, m: 'trim', hi: [1] }); k.lathe([[.22, .1], [0, .13]], { axis: 'z', n: 10, m: 'glow' }) }, [-.2, 0, 0]) })
    k.at(0, 1.74, 0, () => { k.lathe([[.86, 0], [.86, .16], [.76, .22], [0, .22]], { n: 16, m: 'panel', hi: [1] }); k.at(0, .22, 0, () => { k.plate(star(.66), .1, { m: 'trim', b: .03 }) }) })
    k.at(0, .75, 1.6, () => k.box(1.7, 1.3, .8, { m: 'panel', b: .16 }))
    k.at(-1.15, 1.3, -.9, () => { k.lathe([[.2, -.1], [.2, .2], [.1, .34], [.1, .5], [0, .5]], { n: 8, m: 'frame' }); k.tube([[0, .4, 0], [-.1, 1.4, -.2], [-.3, 2.5, -.6]], .05, { m: 'ink', step: 2, n: 5 }); k.at(-.3, 2.5, -.6, () => k.lathe([[0, -.14], [.14, 0], [0, .14]], { n: 8, m: 'trim', soft: true })) })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .75, 1.75], scale: .66 }, secondary: { node: tur, at: [1.75, .95, .2], scale: .42 }, coax: { node: tur, at: [-1.05, .7, 1.75], scale: .36 }, roof: { node: tur, at: [0, 2, 0], scale: .56 },
    front: { node: root, at: [0, 0, 4.4], scale: .6 }, rear: { node: root, at: [0, .2, -4.4], scale: .6 }, sides: { node: root, at: [4.45, .1, 0], scale: .62 }, inside: { node: root, at: [0, 1, -2.7], scale: .56 },
  }
  return { tur }
}

bodies['allied disc'] = (rig, u) => {
  const root = afloat(rig, 5.4, .26)
  rig.add('body', root, k => {
    // a wide ring with twelve stars
    k.lathe([[3.3, -.3], [3.5, -.5], [4.2, -.42], [4.55, -.05], [4.55, .1], [4.4, .3], [3.75, .56], [3.5, .56], [3.34, .4], [3.3, -.3]], { n: 40, hi: [4] })
    k.lathe([[4.12, .36], [4.1, .46], [3.72, .62], [3.66, .5]], { n: 40, m: 'panel' })
    k.lathe([[3.58, .5], [3.54, .68], [3.36, .68], [3.3, .4]], { n: 40, m: 'trim' })
    k.one(() => k.around(12, () => k.at(0, .53, 3.92, () => k.plate(star(.31), .08, { m: 'trim', b: 0 }), [.36, 0, 0])))
    // the middle: a flat turned hub on a dark well, and three swept arms
    k.lathe([[0, -.62], [2.2, -.62], [3.36, -.34]], { n: 32, m: 'frame' }); k.lathe([[3.36, -.2], [0, -.2]], { n: 32, m: 'ink' })
    k.lathe([[1.9, -.3], [2, .1], [2, .5], [1.86, .66], [0, .7]], { n: 28, hi: [2] })
    for (let i = 0; i < 3; i++) k.at(0, .2, 0, () => k.at(0, 0, 0, () => wing(k, [[1.7, .1, .62, -.62, .5], [2.7, .12, .2, -.8, .42], [3.6, .1, -.35, -1.1, .42]], { m: 'frame' })), [0, PI / 2 + i / 3 * PI * 2, 0])
    // the tail: three feathers on each side
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.5 + i * .82, .2 - i * .1, -Math.sqrt(4.4 ** 2 - (.5 + i * .82) ** 2) + .35, () => k.plate(feather(.86, 2.3 - i * .42, 1), .22, { m: i === 1 ? 'frame' : i ? 'trim' : 'main' }), [-.1, PI - .1 - i * .1, 0]) })
    // panel cuts in the front of the ring
    k.mirror(() => k.one(() => { for (let i = 0; i < 3; i++) k.at(0, -.02, 0, () => k.at(0, 0, 4.5, () => k.box(.1, .3, .16, { m: 'ink', b: 0 }), [0, 0, .5]), [0, .5 + i * .07, 0]) }))
  })
  // the fan inside the ring
  go(rig, 'up', spinner(rig, root, [0, .06, 0], 2.4), k => k.one(() => k.around(15, () => k.at(0, 0, 1.95, () => k.plate([[-.17, 0], [.17, 0], [.42, 1.3], [-.1, 1.3]], .09, { m: 'metal', b: .02 }), [0, 0, .3]))))
  go(rig, 'down', root, k => {
    liftRing(k, 2.5, .36, -.5, 32)
    // three talons: a yellow leg, three hooked toes and a spur
    k.around(3, () => k.at(0, -.4, 3.3, () => {
      k.at(0, -.2, -.1, () => k.box(.62, .7, .8, { m: 'frame', b: .1 }), [-.4, 0, 0])
      fin(k, [[-.35, .1], [.3, .1], [.62, -.95], [.18, -1]], .3, { m: 'main' })
      const toe = [[-.1, .1], [.4, .16], [.78, -.12], [.86, -.72], [.6, -.34], [.3, -.16], [-.1, -.2]]
      for (const a of [-.6, 0, .6]) k.at(0, -1, .38, () => fin(k, toe, .22, { m: 'trim', b: .05 }), [0, a, 0]); k.at(0, -1, .4, () => fin(k, toe.map(([z, y]) => [z * .7, y * .8]), .2, { m: 'trim', b: .05 }), [0, PI, 0])
    }), PI / 3)
  })
  const tur = rig.node(root, [0, .7, 0])
  rig.add('turret', tur, k => {
    k.lathe([[1.62, -.05], [1.66, .1], [1.5, .2]], { n: 28, m: 'trim' })
    const p = both([[.62, 2], [1.2, 1.2], [1.55, .1], [1.4, -.9], [.95, -1.7], [.5, -1.35]])
    k.loft([{ y: .12, p: scaled(p, .94) }, { y: .55, p }, { y: .98, p: scaled(p, .74, .8, 0, -.12) }, { y: 1.08, p: scaled(p, .67, .73, 0, -.13), hi: true }])
    k.at(0, .98, -.2, () => { k.lathe([[.86, 0], [.86, .18], [.76, .24]], { n: 18, m: 'frame', hi: [1] }); k.lathe([[.78, .2], [.7, .5], [.44, .74], [0, .84]], { n: 18, m: 'glass', soft: true }) })
    // brows over the eyes, and three feathers that sweep back from each cheek
    k.mirror(() => {
      k.at(.98, .92, 1.0, () => k.plate([[-.36, .72], [.02, .5], [.42, -.4], [.52, -1.5], [.12, -1], [-.26, -.3]], .18, { m: 'frame' }), [.24, .1, -.42])
      k.at(.98, .56, 1.42, () => { k.lathe([[.36, -.2], [.36, .1], [.28, .14]], { axis: 'z', m: 'frame', n: 14 }); k.lathe([[.29, .08], [.16, .18], [0, .21]], { axis: 'z', m: 'trim', n: 14, soft: true }); k.at(0, 0, .17, () => k.lathe([[.1, 0], [.08, .08], [0, .09]], { axis: 'z', m: 'ink', n: 8 })) }, [0, .62, 0])
      for (let i = 0; i < 3; i++) k.at(1.3 - i * .3, .5 + i * .16, -.7 - i * .1, () => k.plate(feather(.4, 1.9 - i * .15, 1), .15, { m: i === 1 ? 'frame' : i ? 'trim' : 'main' }), [-.1, PI - .2, 0])
    })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .62, 1.35], scale: .62 }, secondary: { node: tur, at: [1.45, .75, -.2], scale: .4 }, coax: { node: tur, at: [-.95, .5, 1.35], scale: .34 }, roof: { node: tur, at: [0, 1.05, -1.05], scale: .46 },
    front: { node: root, at: [0, 0, 4.45], scale: .56 }, rear: { node: root, at: [0, .1, -4.3], scale: .56 }, sides: { node: root, at: [4.45, 0, 0], scale: .6 }, inside: { node: root, at: [0, .7, -2.5], scale: .5 },
  }
  return { tur }
}

/** A large petal that bends up towards its tip, with a fold along the middle. grow: this much larger all round. */
function dish(k, w, l, h, { grow = 0, up = .7, m = 'main', y: base = 0 } = {}) {
  const cut = [[.16, .2, 0], [.36, .4, 0], [.58, .5, 0], [.8, .46, 0], [.93, .34, -.11], [1, .2, -.17]]
  skin(k, cut.map(([t, a, back]) => { const z = t * l + (t > .9 ? grow : t < .3 ? -grow : 0), x = a * w + grow, y = base + up * t * t * t, f = .16 * a, c = z + back * l * (1 - grow * .2); return [[-x, y + f, z], [0, y, c], [x, y + f, z], [x, y + f - h, z], [0, y - h, c], [-x, y + f - h, z]] }), { m, hi: [2, 5] })
}
bodies['empire disc'] = (rig, u) => {
  const root = afloat(rig, 5.4, .32, .8)
  rig.add('body', root, k => {
    k.loft([{ y: -.95, p: oval(1.6, 1.6, 10) }, { y: -.5, p: oval(2.6, 2.6, 10) }, { y: .05, p: oval(2.3, 2.3, 10) }, { y: .5, p: oval(1.9, 1.9, 10) }], { m: 'frame' })
    k.at(0, .5, 0, () => k.plate(oval(1.95, 1.95, 10), .2, { m: 'frame' }))
  })
  // two layers of petals: five of cream in purple frames, and five dark ones in the gaps below. They turn slowly
  go(rig, 'down', spinner(rig, root, [0, 0, 0], .16), k => {
    k.around(5, () => { dish(k, 3.4, 4.6, .2, { m: 'frame', grow: .08, y: .1 }); dish(k, 3.4, 4.5, .1, { grow: -.12, y: .2, up: .68 }); k.at(0, .27, 1.8, () => k.plate(both([[0, 1.7], [.17, 1.1], [.05, 0]]), .07, { m: 'trim', b: 0 }), [-.13, 0, 0]) })
    k.around(5, () => dish(k, 2.6, 3.9, .18, { m: 'panel', y: -.25, up: .2 }), PI / 5)
  })
  go(rig, 'down', root, k => {
    liftRing(k, 1.75, .36, -.92, 20)
    // five thin claws, bent like the leaves under a flower
    k.around(5, () => k.at(0, -.6, 2.1, () => fin(k, [[-.3, .2], [.5, .15], [1.15, -.35], [1.2, -1], [.8, -1.75], [.84, -1], [.6, -.6], [-.1, -.3]], .3, { m: 'frame' })), PI / 5)
  })
  const tur = rig.node(root, [0, .7, 0])
  rig.add('turret', tur, k => {
    // a small tower with two roofs, their corners bent up
    const six = r => hexagon(r, PI / 6) 
    // a roof of six folds: the corners rise, the sides sag
    const ring = (y, r, rise) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * PI * 2, c = i % 2; return [Math.sin(a) * r * (c ? 1.1 : .9), y + (c ? rise : 0), Math.cos(a) * r * (c ? 1.1 : .9)] })
    const roof = (y, r, m, h) => { skin(k, [ring(y, r * .96, .3), ring(y + .16, r, .34), ring(y + .2, r * .93, .3), ring(y + h, r * .5, 0)], { m, hi: i => i === 1, by: [0, 1, 0] }) }
    k.loft([{ y: 0, p: six(1.5) }, { y: .9, p: six(1.35) }], { m: 'frame' })
    k.around(6, i => { if (i) k.at(0, .46, 1.22, () => k.box(.86, .56, .16, { b: .05 }), [-.12, 0, 0]) })
    roof(.8, 1.95, 'main', .7); k.loft([{ y: 1.4, p: six(.9) }, { y: 1.9, p: six(.8) }], { m: 'frame' }); roof(1.72, 1.3, 'trim', .66)
    k.lathe([[.34, 2.3], [.34, 2.46], [.18, 2.56], [.3, 2.8], [.14, 3.05], [0, 3.6]], { n: 10, m: 'frame' })
  })
  rig.sockets = {
    main: { node: tur, at: [0, .45, 1.2], scale: .62 }, secondary: { node: tur, at: [1.3, .45, .4], scale: .4 }, coax: { node: tur, at: [-.85, .35, 1.2], scale: .34 }, roof: { node: tur, at: [0, 2.2, 0], scale: .5 },
    front: { node: root, at: [0, .1, 3.9], scale: .56 }, rear: { node: root, at: [0, .1, -3.7], scale: .56 }, sides: { node: root, at: [3.9, .1, 0], scale: .6 }, inside: { node: root, at: [0, .7, -2.1], scale: .5 },
  }
  return { tur }
}

// ================================================================ micro bots
/** A cap on a ball of radius r that looks along +Z: a radians wide. */
const cap = (k, r, a, m, n = 16) => k.lathe(Array.from({ length: 5 }, (_, i) => { const t = a * (1 - i / 4); return [Math.sin(t) * r, Math.cos(t) * r] }), { axis: 'z', n, m, soft: true })
/** A lid over a ball of radius r: from angle a (0 is up) to b (90 degrees is straight ahead), th thick. */
const lid = (k, r, a, b, th, o = {}) => {
  const ring = Array.from({ length: 9 }, (_, i) => { const u = lerp(-1.42, 1.42, i / 8), at = (q, t) => { const c = Math.cos(u) * q; return [Math.sin(u) * q, Math.cos(t) * c, Math.sin(t) * c] }; return [...[0, .33, .66, 1].map(t => at(r + th, lerp(a, b, t))), ...[1, 0].map(t => at(r, lerp(a, b, t)))] })
  skin(k, ring, { soft: false, ...o })
}
/** One big eye that looks around and blinks. lids(k) makes the lid that shuts, brow(k) what stands still above it. */
function eye(rig, node, at, r, { iris = 'trim', ball = 'accent', rot, lids, brow, seed = 0, shut = .75 } = {}) {
  const base = rig.node(node, at, rot), look = rig.node(base)
  rig.add('turret', look, k => {
    k.lathe(Array.from({ length: 9 }, (_, i) => { const t = PI * (1 - i / 8); return [Math.max(0, Math.sin(t) * r), Math.cos(t) * r] }), { axis: 'z', n: 18, m: ball, soft: true })
    cap(k, r * 1.02, .74, 'ink'); cap(k, r * 1.04, .64, iris); cap(k, r * 1.06, .33, 'ink')
    k.at(0, 0, 0, () => cap(k, r * 1.075, .15, 'accent', 10), [-.36, -.32, 0])
  })
  const flap = rig.node(base); rig.add('body', flap, k => { k.piece = 200; lids(k) })
  if (brow) rig.add('body', base, k => { k.piece = 210; brow(k) })
  rig.tick.push(o => {
    const t = o.t ?? 0, i = Math.floor(t / 2.3), f = Math.min(1, (t / 2.3 - i) * 7), spot = n => [Math.sin(n * 12.9 - 8.19) * .32, Math.sin(n * 7.3 - 2.59) * .13]
    // standing still it keeps its eye on you
    const a = spot(i), b = spot(i + 1), rest = spot(0), go = o.moving ?? 0
    look.rotation.y = lerp(rest[0], lerp(a[0], b[0], f), go); look.rotation.x = lerp(rest[1], lerp(a[1], b[1], f), go)
    const c = ((t + seed) % 3.7 - .4) / .26; flap.rotation.x = c > 0 && c < 1 ? Math.sin(c * PI) * shut * go : 0
  })
  return base
}

// ---------------------------------------------------------------- what a micro bot moves on
/** The joint of a small flyer at height h: it bobs on the way, and is still when it stands still. */
function drift(rig, h, by, speed) {
  const root = rig.node(null, [0, h, 0])
  rig.tick.push(o => { const t = (o.t ?? 0) * speed, go = o.moving ?? 0; root.position.y = h + Math.sin(t) * by * go; root.rotation.z = Math.sin(t * .7) * .03 * go; root.rotation.x = Math.sin(t * .6) * .02 * go })
  return root
}
/** A joint that turns around its own Y with the way it has gone. */
const whirl = (rig, node, at, speed, rot) => { const g = rig.node(rig.node(node, at, rot)); rig.tick.push(o => { g.rotation.y = (o.roll ?? 0) * speed }); return g }
/** Legs of the big walkers, k times as large, for a body whose lowest point lies at y = low above them. Returns the joint that carries the body, in full size. */
function smallLegs(rig, u, k, o, y) {
  const all = rig.group, ticks = rig.tick, stand = rig.node(null, [0, 0, 0], [0, 0, 0], k)
  rig.group = stand; rig.tick = []
  rig.drives[u.base](rig, u, o)
  const mine = rig.tick; rig.group = all; rig.tick = ticks
  // small legs take small steps, and stand still when the bot does
  rig.tick.push(q => { const p = { ...q, roll: (q.roll ?? 0) / k, t: 0 }; for (const f of mine) f(p) })
  return rig.node(stand.children[0], [0, y / k, 0], [0, 0, 0], 1 / k)
}
/** A small pair of tracks: circles [[z, y, r]...] from the front at the bottom over the top to the back, x from the middle, w wide. cover(k): what is inside the loop, on the right side. */
function smallTracks(rig, circles, x, w, cover) {
  const path = loop(circles), n = Math.round(path.length / .44), sets = [], ground = rig.node(null)
  for (const s of SIDES) {
    sets.push(rig.chain('drive', ground, n, k => k.one(() => {
      k.loft([{ y: -.06, p: rect(w, .37) }, { y: .07, p: rect(w, .34) }], { m: 'rubber' })
      k.loft([{ y: .06, p: rect(w * .86, .2) }, { y: .17, p: rect(w * .76, .13) }], { m: 'metal', low: false })
    }), (i, m, shift) => { const [y, z, t] = path.at((i + shift) / m); return [s * x, y, z, PI / 2 - t] }))
    go(rig, s > 0 ? 'right' : 'left', rig.node(null), k => k.at(x * s, 0, 0, () => cover(k), [0, 0, 0], [s, 1, 1]))
  }
  rig.tick.push(o => sets.forEach(c => c.set(-(o.roll ?? 0) / .44)))
}
/** A wheel of a track, seen from both sides. */
const cog = (k, z, y, r, w, m = 'frame', hub = 'trim') => k.at(0, y, z, () => { k.lathe([[0, -w / 2], [r, -w / 2], [r, w / 2], [r * .78, w / 2 + .06], [r * .62, w / 2 - .06], [r * .4, w / 2 - .06], [r * .36, w / 2 + .12], [0, w / 2 + .12]], { axis: 'x', n: 14, m, hi: [2] }); k.at(w / 2 + .1, 0, 0, () => k.lathe([[r * .3, 0], [r * .22, .1], [0, .1]], { axis: 'x', n: 8, m: hub })) })
/** Weapons that point up: they need open sky. */
const TALL = ['flak', 'long', 'rifle', 'mortar', 'rockets', 'missiles', 'prism', 'tesla', 'dish', 'orb', 'drones', 'thrower']

bodies['soviet micro-bot'] = (rig, u) => {
  // an iron ball with a brow like a visor: it is in a bad mood. Two fat wheels, two tracks, a rubber ring, a pair of rotors or legs carry it
  const base = u.base, flies = base === 'rotor', y = { tracks: 2.45, hover: 2.55, rotor: 5.3, 'legs-multi': 2.75, 'legs-biped': 3.5 }[base] ?? 2.15
  const root = flies ? drift(rig, y, .26, 1.5) : base === 'legs-multi' ? smallLegs(rig, u, .42, { l: 5.6 }, y) : base === 'legs-biped' ? smallLegs(rig, u, .42, { half: 1.1, tw: 1 }, y) : base === 'hover' ? drift(rig, y, .1, 2) : rig.node(null, [0, y, 0])
  rig.add('body', root, k => {
    k.lathe([[.5, -1.42], [1.1, -1.05], [1.42, -.5], [1.5, 0], [1.42, .5], [1.12, 1], [.84, 1.24], [.74, 1.3], [0, 1.3]], { n: 20, soft: true })
    k.lathe([[1.47, -.24], [1.6, -.2], [1.6, .06], [1.47, .1]], { n: 22, m: 'trim' })
    // the collar around the eye
    k.at(0, .3, .72, () => k.lathe([[1.02, -.1], [1.16, .3], [1.16, .5], [1.02, .6], [.88, .56]], { axis: 'z', n: 18, m: 'trim', hi: [2] }), [-.12, 0, 0])
    // a hatch for a hat, and two round ears
    k.at(0, 1.2, -.2, () => { k.lathe([[.86, 0], [.92, .1], [.92, .26], [.8, .34], [.5, .46], [0, .5]], { n: 16, m: 'panel', hi: [2] }); k.lathe([[.16, .46], [.16, .62], [0, .66]], { n: 10, m: 'trim' }) }, [-.1, 0, 0])
    k.mirror(() => k.at(1.2, 1.12, .02, () => { k.lathe([[0, -.3], [.4, -.3], [.52, -.14], [.52, .06], [.42, .16], [.34, .16]], { n: 14, axis: 'z', hi: [3] }); k.lathe([[.35, .1], [0, .1]], { n: 14, axis: 'z', m: 'panel' }) }, [-.2, .35, 0]))
    k.mirror(() => k.bolts([[-.42, -.62, 1.12], [-.18, -.68, 1.2]], .08, { dir: 'z', m: 'trim' }))
    // two stacks on the back
    k.mirror(() => k.at(.5, .35, -1.25, () => { k.lathe([[.24, -.4], [.24, .75], [.33, .82], [.33, 1.15], [.22, 1.15]], { n: 12, m: 'metal', hi: [2] }); k.lathe([[.23, 1.15], [.23, .9], [0, .9]], { n: 12, m: 'ink' }) }, [-.32, 0, 0]))
    if (!flies) k.at(-1.0, 1.2, -.65, () => { k.tube([[0, 0, 0], [-.12, .7, -.1], [-.1, 1.15, -.2], [-.5, 1.7, -.3]], .05, { m: 'ink', step: 3, n: 5 }); k.at(-.5, 1.7, -.3, () => k.lathe([[0, -.15], [.15, 0], [0, .15]], { n: 8, m: 'trim', soft: true })) })
    if (base === 'wheels' || base === 'tracks' || !['hover', 'rotor', 'legs-multi', 'legs-biped'].includes(base)) k.at(0, base === 'tracks' ? -.85 : -1, 0, () => k.lathe([[0, -1.4], [.36, -1.4], [.36, 1.4], [0, 1.4]], { axis: 'x', n: 12, m: 'frame' }))
    // the arm of the small wheel behind
    if (y === 2.15) k.at(0, -1.05, -1.3, () => k.box(.4, .36, 1.5, { m: 'frame' }), [-.35, 0, 0])
  })
  eye(rig, root, [0, .34, .72], .9, { rot: [-.1, 0, 0], shut: .8, lids: k => lid(k, .98, -.75, 1.12, .07), brow: k => k.at(0, .52, .88, () => k.box(1.75, .26, .42, { b: .06, m: 'trim' }), [.2, 0, 0]) })
  if (y === 2.15) {
    const rims = []
    for (const d of SIDES) {
      const axle = rig.node(null, [1.78 * d, 1.18, 0]); rims.push([axle, 1.18])
      go(rig, d > 0 ? 'right' : 'left', axle, k => { wheel(k, 1.08, .82, 'main'); k.one(() => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.at(0, Math.cos(a) * 1.06, Math.sin(a) * 1.06, () => k.box(.84, .2, .26, { m: 'rubber', b: .04 }), [a, 0, 0]) } }); for (const s of SIDES) k.at(s * .42, 0, 0, () => k.lathe([[.3, 0], [.3, .16], [.2, .22], [0, .22]], { axis: 'x', n: 6, m: 'trim', hi: [1] }), [0, s > 0 ? 0 : PI, 0]) })
    }
    const back = rig.node(null, [0, .5, -2.05]); rims.push([back, .5]); go(rig, 'back', back, k => wheel(k, .5, .44))
    rig.tick.push(o => { for (const [n, r] of rims) n.rotation.x = (o.roll ?? 0) / r })
  } else if (base === 'tracks') smallTracks(rig, [[1.35, .72, .5], [0, 1.75, .5], [-1.35, .72, .5]], 1.85, .9, k => {
    // a triangle: two wheels on the ground, one that drives above them, and a gold plate that holds all three
    for (const z of [1.35, -1.35]) cog(k, z, .72, .5, .6); cog(k, 0, 1.75, .5, .6, 'metal'); cog(k, 0, .58, .36, .6)
    k.at(.34, 0, 0, () => fin(k, [[1.25, .62], [.2, 1.72], [-.2, 1.72], [-1.25, .62], [-.8, .5], [.8, .5]], .16, { m: 'main' })); k.at(.42, 0, 0, () => k.bolts([[0, 1.3, -.02], [0, .8, .5], [0, .8, -.5]], .12, { dir: 'x', m: 'trim' }))
  })
  else if (base === 'hover') {
    // a fat rubber ring in folds, an iron tray on it, and a fan behind
    go(rig, 'down', root, k => k.at(0, -y, 0, () => {
      const N = 14, ring = (y, r) => ({ y, p: Array.from({ length: N * 3 }, (_, i) => { const a = i / (N * 3) * PI * 2, q = r + (i % 3 ? .07 : -.1); return [Math.sin(a) * q, Math.cos(a) * q * 1.08] }) })
      k.loft([ring(.05, 1.75), ring(.3, 2.12), ring(.72, 2.25), ring(1.02, 2.02)], { m: 'rubber' })
      k.lathe([[2.02, .92], [2.18, 1], [2.18, 1.18], [2.02, 1.26]], { n: 26, m: 'trim' }); k.lathe([[2.04, 1.2], [1.8, 1.5], [1.35, 1.62], [1.2, 1.62]], { n: 24, hi: [1] }); k.lathe([[1.3, 1.5], [1.3, 1.8], [1.1, 1.9]], { n: 20, m: 'panel' })
      k.around(4, () => k.at(0, 1.38, 1.82, () => k.bolts([[-.2, 0, 0], [.2, 0, 0]], .11, { m: 'trim' }), [.5, 0, 0]), PI / 4)
      k.at(0, 2.35, -2.05, () => { k.lathe([[.72, -.3], [.84, -.34], [.92, 0], [.84, .34], [.72, .3], [.72, -.3]], { axis: 'z', n: 18, hi: [1] }); k.lathe([[.88, -.1], [.98, -.06], [.98, .06], [.88, .1]], { axis: 'z', n: 18, m: 'trim' }); k.at(0, -.95, .1, () => k.box(.5, .5, .5, { m: 'frame', b: .1 })); k.box(1.5, .1, .1, { m: 'metal', b: 0 }) })
    }))
    go(rig, 'back', whirl(rig, root, [0, 2.35 - y, -2.05], 3, [PI / 2, 0, 0]), k => { k.lathe([[.18, -.2], [.18, .16], [0, .26]], { n: 8, m: 'trim' }); k.around(4, () => k.at(0, 0, .38, () => k.box(.3, .07, .5, { m: 'metal', b: .02 }), [0, 0, .5])) })
  } else if (flies) {
    // two rotors on one mast, turning against each other, and two short feet
    for (const [h, s] of [[2.25, 1.6], [2.85, -1.6]]) go(rig, 'up', whirl(rig, root, [0, h, -.25], s), k => {
      k.lathe([[.17, -.5], [.17, -.16], [.4, -.14], [.44, .06], [.3, .14], [0, .16]], { m: 'metal', n: 12, hi: [3] }); if (s < 0) k.lathe([[.28, .1], [.2, .3], [0, .34]], { n: 10, m: 'trim' })
      k.around(3, () => { k.at(0, 0, .55, () => k.box(.26, .2, .7, { m: 'frame', b: .05 })); k.at(0, .02, .8, () => { k.plate([[-.16, 0], [.16, 0], [.24, .4], [.24, 1.5], [-.24, 1.5], [-.24, .4]], .12, { m: 'metal', b: .04 }); k.at(0, 0, 1.5, () => k.plate([[-.24, 0], [.24, 0], [.24, .5], [.06, .62], [-.24, .55]], .12, { m: 'trim', b: .04 })) }, [-.02, 0, .16]) }, s > 0 ? .5 : 1.4)
    })
    pair(rig, root, k => { k.at(.9, -1.15, -.1, () => k.box(.34, .8, .4, { m: 'frame', b: .07 }), [0, 0, .4]); k.at(1.15, -1.62, 0, () => { k.lathe([[0, -.95], [.24, -.9], [.3, -.7], [.3, .7], [.24, .9], [0, .95]], { axis: 'z', n: 10, m: 'panel', hi: [2] }); for (const z of [-.45, .45]) k.lathe([[.28, z - .09], [.36, z - .09], [.36, z + .09], [.28, z + .09]], { axis: 'z', n: 10, m: 'trim' }) }) })
  }
  const tall = !flies && TALL.includes(u.main), chinned = flies && hanging(rig, root, [0, -1.25, .5]), tur = chinned ? chinned.tur : rig.node(root, tall ? [0, 1.7, -.2] : base === 'hover' ? [0, -.88, 1.6] : [0, -1.13, base === 'legs-biped' ? 1.2 : 1.05])
  if (tall) rig.add('turret', tur, k => { k.lathe([[.72, -.12], [.76, .06], [.6, .16], [0, .16]], { n: 16, m: 'trim', hi: [1] }); k.mirror(() => k.at(.56, .1, 0, () => fin(k, [[-.4, 0], [.4, 0], [.24, .62], [-.24, .62]], .16))) })
  const aside = tall || flies
  rig.sockets = {
    main: chinned ? chin(rig, u, chinned.up, -.7, .2, .42) : { node: tur, at: tall ? [0, .5, 0] : [0, 0, 0], scale: .42 }, secondary: { node: root, at: [1.45, .8, .5], scale: .32 }, coax: { node: root, at: [.85, -.9, 1.2], scale: .28 }, roof: { node: root, at: aside ? [-.95, 1.35, -.5] : [0, 1.72, -.25], scale: aside ? .34 : .46 },
    front: { node: root, at: base === 'hover' ? [0, -1.5, 2.15] : [0, -1.2, 1.3], scale: .4 }, rear: { node: root, at: [0, -.45, -1.5], scale: .4 }, sides: { node: root, at: [1.46, .47, -.35], scale: .4 }, inside: { node: root, at: [0, 1.6, -.4], scale: .4 },
  }
  return { tur }
}

/** The ring on a head that carries the gun of a bot on the ground. */
function crown(rig, u, root, at) {
  const tur = rig.node(root, at), blue = u.side === 'allied'
  rig.add('turret', tur, k => {
    if (blue) { k.lathe([[.74, -.2], [.78, .04], [.66, .16], [0, .16]], { n: 20, m: 'trim', hi: [1] }); if (u.main) k.mirror(() => k.at(.5, .12, 0, () => fin(k, [[-.75, .3], [-.35, 0], [.35, 0], [.2, .6], [-.25, .66]], .16, { m: 'frame' }))); else k.lathe([[.5, .1], [.4, .36], [0, .46]], { n: 16, m: 'glass', soft: true }) }
    else { k.lathe([[.62, -.3], [.8, .02], [.66, .14], [0, .14]], { n: 6, m: 'frame', hi: [1] }); if (u.main) k.mirror(() => k.at(.52, .1, 0, () => fin(k, [[-.35, 0], [.35, 0], [.44, .42], [.2, .62], [0, .5], [-.2, .62], [-.44, .42]], .14, { m: 'panel' }))); else k.lathe([[.3, .1], [.2, .4], [.3, .6], [.12, .8], [0, 1.2]], { n: 8, m: 'trim' }) }
  })
  return tur
}

bodies['allied micro-bot'] = (rig, u) => {
  // a young bird of prey: round head, tufts swept back. In the air a fan for each wing, on the ground the wings are folded
  const base = u.base, flies = !['wheels', 'tracks', 'hover', 'legs-multi', 'legs-biped'].includes(base), y = { wheels: 2.25, tracks: 2.35, hover: 2.35, 'legs-multi': 2.45, 'legs-biped': 3.35 }[base] ?? 5.4
  const root = flies ? drift(rig, y, .3, 1.7) : base === 'legs-multi' ? smallLegs(rig, u, .4, { l: 5 }, y) : base === 'legs-biped' ? smallLegs(rig, u, .42, { half: 1.1, tw: 1 }, y) : base === 'hover' ? drift(rig, y, .12, 1.8) : rig.node(null, [0, y, 0])
  rig.add('body', root, k => {
    const p = both([[.5, 1.15], [1.05, .75], [1.25, 0], [1.05, -.8], [.5, -1.3]])
    k.loft([{ y: -1, p: scaled(p, .5) }, { y: -.35, p: scaled(p, .92) }, { y: .3, p }, { y: .85, p: scaled(p, .84, .84, 0, -.05) }, { y: 1.15, p: scaled(p, .5, .55, 0, -.1) }, { y: 1.22, p: scaled(p, .42, .47, 0, -.1), hi: true }])
    k.at(0, .2, .55, () => k.lathe([[1.02, -.3], [1.1, .2], [1.02, .42], [.88, .4]], { axis: 'z', n: 24, m: 'frame', hi: [1] }))
    // the beak below the eye
    k.at(0, -.72, 1.25, () => skin(k, [[[-.34, .16, -.2], [0, .3, -.2], [.34, .16, -.2], [0, -.22, -.2]], [[-.2, .02, .3], [0, .16, .34], [.2, .02, .3], [0, -.2, .2]], [[-.02, -.36, .5], [0, -.34, .52], [.02, -.36, .5], [0, -.4, .48]]], { m: 'trim' }))
    // tufts: three feathers on each side
    k.mirror(() => { for (let i = 0; i < 3; i++) k.at(.5 + i * .26, 1.12 - i * .2, .35 - i * .12, () => k.plate(feather(.46, 2.3 - i * .35, 1), .16, { m: i === 1 ? 'frame' : i ? 'trim' : 'main' }), [.36 - i * .05, PI - .26 - i * .1, -.35 - i * .2]) })
    // a short tail
    for (const [x, m] of [[-.42, 'frame'], [.42, 'frame'], [0, 'main']]) k.at(x, .02 + (x ? 0 : .1), -.9, () => k.plate(x ? feather(.5, 1.35, -Math.sign(x)) : both([[0, 1.7], [.28, 1.3], [.28, 0]]), .15, { m }), [-.12, PI - x * .5, 0])
    if (flies) k.mirror(() => k.at(.6, -.8, -.25, () => { k.at(0, -.1, 0, () => k.box(.3, .5, .36, { m: 'frame', b: .06 })); for (const a of [-.4, .4]) k.at(0, -.4, .05, () => fin(k, [[-.12, .12], [.32, .12], [.6, -.12], [.6, -.52], [.4, -.24], [-.12, -.12]], .2, { m: 'trim', b: .04 }), [0, a, 0]) }))
    // folded wings: a shoulder and three feathers
    else k.mirror(() => k.at(1.12, .3, .1, () => { for (let i = 0; i < 3; i++) k.at(.1 + i * .13, .1 - i * .3, -.1, () => fin(k, [[.15, .16], [-1.3 + i * .22, .3], [-1.95 + i * .26, -.12], [0, -.24]], .16, { m: i === 1 ? 'frame' : i ? 'trim' : 'main', b: .05 }), [0, -.12, 0]); k.at(.12, -.08, .12, () => k.lathe([[.46, -.1], [.46, .2], [.36, .3], [0, .3]], { axis: 'x', n: 16, hi: [1] })) }))
  })
  eye(rig, root, [0, .2, .42], .92, { seed: 1.3, iris: 'trim', shut: .9, lids: k => lid(k, 1, -.85, .98, .06), brow: k => { for (const s of SIDES) k.at(s * .4, .7, .7, () => k.box(.92, .3, .5, { m: 'frame', b: .07 }), [.35, s * .35, s * .34]) } })
  const R = .88
  if (flies) {
    pair(rig, root, k => {
      wing(k, [[1, .2, .5, -.5, .4], [1.6, .25, .35, -.45, .32]], { m: 'frame' })
      k.at(2.2, .25, -.05, () => {
        k.lathe([[R - .14, -.3], [R, -.34], [R + .1, -.05], [R + .06, .22], [R - .06, .32], [R - .16, .24], [R - .14, -.3]], { n: 24, hi: [3] }); k.lathe([[R - .12, .28], [R - .1, .38], [R - .2, .36], [R - .22, .2]], { n: 24, m: 'trim' })
        k.at(0, -.2, 0, () => k.box(R * 1.8, .1, .16, { m: 'frame', b: .02 })); k.lathe([[0, -.3], [.2, -.26], [.2, .05]], { n: 10, m: 'frame' })
        for (let i = 0; i < 3; i++) k.at(-.05 + i * .36, .05 - i * .05, -Math.sqrt(.9 - (i * .36 - .05) ** 2) + .1, () => k.plate(feather(.38, 1.05 - i * .14, 1), .14, { m: i === 1 ? 'frame' : i ? 'trim' : 'main' }), [.04, PI - .2, 0])
      })
    })
    for (const d of SIDES) go(rig, 'up', whirl(rig, root, [2.2 * d, .25, -.05], 3 * d), k => { k.lathe([[.24, 0], [.24, .14], [.12, .24], [0, .26]], { n: 10, m: 'trim' }); k.around(3, () => k.at(0, .06, .18, () => k.plate([[-.1, 0], [.1, 0], [.24, .58], [-.14, .58]], .08, { m: 'metal', b: .02 }), [0, 0, .3 * d])) })
  } else if (base === 'wheels') {
    // two rings for wheels: the middle is open, the motor sits inside. A small one follows behind
    const rims = []
    for (const d of SIDES) {
      const n = rig.node(null, [1.72 * d, 1.27, -.1]); rims.push([n, 1.25])
      go(rig, d > 0 ? 'right' : 'left', n, k => {
        k.lathe([[.86, -.3], [1.08, -.32], [1.2, -.2], [1.2, .2], [1.08, .32], [.86, .3], [.86, -.3]], { axis: 'x', n: 26, m: 'rubber' }); k.lathe([[.74, -.22], [.88, -.24], [.88, .24], [.74, .22], [.74, -.22]], { axis: 'x', n: 26, m: 'trim' })
        k.one(() => { for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.at(0, Math.cos(a) * 1.18, Math.sin(a) * 1.18, () => k.box(.5, .12, .22, { m: 'rubber', b: 0 }), [a + .3, 0, 0]) } })
        for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; k.at(0, 0, 0, () => fin(k, [[-.16, .1], [.2, .1], [-.02, .8], [-.3, .8]], .22, { m: 'main' }), [a, 0, 0]) }
        for (const s of SIDES) k.at(0, 0, 0, () => k.lathe([[.34, 0], [.34, .22], [.24, .3], [0, .3]], { axis: 'x', n: 14, m: 'frame', hi: [1] }), [0, s > 0 ? 0 : PI, 0])
      })
    }
    const back = rig.node(null, [0, .46, -2]); rims.push([back, .46]); go(rig, 'back', back, k => wheel(k, .46, .4))
    rig.add('drive', root, k => { k.at(0, -1.05, -.1, () => k.box(2.9, .34, .5, { m: 'frame', b: .08 })); k.mirror(() => k.at(.26, -1.3, -1.35, () => fin(k, [[1.2, .4], [-.5, -.3], [-.8, -.55], [-.5, -.7], [1, .1]], .14))) })
    rig.tick.push(o => { for (const [n, r] of rims) n.rotation.x = (o.roll ?? 0) / r })
  } else if (base === 'tracks') {
    rig.add('drive', root, k => k.at(0, -1.15, 0, () => k.box(2.8, .5, 1.1, { m: 'frame', b: .1 })))
    // low and long, the nose of the belt raised, a swept plate over it that ends in feathers
    smallTracks(rig, [[.95, .54, .36], [1.75, 1.04, .32], [-1.35, 1.04, .32], [-1.35, .54, .36]], 1.72, .8, k => {
      cog(k, 1.75, 1.04, .32, .5); cog(k, -1.35, .7, .46, .5, 'metal'); for (const z of [.95, .2, -.55]) cog(k, z, .54, .34, .5)
      k.at(.3, 0, 0, () => fin(k, [[1.5, 1.06], [1.1, .82], [-.9, .82], [-1.2, 1.06]], .14, { m: 'panel' }))
      k.at(.02, 1.48, 0, () => { k.plate([[-.5, 1.2], [-.1, 1.95], [.5, 1.5], [.5, -.9], [.18, -1.2], [.18, -1.5], [-.14, -1.7], [-.14, -2], [-.5, -2.2]], .16, { b: .05, low: true }); k.at(.28, .15, .2, () => k.box(.12, .08, 1.5, { m: 'trim', b: .02 })) })
    })
  } else if (base === 'hover') {
    // a ring that glows below, with three stars' worth of yellow on its rim and two fins behind
    go(rig, 'down', root, k => k.at(0, -y, 0, () => {
      k.lathe([[1.2, .3], [1.35, .12], [1.95, .12], [2.1, .3]], { n: 30, m: 'glow' })
      k.lathe([[1.1, .5], [1.2, .28], [1.32, .28]], { n: 30, m: 'frame' }); k.lathe([[2, .28], [2.28, .42], [2.38, .7], [2.2, .95], [1.7, 1.12], [1.5, 1.12], [1.2, .9], [1.1, .5]], { n: 30, hi: [3] })
      k.lathe([[1.74, 1.04], [1.72, 1.2], [1.5, 1.22], [1.48, 1.05]], { n: 30, m: 'trim' }); k.lathe([[1.2, .9], [.7, 1.4]], { n: 20, m: 'frame' })
      k.one(() => k.mirror(() => { for (let i = 0; i < 3; i++) k.at(0, .72, 0, () => k.at(0, 0, 2.33, () => k.box(.14, .4, .12, { m: 'ink', b: 0 }), [0, 0, .5]), [0, .7 + i * .13, 0]) }))
      k.mirror(() => k.at(1.3, .95, -1.5, () => { fin(k, [[.5, -.1], [-.5, .95], [-1.2, 1.3], [-1.05, .7], [-1.3, .5], [-.8, -.2]], .2); fin(k, [[-.42, .86], [-1.24, 1.36], [-1.16, 1], [-.6, .6]], .28, { m: 'trim' }) }, [0, 0, -.35]))
    }))
  }
  const hung = flies && hanging(rig, root, [0, -1.05, .1]), tur = hung ? hung.tur : crown(rig, u, root, [0, 1.28, -.1])
  rig.sockets = {
    main: hung ? chin(rig, u, hung.up, -.72, .2, .42) : { node: tur, at: [0, .46, .1], scale: .42 }, secondary: { node: root, at: flies ? [-1, -.55, .5] : [-1.66, .02, .15], scale: .3 }, coax: { node: root, at: [.8, -.75, .5], scale: .28 }, roof: { node: root, at: flies ? [0, 1.2, -.2] : [-.72, .98, -.75], scale: flies ? .42 : .34 },
    front: { node: root, at: [0, flies ? -.6 : -1.2, base === 'hover' ? 2.1 : 1], scale: .36 }, rear: { node: root, at: [0, -.2, -1.1], scale: .4 }, sides: { node: root, at: [flies ? 1.2 : 1.62, flies ? -.45 : .1, -.1], scale: flies ? .4 : .34 }, inside: { node: root, at: [0, 1.15, -.5], scale: .4 },
  }
  return { tur }
}

bodies['empire micro-bot'] = (rig, u) => {
  // a paper lantern with a skirt of petals: under a flower that turns, on a water lily, on wheels, tracks or legs
  const base = u.base, flies = !['wheels', 'tracks', 'hover', 'legs-multi', 'legs-biped'].includes(base), y = { wheels: 2.45, tracks: 2.55, hover: 2.5, 'legs-multi': 2.6, 'legs-biped': 3.45 }[base] ?? 5.4, six = r => hexagon(r, PI / 6)
  const root = flies ? drift(rig, y, .34, 1.4) : base === 'legs-multi' ? smallLegs(rig, u, .4, { l: 5.2 }, y) : base === 'legs-biped' ? smallLegs(rig, u, .42, { half: 1.1, tw: 1 }, y) : base === 'hover' ? drift(rig, y, .14, 1.4) : rig.node(null, [0, y, 0])
  rig.add('body', root, k => {
    k.loft([{ y: -1.05, p: six(.75) }, { y: -.5, p: six(1.3) }, { y: .35, p: six(1.42) }, { y: .95, p: six(1.05) }, { y: 1.05, p: six(.95), hi: true }], { m: 'frame' })
    // cream paper in five of the six windows, the eye in the sixth
    k.around(6, i => { if (i) { const q = (y, r, w) => [[-w, y, r], [w, y, r]], [a, b] = q(-.42, 1.18, .5), [c, d] = q(.32, 1.29, .56), [e, f] = q(.86, 1, .42); sheet(k, [a, b, d, c], .1, { b: .04 }); sheet(k, [c, d, f, e], .1, { b: .04 }) } })
    k.at(0, .02, .75, () => k.lathe([[1, -.3], [1.12, .2], [1.12, .36], [.96, .5], [.84, .44]], { axis: 'z', n: 10, m: 'frame', hi: [2] }))
    // the roof with bent corners, and a mast
    const ring = (y, r, rise) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * PI * 2, c = i % 2; return [Math.sin(a) * r * (c ? 1.12 : .9), y + (c ? rise : 0), Math.cos(a) * r * (c ? 1.12 : .9)] })
    skin(k, [ring(.92, 1.42, .28), ring(1.06, 1.48, .34), ring(1.1, 1.36, .3), ring(1.6, .5, 0)], { hi: i => i === 1, by: [0, 1, 0] })
    k.lathe(flies ? [[.5, 1.5], [.42, 1.8], [.2, 1.9], [.2, 2.2]] : [[.56, 1.45], [.5, 1.75], [0, 1.75]], { n: 10, m: 'frame' })
    // the skirt: five petals that hang, short ones on the ground
    if (base !== 'hover') k.around(5, () => k.at(0, -.72, .78, () => framed(k, flies ? 1.15 : 1.05, flies ? 1.5 : .95, .12, .3), [flies ? .92 : 1.05, 0, 0]), PI / 5)
    // a tail of two ribbons
    k.mirror(() => k.at(.3, .1, -1.15, () => fin(k, [[.1, .25], [-.9, .75], [-1.6, 1.5], [-1.5, .9], [-1.75, .75], [-1, .2], [.1, -.15]], .14, { m: 'trim', b: .04 }), [0, -.3, .1]))
  })
  eye(rig, root, [0, .02, .62], .86, { seed: 2.1, iris: 'trim', shut: .85, lids: k => lid(k, .94, -.85, .9, .06), brow: k => { lid(k, .89, 2.35, 2.9, .08, { m: 'frame' }) } })
  if (flies) go(rig, 'up', whirl(rig, root, [0, 2.25, 0], 2.4), k => {
    k.lathe([[.22, -.1], [.36, 0], [.36, .14], [.2, .24]], { n: 10, m: 'frame' }); k.at(0, .2, 0, () => k.lathe([[.24, 0], [.2, .14], [0, .2]], { n: 10, m: 'accent' }))
    k.around(5, () => k.at(0, .02, .28, () => { k.plate(petal(.66, 1.95, .16), .1, { m: 'trim', b: .03 }); k.at(0, .1, .3, () => k.plate(both([[0, 1], [.1, .7], [.05, 0]]), .04, { m: 'accent', b: 0 })) }, [-.1, 0, .14]))
  })
  else if (base === 'wheels') {
    // wheels with a flower for spokes, each under a petal, and a small one behind
    const rims = []
    for (const d of SIDES) {
      const n = rig.node(null, [1.72 * d, 1.15, 0]); rims.push([n, 1.15])
      go(rig, d > 0 ? 'right' : 'left', n, k => {
        k.lathe([[.82, -.24], [1.02, -.28], [1.15, -.14], [1.15, .14], [1.02, .28], [.82, .24], [.82, -.24]], { axis: 'x', n: 20, m: 'rubber' }); k.lathe([[.72, -.16], [.86, -.18], [.86, .18], [.72, .16], [.72, -.16]], { axis: 'x', n: 20, m: 'frame' })
        k.lathe([[0, -.06], [.76, -.06], [.76, .02], [0, .02]], { axis: 'x', n: 20, m: 'panel' })
        for (const s of SIDES) k.at(s * .04, 0, 0, () => { k.around(5, () => k.at(0, 0, .12, () => k.plate(petal(.62, .62, .16), .1, { b: .03 }))); k.lathe([[.18, 0], [.18, .2], [0, .26]], { n: 8, m: 'trim' }) }, [0, 0, -s * PI / 2])
      })
    }
    const back = rig.node(null, [0, .42, -1.85]); rims.push([back, .42]); go(rig, 'back', back, k => wheel(k, .42, .36, 'main'))
    rig.add('drive', root, k => {
      k.at(0, -1.25, 0, () => k.lathe([[.28, -1.6], [.2, -.6], [.2, .6], [.28, 1.6]], { axis: 'x', n: 6, m: 'frame' })); k.at(0, -1.5, -.95, () => k.box(.3, .26, 1.7, { m: 'frame', b: .06 }), [-.36, 0, 0])
      // a petal bent over each wheel, its tip turned up behind
      k.mirror(() => k.at(1.72, -1.3, 0, () => { const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r], A = [.8, .4, 0, -.4, -.8]; fin(k, [...A.map(a => at(a, 1.3)), [-1.62, .82], ...A.slice().reverse().map(a => at(a, 1.48))], .74, { b: .06 }); fin(k, [at(.9, 1.26), at(.8, 1.38), ...A.slice(1).map(a => at(a, 1.36)), [-1.45, .8], ...A.slice().reverse().map(a => at(a, 1.24))], .86, { m: 'frame', b: .04 }) }))
    })
    rig.tick.push(o => { for (const [n, r] of rims) n.rotation.x = (o.roll ?? 0) / r })
  } else if (base === 'tracks') {
    rig.add('drive', root, k => k.at(0, -1.3, 0, () => k.lathe([[.42, -1.5], [.34, -.5], [.34, .5], [.42, 1.5]], { axis: 'x', n: 6, m: 'frame' })))
    // a short belt under a leaf that turns up behind, a flower on a cream plate in the middle of it
    smallTracks(rig, [[1.15, .63, .44], [.62, 1.5, .34], [-.62, 1.5, .34], [-1.15, .63, .44]], 1.76, .8, k => {
      for (const z of [1.15, -1.15]) cog(k, z, .63, .42, .5); for (const z of [.62, -.62]) cog(k, z, 1.5, .3, .5)
      k.at(.2, 0, 0, () => fin(k, [[1.1, .62], [.66, 1.56], [-.66, 1.56], [-1.1, .62], [-.5, .4], [.5, .4]], .22, { m: 'frame' })); k.at(.32, 0, 0, () => fin(k, [[.84, .74], [.52, 1.42], [-.52, 1.42], [-.84, .74], [-.4, .56], [.4, .56]], .12))
      k.at(.36, 1.02, 0, () => k.at(0, 0, 0, () => { k.around(5, () => k.at(0, 0, .06, () => k.plate(petal(.36, .38, .16), .08, { m: 'trim', b: .02 }))) }, [0, 0, -PI / 2]))
      k.at(.02, 1.98, .55, () => framed(k, 1.15, 2.4, .15, .34), [-.1, PI, 0]); k.at(.02, 1.96, .2, () => framed(k, 1.1, 1.5, .14, .34), [.42, 0, 0])
    })
  } else if (base === 'hover') {
    // a water lily: petals in two rings that curl up, and a ring of light below
    go(rig, 'down', root, k => k.at(0, -y, 0, () => {
      liftRing(k, 1.25, .3, .46, 20); k.loft([{ y: .4, p: oval(1.5, 1.5, 10) }, { y: .85, p: oval(1.2, 1.2, 10) }, { y: 1.55, p: oval(.75, .75, 10) }], { m: 'frame' })
      k.around(5, () => k.at(0, .62, .75, () => framed(k, 1.7, 1.9, .14, .34), [-.16, 0, 0])); k.around(5, () => k.at(0, .85, .7, () => framed(k, 1.35, 1.5, .13, .34), [-.62, 0, 0]), PI / 5)
    }))
  }
  const hung = flies && hanging(rig, root, [0, -1.25, 0]), tur = hung ? hung.tur : crown(rig, u, root, [0, 1.82, 0])
  rig.sockets = {
    main: hung ? chin(rig, u, hung.up, -.55, .2, .42) : { node: tur, at: [0, .46, .1], scale: .42 }, secondary: { node: root, at: flies ? [-1, -.7, .6] : [-1.5, -.2, .3], scale: .3 }, coax: { node: root, at: [.8, -.8, .6], scale: .28 }, roof: { node: root, at: flies ? [0, 1.45, -.45] : [-.75, 1.32, -.6], scale: flies ? .4 : .32 },
    front: { node: root, at: [0, flies ? -.75 : -1.25, base === 'hover' ? 2 : 1.1], scale: .36 }, rear: { node: root, at: [0, -.3, -1.2], scale: .4 }, sides: { node: root, at: [1.3, -.1, 0], scale: .4 }, inside: { node: root, at: [0, 1.3, -.5], scale: .4 },
  }
  return { tur }
}
