// People: the soldier on foot and the power suit, for all three sides.
// Both are drawn about 10 high and then made small (o.scale), so the numbers are close to those of the mechs in walkers.js.
// A limb hangs down from its joint (-Y). The armour of a leg faces +Z, that of an arm faces its elbow (+Z too).
import { Kit, rect, oval, both, scaled, star, inset } from './shape.js'
import { Vector3, Quaternion, Euler, Matrix4, Group } from 'three'
import { weapons as guns0 } from './weapons.js'
import { weapons as guns1 } from './weapons-kinetic.js'
import { weapons as guns2 } from './weapons-energy.js'
import { weapons as guns3 } from './weapons-rare.js'

export const bodies = {}, drives = {}
const guns = { ...guns0, ...guns1, ...guns2, ...guns3 }
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sideOf = f => (f === 'allied' || f === 'empire' ? f : 'soviet')

// ------------------------------------------------------------------ outlines and small helpers
/** The outlines of the three badges: a shield with its nose forward, a hexagon with a point forward, a petal with a notch in its tip. */
const shield = (w, l) => both([[w * .36, -l * .5], [w * .5, -l * .38], [w * .5, l * .1], [w * .33, l * .36], [0, l * .5]])
const hexa = (w, l) => [[0, l / 2], [w / 2, l / 4], [w / 2, -l / 4], [0, -l / 2], [-w / 2, -l / 4], [-w / 2, l / 4]]
const petal = (w, l) => both([[0, l * .87], [w * .24, l], [w * .5, l * .62], [w * .46, l * .22], [w * .28, 0]])
/** Turns a plate to the front: x stays across, z goes down, and the thickness comes forward. up: z goes up. */
const front = (k, x, y, z, fn, tilt = 0, up = false) => k.at(x, y, z, () => (up ? k.at(0, 0, 0, fn, [0, PI, 0]) : fn()), [PI / 2 + tilt, 0, 0])
/** The same around a body: t is the way it looks (0 is forward), r how far out it hangs, tilt how far its foot swings out. */
const around = (k, t, y, r, fn, tilt = 0) => k.at(0, y, 0, () => k.at(0, 0, r, fn, [PI / 2 - tilt, 0, 0]), [0, t, 0])
/** Turns a plate to the outer side: x goes down, z stays forward, and the thickness goes out. */
const outer = (k, x, y, z, fn, tilt = 0) => k.at(x, y, z, fn, [0, 0, -PI / 2 + tilt])
/** A shape cut from a side view: corners [z, y], th thick, around x = 0. */
const slice = (k, pts, th, o = {}) => outer(k, -th / 2, 0, 0, () => k.plate(pts.map(([z, y]) => [-y, z]), th, { low: true, b: .1, ...o }))
/** Pairs of cut marks in a rim, in the middle of the sides [n...] of its outline. */
const cuts = (k, p, y, h, sides, gap = .15) => k.one(() => { for (const i of sides) { const a = p[i], b = p[(i + 1) % p.length], t = Math.atan2(b[0] - a[0], b[1] - a[1]); for (const d of [-gap, gap]) k.at((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, () => k.at(0, 0, d, () => k.box(.1, h, .1, { m: 'ink', b: 0 })), [0, t, 0]) } })
/** Three blades side by side, each a step shorter, the tips cut at 30 degrees. They run along +Z. */
const feathers = (k, { n = 3, l = 2, w = .45, h = .14, step = .4, fan = 0, m = 'main', b = .05 } = {}) => { for (let i = 0; i < n; i++) k.at(i * w * 1.06, -i * .015, 0, () => k.plate([[0, 0], [w, 0], [w, l - i * step - w * 1.3], [0, l - i * step]], h, { m: Array.isArray(m) ? m[i % m.length] : m, b }), [0, i * fan, 0]) }
/** A cream petal in a purple frame, folded along its middle. It runs along +Z. */
const leaf = (k, w, l, o = {}) => {
  const p = petal(w, l), h = o.h ?? .16, e = o.rim ?? .3
  k.at(0, 0, -.06, () => k.plate(petal(w + e, l + e * .7), h, { m: o.edge ?? 'frame', b: .05 }))
  k.at(0, h * .8, 0, () => k.loft([{ y: 0, p }, { y: h * .5, p }, { y: h * .5 + (o.fold ?? .16), p: scaled(p, .34, .74, 0, l * .1), hi: true }], { m: o.m ?? 'main' }))
}
/** The five-fold flower. */
const flower = (k, r, h = .14, m = 'trim') => {
  const p = both([[0, r * .84], [r * .2, r], [r * .38, r * .68], [r * .2, r * .24], [0, r * .1]])
  k.around(5, () => k.plate(p, h, { m, b: .04 }))
  k.at(0, h * .5, 0, () => k.plate(star(r * .42, r * .13), h * .7, { m: 'accent', b: 0 }))
}
const pin = (k, x, r = .3, m = 'trim') => k.at(x, 0, 0, () => k.lathe([[r, 0], [r, .1], [r * .7, .18], [0, .18]], { axis: 'x', n: 10, m, hi: [1] }))
const mirrored = (k, s, fn) => k.at(0, 0, 0, fn, [0, 0, 0], [s, 1, 1])
/** A round band. */
const band = (k, r, y, h, m = 'trim', o = {}) => k.lathe([[r - .06, y], [r, y + .04], [r, y + h - .05], [r - .08, y + h]], { n: 16, m, hi: [2], ...o })
const V = a => new Vector3(...a)

// ------------------------------------------------------------------ how a gun is held
// The hold is a frame of its own: the gun points along +Z, its root is at 0. at, rot and scale bring a gun into that frame.
const FIT = {
  tesla: f => (f === 'allied' ? { rot: .72, at: [0, 1.35, -.2] } : { rot: 1.3, at: [0, 1.75, .1] }),
}
const SHOULDER = { rockets: .3, missiles: .3, mortar: .34 }
const SCALE = { thrower: .28, bombs: .28, long: .3, prism: .3, dish: .29, cryo: .3, orb: .32, flak: .32, missiles: .27 }
let measured = {}
/** The cross-section of a held gun at z: { lo, hi, left, right }, in the frame of the hold. */
function section(name, f, fit, z) {
  const key = name + f + fit.k + fit.rot
  let P = measured.key === key && measured.P
  if (!P) { const k = new Kit(); k.at(...fit.at, () => (guns[name] ?? guns.cannon)(k, f), [fit.rot, 0, 0], fit.k); P = Object.values(k.subs).flatMap(s => s.p); measured = { key, P } }
  const o = { lo: 9, hi: -9, left: -9, right: 9 }, put = (x, y) => { o.lo = Math.min(o.lo, y); o.hi = Math.max(o.hi, y); o.left = Math.max(o.left, x); o.right = Math.min(o.right, x) }
  for (let i = 0; i < P.length; i += 9) for (let j = 0; j < 3; j++) { const a = i + j * 3, b = i + (j + 1) % 3 * 3, u = P[a + 2] - z, v = P[b + 2] - z; if (u * v < 0) { const t = u / (u - v); put(P[a] + (P[b] - P[a]) * t, P[a + 1] + (P[b + 1] - P[a + 1]) * t) } }
  return o.lo > o.hi ? { lo: -.4, hi: .4, left: .4, right: -.4 } : o
}
/** How this unit holds its gun: the fit of the gun, and whether it lies on the shoulder. */
function holdOf(name, f, S, k = .325) {
  const world = SCALE[name] ?? SHOULDER[name] ?? k, g = world / S, t = FIT[name]?.(f) ?? { rot: 0, at: [0, 0, 0] }
  return { k: g, rot: t.rot, at: t.at.map(x => x * g), shoulder: !!SHOULDER[name] }
}

// ------------------------------------------------------------------ bones
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), E = new Euler(), P = new Vector3(), Q = new Quaternion(), M = new Matrix4(), turn = (axis, a) => new Quaternion().setFromAxisAngle(axis, a)
/** Two bones a and b that must reach a point f forward and g down, the knee in front. Gives the angles of thigh and shin. */
function reach(a, b, f, g) {
  const d = clamp(Math.hypot(f, g), Math.abs(a - b) + .05, a + b - .01), to = Math.atan2(f, g), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1))
  const one = to + A, two = Math.atan2(Math.sin(to) * d - a * Math.sin(one), Math.cos(to) * d - a * Math.cos(one))
  return [-one, one - two]
}
/** Turns a limb so that its -Y runs along dir and its +Z looks to the elbow. */
const along = (node, dir, pole) => { const y = dir.clone().negate().normalize(), z = pole.clone().addScaledVector(y, -pole.dot(y)).normalize(), x = y.clone().cross(z); node.quaternion.setFromRotationMatrix(M.makeBasis(x, y, z)) }

/**
 * The bones of a person. o: { scale, hip: [x, y], foot: [x, front z, back z], a, b, h, waist, chest (how far the chest turns to the gun side),
 * shoulder: [x, y, z], arm: [upper, fore], stride, lift }. D: what each bone wears.
 * Returns { frame, hips, tur, chest, feet, step }: step is called with (moment, go) before the arms are placed.
 */
export function person(rig, u, o, D) {
  const S = o.scale, fly = o.fly ?? u.base === 'jetpack', root = rig.node(null, [0, 0, 0], [0, 0, 0], S), frame = rig.node(root), loose = [], up = fly ? o.float : 0
  let no = 3
  /** Adds a piece of the person; pieces that lie side by side get other numbers, so that there is a line between them. */
  const wear = (tag, node, s, fn) => { const { group } = rig.add(tag, node, k => { k.piece = (no += 37) % 240; mirrored(k, s, () => fn(k)) }); if (tag === 'drive') loose.push([group, node]); return group }
  const hips = rig.node(frame, [0, o.waist, 0]), tur = rig.node(frame, [0, o.waist, 0]), chest = rig.node(tur, [0, 0, 0], [o.bow ?? 0, -(o.chest ?? 0), 0])
  const legs = [1, -1].map((s, i) => {
    const hip = rig.node(frame, [s * o.hip[0], o.hip[1], 0]), thigh = rig.node(hip), shin = rig.node(thigh, [0, -o.a, 0]), foot = rig.node(shin, [0, -o.b, 0]), tail = rig.node(frame, [0, o.waist, 0])
    const w = o.w ?? 1, wide = (k, y, fn) => k.at(0, 0, 0, fn, [0, 0, 0], [w, y, w])
    wear('drive', thigh, s, k => { wide(k, 1, () => D.thigh(k, o.a)); if (o.w) rails(k, D.f, o.a) }); wear('drive', shin, s, k => { wide(k, 1, () => D.shin(k, o.b)); if (o.w) rams(k, D.f, o.b) }); wear('drive', foot, s, k => wide(k, w, () => D.boot(k, o.h / w)))
    if (D.tail) wear('body', tail, s, k => D.tail(k))
    return { s, hip, thigh, shin, foot, tail, home: V([s * o.hip[0], o.hip[1], 0]), to: [s * o.foot[0], o.foot[1 + i]], yaw: s * (i ? .42 : .16), at: i * .5 }
  })
  const back = new Quaternion(), inv = new Quaternion(), want = new Quaternion(), stride = o.stride, duty = .58, half = duty * stride / 2
  const step = (m, go) => {
    const c = (m.roll ?? 0) / S / stride
    if (fly) {
      // it hangs in the air: the legs trail, and on the move the whole body leans into the flight
      const w = Math.sin(c * 2.2) * go
      frame.position.set(0, up + w * .16, 0); frame.rotation.set(.1 + .3 * go, 0, w * .03)
      for (const l of legs) { const f = l.s > 0; l.hip.rotation.set(0, l.s * .12, l.s * .1); l.thigh.rotation.x = (f ? -.62 : .02) + go * (f ? .5 : .28) + w * .05 * l.s; l.shin.rotation.x = f ? 1.05 : .5; l.foot.rotation.set(f ? .35 : .5, 0, 0); l.tail.rotation.x = l.thigh.rotation.x * .4 + .06 }
    } else {
      const lean = Math.cos((c - duty / 2) * 2 * PI)
      frame.position.set(lean * .16 * go, (-.06 + .2 * (.5 + .5 * Math.cos((c - duty / 2) * 4 * PI))) * go, 0); frame.rotation.set(.07 * go, 0, -lean * .03 * go)
      back.copy(frame.quaternion).invert()
      for (const l of legs) {
        const t = ((c + l.at) % 1 + 1) % 1, down = t < duty, v = down ? t / duty : (t - duty) / (1 - duty), e = v * v * (3 - 2 * v)
        // on the ground the foot goes straight back at the speed of the road; then the heel comes up and the leg swings through
        const z = (down ? .5 - v : e - .5) * 2 * half * go, nod = (down ? Math.max(0, v - .72) * 1.5 : Math.sin(v * 2 * PI) * .3 + (1 - v) * .42 - v * .16) * go, high = (down ? 0 : Math.sin(v * PI) * o.lift * go) + Math.max(0, o.h * (Math.cos(nod) - 1) + Math.abs(Math.sin(nod)) * (nod > 0 ? o.toe : o.toe * .6))
        P.set(l.to[0] * (1 - .25 * go), o.h + high, l.to[1] * (1 - go) + z).sub(frame.position).applyQuaternion(back).sub(l.home)
        const yaw = l.yaw * (1 - .5 * go); P.applyQuaternion(turn(Y, -yaw))
        const tilt = Math.atan2(P.x, -P.y), [one, two] = reach(o.a, o.b, P.z, Math.hypot(P.x, P.y))
        l.hip.rotation.set(0, yaw, tilt); l.thigh.rotation.x = one; l.shin.rotation.x = two
        Q.copy(frame.quaternion).multiply(l.hip.quaternion).multiply(turn(X, one + two)).invert(); l.foot.quaternion.copy(Q).multiply(want.setFromEuler(E.set(nod, yaw, 0, 'YXZ')))
        l.tail.rotation.x = (one + .45) * .42
      }
    }
    const sw = Math.sin(c * 2 * PI) * go * (fly ? 0 : 1)
    hips.rotation.y = -sw * .08; tur.rotation.y = (m.aim ?? 0) + sw * .06; tur.rotation.x = -(m.kick ?? 0) * .05 - (fly ? frame.rotation.x * .8 : 0)
    if (m.apart) for (const [g, node] of loose) { inv.identity(); for (let q = node; q && q !== rig.group; q = q.parent) inv.premultiply(q.quaternion); g.userData.q = inv.clone().invert() }
    return sw
  }
  if (!fly) rig.soles = legs.map(l => l.foot)
  return rig.person = { frame, hips, tur, chest, legs, step, wear, fly, S }
}

