// The soldiers of World War II: a real man of 1.75 m, what he wears and what he carries.
// He is drawn 10 high (one unit is 17.65 cm) and hangs on the bones of trooper() in frames.js, so he walks, aims and kicks like everybody else.
// What he carries is drawn in centimetres: cm(k, fn), lay() and hang() change to them by themselves.
//
//   models['us-inf-...'] = { family, real: true, paint, build: (rig, u) => soldier(rig, u, {
//     pose: 'shoulder', gun: guns.garand, gunOptions: {},  // how he stands (see poses), what is in his hands (see guns), and its options, for example { scoped: true, strap: 'frame' }
//     coat: fieldJacket41(),                                 // his jacket, from the dress file of his army (us-dress.js, uk-dress.js, de-dress.js) or from coats; or give pieces of your own: torso, pelvis, upper, fore
//     legs: trousers({ wear: wraps.leggings() }),          // trousers, and what is around the leg below them: leggings, anklets, jackboots, puttees
//     head(k) { face(k); helmets.m1(k, { cords: 'ink' }) },
//     ...webbing.su({ cape: true }),                       // a whole set of gear. Or your own: belt(k, S), chest(k, S), back(k, S), with S the cloth below, for hang, lay, strap, along and gear.*
//   }) }
//
// The colours are free, but every tool here starts from this order: main the jacket, panel the trousers (or bags), trim webbing, frame wood, hair and brown leather, metal the gun and black leather,
// rubber the helmet, accent the skin, ink. A tool takes { m: '...' } where another one is wanted. glass has white stripes and glow flickers: only for a lens or a lamp.
// A man may have 26,000 triangles. The bare man with a rifle takes about 14,000, a full set of gear 3,000 to 6,000.
import { Matrix4, Vector3, Euler, Quaternion, ShapeUtils, Vector2 } from 'three'
import { SLOTS, oval, both, scaled } from '../../shape.js'
import { fin, lerp, unit, cross, sub, dot } from '../../forms.js'
import { form, hide, cover, limb } from '../../beasts.js'
import { trooper } from '../../frames.js'
import { beardAt, bootShape, FACES, hairAt, handShape, headShape, partOf, SOLE, wristOf } from './body.js'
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
/** A surface from a function: at(p, q) is a point for p and q from 0 to 1. ps, qs: where its lines are, or how many. ink(p, q): the way the lines go by. hi(i, j): a worn edge. flat: one direction it is lit by, dim: how much darker than the light makes it, 0 to 1. */
export function surf(k, at, { m = 'main', ps = 8, qs = 12, ink, hi, id, turn = false, slot, flat, dim = 0 } = {}) {
  const P = Array.isArray(ps) ? ps : Array.from({ length: ps + 1 }, (_, i) => i / ps), Q = Array.isArray(qs) ? qs : Array.from({ length: qs + 1 }, (_, i) => i / qs), e = 1e-3
  const G = P.map(p => Q.map(q => at(p, q))), f = turn ? -1 : 1
  const N = P.map(p => Q.map(q => { const a = cross(sub(at(Math.min(1, p + e), q), at(Math.max(0, p - e), q)), sub(at(p, q + e), at(p, q - e))), l = Math.hypot(...a); return l < 1e-12 ? null : a.map(x => x / l * f) }))
  // the pole of a dome looks the way its neighbours do
  N.forEach((r, i) => r.forEach((n, j) => { if (!n) { const s = (N[i ? i - 1 : 1] ?? []).filter(Boolean); r[j] = s.length ? unit([0, 1, 2].map(x => s.reduce((a, b) => a + b[x], 0))) : [0, 1, 0] } }))
  const K = ink ? P.map((p, i) => Q.map((q, j) => ink(p, q) ?? N[i][j])) : null, D = dim ? N.map(r => r.map(n => unit([n[0], n[1] - dim, n[2] - dim * .2]))) : N
  free(k, m, () => {
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < Q.length; j++) {
      if (slot) k.s = slot(i, j)
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; if (turn) c.reverse()
      k.quad(...c.map(([a, b]) => G[a][b]), flat ?? c.map(([a, b]) => D[a][b]), K && c.map(([a, b]) => K[a][b]), hi?.(i, j) ? 1 : 0)
    }
  }, id)
}
/**
 * Cloth around a limb or a body, from its joint down. rows: [how far down, forward, half width, front, back, squareness].
 * folds: [y, v, long, slope, high, wide, line = 1]: a fold at the height y and the angle v (0 is the front, PI / 2 the outer or left side), long to each side (in radians), running down by slope for each radian,
 *   with a pen line of that weight in its valley. A thigh, a shin and both parts of an arm with the same id go on without a line between them.
 * Returns the surface S for lay, hang, strap, pocket and cover. S.m is its slot, S.to(y) gives its u for a height y (up is above 0).
 */
