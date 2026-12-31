// The soldiers of World War II: a real man of 1.75 m, what he wears and what he carries.
// He is drawn 10 high (one unit is 17.65 cm) and hangs on the bones of trooper() in frames.js, so he walks, aims and kicks like everybody else.
// What he carries is drawn in centimetres: cm(k, fn), lay() and hang() change to them by themselves.
//
//   models['us-inf-...'] = { family, real: true, paint, build: (rig, u) => soldier(rig, u, {
//     pose: 'shoulder', gun: guns.garand, gunOptions: {},  // how he stands (see poses), what is in his hands (see guns), and its options, for example { scoped: true, strap: 'frame' }
//     coat: coats.fieldJacket(),                           // his jacket: each takes a slot m and options, or give pieces of your own: torso, pelvis, upper, fore
//     legs: trousers({ wear: wraps.leggings() }),          // trousers, and what is around the leg below them: leggings, anklets, jackboots, puttees
//     head(k) { face(k); helmets.m1(k, { cords: 'ink' }) },
//     ...webbing.us({ bandolier: true }),                  // a whole set of gear: us, de, su, uk. Or your own: belt(k, S), chest(k, S), back(k, S), with S the cloth below, for hang, lay, strap, along and gear.*
//   }) }
//
// The colours are free, but every tool here starts from this order: main the jacket, panel the trousers (or bags), trim webbing, frame wood, hair and brown leather, metal the gun and black leather,
// rubber the helmet, accent the skin, ink. A tool takes { m: '...' } where another one is wanted. glass has white stripes and glow flickers: only for a lens or a lamp.
// A man may have 26,000 triangles. The bare man with a rifle takes about 14,000, a full set of gear 3,000 to 6,000.
import { Matrix4, Vector3, Euler, ShapeUtils, Vector2 } from 'three'
import { rect, oval, both, scaled } from '../../shape.js'
import { fin, lerp, unit, cross, sub, dot } from '../../forms.js'
import { form, hide, cover, limb } from '../../beasts.js'
import { trooper } from '../../frames.js'
import { bootShape, FACES, handShape, headShape, SOLE } from './body.js'
export { FACES }

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x)
/** One centimetre, in the measure of the man. */
export const CM = 1 / 17.65
/** Runs fn with everything in centimetres. */
export const cm = (k, fn) => k.at(0, 0, 0, fn, [0, 0, 0], CM)

// ================================================================ surfaces
/** Begins a new shape of one surface: k.tri and k.quad inside fn belong to it. id: shapes with the same id have no line between them. */
const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
const spin = new Euler(), basis = new Matrix4()
/** Runs fn at p, with X, Y and Z along these directions. */
const set = (k, p, x, y, z, fn, s = 1) => { spin.setFromRotationMatrix(basis.makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)), 'YXZ'); k.at(...p, fn, [spin.x, spin.y, spin.z], s) }
/** A surface from a function: at(p, q) is a point for p and q from 0 to 1. ps, qs: where its lines are, or how many. ink(p, q): the way the lines go by. hi(i, j): a worn edge. */
export function surf(k, at, { m = 'main', ps = 8, qs = 12, ink, hi, id, turn = false, slot } = {}) {
  const P = Array.isArray(ps) ? ps : Array.from({ length: ps + 1 }, (_, i) => i / ps), Q = Array.isArray(qs) ? qs : Array.from({ length: qs + 1 }, (_, i) => i / qs), e = 1e-3
  const G = P.map(p => Q.map(q => at(p, q))), f = turn ? -1 : 1
  const N = P.map(p => Q.map(q => { const a = cross(sub(at(Math.min(1, p + e), q), at(Math.max(0, p - e), q)), sub(at(p, q + e), at(p, q - e))), l = Math.hypot(...a); return l < 1e-12 ? null : a.map(x => x / l * f) }))
  // the pole of a dome looks the way its neighbours do
  N.forEach((r, i) => r.forEach((n, j) => { if (!n) { const s = (N[i ? i - 1 : 1] ?? []).filter(Boolean); r[j] = s.length ? unit([0, 1, 2].map(x => s.reduce((a, b) => a + b[x], 0))) : [0, 1, 0] } }))
  const K = ink ? P.map((p, i) => Q.map((q, j) => ink(p, q) ?? N[i][j])) : null
  free(k, m, () => {
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < Q.length; j++) {
      if (slot) k.s = slot(i, j)
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; if (turn) c.reverse()
      k.quad(...c.map(([a, b]) => G[a][b]), c.map(([a, b]) => N[a][b]), K && c.map(([a, b]) => K[a][b]), hi?.(i, j) ? 1 : 0)
    }
  }, id)
}
/**
 * Cloth around a limb or a body, from its joint down. rows: [how far down, forward, half width, front, back, squareness].
 * folds: [y, v, long, slope, high, wide, line = 1]: a fold at the height y and the angle v (0 is the front, PI / 2 the outer or left side), long to each side (in radians), running down by slope for each radian,
 *   with a pen line of that weight in its valley. A thigh, a shin and both parts of an arm with the same id go on without a line between them.
 * Returns the surface S for lay, hang, strap, pocket and cover. S.to(y) gives its u for a height y (up is above 0).
 */
export function cloth(k, rows, { m = 'main', n = 16, seg = 1.5, folds = [], id, open = false } = {}) {
  const S = limb(rows), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), F = folds.map(([y, v, l, slope, h, w, line = 1]) => ({ y: -y, v, l, slope: -slope, h, w, line }))
  const G = 1.9, D = (u, v) => { let d = 0; const y = -S.at(u)[1]; for (const f of F) { const a = wrap(v - f.v), t = a / f.l; if (t * t < 1) { const x = (y - f.y - f.slope * a) / f.w; d += f.h * (1 - t * t) * (bell(x) - .75 * bell((x - 1.25) * 1.5)) } } return d }
  const N = Math.round(S.n * seg), us = Array.from({ length: N + 1 }, (_, i) => i / N * S.n), vs = Array.from({ length: n + 1 }, (_, j) => j / n * PI * 2), at = (u, v, g = 1) => S(u, v, F.length ? D(u, v) * g : 0)
  const nrm = (u, v) => { const a = clamp(u - .05, 0, S.n), b = clamp(u + .05, 0, S.n), x = cross(sub(at(b, v, G), at(a, v, G)), sub(at(u, v + .05, G), at(u, v - .05, G))), l = Math.hypot(...x); return l < 1e-7 ? S.normal(u, v) : x.map(q => q / l) }
  const P = us.map(u => vs.map(v => at(u, v))), Q = us.map(u => vs.map(v => S.normal(u, v))), R = F.length ? us.map(u => vs.map(v => nrm(u, v))) : Q
  // the place on the drawn triangles, so that a line on them never sinks
  const on = (u, v) => { const x = clamp(u / S.n * N, 0, N - 1e-6), y = (((v / PI / 2) % 1) + 1) % 1 * n, i = Math.floor(x), j = Math.min(n - 1, Math.floor(y)), a = x - i, b = y - j; return [0, 1, 2].map(q => lerp(lerp(P[i][j][q], P[i + 1][j][q], a), lerp(P[i][j + 1][q], P[i + 1][j + 1][q], a), b)) }
  Object.assign(S, { to: y => toRow(S, y), y: u => S.at(u)[1], out: on })
  free(k, m, () => {
    const four = (G, i, j) => [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) k.quad(...four(P, i, j), four(R, i, j), four(Q, i, j))
    if (!open) for (const [i, s] of [[0, -1], [N, 1]]) { const c = S.at(us[i]).slice(0, 3), t = S.axes(us[i]).t.map(x => x * s); if (S.at(us[i])[3] > .02) for (let j = 0; j < n; j++) { const q = [c, P[i][j], P[i][j + 1]]; if (s > 0) q.reverse(); k.tri(...q, t) } }
    for (const f of F) if (f.line) pen(k, S, Array.from({ length: 4 }, (_, i) => { const a = (i / 3 * 1.7 - .85) * f.l; return [-(f.y + f.slope * a + f.w * .8), f.v + a] }), .042 * f.line, { seg: 2 })
  }, id)
  return S
}
/** The u of a surface at the height y. */
function toRow(S, y) { let a = 0, b = S.n; const down = S.at(0)[1] > S.at(S.n)[1]; for (let i = 0; i < 26; i++) { const c = (a + b) / 2; if (S.at(c)[1] > y === down) a = c; else b = c } return (a + b) / 2 }
const smooth = (V, t) => { const s = t * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }
/** A line of the pen on a surface through [y, v] points, w wide in its middle and pointed at its ends. m: another surface, for a seam in another colour. even: as wide everywhere. */
export function pen(k, S, pts, w = .04, { m = 'ink', d = .022, even = false, seg = 3 } = {}) {
  const N = Math.max(2, (pts.length - 1) * seg), P = Array.from({ length: N + 1 }, (_, i) => { const [y, v] = pts.length > 2 ? smooth(pts, i / N) : pts[0].map((x, j) => lerp(x, pts[1][j], i / N)), u = S.to(y), n = S.normal(u, v); return { p: (S.out ? S.out(u, v) : S(u, v)).map((x, q) => x + n[q] * d), n } })
  free(k, m, () => {
    const R = P.map(({ p, n }, i) => { const t = sub((P[i + 1] ?? P[i]).p, (P[i - 1] ?? P[i]).p), s = unit(cross(n, t)), q = w / 2 * (even ? 1 : Math.max(.12, Math.sin(PI * i / N))); return [p.map((x, j) => x + s[j] * q), p.map((x, j) => x - s[j] * q), n] })
    for (let i = 0; i < N; i++) k.quad(R[i][0], R[i][1], R[i + 1][1], R[i + 1][0], [R[i][2], R[i][2], R[i + 1][2], R[i + 1][2]])
  })
}
/** A patch of another colour on a surface: its corners [y, v]. For camouflage: large and few. id: that of the surface below, and it gets no line around it. size: how long the sides of its triangles may be. */
export function patch(k, S, pts, m = 'panel', { d = .02, size = .32, id } = {}) {
  const flat = pts.map(([y, v]) => new Vector2(v, y)), at = ([y, v]) => { const u = S.to(y), n = S.normal(u, v); return [(S.out ? S.out(u, v) : S(u, v)).map((x, q) => x + n[q] * d), n] }
  let T = ShapeUtils.triangulateShape(ShapeUtils.isClockWise(flat) ? flat.reverse() : flat, []).map(t => t.map(i => [flat[i].y, flat[i].x])); const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const cut = ([a, b, c], n = 0) => { const A = at(a)[0], B = at(b)[0], C = at(c)[0], x = Math.hypot(...sub(A, B)), y = Math.hypot(...sub(B, C)), z = Math.hypot(...sub(C, A)), l = Math.max(x, y, z); if (l < size || n > 7) return [[a, b, c]]; const [p, q, r] = l === x ? [a, b, c] : l === y ? [b, c, a] : [c, a, b], e = mid(p, q); return [...cut([p, e, r], n + 1), ...cut([e, q, r], n + 1)] }
  T = T.flatMap(t => cut(t))
  free(k, m, () => { for (const t of T) { const [a, b, c] = t.map(at), n = cross(sub(b[0], a[0]), sub(c[0], a[0])); if (dot(n, a[1]) > 0) k.tri(a[0], b[0], c[0], [a[1], b[1], c[1]]); else k.tri(a[0], c[0], b[0], [a[1], c[1], b[1]]) } }, id)
}
/** Runs fn in centimetres on a surface at the height y and the angle v: X goes to the right as you look at it (in front that is the man's left), Y up and Z out of the cloth. off: how far off, in centimetres (d: the same in the man's units), turn: turned around Z. */
export function lay(k, S, y, v, fn, { off = 0, d = off * CM, turn = 0, plumb = false } = {}) {
  const u = S.to(y), n = S.normal(u, v), z = unit(plumb ? [n[0], 0, n[2]] : n), x = unit(cross([0, 1, 0], z)), w = cross(z, x)
  set(k, S(u, v).map((q, i) => q + n[i] * d), x, w, z, () => k.at(0, 0, 0, fn, [0, 0, turn]), CM)
}
/** The same for what hangs from it: Y stays upright. */
export const hang = (k, S, y, v, fn, o = {}) => lay(k, S, y, v, fn, { plumb: true, ...o })
/** A flat band through places [point, the way it faces]: w wide, h thick. */
export function ribbon(k, P, w, h = .05, { m = 'trim', id } = {}) {
  free(k, m, () => {
    const R = P.map(([p, n], i) => { const t = sub((P[i + 1] ?? P[i])[0], (P[i - 1] ?? P[i])[0]), s = unit(cross(n, t)), o = unit(cross(t, s)); return { c: [[1, 0], [1, 1], [-1, 1], [-1, 0]].map(([a, b]) => p.map((x, j) => x + s[j] * a * w / 2 + o[j] * h * b)), s, o } })
    for (let i = 0; i + 1 < R.length; i++) { const A = R[i], B = R[i + 1], neg = v => v.map(x => -x); k.quad(A.c[1], A.c[2], B.c[2], B.c[1], [A.o, A.o, B.o, B.o]); k.quad(A.c[0], A.c[1], B.c[1], B.c[0], [A.s, A.s, B.s, B.s]); k.quad(A.c[2], A.c[3], B.c[3], B.c[2], [neg(A.s), neg(A.s), neg(B.s), neg(B.s)]) }
    for (const [r, f] of [[R[0], -1], [R[R.length - 1], 1]]) { const c = f > 0 ? r.c : [...r.c].reverse(); k.quad(...c.reverse()) }
  }, id)
}
/** A strap on a surface through [y, v] places. w and h in centimetres. */
export function strap(k, S, pts, w = 4, { m = 'trim', h = .5, d = .1, seg = 3, id } = {}) {
  const N = (pts.length - 1) * seg; ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const [y, v] = pts.length > 2 ? smooth(pts, i / N) : pts[0].map((x, j) => lerp(x, pts[1][j], i / N)), u = S.to(y); return [S(u, v, d * CM), S.normal(u, v)] }), w * CM, h * CM, { m, id })
}
/** A pocket sewn on a coat: y [top, bottom], v [from, to]. flap: how much of it the flap covers (0: none), point: how much longer the flap is in its middle, pleat: a fold down its middle, stud: the button. */
export function pocket(k, S, [y1, y0], [v0, v1], { m = 'main', flap = .34, point = .16, pleat = false, stud = 'frame', h = .045 } = {}) {
  const a = S.to(y1), b = S.to(y0), f = lerp(a, b, flap), c = (v0 + v1) / 2
  cover(k, S, { u: [a, b], v: [v0, v1], h, m, b: .02, na: 2, nb: 3, sink: .03, worn: false })
  if (pleat) pen(k, S, [[lerp(y1, y0, flap), c], [y0 + .03, c]], .035, { even: true, d: h + .02 })
  if (flap) { cover(k, S, { u: [a - .02, q => f + (b - a) * point * (1 - Math.abs(q * 2 - 1))], v: [v0 - .02, v1 + .02], h: h + .045, m, b: .02, na: 2, nb: 4, sink: .02, worn: false }); if (stud) button(k, S, lerp(y1, y0, flap + point * .3), c, { m: stud, d: h + .04 }) }
}
/** A button. */
export const button = (k, S, y, v, { m = 'frame', r = .95, d = 0 } = {}) => lay(k, S, y, v, () => k.lathe([[r, 0], [r * .8, .7], [0, .75]], { axis: 'z', n: 6, m }), { d })

// ================================================================ the man
/** The bones of a man of 1.75 m, measured on a real body: his hips at 95 cm in his boots, his shoulder joints at 141 cm and 38 cm apart, his chin at 155 cm. */
export const MAN = { scale: .3, hip: [.54, 5.2], a: 2.44, b: 2.38, h: .6, foot: [.74, 1.02, -.86], waist: 6.1, neck: 2.34, headZ: .2, shoulder: [1.09, 1.74, -.06], arm: [1.7, 1.48], chest: .5, bow: .13, stride: 5.4, lift: .6, toe: 1.3 }
/** bones for a man who stands at his ease: soldier({ bones: STAND }). MAN itself is a man who may have to shoot any moment: knees bent, leaning forward. */
export const STAND = { hip: [.54, 5.36], foot: [.6, .5, -.5], waist: 6.26, bow: .03 }
/** The trunk in a jacket, from the neck to the waist. fat: how thick the cloth is. */
export const trunk = (fat = 0) => [[-2.62, .1, .36, .35, .36, 2], [-2.42, .05, .43, .38, .42, 2], [-2.26, 0, .64, .42, .48, 2.1], [-2.06, -.02, .95, .5, .55, 2.2], [-1.8, -.02, 1.09, .6, .6, 2.4], [-1.4, 0, 1.08, .73, .62, 2.5], [-.95, .02, 1.02, .77, .6, 2.5], [-.45, .02, .95, .71, .56, 2.4], [0, .02, .91, .66, .56, 2.3], [.14, .02, .9, .64, .55, 2.3]].map(([y, z, w, f, b, e], i) => (i < 2 ? [y, z, w, f, b, e] : [y, z, w + fat, f + fat, b + fat, e]))
/** What hangs below the belt, long: how far down, wide: how much it flares. */
export const skirt = (long, wide = .1, fat = 0) => { const w = .93 + fat, f = .68 + fat, b = .59 + fat; return [[-.1, .02, w, f, b, 2.3], [.12, .02, w + .03, f + .02, b + .05, 2.3], [Math.min(.5, long * .5), .01, w + .14, f + .04, b + .16, 2.3], [Math.min(.9, long * .8), 0, w + .18 + wide * .5, f + .12 + wide * .6, b + .18 + wide * .5, 2.7], [long, 0, w + .2 + wide, f + .16 + wide + Math.max(0, long - .9) * .12, b + .18 + wide, 3]] }

/** Triangles of a shape { V, F, N } in centimetres. keep(a, b, c): which ones, out: how far off its skin. */
const mesh = (k, { V, F, N }, { m = 'accent', keep, out = 0, id, ink } = {}) => free(k, m, () => { const P = out ? V.map((p, i) => p.map((x, q) => x + N[i][q] * (typeof out === 'function' ? out(p) : out))) : V; for (const [a, b, c] of F) if (!keep || keep(V[a], V[b], V[c])) k.tri(P[a], P[b], P[c], [N[a], N[b], N[c]], ink && [ink(V[a], N[a]), ink(V[b], N[b]), ink(V[c], N[c])]) }, id)
/**
 * A bare hand around a bar along Y, in centimetres: the back of the hand at +X, the fingers go to +Z and around it. bar: how thick the bar is, trigger: the first finger lies on a trigger. way: 'grip', 'hold' (around a stock or a barrel), 'fist' or 'open' instead.
 */
export function hand(k, { m = 'accent', bar = 1.9, trigger = false, way = trigger ? 'trigger' : bar > 2.3 ? 'hold' : bar < 1.5 ? 'fist' : 'grip' } = {}) {
  cm(k, () => mesh(k, handShape(way, bar), { m }))
}

// ---------------------------------------------------------------- his head
/**
 * A man's face, from the neck up, in the frame of head(k). who: which man ('a' to 'd', or the numbers of FACES in body.js). beard: 'none', 'stubble' or 'moustache'. hair: the surface of brows and hair, null for none at the back. look: where the eyes go (-1 to 1).
 * bare: the whole skull is drawn with hair on it, for a head without a helmet.
 */
export function face(k, { m = 'accent', hair = 'frame', beard = 'none', look = 0, bare = false, who = 'a', id } = {}) {
  cm(k, () => {
    const H = headShape(who), top = bare ? 99 : 20.5, [ex, ey, ez] = H.eye
    mesh(k, H, { m, id, keep: (a, b, c) => Math.min(a[1], b[1], c[1]) < top && [a, b, c].every(q => q[1] > -3.6 && (q[1] > 3 || Math.hypot(q[0], q[2] + 1.5 - q[1] * .3) < 7.4)) })
    // a line or a spot drawn on the skin: [x, y] places above and below, d off it
    const on = ([x, y], d) => { const p = H.front(x, y); return [x, y, p[2] + d] }
    const band = (up, down, slot, d) => free(k, slot, () => { for (let i = 0; i + 1 < up.length; i++) { const q = [on(up[i], d), on(down[i], d), on(down[i + 1], d), on(up[i + 1], d)], n = cross(sub(q[1], q[0]), sub(q[3], q[0])); if (n[2] < 0) q.reverse(); k.quad(...q, [Math.sign(up[i][0]) * .25, .1, 1]) } })
    for (const s of [1, -1]) {
      k.at(s * ex, ey, ez - .12, () => { k.lathe([[0, 0], [1.42, 0], [1.1, .82], [.6, 1.27], [0, 1.42]], { axis: 'z', n: 8, m, soft: true, hi: [1, 2, 3] }); k.at(0, 0, 0, () => k.lathe([[.6, 1.24], [0, 1.43]], { axis: 'z', n: 7, m: 'ink' }), [0, look * .4 - s * .06, 0]) })
      const X = [1.75, 2.5, 3.4, 4.3, 5.1]; band(X.map((x, i) => [s * x, ey + [.1, .52, .66, .5, .05][i]]), X.map((x, i) => [s * x, ey + [-.02, .26, .36, .22, -.12][i]]), 'ink', .16)
      if (hair) { const B = [1.2, 2.3, 3.6, 4.9, 5.8]; band(B.map((x, i) => [s * x, 15.35 + [.35, .8, 1.0, .75, .1][i]]), B.map((x, i) => [s * x, 15.35 + [-.35, .0, .3, .25, -.2][i]]), hair, .22) }
    }
    const L = [-2.5, -1.3, 0, 1.3, 2.5]; band(L.map((x, i) => [x, 6.35 + [0, .12, .06, .12, 0][i]]), L.map((x, i) => [x, 6.35 - [.05, .14, .16, .14, .05][i]]), 'ink', .1)
    if (beard === 'moustache' && hair) { const B = [-2.7, -1.6, -.5, .5, 1.6, 2.7]; band(B.map((x, i) => [x, 7.5 + [-.5, .35, .5, .5, .35, -.5][i]]), B.map((x, i) => [x, 6.75 + [-.35, 0, .15, .15, 0, -.35][i]]), hair, .5) }
    // short hair: long on top, clipped at the sides and in the neck
    if (hair) { const line = ([x, y, z]) => { const X = Math.abs(x); return z > 5 ? 18.9 + .02 * X * X : z > 1.2 ? lerp(13.2, 18.4, clamp((z - 1.2) / 3.4, 0, 1)) : z > -2.6 ? 13.4 : 5.4 + clamp((X - 3) / 4, 0, 1) * 3 }, full = p => (p[1] > line(p)) && !(Math.abs(p[0]) > 7.55 && p[1] < 15.2 && p[2] > -3.4 && p[2] < 2.4); mesh(k, H, { m: hair, out: p => .22 + .75 * clamp((p[1] - 15) / 5, 0, 1), keep: (a, b, c) => Math.max(a[1], b[1], c[1]) < top + 1 && full(a) && full(b) && full(c) }) }
  })
}

// ---------------------------------------------------------------- helmets and caps. All stand in the frame of head(k), in centimetres from the joint of the neck: the crown of the head is at 25, the brows at 16
/**
 * A steel shell. top: its highest point. e: how square its crown is (2 is round). At the angle a (0 is the front, PI the back): size(a) = [height of its widest line, how far out], rim(a) = [height of the rim, how far it flares].
 * bend: how late it flares (1: straight out from its widest line, as a brim). z: how far its middle lies behind the middle of the head, tilt: how far it is pushed back. Returns H(a, t): a place on it, t from 0 (crown) to 1 (rim), and H.normal.
 */