/** On a suit with big legs: a drum on the hip and a beam down to the knee. */
function rails(k, f, a) {
  const n = f === 'empire' ? 6 : 16
  k.at(1.15, .1, 0, () => { k.lathe([[0, -.5], [1.15, -.5], [1.25, -.38], [1.25, .3], [1.1, .44], [0, .44]], { axis: 'x', n, m: 'frame', hi: [3] }); k.lathe([[.7, .4], [.7, .62], [.52, .74], [0, .74]], { axis: 'x', n, m: 'trim', hi: [1] }) })
  k.at(1.3, 0, 0, () => slice(k, [[-.42, 0], [.42, 0], [.34, -a], [0, -a - .4], [-.34, -a]], .44, { m: f === 'empire' ? 'panel' : 'metal', b: .12 }))
}
/** Two rams behind the shin of a big leg. */
function rams(k, f, b) { k.mirror(() => k.at(.55, -b * .1, -1.35, () => { k.lathe([[0, -b * .8], [.16, -b * .8], [.16, 0], [0, 0]], { n: 8, m: 'accent' }); k.lathe([[0, -b * .42], [.34, -b * .42], [.34, .3], [.26, .4], [0, .4]], { n: 10, m: 'metal', hi: [3] }) }, [.06, 0, 0])) }

/** Where gear sits on the back: rear is the face of the pack or the jet, top the upper side of the pack, over that of the jet. [y, z] for each. */
const BACK = {
  humanoid: { soviet: { pack: [1.3, -2.8], jet: [1.2, -3.2], top: [3.5, -2.4], over: [3.3, -2.4] }, allied: { pack: [1.6, -2.4], jet: [1.0, -2.2], top: [3.1, -1.9], over: [3.3, -2.2] }, empire: { pack: [1.5, -2.6], jet: [1.0, -2.5], top: [3.2, -1.9], over: [3.2, -1.9] } },
  'power-suit': { soviet: { pack: [2.3, -4.4], jet: [1.9, -4.3], top: [3.95, -3.1], over: [4.4, -3.1] }, allied: { pack: [2.3, -3.6], jet: [1.6, -3.0], top: [4.0, -2.6], over: [4.4, -2.9] }, empire: { pack: [2.2, -3.1], jet: [1.7, -3.3], top: [3.6, -2.6], over: [3.8, -2.4] } },
}
/** The places on the back. A second part inside stands beside the first, not in front of it: there is the head. */
function behind(rig, u, p, scale, small) {
  const b = BACK[u.plan][sideOf(u.side)], [y, z] = p.fly ? b.over : b.top, two = (u.parts ?? []).some(x => x.at === 'inside2'), across = rig.node(p.chest, [0, y, z], [0, PI / 2, 0]), [ry, rz] = b[p.fly ? 'jet' : 'pack']
  return { rear: { node: p.chest, at: [0, ry, rz], scale }, inside: { node: across, at: [0, 0, two ? -.8 : 0], rot: [0, -PI / 2, 0], scale: two ? small * .85 : small } }
}

/** Both boots as one place: what is put at +X goes to the left boot, what is put at -X to the right one. */
function boots(p, [x, y, z], scale) {
  const both = new Group(), [left, right] = p.legs
  both.add = g => { const l = g.position.x > 0 ? left : right; l.foot.add(g); return both }
  return { node: both, at: [x, y, z], scale, low: true }
}

/** An arm between a shoulder and a hand that is somewhere else. goal() gives the wrist in the frame of the turret, pole the way of the elbow. */
export function arm(p, s, o, D, goal, pole) {
  const top = p.rig.node(p.tur), low = p.rig.node(p.tur), [a, b] = o.arm, A = new Vector3(), n = new Vector3(), q = new Vector3(), pol = V(pole)
  p.wear('turret', top, s, k => D.upper(k, a)); p.wear('turret', low, s, k => D.fore(k, b))
  return () => {
    A.set(s * o.shoulder[0], o.shoulder[1], o.shoulder[2]).applyQuaternion(p.chest.quaternion)
    const T = goal(); let d = n.copy(T).sub(A).length(); n.normalize()
    // a far hand pulls the shoulder along, under its plate; the rest comes from the sleeve
    const pull = clamp(d - a - b + .06, 0, .6); A.addScaledVector(n, pull); d -= pull
    const L = clamp(d, Math.abs(a - b) + .05, a + b - .01); low.scale.y = clamp(1 + (d - L) / b, 1, 1.25)
    const h = (a * a - b * b + L * L) / (2 * L), r = Math.sqrt(Math.max(0, a * a - h * h)); q.copy(pol).addScaledVector(n, -pol.dot(n)).normalize()
    const elbow = A.clone().addScaledVector(n, h).addScaledVector(q, r)
    top.position.copy(A); along(top, elbow.clone().sub(A), q); low.position.copy(elbow); along(low, T.clone().sub(elbow), q)
    p.far = Math.max(p.far ?? 0, d - a - b)
  }
}

// ------------------------------------------------------------------ hands and what makes a gun a hand weapon
/** A big glove around a bar along Y. The back of the hand is at +X, the fingers go around the front to -X. */
function glove(k, f, shut = false, m = 'frame') {
  if (shut) k.box(.9, 1.1, .8, { m, b: .08 })
  k.at(.44, 0, .02, () => k.box(.52, 1.3, 1.1, { m, b: .14 }))
  k.one(() => { for (const y of [-.42, 0, .42]) { k.at(.08, y, .54, () => k.box(1.0, .4, .42, { m, b: .09 })); k.at(-.38, y, .26, () => k.box(.36, .4, .72, { m, b: .09 })) } })
  k.at(-.08, .34, -.44, () => k.box(.9, .42, .4, { m, b: .1 }), [0, .2, 0])
  // the plate on the back of the hand
  if (f === 'soviet') k.at(.68, 0, 0, () => k.box(.2, .9, .8, { m: 'trim', b: .06 }))
  else if (f === 'allied') outer(k, .66, .5, -.1, () => k.plate([[0, -.42], [1.0, -.42], [1.0, .1], [.5, .55], [0, .55]], .18, { m: 'main', b: .06 }))
  else outer(k, .66, .62, 0, () => k.at(0, 0, 0, () => leaf(k, .8, 1.15, { fold: .08, h: .12, rim: 0 }), [0, PI / 2, 0]))
}
/** The stock, from the root of the gun backwards. l: how long. */
const stock = {
  soviet(k, l) { k.at(0, 0, .15, () => k.rod(.34, .5, { m: 'trim' }), [0, PI, 0]); slice(k, [[-.1, .3], [-l * .5, .24], [-l, .42], [-l, -.95], [-l * .62, -.6], [-.1, -.36]], .56, { m: 'panel', b: .13 }); k.at(0, -.26, -l, () => k.box(.66, 1.5, .26, { m: 'trim', b: .07 })) },
  allied(k, l) { k.at(0, .08, .1, () => k.box(.4, .42, l * 1.8, { m: 'frame', b: .1 })); slice(k, [[-l * .42, .36], [-l, .46], [-l * 1.06, -1.0], [-l * .84, -.92], [-l * .66, -.2], [-l * .42, -.12]], .5, { m: 'main', b: .11 }); k.at(0, .37, -l * .74, () => k.box(.3, .12, l * .34, { m: 'trim', b: .03 })) },
  empire(k, l) { slice(k, [[.1, .26], [-l * .55, .2], [-l * .9, .62], [-l * 1.18, 1.0], [-l * 1.02, -.1], [-l * .9, -.8], [-l * .6, -.42], [.1, -.3]], .5, { m: 'frame', b: .12 }); k.mirror(() => outer(k, .22, 0, -l * .3, () => k.plate(petal(.5, l * .62).map(([x, z]) => [x + .06, -z]), .12, { m: 'main', b: .04 }))); k.lathe([[.4, .06], [.46, .14], [.46, .34], [.38, .42]], { axis: 'z', n: 6, m: 'trim' }) },
}
/** What a heavy gun lies on: a pad on the shoulder, under its lowest side y. */
const cradle = {
  soviet(k, y) { k.at(-.1, y - .1, 1.4, () => { k.box(2.0, .5, 2.4, { m: 'frame', b: .12 }); for (const z of [-.75, .75]) k.at(0, .05, z, () => k.box(2.2, .5, .3, { m: 'trim', b: .06 })) }) },
  allied(k, y) { k.at(-.1, y - .1, 1.3, () => { slice(k, [[-1.4, .25], [1.4, .25], [1.0, -.3], [-.9, -.3]], 1.9, { m: 'frame', b: .12 }); k.at(0, .05, .9, () => k.box(2.1, .4, .3, { m: 'trim', b: .06 })) }) },
  empire(k, y) { k.at(-.1, y - .3, 1.4, () => { k.plate(hexa(2.4, 2.9), .5, { m: 'frame', b: .12 }); k.at(0, .1, 0, () => k.lathe([[1.25, 0], [1.36, .06], [1.36, .24], [1.2, .3]], { n: 6, m: 'trim' })) }) },
}
/** A handle that hangs down from y = 0. */
const handle = {
  soviet(k, l) { k.at(0, -l / 2, 0, () => k.box(.5, l, .56, { m: 'rubber', b: .1 })); k.at(0, -l, 0, () => k.box(.66, .22, .74, { m: 'trim', b: .06 })) },
  allied(k, l) { slice(k, [[.3, 0], [.22, -l], [-.32, -l], [-.3, 0]], .46, { m: 'rubber', b: .1 }); slice(k, [[.36, -l + .1], [.3, -l - .16], [-.42, -l - .16], [-.36, -l + .1]], .56, { m: 'trim', b: .06 }) },
  empire(k, l) { k.lathe([[0, -l - .24], [.4, -l - .16], [.4, -l], [.26, -l + .08], [.3, -.3], [.36, 0]], { n: 6, m: 'frame', hi: [1] }); k.at(0, -l - .3, 0, () => k.lathe([[0, 0], [.2, 0], [.2, .16]], { n: 6, m: 'trim' })) },
}