export function cloth(k, rows, { m = 'main', n = 16, seg = 1.5, folds = [], id, open = false } = {}) {
  if (k.cuff && m === 'accent') { k.bareArm = open = true; id = WRIST }
  const S = limb(rows), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), F = folds.map(([y, v, l, slope, h, w, line = 1]) => ({ y: -y, v, l, slope: -slope, h, w, line }))
  const G = 1.9, D = (u, v) => { let d = 0; const y = -S.at(u)[1]; for (const f of F) { const a = wrap(v - f.v), t = a / f.l; if (t * t < 1) { const x = (y - f.y - f.slope * a) / f.w; d += f.h * (1 - t * t) * (bell(x) - .75 * bell((x - 1.25) * 1.5)) } } return d }
  const N = Math.round(S.n * seg), us = Array.from({ length: N + 1 }, (_, i) => i / N * S.n), vs = Array.from({ length: n + 1 }, (_, j) => j / n * PI * 2), at = (u, v, g = 1) => S(u, v, F.length ? D(u, v) * g : 0)
  const nrm = (u, v) => { const a = clamp(u - .05, 0, S.n), b = clamp(u + .05, 0, S.n), x = cross(sub(at(b, v, G), at(a, v, G)), sub(at(u, v + .05, G), at(u, v - .05, G))), l = Math.hypot(...x); return l < 1e-7 ? S.normal(u, v) : x.map(q => q / l) }
  const P = us.map(u => vs.map(v => at(u, v))), Q = us.map(u => vs.map(v => S.normal(u, v))), R = F.length ? us.map(u => vs.map(v => nrm(u, v))) : Q
  // the place on the drawn triangles, so that a line on them never sinks
  const on = (u, v) => { const x = clamp(u / S.n * N, 0, N - 1e-6), y = (((v / PI / 2) % 1) + 1) % 1 * n, i = Math.floor(x), j = Math.min(n - 1, Math.floor(y)), a = x - i, b = y - j; return [0, 1, 2].map(q => lerp(lerp(P[i][j][q], P[i + 1][j][q], a), lerp(P[i][j + 1][q], P[i + 1][j + 1][q], a), b)) }
  Object.assign(S, { m, to: y => toRow(S, y), y: u => S.at(u)[1], out: on })
  free(k, m, () => {
    const four = (G, i, j) => [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) k.quad(...four(P, i, j), four(R, i, j), four(Q, i, j))
    // a sleeve ends in an edge with the dark of its inside behind it: the hand comes out there
    const end = k.cuff && m !== 'accent' && !open
    if (end) { const c = S.at(us[N]).slice(0, 3), t = S.axes(us[N]).t, R = [P[N], P[N].map(p => p.map((x, q) => lerp(c[q], x, .84) - t[q] * .015)), P[N].map(p => p.map((x, q) => lerp(c[q], x, .74) - t[q] * .16))]; for (const [i, slot] of [[0, m], [1, 'ink']]) { const was = k.s; k.lathe([[0, 0], [0, 0]], { m: slot }); for (let j = 0; j < n; j++) k.quad(R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1], i ? undefined : t); k.s = was } }
    if (!open) for (const [i, s] of end ? [[0, -1]] : [[0, -1], [N, 1]]) { const c = S.at(us[i]).slice(0, 3), t = S.axes(us[i]).t.map(x => x * s); if (S.at(us[i])[3] > .02) for (let j = 0; j < n; j++) { const q = [c, P[i][j], P[i][j + 1]]; if (s > 0) q.reverse(); k.tri(...q, t) } }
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
/** A flat band through places [point, the way it faces]: w wide, h thick. under: it hangs free, its other face shows too. */
export function ribbon(k, P, w, h = .05, { m = 'trim', id, under = false } = {}) {
  free(k, m, () => {
    const R = P.map(([p, n], i) => { const t = sub((P[i + 1] ?? P[i])[0], (P[i - 1] ?? P[i])[0]), s = unit(cross(n, t)), o = unit(cross(t, s)); return { c: [[1, 0], [1, 1], [-1, 1], [-1, 0]].map(([a, b]) => p.map((x, j) => x + s[j] * a * w / 2 + o[j] * h * b)), s, o } })
    for (let i = 0; i + 1 < R.length; i++) { const A = R[i], B = R[i + 1], neg = v => v.map(x => -x); k.quad(A.c[1], A.c[2], B.c[2], B.c[1], [A.o, A.o, B.o, B.o]); if (under) k.quad(A.c[3], A.c[0], B.c[0], B.c[3], [neg(A.o), neg(A.o), neg(B.o), neg(B.o)]); k.quad(A.c[0], A.c[1], B.c[1], B.c[0], [A.s, A.s, B.s, B.s]); k.quad(A.c[2], A.c[3], B.c[3], B.c[2], [neg(A.s), neg(A.s), neg(B.s), neg(B.s)]) }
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
/** The trunk in a jacket, from the neck to the waist. fat: how thick the cloth is. In front it ends low, at the pit of the throat: from there on the neck of face() shows, unless a collar covers it. */
export const trunk = (fat = 0) => [[-2.48, -.06, .33, .2, .3, 2], [-2.38, -.05, .43, .28, .38, 2], [-2.26, -.03, .64, .36, .47, 2.1], [-2.06, -.02, .95, .5, .55, 2.2], [-1.8, -.02, 1.09, .6, .6, 2.4], [-1.4, 0, 1.08, .73, .62, 2.5], [-.95, .02, 1.02, .77, .6, 2.5], [-.45, .02, .95, .71, .56, 2.4], [0, .02, .91, .66, .56, 2.3], [.14, .02, .9, .64, .55, 2.3]].map(([y, z, w, f, b, e], i) => (i < 2 ? [y, z, w, f, b, e] : [y, z, w + fat, f + fat, b + fat, e]))
/** What hangs below the belt, long: how far down, wide: how much it flares. */
export const skirt = (long, wide = .1, fat = 0) => { const w = .93 + fat, f = .68 + fat, b = .59 + fat; return [[-.1, .02, w, f, b, 2.3], [.12, .02, w + .03, f + .02, b + .05, 2.3], [Math.min(.5, long * .5), .01, w + .14, f + .04, b + .16, 2.3], [Math.min(.9, long * .8), 0, w + .18 + wide * .5, f + .12 + wide * .6, b + .18 + wide * .5, 2.7], [long, 0, w + .2 + wide, f + .16 + wide + Math.max(0, long - .9) * .12, b + .18 + wide, 3]] }

/** Triangles of a shape { V, F, N } in centimetres. keep(a, b, c): which ones, out: how far off its skin. */
const mesh = (k, { V, F, N }, { m = 'accent', keep, out = 0, id, ink } = {}) => free(k, m, () => { const P = out ? V.map((p, i) => p.map((x, q) => x + N[i][q] * (typeof out === 'function' ? out(p) : out))) : V; for (const [a, b, c] of F) if (!keep || keep(V[a], V[b], V[c])) k.tri(P[a], P[b], P[c], [N[a], N[b], N[c]], ink && [ink(V[a], N[a]), ink(V[b], N[b]), ink(V[c], N[c])]) }, id)
/**
 * A hand around a bar along Y, in centimetres: the back of the hand at +X, the fingers go to +Z and around it. bar: how thick the bar is, trigger: the first finger lies on a trigger. way: 'grip', 'hold' (around a stock or a barrel), 'fist', 'open' or 'point' (the first finger straight) instead.
 * m: skin ('accent') or the slot of a glove, which is thicker and has three seams on its back. cuff: how far a gauntlet of that glove goes up over the sleeve, 0 for a glove that ends in it.
 */
export function hand(k, { m = 'accent', bar = 1.9, trigger = false, way = trigger ? 'trigger' : bar > 2.3 ? 'hold' : bar < 1.5 ? 'fist' : 'grip', cuff = 0 } = {}) {
  cm(k, () => {
    const H = handShape(way, bar, k.wrist && (({ at, up }) => ({ at, to: up }))(rootOf(k, { ...k.wrist, up: k.wrist.to, front: k.wrist.to })), k.wrist?.fit), glove = m !== 'accent'; mesh(k, H, { m, id: WRIST, out: glove ? .22 : 0 }); if (!glove) return
    // the seams on the back of the glove, and its gauntlet: a stiff cone over the end of the sleeve
    free(k, m, () => { for (const y of [2.3, .3, -1.7]) for (let i = 0; i < 4; i++) { const p = q => { const z = -3.6 + q * 1.1, x = H.back(y * (1 - q * .02), z); return [x + .3, y, z] }, a = p(i), b = p(i + 1), w = .1; if (a[0] > 0 && b[0] > 0) k.quad([a[0], a[1] + w, a[2]], [b[0], b[1] + w, b[2]], [b[0], b[1] - w, b[2]], [a[0], a[1] - w, a[2]], [.2, -.9, .1], [1, 0, 0]) } }, WRIST)
    if (cuff) { const end = 1 + cuff / 5.5, R = (s, d) => q => { const a = q * 2 * PI, r = 3.2 * soft01((s - .4) / .55) + .7 * clamp((s - .9) / (end - .9), 0, 1) + d; return H.along(s, -.3 + Math.cos(a) * (2.5 + r), -.25 + Math.sin(a) * (3.1 + r)) }, tube = (s0, s1, d0, d1, o) => surf(k, (p, q) => R(lerp(s0, s1, p), lerp(d0, d1, p))(q), { ps: 4, qs: 16, ...o }); tube(.4, end, 0, 0, { m, ps: [0, .2, .4, .6, 1], id: WRIST }); tube(end, end, 0, -.35, { m, ps: 1, id: WRIST + 1 }); tube(end, .8, -.35, -.35, { m: 'ink', ps: 1 }) }
  })
}
/** The hand and a bare forearm with this id go into each other without a line. */
export const WRIST = 60

// ---------------------------------------------------------------- his head
/** Where the neck goes into the trunk (soldier() tells it with k.neck), in centimetres and in the frame of what is drawn now: so the neck stays in its collar when the head turns or the body bows. */
const rootOf = (k, r = k.neck) => { if (!r) return undefined; const M = k.m.clone().invert(); if (r.m) M.multiply(r.m); const at = new Vector3(...r.at).applyMatrix4(M).toArray(), way = v => new Vector3(...v).transformDirection(M).toArray(); return { at, up: way(r.up), front: way(r.front) } }
/**
 * A man's face, from the neck up, in the frame of head(k). who: which man ('a' to 'd', or the numbers of FACES in body.js). beard: 'none', 'stubble' (or a number from 0 to 1: how many days), 'moustache' or 'clipped' (a short one), or a list of them. hair: the surface of brows and hair, null for none at the back. look: where the eyes go (-1 to 1). tired: the creases under his eyes and beside his mouth, 0 to 1.
 * bare: the whole skull is drawn with hair on it, for a head without a helmet; 'shorn': clipped down to the skin, which shows through, darkened, with a soft uneven edge. brow: the slot of the brows, if they are not as the hair. Everything of it is one piece without lines in it (id): the shade makes the face, not the pen.
 */
export function face(k, { m = 'accent', hair = 'frame', beard = 'none', look = 0, bare = false, who = 'a', tired = .65, id = 70, brow = hair } = {}) {
  cm(k, () => {
    const H = headShape(who, rootOf(k)), top = bare ? 99 : 20.5, [ex, ey, ez] = H.eye, o = H.o, B = [beard].flat(), days = Math.max(0, ...B.map(b => (b === 'stubble' ? .7 : +b || 0)))
    // the edge of clipped hair is no line: it comes and goes
    const shorn = bare === 'shorn', crop = ([x, y, z]) => hairAt([x, y, z]) - .5 + .5 * Math.sin(x * 1.9 + .6) * Math.sin(y * 1.3 + z) + .3 * Math.sin(x * 4.1 + z * 2.3 + y)
    // a place that is darker than the light makes it: its shade bends away from the sun, its lines stay
    const dim = ([x, y, z]) => { const X = Math.abs(x), f = z > 0; return days * .5 * beardAt([x, y, z]) + (hair ? (shorn ? .98 * clamp(.62 + crop([x, y, z]) / 2.6, 0, 1) ** 1.3 : .5 * clamp(1 + hairAt([x, y, z]) / 1.6, 0, 1)) : 0) + (f ? .3 * bell((y - 14.35) / .7) * bell((X - 3.2) / 1.7) + .16 * bell((y - 12.1) / .5) * bell((X - 3.2) / 1.5) + .22 * bell(x / 2) * bell((y - 6.2) / .75) + .3 * bell(x / 2) * bell((y - 5.6) / .5) + .2 * bell(x / 1.7) * bell((y - 4.7) / .45) : 0) }
    const shade = (p, n) => { const d = dim(p); return d < .01 ? n : unit([n[0], n[1] - d, n[2] - d * .2]) }, S = H.N.map((n, i) => shade(H.V[i], n))
    k.skin = { H, m: k.m.clone() }
    free(k, m, () => { for (const [a, b, c] of H.F) if (Math.min(H.V[a][1], H.V[b][1], H.V[c][1]) < top) k.tri(H.V[a], H.V[b], H.V[c], [S[a], S[b], S[c]], [H.N[a], H.N[b], H.N[c]]) }, id)
    // a line or a spot drawn on the skin: [x, y] places above and below, d off it
    const on = ([x, y], d) => { const p = H.front(x, y); return [x, y, p[2] + d] }
    const band = (up, down, slot, d, n = [0, .1, 1]) => free(k, slot, () => { for (let i = 0; i + 1 < up.length; i++) { const q = [on(up[i], d), on(down[i], d), on(down[i + 1], d), on(up[i + 1], d)], c = cross(sub(q[1], q[0]), sub(q[3], q[0])); if (c[2] < 0) q.reverse(); k.quad(...q, [n[0] + Math.sign(up[i][0]) * .25, n[1], n[2]]) } }, id)
    for (const s of [1, -1]) k.at(s * ex, ey, ez - .12, () => k.at(0, 0, 0, () => {
      // the eye, x to the temple: the ball, the iris that looks where he looks, and two lids over it
      const R = 1.42, ball = (x, y, r = R) => [x, y, Math.sqrt(Math.max(.02, r * r - x * x - y * y))], hang = o.lid * .34, U = x => .42 - hang - .3 * (x + .2) ** 2 + (x > 0 ? .1 : .02) * x - .04 * x ** 4, L = x => -.5 + .24 * (x - .1) ** 2 + .02 * x ** 4
      surf(k, (p, q) => ball(lerp(-1.36, 1.36, p), lerp(-.75, .7, q)), { m, ps: 6, qs: 4, id, hi: () => true, ink: () => [0, 0, 1] })
      const gx = Math.sin(look * .5) * R * s - .05, gy = -.04, disc = (r, d, slot) => free(k, slot, () => { for (let i = 0; i < 10; i++) { const [a, b] = [i, i + 1].map(j => { const t = j / 10 * 2 * PI; return ball(gx + Math.cos(t) * r, gy + Math.sin(t) * r, R + d) }); k.tri(ball(gx, gy, R + d), a, b, [0, -.3, 1]) } }, id)
      disc(.57, .03, o.iris); disc(.25, .06, 'ink')
      const lid = (edge, far, n) => surf(k, (p, q) => { const x = lerp(-1.5, 1.5, q), e = edge(x), y = lerp(e, far, p); return ball(x * (1 - .12 * p), y, R + .14 + .05 * Math.sin(p * PI)) }, { m, ps: 3, qs: 8, id, turn: n > 0, ink: () => [0, 0, 1] })
      lid(U, 1.25, 1); lid(L, -1.2, -1)
      // the dark edge of the upper lid, heavier to the temple, and a faint one below
      free(k, 'ink', () => { const E = Array.from({ length: 9 }, (_, i) => lerp(-1.42, 1.5, i / 8)); for (let i = 0; i < 8; i++) { const [x, y] = [E[i], E[i + 1]], w = x => .1 + .12 * soft01((x + 1.4) / 2.6), l = x => .055 * soft01((x + .5) / 1.5); k.quad(ball(x, U(x) - .03, R + .2), ball(y, U(y) - .03, R + .2), ball(y, U(y) + w(y), R + .22), ball(x, U(x) + w(x), R + .22), [0, 0, 1]); k.quad(ball(x, L(x) - l(x), R + .2), ball(y, L(y) - l(y), R + .2), ball(y, L(y) + .01, R + .2), ball(x, L(x) + .01, R + .2), [0, 0, 1]) } }, id)
    }, [0, 0, 0], [s, 1, 1]))
    const [bh, bt, bs] = o.brows; if (brow) for (const s of [1, -1]) { const X = [1.35, 2.2, 3.4, 4.6, 5.7], y = [-.22 - bs * .5, 0 - bs * .2, .24, .34, .08], w = [.3, .42, .4, .3, .08]; surf(k, (p, q) => { const t = q * 4, i = Math.min(3, Math.floor(t)), f = t - i, l = L => lerp(L[i], L[i + 1], f), b = on([s * l(X), 15 + bh + l(y) + (1 - 2 * p) * l(w) * bt], 0); return [b[0], b[1], b[2] + .1 + .2 * Math.sin(p * PI)] }, { m: brow, ps: 2, qs: 8, id, turn: s < 0, dim: .35, ink: () => [0, 0, 1] }) }
    // creases in the colour of the shade, not of the pen: under the eyes and from the nose to the corners of the mouth
    if (tired) for (const s of [1, -1]) for (const [w, L] of [[.12, [[1.7, 12.3], [2.5, 11.85], [3.5, 11.75], [4.6, 12.1]]], [.16, [[2.0, 9.2], [2.65, 8.4], [3.1, 7.5], [3.35, 6.7], [3.4, 5.9]]]]) surf(k, (p, q) => { const [x, y] = smooth(L, clamp(q, 0, 1) * (w > .15 ? .35 + .65 * tired ** 2 : 1)), e = (p * 2 - 1) * w * tired * Math.sin(PI * (.1 + .85 * q)), v = w > .15; return on([s * (x + (v ? e : 0)), y - (v ? 0 : e)], .11) }, { m, ps: 1, qs: 10, id, ink: () => [0, 0, 1], turn: s < 0 !== w > .15, flat: [s * .1, -.3, .7] })
    // a shut mouth: one thin line that thins out to its corners
    const [mw, mc] = o.mouth, T = [-1, -.78, -.45, -.15, 0, .15, .45, .78, 1]; band(T.map(t => [t * mw, 6.32 - mc * t * t + .07 * bell((Math.abs(t) - .3) / .25) + .05]), T.map(t => [t * mw, 6.32 - mc * t * t + .07 * bell((Math.abs(t) - .3) / .25) - .13 * Math.sqrt(1.02 - t * t)]), 'ink', .07)
    const tache = B.includes('moustache') ? 1 : B.includes('clipped') ? .72 : 0
    if (tache && hair) surf(k, (p, q) => { const t = q * 2 - 1, a = Math.abs(t), thin = 1 - tache, x = t * (2.75 - .5 * thin), u = 8.25 - 1.1 * thin - .08 * bell(a / .12) - (.95 * a ** 2 + .8 * a ** 7) * tache, l = 6.84 + thin * .4 + .07 * bell(a / .1) - .5 * a ** 2 + .07 * tache * Math.sin(q * 41), b = on([x, lerp(u, l, p)], 0); return [b[0], b[1], b[2] + .05 + .42 * Math.sin(p * PI) ** .6 * (1 - a ** 4)] }, { m: hair, ps: 4, qs: 14, id, dim: .45, ink: () => [0, 0, 1] })
    // short hair: long on top, clipped at the sides and in the neck, where it fades into the skin
    if (hair && !shorn) free(k, hair, () => { const out = f => .04 + Math.min(.85 * clamp(f / 6, 0, 1), bare ? 1 : .12); for (const t of partOf(H, hairAt)) if (Math.max(t[0][0][1], t[1][0][1], t[2][0][1]) < top + 1) k.tri(...t.map(([p, n, f]) => p.map((x, i) => x + n[i] * out(f, p[1]))), t.map(q => q[1])) }, id)
  })
}
const soft01 = t => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x) }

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
/** The skin of the head that face() drew last, in the frame of what is drawn now: { W, F }. */
const headSkin = k => { const { H, m } = k.skin ?? { H: headShape() }; if (!m) return { W: H.V, F: H.F }; const M = k.m.clone().invert().multiply(m), v = new Vector3(); return { W: H.V.map(p => v.set(...p).applyMatrix4(M).toArray()), F: H.F } }
/** How far a line from o along d goes until it leaves this skin. */
const rayOf = ({ W, F }) => (o, d) => { let far = 0; for (const [a, b, c] of F) { const p = W[a], u = sub(W[b], p), v = sub(W[c], p), q = cross(d, v), g = dot(u, q); if (Math.abs(g) < 1e-9) continue; const s = sub(o, p), a1 = dot(s, q) / g, r = cross(s, u), b1 = dot(d, r) / g; if (a1 > -1e-6 && b1 > -1e-6 && a1 + b1 < 1 + 1e-6) far = Math.max(far, dot(v, r) / g) } return far }
/**
 * A chin strap from the rim down the cheeks, drawn tight around the jaw of the face that was drawn before it. y, z, x: where it starts at the side, w how wide, under: [height, depth] of the place under the chin where it runs. m, id: its slot and piece.
 * cup: a shallow cup on the chin, as paratroopers have it (true, or its slot). back: a second strap from behind the ear (its z). buckle: the slot of a small frame buckle on the wearer's left cheek, at: how far down the strap it sits (0 at the rim, 1 under the chin).
 */
export function chinStrap(k, { m = 'frame', y = 13.5, z = -.5, w = 1.6, x = 8.4, under = [1.4, 7], cup = false, back = null, buckle = null, at = .52, id } = {}) {
  const { W, F } = headSkin(k), ray = rayOf({ W, F }), C = [0, ...under], e = unit([0, y - C[1], z - C[2]]), n = [0, -e[2], e[1]], L = Math.hypot(y - C[1], z - C[2]), N = 26
  // where the plane of one edge of the band cuts the head, a string pulled tight around it from rim to rim
  const edge = d => {
    const P = []; for (const f of F) for (let i = 0; i < 3; i++) { const a = W[f[i]], b = W[f[(i + 1) % 3]], p = dot(sub(a, C), n) - d, q = dot(sub(b, C), n) - d; if (p > 0 === q > 0) continue; const c = a.map((v, j) => lerp(v, b[j], p / (p - q))), v = dot(sub(c, C), e); if (v < L - .5 && Math.abs(c[0]) < 8.1) P.push([c[0], v]) }
    P.push([-x, L], [x, L]); P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const S = []; for (const p of P) { while (S.length > 1 && (S.at(-1)[0] - S.at(-2)[0]) * (p[1] - S.at(-2)[1]) - (S.at(-1)[1] - S.at(-2)[1]) * (p[0] - S.at(-2)[0]) <= 0) S.pop(); S.push(p) }
    const l = [0]; for (let i = 1; i < S.length; i++) l.push(l[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]))
    return Array.from({ length: N + 1 }, (_, i) => { const t = i / N * l.at(-1), j = Math.max(1, l.findIndex(q => q >= t - 1e-9)), g = (t - l[j - 1]) / (l[j] - l[j - 1] || 1), u = lerp(S[j - 1][0], S[j][0], g), v = lerp(S[j - 1][1], S[j][1], g); return [0, 1, 2].map(o => C[o] + n[o] * d + e[o] * v + (o ? 0 : u)) })
  }
  const A = edge(w / 2), B = edge(-w / 2), O = A.map((p, i) => unit(cross(sub(B[i], p), sub(A[Math.min(N, i + 1)], A[Math.max(0, i - 1)])))), out = (P, i, h) => P[i].map((q, o) => q + O[i][o] * h)
  free(k, m, () => { for (let i = 0; i < N; i++) { const j = i + 1, s = unit(sub(A[i], B[i])), t = s.map(v => -v); k.quad(out(A, i, .36), out(B, i, .36), out(B, j, .36), out(A, j, .36), [O[i], O[i], O[j], O[j]]); k.quad(out(A, i, 0), out(A, i, .36), out(A, j, .36), out(A, j, 0), s); k.quad(out(B, i, .36), out(B, i, 0), out(B, j, 0), out(B, j, .36), t) } }, id)
  if (back !== null) { const J = out(A, Math.round(N * .7), .2); k.mirror(() => ribbon(k, Array.from({ length: 9 }, (_, i) => { const p = smooth([[x, y - 1, back], [7.4, lerp(y - 1, J[1], .62), lerp(back, J[2], .3)], [7, lerp(y - 1, J[1], .93), lerp(back, J[2], .66)], J], i / 8), o = [0, p[1], 0], d = unit(sub(p, o)), r = Math.max(ray(o, d) + .12, i > 6 ? Math.hypot(...sub(p, o)) : 0); return [o.map((v, j) => v + d[j] * r), d] }), w, .3, { m, id })) }
  if (cup) { const o = [0, 4.4, 5.4], P = (d, up = 0) => (p, q) => { const a = (q * 2 - 1) * .74, h = lerp(.02 - .22 * Math.abs(q * 2 - 1), -1.32, p), r = [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)], l = ray(o, r) + d + up; return o.map((v, j) => v + r[j] * l) }, c = cup === true ? m : cup; surf(k, P(.62), { m: c, ps: 5, qs: 9 }); for (const p of [0, 1]) surf(k, (u, q) => P(.62 * u)(p, q), { m: c, ps: 1, qs: 9, turn: p === 1 }) }
  // the man's left cheek is at +X: the frame of the buckle, its prong, and the loop that holds the loose end
  if (buckle) for (const [t, s] of [[at, 1], [at - .17, 0]]) { const i = Math.round(N * (1 - t / 2)), p = A[i].map((v, o) => (v + B[i][o]) / 2 + O[i][o] * .36), a = unit(sub(A[i], B[i])), c = cross(O[i], a); set(k, p, a, c, O[i], () => { if (!s) return k.box(w + .35, .75, .36, { m, b: 0 }); for (const g of [1, -1]) { k.at(g * (w / 2 + .22), 0, .12, () => k.box(.34, 1.9, .34, { m: buckle, b: 0 })); k.at(0, g * .8, .12, () => k.box(w + .78, .34, .34, { m: buckle, b: 0 })) } k.at(0, .05, .26, () => k.box(.3, 1.6, .2, { m: buckle, b: 0 })) }) }
}
/** Every helmet takes dress(k, H): what is on it, drawn in the same centimetres: blots, a net, a badge. */
const helmet = fn => (k, o = {}) => { let H; cm(k, () => { H = fn(k, o); o.dress?.(k, H) }); return H }
/** A plain star of five points, r centimetres from its middle to a point, around 0 and facing Z. */
const star = (k, r, m) => k.at(0, 0, 0, () => k.plate(Array.from({ length: 10 }, (_, i) => { const a = i / 5 * PI, q = i % 2 ? r * .42 : r; return [Math.sin(a) * q, -Math.cos(a) * q] }), .4, { m, b: 0 }), [PI / 2, 0, 0])
/** A stiff peak in front of a cap, from the angle -a to a: long, how far it hangs. */
const peak = (k, H, { a = .95, t = .97, long = 6.5, drop = 2.6, m = 'main', th = .5 } = {}) => { const at = d => (p, q) => { const g = lerp(-a, a, q), b = H(g, t), w = Math.cos(g / a * PI / 2) ** .55; return [b[0] * (1 + .04 * p), b[1] - drop * p * (.55 + .45 * p) * w - d, b[2] + long * p * w] }; surf(k, at(0), { m, ps: 3, qs: 10 }); surf(k, at(th), { m: 'ink', ps: 1, qs: 10, turn: true }); surf(k, (p, q) => at(th * p)(1, q), { m, ps: 1, qs: 10 }) }
// More of them beside the clothes: pilotka and the SSh-40 in su-dress.js, the British helmets, the beret and the service cap in uk-dress.js, the American helmet with its covers in us-dress.js, cap43 in de-dress.js, the officer's cap in de-officers.js.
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
  /** German steel helmet M35 to M42: the visor steps down to a skirt over the ears that flares out to the neck. raw: the open edge of the M42. cords: a net or chicken wire. strap: worn, buckle: the slot of its buckle (null for none). */
  stahlhelm: helmet((k, { m = 'rubber', cords = false, strap = true, leather = 'metal', buckle = 'trim', cloth: c = null, raw = true, id } = {}) => {
    const g = c ? .35 : 0, H = shell(k, { top: 29.9 + g, e: 2.3, z: -.6, tilt: .02, m: c ?? m, id, bead: raw ? .3 : .55, size: a => [round(20.4, 20, 19, 18.4, 18.2)(a), round(11.7, 11.2, 10.5, 11, 11.8)(a) + g], rim: a => [round(17.7, 17.2, 15.4, 12.4, 11.3, 10.9, 11.2)(a), round(3.0, 1.9, 1.3, 1.5, 2.3, 3.2, 3.7)(a)] })
    if (!c) k.mirror(() => { const p = H(1.25, .66), n = H.normal(1.25, .66); set(k, p, unit(cross([0, 1, 0], n)), unit(cross(n, unit(cross([0, 1, 0], n)))), n, () => k.lathe([[.75, 0], [.7, .4], [0, .5]], { axis: 'z', n: 7, m })) })
    if (cords) net(k, H, { m: cords === true ? 'ink' : cords, n: 9, w: .3, twist: 1.0 })
    if (strap) chinStrap(k, { m: leather, y: 12.5, buckle })
    return H
  }),
  /** Soviet SSh-40: a plain round dome with a short sloping peak, and six rivets low around it. star: the slot of a star in front, if it has one. */
  ssh40: helmet((k, { m = 'rubber', strap = true, web = 'trim', buckle = 'metal', star: st = null, id } = {}) => {
    const H = shell(k, { top: 30.4, e: 2.1, z: -.6, tilt: .04, m, id, size: a => [round(19.6, 19, 18.4, 18, 17.8)(a), round(11.9, 11.6, 10.9, 11.5, 12.1)(a)], rim: a => [round(17.5, 16.4, 13.6, 12.6, 13.6)(a), round(2.9, 1.6, 1.0, 1.1, 1.7)(a)] })
    for (const a of [.7, 1.57, 2.5]) k.mirror(() => { const n = H.normal(a, .8); set(k, H(a, .8), unit(cross([0, 1, 0], n)), unit(cross(n, unit(cross([0, 1, 0], n)))), n, () => k.lathe([[.6, 0], [.5, .35], [0, .45]], { axis: 'z', n: 6, m })) })
    if (st) { const n = H.normal(0, .5); set(k, H(0, .5), [1, 0, 0], unit(cross(n, [1, 0, 0])), n, () => star(k, 2.3, st)) }
    if (strap) chinStrap(k, { m: web, y: 13.8, buckle, at: .4 })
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
  /** The Soviet winter hat of 1940: a crown of cloth, in front a high stiff flap of fur, the flaps for the ears and the neck folded up around it and tied together on top. m: cloth, fur: its slot, star: the slot of a red star on the front flap, ribbon: that of a partisan's red ribbon sewn aslant on it, tie: the cord, fine: how finely it is cut. */
  ushanka: helmet((k, { m = 'main', fur = 'rubber', star: st = 'trim', ribbon: red = null, tie = m, id = 76, fine = 1 } = {}) => {
    const Z = -.7, ro = (f, s, b) => a => { const c = Math.cos(a), t = c * c; return lerp(s, c > 0 ? f : b, t) }, B = ro(10.5, 9.2, 11.1), put = (a, r, y) => [Math.sin(a) * r, y, Z + Math.cos(a) * r], tuft = (a, y) => .16 * Math.sin(a * 9 + y * 1.3) + .1 * Math.sin(a * 21 + y * 2.7) + .12 * Math.sin(y * 2.1 + a * 3)
    // the crown: a soft dome that shows between the flaps
    surf(k, (p, q) => { const a = q * 2 * PI, t = p * PI / 2; return put(a, (B(a) + .7) * Math.cos(t) ** .7, lerp(18, 27.5, Math.sin(t) ** 1.1)) }, { m, ps: 6, qs: Math.round(22 * fine), turn: true, id }); surf(k, (p, q) => { const a = q * 2 * PI; return put(a, (B(a) + 1.2) * (1 - .2 * p), ro(17.2, 15.2, 14.2)(a) + .5 * p) }, { m: 'ink', ps: 1, qs: Math.round(24 * fine) })
    // the flaps: up along the side, over the edge of the crown to the knot; behind they end lower
    const low = ro(17.0, 14.7, 13.7), side = (p, q) => {
      const a = lerp(.5, 2 * PI - .5, q), s = Math.sin(a) ** 2, R = B(a) + 2.3, y0 = low(a), y1 = lerp(21.6, 23.2, s), topY = lerp(24.2, 27.9, s), topR = lerp(8.4, 1.1, s ** 1.5), n = tuft(a, p * 12); if (p < .1) { const t = p / .1; return put(a, B(a) + .6 + 1.5 * Math.sin(t * PI / 2), y0 + .5 - .5 * Math.sin(t * PI)) }
      if (p < .55) { const t = (p - .1) / .45; return put(a, lerp(B(a) + 2.1, R, t) + .45 * Math.sin(t * PI) + n, lerp(y0 + .5, y1, t)) } const t = (p - .55) / .45 * PI / 2; return put(a, lerp(R, topR, 1 - Math.cos(t)) + n * Math.cos(t), lerp(y1, topY, Math.sin(t)))
    }
    surf(k, side, { m: fur, ps: [0, .05, .1, .24, .4, .55, .66, .77, .88, 1], qs: Math.round(34 * fine), turn: true, id: id + 1 }); surf(k, (p, q) => { const a = side(1, q); return [a[0] * (1 - .12 * p), a[1] - 1.5 * p, Z + (a[2] - Z) * (1 - .12 * p)] }, { m: fur, ps: 1, qs: Math.round(34 * fine), turn: true, id: id + 1 })
    // the front flap stands against them, thick, its upper corners round
    const front = (p, q, d = 0) => { const e = q * 2 - 1, a = e * .86, top = 24.9 - 3.4 * Math.abs(e) ** 3.6, y0 = 16.7 + .5 * e * e, n = tuft(a + 4, p * 10) * .8; if (p < .1) { const t = p / .1; return put(a, B(a) + .5 + 2.2 * Math.sin(t * PI / 2) + d, y0 + .4 - .4 * Math.sin(t * PI)) } if (p < .78) { const t = (p - .1) / .68; return put(a, B(a) + 2.7 + .75 * Math.sin(t * PI) + .3 * t + n + d - 1.6 * Math.abs(e) ** 7, lerp(y0 + .4, top - .7, t)) } const t = (p - .78) / .22 * PI / 2; return put(a, B(a) + 3.0 + n * Math.cos(t) - 2.9 * (1 - Math.cos(t)) + d - 1.6 * Math.abs(e) ** 7, top - .7 + .9 * Math.sin(t)) }
    surf(k, front, { m: fur, ps: [0, .05, .1, .24, .4, .58, .78, .86, .93, 1], qs: Math.round(20 * fine), turn: true, id: id + 2 }); for (const q of [0, 1]) surf(k, (p, r) => { const a = front(p, q); return [a[0] * (1 - .16 * r), a[1], Z + (a[2] - Z) * (1 - .16 * r)] }, { m: fur, ps: 6, qs: 1, turn: q === 0, id: id + 2 })
    // between its upper edge and the crown no light comes through
    surf(k, (p, q) => { const b = front(1, q), e = q * 2 - 1, a = e * .86, y = b[1] - 1.3, s = clamp((y - 18) / 9.5, 0, 1) ** (1 / 1.1), r = (B(a) + .7) * Math.sqrt(1 - s * s) ** .7 - .4; return put(a, lerp(Math.hypot(b[0], b[2] - Z), r, p), lerp(b[1], y, p)) }, { m: fur, ps: 1, qs: Math.round(20 * fine), turn: true, id: id + 2 })
    // the cord that ties the flaps together
    k.tube([[-3.4, 27.5, -1.4], [-1, 28.3, -1.2], [1, 28.3, -1.2], [3.4, 27.5, -1.4]], .28, { m: tie, n: 5, step: 2 }); for (const s of [1, -1]) k.tube([[0, 28.4, -1.2], [s * 1.5, 28.9, -.2], [s * 1.9, 28.1, .9]], .24, { m: tie, n: 5, step: 2 })
    const mid = front(.5, .5); if (st) k.at(0, mid[1] + .2, mid[2] + .05, () => star(k, 1.8, st), [.02, 0, 0])
    if (red) ribbon(k, Array.from({ length: 11 }, (_, i) => { const t = i / 10, q = lerp(.84, .2, t), p = lerp(.3, .62, t), a = (q * 2 - 1) * .86; return [front(p, q, .25), [Math.sin(a), 0, Math.cos(a)]] }), 2.1, .15, { m: red })
  }),
  /** A knitted cap, rolled up at its edge. */
  knit: helmet((k, { m = 'main' } = {}) => { const H = shell(k, { top: 27.6, e: 2.3, z: -.7, bend: 1, m, bead: .2, size: a => [21, round(9.9, 8.7, 10.7)(a)], rim: a => [round(17.2, 15.6, 14.6)(a), .2] }); onShell(k, H, Array.from({ length: 9 }, (_, i) => [i / 8 * 2 * PI, .86]), 4, { m, seg: 3, d: .1, h: .9 }); return H }),
}

// ================================================================ his uniform
const ID = { arm: [61, 62], leg: [63, 63], trunk: 65, skirt: 65, seat: 63 }
/**
 * A boot or a shoe below the ankle, in centimetres: one of 30 cm, drawn after a real foot. cap: a seam over the toes, laces: how it is closed in front, shaft: how high it goes over the ankle (a shoe: 0). id: see mesh().
 */
export function boot(k, { m = 'frame', sole = 'ink', cap = true, laces = true, shaft = 7, lace = 'ink', id } = {}) {
  cm(k, () => {
    const B = bootShape(shaft || 1.5), top = (x, z) => { let best = -99, n = [0, 1, 0]; for (const [a, b, c] of B.F) { const A = B.V[a], P = B.V[b], C = B.V[c], d = (P[2] - C[2]) * (A[0] - C[0]) + (C[0] - P[0]) * (A[2] - C[2]); if (Math.abs(d) < 1e-9) continue; const p = ((P[2] - C[2]) * (x - C[0]) + (C[0] - P[0]) * (z - C[2])) / d, q = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / d, r = 1 - p - q; if (p > -.01 && q > -.01 && r > -.01) { const y = p * A[1] + q * P[1] + r * C[1]; if (y > best) { best = y; n = unit([0, 1, 2].map(i => p * B.N[a][i] + q * B.N[b][i] + r * B.N[c][i])) } } } return { p: [x, best, z], n } }
    mesh(k, B, { m, id, keep: (a, b, c) => Math.min(a[1], b[1], c[1]) > -9.75 || Math.max(a[1], b[1], c[1]) > -9 })
    const line = (pts, w, slot, d) => { const P = pts.map(([x, z]) => top(x, z)).filter(q => q.p[1] > -50); if (P.length > 1) ribbon(k, P.map(({ p, n }) => [p.map((x, i) => x + n[i] * d), n]), w, .12, { m: slot }) }
    if (cap) line([[-4.9, 13.2], [-3.4, 14.9], [-1.4, 15.8], [.8, 15.8], [3, 15], [5, 13.2]], .5, 'ink', .02)
    if (laces) { for (let i = 0; i < 4; i++) { const z = 11 - i * 2.1, x = .1 + z * .02; line([[x - 2.1, z - .3], [x, z], [x + 2.1, z - .3]], .55, lace, .12) } for (let i = 0; i < 3 && shaft > 3 + i * 1.8; i++) k.at(0, 1.4 + i * 1.9, 5.55 - i * .12, () => k.box(3.6, .55, .5, { m: lace, b: 0 }), [-.25, 0, 0]) }
    const S = SOLE.map(([x, z]) => [x - .6 * clamp(z / 10, 0, 1), z]), heel = S.filter(p => p[1] < 1.5)
    k.at(0, -10.6, 0, () => { k.loft([{ y: 0, p: scaled(S, .97) }, { y: 1.25, p: S }], { m: sole }); k.loft([{ y: 0, p: heel }, { y: 2.3, p: heel }], { m: sole }) })
  })
}
/** The thigh of a trouser leg, a long. cut: 'straight' a leg as wide at the knee as it needs, 'full' the Soviet one and breeches: wide at the hip and the thigh, close at the knee. */
const THIGH = (a, f = 0, cut = 'straight') => (cut === 'full'
  ? [[-.5, 0, .3 + f, .32 + f, .36 + f, 2], [-.15, 0, .5 + f, .5 + f, .56 + f, 2.1], [.3, .01, .6 + f, .57 + f, .65 + f, 2.2], [.95, .02, .625 + f, .57 + f, .63 + f, 2.2], [1.55, .02, .56 + f, .52 + f, .55 + f, 2.1], [2.05, .03, .455 + f, .47 + f, .455 + f, 2], [a, .04, .4 + f * .6, .445 + f * .6, .39 + f * .6, 2], [a + .26, .04, .33, .32, .33, 2]]
  : [[-.5, 0, .3 + f, .32 + f, .36 + f, 2], [-.15, 0, .47 + f, .48 + f, .54 + f, 2.1], [.25, 0, .54 + f, .545 + f, .605 + f, 2.2], [.95, .02, .515 + f, .535 + f, .555 + f, 2.2], [1.7, .03, .47 + f, .49 + f, .48 + f, 2.1], [a, .04, .44 + f, .465 + f, .42 + f, 2], [a + .26, .05, .36 + f, .36 + f, .36 + f, 2]])
/** The folds of a trouser leg: pulled from the crotch and the hip, pressed together at the back of the knee. */
const THIGHFOLDS = a => [[-.72, -1.05, .9, .5, .04, .13, .6], [-1.15, -.95, .8, .42, .028, .13, 0], [-a + .42, PI, 1.2, .14, .04, .12, .6], [-a + .1, PI - .1, 1.3, -.08, .055, .12, .7], [-1.3, 1.5, .8, -.45, .03, .13, .5], [-.62, PI + .3, .9, .3, .04, .14, .6]]
/** The seat of the trousers: flat in front, both legs grow out of it, so its lower half is shaded like the legs below. fly: the seams that show when no skirt of a coat lies over them. */
function seatOf(k, m, f = 0, fly = true) {
  const S = limb([[.05, 0, .93, .64, .58, 2.3], [.45, 0, 1.05 + f, .665 + f, .7 + f, 2.4], [.85, 0, 1.095 + f, .645 + f, .745 + f, 2.6], [1.1, 0, 1.03 + f, .575 + f, .665 + f, 2.7], [1.28, 0, .8, .44, .53, 2.5], [1.4, 0, .4, .24, .34, 2], [1.44, 0, .1, .06, .1, 2]]), n = 18, us = [0, .8, 1.5, 2.2, 3, 3.5, 4, 4.6, 6], vs = Array.from({ length: n + 1 }, (_, j) => j / n * 2 * PI), P = us.map(u => vs.map(v => S(u, v)))
  Object.assign(S, { to: y => toRow(S, y), y: u => S.at(u)[1], out: (u, v) => S(u, v) })
  const N = us.map((u, i) => vs.map((v, j) => { const o = S.normal(u, v), [x, y, z] = P[i][j], t = clamp((-y - .25) / .5, 0, 1), q = clamp((Math.abs(x) - .54) / .62, -.95, .95), w = q < 0 ? q * clamp((Math.abs(x) - .03) / .22, 0, 1) : q, l = [Math.sign(x) * w, 0, Math.sign(z || 1) * Math.sqrt(1 - w * w)]; return unit(o.map((e, i) => lerp(e, l[i], t))) }))
  free(k, m, () => { for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j < n; j++) k.quad(P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]) }, ID.seat)
  if (fly) { pen(k, S, [[-.06, .14], [-.62, .13], [-.84, .1], [-.98, .0]], .016, { even: true }); k.mirror(() => pen(k, S, [[-.16, 1.02], [-.78, 1.34]], .026, { even: true })); pen(k, S, [[-.06, PI], [-.7, PI], [-1.3, PI]], .024, { even: true }) }
  return S
}
/** Around the knee, at the height y, the thigh and the shin take the light as one round thing: where the two run into each other no zigzag of light and dark shows, however far the knee bends. */
const kneed = (k, y, fn) => { let S; flex(k, Object.assign(p => p, { turn([a, b, c], n) { const h = b - y, t = clamp((.5 - Math.abs(h)) / .36, 0, 1), w = t * t * (3 - 2 * t) * .92; if (!w) return n; const l = Math.hypot(a, h, c) || 1, m = Math.hypot(...n) || 1; return unit([a, h, c].map((v, i) => lerp(n[i] / m, v / l, w))) } }), () => { S = fn() }); return S }
/**
 * Trousers down to the knee and below, tucked in at the height `to` (from the knee, down): a straight leg that hangs in a short soft fold over what holds it. m: their cloth, fat: how wide they are, puff: how far that fold stands out, cut: 'straight' or 'full' (see THIGH),
 * map: the British pocket on the left thigh, side: a seam down the outer side, wear(k, b, s): what is below them. boots: the options of boot(). s is 1 on the left leg, -1 on the right one.
 */