export function shell(k, { top, size, rim, e = 2.2, z = -.6, tilt = 0, bend = 2.2, m = 'rubber', n = 24, bead = .35, inside = 'ink', id } = {}) {
  const point = (a, t) => {
    const s = Math.sin(a), c = Math.cos(a), [y1, r] = size(a), [y2, f] = rim(a); let q, y
    if (t < .62) { const w = t / .62 * PI / 2; q = Math.sin(w) ** (2 / e) * r; y = y1 + (top - y1) * Math.cos(w) ** (2 / e) } else { const w = (t - .62) / .38; q = r + f * w ** bend; y = lerp(y1, y2, w) }
    const Z = c * q, h = Math.cos(tilt), l = Math.sin(tilt); return [s * q, 18 + (y - 18) * h + Z * l, z + Z * h - (y - 18) * l]
  }
  const H = (a, t) => point(a, clamp(t, 0, 1)), d = 1e-3
  H.normal = (a, t) => unit(cross(sub(H(a, Math.min(1, t + d)), H(a, Math.max(0, t - d))), sub(H(a + d, t), H(a - d, t))))
  const ps = [0, .08, .2, .34, .48, .62, .75, .88, 1]
  surf(k, (p, q) => H(q * 2 * PI, p), { m, ps, qs: n, id })
  // the edge, and the dark inside
  const lip = t => q => { const a = q * 2 * PI, p = H(a, 1), c = [0, p[1], z], o = unit(sub(p, c)); return t === 0 ? p : t === 1 ? [p[0] - o[0] * .2, p[1] - bead, p[2] - o[2] * .2] : t === 2 ? [p[0] - o[0] * bead * 1.8, p[1] + .1, p[2] - o[2] * bead * 1.8] : [p[0] - o[0] * 2.4, p[1] + 3.6, p[2] - o[2] * 2.4] }
  surf(k, (p, q) => { const i = Math.min(1, Math.floor(p * 2)), t = p * 2 - i; return lip(i)(q).map((x, j) => lerp(x, lip(i + 1)(q)[j], t)) }, { m, ps: 2, qs: n, id })
  surf(k, (p, q) => lip(2)(q).map((x, j) => lerp(x, lip(3)(q)[j], p)), { m: inside, ps: 1, qs: n })
  return H
}
/** A value that goes round the head: from the front over the side to the back, in as many even steps as are given. */
export const round = (...v) => { const P = [...v, ...v.slice(1, -1).reverse()], n = P.length; return a => { const t = ((a / 2 / PI) % 1 + 1) % 1 * n, i = Math.floor(t), f = t - i, g = j => P[(i + j + n) % n]; return .5 * (2 * g(0) + (g(1) - g(-1)) * f + (2 * g(-1) - 5 * g(0) + 4 * g(1) - g(2)) * f * f + (3 * g(0) - g(-1) - 3 * g(1) + g(2)) * f ** 3) } }
/** A line of the pen on a helmet H through [a, t] places. */
const onShell = (k, H, pts, w, { m = 'ink', d = .12, seg = 4, h = 0 } = {}) => { const N = (pts.length - 1) * seg, P = Array.from({ length: N + 1 }, (_, i) => { const [a, t] = pts.length > 2 ? smooth(pts, i / N) : pts[0].map((x, j) => lerp(x, pts[1][j], i / N)), n = H.normal(a, t); return [H(a, t).map((x, j) => x + n[j] * d), n] }); if (h) ribbon(k, P, w, h, { m }); else free(k, m, () => { const R = P.map(([p, n], i) => { const s = unit(cross(n, sub((P[i + 1] ?? P[i])[0], (P[i - 1] ?? P[i])[0]))); return [p.map((x, j) => x + s[j] * w / 2), p.map((x, j) => x - s[j] * w / 2), n] }); for (let i = 0; i < N; i++) k.quad(R[i][0], R[i][1], R[i + 1][1], R[i + 1][0], [R[i][2], R[i][2], R[i + 1][2], R[i + 1][2]]) }) }
/** A net over a helmet: cords that cross each other, tucked under the rim. n: how many run each way, w: how thick they are. */
export function net(k, H, { m = 'ink', n = 11, w = .34, twist = .9, from = .1 } = {}) { k.one(() => { for (let i = 0; i < n; i++) for (const s of [1, -1]) { const a = (i + (s > 0 ? 0 : .5)) / n * 2 * PI; onShell(k, H, [[a, from], [a + s * twist * .5, .45], [a + s * twist, .99]], w, { m, seg: 3 }) } }) }
/** A cloth cover: patches of another colour on it, [middle a, middle t, half width, half height, turn]. */
export function blots(k, H, list, m, { id } = {}) {
  free(k, m, () => { for (const [a, t, w, h, turn = 0, n = 6] of list) { const P = Array.from({ length: n }, (_, i) => { const q = (i + .5) / n * 2 * PI, r = i % 2 ? 1 : .72, x = Math.cos(q) * r, y = Math.sin(q) * r; return [a + (x * Math.cos(turn) - y * Math.sin(turn)) * w, t + (x * Math.sin(turn) + y * Math.cos(turn)) * h] }), at = ([a1, t1]) => { const n1 = H.normal(a1, clamp(t1, .02, .985)); return [H(a1, clamp(t1, .02, .985)).map((x, j) => x + n1[j] * .16), n1] }, C = at([a, t]), mid = (x, y) => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2]
    P.forEach((p, i) => { const q = P[(i + 1) % n], pm = mid(p, [a, t]), qm = mid(q, [a, t]), e = mid(p, q); for (const tri of [[p, e, pm], [e, q, qm], [pm, e, qm]]) { const [A, B, D] = tri.map(at), nn = cross(sub(B[0], A[0]), sub(D[0], A[0])); if (dot(nn, A[1]) > 0) k.tri(A[0], B[0], D[0], [A[1], B[1], D[1]]); else k.tri(A[0], D[0], B[0], [A[1], D[1], B[1]]) } const [A, B] = [at(pm), at(qm)], nn = cross(sub(B[0], A[0]), sub(C[0], A[0])); if (dot(nn, A[1]) > 0) k.tri(A[0], B[0], C[0], [A[1], B[1], C[1]]); else k.tri(A[0], C[0], B[0], [A[1], C[1], B[1]]) }) } }, id)
}
/** The same with free corners [angle, t] (t from 0, the crown, to 1, the rim): shards of splinter cloth, large leaves. Give the helmet and this the same id, and there is no line between them. */
export function shards(k, H, list, m, { id, d = .3 } = {}) {
  const S = Object.assign((u, v, e = 0) => { const n = H.normal(v, clamp(u, .02, .985)); return H(v, clamp(u, .02, .985)).map((x, i) => x + n[i] * e) }, { to: y => y, normal: (u, v) => H.normal(v, clamp(u, .02, .985)) }); for (const pts of list) patch(k, S, pts.map(([a, t]) => [t, a]), m, { d, id, size: 5 })
}
/** A chin strap from the rim down the cheeks: y, z where it starts at the side, w how wide. cup: a cup on the chin, as paratroopers have it. */
export function chinStrap(k, { m = 'frame', y = 13.5, z = -.5, w = 1.6, x = 8.4, cup = false, back = null } = {}) {
  const line = (a, b, c, d) => k.mirror(() => ribbon(k, Array.from({ length: 9 }, (_, i) => smooth([a, b, c, d], i / 8)).map(p => [p, unit([p[0], (p[1] - 10) * .25, p[2] * .5])]), w, .35, { m }))
  line([x, y, z], [7.75, 8.5, 1.6], [5.3, 3.2, 5.6], [0, 1.1, 8.0]); if (back !== null) line([x, y - 1, back], [7.6, 9, -3], [6.6, 6, 1.8], [6.0, 4.6, 3.8])
  if (cup) k.at(0, 3.0, 9.1, () => k.lathe([[2.9, -.6], [2.5, .4], [1.5, 1.0], [0, 1.2]], { axis: 'z', n: 10, m }), [.35, 0, 0], [1.15, .72, 1])
}
/** Every helmet takes dress(k, H): what is on it, drawn in the same centimetres: blots, a net, a badge. */
const helmet = fn => (k, o = {}) => { let H; cm(k, () => { H = fn(k, o); o.dress?.(k, H) }); return H }
/** A stiff peak in front of a cap, from the angle -a to a: long, how far it hangs. */
const peak = (k, H, { a = .95, t = .97, long = 6.5, drop = 2.6, m = 'main', th = .5 } = {}) => { const at = d => (p, q) => { const g = lerp(-a, a, q), b = H(g, t), w = Math.cos(g / a * PI / 2) ** .55; return [b[0] * (1 + .04 * p), b[1] - drop * p * (.55 + .45 * p) * w - d, b[2] + long * p * w] }; surf(k, at(0), { m, ps: 3, qs: 10 }); surf(k, at(th), { m: 'ink', ps: 1, qs: 10, turn: true }); surf(k, (p, q) => at(th * p)(1, q), { m, ps: 1, qs: 10 }) }
export const helmets = {
  /** US M1: a deep egg with a small raised visor. cords: the slot of a net over it, or false. strap: 'back' hooks the canvas strap up behind (as most did), 'chin' wears it, 'para' is the paratrooper's with a cup. */
  m1: helmet((k, { m = 'rubber', cords = false, strap = 'back', web = 'trim', leather = 'frame', id } = {}) => {
    const H = shell(k, { top: 30.2, e: 2.25, z: -.7, tilt: .05, m, id, size: a => [round(19.2, 18.8, 18.4, 18.2, 18)(a), round(12.3, 11.9, 11.3, 12, 12.6)(a)], rim: a => [round(17.6, 15.6, 12.9, 12.6, 13.9)(a), round(2.5, 1.1, .7, .9, 1.5)(a)] })
    if (cords) { net(k, H, { m: cords, w: .3 }); onShell(k, H, Array.from({ length: 9 }, (_, i) => [i / 8 * 2 * PI, .9]), .8, { m: web, seg: 3, d: .1, h: .3 }) }
    else onShell(k, H, [[-1.0, .9], [-.5, .87], [0, .86], [.5, .87], [1.0, .9]], 1.0, { m: leather, seg: 3, d: .05, h: .25 })
    if (strap === 'back') onShell(k, H, [[PI - 1.25, .97], [PI - .7, .84], [PI, .78], [PI + .7, .84], [PI + 1.25, .97]], 1.7, { m: web, seg: 4, d: .1, h: .35 })
    else if (strap) chinStrap(k, { m: web, cup: strap === 'para', back: strap === 'para' ? -6.5 : null })
    return H
  }),
  /** German steel helmet M35 to M42: the visor steps down to a skirt over the ears that flares out to the neck. raw: the open edge of the M42. cords: a net or chicken wire. strap: worn. */
  stahlhelm: helmet((k, { m = 'rubber', cords = false, strap = true, leather = 'metal', cloth: c = null, raw = true, id } = {}) => {
    const g = c ? .35 : 0, H = shell(k, { top: 29.9 + g, e: 2.3, z: -.6, tilt: .02, m: c ?? m, id, bead: raw ? .3 : .55, size: a => [round(20.4, 20, 19, 18.4, 18.2)(a), round(11.7, 11.2, 10.5, 11, 11.8)(a) + g], rim: a => [round(17.7, 17.2, 15.4, 12.4, 11.3, 10.9, 11.2)(a), round(3.0, 1.9, 1.3, 1.5, 2.3, 3.2, 3.7)(a)] })
    if (!c) k.mirror(() => { const p = H(1.25, .66), n = H.normal(1.25, .66); set(k, p, unit(cross([0, 1, 0], n)), unit(cross(n, unit(cross([0, 1, 0], n)))), n, () => k.lathe([[.75, 0], [.7, .4], [0, .5]], { axis: 'z', n: 7, m })) })
    if (cords) net(k, H, { m: cords === true ? 'ink' : cords, n: 9, w: .3, twist: 1.0 })
    if (strap) chinStrap(k, { m: leather, y: 12.5 })
    return H
  }),
  /** Soviet SSh-40: a plain round dome with a short sloping peak, and six rivets low around it. star: the slot of a star in front, if it has one. */
  ssh40: helmet((k, { m = 'rubber', strap = true, web = 'trim', star: st = null, id } = {}) => {
    const H = shell(k, { top: 30.4, e: 2.1, z: -.6, tilt: .04, m, id, size: a => [round(19.6, 19, 18.4, 18, 17.8)(a), round(11.9, 11.6, 10.9, 11.5, 12.1)(a)], rim: a => [round(17.5, 16.4, 13.6, 12.6, 13.6)(a), round(2.9, 1.6, 1.0, 1.1, 1.7)(a)] })
    for (const a of [.7, 1.57, 2.5]) k.mirror(() => { const n = H.normal(a, .8); set(k, H(a, .8), unit(cross([0, 1, 0], n)), unit(cross(n, unit(cross([0, 1, 0], n)))), n, () => k.lathe([[.6, 0], [.5, .35], [0, .45]], { axis: 'z', n: 6, m })) })
    if (st) { const n = H.normal(0, .5); set(k, H(0, .5), [1, 0, 0], unit(cross(n, [1, 0, 0])), n, () => k.at(0, 0, 0, () => k.plate(Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, r = i % 2 ? .95 : 2.3; return [Math.sin(a) * r, -Math.cos(a) * r] }), .3, { m: st, b: 0 }), [PI / 2, 0, 0])) }
    if (strap) chinStrap(k, { m: web, y: 13.8 })
    return H
  }),
  /** British Mk II: a flat dish with a wide brim. cords: the slot of its net, scrim: the slot of the rags in it. */
  mk2: helmet((k, { m = 'rubber', cords = false, scrim = null, strap = true, web = 'trim', id } = {}) => {
    const H = shell(k, { top: 29.4, e: 2.15, z: -.4, tilt: .1, bend: 1.15, m, id, bead: .4, size: a => [round(19.4, 19, 18.6)(a), round(11.4, 10.9, 11.6)(a)], rim: a => [round(17.2, 16.7, 16.2)(a), round(4.7, 4.5, 4.7)(a)] })
    if (cords) net(k, H, { m: cords, n: 12, w: .28, twist: .8 })
    if (scrim) blots(k, H, [[.35, .55, .26, .08, .5], [-.7, .7, .3, .09, -.4], [1.4, .5, .3, .1, .3], [-1.7, .55, .3, .1, -.3], [2.3, .74, .3, .09, .2], [-2.7, .5, .35, .1, .4], [3.1, .8, .28, .08, -.3], [-.2, .28, .7, .08, .2]], scrim)
    if (strap) chinStrap(k, { m: web, y: 15.5, x: 8.8 })
    return H
  }),
  /** British Mk III of 1944, the turtle: deep, with a small rim all around that drops to the neck. */
  mk3: helmet((k, { m = 'rubber', cords = false, scrim = null, strap = true, web = 'trim', id } = {}) => {
    const H = shell(k, { top: 30, e: 2.5, z: -.8, tilt: .04, m, id, bead: .4, size: a => [round(19.4, 18.8, 18.4)(a), round(12.1, 11.5, 12.9)(a)], rim: a => [round(17.4, 15.4, 13.4, 12.6, 12.6)(a), round(1.8, 1.5, 1.3, 1.6, 2.0)(a)] })
    if (cords) net(k, H, { m: cords, n: 12, w: .28 }); if (scrim) blots(k, H, [[.4, .5, .28, .08, .5], [-.8, .68, .3, .09, -.4], [1.5, .5, .3, .1, .3], [-1.8, .6, .3, .1, -.3], [2.4, .74, .3, .09, .2], [3.1, .5, .35, .1, .4]], scrim)
    if (strap) chinStrap(k, { m: web, y: 13.5 })
    return H
  }),
  /** Paratroopers: a rimless bowl. 'de' the German M38, 'uk' the British one with its leather band and a cup on the chin. */
  para: helmet((k, { m = 'rubber', of = 'de', cords = false, leather = 'metal', id } = {}) => {
    const de = of === 'de', H = shell(k, { top: 30, e: 2.3, z: -.6, tilt: .04, m, id, bead: de ? .4 : .2, size: a => [round(19.4, 18.8, 18.4)(a), round(11.9, 11.1, 12)(a)], rim: a => [round(17.8, 16.6, 13.2, 12.4, 12.8)(a), round(.9, .5, .5, .5, .8)(a)] })
    if (cords) net(k, H, { m: cords, n: 11, w: .28 }); if (!de) onShell(k, H, Array.from({ length: 9 }, (_, i) => [i / 8 * 2 * PI, .93]), 1.8, { m: leather, seg: 3, d: .05, h: .3 })
    chinStrap(k, { m: leather, cup: !de, back: -7 }); return H
  }),
  /** A cap with a soft crown and a peak: the German M43 field cap ('m43', a buttoned flap around it), its cousin of the mountain troops, or a US herringbone cap ('us'). */
  fieldCap: helmet((k, { m = 'main', of = 'm43', stud = 'frame', id } = {}) => {
    const H = shell(k, { top: 26.8, e: 3.0, z: -.8, tilt: .06, bend: 1, m, id, bead: .2, size: a => [round(22, 21.4, 21.4)(a), round(9.9, 8.7, 10.8)(a)], rim: a => [round(16.8, 15.8, 14.8)(a), round(.5, .4, .4)(a)] }); peak(k, H, { m })
    if (of === 'm43') { const F = (p, q) => { const a = q * 2 * PI, t = lerp(.94, .68 + .14 * bell(Math.min(q, 1 - q) / .07), p), n = H.normal(a, t); return H(a, t).map((x, i) => x + n[i] * .55) }; surf(k, F, { m, ps: 1, qs: 24, turn: true }); k.mirror(() => {}); for (const y of [18.4, 20]) k.at(0, y, 10.6, () => k.lathe([[.6, 0], [.6, .4], [0, .5]], { axis: 'z', n: 7, m: stud })) }
    return H
  }),
  /** A cap that folds flat, like a little boat. 'pilotka' is the Soviet one with its star (star: a slot), 'us' the garrison cap, 'de' the field cap of 1938. side: how far it sits over to the right. */
  sideCap: helmet((k, { m = 'main', of = 'pilotka', star: st = 'trim', side: over = .22, id } = {}) => {
    k.at(-.6, 17.4, -1, () => {
      const F = (d, h, lift) => (p, q) => { const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), w = lerp(8.6 + d, .9 + d * .6, p ** 1.5), l = lerp(10.9 + d, 9.4 + d, p); return [s * w, p * (h + 1.6 * Math.abs(c) ** 3 * lift) - 1.4 * (1 - p) * (1 - c) * .5, c * l] }
      surf(k, F(0, 8.6, 1), { m, ps: 5, qs: 22, id, turn: true }); surf(k, F(.5, of === 'us' ? 6.2 : 5.2, .6), { m, ps: 3, qs: 22, turn: true }); surf(k, (p, q) => { const a = F(.5, of === 'us' ? 6.2 : 5.2, .6)(1, q), b = F(0, 8.6, 1)(.55, q); return a.map((x, i) => lerp(x, b[i], p)) }, { m, ps: 1, qs: 22, turn: true })
      if (st && of === 'pilotka') k.at(0, 3.4, 11.4, () => k.at(0, 0, 0, () => k.plate(Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, r = i % 2 ? .7 : 1.7; return [Math.sin(a) * r, -Math.cos(a) * r] }), .4, { m: st, b: 0 }), [PI / 2 - .12, 0, 0]))
    }, [-.1, 0, over])
  }),
  /** The peaked cap of an officer: a wide top that rises in front, a band and a shiny peak. band, visor: their slots. up: how high its front stands. */
  peaked: helmet((k, { m = 'main', band = 'panel', visor = 'metal', badge = 'trim', up = 3, id } = {}) => {
    const B = shell(k, { top: 20.8, e: 4, z: -.8, tilt: .06, bend: 1, m: band, id, bead: .2, size: a => [20.6, round(10.2, 9, 10.9)(a)], rim: a => [round(18.2, 16.8, 15.2)(a), .1] }); peak(k, B, { m: visor, long: 5.2, drop: 2.7 })
    k.at(0, 20.8, -.8, () => { const R = round(14.6, 13.6, 13.4), h = round(3 + up, 3.4, 2.6), F = (p, q) => { const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), t = p < .5 ? p * 2 : 1 - (p - .5) * 2, r = p < .5 ? lerp(round(10, 9, 10.8)(a), R(a), t ** .8) : R(a) * t, y = p < .5 ? h(a) * t : lerp(h(a), 3.4, 1 - t) + .9 * (1 - t) * t * 3; return [s * r, y, c * r] }; surf(k, F, { m, ps: [0, .2, .38, .47, .53, .6, .75, 1], qs: 24, turn: true }) }, [-.08, 0, 0])
    if (badge) k.at(0, 19.2, 10, () => k.box(2.2, 1.8, .6, { m: badge, b: .3 }))
    return B
  }),
  /** A beret pulled down to the right, with a badge over the left eye. */
  beret: helmet((k, { m = 'rubber', band = 'metal', badge = 'trim', id } = {}) => {
    k.at(0, 17.4, -.8, () => { const F = (p, q) => { const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), right = Math.max(0, -s), base = round(10.2, 8.9, 10.7)(a), out = base + 2.2 + right * 3.6, t = p < .4 ? p / .4 : 1 - (p - .4) / .6, r = p < .4 ? lerp(base, out, Math.sin(t * PI / 2)) : out * Math.sin(t * PI / 2) ** .9, y = p < .4 ? 3.2 * t * (1 - right * .9) - right * 2.6 * t : lerp(3.2 * (1 - right * .9) - right * 2.6, 8.4 + s * 1.4, Math.cos(t * PI / 2)); return [s * r, y + c * .6, c * r] }; surf(k, F, { m, ps: [0, .16, .3, .4, .5, .65, .82, 1], qs: 24, id, turn: true }) })
    k.at(0, 0, 0, () => { const B = shell(k, { top: 18.4, e: 4, z: -.8, tilt: .02, bend: 1, m: band, bead: .2, size: a => [18.2, round(10.2, 8.9, 10.8)(a)], rim: a => [round(16.8, 16.2, 15.6)(a), .1] }); return B })
    if (badge) k.at(3.4, 20, 9.7, () => k.box(2.2, 2.4, .6, { m: badge, b: .4 }), [-.1, .35, 0])
  }),
  /** A Soviet winter hat with its flaps tied up. fur: its slot. */
  ushanka: helmet((k, { m = 'main', fur = 'rubber', star: st = 'trim' } = {}) => {
    shell(k, { top: 28.6, e: 3.2, z: -.6, bend: 1, m, bead: .2, size: a => [22, round(10.6, 9.4, 11.2)(a)], rim: a => [round(17.4, 15.6, 14.4)(a), .2] })
    const R = (p, q) => { const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), t = p * PI * 1.1, r = round(10.8, 9.6, 11.4)(a) + 2.6 * Math.max(0, Math.sin(t)) ** .7; return [s * r, lerp(round(16.6, 14.4, 13.4)(a), round(24, 24.4, 23)(a), p), -.6 + c * r] }; surf(k, R, { m: fur, ps: 5, qs: 24, turn: true })
    if (st) k.at(0, 20.6, 13.1, () => k.at(0, 0, 0, () => k.plate(Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, r = i % 2 ? .8 : 2; return [Math.sin(a) * r, -Math.cos(a) * r] }), .4, { m: st, b: 0 }), [PI / 2, 0, 0]))
  }),
  /** A knitted cap, rolled up at its edge. */
  knit: helmet((k, { m = 'main' } = {}) => { const H = shell(k, { top: 27.6, e: 2.3, z: -.7, bend: 1, m, bead: .2, size: a => [21, round(9.9, 8.7, 10.7)(a)], rim: a => [round(17.2, 15.6, 14.6)(a), .2] }); onShell(k, H, Array.from({ length: 9 }, (_, i) => [i / 8 * 2 * PI, .86]), 4, { m, seg: 3, d: .1, h: .9 }); return H }),
}

// ================================================================ his uniform
const ID = { arm: [61, 62], leg: [63, 63], trunk: 65, skirt: 65, seat: 63 }
/**
 * A boot or a shoe below the ankle, in centimetres: one of 30 cm, drawn after a real foot. cap: a seam over the toes, laces: how it is closed in front, shaft: how high it goes over the ankle (a shoe: 0). heel: a seam at the back.
 */
export function boot(k, { m = 'frame', sole = 'ink', cap = true, laces = true, shaft = 7, lace = 'ink' } = {}) {
  cm(k, () => {
    const B = bootShape(shaft || 1.5), top = (x, z) => { let best = -99, n = [0, 1, 0]; for (const [a, b, c] of B.F) { const A = B.V[a], P = B.V[b], C = B.V[c], d = (P[2] - C[2]) * (A[0] - C[0]) + (C[0] - P[0]) * (A[2] - C[2]); if (Math.abs(d) < 1e-9) continue; const p = ((P[2] - C[2]) * (x - C[0]) + (C[0] - P[0]) * (z - C[2])) / d, q = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / d, r = 1 - p - q; if (p > -.01 && q > -.01 && r > -.01) { const y = p * A[1] + q * P[1] + r * C[1]; if (y > best) { best = y; n = unit([0, 1, 2].map(i => p * B.N[a][i] + q * B.N[b][i] + r * B.N[c][i])) } } } return { p: [x, best, z], n } }
    mesh(k, B, { m, keep: (a, b, c) => Math.min(a[1], b[1], c[1]) > -9.75 || Math.max(a[1], b[1], c[1]) > -9 })
    const line = (pts, w, slot, d) => { const P = pts.map(([x, z]) => top(x, z)).filter(q => q.p[1] > -50); if (P.length > 1) ribbon(k, P.map(({ p, n }) => [p.map((x, i) => x + n[i] * d), n]), w, .12, { m: slot }) }
    if (cap) line([[-4.9, 13.2], [-3.4, 14.9], [-1.4, 15.8], [.8, 15.8], [3, 15], [5, 13.2]], .5, 'ink', .02)
    if (laces) { for (let i = 0; i < 4; i++) { const z = 11 - i * 2.1, x = .1 + z * .02; line([[x - 2.1, z - .3], [x, z], [x + 2.1, z - .3]], .55, lace, .12) } for (let i = 0; i < 3 && shaft > 3 + i * 1.8; i++) k.at(0, 1.4 + i * 1.9, 5.55 - i * .12, () => k.box(3.6, .55, .5, { m: lace, b: 0 }), [-.25, 0, 0]) }
    const S = SOLE.map(([x, z]) => [x - .6 * clamp(z / 10, 0, 1), z]), heel = S.filter(p => p[1] < 1.5)
    k.at(0, -10.6, 0, () => { k.loft([{ y: 0, p: scaled(S, .97) }, { y: 1.25, p: S }], { m: sole }); k.loft([{ y: 0, p: heel }, { y: 2.3, p: heel }], { m: sole }) })
  })
}
const THIGH = (a, f = 0) => [[-.5, 0, .38 + f, .4 + f, .44 + f, 2], [-.2, 0, .53 + f, .52 + f, .6 + f, 2.1], [.3, 0, .545 + f, .54 + f, .61 + f, 2.2], [.95, .02, .495 + f, .52 + f, .53 + f, 2.2], [1.7, .03, .43 + f, .46 + f, .44 + f, 2.1], [a, .04, .395 + f, .435 + f, .385 + f, 2], [a + .26, .05, .33 + f, .33 + f, .33 + f, 2]]
/** The folds of a trouser leg: pulled from the crotch and the hip, pressed together at the back of the knee. */
const THIGHFOLDS = a => [[-.42, -1.2, 1.0, .5, .055, .12], [-.8, -1.0, .9, .45, .05, .12, .8], [-1.2, -.9, .8, .4, .035, .12, 0], [-a + .5, PI, 1.2, .16, .05, .11, .7], [-a + .2, PI - .1, 1.3, -.06, .075, .12], [-a - .06, PI + .1, 1.3, -.2, .06, .11, 0], [-a + .16, .1, 1.2, .12, .04, .12, .7], [-1.35, 1.5, .8, -.45, .035, .12, .7], [-.5, PI + .3, 1.0, .3, .05, .13, .8]]
/**
 * Trousers down to the knee and below, tucked in at the height `to` (from the knee, down): they bulge over what holds them. m: their cloth, fat: how wide they are, map: the British pocket on the left thigh, wear(k, b, s): what is below them.
 * boots: the options of boot(). s is 1 on the left leg, -1 on the right one.
 */
