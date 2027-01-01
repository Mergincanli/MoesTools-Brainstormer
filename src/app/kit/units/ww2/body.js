// A real head, real hands and real boots for the soldiers of World War II, in centimetres. The numbers are in body-data.js.
// Faces are different people: one head whose nose, brow, jaw and cheeks change. Hands: six ways to hold something, and a wrist that bends to the forearm.
import { Euler, Quaternion, Vector3 } from 'three'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import * as data from './body-data.js'

const bell = x => Math.exp(-x * x), clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, read = {}
/** The places and the corners of one of the shapes. */
function shape(name) {
  if (!read[name]) { const d = data[name], v = new Int16Array(raw(d.v)), f = new Uint16Array(raw(d.f)); read[name] = { V: Array.from({ length: d.n }, (_, i) => [v[i * 3] / 100, v[i * 3 + 1] / 100, v[i * 3 + 2] / 100]), F: Array.from({ length: d.t }, (_, i) => [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]]) } }
  return read[name]
}
const normals = (V, F) => { const N = V.map(() => [0, 0, 0]); for (const t of F) { const n = cross(sub(V[t[1]], V[t[0]]), sub(V[t[2]], V[t[0]])); for (const i of t) for (let q = 0; q < 3; q++) N[i][q] += n[q] } return N.map(n => unit(n)) }

/** The ways: grip (all fingers around a bar), trigger (the first finger along a trigger), point (that finger straight), hold (around something thicker), fist, open. The bar runs along Y through 0, the back of the hand is at +X, the wrist at -Z, the thumb at the top: a left hand. bar: how thick it is, as a radius. arm: where the forearm ends and which way it goes from there, { at, to }: the wrist bends to it.
 * fit: what the hand holds, seen from it: { finger: the place of the trigger, to which the first finger reaches; wood: { at, dir, side, w, h }, a stock that is thicker than the bar: a place in its middle, the way it runs, the way to its side, half its width and height: the fingers then lie on it and not in it }.
 * Returns { V, F, N, back(y, z): how far out the back of the hand is there, along(s, x, y): a place x and y off the middle of the wrist, s from 0 (the root of the palm) over 1 (the wrist) up the arm }. */