export function trousers({ m = 'panel', fat = 0, to = .9, puff = .06, cut = 'straight', map = false, side = false, wear, boots = {}, fly = true } = {}) {
  const full = cut === 'full', f = fat * (full ? .6 : 1), p = puff * .6, w = y => (full ? [.385, .425, .4] : [.435, .455, .44]).map(x => x - (full ? .015 : .025) * y + f)
  return {
    seat: k => seatOf(k, m, fat * .5, fly),
    thigh(k, a, s) {
      const S = kneed(k, -a, () => cloth(k, THIGH(a, fat, cut), { m, n: 18, seg: 2, id: ID.leg[s > 0 ? 0 : 1], folds: THIGHFOLDS(a) }))
      if (side) pen(k, S, [[.1, PI / 2], [-1.1, PI / 2], [-a, PI / 2]], .03, { even: true })
      if (map && s > 0) pocket(k, S, [-.38, -1.55], [-.35, 1.0], { m, flap: .3, point: .12, h: .05 })
      return S
    },
    shin(k, b, s) {
      const row = (y, z, q, d = 0) => { const [x, g, h] = w(y); return [y, z, x + q, g + q, h + q + d, 2] }, S = kneed(k, 0, () => cloth(k, [[-.26, .03, .35 + f, .37 + f, .33 + f, 2], [0, .045, ...w(0), 2], row(to * .3, .02, 0, .012), row(Math.max(to * .55, to - .4), .005, 0, .015), row(to - .17, 0, p * .75, .02), row(to - .02, 0, p, .015), row(to + .05, 0, p * .35), [to + .075, 0, .3, .32, .34, 2]], { m, n: 18, seg: 1.8, open: true, id: ID.leg[s > 0 ? 0 : 1], folds: [[-.1, PI, 1.3, .12, .045, .11, .6], [-to * .45, 1.2, 1.1, .26, .012, .16, .5], [-to + .26, -.7, 1.2, -.16, .012, .15, .5]] }))
      wear?.(k, b, s, S)
    },
    boot: k => { boot(k, wear ? { shaft: wear.foot ? 1.5 : 0, ...boots, ...wear.boots } : boots); wear?.foot?.(k) },
  }
}
const SPAT = 66, SHAFT = 72
/** How far the skin of the laced boot lies from the middle of the ankle, in centimetres, at the height y, in the direction a: 0 the toes, PI / 2 the outer side. */
const bootAt = (() => {
  const seen = new Map(); let B
  return (y, a) => {
    const id = Math.round(y * 20) * 1000 + Math.round((((a / 2 / PI) % 1 + 1) % 1) * 360); if (seen.has(id)) return seen.get(id); B ??= bootShape(9)
    const x = Math.sin(a), z = Math.cos(a); let r = 0
    for (const t of B.F) { const P = []; for (let i = 0; i < 3; i++) { const p = B.V[t[i]], q = B.V[t[(i + 1) % 3]]; if (p[1] > y !== q[1] > y) { const f = (y - p[1]) / (q[1] - p[1]); P.push([lerp(p[0], q[0], f), lerp(p[2], q[2], f) + .5]) } } if (P.length < 2) continue; const [p, q] = P, e = [q[0] - p[0], q[1] - p[1]], d = x * e[1] - z * e[0]; if (Math.abs(d) < 1e-9) continue; const g = (p[0] * e[1] - p[1] * e[0]) / d, h = (p[0] * z - p[1] * x) / d; if (g > r && h > -.01 && h < 1.01) r = g }
    seen.set(id, r || 5); return r || 5
  }
})()
/** A skin through rings of points that lie closed around something, from the top down, with a smooth shade. */
export function drape(k, G, { m = 'trim', id } = {}) {
  const n = G[0].length, at = (i, j) => G[clamp(i, 0, G.length - 1)][(j + n) % n], N = G.map((r, i) => r.map((_, j) => { const v = cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))); return Math.hypot(...v) < 1e-9 ? [0, 1, 0] : unit(v) }))
  free(k, m, () => { for (let i = 0; i + 1 < G.length; i++) for (let j = 0; j < n; j++) { const q = (j + 1) % n; k.quad(G[i][j], G[i + 1][j], G[i + 1][q], G[i][q], [N[i][j], N[i + 1][j], N[i + 1][q], N[i][q]]) } }, id)
}
/** What stands over the ankle leans with the shin: k.shin is the way of the shin seen from the foot, as soldier() and figure() set it (without it the shin stands upright). For points in centimetres. */
function leans(k) {
  const [x, y, z] = k.shin ?? [0, 1, 0], l = Math.hypot(x, z), a = Math.min(Math.atan2(l, y), .7), u = l > 1e-3 ? [x / l * Math.sin(a), Math.cos(a), z / l * Math.sin(a)] : [0, 1, 0], X = unit([1 - u[0] * u[0], -u[0] * u[1], -u[0] * u[2]]), Z = cross(X, u)
  return p => { const t = clamp((p[1] + .4) / 3, 0, 1), w = t * t * (3 - 2 * t); return p.map((v, i) => lerp(v, X[i] * p[0] + u[i] * p[1] + Z[i] * p[2], w)) }
}
/**
 * The lower end of a gaiter, drawn on the boot so that it turns with the foot: it lies on the shoe and ends in one clean curve. edge: how high that curve lies over the instep, at the sides and at the heel, in centimetres from the ankle (the street is at -10.6). out: how far the cloth stands off.
 * strap: the slot of a band under the arch of the shoe, buckle: that of its buckle at the outer side. Give it as wear.foot; id 66 is that of the gaiter on the shin.
 */
export function gaiterFoot(k, { m = 'trim', edge = [.4, -2, -2.2], out = .5, strap: st = null, buckle = 'metal', id = SPAT, top = 3.6, n = 18, rows = 4 } = {}) {
  const E = a => { const c = Math.cos(a); return edge[1] + (c > 0 ? c * c * (edge[0] - edge[1]) : c * c * (edge[2] - edge[1])) }, L = leans(k), at = (y, a, d) => { const r = bootAt(y, a) + d; return L([Math.sin(a) * r, y, Math.cos(a) * r - .5]) }, way = j => { const a = j / n * 2 * PI; return a - .55 * Math.sin(a) }
  cm(k, () => {
    drape(k, [...Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: n }, (_, j) => { const a = way(j); return i < 2 ? at(top - i, a, [-1, .15][i]) : at(lerp(top - 2.2, E(a), (i - 2) / (rows - 2)), a, out) })), Array.from({ length: n }, (_, j) => { const a = way(j); return at(E(a) + .1, a, .05) })], { m, id })
    if (st) for (const s of [1, -1]) {
      const a = s * 1.36, y0 = E(a) + .6, P = [y0, lerp(y0, -7.4, .5), -7.4].map(y => at(y, a, y === y0 ? out + .05 : .25)), z = P[1][2], x = s > 0 ? 5.5 : -3.5; P.push([lerp(P[2][0], x, .6), -8.8, z], [x, -9.6, z], [x - s * .4, -10.5, z]); ribbon(k, P.map((p, i) => [p, unit([s, i > 1 && i < 4 ? -.6 : 0, 0])]), 2.3, .28, { m: st })
      if (s > 0 && buckle) { const p = at(y0 - 1.5, a, .55); k.at(p[0], p[1], p[2], () => { for (const q of [1, -1]) { k.at(0, q * 1.1, 0, () => k.box(.45, .5, 3.1, { m: buckle, b: 0 })); k.at(0, 0, q * 1.35, () => k.box(.45, 2.4, .5, { m: buckle, b: 0 })) } }, [0, 0, .12]) }
    }
  })
}
/** The ankle of a tall boot: it joins the shaft on the shin and the foot, so that both are one boot. Give it as wear.foot, the shaft and the boot (boots: { id: 72 }) with the same id. */
export const ankle = (k, { m = 'metal', id = SHAFT, n = 18 } = {}) => { const L = leans(k); cm(k, () => drape(k, [[6, -.3], [5, .06], [3.6, .25], [2.1, .4], [.6, .42], [-1, .3], [-2.6, .12], [-3.6, -.15]].map(([y, d]) => Array.from({ length: n }, (_, j) => {
  // below it is the skin of the shoe, above that of the shaft
  const a = j / n * 2 * PI, s = Math.sin(a), c = Math.cos(a), r = bootAt(y, a) + d, t = clamp(y / 5, 0, 1), w = t * t * (3 - 2 * t), q = (y - 2.1) / 4.2; return L([lerp(s * r, s * (4.76 + .8 * q + d), w), y, lerp(c * r - .5, .3 + c * (c > 0 ? 5.1 + q + d : 5.3 + 1.2 * q + d), w)])
})), { m, id })) }
/** What goes around the leg between the trousers and the shoe: each is wear(k, b, s) for the shin, with foot(k) for what lies on the shoe and turns with it. */
export const wraps = {
  /** US canvas leggings of 1938: high, closed at the outer side by a light cord between hooks and eyelets, their lower edge over the top of the shoe, a web strap with a black buckle under its arch. y: their upper end, from the knee. */
  leggings: ({ m = 'trim', y = .84, lace = 'accent', hook = 'metal' } = {}) => Object.assign((k, b) => {
    const S = cloth(k, [[y - .06, 0, .37, .39, .42, 2], [y, 0, .39, .41, .44, 2], [y + .35, -.01, .38, .39, .45, 2], [b - .8, .0, .335, .345, .385, 2], [b - .34, .01, .3, .325, .345, 2], [b - .14, .02, .29, .32, .305, 2], [b, .03, .24, .28, .26, 2], [b + .04, .03, .1, .1, .1, 2]], { m, n: 16, seg: 1.5, id: SPAT, folds: [[-b + .34, .2, 1.1, .1, .022, .08, .5], [-b + .62, PI, 1.0, -.1, .02, .08, .4]] })
    pen(k, S, [[-y - .02, 1.66], [-1.5, 1.66], [-b + .06, 1.62]], .03, { even: true }); const n = 8, h = i => -y - .1 - i * (b - y - .22) / (n - 1)
    k.one(() => { for (let i = 0; i < n; i++) { pen(k, S, [[h(i), 1.44], [h(i) - .06, 1.84]], .03, { m: lace, even: true, seg: 1, d: .03 }) } }); k.one(() => { for (let i = 0; i < n; i++) lay(k, S, h(i), 1.44, () => k.box(.9, .7, .4, { m: hook, b: 0 })) })
  }, { foot: k => gaiterFoot(k, { m, edge: [-2.4, -5.0, -4.8], strap: m, buckle: hook, n: 20, rows: 5 }), boots: { shaft: -.4, laces: false } }),
  /** Short canvas gaiters with two straps and buckles on the outer side: the German one (leather straps: strap 'metal') and the British anklet (straps in the same web). They end at the ankle: the boot shows all round below them. y: their upper end. Trousers: to: y. */
  anklets: ({ m = 'trim', strap: st = m, metal = 'metal', y = 1.5, edge = [.6, -1.9, -2] } = {}) => Object.assign((k, b) => {
    const S = cloth(k, [[y - .05, 0, .33, .35, .36, 2], [y, 0, .365, .38, .4, 2], [y + .25, .01, .35, .37, .385, 2], [b - .3, .02, .325, .36, .365, 2], [b - .14, .02, .31, .34, .33, 2], [b, .02, .25, .28, .25, 2], [b + .04, .02, .1, .1, .1, 2]], { m, n: 16, seg: 1, id: SPAT, folds: [[-b + .3, .2, 1.0, .1, .018, .08, .5]] })
    pen(k, S, [[-y, 2.2], [-b + .3, 2.2], [-b + .08, 2.2]], .026, { even: true })
    for (const d of [.13, b - y - .16]) { strap(k, S, [[-y - d, .7], [-y - d, 1.5], [-y - d, 2.45]], 1.9, { m: st, h: .35, d: .05, seg: 3 }); lay(k, S, -y - d, 1.5, () => { for (const q of [1, -1]) { k.at(q * 1.1, 0, 0, () => k.box(.5, 2.7, .7, { m: metal, b: 0 })); k.at(0, q * 1.15, 0, () => k.box(2.5, .5, .7, { m: metal, b: 0 })) } }, { d: .035 }) }
  }, { foot: k => gaiterFoot(k, { m, edge }), boots: { shaft: -.4 } }),
  /** High boots, the trousers tucked in: German marching boots and the Soviet sapogi. One boot from the toes to the calf. y: their upper end, m: leather. wide: how loose the top is. seam: a line down the side. */
  jackboots: ({ m = 'metal', y = .62, wide = 0, seam = true } = {}) => Object.assign((k, b) => {
    const S = cloth(k, [[y + .1, 0, .38 + wide, .4 + wide, .44 + wide, 2], [y, 0, .425 + wide, .445 + wide, .49 + wide, 2], [y + .06, 0, .43 + wide, .45 + wide, .495 + wide, 2], [y + .5, -.01, .415 + wide * .8, .425 + wide * .8, .475 + wide * .8, 2], [b - .62, 0, .345, .365, .4, 2], [b - .36, .01, .315, .345, .37, 2], [b - .12, .02, .27, .29, .3, 2], [b, .02, .2, .22, .22, 2]], { m, n: 16, seg: 1.4, id: SHAFT, folds: [[-b + .46, .1, 1.2, .1, .02, .07, .6], [-b + .7, .5, 1.0, -.12, .018, .08, .5], [-b + .5, PI, 1.0, .1, .02, .07, .5]] })
    if (seam) pen(k, S, [[-y - .05, PI / 2], [-b + .5, PI / 2]], .022, { even: true })
  }, { foot: k => ankle(k, { m }), boots: { shaft: 0, id: SHAFT } }),
  /** Cloth bands wound around the shin: puttees. */
  puttees: ({ m = 'trim', y = .7 } = {}) => Object.assign((k, b) => { const S = cloth(k, [[y - .05, 0, .36, .38, .42, 2], [y, 0, .41, .43, .47, 2], [y + .5, 0, .39, .4, .45, 2], [b - .3, .02, .31, .34, .35, 2], [b - .1, .02, .3, .34, .34, 2], [b + .02, .03, .27, .31, .3, 2]], { m, n: 16, id: SPAT }); for (let i = 0; i < 8; i++) pen(k, S, Array.from({ length: 7 }, (_, j) => [-y - .1 - i * .19 - j * .033, j / 6 * 2 * PI]), .024, { even: true, seg: 2 }) }, { foot: k => gaiterFoot(k, { m, edge: [.8, -.6, -.4] }), boots: { shaft: .4 } }),
}
/** Sleeves. gather: how full the cloth is where it is drawn together into a cuff of its own, cuff(k, S, b, s): draws that (else one seam runs around). The elbow is at v = 0 and its bend at v = PI: there the cloth is pressed together, and from the shoulder it is pulled down to the elbow. bent: how far the arm is bent, from 0 to 1. */
export const sleeve = ({ m = 'main', fat = 0, cuff, gather = 0 } = {}) => ({
  upper(k, a, s, bent = .6) { const h = .03 + .06 * bent; return cloth(k, [[-.29, 0, .14, .15, .15], [-.2, 0, .265 + fat, .28 + fat, .28 + fat], [0, 0, .355 + fat, .385 + fat, .385 + fat], [.45, 0, .365 + fat, .4 + fat, .385 + fat], [1.1, 0, .345 + fat, .365 + fat, .36 + fat], [a, .03, .335 + fat, .355 + fat, .345 + fat], [a + .16, .05, .27 + fat, .27 + fat, .27 + fat], [a + .25, .05, .1, .1, .1]], { m, n: 20, seg: 2.6, id: ID.arm[s > 0 ? 0 : 1], folds: [[-.26, 1.9, 1.0, .5, .045, .1, .8], [-.62, 1.2, 1.1, -.5, .05, .11], [-1.0, .9, 1.0, -.5, .035, .11, 0], [-a + .78, PI - .35, 1.7, .34, h * .75, .1, .8], [-a + .46, PI - .15, 2.1, .2, h, .1], [-a + .14, PI, 2.3, .06, h * 1.1, .1], [-a + .3, .5, .9, -.3, .04, .1, .7]] }) },
  fore(k, b, s, bent = .6) {
    const h = .03 + .06 * bent, S = cloth(k, [[-.35, .03, .06, .06, .06], [-.31, .03, .19, .19, .19], [-.18, .04, .3 + fat, .32 + fat, .29 + fat], [.06, .03, .335 + fat, .365 + fat, .335 + fat], [.5, 0, .32 + fat, .335 + fat, .33 + fat], ...(gather ? [[b - .52, 0, .29 + fat + gather, .29 + fat + gather, .285 + fat + gather], [b - .38, 0, .252 + fat, .252 + fat, .252 + fat]] : [[1.0, 0, .28 + fat, .28 + fat, .28 + fat]]), [b - .02, 0, .25 + fat, .25 + fat, .25 + fat], [b + .06, 0, .215 + fat, .215 + fat, .215 + fat]], { m, n: 20, seg: 2.6, id: ID.arm[s > 0 ? 0 : 1], folds: [[-.14, PI, 2.3, -.06, h * 1.1, .09], [-.42, PI + .15, 2.0, -.2, h * .9, .1], [-.74, PI + .4, 1.6, -.32, h * .65, .1, .8], [-b + .66, .8, 1.5, .2, .045, .09, .7], [-b + .5, -1.6, 1.2, -.15, .04, .08, .7]] })
    if (cuff) cuff(k, S, b, s); else pen(k, S, [[-b + .3, 0], [-b + .3, PI], [-b + .3, 2 * PI]], .025, { even: true, seg: 6 }); return S
  },
})
/** A collar that stands up around the neck and lies down over the coat, open at the throat. gap: half the angle that stays open, drop: how far its points hang down, high: its fold at the nape (in front it lies lower, so that the chin is free), out: how far it lies out. Gives its outer face back: (p from the fold to the edge, q from the wearer's left end round to the right one, d off it), for tabs and braid. */
export function collar(k, { m = 'main', gap = .42, drop = .2, high = 2.66, out = .15, id = k.piece + 1, h = .04 } = {}) {
  const at = (p, q, d = 0) => { const a = lerp(gap, 2 * PI - gap, q), s = Math.sin(a), c = Math.cos(a), e = Math.exp(-(((Math.min(q, 1 - q)) / .12) ** 2)), f = .5 + .5 * c, r = lerp(.42, .46 + out + .05 * e, p) + d, y = high - .3 * f - .04 * e - p * (.34 - .14 * f + drop * e) + .05 * Math.sin(p * PI) + d * .5; return [s * r * 1.02, y, .06 + c * r * .94 + e * p * .08] }
  surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: 18, id }); surf(k, (p, q) => at(p, q, 0), { m, ps: 1, qs: 18, id, turn: true })
  // the fold at the neck and the stand below it, its lower edge and its two ends
  surf(k, (p, q) => { const a = at(0, q, h), b = at(0, q, 0); return p < .5 ? a.map((x, i) => lerp(b[i], x, p * 2)) : a }, { m, ps: 2, qs: 18, id }); surf(k, (p, q) => { const b = at(0, q, 0); return [b[0] * .97, b[1] - .42 * p, .06 + (b[2] - .06) * .97] }, { m, ps: 1, qs: 18, id })
  surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: 18, id }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 3, qs: 1, id, turn: q === 1 })
  return (p, q, d = 0) => at(p, q, h + d)
}
/** What shows in an open collar: a shirt, or the skin. */
const throat = (k, S, { m = 'panel', to = 1.75, w = .3, skin: s = null } = {}) => { cover(k, S, { u: [S.to(2.5), S.to(to)], v: [q => -w * (1 - q) - .02, q => w * (1 - q) + .02], h: .03, m, b: 0, na: 3, nb: 2, sink: .02, worn: false }); if (s) cover(k, S, { u: [S.to(2.6), S.to(to + .35)], v: [q => -w * .6 * (1 - q) - .02, q => w * .6 * (1 - q) + .02], h: .05, m: s, b: 0, na: 2, nb: 2, sink: .02, worn: false }) }
const HEMFOLDS = l => [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-l * .5, .75, .7, .3, .03, .1], [-l * .55, -.85, .7, -.3, .03, .1], [-l * .5, 2.6, .8, .2, .045, .12], [-l * .56, -2.4, .8, -.2, .045, .12]]
const TRUNKFOLDS = [[1.5, 1.25, .9, .6, .055, .12], [1.5, -1.25, .9, -.6, .055, .12], [1.1, 1.1, .8, .5, .04, .11, 0], [1.1, -1.1, .8, -.5, .04, .11, 0], [.62, 1.35, 1.0, -.35, .055, .12], [.56, -1.35, 1.0, .35, .055, .12], [.26, .8, .9, -.12, .055, .11, .7], [.24, -.9, .9, .12, .055, .11, .7], [.26, 2.4, 1.0, -.25, .06, .12], [.3, -2.4, 1.0, .25, .06, .12], [1.25, 2.2, .8, .5, .045, .11, .8], [1.25, -2.2, .8, -.5, .045, .11, .8]]
/** The jackets. Each gives torso, pelvis, upper and fore; o changes its surface (m), how thick it is (fat) and more. */
// More of them in us-dress.js (field jacket, work suit, jump suit, wool shirt), de-dress.js (tunic), de-dress-special.js (smocks), uk-dress.js (blouse, denim, denison, trench) and su-dress.js (the tunics of 1935 and 1943, greatcoat, padded jacket).
export const coats = {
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
  telogreika: ({ m = 'main', stud = 'frame', long = 1.0, fat = .1 } = {}) => { const roll = (S, k, y0, y1, n, w = .015) => { for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 * PI; pen(k, S, [[y0, v], [(y0 + y1) / 2, v], [y1, v]], w, { even: true, seg: 2 }) } }, A = sleeve({ m, fat: .07 }); return {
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
/** The same on one side only: s 1 is his left, -1 his right. */
const oval1 = (k, s, x, y, z, h, l, m = 'ink') => k.at(s * x, y, z, () => k.lathe(s > 0 ? [[1, .1], [0, .1]] : [[0, -.1], [1, -.1]], { axis: 'x', n: 10, m }), [0, 0, 0], [1, h / 2, l / 2])
/** A sling that hangs under a gun from z0 to z1. It turns its flat side out where it hangs loose. */
const sling = (k, z0, y0, z1, y1, sag, m0 = 'trim', x = -1.2, w = 2.6, m = k.strap ?? m0) => k.strap !== null && ribbon(k, Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [x, lerp(y0, y1, t) - Math.sin(t * PI) * sag, lerp(z0, z1, t)] }).map((p, i, L) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(14, i + 1)], t = i / 14, q = 1.05 * Math.sin(PI * clamp(t * 1.25 - .125, 0, 1)), u = unit([0, b[2] - a[2], -(b[1] - a[1])]); return [p, [Math.sin(q) * (x > 0 ? 1 : -1), u[1] * Math.cos(q), u[2] * Math.cos(q)]] }), w, .35, { m, under: true })
/** A steel band around the wood of a rifle, at z, l long: it follows the wood. */
const ring = (k, z, top, low, w, l = 1.5, m = 'metal', e = 2.6) => wood(k, [[z - l / 2, top, low, w, e], [z + l / 2, top, low, w, e]], { m })
/** A long flat rib pressed out of the steel, on both sides or on one (s). */
const rib = (k, x, y, z, h, l, { m = 'metal', s = [1, -1], d = .3 } = {}) => { for (const e of s) k.at(e * x, y, z, () => k.box(d, h, l, { m, b: Math.min(.12, d * .4) })) }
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
const frontSight = (k, z, y, h = 2.2, m = 'metal', hood = false) => { block(k, 0, y + h * .35, z, .9, h * .8, 2.4, m); if (hood) k.at(0, y + h * .5, 0, () => turned(k, [[h * .5, z - 1.4], [h * .64, z - 1.4], [h * .64, z + 1.4], [h * .5, z + 1.4], [h * .5, z - 1.4]], m)); else k.mirror(() => k.at(.75, y + h * .5, z, () => k.box(.4, h, 1.8, { m, b: .1 }), [0, 0, -.22])) }