export function trousers({ m = 'panel', fat = 0, to = .9, puff = .06, map = false, side = false, wear, boots = {}, crease = true } = {}) {
  return {
    seat: k => cloth(k, [[.05, 0, .93, .64, .58, 2.3], [.5, 0, 1.04, .68, .72, 2.3], [.85, 0, 1.07, .66, .76, 2.3], [1.15, 0, .98, .6, .7, 2.2], [1.4, 0, .62, .44, .5, 2], [1.52, 0, .2, .2, .2, 2]], { m, n: 16, seg: 1, id: ID.seat }),
    thigh(k, a, s) {
      const S = cloth(k, THIGH(a, fat), { m, n: 20, seg: 2.6, id: ID.leg[s > 0 ? 0 : 1], folds: THIGHFOLDS(a) })
      if (side) pen(k, S, [[.1, PI / 2], [-1.1, PI / 2], [-a, PI / 2]], .03, { even: true })
      if (map && s > 0) pocket(k, S, [-.38, -1.55], [-.35, 1.0], { m, flap: .3, point: .12, h: .05 })
      return S
    },
    shin(k, b, s) {
      const S = cloth(k, [[-.26, .04, .33 + fat, .37 + fat, .31 + fat, 2], [0, .05, .395 + fat, .44 + fat, .38 + fat, 2], [Math.min(.35, to * .45), .03, .39 + fat, .41 + fat, .42 + fat, 2], [to * .8, .0, .4 + fat + puff, .41 + fat + puff, .44 + fat + puff, 2], [to, 0, .37 + fat + puff, .39 + fat + puff, .42 + fat + puff, 2], [to + .1, 0, .31, .33, .35, 2]], { m, n: 20, seg: 3, id: ID.leg[s > 0 ? 0 : 1], folds: [[-.12, PI, 1.3, .12, .06, .1, .7], [-.05, .3, 1.0, .15, .035, .1, .7], [-to * .5, 1.3, 1.1, .28, .055, .11], [-to * .74, -.8, 1.2, -.2, .06, .1], [-to * .62, PI, 1.0, .12, .05, .1, .8], [-to * .86, .6, 1.2, .1, .045, .08, 0]] })
      wear?.(k, b, s, S)
    },
    boot: k => { boot(k, wear ? { shaft: wear.foot ? -1.2 : 0, ...boots } : boots); wear?.foot?.(k) },
  }
}
const SPAT = 66
/** The foot of a gaiter: it lies over the shoe and turns with it. to: how far it reaches over the instep, from and low: where it starts and ends below the ankle, lace: a strap under the shoe. */
const spat = (m, to, [from, low], lace, fn) => Object.assign(fn, { foot: k => {
  cloth(k, [[-.26, 0, .25, .3, .26, 2], [-.13, 0, .305, .355, .365, 2], [from, .01, .32, lerp(.36, to, .52), .43, 2], [lerp(from, low, .5), .02, .34, lerp(.36, to, .84), .455, 2.1], [low, .02, .355, to, .46, 2.2], [low + .015, .02, .33, to - .03, .43, 2.2]], { m, n: 16, id: SPAT })
  if (lace) cm(k, () => k.mirror(() => k.at(6.0, -8.6, 4.4, () => k.box(.5, 4.0, 2.0, { m: lace, b: .1 }))))
} })
/** What goes around the leg between the trousers and the shoe. */
export const wraps = {
  /** US canvas leggings: high, laced down the outer side, with a strap under the shoe. y: their upper end, from the knee. */
  leggings: ({ m = 'trim', y = .84, lace = 'ink' } = {}) => spat(m, .84, [.05, .54], lace, (k, b) => {
    const S = cloth(k, [[y - .06, 0, .37, .39, .42, 2], [y, 0, .4, .42, .45, 2], [y + .35, 0, .39, .4, .46, 2], [b - .8, .01, .34, .35, .38, 2], [b - .3, .02, .3, .34, .34, 2], [b - .06, .02, .3, .37, .34, 2], [b + .05, .02, .27, .33, .3, 2]], { m, n: 14, id: SPAT, folds: [[-b + .35, .3, 1.0, .1, .025, .07, .7], [-b + .62, -.8, .9, -.12, .025, .07, .7]] })
    pen(k, S, [[-y - .02, 1.75], [-1.4, 1.75], [-b - .05, 1.7]], .035, { even: true, m: lace }); k.one(() => { for (let i = 0; i < 7; i++) pen(k, S, [[-y - .1 - i * .2, 1.52], [-y - .16 - i * .2, 1.86]], .035, { even: true, m: lace, seg: 1 }) })
    strap(k, S, [[-y - .05, 0], [-y - .05, PI], [-y - .05, 2 * PI]], 1.6, { m, h: .35, d: .02, seg: 5 })
  }),
  /** Short canvas gaiters with two straps on the outer side: the British anklet (straps in the same web) and the German one (leather straps: strap 'metal'). y: their upper end. Trousers: to: y. */
  anklets: ({ m = 'trim', strap: st = m, y = 1.5 } = {}) => spat(m, .56, [.02, .3], null, (k, b) => {
    const S = cloth(k, [[y - .05, 0, .33, .35, .36, 2], [y, 0, .37, .38, .4, 2], [y + .25, .01, .355, .37, .38, 2], [b - .2, .03, .32, .36, .35, 2], [b - .04, .03, .31, .37, .34, 2], [b + .05, .02, .27, .33, .3, 2]], { m, n: 14, id: SPAT, folds: [[-b + .3, .2, 1.0, .1, .02, .07, .7]] })
    for (const d of [.16, b - y - .12]) { strap(k, S, [[-y - d, .5], [-y - d, 1.6], [-y - d, 2.7]], 2.2, { m: st, h: .4, d: .05, seg: 3 }); lay(k, S, -y - d, 1.35, () => boxed(k, 0, 1.4, -.2, 2.4, 2.8, .7, 'metal', .2), { d: .03 }) }
  }),
  /** High black boots, the trousers tucked in: German marching boots and the Soviet sapogi. y: their upper end, m: leather. wide: how loose the top is. seam: a line down the back. */
  jackboots: ({ m = 'metal', y = .62, wide = 0, seam = true } = {}) => (k, b) => {
    const S = cloth(k, [[y + .1, 0, .38 + wide, .4 + wide, .44 + wide, 2], [y, 0, .43 + wide, .45 + wide, .5 + wide, 2], [y + .06, 0, .44 + wide, .46 + wide, .51 + wide, 2], [y + .5, -.01, .42 + wide * .8, .43 + wide * .8, .48 + wide * .8, 2], [b - .6, 0, .34, .36, .37, 2], [b - .22, .03, .3, .33, .32, 2], [b + .06, .05, .3, .38, .33, 2]], { m, n: 12, folds: [[-b + .32, 0, 1.3, .06, .03, .07], [-b + .5, .5, 1.1, -.1, .025, .07, .8], [-b + .3, PI, 1.0, .1, .025, .07, .8]] })
    if (seam) pen(k, S, [[-y - .05, PI / 2], [-b + .2, PI / 2]], .028, { even: true })
  },
  /** Cloth bands wound around the shin: puttees. */
  puttees: ({ m = 'trim', y = .7 } = {}) => (k, b) => { const S = cloth(k, [[y - .05, 0, .36, .38, .42, 2], [y, 0, .41, .43, .47, 2], [y + .5, 0, .39, .4, .45, 2], [b - .3, .02, .31, .34, .33, 2], [b + .12, .05, .33, .44, .35, 2]], { m, n: 14 }); for (let i = 0; i < 7; i++) pen(k, S, Array.from({ length: 7 }, (_, j) => [-y - .12 - i * .2 - j * .033, j / 6 * 2 * PI]), .03, { even: true, seg: 2 }) },
}
/** Sleeves. The elbow is at v = 0 and its bend at v = PI: there the cloth is pressed together, and from the shoulder it is pulled down to the elbow. bent: how far the arm is bent, from 0 to 1. */
const sleeve = ({ m = 'main', fat = 0, cuff } = {}) => ({
  upper(k, a, s, bent = .6) { const h = .03 + .06 * bent; return cloth(k, [[-.29, 0, .14, .15, .15], [-.2, 0, .265 + fat, .28 + fat, .28 + fat], [0, 0, .355 + fat, .385 + fat, .385 + fat], [.45, 0, .365 + fat, .4 + fat, .385 + fat], [1.1, 0, .345 + fat, .365 + fat, .36 + fat], [a, .03, .335 + fat, .355 + fat, .345 + fat], [a + .16, .05, .27 + fat, .27 + fat, .27 + fat]], { m, n: 20, seg: 2.6, id: ID.arm[s > 0 ? 0 : 1], folds: [[-.26, 1.9, 1.0, .5, .045, .1, .8], [-.62, 1.2, 1.1, -.5, .05, .11], [-1.0, .9, 1.0, -.5, .035, .11, 0], [-a + .78, PI - .35, 1.7, .34, h * .75, .1, .8], [-a + .46, PI - .15, 2.1, .2, h, .1], [-a + .14, PI, 2.3, .06, h * 1.1, .1], [-a + .3, .5, .9, -.3, .04, .1, .7]] }) },
  fore(k, b, s, bent = .6) {
    const h = .03 + .06 * bent, S = cloth(k, [[-.3, .03, .19, .19, .19], [-.18, .04, .3 + fat, .32 + fat, .29 + fat], [.06, .03, .335 + fat, .365 + fat, .335 + fat], [.5, 0, .32 + fat, .335 + fat, .33 + fat], [1.0, 0, .28 + fat, .28 + fat, .28 + fat], [b - .02, 0, .25 + fat, .25 + fat, .25 + fat], [b + .06, 0, .215 + fat, .215 + fat, .215 + fat]], { m, n: 20, seg: 2.6, id: ID.arm[s > 0 ? 0 : 1], folds: [[-.14, PI, 2.3, -.06, h * 1.1, .09], [-.42, PI + .15, 2.0, -.2, h * .9, .1], [-.74, PI + .4, 1.6, -.32, h * .65, .1, .8], [-b + .66, .8, 1.5, .2, .045, .09, .7], [-b + .5, -1.6, 1.2, -.15, .04, .08, .7]] })
    if (cuff) cuff(k, S, b, s); else pen(k, S, [[-b + .3, 0], [-b + .3, PI], [-b + .3, 2 * PI]], .025, { even: true, seg: 6 }); return S
  },
})
/** A collar that lies down over the neck of a coat, open at the throat. gap: half the angle that stays open, drop: how far its points hang down, wide. */
export function collar(k, { m = 'main', gap = .42, drop = .2, high = 2.66, out = .15, id, h = .04 } = {}) {
  const at = (p, q, d = 0) => { const a = lerp(gap, 2 * PI - gap, q), s = Math.sin(a), c = Math.cos(a), e = Math.exp(-(((Math.min(q, 1 - q)) / .12) ** 2)), r = lerp(.4, .46 + out + .05 * e, p) + d, y = high - .06 * e - p * (.3 + drop * e) + (p < .2 ? 0 : 0) + .05 * Math.sin(p * PI); return [s * r * 1.02, y, .06 + c * r * .94 + e * p * .08] }
  surf(k, (p, q) => at(p, q, h), { m, ps: 3, qs: 16, id, turn: true }); surf(k, (p, q) => at(p, q, 0), { m, ps: 1, qs: 16, id })
  // its lower edge and its two ends
  surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: 16, id, turn: true }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 3, qs: 1, id, turn: q === 0 })
}
/** What shows in an open collar: a shirt, or the skin. */
const throat = (k, S, { m = 'panel', to = 1.75, w = .3, skin: s = null } = {}) => { cover(k, S, { u: [S.to(2.5), S.to(to)], v: [q => -w * (1 - q) - .02, q => w * (1 - q) + .02], h: .03, m, b: 0, na: 3, nb: 2, sink: .02, worn: false }); if (s) cover(k, S, { u: [S.to(2.6), S.to(to + .35)], v: [q => -w * .6 * (1 - q) - .02, q => w * .6 * (1 - q) + .02], h: .05, m: s, b: 0, na: 2, nb: 2, sink: .02, worn: false }) }
const HEMFOLDS = l => [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-l * .5, .75, .7, .3, .03, .1], [-l * .55, -.85, .7, -.3, .03, .1], [-l * .5, 2.6, .8, .2, .045, .12], [-l * .56, -2.4, .8, -.2, .045, .12]]
const TRUNKFOLDS = [[1.5, 1.25, .9, .6, .055, .12], [1.5, -1.25, .9, -.6, .055, .12], [1.1, 1.1, .8, .5, .04, .11, 0], [1.1, -1.1, .8, -.5, .04, .11, 0], [.62, 1.35, 1.0, -.35, .055, .12], [.56, -1.35, 1.0, .35, .055, .12], [.26, .8, .9, -.12, .055, .11, .7], [.24, -.9, .9, .12, .055, .11, .7], [.26, 2.4, 1.0, -.25, .06, .12], [.3, -2.4, 1.0, .25, .06, .12], [1.25, 2.2, .8, .5, .045, .11, .8], [1.25, -2.2, .8, -.5, .045, .11, .8]]
/** The jackets. Each gives torso, pelvis, upper and fore; o changes its surface (m), how thick it is (fat) and more. */
export const coats = {
  /** US field jacket of 1941: light cotton to the hips, buttons on a fly, slanted pockets, straps on the shoulders, a wool shirt in its open collar. */
  fieldJacket: ({ m = 'main', shirt = 'panel', stud = 'frame', fat = .03 } = {}) => ({
    ...sleeve({ m, fat: .01, cuff(k, S, b) { pen(k, S, [[-b + .4, 0], [-b + .4, PI], [-b + .4, 2 * PI]], .025, { even: true, seg: 6 }); button(k, S, -b + .3, 1.3, { m: stud, r: .8 }) } }),
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: ID.trunk, folds: TRUNKFOLDS })
      throat(k, S, { m: shirt, skin: 'accent', to: 1.8 }); collar(k, { m, gap: .36, drop: .22 })
      cover(k, S, { u: [S.to(1.86), S.to(0)], v: [-.1, .1], h: .035, m, b: .015, na: 5, nb: 1, sink: .02, worn: false }); for (const y of [1.7, 1.3, .9, .5]) button(k, S, y, 0, { m: stud, d: .03 })
      k.mirror(() => { strap(k, S, [[2.3, 1.5], [2.12, 1.52], [1.98, 1.54]], 4.6, { m, h: .5 }); button(k, S, 2.28, 1.45, { m: stud, r: .8, d: .04 }); strap(k, S, [[.78, .62], [.52, .8], [.24, .92]], 4.4, { m, h: .5 }); button(k, S, .5, .82, { m: stud, r: .8, d: .04 }) })
      // the yoke across the back, and the pleats beside it
      pen(k, S, [[1.75, 2.0], [1.72, PI], [1.75, 2 * PI - 2.0]], .028, { even: true, seg: 6 }); k.mirror(() => pen(k, S, [[1.7, 2.45], [.9, 2.5], [.1, 2.5]], .028, { even: true }))
      return S
    },
    pelvis(k) { const S = cloth(k, skirt(.88, .02, fat), { m, n: 26, seg: 2, id: ID.skirt, folds: HEMFOLDS(.88) }); pen(k, S, [[-.1, .1], [-.5, .1], [-.87, .1]], .028, { even: true }); return S },
  }),
  /**
   * German field blouse: five buttons, four pockets with flaps, a collar that lies flat, straps on the shoulders. collar: its slot (dark green early, grey later), piping: the edge of the straps, tabs: the plain bars on the collar, null for none.
   * pleat: the pockets of the early war have a fold down the middle and pointed flaps. open: the collar worn open over a shirt. long: how far it hangs below the belt. pockets: how many (2 for the short blouse of 1944: long .3).
   */
  feldbluse: ({ m = 'main', collar: cm2 = m, piping = 'trim', tabs = 'trim', stud = 'metal', pleat = false, open = false, long = 1.32, pockets = 4, fat = .03 } = {}) => ({
    ...sleeve({ m, fat: .01 }),
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: ID.trunk, folds: TRUNKFOLDS })
      if (open) throat(k, S, { m: 'rubber', skin: 'accent', to: 1.95 }); collar(k, { m: cm2, gap: open ? .34 : .16, drop: .16, high: 2.68, out: .13 })
      pen(k, S, [[2.3, .1], [1.2, .1], [0, .1]], .028, { even: true }); for (const y of [2.12, 1.66, 1.2, .74, .32].slice(open ? 1 : 0)) button(k, S, y, 0, { m: stud, r: 1.05 })
      k.mirror(() => { pocket(k, S, [1.66, .82], [.26, .98], { m, pleat, point: pleat ? .16 : .02, stud }); shoulderBoard(k, S, { m: cm2, edge: piping, stud }); if (tabs) collarTab(k, { m: tabs, gap: open ? .5 : .32 }) })
      pen(k, S, [[2.2, PI], [1.1, PI], [0, PI]], .026, { even: true }); return S
    },
    pelvis(k) { const S = cloth(k, skirt(long, .04, fat), { m, n: 26, seg: 2, id: ID.skirt, folds: HEMFOLDS(long) }); pen(k, S, [[-.1, .09], [-long * .6, .09], [-long + .02, .09]], .03, { even: true }); if (pockets > 2) k.mirror(() => pocket(k, S, [-.34, -long + .12], [.3, 1.2], { m, pleat, point: pleat ? .14 : .02, stud })); return S },
  }),
  /** Soviet tunic of 1943: pulled over the head, a standing collar with two buttons, three more below it, boards on the shoulders with a coloured edge, long below the belt. pockets: on the breast (officers and late ones). */
  gymnasterka: ({ m = 'main', board = m, edge = 'trim', stud = 'frame', pockets = false, stand = true, long = 1.62, fat = .05 } = {}) => ({
    ...sleeve({ m, fat: .02, cuff(k, S, b) { pen(k, S, [[-b + .36, 0], [-b + .36, PI], [-b + .36, 2 * PI]], .028, { even: true, seg: 6 }); button(k, S, -b + .27, 2.4, { m: stud, r: .7 }) } }),
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: ID.trunk, folds: [...TRUNKFOLDS, [.2, .5, .5, .1, .035, .09], [.22, -.6, .5, -.1, .035, .09]] })
      if (stand) { surf(k, (p, q) => { const a = q * 2 * PI, y = lerp(2.32, 2.62, p) + .03 * Math.cos(a) * p; return [Math.sin(a) * .45, y, .05 + Math.cos(a) * .42] }, { m, ps: 2, qs: 18, turn: true }); surf(k, (p, q) => { const a = q * 2 * PI; return [Math.sin(a) * lerp(.45, .38, p), 2.62 + .03 * Math.cos(a), .05 + Math.cos(a) * lerp(.42, .35, p)] }, { m, ps: 1, qs: 18, turn: true }); for (const y of [2.4, 2.55]) k.at(.0, y, .48, () => cm(k, () => k.lathe([[.7, 0], [.7, .4], [0, .5]], { axis: 'z', n: 7, m: stud }))) } else collar(k, { m, gap: .2, drop: .14, high: 2.66, out: .12 })
      cover(k, S, { u: [S.to(2.3), S.to(1.05)], v: [-.13, .13], h: .035, m, b: .015, na: 3, nb: 1, sink: .02, worn: false }); for (const y of [2.05, 1.65, 1.25]) button(k, S, y, 0, { m: stud, r: .8, d: .03 })
      k.mirror(() => { if (pockets) pocket(k, S, [1.6, .85], [.3, .95], { m, stud }); shoulderBoard(k, S, { m: board, edge, stud, w: 5.4 }) }); return S
    },
    pelvis(k) { return cloth(k, skirt(long, .1, fat), { m, n: 26, seg: 2, id: ID.skirt, folds: HEMFOLDS(long) }) },
  }),
  /** British battledress: a blouse that ends at the belt, buttons under a fly, two pleated pockets high on the chest, wide sleeves. open: a collar worn open. The trousers are trousers({ map: true }). */
  battledress: ({ m = 'main', open = false, shirt = 'panel', stud = 'metal', fat = .05 } = {}) => ({
    ...sleeve({ m, fat: .03, cuff(k, S, b) { pen(k, S, [[-b + .34, 0], [-b + .34, PI], [-b + .34, 2 * PI]], .03, { even: true, seg: 6 }); button(k, S, -b + .26, 2.2, { m: stud, r: .7 }) } }),
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: ID.trunk, folds: [...TRUNKFOLDS, [.24, .6, .6, .1, .045, .1], [.26, -.7, .6, -.1, .045, .1]] })
      if (open) throat(k, S, { m: shirt, skin: 'accent', to: 1.9 }); collar(k, { m, gap: open ? .4 : .14, drop: .2, high: 2.68, out: .15 })
      cover(k, S, { u: [S.to(open ? 1.9 : 2.3), S.to(0)], v: [-.12, .1], h: .035, m, b: .015, na: 5, nb: 1, sink: .02, worn: false })
      k.mirror(() => { pocket(k, S, [1.72, .92], [.24, .92], { m, pleat: true, point: .2, stud: null }); strap(k, S, [[2.3, 1.5], [2.12, 1.52], [1.98, 1.54]], 4.8, { m, h: .5 }); button(k, S, 2.28, 1.45, { m: stud, r: .8, d: .04 }) }); return S
    },
    pelvis(k) { const S = cloth(k, [[-.04, .02, .96, .69, .61, 2.3], [.04, .02, 1.0, .73, .65, 2.3], [.14, .02, .97, .69, .63, 2.3], [.24, .02, .94, .66, .6, 2.3]], { m, n: 18, id: ID.skirt }); return S },
  }),
  /** A long heavy coat, two rows of buttons or one, open below so that the legs can walk. long: how far below the belt (2.6 is under the knee). collar: its slot. */
  greatcoat: ({ m = 'main', collar: cm2 = m, stud = 'metal', rows = 2, long = 2.5, boards = null, edge = 'trim', fat = .1 } = {}) => ({
    ...sleeve({ m, fat: .06, cuff(k, S, b) { const y = -b + .5; cover(k, S, { u: [S.to(y), S.n - .3], v: [0, 2 * PI - .001], h: .05, m, b: .02, na: 1, nb: 12, sink: .02, worn: false }) } }),
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 26, seg: 2, id: ID.trunk, folds: TRUNKFOLDS }); collar(k, { m: cm2, gap: .3, drop: .34, high: 2.8, out: .24, h: .06 })
      pen(k, S, [[2.1, rows > 1 ? .42 : .1], [1.2, rows > 1 ? .4 : .1], [0, rows > 1 ? .34 : .1]], .035, { even: true }); for (const y of [1.75, 1.2, .65]) for (const v of rows > 1 ? [.28, -.28] : [0]) button(k, S, y, v, { m: stud, r: 1.2 })
      k.mirror(() => { if (boards) shoulderBoard(k, S, { m: boards, edge, stud }); else { strap(k, S, [[2.32, 1.5], [2.16, 1.52], [2.0, 1.54]], 5, { m, h: .5 }); button(k, S, 2.3, 1.45, { m: stud, r: .9, d: .04 }) } }); pen(k, S, [[2.2, PI], [1.1, PI], [0, PI]], .03, { even: true }); return S
    },
    pelvis(k) { const S = cloth(k, skirt(.55, .06, fat), { m, n: 18, id: ID.skirt }); k.mirror(() => cover(k, S, { u: [S.to(-.3), S.to(-.42)], v: [.75, 1.35], h: .06, m, b: .02, na: 1, nb: 3, worn: false })); return S },
    // each half of the coat swings with its leg
    tail(k) { const W = 1.12 + fat, at = (p, q, d = 0) => { const a = lerp(-.12, PI + .06, q), s = Math.sin(a), c = Math.cos(a), r = 1 + p * .22 + .03 * Math.sin(a * 7) * p; return [s * (W * r) + d * s, -.42 - p * (long - .42), (c > 0 ? c * .78 : c * .84) * r + (c > 0 ? .52 * p ** 1.2 * c ** .7 : 0) + d * c] }; surf(k, (p, q) => at(p, q), { m, ps: 5, qs: 14, id: ID.skirt }); surf(k, (p, q) => at(p, q, -.05), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => at(1, q, -.05 * p), { m, ps: 1, qs: 14 }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, -.05 * r), { m, ps: 5, qs: 1, turn: q === 1 }) },
  }),
  /**
   * A loose smock without a stiff collar: the German camouflage smock, the Denison smock, a snow suit, the Soviet camouflage overall, or the jacket of a US paratrooper (pockets: 4, big: true). spots: the camouflage, a list of [part, slot, corners] with part 'trunk', 'skirt',
   * 'arm' or 'fore' and corners [y, v]. belt: drawn in at the waist. hood: a hood that lies on the back.
   */
  smock: ({ m = 'main', long = 1.1, fat = .1, pockets = 0, big = false, stud = 'metal', spots = [], hood = false, neck = true, fly = true } = {}) => { const dress = (k, S, part, id) => { for (const [p, slot2, pts] of spots) if (p === part) patch(k, S, pts, slot2, { id }); return S }, A = sleeve({ m, fat: .05 }); return {
    upper: (k, a, s) => dress(k, A.upper(k, a, s), 'arm', ID.arm[s > 0 ? 0 : 1]), fore: (k, b, s) => dress(k, A.fore(k, b, s), 'fore', ID.arm[s > 0 ? 0 : 1]),
    torso(k) {
      const S = dress(k, cloth(k, trunk(fat), { m, n: 26, seg: 2, id: ID.trunk, folds: [...TRUNKFOLDS, [.2, .5, .5, .1, .05, .1], [.22, -.6, .5, -.1, .05, .1], [.2, 2.8, .6, .1, .045, .1]] }), 'trunk', ID.trunk); if (neck) collar(k, { m, gap: .3, drop: .16, high: 2.62, out: .14 })
      if (fly) { pen(k, S, [[2.2, .06], [1.2, .06], [0, .06]], .032, { even: true }); for (const y of [1.9, 1.4, .9, .4]) button(k, S, y, 0, { m: stud, r: .8 }) }
      if (hood) k.at(0, 2.15, -.62, () => surf(k, (p, q) => { const a = lerp(-1.5, 1.5, q), t = p * PI; return [Math.sin(a) * (.62 + .1 * Math.sin(t)), .42 - p * .8 + .1 * Math.cos(a), -Math.cos(a) * (.1 + .34 * Math.sin(t)) + .1] }, { m, ps: 5, qs: 12, id: ID.trunk }))
      if (pockets) k.mirror(() => pocket(k, S, [1.7, big ? .7 : .9], [.24, big ? 1.05 : .9], { m, stud, h: big ? .09 : .05 })); return S
    },
    pelvis(k) { const S = dress(k, cloth(k, skirt(long, .1, fat), { m, n: 26, seg: 2, id: ID.skirt, folds: HEMFOLDS(long) }), 'skirt', ID.skirt); if (pockets > 2) k.mirror(() => pocket(k, S, [-.28, -long + .1], [.24, big ? 1.25 : 1.1], { m, stud, h: big ? .1 : .05 })); return S },
  } },
  /** Soviet padded jacket: thick, sewn in upright rolls, a small standing collar. */
  telogreika: ({ m = 'main', stud = 'frame', long = 1.0, fat = .1 } = {}) => { const roll = (S, k, y0, y1, n, w = .026) => { for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 * PI; pen(k, S, [[y0, v], [(y0 + y1) / 2, v], [y1, v]], w, { even: true, seg: 2 }) } }, A = sleeve({ m, fat: .07 }); return {
    upper(k, a, s) { const S = A.upper(k, a, s); roll(S, k, .1, -a, 7); return S }, fore(k, b, s) { const S = A.fore(k, b, s); roll(S, k, -.1, -b + .45, 7); return S },
    torso(k) { const S = cloth(k, trunk(fat), { m, n: 18, id: ID.trunk }); roll(S, k, 2.0, 0, 16); collar(k, { m, gap: .16, drop: .02, high: 2.72, out: .08 }); for (const y of [1.9, 1.35, .8, .3]) button(k, S, y, 0, { m: stud, r: 1.2 }); return S },
    pelvis(k) { const S = cloth(k, skirt(long, .06, fat), { m, n: 18, id: ID.skirt }); roll(S, k, -.1, -long + .03, 16); return S },
  } },
}
/** A board or a strap that lies on the shoulder with an edge in another colour. Under k.mirror. */
export function shoulderBoard(k, S, { m = 'main', edge = 'trim', stud = 'metal', w = 4.8 } = {}) { const line = [[2.33, 1.5], [2.14, 1.52], [1.97, 1.54]]; if (edge) strap(k, S, [[2.35, 1.5], [2.14, 1.52], [1.94, 1.54]], w + 1.6, { m: edge, h: .6, d: .05 }); strap(k, S, line, w - .4, { m, h: .85, d: .05 }); button(k, S, 2.31, 1.46, { m: stud, r: .8, d: .07 }) }
/** A small patch on each point of a collar. Under k.mirror. */
export const collarTab = (k, { m = 'trim', gap = .32, y = 2.4, w = 3.2, h = 1.7 } = {}) => k.at(Math.sin(gap + .25) * .62, y, .1 + Math.cos(gap + .25) * .58, () => cm(k, () => { for (const d of [-.55, .55]) k.at(0, d, 0, () => k.box(w, .7, .5, { m, b: 0 })) }), [-.35, gap + .2, .12])