const WIDE = { GRIP: 2, TRIGGER: 2, POINT: 2, HOLD: 2.7, FIST: 1.2, OPEN: 2 }
export function handShape(way, bar, arm = { at: [2.8, -.2, -9.7], to: [0, 0, -1] }, fit = null) {
  const name = way.toUpperCase(), { V: V0, F } = shape(name === 'POINT' ? 'TRIGGER' : name), d = (bar ?? WIDE[name]) - WIDE[name]
  // the bent end of the first finger goes straight, or as far as it must to lie on the trigger
  const tip = a => [3 - 3.4 * Math.cos(a) + 1.4 * Math.sin(a), 4.6, 4.8 + 3.4 * Math.sin(a) + 1.4 * Math.cos(a)], aim = name === 'TRIGGER' && fit?.finger, far = a => Math.hypot(...sub(tip(a), aim)); let bend = name === 'POINT' ? .9 : 0; if (aim) for (let a = 0; a <= 1.2; a += .05) if (far(a) < far(bend)) bend = a
  const V = !bend ? V0 : V0.map(p => { if (p[2] < 3.6 || p[1] < 2.2) return p; const x = p[0] - 3, z = p[2] - 4.8, t = soft(-.9, .9, z * .62 - x * .78) * bend, c = Math.cos(t), s = Math.sin(t); return [3 + x * c + z * s, p[1], 4.8 - x * s + z * c] })
  // a thicker or thinner bar moves the palm out and opens the fingers a little
  const W = V.map(([x, y, z]) => { const open = clamp((z - .5) / 3, 0, 1) * (1 - clamp((x - .5) / 3.5, 0, 1)); return [x + d * (1 - 1.9 * open), y, z + d * open * .5] })
  if (aim) { const e = sub(aim, tip(bend)), l = Math.hypot(...e), f = Math.min(1, 2 / (l || 1)); W.forEach((p, i) => { const w = soft(1, 6.5, p[2] + .35 * (3 - p[0])) * soft(2.5, 3.5, p[1]) * f; if (w > 0) W[i] = p.map((x, j) => x + e[j] * w) }) }
  if (fit?.wood) { const { at, dir, side, w, h } = fit.wood, D = unit(dir), X = unit(sub(side, D.map(x => x * dot(side, D)))), Y = cross(D, X), most = 1.9; W.forEach((p, i) => { if (p[2] < -3.4) return; const o = sub(p, at), u = dot(o, X), v = dot(o, Y), r = Math.hypot(u / w, v / h); if (r >= most || r < 1e-3) return; const s = (1 + r / most * (most - 1)) / r - 1, g = s * soft(-3.4, -1.6, p[2]); W[i] = p.map((x, j) => x + (X[j] * u + Y[j] * v) * g) }) }
  // from the root of the palm on, the hand runs in a bow into the forearm: its middle through arm.at, there it lies along arm.to
  const Z = -4.2, A = [3.4 + d, -.3, Z], to = unit(arm.to), L = Math.hypot(...sub(arm.at, A)), K = [0, 0, -L], a = Math.acos(clamp(-to[2], -1, 1)), ax = a < 1e-3 ? [0, 1, 0] : unit(cross([0, 0, -1], to))
  const roll = (v, t) => { const c = Math.cos(t), s = Math.sin(t), q = cross(ax, v), e = dot(ax, v) * (1 - c); return v.map((x, i) => x * c + q[i] * s + ax[i] * e) }
  const along = (s, x, y) => { const t = Math.min(1, s), t2 = t * t, t3 = t2 * t, o = roll([x, y, 0], a * Math.min(1, t * 1.25)); return o.map((q, i) => (2 * t3 - 3 * t2 + 1) * A[i] + (t3 - 2 * t2 + t) * K[i] * .7 + (3 * t2 - 2 * t3) * arm.at[i] + (t3 - t2) * L * 1.35 * to[i] + Math.max(0, s - 1) * 5.5 * to[i] + q) }
  W.forEach((p, i) => { if (p[2] < Z) { const s = (Z - p[2]) / (Z + 9.7); W[i] = along(s, (p[0] - A[0] - .3 * Math.min(1, s)) * (1 + .28 * clamp(s - .6, 0, 1)), p[1] - A[1]) } })
  const back = (y, z) => { let best = -9; for (const f of F) { const [A, B, C] = f.map(i => W[i]), e = (B[2] - C[2]) * (A[1] - C[1]) + (C[1] - B[1]) * (A[2] - C[2]); if (Math.abs(e) < 1e-9) continue; const p = ((B[2] - C[2]) * (y - C[1]) + (C[1] - B[1]) * (z - C[2])) / e, q = ((C[2] - A[2]) * (y - C[1]) + (A[1] - C[1]) * (z - C[2])) / e; if (p > -.01 && q > -.01 && p + q < 1.01) best = Math.max(best, p * A[0] + q * B[0] + (1 - p - q) * C[0]) } return best }
  return { V: W, F, N: normals(W, F), back, along }
}
/**
 * How an arm of trooper() in frames.js lies when the man stands still: bones as there, s: 1 left, -1 right, hold: where the thing in his hand is and how it is turned, g: the grip on it, pole: the way of the elbow.
 * A wrist bends no more than about 35 degrees to the palm and 50 to the back of the hand: beyond that the hand is turned around its bar, at most by free (a hand at a trigger cannot turn far: its finger has to lie along the gun). Returns { back: the way the back of the hand looks then, hand: { at, to } and sleeve: [x, y, z], where the forearm goes seen from the hand and the hand seen from the forearm }.
 */
