// Soviet partisans: villagers and soldiers who were cut off, in their own clothes, with what they had and what they took. Drawn after period photographs of such men.
// Here too: a flat cap, a suit jacket, a shirt with a standing collar and a grown beard, for anybody without a uniform.
import { Euler, Quaternion, Vector3 } from 'three'
import { MAN, button, cloth, cm, coats, face, gear, hang, around, BELT, pen, ribbon, skirt, soldier, strap, surf, trunk } from './people.js'
import { lerp, sub, cross, unit } from '../../forms.js'
import { cover } from '../../beasts.js'
import { beardAt, partOf } from './body.js'
import { belt, maskBag, mosin, riflePouches, sharovary, star, telogreika } from './su-dress.js'
import { elbow, flat, foldCollar, openCollar, seam } from './us-dress.js'
import { schreck } from './de-tank-hunters.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
const smooth = (V, t) => { const s = clamp(t, 0, 1) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }

// ================================================================ a coat over bent legs
/** The way of both thighs of a man who stands still, as person() in ../../people.js bends his legs: [left, right], each { at: his hip, seen from the waist, to: the way to the knee, l: how long }. bones: what differs from MAN. */
export const thighsOf = bones => { const o = { ...MAN, ...bones }; return [1, -1].map((s, i) => {
  const yaw = s * (i ? .42 : .16), p = new Vector3(s * (o.foot[0] - o.hip[0]), o.h - o.hip[1], o.foot[1 + i]).applyAxisAngle(new Vector3(0, 1, 0), -yaw), g = Math.hypot(p.x, p.y), d = clamp(Math.hypot(p.z, g), Math.abs(o.a - o.b) + .05, o.a + o.b - .01), one = Math.atan2(p.z, g) + Math.acos(clamp((o.a ** 2 + d * d - o.b ** 2) / (2 * o.a * d), -1, 1)), tilt = Math.atan2(p.x, -p.y)
  return { at: [s * o.hip[0], o.hip[1] - o.waist, 0], to: new Vector3(0, -Math.cos(one), Math.sin(one)).applyAxisAngle(new Vector3(0, 0, 1), tilt).applyAxisAngle(new Vector3(0, 1, 0), yaw).toArray(), l: o.a }
}) }
/** Draws the skirt of a coat (fn) so that it lies over the thighs instead of cutting through them: every corner of it that would be in a leg is pushed out of it. legs: thighsOf(bones), turn: bones.chest * .5, r: how thick the thigh is at the hip and at the knee, front: how far the coat stands off the middle in front. */
export function overThighs(k, legs, fn, { turn = 0, r = [.66, .52], front = .8 } = {}) {
  const own = Object.hasOwn(k, 'tri'), was = k.tri, C = Math.cos(turn), D = -Math.sin(turn), inv = new Map(), v = new Vector3()
  const L = legs.map(q => ({ ...q, at: [q.at[0] * C - q.at[2] * D, q.at[1], q.at[0] * D + q.at[2] * C], to: [q.to[0] * C - q.to[2] * D, q.to[1], q.to[0] * D + q.to[2] * C] })).map((q, i) => ({ ...q, side: i ? -1 : 1, deg: Math.acos(clamp(-q.to[1], -1, 1)), axis: new Vector3(0, -1, 0).cross(v.set(...q.to)).normalize().clone() }))
  const base = k.m.clone(), back = base.clone().invert()
  k.tri = function (a, b, c, n, ...x) {
    const key = this.m; let M = inv.get(key); if (!M) inv.set(key, M = [back.clone().multiply(key), key.clone().invert().multiply(base)])
    const N = Array.isArray(n?.[0]) ? n.map(q => q.slice()) : n, P = [a, b, c].map((p, i) => {
      v.set(...p).applyMatrix4(M[0]); let moved = 0
      for (const { at, to, l, side, deg, axis } of L) {
        // a thigh that is raised lifts the front of the skirt: it bends in the groin and lies along the thigh, while its side hangs down
        const s = -v.y - .24, a = Math.atan2(v.x, v.z) * side, w = soft(-1.0, -.1, a) * soft(1.75, .7, a); if (deg < 1 || s <= 0 || !w || v.z < -.2) continue
        const e = deg * w * soft(0, .28, s), q = new Vector3(v.x, v.y + .24, v.z - front).applyAxisAngle(axis, e), t = Math.max(0, q.x * to[0] + q.y * to[1] + q.z * to[2]) * -.3 * w
        v.set(q.x + to[0] * t, q.y - .24 + to[1] * t, q.z + front + to[2] * t)
        // and it lies close on it
        const d = [v.x - at[0], v.y - at[1], v.z - at[2]], z = d[0] * to[0] + d[1] * to[1] + d[2] * to[2], o = d.map((x, j) => x - to[j] * z), R = Math.hypot(...o), B = lerp(...r, clamp(z / l, 0, 1)) + .02 + .16 * Math.min(1, Math.abs(o[0]) / R), g = R > B ? (B + (R - B) * .16) / R - 1 : 0, W = g * soft(0, .3, w) * soft(.1, .4, s); v.x += o[0] * W; v.y += o[1] * W; v.z += o[2] * W
        if (Array.isArray(N?.[0])) N[i] = new Vector3(...N[i]).applyAxisAngle(axis, e).toArray(); moved = 1
      }
      for (const { at, to, l, deg } of L) {
        const d = [v.x - at[0], v.y - at[1], v.z - at[2]], t = d[0] * to[0] + d[1] * to[1] + d[2] * to[2], w = soft(-.45, .15, t) * soft(l + .5, l, t) * (deg > 1 ? soft(.1, .26, -v.y) : 1); if (!w) continue
        // straight away from the middle of the body, seen across the leg, until it is out: a pocket on the cloth stays a little further out than the cloth
        const o = d.map((q, j) => q - to[j] * t), R = lerp(r[0], r[1], clamp(t / l, 0, 1)) + .1 + (deg > 1 ? .18 * Math.min(1, Math.abs(o[0]) / (Math.hypot(...o) + .01)) : 0), u = [v.x, .45 * Math.max(0, v.z), v.z], ut = u[0] * to[0] + u[1] * to[1] + u[2] * to[2], g0 = unit(u.map((q, j) => q - to[j] * ut)), B0 = o[0] * g0[0] + o[1] * g0[1] + o[2] * g0[2], near = deg > 1 && B0 < 0, r0 = Math.hypot(...o) + 1e-6, g = near ? o.map(q => q / r0) : g0, B = near ? r0 : B0, c = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - R * R; if (c >= 0) continue
        const q = (Math.sqrt(B * B - c) - B) * .84 * w; v.x += g[0] * q; v.y += g[1] * q; v.z += g[2] * q
        const more = Math.min(1, q / .3) * .7; if (more > .05 && Array.isArray(N?.[0])) { const e = unit([0, 1, 2].map(j => [v.x, v.y, v.z][j] - at[j] - to[j] * t)); N[i] = unit(N[i].map((z, j) => lerp(z, e[j], more))) } moved = 1
      }
      return moved ? v.applyMatrix4(M[1]).toArray() : p
    })
    // left out: the lid under the hem, where a leg goes through it, and a thin line that the cloth pulls wide
    const area = (p, q, r) => Math.hypot(...cross(sub(q, p), sub(r, p))), A = area(a, b, c), far = Math.max(...[[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(...sub(p, q)))), B = area(...P); if (Math.abs(B / A - 1) > .02 && (far > .6 || (B > A * 1.4 && (A < .14 * far * far || (far < .14 && L.some(q => q.deg > 1)))))) return
    return was.call(this, ...P, N, ...x)
  }
  try { return fn() } finally { if (own) k.tri = was; else delete k.tri }
}

/**
 * A man on his right knee, for soldier(): const K = kneeling(); soldier(rig, u, { ..., bones: K.bones, legs: K.legs(sharovary(), { m: 'main' }), coat: K.coat(telogreika()), more: K.more }). His left foot stands flat before him, the right one on its toes behind; when he moves he gets up and walks like the others.
 * low: how high his hips are, foot: [out, forward] of the left one, knee: how far the right knee is behind his hip (an angle), out: how far both legs turn out, tip: how steep the right foot stands. bones: what else differs from MAN. m in legs: the cloth of his trousers, round: how thick his knees are.
 */
export const kneeling = ({ low = 2.85, foot = [.72, 2.05], knee = .08, out = [.2, -.22], tip = 1.9, bones = {} } = {}) => {
  const o = { ...MAN, ...bones }, X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), E = new Euler(), drop = o.hip[1] - low, high = Math.max(.6, 1.3 * Math.sin(tip) + o.h * Math.cos(tip))
  // the left leg: from the hip to the foot that stands; the right one: the thigh down to the knee, the shin back to the raised heel
  const p = new Vector3(foot[0] - o.hip[0], o.h - low, foot[1]).applyAxisAngle(Y, -out[0]), g = Math.hypot(p.x, p.y), d = clamp(Math.hypot(p.z, g), .1, o.a + o.b - .01), to = Math.atan2(p.z, g), one = to + Math.acos(clamp((o.a ** 2 + d * d - o.b ** 2) / (2 * o.a * d), -1, 1)), two = Math.atan2(Math.sin(to) * d - o.a * Math.sin(one), Math.cos(to) * d - o.a * Math.cos(one))
  const at = low - o.a * Math.cos(knee), up = Math.asin(clamp((high - at) / o.b, -.9, .9)), bent = PI / 2 + up, L = [{ yaw: out[0], tilt: Math.atan2(p.x, -p.y), a: -one, b: -two, nod: 0 }, { yaw: out[1], tilt: -.04, a: knee, b: bent, nod: tip }]
  const way = (l, a) => new Vector3(0, -Math.cos(a), -Math.sin(a)).applyAxisAngle(new Vector3(0, 0, 1), l.tilt).applyAxisAngle(Y, l.yaw), thighs = L.map((l, i) => ({ at: [(i ? -1 : 1) * o.hip[0], o.hip[1] - o.waist, 0], to: way(l, l.a).toArray(), l: o.a }))
  const shins = L.map(l => way(l, l.b).negate().applyQuaternion(new Quaternion().setFromEuler(E.set(l.nod, l.yaw, 0, 'YXZ')).invert()).toArray())
  return {
    bones, thighs,
    legs(T, { m = 'panel', round = [.445, .47, .47] } = {}) { let n = 0; return { ...T, shin(k, b, s) { T.shin(k, b, s); surf(k, (p, q) => { const a = p * PI, c = q * 2 * PI; return [Math.sin(a) * Math.sin(c) * round[0], Math.cos(a) * round[1], .03 + Math.sin(a) * Math.cos(c) * round[2]] }, { m, ps: 8, qs: 16, id: 63 }) }, boot(k, ...q) { const i = n++ % 2, was = k.shin, [x, y, z] = shins[i]; k.shin = [i ? -x : x, y, z]; try { return T.boot(k, ...q) } finally { k.shin = was } } } },
    coat: (C, q = {}) => ({ ...C, pelvis: k => overThighs(k, thighs, () => C.pelvis(k), { turn: (bones.chest ?? MAN.chest) * .5, ...q }) }),
    more(r) {
      const { frame, legs } = r.p, was = r.p.step, H = new Quaternion(), F = new Quaternion(), G = new Quaternion(), A = new Quaternion(), mix = (a, b, t) => a + (b - a) * t
      r.p.step = (m, go) => {
        const s = was(m, go), t = 1 - go; if (t <= 0) return s; frame.position.y -= drop * t
        legs.forEach((l, i) => {
          const q = L[i]; H.setFromEuler(E.set(0, q.yaw, q.tilt)); G.copy(l.hip.quaternion).slerp(H, t); const a = mix(l.thigh.rotation.x, q.a, t), b = mix(l.shin.rotation.x, q.b - q.a, t)
          // where the foot looks now, seen from the ground, half way to where it looks when he kneels
          F.copy(l.hip.quaternion).multiply(A.setFromAxisAngle(X, l.thigh.rotation.x + l.shin.rotation.x)).multiply(l.foot.quaternion).slerp(A.setFromEuler(E.set(q.nod, q.yaw, 0, 'YXZ')), t)
          l.hip.quaternion.copy(G); l.thigh.rotation.x = a; l.shin.rotation.x = b; l.foot.quaternion.copy(G.multiply(A.setFromAxisAngle(X, a + b)).invert()).multiply(F)
        }); return s
      }
    },
  }
}