// ================================================================ his weapon
// In centimetres: the trigger is at z = 0, the bore at y = 0, the muzzle to +Z, the man's right hand side is -X. Measured on photographs; thin parts are up to a third thicker than real.
const side = (k, pts, th, m, o = {}) => fin(k, pts, th, { m, b: Math.min(.4, th * .16), ...o })
/** Wood with round sides through [z, top, low, half width, squareness]. */
const wood = (k, rows, { m = 'frame', n = 12, seg = 1 } = {}) => hide(k, form(rows.map(([z, a, b, w, e = 2.8]) => [0, (a + b) / 2, z, w, (a - b) / 2, (a - b) / 2, e])), { m, n, seg })
const turned = (k, prof, m = 'metal', o = {}) => k.lathe(prof, { axis: 'z', n: 10, m, ...o })
const pipe = (k, z0, z1, r, m = 'metal', y = 0, n = 10) => k.at(0, y, 0, () => turned(k, [[0, z0], [r, z0], [r, z1], [r * .55, z1], [r * .55, z1 - 1], [0, z1 - 1]], m, { n }))
const block = (k, x, y, z, w, h, l, m = 'metal', o = {}) => k.at(x, y, z, () => k.box(w, h, l, { m, b: Math.min(.3, Math.min(w, h, l) * .2), ...o }), o.rot)
/** The bow under a trigger, and the trigger. */
const guard = (k, y, { z0 = -4.5, z1 = 5, deep = 3.4, m = 'metal' } = {}) => { k.tube([[0, y, z0], [0, y - deep * .9, z0 + 1.4], [0, y - deep, (z0 + z1) / 2], [0, y - deep * .85, z1 - 1.2], [0, y, z1]], .42, { m, n: 5, step: 2 }); k.tube([[0, y, .4], [0, y - 1.4, .2], [0, y - 2.5, .9]], .35, { m, n: 5, step: 1 }) }
/** A dark oval in the side of something at x: seen from both sides. */
const slot = (k, x, y, z, h, l, m = 'ink') => k.mirror(() => k.at(x, y, z, () => k.lathe([[1, .1], [0, .1]], { axis: 'x', n: 8, m }), [0, 0, 0], [1, h / 2, l / 2]))
/** A sling that hangs under a gun from z0 to z1. */
const sling = (k, z0, y0, z1, y1, sag, m0 = 'trim', x = -1.2, w = 2.6, m = k.strap ?? m0) => k.strap !== null && ribbon(k, Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [[x, lerp(y0, y1, t) - Math.sin(t * PI) * sag, lerp(z0, z1, t)], [0, 1, 0]] }).map(([p], i, L) => { const a = L[Math.max(0, i - 1)][0], b = L[Math.min(10, i + 1)][0]; return [p, unit([0, b[2] - a[2], -(b[1] - a[1])])] }), w, .35, { m })
/** Two legs under the front of a gun. shut: folded back along it. */
const bipod = (k, y, z, l, { m = 'metal', spread = .3, lean = .1, shut = false } = {}) => k.at(0, y, z, () => { block(k, 0, 0, 0, 3.4, 2, 2.6, m); k.mirror(() => k.at(1.1, -.3, 0, () => { k.at(0, 0, 0, () => k.lathe([[.95, -l + 1], [.8, -l * .3], [.62, 0]], { n: 6, m }), [0, 0, 0]); k.at(0, -l + .5, .6, () => k.box(1.6, .8, 3.4, { m, b: .2 })) }, shut ? [1.5, 0, .05] : [-lean, 0, spread])) })

/** A scope on its mounts: over the bore by y, z its middle, x to the side. */
export const scope = (k, y, z, l = 26, { m = 'metal', x = 0, r = 1.35 } = {}) => k.at(x, y, z, () => { turned(k, [[0, -l / 2], [r * 1.25, -l / 2], [r * 1.25, -l / 2 + 4], [r * .8, -l / 2 + 5.5], [r * .8, l / 2 - 7], [r * 1.4, l / 2 - 5], [r * 1.4, l / 2], [0, l / 2]], m, { n: 10 }); k.at(0, 0, l / 2 + .05, () => turned(k, [[r * 1.1, 0], [0, .1]], 'ink')); for (const q of [-l * .18, l * .16]) { block(k, 0, -1.6, q, 1.4, 2.6, 2.2, m); turned(k, [[r, q - 1], [r * 1.15, q - .9], [r * 1.15, q + .9], [r, q + 1]], m) } block(k, 0, r + .4, -.4, 1.4, 1.4, 1.6, m) })
/** A curved or straight magazine through [z, y, half length] points, th thick. */
const mag = (k, pts, th = 2.6, m = 'metal') => side(k, [...pts.map(([z, y, h]) => [z - h, y]), ...[...pts].reverse().map(([z, y, h]) => [z + h, y])], th, m)
/** The handle of a pistol, leaning back: from y0 down to y1. */
const handle = (k, y0, y1, { z = -6, back = 2.6, l = 3.6, th = 3.0, m = 'frame' } = {}) => side(k, [[z - l / 2, y0], [z + l / 2, y0], [z + l / 2 - back + .4, y1], [z - l / 2 - back, y1 - .3]], th, m, { b: .7 })
/** A bolt handle at the right side: bent down (down: true) or straight out. */
const bolt = (k, y, z, down = true, m = 'metal') => { const e = down ? [-3.9, y - 3.6, z + .6] : [-6.4, y - .2, z]; k.tube([[-1.2, y, z], [-3.2, down ? y - .6 : y, z], e], .5, { m, n: 6, step: 2 }); k.at(...e, () => k.lathe([[0, -1], [.85, -.5], [.85, .5], [0, 1]], { n: 8, m, soft: true })) }
/** The butt plate of a stock. */
const plate = (k, z, y1, y0, w = 4, m = 'metal') => side(k, [[z - .9, y1 + .2], [z + .3, y1 + .1], [z + .3, y0], [z - .9, y0 - .2]], w, m)
const frontSight = (k, z, y, h = 2.2, m = 'metal', hood = false) => { block(k, 0, y + h * .35, z, .9, h * .8, 2.4, m); if (hood) turned(k, [[1.05, z - 1.4], [1.35, z - 1.4], [1.35, z + 1.4], [1.05, z + 1.4]].map(([r, q]) => [r, q]), m); else k.mirror(() => k.at(.75, y + h * .5, z, () => k.box(.4, h, 1.8, { m, b: .1 }), [0, 0, -.22])) }

/**
 * The weapons. Each has: draw(k, options), butt (the middle of the butt plate), grip and grip2 (the two hands: { at, bar: the way the hold runs, thick: half of it, pole, back }), muzzle (how far its end is), len in cm.
 * Give one to soldier() as gun, or draw it on a back or a sling with cm(k, () => guns.x.draw(k)). To build a variant: { ...guns.kar98k, draw(k) { guns.kar98k.draw(k); scope(k, 5.4, 6) } }.
 */