// ------------------------------------------------------------------ the soldier on foot: what each side wears
// The numbers of the chest count from the waist. The head counts from the neck.
const folk = { soviet: {}, allied: {}, empire: {} }

folk.soviet = {
  bones: { hip: [.92, 4.0], a: 1.62, b: 1.68, shoulder: [2.25, 2.5, 0], neck: 3.05 },
  thigh(k, a) { k.loft([{ y: -a - .1, p: oval(.72, .78, 10) }, { y: -a * .5, p: oval(.98, 1.04, 10) }, { y: .2, p: oval(.86, .95, 10) }], { m: 'panel', soft: true }) },
  shin(k, b) {
    // a tall boot with a turned-down cuff, and an iron knee
    k.loft([{ y: -b, p: oval(.68, .74, 10) }, { y: -b * .55, p: oval(.8, .88, 10) }, { y: -.35, p: oval(.94, 1.0, 10) }, { y: -.12, p: oval(.8, .84, 10) }], { m: 'frame', soft: true })
    k.loft([{ y: -.78, p: oval(1.06, 1.12, 10) }, { y: -.34, p: oval(1.14, 1.2, 10) }, { y: -.24, p: oval(1.02, 1.08, 10), hi: true }], { m: 'panel' })
    front(k, 0, .05, .72, () => { k.plate(shield(1.6, 1.65), .28, { m: 'trim', b: .07 }); k.at(0, .2, 0, () => k.loft([{ y: 0, p: shield(1.25, 1.3) }, { y: .2, p: shield(1.25, 1.3) }, { y: .38, p: shield(.8, .85), hi: true }], { m: 'main' })) }, -.12)
  },
  boot(k, h) {
    const p = both([[.62, -1.2], [.8, -.75], [.8, .1], [.98, .9], [.86, 1.75], [.42, 2.2]]), s = (c, dz = 0, cz = c) => scaled(p, c, cz, 0, dz)
    k.loft([{ y: -h, p: s(.98) }, { y: -h + .36, p: s(1) }], { m: 'rubber' })
    k.loft([{ y: -h + .34, p: s(.92) }, { y: -h + .7, p: s(.92) }, { y: -h + 1.0, p: s(.82, -.16, .72) }, { y: .3, p: s(.78, -.2, .5) }], { m: 'frame', soft: true })
    k.loft([{ y: -h + .3, p: scaled(p, 1.0, .5, 0, 1.12) }, { y: -h + .74, p: scaled(p, .98, .48, 0, 1.12) }, { y: -h + 1.02, p: scaled(p, .74, .34, 0, .96), hi: true }], { m: 'metal', soft: true })
  },
  tail(k) {
    // half of the iron greatcoat: slabs that overlap from front to back, each with a gold hem
    for (const [t, w, l, r] of [[.62, 1.5, 2.2, 1.0], [1.5, 1.75, 2.45, 1.12], [2.5, 1.65, 2.5, 1.02]]) around(k, t, .35, r, () => {
      const p = both([[w * .36, 0], [w * .54, l * .82], [w * .46, l], [0, l * 1.02]])
      k.at(0, -.06, l * .06, () => k.plate(scaled(p, 1.0, 1.02), .2, { m: 'trim', b: .05 })); k.plate(scaled(p, 1, .9), .3, { m: 'main', b: .09 })
    }, .24)
  },
  pelvis(k) {
    k.loft([{ y: -1.1, p: oval(.85, .8, 10) }, { y: -.3, p: oval(1.35, 1.1, 10) }, { y: .3, p: oval(1.4, 1.15, 10) }], { m: 'panel' })
    k.lathe([[1.5, -.12], [1.62, 0], [1.62, .42], [1.5, .54]], { n: 14, m: 'frame', hi: [2] })
    k.at(0, .2, 1.5, () => { k.at(0, 0, 0, () => k.plate(shield(1.1, 1.0), .28, { m: 'trim', b: .07 }), [PI / 2, 0, 0]) })
  },
  torso(k) {
    const p = both([[1.05, -1.3], [1.7, -.95], [1.95, -.1], [1.75, .8], [.95, 1.35], [0, 1.55]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .25, p: s(.8) }, { y: 1.0, p: s(.96) }, { y: 1.9, p: s(1.02) }, { y: 2.6, p: s(.92) }, { y: 3.0, p: s(.66, -.05), hi: true }], { m: 'main', soft: true })
    // the breastplate and the high collar
    front(k, 0, 2.62, 1.22, () => { const q = both([[1.3, 0], [1.42, .75], [1.1, 1.6], [0, 2.05]]); k.at(0, -.05, 0, () => k.plate(scaled(q, 1.1, 1.06, 0, -.05), .26, { m: 'trim', b: .06 })); k.at(0, .1, .02, () => k.loft([{ y: 0, p: q }, { y: .2, p: q }, { y: .42, p: scaled(q, .74, .74, 0, .2), hi: true }], { m: 'panel' })) }, -.06)
    k.loft([{ y: 2.75, p: oval(1.25, 1.2, 12) }, { y: 3.3, p: oval(1.42, 1.36, 12) }, { y: 3.42, p: oval(1.28, 1.24, 12), hi: true }], { m: 'frame' })
  },
  head(k) {
    // a wide cast helmet with a gold rim, and an iron face with one long slit
    const r = (c, dz = 0) => scaled(oval(1.5, 1.66, 16), c, c, 0, dz), h = shield(2.5, 2.7), q = c => scaled(h, c, c, 0, .18), ahead = c => q(c).filter(([, z]) => z > .3)
    k.loft([{ y: -.35, p: q(.7) }, { y: .1, p: q(.98) }, { y: 1.3, p: q(1) }], { m: 'frame' })
    k.loft([{ y: .34, p: ahead(1.03) }, { y: .68, p: ahead(1.03) }], { m: 'glow' })
    k.loft([{ y: .66, p: ahead(1.06) }, { y: .78, p: ahead(1.12) }, { y: 1.02, p: ahead(1.12) }], { m: 'metal' })
    k.at(0, -.22, 1.05, () => k.lathe([[.6, 0], [.6, .5], [.48, .68], [.34, .68], [.34, .54], [0, .54]], { axis: 'z', n: 12, m: 'metal', hi: [2] }), [.22, 0, 0])
    k.mirror(() => k.at(.74, -.26, .85, () => k.lathe([[0, 0], [.36, 0], [.36, .55], [.28, .66], [0, .66]], { axis: 'z', n: 10, m: 'trim', hi: [3] }), [.26, .62, 0]))
    k.at(0, .08, 0, () => {
      k.loft([{ y: .98, p: r(1.06) }, { y: 1.04, p: r(1.2) }, { y: 1.26, p: r(1.18) }, { y: 1.36, p: r(1.05), hi: true }], { m: 'trim' })
      k.loft([{ y: 1.2, p: r(1.06) }, { y: 1.7, p: r(1.0) }, { y: 2.2, p: r(.8, -.04) }, { y: 2.5, p: r(.5, -.08) }, { y: 2.6, p: r(.3, -.1), hi: true }], { m: 'main', soft: true })
      slice(k, [[1.42, 1.5], [1.05, 2.25], [.3, 2.82], [-.7, 2.78], [-1.4, 2.2], [-1.62, 1.4], [-.4, 2.1], [.6, 2.1]], .42, { m: 'main', b: .1 })
      front(k, 0, 1.78, 1.42, () => k.plate(star(.56), .22, { m: 'trim', b: .04 }), -.34, true)
    }, [-.1, 0, 0])
  },
  pad(k) {
    const p = oval(1.35, 1.6, 12, PI / 12), s = (c, dx = 0) => scaled(p, c, c, .5 + dx)
    k.at(0, .05, 0, () => {
      k.loft([{ y: -.85, p: s(1.0) }, { y: -.8, p: s(1.12) }, { y: -.46, p: s(1.12) }, { y: -.36, p: s(1.04), hi: true }], { m: 'trim' })
      cuts(k, s(1.12), -.63, .36, [0, 2, 4])
      k.loft([{ y: -.42, p: s(1.02) }, { y: .1, p: s(1) }, { y: .62, p: s(.8, -.06) }, { y: .95, p: s(.5, -.14) }, { y: 1.02, p: s(.34, -.18), hi: true }], { m: 'main', soft: true })
    }, [0, 0, -.26])
  },
  upper(k, a) { k.loft([{ y: -a, p: oval(.6, .62, 10) }, { y: -a * .4, p: oval(.78, .8, 10) }, { y: .2, p: oval(.7, .7, 10) }], { m: 'panel', soft: true }) },
  fore(k, b) {
    k.lathe([[0, -.55], [.5, -.4], [.7, 0], [.5, .4], [0, .55]], { axis: 'x', n: 10, m: 'panel', soft: true })
    k.loft([{ y: -b * .62, p: oval(.72, .74, 10) }, { y: -.2, p: oval(.62, .64, 10) }], { m: 'panel', soft: true })
    k.loft([{ y: -b + .05, p: oval(.62, .64, 10) }, { y: -b * .5, p: oval(.94, .98, 10) }, { y: -b * .42, p: oval(.84, .88, 10), hi: true }], { m: 'main' })
    k.lathe([[.9, -b * .62], [1.02, -b * .6], [1.02, -b * .48], [.88, -b * .45]], { n: 12, m: 'trim', hi: [2] })
  },
  pack(k) {
    // an iron chest with a round lid, a blanket across it, two flasks at its sides
    const q = rect(2.7, 1.5, .32)
    k.at(0, 0, -1.95, () => {
      k.loft([{ y: .3, p: scaled(q, .9) }, { y: .55, p: q }, { y: 2.3, p: q }, { y: 2.45, p: scaled(q, .92), hi: true }], { m: 'panel' })
      k.mirror(() => { k.at(.72, 1.35, -.72, () => k.box(.4, 2.2, .24, { m: 'trim', b: .06 })); k.at(1.55, .4, .05, () => k.lathe([[0, 0], [.44, 0], [.5, .1], [.5, 1.2], [.3, 1.45], [.22, 1.7], [0, 1.7]], { n: 10, m: 'metal', hi: [2] })) })
      k.at(-1.75, 2.95, -.05, () => { k.lathe([[0, 0], [.52, 0], [.62, .12], [.62, 3.38], [.52, 3.5], [0, 3.5]], { axis: 'x', n: 12, m: 'accent', hi: [2, 4] }); for (const x of [.8, 2.4]) k.at(x, 0, 0, () => k.lathe([[.6, 0], [.72, .04], [.72, .32], [.6, .36]], { axis: 'x', n: 12, m: 'frame' })) })
    })
  },
}