// ================================================================ the clothes of a man without a uniform
/** The flat cap of wool, kepka: a wide soft crown that is drawn down in front onto a short peak of the same cloth. ribbon: the slot of the red ribbon the partisans sewed aslant above the peak, or null. In the frame of head(k), after face(k). */
export const flatCap = (k, { m = 'panel', ribbon: red = 'trim', id = 72 } = {}) => cm(k, () => {
  // rows from the edge at the brow over the rim of the crown to its middle, in front, at the side and behind: [height, how far out]. In front the crown hangs down onto the peak.
  const mid = -1.1, F = [[17.6, 10.6], [18.3, 11.6], [19.1, 14.5], [20.5, 15.0], [22.7, 13.3], [24.9, 8.6], [26.0, 3.6], [26.3, 0]], G = [[16.8, 8.9], [18.7, 9.4], [20.3, 11.2], [22.1, 11.7], [24.2, 10.4], [26.0, 6.9], [26.7, 3.2], [26.8, 0]], B = [[15.3, 11.0], [17.8, 11.5], [20.2, 13.0], [22.6, 13.2], [24.9, 11.6], [26.5, 7.8], [27.0, 3.6], [27.0, 0]]
  const at = (p, q) => { const a = q * 2 * PI, c = Math.cos(a), t = Math.abs(c) ** 1.7, E = smooth(c > 0 ? F : B, p), L = smooth(G, p), e = bell((p - .4) / .24), y = lerp(L[0], E[0], t) + (.35 * Math.sin(a * 3 + 2) + .2 * Math.sin(a * 7)) * e * (1 - t * .7), r = lerp(L[1], E[1], t) * (1 + (.02 * Math.sin(a * 5 + 1) + .012 * Math.sin(a * 9)) * e); return [Math.sin(a) * r, y, mid + c * r] }
  surf(k, at, { m, ps: 14, qs: 32, id, turn: true })
  surf(k, (p, q) => { const a = at(0, q); return [a[0] * (1 - .1 * p), a[1] + .3 * p, mid + (a[2] - mid) * (1 - .1 * p)] }, { m: 'ink', ps: 1, qs: 32 })
  // the peak, flat across and a little bent, its edge lies out under the crown
  const V = d => (p, q) => { const g = lerp(-.88, .88, q), b = at(0, g / 2 / PI + (g < 0 ? 1 : 0)), w = Math.cos(g / .88 * PI / 2) ** .8; return [b[0] * (1 + .03 * p), b[1] + .1 - 2.3 * p * w - .9 * p * (g / .88) ** 2 - d, b[2] + 6.9 * p * w] }
  surf(k, V(0), { m, ps: 3, qs: 12, id: id + 1 }); surf(k, V(.45), { m: 'ink', ps: 1, qs: 12, turn: true }); surf(k, (p, q) => V(.45 * p)(1, q), { m, ps: 1, qs: 12, id: id + 1 })
  if (red) { const P = Array.from({ length: 11 }, (_, i) => { const t = i / 10, a = lerp(.52, -.6, t), p = lerp(.33, .52, t), q = a / 2 / PI + (a < 0 ? 1 : 0), o = at(p, q), n = unit(cross(sub(at(p, q + .01), at(p, q - .01)), sub(at(p + .02, q), at(p - .02, q)))), s = n[2] < 0 ? -1 : 1; return [o.map((x, j) => x + n[j] * s * .2), n.map(x => x * s)] }); ribbon(k, P, 2.1, .12, { m: red }) }
})
/**
 * The winter hat of 1940, ushanka: a crown of cloth, in front a high stiff flap of fur, the flaps for the ears and the neck folded up around it and tied together on top. m: cloth, fur: its slot, star: the slot of a red star on the front flap, ribbon: that of a partisan's red ribbon sewn aslant on it, tie: the cord. In the frame of head(k), after face(k).
 */