export const guns = {
  // ---------------------------------------------------------------- United States
  /** M1 Garand: a long brown stock with a pistol swell, two hand guards with a steel band between them, and the gas cylinder under the bare muzzle. */
  garand: { len: 110, butt: [0, -9.4, -33.5], grip: { at: [0, -6.6, -8.5], bar: [0, .76, .65], thick: 2.2 }, grip2: { at: [0, -1.4, 32], thick: 2.3 }, muzzle: 76.8, draw(k, { strap: st = 'trim' } = {}) {
    wood(k, [[-33, -3.6, -15.6, 1.9], [-31.5, -3.4, -15.4, 2.2], [-25, -3.1, -13.4, 2.2], [-18, -2.8, -11.3, 2.05], [-12, -2.8, -9.9, 1.95], [-8.5, -3.3, -9.3, 1.9], [-5, -2.6, -6.9, 2.0], [-1, -1.6, -6.4, 2.35], [8, -.4, -6.4, 2.5], [14, .1, -6.0, 2.5], [22, .3, -5.1, 2.45], [30, 0, -4.4, 2.3], [35.5, .1, -3.9, 2.1]])
    plate(k, -33.2, -3.4, -15.7, 4.2)
    // the open receiver with the sight behind it, the operating rod at its right
    side(k, [[-4.5, -2.6], [-3, .6], [1.5, 1.7], [15.5, 1.9], [15.5, -.6], [-4.5, -3]], 3.5, 'metal'); block(k, 0, 1.5, 8.5, 2.2, .7, 9, 'ink'); block(k, 0, 2.6, -.6, 2.6, 2.4, 2.6); k.at(-1.9, 2.3, -.6, () => k.lathe([[.9, 0], [.9, -1], [0, -1]], { axis: 'x', n: 8, m: 'metal' }))
    block(k, -2.45, -.3, 13, .9, 1.1, 24, 'metal'); block(k, -3.2, .3, 6, 1.8, 1.0, 1.4, 'metal')
    wood(k, [[15.6, 2.0, -.6, 2.1, 2.4], [26, 2.05, -.8, 2.05, 2.4], [35.4, 1.95, -1, 1.95, 2.4]]); turned(k, [[2.0, 35.2], [2.25, 35.4], [2.25, 37.4], [2.0, 37.6]], 'metal', { n: 12 }); wood(k, [[37.4, 1.9, -2.7, 1.95, 2.3], [48, 1.8, -2.5, 1.85, 2.3], [59.5, 1.7, -2.3, 1.75, 2.3]])
    pipe(k, 59, 76.8, 1.05); k.at(0, -2.0, 0, () => turned(k, [[0, 58.5], [1.15, 58.6], [1.15, 72.4], [.8, 73], [0, 73]])); block(k, 0, -.9, 61.4, 2.6, 3.6, 2.2); block(k, 0, -.7, 70.4, 2.4, 3.2, 2.4)
    frontSight(k, 71, 1, 2.6); guard(k, -6.3); if (st) sling(k, -24, -13.6, 37, -3.2, 3.4, st)
  } },
  /** M1 carbine: short and light, one hand guard, a small straight magazine, a thin bare barrel. para: the folding wire stock of the M1A1. */
  carbine: { len: 90, butt: [0, -9, -33], grip: { at: [0, -5.6, -8], bar: [0, .76, .65], thick: 2 }, grip2: { at: [0, -1.2, 24], thick: 2.2 }, muzzle: 57.4, draw(k, { para = false } = {}) {
    if (para) { handle(k, -2.6, -13.5, { z: -6, m: 'frame' }); k.mirror(() => k.tube([[.9, -3.4, -7], [.9, -4.6, -20], [.9, -6.4, -32]], .45, { m: 'metal', n: 5, step: 2 })); k.tube([[.9, -4.6, -32], [0, -4.4, -33], [0, -14, -33], [0, -14.4, -31]], .5, { m: 'metal', n: 5, step: 2 }); block(k, 0, -6.4, -20, 2.6, 5.4, 6, 'frame') }
    wood(k, para ? [[-6, -1.4, -4.8, 2], [0, -.9, -4.2, 2.1], [14, .2, -3.7, 2.1], [24, .3, -3.4, 2], [33, .3, -3.2, 1.8]] : [[-32.6, -4.1, -13.9, 1.8], [-31, -3.8, -13.8, 2.05], [-22, -2.9, -11.4, 2.0], [-14, -2.2, -8.9, 1.85], [-8.5, -2.4, -8.3, 1.8], [-5, -1.8, -5.4, 1.9], [0, -.9, -4.2, 2.1], [14, .2, -3.7, 2.1], [24, .3, -3.4, 2], [33, .3, -3.2, 1.8]]); if (!para) { plate(k, -32.8, -4, -14, 3.6); slot(k, 1.75, -8.4, -26, 1.6, 5) }
    side(k, [[-5, -1.4], [-4, .8], [0, 1.6], [13, 1.7], [13, -.8], [-5, -2]], 3, 'metal'); block(k, 0, 2.5, -2.4, 2.4, 1.8, 2.2); block(k, 0, 1.3, 7, 1.8, .7, 7, 'ink'); block(k, -2.3, -.4, 13, .8, 1.1, 14)
    wood(k, [[13.2, 1.9, -.6, 1.9, 2.4], [23, 1.9, -.8, 1.9, 2.4], [33, 1.8, -1, 1.8, 2.4]]); turned(k, [[1.9, 33], [2.2, 33.2], [2.2, 35.2], [1.4, 36]]); pipe(k, 33, 57.4, .95); frontSight(k, 55.4, .8, 2.2); guard(k, -4.2, { deep: 3 }); mag(k, [[8.4, -3.6, 2], [8.4, -13.6, 2]], 2.4); if (!para) sling(k, -26, -6, 34, -2.6, 5, 'trim', 1.6)
  } },
  /** Thompson: a square steel body, wooden handles, a straight magazine. old: the M1928 with cooling rings and a muzzle brake. drum: its round magazine. foregrip: the handle in front. */
  thompson: { len: 81, butt: [0, -11, -35], grip: { at: [0, -8, -7], bar: [0, .95, .3], thick: 1.8 }, grip2: { at: [0, -2, 24], thick: 2.1 }, muzzle: 46, draw(k, { old = false, drum = false, foregrip = false } = {}) {
    wood(k, [[-35, -5.8, -17, 1.8], [-33.6, -5.5, -16.6, 2.1], [-26, -3.9, -12.4, 2.05], [-19.5, -2.6, -8, 1.9], [-15, -2.4, -5.2, 1.7]]); plate(k, -34.8, -5.6, -17, 3.8); handle(k, -2.6, -13.2, { z: -6.2, back: 2.2, l: 4 })
    side(k, [[-17, 1.6], [-16, 2.3], [14.6, 2.3], [14.6, -2.6], [-12, -2.6], [-17, -.6]], 3.9, 'metal', { b: .45 }); side(k, [[-9, -2.4], [9.6, -2.4], [9.6, -4.4], [4, -4.4], [3, -3.6], [-9, -3.6]], 2.6, 'metal'); block(k, 0, 3.1, -13.6, 2.2, 2.4, 2.6); block(k, -2.1, .8, 5.6, .5, 1.6, 5, 'ink'); block(k, old ? 0 : -2.6, old ? 3 : .8, 8.4, 1.4, 1.4, 1.4)
    if (drum) k.at(0, -9.6, 7, () => { k.lathe([[0, -2.6], [9, -2.6], [9.4, -2.2], [9.4, 2.2], [9, 2.6], [0, 2.6]], { axis: 'x', n: 18, m: 'metal' }); k.mirror(() => k.at(2.5, 0, 0, () => k.lathe([[3.4, 0], [3.2, .6], [0, .8]], { axis: 'x', n: 10, m: 'metal' }))) }); else mag(k, [[6.6, -2.6, 2.2], [6.6, -21, 2.2]], 2.6)
    if (foregrip) side(k, [[18, -1], [24, -1], [23.6, -4], [22, -11.4], [18.6, -11.4], [19, -4]], 3, 'frame', { b: .7 }); else wood(k, [[15, -.6, -4.2, 2], [25, -.6, -4.2, 2.1], [34.6, -.7, -3.9, 1.8]])
    if (old) k.one(() => { for (let i = 0; i < 9; i++) turned(k, [[1.1, 15 + i * 1.9], [1.9, 15.2 + i * 1.9], [1.9, 16 + i * 1.9], [1.1, 16.2 + i * 1.9]], 'metal', { n: 9 }) }); pipe(k, 14, 46, 1.15); if (old) turned(k, [[1.2, 40], [1.75, 40.2], [1.75, 46], [1.2, 46]]); frontSight(k, 43.6, 1, 1.9); guard(k, -3.6, { deep: 3, z1: 4.4 })
  } },
  /** M3 submachine gun, the grease gun: a round tube with a thin barrel, a stock of wire and a very long magazine. */
  m3: { len: 75, butt: [0, -6, -34], grip: { at: [0, -8.4, -6.4], bar: [0, .96, .27], thick: 1.8 }, grip2: { at: [0, -6, 7], bar: [0, 1, -.05], thick: 1.8, back: [1, -.2, 0], pole: [.7, -.8, -.3] }, muzzle: 34, draw(k) {
    turned(k, [[0, -16], [2.3, -16], [2.75, -15.4], [2.75, 12.4], [2.4, 13], [2.4, 14.4], [1.7, 15], [1.7, 16.6], [1.05, 17], [1.05, 34], [.6, 34], [.6, 33], [0, 33]], 'metal', { n: 14 }); side(k, [[-10, -2], [9.4, -2], [9.4, -5.8], [4, -5.8], [3, -4.4], [-10, -4.4]], 3.2, 'metal'); side(k, [[-9, -4], [-4.4, -4], [-6.6, -14.4], [-11, -14.4]], 3, 'metal', { b: .6 }); mag(k, [[6.8, -5, 2.2], [6.8, -27, 2.2]], 2.8)
    k.tube([[1.6, -2.4, -13], [1.6, -2.2, -30], [1.6, -3, -33.4], [1.6, -9, -34], [0, -11, -34], [-1.6, -9, -34], [-1.6, -3, -33.4], [-1.6, -2.2, -30], [-1.6, -2.4, -13]], .5, { m: 'metal', n: 5, step: 2 }); block(k, 0, 3.4, -13, 1.2, 1.6, 1.8); block(k, 0, 3.2, 11.6, .9, 1.4, 2.2); block(k, 0, 2.9, 4, 3.2, .9, 7); guard(k, -4.4, { deep: 3, z1: 4.6, z0: -4 }); block(k, -3, -2.6, 0, .9, 3.6, 1.4, 'metal', { rot: [.4, 0, 0] })
  } },
  /** Browning Automatic Rifle M1918A2: a long steel receiver, a box magazine under it, a wooden fore end, the gas tube below a long barrel. legs: its bipod at the muzzle ('open', 'shut' or false: most men threw it away). */
  bar: { len: 121, butt: [0, -9, -43], grip: { at: [0, -5.8, -9], bar: [0, .8, .6], thick: 2.2 }, grip2: { at: [0, -2, 30], thick: 2.6 }, muzzle: 78, draw(k, { legs: bi = false } = {}) {
    wood(k, [[-43, -3, -15, 1.9], [-41, -2.8, -14.8, 2.2], [-32, -2.6, -12, 2.2], [-22, -2.4, -9.4, 2.1], [-15, -1.6, -7.2, 2.0], [-10, -.6, -5.6, 2.1]]); plate(k, -43, -2.8, -15, 4.2)
    side(k, [[-14, -1], [-9, 2.4], [-2, 3.2], [22, 3.2], [24.4, 2], [24.4, -4.2], [3, -4.4], [-8, -4.4], [-12, -6.6], [-14, -6]], 4, 'metal', { b: .5 }); block(k, 0, 4.2, -6, 2.6, 2.2, 5); block(k, -2.2, .8, 10, .6, 2, 7, 'ink'); mag(k, [[10.4, -4, 4.2], [10.4, -13, 4.2]], 2.8); guard(k, -4.4, { z1: 5.6 })
    wood(k, [[24, 1.6, -5, 2.6, 2.4], [32, 1.5, -5, 2.6, 2.4], [42.6, 1.2, -4.4, 2.3, 2.4]]); pipe(k, 24, 78, 1.15); pipe(k, 42, 62, 1.0, 'metal', -2.9); block(k, 0, -1.4, 61.6, 2.4, 4.6, 2.4); turned(k, [[1.1, 71], [1.6, 71.2], [1.6, 78], [1.2, 78]]); frontSight(k, 67, 1, 2.6); if (bi) bipod(k, -1.4, 73, 26, { shut: bi === 'shut' }); sling(k, -30, -12, 24, -4.6, 6, 'trim')
  } },
  /** Browning M1919: a square box with a pistol grip behind it and a round jacket full of holes. a6: the light one with a butt and a bipod. belt: the cloth belt hangs from its left. */
  m1919: { len: 96, butt: [0, -4, -30], grip: { at: [0, -5.6, -4.4], bar: [0, .98, .2], thick: 1.8 }, grip2: { at: [0, -3, 44], thick: 2.9 }, muzzle: 87, draw(k, { a6 = false, belt = true } = {}) {
    side(k, [[-1, 5], [36, 5], [37, 4], [37, -7.6], [-1, -7.6]], 6.4, 'metal', { b: .6 }); side(k, [[1, 4.8], [30, 4.8], [28, 6.4], [3, 6.4]], 5.6, 'metal'); handle(k, -3, -12, { z: -3.4, back: 1.6, l: 3.4, m: 'frame' }); guard(k, -7.4, { z0: -1, z1: 5, deep: 2.4 })
    turned(k, [[2.4, 36], [3.0, 36.4], [3.0, 80], [2.4, 81], [2.4, 84.6], [1.6, 85], [1.6, 87], [.8, 87], [.8, 85], [0, 85]], 'metal', { n: 14 }); k.one(() => { for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const a = (j + (i % 2) / 2) / 6 * 2 * PI; k.at(Math.cos(a) * 2.75, Math.sin(a) * 2.75, 41 + i * 4.4, () => k.lathe([[.85, .3], [0, .3]], { n: 6, m: 'ink' }), [0, 0, a - PI / 2]) } })
    block(k, 0, 6.8, 30, 1.8, 3.6, 1); frontSight(k, 34, 5, 2.2); block(k, -3.8, 1.4, 14, 1.6, 1.4, 1.6); k.at(-3.3, 1.4, 14, () => k.box(.2, 1.4, 14, { m: 'ink', b: 0 }))
    if (belt) ammoBelt(k, [[3.4, 1, 26], [6.6, .4, 26], [8.2, -5, 26.6], [7.4, -14, 26], [6.6, -22, 25.4]], { m: 'trim', tip: 'frame' }); if (a6) { side(k, [[-1, 2], [-1, -5], [-14, -4.6], [-31, -10.4], [-32, 2.6], [-14, 1.4]], 3, 'metal', { b: .5 }); bipod(k, -3, 82, 26) }
  } },
  /** Bazooka M1A1: a plain steel pipe, a wooden rest under it, a pistol grip, and a round wire screen at the muzzle. m9: the longer one of 1944 that comes apart, with a metal rest. */
  bazooka: { len: 138, grip: { at: [0, -9.6, -.6], bar: [0, .97, .22], thick: 1.8 }, grip2: { at: [0, -4, 24], thick: 3.4 }, muzzle: 62, shoulder: -24, draw(k, { m9 = false } = {}) {
    const a = m9 ? -84 : -76, b = m9 ? 70 : 62; turned(k, [[2.9, a + 1], [3.4, a], [3.7, a], [3.7, b], [3.0, b], [3.0, b - 6], [0, b - 6]], 'panel', { n: 16 }); turned(k, [[2.9, a + 7], [0, a + 7]].reverse(), 'ink'); k.lathe([[3.0, a + .2], [3.0, a + 7], [0, a + 7]].reverse().map(([r, z]) => [r, z]), { axis: 'z', n: 14, m: 'ink' })
    side(k, m9 ? [[-32, -3], [-18, -3], [-19, -9], [-30, -9]] : [[-34, -3], [-17, -3], [-20, -7], [-22, -14], [-33, -11]], m9 ? 1.6 : 3.2, m9 ? 'metal' : 'frame', { b: .5 }); handle(k, -3.4, -14.6, { z: -.4, back: 1.6, l: 3.6 }); guard(k, -3.6, { z0: 1, z1: 7.4, deep: 3.6 }); if (!m9) side(k, [[-9, -3.4], [-5, -3.4], [-5.6, -9.6], [-8.6, -9.6]], 2.6, 'metal')
    k.at(3.9, 2.4, 16, () => k.box(.7, 4.2, 5, { m: 'metal', b: .2 })); k.at(3.9, 2.6, b - 8, () => k.box(.7, 4.6, 1.4, { m: 'metal', b: .2 })); for (const z of m9 ? [a + 4, -4, b - 2] : [a + 3, -44]) turned(k, [[3.7, z - 1], [4.1, z - .8], [4.1, z + .8], [3.7, z + 1]], 'metal', { n: 16 })
    k.at(0, 0, b, () => { if (m9) turned(k, [[3.7, -2], [4.8, 2.4], [4.4, 2.6], [3.4, -1]], 'panel', { n: 16 }); else { k.lathe([[8.2, -.4], [8.7, 0], [8.2, .4], [7.8, 0], [8.2, -.4]], { axis: 'z', n: 18, m: 'metal' }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 5.9, -.8, () => k.box(.5, 4.8, .5, { m: 'metal', b: 0 }), [-.3, 0, 0]), [0, 0, PI / 4 + i * PI / 2]) } }); sling(k, -34, -4, 40, -3.7, 9, 'trim')
  } },
  // ---------------------------------------------------------------- Germany
  /** Karabiner 98k: a straight wooden stock to a short bare muzzle, the bolt bent down, two bands, the sling along its left side. */
  kar98k: { len: 111, butt: [0, -10.8, -34], grip: { at: [0, -7, -9.5], bar: [0, .76, .65], thick: 2.2 }, grip2: { at: [0, -1.8, 28], thick: 2.3 }, muzzle: 77, draw(k, { strap: st = 'metal', scoped = false } = {}) {
    wood(k, [[-33.6, -5.4, -16.4, 1.9], [-32, -5, -16.3, 2.2], [-26, -4.1, -14.6, 2.2], [-20, -3.4, -12.5, 2.1], [-14, -2.9, -10.1, 1.95], [-9.5, -3.6, -9.9, 1.9], [-6, -3.4, -7.8, 1.95], [-2, -2, -6.4, 2.2], [6, -1, -6.8, 2.35], [13, 0, -4.9, 2.35], [22, .3, -4.2, 2.3], [34, .2, -3.4, 2.1], [46, 0, -3, 1.95], [59, -.1, -2.6, 1.8]]); plate(k, -33.9, -5.2, -16.5, 4.2); k.at(0, -9.8, -26, () => k.mirror(() => k.at(2.0, 0, 0, () => k.lathe([[1.1, 0], [1.1, .4], [.5, .5], [0, .3]], { axis: 'x', n: 8, m: 'metal' }))))
    side(k, [[-8, -1.6], [-7.4, .4], [-4, .9], [13, 1.1], [13, -1.2], [-4, -2.4]], 2.9, 'metal'); block(k, 0, .9, 4, 1.8, .7, 7, 'ink'); block(k, 0, .5, -8.6, 1.4, 3, 1.4); bolt(k, .2, -2.6); block(k, 0, -7, 5.4, 2.2, .8, 8)
    wood(k, [[13.2, 1.5, -.6, 1.75, 2.3], [24, 1.5, -.6, 1.75, 2.3], [50, 1.2, -.8, 1.6, 2.3]]); side(k, [[17, 1.4], [29, 1.6], [29, 2.4], [23, 2.9], [17, 2.2]], 1.9, 'metal'); for (const [z, r] of [[34.6, 2.35], [50.4, 2.15]]) k.at(0, -1, z, () => k.box(r * 2, 5.2, 1.8, { m: 'metal', b: .5 })); block(k, 0, -.9, 58.6, 3.8, 3.8, 3.4)
    pipe(k, 50, 77, 1.0); pipe(k, 60, 68, .5, 'metal', -2.0, 6); frontSight(k, 73.6, .8, 2, 'metal', true); guard(k, -6.4); if (scoped) scope(k, 5.4, 4, 26)
    if (st) ribbon(k, [[-24, -10], [-10, -7.5], [12, -4], [34, -2.2]].map(([z, y]) => [[2.7, y, z], [1, 0, 0]]), 2.4, .4, { m: st })
  } },
  /** Gewehr 43: a self-loading rifle with a high hand guard over the gas tube, a ten round box and a long bare barrel. */
  g43: { len: 113, butt: [0, -9.6, -36], grip: { at: [0, -6.2, -10], bar: [0, .76, .65], thick: 2.2 }, grip2: { at: [0, -.6, 30], thick: 2.7 }, muzzle: 77, draw(k, { scoped = false } = {}) {
    wood(k, [[-35.6, -4, -15.8, 1.9], [-34, -3.6, -15.8, 2.2], [-28, -2.5, -14.6, 2.2], [-20, -1.9, -11.6, 2.1], [-14, -1.7, -10, 1.95], [-10, -2, -10, 1.9], [-6, -1.6, -7.4, 2.0], [0, -.6, -6.4, 2.3], [10, .4, -6.4, 2.4], [22, .6, -5.4, 2.35], [36, .4, -4.2, 2.2], [57, .3, -2.9, 1.95]]); plate(k, -35.9, -3.8, -15.9, 4.2)
    side(k, [[-7, -1], [-5.4, 1.4], [8, 2.2], [15, 3.4], [15, -.4], [-7, -1.4]], 3.2, 'metal'); block(k, 0, 2.6, 5, 2.4, .8, 8, 'ink'); side(k, [[11, 3.2], [22, 3.6], [21, 4.8], [15, 4.6]], 2, 'metal'); wood(k, [[15.4, 3.5, -.2, 2.1, 2.5], [34, 3.5, -.6, 2.05, 2.5], [54.4, 3.5, -.8, 1.95, 2.5]]); block(k, 0, .9, 56, 3.9, 5, 2.6)
    mag(k, [[13.6, -5.6, 4.4], [13.6, -11.2, 4.4]], 2.8); pipe(k, 56, 77, 1.1); frontSight(k, 72.6, .9, 3.4, 'metal', false); guard(k, -6.4); if (scoped) scope(k, 6.4, 5, 24, { x: -.6 }); sling(k, -24, -13, 46, -3.4, 4, 'metal', 1.4)
  } },
  /** StG 44: a pressed steel body, a wooden butt, the long bent magazine, the gas tube over the barrel and a high front sight. */
  stg44: { len: 94, butt: [0, -4.6, -34], grip: { at: [0, -8.4, -7.4], bar: [0, .93, .36], thick: 1.8 }, grip2: { at: [0, 0, 30], thick: 2.5 }, muzzle: 60, draw(k) {
    wood(k, [[-34, 2, -11.6, 1.7], [-32.4, 2.2, -12.2, 2.0], [-26, 2.4, -9.6, 2.0], [-18, 2, -6.6, 1.9], [-12.6, 2.4, -3.9, 1.9]]); plate(k, -34, 2, -12, 3.6); side(k, [[-13, 4], [20, 4.1], [21, 3.6], [21, -3.4], [10, -3.8], [-13, -3.8]], 4.2, 'metal', { b: .6 }); side(k, [[-9, -3.6], [9, -3.6], [9, -5.6], [-3, -5.6], [-9, -4.6]], 2.8, 'metal'); handle(k, -4.4, -15.4, { z: -6.4, back: 3.4, l: 4 })
    side(k, [[11, -3], [19.4, -3], [19.4, -6.6], [11, -6.6]], 3.6, 'metal'); mag(k, [[15.2, -6, 3.1], [16.6, -13, 3], [19, -20, 2.9], [22.4, -26.4, 2.8]], 2.6); for (const y of [1.6, -.8]) k.mirror(() => k.at(2.15, y, 4, () => k.box(.24, .5, 16, { m: 'ink', b: 0 }))); block(k, 2.6, 1.6, 7, 1.4, 1.2, 1.6)
    wood(k, [[21, 3.8, -2.4, 2.5, 2.8], [32, 3.7, -2.4, 2.4, 2.8], [43, 3.5, -1.9, 2.1, 2.8]], { m: 'metal' }); for (const z of [27, 32, 37]) slot(k, 2.42, .8, z, 1.2, 3.2); pipe(k, 42, 60, 1.0); pipe(k, 42, 52, .95, 'metal', 3); block(k, 0, 1.4, 55.6, 2, 5.4, 2.6); frontSight(k, 55.6, 4.6, 2.8, 'metal', false); side(k, [[7, 4], [17, 4], [16, 6.2], [11, 7]], 1.8, 'metal'); guard(k, -5.4, { deep: 3, z1: 4.6 }); sling(k, -26, -9, 44, -1.6, 9, 'metal', 1.6)
  } },
  /** MP 40: a tube with a dark lower body, a long straight magazine that the left hand holds, a thin barrel with a hook under it, and a stock of steel bars. shut: the stock folded under it. */
  mp40: { len: 83, butt: [0, -5, -33], grip: { at: [0, -9, -7], bar: [0, .93, .36], thick: 1.7 }, grip2: { at: [0, -8, 23.6], bar: [0, 1, 0], thick: 2, back: [1, -.1, 0], pole: [.7, -.9, -.2] }, muzzle: 50, draw(k, { shut = false } = {}) {
    turned(k, [[0, -8], [2.2, -8], [2.6, -7.4], [2.6, 27], [2.2, 27.6], [2.2, 30], [1.5, 31], [1.15, 33], [1.0, 48], [1.45, 48.2], [1.45, 50], [.7, 50], [.7, 49], [0, 49]], 'metal', { n: 14 }); side(k, [[-7, -1.6], [20, -1.6], [20, -5], [14, -6.8], [5, -6.8], [-7, -5]], 3.6, 'metal', { b: .7 }); handle(k, -4.6, -17, { z: -5.8, back: 4.4, l: 3.6, m: 'metal' }); side(k, [[20.6, 0], [26.6, 0], [26.6, -8.4], [20.6, -8.4]], 3.4, 'metal'); k.one(() => { for (const y of [-3, -4.6, -6.2]) k.mirror(() => k.at(1.75, y, 23.6, () => k.box(.2, .5, 4.6, { m: 'ink', b: 0 }))) }); mag(k, [[23.6, -8, 2.2], [23.6, -26, 2.2]], 2.6)
    if (shut) { k.mirror(() => k.tube([[2.1, -2, -6], [2.3, -8.6, 2], [2.3, -8.4, 20]], .5, { m: 'metal', n: 5, step: 2 })) } else { k.mirror(() => k.tube([[2.2, -.6, -6], [1.7, -1.6, -18], [.6, -3.4, -31.6]], .55, { m: 'metal', n: 5, step: 2 })); side(k, [[-33.4, .8], [-32, .4], [-31, -4], [-32, -11], [-33.4, -12]], 2.6, 'metal') }
    k.lathe([[0, -2.8], [1.7, -2.8], [1.7, 2.8], [0, 2.8]], { axis: 'x', n: 10, m: 'metal' }); k.at(0, 0, -7, () => k.lathe([[0, -2.9], [1.8, -2.9], [1.8, 2.9], [0, 2.9]], { axis: 'x', n: 10, m: 'metal' })); side(k, [[33, -1.2], [44, -1.2], [45.6, -3], [44, -3], [43, -2.2], [33, -2.2]], 1.2, 'metal'); frontSight(k, 47.4, 1.2, 2.4, 'metal', true); block(k, 0, 3.2, 10, 1.8, 1.4, 3); k.mirror(() => k.at(2.62, .4, 6, () => k.box(.2, 1, 13, { m: 'ink', b: 0 }))); guard(k, -6.4, { deep: 2.8, z1: 5, z0: -3 }); sling(k, -8, 0, 27, -2.6, 10, 'metal', 2.6)
  } },
  /** MG 34: a round barrel jacket with rows of round holes, a slim body, a butt that spreads like a fish tail. legs: its bipod ('open', 'shut'). drum: the round box on its left. belt: how many cm of belt hang from it. */
  mg34: { len: 122, butt: [0, -2, -36], grip: { at: [0, -8, -5], bar: [0, .94, .34], thick: 1.8 }, grip2: { at: [0, -2, 26], thick: 2.6 }, muzzle: 86, draw(k, { legs: bi = 'shut', drum = false, belt = 0 } = {}) {
    side(k, [[-36, 5], [-34, 5.2], [-28, 2.6], [-20, 1.8], [-14, 2], [-14, -2.8], [-24, -3.4], [-31, -7.6], [-34.6, -9], [-36, -8.4]], 3.8, 'frame', { b: .9 }); side(k, [[-15, 2], [2, 2.4], [2, -4], [-8, -4], [-15, -3]], 4, 'metal', { b: .7 }); side(k, [[0, 2.6], [2, 4.2], [15, 4.4], [17, 2.4], [17, -3.6], [0, -4]], 4.8, 'metal', { b: .6 }); handle(k, -3.6, -14.4, { z: -4.4, back: 3.2, l: 3.8 }); guard(k, -3.8, { deep: 3, z1: 4.8, z0: -3 })
    turned(k, [[2.1, 16.6], [2.6, 17], [2.6, 73], [2.2, 74], [2.2, 76], [2.7, 76.4], [2.7, 80], [2.0, 82], [2.3, 86], [1.2, 86], [1.2, 84], [0, 84]], 'metal', { n: 14 }); k.one(() => { for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const a = (j + (i % 2) / 2) / 6 * 2 * PI; k.at(Math.cos(a) * 2.36, Math.sin(a) * 2.36, 21.4 + i * 4.3, () => k.lathe([[.8, .3], [0, .3]], { n: 6, m: 'ink' }), [0, 0, a - PI / 2]) } })
    block(k, 0, 4.8, 20, 1.4, 3.8, 1.4); frontSight(k, 70, 2.4, 2.6); block(k, -3.2, 1, 4, 2.6, 1, 1.4); if (bi) bipod(k, -2.2, bi === 'shut' ? 64 : 70, 28, { shut: bi === 'shut' }); if (drum) k.at(5.6, 1, 9, () => { k.lathe([[0, -5], [4.6, -5], [5, -4.6], [5, 4.6], [4.6, 5], [0, 5]], { axis: 'z', n: 12, m: 'metal' }) }); if (belt) ammoBelt(k, [[2.6, 2, 9], [6, 1.6, 9], [7.6, -4, 9.4], [7, -belt * .6, 9], [6, -belt, 8]])
  } },
  /** MG 42: a square jacket of pressed steel with long slots, a cone at the muzzle, a wooden butt like a fish tail. legs: its bipod ('open', 'shut'), belt: how many cm of belt hang from it, drum: the round box on its left. */
  mg42: { len: 122, butt: [0, -1.6, -36], grip: { at: [0, -8.4, -4.6], bar: [0, .94, .34], thick: 1.8 }, grip2: { at: [0, -2.6, 24], thick: 2.8 }, muzzle: 86, draw(k, { legs: bi = 'shut', drum = false, belt = 0, strap: st = null } = {}) {
    side(k, [[-36, 4.4], [-34, 4.5], [-28, 2.4], [-21, 1.5], [-15, 1.8], [-15, -4], [-23, -4], [-29, -7.8], [-34, -9.8], [-36, -9]], 4, 'frame', { b: .9 }); side(k, [[-16, 2], [4, 3], [5, 3.6], [5, -4.4], [-8, -5], [-16, -4.4]], 4.8, 'metal', { b: .7 }); handle(k, -4.6, -15, { z: -4.2, back: 3, l: 3.8 }); guard(k, -4.6, { deep: 3, z1: 5, z0: -2.6 })
    // the feed cover with its hinge in front
    side(k, [[4, 3.4], [6, 4.7], [22, 4.7], [24.6, 3.4], [24.6, -4], [4, -4.4]], 5.6, 'metal', { b: .7 }); block(k, 0, 4.9, 14, 3, .7, 13); k.at(3.2, 1.2, 14.4, () => k.box(1, 1.8, 7, { m: 'ink', b: 0 })); block(k, -3.2, .6, 2, 2.6, 1.2, 1.6)
    // the jacket: a square tube, wider above, with its slots on the right and above
    const R = (z, a, b, w) => [[-w, b], [-w - .25, a - 1.2], [-w + .7, a], [w - .7, a], [w + .25, a - 1.2], [w, b]].map(([x, y]) => [x, y, z]), rings = [R(24.4, 3.0, -3.4, 2.3), R(30, 2.9, -3.2, 2.35), R(70, 2.7, -2.8, 2.2), R(75, 2.4, -2.5, 2.0)]; skinOf(k, rings, 'metal')
    k.one(() => { for (let i = 0; i < 6; i++) { const z = 31 + i * 7.4; k.mirror(() => k.at(2.44 - i * .02, .3, z, () => k.lathe([[1, .1], [0, .1]], { axis: 'x', n: 8, m: 'ink' }), [0, 0, 0], [1, 1.0, 2.7])); k.at(0, 2.86 - i * .03, z + 3.6, () => k.lathe([[1, .1], [0, .1]], { n: 8, m: 'ink' }), [0, 0, 0], [.8, 1, 2.3]) } })
    turned(k, [[1.7, 74.6], [2.3, 75], [2.3, 78.4], [1.7, 79], [1.7, 80], [2.9, 85.4], [2.9, 86], [1.7, 86], [1.2, 82], [0, 82]], 'metal', { n: 14 }); frontSight(k, 71, 2.4, 2.4); block(k, 0, 5.4, 26.6, 1.8, 1.4, 6); if (bi) bipod(k, -2.6, bi === 'shut' ? 66 : 70, 28, { shut: bi === 'shut' })
    if (drum) k.at(6.6, .4, 14, () => k.lathe([[0, -5], [4.8, -5], [5.2, -4.6], [5.2, 4.6], [4.8, 5], [0, 5]], { axis: 'z', n: 12, m: 'metal' })); if (belt) ammoBelt(k, [[3.2, 2, 14.4], [6.6, 1.8, 14.4], [8.4, -3, 14.8], [8, -belt * .55, 14], [6.6, -belt, 12.6]]); if (st) sling(k, -20, -4.4, 72, -2.6, 26, st, 2.6, 3)
  } },
  /** FG 42 of the paratroopers: a slanted grip, the magazine out to the left, a wooden hand guard, legs in front and a ringed muzzle. scoped: with its ZF 4. */
  fg42: { len: 97, butt: [0, -2.4, -36], grip: { at: [0, -8, -6.6], bar: [0, .8, .6], thick: 1.8 }, grip2: { at: [0, -1.4, 26], thick: 2.6 }, muzzle: 62, draw(k, { scoped = false } = {}) {
    side(k, [[-36, 3.6], [-34, 3.8], [-26, 2.4], [-14, 2], [-14, -3], [-24, -4.4], [-32, -8.6], [-36, -9.4]], 3.8, 'frame', { b: .9 }); side(k, [[-15, 2.2], [18, 2.4], [18, -3.4], [-15, -3.4]], 4, 'metal', { b: .6 }); handle(k, -3.2, -13.6, { z: -5, back: 6, l: 4.2, m: 'metal' }); wood(k, [[14, 1.6, -4, 2.6, 2.6], [24, 1.4, -3.8, 2.6, 2.6], [32, 1.2, -3.2, 2.2, 2.6]])
    k.at(7.4, .2, 9, () => k.box(11, 2.4, 7, { m: 'metal', b: .4 }), [0, .06, 0]); pipe(k, 30, 52, 1.05); k.one(() => { for (let i = 0; i < 5; i++) turned(k, [[1.1, 52 + i * 2], [1.8, 52.3 + i * 2], [1.8, 53.3 + i * 2], [1.1, 53.7 + i * 2]]) }); pipe(k, 34, 50, .7, 'metal', -2.4); bipod(k, -1.4, 34, 22, { shut: true }); frontSight(k, 48, .8, 4); block(k, 0, 3.6, -6, 1.6, 3, 1.4); guard(k, -3.2, { deep: 3, z1: 4.6 }); if (scoped) scope(k, 6.4, 3, 24); sling(k, -26, -5, 34, -3.4, 9, 'metal', 1.8)
  } },
  /** Panzerschreck: a stovepipe of 1.64 m with a square shield and a small window in it, a wire bow under the muzzle. bare: the first one without the shield. */
  panzerschreck: { len: 164, grip: { at: [0, -11, -2], bar: [0, .98, .2], thick: 1.8 }, grip2: { at: [0, -10.6, 12], bar: [0, 1, 0], thick: 1.7, back: [1, 0, 0], pole: [.8, -.8, -.2] }, muzzle: 78, shoulder: -20, draw(k, { bare = false } = {}) {
    const m = 'panel'; turned(k, [[4.3, -84], [5.0, -86], [5.3, -86], [5.0, -83], [5.0, 77], [5.3, 77.4], [5.3, 78], [4.5, 78], [4.5, 70], [0, 70]], m, { n: 18 }); k.lathe([[0, -78], [4.3, -78], [4.3, -84]], { axis: 'z', n: 14, m: 'ink' }); handle(k, -4.6, -16, { z: -2, back: 1, l: 3.4 }); side(k, [[10.4, -4.8], [13.4, -4.8], [13.4, -16], [10.4, -16]], 2.6, 'frame'); guard(k, -4.8, { z0: 0, z1: 9, deep: 5.4 }); side(k, [[-26, -4], [-14, -4], [-16, -9], [-24, -9]], 5, 'frame', { b: .8 })
    k.tube([[2.6, -4.2, 76], [3, -11, 74], [-3, -11, 74], [-2.6, -4.2, 76]], .5, { m: 'metal', n: 5, step: 3 }); k.tube([[-2, -4.6, -84], [-2.4, -11, -80], [2.4, -11, -80], [2, -4.6, -84]], .5, { m: 'metal', n: 5, step: 3 }); block(k, 4.8, 3.6, 60, .8, 4, 1.4); block(k, 4.8, 4, 26, .8, 4, 1.4); for (const z of [-60, 44]) turned(k, [[5, z - 1], [5.5, z - .8], [5.5, z + .8], [5, z + 1]], 'metal', { n: 18 })
    if (!bare) { k.at(7.6, 2, 24, () => k.at(0, 0, 0, () => k.plate([[-12.5, -21], [9, -21], [15, -15], [15, 16], [11, 21], [-12.5, 21], [-12.5, 6], [-7.6, 6], [-7.6, -3], [-12.5, -3]].map(([x, z]) => [x, z]), .8, { m, b: .2, low: true }), [PI / 2, 0, 0])); k.at(10, 11, 25, () => { k.box(8.6, 7, .7, { m: 'metal', b: .2 }); k.box(6.4, 4.8, 1, { m: 'glass', b: 0 }) }) } sling(k, -40, -5, 40, -5, 10, 'metal')
  } },
  /** Panzerfaust: a thin pipe with a fat head, a sight that folds up. size: '30' or '60' the common ones, '30k' the small one. */
  panzerfaust: { len: 104, grip: { at: [0, -1.2, -4], bar: [0, .1, 1], thick: 2.2, back: [-.8, -.6, 0], pole: [-.7, -1, .1] }, grip2: { at: [0, -1, 18], thick: 2.2 }, muzzle: 56, shoulder: -30, trigger: false, draw(k, { size = '60', head = 'main' } = {}) {
    const q = size === '30k' ? .68 : 1; turned(k, [[1.7, -46], [2.3, -48], [2.3, 31], [1.8, 31]], head, { n: 12 }); k.lathe([[0, -42], [1.7, -42], [1.7, -46]], { axis: 'z', n: 10, m: 'ink' }); turned(k, [[1.6, 29], [2.4, 32], [6.6 * q, 38], [7.4 * q, 41], [7.4 * q, 43.4], [6.4 * q, 48], [3.4 * q, 54.6], [2.2, 55.4], [0, 56]], head, { n: 18 }); turned(k, [[7.3 * q, 41], [7.7 * q, 41.2], [7.7 * q, 42.4], [7.3 * q, 42.6]], 'metal', { n: 18 })
    side(k, [[-5, 2.2], [9, 2.2], [8, 3.8], [-3, 3.8]], 2, 'metal'); k.at(0, 7.4, 7, () => { k.box(1.8, 8, .5, { m: 'metal', b: .1 }); for (const y of [-1, 1.4]) k.at(0, y, .3, () => k.box(.8, 1.1, .1, { m: 'ink', b: 0 })) }, [-.2, 0, 0])
  } },
  // ---------------------------------------------------------------- Soviet Union
  /** Mosin-Nagant M91/30: the longest rifle, wood almost to the muzzle, a straight bolt and a small pointed magazine. carbine: the M44, a cut down one with a bayonet folded along its side. bayonet: the four-edged spike. scoped: the sniper's, its bolt bent down. */
  mosin: { len: 123, butt: [0, -11, -33], grip: { at: [0, -7, -9], bar: [0, .76, .65], thick: 2 }, grip2: { at: [0, -1.6, 27], thick: 2.1 }, muzzle: 90, draw(k, { carbine = false, bayonet = false, scoped = false } = {}) {
    const e = carbine ? 50 : 78; wood(k, [[-32.6, -6.4, -16.6, 1.8], [-31, -6, -16.4, 2.1], [-24, -5.1, -14.5, 2.1], [-17, -4.6, -12.3, 2.0], [-12, -4.5, -10.6, 1.85], [-8.5, -4.8, -9.4, 1.75], [-4, -3, -7.6, 1.95], [2, -1.4, -6, 2.2], [16, -.2, -5.2, 2.2], [28, .1, -4.3, 2.05], [42, 0, -3, 1.9], [e, -.2, -2.5, 1.6]]); plate(k, -32.9, -6.2, -16.7, 3.9)
    side(k, [[-9, -1.6], [-8, 0], [-4, .8], [16, .9], [16, -1], [-4, -2]], 2.7, 'metal'); bolt(k, .2, -1.6, scoped); block(k, 0, .8, 5, 1.6, .6, 7, 'ink'); side(k, [[3, -5.8], [14, -5.4], [12.4, -8.4], [6, -9.6], [3.4, -8.6]], 2, 'metal'); guard(k, -6.6, { deep: 2.8, z1: 4.4 })
    wood(k, [[22, 1.3, -.4, 1.5, 2.3], [50, 1.1, -.5, 1.45, 2.3], [e - 1, 1.0, -.5, 1.35, 2.3]].filter(([z]) => z < e)); side(k, [[17, .8], [29, .8], [28, 2.2], [19, 1.9]], 1.8, 'metal'); for (const z of carbine ? [30, 46] : [38, 68]) k.at(0, -1, z, () => k.box(3.9, 4.6, 1.5, { m: 'metal', b: .5 })); pipe(k, e - 2, carbine ? 69 : 90, .95); if (!carbine) pipe(k, e, 86, .4, 'metal', -1.8, 6); frontSight(k, carbine ? 65 : 86, .8, 2, 'metal', true)
    if (carbine) { k.at(-2.2, -.6, 44, () => k.lathe([[0, -22], [.5, -20], [.7, 14], [0, 20]], { axis: 'z', n: 4, m: 'metal' })) } if (bayonet) k.at(-1.6, -.4, 0, () => { k.lathe([[0, 84], [.9, 84.4], [.75, 92], [.5, 126], [0, 129]], { axis: 'z', n: 4, m: 'metal' }) }); if (scoped) scope(k, 5.6, 3, 28, { x: .6 }); sling(k, -25, -10, 40, -2.4, 6, 'trim')
  } },
  /** SVT-40: a self-loading rifle, slim wood, a steel cover full of holes in front, a ten round box and slots at the muzzle. */
  svt40: { len: 122, butt: [0, -7.4, -34], grip: { at: [0, -5.6, -10], bar: [0, .76, .65], thick: 1.9 }, grip2: { at: [0, -.4, 30], thick: 2.3 }, muzzle: 88.5, draw(k, { scoped = false } = {}) {
    wood(k, [[-34, -2.5, -12.8, 1.8], [-32.4, -2.3, -12.9, 2.1], [-26, -2.1, -12.6, 2.1], [-20, -2, -10.4, 2.0], [-14, -2, -8.8, 1.85], [-10, -2.4, -8, 1.8], [-5, -1.6, -5.4, 1.95], [2, -.6, -5, 2.2], [20, .2, -4, 2.2], [34, .3, -2.8, 2.05], [51, .3, -2.4, 1.8]]); plate(k, -34.2, -2.4, -13, 3.9)
    side(k, [[-7, -1], [-5, 1.6], [-1, 2.3], [15, 2.3], [15, -.6], [-7, -1.6]], 3, 'metal'); block(k, 0, 2, 6, 1.8, .6, 7, 'ink'); wood(k, [[15.4, 2.3, -.4, 1.8, 2.5], [34, 2.6, -.5, 1.8, 2.5], [51, 2.4, -.5, 1.7, 2.5]]); wood(k, [[51, 2.4, -2.2, 1.75, 2.6], [70, 2.1, -1.6, 1.5, 2.6]], { m: 'metal' }); for (const z of [54, 58, 62, 66]) slot(k, 1.62, .5, z, 1.3, 1.8)
    mag(k, [[14.6, -4.4, 4.2], [14.8, -11.4, 3.8]], 2.6); pipe(k, 69, 88.5, .9); turned(k, [[.9, 77], [1.45, 77.4], [1.45, 87.6], [.9, 88]]); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, 1.3, 79.4 + i * 2, () => k.box(2, .5, .7, { m: 'ink', b: 0 })) }); frontSight(k, 75, .8, 2.6, 'metal', true); side(k, [[17, 2.4], [27, 2.6], [26, 4], [19, 3.6]], 1.7, 'metal'); guard(k, -5, { deep: 3, z1: 4.6 }); if (scoped) scope(k, 6.2, 2, 20); sling(k, -25, -12, 50, -2.6, 6, 'frame')
  } },
  /** PPSh-41: a wooden stock under a square steel barrel cover with slots, cut off at a slant in front, and the round drum. box: the bent magazine instead. */
  ppsh41: { len: 84, butt: [0, -10.8, -33.5], grip: { at: [0, -7, -9], bar: [0, .78, .62], thick: 2 }, grip2: { at: [0, -5.6, 9.4], bar: [0, .3, .95], thick: 2.2, back: [.2, -.95, 0] }, muzzle: 50.6, draw(k, { box = false } = {}) {
    wood(k, [[-33.4, -5.9, -16.6, 1.9], [-32, -5.3, -17, 2.2], [-25, -4.4, -15.4, 2.2], [-18, -3.7, -12.6, 2.1], [-13, -3.6, -10.8, 1.95], [-9.5, -3.8, -10.4, 1.9], [-6.5, -1.8, -7.2, 2.0], [-3, .4, -5.8, 2.2], [12, .3, -5.6, 2.3]]); plate(k, -33.8, -5.7, -17, 4.2)
    side(k, [[-6, .2], [-4.6, 2.2], [13, 2.4], [13, -.6], [-6, -.6]], 3.8, 'metal', { b: .8 }); side(k, [[11.6, 2.2], [47, 2], [51, 2], [47.4, -1.9], [23, -2], [21, -3.4], [11.6, -3.4]], 3.9, 'metal', { b: .7 })
    k.one(() => { for (const z of [25.4, 31.6, 37.8]) k.mirror(() => k.at(1.96, .2, z, () => k.lathe([[1, 0], [1, .1], [0, .1]], { axis: 'x', n: 8, m: 'ink' }), [0, 0, 0], [1, .75, 2.5])); for (const z of [28, 34, 40]) k.at(0, 2.0, z, () => k.lathe([[1, 0], [1, .1], [0, .1]], { n: 8, m: 'ink' }), [0, 0, 0], [.7, 1, 2]) }); k.mirror(() => k.at(1.97, 0, 45.6, () => k.box(.2, 1.7, 1.7, { m: 'ink', b: 0 }))); k.at(0, 0, 49, () => k.box(2.4, 2, .9, { m: 'ink', b: 0 }), [-.75, 0, 0])
    if (box) mag(k, [[17.6, -3, 2.3], [18.4, -12, 2.2], [20.6, -21, 2.1]], 2.6); else k.at(0, -9.4, 17.6, () => { k.lathe([[0, -2.7], [6.6, -2.7], [7.2, -2.2], [7.2, -.4], [6.9, -.2], [6.9, .2], [7.2, .4], [7.2, 2.2], [6.6, 2.7], [0, 2.7]], { axis: 'z', n: 20, m: 'metal' }); k.at(0, 0, 2.6, () => turned(k, [[2.2, 0], [2, .6], [0, .8]])) })
    block(k, 0, 3, 5, 2, 1.6, 2.6); frontSight(k, 43, 2, 2.4, 'metal', true); block(k, -2.6, 1.2, 9, 1.8, 1.2, 1.4); guard(k, -5.6, { deep: 3, z1: 5.4 }); sling(k, -22, -13.6, 26, -2.2, 9, 'trim', 1.6)
  } },
  /** PPS-43: all pressed steel, a pistol grip, a bent magazine, slots in the barrel cover and a folding stock. shut: folded over its top. */
  pps43: { len: 82, butt: [0, -2.4, -36], grip: { at: [0, -9, -6.6], bar: [0, .97, .22], thick: 1.8 }, grip2: { at: [0, -5.4, 20], bar: [0, 1, -.2], thick: 2, back: [1, -.2, 0], pole: [.7, -.9, -.2] }, muzzle: 46, draw(k, { shut = false } = {}) {
    side(k, [[-14, 1.6], [-12, 2.2], [20, 2.2], [20, -3.8], [-10, -4], [-14, -2]], 3.8, 'metal', { b: .8 }); side(k, [[19, 1.8], [42, 1.6], [46.6, .6], [46.6, -.8], [42, -1.8], [19, -2]], 3.4, 'metal', { b: .7 }); for (const z of [24, 29, 34]) slot(k, 1.7, .1, z, 1.3, 3.4); side(k, [[-9.4, -3.6], [-4.4, -3.6], [-5.4, -15.4], [-10, -15.6]], 3, 'frame', { b: .7 }); side(k, [[16, -3.4], [23.4, -3.4], [24, -6.6], [17, -6.8]], 3.2, 'metal'); mag(k, [[20.6, -6, 2.5], [22.4, -14, 2.4], [26, -22, 2.3]], 2.6)
    if (shut) { k.mirror(() => k.at(1.4, 3.1, 4, () => k.box(.6, 1, 30, { m: 'metal', b: 0 }))); side(k, [[18, 3.8], [20, 3.8], [20.6, 1], [19.4, 1]], 3.4, 'metal') } else { k.mirror(() => k.at(1.4, -.4, -23.6, () => k.box(.6, 1.2, 22, { m: 'metal', b: 0 }), [-.05, 0, 0])); side(k, [[-36.6, 2], [-35, 2], [-34.4, -2], [-35.4, -8], [-36.6, -8]], 3.4, 'metal') } frontSight(k, 41, 1.4, 2.4, 'metal', true); block(k, 0, 3, 7, 2, 1.6, 2.4); guard(k, -4, { deep: 3, z1: 4.8, z0: -4 }); sling(k, -14, -1, 22, -2, 12, 'trim', 2.2)
  } },
  /** DP-28: the flat round pan on top, a long barrel in a slotted jacket with a cone at its end, a butt like that of a hunting gun. legs: 'open' or 'shut'. */
  dp28: { len: 127, butt: [0, -9, -38], grip: { at: [0, -6, -8.6], bar: [0, .78, .62], thick: 2.1 }, grip2: { at: [0, -2.4, 30], thick: 2.6 }, muzzle: 89, draw(k, { legs: bi = 'shut' } = {}) {
    wood(k, [[-38, -4, -15.6, 1.9], [-36, -3.8, -15.4, 2.2], [-28, -3, -13.6, 2.3], [-20, -2.8, -12.4, 2.2], [-14, -2.6, -8, 2.0], [-8, -1.8, -6.4, 2.0], [-3, -.6, -5.4, 2.1]]); plate(k, -38, -3.8, -15.7, 4); side(k, [[-6, .4], [-3, 2.6], [30, 2.6], [31, -3.4], [3, -4.4], [-6, -4]], 4.2, 'metal', { b: .6 }); k.at(0, 4.6, 14, () => { k.lathe([[0, -1.8], [10, -1.8], [14.6, -1], [14.8, -.2], [14, 1], [6, 2], [2.6, 2.2], [2.4, 3], [0, 3]], { n: 26, m: 'metal', hi: [3] }); k.one(() => k.around(12, () => k.at(0, 1.62, 9.6, () => k.box(.5, .2, 6, { m: 'ink', b: 0 }), [.13, 0, 0]))) })
    turned(k, [[2.2, 30.6], [2.5, 31], [2.5, 63], [2.0, 64], [1.2, 65], [1.1, 80], [1.3, 81], [2.1, 88.4], [2.1, 89], [1.3, 89], [1, 85], [0, 85]], 'metal', { n: 12 }); for (const z of [36, 43, 50, 57]) slot(k, 2.36, .4, z, 1.3, 4.4); pipe(k, 30, 60, .95, 'metal', -3.2); frontSight(k, 62, 2.2, 3); block(k, 0, 4, 0, 2, 3, 3); if (bi) bipod(k, -2, bi === 'shut' ? 58 : 61, 30, { shut: bi === 'shut' }); guard(k, -4.4, { deep: 3, z1: 5 }); sling(k, -26, -13, 34, -4, 7, 'trim')
  } },
  /** PTRS-41: an anti-tank rifle longer than its man: a wooden butt with a pistol grip, a box under it, a carrying handle, two legs, and a very long barrel. simonov: false is the PTRD, a plain single-shot tube. */
  ptrs: { len: 210, butt: [0, -4, -42], grip: { at: [0, -8.6, -6], bar: [0, .94, .34], thick: 2 }, grip2: { at: [0, -2.4, 26], thick: 2.6 }, muzzle: 166, draw(k, { simonov = true } = {}) {
    side(k, [[-42, 2], [-40, 2.2], [-28, 1], [-10, 0], [-10, -4], [-24, -6], [-34, -10.4], [-42, -11]], 4.2, 'frame', { b: .9 }); block(k, 0, -4.4, -43, 4.6, 13, 2.4); side(k, [[-12, 2.6], [34, 2.6], [34, -3.4], [-6, -4.4], [-12, -3]], 4.4, 'metal', { b: .7 }); handle(k, -4, -15, { z: -5, back: 3 }); if (simonov) { side(k, [[14, -3.4], [27, -3.4], [26, -11], [16, -9.6]], 3.4, 'metal'); wood(k, [[34, 2, -3.6, 2.4, 2.6], [50, 1.8, -3, 2.2, 2.6]]); pipe(k, 48, 74, .9, 'metal', 2.6) } else bolt(k, 0, 2)
    turned(k, [[0, 32], [1.7, 32], [1.5, 100], [1.3, 158], [2.2, 158.4], [2.2, 166], [1.0, 166], [1.0, 164], [0, 164]], 'metal', { n: 10 }); k.tube([[0, 2.4, 40], [0, 8, 41], [0, 8, 50], [0, 2.4, 51]], .8, { m: 'frame', n: 6, step: 3 }); bipod(k, -2, 60, 30, { shut: true }); frontSight(k, 150, 1.2, 3); block(k, -2, 4.4, 8, 1.6, 4, 2); guard(k, -4.2, { deep: 3, z1: 5 })
  } },
  // ---------------------------------------------------------------- Britain
  /** Lee-Enfield No. 4: a full wooden body, a ten round box before the trigger, a small aperture sight at the back, and a short piece of bare barrel with eared sight. no1: the older No. 1 Mk III whose snub nose has no bare barrel. bayonet: the spike. scoped: the sniper's with a cheek rest. */
  no4: { len: 113, butt: [0, -11, -33], grip: { at: [0, -6.6, -9], bar: [0, .76, .65], thick: 2 }, grip2: { at: [0, -1.2, 28], thick: 2.5 }, muzzle: 80, draw(k, { no1 = false, bayonet = false, scoped = false } = {}) {
    wood(k, [[-32.6, -5.4, -16.4, 1.9], [-31, -4.6, -16.4, 2.2], [-24, -3.9, -14.3, 2.2], [-17, -3.5, -11.2, 2.05], [-11.5, -3.3, -9.6, 1.85], [-8.5, -3.2, -9, 1.8], [-5.5, -1.8, -7, 1.9]]); plate(k, -32.9, -5.2, -16.5, 4.2); side(k, [[-6.6, -1.6], [-5, 1.4], [-1, 2], [14, 2.1], [14, -3], [3, -5.6], [-3, -6.6], [-6.6, -5]], 3.5, 'metal', { b: .5 }); block(k, 0, 3.6, no1 ? 26 : -3.4, 2.2, 3.2, 1.2); bolt(k, .4, -1.2); block(k, 0, 1.6, 7, 1.9, .8, 7, 'ink'); block(k, 0, 2.6, 9.6, 3.4, 1, 1.6)
    side(k, [[3.4, -4.6], [14, -4], [13.6, -8], [5.4, -10]], 2.7, 'metal'); guard(k, -6.2, { deep: 2.8, z1: 4.2, z0: -4 }); wood(k, [[13, 1, -5.4, 2.4, 2.8], [22, .8, -4.6, 2.4, 2.8], [36, .6, -4.1, 2.25, 2.8], [50, .4, -3.5, 2.05, 2.8], [63.6, .2, -3.2, 1.9, 2.8]]); wood(k, [[14.2, 2.2, -.4, 2, 2.4], [30, 2.2, -.5, 2, 2.4], [48, 2.0, -.6, 1.9, 2.4], [63.6, 1.9, -.6, 1.8, 2.4]]); for (const z of [21.6, 43.4]) k.at(0, -1.2, z, () => k.box(4.9, 6.4, 1.5, { m: 'metal', b: .7 }))
    if (no1) { side(k, [[62, 2.4], [74, 2.4], [75, 1], [75, -3.4], [68, -4], [62, -3.6]], 4, 'metal', { b: .8 }); pipe(k, 74, 76, .9) } else { side(k, [[61.6, 2.3], [66, 2.2], [66, -3.2], [61.6, -3.6]], 4.1, 'metal', { b: .7 }); pipe(k, 65, 80, 1.05); turned(k, [[1.05, 74], [1.5, 74.2], [1.5, 77.4], [1.05, 77.6]]) } frontSight(k, no1 ? 72 : 70.4, 1.2, 2.8)
    if (bayonet) k.at(0, -.6, 0, () => turned(k, [[0, 74], [1.3, 74.2], [1.3, 79], [.7, 79.6], [.6, 98], [0, 100.6]], 'metal', { n: 6 })); if (scoped) { scope(k, 6, 5, 28, { x: .4 }); block(k, 0, -2.8, -22, 3.6, 2, 13, 'frame') } sling(k, -24, -14, 43, -4.4, 5, 'trim')
  } },
  /** Sten Mk II: a plain pipe, the magazine straight out to the left, a stock that is one bent tube with a plate. mk5: the later one with wooden butt and grip. */
  sten: { len: 76, butt: [0, -6.4, -33], grip: { at: [0, -5.4, -7], bar: [0, .7, .7], thick: 1.6 }, grip2: { at: [0, -.6, 18], thick: 2.6 }, muzzle: 43, draw(k, { mk5 = false } = {}) {
    turned(k, [[0, -11], [2.2, -11], [2.45, -10.6], [2.45, 23], [2.2, 23.2], [2.6, 23.6], [2.6, 32], [1.6, 32.8], [1.0, 33], [1.0, 43], [.6, 43], [.6, 42], [0, 42]], 'metal', { n: 14 }); side(k, [[-5, -1.6], [9, -1.6], [9, -4.8], [-5, -4.8]], 2.8, 'metal'); k.at(6.4, 0, 20.4, () => { k.at(-2.6, 0, 0, () => k.box(4.6, 3.6, 6.4, { m: 'metal', b: .5 })); k.at(8.4, 0, 0, () => k.box(18, 2.4, 3.6, { m: 'metal', b: .3 })) }, [0, .02, -.02])
    k.one(() => { for (const a of [.6, 2.1, 3.7, 5.2]) k.at(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 28, () => k.lathe([[.9, .36], [0, .36]], { n: 7, m: 'ink' }), [0, 0, a - PI / 2]) }); k.at(-2.46, .9, 6, () => k.box(.2, 1, 14, { m: 'ink', b: 0 })); block(k, -3.4, .9, 9, 2.2, 1.1, 1.3); guard(k, -4.6, { deep: 2.8, z1: 4, z0: -3.4 })
    if (mk5) { wood(k, [[-33, -3, -13, 1.7], [-31, -2.6, -13, 2], [-22, -1.8, -9, 1.9], [-11, -1.6, -5, 1.7]]); handle(k, -4.4, -13.6, { z: -5.6, back: 2 }) } else { k.tube([[0, -1.6, -10], [0, -4.4, -14], [0, -6.4, -32]], 1.05, { m: 'metal', n: 7, step: 3 }); side(k, [[-33.8, -.6], [-32.4, -.6], [-32.4, -12.6], [-33.8, -12.6]], 2.8, 'metal'); side(k, [[-9.4, -1], [-12, -4], [-9, -8.4], [-6, -4.6]], 1.4, 'metal') } frontSight(k, 31, 2.4, 1.6); block(k, 0, 3, -9.4, 2, 1.6, 1)
  } },
  /** Bren: the bent magazine on top, a handle on the barrel, a cone at the muzzle, a wooden butt. legs: 'open' or 'shut'. */
  bren: { len: 115, butt: [0, -6, -38], grip: { at: [0, -8, -6], bar: [0, .92, .4], thick: 1.8 }, grip2: { at: [0, -3.4, 28], thick: 2.3 }, muzzle: 77, draw(k, { legs: bi = 'shut' } = {}) {
    wood(k, [[-38, 1, -11.6, 2.0], [-36, 1.2, -11.8, 2.4], [-28, .8, -9, 2.3], [-20, .4, -7, 2.2], [-14, .2, -5.6, 2.1]]); plate(k, -38, 1.2, -12, 4.4); side(k, [[-16, 1.8], [30, 2.2], [32, 1], [32, -4.6], [6, -5.4], [-16, -4]], 4.2, 'metal', { b: .6 }); handle(k, -4.6, -14, { z: -5, back: 3.6, l: 3.8 }); guard(k, -4.8, { deep: 3, z1: 4.8, z0: -2.6 })
    side(k, [[13, 1.6], [23, 1.6], [23, 4.6], [13, 4.6]], 4, 'metal'); mag(k, [[18.4, 4, 3.6], [19.6, 12, 3.4], [22.6, 19.6, 3.2], [27, 26, 3.1]], 2.8); turned(k, [[0, 30], [1.9, 30], [1.5, 40], [1.25, 68], [1.5, 69], [2.3, 76], [2.3, 77], [1.3, 77], [1, 73], [0, 73]], 'metal', { n: 12 }); pipe(k, 31, 56, 1.0, 'metal', -3.2); block(k, 0, -1.6, 55, 2.6, 5, 2.4)
    k.tube([[0, 1.4, 34], [-2, 4.4, 33], [-3, 6, 30]], .6, { m: 'metal', n: 6, step: 2 }); k.at(-3.4, 6.4, 27, () => turned(k, [[0, -6], [1.2, -6], [1.5, 0], [1.2, 5], [0, 5]], 'frame')); block(k, 1.6, 4.2, 2, 1.2, 5.4, 3); frontSight(k, 66, 1.2, 4); if (bi) bipod(k, -3.2, bi === 'shut' ? 54 : 56, 29, { shut: bi === 'shut' }); sling(k, -28, -9.4, 30, -5, 8, 'trim')
  } },
  /** PIAT: a fat tube with a thick pad behind, a large trigger bow, one leg, and an open trough in front. bomb: with the bomb in it. */
  piat: { len: 99, butt: [0, -1, -40], grip: { at: [0, -8.6, -3], bar: [0, .96, .27], thick: 1.8 }, grip2: { at: [0, -3.4, 18], thick: 3.1 }, muzzle: 60, trigger: false, draw(k, { bomb = true } = {}) {
    const m = 'panel'; turned(k, [[0, -36], [2.4, -36], [3.3, -34], [3.3, 40], [2.4, 41], [0, 41]], m, { n: 16 }); side(k, [[-41, 7.6], [-37.6, 7.6], [-36.4, 2], [-36.4, -3], [-37.6, -8.4], [-41, -8.4]], 5.4, 'trim', { b: 1.2 }); turned(k, [[3.3, -28], [3.8, -27.4], [3.8, -15], [3.3, -14.6]], 'trim', { n: 16 })
    surf(k, (p, q) => { const a = lerp(-.2, PI + .2, q); return [Math.cos(a) * 4.4, -Math.sin(a) * 4.4 + .4, lerp(38, 58, p)] }, { m, ps: 1, qs: 10, turn: true }); surf(k, (p, q) => { const a = lerp(-.2, PI + .2, q); return [Math.cos(a) * 4.0, -Math.sin(a) * 4.0 + .4, lerp(38, 58, p)] }, { m: 'metal', ps: 1, qs: 10 }); turned(k, [[4.0, 57], [4.7, 57.2], [4.7, 58.6], [4.0, 58.8]], m, { n: 16 }); handle(k, -3, -14, { z: -2.6, back: 1.6, l: 3.4, m: 'metal' }); k.tube([[0, -3.2, 12], [0, -10, 11], [0, -13, 6], [0, -13.6, -4]], .5, { m: 'metal', n: 5, step: 3 }); k.tube([[0, -3.2, 4], [0, -8, 3], [0, -11.4, 1]], .6, { m: 'metal', n: 5, step: 2 })
    k.at(0, -3.4, 26, () => { k.lathe([[.8, -18], [.8, 0]], { n: 6, m: 'metal' }); k.at(0, -18, 0, () => k.box(7, 1.6, 4.6, { m: 'metal', b: .3 })) }, [-.1, 0, 0]); block(k, 2.4, 4.8, 8, 1, 5, 1.6); block(k, 2.4, 5, 34, 1, 5.6, 1.6); if (bomb) { turned(k, [[0, 41], [1.6, 41], [1.6, 50], [4.0, 55], [4.1, 60], [2.6, 65], [.8, 70], [.8, 74], [0, 74]], 'main', { n: 14 }) } sling(k, -34, -3, 24, -3.4, 7, 'trim')
  } },
  /** Boys anti-tank rifle: a long bolt rifle with a box on top, a padded butt, one leg and a round muzzle brake. */
  boys: { len: 158, butt: [0, -4, -42], grip: { at: [0, -8.6, -5.4], bar: [0, .94, .34], thick: 1.9 }, grip2: { at: [0, -2, 26], thick: 2.6 }, muzzle: 116, draw(k) {
    side(k, [[-42, 2.4], [-12, 1.4], [-12, -4], [-24, -5.4], [-34, -10], [-42, -10.6]], 4.2, 'frame', { b: .9 }); block(k, 0, -4, -43.6, 5.4, 14, 4, 'trim', { b: 1.2 }); side(k, [[-14, 2], [36, 2.4], [38, -3.6], [-14, -4]], 4.4, 'metal', { b: .7 }); handle(k, -3.6, -14.6, { z: -4.4, back: 3 }); block(k, 0, 7.4, 17, 3.6, 11, 11); bolt(k, .4, -3); turned(k, [[0, 36], [1.9, 36], [1.6, 60], [1.4, 108], [2.7, 108.4], [2.7, 116], [1.2, 116], [1.2, 113], [0, 113]], 'metal', { n: 12 })
    k.at(0, -3, 34, () => { k.mirror(() => k.tube([[.8, 0, 0], [2.4, -14, 0], [4, -24, 0]], .7, { m: 'metal', n: 5, step: 2 })); k.at(0, -24, 0, () => k.box(10, 1.4, 4, { m: 'metal', b: .3 })) }); frontSight(k, 100, 1.4, 3, 'metal'); guard(k, -3.8, { deep: 3, z1: 5 }); k.tube([[-1, 2, 40], [-4, 5, 41], [-4, 5, 48], [-1, 2, 49]], .8, { m: 'metal', n: 6, step: 3 })
  } },
  // ---------------------------------------------------------------- pistols: one hand
  /** Pistols. of: 'colt' (M1911), 'p38', 'luger', 'tt33', 'webley' or 'nagant'. For a man with only a pistol: pose 'pistol'. */
  pistol: { len: 21, grip: { at: [0, -5.4, -4.2], bar: [0, .97, .26], thick: 1.5 }, grip2: { at: [.6, -7, -2.4], bar: [0, .97, .26], thick: 2.7, back: [1, -.15, 0], pole: [1, -.8, -.1] }, muzzle: 12, draw(k, { of = 'colt', wood: w = 'frame' } = {}) {
    const g = (y = -1.6, b = 1.8) => handle(k, y, -11, { z: -3.8, back: b, l: 4.2, th: 2.8, m: w })
    if (of === 'webley' || of === 'nagant') { g(-1, 2.4); side(k, [[-5, 1.6], [2, 2], [12, 1.6], [12, 0], [3, -2.4], [-5, -2]], 1.6, 'metal'); turned(k, [[0, -.6], [2.1, -.4], [2.1, 3.4], [0, 3.6]], 'metal', { n: 8 }); pipe(k, 3, 13, .8, 'metal', .8) } else if (of === 'luger') { g(-1.4, 3); side(k, [[-5, 1.6], [-3, 2.2], [4, 1.8], [5, -1.6], [-4, -1.8]], 2.2, 'metal'); pipe(k, 4, 13, .75, 'metal', .7); k.at(0, 1.4, -2.6, () => k.lathe([[0, -1.7], [1.1, -1.7], [1.1, 1.7], [0, 1.7]], { axis: 'x', n: 8, m: 'metal' })) } else { g(); side(k, [[-6, 1.7], [12, 1.7], [12, -.9], [-5, -1]], 2.4, 'metal'); side(k, [[-5, -.8], [8, -.8], [7, -2.2], [-5, -2.2]], 2.0, 'metal'); if (of === 'p38') pipe(k, 11, 14, .7, 'metal', .5) } guard(k, -1.8, { z0: -1.4, z1: 3.4, deep: 2.4 })
  } },
}
/** A skin over rings of corners, flat between them. */
function skinOf(k, rings, m) { const n = rings[0].length; free(k, m, () => { for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) k.quad(rings[i][(j + 1) % n], rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % n]); for (const [r, f] of [[rings[0], 1], [rings[rings.length - 1], -1]]) for (let j = 1; j + 1 < n; j++) { if (f > 0) k.tri(r[0], r[j], r[j + 1]); else k.tri(r[0], r[j + 1], r[j]) } }) }
// every gun takes { strap }: the slot of its sling, or null for none
for (const g of Object.values(guns)) { const draw = g.draw; g.draw = (k, o = {}) => { const was = k.strap; k.strap = o.strap; draw(k, o); k.strap = was } }
/** A belt of cartridges through points, in centimetres: brass, with darker links. The tips look to side: 1 or -1. */
export function ammoBelt(k, pts, { m = 'trim', tip = 'metal', step = 2.5, l = 6.6, side: s = 1, out } = {}) {
  const at = t => smooth(pts, t); let len = 0, was = at(0); for (let i = 1; i <= 40; i++) { const p = at(i / 40); len += Math.hypot(...sub(p, was)); was = p }
  const n = Math.max(2, Math.round(len / step)), wide = Array.from({ length: 9 }, (_, i) => { const p = at(i / 8), d = unit(sub(at(Math.min(1, i / 8 + .02)), at(Math.max(0, i / 8 - .02)))), z = out ? unit(cross(out(p), d)) : unit(cross([d[1] < -.5 ? 1 : 0, d[1] < -.5 ? 0 : 1, 0], d)); return [p.map((x, j) => x - z[j] * l * .1 * s), unit(cross(z, d))] }); ribbon(k, wide, 2, .5, { m: tip }); k.one(() => { for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), d = unit(sub(at(Math.min(1, t + .01)), at(Math.max(0, t - .01)))), z = out ? unit(cross(out(p), d)).map(x => x * s) : unit(cross([d[1] < -.5 ? 1 : 0, d[1] < -.5 ? 0 : 1, 0], d)).map(x => x * s), y = cross(z, d)
    set(k, p, d, y, z, () => { k.lathe([[0, -l * .5], [.95, -l * .5], [.95, l * .16], [.45, l * .3], [0, l * .56]], { axis: 'z', n: 5, m }) }) } })
}