folk.allied = {
  bones: { hip: [.82, 4.25], a: 1.75, b: 1.8, shoulder: [2.1, 2.55, 0], neck: 3.1, waist: 4.65 },
  thigh(k, a) {
    k.loft([{ y: -a, p: oval(.56, .62, 8) }, { y: -a * .4, p: oval(.78, .86, 8) }, { y: .15, p: oval(.76, .82, 8) }], { m: 'frame', soft: true })
    outer(k, .56, .1, -.6, () => k.at(0, 0, 0, () => feathers(k, { l: a * .95, w: .44, h: .22, step: .3, m: ['main', 'main', 'panel'], b: .06 }), [0, PI / 2, 0]), .04)
  },
  shin(k, b) {
    k.loft([{ y: -b, p: oval(.5, .54, 8) }, { y: 0, p: oval(.58, .6, 8) }], { m: 'frame' })
    slice(k, [[.42, .12], [.92, -.2], [.9, -b * .5], [.62, -b + .1], [0, -b + .12], [-.56, -b * .55], [-.5, -.35]], 1.14, { b: .26 })
    // a blade over the knee, a yellow ring at its side
    slice(k, [[.3, -.42], [.96, -.24], [1.12, .3], [1.05, .98], [.6, .6], [.2, .42]], .84, { b: .2 })
    k.at(.52, .02, .05, () => k.lathe([[.52, 0], [.52, .18], [.42, .26], [.24, .26], [.24, .16], [0, .16]], { axis: 'x', n: 14, m: 'trim', hi: [1] }))
  },
  boot(k, h) {
    k.at(0, -h, 0, () => k.plate(both([[.6, -1.15], [.72, -.4], [.8, .8], [.5, 1.8], [0, 2.2]]), .34, { m: 'rubber', b: .05 }))
    slice(k, [[-1.0, -h + .3], [1.95, -h + .3], [1.6, -h + .75], [.7, .15], [.35, .45], [-.55, .4], [-1.15, .1]], 1.3, { m: 'main', b: .24 })
    slice(k, [[1.0, -h + .26], [2.3, -h + .24], [1.9, -h + .66], [1.1, -h + .92]], 1.0, { m: 'metal', b: .16 })
  },
  pelvis(k) {
    k.loft([{ y: -1.0, p: rect(1.2, 1.3, .3) }, { y: -.2, p: rect(2.2, 1.7, .4) }, { y: .5, p: rect(2.1, 1.6, .4) }], { m: 'frame' })
    k.loft([{ y: -.1, p: rect(2.6, 2.0, .5) }, { y: .3, p: rect(2.6, 2.0, .5) }, { y: .38, p: rect(2.4, 1.8, .45), hi: true }], { m: 'panel' })
    slice(k, [[.8, .3], [1.3, .1], [1.1, -.8], [.7, -1.35], [.6, -.4]], .8, { b: .18 })
    // pouches in threes on the left hip
    k.mirror(s => { for (let i = 0; i < 2; i++) k.at(1.22, -.25, .55 - i * .85, () => k.box(.5, .9, .7, { m: s > 0 ? 'main' : 'frame', b: .12 }), [0, 0, .12]) })
  },
  torso(k) {
    const p = both([[.95, -1.15], [1.7, -.85], [1.85, 0], [1.2, .85], [0, 1.5]]), s = (c, dz = 0, cz = c) => scaled(p, c, cz, 0, dz)
    k.loft([{ y: .1, p: rect(1.9, 1.5, .4) }, { y: 1.2, p: rect(2.3, 1.7, .4) }], { m: 'frame' })
    k.loft([{ y: .7, p: s(.62) }, { y: 1.15, p: s(.76, .04) }, { y: 2.05, p: s(1.04, .06) }, { y: 2.6, p: s(.98, -.04) }, { y: 2.95, p: s(.7, -.14), hi: true }], { m: 'main' })
    k.at(.72, 1.95, 1.08, () => { k.lathe([[.5, -.3], [.5, .16], [.4, .24], [.32, .24]], { axis: 'z', n: 16, m: 'frame', hi: [1] }); k.lathe([[.34, .1], [.2, .24], [0, .28]], { axis: 'z', n: 12, m: 'trim', soft: true }) }, [.1, .55, 0])
    // the collar: two blades that rise beside the neck
    k.mirror(() => k.at(.78, 2.6, -.1, () => slice(k, [[.75, 0], [.35, .55], [-1.0, 1.0], [-1.1, .1], [-.5, -.2]], .34, { m: 'panel', b: .09 }), [0, -.12, -.18]))
  },
  head(k) {
    // an eagle's helmet: a yellow beak over a lit visor, the crown swept back in three blades
    const r = (c, cz = c, dz = 0) => scaled(both([[.42, -1.55], [1.0, -1.1], [1.3, -.2], [1.12, .75], [.6, 1.3], [0, 1.45]]), c, cz, 0, dz)
    k.loft([{ y: -.2, p: r(.62, .56) }, { y: .3, p: r(.78, .8, .06) }, { y: .95, p: r(.86, .88, .06) }], { m: 'frame' })
    slice(k, [[.75, -.1], [1.35, .15], [1.36, .55], [.7, .5]], .9, { m: 'panel', b: .14 })
    k.loft([{ y: .42, p: r(.94, .97, .06).filter(([, z]) => z > .3) }, { y: 1.06, p: r(.98, 1.01, .06).filter(([, z]) => z > .3) }], { m: 'glow' })
    k.loft([{ y: 1.0, p: r(1.02) }, { y: 1.3, p: r(1.06, 1.06) }, { y: 1.8, p: r(.92, .94, -.06) }, { y: 2.2, p: r(.58, .66, -.2) }, { y: 2.3, p: r(.42, .5, -.24), hi: true }], { m: 'main' })
    slice(k, [[.6, 1.0], [1.2, 1.02], [1.7, .92], [2.05, .5], [2.3, 1.0], [2.1, 1.4], [1.55, 1.68], [.6, 1.86]], .62, { m: 'trim', b: .16 })
    k.at(0, 1.04, .5, () => k.loft([{ y: 0, p: both([[1.0, 0], [.86, .7], [.3, 1.35], [0, 1.6]]) }, { y: .22, p: both([[1.04, 0], [.88, .66], [.3, 1.25], [0, 1.45]]) }, { y: .5, p: both([[.8, 0], [.6, .4], [.2, .85], [0, 1.0]]), hi: true }], { m: 'trim' }))
    k.mirror(() => {
      k.loft([{ y: .1, p: scaled(rect(.5, .95, .16), 1, 1, 1.02, -.1) }, { y: .95, p: scaled(rect(.5, 1.0, .16), 1, 1, 1.14, -.1) }], { m: 'main' })
      k.at(1.22, .62, -.1, () => k.lathe([[.4, 0], [.4, .14], [.3, .22], [.18, .22], [.18, .14], [0, .14]], { axis: 'x', n: 14, m: 'trim', hi: [1] }))
      // one broad wing on each side of the crown, its end cut in three steps
      k.at(1.02, 1.1, .15, () => slice(k, [[.75, 0], [.2, .56], [-1.0, .82], [-2.8, 1.02], [-2.36, .6], [-2.16, .58], [-1.86, .2], [-1.66, .18], [-1.36, -.16], [-.2, -.16]], .3, { b: .09 }), [0, -.16, -.16])
    })
    slice(k, [[.9, 1.9], [.3, 2.42], [-.7, 2.6], [-1.9, 2.5], [-1.5, 1.9], [-.5, 2.0]], .34, { m: 'panel', b: .09 })
  },
  pad(k) {
    // a short wing: one plate with its back edge cut in three steps, over a round joint
    const w = [[-.55, 1.05], [.35, 1.3], [1.25, .55], [1.75, -.6], [1.95, -1.9], [1.4, -1.35], [1.3, -2.05], [.75, -1.5], [.62, -2.05], [.0, -1.35], [-.55, -1.1]]
    k.lathe([[0, -.4], [.78, -.4], [.86, -.3], [.86, .7], [.76, .8], [0, .8]], { axis: 'x', n: 14, m: 'frame', hi: [3] })
    k.at(.2, .5, 0, () => {
      k.loft([{ y: -.34, p: scaled(w, .96) }, { y: -.02, p: w }, { y: .14, p: w }, { y: .24, p: inset(w, .12), hi: true }, { y: .52, p: scaled(w, .5, .48, .1, .1) }], { m: 'main' })
      k.at(.4, .46, .15, () => k.plate(both([[0, .62], [.34, .1], [.22, -.75], [0, -.5]]), .16, { m: 'trim', b: .04 }), [.04, -.3, 0])
    }, [.06, 0, -.34])
  },
  upper(k, a) { k.loft([{ y: -a, p: oval(.48, .5, 8) }, { y: 0, p: oval(.6, .62, 8) }], { m: 'frame' }); k.at(0, -a * .5, 0, () => k.lathe([[.62, 0], [.68, .06], [.68, .3], [.62, .36]], { n: 8, m: 'panel' })) },
  fore(k, b) {
    k.lathe([[0, -.42], [.46, -.42], [.54, -.34], [.54, .34], [.46, .42], [0, .42]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] })
    k.loft([{ y: -b, p: oval(.44, .46, 8) }, { y: 0, p: oval(.5, .5, 8) }], { m: 'frame' })
    slice(k, [[-.62, -b + .1], [-.7, -.62], [.3, -.3], [1.1, .55], [.92, -.3], [.86, -b * .6], [.62, -b + .1]], 1.2, { b: .24 })
  },
  pack(k) {
    // a round turbine in a ring, between two swept fins
    k.at(0, 1.75, -1.35, () => {
      k.at(0, -.1, .1, () => k.box(2.1, 2.1, .9, { m: 'frame', b: .2 }))
      k.at(0, .05, -.2, () => { k.lathe([[1.3, 0], [1.42, .12], [1.42, .62], [1.26, .8], [1.02, .8], [.96, .55], [0, .55]], { n: 20, m: 'main', hi: [2] }); k.lathe([[.98, .6], [.98, .74], [.84, .78], [.84, .6]], { n: 20, m: 'trim' }); k.one(() => { for (let i = 0; i < 3; i++) k.at(0, .56, -.4 + i * .4, () => k.box(1.3, .14, .18, { m: 'ink', b: 0 })) }) }, [-PI / 2, 0, 0])
      k.mirror(() => k.at(1.05, .55, -.25, () => slice(k, [[.3, -.7], [-.4, -.9], [-1.7, .9], [-1.1, .85], [.2, .5]], .3, { m: 'main', b: .09 }), [0, -.5, -.42]))
    })
  },
}