export const ushanka40 = (k, { m = 'main', fur = 'rubber', star: st = 'trim', ribbon: red = null, tie = m, id = 76 } = {}) => cm(k, () => {
  const Z = -.7, ro = (f, s, b) => a => { const c = Math.cos(a), t = c * c; return lerp(s, c > 0 ? f : b, t) }, B = ro(10.5, 9.2, 11.1), put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], tuft = (a, y) => .16 * Math.sin(a * 9 + y * 1.3) + .1 * Math.sin(a * 21 + y * 2.7) + .12 * Math.sin(y * 2.1 + a * 3)
  // the crown: a soft dome that shows between the flaps
  surf(k, (p, q) => { const a = q * 2 * PI, t = p * PI / 2; return put(a, (B(a) + .7) * Math.cos(t) ** .7, lerp(18, 26.6, Math.sin(t) ** 1.1)) }, { m, ps: 6, qs: 22, turn: true, id }); surf(k, (p, q) => { const a = q * 2 * PI; return put(a, (B(a) + 1.2) * (1 - .2 * p), ro(17.2, 15.2, 14.2)(a) + .5 * p) }, { m: 'ink', ps: 1, qs: 24 })
  // the flaps: up along the side, over the edge of the crown to the knot; behind they end lower
  const low = ro(17.0, 14.7, 13.7), side = (p, q) => {
    const a = lerp(.5, 2 * PI - .5, q), s = Math.sin(a) ** 2, R = B(a) + 2.3, y0 = low(a), y1 = lerp(21.6, 23.2, s), topY = lerp(24.2, 27.9, s), topR = lerp(8.4, 1.1, s ** 1.5), n = tuft(a, p * 12); if (p < .1) { const t = p / .1; return put(a, B(a) + .6 + 1.5 * Math.sin(t * PI / 2), y0 + .5 - .5 * Math.sin(t * PI)) }
    if (p < .55) { const t = (p - .1) / .45; return put(a, lerp(B(a) + 2.1, R, t) + .45 * Math.sin(t * PI) + n, lerp(y0 + .5, y1, t)) } const t = (p - .55) / .45 * PI / 2; return put(a, lerp(R, topR, 1 - Math.cos(t)) + n * Math.cos(t), lerp(y1, topY, Math.sin(t)))
  }
  surf(k, side, { m: fur, ps: [0, .05, .1, .24, .4, .55, .66, .77, .88, 1], qs: 34, turn: true, id: id + 1 }); surf(k, (p, q) => { const a = side(1, q); return [a[0] * (1 - .12 * p), a[1] - 1.5 * p, Z + (a[2] - Z) * (1 - .12 * p)] }, { m: fur, ps: 1, qs: 34, turn: true, id: id + 1 })
  // the front flap stands against them, thick, its upper corners round
  const front = (p, q, d = 0) => { const e = q * 2 - 1, a = e * .86, top = 24.9 - 3.4 * Math.abs(e) ** 3.6, y0 = 16.7 + .5 * e * e, n = tuft(a + 4, p * 10) * .8; if (p < .1) { const t = p / .1; return put(a, B(a) + .5 + 2.2 * Math.sin(t * PI / 2) + d, y0 + .4 - .4 * Math.sin(t * PI)) } if (p < .78) { const t = (p - .1) / .68; return put(a, B(a) + 2.7 + .75 * Math.sin(t * PI) + .3 * t + n + d - 1.6 * Math.abs(e) ** 7, lerp(y0 + .4, top - .7, t)) } const t = (p - .78) / .22 * PI / 2; return put(a, B(a) + 3.0 + n * Math.cos(t) - 2.9 * (1 - Math.cos(t)) + d - 1.6 * Math.abs(e) ** 7, top - .7 + .9 * Math.sin(t)) }
  surf(k, front, { m: fur, ps: [0, .05, .1, .24, .4, .58, .78, .86, .93, 1], qs: 20, turn: true, id: id + 2 }); for (const q of [0, 1]) surf(k, (p, r) => { const a = front(p, q); return [a[0] * (1 - .16 * r), a[1], Z + (a[2] - Z) * (1 - .16 * r)] }, { m: fur, ps: 6, qs: 1, turn: q === 0, id: id + 2 })
  // the cord that ties the flaps together
  k.tube([[-3.4, 27.5, -1.4], [-1, 28.3, -1.2], [1, 28.3, -1.2], [3.4, 27.5, -1.4]], .28, { m: tie, n: 5, step: 2 }); for (const s of [1, -1]) k.tube([[0, 28.4, -1.2], [s * 1.5, 28.9, -.2], [s * 1.9, 28.1, .9]], .24, { m: tie, n: 5, step: 2 })
  const mid = front(.5, .5); if (st) k.at(0, mid[1] + .2, mid[2] + .05, () => star(k, 1.8, st, .4), [.02, 0, 0])
  if (red) ribbon(k, Array.from({ length: 11 }, (_, i) => { const t = i / 10, q = lerp(.84, .2, t), p = lerp(.3, .62, t), a = (q * 2 - 1) * .86; return [front(p, q, .25), [Math.sin(a), 0, Math.cos(a)]] }), 2.1, .15, { m: red })
})
/** A grown beard on the face drawn before it: hair on jaw and chin, long centimetres at the chin, short at the ears. Give face() beard: ['moustache', .6] under it. */
export const grownBeard = (k, { m = 'frame', long = 1.7, id = 70 } = {}) => cm(k, () => {
  const { H } = k.skin, f = p => beardAt(p) - .3 - (p[1] > 7.3 && Math.abs(p[0]) < 3 ? 1 : 0), way = (p, n) => unit([n[0] * .8, n[1] * .6 - .5 * soft(6, 1, p[1]), n[2] * .8 + .25])
  free(k, m, () => { for (const t of partOf(H, f)) k.tri(...t.map(([p, n, q]) => { const d = long * soft(0, .45, q) * (.3 + .7 * soft(1, 7, p[2])) * (.85 + .15 * Math.sin(p[0] * 3.1 + p[1])), w = way(p, n); return p.map((x, i) => x + w[i] * d) }), t.map(([p, n]) => unit([n[0], n[1] - .25, n[2]])), t.map(q => q[1])) }, id)
})
/** A pocket below the belt with a plain flap, fine enough to follow a coat that lies over a thigh. y: [top, bottom], v: [from, to]. */
export const hipPocket = (k, S, [y1, y0], [v0, v1], { m = 'main', flap = .34, deep = .03 } = {}) => { const a = S.to(y1), b = S.to(y0), o = { m, b: .015, sink: .03, worn: false, nb: 8 }; cover(k, S, { ...o, u: [a, q => b - .03 * (bell(q / .1) + bell((1 - q) / .1)) * (b - a)], v: [v0, v1], h: deep, na: 6 }); cover(k, S, { ...o, u: [a - .03, lerp(a, b, flap)], v: [v0 - .02, v1 + .02], h: deep + .028, na: 3 }) }
/** The sleeves of a plain jacket: two buttons at the back of the cuff, no band. */
const plainSleeves = ({ m, stud }) => { const A = coats.feldbluse({ m }); return { upper: A.upper, fore(k, b, s, bent) { const S = A.fore(k, b, s, bent); elbow(k, S, s, m); for (const h of [.1, .2, .3]) button(k, S, -b + h, -2.3, { m: stud, r: .6 }); return S } } }
/**
 * The jacket of a cheap suit, pidzhak, worn as a working coat: one row of three buttons, the left side over the right one, lapels, a slit of a pocket on the left breast, two pockets with flaps below, over a Russian shirt that is buttoned to the throat at his left. m: its cloth, shirt: that of the shirt, stud: its buttons, white: those of the shirt. bones: those of a man whose knees are bent, so that the skirt lies over his thighs.
 */