// ================================================================ what hangs on him
/**
 * Everything below is drawn in centimetres around the middle of its upper edge: X goes to the right as you look at it, Y up, Z out of the cloth, and its back lies on z = 0. Put it on the man with hang(k, S, y, v, () => gear.canteen(k)),
 * or take a whole set for soldier(): ...webbing.us(), webbing.de(), webbing.su(), webbing.uk(). belt(k, S) gets the skirt of the coat (the belt is at y = -.12), chest(k, S) and back(k, S) the trunk (0 the waist, 2.3 the shoulder).
 */
export const BELT = -.12
/** The angle v that lies s of the way around a surface at the height y: 0 the front, .25 about his left side, .5 the back, below 0 to his right. Things spread evenly along a belt with it. */
export function around(S, y, s) {
  const u = S.to(y), n = 48, L = [0]; let was = S(u, 0); for (let i = 1; i <= n; i++) { const p = S(u, i / n * 2 * PI); L.push(L[i - 1] + Math.hypot(...sub(p, was))); was = p }
  const t = ((s % 1) + 1) % 1 * L[n]; let i = 0; while (i < n - 1 && L[i + 1] < t) i++; return (i + (t - L[i]) / (L[i + 1] - L[i])) / n * 2 * PI
}
/** Runs fn n times along a line of [y, v] places on a surface, X along the line and Z out of it: pockets of a bandolier. d: how far off, in centimetres. */
export function along(k, S, pts, n, fn, { d = 0, from = 0, to = 1 } = {}) {
  const at = t => { const [y, v] = pts.length > 2 ? smooth(pts, clamp(t, 0, 1)) : pts[0].map((x, j) => lerp(x, pts[1][j], t)), u = S.to(y); return [S(u, v, d * CM), S.normal(u, v)] }
  for (let i = 0; i < n; i++) { const t = lerp(from, to, n > 1 ? i / (n - 1) : .5), [p, z0] = at(t), x = unit(sub(at(t + .02)[0], at(t - .02)[0])), y = unit(cross(z0, x)); set(k, p, x, y, cross(x, y), () => fn(k, i), CM) }
}
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const sheet = (k, pts, z, h, m, o = {}) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b: Math.min(.3, h * .3), ...o }), [PI / 2, 0, 0])
const stud = (k, x, y, z, m = 'metal', r = .8) => k.at(x, y, z, () => k.lathe([[r, 0], [r * .8, .4], [0, .5]], { axis: 'z', n: 6, m }))
const boxed = (k, x, y, z, w, h, d, m, b = .4) => k.one(() => {
  k.lathe([[0, 0], [0, 0]], { m }); const R = (a, q) => [[x - a, y - h + (w / 2 - a), q], [x + a, y - h + (w / 2 - a), q], [x + a, y - (w / 2 - a), q], [x - a, y - (w / 2 - a), q]], A = R(w / 2, z), B = R(w / 2, z + d - b), C = R(w / 2 - b, z + d)
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.quad(A[i], A[j], B[j], B[i]); if (b) k.quad(B[i], B[j], C[j], C[i], undefined, undefined, 1) } k.quad(...C)
})
/** A soft bag, w wide, h high and d deep. e: how square it is. top: how much narrower it is above. */
export const sack = (k, w, h, d, { m = 'trim', e = 5, top = .9, low = .88, n = 12, id } = {}) => k.at(0, -h, d / 2, () => { const r = [[0, w * .5 * low, d * .36], [h * .1, w * .5, d * .49], [h * .5, w * .5, d * .53], [h * .88, w * .5 * lerp(1, top, .5), d * .47], [h, w * .5 * top, d * .34]]; if (id !== undefined) k.piece = id - 1; hide(k, form(r.map(([y, a, b]) => [0, y, 0, a, b, b, e])), { m, n, seg: 1 }) })
/** A bag with a flap over its front. flap: how far the flap comes down, straps: the x of the straps that close it, web: their slot, stud: its slot or null. round: how round the corners of the flap are. */
export function bag(k, w, h, d, { m = 'trim', lid = m, flap = .5, straps = [], web = m, buckle = 'metal', stud: st = null, e = 5, round: q = .12, point = 0, bw = 2.2, top = .94 } = {}) {
  sack(k, w, h, d, { m, e, top }); const W = w * .5 + .3, y = -h * flap, r = Math.min(w, h) * q
  k.at(0, .45, d * .5 - .1, () => k.box(w * top + .4, 1.1, d * .84, { m: lid, b: .3 })); sheet(k, [[-W * top, .9], [W * top, .9], [W, y * .5], [W, y + r], [W - r, y], [0, y - point], [-W + r, y], [-W, y + r], [-W, y * .5]], d * .98, .75, lid)
  for (const x of straps) { boxed(k, x, -h * .06, d + .55, bw, h * flap * .94 + 3.2, .5, web, 0); boxed(k, x, y + .4, d + .7, bw + 1.0, 1.9, .7, buckle, .15) } if (st) stud(k, 0, y + r * .6 + .8 - point * .5, d + .7, st)
}
/** A roll of cloth that lies across, l long and r thick, in centimetres around its middle: a tent cloth, a blanket, a cape. ties: where straps hold it, spots: camouflage, [slot, corners [x, angle]], x in centimetres. */
export function roll(k, l, r, { m = 'panel', ties = [-.6, .6], tie = 'metal', spots = [], n = 12 } = {}) {
  const c = CM; k.at(0, 0, 0, () => {
    const R = r * c, L = l * c, S = cloth(k, [[-L / 2, 0, R * .8, R * .8, R * .8, 2], [-L / 2 + .06, 0, R * .98, R * .98, R * .98, 2], [-L * .25, 0, R * 1.03, R, R, 2], [0, 0, R * .98, R * 1.02, R, 2], [L * .25, 0, R * 1.03, R, R * 1.02, 2], [L / 2 - .06, 0, R * .98, R * .98, R * .98, 2], [L / 2, 0, R * .8, R * .8, R * .8, 2]], { m, n, seg: 1, id: 71 })
    for (const [s, pts] of spots) patch(k, S, pts.map(([x, a]) => [clamp(x * c, -L / 2 + .02, L / 2 - .02), a]), s, { size: .4, d: .025, id: 71 })
    pen(k, S, [[-L * .46, .75], [0, .85], [L * .46, .7]], .045); pen(k, S, [[-L * .46, 1.6], [0, 1.5], [L * .46, 1.65]], .035)
    for (const s of [1, -1]) k.at(0, s * L / 2, 0, () => cm(k, () => { for (const q of [.55, .25]) k.lathe([[r * q + .25, 0], [r * q + .25, .3], [r * q - .25, .3]], { n: 10, m: 'ink' }) }), [s > 0 ? 0 : PI, 0, 0])
    for (const t of ties) strap(k, S, [[t * L / 2, 0], [t * L / 2, PI], [t * L / 2, 2 * PI]], 2.2, { m: tie, h: .5, d: .2, seg: 5 })
  }, [0, 0, PI / 2], 1 / CM)
}
export const gear = {
  /** A belt around the waist. w: how wide, buckle: 'box' the German one (plain), 'prong' a frame with a tongue, 'web' the brass of a webbing belt, null none. */
  belt(k, S, { m = 'metal', w = 4.6, y = BELT, buckle = 'prong', metal = 'metal', h = .55 } = {}) {
    strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], w, { m, h, d: .25, seg: 8 })
    if (buckle) lay(k, S, y, 0, () => { if (buckle === 'box') { k.box(6.4, w + .5, 1.0, { m: metal, b: .25 }); k.at(0, 0, .5, () => k.lathe([[1.9, 0], [1.9, .25], [1.3, .3], [0, .3]], { axis: 'z', n: 10, m: metal })) } else if (buckle === 'prong') { for (const s of [1, -1]) { k.at(0, s * (w * .5 + .2), .2, () => k.box(5, .8, .8, { m: metal, b: .1 })); k.at(s * 2.4, 0, .2, () => k.box(.8, w + 1, .8, { m: metal, b: .1 })) } k.at(.2, 0, .5, () => k.box(4.4, .7, .5, { m: metal, b: 0 })) } else { k.box(5.4, w + .4, .9, { m: metal, b: .2 }); for (const x of [-4.6, 4.8]) k.at(x, 0, 0, () => k.box(1.1, w + .6, .9, { m: metal, b: .15 })) } }, { off: .5 })
  },
  // ---- United States
  /** The cartridge belt for the rifle: ten pockets with a stud, five to each side. n: 12 for the belt of the BAR man has six large ones: { n: 6, pw: 8.6, ph: 15 }. */
  cartridgeBelt(k, S, { m = 'trim', n = 10, pw = 7.0, ph = 8.4, pd = 3.2, y = BELT, buckle = 'metal' } = {}) {
    strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 6.2, { m, h: .5, d: .2, seg: 8 }); lay(k, S, y, 0, () => { k.box(4.2, 5.2, .7, { m: buckle, b: .2 }); k.at(-3.6, 0, 0, () => k.box(1.2, 6.4, .7, { m: buckle, b: 0 })) }, { off: .6 })
    const girth = (() => { const u = S.to(y); let l = 0, was = S(u, 0); for (let i = 1; i <= 48; i++) { const p = S(u, i / 48 * 2 * PI); l += Math.hypot(...sub(p, was)); was = p } return l / CM })(), step = Math.min((pw + .55) / girth, .39 / (n / 2 - 1))
    for (const s of [1, -1]) for (let i = 0; i < n / 2; i++) lay(k, S, y, around(S, y, s * ((5.2 + pw / 2) / girth + i * step)), () => { boxed(k, 0, ph / 2, .3, pw - .3, ph, pd, m, 0); boxed(k, 0, ph / 2 + .4, .3, pw, ph * .56, pd + .6, m, .5); stud(k, 0, ph * .02 + .6, pd + .9, buckle) })
  },
  /** The canteen in its cloth cover with two flaps. m: the cover. */
  canteen(k, { m = 'trim', cap = 'ink' } = {}) { k.at(0, -2, 0, () => { sack(k, 14, 17.5, 8.4, { m, e: 2.7, top: .62, low: .8 }); k.at(0, .2, 4.2, () => k.lathe([[2.2, -1], [2.2, 2.6], [1.8, 3], [0, 3]], { n: 8, m: cap })); k.mirror(() => sheet(k, [[.5, -1.8], [4.6, -2.4], [5.6, -6], [4.6, -9.4], [1.6, -9.6], [.5, -7]], 8.1, .8, m)); k.mirror(() => stud(k, 3.2, -7.8, 8.9)) }) },
  /** The small pouch for the bandage. */
  firstAid(k, { m = 'trim' } = {}) { k.at(0, -1.5, 0, () => bag(k, 10.5, 8, 3.6, { m, flap: .62, stud: 'metal', e: 7, round: .3 })) },
  /**
   * The M1928 haversack: a long narrow pack with the square pouch of the mess tin on its flap, the T-handled shovel hanging under it. shovel, bayonet: with them. m: web. Its upper edge lies at the shoulders: hang it at y = 1.95, v = Math.PI.
   */
  haversack(k, { m = 'trim', shovel = true, bayonet: by = true, wood: wd = 'frame' } = {}) {
    sack(k, 27, 36, 11, { m, top: .86, low: .8, n: 14 }); sheet(k, [[-12, .6], [12, .6], [13.6, -5], [13.8, -19], [10, -21], [-10, -21], [-13.8, -19], [-13.6, -5]], 10.6, .9, m); k.at(0, .3, 5.4, () => k.box(23, 1.6, 9.4, { m, b: .5 }))
    k.at(0, -2.4, 11.3, () => bag(k, 17, 16, 4.6, { m, flap: .46, stud: 'metal', e: 6, round: .3 })); for (const x of [-9.4, 9.4]) { boxed(k, x, -18, 11.2, 2.2, 13, .6, m, 0); boxed(k, x, -21.5, 11.6, 3.2, 1.8, .7, 'metal', .15) }
    if (shovel) k.at(0, -21, 11, () => { sheet(k, [[-8.4, 0], [8.4, 0], [9, -10], [6.6, -17], [2.4, -20], [-2.4, -20], [-6.6, -17], [-9, -10]], 0, 2.4, m); boxed(k, 0, -8, 2.3, 3, 8, .6, m, 0); k.at(0, 0, 1.4, () => { k.lathe([[1.35, -44], [1.35, -18]], { n: 8, m: wd }); k.at(-5.6, -44.4, 0, () => k.lathe([[0, 0], [1.5, .3], [1.6, 5.6], [1.5, 10.9], [0, 11.2]], { axis: 'x', n: 8, m: wd })) }, [.06, 0, 0]) })
    if (by) k.at(-14.6, 0, 6, () => gear.bayonet(k, { of: 'm1' }))
  },
  /** The two straps of a pack: over the shoulders and down to the belt in front. in: how near to the middle they run. */
  packStraps(k, S, { m = 'trim', w = 4.6, x = .5, low = .04, buckle = 'metal' } = {}) { k.mirror(() => { strap(k, S, [[low, x * 1.02], [.9, x], [1.7, x * 1.25], [2.2, 1.5], [1.9, 2.3], [1.5, 2.62]], w, { m, h: .55, d: .75, seg: 3 }); if (buckle) lay(k, S, .62, x, () => k.box(w + 1.1, 2.6, .7, { m: buckle, b: .15 }), { off: 1.3 }) }) },
  /** A cloth bandolier with six pockets, from the left shoulder to the right hip (flip: the other way). */
  bandolier(k, S, { m = 'trim', flip = false, n = 6, pw = 7.2, ph = 10.6, d = 1.0 } = {}) { const f = flip ? -1 : 1, P = [[2.22, 1.45 * f], [1.75, .8 * f], [1.2, .28 * f], [.62, -.28 * f], [.12, -.98 * f]], B = [[2.22, 1.45 * f], [1.8, 2.3 * f], [1.1, PI * f], [.5, 3.8 * f], [.1, 4.6 * f]]; strap(k, S, P, 3, { m, h: .5, d, seg: 3 }); strap(k, S, B, 3, { m, h: .5, d, seg: 3 }); along(k, S, P, n, () => { k.at(0, 0, 1, () => k.box(pw, ph, 2.3, { m, b: .6 })); k.at(0, ph * .2, 2.25, () => k.box(pw - .3, .5, .3, { m: 'ink', b: 0 })) }, { d, from: .2, to: .97 }) },
  // ---- Germany
  /** The three black leather pockets of the rifleman, six clips. Twice: at both sides of the buckle, by riflePouches. */
  riflePouches(k, S, { m = 'metal', stud: st = 'metal', n = 3, sides = [1, -1], y = BELT } = {}) { for (const s of sides) for (let i = 0; i < n; i++) lay(k, S, y, around(S, y, s * (.083 + i * .064)), () => { boxed(k, 0, 3.6, .3, 5.7, 9.2, 4.2, m, .3); boxed(k, 0, 4.0, .3, 6.0, 4.4, 5.0, m, .8); boxed(k, 0, 1, 4.9, 1.3, 5.4, .6, m, 0); stud(k, 0, -3.4, 4.6, st, .6) }) },
  /** Long pouches for three magazines. of: 'mp40' straight ones, 'stg44' bent ones. m: canvas or leather. */
  magazinePouches(k, { m = 'panel', of = 'mp40', web = 'metal' } = {}) { const bent = of === 'stg44', w = bent ? 7.2 : 5.4, h = bent ? 26 : 24; for (const i of [-1, 0, 1]) k.at(i * w, 2 + (bent ? i * .8 : 0), 0, () => { sack(k, w - .2, h, bent ? 4.6 : 4, { m, e: 6, n: 10 }); boxed(k, 0, .5, .2, w, 7, bent ? 5.2 : 4.6, m, .6); boxed(k, 0, -4, bent ? 5 : 4.6, 1.4, 6.6, .5, web, 0) }, [0, 0, bent ? -.1 : 0]) },
  /** The leather Y over the shoulders with its ring between the shoulder blades. */
  yStraps(k, S, { m = 'metal', w = 3.6, x = .52, ring = 'metal' } = {}) { k.mirror(() => { strap(k, S, [[.0, x], [.9, x * .95], [1.7, x * 1.25], [2.2, 1.5], [1.9, 2.4], [1.44, PI - .04]], w, { m, h: .5, d: .55, seg: 3 }); lay(k, S, .52, x, () => k.box(w + 1, 2, .6, { m: ring, b: .1 }), { off: 1 }) }); strap(k, S, [[1.42, PI], [.7, PI], [-.1, PI]], w, { m, h: .5, d: .55, seg: 3 }); lay(k, S, 1.4, PI, () => k.lathe([[2.3, 0], [2.3, .7], [1.2, .7], [1.2, 0]], { axis: 'z', n: 10, m: ring }), { off: .9 }) },
  /** The bread bag: wide, with a flap to its lower edge and two leather straps. */
  breadBag(k, { m = 'panel', web = 'metal' } = {}) { for (const x of [-10, 0, 10]) boxed(k, x, 5, .8, 2.6, 7, .7, m, 0); k.at(0, -1.6, 0, () => { sack(k, 28, 21, 6, { m, top: .92, n: 14 }); sheet(k, [[-13.4, .8], [13.4, .8], [14.6, -7], [14.4, -14], [11, -17.4], [-11, -17.4], [-14.4, -14], [-14.6, -7]], 5.8, .9, m); k.at(0, .3, 3, () => k.box(26, 1.4, 5.4, { m, b: .4 })); k.mirror(() => { boxed(k, 7.4, -9.5, 6.6, 1.7, 9.6, .5, web, 0); stud(k, 7.4, -15.6, 7.0, 'metal', 1.1) }) }) },
  /** The felt bottle with its black cup upside down on top, held by a leather strap. m: felt. */
  feltBottle(k, { m = 'frame', cup = 'metal', web = 'metal' } = {}) { k.at(0, -3.5, 0, () => { k.at(0, -1, 0, () => sack(k, 14, 17.5, 9.4, { m, e: 2.3, top: .5, low: .72 })); k.at(0, 0, 4.7, () => k.loft([[-4.6, 1.02], [-1, 1], [2.6, .9], [3, .8]].map(([y, s]) => ({ y, p: oval(5 * s, 3.9 * s, 12) })), { m: cup, soft: false })); boxed(k, 0, 3.6, 8.5, 1.9, 1.2, .8, web, 0); boxed(k, 0, 2.8, 8.6, 1.9, 21.5, .9, web, 0); boxed(k, 0, -6.8, 9.2, 2.9, 2, .7, 'metal', .15); k.at(0, -11, 4.7, () => k.loft([{ y: 0, p: oval(7.2, 5.1, 12) }, { y: 1.8, p: oval(7.2, 5.1, 12) }], { m: web })) }) },
  /** The tall fluted tin of the gas mask. It hangs across the small of the back or down at the side: turn it with hang(..., { turn }). Its upper edge is the lid. */
  gasTin(k, { m = 'panel', web = m, l = 26, r = 6 } = {}) { k.at(0, 0, r, () => { k.lathe([[0, -l], [r * .86, -l], [r * .94, -l + .8], [r * .94, -7.4]], { n: 12, m }); k.lathe([[r, -7.4], [r, -1.4], [r * .9, -.2], [0, .3]], { n: 12, m }); k.one(() => { for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * PI * 1.1; k.at(Math.sin(a) * r * .95, -l / 2 - 3.4, Math.cos(a) * r * .95, () => { const q = .28, h = l / 2 - 6; k.lathe([[0, 0], [0, 0]], { m: 'ink' }); k.quad([-q, -h, .12], [q, -h, .12], [q, h, .12], [-q, h, .12]) }, [0, a, 0]) } }); for (const y of [-9.4, -l + 4]) k.lathe([[r * .98, y - 1], [r * 1.05, y - .6], [r * 1.05, y + .6], [r * .98, y + 1]], { n: 12, m: web }) }) },
  /** The short spade, handle down, in its carrier. of: 'de' square blade in black leather, 'su' pointed blade in cloth. */
  spade(k, { m = 'metal', wood: wd = 'frame', of = 'de' } = {}) { k.at(0, 2, .3, () => { const P = of === 'de' ? [[-7.4, 0], [7.4, 0], [7.6, -15], [5.6, -19.6], [-5.6, -19.6], [-7.6, -15]] : [[-7.2, 0], [-3, .8], [3, .8], [7.2, 0], [7.4, -13], [4.4, -18], [-4.4, -18], [-7.4, -13]]; sheet(k, P, 0, 2.2, m); boxed(k, 0, 1.4, 2.0, 3.4, 16, .7, m, 0); k.at(0, 0, 1.3, () => k.lathe([[0, -46], [1.9, -45.6], [2.1, -43], [1.45, -40], [1.45, -18]], { n: 8, m: wd })) }, [-.1, 0, 0]) },
  /** A bayonet in its scabbard. of: 'm1' (US, short), 'k98', 'no4' (the British spike), 'mosin' has none. */
  bayonet(k, { of = 'k98', m = 'metal', frog = of === 'k98' ? 'metal' : 'trim', grip = 'frame' } = {}) { const [l, w] = { m1: [27, 3.2], k98: [27, 2.8], no4: [23, 1.9], no1: [44, 3] }[of] ?? [27, 3]; if (of !== 'm1') boxed(k, 0, 1.5, .4, 4.4, 15, .7, frog, .1); k.at(0, -1, 1.6, () => { if (of === 'no4') { k.lathe([[0, -l - 1], [.7, -l], [1.05, -4], [1.05, 0]], { n: 8, m }); k.lathe([[1.6, 0], [1.6, 4.4], [1.1, 4.8], [0, 4.8]], { n: 8, m }) } else { sheet(k, [[-w / 2, 0], [w / 2, 0], [w / 2, -l + 2], [.3, -l], [-.3, -l], [-w / 2, -l + 2]], -.7, 1.5, of === 'm1' ? 'rubber' : m); k.at(0, .4, 0, () => k.box(6, .9, 1.6, { m, b: 0 })); boxed(k, 0, 11.6, -1.1, 2.8, 10.8, 2.2, grip, .5); k.at(0, 12, 0, () => k.box(3.2, 1.6, 2.2, { m, b: .2 })) } }) },
  /** A holster with a large flap. m: leather. small: for a small pistol. */
  holster(k, { m = 'metal', small = false, web = m } = {}) { k.at(0, 1.6, 0, () => k.at(0, 0, 0, () => { sheet(k, [[-7, 0], [7, 0], [6.6, -7], [3.4, -20], [1.6, -22], [-2.6, -22], [-4.4, -20], [-7.2, -8]], 0, 3.8, m, { b: .9 }); sheet(k, [[-7.6, .6], [7.4, .6], [7.8, -5], [5.4, -10], [0, -12.4], [-5.8, -10.4], [-8, -5]], 3.4, 1.2, m, { b: .4 }); boxed(k, 0, -7.4, 4.5, 1.7, 7.6, .5, web, 0); stud(k, 0, -13.4, 4.4, 'metal', .8) }, [0, 0, -.12], small ? .78 : 1)) },
  /** A belt of cartridges around the neck, its ends on the chest. low: how far down they hang. */
  neckBelt(k, S, { m = 'trim', link = 'metal', low = [.45, .15], n = 13, x = .5 } = {}) { const one = () => { k.lathe([[0, -3.4], [.95, -3.4], [.95, .9], [.45, 1.9], [0, 3.6]], { n: 5, m }) }; for (const s of [1, -1]) { const P = [[low[s > 0 ? 0 : 1], x * .8 * s], [1.0, x * .95 * s], [1.7, x * 1.3 * s], [2.2, 1.35 * s], [2.3, 2.2 * s], [2.32, PI * s]]; strap(k, S, P, 2.4, { m: link, h: .5, d: 1.0 }); along(k, S, P, n, () => k.at(0, -.4, .4, one, [0, 0, .06]), { d: 1.6, from: 0, to: .97 }) } },
  /** The square leather box of the machine gunner, for tools and the sight. */
  toolPouch(k, { m = 'metal' } = {}) { k.at(0, 3.4, 0, () => { boxed(k, 0, 0, .2, 13, 13.6, 5, m, .5); boxed(k, 0, .5, .2, 13.6, 8.4, 5.9, m, .7); boxed(k, 0, -5.4, 6, 2, 6.4, .5, m, 0); stud(k, 0, -10, 5.4, 'metal', .8) }) },
  /** The kidney shaped mess tin. */
  messTin(k, { m = 'panel', web = 'metal' } = {}) { k.at(0, 0, 0, () => { sheet(k, [[-7, 0], [7, 0], [8.6, -3], [8.6, -11], [6.6, -14], [-6.6, -14], [-8.6, -11], [-8.6, -3]], 0, 9.4, m, { b: .7 }); k.at(0, -4.4, 4.7, () => k.box(17.8, .8, 9.8, { m: 'ink', b: 0 })); boxed(k, 0, .8, 8.8, 2, 15.4, 1.0, web, 0) }) },
  /** A metal box of machine gun belts, with its handle on top. */
  ammoBox(k, { m = 'panel', w = 30, h = 18, d = 9, handle: hm = 'metal' } = {}) { boxed(k, 0, 0, 0, w, h, d, m, .6); boxed(k, 0, .4, -.3, w + .6, 3.4, d + .6, m, .4); k.tube([[-5, .4, d / 2], [-4.6, 3, d / 2], [4.6, 3, d / 2], [5, .4, d / 2]], .7, { m: hm, n: 6, step: 2 }); for (const x of [-w * .3, w * .3]) boxed(k, x, -4.4, d, 1.4, h - 6, .5, m, 0) },
  // ---- the Soviet Union
  /** The round cloth case of a drum magazine. */
  drumPouch(k, { m = 'panel', web = 'frame' } = {}) { for (const x of [-4, 4]) boxed(k, x, 4.4, .4, 2.6, 8, .7, web, 0); k.at(0, -9.4, 0, () => { k.lathe([[0, 0], [8.6, 0], [9, .8], [9, 6.2], [8.2, 7.2], [0, 7.4]], { axis: 'z', n: 14, m }); sheet(k, Array.from({ length: 11 }, (_, i) => { const a = (i / 10 - .5) * PI * 1.16; return [Math.sin(a) * 9.5, Math.cos(a) * 9.5] }), .3, 8, m, { b: .7 }); boxed(k, 0, 6, 8.2, 1.8, 11, .5, web, 0); stud(k, 0, -3.4, 8.4, 'metal', .9) }) },
  /** Soviet leather pouch with two pockets for rifle clips: one on each side of the buckle. */
  clipPouch(k, { m = 'frame', n = 2 } = {}) { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * 6.4, 3.4, 0, () => { boxed(k, 0, 0, .3, 6.1, 9.4, 4, m, .3); boxed(k, 0, .4, .3, 6.4, 5.2, 4.7, m, .7); boxed(k, 0, -3, 4.9, 1.3, 5, .5, m, 0); stud(k, 0, -7, 4.4, 'metal', .6) }) },
  /** A coat or a tent cloth in a long roll over the left shoulder, its ends tied together on the right hip. flip: over the right shoulder. r: how thick. */
  capeRoll(k, S, { m = 'panel', tie = 'frame', r = 5.2, flip = false } = {}) {
    const f = flip ? -1 : 1, P = [[-.02, -1.62], [.16, -1.15], [.62, -.5], [1.2, .12], [1.72, .75], [2.14, 1.5], [1.95, 2.3], [1.5, 2.85], [.95, 3.45], [.42, 4.05], [.06, 4.45], [-.02, 4.66]], N = 34, at = i => { const [y, v] = smooth(P, i / N), u = S.to(y), t = i / N, q = r * CM * (.93 + .07 * Math.sin(i * 1.9)) * (Math.min(t, 1 - t) < .06 ? .82 : 1); return { p: S(u, v * f, q * .8), n: S.normal(u, v * f), q } }, R = Array.from({ length: N + 1 }, (_, i) => at(i)), n = 10
    free(k, m, () => { let was = null; const Q = R.map(({ p, n: o, q }, i) => { const t = unit(sub((R[i + 1] ?? R[i]).p, (R[i - 1] ?? R[i]).p)), s = unit(cross(o, t)), w = cross(t, s); return { p, t, ring: Array.from({ length: n }, (_, j) => { const a = j / n * 2 * PI, d = s.map((x, e) => x * Math.cos(a) + w[e] * Math.sin(a)); return [p.map((x, e) => x + d[e] * q), d] }) } })
      for (const { ring } of Q) { if (was) for (let j = 0; j < n; j++) { const [a, b, c, d] = [was[j], ring[j], ring[(j + 1) % n], was[(j + 1) % n]], e = cross(sub(c[0], a[0]), sub(d[0], b[0])), g = dot(e, a[1]) + dot(e, c[1]) > 0 ? [a, b, c, d] : [d, c, b, a]; k.quad(...g.map(x => x[0]), g.map(x => x[1])) } was = ring }
      for (const [e, s] of [[Q[0], -1], [Q[N], 1]]) for (let j = 0; j < n; j++) { const a = e.ring[j][0], b = e.ring[(j + 1) % n][0], c = cross(sub(a, e.p), sub(b, e.p)), t = e.t.map(x => x * s); if (dot(c, t) > 0) k.tri(e.p, a, b, t); else k.tri(e.p, b, a, t) } })
    // the creases of the roll, and the straps that hold its ends
    free(k, 'ink', () => { for (const a0 of [.9, 1.9]) { const L = R.map(({ p, n: o, q }, i) => { const t = unit(sub((R[i + 1] ?? R[i]).p, (R[i - 1] ?? R[i]).p)), s = unit(cross(o, t)), a = a0 + .5 * Math.sin(i * .5 + a0), d = s.map((x, e) => x * Math.cos(a) + o[e] * Math.sin(a)), z = unit(cross(t, d)); return [p.map((x, e) => x + d[e] * (q + .012)), z, d] }); for (let i = 1; i + 1 < L.length; i++) { const g0 = (i + (a0 > 1 ? 4 : 0)) % 9; if (g0 > 6) continue; const w = q => .013 * Math.sin(PI * clamp(q / 7, .06, .94)), [a, x, n1] = L[i], [b, y, n2] = L[i + 1], w1 = w(g0), w2 = w(g0 + 1), c = [a.map((e, j) => e + x[j] * w1), a.map((e, j) => e - x[j] * w1), b.map((e, j) => e - y[j] * w2), b.map((e, j) => e + y[j] * w2)], g = cross(sub(c[2], c[0]), sub(c[3], c[1])); if (dot(g, n1) > 0) k.quad(...c, [n1, n1, n2, n2]); else k.quad(...c.reverse(), [n2, n2, n1, n1]) } } })
    for (const i of [1.6, N - 1.6]) { const { p, q, n: o } = at(i), t = unit(sub(at(i + .5).p, at(i - .5).p)), s = unit(cross(o, t)); set(k, p, s, cross(t, s), t, () => k.lathe([[q * 1.02, -.07], [q * 1.12, -.07], [q * 1.12, .07], [q * 1.02, .07]], { axis: 'z', n: 10, m: tie })) }
  },
  /** The square bag of the gas mask, worn at the left hip. Also a satchel. */
  satchel(k, { m = 'panel', w = 24, h = 24, d = 9, straps = [0], web = m } = {}) { bag(k, w, h, d, { m, flap: .5, straps, web, e: 6 }) },
  /** The soldier's sack: a plain bag drawn shut at its neck by its own straps. */
  sidor(k, S, { m = 'panel', web = 'trim' } = {}) { hang(k, S, 1.85, PI, () => { k.at(0, -40, 9, () => hide(k, form([[0, 0, 0, 12, 7, 7, 2.8], [0, 4, 0, 16, 9.4, 9, 2.6], [0, 16, 0, 17, 10.4, 9, 2.4], [0, 27, 0, 14, 9, 8.6, 2.2], [0, 34, 0, 8, 6, 6, 2], [0, 38, 0, 3.6, 3.4, 3.4, 2], [0, 41, 0, 6, 5, 5, 2], [0, 43, 0, 4.6, 3.6, 3.6, 2]]), { m, n: 14, seg: 1 })); k.at(0, -2, 9, () => k.lathe([[4.2, -.8], [4.6, 0], [4.2, .8]], { n: 10, m: web })) }); gear.packStraps(k, S, { m: web, w: 3.6, buckle: null }) },
  // ---- Britain and the Commonwealth
  /** The large pouch on the chest: two of them, their lower edge just below the belt. Hang it at y = .98 on the trunk. */
  basicPouch(k, { m = 'trim' } = {}) { sack(k, 13.4, 23.5, 7.4, { m, e: 8, top: .98, low: .95, n: 12 }); k.at(0, .3, 4, () => k.box(13.8, 1.3, 7.4, { m, b: .4 })); sheet(k, [[-7, .8], [7, .8], [7, -7.4], [6, -8.2], [-6, -8.2], [-7, -7.4]], 7.2, 1.0, m); boxed(k, 0, -5, 8.1, 3.4, 5.4, .5, m, .1); stud(k, 0, -8.8, 8.3, 'metal', .9) },
  /** Web braces: broad over the shoulders, crossed at the back. */
  braces(k, S, { m = 'trim', x = .52, w = 4.8 } = {}) { k.mirror(() => strap(k, S, [[.9, x], [1.6, x * 1.12], [2.18, 1.45], [1.85, 2.3], [1.0, PI - .12], [.0, PI + .5]], w, { m, h: .5, d: .55, seg: 4 })) },
  /** The small square pack, high between the shoulders. mug: it hangs from the flap (true or its slot), shovel: the blade of the big one stands up behind it (true or its slot), cape: the slot of a gas cape rolled on it. Hang it at y = 2.0, v = Math.PI. */
  smallPack(k, { m = 'trim', mug = false, shovel = false, cape = null } = {}) {
    if (shovel) k.at(0, 0, .6, () => { const s = shovel === true ? 'metal' : shovel; sheet(k, [[-9.6, -14], [9.6, -14], [10, 8], [7.4, 15], [2.4, 19], [-2.4, 19], [-7.4, 15], [-10, 8]], 0, .9, s); boxed(k, 0, 10, .8, 3.4, 20, 1, s, .2); k.at(0, -58, .6, () => { k.lathe([[1.7, 0], [1.7, 40]], { n: 8, m: 'frame' }); k.at(-5.5, 0, 0, () => k.lathe([[0, 0], [1.7, .3], [1.7, 10.7], [0, 11]], { axis: 'x', n: 8, m: 'frame' })) }) })
    if (cape) k.at(0, -1, 7, () => roll(k, 30, 4.6, { m: cape, ties: [], n: 10 })); k.at(0, 0, shovel ? 1.8 : 0, () => { sack(k, 28, 25, 11, { m, e: 9, top: .97, low: .97, n: 12 }); k.at(0, .4, 5.8, () => k.box(28.8, 1.7, 11.4, { m, b: .5 })); sheet(k, [[-14.6, 1], [14.6, 1], [14.8, -13], [13.6, -14.6], [-13.6, -14.6], [-14.8, -13]], 11, 1.0, m); k.mirror(() => { boxed(k, 6.6, -1, 11.8, 2.6, 18.6, .5, m, 0); boxed(k, 6.6, -15.4, 12.0, 3.8, 2.2, .8, 'metal', .15) }); if (mug) k.at(-2, -15, 16, () => { const g = mug === true ? 'metal' : mug; k.lathe([[0, -8], [3.8, -8], [4.2, -7.6], [4.2, 0], [3.7, 0]], { n: 12, m: g }); k.lathe([[3.7, 0], [3.7, -6], [0, -6]], { n: 12, m: 'ink' }); k.tube([[4.1, -1.4, 0], [6.6, -2, 0], [6.4, -5.4, 0], [4.1, -6.4, 0]], .5, { m: g, n: 6, step: 2 }) }, [.2, 0, .3]) })
  },
  /** The British bottle of brown felt in a frame of web. */
  waterBottle(k, { m = 'frame', web = 'trim' } = {}) { k.at(0, -2, 0, () => { sack(k, 14.5, 18, 7.4, { m, e: 2.6, top: .56, low: .84 }); k.at(0, .4, 3.7, () => k.lathe([[1.7, -1], [1.7, 1.8], [0, 2.2]], { n: 8, m: 'ink' })); k.mirror(() => boxed(k, 4.4, 1, 6.7, 2.4, 18.4, .9, web, 0)); k.at(0, -11.4, 3.7, () => k.loft([{ y: 0, p: rect(15, 8.4, 2.6) }, { y: 2.4, p: rect(15, 8.4, 2.6) }], { m: web })) }) },
  /** The entrenching tool: its head in a rounded web case, the wooden handle strapped on it. */
  entrenchingTool(k, { m = 'trim', wood: wd = 'frame', upright = true } = {}) { sheet(k, [[-12, 0], [12, 0], [13.6, -5], [11.4, -12], [5, -15.6], [-5, -15.6], [-11.4, -12], [-13.6, -5]], 0, 4.4, m, { b: .9 }); sheet(k, [[-12.4, .6], [12.4, .6], [13.4, -4], [10, -7.6], [-10, -7.6], [-13.4, -4]], 4.0, .9, m); for (const x of [-6, 6]) boxed(k, x, -2.4, 4.7, 2.2, 8.6, .6, m, 0); k.at(0, upright ? 4 : -2.8, 6.4, () => k.at(0, 0, 0, () => { k.lathe([[0, -21], [1.8, -20.6], [1.9, -14], [1.4, -6], [1.5, 14], [1.9, 18], [0, 18.4]], { n: 8, m: wd }); k.lathe([[2.1, 15], [2.3, 15.4], [2.3, 18.6], [0, 19]], { n: 8, m: 'metal' }) }, [0, 0, upright ? .12 : PI / 2])) },
  // ---- for all
  /** Field glasses on the chest with a strap around the neck: gear.binoculars(k, S). */
  binoculars(k, S, { m = 'metal', web = 'metal', y = 1.1 } = {}) { k.mirror(() => strap(k, S, [[y, .1], [1.75, .4], [2.3, 1.2]], 1.6, { m: web, h: .4, d: .6, seg: 3 })); hang(k, S, y, 0, () => { k.mirror(() => k.at(3.5, 0, 3.4, () => { k.lathe([[0, -8], [2.9, -8], [2.9, -3], [2.1, -1.4], [2.1, 1.6], [1.6, 2], [1.6, 4], [0, 4]], { n: 10, m }); k.at(-1, -.4, 0, () => k.box(2.6, 3.6, 3.4, { m, b: .5 })) })); k.at(0, -1.4, 3.4, () => k.box(3.4, 5, 1.6, { m, b: .2 })) }, { off: 1 }) },
  /** A flat leather case for maps, on a long strap. */
  mapCase(k, { m = 'frame', w = 19, h = 24 } = {}) { bag(k, w, h, 2.6, { m, flap: .55, straps: [0], web: m, e: 8, round: .25 }) },
}
/** Hand grenades, upright around their middle, in centimetres. Hang one on a belt or put it into a hand. */
export const grenades = {
  /** US Mk 2, the pineapple. body: its slot. f1 is the Soviet one, mills the British one. */
  mk2: (k, { m = 'rubber', top = 'metal' } = {}) => { k.lathe([[0, -4.6], [1.6, -4.4], [2.7, -2.6], [2.9, 0], [2.6, 2.4], [1.5, 3.9]], { n: 10, m, soft: true }); k.one(() => { for (const y of [-2.4, 0, 2.2]) k.lathe([[2.75 - Math.abs(y) * .12, y - .2], [3.05 - Math.abs(y) * .12, y], [2.75 - Math.abs(y) * .12, y + .2]], { n: 10, m: 'ink' }) }); k.at(0, 4.9, 0, () => k.box(2.2, 2.2, 2.2, { m: top, b: .2 })); k.tube([[1, 5.8, 0], [2.6, 5.2, 0], [3.5, 1.6, 0], [3.3, -1.8, 0]], .45, { m: top, n: 5, step: 2 }) },
  f1: (k, o) => grenades.mk2(k, o), mills: (k, o) => { k.at(0, -4.8, 0, () => k.lathe([[0, 0], [1.5, 0], [1.5, .8]], { n: 8, m: o?.top ?? 'metal' })); grenades.mk2(k, o) },
  /** German stick grenade: the can on its wooden handle. In a belt the can is above. */
  stick: (k, { m = 'rubber', wood: wd = 'frame' } = {}) => { k.lathe([[0, 5], [3.3, 5], [3.5, 5.4], [3.5, 12], [3.2, 12.6], [0, 12.7]], { n: 12, m }); k.lathe([[0, -24], [1.7, -23.7], [1.7, -21], [1.45, -20], [1.7, -14], [1.25, -4], [1.4, 3], [1.9, 3.2], [1.9, 5]], { n: 8, m: wd }); k.lathe([[1.8, -24.2], [1.95, -24], [1.95, -21.4], [1.7, -21.2]], { n: 8, m: 'metal' }) },
  /** German M39, the egg. */
  egg: (k, { m = 'rubber', top = 'metal' } = {}) => { k.lathe([[0, -4], [1.8, -3.5], [2.9, -1], [2.9, .8], [1.8, 3.2], [1.1, 3.8]], { n: 10, m, soft: true }); k.lathe([[1.1, 3.6], [1.2, 5], [.9, 5.8], [0, 6]], { n: 8, m: top }) },
  /** Soviet RGD-33: a can on a metal handle. */
  rgd33: (k, { m = 'rubber' } = {}) => { k.lathe([[0, 0], [2.7, 0], [2.7, 7.6], [2.2, 8.2], [0, 8.2]], { n: 10, m }); k.lathe([[0, -11], [1.5, -11], [1.5, -1], [1.7, 0]], { n: 8, m: 'metal' }) },
}
const all = (...f) => (k, S) => { for (const g of f) if (g) g(k, S) }
/**
 * Whole sets for soldier(): soldier(rig, u, { ..., ...webbing.us({ pack: true }) }). Each gives belt, chest and back. extra: { belt, chest, back } adds your own things to it.
 * us: cartridge belt, bottle, bandage pouch; pack: the haversack, bandolier, grenades. belt: 'rifle', 'bar' or 'web' (plain). de: belt, Y straps, bread bag, felt bottle, gas tin; ammo: 'rifle', 'mp40', 'stg44', 'mg' or null, canvas: the slot of bags, roll: spots of a rolled tent cloth
 * (true: plain), stick: grenades in the belt. su: belt, ammo: 'drum', 'clips' or null, cape: a roll over the shoulder, spade, sack. uk: belt, two large pouches, braces, pack, bottle, digging tool, bayonet; shovel, mug.
 */