export function wristOf(bones, s, hold, g, pole, fist, free = 1.5) {
  const V = v => new Vector3(...v), Q = new Quaternion().setFromEuler(new Euler(...(hold.rot ?? [0, 0, 0]), 'YXZ')), bar = V(g.bar ?? [0, 1, 0]).normalize(), [a, b] = bones.arm
  const top = V([s * bones.shoulder[0], bones.shoulder[1], bones.shoulder[2]]).applyQuaternion(new Quaternion().setFromEuler(new Euler(bones.bow ?? 0, -(bones.chest ?? 0), 0, 'YXZ')))
  const look = (back, bar) => {
    const x = back.clone().addScaledVector(bar, -back.dot(bar)).normalize().multiplyScalar(s), z = x.clone().cross(bar), w = fist ? V([0, .05, -.5]) : V(g.at ?? [0, 0, 0]).addScaledVector(z, -(g.reach ?? .55)).addScaledVector(x, s * .12), T = w.clone().applyQuaternion(Q).add(V(hold.at))
    const n = T.clone().sub(top), d = n.length(), A = top.clone(); n.normalize(); const pull = clamp(d - a - b + .06, 0, .6); A.addScaledVector(n, pull)
    const l = clamp(d - pull, Math.abs(a - b) + .05, a + b - .01), h = (a * a - b * b + l * l) / (2 * l), r = Math.sqrt(Math.max(0, a * a - h * h)), p = V(pole), q = p.addScaledVector(n, -p.dot(n)).normalize(), elbow = A.addScaledVector(n, h).addScaledVector(q, r)
    // from the wrist to the elbow, seen from the hand; and the hand seen from the forearm
    const e = elbow.clone().sub(T).normalize(), I = Q.clone().invert(), v = e.clone().applyQuaternion(I), to = [v.dot(x) * s, v.dot(bar), v.dot(z)], y = e, zz = q.clone().addScaledVector(y, -q.dot(y)).normalize(), xx = y.clone().cross(zz), f = z.clone().applyQuaternion(Q)
    return { x, back: back.toArray(), bar: bar.toArray(), hand: { at: [.12, 0, -(g.reach ?? .55)], to }, sleeve: [f.dot(xx), f.dot(y), f.dot(zz)], bend: Math.round(Math.acos(clamp(-to[2], -1, 1)) * 57.3) }
  }
  let back = V(g.back ?? [s, 0, 0]), out = look(back, bar), turned = 0
  if (fist || g.fixed) return out
  for (let i = 0; i < 6; i++) {
    const { to } = out.hand, bend = Math.atan2(to[0], -to[2]), more = clamp(turned + clamp(bend, -.6, .85) - bend, -free, free) - turned; turned += more; if (Math.abs(more) < .02 || Math.hypot(to[0], to[2]) < .3) break
    back.applyAxisAngle(bar, s * more); out = look(back, bar)
  }
  // the fingers may lie a little aslant around the bar
  for (const [i, t] of [-.24, -.12, .12, .24].entries()) { const n = look(back, bar.clone().applyAxisAngle(out.x, t)); if (n.bend + 4 * Math.abs(i - 1.5) < (out.cost ?? out.bend)) { n.cost = n.bend + 4 * Math.abs(i - 1.5); n.x = out.x; out = n } }
  return out
}

/** The upper of a laced boot of the left foot, from the ankle: toes to +Z, its outer side at +X. The street is at y = -10.6; sole and heel come below it. top: where its shaft ends. */
export function bootShape(top = 7.5) {
  const { V, F } = shape('BOOT'), W = V.map(([x, y, z]) => [x - .6 * clamp(z / 10, 0, 1), y > 7 ? top : Math.min(y - 1.05 * clamp(z / 11, 0, 1), top), z]); return { V: W, F, N: normals(W, F) }
}
/** The outline of its sole: [x, z]. */
export const SOLE = [[1.2, -7.0], [3.9, -5.6], [5.2, -2.4], [5.2, 2], [5.1, 6.5], [5.8, 10.5], [6.3, 14.5], [5.6, 18.6], [3.4, 21.6], [.4, 22.9], [-2.6, 22.2], [-4.9, 19.4], [-5.6, 15], [-4.4, 10], [-3.1, 5.5], [-3.1, 1], [-3.2, -2.4], [-1.9, -5.8]]

