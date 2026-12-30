// What moves and carries a model of one real unit (kit/units): people, legs, tracks, wheels, rotors and what floats.
// The bones and the walking are the same as for the units of the generator; the looks all come from the model.
import { Matrix4, Vector3 } from 'three'
import { rect, scaled } from './shape.js'
import { loop } from './rig.js'
import { arm, FOLK, person } from './people.js'

export { walk } from './walkers.js'
export { afloat } from './air.js'
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// ---------------------------------------------------------------- tracks
/**
 * A pair of tracks. half: from the middle of the unit to the middle of a track, l: how long, w: how wide, z: where its middle is, n: road wheels, r: their radius.
 * front and back: [height over the road wheels' axles, radius] of the wheel at each end. rollers: small wheels under the upper run. hub(k, r): the look of a road wheel, facing +X.
 * link(k, w): one link lying on the ground, seen from the outside of the track (+Y). node: what it hangs on. one: only one track, in the middle.
 * Returns { top: how high the track is, half, tw, out: half the width over all, y: the height of the axles }.
 */
export function tracks(rig, { half = 3.3, l = 11.4, w = 1.55, z = 0, n = 6, r = .72, front = [.7, .62], back = [.62, .66], pad = .56, rollers = 2, hub, link, node, one = false } = {}) {
  const g = rig.node(node ?? null, [0, 0, z]), y = r + .2, zf = l / 2 - front[1] - .14, zb = -l / 2 + back[1] + .14, a = zb + back[1] * .75 + r * .7, b = zf - front[1] * .75 - r * .7, zs = Array.from({ length: n }, (_, i) => (n > 1 ? a + i * (b - a) / (n - 1) : 0))
  const path = loop([[zs[0], y, r + .1], [zb, y + back[0], back[1] + .1], [zf, y + front[0], front[1] + .1], [zs[n - 1], y, r + .1]].reverse()), links = Math.round(path.length / pad), sets = []
  const shoe = link ?? (k => {
    k.loft([{ y: -.08, p: rect(w, pad * .84) }, { y: .08, p: rect(w, pad * .8) }], { m: 'rubber' })
    for (const x of [-w * .27, w * .27]) k.loft([{ y: .07, p: scaled(rect(w * .42, pad * .46), 1, 1, x) }, { y: .19, p: scaled(rect(w * .36, pad * .3), 1, 1, x) }], { m: 'metal', low: false })
  })
  const disc = hub ?? ((k, q) => {
    k.lathe([[0, 0], [q - .04, 0], [q, .04], [q, .4], [q - .12, .46], [q * .76, .46], [q * .7, .34], [q * .4, .34], [q * .34, .54], [q * .2, .6], [0, .6]], { axis: 'x', m: 'frame', n: 18, hi: [3] })
  })
  for (const s of one ? [1] : [1, -1]) {
    sets.push(rig.chain('drive', g, links, k => k.one(() => shoe(k, w)), (i, m, shift) => { const [yy, zz, t] = path.at((i + shift) / m); return [one ? 0 : s * half, yy, zz, PI / 2 - t] }))
    rig.add('drive', g, k => {
      const out = (zz, yy, q, fn) => k.at(0, yy, zz, () => k.mirror(() => k.at(w * .14, 0, 0, () => fn(q))))
      for (const zz of zs) out(zz, y, r, q => disc(k, q))
      for (const [zz, [h, q], teeth] of [[zb, back, true], [zf, front, false]]) out(zz, y + h, q, () => {
        k.lathe([[0, 0], [q, 0], [q, .3], [q * .72, .4], [q * .4, .4], [q * .34, .5], [0, .5]], { axis: 'x', m: teeth ? 'metal' : 'frame', n: 16, hi: [2] })
        if (teeth) k.one(() => { for (let i = 0; i < 10; i++) { const t = i / 10 * PI * 2; k.at(.15, Math.cos(t) * q, Math.sin(t) * q, () => k.box(.22, .18, .16, { m: 'metal', b: 0 }), [t, 0, 0]) } })
      })
      for (let i = 0; i < rollers; i++) { const t = (i + 1) / (rollers + 1); out(zb + (zf - zb) * t, y + (back[0] + back[1]) * (1 - t) + (front[0] + front[1]) * t - .24, .24, q => k.lathe([[0, 0], [q, 0], [q, .28], [0, .32]], { axis: 'x', m: 'metal', n: 10 })) }
    }, { at: [one ? 0 : s * half, 0, 0] })
  }
  rig.tick.push(o => sets.forEach((x, i) => x.set(-((o.roll ?? 0) + (one ? 0 : (i ? -1 : 1) * (o.turned ?? 0) * half)) / pad)))
  return { top: y + Math.max(front[0] + front[1], back[0] + back[1]) + .2, half, tw: w, out: half + w / 2, y }
}

