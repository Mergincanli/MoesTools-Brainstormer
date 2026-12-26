// War animals: part creature, part machine. A soft hide on a bent spine, plates that follow it, and legs that bend as an animal's do.
// Hide is 'panel', plates are 'main', joints and harness are 'frame'. The same tools make the gear of parts-beast.js.
import { rect, oval, both, scaled, star } from './shape.js'
import { Vector3, Quaternion, Euler, Matrix4 } from 'three'

export const bodies = {}, drives = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t
export const sideOf = f => (f === 'allied' || f === 'empire' ? f : 'soviet')
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }

// ------------------------------------------------------------------ soft bodies
/**
 * A soft body along a bent line: stations [x, y, z, half width, up, down, squareness (2 is round)].
 * Returns f(u, v, d): the point on it at u (counted in stations), v around it (0 is the top, PI / 2 the +X side), d above the skin.
 * ref: the direction that stays 'to the side' along the whole line.
 */
export function form(st, ref = [1, 0, 0]) {
  const n = st.length - 1, memo = new Map(), base = new Map()
  const bend = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
  const at = u => {
    let r = memo.get(u); if (r) return r
    const x = clamp(u, 0, n), i = Math.min(n - 1, Math.floor(x)), t = x - i, a = st[i - 1] ?? st[i], b = st[i], c = st[i + 1], d = st[i + 2] ?? c
    r = [0, 1, 2, 3, 4, 5, 6].map(j => bend(a[j] ?? 2, b[j] ?? 2, c[j] ?? 2, d[j] ?? 2, t)); for (const j of [3, 4, 5]) r[j] = Math.max(.004, r[j])
    memo.set(u, r); return r
  }
  const axes = u => {
    let r = base.get(u); if (r) return r
    const t = unit(sub(at(Math.min(n, u + .02)), at(Math.max(0, u - .02)))), s = unit(add(ref, t, -dot(ref, t)))
    r = { t, s, up: cross(t, s) }; base.set(u, r); return r
  }
  const skin = (u, v) => {
    const c = at(u), { s, up } = axes(clamp(u, 0, n)), q = 2 / c[6], a = Math.sin(v), b = Math.cos(v), x = Math.sign(a) * Math.abs(a) ** q * c[3], y = Math.sign(b) * Math.abs(b) ** q
    return add(add(c, s, x), up, y * (y > 0 ? c[4] : c[5]))
  }
  const normal = (u, v) => {
    const a = clamp(u - .04, 0, n), b = clamp(u + .04, 0, n), U = sub(skin(b, v), skin(a, v)), V = sub(skin(u, v + .03), skin(u, v - .03)), N = cross(U, V), l = Math.hypot(...N)
    return l < 1e-5 ? axes(clamp(u, 0, n)).t.map(x => x * (u < n / 2 ? -1 : 1)) : N.map(x => x / l)
  }
  const f = (u, v, d = 0) => (d ? add(skin(u, v), normal(u, v), d) : skin(u, v))
  return Object.assign(f, { n, at, axes, normal })
}
/** Starts a new piece of one surface: k.tri and k.quad inside fn belong to it. */
const free = (k, m, fn) => k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() })
/** The skin itself, from station a to b. seg: steps between two stations, n: corners around. */
export function hide(k, S, { m = 'panel', seg = 3, n = 14, a = 0, b = S.n, d = 0 } = {}) {
  const N = Math.max(1, Math.round((b - a) * seg)), us = Array.from({ length: N + 1 }, (_, i) => lerp(a, b, i / N)), vs = Array.from({ length: n + 1 }, (_, i) => i / n * PI * 2)
  const P = us.map(u => vs.map(v => S(u, v, d))), Q = us.map(u => vs.map(v => S.normal(u, v)))
  free(k, m, () => {
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) k.quad(P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], [Q[i][j], Q[i + 1][j], Q[i + 1][j + 1], Q[i][j + 1]])
    for (const [i, s] of [[0, -1], [N, 1]]) { const c = S.at(us[i]).slice(0, 3), t = S.axes(us[i]).t.map(x => x * s); if (S.at(us[i])[3] > .02) for (let j = 0; j < n; j++) { const q = [c, P[i][j], P[i][j + 1]]; if (s > 0) q.reverse(); k.tri(...q, t) } }
  })
}
const of = (x, t) => (typeof x === 'function' ? x(t) : x)
/**
 * A plate that lies on a soft body. u: [from, to] along it, v: [from, to] around it: numbers, or functions of the other way across (0..1), so that an edge can
 * have any outline. h: how thick, bulge: how much higher its middle is, fold: the height of a ridge along its middle, tip: how far the end at u[1] stands off.
 */
export function cover(k, S, { u, v, h = .2, m = 'main', bulge = 0, fold = 0, tip = 0, na = 5, nb = 6, b = .07, sink = .1, worn = true } = {}) {
  const map = (p, q) => [lerp(of(u[0], q), of(u[1], q), p), lerp(of(v[0], p), of(v[1], p), q)], P = (p, q, d) => S(...map(p, q), d)
  const L = Math.hypot(...sub(P(0, .5, h), P(1, .5, h))), W = Math.hypot(...sub(P(.5, 0, h), P(.5, .5, h))) + Math.hypot(...sub(P(.5, .5, h), P(.5, 1, h))), ea = Math.min(.2, b * 1.3 / L), eb = Math.min(.2, b * 1.3 / W)
  const A = [0, ...Array.from({ length: na + 1 }, (_, i) => lerp(ea, 1 - ea, i / na)), 1], B = [0, ...Array.from({ length: nb + 1 }, (_, i) => lerp(eb, 1 - eb, i / nb)), 1]
  const high = (p, q) => h + bulge * Math.sin(PI * p) * Math.sin(PI * q) + fold * (1 - Math.abs(q * 2 - 1)) * Math.min(1, p * 4, (1 - p) * 4 + .3) + tip * p * p
  const edge = (i, j) => i === 0 || j === 0 || i === A.length - 1 || j === B.length - 1, pt = (i, j) => P(A[i], B[j], high(A[i], B[j]) - (edge(i, j) ? b : 0))
  const G = A.map((_, i) => B.map((_, j) => pt(i, j))), low = (i, j) => P(A[i], B[j], -sink + tip * A[i] * A[i])
  // the way the surface faces, on one half of a folded plate
  const nrm = (p, q, half) => {
    const lo = fold && half > 0 ? .5 : 0, hi = fold && half < 0 ? .5 : 1, e = .04, p0 = Math.max(0, p - e), p1 = Math.min(1, p + e), q0 = Math.max(lo, q - e), q1 = Math.min(hi, q + e)
    const N = cross(sub(P(p1, q, high(p1, q)), P(p0, q, high(p0, q))), sub(P(p, q1, high(p, q1)), P(p, q0, high(p, q0)))), out = S.normal(...map(p, q)); return unit(dot(N, out) < 0 ? N.map(x => -x) : N)
  }
  const put = (q, N, hi, K) => { const t = cross(sub(q[2], q[0]), sub(q[3], q[1])); if (dot(t, add(add(N[0], N[1]), N[2])) < 0) { q = [...q].reverse(); N = [...N].reverse() } k.quad(...q, N, K, hi) }
  free(k, m, () => {
    for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j + 1 < B.length; j++) {
      const half = B[j] + B[j + 1] < 1 ? -1 : 1, rim = i === 0 || j === 0 || i === A.length - 2 || j === B.length - 2
      put([G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], [nrm(A[i], B[j], half), nrm(A[i + 1], B[j], half), nrm(A[i + 1], B[j + 1], half), nrm(A[i], B[j + 1], half)], rim && worn ? 1 : 0)
    }
    const c = P(.5, .5, 0), loop = [...B.map((_, j) => [0, j]), ...A.slice(1).map((_, i) => [i + 1, B.length - 1]), ...B.slice(1).map((_, j) => [A.length - 1, B.length - 2 - j]), ...A.slice(1).map((_, i) => [A.length - 2 - i, 0])]
    for (let i = 0; i + 1 < loop.length; i++) {
      const [a, e] = [loop[i], loop[i + 1]], q = [G[a[0]][a[1]], G[e[0]][e[1]], low(...e), low(...a)], N = unit(cross(sub(q[2], q[0]), sub(q[3], q[1])))
      if (!Number.isFinite(N[0])) continue
      const s = dot(N, sub(add(q[0], q[2]).map(x => x / 2), c)) < 0 ? -1 : 1, M = N.map(x => x * s); put(q, [M, M, M, M], 0)
    }
    if (tip) for (let j = 0; j + 1 < B.length; j++) for (let i = 0; i + 1 < A.length; i++) { const q = [low(i, j), low(i + 1, j), low(i + 1, j + 1), low(i, j + 1)], N = S.normal(...map(A[i], B[j])).map(x => -x); put(q, [N, N, N, N], 0) }
  })
}
const eul = new Euler(), mat = new Matrix4()
/** Runs fn on the skin at u, v: Y stands up from it and Z goes along the body. */
export function on(k, S, u, v, d, fn, spin = 0, scale = 1) {
  const y = S.normal(u, v), t = S.axes(clamp(u, 0, S.n)).t, z = unit(add(t, y, -dot(t, y))), x = cross(y, z)
  mat.makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)); eul.setFromRotationMatrix(mat, 'YXZ')
  k.at(...S(u, v, d), () => k.at(0, 0, 0, fn, [0, spin, 0]), [eul.x, eul.y, eul.z], scale)
}
/** Runs fn at a place with +Z along dir and +Y as near to up as it goes. */
export function aim(k, p, dir, up, fn, scale = 1) {
  const z = unit(dir), x = unit(cross(up, z)), y = cross(z, x)
  mat.makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)); eul.setFromRotationMatrix(mat, 'YXZ'); k.at(...p, fn, [eul.x, eul.y, eul.z], scale)
}
/** A bent thing that gets thinner: a tusk, a horn, a claw, a tail. pts: [x, y, z, radius]. */
export const taper = (k, pts, o = {}) => hide(k, form(pts.map(([x, y, z, r, q = r]) => [x, y, z, r, q, q]), o.ref), { m: 'metal', n: 8, seg: 3, ...o })
/** A limb that hangs down from its joint: rows [how far down, forward, half width, front, back]. Its front is v = 0 and its outer side v = PI / 2. */
export const limb = rows => form(rows.map(([y, z, w, f, b, p]) => [0, -y, z, w, f, b, p]))

// ------------------------------------------------------------------ flat marks
const petal = (w, l) => both([[0, l * .85], [w * .2, l], [w * .44, l * .84], [w * .5, l * .56], [w * .42, l * .22], [w * .24, 0]])
/** A cream petal in a purple frame, along +Z, folded along its middle. */
export const leaf = (k, w, l, { h = .13, m = 'main', edge = 'frame', fold = .12 } = {}) => {
  const p = petal(w, l)
  k.at(0, -h * .5, -.05, () => k.plate(petal(w + .24, l + .2), h, { m: edge, b: .04 }))
  k.at(0, h * .4, 0, () => k.loft([{ y: 0, p }, { y: h * .5, p }, { y: h * .5 + fold, p: scaled(p, .3, .74, 0, l * .1), hi: true }], { m }))
}
export const flower = (k, r, h = .12, m = 'trim') => { k.around(5, () => k.at(0, 0, r * .12, () => k.plate(petal(r * .84, r * .88), h, { m, b: .03 }))); k.lathe([[r * .24, 0], [r * .24, h * 1.2], [0, h * 1.7]], { m: 'accent', n: 5 }) }
/** A shape cut from a side view: corners [z, y], th thick, around x = 0. */
export const slice = (k, pts, th, o = {}) => k.at(-th / 2, 0, 0, () => k.plate(pts.map(([z, y]) => [-y, z]), th, { low: true, b: .07, ...o }), [0, 0, -PI / 2])
/** A round disc that faces +X, with a knob. */
const pin = (k, x, r = .3, m = 'trim', n = 12) => k.at(x, 0, 0, () => k.lathe([[r, -.1], [r, .1], [r * .74, .18], [0, .18]], { axis: 'x', n, m, hi: [1] }))