/**
 * The weapons. Each has: draw(k, options), butt (the middle of the butt plate), grip and grip2 (the two hands: { at, bar: the way the hold runs, thick: half of it, pole, back }), muzzle (how far its end is), len in cm.
 * Give one to soldier() as gun, or draw it on a back or a sling with cm(k, () => guns.x.draw(k)). To build a variant: { ...guns.kar98k, draw(k) { guns.kar98k.draw(k); scope(k, 5.4, 6) } }.
 */
// Some stand beside the men who have them: mosin and svt40 in su-dress.js, ptrs41 in su-guards.js, the M1919A6 in us-airborne.js, schreck (the launcher with its shield) in de-tank-hunters.js, fg42E in de-paratroopers.js, greaseGun in us-engineers.js, piat in uk-commandos.js, boys in uk-rifle-section.js.
export const guns = {
  // ---------------------------------------------------------------- United States
  /** M1 Garand: a long brown stock with a pistol swell, two hand guards with a steel band between them, and the gas cylinder under the bare muzzle. */
  garand: { len: 110, butt: [0, -9.4, -33.5], finger: [-.3, -7.9, .5], grip: { at: [0, -6.6, -8.5], bar: [0, .76, .65], thick: 2.2, wood: { at: [0, -6.3, -8.5], dir: [0, .25, .97], w: 1.9, h: 2.95 } }, grip2: { at: [0, -1.4, 32], thick: 2.3 }, muzzle: 76.8, draw(k, { strap: st = 'trim' } = {}) {
    wood(k, [[-33, -3.6, -15.6, 1.9], [-31.5, -3.4, -15.4, 2.2], [-25, -3.1, -13.4, 2.2], [-18, -2.8, -11.3, 2.05], [-12, -2.8, -9.9, 1.95], [-8.5, -3.3, -9.3, 1.9], [-5, -2.4, -6.9, 2.0], [-1, -1.2, -6.4, 2.35], [8, -.2, -6.4, 2.5], [15, .2, -5.8, 2.5], [24, .3, -4.9, 2.4], [33, 0, -4.2, 2.25], [40.6, 0, -3.7, 2.1]])
    plate(k, -33.2, -3.4, -15.7, 4.2)
    // the open receiver with the sight behind it, the operating rod at its right
    side(k, [[-4.5, -2.6], [-3, .4], [.6, 1.6], [17.4, 1.9], [17.4, -.6], [-4.5, -3]], 3.5, 'metal'); block(k, 0, 1.6, 10.4, 2.2, .7, 9, 'ink'); block(k, 0, 2.5, 2.4, 2.6, 2.2, 2.8); k.at(-1.5, 2.3, 2.4, () => k.lathe([[0, -1.3], [.9, -1.3], [.9, 0]], { axis: 'x', n: 8, m: 'metal' })); k.at(1.5, 2.3, 2.4, () => k.lathe([[.9, 0], [.9, 1.1], [0, 1.1]], { axis: 'x', n: 8, m: 'metal' }))
    block(k, -2.45, .3, 17, .9, .9, 22, 'metal'); block(k, -3.1, .7, 7.4, 1.6, .9, 1.4, 'metal')
    wood(k, [[17.4, 2.0, -.6, 2.1, 2.4], [29, 2.05, -.8, 2.05, 2.4], [40.6, 1.95, -1, 1.95, 2.4]]); ring(k, 41.6, 2.1, -3.8, 2.2, 2); wood(k, [[42.6, 1.9, -2.7, 1.95, 2.3], [52, 1.8, -2.5, 1.85, 2.3], [61.6, 1.7, -2.3, 1.75, 2.3]])
    pipe(k, 61, 76.8, 1.05); k.at(0, -2.0, 0, () => turned(k, [[0, 61], [1.15, 61], [1.15, 73.4], [.8, 74], [0, 74]])); ring(k, 62.4, 1.6, -3.3, 1.7, 1.8); block(k, 0, -.7, 72.4, 2.4, 3.2, 2.6)
    frontSight(k, 73, 1, 2.6); guard(k, -6.3); if (st) sling(k, -24, -13.6, 41, -3.8, 4.4, st)
  } },
  /** M1 carbine: short and light, one hand guard, a small straight magazine, a thin bare barrel. para: the folding wire stock of the M1A1. */
  carbine: { len: 90, butt: [0, -9, -33], finger: [-.3, -5.8, .5], grip: { at: [0, -5.6, -8], bar: [0, .76, .65], thick: 2, wood: { at: [0, -5.3, -8.2], dir: [0, .2, .98], w: 1.8, h: 2.9 } }, grip2: { at: [0, -1.2, 24], thick: 2.2 }, muzzle: 57.4, draw(k, { para = false } = {}) {
    if (para) { handle(k, -2.6, -13.5, { z: -6, m: 'frame' }); k.mirror(() => k.tube([[.9, -3.4, -7], [.9, -4.6, -20], [.9, -6.4, -32]], .45, { m: 'metal', n: 5, step: 2 })); k.tube([[.9, -4.6, -32], [0, -4.4, -33], [0, -14, -33], [0, -14.4, -31]], .5, { m: 'metal', n: 5, step: 2 }); block(k, 0, -6.4, -20, 2.6, 5.4, 6, 'frame') }
    wood(k, para ? [[-6, -1.4, -4.8, 2], [0, -.9, -4.2, 2.1], [14, .2, -3.7, 2.1], [24, .3, -3.4, 2], [34.4, .3, -3.2, 1.8]] : [[-32.6, -4.1, -13.9, 1.8], [-31, -3.8, -13.8, 2.05], [-22, -2.9, -11.4, 2.0], [-14, -2.2, -8.9, 1.85], [-8.5, -2.4, -8.3, 1.8], [-5, -1.8, -5.4, 1.9], [0, -.9, -4.2, 2.1], [14, .2, -3.7, 2.1], [24, .3, -3.4, 2], [34.4, .3, -3.2, 1.8]]); if (!para) { plate(k, -32.8, -4, -14, 3.6); k.at(-2.02, -8.6, -29.4, () => k.box(.2, 6, 1.1, { m: 'ink', b: 0 })); k.at(2.0, -8.4, -28, () => k.box(.24, 2.8, 6.4, { m: 'ink', b: 0 })); k.at(2.1, -8.4, -27.4, () => k.box(.5, 1.4, 4.4, { m: 'metal', b: .1 })) }
    side(k, [[-5, -1.4], [-4, .8], [0, 1.6], [13, 1.7], [13, -.8], [-5, -2]], 3, 'metal'); block(k, 0, 2.5, -2.4, 2.4, 1.8, 2.2); block(k, 0, 1.3, 7, 1.8, .7, 7, 'ink'); block(k, -2.3, -.4, 13, .8, 1.1, 14)
    wood(k, [[13.2, 1.9, -.6, 1.9, 2.4], [23, 1.9, -.8, 1.9, 2.4], [34, 1.8, -1, 1.8, 2.4]]); ring(k, 35.2, 1.6, -3.2, 1.85, 2.2); wood(k, [[36.2, -.4, -2.9, 1.5, 2.3], [38.4, -.8, -2.4, 1.1, 2.2]]); pipe(k, 34, 57.4, .9); frontSight(k, 55.4, .8, 2.2); guard(k, -4.2, { deep: 3 }); mag(k, [[8.4, -3.6, 2], [8.4, -13.6, 2]], 2.4); if (!para) sling(k, -26, -6, 34, -2.6, 5, 'trim', 1.6)
  } },
  /** The Thompson M1A1 of 1943 and 1944, 81 cm long: a plain square body, the knob of the bolt in its slot at the right, a smooth thin barrel without rings and without a brake, a straight fore end with a long groove, a wooden pistol grip with places for the fingers, a stock that drops far, a sight behind between two fixed ears. long: the magazine for thirty rounds instead of twenty. sag: which way is down for its web sling, as [y, z] of the weapon. */
  thompson: { len: 81, butt: [0, -14.5, -42.4], grip: { at: [0, -9.6, -6.1], bar: [0, .91, .41], thick: 1.9 }, grip2: { at: [0, -2.3, 22.6], thick: 2.2 }, muzzle: 38, draw(k, { long = false, sag = [-1, 0], strap: st = 'trim' } = {}) {
    // the stock with its steel plate
    wood(k, [[-42.6, -8.7, -20.7, 1.7], [-41.6, -8.2, -20.6, 2.1], [-34, -5.9, -17.1, 2.15], [-27.6, -4.6, -14.0, 2.05], [-21.6, -3.6, -10.8, 1.9], [-16, -3.0, -8.0, 1.75], [-11.6, -2.8, -5.8, 1.6]]); side(k, [[-43.4, -8.2], [-42.3, -7.9], [-41.8, -20.9], [-42.8, -21.0]], 4.1, 'metal', { b: .3 })
    // the body, the frame below it, the grip, the guard, the trigger and the magazine
    side(k, [[-21.4, -.9], [-20.4, .6], [-19, 1.0], [12.6, 1.0], [12.6, -3.3], [-19.6, -3.3], [-21.4, -2.6]], 3.9, 'metal', { b: .35 }); side(k, [[-13, -3], [8.6, -3], [8.6, -5.2], [3.4, -6.4], [-2, -6.4], [-5, -5.6], [-13, -4.9]], 3.0, 'metal', { b: .3 })
    side(k, [[-8.4, -5.0], [-3.0, -5.4], [-3.3, -7.2], [-4.4, -8.2], [-4.4, -9.6], [-5.6, -10.6], [-5.6, -12], [-6.6, -12.8], [-7.2, -15.3], [-8.4, -16], [-11.2, -15], [-10.6, -11.6], [-9.6, -8]], 3.3, 'frame', { b: .8 }); const w = (P, r) => k.tube(P, r, { m: 'metal', n: 5, step: 1 })
    w([[0, -6.2, -2], [0, -8.6, -1.6], [0, -9, 2.2], [0, -8.2, 3.6], [0, -5.8, 3.9]], .42); w([[0, -6.2, .4], [0, -7.8, 1.2]], .4); side(k, [[3.6, -3.4], [7.3, -3.4], [7.3, long ? -23 : -16.6], [3.6, long ? -23 : -16.6]], 2.3, 'metal', { b: .25 })
    // the port and the knob of the bolt at the right, the catches at the left, the sight with its two ears
    block(k, -1.9, .1, 6.9, .3, 1.5, 5.4, 'ink', { b: .05 }); block(k, -1.92, -1.2, 2.6, .2, .5, 8, 'ink', { b: 0 }); k.at(-3.1, -1.2, -1.6, () => k.lathe([[0, 0], [.9, .1], [.9, 1.5], [.6, 1.7]], { axis: 'x', n: 8, m: 'metal' })); block(k, 2.05, -3.6, 1.8, .5, 1.5, 3.4); block(k, 2.05, -3.4, -5.4, .5, 1.1, 2.2)
    k.mirror(() => k.at(1.35, 0, 0, () => side(k, [[-20, .8], [-13, .8], [-14.4, 2.7], [-16.8, 2.7]], .5, 'metal', { b: .1 }))); block(k, 0, 1.6, -17, 2, 1.6, .6)
    // the barrel, the sight in front, the fore end with its groove, the eyes of the sling
    turned(k, [[1.2, 12.4], [1.2, 13.6], [1.0, 14.6], [.9, 37.6], [.8, 38], [.5, 38], [.5, 36.6], [0, 36.6]], 'metal', { n: 9 }); side(k, [[34.6, .8], [37.8, .8], [37.4, 2.7], [36.2, 2.7]], .7, 'metal', { b: .1 })
    wood(k, [[12.6, -.6, -4.3, 1.75, 3.4], [14.4, -.2, -4.5, 2.05, 3.4], [24, -.2, -4.5, 2.1, 3.4], [32.6, -.4, -4.1, 1.9, 3.4], [34.4, -1.0, -3.5, 1.5, 3.4]]); k.mirror(() => block(k, 2.02, -2.3, 23, .18, .7, 13, 'ink', { b: .05 }))
    w([[0, -4.2, 29.4], [-1.2, -5.8, 29.4], [1.2, -5.8, 29.4], [0, -4.2, 29.4]], .3); w([[0, -17.8, -35.6], [-1.2, -19.6, -36.2], [1.2, -19.6, -36.2], [0, -17.8, -35.6]], .3)
    if (st) ribbon(k, Array.from({ length: 12 }, (_, i) => { const t = i / 11, f = 4 * t * (1 - t) * 8.5; return [[-.6 * Math.sin(t * PI), lerp(-19.6, -5.8, t) + sag[0] * f, lerp(-36.2, 29.4, t) + sag[1] * f], [-1.3 * Math.sin(t * PI) ** .6, -sag[0], -sag[1]]] }), 3, .3, { m: st, under: true })
  } },
  /** Browning Automatic Rifle M1918A2: a long steel receiver, a box magazine under it, a wooden fore end, the gas tube below a long barrel. legs: its bipod at the muzzle ('open', 'shut' or false: most men threw it away). */
  bar: { len: 121, butt: [0, -9, -43], grip: { at: [0, -5.8, -9], bar: [0, .8, .6], thick: 2.2 }, grip2: { at: [0, -2, 30], thick: 2.6 }, muzzle: 78, draw(k, { legs: bi = false } = {}) {
    wood(k, [[-43, -3, -15, 1.9], [-41, -2.8, -14.8, 2.2], [-32, -2.6, -12, 2.2], [-22, -2.4, -9.4, 2.1], [-15.6, -1.5, -7.2, 1.95], [-13, -1.1, -6.4, 1.85]]); plate(k, -43, -2.8, -15, 4.2)
    side(k, [[-14, -.9], [-9, 2.4], [-2, 3.2], [22, 3.2], [24.4, 2], [24.4, -4.2], [3, -4.4], [-8, -4.4], [-12, -6.7], [-14, -6.8]], 4, 'metal', { b: .5 }); block(k, 0, 4.2, -6, 2.6, 2.2, 5); block(k, -2.2, .8, 10, .6, 2, 7, 'ink'); mag(k, [[10.4, -4, 4.2], [10.4, -13, 4.2]], 2.8); guard(k, -4.4, { z1: 5.6 })
    wood(k, [[24, 1.6, -5, 2.6, 2.4], [32, 1.5, -5, 2.6, 2.4], [42.6, 1.2, -4.4, 2.3, 2.4]]); pipe(k, 24, 78, 1.15); pipe(k, 42, 62, 1.0, 'metal', -2.9); block(k, 0, -1.4, 61.6, 2.4, 4.6, 2.4); turned(k, [[1.1, 71], [1.6, 71.2], [1.6, 78], [1.2, 78]]); frontSight(k, 67, 1, 2.6); if (bi) bipod(k, -1.4, 73, 26, { shut: bi === 'shut' }); sling(k, -30, -12, 24, -4.6, 6, 'trim')
  } },
  /** Bazooka M1A1: a plain steel pipe, a wooden rest under it, a pistol grip, and a round wire screen at the muzzle. m9: the longer one of 1944 that comes apart, with a metal rest. */
  bazooka: { len: 138, grip: { at: [0, -9.6, -.6], bar: [0, .97, .22], thick: 1.8 }, grip2: { at: [0, -4, 24], thick: 3.4 }, muzzle: 62, shoulder: -24, draw(k, { m9 = false } = {}) {
    const a = m9 ? -84 : -76, b = m9 ? 70 : 62; turned(k, [[2.9, a + 1], [3.4, a], [3.7, a], [3.7, b], [3.0, b], [3.0, b - 6], [0, b - 6]], 'panel', { n: 16 }); turned(k, [[2.9, a + 7], [0, a + 7]].reverse(), 'ink'); k.lathe([[3.0, a + .2], [3.0, a + 7], [0, a + 7]].reverse().map(([r, z]) => [r, z]), { axis: 'z', n: 14, m: 'ink' })
    side(k, m9 ? [[-32, -3], [-18, -3], [-19, -9], [-30, -9]] : [[-34, -3], [-17, -3], [-20, -7], [-22, -14], [-33, -11]], m9 ? 1.6 : 3.2, m9 ? 'metal' : 'frame', { b: .5 }); handle(k, -3.4, -14.6, { z: -.4, back: 1.6, l: 3.6 }); guard(k, -3.6, { z0: 1, z1: 7.4, deep: 3.6 }); if (!m9) side(k, [[-9, -3.4], [-5, -3.4], [-5.6, -9.6], [-8.6, -9.6]], 2.6, 'metal')
    k.at(3.9, 2.4, 16, () => k.box(.7, 4.2, 5, { m: 'metal', b: .2 })); k.at(3.9, 2.6, b - 8, () => k.box(.7, 4.6, 1.4, { m: 'metal', b: .2 })); for (const z of m9 ? [a + 4, -4, b - 2] : [a + 3, -44]) turned(k, [[3.7, z - 1], [4.1, z - .8], [4.1, z + .8], [3.7, z + 1]], 'metal', { n: 16 })
    k.at(0, 0, b, () => { if (m9) turned(k, [[3.7, -2], [4.8, 2.4], [4.4, 2.6], [3.4, -1]], 'panel', { n: 16 }); else { k.lathe([[8.2, -.4], [8.7, 0], [8.2, .4], [7.8, 0], [8.2, -.4]], { axis: 'z', n: 18, m: 'metal' }); for (let i = 0; i < 4; i++) k.at(0, 0, 0, () => k.at(0, 5.9, -.8, () => k.box(.5, 4.8, .5, { m: 'metal', b: 0 }), [-.3, 0, 0]), [0, 0, PI / 4 + i * PI / 2]) } }); sling(k, -34, -4, 40, -3.7, 9, 'trim')
  } },
  // ---------------------------------------------------------------- Germany
  /** Karabiner 98k: a wooden stock with one band and a front band, the barrel bare on top between them, the bolt bent down, a hand guard only before the rear sight, a short bare muzzle with a hooded sight, a steel butt plate, and the sling along its left side. */
  kar98k: { len: 111, butt: [0, -10.8, -34], finger: [-.3, -8.1, .5], grip: { at: [0, -7, -9.5], bar: [0, .76, .65], thick: 2.2, wood: { at: [0, -6.6, -9.5], dir: [0, .17, .985], w: 1.9, h: 3.2 } }, grip2: { at: [0, -1.8, 28], thick: 2.3 }, muzzle: 77, draw(k, { strap: st = 'metal', scoped = false } = {}) {
    wood(k, [[-33.6, -5.4, -16.4, 1.9], [-32, -5, -16.3, 2.2], [-26, -4.1, -14.6, 2.2], [-20, -3.4, -12.5, 2.1], [-14, -2.9, -10.1, 1.95], [-9.5, -3.4, -9.9, 1.9], [-6, -2.6, -7.8, 1.95], [-2, -1.2, -6.5, 2.2], [6, -.3, -6.7, 2.35], [14, .1, -5.0, 2.35], [23, .3, -4.3, 2.3], [34, .2, -3.6, 2.1], [50, 0, -3, 1.95], [60.6, -.2, -2.7, 1.8]]); plate(k, -33.9, -5.2, -16.5, 4.2); k.at(0, -10, -26, () => k.mirror(() => k.at(2.0, 0, 0, () => k.lathe([[1.1, 0], [1.1, .4], [.5, .5], [0, .3]], { axis: 'x', n: 8, m: 'metal' })))); k.mirror(() => k.at(2.02, -8.2, -19.4, () => k.box(.24, 3.8, 1.2, { m: 'ink', b: 0 })))
    // the receiver, the cocking piece with its safety behind it, the bolt, the bare barrel under the sight
    side(k, [[-6.4, -1.8], [-5.4, .8], [-1, 1.2], [4, 1.2], [5, .7], [11, .7], [12, 1.7], [17.6, 1.7], [17.6, -1], [-6.4, -2.4]], 2.9, 'metal'); block(k, 0, .5, -7.4, 1.4, 1.6, 2.6); block(k, 0, 1.9, -5.4, 2.4, 1.2, .9); bolt(k, .3, .2); pipe(k, 17, 34, 1.3); block(k, 0, -7, 6.6, 2.2, .7, 8)
    side(k, [[21, 1.2], [32, 1.2], [32, 2.4], [30.4, 3.2], [28.6, 2.5], [23.4, 2.3], [22.4, 2.9], [21, 2.4]], 2.1, 'metal'); wood(k, [[33, 1.8, -.5, 1.8, 2.3], [50.4, 1.45, -.7, 1.65, 2.3]]); ring(k, 51, 1.6, -3.2, 2.1, 1.8); ring(k, 62.6, 1.3, -2.9, 2.0, 4.4)
    pipe(k, 50, 77, .95); pipe(k, 64, 69.6, .45, 'metal', -1.9, 6); frontSight(k, 73.6, .7, 2, 'metal', true); guard(k, -6.5); if (scoped) scope(k, 5.4, 4, 26)
    if (st) { ribbon(k, [[-19.4, -8.4], [-12, -9.2], [2, -7.6], [18, -5.0], [36, -3.0], [50.6, -1.6]].map(([z, y], i) => [[i && i < 5 ? 2.75 : 2.4, y, z], [1, 0, 0]]), 2.4, .4, { m: st }); k.at(2.95, -6.2, 11, () => k.box(.5, 3.1, 1.5, { m: st, b: .1 }), [-.16, 0, 0]) }
  } },
  /** Gewehr 43: a self-loading rifle: bare steel from the bolt to the rear sight, before it a high hand guard with two slots on each side, the cocking handle with its round knob at the left, the ten round box with its ribs, a steel band, a long bare barrel with a tall sight. */
  g43: { len: 113, butt: [0, -9.6, -36], finger: [-.3, -7.5, .5], grip: { at: [0, -6.2, -10], bar: [0, .76, .65], thick: 2.2, wood: { at: [0, -4.8, -10.2], dir: [0, .14, .99], w: 1.9, h: 2.85 } }, grip2: { at: [0, -.6, 30], thick: 2.7 }, muzzle: 77, draw(k, { scoped = false } = {}) {
    wood(k, [[-35.6, -4, -15.8, 1.9], [-34, -3.6, -15.8, 2.2], [-28, -2.5, -14.6, 2.2], [-20, -1.9, -11.6, 2.1], [-14, -1.7, -9.2, 1.95], [-10.4, -2, -7.6, 1.85], [-7.6, -1.6, -7.5, 1.95], [-4.6, -.8, -6.2, 2.1], [0, -.2, -5.8, 2.3], [10, .3, -5.6, 2.4], [22, .6, -4.8, 2.35], [36, .5, -3.7, 2.2], [55, .3, -2.4, 1.95]]); plate(k, -35.9, -3.8, -15.9, 4.2); k.mirror(() => block(k, 2.06, -6.6, -19.4, .24, 3.4, 1.3, 'ink', { b: 0 }))
    // the steel on top: the cap behind, the carrier of the bolt with its handle, the mouth for the clip, the sight with its leaf
    side(k, [[-7.4, -1.2], [-6.6, 1.1], [3, 1.5], [26.6, 1.7], [26.6, -.6], [-7.4, -1.6]], 3.3, 'metal'); block(k, 0, 1.5, 2, 2.3, .7, 10, 'metal'); k.tube([[1.2, 2.0, 9.6], [3.6, 2.4, 9.8], [4.6, 2.6, 10.2]], .55, { m: 'metal', n: 6, step: 2 }); k.at(4.7, 2.6, 10.2, () => k.lathe([[0, -1], [.95, -.6], [.95, .6], [0, 1]], { axis: 'x', n: 8, m: 'metal', soft: true }))
    side(k, [[7.8, 1.5], [12.6, 1.5], [12.2, 3.3], [8.2, 3.3]], 2.9, 'metal'); block(k, 0, 3.3, 10, 1.6, .5, 2.6, 'ink'); side(k, [[16.4, 1.6], [26.6, 1.6], [26.6, 2.6], [24.6, 3.6], [22.6, 2.9], [17.6, 2.7]], 2.2, 'metal'); block(k, 0, 3.5, 21, 1.5, .5, 6); block(k, 0, 3.9, 23.4, 2.6, .8, 1)
    // the hand guard with its slots, the screw in the stock, the band
    wood(k, [[26.6, 2.7, -.4, 2.1, 2.5], [40, 2.85, -.6, 2.05, 2.5], [54.6, 2.75, -.8, 1.95, 2.5]]); k.mirror(() => { for (const z of [44.6, 49]) block(k, 2.02, 1.0, z, .2, .9, 2.4, 'ink', { b: 0 }); k.at(2.36, -2.2, 21, () => k.lathe([[1, 0], [.9, .25], [0, .3]], { axis: 'x', n: 8, m: 'metal' })) }); ring(k, 57, 2.6, -2.4, 2.1, 4, 'metal', 3)
    side(k, [[9.2, -5.2], [18.4, -4.6], [18.8, -11.2], [9.8, -11.8]], 2.7, 'metal'); k.mirror(() => { for (const z of [10.9, 12.9, 14.9, 16.9]) block(k, 1.42, -8.6 + z * .05, z, .26, 5.4, .7, 'metal', { b: 0 }) })
    pipe(k, 58, 77, .95); pipe(k, 58, 66, .35, 'metal', -1.8, 6); frontSight(k, 73.6, .9, 3.0, 'metal', true); guard(k, -5.9); if (scoped) scope(k, 6.4, 5, 24, { x: -.6 }); sling(k, -24, -13, 46, -3.0, 13, 'metal', 1.4)
  } },
  /** StG 44: a wooden butt on a bare steel end piece, a pressed steel body in two halves with the port and its lid on the right and the cocking knob on the left, a brown grip, the long bent magazine with its ribs, a pressed hand guard with one long rib and a row of small holes, the gas plug above the bare barrel, a high front sight. */
  stg44: { len: 94, butt: [0, -4.6, -34], grip: { at: [0, -8.4, -7.4], bar: [0, .93, .36], thick: 1.8 }, grip2: { at: [0, 0, 30], thick: 2.5 }, muzzle: 60, draw(k) {
    wood(k, [[-34, 1.6, -12, 1.7], [-32.6, 1.9, -12.4, 2.0], [-26, 1.8, -9.4, 2.0], [-19, 1.5, -5.6, 1.9], [-15.6, 2.4, -3.8, 1.9], [-13, 3.0, -3.2, 1.9]]); plate(k, -34, 1.6, -12.2, 3.6); k.mirror(() => k.at(1.96, -5.4, -26, () => k.box(.2, 2.6, 1.1, { m: 'ink', b: 0 })))
    side(k, [[-13.2, 3.3], [-7, 3.3], [-7, -3.5], [-13.2, -3.5]], 4.2, 'metal', { b: .5 }); side(k, [[-7, 3.4], [19.6, 3.4], [20.8, 2.6], [20.8, -1.4], [-7, -1.4]], 4.3, 'metal', { b: .7 }); side(k, [[-7.2, -1.2], [6.8, -1.2], [6.8, -4.6], [3, -5.4], [-5, -5.4], [-7.2, -4.6]], 3.5, 'metal', { b: .4 }); side(k, [[6.4, -1.2], [17, -1.2], [16.6, -6], [8, -6], [6.4, -4.8]], 3.9, 'metal', { b: .5 })
    rib(k, 1.75, -2.9, 0, 1.7, 8.6); rib(k, 1.95, -3.2, 12, 2.0, 6.4); handle(k, -4.6, -15.4, { z: -6.4, back: 3.4, l: 4 }); guard(k, -5.2, { deep: 3, z1: 4.6 })
    // right: the port and its lid hanging open; left: the slit and the knob of the cocking handle
    k.at(-2.12, 1.2, 10.4, () => k.box(.24, 1.7, 5, { m: 'ink', b: 0 })); k.at(-2.5, -.5, 10.4, () => k.box(.4, 1.5, 5.6, { m: 'metal', b: .1 }), [0, 0, -.25]); k.at(2.12, 2.1, 2.6, () => k.box(.24, .6, 13, { m: 'ink', b: 0 })); k.at(2, 2.1, 9, () => k.lathe([[.5, 0], [.5, 1.6], [.9, 1.8], [.9, 3], [0, 3.1]], { axis: 'x', n: 8, m: 'metal' }))
    side(k, [[8, 3], [18.6, 3], [18, 4.6], [15, 5.2], [9.4, 5.6], [8, 4.8]], 2, 'metal'); block(k, 0, 5.7, 10.4, 2.6, 1.3, 1.2)
    const M = [[13.6, -5.6, 3], [14.6, -12, 3], [16.8, -19, 2.9], [20.2, -26.2, 2.8]]; mag(k, M, 2.6); side(k, [[17, -25.9], [23.2, -26.4], [23, -27.3], [16.8, -26.8]], 3, 'metal'); for (const s of [1, -1]) for (const q of [-.8, .8]) k.tube(M.map(([z, y, h], i) => [s * 1.3, y + (i ? 0 : -1.4) + (i === 3 ? 1.2 : 0), z + q * h * .55 - (i === 3 ? .5 : 0)]), .17, { m: 'metal', n: 4, step: 2 })
    // the hand guard, the gas plug and the barrel
    wood(k, [[20.6, 3.1, -2, 2.3, 3], [30, 3, -1.9, 2.2, 3], [39.4, 2.7, -1.6, 1.95, 3]], { m: 'metal' }); rib(k, 2.1, 1.1, 29.6, 1, 14); k.one(() => { for (let i = 0; i < 5; i++) for (const s of [1, -1]) oval1(k, s, 2.2 - i * .04, -.6, 24 + i * 3, .8, .8) }); side(k, [[39, 3], [42, 3], [42, -1.4], [39, -1.6]], 2.4, 'metal'); pipe(k, 41, 58.6, .85); turned(k, [[.85, 58], [1.35, 58.2], [1.35, 60], [.6, 60], [.6, 59], [0, 59]]); k.at(0, 2.3, 0, () => turned(k, [[.75, 41.8], [.75, 44], [.4, 44.2], [.4, 48], [.6, 48.3], [.6, 49], [0, 49]], 'metal', { n: 7 }))
    side(k, [[53.4, -1.2], [57, -1.2], [56.4, 4], [54, 4]], 1.7, 'metal'); frontSight(k, 55.2, 3.9, 2.4, 'metal', true); sling(k, -25, -7, 40.6, -1.6, 10, 'metal', 1.6)
  } },
  /** MP 40: a steel tube over a dark brown lower body, a ribbed black housing with the long straight magazine that the left hand holds, the cocking knob on the left at the front of its slot, the port on the right, a thin barrel with a rest under it, and a stock of two thin arms with a narrow butt. shut: the stock folded under it. body: the slot of the lower body. */
  mp40: { len: 83, butt: [0, -5, -33], grip: { at: [0, -9, -7], bar: [0, .93, .36], thick: 1.7 }, grip2: { at: [0, -8, 23.6], bar: [0, 1, 0], thick: 2, back: [1, -.1, 0], pole: [.7, -.9, -.2] }, muzzle: 50, draw(k, { shut = false, body = 'frame' } = {}) {
    turned(k, [[0, -8.6], [1.8, -8.6], [2.3, -7.8], [2.3, -4], [2.12, -3.8], [2.12, 26.4], [2.4, 26.6], [2.4, 29], [2.6, 29.2], [2.6, 32], [1.7, 32.6], [1.2, 35], [.95, 46], [1.4, 46.2], [1.4, 50], [.65, 50], [.65, 49], [0, 49]], 'metal', { n: 14 })
    side(k, [[-6.6, -.8], [18.6, -.8], [18.6, -4.4], [15.4, -6.6], [4.6, -6.6], [3.6, -5.6], [-6.6, -4.4]], 3.8, body, { b: .8 }); rib(k, 1.9, -3.2, 8.4, 1, 13, { m: body, d: .4 }); side(k, [[-9.6, -.6], [-6, -.6], [-4, -5.2], [-9.4, -6.2]], 3.2, 'metal', { b: .4 }); handle(k, -4.6, -16.8, { z: -5.8, back: 4.4, l: 3.8, m: 'metal' }); guard(k, -5.6, { deep: 3.2, z1: 5, z0: -3 })
    side(k, [[18.4, .4], [26.4, .4], [26, -7.8], [19, -7.8]], 3.3, 'metal', { b: .5 }); for (const y of [-2.2, -4, -5.8]) rib(k, 1.72, y, 22.6, .7, 5.6); mag(k, [[23.2, -7.6, 2.1], [23.2, -25.6, 2.1]], 2.4); rib(k, 1.22, -16.6, 23.2, 14, .5, { d: .24 })
    // left: the slot with the knob at its front; right: the port
    k.at(2.06, .7, 4.4, () => k.box(.24, .8, 21, { m: 'ink', b: 0 })); k.at(1.9, .7, 15.6, () => k.lathe([[.55, 0], [.55, 1.4], [1, 1.7], [1, 3.4], [0, 3.6]], { axis: 'x', n: 8, m: 'metal' })); k.at(-2.02, .8, 14, () => k.box(.24, 1.5, 4.4, { m: 'ink', b: 0 }))
    k.at(0, -3.8, -8.6, () => k.lathe([[0, -2.4], [1.5, -2.4], [1.5, 2.4], [0, 2.4]], { axis: 'x', n: 10, m: 'metal' }))
    if (shut) { k.mirror(() => k.tube([[2.2, -4, -8], [2.5, -7.6, 0], [2.5, -8.2, 18]], .45, { m: 'metal', n: 5, step: 2 })); side(k, [[18, -7.6], [19.6, -7.4], [19.6, -13.6], [18.6, -14]], 2.6, 'metal') } else { k.mirror(() => k.tube([[2.1, -3.9, -8.6], [1.8, -4.6, -18], [1.2, -5.4, -30]], .42, { m: 'metal', n: 5, step: 2 })); side(k, [[-33, .4], [-31.6, -.4], [-30.4, -4], [-30.6, -8], [-32, -12], [-33.4, -12.4], [-32.4, -8], [-32.2, -3.4]], 2.6, 'metal', { b: .2 }) }
    side(k, [[32, -1.2], [44, -1.0], [45, -1.2], [44.4, -3.2], [43.2, -3.2], [42.6, -2.1], [32, -2.3]], 1.1, 'metal'); frontSight(k, 47.6, 1.1, 2.4, 'metal', true); block(k, 0, 2.8, 8, 2.2, 1.3, 2); sling(k, -8, -3, 28, -1.6, 12, 'metal', 2.6)
  } },
  /** MG 34: a round barrel jacket with rows of round holes, a slim body, a butt that spreads like a fish tail. legs: its bipod ('open', 'shut'). drum: the round box on its left. belt: how many cm of belt hang from it. */
  mg34: { len: 122, butt: [0, -2, -36], grip: { at: [0, -8, -5], bar: [0, .94, .34], thick: 1.8 }, grip2: { at: [0, -2, 26], thick: 2.6 }, muzzle: 86, draw(k, { legs: bi = 'shut', drum = false, belt = 0 } = {}) {
    side(k, [[-36, 5], [-34, 5.2], [-28, 2.6], [-20, 1.8], [-14, 2], [-14, -2.8], [-24, -3.4], [-31, -7.6], [-34.6, -9], [-36, -8.4]], 3.8, 'frame', { b: .9 }); side(k, [[-15, 2], [2, 2.4], [2, -4], [-8, -4], [-15, -3]], 4, 'metal', { b: .7 }); side(k, [[0, 2.6], [2, 4.2], [15, 4.4], [17, 2.4], [17, -3.6], [0, -4]], 4.8, 'metal', { b: .6 }); handle(k, -3.6, -14.4, { z: -4.4, back: 3.2, l: 3.8 }); guard(k, -3.8, { deep: 3, z1: 4.8, z0: -3 })
    turned(k, [[2.1, 16.6], [2.6, 17], [2.6, 73], [2.2, 74], [2.2, 76], [2.7, 76.4], [2.7, 80], [2.0, 82], [2.3, 86], [1.2, 86], [1.2, 84], [0, 84]], 'metal', { n: 14 }); k.one(() => { for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) { const a = (j + (i % 2) / 2) / 6 * 2 * PI; k.at(Math.cos(a) * 2.36, Math.sin(a) * 2.36, 21.4 + i * 4.3, () => k.lathe([[.8, .3], [0, .3]], { n: 6, m: 'ink' }), [0, 0, a - PI / 2]) } })
    block(k, 0, 4.8, 20, 1.4, 3.8, 1.4); frontSight(k, 70, 2.4, 2.6); block(k, -3.2, 1, 4, 2.6, 1, 1.4); if (bi) bipod(k, -2.2, bi === 'shut' ? 64 : 70, 28, { shut: bi === 'shut' }); if (drum) k.at(5.6, 1, 9, () => { k.lathe([[0, -5], [4.6, -5], [5, -4.6], [5, 4.6], [4.6, 5], [0, 5]], { axis: 'z', n: 12, m: 'metal' }) }); if (belt) ammoBelt(k, [[2.6, 2, 9], [6, 1.6, 9], [7.6, -4, 9.4], [7, -belt * .6, 9], [6, -belt, 8]])
  } },
  /** MG 42: a square jacket of pressed steel, slots on its left and one long opening on its right, a cone at the muzzle, a wooden butt like a fish tail. legs: its bipod ('open', 'shut'), belt: how many cm of belt hang from it, drum: the round box on its left. */
  mg42: { len: 122, butt: [0, -1.6, -36], grip: { at: [0, -8.4, -4.6], bar: [0, .94, .34], thick: 1.8 }, grip2: { at: [0, -2.6, 24], thick: 2.8 }, muzzle: 86, draw(k, { legs: bi = 'shut', drum = false, belt = 0, strap: st = null } = {}) {
    side(k, [[-36, 4.4], [-34, 4.5], [-28, 2.4], [-21, 1.5], [-15, 1.8], [-15, -4], [-23, -4], [-29, -7.8], [-34, -9.8], [-36, -9]], 4, 'frame', { b: .9 }); side(k, [[-16, 2], [4, 3], [5, 3.6], [5, -4.4], [-8, -5], [-16, -4.4]], 4.8, 'metal', { b: .7 }); handle(k, -4.6, -15, { z: -4.2, back: 3, l: 3.8 }); guard(k, -4.6, { deep: 3, z1: 5, z0: -2.6 })
    // the feed cover with its hinge in front
    side(k, [[4, 3.4], [6, 4.7], [22, 4.7], [24.6, 3.4], [24.6, -4], [4, -4.4]], 5.6, 'metal', { b: .7 }); block(k, 0, 4.9, 14, 3, .7, 13); k.at(3.2, 1.2, 14.4, () => k.box(1, 1.8, 7, { m: 'ink', b: 0 })); block(k, -3.2, .6, 2, 2.6, 1.2, 1.6)
    // the jacket: a square tube, wider above. Left: six long slots and a round one. Right: the one long opening through which the hot barrel is changed, with the catch behind it
    const R = (z, a, b, w) => [[-w, b], [-w - .25, a - 1.2], [-w + .7, a], [w - .7, a], [w + .25, a - 1.2], [w, b]].map(([x, y]) => [x, y, z]), rings = [R(24.4, 3.0, -3.4, 2.3), R(30, 2.9, -3.2, 2.35), R(70, 2.7, -2.8, 2.2), R(75, 2.4, -2.5, 2.0)]; skinOf(k, rings, 'metal')
    k.one(() => { for (let i = 0; i < 7; i++) oval1(k, 1, 2.5 - i * .025, .4, 36 + i * 5.6, 1.7, i < 6 ? 4.2 : 1.7) }); k.at(-2.5, .1, 49, () => k.box(.3, 2.4, 38, { m: 'ink', b: 0 }), [0, -.004, 0]); k.at(-2.56, .1, 49, () => k.box(.5, 1.1, 37.6, { m: 'metal', b: .16 }), [0, -.004, 0]); block(k, -2.6, .2, 28.4, .9, 3.6, 5, 'metal'); block(k, -3.3, .9, 27, 1, 1.2, 1.8, 'metal')
    turned(k, [[1.7, 74.6], [2.3, 75], [2.3, 76.4], [2.0, 76.6], [2.0, 77.2], [2.3, 77.4], [2.3, 79], [1.7, 79.4], [1.7, 80.4], [2.9, 85.4], [2.9, 86], [1.7, 86], [1.2, 82], [0, 82]], 'metal', { n: 14 }); frontSight(k, 68, 2.4, 2.4); block(k, 0, 5.4, 26.6, 1.8, 1.4, 6); if (bi) bipod(k, -2.6, bi === 'shut' ? 66 : 70, 28, { shut: bi === 'shut' })
    if (drum) k.at(6.6, .4, 14, () => k.lathe([[0, -5], [4.8, -5], [5.2, -4.6], [5.2, 4.6], [4.8, 5], [0, 5]], { axis: 'z', n: 12, m: 'metal' })); if (belt) ammoBelt(k, [[3.2, 2, 14.4], [6.6, 1.8, 14.4], [8.4, -3, 14.8], [8, -belt * .55, 14], [6.6, -belt, 12.6]]); if (st) sling(k, -20, -4.4, 72, -2.6, 26, st, 2.6, 3)
  } },
  /** Panzerschreck (RPzB 54): a stovepipe of 1.64 m: a wheel of wire around its rear end, two steel grips in one frame, a bent steel strap for the shoulder, the cable along its left side to the box behind, the sights at the upper left, a bow under the muzzle. bare: without the shield (tank hunters' file has the shield with its window, ribs and paint: schreck). */
  panzerschreck: { len: 164, grip: { at: [0, -11, -2], bar: [0, .98, .2], thick: 1.8 }, grip2: { at: [0, -10.6, 12], bar: [0, 1, 0], thick: 1.7, back: [1, 0, 0], pole: [.8, -.8, -.2] }, muzzle: 78, shoulder: -20, draw(k, { bare = false } = {}) {
    const m = 'panel'; turned(k, [[4.4, -83], [5.0, -84], [5.0, 77], [5.3, 77.4], [5.3, 78], [4.5, 78], [4.5, 70], [0, 70]], m, { n: 18 }); k.lathe([[0, -76], [4.4, -76], [4.4, -83]], { axis: 'z', n: 14, m: 'ink' }); for (const z of [-60, 44]) turned(k, [[5, z - 1], [5.4, z - .8], [5.4, z + .8], [5, z + 1]], m, { n: 18 })
    // the wheel of wire behind, on four spokes
    k.at(0, 0, -91, () => { k.lathe([[9.6, -.5], [10.1, 0], [9.6, .5], [9.1, 0], [9.6, -.5]], { axis: 'z', n: 20, m }); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, c = Math.cos(a), q = Math.sin(a); k.tube([[c * 5, q * 5, 9], [c * 6.6, q * 6.6, 5], [c * 9.5, q * 9.5, .2]], .45, { m, n: 5, step: 2 }) } })
    // the grips in their frame, the strap for the shoulder, the bow under the muzzle
    handle(k, -4.6, -15.6, { z: -2, back: 1, l: 3.2, th: 2.6, m }); side(k, [[10.6, -4.8], [13.4, -4.8], [13.4, -15.8], [10.6, -15.8]], 2.4, m); side(k, [[-4.4, -15], [22, -15], [22, -16], [-4.4, -16.2]], 2, m); side(k, [[21, -4.6], [22.2, -4.6], [22.2, -15.6], [21, -15.6]], 1.8, m); k.tube([[0, -4.8, 3], [0, -8, 2.6], [0, -10.4, 3.6]], .5, { m, n: 5, step: 2 })
    ribbon(k, [[-13, -4.8], [-14, -9], [-17, -14.6], [-20.6, -15.6], [-22.8, -12.8], [-23.2, -8], [-23.6, -4.8]].map(([z, y], i, L) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(6, i + 1)]; return [[0, y, z], unit([0, b[0] - a[0], -(b[1] - a[1])])] }), 5, .5, { m, under: true }); k.tube([[2.6, -4.2, 76], [3, -11, 74], [-3, -11, 74], [-2.6, -4.2, 76]], .5, { m, n: 5, step: 3 })
    // the cable and its box; the sights
    k.tube([[2.6, -4.7, -2], [3.4, -4.4, -26], [4.6, -3, -46], [5.4, -1.4, -62]], .5, { m, n: 5, step: 3 }); k.at(5.4, .4, -68, () => k.box(1.8, 4.6, 12, { m, b: .4 })); k.at(3.2, 3.9, 0, () => { k.at(0, 2.4, 71, () => { for (const x of [-1.6, 1.6]) k.at(x, 0, 0, () => k.box(.6, 5.4, .7, { m, b: .1 })); for (const y of [-2.4, 2.4]) k.at(0, y, 0, () => k.box(3.6, .6, .7, { m, b: .1 })); k.box(.4, 4.6, .4, { m, b: 0 }) }); k.at(0, 1.6, 33, () => k.box(3, 3.4, .8, { m, b: .2 })) }, [0, 0, -.6])
    if (!bare) { k.at(7.6, 2, 24, () => k.at(0, 0, 0, () => k.plate([[-12.5, -21], [9, -21], [15, -15], [15, 16], [11, 21], [-12.5, 21], [-12.5, 6], [-7.6, 6], [-7.6, -3], [-12.5, -3]].map(([x, z]) => [x, z]), .8, { m, b: .2, low: true }), [PI / 2, 0, 0])); k.at(10, 11, 25, () => { k.box(8.6, 7, .7, { m, b: .2 }); k.box(6.4, 4.8, 1, { m: 'glass', b: 0 }) }) } sling(k, -50, -5, 8, -5.4, 12, 'metal')
  } },
  /** Panzerfaust: a thin pipe with a fat head, the firing lever and the sight on top of it. size: '30' or '60' the common ones, '30k' the small one. sight: 'flat' lies on the tube while it is carried, 'up' stands before the eye of a man who fires. */
  panzerfaust: { len: 104, grip: { at: [0, -1.2, -4], bar: [0, .1, 1], thick: 2.2, back: [-.8, -.6, 0], pole: [-.7, -1, .1] }, grip2: { at: [0, -1, 18], thick: 2.2 }, muzzle: 56, shoulder: -30, trigger: false, draw(k, { size = '60', head = 'main', sight = 'flat' } = {}) {
    const q = size === '30k' ? .68 : 1; turned(k, [[1.7, -46], [2.3, -48], [2.3, 31], [1.8, 31]], head, { n: 12 }); k.lathe([[0, -42], [1.7, -42], [1.7, -46]], { axis: 'z', n: 10, m: 'ink' }); turned(k, [[1.6, 29], [2.4, 32], [6.6 * q, 38], [7.4 * q, 41], [7.4 * q, 43.4], [6.4 * q, 48], [3.4 * q, 54.6], [2.2, 55.4], [0, 56]], head, { n: 18 })
    side(k, [[6, 1.9], [23, 1.9], [23, 3.1], [8, 3.0]], 1.8, 'metal'); block(k, 0, 3.2, 21.6, 2.2, 1.2, 1.4); side(k, [[7, 2.8], [10, 2.8], [9.6, 4.2], [7.6, 4.2]], 1.2, 'metal')
    k.at(0, 3.5, 21.6, () => k.at(0, 4.4, 0, () => { k.box(1.9, 8.8, .5, { m: 'metal', b: .1 }); for (const y of [-.4, 1.6, 3.4]) k.at(0, y, 0, () => k.box(.8, .9, .6, { m: 'ink', b: 0 })) }), sight === 'up' ? [-.08, 0, 0] : [-1.53, 0, 0])
  } },
  // ---------------------------------------------------------------- Soviet Union
  /** PPSh-41: a wooden stock under a square steel barrel cover with slots, cut off at a slant in front, and the round drum. box: the bent magazine instead. */
  ppsh41: { len: 84, butt: [0, -10.8, -33.5], finger: [-.3, -7.2, .5], grip: { at: [0, -7, -9], bar: [0, .78, .62], thick: 2, wood: { at: [0, -6.1, -9.2], dir: [0, .4, .91], w: 1.85, h: 2.6 } }, grip2: { at: [0, -5.6, 9.4], bar: [0, .3, .95], thick: 2.2, back: [.2, -.95, 0] }, muzzle: 50.6, draw(k, { box = false } = {}) {
    wood(k, [[-33.4, -5.9, -16.6, 1.9], [-32, -5.3, -17, 2.2], [-25, -4.4, -15.4, 2.2], [-18, -3.7, -12.6, 2.1], [-13, -3.3, -10.9, 1.95], [-9.5, -2.7, -9.7, 1.9], [-5.8, -.6, -7.2, 2.0], [-2.4, .4, -5.8, 2.2], [12, .3, -5.6, 2.3]]); plate(k, -33.8, -5.7, -17, 4.2)
    side(k, [[-6, .2], [-4.6, 2.2], [13, 2.4], [13, -.6], [-6, -.6]], 3.8, 'metal', { b: .8 }); side(k, [[11.6, 2.2], [47, 2], [51, 2], [47.4, -1.9], [23, -2], [21, -3.4], [11.6, -3.4]], 3.9, 'metal', { b: .7 })
    k.one(() => { for (const z of [25.6, 31, 36.4, 41.8]) for (const e of [1, -1]) oval1(k, e, 2.0, .7, z, 1.1, 4); for (const e of [1, -1]) oval1(k, e, 2.0, .2, 46.6, 1.7, 1.9) }); k.at(0, .4, 48.7, () => k.box(2.6, 2.2, 1.4, { m: 'ink', b: 0 }), [-.75, 0, 0])
    if (box) mag(k, [[17.6, -3, 2.3], [18.4, -12, 2.2], [20.6, -21, 2.1]], 2.6); else k.at(0, -9.4, 17.6, () => { k.lathe([[0, -2.7], [6.6, -2.7], [7.2, -2.2], [7.2, -.4], [6.9, -.2], [6.9, .2], [7.2, .4], [7.2, 2.2], [6.6, 2.7], [0, 2.7]], { axis: 'z', n: 20, m: 'metal' }); k.at(0, 0, 2.6, () => turned(k, [[2.2, 0], [2, .6], [0, .8]])) })
    block(k, 0, 3, 5, 2, 1.6, 2.6); frontSight(k, 43, 1.8, 2.6, 'metal', true); block(k, -2.6, 1.2, 9, 1.8, 1.2, 1.4); guard(k, -5.6, { deep: 3, z1: 5.4 }); sling(k, -22, -13.6, 26, -2.2, 9, 'trim', 1.6)
  } },
  /** PPS-43: all pressed steel, a pistol grip, a bent magazine, slots in the barrel cover and a folding stock. shut: folded over its top. */
  pps43: { len: 82, butt: [0, -2.4, -36], grip: { at: [0, -9, -6.6], bar: [0, .97, .22], thick: 1.8 }, grip2: { at: [0, -5.4, 20], bar: [0, 1, -.2], thick: 2, back: [1, -.2, 0], pole: [.7, -.9, -.2] }, muzzle: 46, draw(k, { shut = false } = {}) {
    side(k, [[-14, 1.6], [-12, 2.2], [20, 2.2], [20, -3.8], [-10, -4], [-14, -2]], 3.8, 'metal', { b: .8 }); side(k, [[19, 1.8], [42, 1.6], [46.6, .6], [46.6, -.8], [42, -1.8], [19, -2]], 3.4, 'metal', { b: .7 }); for (const z of [24, 29, 34]) slot(k, 1.7, .1, z, 1.3, 3.4); side(k, [[-9.4, -3.6], [-4.4, -3.6], [-5.4, -15.4], [-10, -15.6]], 3, 'frame', { b: .7 }); side(k, [[16, -3.4], [23.4, -3.4], [24, -6.6], [17, -6.8]], 3.2, 'metal'); mag(k, [[20.6, -6, 2.5], [22.4, -14, 2.4], [26, -22, 2.3]], 2.6)
    if (shut) { k.mirror(() => k.at(1.4, 3.1, 4, () => k.box(.6, 1, 30, { m: 'metal', b: 0 }))); side(k, [[18, 3.8], [20, 3.8], [20.6, 1], [19.4, 1]], 3.4, 'metal') } else { k.mirror(() => k.at(1.4, -.4, -23.6, () => k.box(.6, 1.2, 22, { m: 'metal', b: 0 }), [-.05, 0, 0])); side(k, [[-36.6, 2], [-35, 2], [-34.4, -2], [-35.4, -8], [-36.6, -8]], 3.4, 'metal') } frontSight(k, 41, 1.4, 2.4, 'metal', true); block(k, 0, 3, 7, 2, 1.6, 2.4); guard(k, -4, { deep: 3, z1: 4.8, z0: -4 }); sling(k, -14, -1, 22, -2, 12, 'trim', 2.2)
  } },
  /** DP-28: the flat round pan on top, a long barrel in a slotted jacket with a cone at its end, a butt like that of a hunting gun. legs: 'open' or 'shut'. */
  dp28: { len: 127, butt: [0, -9, -38], finger: [-.3, -6, .5], grip: { at: [0, -6, -8.6], bar: [0, .78, .62], thick: 2.1, wood: { at: [0, -4.3, -8.6], dir: [0, .21, .98], w: 2, h: 2.4 } }, grip2: { at: [0, -2.4, 30], thick: 2.6 }, muzzle: 89, draw(k, { legs: bi = 'shut' } = {}) {
    wood(k, [[-38, -4, -15.6, 1.9], [-36, -3.8, -15.4, 2.2], [-28, -3, -13.6, 2.3], [-20, -2.8, -12.4, 2.2], [-14, -2.6, -8, 2.0], [-8, -1.8, -6.4, 2.0], [-3, -.6, -5.4, 2.1]]); plate(k, -38, -3.8, -15.7, 4); side(k, [[-6, .4], [-3, 2.6], [30, 2.6], [31, -3.4], [3, -4.4], [-6, -4]], 4.2, 'metal', { b: .6 }); k.at(0, 4.6, 14, () => { k.lathe([[0, -1.8], [10, -1.8], [14.6, -1], [14.8, -.2], [14, 1], [6, 2], [2.6, 2.2], [2.4, 3], [0, 3]], { n: 26, m: 'metal', hi: [3] }); k.one(() => k.around(12, () => k.at(0, 1.62, 9.6, () => k.box(.5, .2, 6, { m: 'ink', b: 0 }), [.13, 0, 0]))) })
    turned(k, [[2.2, 30.6], [2.5, 31], [2.5, 63], [2.0, 64], [1.2, 65], [1.1, 80], [1.3, 81], [2.1, 88.4], [2.1, 89], [1.3, 89], [1, 85], [0, 85]], 'metal', { n: 12 }); for (const z of [36, 43, 50, 57]) slot(k, 2.36, .4, z, 1.3, 4.4); pipe(k, 30, 60, .95, 'metal', -3.2); frontSight(k, 62, 2.2, 3); block(k, 0, 4, 0, 2, 3, 3); if (bi) bipod(k, -2, bi === 'shut' ? 58 : 61, 30, { shut: bi === 'shut' }); guard(k, -4.4, { deep: 3, z1: 5 }); sling(k, -26, -13, 34, -4, 7, 'trim')
  } },
  // ---------------------------------------------------------------- Britain
  /** Lee-Enfield No. 4: wood to a hand's breadth before the muzzle, one band with the ring of the sling, the nose cap, the foresight tight before it, a black ten round box, a small aperture sight behind the bolt. no1: the older No. 1 Mk III: a snub nose cap with two rounded ears and the boss of the bayonet under it, its rear sight on the hand guard. bayonet: the spike. scoped: the sniper's with a cheek rest. */
  no4: { len: 113, butt: [0, -11, -33], finger: [-.3, -8, .5], grip: { at: [0, -6.6, -9], bar: [0, .76, .65], thick: 2, wood: { at: [0, -5.8, -9], dir: [0, .31, .95], w: 1.8, h: 3.05 } }, grip2: { at: [0, -1.2, 28], thick: 2.5 }, muzzle: 80, draw(k, { no1 = false, bayonet = false, scoped = false } = {}) {
    const E = no1 ? 63 : 67.4; wood(k, [[-32.6, -5.4, -16.4, 1.9], [-31, -4.6, -16.4, 2.2], [-24, -3.9, -14.3, 2.2], [-17, -3.5, -11.2, 2.05], [-11.5, -3.1, -9.4, 1.85], [-8.5, -2.4, -8.8, 1.8], [-6.4, -1.4, -7.8, 1.9]]); plate(k, -32.9, -5.2, -16.5, 4.2)
    wood(k, [[-5.8, -.3, -6.8, 2.25, 2.8], [3, -.1, -6.4, 2.45, 2.8], [13, .1, -5.5, 2.45, 2.8], [22, .3, -4.6, 2.4, 2.8], [36, .3, -4.1, 2.25, 2.8], [50, .2, -3.5, 2.05, 2.8], [E, .1, -3.2, 1.9, 2.8]]); wood(k, [[17.6, 2.2, -.4, 2, 2.4], [32, 2.2, -.5, 2, 2.4], [48, 2.0, -.6, 1.9, 2.4], [E, 1.9, -.6, 1.8, 2.4]])
    // the steel socket of the butt, the receiver over the wood, the bolt, the box
    side(k, [[-8.4, -.6], [-6, 1], [-4.6, .8], [-5.2, -7.2], [-7, -8.2], [-8.6, -7.8]], 4.5, 'metal', { b: .5 }); side(k, [[-6, -1], [-5, 1.6], [-1, 2], [3, 1.7], [11, 1.5], [12, 2.1], [17.6, 2.1], [17.6, -1], [-6, -2]], 3.4, 'metal', { b: .4 }); block(k, 0, 1.0, -8.2, 1.4, 1.6, 2.8); bolt(k, .4, -1.6); block(k, 0, 1.6, 7, 1.9, .6, 7, 'ink'); side(k, [[3, -5.8], [11.8, -5.2], [11.4, -8.4], [4.2, -10.4]], 2.7, 'metal'); guard(k, -6.4, { deep: 3, z1: 3.8, z0: -4.4 })
    if (no1) side(k, [[20, 2], [32, 2], [31, 3.1], [24, 3.5], [21, 3.3]], 2, 'metal'); else { block(k, 0, 3.0, -4, 2.4, 2.6, .9); block(k, 0, 2.2, -3, 2.8, 1.2, 2.4) } ring(k, 44.6, 2.3, -3.9, 2.3, 1.5); block(k, 0, -4.5, 44.6, 2.6, 1.3, .7)
    if (no1) { side(k, [[62.4, 2.4], [72, 2.4], [74.6, 1.4], [75.2, -.8], [74.2, -3.2], [68, -3.8], [62.4, -3.6]], 4.2, 'metal', { b: .9 }); k.mirror(() => k.at(1.5, 0, 0, () => side(k, [[69.6, 1.8], [74, 1.4], [73.6, 3.8], [72.2, 4.7], [70.6, 4]], .7, 'metal'))); block(k, 0, 2.9, 71.6, .5, 1.8, 1.6); pipe(k, 74, 76.4, .9); k.at(0, -4.2, 0, () => turned(k, [[0, 69], [.8, 69], [.8, 75.6], [0, 75.6]])); block(k, 0, -4.4, 65.4, 2.6, 1.4, .7) }
    else { wood(k, [[67, 2.15, -3.5, 2.15, 2.8], [70, 2.15, -3.5, 2.15, 2.8], [73, 1.6, -2.4, 1.8, 2.6]], { m: 'metal' }); pipe(k, 72, 80, .95); side(k, [[72.6, -1.2], [75.6, -1.2], [75.6, 1.8], [72.6, 1.8]], 2.4, 'metal'); block(k, 0, 2.6, 74.1, .5, 1.8, 1.4); k.mirror(() => k.at(1.1, 2.9, 74.1, () => k.box(.45, 2.8, 2.6, { m: 'metal', b: .15 }))) }
    if (bayonet) k.at(0, -.6, 0, () => turned(k, [[0, 75.6], [1.3, 75.8], [1.3, 79.6], [.7, 80.2], [.6, 98], [0, 100.6]], 'metal', { n: 6 })); if (scoped) { scope(k, 6, 5, 28, { x: .4 }); block(k, 0, -2.8, -22, 3.6, 2, 13, 'frame') } sling(k, -24, -14, 44.6, -4.6, 7, 'trim')
  } },
  /** Sten Mk II: a plain pipe, the magazine straight out to the left, a stock that is one bent tube with a plate. mk5: the later one with wooden butt and grip. */
  sten: { len: 76, butt: [0, -6.4, -33], grip: { at: [0, -5.4, -7], bar: [0, .7, .7], thick: 1.6 }, grip2: { at: [0, -.6, 18], thick: 2.6 }, muzzle: 43, draw(k, { mk5 = false } = {}) {
    turned(k, [[0, -11], [2.2, -11], [2.45, -10.6], [2.45, 23], [2.2, 23.2], [2.6, 23.6], [2.6, 32], [1.6, 32.8], [1.0, 33], [1.0, 43], [.6, 43], [.6, 42], [0, 42]], 'metal', { n: 14 }); side(k, [[-5, -1.6], [9, -1.6], [9, -4.8], [-5, -4.8]], 2.8, 'metal'); k.at(6.4, 0, 20.4, () => { k.at(-2.6, 0, 0, () => k.box(4.6, 3.6, 6.4, { m: 'metal', b: .5 })); k.at(8.4, 0, 0, () => k.box(18, 2.4, 3.6, { m: 'metal', b: .3 })) }, [0, .02, -.02])
    k.one(() => { for (const a of [.6, 2.1, 3.7, 5.2]) k.at(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 28, () => k.lathe([[.9, .36], [0, .36]], { n: 7, m: 'ink' }), [0, 0, a - PI / 2]) }); k.at(-2.46, .9, 6, () => k.box(.2, 1, 14, { m: 'ink', b: 0 })); block(k, -3.4, .9, 9, 2.2, 1.1, 1.3); guard(k, -4.6, { deep: 2.8, z1: 4, z0: -3.4 })
    if (mk5) { wood(k, [[-33, -3, -13, 1.7], [-31, -2.6, -13, 2], [-22, -1.8, -9, 1.9], [-11, -1.6, -5, 1.7]]); handle(k, -4.4, -13.6, { z: -5.6, back: 2 }) } else { k.tube([[0, -1.6, -10], [0, -4.4, -14], [0, -6.4, -32]], 1.05, { m: 'metal', n: 7, step: 3 }); side(k, [[-33.8, -.6], [-32.4, -.6], [-32.4, -12.6], [-33.8, -12.6]], 2.8, 'metal'); side(k, [[-10.6, -2], [-6.4, -2], [-7.2, -5], [-8.6, -8.2], [-10.6, -8]], 1.6, 'metal', { b: .4 }) } frontSight(k, 31, 2.4, 1.6); block(k, 0, 3, -9.4, 2, 1.6, 1)
  } },
  /** Bren: the bent magazine on top, a handle on the barrel, a cone at the muzzle, a wooden butt. legs: 'open' or 'shut'. */
  bren: { len: 115, butt: [0, -6, -38], grip: { at: [0, -8, -6], bar: [0, .92, .4], thick: 1.8 }, grip2: { at: [0, -3.4, 28], thick: 2.3 }, muzzle: 77, draw(k, { legs: bi = 'shut' } = {}) {
    wood(k, [[-38, 1, -11.6, 2.0], [-36, 1.2, -11.8, 2.4], [-28, .8, -9, 2.3], [-20, .4, -7, 2.2], [-14, .2, -5.6, 2.1]]); plate(k, -38, 1.2, -12, 4.4); side(k, [[-16, 1.8], [30, 2.2], [32, 1], [32, -4.6], [6, -5.4], [-16, -4]], 4.2, 'metal', { b: .6 }); handle(k, -4.6, -14, { z: -5, back: 3.6, l: 3.8 }); guard(k, -4.8, { deep: 3, z1: 4.8, z0: -2.6 })
    side(k, [[13, 1.6], [23, 1.6], [23, 4.6], [13, 4.6]], 4, 'metal'); mag(k, [[18.4, 4, 3.6], [19.6, 12, 3.4], [22.6, 19.6, 3.2], [27, 26, 3.1]], 2.8); turned(k, [[0, 30], [1.9, 30], [1.5, 40], [1.25, 68], [1.5, 69], [2.3, 76], [2.3, 77], [1.3, 77], [1, 73], [0, 73]], 'metal', { n: 12 }); pipe(k, 31, 56, 1.0, 'metal', -3.2); block(k, 0, -1.6, 55, 2.6, 5, 2.4)
    k.tube([[0, 1.4, 34], [-2, 4.4, 33], [-3, 6, 30]], .6, { m: 'metal', n: 6, step: 2 }); k.at(-3.4, 6.4, 27, () => turned(k, [[0, -6], [1.2, -6], [1.5, 0], [1.2, 5], [0, 5]], 'frame')); block(k, 1.6, 4.2, 2, 1.2, 5.4, 3); frontSight(k, 66, 1.2, 4); if (bi) bipod(k, -3.2, bi === 'shut' ? 54 : 56, 29, { shut: bi === 'shut' }); sling(k, -28, -9.4, 30, -5, 8, 'trim')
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
/** A belt of cartridges through points, in centimetres: brass (m), each held by a loop of dark steel (tip). The tips look to side: 1 or -1. */
export function ammoBelt(k, pts, { m = 'trim', tip = 'metal', step = 2.5, l = 6.6, side: s = 1, out } = {}) {
  const at = t => smooth(pts, t); let len = 0, was = at(0); for (let i = 1; i <= 40; i++) { const p = at(i / 40); len += Math.hypot(...sub(p, was)); was = p }
  const n = Math.max(2, Math.round(len / step)), wide = Array.from({ length: 9 }, (_, i) => { const p = at(i / 8), d = unit(sub(at(Math.min(1, i / 8 + .02)), at(Math.max(0, i / 8 - .02)))), z = out ? unit(cross(out(p), d)) : unit(cross([d[1] < -.5 ? 1 : 0, d[1] < -.5 ? 0 : 1, 0], d)); return [p.map((x, j) => x - z[j] * l * .1 * s), unit(cross(z, d))] }); ribbon(k, wide, 2, .5, { m: tip }); k.one(() => { for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), d = unit(sub(at(Math.min(1, t + .01)), at(Math.max(0, t - .01)))), z = out ? unit(cross(out(p), d)).map(x => x * s) : unit(cross([d[1] < -.5 ? 1 : 0, d[1] < -.5 ? 0 : 1, 0], d)).map(x => x * s), y = cross(z, d)
    set(k, p, d, y, z, () => { k.lathe([[0, -l * .5], [.95, -l * .5], [.95, l * .16], [.45, l * .3], [0, l * .56]], { axis: 'z', n: 5, m }); k.lathe([[1.15, -l * .22], [1.15, l * .05]], { axis: 'z', n: 5, m: tip }) }) } })
}