// ---------------------------------------------------------------- wheels
/** A tyre around the X axis, w wide, with blocks on its tread. */
export function tyre(k, r, w, { blocks = 14, wall = .62, m = 'rubber' } = {}) {
  const h = w / 2, e = Math.min(.18, r * .16)
  k.lathe([[r * wall, -h * .8], [r - e, -h], [r - e * .2, -h * .82], [r - e * .1, h * .82], [r - e, h], [r * wall, h * .8]], { axis: 'x', m, n: 20, hi: [] })
  if (blocks) k.one(() => { for (let i = 0; i < blocks; i++) { const a = i / blocks * PI * 2; for (const s of [1, -1]) k.at(s * h * .5, Math.cos(a + s * .1) * (r - e * .1), Math.sin(a + s * .1) * (r - e * .1), () => k.box(h * .8, e * .7, r * .2, { m, b: .02 }), [a, 0, s * -.04]) } })
}
/** A plain rim that fits it: a dish with bolts and a hub. */
export function rim(k, r, w, { m = 'main', hub = 'metal', bolts = 6, deep = .3 } = {}) {
  const q = r * .64, h = w / 2 * .84
  k.lathe([[q, h * .6], [q, h], [q * .86, h], [q * .8, h - deep * w * .5], [q * .4, h - deep * w * .4], [q * .34, h + .06], [q * .2, h + .12], [0, h + .12]], { axis: 'x', m, n: 18, hi: [1] })
  k.lathe([[q, -h], [0, -h]], { axis: 'x', m: 'frame', n: 18 })
  k.at(h, 0, 0, () => k.lathe([[q * .3, 0], [q * .3, .1], [q * .2, .18], [0, .18]], { axis: 'x', m: hub, n: 10 }))
  if (bolts) k.one(() => { for (let i = 0; i < bolts; i++) { const a = i / bolts * PI * 2; k.at(h - deep * w * .42, Math.cos(a) * q * .58, Math.sin(a) * q * .58, () => k.lathe([[.07, 0], [.07, .08], [0, .1]], { axis: 'x', m: hub, n: 6 })) } })
}
/**
 * Wheels. at: [[x, z, radius, width]...]: x above 0 stands on both sides, x = 0 is one wheel in the middle. look(k, r, w): the wheel around the X axis, its outer side at +X.
 * steer: from which z on the wheels turn along. node: what they hang on. Returns the joints, front to back, with { x, y, z, r, w }.
 */
export function wheels(rig, { at, look, steer, node } = {}) {
  const g = rig.node(node ?? null), all = [], from = steer ?? Math.max(...at.map(a => a[1])) - .1, made = look ?? ((k, r, w) => { tyre(k, r, w); rim(k, r, w) })
  for (const [x, z, r, w] of at) for (const s of x ? [1, -1] : [1]) {
    const n = rig.node(g, [s * x, r, z]); all.push({ node: n, x: s * x, y: r, z, r, w })
    rig.add('drive', n, k => k.at(0, 0, 0, () => made(k, r, w, s), [0, 0, 0], [s, 1, 1]))
  }
  rig.tick.push(o => { for (const q of all) { q.node.rotation.x = ((o.roll ?? 0) + Math.sign(q.x) * (o.turned ?? 0) * Math.abs(q.x)) / q.r; q.node.rotation.y = q.z >= from ? -(o.steer ?? 0) : 0 } })
  return all
}