export const suitJacket = ({ m = 'main', shirt = 'rubber', stud = 'ink', white = 'glass', long = 1.3, fat = .05, bones = null, over } = {}) => ({
  ...plainSleeves({ m, stud }),
  torso(k) {
    const S = cloth(k, trunk(fat).map(r => { const y = -r[0], d = y > .15 && y < .75 ? .04 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] }), { m, n: 26, seg: 2, id: 65, open: true, folds: [[1.42, 1.3, .8, .55, .045, .11, .7], [1.42, -1.3, .8, -.55, .045, .11, .7], [.72, 1.3, .9, -.4, .05, .11, .7], [.66, -1.3, .9, .4, .05, .11, .7], [.28, .75, .8, -.12, .055, .1, .6], [.26, -.9, .8, .12, .055, .1, .6], [.3, 2.3, .9, -.2, .05, .11, .6], [.32, -2.3, .9, .2, .05, .11, .6]] })
    // the shirt: its breast, the strip with small buttons at his left, the standing collar
    flat(k, S, [[1.0, 0], [1.9, .42], [2.16, .8], [2.24, 1.3], [2.4, 1.3], [2.4, -1.3], [2.24, -1.3], [2.16, -.8], [1.9, -.42]], { m: shirt, h: .012, size: .3 })
    const C = (p, q, d) => { const a = q * 2 * PI, c = Math.cos(a), r = lerp(.5, .44, p) + d; return [Math.sin(a) * r, lerp(2.12, 2.47, p) - lerp(.1, .13, p) * c, -.01 + c * (r - .02)] }
    k.one(() => { surf(k, (p, q) => C(p, q, .03), { m: shirt, ps: 2, qs: 22 }); surf(k, (p, q) => C(1, q, .03 - .05 * p), { m: shirt, ps: 1, qs: 22 }); surf(k, (p, q) => C(1 - p, q, -.02), { m: shirt, ps: 2, qs: 22 }) })
    seam(k, S, [[2.1, .2], [1.75, .2], [1.4, .16]], .016); for (const y of [1.98, 1.72, 1.46]) button(k, S, y, .13, { m: white, r: .6, d: .02 }); for (const p of [.3, .75]) { const [x, y, z] = C(p, .035, .03); k.at(x, y, z, () => k.lathe([[.034, 0], [.028, .026], [0, .03]], { axis: 'z', n: 7, m: white }), [0, .2, 0]) }
    // lapels and collar
    k.mirror(() => flat(k, S, [[.98, -.03], [1.4, .15], [1.85, .33], [2.16, .4], [1.98, .66], [1.9, .58], [1.72, .88], [1.36, .52]], { m, h: .055, size: .22 })); foldCollar(k, S, ...openCollar({ neck: 2.56, start: [2.12, .38], tip: [1.9, .7], fall: .3 }), { m, off: .05, h: .035 })
    pen(k, S, [[1.0, -.1], [.5, -.1], [0, -.1]], .02, { even: true }); for (const y of [.92, .48]) button(k, S, y, 0, { m: stud, r: 1.1 })
    flat(k, S, [[1.44, .5], [1.5, .98], [1.41, 1.0], [1.35, .5]], { m, h: .028 })
    pen(k, S, [[2.2, PI], [1.1, PI], [0, PI]], .018, { even: true }); over?.(k, S); return S
  },
  pelvis(k) {
    const draw = () => {
    const S = cloth(k, skirt(long, .1, fat + .01), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.5, .3, .5, .5, .035, .1, .5], [-.55, 2.5, .8, .3, .05, .11, .6], [-.6, -2.4, .8, -.3, .05, .11, .6]] })
    pen(k, S, [[-.1, -.1], [-.6, -.12], [-long + .02, -.22]], .022, { even: true }); k.mirror(() => hipPocket(k, S, [-.42, -1.06], [.42, 1.18], { m })); pen(k, S, [[-.4, PI], [-.9, PI], [-long + .02, PI]], .022, { even: true }); return S
    }
    return bones ? overThighs(k, thighsOf(bones), draw, { turn: (bones.chest ?? MAN.chest) * .5 }) : draw()
  },
})
/** The band of a bag at the left hip, over the right shoulder, its two ends at the corners of the bag (maskBag() of su-dress.js). */
export const shoulderBand = (k, S, { m = 'trim', w = 3.4, d = .9 } = {}) => strap(k, S, [[.0, 1.0], [.42, .82], [1.0, .42], [1.46, 0], [1.84, -.43], [2.12, -.86], [2.27, -1.45], [2.02, -2.2], [1.5, -2.72], [.86, -3.3], [.34, -3.8], [.0, -4.04]], w, { m, h: .4, d, seg: 3 })
/** The sack of the ranks and of the villages, veshmeshok: a plain bag, its neck drawn shut in the loop of its own two straps, which run over the shoulders and under the arms to its lower corners. y: how high its neck sits. m: its cloth, web: the straps. */
export const looseSack = (k, S, { m = 'rubber', web = m, y: top = 1.82, id = 88 } = {}) => {
  const u = S.to(top), [x0, y0, z0] = S(u, PI), at = (p, q, d = 0) => {
    // rows from the bottom to the tuft above the loop: height below the loop, half width, how far it stands off the back
    const R = [[-39, 0, 7, 0], [-39.4, 9, 8, 4], [-36, 15.5, 9, 7.6], [-28, 17, 9.6, 8.8], [-17, 15.4, 9.2, 8.2], [-8, 11, 7.6, 6.4], [-2.5, 5, 5, 3.6], [0, 3, 4.4, 2.6], [2, 4.6, 4.6, 3.6], [4.4, 5.4, 4.6, 3.8], [4.8, 3, 4.6, 2]], [y, w, z, h] = smooth(R, p), a = q * 2 * PI, g = soft(-24, -4, y), f = 1 + (.09 * Math.sin(a * 7 + 1) + .05 * Math.sin(a * 12)) * g * (y > -1.5 && y < 1 ? .4 : 1), c = Math.cos(a)
    return [x0 + Math.sin(a) * (w * f + d) * .0567, y0 + (y + (y < -30 ? 1.6 * Math.abs(Math.sin(a)) : 0)) * .0567, z0 - (z + c * (h * f + d)) * .0567]
  }
  surf(k, at, { m, ps: 20, qs: 30, id }); k.one(() => { for (const q of [.06, .9, .2, .79]) k.tube([.52, .57, .62].map(p => at(p, q, .15)), .012, { m: 'ink', n: 3, step: 2 }) })
  // the loop and the straps: the loop lies around the neck and goes from there onto each shoulder
  surf(k, (p, q) => at(.655 + .05 * p, q, .5), { m: web, ps: 1, qs: 18, id: id + 1 })
  k.mirror(() => { const on = (y, v, d) => { const u = S.to(y), p = S(u, v), n = S.normal(u, v); return [p.map((x, i) => x + n[i] * d), n] }, V = [[top - .02, 3.1, .34], [top + .04, 2.9, .22], [lerp(top, 2.18, .5), 2.55, .06], [2.17, 2.0, .045], [2.23, 1.5, .045], [2.12, .98, .045], [1.78, .78, .045], [1.4, .82, .045], [1.0, 1.08, .045], [.66, 1.5, .045], [.36, 2.0, .05], [.1, 2.4, .08], [-.12, 2.66, .16]], N = 40; ribbon(k, Array.from({ length: N + 1 }, (_, i) => on(...smooth(V, i / N))), .2, .035, { m: web, id: id + 1 }) })
}
/** A stick grenade RGD-33 pushed behind the belt, its handle above. In centimetres from the belt. */
const beltStick = k => k.at(0, 1, 2.6, () => { k.lathe([[0, -9.6], [2.6, -9.6], [2.75, -9.2], [2.75, -.6], [2.3, 0], [1.6, .6]], { n: 12, m: 'metal' }); k.lathe([[1.6, .4], [1.7, 1.2], [1.55, 1.6], [1.55, 9.6], [1.75, 9.8], [1.75, 11.4], [1.3, 12], [0, 12]], { n: 10, m: 'metal' }) }, [.08, 0, .22])