// ================================================================ what hangs on him
/**
 * Everything below is drawn in centimetres around the middle of its upper edge: X goes to the right as you look at it, Y up, Z out of the cloth, and its back lies on z = 0. Put it on the man with hang(k, S, y, v, () => gear.flask(k)),
 * or take a whole set for soldier(): ...webbing.su(). belt(k, S) gets the skirt of the coat (the belt is at y = -.12), chest(k, S) and back(k, S) the trunk (0 the waist, 2.3 the shoulder).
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
    strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], w, { m, h, d: .55, seg: 12 })
    if (buckle) lay(k, S, y, 0, () => { if (buckle === 'box') { k.box(6.4, w + .5, 1.0, { m: metal, b: .25 }); k.at(0, 0, .5, () => k.lathe([[1.9, 0], [1.9, .25], [1.3, .3], [0, .3]], { axis: 'z', n: 10, m: metal })) } else if (buckle === 'prong') { for (const s of [1, -1]) { k.at(0, s * (w * .5 + .2), .2, () => k.box(5, .8, .8, { m: metal, b: .1 })); k.at(s * 2.4, 0, .2, () => k.box(.8, w + 1, .8, { m: metal, b: .1 })) } k.at(.2, 0, .5, () => k.box(4.4, .7, .5, { m: metal, b: 0 })) } else { k.box(5.4, w + .4, .9, { m: metal, b: .2 }); for (const x of [-4.6, 4.8]) k.at(x, 0, 0, () => k.box(1.1, w + .6, .9, { m: metal, b: .15 })) } }, { off: .5 })
  },
  // ---- Germany
  /** Long pouches for three magazines. of: 'mp40' straight ones, 'stg44' bent ones. m: canvas or leather. */
  magazinePouches(k, { m = 'panel', of = 'mp40', web = 'metal' } = {}) { const bent = of === 'stg44', w = bent ? 7.2 : 5.4, h = bent ? 26 : 24; for (const i of [-1, 0, 1]) k.at(i * w, 2 + (bent ? i * .8 : 0), 0, () => { sack(k, w - .2, h, bent ? 4.6 : 4, { m, e: 6, n: 10 }); boxed(k, 0, .5, .2, w, 7, bent ? 5.2 : 4.6, m, .6); boxed(k, 0, -4, bent ? 5 : 4.6, 1.4, 6.6, .5, web, 0) }, [0, 0, bent ? -.1 : 0]) },
  /** The tall fluted tin of the gas mask. It hangs across the small of the back or down at the side: turn it with hang(..., { turn }). Its upper edge is the lid. */
  gasTin(k, { m = 'panel', web = m, l = 26, r = 6 } = {}) { k.at(0, 0, r, () => { k.lathe([[0, -l], [r * .86, -l], [r * .94, -l + .8], [r * .94, -7.4]], { n: 12, m }); k.lathe([[r, -7.4], [r, -1.4], [r * .9, -.2], [0, .3]], { n: 12, m }); k.one(() => { for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * PI * 1.1; k.at(Math.sin(a) * r * .95, -l / 2 - 3.4, Math.cos(a) * r * .95, () => { const q = .28, h = l / 2 - 6; k.lathe([[0, 0], [0, 0]], { m: 'ink' }); k.quad([-q, -h, .12], [q, -h, .12], [q, h, .12], [-q, h, .12]) }, [0, a, 0]) } }); for (const y of [-9.4, -l + 4]) k.lathe([[r * .98, y - 1], [r * 1.05, y - .6], [r * 1.05, y + .6], [r * .98, y + 1]], { n: 12, m: web }) }) },
  // ---- the Soviet Union
  /** The Soviet infantry spade of 50 cm, handle down in its canvas cover: the square shoulders of the blade lie below at the handle, its blunt point is above, a flap with a stud closes the cover at the neck. m: canvas. */
  spade(k, { m = 'panel', steel = 'metal', wood: wd = 'frame', stud: st = steel } = {}) {
    for (const x of [-4.2, 4.2]) boxed(k, x, 4.6, .2, 2.4, 7, .7, m, 0)
    k.at(0, .4, 1.5, () => {
      sheet(k, [[-7.7, -2.2], [-2, .4], [2, .4], [7.7, -2.2], [8.1, -9], [8.0, -18.6], [7.2, -19.4], [-7.2, -19.4], [-8.0, -18.6], [-8.1, -9]], 0, 2.2, m, { b: .6 }); sheet(k, [[-8.3, -14.6], [8.3, -11.6], [8.4, -18.4], [7.6, -19.8], [-7.6, -19.8], [-8.4, -18.4]], 2.1, .7, m, { b: .2 }); stud(k, 5.6, -15.4, 2.8, st, .8); stud(k, -5.6, -17.2, 2.8, st, .8)
      k.at(0, 0, 1.3, () => { k.lathe([[1.7, -29], [1.7, -26], [1.2, -20], [1.1, -17]], { n: 8, m: steel }); k.lathe([[0, -50], [1.5, -49.7], [2.1, -48.2], [2.0, -46.4], [1.5, -43], [1.45, -34], [1.65, -28.8]], { n: 9, m: wd }) })
    }, [-.12, 0, 0])
  },
  /** The Soviet flask in its own cover: a soft canvas bag, round below, drawn together with a cord at its mouth, a band over the belt; neck and screw cap stand out above. m: canvas, cap: the metal of the flask. */
  flask(k, { m = 'panel', cap = 'metal' } = {}) {
    boxed(k, 0, 4.4, .2, 4.4, 9, .7, m, 0)
    k.at(0, -3.4, 3.9, () => {
      const R = [[-18.8, 1.4, .8], [-18.2, 3.6, 2.2], [-16.4, 5.6, 3.3], [-13, 6.7, 3.9], [-7, 6.9, 3.95], [-2.4, 6.5, 3.6], [-1, 5.7, 3.1], [-.4, 5.6, 3.0], [.7, 6.1, 3.4], [.75, 5.6, 2.9]], G = [...R].reverse().map(([y, a, b], i) => Array.from({ length: 20 }, (_, j) => { const v = j / 20 * 2 * PI, q = i < 4 ? 1 + .05 * Math.sin(v * 9) : 1; return [Math.sin(v) * a * q, y - (i < 2 ? .25 * Math.cos(v * 2) : 0), Math.cos(v) * b * q] }))
      drape(k, G, { m }); k.lathe([[0, 0], [5.6, .2]], { n: 14, m }, [0, 0, 0]); k.lathe([[1.5, -.4], [1.5, 1.6], [1.95, 1.8], [2.0, 4.2], [1.7, 4.6], [0, 4.7]], { n: 10, m: cap })
      k.tube([[-1.2, -.6, 3.3], [-2.2, -2.2, 3.9], [-1.4, -4.4, 4.2]], .22, { m, n: 4, step: 2 }); k.tube([[-1.0, -.6, 3.3], [-.2, -2.4, 3.9], [-.5, -3.8, 4.2]], .22, { m, n: 4, step: 2 })
    })
  },
  waterBottle: (k, o) => gear.flask(k, o),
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
    for (const i of [1.6, N - 1.6]) { const { p, q, n: o } = at(i), t = unit(sub(at(i + .5).p, at(i - .5).p)), s = unit(cross(o, t)); set(k, p, s, cross(t, s), t, () => k.lathe([[q * .9, -.08], [q * 1.2, -.07], [q * 1.24, 0], [q * 1.2, .07], [q * .9, .08]], { axis: 'z', n: 12, m: tie })) }
  },
  /** The square bag of the gas mask, worn at the left hip. Also a satchel. */
  satchel(k, { m = 'panel', w = 24, h = 24, d = 9, straps = [0], web = m } = {}) { bag(k, w, h, d, { m, flap: .5, straps, web, e: 6 }) },
  /** The soldier's sack: a plain bag drawn shut at its neck by its own straps. */
  sidor(k, S, { m = 'panel', web = 'trim' } = {}) { hang(k, S, 1.85, PI, () => { k.at(0, -40, 9, () => hide(k, form([[0, 0, 0, 12, 7, 7, 2.8], [0, 4, 0, 16, 9.4, 9, 2.6], [0, 16, 0, 17, 10.4, 9, 2.4], [0, 27, 0, 14, 9, 8.6, 2.2], [0, 34, 0, 8, 6, 6, 2], [0, 38, 0, 3.6, 3.4, 3.4, 2], [0, 41, 0, 6, 5, 5, 2], [0, 43, 0, 4.6, 3.6, 3.6, 2]]), { m, n: 14, seg: 1 })); k.at(0, -2, 9, () => k.lathe([[4.2, -.8], [4.6, 0], [4.2, .8]], { n: 10, m: web })) })
    // one strap, its middle tied around the neck of the sack: it comes over both shoulders, down the breast and under the arms back to the lower corners of the sack
    k.mirror(() => ribbon(k, Array.from({ length: 31 }, (_, i) => { const [y, v, d] = smooth([[1.76, 3.0, 5.6], [1.98, 2.62, 2.6], [2.2, 1.9, .9], [2.16, 1.3, .7], [1.7, .68, .7], [1.12, .56, .7], [.72, .98, .7], [.42, 1.75, .7], [.2, 2.4, .8], [.1, 2.7, 1.6]], i / 30), u = S.to(y); return [S(u, v, d * CM), S.normal(u, v)] }), 3.4 * CM, .5 * CM, { m: web, under: true }))
  },
  // ---- for all
  /** Field glasses on the chest with a strap around the neck: gear.binoculars(k, S). */
  binoculars(k, S, { m = 'metal', web = 'metal', y = 1.1 } = {}) { k.mirror(() => strap(k, S, [[y, .1], [1.75, .4], [2.3, 1.2]], 1.6, { m: web, h: .4, d: .6, seg: 3 })); hang(k, S, y, 0, () => { k.mirror(() => k.at(3.5, 0, 3.4, () => { k.lathe([[0, -8], [2.9, -8], [2.9, -3], [2.1, -1.4], [2.1, 1.6], [1.6, 2], [1.6, 4], [0, 4]], { n: 10, m }); k.at(-1, -.4, 0, () => k.box(2.6, 3.6, 3.4, { m, b: .5 })) })); k.at(0, -1.4, 3.4, () => k.box(3.4, 5, 1.6, { m, b: .2 })) }, { off: 1 }) },
  /** A flat leather case for maps, on a long strap. */
  mapCase(k, { m = 'frame', w = 19, h = 24 } = {}) { bag(k, w, h, 2.6, { m, flap: .55, straps: [0], web: m, e: 8, round: .25 }) },
}
/** Hand grenades, upright around their middle, in centimetres. Hang one on a belt or put it into a hand. */
export const grenades = {
  /** US Mk 2, the pineapple. body: its slot. */
  mk2: (k, { m = 'rubber', top = 'metal' } = {}) => { k.lathe([[0, -4.6], [1.6, -4.4], [2.7, -2.6], [2.9, 0], [2.6, 2.4], [1.5, 3.9]], { n: 10, m, soft: true }); k.one(() => { for (const y of [-2.4, 0, 2.2]) k.lathe([[2.75 - Math.abs(y) * .12, y - .2], [3.05 - Math.abs(y) * .12, y], [2.75 - Math.abs(y) * .12, y + .2]], { n: 10, m: 'ink' }) }); k.at(0, 4.9, 0, () => k.box(2.2, 2.2, 2.2, { m: top, b: .2 })); k.tube([[1, 5.8, 0], [2.6, 5.2, 0], [3.5, 1.6, 0], [3.3, -1.8, 0]], .45, { m: top, n: 5, step: 2 }) },
  /** British No. 36, 9.5 high: a squat body with deep furrows, the round plug in its shoulder and the one in its base, two ears that hold the lever, which runs down its side at +X; the ring of the pin hangs at the other side. */
  mills: (k, { m = 'metal', top = 'metal', ring: pin = true } = {}) => {
    k.lathe([[0, -4.4], [1.6, -4.3], [2.4, -3.5], ...[-2.5, -1.2, .1, 1.4].flatMap(y => [[2.75 + .3 * Math.cos(y * .55), y - .45], [3.0 + .3 * Math.cos(y * .55), y], [2.75 + .3 * Math.cos(y * .55), y + .5]]), [2.4, 2.7], [1.5, 3.4], [1.3, 3.9]], { n: 12, m }); k.lathe([[0, -4.9], [1.3, -4.9], [1.4, -4.3]], { n: 10, m: top })
    k.one(() => { for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI; k.at(Math.sin(a) * 3.05, -.5, Math.cos(a) * 3.05, () => k.box(.34, 5.4, .3, { m: 'ink', b: 0 }), [0, a, 0]) } }); k.at(0, 2.9, 1.9, () => k.lathe([[1.05, -.3], [1.05, .25], [0, .3]], { axis: 'z', n: 10, m: top }), [-.75, 0, 0])
    k.mirror(() => block(k, 0, 4.3, .75, 2.4, 1.6, .5, top)); k.lathe([[.5, 3.8], [.5, 5.0], [0, 5.2]], { n: 7, m: top }); k.tube([[-1, 5.0, 0], [1.6, 5.2, 0], [3.4, 3.6, 0], [3.9, .4, 0], [3.7, -2.4, 0]], .5, { m: top, n: 4, step: 2 }); if (pin) k.at(-1.2, 3.4, 1.3, () => k.lathe([[1.15, -.18], [1.5, 0], [1.15, .18], [.95, 0], [1.15, -.18]], { axis: 'z', n: 12, m: top }))
  },
  /** German stick grenade: the can on its wooden handle. In a belt the can is above. */
  stick: (k, { m = 'rubber', wood: wd = 'frame' } = {}) => { k.lathe([[0, 5], [3.3, 5], [3.5, 5.4], [3.5, 12], [3.2, 12.6], [0, 12.7]], { n: 12, m }); k.lathe([[0, -24], [1.7, -23.7], [1.7, -21], [1.45, -20], [1.7, -14], [1.25, -4], [1.4, 3], [1.9, 3.2], [1.9, 5]], { n: 8, m: wd }); k.lathe([[1.8, -24.2], [1.95, -24], [1.95, -21.4], [1.7, -21.2]], { n: 8, m: 'metal' }) },
  /** German M39, the egg. */
  egg: (k, { m = 'rubber', top = 'metal' } = {}) => { k.lathe([[0, -4], [1.8, -3.5], [2.9, -1], [2.9, .8], [1.8, 3.2], [1.1, 3.8]], { n: 10, m, soft: true }); k.lathe([[1.1, 3.6], [1.2, 5], [.9, 5.8], [0, 6]], { n: 8, m: top }) },
  /** Soviet RGD-33: a can on a metal handle. */
  rgd33: (k, { m = 'rubber' } = {}) => { k.lathe([[0, 0], [2.7, 0], [2.7, 7.6], [2.2, 8.2], [0, 8.2]], { n: 10, m }); k.lathe([[0, -11], [1.5, -11], [1.5, -1], [1.7, 0]], { n: 8, m: 'metal' }) },
}
const all = (...f) => (k, S) => { for (const g of f) if (g) g(k, S) }
/**
 * A whole set for soldier(): soldier(rig, u, { ..., ...webbing.su({ cape: true }) }). It gives belt, chest and back; extra: { belt, chest, back } adds your own things to it.
 * su: belt, ammo: 'drum', 'clips' or null, cape: a roll over the shoulder, spade, bottle, sack, gas: the bag of the mask.
 * The other armies have theirs beside their clothes: us-dress.js (cartridgeBelt, canteen, firstAid, haversack, packStraps, bandolier, bayonet, holster), de-dress.js (kit() with koppel, riflePouch, magPouch, brotbeutel, feldflasche, shortSpade, foldingSpade, yStraps, maskTin, kochgeschirr, pistolHolster, gunnersBox), uk-dress.js (belt37, pouch37, straps37, pack37, bottle37, tool37, frog37).
 */