// ---------------------------------------------------------------- what turns by itself in the air
/** A joint that turns around its own Y axis while time goes by: a rotor, a fan, a ring. Hang the blades on it. rot turns the axis. */
export function spinner(rig, node, at, speed = 3, rot = [0, 0, 0]) { const g = rig.node(rig.node(node, at, rot)); rig.tick.push(o => { g.rotation.y = (o.t ?? 0) * speed }); return g }

// ---------------------------------------------------------------- people
/** A hand around a bar along Y: the back of the hand is at +X, the fingers point to +Z and close around to -X. */
export function hand(k, { m = 'frame', back = 'main', k: s = 1 } = {}) {
  k.at(0, 0, 0, () => {
    k.at(.42, 0, .02, () => k.box(.5, 1.25, 1.05, { m, b: .14 }))
    k.one(() => { for (const y of [-.41, 0, .41]) { k.at(.08, y, .52, () => k.box(.95, .38, .4, { m, b: .09 })); k.at(-.36, y, .25, () => k.box(.34, .38, .68, { m, b: .09 })) } })
    k.at(-.08, .33, -.42, () => k.box(.85, .4, .4, { m, b: .1 }), [0, .2, 0])
    if (back) k.at(.7, 0, -.04, () => k.box(.2, .9, .76, { m: back, b: .07 }))
  }, [0, 0, 0], s)
}
/** The same hand shut to a fist. */
export const fist = (k, o = {}) => { hand(k, o); k.box(.85 * (o.k ?? 1), 1.05 * (o.k ?? 1), .76 * (o.k ?? 1), { m: o.m ?? 'frame', b: .08 }) }

/**
 * A person, or somebody in a suit. It is drawn about 10 high and then made small (bones.scale, .3 for a man).
 * D, what it wears. Every piece hangs down from its joint (-Y), the front of a leg faces +Z, and so does the elbow of an arm; a piece of the left side is mirrored for the right:
 *   bones: { scale, hip: [x, y], a, b, h (thigh, shin, ankle; hip y = a + b + h less a little), foot: [x, z of the left foot, z of the right foot], waist, neck, shoulder: [x, y, z], arm: [upper, fore], chest (how far the chest turns to the gun side), bow (how far it leans forward), stride, lift, float (how high it hangs in the air), fly };
 *     hip and foot count from the ground, neck and shoulder from the waist
 *   thigh(k, a), shin(k, b) with the knee at its top, boot(k, h) with the sole at y = -h and the toes to +Z, pelvis(k) and torso(k) from the waist, head(k) from the neck, pad(k, s) on the shoulder with its outer side at +X,
 *   upper(k, a), fore(k, b), hand(k, open) in the way of hand() above, tail(k) half a coat or a loincloth on the left, back(k) what is on the back (from the waist, at -Z)
 * hold, what it carries: { two: H } for a gun in both hands, or { right: H, left: H } for each hand its own; a hand without one makes a fist at its own place.
 *   H: { at: [x, y, z] from the waist, rot, draw(k) with the gun along +Z, grip: where the hand is on it, grip2: the other hand (two only), mouth: [[x, y, z]...] where its barrels end, swing: how far it swings along on the move }
 *   a grip: [x, y, z], or { at, bar: the way the bar runs (default up), back: the way the back of the hand looks (default outwards), pole: the way of the elbow, bare: no hand is drawn, only the arm goes there }
 * Returns { tur, p (the bones: p.frame, p.hips, p.tur, p.chest, p.legs), head, holds }.
 */