export const webbing = {
  us: ({ m = 'trim', belt = 'rifle', pack = true, bandolier = false, aid = true, canteen = true, bayonet: by = false, hang: grenade = 0, extra = {} } = {}) => ({
    belt: all((k, S) => { if (belt === 'web') gear.belt(k, S, { m, w: 5.6, buckle: 'web' }); else gear.cartridgeBelt(k, S, { m, ...(belt === 'bar' ? { n: 6, pw: 9, ph: 16, pd: 4.4 } : {}) }) }, canteen && ((k, S) => hang(k, S, BELT - .2, around(S, BELT, -.37), () => gear.canteen(k, { m }), { off: .6 })), aid && ((k, S) => hang(k, S, BELT - .2, around(S, BELT, .16), () => gear.firstAid(k, { m }), { off: .4 })), by && ((k, S) => hang(k, S, BELT - .15, around(S, BELT, .3), () => gear.bayonet(k, { of: 'm1' }), { off: .8 })), extra.belt),
    chest: all(pack && ((k, S) => gear.packStraps(k, S, { m })), bandolier && ((k, S) => gear.bandolier(k, S, { m, d: pack ? 1.5 : .9 })), grenade > 0 && ((k, S) => { for (let i = 0; i < grenade; i++) hang(k, S, 1.15, i ? .52 : -.52, () => k.at(0, 0, 4, () => grenades.mk2(k)), { off: 1 }) }), extra.chest),
    back: all(pack && ((k, S) => hang(k, S, 1.95, PI, () => gear.haversack(k, { m, bayonet: !by }), { off: 1 })), extra.back),
  }),
  de: ({ m = 'metal', ammo = 'rifle', canvas = 'panel', straps = true, bag: bb = true, tin = true, spade = true, stick = 0, roll: tent = null, tentM = canvas, holster = false, extra = {} } = {}) => ({
    belt: all((k, S) => gear.belt(k, S, { m, buckle: 'box' }), ammo === 'rifle' && ((k, S) => gear.riflePouches(k, S, { m })), (ammo === 'mp40' || ammo === 'stg44') && ((k, S) => { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, s * .15), () => gear.magazinePouches(k, { of: ammo, m: canvas }), { off: .8 }) }), ammo === 'mg' && ((k, S) => hang(k, S, BELT, around(S, BELT, -.13), () => gear.toolPouch(k, { m }), { off: .6 })), (holster || ammo === 'mg') && ((k, S) => hang(k, S, BELT, around(S, BELT, .15), () => gear.holster(k, { m }), { off: .6 })),
      bb && ((k, S) => { hang(k, S, BELT - .1, around(S, BELT, -.38), () => gear.breadBag(k, { m: canvas }), { off: .8 }); hang(k, S, BELT - .28, around(S, BELT, -.31), () => gear.feltBottle(k), { off: 7.4 }) }), spade && ((k, S) => hang(k, S, BELT, around(S, BELT, .3), () => { gear.spade(k); k.at(-1, -2, 2.6, () => gear.bayonet(k)) }, { off: .7 })), tin && ((k, S) => hang(k, S, BELT + .34, around(S, BELT, .42), () => k.at(12, 1, 0, () => gear.gasTin(k, { m: canvas }), [0, 0, -1.2]), { off: 1 })),
      stick > 0 && ((k, S) => { for (let i = 0; i < stick; i++) hang(k, S, BELT, around(S, BELT, .055 - i * .02), () => k.at(0, 4, 2.4, () => grenades.stick(k), [0, 0, .28 + i * .1]), { off: .6 }) }), extra.belt),
    chest: all(straps && ((k, S) => gear.yStraps(k, S, { m })), extra.chest),
    back: all(tent && ((k, S) => hang(k, S, .8, PI, () => k.at(0, 0, 6.4, () => roll(k, 38, 6.2, { m: tentM, spots: Array.isArray(tent) ? tent : [] })), { off: 1.4 })), extra.back),
  }),
  su: ({ m = 'frame', ammo = 'drum', canvas = 'panel', cape = false, spade = true, gas = false, sack: sk = false, bottle = false, extra = {} } = {}) => ({
    belt: all((k, S) => gear.belt(k, S, { m, w: 4.4, buckle: 'prong' }), ammo === 'drum' && ((k, S) => hang(k, S, BELT - .1, around(S, BELT, .17), () => gear.drumPouch(k, { m: canvas, web: m }), { off: .6 })), ammo === 'clips' && ((k, S) => { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, s * .12), () => gear.clipPouch(k, { m }), { off: .5 }) }), spade && ((k, S) => hang(k, S, BELT - .05, around(S, BELT, .36), () => gear.spade(k, { of: 'su', m: canvas }), { off: .6 })), bottle && ((k, S) => hang(k, S, BELT - .1, around(S, BELT, -.4), () => gear.waterBottle(k, { m: canvas, web: canvas }), { off: .6 })), gas && ((k, S) => hang(k, S, BELT - .3, around(S, BELT, .27), () => gear.satchel(k, { m: canvas }), { off: .8 })), extra.belt),
    chest: all(cape && ((k, S) => gear.capeRoll(k, S, { m: cape === true ? canvas : cape, tie: m })), extra.chest), back: all(sk && ((k, S) => gear.sidor(k, S, { m: canvas })), extra.back),
  }),
  uk: ({ m = 'trim', pouches = true, pack = true, shovel = false, mug = false, bottle = true, tool = true, gas = false, bayonet: by = 'no4', extra = {} } = {}) => ({
    belt: all((k, S) => gear.belt(k, S, { m, w: 5.7, buckle: 'web' }), bottle && ((k, S) => hang(k, S, BELT - .14, around(S, BELT, -.29), () => gear.waterBottle(k, { web: m }), { off: .8 })), tool && ((k, S) => hang(k, S, BELT - .08, PI, () => gear.entrenchingTool(k, { m }), { off: .8 })), by && ((k, S) => hang(k, S, BELT - .1, around(S, BELT, .27), () => gear.bayonet(k, { of: by, frog: m }), { off: .7 })), gas && ((k, S) => hang(k, S, BELT - .1, around(S, BELT, .32), () => gear.satchel(k, { m, straps: [-5, 5] }), { off: .8 })), extra.belt),
    chest: all((k, S) => gear.braces(k, S, { m }), pouches && ((k, S) => k.mirror(() => hang(k, S, .98, .56, () => gear.basicPouch(k, { m }), { off: .4 }))), extra.chest), back: all(pack && ((k, S) => hang(k, S, 2.0, PI, () => gear.smallPack(k, { m, mug, shovel }), { off: 1 })), extra.back),
  }),
}