export const webbing = {
  su: ({ m = 'frame', ammo = 'drum', canvas = 'panel', cape = false, spade = true, gas = false, sack: sk = false, bottle = false, extra = {} } = {}) => ({
    belt: all((k, S) => gear.belt(k, S, { m, w: 4.4, buckle: 'prong' }), ammo === 'drum' && ((k, S) => hang(k, S, BELT - .1, around(S, BELT, .17), () => gear.drumPouch(k, { m: canvas, web: m }), { off: .6 })), ammo === 'clips' && ((k, S) => { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, s * .12), () => gear.clipPouch(k, { m }), { off: .5 }) }), spade && ((k, S) => hang(k, S, BELT - .05, around(S, BELT, .36), () => gear.spade(k, { m: canvas }), { off: .6 })), bottle && ((k, S) => hang(k, S, BELT, around(S, BELT, -.4), () => gear.flask(k, { m: canvas }), { off: .6 })), gas && ((k, S) => hang(k, S, BELT - .3, around(S, BELT, .27), () => gear.satchel(k, { m: canvas }), { off: .8 })), extra.belt),
    chest: all(cape && ((k, S) => gear.capeRoll(k, S, { m: cape === true ? canvas : cape, tie: m })), extra.chest), back: all(sk && ((k, S) => gear.sidor(k, S, { m: canvas })), extra.back),
  }),
}