folk.empire = {
  bones: { hip: [.78, 4.25], a: 1.75, b: 1.8, shoulder: [2.0, 2.5, 0], neck: 3.0, waist: 4.65 },
  thigh(k, a) { k.loft([{ y: -a - .15, p: oval(.86, .9, 6) }, { y: -a * .55, p: oval(1.0, 1.05, 6) }, { y: .2, p: oval(.78, .84, 6) }], { m: 'panel' }) },
  shin(k, b) {
    k.loft([{ y: -b, p: oval(.48, .52, 6) }, { y: -.3, p: oval(.66, .7, 6) }, { y: .1, p: oval(.6, .64, 6) }], { m: 'frame' })
    front(k, 0, -b + .16, .5, () => leaf(k, 1.25, b + .75, { fold: .2 }), .06, true)
    k.at(0, -b * .62, 0, () => k.lathe([[.72, 0], [.8, .06], [.8, .26], [.72, .32]], { n: 6, m: 'trim' }))
  },
  boot(k, h) {
    // a split toe on a dark sole, the tips turned up
    k.at(0, -h, 0, () => k.plate(both([[.5, -1.05], [.68, -.3], [.8, .8], [.7, 1.6], [.2, 1.75], [0, 1.3]]), .3, { m: 'rubber', b: .05 }))
    k.mirror(() => k.at(.36, 0, 0, () => slice(k, [[-1.0, -h + .26], [1.6, -h + .26], [2.25, -h + .78], [1.5, -h + .86], [.55, .12], [.3, .4], [-.55, .36], [-.95, 0]], .68, { m: 'frame', b: .16 }), [0, .08, 0]))
    front(k, 0, .28, .36, () => leaf(k, .95, 1.35, { fold: .12, h: .12 }), -.82)
  },
  tail(k) {
    // half of the skirt: petals in two rows
    around(k, .52, .1, .95, () => leaf(k, 1.25, 2.25, { fold: .12, rim: .24 }), .34); around(k, 1.55, .1, 1.0, () => leaf(k, 1.35, 2.3, { fold: .12, rim: .24 }), .42); around(k, 2.62, .1, .95, () => leaf(k, 1.35, 2.4, { fold: .12, rim: .24 }), .34)
  },
  pelvis(k) {
    k.loft([{ y: -.9, p: hexa(1.4, 1.5) }, { y: 0, p: hexa(1.9, 1.9) }, { y: .6, p: hexa(1.7, 1.7) }], { m: 'frame' })
    // the short upper row of the skirt, and a red sash with its knot
    k.around(5, () => k.at(0, .38, .92, () => leaf(k, 1.1, 1.15, { fold: .1, rim: .2 }), [PI / 2 - .62, 0, 0]), 0)
    k.lathe([[1.08, .2], [1.2, .3], [1.2, .62], [1.06, .74]], { n: 6, from: 0, m: 'trim', hi: [2] })
  },
  torso(k) {
    const p = both([[.75, -1.2], [1.7, -.65], [1.75, .25], [.95, 1.1], [0, 1.35]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .2, p: hexa(1.7, 1.7) }, { y: 1.0, p: hexa(2.0, 1.9) }], { m: 'frame' })
    k.loft([{ y: .75, p: s(.62) }, { y: 1.3, p: s(.84, .04) }, { y: 2.2, p: s(1.04, .04) }, { y: 2.36, p: s(1.0, .02), hi: true }, { y: 2.8, p: s(.66, -.1) }], { m: 'frame' })
    k.mirror(() => k.at(.1, 2.42, 1.2, () => k.plate([[0, 0], [1.25, 0], [1.3, .5], [.95, 1.3], [.36, 1.75], [0, 1.45]], .3, { b: .1 }), [PI / 2 + .1, .28, 0]))
    front(k, 0, 1.75, 1.36, () => { k.plate(hexa(1.1, 1.14), .24, { m: 'accent', b: .06 }); k.at(0, .24, 0, () => k.one(() => flower(k, .54, .12)), [0, PI, 0]) }, .1)
    k.loft([{ y: 2.6, p: hexa(1.9, 1.9) }, { y: 3.1, p: hexa(2.2, 2.2) }, { y: 3.2, p: hexa(1.9, 1.9), hi: true }], { m: 'main' })
  },
  head(k, small) {
    // a dark mask with lit eyes under a helmet that opens like the flower, and a tall red crest
    k.loft([{ y: -.2, p: hexa(1.2, 1.4) }, { y: .35, p: hexa(1.9, 2.1) }, { y: 1.3, p: hexa(2.1, 2.2) }], { m: 'frame' })
    k.mirror(() => k.at(.47, .82, .9, () => k.box(.76, .3, .2, { m: 'glow', b: .03 }), [0, .52, .2]))
    front(k, 0, .52, 1.0, () => k.plate(both([[.5, 0], [.64, .4], [.3, .85], [0, .7]]), .26, { m: 'main', b: .07 }), .1)
    for (let i = 0; i < 5; i++) { const t = PI + (i - 2) * PI * .4, far = Math.abs(i - 2) === 2, l = small ? 1.4 : 1.8; k.at(0, 1.5, 0, () => k.at(0, 0, .55, () => leaf(k, far ? 1.5 : 1.66, far ? l * .84 : l, { fold: .16, h: .15, rim: .36 }), [far ? (small ? -.5 : -.32) : .32, 0, 0]), [0, t, 0]) }
    k.lathe([[1.05, 1.4], [1.1, 1.68], [.84, 2.15], [.42, 2.45], [0, 2.52]], { n: 6, from: 0, m: 'panel', hi: [3] })
    k.at(0, 2.4, 0, () => k.lathe([[.34, 0], [.42, .12], [.36, .34], [0, .44]], { n: 6, m: 'trim', hi: [2] }))
    k.at(0, 1.5, 1.0, () => k.lathe([[.4, -.2], [.4, .1], [.26, .24], [0, .24]], { axis: 'z', n: 6, m: 'trim', hi: [1] }))
    k.mirror(() => k.at(.1, 1.72, 1.02, () => k.plate([[-.08, .1], [.34, 0], [.72, 1.0], [1.24, 2.1], [.52, 1.5], [.02, .8]].map(([x, z]) => [x, -z]), .26, { m: 'trim', b: .07 }), [PI / 2 - .3, 0, 0]))
  },
  pad(k) {
    for (let i = 0; i < 3; i++) {
      const w = 2.0 - i * .1, l = 1.2, q = [[-w * .42, 0], [w * .42, 0], [w * .54, l * .72], [w * .3, l], [0, l * .84], [-w * .3, l], [-w * .54, l * .72]]
      k.at(-.05 + i * .46, .6 - i * .52, 0, () => k.at(0, 0, 0, () => { k.at(0, -.1, 0, () => k.plate(scaled(q, 1.12, 1.1, 0, -.03), .2, { m: 'frame', b: .06 })); k.at(0, .08, 0, () => k.plate(q, .22, { m: 'main', b: .08 })) }, [0, PI / 2, 0]), [0, 0, -.42 - i * .24])
    }
    k.at(.16, .66, 0, () => k.lathe([[.4, -.1], [.4, .18], [.26, .32], [0, .32]], { n: 6, m: 'trim', hi: [1] }), [0, 0, -.35])
  },
  upper(k, a) { k.loft([{ y: -a, p: oval(.56, .58, 6) }, { y: -a * .45, p: oval(.74, .76, 6) }, { y: .1, p: oval(.62, .62, 6) }], { m: 'panel' }) },
  fore(k, b) {
    k.lathe([[0, -.42], [.42, -.42], [.52, -.32], [.52, .32], [.42, .42], [0, .42]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
    k.loft([{ y: -b, p: oval(.46, .48, 6) }, { y: -b * .5, p: oval(.62, .64, 6) }, { y: 0, p: oval(.5, .5, 6) }], { m: 'frame' })
    front(k, 0, -b + .1, .42, () => leaf(k, 1.15, b + .35, { fold: .18, rim: .24 }), .08, true)
  },
  pack(k) {
    // a hexagonal lantern case, two petals folded down over it like wings at rest
    k.at(0, .5, -1.55, () => { k.lathe([[.8, 0], [.98, .16], [.98, 2.1], [.8, 2.3], [0, 2.3]], { n: 6, from: 0, m: 'frame', hi: [2] }); k.at(0, 2.26, 0, () => k.lathe([[.5, 0], [.5, .3], [.3, .5], [0, .5]], { n: 6, from: 0, m: 'trim', hi: [2] })) })
    k.mirror(() => k.at(.35, 2.55, -1.85, () => leaf(k, 1.5, 3.3, { fold: .2, m: 'panel' }), [.95, PI - .42, .1]))
  },
}

// ------------------------------------------------------------------ what flies: worn on the back, whose surface is z = 0
const flame = (k, r, l) => k.lathe([[0, 0], [r, 0], [r * .92, -l * .3], [r * .5, -l * .72], [0, -l]], { n: 10, m: 'glow' })
const jets = {
  /** Two fat boiler tanks with gold nozzles. */
  soviet(k) {
    k.at(0, .1, -.3, () => k.box(2.5, 2.6, .7, { m: 'frame', b: .14 }))
    k.mirror(() => k.at(1.12, 0, -1.2, () => {
      k.lathe([[0, -1.7], [.62, -1.66], [.96, -1.3], [1.0, -1.1], [1.0, 1.1], [.84, 1.5], [.5, 1.8], [0, 1.9]], { n: 14, m: 'main', soft: true })
      for (const y of [-.95, .55]) k.at(0, y, 0, () => k.lathe([[1.0, 0], [1.14, .05], [1.14, .38], [1.0, .43]], { n: 14, m: 'trim', hi: [2] }))
      k.at(0, 1.8, 0, () => { k.lathe([[.3, 0], [.3, .3], [0, .3]], { n: 8, m: 'metal' }); k.lathe([[.5, .26], [.5, .46], [.4, .5], [0, .5]], { n: 10, m: 'trim', hi: [1] }) })
      k.at(0, -1.55, 0, () => { k.lathe([[.5, .1], [.46, -.3], [.62, -.7], [.92, -1.15], [.78, -1.15], [.4, -.7]], { n: 14, m: 'trim', hi: [3] }); k.at(0, -.95, 0, () => flame(k, .64, 2.1)) })
    }))
    // the pipe that joins them, with a round valve
    k.tube([[-1.1, 1.2, -2.1], [-.6, 1.75, -2.4], [.6, 1.75, -2.4], [1.1, 1.2, -2.1]], .2, { m: 'metal', step: 3 }); k.at(0, .1, -1.9, () => { k.box(.6, 1.6, .5, { m: 'frame', b: .1 }); k.lathe([[.62, -.3], [.62, -.46], [.5, -.54], [.3, -.54], [.3, -.4], [0, -.4]], { axis: 'z', n: 12, m: 'trim' }) })
  },
  /** Two wings of broad feathers, with an engine at the root of each. */
  allied(k) {
    k.at(0, .1, -.5, () => k.box(1.9, 2.6, 1.1, { m: 'frame', b: .24 }))
    k.at(0, .7, -1.05, () => { k.lathe([[.66, 0], [.66, -.22], [.54, -.32], [.4, -.32], [.4, -.2], [0, -.2]].map(([r, z]) => [r, z]), { axis: 'z', n: 16, m: 'trim' }) })
    k.mirror(() => {
      k.at(1.0, -.2, -.8, () => {
        k.lathe([[0, 1.2], [.42, 1.12], [.64, .7], [.68, -.7], [.56, -1.0]], { n: 14, m: 'main', soft: true }); k.lathe([[.6, -.9], [.6, -1.15], [.8, -1.7], [.66, -1.7], [.44, -1.2]], { n: 14, m: 'metal', hi: [2] }); k.at(0, -1.45, 0, () => flame(k, .54, 1.7))
      }, [.12, 0, .16])
      k.at(.8, 1.0, -.7, () => {
        // the longest feather leads, each next one is shorter and lies lower
        for (let i = 0; i < 5; i++) { const w = 1.3, l = [6.0, 5.6, 4.9, 4.0, 3.0][i]; k.at(0, -i * .16, 0, () => k.plate([[-w * .3, .3], [w * .3, .3], [w * .5, l * .55], [w * .5, l - w * 1.05], [-w * .5, l], [-w * .5, l * .55]], .3, { m: ['main', 'main', 'trim', 'main', 'panel'][i], b: .09, low: true }), [0, 1.56 + i * .3, 0]) }
        k.at(0, .22, 0, () => k.at(0, 0, .2, () => k.plate([[-.42, 0], [.5, 0], [.42, 2.8], [-.1, 3.6], [-.42, 3.1]], .36, { m: 'frame', b: .1, low: true }), [0, 1.6, 0]))
        k.at(.1, .4, 0, () => k.lathe([[.62, -.3], [.62, .16], [.5, .28], [.3, .28], [.3, .2], [0, .2]], { n: 14, m: 'trim', hi: [2] }))
      }, [0, 0, .5])
    })
  },
  /** A fan of petals behind the head, and three bells that burn below it. */
  empire(k) {
    k.at(0, -.1, -.15, () => k.at(0, 0, 0, () => k.lathe([[1.15, 0], [1.3, .2], [1.3, .8], [1.0, 1.1], [0, 1.1]], { n: 6, m: 'frame', hi: [2] }), [-PI / 2, 0, 0]))
    k.at(0, .5, -.75, () => { for (const i of [-2, 2, -1, 1, 0]) k.at(0, .1 * (2 - Math.abs(i)), 0, () => k.at(0, 0, .4, () => leaf(k, 1.75, 3.7 - Math.abs(i) * .25, { fold: .2, h: .18, rim: .34, m: i % 2 ? 'panel' : 'main' }), [0, 0, 0]), [0, i * .56, 0]) }, [-.82, PI, 0])
    k.at(0, .2, -1.2, () => k.at(0, 0, 0, () => k.one(() => flower(k, .8, .2)), [-PI / 2, 0, 0]))
    for (const x of [-1, 0, 1]) k.at(x * .95, -1.0 - (x ? 0 : .3), -.75, () => { k.lathe([[.3, .3], [.44, -.1], [.4, -.35], [.7, -1.0], [.56, -1.0], [.3, -.4]], { n: 6, m: 'trim', hi: [3] }); k.at(0, -.8, 0, () => flame(k, .46, 1.6)) }, [.12, 0, x * .26])
  },
}

// ------------------------------------------------------------------ the soldier on foot
export const FOLK = { scale: .3, back: -1.1, foot: [1.55, 1.15, -.85], h: 1.0, waist: 4.45, chest: .42, arm: [2.25, 2.35], stride: 5.4, lift: .7, toe: 2.35, float: 3.2 }

bodies.humanoid = (rig, u) => {
  const f = sideOf(u.side), D = folk[f], o = { ...FOLK, ...D.bones, ...(SHOULDER[u.main] ? { chest: -.26 } : {}) }, p = person(rig, u, o, D); p.rig = rig
  p.wear('body', p.hips, 1, k => D.pelvis(k)); p.wear('turret', p.chest, 1, k => D.torso(k)); p.wear('turret', p.chest, 1, k => (p.fly ? k.at(0, 1.5, o.back, () => jets[f](k)) : D.pack(k)))
  const head = rig.node(p.tur, [.05, o.neck, .1], [.06, .1, 0]); p.wear('turret', head, 1, k => D.head(k))
  for (const s of [1, -1]) p.wear('turret', rig.node(p.chest, [s * o.shoulder[0], o.shoulder[1] + .1, 0]), s, k => D.pad(k, s))
  const place = armed(rig, u, p, o, D, f)
  rig.tick.push(m => { const go = clamp(m.moving ?? 0, 0, 1); place(m, go, p.step(m, go)) })
  rig.sockets = {
    ...place.sockets, roof: { node: head, at: [0, D.top ?? 2.6, -.1], scale: .7 }, front: { node: p.chest, at: [.45, 1.95, 1.6], scale: .55 },
    ...behind(rig, u, p, .7, .55), sides: { node: p.chest, at: [3.7, 2.4, 0], scale: .55 }, drive: boots(p, [1.0, .1, 0], .5),
  }
  return { tur: p.tur }
}

/** Puts the gun in both hands, and the arms behind it. Returns the function that poses them, with the sockets of the guns. */
function armed(rig, u, p, o, D, f) {
  const v = new Vector3(), out = (node, at) => () => v.set(...at).applyQuaternion(node.quaternion).add(node.position).clone()
  if (!u.main) {
    // bare hands: two fists, one a little in front of the other
    const hold = rig.node(p.tur), arms = [[1, [2.7, -.35, .5]], [-1, [-2.6, .1, 1.35]]].map(([s, at]) => { p.wear('turret', rig.node(hold, at, [PI / 2 - .3, -s * .1, s * .12]), s, k => glove(k, f, true)); return arm(p, s, o, D, out(hold, [at[0], at[1] + .5, at[2] - .2]), [s * .8, -.3, -.9]) })
    const place = (m, go, sw) => { hold.rotation.x = 0; for (const a of arms) a() }
    place.sockets = { main: { node: hold, at: [-2.6, .1, 1.35], scale: .345 / p.S } }
    return place
  }
  const fit = holdOf(u.main, f, p.S), at = z => section(u.main, f, fit, z), high = fit.shoulder
  // a heavy box lies on the left shoulder, so that the face stays free; every other gun is held at the right hip
  const rest = high ? [o.shoulder[0] + .3, o.shoulder[1] + 1.35, -1.5] : [-1.3, .9, 1.85], hold = rig.node(p.tur, rest, high ? [-.06, -.04, 0] : [.03, .14, 0]), tip = hold.rotation.x
  // where the hands are: one on a handle under the gun, the other under the fore part
  const z1 = high ? 2.5 : .85, a = at(z1), z2 = high ? 3.7 : 2.45, b = at(z2), wide = b.left - b.right > 1.7 || high, L = 1.35, x2 = high ? -1.25 : 0
  p.wear('turret', hold, 1, k => {
    k.at(high ? .3 : 0, a.lo + .12, z1, () => handle[f](k, L), [.12, 0, 0])
    if (high) cradle[f](k, at(1.4).lo); else stock[f](k, 2.3)
    if (wide) k.at(x2, b.lo + .12, z2, () => handle[f](k, L))
  })
  const right = [high ? .3 : 0, a.lo - .62, z1 - .05], left = wide ? [x2, b.lo - .62, z2] : [.12, b.lo - .3, z2], s = high ? 1 : -1
  p.wear('turret', rig.node(hold, right, [.12, 0, 0]), s, k => glove(k, f))
  const lh = rig.node(hold, left); if (!wide) { const x = new Vector3(.62, -.78, 0), y = new Vector3(0, 0, 1); lh.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x, y, x.clone().cross(y))) }
  p.wear('turret', lh, -s, k => glove(k, f))
  const arms = [arm(p, s, o, D, out(hold, [right[0] + s * .1, right[1] - .05, right[2] - .55]), high ? [.7, -1, -.2] : [-.75, -.35, -1]), arm(p, -s, o, D, out(hold, wide ? [left[0] - s * .15, left[1] - .1, left[2] - .5] : [left[0] + .5, left[1] - .35, left[2] - .15]), [-s * .8, -1, -.3])]
  const place = (m, go, sw) => {
    const kick = m.kick ?? 0
    hold.position.set(rest[0] + sw * .1, rest[1] + Math.abs(sw) * .12 + kick * .12, rest[2] - kick * .55); hold.rotation.x = tip - kick * .1 + Math.abs(sw) * .03
    for (const x of arms) x()
  }
  place.sockets = {
    main: { node: hold, at: fit.at, rot: [fit.rot, 0, 0], scale: fit.k }, coax: { node: hold, at: high ? [at(2.8).left + .1, a.lo + .5, 2.2] : [at(3.3).right - .3, -.5, 2.9], scale: .72 },
    secondary: { node: p.chest, at: [high ? -.95 : .95, .1, -2.4], rot: [-1.2, .5, 0], scale: .7 },
  }
  return place
}