export function trooper(rig, u, D, hold = {}) {
  const o = { ...FOLK, neck: 3.05, shoulder: [2.2, 2.5, 0], ...D.bones }, p = person(rig, u, o, D), arms = [], holds = []; p.rig = rig
  if (D.pelvis) p.wear('body', p.hips, 1, k => D.pelvis(k))
  p.wear('turret', p.chest, 1, k => D.torso(k)); if (D.back) p.wear('turret', p.chest, 1, k => D.back(k))
  const head = rig.node(p.tur, [0, o.neck, o.headZ ?? .1], [.06, o.look ?? .08, 0]); if (D.head) p.wear('turret', head, 1, k => D.head(k))
  if (D.pad) for (const s of [1, -1]) p.wear('turret', rig.node(p.chest, [s * o.shoulder[0], o.shoulder[1], o.shoulder[2]]), s, k => D.pad(k, s))
  const v = new Vector3(), gloves = D.hand ?? hand, REST = { right: { at: [-2.7, -.35, .5], rot: [PI / 2 - .3, .1, -.12] }, left: { at: [2.7, -.2, .7], rot: [PI / 2 - .3, -.1, .12] } }
  const take = (node, s, grip, support) => {
    const g = Array.isArray(grip) ? { at: grip } : grip ?? { at: [0, 0, 0] }, at = g.at ?? [0, 0, 0], bar = new Vector3(...(g.bar ?? (support ? [0, 0, 1] : [0, 1, 0]))).normalize(), back = new Vector3(...(g.back ?? (support ? [s * .62, -.78, 0] : [s, 0, 0])))
    const x = back.addScaledVector(bar, -back.dot(bar)).normalize().multiplyScalar(s), y = bar, z = x.clone().cross(y), j = rig.node(node, at)
    // a left hand is the mirror of a right one: its back looks along +X times s
    j.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
    if (!g.bare) p.wear('turret', j, s, k => gloves(k, { shut: false }))
    const wrist = new Vector3(...at).addScaledVector(z, -(g.reach ?? .55)).addScaledVector(x, s * .12)
    arms.push(arm(p, s, o, D, () => v.copy(wrist).applyQuaternion(node.quaternion).add(node.position).clone(), g.pole ?? (support ? [s * .8, -1, -.3] : [s * .75, -.35, -1])))
  }
  const put = (name, h, s) => {
    const rest = h.at ?? REST[name]?.at ?? [-1.3, .9, 1.9], node = rig.node(p.tur, rest, h.rot ?? (h.draw ? [.03, name === 'two' ? .14 : 0, 0] : REST[name]?.rot)), group = h.draw ? p.wear('main', node, 1, k => h.draw(k)) : node
    holds.push({ node, rest, x: node.rotation.x, s, two: name === 'two', swing: h.swing ?? (name === 'two' ? .1 : .3), group, mouth: h.mouth, move: {} })
    if (name === 'two') { const r = h.right ?? -1; take(node, r, h.grip, false); if (h.grip2 !== null) take(node, -r, h.grip2 ?? [0, 0, 1.6], true) } else if (h.draw || h.grip) take(node, s, h.grip, false)
    else { p.wear('turret', node, s, k => (D.fist ?? fist)(k)); arms.push(arm(p, s, o, D, () => v.set(0, .05, -.5).applyQuaternion(node.quaternion).add(node.position).clone(), [s * .8, -.3, -.9])) }
  }
  if (hold.two) put('two', hold.two, -1); else { put('right', hold.right ?? {}, -1); put('left', hold.left ?? {}, 1) }
  rig.tick.push(m => {
    const go = clamp(m.moving ?? 0, 0, 1), sw = p.step(m, go), kick = m.kick ?? 0
    for (const h of holds) {
      const d = h.two ? 0 : sw * h.s * h.swing * 2.4, hit = h.mouth ? kick : h.s < 0 ? kick * .5 : 0
      h.node.position.set(h.rest[0] + (h.two ? sw * h.swing : 0), h.rest[1] + (h.two ? Math.abs(sw) * .12 : Math.abs(d) * .1) + hit * .12, h.rest[2] + d - hit * .55); h.node.rotation.x = h.x - hit * .1 - d * .25
    }
    for (const x of arms) x()
  })
  const armed = holds.filter(h => h.mouth); if (armed[0]) rig.main = armed[0]; if (armed[1]) rig.second = armed[1]
  rig.main ??= { ...holds[0], mouth: [[0, 0, 1]] }
  return { tur: p.tur, p, head, holds }
}