// ================================================================ a man who kneels, squats, sits or lies
// His knees and elbows are round, his seat is closed, and the skirt of his coat hangs over his thighs as cloth does. For posed() (us-mortar.js) and figure() (de-grw-34.js).
const ease = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, plus = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
/** The way a surface looks after f has moved it: n at the place p. */
const swung = (f, p, n) => { const d = 2e-3, o = f(p), [X, Y, Z] = [[d, 0, 0], [0, d, 0], [0, 0, d]].map(e => sub(f(plus(p, e)), o)), A = cross(Y, Z), B = cross(Z, X), C = cross(X, Y); return [0, 1, 2].map(i => (n[0] * A[i] + n[1] * B[i] + n[2] * C[i]) / d / d) }
/**
 * What fn draws is bent. f(p) moves a place, f.turn(p, n) turns a direction there (left out: it follows from f), both in the frame of here and now. f may be null.
 * skip(a, b, c): leaves out a triangle that nobody sees. fine: how far the side of a triangle may lie from its true place before it is cut in two, so that a large flat thing bends too.
 */
export function flex(k, f, fn, skip, fine = 0) {
  const inv = k.m.clone().invert(), own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri; let was, to, back, wayTo, wayBack
  const go = (e, p) => [0, 1, 2].map(i => e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2] + e[i + 12]), way = (e, p) => [0, 1, 2].map(i => e[i] * p[0] + e[i + 4] * p[1] + e[i + 8] * p[2])
  k.tri = function one(a, b, c, n, ink, hi) {
    if (this.m !== was) { was = this.m; const t = inv.clone().multiply(was), b = t.clone().invert(); to = [...t.elements]; back = [...b.elements]; wayTo = [...b.transpose().elements]; wayBack = [...t.transpose().elements] }
    const Q = [go(to, a), go(to, b), go(to, c)]; if (skip?.(...Q)) return
    if (fine) {
      const F = Q.map(f), l = Q.map((q, i) => { const r = Q[(i + 1) % 3], A = F[i], B = F[(i + 1) % 3], C = f([(q[0] + r[0]) / 2, (q[1] + r[1]) / 2, (q[2] + r[2]) / 2]); return Math.hypot(C[0] - (A[0] + B[0]) / 2, C[1] - (A[1] + B[1]) / 2, C[2] - (A[2] + B[2]) / 2) }), i = l.indexOf(Math.max(...l))
      if (l[i] > fine && Math.hypot(...cross(sub(Q[1], Q[0]), sub(Q[2], Q[0]))) > 2e-4) { const half = v => { const [x, y, z] = [v[i], v[(i + 1) % 3], v[(i + 2) % 3]], m = x.map((e, j) => (e + y[j]) / 2); return [[x, m, z], [m, y, z]] }, each = v => (v && Array.isArray(v[0]) ? half(v) : [v, v]), P = half([a, b, c]), N = each(n), K = ink === n ? N : each(ink); for (const h of [0, 1]) one.call(this, ...P[h], N[h], K[h], hi); return }
    }
    if (!f) return tri.call(this, a, b, c, n, ink, hi)
    const P = Q.map(q => go(back, f(q))), all = v => v && (Array.isArray(v[0]) ? v : [v, v, v]).map((x, i) => way(wayBack, f.turn ? f.turn(Q[i], way(wayTo, x)) : swung(f, Q[i], way(wayTo, x)))), N = all(n); return tri.call(this, ...P, N, ink === n ? N : all(ink), hi)
  }
  try { fn() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
}
/** What fn gives back, without drawing it. see(p, s): every corner it would have drawn, in the frame of here, and its slot. */
function dry(k, fn, see) {
  const own = Object.getOwnPropertyDescriptor(k, 'tri'), piece = k.piece, inv = k.m.clone().invert()
  k.tri = function (a, b, c) { if (see) for (const p of [a, b, c]) see(new Vector3(...p).applyMatrix4(this.m).applyMatrix4(inv).toArray(), this.s) }
  try { return fn() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri; k.piece = piece }
}
/** How a limb that hangs down bends at the joint l below its beginning, by a radians: for flex(). r: how long the bend is to both sides. */
const crook = (l, a, r = .44) => ([x, y, z]) => { const h = y + l, q = a * ease(-h, -r, r), c = Math.cos(q), s = Math.sin(q); return [x, h * c - z * s - l, h * s + z * c] }
/**
 * An arm or a leg of one piece, from its joint a over mid to end. one(k) draws the upper part and two(k, way) the lower one, each down from its own joint (way(v): a direction seen from that lower part); long: how long the upper part is. front: the way the joint looks when the limb is straight, s: 1 on the left, -1 on the right.
 */