// A man of the first partisan bands, in the woods of the occupied country, autumn of 1941: a farm worker of forty-five with a grown beard, a grey flat cap with the red ribbon sewn aslant above its peak, the jacket of his Sunday suit over a dark Russian shirt, wide trousers in worn high boots. A soldier's belt with one leather pouch and a stick grenade, an old gas mask bag for his bread, and the long rifle of 1891/30. He creeps along like the hunter he was: low, the rifle in both hands, listening to the side.
const CREEP = { hip: [.54, 4.55], waist: 5.45, foot: [.78, 1.7, -1.35], bow: .3, chest: .34 }
models['su-inf-partisan-rifle'] = {
  family: 'su-partisans', real: true,
  paint: { main: '#77705f', panel: '#4d5058', trim: '#8e1820', frame: '#5d3d29', metal: '#33322f', rubber: '#8d8259', glow: '#8e1820', accent: '#d3a07c', ink: '#15120f', glass: '#d9d2bd' },
  build: (rig, u) => soldier(rig, u, {
    pose: { place: [-.68, -.04, 1.28], rot: [-.12, .92, .08], right: [-.78, -.36, -.28], left: [.72, -1.2, -.16], palm: [-1.4, .15, .6] }, bones: CREEP, look: -.35,
    gun: mosin, gunOptions: { strap: 'rubber', sag: 9 }, coat: suitJacket({ bones: CREEP, shirt: 'panel' }), legs: sharovary({ m: 'panel', knees: false }),
    head(k) { face(k, { who: 'c', beard: ['moustache', .8], tired: .9, look: -.4 }); grownBeard(k); flatCap(k) },
    belt(k, S) { belt(k, S); riflePouches(k, S, { sides: [1] }); hang(k, S, BELT, around(S, BELT, -.1), () => beltStick(k), { off: .4 }); maskBag(k, S, { m: 'rubber' }) },
    chest: (k, S) => shoulderBand(k, S, { m: 'rubber' }),
  }),
}