// ================================================================ how he stands
/**
 * butt: where the butt of the gun is, or place: where its grip is, or shoulder: where a launcher lies; from the waist: X to his left, Y up, Z forward. rot: down, to his left, over. bones: what differs from MAN.
 * right, left: the way of the elbows. palm, palm2: the way the backs of the hands look. Give soldier() a name from here or an object of your own: { ...poses.hip, rot: [.1, 0, 0] }.
 */
export const poses = {
  /** The butt in the shoulder, the muzzle a little down: a rifleman who moves on. */
  shoulder: { butt: [-.84, 1.5, .52], rot: [.12, .13, 0], right: [-.85, -.75, -.5], left: [.55, -1, -.2] },
  /** The rifle at the eye: a marksman. */
  aim: { butt: [-.72, 1.9, .5], rot: [0, .1, 0], right: [-1, -.25, -.4], left: [.45, -1, -.1] },
  /** Under the arm, at the height of the belt: submachine guns and machine guns on a sling. */
  hip: { place: [-.86, .66, .72], rot: [.05, .2, 0], right: [-.32, -.5, -1], left: [.5, -1, -.1], palm: [-1, .1, 0] },
  /** Across the chest, the muzzle forward and to his left: a man on the march, or one who shows his weapon. */
  carry: { place: [-.78, .95, .74], rot: [.1, .62, .1], right: [-.45, -.6, -.9], left: [.7, -1, 0] },
  /** A launcher on the right shoulder. The gun tells with `shoulder` where it lies. */
  launcher: { shoulder: [-.98, 2.5, .1], rot: [0, .05, 0], right: [-.7, -1, .1], left: [.4, -1, .1], bones: { look: 0 } },
  /** A pistol in both hands. */
  pistol: { place: [-.12, 1.75, 2.35], rot: [0, .02, 0], right: [-1, -.7, -.2], left: [1, -.7, -.2] },
  /** A pistol in the right hand, the left arm hangs down; soldier({ left: { at, rot, draw, grip } }) puts something in that hand (from the waist, as trooper() has it). */
  oneHand: { place: [-.7, 1.5, 2.3], rot: [0, .04, 0], right: [-1, -.8, -.2], free: true },
}

/** Leaves out triangles without a surface, as at the tip of a turned shape, and tells the paint that these are people: no scratches, and a finer line. */
const SOFT = .3, lean = k => { if (!k.lean) { const tri = k.tri; k.lean = true; k.tri = function (a, b, c, normal, ink, hi) { const o = [normal, ink, hi ? .8 : SOFT]; const n = cross(sub(b, a), sub(c, a)); return n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-14 ? undefined : tri.call(this, a, b, c, ...o) } } return k }
/** Puts a man together: see the top of this file. bones: his own changes, look: the way his head turns, glove: the slot of his gloves. more(p, rig): for what hangs on another bone. */
export function soldier(rig, u, o) {
  const P = typeof o.pose === 'object' ? o.pose : poses[o.pose ?? 'shoulder'], g = o.gun, C = o.coat, L = o.legs, seen = {}, nth = (name, a, b) => { const i = seen[name] = (seen[name] ?? 0) + 1; return i % 2 ? a : b }
  const bones = { ...MAN, ...P.bones, ...o.bones }, S = {}, bent = [.75, P.free ? .35 : .55]
  if (o.look !== undefined) bones.look = o.look
  const D = {
    bones,
    thigh: (k, a) => L.thigh(k, a, nth('thigh', 1, -1)), shin: (k, b) => L.shin(k, b, nth('shin', 1, -1)), boot: (k, h) => L.boot(k, h),
    ...(C.tail ? { tail: k => C.tail(k) } : {}),
    pelvis: k => k.at(0, 0, 0, () => { L.seat(k); S.belt = C.pelvis(k); o.belt?.(k, S.belt) }, [0, -bones.chest * .5, 0]),
    torso: k => { S.trunk = C.torso(k); o.chest?.(k, S.trunk); o.back?.(k, S.trunk) },
    head: k => k.at(0, 0, 0, () => o.head(k), [-.12, 0, 0]),
    upper: (k, a) => { const s = nth('upper', -1, 1); return C.upper(k, a, s, bent[s < 0 ? 0 : 1]) }, fore: (k, b) => { const s = nth('fore', -1, 1); return C.fore(k, b, s, bent[s < 0 ? 0 : 1]) },
    hand: k => { const n = nth('hand', 0, 1); (o.hand ?? hand)(k, { m: o.glove ?? 'accent', trigger: !n && g?.trigger !== false && (b => [b[2], b[1]])(unit(g?.grip?.bar ?? [0, 1, 0])), bar: (n ? g?.grip2?.thick : g?.grip?.thick) ?? 1.9 }) },
  }
  for (const n of ['thigh', 'shin', 'boot', 'tail', 'pelvis', 'torso', 'head', 'upper', 'fore', 'hand']) { const f = D[n]; if (f) D[n] = (k, ...a) => f(lean(k), ...a) }
  const at = a => a.map(x => x * CM), turn = new Euler(...(P.rot ?? [0, 0, 0]), 'YXZ'), key = P.butt ? g.butt : P.shoulder ? [0, g.low ?? -(g.r ?? 5), g.shoulder] : g.grip.at ?? g.grip, from = new Vector3(...at(key)).applyEuler(turn).toArray(), place = (P.butt ?? P.shoulder ?? P.place).map((x, i) => x - from[i])
  const h = (q, pole, more) => { const { at: a, thick, ...x } = Array.isArray(q) ? { at: q } : q; return { at: at(a), pole, ...more, ...x } }
  const held = { at: place, rot: P.rot, draw: k => cm(lean(k), () => g.draw(k, o.gunOptions)), grip: h(g.grip, P.right, { back: P.palm ?? [-1, .12, 0] }), mouth: [[0, 0, g.muzzle * CM]] }
  D.fist = k => k.at(-.14, -.02, .06, () => (o.hand ?? hand)(lean(k), { m: o.glove ?? 'accent', bar: 1.2 }))
  const r = trooper(rig, u, D, P.free ? { right: { ...held, swing: .03 }, left: o.left ?? { at: [1.42, -.42, .5], rot: [PI / 2 - .35, -.1, .1] } } : { two: { ...held, grip2: h(g.grip2, P.left, { back: P.palm2 ?? [-.4, -.9, 0] }) } })
  o.more?.(r, rig); return r
}