// ------------------------------------------------------------------ the power suit: what each side wears
// The numbers of the chest count from the waist. A forearm runs along +Z from the elbow, and the gun sits at its end.
const suit = { soviet: {}, allied: {}, empire: {} }

suit.soviet = {
  bones: { shoulder: [3.15, 3.25, -.1], neck: 4.2, top: 1.32 },
  thigh(k, a) { k.loft([{ y: -a, p: oval(.95, 1.0, 10) }, { y: -a * .3, p: oval(1.22, 1.28, 10) }, { y: .5, p: oval(1.05, 1.1, 10) }], { m: 'frame', soft: true }) },
  shin(k, b) {
    // a leg like a bell, with a gold lip at its foot
    const s = shield(2.5, 2.6), c = (x, dz = 0) => scaled(s, x, x, 0, dz)
    k.loft([{ y: -b + .1, p: c(1.04) }, { y: -b * .5, p: c(.98) }, { y: .1, p: c(.86) }, { y: .45, p: c(.62), hi: true }], { m: 'main', soft: true })
    k.loft([{ y: -b - .1, p: c(1.06) }, { y: -b + .14, p: c(1.15) }, { y: -b + .3, p: c(1.06), hi: true }], { m: 'trim' })
    front(k, 0, .1, .98, () => { k.plate(shield(1.5, 1.5), .3, { m: 'panel', b: .08 }); k.bolts([[-.42, .3, -.36], [.42, .3, -.36], [-.42, .3, .14], [.42, .3, .14]], .12, { m: 'trim' }) }, -.1)
  },
  boot(k, h) {
    const p = both([[1.0, -1.35], [1.3, -.8], [1.3, .5], [1.15, 1.4], [.55, 1.95]])
    k.loft([{ y: -h, p: scaled(p, .98) }, { y: -h + .34, p }], { m: 'rubber' })
    k.loft([{ y: -h + .3, p: scaled(p, .94) }, { y: -h + .66, p: scaled(p, .92) }, { y: .1, p: scaled(p, .74, .62, 0, -.1) }], { m: 'frame', soft: true })
    for (const [x, t] of [[-.56, -.16], [.56, .16]]) k.at(x, -h + .44, 1.42, () => k.box(.96, .8, 1.1, { m: 'metal', b: .16 }), [0, t, 0])
  },
  pelvis(k) {
    k.loft([{ y: -1.2, p: shield(1.7, 1.7) }, { y: -.3, p: shield(3.1, 2.6) }, { y: .4, p: shield(3.3, 2.8) }], { m: 'frame' })
    front(k, 0, .3, 1.3, () => { k.plate(both([[.85, 0], [.95, .8], [.5, 1.35], [0, 1.5]]), .34, { m: 'main', b: .1 }); k.at(0, .3, .6, () => k.plate(star(.42), .12, { m: 'trim', b: .02 }), [0, PI, 0]) }, -.1)
  },
  torso(k) {
    // a boiler with a hatch in front: the person climbs in there
    const p = both([[1.5, -1.9], [2.55, -1.35], [2.85, -.1], [2.5, 1.15], [1.35, 1.9], [0, 2.15]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .15, p: s(.66) }, { y: .5, p: s(.72) }, { y: .6, p: s(.68), hi: true }], { m: 'trim' })
    k.loft([{ y: .4, p: s(.66) }, { y: 1.0, p: s(.88) }, { y: 2.0, p: s(1.02) }, { y: 3.0, p: s(.98) }, { y: 3.65, p: s(.8, -.1) }, { y: 3.85, p: s(.68, -.14), hi: true }], { m: 'main', soft: true })
    front(k, 0, 1.75, 1.95, () => {
      k.lathe([[1.2, -.3], [1.2, .12], [1.08, .24], [.95, .24]], { n: 16, m: 'trim', hi: [1] }); k.lathe([[1.0, .1], [.8, .3], [0, .36]], { n: 16, m: 'panel', soft: true })
      // the wheel that locks it
      k.lathe([[.62, .5], [.7, .42], [.62, .62], [.52, .52]], { n: 14, m: 'metal' }); k.one(() => { for (const t of [0, PI / 3, -PI / 3]) k.at(0, .5, 0, () => k.box(1.24, .16, .2, { m: 'metal', b: .03 }), [0, t, 0]) }); k.lathe([[.22, .3], [.22, .7], [0, .74]], { n: 10, m: 'trim' })
    }, -.02)
    // the collar the head sinks in
    k.at(0, 3.45, .25, () => { k.lathe([[1.75, 0], [1.9, .12], [1.9, .62], [1.72, .8], [1.45, .8], [1.4, .4]], { n: 18, m: 'trim', hi: [2] }); cuts(k, oval(1.9, 1.9, 12, PI / 12), .38, .4, [1, 3, 5, 7, 9, 11]) }, [.16, 0, 0])
  },
  head(k) { k.at(0, -.5, .15, () => folk.soviet.head(k), [0, 0, 0], .88) },
  pad(k) {
    const p = oval(1.75, 2.0, 12, PI / 12), s = (c, dx = 0) => scaled(p, c, c, .55 + dx)
    k.lathe([[0, -.9], [.9, -.9], [.9, .8], [0, .8]], { axis: 'x', n: 12, m: 'frame' })
    k.at(0, .1, 0, () => {
      k.loft([{ y: -.95, p: s(1.0) }, { y: -.88, p: s(1.1) }, { y: -.5, p: s(1.1) }, { y: -.38, p: s(1.03), hi: true }], { m: 'trim' }); cuts(k, s(1.1), -.69, .4, [0, 2, 4])
      k.loft([{ y: -.44, p: s(1.01) }, { y: .15, p: s(.99) }, { y: .82, p: s(.8, -.08) }, { y: 1.2, p: s(.52, -.16) }, { y: 1.3, p: s(.36, -.2), hi: true }], { m: 'main', soft: true })
      for (const t of [.5, 1.2, 1.94, 2.64]) k.at(.45 + Math.sin(t) * 1.36, .72, Math.cos(t) * 1.52, () => k.bolts([[0, 0, 0]], .16, { dir: 'z', m: 'trim' }), [0, t, 0])
    }, [0, 0, -.2])
  },
  upper(k, a) { k.loft([{ y: -a, p: oval(.78, .8, 10) }, { y: 0, p: oval(.95, .95, 10) }], { m: 'frame' }); for (const y of [-a * .75, -a * .5]) k.at(0, y, 0, () => k.lathe([[.86, 0], [1.0, .06], [1.0, .28], [.88, .34]], { n: 12, m: 'metal' })) },
  fore(k) {
    k.lathe([[0, -.95], [.8, -.95], [.92, -.8], [.92, .8], [.8, .95], [0, .95]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); pin(k, .9, .5)
    const q = rect(2.3, 2.3, .62), r = c => scaled(q, c)
    k.at(0, 0, .1, () => {
      k.loft([{ y: -.1, p: r(.62) }, { y: .5, p: r(.94) }, { y: 1.75, p: r(1.06) }, { y: 1.95, p: r(.98), hi: true }], { m: 'main' })
      k.loft([{ y: 1.88, p: r(1.0) }, { y: 2.3, p: r(1.0) }, { y: 2.42, p: r(.9), hi: true }], { m: 'trim' })
      outer(k, 1.12, 0, 0, () => k.at(0, 0, 0, () => { k.at(0, 0, 0, () => k.box(1.3, .3, 1.2, { m: 'panel', b: .08 })); k.bolts([[-.42, .15, -.4], [.42, .15, -.4], [-.42, .15, .4], [.42, .15, .4]], .13, { m: 'trim' }) }, [-PI / 2, 0, 0]))
    }, [PI / 2, 0, 0])
  },
  hand(k) {
    k.at(0, 0, 2.55, () => k.box(1.7, 1.5, .8, { m: 'frame', b: .18 }))
    k.one(() => { for (const x of [-.58, 0, .58]) { k.at(x, .5, 3.3, () => k.box(.52, .62, 1.1, { m: 'metal', b: .12 }), [.25, 0, 0]); k.at(x, -.08, 3.78, () => k.box(.5, 1.0, .54, { m: 'metal', b: .12 }), [.2, 0, 0]) } })
    k.at(-.85, -.4, 3.2, () => k.box(.52, .56, 1.1, { m: 'metal', b: .12 }), [0, .3, 0])
  },
  pack(k) {
    // the hump of the boiler with two stacks
    k.at(0, .2, -1.6, () => {
      k.lathe([[0, -1.7], [1.05, -1.7], [1.35, -1.35], [1.35, 1.35], [1.05, 1.7], [0, 1.7]], { axis: 'x', n: 14, m: 'panel', hi: [2, 4] })
      for (const x of [-.95, .7]) k.at(x, 0, 0, () => k.lathe([[1.3, 0], [1.45, .04], [1.45, .26], [1.3, .3]], { axis: 'x', n: 14, m: 'trim' }))
      k.mirror(() => k.at(1.25, .9, .15, () => { k.lathe([[.5, 0], [.46, 1.5], [.64, 1.6], [.64, 2.2], [.46, 2.2]], { n: 12, m: 'metal', hi: [2] }); k.lathe([[.47, 2.2], [.47, 1.9], [0, 1.9]], { n: 12, m: 'ink' }) }, [-.3, 0, -.22]))
    })
  },
}