// A young man of a brigade in the woods of Belarus, spring of 1944, waiting at a road: on his right knee, the captured stovepipe on his right shoulder, his eye behind the small window of its shield. A dark quilted working jacket, a winter hat of brown fur with the red ribbon sewn aslant on it, brown wool trousers in high boots, a German belt with a plain buckle, his sack on his back.
const KNEEL = kneeling({ bones: { chest: .487, bow: .08 } })
models['su-inf-partisan-panzerschreck'] = {
  family: 'su-partisans', real: true,
  paint: { main: '#4c5157', panel: '#b99b58', trim: '#8e1820', frame: '#5b4334', metal: '#2f2e2d', rubber: '#766a56', glow: '#8e1820', accent: '#d8a883', ink: '#15120f', glass: '#dfe4de' },
  build: (rig, u) => soldier(rig, u, {
    pose: { shoulder: [-.98, 2.37, .1], rot: [0, .05, 0], right: [-.83, -.97, .55], left: [.43, -1.56, .45] }, bones: KNEEL.bones, look: .04, more: KNEEL.more,
    gun: { ...schreck, grip: { ...schreck.grip, bar: [-.35, .98, 0], back: [-.7, -.25, .67] }, grip2: { ...schreck.grip2, bar: [.4, 1, -.39], back: [.67, 0, .74], pole: undefined } }, gunOptions: { b: null, g: null },
    coat: KNEEL.coat(telogreika()), legs: KNEEL.legs(sharovary({ m: 'rubber', knees: false }), { m: 'rubber' }),
    head(k) { face(k, { who: 'a', beard: .3, tired: .6 }); ushanka40(k, { m: 'main', fur: 'frame', star: null, ribbon: 'trim' }) },
    belt(k, S) { gear.belt(k, S, { m: 'metal', buckle: 'box' }) },
    back: (k, S) => looseSack(k, S),
  }),
}