export function bentLimb(k, { a, mid, end, front }, long, s, one, two) {
  const y1 = unit(sub(a, mid)), y2 = unit(sub(mid, end)), c = clamp(dot(y1, y2), -1, 1), off = plus(y2, y1, -c), f = Math.hypot(...off) > .2 ? off : front, z = unit(plus(f, y1, -dot(f, y1)))
  const w = unit(plus(z.map(v => v * c), y1, -Math.sqrt(1 - c * c))), u = cross(y2, w), way = v => [dot(v, u) * s, dot(v, y2), dot(v, w)]
  // the top of a shoulder is round, no flat lid; the other ends lie inside the joints: nobody sees them
  const round = Object.assign(([x, y, z]) => [x, y > .2 && Math.hypot(x, z) < .06 ? y + .07 : y, z], { turn: (p, n) => { const e = ease(p[1], .1, .28) * .9; return e ? n.map((v, i) => lerp(v, p[i] * 2.6, e)) : n } })
  set(k, a, cross(y1, z), y1, z, () => k.at(0, 0, 0, () => flex(k, crook(long, Math.acos(c)), () => { flex(k, round, one, (a, b, c) => Math.max(a[1], b[1], c[1]) < -long - .05 || Math.min(a[1], b[1], c[1]) > .34); k.at(0, -long, 0, () => flex(k, null, () => two(k, way), (a, b, c) => Math.min(a[1], b[1], c[1]) > 0)) }, null, .055), [0, 0, 0], [s, 1, 1]))
}
/** The end of a sleeve, b below the elbow, turns to the hand: for flex(). h: the way of the hand, seen from the forearm. skin(): true for a bare arm, which grows thinner there. */
export const sleeveEnd = (b, h, skin) => Object.assign(p => { const e = ease(-p[1], b - .5, b - .06); if (!e) return p; const t = skin() ? 1 - .3 * e : 1, x = p[0] * t, z = p[2] * t; return [x, p[1] + e * (.075 * (1 + h[1]) + clamp((h[0] * x + h[2] * z) / clamp(1 - h[1], .7, 2), -.16, .16)), z] }, { turn: (p, n) => n })
/** Between the places of a grid, closed around: G[row][column], at the row i and the column j, both with a fraction. */
const between = (G, i, j) => {
  const n = G[0].length, a = clamp(Math.floor(i), 0, G.length - 2), t = i - a, b = Math.floor(j), u = j - b, w = x => [((2 - x) * x - 1) * x / 2, ((3 * x - 5) * x * x + 2) / 2, ((4 - 3 * x) * x + 1) * x / 2, (x - 1) * x * x / 2], wi = w(t), wj = w(u), o = [0, 0, 0]
  for (let r = 0; r < 4; r++) { const q = a + r - 1, R = G[clamp(q, 0, G.length - 1)], E = q < 0 ? G[1] : q >= G.length ? G[G.length - 2] : null; for (let c = 0; c < 4; c++) { const l = (((b + c - 1) % n) + n) % n, f = wi[r] * wj[c], p = R[l]; for (let x = 0; x < 3; x++) o[x] += f * (E ? 2 * p[x] - E[l][x] : p[x]) } }
  return o
}
/**
 * The skirt of a coat on a man who does not stand, in the frame of his hips with the belt at 0. It hangs from the belt as cloth does: over the thighs that he raises, on his seat when he lies, and it spreads on the ground. C: the coat, L: the trousers.
 * legs: [{ s, hip, mid, end }], his joints in this frame. down: the way down, floor: how far down from the belt the ground or the seat is, or null. seat: false leaves out the trousers under it.
 * Gives the surface of the coat as it hangs on a man who stands, for what hangs on the belt.
 */
export function draped(k, C, L, { legs, down, floor = null, seat = true }) {
  const T = legs.map(({ s, hip, mid, end }) => { const R = dry(k, () => L.thigh(k, Math.hypot(...sub(mid, hip)), s)), l = Math.hypot(...sub(mid, hip)); return { s, hip, l, m: R?.m, d: unit(sub(mid, hip)), e: unit(sub(end, mid)), b: Math.hypot(...sub(end, mid)), r: t => { if (!R?.to) return lerp(.56, .48, t / l); const q = R.at(R.to(-Math.max(.25, t))); return Math.max(q[3], (q[4] + q[5]) / 2) } } })
  let low = 0; const S = dry(k, () => C.pelvis(k), p => { low = Math.min(low, p[1]) }), m = S.m ?? 'main', B = dry(k, () => L.seat(k))
  const hem = Math.max(low, S.y(S.n)) + .004, inside = p => p[0] * p[0] + p[2] * p[2] < .03, lid = (a, b, c) => inside(a) || inside(b) || inside(c)
  // of the seat only what the coat leaves free
  if (seat) { flex(k, Object.assign(([x, y, z]) => [x, y < -1.05 ? -1.05 + (y + 1.05) * .3 : y, z], { turn: (p, n) => n }), () => L.seat(k), (a, b, c) => Math.min(a[1], b[1], c[1]) > Math.max(-.7, hem * .6)); hams(k, T, T[0].m ?? 'panel') }
  // a short jacket stays as it is
  if (hem > -.45) { flex(k, null, () => C.pelvis(k), lid); return S }
  // the cloth at rest: nr rows of na places, by their angle around the man
  const na = 32, nr = 9, top = -.14, z0 = .01, rest = [], polar = (F, u, a) => { let v0 = a - 1, v1 = a + 1; for (let i = 0; i < 16; i++) { const v = (v0 + v1) / 2, p = F(u, v), d = Math.atan2(p[0], p[2] - z0) - a; if (Math.atan2(Math.sin(d), Math.cos(d)) < 0) v0 = v; else v1 = v } return F(u, v0) }
  for (let i = 0; i < nr; i++) { const u = S.to(lerp(top, hem, i / (nr - 1))); rest.push(Array.from({ length: na }, (_, j) => polar(S, u, j / na * 2 * PI))) }
  // the seat of the trousers: how far it goes at the height y to the side a
  const wide = new Map(), seatAt = (y, a) => { if (!B?.to || y > .1 || y < -1.38) return 0; const i = Math.round(y * 24), j = Math.round(a / PI * 24), id = i * 100 + j; if (!wide.has(id)) { const p = polar(B, B.to(i / 24), j / 24 * PI); wide.set(id, Math.hypot(p[0], p[2] - z0)) } return wide.get(id) }
  // the cloth falls, step by step, while the thighs go to their places. P: where its places are, V: how fast they move; ties: what keeps them together: [one, other, shortest, longest]
  const D0 = [0, -1, 0], gap = .08, free = na, P = new Float64Array(rest.flat(2)), V = new Float64Array(P.length), ties = [], slerp = (a, b, t) => { const c = clamp(dot(a, b), -1, 1), w = Math.acos(c), s = Math.sin(w); return s < 1e-3 ? unit(plus(a.map(v => v * (1 - t)), b, t)) : a.map((v, i) => (v * Math.sin((1 - t) * w) + b[i] * Math.sin(t * w)) / s) }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const tie = (a, b, lo, hi) => { if (a < nr && a > 0) { const q = (b + na) % na, l = Math.hypot(...sub(rest[i][j], rest[a][q])); ties.push([(i * na + j) * 3, (a * na + q) * 3, l * lo, l * hi, i ? .5 : 0]) } }; tie(i, j + 1, .7, 1.16); tie(i, j + 2, .88, 9); tie(i + 1, j, 1, 1); tie(i + 1, j + 1, .8, 1.16); tie(i + 1, j - 1, .8, 1.16); tie(i + 2, j, .93, 9) }
  const STEPS = 18, MORE = 12, rods = T.flatMap(o => { const r = Array.from({ length: 13 }, (_, i) => o.r(i / 12 * o.l) + gap * lerp(.6, 1, Math.min(1, i / 4))); return [{ o, l: o.l, r: t => r[Math.round(t / o.l * 12)] }, { o, l: o.b, low: true, r: () => .44 }] })
  for (let n = 1; n <= STEPS + MORE; n++) {
    const t = Math.min(1, n / STEPS), g = unit(slerp(D0, down, t)), last = P.slice(); for (const c of rods) { c.d = slerp(D0, c.low ? c.o.e : c.o.d, t); c.a = c.low ? plus(c.o.hip, slerp(D0, c.o.d, t), c.o.l) : c.o.hip }
    for (let i = free * 3; i < P.length; i++) P[i] += V[i] * .86 + g[i % 3] * .022
    // at the end small creases are ironed out
    if (n > STEPS + MORE - 5) { const O = P.slice(), row = na * 3; for (let i = free * 3; i < P.length; i++) { const r = Math.floor(i / row), c = i % row, x = O[r * row + (c + 3) % row] + O[r * row + (c + row - 3) % row], e = i + row < P.length; P[i] = O[i] * .6 + (e ? (x + O[i - row] + O[i + row]) * .1 : x * .2) } }
    for (let q = 0; q < 5; q++) {
      for (const [a, b, lo, hi, w] of ties) { const x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1; if (l >= lo && l <= hi) continue; const f = ((l < lo ? lo : hi) - l) / l, u = f * w, v = f * (1 - w); P[a] -= x * u; P[a + 1] -= y * u; P[a + 2] -= z * u; P[b] += x * v; P[b + 1] += y * v; P[b + 2] += z * v }
      if (q % 2 === 0) for (let i = free * 3; i < P.length; i += 3) {
        let h = Math.hypot(P[i], P[i + 2] - z0); const s = seatAt(P[i + 1], Math.atan2(P[i], P[i + 2] - z0)) + gap * .5; if (h < s && h > .1) { P[i] *= s / h; P[i + 2] = z0 + (P[i + 2] - z0) * s / h }
        for (const { a, d, l, r } of rods) { const x = P[i] - a[0], y = P[i + 1] - a[1], z = P[i + 2] - a[2], e = clamp(x * d[0] + y * d[1] + z * d[2], 0, l), X = x - d[0] * e, Y = y - d[1] * e, Z = z - d[2] * e, R = r(e); h = X * X + Y * Y + Z * Z; if (h < R * R && h > 1e-8) { const f = R / Math.sqrt(h) - 1; P[i] += X * f; P[i + 1] += Y * f; P[i + 2] += Z * f } }
        if (floor !== null && t > .7) { const e = floor - .05 - P[i] * down[0] - P[i + 1] * down[1] - P[i + 2] * down[2]; if (e < 0) for (let x = 0; x < 3; x++) P[i + x] += down[x] * e }
      }
    }
    for (let i = 0; i < P.length; i++) V[i] = P[i] - last[i]
  }
  const X = rest.map((r, i) => r.map((_, j) => [...P.subarray((i * na + j) * 3, (i * na + j) * 3 + 3)]))
  // the coat is drawn as it is, and every corner goes along with its place in the cloth
  const frame = (G, i, j) => { const e = .2, x = sub(between(G, i, j + e), between(G, i, j - e)), y = sub(between(G, Math.max(0, i - e), j), between(G, Math.min(nr - 1, i + e), j)), z = unit(cross(x, y)), w = unit(plus(y, z, -dot(y, z))); return [cross(w, z), w, z] }
  const seen = new Map(), place = ([x, y, z]) => { const id = `${x.toFixed(5)},${y.toFixed(5)},${z.toFixed(5)}`; if (!seen.has(id)) { const i = (y - top) / (hem - top) * (nr - 1), j = ((Math.atan2(x, z - z0) / 2 / PI + 1) % 1) * na; seen.set(id, i <= 0 ? null : { a: between(rest, i, j), b: between(X, i, j), A: frame(rest, clamp(i, 0, nr - 1), j), B: frame(X, clamp(i, 0, nr - 1), j) }) } return seen.get(id) }
  const by = (q, v) => { const c = q.A.map(e => dot(e, v)); return [0, 1, 2].map(i => q.B[0][i] * c[0] + q.B[1][i] * c[1] + q.B[2][i] * c[2]) }
  flex(k, Object.assign(p => { const q = place(p); return q ? plus(q.b, by(q, sub(p, q.a))) : p }, { turn: (p, n) => { const q = place(p); return q ? by(q, n) : n } }), () => C.pelvis(k), lid, .04)
  // the inside of it at the hem
  surf(k, (p, q) => { const i = lerp(nr * .45, nr - 1, p), j = q * na; return plus(between(X, i, j), frame(X, i, j)[2], -.035) }, { m, ps: 2, qs: 18, turn: true })
  return S
}
/** The round of the seat behind each thigh. T: [{ s, hip, d }], the joint and the way of each thigh in the frame of the hips. */
function hams(k, T, m) { for (const { s, hip, d } of T) { const y = unit(plus(d, [0, -1, 0])), z = unit(plus([0, 0, 1], y, -y[2])), x = cross(y, z), c = plus(hip, [-s * .06, 0, -.1]); surf(k, (p, q) => { const t = (.3 + p * .7) * PI, l = Math.sin(t), P = [Math.cos(q * 2 * PI) * l * .56, Math.cos(t) * .64, Math.sin(q * 2 * PI) * l * .56]; return c.map((v, i) => v + x[i] * P[0] + y[i] * P[1] + z[i] * P[2]) }, { m, ps: 4, qs: 12, id: ID.leg[s > 0 ? 0 : 1], turn: true }) } }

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

/**
 * For a model whose ten slots are not enough: draws fn with other slots than it names. map: { slot: [the slot it goes to, light] }; light: in the light tone of that slot, which gives each slot a second, paler colour.
 * The red of Soviet stars and edges is drawn in glow, which blinks: { glow: ['trim'], trim: ['panel', true] } puts it into trim, which stands still, and the pale linen that was trim into the light tone of panel.
 */
export const dyed = (k, map, fn) => {
  const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri, to = SLOTS.map(s => map[s] && [SLOTS.indexOf(map[s][0]), map[s][1]])
  k.tri = function (a, b, c, n, ink, hi) { const d = to[this.s], was = this.s; if (!d) return tri.call(this, a, b, c, n, ink, hi); this.s = d[0]; try { return tri.call(this, a, b, c, n, ink, d[1] ? .65 : hi) } finally { this.s = was } }
  try { return fn() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
}
/** Leaves out triangles without a surface, as at the tip of a turned shape, and tells the paint that these are people: no scratches, and a finer line. */
const SOFT = .3, lean = k => { if (!k.lean) { const tri = k.tri; k.lean = true; k.tri = function (a, b, c, normal, ink, hi) { const o = [normal, ink, hi ? .8 : SOFT]; const n = cross(sub(b, a), sub(c, a)); return n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-14 ? undefined : tri.call(this, a, b, c, ...o) } } return k }
/** Draws a forearm b long whose end is turned to the hand, as a sleeve is: h is the way of the hand, seen from the forearm. Skin (cloth() with m: 'accent') narrows to the wrist and goes into the hand without a line. */
export function cuffed(k, b, h, fn) {
  const c = h ? clamp(1 - h[1], .7, 2) : 2, own = Object.hasOwn(k, 'tri'), was = k.tri, inv = new Map(), v = new Vector3(); k.cuff = true
  if (h) k.tri = function (p, q, r, ...x) {
    let I = inv.get(this.m); if (!I) inv.set(this.m, I = this.m.clone().invert()); const M = this.m
    return was.call(this, ...[p, q, r].map(a => { v.set(...a).applyMatrix4(M); const w = clamp((-v.y - b + .5) / .44, 0, 1); if (!w) return a; if (k.bareArm) { const e = 1 - .3 * w * w * (3 - 2 * w); v.x *= e; v.z *= e } v.y += w * w * (3 - 2 * w) * (.075 * (1 + h[1]) + clamp((h[0] * v.x + h[2] * v.z) / c, -.16, .16)); return v.applyMatrix4(I).toArray() }), ...x)
  }
  try { return fn() } finally { k.cuff = k.bareArm = false; if (own) k.tri = was; else delete k.tri }
}
/** The way of the shin seen from the foot when the man stands still, as person() in ../../people.js bends the legs. i: 0 the left one, 1 the right one. */
function shinOf({ hip, foot, a, b, h }, i) {
  const s = i ? -1 : 1, yaw = s * (i ? .42 : .16), p = new Vector3(s * (foot[0] - hip[0]), h - hip[1], foot[1 + i]).applyAxisAngle(new Vector3(0, 1, 0), -yaw), g = Math.hypot(p.x, p.y), d = clamp(Math.hypot(p.z, g), Math.abs(a - b) + .05, a + b - .01), to = Math.atan2(p.z, g), tilt = Math.atan2(p.x, -p.y)
  const one = to + Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), two = Math.atan2(Math.sin(to) * d - a * Math.sin(one), Math.cos(to) * d - a * Math.cos(one)); return [-Math.sin(tilt) * Math.cos(two) * s, Math.cos(tilt) * Math.cos(two), -Math.sin(two)]
}
/** Puts a man together: see the top of this file. bones: his own changes, look: the way his head turns, glove: the slot of his gloves, gauntlet: how far they go up over the sleeve, in centimetres. more(p, rig): for what hangs on another bone. */
export function soldier(rig, u, o) {
  const P = typeof o.pose === 'object' ? o.pose : poses[o.pose ?? 'shoulder'], g = o.gun, C = o.coat, L = o.legs, seen = {}, nth = (name, a, b) => { const i = seen[name] = (seen[name] ?? 0) + 1; return i % 2 ? a : b }
  const bones = { ...MAN, ...P.bones, ...o.bones }, S = {}, W = {}, bent = [.75, P.free ? .35 : .55]
  if (o.look !== undefined) bones.look = o.look
  // the head goes along when the body bows or turns: the root of the neck stays in the middle of the collar. bones.neck and bones.headZ put it somewhere else, for a man who bends down to his sight
  const own = { ...P.bones, ...o.bones }, body = new Quaternion().setFromEuler(new Euler(bones.bow ?? 0, -(bones.chest ?? 0), 0, 'YXZ')), looks = new Quaternion().setFromEuler(new Euler(.06, bones.look ?? .08, 0, 'YXZ')), back = looks.clone().invert()
  const root = new Vector3(0, 2.03, -.02).applyQuaternion(body), joint = new Vector3(0, 2.346, -.02).applyQuaternion(body).add(new Vector3(0, 0, .22).applyQuaternion(looks)); if (own.neck !== undefined) joint.y = own.neck; if (own.headZ !== undefined) joint.z = own.headZ
  bones.neck = joint.y; bones.headZ = joint.z; const neck = { at: root.sub(joint).applyQuaternion(back).toArray(), up: new Vector3(0, 1, 0).applyQuaternion(body).applyQuaternion(back).toArray(), front: new Vector3(0, 0, 1).applyQuaternion(body).applyQuaternion(back).toArray() }
  const D = {
    bones,
    thigh: (k, a) => L.thigh(k, a, nth('thigh', 1, -1)), shin: (k, b) => L.shin(k, b, nth('shin', 1, -1)), boot: (k, h) => { k.shin = shinOf(bones, nth('boot', 0, 1)); try { L.boot(k, h) } finally { k.shin = undefined } },
    ...(C.tail ? { tail: k => C.tail(k) } : {}),
    pelvis: k => k.at(0, 0, 0, () => { L.seat(k); S.belt = C.pelvis(k); o.belt?.(k, S.belt) }, [0, -bones.chest * .5, 0]),
    torso: k => { S.trunk = C.torso(k); o.chest?.(k, S.trunk); o.back?.(k, S.trunk) },
    head: k => { k.neck = neck; try { k.at(0, 0, 0, () => o.head(k), [-.12, 0, 0]) } finally { k.neck = undefined } },
    upper: (k, a) => { const s = nth('upper', -1, 1); return C.upper(k, a, s, bent[s < 0 ? 0 : 1]) }, fore: (k, b) => { const s = nth('fore', -1, 1); return cuffed(k, b, W[s]?.sleeve, () => C.fore(k, b, s, bent[s < 0 ? 0 : 1])) },
    hand: k => { const n = nth('hand', 0, 1); k.wrist = { ...W[n ? 1 : -1].hand, fit: W[n ? 1 : -1].fit, m: k.m.clone() }; (o.hand ?? hand)(k, { m: o.glove ?? 'accent', cuff: o.gauntlet, trigger: !n && g?.trigger !== false && (b => [b[2], b[1]])(unit(g?.grip?.bar ?? [0, 1, 0])), bar: (n ? g?.grip2?.thick : g?.grip?.thick) ?? 1.9 }) },
  }
  for (const n of ['thigh', 'shin', 'boot', 'tail', 'pelvis', 'torso', 'head', 'upper', 'fore', 'hand']) { const f = D[n]; if (f) D[n] = (k, ...a) => f(lean(k), ...a) }
  const at = a => a.map(x => x * CM), turn = new Euler(...(P.rot ?? [0, 0, 0]), 'YXZ'), key = P.butt ? g.butt : P.shoulder ? [0, g.low ?? -(g.r ?? 5), g.shoulder] : g.grip.at ?? g.grip, from = new Vector3(...at(key)).applyEuler(turn).toArray(), place = (P.butt ?? P.shoulder ?? P.place).map((x, i) => x - from[i])
  const h = (q, pole, more) => { const { at: a, thick, ...x } = Array.isArray(q) ? { at: q } : q; return { at: at(a), pole, ...more, ...x } }
  const held = { at: place, rot: P.rot, draw: k => cm(lean(k), () => g.draw(k, o.gunOptions)), grip: h(g.grip, P.right, { back: P.palm ?? [-1, .12, 0] }), mouth: [[0, 0, g.muzzle * CM]] }
  D.fist = k => { k.wrist = { at: [0, .05, -.5], to: W[1].hand.to, m: k.m.clone() }; k.at(-.14, -.02, .06, () => (o.hand ?? hand)(lean(k), { m: o.glove ?? 'accent', cuff: o.gauntlet, bar: 1.2 })) }
  const hold = P.free ? { right: { ...held, swing: .03 }, left: o.left ?? { at: [1.42, -.42, .5], rot: [PI / 2 - .35, -.1, .1] } } : { two: { ...held, grip2: h(g.grip2, P.left, { back: P.palm2 ?? [-.4, -.9, 0] }) } }
  // the wrists: see wristOf() in body.js
  const way = (s, x, q, pole, bar) => { const fist = !q, w = W[s] = wristOf(bones, s, x, { bar, back: bar[2] ? [s * .62, -.78, 0] : undefined, ...(Array.isArray(q) ? { at: q } : q) }, q?.pole ?? pole, fist, s < 0 && g?.trigger !== false ? .5 : 1.5); if (q && !Array.isArray(q)) { q.back = w.back; q.bar = w.bar; const a = new Vector3(...w.bar), b = new Vector3(...w.back), c = b.clone().multiplyScalar(s).cross(a), see = v => { const e = new Vector3(...v); return [e.dot(b), e.dot(a), e.dot(c)] }, on = s < 0 ? { finger: g.finger, wood: g.grip.wood } : { wood: g.grip2?.wood }; if (q === held.grip || q === hold.two?.grip2) { const o = s < 0 ? g.grip.at : g.grip2.at; w.fit = { finger: on.finger && see(sub(on.finger, o)), wood: on.wood && { at: see(sub(on.wood.at, o)), dir: see(on.wood.dir), side: see([1, 0, 0]), w: on.wood.w, h: on.wood.h } } } } }
  if (hold.two) { way(-1, held, held.grip, [-.75, -.35, -1], [0, 1, 0]); if (g.grip2 !== null) way(1, held, hold.two.grip2, [.8, -1, -.3], [0, 0, 1]) }
  else { way(-1, held, held.grip, [-.75, -.35, -1], [0, 1, 0]); const l = hold.left = { ...hold.left }, q = l.draw || l.grip ? (l.grip = Array.isArray(l.grip) ? l.grip : { at: [0, 0, 0], ...l.grip }) : null; way(1, { at: [2.7, -.2, .7], ...l }, q, q ? [.75, -.35, -1] : [.8, -.3, -.9], [0, 1, 0]) }
  const r = trooper(rig, u, D, hold)
  r.head.position.x = joint.x; r.bends = [W[-1].bend, W[1]?.bend]; o.more?.(r, rig); return r
}