suit.allied = {
  bones: { shoulder: [3.05, 3.25, -.2], neck: 4.25, top: 1.72 },
  thigh(k, a) {
    k.loft([{ y: -a, p: rect(1.3, 1.4, .35) }, { y: .4, p: rect(1.6, 1.7, .4) }], { m: 'frame' })
    slice(k, [[.5, .7], [1.2, .35], [1.15, -a * .6], [.6, -a + .1], [-.2, -a * .7], [-.5, .3]], 1.7, { b: .3 })
  },
  shin(k, b) {
    k.lathe([[0, -.8], [.72, -.8], [.82, -.7], [.82, .7], [.72, .8], [0, .8]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] })
    k.at(.72, 0, 0, () => { k.lathe([[.86, 0], [.86, .2], [.72, .32], [.5, .32], [.5, .2], [0, .2]], { axis: 'x', n: 18, m: 'trim', hi: [1] }) })
    slice(k, [[.2, -.5], [1.05, -.75], [1.35, .1], [1.15, 1.05], [.6, .55]], 1.0, { b: .24 })
    k.loft([{ y: -b - .2, p: both([[.95, -1.0], [1.2, -.2], [.95, .8], [0, 1.45]]) }, { y: -b * .5, p: both([[.9, -.95], [1.1, -.2], [.86, .72], [0, 1.25]]) }, { y: -.45, p: both([[.7, -.7], [.8, -.1], [.6, .5], [0, .8]]), hi: true }], { m: 'main' })
    // two blades on the calf
    for (let i = 0; i < 2; i++) k.at(.55 - i * .1, 0, 0, () => slice(k, [[-.3, -.35 - i * .5], [-1.35 + i * .1, .35 - i * .55], [-1.5 + i * .2, -.3 - i * .5], [-.6, -1.1 - i * .3]], .34, { m: i ? 'panel' : 'main', b: .09 }))
  },
  boot(k, h) {
    k.at(0, -h, 0, () => k.plate(both([[.9, -1.3], [1.15, -.3], [1.15, .9], [.6, 2.1], [0, 2.4]]), .36, { m: 'rubber', b: .05 }))
    slice(k, [[-1.2, -h + .3], [1.7, -h + .3], [1.3, -h + .8], [.6, .3], [-.7, .3], [-1.4, .05]], 2.0, { b: .34 })
    k.mirror(() => k.at(.5, 0, 0, () => slice(k, [[1.0, -h + .26], [2.5, -h + .2], [1.9, -h + .7], [1.0, -h + .95]], .8, { m: 'metal', b: .16 }), [0, .1, 0]))
  },
  pelvis(k) {
    k.loft([{ y: -1.1, p: rect(1.6, 1.6, .4) }, { y: -.2, p: rect(2.8, 2.2, .6) }, { y: .5, p: rect(2.7, 2.1, .6) }], { m: 'frame' })
    slice(k, [[.9, .45], [1.6, .2], [1.35, -.9], [.8, -1.6], [.6, -.5]], 1.1, { b: .24 })
    k.mirror(() => k.at(1.45, .35, .9, () => feathers(k, { l: 1.9, w: .62, h: .3, step: .36, m: ['main', 'main', 'panel'], b: .08 }), [PI / 2 - .1, PI / 2, 0]))
  },
  torso(k) {
    const p = both([[1.3, -1.6], [2.4, -1.2], [2.65, -.1], [1.75, 1.15], [0, 2.3]]), s = (c, dz = 0, cz = c) => scaled(p, c, cz, 0, dz)
    k.lathe([[1.15, .1], [1.05, .5], [1.3, 1.0]], { n: 14, m: 'frame' })
    k.loft([{ y: .7, p: s(.52, .05) }, { y: 1.3, p: s(.74, .1) }, { y: 2.5, p: s(1.04, .06) }, { y: 3.2, p: s(1.0, -.08) }, { y: 3.65, p: s(.74, -.3) }, { y: 3.75, p: s(.64, -.34), hi: true }], { m: 'main' })
    // the round eye off the middle, and three slots across from it
    k.at(1.15, 1.95, 1.5, () => { k.lathe([[.78, -.4], [.78, .16], [.64, .28], [.54, .28]], { axis: 'z', n: 18, m: 'frame', hi: [1] }); k.lathe([[.56, .08], [.4, .3], [0, .36]], { axis: 'z', n: 16, m: 'trim', soft: true }); k.at(0, 0, .34, () => k.lathe([[.17, 0], [.17, .04], [0, .04]], { axis: 'z', n: 10, m: 'ink' })) }, [.16, .6, 0])
    k.at(-.88, 2.3, 1.84, () => k.one(() => { for (let i = 0; i < 3; i++) k.at(i * .14, .52 - i * .6, -i * .16, () => k.box(1.35 - i * .28, .16, .3, { m: 'ink', b: 0 }), [0, 0, .24]) }), [.12, -.58, 0])
    // the collar: a wedge open in front, higher behind the head
    k.mirror(() => k.at(1.35, 3.2, -.1, () => slice(k, [[1.1, 0], [.7, .4], [-.6, .8], [-2.0, 1.5], [-1.7, .8], [-1.5, .75], [-1.3, 0]], .5, { m: 'panel', b: .13 }), [0, -.14, -.16]))
  },
  head(k) { k.at(0, -.62, .1, () => folk.allied.head(k), [0, 0, 0], .92) },
  pad(k) {
    // a big ring on the shoulder with a wing over it
    k.lathe([[0, -.9], [1.0, -.9], [1.1, -.8], [1.1, .9], [1.0, 1.0], [0, 1.0]], { axis: 'x', n: 18, m: 'frame' }); for (const x of [-.75, -.3]) k.at(x, 0, 0, () => k.lathe([[1.08, 0], [1.2, .05], [1.2, .22], [1.08, .27]], { axis: 'x', n: 18, m: 'metal' }))
    k.at(.9, -.42, 0, () => { k.lathe([[1.24, 0], [1.32, .12], [1.32, .44], [1.14, .62], [.9, .62], [.9, .4], [0, .4]], { axis: 'x', n: 22, m: 'main', hi: [2] }); k.lathe([[.62, .36], [.62, .58], [.46, .7], [0, .7]], { axis: 'x', n: 16, m: 'trim', hi: [1] }) }, [0, 0, -.1])
    const w = [[-1.0, 1.35], [.55, 1.75], [1.7, .8], [2.2, -.8], [2.4, -2.6], [1.75, -1.9], [1.6, -2.8], [.95, -2.05], [.8, -2.8], [0, -1.8], [-1.0, -1.4]]
    k.at(.15, 1.15, 0, () => { k.loft([{ y: -.4, p: scaled(w, .96) }, { y: 0, p: w }, { y: .2, p: w }, { y: .32, p: inset(w, .15), hi: true }, { y: .66, p: scaled(w, .48, .46, .16, .1) }], { m: 'main' }); k.at(.5, .6, .15, () => k.plate(both([[0, .8], [.44, .1], [.28, -1.0], [0, -.65]]), .2, { m: 'trim', b: .05 }), [.04, -.3, 0]) }, [.06, 0, -.3])
  },
  upper(k, a) { k.loft([{ y: -a, p: rect(1.1, 1.2, .3) }, { y: 0, p: rect(1.35, 1.4, .35) }], { m: 'frame' }); k.at(0, -a * .55, 0, () => k.box(1.5, .5, 1.6, { m: 'panel', b: .12 })) },
  fore(k) {
    k.lathe([[0, -.82], [.74, -.82], [.86, -.7], [.86, .7], [.74, .82], [0, .82]], { axis: 'x', n: 16, m: 'frame', hi: [1, 3] }); pin(k, .8, .44)
    slice(k, [[-.3, -.6], [.5, -1.0], [2.2, -.85], [2.4, .7], [1.0, 1.15], [-.5, 1.05], [-1.9, 1.7], [-1.05, .6]], 1.7, { b: .32 })
    k.one(() => { for (let i = 0; i < 3; i++) k.at(.86, .05, .7 + i * .5, () => k.box(.08, .8, .24, { m: 'ink', b: 0 }), [.35, 0, 0]) })
    k.at(0, -.05, 2.25, () => k.box(1.5, 1.35, .45, { m: 'frame', b: .12 }))
  },
  hand(k) {
    const c = [[-.1, -.24], [.65, -.34], [1.6, -.95], [1.15, .02], [.5, .36], [-.1, .3]]
    for (const [x, t] of [[-.5, -.14], [0, 0], [.5, .14]]) k.at(x, .25, 2.5, () => slice(k, c, .42, { m: 'metal', b: .1 }), [0, t, 0])
    k.at(-.1, -.5, 2.45, () => slice(k, c.map(([z, y]) => [z * .8, -y * .6]), .46, { m: 'metal', b: .1 }), [0, .2, 0])
  },
  pack(k) {
    // a slim engine with two swept fins
    k.at(0, .3, -.7, () => {
      k.box(2.4, 2.8, 1.5, { m: 'frame', b: .3 })
      k.mirror(() => { k.at(.75, .1, -.6, () => { k.lathe([[0, 1.5], [.5, 1.4], [.72, .8], [.76, -.9], [.6, -1.2], [.72, -1.7], [.55, -1.7], [.4, -1.3], [0, -1.3]], { n: 16, m: 'main', hi: [1] }); band(k, .82, .2, .34) }, [.2, 0, 0]); k.at(1.15, .9, -.3, () => slice(k, [[.5, -.8], [-.5, -1.0], [-2.4, 1.0], [-1.7, 1.05], [-1.5, 1.4], [.2, .7]], .4, { b: .11 }), [0, -.45, -.4]) })
    })
  },
}