/**
 * What makes a face: how strong its nose, brow, eyes that lie deep, jaw, chin, hollow cheeks and thin lips are, from 0 to about 1.2 (the jaw may be below 0: narrow).
 * lid: how far the upper lid hangs over the eye, 0 to 1. iris: its slot. brows: [how high, how thick, how much their inner end hangs]. mouth: [half its width, how much its corners hang].
 */
export const FACES = {
  a: { nose: .8, brow: .6, eye: .5, jaw: .3, chin: .7, cheek: .45, lips: .9, lid: .45, iris: 'frame', brows: [0, 1, .25], mouth: [2.45, .1] },
  b: { nose: .55, brow: .95, eye: .7, jaw: .75, chin: .9, cheek: .15, lips: 1, lid: .65, iris: 'metal', brows: [-.2, 1.25, .4], mouth: [2.7, .2] },
  c: { nose: 1.1, brow: .5, eye: .6, jaw: -.3, chin: .6, cheek: .85, lips: .9, lid: .55, iris: 'metal', brows: [.15, .8, .1], mouth: [2.3, .15] },
  d: { nose: .3, brow: .55, eye: .45, jaw: .45, chin: .45, cheek: -.1, lips: .65, lid: .35, iris: 'frame', brows: [.1, .9, .15], mouth: [2.35, 0] },
}
/** The part of a skin { V, F, N } where f(place) is above 0, cut clean along its edge: a list of triangles, each three corners [place, normal, f]. */
export function partOf({ V, F, N }, f) {
  const g = V.map(f), out = [], mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t))
  for (const t of F) {
    const P = []; t.forEach((p, i) => { const q = t[(i + 1) % 3]; if (g[p] > 0) P.push([V[p], N[p], g[p]]); if (g[p] > 0 !== g[q] > 0) { const e = g[p] / (g[p] - g[q]); P.push([mix(V[p], V[q], e), unit(mix(N[p], N[q], e)), 0]) } })
    for (let i = 2; i < P.length; i++) out.push([P[0], P[i - 1], P[i]])
  }
  return out
}
const soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** The line of the hair around the head, from the forehead over the sideburn and the ear to the nape: [angle, height]. */
const HAIRLINE = [[0, 18.9], [.6, 18.6], [.95, 17], [1.15, 14.4], [1.3, 12.3], [1.5, 11.8], [1.75, 12], [2.05, 10.2], [2.35, 8.7], [2.65, 7.8], [2.95, 7.45], [3.3, 7.4]]
/** How far above the line of the hair a place on the head is, in centimetres. The ears stay free. */
export const hairAt = ([x, y, z]) => { const X = Math.abs(x), a = Math.atan2(X, z + 2.5), i = Math.max(0, HAIRLINE.findIndex(q => q[0] > a) - 1), [o, p, q, r] = [-1, 0, 1, 2].map(j => HAIRLINE[clamp(i + j, 0, HAIRLINE.length - 1)]), t = (a - p[0]) / (q[0] - p[0]), g = (u, v) => (v[1] - u[1]) / (v[0] - u[0] || 1) * (q[0] - p[0]); return Math.min(y - ((2 * t ** 3 - 3 * t * t + 1) * p[1] + (t ** 3 - 2 * t * t + t) * g(o, q) + (3 * t * t - 2 * t ** 3) * q[1] + (t ** 3 - t * t) * g(p, r)), X < 6.4 ? 9 : X > 8.15 && y < 15.9 ? -2 : (Math.hypot((z + 2.3) / 1.6, (y - 12.3) / 3.2) - 1) * 2.6) }
/** Where a beard grows, 0 to 1: jaw, chin and upper lip, not the lips, and it fades on the throat. */
export const beardAt = ([x, y, z]) => { const X = Math.abs(x), top = X < 2.3 && z > 7 ? 8.6 : z > 6 ? 7.3 : z > 2.5 ? lerp(9.4, 7.3, (z - 2.5) / 3.5) : lerp(12.4, 9.4, (z - 1) / 1.5); return soft(0, 1.3, top - y) * soft(-2.6, .6, y) * soft(.2, 1.8, z) * (z > 6.5 ? soft(.75, 1.35, Math.hypot(x / 2.7, (y - 6.25) / .95)) : 1) }
/** Where a neck goes into the trunk when nobody says it: the middle of its root, the way up and the way to the front, in the frame of the head. */
const ROOT = { at: [0, -5.6, -4.6], up: [0, 1, 0], front: [0, 0, 1] }
/** The head and its neck as one closed skin. The neck runs from under the jaw and the back of the skull to its root in the trunk, wherever the head looks and however the body bows. V: the head before its face was changed. */
function necked(W, V, all, { at, up, front }) {
  // the shoulders of the head's own mesh go; the edge that is left runs once around the neck
  const F = all.filter(f => f.every(i => { const [x, y, z] = V[i]; return y > -.5 && !(y < 1 && z < 2 && Math.hypot(x, (z + 3.6) * 1.05) > 8.2) })), next = new Map(), twin = new Set(F.flatMap(([a, b, c]) => [`${b} ${a}`, `${c} ${b}`, `${a} ${c}`]))
  for (const [a, b, c] of F) for (const [p, q] of [[a, b], [b, c], [c, a]]) if (!twin.has(`${p} ${q}`)) next.set(p, q)
  const side = cross(up, front)
  // the nape stays inside the collar, also when he bows his back: there the neck is no wider than this, at the height y over its root. w: how much of it: skull, face and brow keep their form in every posture
  const slim = (v, w = 1) => { const e = sub(v, at), y = dot(e, up), z = dot(e, front), x = dot(e, side), far = Math.hypot(x, z), to = y < 7.5 ? 5.8 : 5.8 + (y - 7.5) * 1.5; if (far <= to || z > 0 || !w) return v; const t = Math.min(1, -z / 2.5), f = (to / far - 1) * t * t * (3 - 2 * t) * w; return v.map((q, o) => q + (side[o] * x + front[o] * z) * f) }
  const ring = []; let i = next.keys().next().value; for (const from = i; i !== undefined && ring.length < 60;) { ring.push(i); i = next.get(i); if (i === from) break }
  const n = ring.length, steps = 3, mid = [0, 0, -3.8]
  W = W.map(v => slim(v, soft(9, 5, v[1]) * (1 - soft(-1, 2, v[2]) * soft(0, 3, v[1])))); const P = W.slice()
  // each place on the edge goes down to its place on the root, first straight down, at last along the trunk
  const down = ring.map(j => { const p = W[j], a = Math.atan2(p[0] - mid[0], p[2] - mid[2]), s = Math.sin(a), c = Math.cos(a), q = at.map((x, o) => x + side[o] * s * 6.7 + front[o] * c * (c > 0 ? 5.3 : 5.6)); return { p, q, l: Math.hypot(...sub(p, q)), a } })
  const rows = [ring]
  for (let r = 1; r <= steps; r++) { const t = r / steps, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; rows.push(down.map(({ p, q, l }) => { P.push(slim([0, 1, 2].map(o => h[0] * p[o] + h[1] * l * (o === 1 ? -.8 : o === 2 ? -.25 : 0) + h[2] * q[o] - h[3] * l * up[o]))); return P.length - 1 })) }
  for (let r = 0; r < steps; r++) for (let j = 0; j < n; j++) { const a = rows[r][j], b = rows[r][(j + 1) % n], c = rows[r + 1][(j + 1) % n], d = rows[r + 1][j]; F.push([b, a, d], [b, d, c]) }
  return { W: P, F, N: normals(P, F) }
}
/** Triangles of the head that nobody sees (behind the lips, in the nose, behind the eyes): how far each is from the one before it in the list of data.HEAD. */
const UNSEEN = [13, 8, 1, 3, 70, 9, 4, 1, 1, 1, 3, 1, 1, 5, 8, 2, 1, 17, 5, 7, 12, 1, 15, 16, 2, 13, 3, 2, 25, 21, 1, 1, 1, 1, 1, 1, 2, 3, 2, 2, 7, 1, 6, 5, 1, 4, 11, 7, 9, 2, 14, 1, 5, 1, 24, 29, 2, 3, 2, 7, 1, 120, 5, 1, 2, 92, 3, 1, 1, 4, 1, 10, 2, 1, 1, 10, 8, 4, 1, 13, 11, 1, 3, 9, 17, 1, 1, 12, 10, 9, 2, 11, 6, 1, 15, 1, 1, 1, 1, 1, 2, 1, 4, 5, 11, 3, 3, 4, 1, 2, 2, 8, 2, 7, 1, 9, 17, 1, 2, 3, 1, 52, 2, 1, 11, 1, 105, 1, 6, 2, 1, 3, 5, 2, 11, 2, 1, 1, 5, 3, 31, 81, 15, 3, 1, 2, 2, 1, 7, 4, 1, 4, 1, 11, 5, 1, 7, 11, 1, 4, 9, 17, 2, 1, 7, 11, 3, 12, 11, 3, 16, 3, 1, 1, 2, 1, 1, 4, 3, 8, 2, 2, 2, 1, 5, 1, 4, 4, 3, 9, 10, 21, 1, 2, 2, 1, 57, 2, 1, 10, 177, 2, 14, 3, 1, 2, 2, 1, 4, 12, 1, 3, 1, 1, 13, 4, 2, 20, 5, 3, 5, 26, 8, 27, 1, 1, 3, 10, 2, 1, 1, 2, 1, 1, 3, 1, 4, 9, 4, 1, 6, 2, 4, 1, 4, 3, 8, 1, 11, 17, 1, 1, 2, 1, 59, 3, 2, 11, 80, 5, 2, 1, 2, 5, 2, 16, 2, 1, 1, 1, 1, 1, 5, 3]
export function headShape(face = 'a', root) {
  const o = typeof face === 'object' ? { ...FACES.a, ...face } : FACES[face] ?? FACES.a, { V, F: all } = shape('HEAD')
  const W0 = V.map(([x, y, z]) => {
    const X = Math.abs(x), s = Math.sign(x), fr = clamp((z - 1) / 4, 0, 1); let w
    w = bell((y - 9.4) / 2.2) * bell(x / 2.6) * fr * o.nose; x -= s * X * w * .45; z += w * .35
    z += bell((y - 12.4) / 2) * bell(x / 1.3) * fr * o.nose * .75
    z += o.brow * bell((y - 15.3) / .95) * bell(x / 4.6) * fr * .75
    z -= o.eye * bell((X - 3.2) / 1.7) * bell((y - 13.6) / 1) * fr * .45
    x += s * bell((y - 4.6) / 3) * clamp((X - 2) / 3, 0, 1) * o.jaw
    w = bell((y - 2.6) / 1.8) * bell(x / 2.8) * fr * o.chin; z += w; y -= w * .35
    w = bell((y - 7.6) / 2.6) * bell((X - 5.3) / 2) * fr * o.cheek * .7; x -= s * w; z -= w * .5
    z -= bell((y - 6.2) / 1.3) * bell(x / 3) * fr * o.lips * .4
    return [x, y, z]
  }), { W, F, N } = necked(W0, V, all, root ?? ROOT)
  /** The skin at x and y, seen from the front. */
  const front = (x, y) => { let best = [x, y, -99]; for (const [a, b, c] of F) { const A = W[a], B = W[b], C = W[c]; if (Math.max(A[2], B[2], C[2]) < 0) continue; const d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(d) < 1e-9) continue; const p = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / d, q = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / d, r = 1 - p - q; if (p > -.01 && q > -.01 && r > -.01) { const z = p * A[2] + q * B[2] + r * C[2]; if (z > best[2]) best = [x, y, z] } } return best }
  let i = 0; const unseen = new Set(UNSEEN.map(d => all[i += d]))
  return { V: W, F: F.filter(f => !unseen.has(f)), N, front, o, eye: [3.41, 13.44, 6.55 - o.eye * .3] }
}
export { bell, clamp, cross, dot, lerp, sub, unit }