// ------------------------------------------------------------------ walking
const X = new Vector3(1, 0, 0), P = new Vector3(), Q = new Quaternion(), W = new Quaternion(), V = new Quaternion(), turnX = a => new Quaternion().setFromAxisAngle(X, a)
/** Two bones that reach a point f forward and g down. bend: 1 = the joint in front, -1 = behind. */
function reach(a, b, f, g, bend) {
  const d = clamp(Math.hypot(f, g), Math.abs(a - b) + .05, a + b - .01), to = Math.atan2(f, g), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1))
  const one = to + bend * A, two = Math.atan2(Math.sin(to) * d - a * Math.sin(one), Math.cos(to) * d - a * Math.cos(one))
  return [-one, one - two]
}
/**
 * Four legs with a foot joint high above the ground: a and b are the long bones, c the one down to the paw, which leans back by lean.
 * legs: [{ s, hip, foot: [x, z], a, b, c, lean, h, bend, at, toe, w, draw: { upper, lower, shank, paw } }]. h: the height of the joint of the paw.
 * Returns the joint that carries the body, and the paws.
 */
function prowl(rig, legs, { stride = 4, duty = .66, lift = .7, bob = .08, pitch = .02, size = 1 } = {}) {
  const frame = rig.node(rig.node(null, [0, 0, 0], [0, 0, 0], size)), loose = [], TAU = PI * 2
  const all = legs.map((l, i) => {
    const hip = rig.node(frame, l.hip), thigh = rig.node(hip), shin = rig.node(thigh, [0, -l.a, 0]), shank = rig.node(shin, [0, -l.b, 0]), paw = rig.node(shank, [0, -l.c, 0]), d = l.draw
    const put = (node, no, fn) => { const { group } = rig.add('drive', node, k => { k.piece = (i * 4 + no) * 23 % 240; k.at(0, 0, 0, () => fn(k), [0, 0, 0], [l.s, 1, 1]) }); loose.push([group, node]) }
    put(thigh, 1, k => d.upper(k, l.a)); put(shin, 2, k => d.lower(k, l.b)); put(shank, 3, k => d.shank(k, l.c)); put(paw, 4, k => d.paw(k, l.h))
    return { ...l, hipN: hip, thigh, shin, shank, paw, home: new Vector3(...l.hip) }
  })
  rig.tick.push(o => {
    const go = clamp(o.moving ?? 0, 0, 1), c = (o.roll ?? 0) / stride / size, kick = o.kick ?? 0, half = duty * stride / 2
    frame.position.set(0, go * bob * (.5 + .5 * Math.cos(c * 2 * TAU)), -kick * .12)
    frame.rotation.set(go * pitch * Math.sin(c * 2 * TAU + .6) - kick * .035, 0, go * pitch * .8 * Math.sin(c * TAU))
    V.copy(frame.quaternion).invert()
    for (const l of all) {
      const u = ((c + l.at) % 1 + 1) % 1, down = u < duty, v = down ? u / duty : (u - duty) / (1 - duty), e = v * v * (3 - 2 * v), arc = down ? 0 : Math.sin(v * PI)
      const z = (down ? .5 - v : e - .5) * 2 * half * go, nod = arc * .6 * go, up = arc * lift * go + Math.sin(nod) * (l.toe ?? 1) * .6
      const q = l.lean + go * (down ? .22 * (1 - 2 * v) : -.22 + .44 * e - .6 * arc)
      P.set(l.foot[0], l.h + up, l.foot[1] + z).sub(frame.position).applyQuaternion(V).sub(l.home)
      const side = Math.atan2(P.x, -P.y), f = P.z - l.c * Math.sin(q), g = Math.hypot(P.x, P.y) - l.c * Math.cos(q), [one, two] = reach(l.a, l.b, f, g, l.bend)
      l.hipN.rotation.set(0, 0, side); l.thigh.rotation.x = one; l.shin.rotation.x = two; l.shank.rotation.x = -q - one - two
      Q.copy(frame.quaternion).multiply(l.hipN.quaternion).multiply(turnX(-q)).invert(); l.paw.quaternion.copy(Q).multiply(W.setFromEuler(eul.set(nod, l.s * (l.yaw ?? .1), 0, 'YXZ')))
    }
    if (o.apart) for (const [g, node] of loose) { const inv = new Quaternion(); for (let q = node; q && q !== rig.group; q = q.parent) inv.premultiply(q.quaternion); g.userData.q = inv.invert() }
  })
  rig.soles = all.map(l => l.paw)
  return { frame, paws: all.map(l => ({ node: l.paw, s: l.s, h: l.h, w: l.w, fore: l.bend < 0 })) }
}