suit.empire = {
  bones: { shoulder: [2.95, 3.2, -.1], neck: 4.15, top: 1.5 },
  thigh(k, a) { k.loft([{ y: -a, p: oval(.85, .9, 6) }, { y: -a * .3, p: oval(1.15, 1.2, 6) }, { y: .4, p: oval(.95, 1.0, 6) }], { m: 'panel' }) },
  shin(k, b) {
    k.lathe([[0, -.72], [.6, -.72], [.74, -.58], [.74, .58], [.6, .72], [0, .72]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] }); pin(k, .7, .36)
    k.loft([{ y: -b, p: oval(.8, .85, 6) }, { y: -.5, p: oval(.98, 1.0, 6) }, { y: 0, p: oval(.75, .8, 6) }], { m: 'frame' })
    k.at(0, 0, 0, () => outer(k, .72, -b + .05, 0, () => k.at(0, 0, 0, () => leaf(k, 1.35, b + .2, { fold: .16 }), [0, -PI / 2, 0]), -.14))
    front(k, 0, -b - .05, .85, () => leaf(k, 1.7, b + 1.2, { fold: .28 }), .1, true)
  },
  boot(k, h) {
    k.at(0, -h, 0, () => k.plate(both([[.8, -1.2], [1.0, -.3], [1.15, .9], [1.0, 1.8], [.3, 2.0], [0, 1.5]]), .34, { m: 'rubber', b: .05 }))
    k.mirror(() => k.at(.5, 0, 0, () => slice(k, [[-1.15, -h + .3], [1.8, -h + .3], [2.6, -h + 1.0], [1.7, -h + 1.0], [.6, .2], [-.6, .2], [-1.1, 0]], 1.0, { m: 'frame', b: .2 }), [0, .08, 0]))
    front(k, 0, .22, .55, () => leaf(k, 1.4, 1.7, { fold: .16 }), -.86)
  },
  tail(k) { around(k, .5, .2, 1.25, () => leaf(k, 1.7, 2.3, { fold: .16 }), .5); around(k, 1.55, .2, 1.4, () => leaf(k, 1.8, 2.4, { fold: .16 }), .6); around(k, 2.62, .2, 1.25, () => leaf(k, 1.8, 2.5, { fold: .16 }), .48) },
  pelvis(k) {
    k.loft([{ y: -1.0, p: hexa(1.9, 1.9) }, { y: 0, p: hexa(2.6, 2.6) }, { y: .7, p: hexa(2.4, 2.4) }], { m: 'frame' })
    k.around(5, () => k.at(0, .55, 1.2, () => leaf(k, 1.5, 1.35, { fold: .12, rim: .24 }), [PI / 2 - .8, 0, 0]), 0)
    k.lathe([[1.4, .35], [1.56, .48], [1.56, .8], [1.36, .95]], { n: 6, from: 0, m: 'trim', hi: [2] })
  },
  torso(k) {
    const p = both([[1.1, -1.7], [2.5, -.95], [2.65, .3], [1.45, 1.55], [0, 1.95]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
    k.loft([{ y: .6, p: hexa(2.2, 2.2) }, { y: 1.4, p: hexa(2.7, 2.5) }], { m: 'frame' })
    k.loft([{ y: 1.0, p: s(.56) }, { y: 1.6, p: s(.8, .05) }, { y: 2.7, p: s(1.05, .06) }, { y: 2.95, p: s(1.05, .04) }, { y: 3.08, p: s(.97, .02), hi: true }, { y: 3.6, p: s(.7, -.14) }], { m: 'frame' })
    k.mirror(() => { k.at(.14, 2.98, 1.9, () => k.plate([[0, 0], [1.75, 0], [1.8, .7], [1.2, 1.65], [.4, 2.1], [0, 1.7]], .36, { b: .12 }), [PI / 2 + .16, .3, 0]) })
    front(k, 0, 1.9, 1.95, () => { k.plate(hexa(1.9, 1.96), .3, { m: 'trim', b: .1 }); k.at(0, .3, 0, () => { k.plate(hexa(1.5, 1.56), .1, { m: 'accent', b: .03 }); k.at(0, .1, 0, () => k.one(() => flower(k, .74, .14)), [0, PI, 0]) }) }, .1)
    // the collar: three dark petals that stand behind the head
    for (let i = 0; i < 3; i++) { const t = PI + (i - 1) * .95; k.at(0, 3.1, -.1, () => k.at(0, 0, 1.15, () => leaf(k, 1.9, 2.3, { m: 'panel', fold: .16 }), [-1.0, 0, 0]), [0, t, 0]) }
  },
  head(k) { k.at(0, -.5, .1, () => folk.empire.head(k, true), [0, 0, 0], .92) },
  pad(k) {
    k.lathe([[0, -.9], [.85, -.9], [.85, .6], [0, .6]], { axis: 'x', n: 6, m: 'frame' })
    for (let i = 0; i < 3; i++) {
      const w = 3.1 - i * .15, l = 1.7, q = [[-w * .42, 0], [w * .42, 0], [w * .54, l * .72], [w * .3, l], [0, l * .84], [-w * .3, l], [-w * .54, l * .72]]
      k.at(-.1 + i * .7, 1.0 - i * .68, 0, () => k.at(0, 0, 0, () => { k.at(0, -.12, 0, () => k.plate(scaled(q, 1.1, 1.09, 0, -.03), .24, { m: 'frame', b: .07 })); k.at(0, .1, 0, () => k.plate(q, .26, { m: 'main', b: .09 })) }, [0, PI / 2, 0]), [0, 0, -.36 - i * .22])
    }
    k.at(.2, 1.12, 0, () => k.lathe([[.62, -.1], [.62, .24], [.42, .44], [0, .44]], { n: 6, m: 'trim', hi: [1] }), [0, 0, -.3])
  },
  upper(k, a) { k.loft([{ y: -a, p: oval(.72, .75, 6) }, { y: -a * .4, p: oval(.95, .98, 6) }, { y: .1, p: oval(.8, .8, 6) }], { m: 'panel' }) },
  fore(k) {
    k.lathe([[0, -.8], [.68, -.8], [.84, -.64], [.84, .64], [.68, .8], [0, .8]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] }); pin(k, 1.1, .46)
    k.lathe([[.7, .1], [1.05, 1.1], [.95, 2.1], [.78, 2.35], [0, 2.35]], { axis: 'z', n: 6, m: 'frame', hi: [2] })
    // a bud of petals around the forearm, open to the back
    k.at(0, .86, 2.15, () => leaf(k, 1.75, 3.3, { fold: .2 }), [.16, PI, 0])
    k.at(.82, -.05, 2.1, () => k.at(0, 0, 0, () => leaf(k, 1.55, 2.8, { fold: .18 }), [.14, PI, 0]), [0, 0, -PI / 2])
    k.lathe([[.86, 1.9], [1.0, 1.98], [1.0, 2.3], [.84, 2.4]], { axis: 'z', n: 6, m: 'trim' })
  },
  hand(k) { k.at(0, 0, 2.35, () => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, .46, .1, () => slice(k, [[0, -.24], [.75, .14], [1.8, -.26], [.8, .56], [0, .28]], .5, { m: 'main', b: .1 })), [0, 0, PI / 4 + i * PI / 2]) }) },
  pack(k) {
    k.at(0, .1, -.1, () => k.at(0, 0, 0, () => k.lathe([[1.3, 0], [1.4, .2], [1.4, 1.0], [1.1, 1.35], [.8, 1.35], [.8, 1.1], [0, 1.1]], { n: 6, m: 'frame', hi: [2] }), [-PI / 2, 0, 0]))
    k.at(0, .1, -1.2, () => k.lathe([[.75, 0], [.5, .25], [0, .32]], { n: 6, m: 'glow' }), [-PI / 2, 0, 0])
    k.mirror(() => k.at(.9, 1.2, -.7, () => leaf(k, 1.6, 3.9, { fold: .22, m: 'panel' }), [.75, PI - .5, .1]))
  },
}

// ------------------------------------------------------------------ the power suit
const SUIT = { scale: .46, hip: [1.3, 3.35], foot: [1.95, 1.05, -.75], a: 1.3, b: 1.45, h: 1.0, waist: 3.75, chest: .1, stride: 4.6, lift: .7, toe: 3, float: 2.4, upper: 2.1, back: -1.6 }

/** The same suit on the legs of a walker. */
const BIG = { scale: .53, hip: [1.75, 6.0], foot: [2.9, 2.0, -1.4], a: 2.5, b: 2.75, h: 1.5, w: 1.3, waist: 6.4, stride: 7, lift: 1.1, toe: 3.4 }

bodies['power-suit'] = (rig, u) => {
  const f = sideOf(u.side), D = { ...suit[f], f }, o = { ...SUIT, ...D.bones, ...(u.base === 'legs-biped' ? BIG : {}) }, p = person(rig, u, o, D), S = p.S; p.rig = rig
  p.wear('body', p.hips, 1, k => D.pelvis(k)); p.wear('turret', p.chest, 1, k => D.torso(k)); p.wear('turret', rig.node(p.chest, [0, 2.3, o.back]), 1, k => (p.fly ? k.at(0, 0, 0, () => jets[f](k), [0, 0, 0], 1.25) : D.pack(k)))
  const head = rig.node(p.tur, [0, o.neck, .2], [.06, .08, 0]); p.wear('turret', head, 1, k => D.head(k))
  for (const s of [1, -1]) p.wear('turret', rig.node(p.chest, [s * o.shoulder[0], o.shoulder[1], o.shoulder[2]]), s, k => D.pad(k, s))
  // the arms: the forearm is the mount of a gun, or it hangs down with a fist
  const arms = [[-1, u.main], [1, u.second]].map(([s, gun]) => {
    const rest = gun ? [s * (o.shoulder[0] + .55), 1.25, .1] : [s * (o.shoulder[0] + .75), 1.35, -.15], rot = gun ? [.02, -s * .05, 0] : [s > 0 ? .95 : .8, -s * .3, 0]
    const low = rig.node(p.tur, rest, rot), top = rig.node(p.tur), A = new Vector3(), pole = new Vector3(s * .4, 0, -1)
    p.wear('turret', top, s, k => D.upper(k, o.upper)); p.wear('turret', low, s, k => { D.fore(k); if (!gun) D.hand(k) })
    return { s, low, gun, rest, rot, place(kick, sw) {
      const d = sw * s * (gun ? .1 : .26)
      low.position.set(rest[0], rest[1] + kick * .1, rest[2] - kick * .5 * (s < 0 ? 1 : .3) + d); low.rotation.x = rot[0] - d * .7 - (s < 0 ? kick * .08 : 0)
      A.set(s * o.shoulder[0], o.shoulder[1], o.shoulder[2]).applyQuaternion(p.chest.quaternion); top.position.copy(A); along(top, low.position.clone().sub(A), pole)
    } }
  })
  rig.tick.push(m => { const go = clamp(m.moving ?? 0, 0, 1), sw = p.step(m, go); for (const a of arms) a.place(m.kick ?? 0, sw) })
  const [right, left] = arms.map(a => a.low), g = .43 / S
  const main = u.main && holdOf(u.main, f, S, .43), second = u.second && holdOf(u.second, f, S, .36)
  rig.sockets = {
    main: { node: right, at: [0, 0, 2.3].map((x, i) => x + (main?.at[i] ?? 0)), rot: [main?.rot ?? 0, 0, 0], scale: main?.k ?? g }, secondary: { node: left, at: [0, 0, 2.3].map((x, i) => x + (second?.at[i] ?? 0)), rot: [second?.rot ?? 0, 0, 0], scale: second?.k ?? g * .84 },
    coax: { node: right, at: [.55, .95, 1.2], scale: .62 }, roof: { node: p.chest, at: [o.shoulder[0] + .35, o.shoulder[1] + o.top, -.1], rot: [0, 0, -.14], scale: .62 }, front: { node: p.chest, at: [0, .9, 2.0], scale: .66 },
    ...behind(rig, u, p, .74, .62), sides: { node: p.chest, at: [5.2, 3.2, 0], scale: .66 }, drive: boots(p, [1.35, .1, 0], .62),
  }
  return { tur: p.tur }
}