// ------------------------------------------------------------------ limbs of each side. w: how thick against the big animal
const LIMBS = {
  soviet: {
    // a boar: pillars with a broad shoulder, and cast hooves
    fore: w => ({
      upper(k, a) {
        const S = limb([[-.95, -.1, .2, .3, .3], [-.6, -.05, .68 * w, .95 * w, .9 * w], [.1, 0, .84 * w, 1.1 * w, 1.0 * w], [a * .8, 0, .64 * w, .7 * w, .74 * w], [a + .3, 0, .36 * w, .4 * w, .4 * w]])
        hide(k, S)
        castSlab(k, S, 1.0, 2.6, .5, PI - .5)
      },
      lower(k, b) {
        k.lathe([[0, -.5 * w], [.5 * w, -.5 * w], [.58 * w, -.38 * w], [.58 * w, .38 * w], [.5 * w, .5 * w], [0, .5 * w]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] }); pin(k, .5 * w, .3 * w)
        const S = limb([[-.2, 0, .3 * w, .34 * w, .34 * w], [b * .3, 0, .58 * w, .62 * w, .62 * w], [b * .8, 0, .5 * w, .52 * w, .5 * w], [b + .15, 0, .34 * w, .38 * w, .38 * w]])
        hide(k, S); cover(k, S, { u: [.75, 2.5], v: [-1.5, 1.7], h: .2, bulge: .05 })
      },
      shank: (k, c) => k.lathe([[.4 * w, -c - .1], [.46 * w, -c * .4], [.36 * w, .15]], { n: 12, m: 'frame' }),
      paw: (k, h) => hoof(k, w, h),
    }),
    hind: w => ({
      upper(k, a) {
        const S = limb([[-1.05, -.3, .2, .3, .4], [-.7, -.25, .72 * w, 1.1 * w, 1.1 * w], [.15, .05, .86 * w, 1.2 * w, 1.3 * w], [a * .8, .1, .62 * w, .7 * w, .9 * w], [a + .3, 0, .34 * w, .4 * w, .4 * w]])
        hide(k, S)
        castSlab(k, S, .75, 2.55, .45, PI - .55)
      },
      lower(k, b) {
        k.lathe([[0, -.46 * w], [.44 * w, -.46 * w], [.52 * w, -.34 * w], [.52 * w, .34 * w], [.44 * w, .46 * w], [0, .46 * w]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] }); pin(k, .46 * w, .26 * w)
        const S = limb([[-.25, 0, .3 * w, .34 * w, .4 * w], [b * .3, -.05, .54 * w, .5 * w, .7 * w], [b * .75, 0, .4 * w, .4 * w, .48 * w], [b + .15, 0, .3 * w, .34 * w, .34 * w]])
        hide(k, S); cover(k, S, { u: [.4, 2.3], v: [-1.4, 1.6], h: .18, bulge: .05 })
      },
      shank(k, c) {
        k.lathe([[0, -.38 * w], [.36 * w, -.38 * w], [.42 * w, -.28 * w], [.42 * w, .28 * w], [.36 * w, .38 * w], [0, .38 * w]], { axis: 'x', n: 10, m: 'frame', hi: [1, 3] })
        hide(k, limb([[-.2, 0, .24 * w, .26 * w, .3 * w], [c * .5, 0, .38 * w, .38 * w, .4 * w], [c + .1, 0, .42 * w, .42 * w, .42 * w]]))
      },
      paw: (k, h) => hoof(k, w * .92, h),
    }),
  },
  allied: {
    // a hound with the front feet of a bird of prey: long bones, blades that sweep back
    fore: w => ({
      upper(k, a) {
        const S = limb([[-.9, -.1, .15, .3, .3], [-.5, -.05, .46 * w, .8 * w, .8 * w], [.15, 0, .54 * w, .84 * w, .86 * w], [a * .8, 0, .36 * w, .42 * w, .5 * w], [a + .2, 0, .24 * w, .26 * w, .3 * w]])
        hide(k, S); blades(k, S, [[.35, 2.5], [1.5, 3.1]], .3, 2.7)
      },
      lower(k, b) {
        k.lathe([[0, -.36 * w], [.32 * w, -.36 * w], [.38 * w, -.28 * w], [.38 * w, .28 * w], [.32 * w, .36 * w], [0, .36 * w]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); pin(k, .36 * w, .2 * w)
        const S = limb([[-.15, 0, .2 * w, .22 * w, .24 * w], [b * .25, 0, .36 * w, .4 * w, .42 * w], [b * .7, 0, .27 * w, .3 * w, .3 * w], [b + .1, 0, .24 * w, .26 * w, .26 * w]])
        hide(k, S, { m: 'frame' }); cover(k, S, { u: [.5, q => 2.6 - Math.abs(q - .5) * 1.2], v: [-1.6, 1.6], h: .14, fold: .12 })
        slice(k, [[-.2, .1], [-.95, .75], [-.75, -.1], [-.3, -.6]].map(([z, y]) => [z * w, y * w]), .26 * w, { m: 'main' })
      },
      shank: (k, c) => hide(k, limb([[-.12, 0, .24 * w, .24 * w, .26 * w], [c, 0, .27 * w, .27 * w, .27 * w]]), { m: 'frame' }),
      paw: (k, h) => talon(k, w, h, 'trim'),
    }),
    hind: w => ({
      upper(k, a) {
        const S = limb([[-.9, -.35, .15, .3, .4], [-.55, -.25, .52 * w, .8 * w, .95 * w], [.15, .05, .62 * w, .95 * w, 1.12 * w], [a * .8, .06, .4 * w, .46 * w, .66 * w], [a + .2, 0, .24 * w, .28 * w, .3 * w]])
        hide(k, S); blades(k, S, [[.3, 2.3], [1.4, 3.05]], .3, 2.8)
      },
      lower(k, b) {
        k.lathe([[0, -.38 * w], [.34 * w, -.38 * w], [.42 * w, -.3 * w], [.42 * w, .3 * w], [.34 * w, .38 * w], [0, .38 * w]], { axis: 'x', n: 14, m: 'frame', hi: [1, 3] }); pin(k, .38 * w, .22 * w)
        const S = limb([[-.15, 0, .22 * w, .26 * w, .3 * w], [b * .28, -.06, .38 * w, .34 * w, .56 * w], [b * .72, 0, .24 * w, .26 * w, .3 * w], [b + .1, 0, .2 * w, .22 * w, .24 * w]])
        hide(k, S); cover(k, S, { u: [.4, q => 2.4 - Math.abs(q - .5) * 1.4], v: [-1.5, 1.5], h: .14, fold: .12 })
      },
      shank(k, c) {
        pin(k, .2 * w, .22 * w); slice(k, [[.25, .3], [-.45, .55], [-.3, -.1], [-.24, -c * .8], [.2, -c * .9]].map(([z, y]) => [z * w, y]), .36 * w, { m: 'frame', b: .08 })
        hide(k, limb([[-.1, 0, .18 * w, .2 * w, .22 * w], [c, 0, .24 * w, .24 * w, .24 * w]]), { m: 'frame' })
      },
      paw: (k, h) => talon(k, w * .95, h, 'main'),
    }),
  },
  empire: {
    // a fox: slim, with dark socks and petals over the joints
    fore: w => ({
      upper(k, a) {
        const S = limb([[-.9, -.1, .15, .3, .3], [-.5, -.05, .46 * w, .78 * w, .74 * w], [.15, 0, .52 * w, .8 * w, .76 * w], [a * .8, 0, .34 * w, .4 * w, .44 * w], [a + .2, 0, .24 * w, .26 * w, .28 * w]])
        hide(k, S); petals(k, S, [[.4, 2.6, .5, 2.6]])
      },
      lower(k, b) {
        k.lathe([[0, -.34 * w], [.3 * w, -.34 * w], [.38 * w, -.24 * w], [.38 * w, .24 * w], [.3 * w, .34 * w], [0, .34 * w]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
        const S = limb([[-.15, 0, .2 * w, .22 * w, .24 * w], [b * .3, 0, .34 * w, .36 * w, .38 * w], [b * .75, 0, .25 * w, .27 * w, .27 * w], [b + .1, 0, .25 * w, .27 * w, .27 * w]])
        hide(k, S, { m: 'frame' }); petals(k, S, [[.3, 2.35, -1.25, 1.25]])
      },
      shank: (k, c) => k.lathe([[.27 * w, -c], [.38 * w, -c * .3], [.38 * w, .02], [.26 * w, .12]], { n: 6, m: 'trim', hi: [1] }),
      paw: (k, h) => softPaw(k, w, h),
    }),
    hind: w => ({
      upper(k, a) {
        const S = limb([[-.9, -.35, .15, .3, .4], [-.55, -.25, .5 * w, .8 * w, .95 * w], [.15, .05, .6 * w, .95 * w, 1.1 * w], [a * .8, .06, .38 * w, .44 * w, .62 * w], [a + .2, 0, .24 * w, .28 * w, .3 * w]])
        hide(k, S); petals(k, S, [[.35, 2.7, .3, 2.75]])
      },
      lower(k, b) {
        k.lathe([[0, -.34 * w], [.32 * w, -.34 * w], [.4 * w, -.24 * w], [.4 * w, .24 * w], [.32 * w, .34 * w], [0, .34 * w]], { axis: 'x', n: 6, m: 'frame', hi: [1, 3] })
        const S = limb([[-.15, 0, .22 * w, .24 * w, .3 * w], [b * .28, -.06, .36 * w, .32 * w, .52 * w], [b * .72, 0, .24 * w, .25 * w, .28 * w], [b + .1, 0, .2 * w, .22 * w, .24 * w]])
        hide(k, S); petals(k, S, [[.3, 2.3, -1.2, 1.2]])
      },
      shank(k, c) { hide(k, limb([[-.16, -.02, .18 * w, .2 * w, .3 * w], [c * .3, 0, .23 * w, .23 * w, .27 * w], [c, 0, .25 * w, .25 * w, .25 * w]]), { m: 'frame' }); k.at(0, -c + .06, 0, () => k.lathe([[.26 * w, -.06], [.36 * w, 0], [.36 * w, .16], [.26 * w, .24]], { n: 6, m: 'trim', hi: [1] })) },
      paw: (k, h) => softPaw(k, w * .95, h),
    }),
  },
}
/** A cast plate on the outer side of a limb, shaped as a shield, with a gold rim below and four bolts. */
function castSlab(k, S, a, b, v0, v1) {
  const low = q => b + .5 * Math.sin(PI * q), mid = (v0 + v1) / 2, side = s => p => mid + s * (v1 - v0) / 2 * (1 - .28 * p * p)
  cover(k, S, { u: [q => a + .25 * Math.abs(q * 2 - 1) ** 2, low], v: [side(-1), side(1)], h: .26, bulge: .1 })
  cover(k, S, { u: [q => low(q) - .06, q => low(q) + .2], v: [mid - (v1 - v0) * .36, mid + (v1 - v0) * .36], h: .34, m: 'trim', na: 1 })
  k.one(() => { for (const q of [-.62, .62]) for (const w of [.18, .5]) on(k, S, lerp(a, b, w) + .1, mid + q * (v1 - v0) * .5 * (1 - .15 * w), .28, () => k.lathe([[.1, 0], [.1, .08], [0, .1]], { n: 6, m: 'trim' })) })
}
/** Plates like feathers over the outer side of a limb: rows [from, to] along it, each cut to a slanted point at the back. */
function blades(k, S, rows, v0, v1) { rows.forEach(([a, b], i) => cover(k, S, { u: [a, q => b - .9 * (1 - q)], v: [v0, v1], h: .22 - i * .08, m: i ? 'panel' : 'main', fold: .04 })) }
/** Petals with a notch in the tip: rows [from, to, around from, around to]. A purple rim stands out below the cream. */
function petals(k, S, rows, h = .15) {
  for (const [a, b, c, d] of rows) {
    const tip = (l, r = 0) => q => l + r - .28 * (b - a) * Math.abs(q * 2 - 1) ** 2.2 - .16 * (b - a) * Math.max(0, 1 - Math.abs(q * 2 - 1) * 4), w = (p, s, e) => (c + d) / 2 + s * ((d - c) / 2 + e) * (.72 + .28 * Math.sin(PI * Math.min(1, p * 1.1)))
    cover(k, S, { u: [a - .05, tip(b, .12)], v: [p => w(p, -1, .14), p => w(p, 1, .14)], h: h * .55, m: 'frame', nb: 8 }); cover(k, S, { u: [a, tip(b)], v: [p => w(p, -1, 0), p => w(p, 1, 0)], h, fold: .12, nb: 8 })
  }
}
/** Two blunt toes of iron in a gold cuff. */
function hoof(k, w, h) {
  k.lathe([[.5 * w, -h * .5], [.62 * w, -h * .42], [.62 * w, -h * .08], [.5 * w, .04], [0, .04]], { n: 14, m: 'trim', hi: [2] })
  k.mirror(() => k.at(.33 * w, 0, .16 * w, () => { const p = both([[.2, -.62], [.31, -.3], [.33, .3], [.24, .72], [0, .84]]).map(([x, z]) => [x * w, z * w]); k.loft([{ y: -h, p: scaled(p, 1.08) }, { y: -h * .72, p: scaled(p, 1.08) }, { y: -h * .22, p: scaled(p, .82, .8) }, { y: -h * .12, p: scaled(p, .7, .7), hi: true }], { m: 'metal' }) }, [0, .12, 0]))
}
/** Three long toes with claws, and one behind. */
function talon(k, w, h, m) {
  k.lathe([[0, -.34 * w], [.3 * w, -.34 * w], [.36 * w, -.26 * w], [.36 * w, .26 * w], [.3 * w, .34 * w], [0, .34 * w]], { axis: 'x', n: 12, m: 'frame', hi: [1, 3] })
  for (const [t, l] of [[-.5, .9], [0, 1.1], [.5, .9]]) k.at(Math.sin(t) * .16 * w, 0, 0, () => {
    slice(k, [[-.1, .05], [.35, .12], [.9 * l, -h + .42], [1.0 * l, -h + .06], [.5, -h], [0, -h + .1]].map(([z, y]) => [z * w, y]), .4 * w, { m, b: .08 })
    slice(k, [[.8 * l, -h + .4], [1.15 * l, -h + .36], [1.62 * l, -h], [.95 * l, -h]].map(([z, y]) => [z * w, y]), .28 * w, { m: 'metal', b: .06 })
  }, [0, t, 0])
  k.at(0, 0, 0, () => slice(k, [[-.05, 0], [.3, -.06], [.95, -h], [.4, -h + .1], [0, -h + .2]].map(([z, y]) => [z * w, y]), .3 * w, { m: 'metal', b: .06 }), [0, PI, 0])
}
/** The dark round paw of a fox. */
function softPaw(k, w, h) {
  hide(k, form([[0, -h * .5, -.42 * w, .1, .1, .1], [0, -h * .45, -.25 * w, .36 * w, h * .5, h * .5], [0, -h * .5, .3 * w, .48 * w, h * .5, h * .48], [0, -h * .62, .72 * w, .44 * w, h * .34, h * .36], [0, -h * .7, .92 * w, .2 * w, .1, .1]]), { m: 'frame' })
  for (const x of [-.27, 0, .27]) k.at(x * w, -h * .7, .78 * w, () => { k.lathe([[0, -.16 * w], [.15 * w, -.06 * w], [.15 * w, .08 * w], [0, .2 * w]], { axis: 'z', n: 8, m: 'frame', soft: true }); taper(k, [[0, .02, .1 * w, .08 * w], [0, .02, .26 * w, .06 * w], [0, -.1, .42 * w, .012]], { m: 'metal', n: 6 }) })
}

/** Gear for the feet, from the joint of the paw, which is h above the ground. Also worn by others: see parts-beast.js. */
const talonHook = (k, x, w, h, t, o = {}) => k.at(x * w, 0, 0, () => taper(k, [[0, -h * .1, .3 * w, .24 * w], [0, .1 * w, .85 * w, .26 * w], [0, -h * .12, 1.35 * w, .19 * w], [0, -h * .98, 1.6 * w, .015]], o), [0, t, 0])
export const FEET = {
  claws: {
    soviet(k, w, h) {
      k.lathe([[.6 * w, -h * .66], [.86 * w, -h * .5], [.86 * w, 0], [.66 * w, .14]], { n: 14, m: 'trim', hi: [2] }); for (const [x, t] of [[-.42, -.3], [0, 0], [.42, .3]]) { talonHook(k, x, w, h, t, { n: 7 }); k.at(x * w, .0, .72 * w, () => k.box(.4 * w, .36 * w, .5 * w, { m: 'frame', b: .07 }), [0, t, 0]) }
      k.at(0, 0, 0, () => talonHook(k, 0, w * .8, h, 0, { n: 7 }), [0, PI, 0])
    },
    allied(k, w, h) {
      k.lathe([[.5 * w, -h * .4], [.62 * w, -h * .3], [.62 * w, .1], [.5 * w, .2]], { n: 16, m: 'main', hi: [2] })
      for (const [x, t, l] of [[-.36, -.42, .9], [0, 0, 1.15], [.36, .42, .9]]) k.at(x * w, 0, 0, () => { slice(k, [[.2, -.12], [.7, .3], [1.3 * l, .28], [1.85 * l, -h * .3 / w], [2.05 * l, -h / w], [1.5 * l, -h * .3 / w], [1.0, -.05], [.4, -.4]].map(([z, y]) => [z * w, y * w]), .26 * w, { m: 'metal', b: .06 }); slice(k, [[.2, -.2], [.62, .38], [1.05 * l, .36], [.9, .0], [.4, -.34]].map(([z, y]) => [z * w, y * w]), .36 * w, { m: 'trim', b: .05 }) }, [0, t, 0])
    },
    empire(k, w, h) {
      k.lathe([[.5 * w, -h * .5], [.68 * w, -h * .36], [.68 * w, .1], [.5 * w, .22]], { n: 6, m: 'frame', hi: [2] }); k.at(0, .1, .5 * w, () => k.at(0, 0, 0, () => leaf(k, .9 * w, .9 * w), [.2, 0, 0]))
      for (const [x, t] of [[-.42, -.34], [0, 0], [.42, .34]]) talonHook(k, x, w, h, t, { m: 'trim', n: 6 })
    },
  },
  paws: {
    soviet(k, w, h) { // boots of felt, tied with gold
      hide(k, form([[0, -h * .5, -.8 * w, .3 * w, .2, .2], [0, -h * .42, -.5 * w, .82 * w, h * .6, h * .5], [0, -h * .44, .3 * w, .98 * w, h * .6, h * .5], [0, -h * .5, 1.05 * w, .86 * w, h * .5, h * .44], [0, -h * .56, 1.42 * w, .3 * w, .16, .16]]), { m: 'accent', n: 14 }); k.at(0, -h + .06, .3 * w, () => k.plate(scaled(oval(1.02 * w, 1.24 * w, 14), 1), .2, { m: 'rubber', b: .04 }))
      k.lathe([[.62 * w, -h * .2], [.76 * w, 0], [.74 * w, .46 * w], [.6 * w, .56 * w]], { n: 12, m: 'accent', soft: true }); k.at(0, .16 * w, 0, () => k.lathe([[.72 * w, -.1], [.86 * w, -.06], [.86 * w, .08], [.72 * w, .12]], { n: 12, m: 'trim', hi: [1] }))
    },
    allied(k, w, h) { // cushions of air, one under each toe
      for (const [x, z, r] of [[-.62, .72, .46], [0, 1.0, .5], [.62, .72, .46]]) k.at(x * w, -h * .46, z * w, () => k.lathe([[0, -h * .52], [r * .7 * w, -h * .52], [r * w, -h * .3], [r * w, .02], [r * .6 * w, h * .3], [0, h * .36]], { n: 12, m: 'accent', soft: true })); k.at(0, -h * .4, -.12 * w, () => k.lathe([[0, -h * .58], [.66 * w, -h * .58], [.84 * w, -h * .34], [.84 * w, .04], [.6 * w, h * .4], [0, h * .44]], { n: 16, soft: true }))
      k.at(0, -h * .36, -.12 * w, () => k.lathe([[.82 * w, -.12], [.93 * w, -.08], [.93 * w, .08], [.82 * w, .12]], { n: 16, m: 'trim' }))
    },
    empire(k, w, h) { // the paw of a cat, with pink pads
      hide(k, form([[0, -h * .5, -.7 * w, .3 * w, .2, .2], [0, -h * .4, -.4 * w, .74 * w, h * .62, h * .54], [0, -h * .44, .3 * w, .9 * w, h * .6, h * .5], [0, -h * .5, .85 * w, .7 * w, h * .4, h * .4], [0, -h * .5, 1.0 * w, .3 * w, .14, .14]]), { n: 14, m: 'main' })
      for (const [x, z] of [[-.58, .78], [-.2, 1.02], [.2, 1.02], [.58, .78]]) k.at(x * w, Math.max(-h * .5, -h + .32 * w), z * w, () => { k.lathe([[0, -.36 * w], [.27 * w, -.22 * w], [.3 * w, .06 * w], [.2 * w, .28 * w], [0, .34 * w]], { axis: 'z', n: 9, m: 'main', soft: true }); k.at(0, .1 * w, .26 * w, () => k.lathe([[.13 * w, 0], [0, .1 * w]], { axis: 'z', n: 8, m: 'glow' })) }); k.at(0, .08 * w, 0, () => k.lathe([[.6 * w, -.12], [.76 * w, -.06], [.76 * w, .1], [.6 * w, .16]], { n: 10, m: 'trim', hi: [1] })); k.at(0, -.06 * w, .74 * w, () => k.lathe([[0, -.12], [.2 * w, 0], [0, .2 * w]], { n: 8, m: 'trim', soft: true }))
    },
  },
}

// ------------------------------------------------------------------ heads. They look along +Z from the joint of the neck
const HEADS = {
  soviet(k, o) {
    const e = o.wide ?? 1, S = form([[0, .1, -.7, .95, 1.0, .9], [0, .12, .1, 1.28, 1.05, 1.1], [0, .05, .95, 1.18, .82, 1.0], [0, -.08, 1.75, .8, .6, .66], [0, -.12, 2.5, .6, .5, .5], [0, -.05, 3.0, .62, .54, .5]])
    hide(k, S)
    // the brow: one cast slab from the neck to the snout, a gold band across it
    cover(k, S, { u: [.5, q => 3.7 - 1.3 * Math.abs(q * 2 - 1) ** 2], v: [p => -1.15 + .5 * p, p => 1.15 - .5 * p], h: .26, bulge: .12, nb: 8 })
    cover(k, S, { u: [q => 3.5 - .9 * Math.abs(q * 2 - 1) ** 2, q => 3.76 - .9 * Math.abs(q * 2 - 1) ** 2], v: [-.62, .62], h: .32, m: 'trim', na: 1 })
    on(k, S, 1.6, 0, .36, () => k.plate(star(.46), .1, { m: 'trim', b: .03 }))
    // the snout: a gold ring and a flat nose with two holes
    k.at(0, -.05, 2.95, () => { k.lathe([[.6, -.24], [.74, -.14], [.76, .1], [.62, .2], [.5, .2]], { axis: 'z', n: 16, m: 'trim', hi: [2] }); k.lathe([[.54, .14], [.46, .24], [0, .26]], { axis: 'z', n: 16, m: 'panel' }); k.mirror(() => k.at(.22, 0, .25, () => k.lathe([[.13, 0], [.13, .04], [0, .04]], { axis: 'z', n: 8, m: 'ink' }), [0, 0, 0], [.8, 1.3, 1])) }, [-.14, 0, 0])
    // the jaw below, open a little, and the tusks
    if (o.jaw) hide(k, form([[0, -.75, .3, .78, .4, .3], [0, -.92, 1.1, .74, .34, .34], [0, -.86, 2.0, .5, .22, .26], [0, -.76, 2.55, .34, .14, .14], [0, -.72, 2.7, .1, .06, .06]]), { m: 'frame' })
    k.mirror(() => {
      if (o.jaw) { taper(k, [[.42, -.72, 1.9, .26], [.86, -.64, 2.22, .25], [1.22, -.18, 2.5, .2], [1.2, .5, 2.6, .13], [1.0, .95, 2.5, .02]], { m: 'accent' }); aim(k, [.66, -.7, 2.08], [.9, .1, .65], [0, 1, 0], () => k.lathe([[.24, -.12], [.34, -.1], [.34, .1], [.24, .12]], { axis: 'z', n: 10, m: 'trim' })) }
      // a small hot eye under a heavy brow
      on(k, S, 2.15, 1.0, .02, () => { k.plate(oval(.24, .36, 10), .12, { m: 'ink', b: .02 }); k.at(0, .1, .02, () => k.plate(oval(.13, .2, 8), .08, { m: 'glow', b: .02 })) })
      on(k, S, 2.15, .78, .16, () => k.box(.26, .3, .95, { m: 'main', b: .07 }), -.12)
      // ears that stand out to the sides
      if (o.ears) { const E = form([[.8, .7, -.2, .3 * e, .16, .16], [.8 + .45 * e, .7 + .3 * e, -.3, .46 * e, .16, .16], [.8 + .9 * e, .7 + .5 * e, -.3 - .25 * e, .34 * e, .12, .12], [.8 + 1.2 * e, .7 + .55 * e, -.3 - .55 * e, .03, .03, .03]], [0, -.5, 1]); hide(k, E, { m: 'main', n: 10 }); cover(k, E, { u: [.5, 2.6], v: [2.4, 3.9], h: .05, m: 'panel', nb: 3, na: 3, b: .02 }) }
      // iron cheeks
      cover(k, S, { u: [.7, q => 2.1 - .5 * q], v: [1.5, 2.45], h: .2, bulge: .05 }); k.one(() => { for (const [u, v] of [[.95, 1.75], [1.6, 1.75], [.95, 2.2], [1.35, 2.2]]) on(k, S, u, v, .22, () => k.lathe([[.1, 0], [.1, .08], [0, .1]], { n: 6, m: 'trim' })) })
    })
  },
  allied(k, o) {
    const S = form([[0, 0, -.5, .55, .55, .6], [0, .06, .15, .88, .8, .8], [0, .1, .8, .94, .78, .78], [0, .04, 1.35, .7, .56, .56], [0, -.02, 1.7, .44, .4, .36]])
    hide(k, S)
    cover(k, S, { u: [.3, q => 3.5 - 1.6 * Math.abs(q * 2 - 1)], v: [-1.2, 1.2], h: .18, fold: .16 })
    // the beak, hooked, with a short lower half
    hide(k, form([[0, .1, 1.2, .64, .56, .3], [0, .08, 1.75, .52, .5, .3], [0, -.04, 2.35, .36, .4, .28], [0, -.32, 2.9, .2, .28, .24], [0, -.86, 3.12, .03, .05, .05]]), { m: 'trim' })
    if (o.jaw) hide(k, form([[0, -.4, 1.0, .5, .2, .24], [0, -.48, 1.65, .38, .16, .2], [0, -.58, 2.3, .12, .05, .08]]), { m: 'trim' })
    k.mirror(() => {
      // the eye under a blade
      on(k, S, 2.45, 1.12, .0, () => { k.plate([[-.24, -.46], [.24, -.3], [.24, .28], [-.1, .52]], .1, { m: 'ink', b: .02 }); k.at(.02, .08, .04, () => k.plate(oval(.15, .24, 10), .08, { m: 'glow', b: .02 })) })
      on(k, S, 2.3, .78, .1, () => k.plate([[-.12, -1.0], [.18, -.7], [.24, .5], [.02, .95], [-.18, .3]], .26, { m: 'main', b: .07 }), -.1)
      // tufts: three blades that sweep back, each longer than the head is high
      for (let i = o.ears ? 0 : 1; i < 3; i++) aim(k, [.55 + i * .16, .55 - i * .42, .2 - i * .08], [.42 + i * .1, .5 - i * .42, -1], [1 - i * .1, .5 + i * .2, 0], () => k.plate([[-.3, -.2], [.26, -.2], [.32, 1.4 - i * .1], [-.12, 2.5 - i * .3], [-.34, 1.2]], .18, { m: i === 1 ? 'trim' : i ? 'panel' : 'main', b: .06 }))
    })
  },
  empire(k, o) {
    const S = form([[0, 0, -.5, .55, .55, .55], [0, .08, .1, .95, .82, .76], [0, .05, .7, .92, .7, .68], [0, -.12, 1.2, .5, .42, .42], [0, -.24, 1.75, .26, .24, .24], [0, -.28, 2.0, .1, .1, .1]])
    hide(k, S, { m: 'frame' })
    // the mask: cream, folded along the nose, wide at the cheeks and pointed at the snout
    cover(k, S, { u: [q => .8 + .35 * Math.max(0, 1 - Math.abs(q * 2 - 1) * 3), q => 4.6 - 1.0 * Math.abs(q * 2 - 1) ** 1.5], v: [p => -1.95 + .3 * p, p => 1.95 - .3 * p], h: .15, fold: .12, nb: 8 })
    k.at(0, -.2, 1.96, () => k.lathe([[0, -.14], [.18, -.04], [.16, .1], [0, .18]], { axis: 'z', n: 8, m: 'ink', soft: true }))
    // the red mark on the forehead: a bud with two leaves
    on(k, S, 1.75, 0, .27, () => { k.plate(both([[0, .75], [.17, .25], [.13, -.12], [0, -.36]]), .08, { m: 'trim', b: .02 }); k.mirror(() => k.at(.16, 0, -.2, () => k.plate(both([[0, .62], [.13, .2], [0, -.16]]), .08, { m: 'trim', b: .02 }), [0, .8, 0])) })
    k.mirror(() => {
      // slanted eyes, and a red stroke that runs back from each
      on(k, S, 2.2, .98, .16, () => { k.plate([[-.2, -.52], [.1, -.34], [.2, .16], [.04, .46], [-.16, .12]], .08, { m: 'ink', b: .01 }); k.at(0, .05, -.03, () => k.plate([[-.09, -.3], [.06, -.2], [.1, .1], [-.02, .24], [-.09, .05]], .07, { m: 'glow', b: 0 })) }, .15)
      on(k, S, 2.0, 1.5, .15, () => k.plate([[-.12, -.72], [.08, -.5], [.11, .3], [.0, .62], [-.1, .1]], .07, { m: 'trim', b: .01 }), .1)
      // tall ears that face forward, red inside
      if (o.ears) aim(k, [.62, .55, .2], [.36, 1, -.22], [.25, .1, 1], () => { k.plate(both([[.4, -.25], [.52, .35], [.36, 1.05], [0, 1.95]]), .18, { m: 'main', b: .06 }); k.at(0, .12, 0, () => k.plate(both([[.2, 0], [.3, .4], [.2, .9], [0, 1.45]]), .12, { m: 'trim', b: .03 })) })
      // a ruff of petals behind the cheeks
      for (const [t, l, w] of [[.62, 1.45, .8], [.02, 1.6, .85], [-.62, 1.4, .8]]) aim(k, [.62 * Math.cos(t), .6 * Math.sin(t), -.05], [Math.cos(t), Math.sin(t), -.5], [.5 * Math.cos(t), .5 * Math.sin(t), 1], () => leaf(k, w, l))
    })
  },
}

// ------------------------------------------------------------------ the mount of the gun: a saddle ring, two cheeks and a housing
function mount(k, f, s = 1) {
  k.at(0, 0, 0, () => {
    if (f === 'soviet') {
      k.lathe([[1.0, -.3], [1.12, -.2], [1.12, .06], [.98, .16], [0, .16]], { n: 16, m: 'trim', hi: [2] })
      k.mirror(() => k.at(.72, .1, 0, () => { slice(k, [[-.75, 0], [.7, 0], [.62, .8], [.3, 1.12], [-.3, 1.12], [-.62, .8]], .3, { m: 'main', b: .08 }); k.at(0, .7, .05, () => pin(k, .16, .3)) }))
      k.at(0, .7, -.25, () => { k.lathe([[0, -.95], [.42, -.85], [.62, -.5], [.62, .35], [.5, .5], [0, .5]], { axis: 'z', n: 14, m: 'panel', hi: [3] }) })
    } else if (f === 'allied') {
      k.lathe([[.86, -.3], [.94, -.2], [.94, 0], [.82, .1], [0, .1]], { n: 20, m: 'frame', hi: [2] })
      k.mirror(() => k.at(.56, .06, 0, () => slice(k, [[-.6, 0], [.75, 0], [.6, .62], [.2, .95], [-1.3, 1.2], [-.7, .6]], .22, { b: .07 })))
      k.at(0, .62, -.1, () => slice(k, [[-.9, .3], [-.4, -.36], [.5, -.36], [.62, .3], [.1, .42]], .84, { m: 'panel', b: .08 })); k.at(-.3, 1.02, .1, () => k.lathe([[.17, -.1], [.17, .14], [.1, .2], [0, .2]], { axis: 'z', n: 12, m: 'trim' }))
    } else {
      k.lathe([[.86, -.3], [1.0, -.18], [1.0, 0], [.84, .12], [0, .12]], { n: 6, m: 'frame', hi: [2] })
      k.mirror(() => k.at(.58, .06, 0, () => { slice(k, [[-.55, 0], [.55, 0], [.7, .6], [.2, 1.2], [.02, .98], [-.6, 1.25], [-.42, .6]], .18, { b: .06 }); k.at(0, .62, 0, () => pin(k, .1, .22, 'trim', 6)) }))
      k.at(0, .62, -.1, () => k.lathe([[0, -.7], [.3, -.62], [.46, -.2], [.46, .4], [.36, .5], [0, .5]], { axis: 'z', n: 6, m: 'frame', hi: [3] }))
    }
  }, [0, 0, 0], s)
}
const GUN = { soviet: [.7, .45], allied: [.62, .5], empire: [.62, .4] }

// ------------------------------------------------------------------ the numbers of each animal
// spine: seven stations from the rump to the neck. fore, hind: the legs. hs: how large the head is, gs: how large the gun. size: everything
const KINDS = {
  big: {
    soviet: {
      spine: [[0, 3.0, -3.6, .45, .5, .5], [0, 3.05, -3.15, 1.2, 1.05, 1.0], [0, 3.1, -2.0, 1.55, 1.3, 1.25], [0, 3.1, -.5, 1.7, 1.45, 1.4], [0, 3.2, 1.0, 1.9, 1.75, 1.7], [0, 3.1, 2.2, 1.6, 1.5, 1.55], [0, 2.95, 3.0, 1.0, 1.0, 1.0]],
      head: [0, 3.15, 2.75], nose: .34, gun: [0, 4.95, .55], gs: .74, stride: 3.6, size: 1.05,
      fore: { hip: [1.6, 2.9, 1.5], foot: [1.75, 1.6], a: 1.15, b: 1.15, c: .3, lean: .1, h: .62, w: 1.05 }, hind: { hip: [1.3, 3.1, -2.2], foot: [1.5, -2.35], a: 1.4, b: 1.3, c: .85, lean: .42, h: .6, w: 1 },
      tail: { at: [0, 3.6, -3.4], rot: -.2, seg: [[.8, -.7, .22, .19, .17], [.7, -.5, .17, .15, .16]] },
    },
    allied: {
      spine: [[0, 4.05, -3.5, .3, .4, .4], [0, 4.1, -3.1, .8, .8, .8], [0, 4.15, -2.1, 1.0, .95, 1.0], [0, 4.3, -.7, .85, .75, .75], [0, 3.85, .8, 1.25, 1.25, 1.6], [0, 3.9, 2.0, 1.15, 1.15, 1.55], [0, 4.2, 2.8, .72, .82, .95]],
      head: [0, 4.4, 4.0], nose: .16, gun: [0, 5.25, .5], gs: .7, stride: 4.6, hs: 1.08,
      fore: { hip: [1.05, 3.6, 1.6], foot: [1.2, 1.9], a: 1.6, b: 1.65, c: .4, lean: .2, h: .55, w: 1 }, hind: { hip: [.9, 4.1, -2.4], foot: [1.15, -2.6], a: 1.8, b: 1.8, c: 1.3, lean: .52, h: .55, w: 1 },
      tail: { at: [0, 4.4, -3.3], rot: -.2, seg: [[1.3, .2, .36, .28, .24], [1.2, .15, .24, .21, .19], [1.0, .1, .19, .17, .16]] },
    },
    empire: {
      spine: [[0, 3.8, -3.2, .3, .4, .4], [0, 3.85, -2.8, .8, .82, .8], [0, 3.9, -1.9, 1.0, .95, .95], [0, 4.05, -.6, .74, .72, .72], [0, 3.7, .8, 1.12, 1.1, 1.35], [0, 3.8, 1.9, 1.02, 1.05, 1.25], [0, 4.0, 2.6, .66, .76, .8]],
      head: [0, 4.15, 3.5], nose: .12, gun: [0, 5.0, .5], gs: .7, stride: 4.4, hs: 1.12,
      fore: { hip: [1.0, 3.5, 1.5], foot: [1.1, 1.75], a: 1.55, b: 1.6, c: .4, lean: .16, h: .5, w: 1 }, hind: { hip: [.85, 3.9, -2.1], foot: [1.05, -2.35], a: 1.75, b: 1.7, c: 1.25, lean: .5, h: .5, w: 1 },
      tail: { at: [0, 4.2, -2.9], rot: -.62, seg: [[1.2, .3, .34, .36, .46], [1.7, .4, .46, .62, .7], [2.5, -.6, .7, .56, .06]] },
    },
  },
  // small and quick: a short body on long legs, and a head that is much too large
  small: {
    soviet: {
      spine: [[0, 3.3, -2.5, .4, .5, .5], [0, 3.35, -2.1, 1.0, .95, .9], [0, 3.35, -1.3, 1.25, 1.1, 1.05], [0, 3.3, -.3, 1.3, 1.15, 1.1], [0, 3.35, .8, 1.45, 1.35, 1.35], [0, 3.3, 1.6, 1.25, 1.2, 1.25], [0, 3.2, 2.2, .85, .85, .85]],
      head: [0, 3.35, 2.1], nose: .22, gun: [0, 4.75, -.1], gs: .72, stride: 4.2, hs: 1.06, size: .56, quick: true,
      fore: { hip: [1.2, 3.1, 1.2], foot: [1.35, 1.35], a: 1.3, b: 1.3, c: .35, lean: .14, h: .62, w: .82 }, hind: { hip: [1.0, 3.3, -1.5], foot: [1.2, -1.7], a: 1.5, b: 1.45, c: 1.0, lean: .5, h: .6, w: .8 },
      tail: { at: [0, 3.8, -2.35], rot: -.5, seg: [[.7, -.5, .2, .17, .15], [.6, -.6, .15, .14, .15]] },
    },
    allied: {
      spine: [[0, 4.1, -2.2, .3, .35, .35], [0, 4.15, -1.9, .66, .66, .66], [0, 4.15, -1.2, .8, .78, .82], [0, 4.25, -.3, .7, .62, .62], [0, 3.95, .7, .95, .95, 1.2], [0, 4.0, 1.5, .9, .92, 1.15], [0, 4.25, 2.0, .6, .7, .75]],
      head: [0, 4.0, 2.75], nose: .06, gun: [0, 5.2, -.1], gs: .68, stride: 5, hs: 1.4, size: .5, quick: true,
      fore: { hip: [.8, 3.7, 1.1], foot: [1.0, 1.35], a: 1.65, b: 1.7, c: .45, lean: .24, h: .6, w: .86 }, hind: { hip: [.7, 4.1, -1.4], foot: [1.0, -1.6], a: 1.8, b: 1.8, c: 1.4, lean: .56, h: .6, w: .86 },
      tail: { at: [0, 4.4, -2.0], rot: -.4, seg: [[1.0, .1, .28, .24, .2], [.9, .2, .2, .18, .17]] },
    },
    empire: {
      spine: [[0, 3.9, -2.1, .3, .35, .35], [0, 3.95, -1.8, .66, .66, .64], [0, 3.95, -1.1, .8, .76, .76], [0, 4.05, -.2, .64, .6, .6], [0, 3.8, .8, .9, .9, 1.1], [0, 3.9, 1.5, .84, .86, 1.0], [0, 4.1, 2.0, .56, .64, .68]],
      head: [0, 3.85, 2.6], nose: .1, gun: [0, 5.05, -.1], gs: .68, stride: 4.8, hs: 1.34, size: .5, quick: true,
      fore: { hip: [.78, 3.6, 1.1], foot: [.9, 1.3], a: 1.6, b: 1.65, c: .45, lean: .2, h: .55, w: .84 }, hind: { hip: [.66, 3.95, -1.3], foot: [.9, -1.55], a: 1.75, b: 1.7, c: 1.35, lean: .54, h: .55, w: .84 },
      tail: { at: [0, 4.2, -1.9], rot: -.75, seg: [[1.0, .35, .34, .38, .5], [1.8, .4, .5, .74, .84], [2.6, -.65, .84, .66, .07]] },
    },
  },
  // in the air: heights count from the middle of the body. wing: where it grows from the shoulder
  air: {
    soviet: {
      spine: [[0, .1, -3.0, .3, .35, .35], [0, .1, -2.6, .85, .8, .75], [0, .1, -1.7, 1.15, 1.0, .95], [0, .1, -.5, 1.35, 1.15, 1.1], [0, .2, .8, 1.65, 1.45, 1.4], [0, .15, 1.9, 1.4, 1.3, 1.3], [0, 0, 2.6, .9, .9, .9]],
      head: [0, .1, 2.35], nose: .12, gun: [0, 1.72, .3], gs: .72, stride: 7, ears: 1.45, high: 5.2, size: .8, wing: [1.25, .75, .9],
      fore: { hip: [1.15, -.4, 1.3], a: 1.0, b: 1.0, c: .3, h: .6, w: .72 }, hind: { hip: [.85, -.1, -1.8], a: 1.2, b: 1.1, c: .7, h: .6, w: .72 },
      tail: { at: [0, .3, -2.8], rot: -.1, seg: [[.9, .2, .22, .19, .17], [.8, .2, .17, .15, .16]] },
    },
    allied: {
      spine: [[0, .1, -3.4, .3, .35, .35], [0, .1, -3.0, .7, .7, .7], [0, .1, -2.0, .85, .82, .85], [0, .15, -.7, .8, .72, .72], [0, .05, .8, 1.15, 1.1, 1.3], [0, .1, 1.9, 1.05, 1.02, 1.2], [0, .2, 2.6, .68, .76, .8]],
      head: [0, .1, 3.6], nose: .1, gun: [0, 1.32, .3], gs: .7, stride: 7, high: 5.4, size: .8, wing: [.95, .6, 1.1],
      fore: { hip: [.85, -.4, 1.4], a: 1.3, b: 1.3, c: .4, h: .55, w: .85 }, hind: { hip: [.7, 0, -2.2], a: 1.5, b: 1.5, c: 1.1, h: .55, w: .85 },
      tail: { at: [0, .25, -3.2], rot: 0, seg: [[1.2, .05, .34, .28, .24], [1.1, .05, .24, .21, .19]] },
    },
    empire: {
      spine: [[0, .1, -3.0, .3, .35, .35], [0, .1, -2.6, .7, .7, .68], [0, .1, -1.8, .88, .84, .84], [0, .2, -.6, .68, .64, .64], [0, .05, .8, 1.02, 1.0, 1.15], [0, .1, 1.8, .94, .95, 1.08], [0, .2, 2.4, .6, .68, .7]],
      head: [0, .1, 3.2], nose: .08, gun: [0, 1.22, .3], gs: .7, stride: 7, hs: 1.05, high: 5.4, size: .8, wing: [.85, .55, 1.0],
      fore: { hip: [.8, -.35, 1.3], a: 1.3, b: 1.3, c: .4, h: .5, w: .85 }, hind: { hip: [.65, 0, -1.9], a: 1.5, b: 1.4, c: 1.05, h: .5, w: .85 },
      tail: { at: [0, .3, -2.7], rot: .1, seg: [[1.2, .1, .34, .36, .46], [1.6, .15, .46, .72, .8], [2.6, .15, .8, .6, .07]] },
    },
  },
}
/** What lies on the trunk of the big animals. S: the trunk, g: the numbers of the animal. */
const TRUNK = {
  soviet(k, S, { from = 0, lite, air, bare } = {}) {
    hide(k, S, { a: from })
    if (lite) {
      // a young one: bare hide with gold stripes, a saddle, and one row of bristles
      cover(k, S, { u: [q => 2.3 + .3 * Math.sin(PI * q), q => 5.3 - .4 * Math.abs(q * 2 - 1)], v: [p => -1.15 + .2 * p, p => 1.15 - .2 * p], h: .28, bulge: .1, nb: 8 })
      cover(k, S, { u: [q => 2.14 + .3 * Math.sin(PI * q), q => 2.36 + .3 * Math.sin(PI * q)], v: [-1.18, 1.18], h: .37, m: 'trim', na: 1, nb: 8 })
      k.mirror(() => { for (const [a, b, v] of [[.6, 2.0, .75], [.75, 2.9, 1.45]]) cover(k, S, { u: [a, b], v: [p => v - .13 * Math.sin(PI * p) - .03, p => v + .13 * Math.sin(PI * p) + .03], h: .06, m: 'trim', b: .02, nb: 1, sink: .02 }) })
      for (const [u, z] of [[1.95, 1], [1.35, .9], [.8, .75]]) on(k, S, u, 0, 0, () => slice(k, [[-.42, -.1], [.4, -.1], [.1, .5], [-.66, 1.0], [-.5, .4]], .28, { m: 'frame', b: .06 }), 0, z)
      cover(k, S, { u: [3.3, 3.75], v: [1.17, PI * 2 - 1.17], h: .12, m: 'frame', nb: 10, na: 1 }); k.mirror(() => on(k, S, 3.5, 2.0, .16, () => k.box(.5, .2, .6, { m: 'trim', b: .06 })))
      return
    }
    // slabs over the back, each one under the next, and a great bowl over the shoulders
    for (const [a, b, v] of [[.5, 1.5, 1.0], [1.25, 2.4, 1.1], [2.15, 3.3, 1.15]]) if (a >= from) cover(k, S, { u: [q => a + .2 * Math.sin(PI * q), b], v: [-v, v], h: .22, bulge: .08, nb: 8 })
    cover(k, S, { u: [q => 3.1 + .4 * Math.sin(PI * q), q => 5.7 - .4 * Math.abs(q * 2 - 1)], v: [p => -1.4 + .2 * p, p => 1.4 - .2 * p], h: .36, bulge: .1, nb: 10 })
    cover(k, S, { u: [q => 2.94 + .4 * Math.sin(PI * q), q => 3.16 + .4 * Math.sin(PI * q)], v: [-1.42, 1.42], h: .46, m: 'trim', na: 1, nb: 10 })
    k.mirror(() => {
      // two rows of iron bristles, and a stack that sweeps back from under the bowl
      ;[2.75, 2.2, 1.65, 1.1].forEach((u, i) => u >= from && on(k, S, u, .42, .16, () => k.at(0, 0, 0, () => slice(k, [[-.42, -.1], [.4, -.1], [.1, .5], [-.62, 1.0], [-.5, .4]], .2, { m: 'frame', b: .06 }), [0, 0, -.12]), 0, 1.1 - i * .1))
      if (!air) on(k, S, 3.1, 1.12, .3, () => { k.at(0, .1, 0, () => k.lathe([[.34, -.5], [.34, 1.1], [.46, 1.2], [.46, 1.62], [.34, 1.62], [.34, 1.3], [0, 1.3]], { axis: 'z', n: 12, m: 'metal', hi: [2] }), [-.42, PI - .2, 0]) })
      // the girth: a strap with a gold buckle
      on(k, S, 3.6, 2.0, .16, () => k.box(.5, .2, .7, { m: 'trim', b: .06 }))
    })
    cover(k, S, { u: [3.35, 3.75], v: [1.42, PI * 2 - 1.42], h: .12, m: 'frame', nb: 10, na: 1 })
  },
  allied(k, S, { from = 0, lite, air, bare } = {}) {
    hide(k, S, { a: from })
    for (const [a, b] of [[.6, 2.0], [1.7, 3.2]]) if (b - 1 >= from) cover(k, S, { u: [q => a + 1.0 * Math.abs(q * 2 - 1), b], v: [-1.05, 1.05], h: .17, fold: .14, nb: 8 })
    cover(k, S, { u: [q => 3.0 + .8 * Math.abs(q * 2 - 1), 5.6], v: [-1.35, 1.35], h: .24, fold: .1, nb: 8 })
    cover(k, S, { u: [3.5, 3.95], v: [1.36, PI * 2 - 1.36], h: .1, m: 'frame', nb: 10, na: 1 })
    k.mirror(() => {
      // three long feathers sweep back from the shoulder, past the ribs
      for (let i = 0; i < (air || bare ? 0 : lite ? 2 : 3); i++) { const p = S(4.5 - i * .12, 1.15 + i * .34, .2); aim(k, p, [.3 - i * .02, .22 - i * .2, -1], [1, .7 - i * .5, .2], () => k.plate([[-.34, -.3], [.3, -.3], [.36, 1.6 - i * .15], [-.16, 2.9 - i * .4], [-.38, 1.5]], .18, { m: i === 1 ? 'panel' : i ? 'trim' : 'main', b: .06 })) }
    })
  },
  empire(k, S, { from = 0, lite, air, bare } = {}) {
    hide(k, S, { a: from })
    for (const [a, b] of [[.6, 2.1], [1.8, 3.4]]) if (a >= from) cover(k, S, { u: [q => a + .5 * Math.abs(q * 2 - 1) ** 2 + .3 * Math.max(0, 1 - Math.abs(q * 2 - 1) * 4), b], v: [-1.0, 1.0], h: .16, fold: .12, nb: 8 })
    cover(k, S, { u: [3.1, 5.5], v: [-1.35, 1.35], h: .2, fold: .14, nb: 8 })
    cover(k, S, { u: [3.5, 3.9], v: [1.36, PI * 2 - 1.36], h: .1, m: 'trim', nb: 10, na: 1 })
    // petals that hang from the shoulders and the hips, their tips turned up
    k.mirror(() => { for (const [u, v, l, w, z] of [[4.55, 1.05, 2.0, 1.5, -.5], [1.7, .95, 1.6, 1.25, -.7]]) if (u >= from && !(air && u > 3)) aim(k, S(u, v, .16), [.9, -.75, z], [.8, 1, 0], () => leaf(k, w, l, { fold: .2 })) })
  },
}
const NECK = {
  soviet: null,
  allied: [[0, -.35, -1.9, .85, .85, 1.0], [0, -.1, -1.0, .72, .72, .8], [0, 0, 0, .58, .56, .6]],
  empire: [[0, -.35, -1.7, .75, .8, .95], [0, -.1, -.9, .64, .64, .74], [0, 0, 0, .54, .52, .55]],
}
/** What is at the end of a tail when no gear is there: a tuft of wire, a fan of feathers, a flame of petals. */
const TIPS = {
  soviet: k => { k.lathe([[.16, -.05], [.26, 0], [.26, .2], [.16, .26]], { axis: 'z', n: 10, m: 'trim' }); for (const a of [-.5, 0, .5]) k.at(0, 0, .15, () => slice(k, [[0, -.14], [.4, -.2], [.95, .02], [.4, .16], [0, .12]], .2, { m: 'frame', b: .05 }), [a * .4, a, 0]) },
  allied: k => { k.at(0, 0, 0, () => k.lathe([[.2, -.1], [.28, 0], [.28, .22], [.18, .3]], { axis: 'z', n: 12, m: 'frame' })); for (const [x, m, l] of [[-.62, 'panel', 1.5], [.62, 'panel', 1.5], [-.3, 'main', 1.9], [.3, 'main', 1.9], [0, 'trim', 2.1]]) k.at(0, x ? .04 : .12, .05, () => k.plate(x ? [[-.2, 0], [.2, 0], [.32, l - (x > 0 ? .1 : .6)], [-.32, l - (x > 0 ? .6 : .1)]] : both([[.18, 0], [.26, l - .4], [0, l]]), .14, { m, b: .05 }), [0, x, 0]) },
  empire: () => {},
}
/** A tail of segments [length, bend upwards, radius at the root, in the middle, at the end]. rot below 0 points up. bare: something else goes on its end. */
function tail(rig, f, node, T, bare, scale = 1) {
  let at = rig.node(node, T.at, [T.rot, PI, 0]); const js = []
  T.seg.forEach(([l, up, r0, r1, r2], i) => {
    if (i) at = rig.node(at, [0, 0, T.seg[i - 1][0] * scale], [-up, 0, 0])
    js.push([at, at.rotation.x])
    const last = i === T.seg.length - 1, c = r => [r * scale, r * scale, r * scale]
    rig.add('body', at, k => {
      k.piece = 100 + i * 17; const S = form([[0, 0, -r0 * scale * .6, ...c(r0 * .8)], [0, 0, 0, ...c(r0)], [0, 0, l * scale * .5, ...c(r1)], [0, 0, l * scale, ...c(r2)], [0, 0, l * scale + r2 * scale * .4, ...c(r2 * .8)]]); hide(k, S, { m: 'panel', n: 10, seg: 2 })
      if (f === 'allied') cover(k, S, { u: [1.0, q => 3.3 - .6 * Math.abs(q * 2 - 1)], v: [-1.3, 1.3], h: .09, fold: .06, na: 3 })
      // the brush of a fox: long petals close around it, and the point is red
      if (f === 'empire') {
        if (i === 0) for (const u of [1.6, 2.6]) k.at(0, 0, S.at(u)[2], () => k.lathe([[r0 * .9, -.12], [r0 * 1.25, -.06], [r0 * 1.25, .08], [r0 * .9, .14]].map(([r, z]) => [r * scale, z]), { axis: 'z', n: 8, m: 'trim', hi: [1] }))
        else for (let j = 0; j < 5; j++) { const a = j / 5 * PI * 2 + i * .6; cover(k, S, { u: [i === 1 ? 1.0 : .7, q => (i === 1 ? 3.8 : 3.05) - .9 * Math.abs(q * 2 - 1) ** 2 - .25 * Math.max(0, 1 - Math.abs(q * 2 - 1) * 3)], v: [p => a - .58 * Math.sin(.6 + p * 1.9), p => a + .58 * Math.sin(.6 + p * 1.9)], h: .11, fold: .08, tip: i === 1 ? .16 : .05, na: 6 }) }
        if (last) hide(k, S, { m: 'trim', n: 10, seg: 3, a: 2.4, d: .06 })
      }
      if (last && !bare) k.at(0, 0, l * scale, () => TIPS[f](k), [0, 0, 0], scale)
    })
  })
  return { end: at, js, len: T.seg[T.seg.length - 1][0] * scale }
}

/** Gear that sits on the head, and gear that goes on the end of the tail: for these the head and the tail are the place. */
/** The spot on the forehead for any other gear that looks ahead. */
const BROW = { soviet: [0, 1.25, 1.45], allied: [0, 1.15, 1.0], empire: [0, 1.0, .9] }
const ON_HEAD = ['horns', 'jaw', 'crest', 'ears'], ON_TAIL = ['club', 'scent']
/** Trunk, head, tail and gun on a frame. Returns the turning joint of the gun, and what moves the soft parts: move(go, c), c counts the steps. */
function creature(rig, u, f, g, frame, { from = 0, lite = false, air = false, level = 0 } = {}) {
  const has = at => (u.parts ?? []).find(p => p.at === at)?.draw, S = form(g.spine), hs = g.hs ?? 1, js = []
  rig.add('body', frame, k => TRUNK[f](k, S, { from, lite, air, bare: has('sides') === 'plates' }))
  const neck = rig.node(frame, g.head, [g.nose, 0, 0])
  rig.add('body', neck, k => { k.piece = 60; k.at(0, 0, 0, () => { if (NECK[f]) hide(k, form(NECK[f])); HEADS[f](k, { ears: has('roof') !== 'ears', jaw: has('front') !== 'jaw', wide: g.ears }) }, [0, 0, 0], hs) })
  let end
  if (g.tail) { const t = tail(rig, f, frame, g.tail, ON_TAIL.includes(has('rear'))); js.push(...t.js); end = t }
  const tur = rig.node(level ? rig.node(frame, g.gun, [level, 0, 0]) : frame, level ? [0, 0, 0] : g.gun), [gy, gz] = GUN[f], flank = S(2.7, PI / 2), back = S(Math.max(1.9, from + .1), 0, .1), low = S(1.1, 0, .1)
  rig.add('turret', tur, k => { k.piece = 140; mount(k, f) })
  const head = at => ({ node: neck, at, scale: hs })
  rig.sockets = {
    main: { node: tur, at: [0, gy, gz], scale: g.gs }, secondary: { node: tur, at: [1.25, gy + .1, -.1], scale: .42 }, coax: { node: tur, at: [-1, gy - .1, .2], scale: .36 },
    roof: ON_HEAD.includes(has('roof')) ? head([0, 0, 0]) : { node: frame, at: back, scale: .62 }, inside: { node: frame, at: low, scale: .6 },
    front: ON_HEAD.includes(has('front')) ? head([0, 0, 0]) : { node: neck, at: BROW[f].map(x => x * hs), rot: [-.2, 0, 0], scale: .5 * hs },
    rear: end && ON_TAIL.includes(has('rear')) ? { node: end.end, at: [0, 0, end.len], rot: [0, 0, 0] } : { node: frame, at: [0, g.spine[1][1] - .15, g.spine[0][2] - .12], scale: .58 },
    sides: { node: frame, at: [Math.max(flank[0] + .36, g.hind.hip[0] + .78 * g.hind.w), flank[1] + .3, flank[2] + (from ? .4 : .1)], scale: .62 },
  }
  const move = (go, c) => {
    neck.rotation.set(g.nose + go * .06 * Math.sin(c * 2 + .4), go * .05 * Math.sin(c), 0)
    js.forEach(([n, x], i) => { n.rotation.x = x + go * .06 * Math.sin(c * 2 - i); n.rotation.y = (i ? 0 : PI) + go * .16 * Math.sin(c - i * .8) })
  }
  return { tur, S, neck, move }
}

/** Puts the gear for the feet on every foot. The sockets get a place for it that is empty: parts-beast.js draws nothing there on a beast. */
function dress(rig, u, f, frame, paws, wings) {
  const d = (u.parts ?? []).find(p => p.at === 'drive')?.draw
  if (FEET[d]) for (const p of paws) rig.add('drive', p.node, k => { k.piece = 215; k.at(0, 0, 0, () => FEET[d][f](k, p.w, p.h), [0, 0, 0], [p.s, 1, 1]) })
  const beside = (dx, dy, dz) => rig.sockets.sides.at.map((x, i) => x + [dx, dy, dz][i])
  rig.sockets.drive = wings ?? (FEET[d] ? { node: frame, at: [0, 0, 0] } : d === 'wings' ? { node: rig.sockets.sides.node, at: beside(-.5, .8, .5), scale: .8, low: true } : { node: rig.sockets.sides.node, at: beside(-.2, -.7, -.6), scale: .34, low: true })
}

/** On four legs: the big one walks, the small one trots. */
function beast(rig, u, f, g) {
  const L = LIMBS[f], legs = [], long = (u.parts ?? []).some(p => p.at === 'drive' && FEET[p.draw])
  for (const s of [1, -1]) for (const name of ['hind', 'fore']) {
    const l = g[name], fore = name === 'fore', at = g.quick ? (fore === s > 0 ? .5 : 0) : (fore ? .25 : 0) + (s > 0 ? 0 : .5)
    legs.push({ ...l, s, hip: [l.hip[0] * s, l.hip[1], l.hip[2]], foot: [l.foot[0] * s, l.foot[1] + (s > 0 ? .28 : -.28) * (fore ? 1 : -1)], bend: fore ? -1 : 1, at, toe: long ? Math.max(1, 4.2 * l.w) : 1, draw: L[name](l.w) }) // long claws need a higher step
  }
  const { frame, paws } = prowl(rig, legs, { stride: g.stride, size: g.size, duty: g.quick ? .52 : .66, lift: g.quick ? .9 : .7, bob: g.quick ? .16 : .08 })
  const { tur, move } = creature(rig, u, f, g, frame, { lite: g.quick })
  dress(rig, u, f, frame, paws)
  rig.tick.push(o => move(clamp(o.moving ?? 0, 0, 1), (o.roll ?? 0) / g.stride / (g.size ?? 1) * PI * 2))
  return { tur }
}

/** Legs that do not stand: every joint has its own angle, as given in the order thigh, shin, shank, paw. */
function hang(rig, f, frame, legs) {
  const L = LIMBS[f]
  return legs.map(({ s, name, g: l, pose, out = 0 }, i) => {
    const hip = rig.node(frame, [l.hip[0] * s, l.hip[1], l.hip[2]], [0, 0, s * out]), one = rig.node(hip, [0, 0, 0], [pose[0], 0, 0]), two = rig.node(one, [0, -l.a, 0], [pose[1], 0, 0]), three = rig.node(two, [0, -l.b, 0], [pose[2], 0, 0]), paw = rig.node(three, [0, -l.c, 0], [pose[3], 0, 0]), d = L[name](l.w)
    ;[[one, d.upper, l.a], [two, d.lower, l.b], [three, d.shank, l.c], [paw, d.paw, l.h]].forEach(([n, fn, x], j) => rig.add('drive', n, k => { k.piece = (i * 4 + j + 1) * 23 % 240; k.at(0, 0, 0, () => fn(k, x), [0, 0, 0], [s, 1, 1]) }))
    return { node: paw, s, h: l.h, w: l.w, fore: name === 'fore', one, two, pose }
  })
}

// ------------------------------------------------------------------ wings: from the shoulder at 0, 0, 0 outwards along +X. in: the arm, out: the hand, that folds at x = 2.4
/** A thin skin between corners, the first one is where it is gathered. */
const web = (k, p, th, m) => free(k, m, () => {
  let N = [0, 0, 0]; for (let i = 1; i + 1 < p.length; i++) N = add(N, cross(sub(p[i], p[0]), sub(p[i + 1], p[0]))); if (N[1] < 0) { p = [p[0], ...p.slice(1).reverse()]; N = N.map(x => -x) } N = unit(N)
  const low = p.map(q => add(q, N, -th)), M = N.map(x => -x)
  for (let i = 1; i + 1 < p.length; i++) { k.tri(p[0], p[i], p[i + 1], N); k.tri(low[0], low[i + 1], low[i], M) }
  p.forEach((a, i) => { const j = (i + 1) % p.length; k.quad(low[i], low[j], p[j], a) })
})
/** One feather with a slanted end, along +Z. */
const quill = (w, l, d = 1) => [[-w * .36, 0], [w * .36, 0], [w * .5, l * .55], [w * .5, l - (d > 0 ? 0 : w * .8)], [-w * .5, l - (d > 0 ? w * .8 : 0)], [-w * .5, l * .55]]
export const WINGS = {
  soviet: {
    // a bat: thick bones, skin between them, iron on the arm
    in(k) {
      web(k, [[0, .1, .1], [2.4, .32, .7], [2.4, .02, -2.9], [1.5, .0, -2.1], [0, -.1, -2.7]], .09, 'panel')
      const S = form([[-.4, 0, 0, .3, .3, .3], [.4, .16, .1, .46, .4, .4], [1.4, .34, .5, .38, .34, .34], [2.5, .34, .75, .3, .28, .28]], [0, 0, -1]); hide(k, S, { m: 'frame', n: 10 }); cover(k, S, { u: [.6, 2.6], v: [-1.7, 1.5], h: .15, bulge: .06 })
      k.at(2.4, .32, .7, () => k.lathe([[.3, -.36], [.42, -.28], [.42, .28], [.3, .36], [0, .36]], { n: 12, m: 'trim', hi: [1] })); taper(k, [[2.45, .4, .95, .2], [2.55, .62, 1.5, .17], [2.45, .5, 2.0, .02]], { ref: [1, 0, 0] })
      taper(k, [[2.4, .3, .6, .17], [2.42, .2, -1.2, .14], [2.4, .02, -3.0, .06]], { m: 'frame' })
    },
    out(k) {
      const tips = [[0, -.3, -3.6], [1.7, -.3, -3.3], [3.1, -.2, -2.1], [3.6, .1, .5]], P = [0, 0, 0]
      for (let i = 0; i < 3; i++) { const [a, b] = [tips[i], tips[i + 1]], m = add(a, b).map(x => x * .5 * .8); web(k, [P, a, add(m, a, .06), add(m, b, .06), b], .09, 'panel') }
      tips.slice(1).forEach((t, i) => { const m = t.map(x => x * .55); taper(k, [[0, .02, 0, .19], [m[0], m[1] + .16, m[2] + .12, .15], [t[0] * 1.05, t[1], t[2] * 1.05, .05]], { m: 'frame', ref: i === 2 ? [0, 0, -1] : [1, 0, .4] }); k.at(m[0], m[1] + .16, m[2] + .12, () => k.lathe([[0, -.22], [.22, -.1], [.22, .1], [0, .22]], { n: 8, m: 'trim' })) })
    },
  },
  allied: {
    // a bird of prey: three layers of feathers, each cut at a slant
    in(k) {
      for (let i = 0; i < 4; i++) k.at(.25 + i * .66, -.02 + i * .03, .3, () => k.plate(quill(.82, 2.9 + i * .1), .12, { m: i % 2 ? 'panel' : 'main', b: .04 }), [.06, PI, 0])
      for (let i = 0; i < 2; i++) k.at(.62 + i * 1.0, .16, .45, () => k.plate(quill(1.2, 1.7), .13, { m: 'main', b: .05 }), [.03, PI, 0])
      const S = form([[-.4, .1, .1, .5, .3, .3], [.5, .2, .35, .62, .34, .3], [1.6, .26, .6, .5, .28, .26], [2.5, .24, .7, .36, .22, .22]], [0, 0, -1]); hide(k, S, { n: 10 }); cover(k, S, { u: [.4, q => 3 - .3 * q], v: [-1.6, 1.3], h: .12, fold: .1 })
      k.at(2.4, .24, .7, () => k.lathe([[.34, -.2], [.4, -.14], [.4, .2], [.3, .28], [0, .28]], { n: 14, m: 'trim', hi: [2] }))
    },
    out(k) {
      const n = 5; for (let i = 0; i < n; i++) { const a = i / (n - 1) * 1.5 + .02, l = 3.1 + Math.sin(i / (n - 1) * PI * .8) * .8; k.at(Math.sin(a) * .1, -.12 + i * .035, -.1, () => k.plate(quill(1.02, l), .12, { m: i % 2 ? 'main' : 'panel', b: .05 }), [.05, PI - a, 0]) }
      for (let i = 0; i < 3; i++) { const a = i / 2 * 1.35 + .12; k.at(0, .1 + i * .03, 0, () => k.plate(quill(1.02, 1.85), .12, { m: i === 2 ? 'trim' : 'main', b: .05 }), [.03, PI - a, 0]) }
      k.lathe([[.3, -.2], [.4, .06], [.4, .26], [.28, .34], [0, .34]], { n: 14, m: 'frame' }); k.lathe([[.2, .3], [.2, .44], [0, .46]], { n: 12, m: 'trim' })
    },
  },
  empire: {
    // a folding fan: long petals from one red pin, their tips turned up
    in(k) {
      for (let i = 0; i < 2; i++) aim(k, [.75 + i * 1.0, .02 + i * .05, .2], [.14 + i * .1, .04, -1], [0, 1, 0], () => leaf(k, 1.25, 2.6 + i * .2, { fold: .12 }))
      k.at(0, .2, .3, () => k.lathe([[0, -.4], [.36, -.4], [.42, .4], [.34, 1.4], [.28, 2.2], [0, 2.2]], { axis: 'x', n: 6, m: 'frame' }), [0, -.18, .04]); for (const x of [.7, 1.6]) k.at(x, .24, .3 + x * .18, () => k.lathe([[.36, -.1], [.48, -.06], [.48, .08], [.36, .12]], { axis: 'x', n: 6, m: 'trim', hi: [1] }), [0, -.18, 0])
    },
    out(k) {
      for (let i = 0; i < 5; i++) { const a = i / 4 * 1.7 - .05; aim(k, [Math.sin(a) * .2, .02 + i * .05, -Math.cos(a) * .2], [Math.sin(a), .1 + i * .02, -Math.cos(a)], [0, 1, 0], () => leaf(k, 1.3, 3.4 + Math.sin(i / 4 * PI) * .45, { fold: .14 })) }
      k.at(0, .2, 0, () => { k.lathe([[.5, -.3], [.62, -.1], [.62, .1], [.5, .2], [0, .2]], { n: 6, m: 'frame', hi: [2] }); k.at(0, .2, 0, () => flower(k, .62)) })
    },
  },
}

/** On wings: the legs are tucked in, and the wings beat only on the move. */
function flyer(rig, u, f, g) {
  const high = g.high, root = rig.node(null, [0, high, 0], [0, 0, 0], g.size), frame = rig.node(root), { tur, move } = creature(rig, u, f, g, frame, { air: true }), wings = []
  const paws = hang(rig, f, frame, [1, -1].flatMap(s => [{ s, name: 'fore', g: g.fore, pose: [.75, -1.95, .3, 1.5], out: .12 }, { s, name: 'hind', g: g.hind, pose: [-.35, 1.75, -.1, .1], out: .1 }]))
  dress(rig, u, f, frame, paws, (u.parts ?? []).some(p => p.at === 'drive' && p.draw === 'wings') ? { node: frame, at: [g.wing[0] * .8, .35, g.spine[1][2] + .5], scale: 1, low: true } : undefined)
  for (const s of [1, -1]) {
    const a = rig.node(frame, [g.wing[0] * s, g.wing[1], g.wing[2]], [.34, 0, 0], 1.02), b = rig.node(a, [2.4 * s, .32, .7]); wings.push([s, a, b])
    for (const [n, fn, no] of [[a, 'in', 150], [b, 'out', 190]]) rig.add('drive', n, k => { k.piece = no + (s > 0 ? 0 : 20); k.at(0, 0, 0, () => WINGS[f][fn](k), [0, 0, 0], [s, 1, 1]) })
  }
  rig.tick.push(o => {
    const go = clamp(o.moving ?? 0, 0, 1), c = (o.roll ?? 0) / g.stride * PI * 2, beat = Math.sin(c)
    for (const [s, a, b] of wings) { a.rotation.z = s * (.18 + go * .45 * beat); b.rotation.z = s * (-.12 + go * .4 * Math.sin(c - 1.1)) }
    root.position.y = high - go * .22 * beat; frame.rotation.x = go * .03 * Math.sin(c + .8) - (o.kick ?? 0) * .04; move(go * .6, c * .5)
  })
  return { tur }
}

// ------------------------------------------------------------------ the cradle: it carries the waist of a beast that has only its front half. The waist is at 0, 0, 0, the ground at -y
const CRADLE = {
  soviet: {
    rear: [0, -.3, -3.3], deck: [0, .86, -1.5],
    // an iron tub between two fat drums that blow down
    body(k) {
      const p = both([[1.75, 1.0], [2.05, .3], [2.05, -1.5], [1.35, -2.7], [0, -3.2]]), s = (c, dz = 0) => scaled(p, c, c, 0, dz)
      k.loft([{ y: -1.7, p: s(.5, -.3) }, { y: -1.25, p: s(.86, -.1) }, { y: -.3, p: s(1.04) }, { y: .35, p: s(1) }, { y: .5, p: s(.9), hi: true }], { soft: true })
      k.loft([{ y: .1, p: s(1.02) }, { y: .18, p: s(1.12) }, { y: .44, p: s(1.12) }, { y: .54, p: s(1.03), hi: true }], { m: 'trim' })
      k.at(0, .5, 0, () => k.loft([{ y: 0, p: s(.96) }, { y: .3, p: s(.86) }, { y: .38, p: s(.8), hi: true }], { m: 'main' }))
      k.one(() => k.mirror(() => { for (const z of [-.3, -.05]) k.at(2.3, .31, z, () => k.box(.06, .3, .07, { m: 'ink', b: 0 })) }))
      k.at(0, .86, -1.5, () => k.grille(1.6, 1.3, 4))
      k.mirror(() => k.at(.95, -.1, -2.7, () => { k.lathe([[.34, 0], [.34, 1.5], [.46, 1.6], [.46, 2.1], [.34, 2.1], [.34, 1.8], [0, 1.8]], { n: 12, m: 'metal', hi: [2] }) }, [-.35, 0, -.1]))
      k.mirror(() => k.at(2.4, -.3, -.75, () => k.box(1.1, .7, 1.2, { m: 'frame', b: .14 })))
      k.lathe([[.9, -1.72], [.7, -1.86], [0, -1.86]], { n: 14, m: 'glow' })
    },
    fans: [[3.5, -.35, -.75], [-3.5, -.35, -.75]],
    fan(k) {
      k.lathe([[1.08, -.8], [1.3, -.7], [1.42, -.2], [1.42, .4], [1.3, .55]], { n: 18, hi: [0] }); k.lathe([[1.28, .4], [1.52, .46], [1.52, .7], [1.36, .8], [1.16, .74], [1.12, -.5]], { n: 18, m: 'trim', hi: [2] })
      k.lathe([[1.14, .1], [0, .1]], { n: 18, m: 'ink' }); k.at(0, -.78, 0, () => k.lathe([[0, -.06], [.95, -.06], [1.06, .06]], { n: 18, m: 'glow' })); k.at(0, .62, 0, () => { for (const a of [0, PI / 2]) k.at(0, 0, 0, () => k.box(2.4, .12, .2, { m: 'frame', b: .03 }), [0, a + .4, 0]) })
    },
    blades: k => { k.lathe([[.3, -.2], [.3, .2], [.18, .34], [0, .36]], { n: 10, m: 'trim' }); k.around(5, () => k.at(0, .05, .2, () => k.plate([[-.14, 0], [.14, 0], [.34, .86], [-.22, .86]], .1, { m: 'metal', b: .03 }), [0, 0, .35])) },
  },
  allied: {
    rear: [0, -.5, -3.8], deck: [0, -.25, -2.3],
    // a wide hoop around the waist, on three struts, with feathers that sweep back from it
    body(k) {
      k.at(0, -.5, -.9, () => {
        k.lathe([[2.35, -.3], [2.75, -.42], [3.0, -.1], [2.92, .22], [2.6, .4], [2.3, .3], [2.25, -.1], [2.35, -.3]], { n: 28, hi: [3] }); k.lathe([[2.96, -.14], [3.08, -.06], [3.04, .12], [2.9, .2]], { n: 28, m: 'trim' })
        k.lathe([[2.3, -.32], [2.7, -.46]], { n: 28, m: 'glow' })
        for (const a of [PI, PI * .36, -PI * .36]) k.at(0, 0, 0, () => k.at(0, -.05, 1.5, () => k.box(.5, .4, 2.0, { m: 'frame', b: .1 })), [0, a, 0])
        k.mirror(() => { for (let i = 0; i < 3; i++) aim(k, [2.5 - i * .75, .2 + i * .05, -1.5 - i * .45], [.5 - i * .12, .28, -1], [0, 1, -.2], () => k.plate(quill(.8, 2.4 - i * .2, 1), .16, { m: i === 1 ? 'trim' : i ? 'panel' : 'main', b: .06 })) })
        k.at(1.5, .3, 2.05, () => k.lathe([[.3, 0], [.3, .2], [.2, .28], [0, .3]], { n: 12, m: 'trim', hi: [1] }))
      })
      k.lathe([[1.05, .5], [1.2, .2], [1.1, -.5], [.8, -1.3], [.86, -1.5], [.6, -1.6]], { n: 18, m: 'frame', hi: [3] }); k.lathe([[.62, -1.58], [.4, -1.8], [0, -1.86]], { n: 16, m: 'glow', soft: true })
    },
  },
  empire: {
    rear: [0, -1.0, -1.5], deck: [0, .1, -1.3],
    // a flower that opens around the waist, on a lantern
    body(k) {
      for (const [n, r, l, w, tilt, from, y] of [[6, 1.15, 2.7, 1.9, .42, PI / 6, -.95], [6, .95, 2.2, 1.6, .85, 0, -.7]]) k.around(n, () => { if (n) aim(k, [0, y, r], [0, tilt, 1], [0, 1, -tilt], () => leaf(k, w, l, { fold: .22, h: .16 })) }, from)
      k.loft([{ y: -1.8, p: oval(.7, .7, 6) }, { y: -1.4, p: oval(1.2, 1.2, 6) }, { y: -.7, p: oval(1.35, 1.35, 6) }, { y: .3, p: oval(1.05, 1.05, 6) }], { m: 'frame' }); k.lathe([[1.2, -1.52], [1.36, -1.44], [1.36, -1.26], [1.2, -1.16]], { n: 6, m: 'trim', hi: [1] })
      k.loft([{ y: -1.98, p: oval(.35, .35, 6) }, { y: -1.78, p: oval(.72, .72, 6) }], { m: 'glow' })
      for (const x of [-.5, .5]) k.at(x, -1.0, -1.3, () => slice(k, [[.2, .3], [-1.2, -.1], [-2.6, .5], [-3.9, .2], [-3.6, .75], [-3.95, 1.05], [-2.5, 1.1], [-1.0, .5], [.2, .8]], .16, { m: 'trim', b: .05 }), [0, x * -.4, 0])
    },
  },
}
/** The front half of the big animal in a cradle that floats. */
function halfBeast(rig, u, f, g) {
  const cut = 2.45, spot = form(g.spine).at(cut), root = rig.node(null, [0, 0, 0], [0, 0, 0], g.size ?? 1), high = 3.0 - spot[1], up = -.2, C = CRADLE[f]
  const cradle = rig.node(root, [0, 3.0, spot[2]]), frame = rig.node(cradle, [0, 0, 0], [up, 0, 0]), inner = rig.node(frame, [0, -spot[1], -spot[2]])
  rig.add('drive', cradle, k => { k.piece = 30; C.body(k) })
  const spins = (C.fans ?? []).map(at => { rig.add('drive', cradle, k => { k.piece = 70; C.fan(k) }, { at }); const n = rig.node(cradle, [at[0], at[1] + .32, at[2]]); rig.add('drive', n, k => C.blades(k)); return n })
  const { tur, move } = creature(rig, u, f, { ...g, tail: undefined }, inner, { from: cut, level: -up })
  // what has no back or tail to sit on goes to the cradle
  Object.assign(rig.sockets, { rear: { node: cradle, at: C.rear, scale: .55 }, inside: { node: cradle, at: C.deck, scale: .55 } })
  const arms = hang(rig, f, inner, [1, -1].map(s => ({ s, name: 'fore', g: g.fore, pose: s > 0 ? [-.5, -.95, .3, .9] : [-.05, -1.2, .4, 1.2], out: .14 })))
  dress(rig, u, f, inner, arms)
  rig.tick.push(o => {
    const go = clamp(o.moving ?? 0, 0, 1), c = (o.roll ?? 0) / 6 * PI * 2
    cradle.position.y = 3.0 + go * (.4 + .14 * Math.sin(c)); cradle.rotation.x = go * .05; cradle.rotation.z = go * .02 * Math.sin(c * .5); frame.rotation.x = up + go * .04 * Math.sin(c + 1) - (o.kick ?? 0) * .05
    arms.forEach((a, i) => { a.one.rotation.x = a.pose[0] + go * (.16 * Math.sin(c + i * PI) - .12); a.two.rotation.x = a.pose[1] + go * (.14 * Math.sin(c + i * PI + 1) - .1) }); spins.forEach((n, i) => { n.rotation.y = (i ? -1 : 1) * (o.roll ?? 0) * 2.4 }); move(go, c)
  })
  return { tur }
}

bodies.beast = (rig, u) => {
  const f = sideOf(u.side)
  if (u.base === 'foot') return beast(rig, u, f, KINDS.small[f])
  if (u.base === 'rotor' || u.base === 'jet') return flyer(rig, u, f, KINDS.air[f])
  if (u.base === 'hover') return halfBeast(rig, u, f, KINDS.big[f])
  return beast(rig, u, f, KINDS.big[f])
}
