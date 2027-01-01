// What rolls and what is towed: wheels, half-tracks, open cars and trucks with all that belongs to them, machine guns on their mounts, and field guns.
// EVERYTHING HERE IS IN METRES: draw inside real(k, () => { ... }) and every number is the one from the plan. +X is the LEFT side of the vehicle, +Z its front, y = 0 the ground.
//   rig.add('body', null, k => real(k, () => { panel(k, [...]); bench(k, 1.6) }))
// Colours by slot, as in armour.js: main = the paint, panel and trim = camouflage (trim is also wood and canvas), frame = bare dark steel and leather, metal = worn steel, rubber = tyres, ink = holes, glass = lamps and panes, accent = white marks.
// Small gear of armour.js (jerrycan, tool, notek, lamp, cable, aerial, bedroll...) is drawn in units: put it on with kit(k, at, normal, () => jerrycan(k)).
import { Matrix4, ShapeUtils, Vector2, Vector3 } from 'three'
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { wheels } from '../../frames.js'
import { M, gear, gun34 } from './armour.js'

const PI = Math.PI, V = a => new Vector3(...a), add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s)
const ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** Starts a shape of loose faces. */
const begin = (k, m) => k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false })
const slot = (k, m) => { k.s = SLOTS.indexOf(m) }
/** A face that looks along n, whatever way its corners run. */
const face = (k, a, b, c, d, n, { N, ink, hi = 0 } = {}) => { if (dot(cross(sub(c, a), sub(d, b)), n) < 0) { [a, b, c, d] = [d, c, b, a]; if (N) N = [N[3], N[2], N[1], N[0]] } k.quad(a, b, c, d, N ?? n, ink, hi) }
const tri = (k, a, b, c, n) => (dot(cross(sub(b, a), sub(c, a)), n) < 0 ? k.tri(a, c, b, n) : k.tri(a, b, c, n))

/** Runs fn without the camouflage of coat(): what is inside a vehicle has one plain colour. */
export const plain = (k, fn) => { const own = Object.getOwnPropertyDescriptor(k, 'tri'); if (!own) return fn(); delete k.tri; try { fn() } finally { Object.defineProperty(k, 'tri', own) } }

// ================================================================ placing
/** Runs fn with everything in metres. */
export const real = (k, fn) => k.at(0, 0, 0, fn, [0, 0, 0], M)
/** Puts fn on a surface: at = the place, n = the way the surface looks. Then Y points out of it and +Z goes up the wall (on a roof: forward). up: another way for +Z. s: its size. */
export function put(k, at, n, fn, up, s = 1) {
  const y = unit(n), w = up ?? (Math.abs(y[1]) > .95 ? [0, 0, 1] : [0, 1, 0]), d = dot(w, y), z = unit(w.map((v, i) => v - y[i] * d)), was = k.m
  k.m = was.clone().multiply(new Matrix4().makeBasis(V(cross(y, z)), V(y), V(z)).setPosition(...at)).scale(new Vector3(s, s, s))
  try { fn(k) } finally { k.m = was }
}
/** The same for small gear of armour.js, which is drawn in units. */
export const kit = (k, at, n, fn, up, s = 1) => put(k, at, n, fn, up, s / M)

// ================================================================ sheet metal
/** A plain block around its middle: cheap, for what is there many times. */
export function brick(k, w, h, l, { m = 'main', low = true } = {}) {
  begin(k, m); const [x, y, z] = [w / 2, h / 2, l / 2], p = (a, b, c) => [a * x, b * y, c * z]
  for (const s of [1, -1]) { face(k, p(s, -1, -1), p(s, 1, -1), p(s, 1, 1), p(s, -1, 1), [s, 0, 0]); face(k, p(-1, -1, s), p(1, -1, s), p(1, 1, s), p(-1, 1, s), [0, 0, s]); if (s > 0 || low) face(k, p(-1, s, -1), p(1, s, -1), p(1, s, 1), p(-1, s, 1), [0, s, 0]) }
}
/** A block around its middle: with worn edges when it is large enough to show them, else plain. */
export const box = (k, w, h, l, { m = 'main', b = Math.min(w, h, l) * .2 } = {}) => (b < .0085 ? brick(k, w, h, l, { m }) : k.box(w, h, l, { m, b }))
/** A square bar from a to b, w across and h high. up: which way its height goes. */
export function beam(k, a, b, w, h = w, { m = 'main', up = [0, 1, 0], b: bevel } = {}) {
  const d = sub(b, a), l = Math.hypot(...d), z = unit(d), t = Math.abs(dot(z, up)) > .98 ? [0, 0, 1] : up, y = unit(t.map((v, i) => v - z[i] * dot(t, z))), was = k.m
  k.m = was.clone().multiply(new Matrix4().makeBasis(V(cross(y, z)), V(y), V(z)).setPosition(...add(a, d, .5)))
  try { box(k, w, h, l, { m, b: bevel ?? Math.min(w, h) * .15 }) } finally { k.m = was }
}
/** A round bar or pipe through points. */
export const pipe = (k, pts, r, m = 'main', n = 6) => k.tube(pts, r, { m, n, step: 3 })
/**
 * One flat plate of an open hull or a car body: corners [x, y, z] around it (it may have bays, such as a wheel arch), th thick to the inside. Both faces are drawn, so you can look into the vehicle.
 * It looks away from the point `from`, or along `out`. inner: the colour of its inside. hi: edges (from corner i to i + 1) that are worn. Returns { n, c, id }: the way it looks and its middle, for put(), and its number, for stencil().
 */
export function panel(k, P, { m = 'main', inner = m, th = .025, from = [0, .9, 0], out, hi = [], edge = .022 } = {}) {
  const c = mean(P), N = P.length; let n = [0, 0, 0]
  P.forEach((a, i) => { n = add(n, cross(sub(a, c), sub(P[(i + 1) % N], c))) }); n = unit(n); if (dot(n, out ?? sub(c, from)) < 0) n = n.map(x => -x)
  const u = unit(sub(P[1], P[0])), v = cross(n, u), F = P.map(p => [dot(sub(p, c), u), dot(sub(p, c), v)]), T = ShapeUtils.triangulateShape(F.map(p => new Vector2(...p)), []), I = P.map(p => add(p, n, -th))
  const turn = ShapeUtils.area(F.map(p => new Vector2(...p))) > 0 ? 1 : -1
  k.one(() => {
    begin(k, m); for (const [a, b, d] of T) tri(k, P[a], P[b], P[d], n)
    P.forEach((a, i) => { const b = P[(i + 1) % N], e = unit(sub(b, a)), o = cross(e, n).map(x => x * turn); face(k, a, b, I[(i + 1) % N], I[i], o) })
    for (const i of hi) { const a = P[i], b = P[(i + 1) % N], e = unit(sub(b, a)), w = cross(n, e).map(x => x * turn * edge), l = n.map(x => x * .006); face(k, add(a, l), add(b, l), add(add(b, l), w), add(add(a, l), w), n, { hi: 1 }) }
    if (inner) plain(k, () => { slot(k, inner); for (const [a, b, d] of T) tri(k, I[a], I[b], I[d], n.map(x => -x)) })
  })
  return { n, c, id: k.piece }
}
/**
 * A sheet bent along a line that is the same all across: fenders, hoods, roofs, seats. line: [z, y] from front to back (its outer side is then above), from x0 to x1, th thick to the inside.
 * soft: round, else with creases. hi: the parts of the line (from point i to i + 1) that are worn edges. wide: [[x0, x1]...] for each point, when it gets wider or narrower.
 */
export function bent(k, line, x0, x1, th = .02, { m = 'main', inner = m, soft = false, hi = [], wide } = {}) {
  const n = line.length, D = line.slice(0, -1).map((p, i) => { const d = [line[i + 1][0] - p[0], line[i + 1][1] - p[1]], l = Math.hypot(...d) || 1; return [d[1] / l, -d[0] / l] }) // [z, y] of the outer side
  const mid = i => { const a = D[i - 1] ?? D[i], b = D[i] ?? D[i - 1], s = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...s) || 1; return [s[0] / l, s[1] / l, 1 / Math.max(.5, (s[0] * a[0] + s[1] * a[1]) / l)] }
  const X = i => wide?.[i] ?? [x0, x1], at = (i, x, t) => { const q = mid(i); return [x, line[i][1] - q[1] * q[2] * t, line[i][0] - q[0] * q[2] * t] }
  k.one(() => {
    begin(k, m)
    for (let i = 0; i + 1 < n; i++) {
      const [a0, a1] = X(i), [b0, b1] = X(i + 1), f = [0, D[i][1], D[i][0]], N = soft ? [i, i, i + 1, i + 1].map(j => { const q = mid(j); return [0, q[1], q[0]] }) : undefined
      slot(k, m); face(k, at(i, a0, 0), at(i, a1, 0), at(i + 1, b1, 0), at(i + 1, b0, 0), f, { N, hi: hi.includes(i) ? 1 : 0 })
      for (const [s, p, q] of [[-1, a0, b0], [1, a1, b1]]) face(k, at(i, p, 0), at(i + 1, q, 0), at(i + 1, q, th), at(i, p, th), [s, 0, 0])
      plain(k, () => { slot(k, inner); face(k, at(i, a0, th), at(i, a1, th), at(i + 1, b1, th), at(i + 1, b0, th), f.map(x => -x), { N: N?.map(q => q.map(x => -x)) }) })
    }
    slot(k, m); for (const [i, s] of [[0, -1], [n - 1, 1]]) { const [a0, a1] = X(i), d = D[Math.min(i, n - 2)]; face(k, at(i, a0, 0), at(i, a1, 0), at(i, a1, th), at(i, a0, th), [0, -d[0] * -s, d[1] * -s].map((x, q) => (q ? x : 0))) }
  })
}
/** Points on an arc for a side view: around [z, y], from angle a0 to a1 (0 = up, PI / 2 = forward). For wheel arches and round fenders. */
export const bow = ([z, y], r, a0, a1, n = 8, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [z + Math.sin(a) * r, y + Math.cos(a) * ry] })
/** Bolt heads or rivets in a row from a to b on a surface that looks along n. */
export const rivets = (k, a, b, count, n, r = .016, m = 'main') => k.one(() => { for (let i = 0; i < count; i++) put(k, count > 1 ? add(a, sub(b, a), i / (count - 1)) : a, n, () => k.lathe([[r, 0], [0, r * .75]], { n: 5, m })) })
/** A seam, a joint or a painted line from a to b on a surface that looks along n. w: how wide. */
export const seam = (k, a, b, n, w = .012, m = 'ink') => { const s = unit(cross(n, sub(b, a))).map(x => x * w / 2), l = unit(n).map(x => x * .009), p = [add(add(a, l), s), add(add(b, l), s), add(add(b, l), s, -1), add(add(a, l), s, -1)]; begin(k, m); face(k, ...p, unit(n)) }
/** Runs fn as paint on the piece below it (its id: the id that panel() gives, or k.piece after a box): no ink line is drawn around a star, a cross or a number then, so it stays clear when small. */
export function painted(k, id, fn) { if (id === undefined || k.held) return fn(); const last = k.piece; k.piece = id - 1; k.one(fn); k.piece = last }
/** The signs of stencil() as strokes on a field 2 wide and 4 high: a b c d stand for .5 1.5 2.5 3.5, so that round corners can be cut (e f: just inside the legs of the A). */
const STENCIL = {
  0: '0a-0d-a4-b4-2d-2a-b0-a0-0a', 1: '10-14', 2: '03-0d-a4-b4-2d-2c-00-20', 3: '0d-a4-b4-2d-2c-b2-2b-2a-b0-a0-0a 12-b2', 4: 'b0-b4-01-21', 5: '24-04-02-b2-2b-2a-b0-a0-0a', 6: '2d-b4-a4-0d-0a-a0-b0-2a-2b-b2-02', 7: '04-24-a0', 8: 'a2-0b-0a-a0-b0-2a-2b-b2-2c-2d-b4-a4-0d-0c-a2-b2', 9: '0a-a0-b0-2a-2d-b4-a4-0d-0c-a2-22',
  A: '00-a4-b4-20 eb-fb', B: '00-04-b4-2d-2c-b2-2b-2a-b0-00 02-b2', C: '21-2a-b0-a0-0a-0d-a4-b4-2d-23', D: '00-04-14-23-21-10-00', E: '24-04-00-20 02-b2', F: '00-04-24 02-b2', G: '23-2d-b4-a4-0d-0a-a0-b0-2a-22-12', H: '00-04 24-20 02-22', I: '10-14', J: '24-2a-b0-a0-0a-01', K: '00-04 24-02-20', L: '04-00-20', M: '00-04-12-24-20', N: '00-04-20-24', O: '0a-0d-a4-b4-2d-2a-b0-a0-0a', P: '00-04-b4-2d-2c-b2-02', Q: '0a-0d-a4-b4-2d-2a-b0-a0-0a 11-20', R: '00-04-b4-2d-2c-b2-02 12-20', S: '2d-b4-a4-0d-0c-a2-b2-2b-2a-b0-a0-0a', T: '04-24 14-10', U: '04-0a-a0-b0-2a-24', V: '04-10-24', W: '04-a0-12-b0-24', X: '00-24 04-20', Y: '04-12-24 12-10', Z: '04-24-00-20',
  '-': '02-22', '/': '00-24', '+': '02-22 11-13', '.': '10-1+', '^': '00-14-20-00', "'": '14-13', '"': '04-03 14-13',
}
/** One sign of STENCIL as flat strokes in the shape that is being drawn (see begin), read with +Z up: its middle at x, a wide and b high for each step of the field, w thick. way: -1 on a mirrored side. */
export function glyph(k, c, x, a, b, w, { way = 1, y = .004 } = {}) {
  const num = c => ({ a: .5, b: 1.5, c: 2.5, d: 3.5, e: .4, f: 1.6, '+': .02 })[c] ?? +c, q = w / 2
  for (const line of (STENCIL[c] ?? '').split(' ')) {
    const P = line.split('-').filter(Boolean).map(p => [x + (1 - num(p[0])) * a, (num(p[1]) - 2) * b]), n = P.length - 1, shut = n > 1 && P[0][0] === P[n][0] && P[0][1] === P[n][1], D = P.slice(0, -1).map((p, j) => { const d = [P[j + 1][0] - p[0], P[j + 1][1] - p[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l] })
    // the two corners of the stroke at point j, for the part that runs along D[i]: cut slanting where two parts meet, square at an end and at a sharp corner
    const top = v => Math.max(-2 * b - q, Math.min(2 * b + q, v)), ends = (j, i, e) => { const d = D[i], o = e > 0 ? D[i + 1] ?? (shut ? D[0] : 0) : D[i - 1] ?? (shut ? D[n - 1] : 0), t = o ? 1 + d[0] * o[0] + d[1] * o[1] : 0, [u, v] = P[j]; if (t > .5) { const m = [(-d[1] - o[1]) / t * q, (d[0] + o[0]) / t * q]; return [[u + m[0], v + m[1]], [u - m[0], v - m[1]]] } const r = o ? q * .4 * e : q * e, g = [u + d[0] * r, v + d[1] * r]; return [[g[0] - d[1] * q, top(g[1] + d[0] * q)], [g[0] + d[1] * q, top(g[1] - d[0] * q)]] }
    for (let j = 0; j < n; j++) { const [p, r] = ends(j, j, -1), [s, t] = ends(j + 1, j, 1); face(k, ...[p, s, t, r].map(([u, v]) => [u * way, y, v]), [0, 1, 0]) }
  }
}
/** White letters and figures from a stencil, h high: on a surface it is read with +Z up. text: 0-9, A-Z, - / + . ' " and ^ for the triangle of an armoured division. Every sign has the same room, as gap says. on: the id of the panel below it, so that no line is drawn around the signs. */
export function stencil(k, text, h = .11, { m = 'accent', gap = .2, on } = {}) {
  const u = h / 4, step = 2 + gap * 4, thin = Math.min(1, (step - 1.14) / 2), all = [...text], way = k.m.determinant() < 0 ? -1 : 1 // it reads right on a mirrored side too; thin: air between two signs also when the gap is small
  painted(k, on, () => k.one(() => { begin(k, m); all.forEach((c, i) => glyph(k, c, (all.length / 2 - i - .5) * step * u, thin * u, u, h * .16, { way })) }))
}

// ================================================================ wheels: around the X axis, the outer face at +X. A look is (k, r, w): the radius over the tyre and its width
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o })
/** A lug on a tyre: a bent strip over the points [x, radius], q wide along the tread, t high, leaning by skew. */
function lug(k, a, pts, q, t, skew = 0) {
  const at = ([x, y], s, h) => { const z = s * q / 2 + skew * x; return [x, (y + h) * Math.cos(a) - z * Math.sin(a), (y + h) * Math.sin(a) + z * Math.cos(a)] }
  const up = [0, Math.cos(a), Math.sin(a)], side = [0, -Math.sin(a), Math.cos(a)]
  for (let i = 0; i + 1 < pts.length; i++) {
    const A = pts[i], B = pts[i + 1], d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d) || 1, f = [-d[1] / l * Math.sign(d[0] || 1), Math.abs(d[0]) / l], n = add([Math.abs(f[0]) * Math.sign(B[0]), 0, 0], up, f[1])
    face(k, at(A, -1, t), at(A, 1, t), at(B, 1, t), at(B, -1, t), n)
    for (const s of [1, -1]) face(k, at(A, s, 0), at(A, s, t), at(B, s, t), at(B, s, 0), side.map(x => x * s))
  }
}
/**
 * A tyre with its tread. tread: 'bar' (US: thick bars that alternate left and right and bite over the shoulder), 'block' (German and Soviet cross-country: rows of blocks), 'road' (grooves), 'solid' (hard rubber of a gun wheel, with a row of holes in its side), 'none'.
 * rim: where the rim begins, as a part of the radius. n: how many lugs a row has.
 */
export function tire(k, r, w, { tread = 'bar', rim = .6, n = 20, m = 'rubber' } = {}) {
  const h = w / 2, t = tread === 'bar' ? r * .05 : tread === 'block' ? r * .03 : 0, R = r - t
  k.one(() => {
    if (tread === 'solid') {
      lx(k, [[r * rim, -h * .82], [r * .97, -h], [r, -h * .8], [r, -h * .1], [r * .985, -h * .04], [r * .985, h * .04], [r, h * .1], [r, h * .8], [r * .97, h], [r * rim, h * .82]], { m, n: 28 })
      slot(k, 'ink'); ring(26, a => { const q = [Math.cos(a), Math.sin(a)], p = (s, b) => [h * .94, q[0] * s - q[1] * b, q[1] * s + q[0] * b]; face(k, p(r * .86, -r * .035), p(r * .86, r * .035), p(r * .93, r * .035), p(r * .93, -r * .035), [1, 0, 0]) }); return
    }
    lx(k, [[r * rim, -h * .72], [r * (rim + .1), -h * .94], [r * .84, -h], [R * .955, -h * .86], [R, -h * .62], [R, h * .62], [R * .955, h * .86], [r * .84, h], [r * (rim + .1), h * .94], [r * rim, h * .72]], { m, soft: true, n: 26 })
    if (tread === 'road') { slot(k, 'ink'); for (const x of [-.36, 0, .36]) lx(k, [[R * 1.002, h * x - h * .05], [R * 1.002, h * x + h * .05]], { m: 'ink', n: 28 }) }
    begin(k, m)
    if (tread === 'bar') for (const s of [1, -1]) ring(n, a => lug(k, a, [[s * h * -.04, R], [s * h * .76, R * .995], [s * h * 1.0, R * .86]], PI * 2 * r / n * .5, t, 0), s > 0 ? 0 : PI / n)
    if (tread === 'block') { for (const s of [1, -1]) ring(n, a => lug(k, a, [[s * h * .4, R], [s * h * .78, R * .99], [s * h * 1.0, R * .87]], PI * 2 * r / n * .56, t, 0), s > 0 ? 0 : PI / n); for (const x of [-.17, .17]) ring(n, a => lug(k, a, [[h * x - h * .13, R], [h * x + h * .13, R]], PI * 2 * r / n * .66, t, x), x > 0 ? 0 : PI / n) }
  })
}
/** Bolts in a circle, and round holes in a circle, on the face of a wheel at x. */
const nuts = (k, n, R, x, r, m = 'main', from = 0) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, 0], [r * .9, r * .8], [0, r]], { n: 5, m })), from))
const holes = (k, n, R, x, ry, rz, from = 0, m = 'ink') => k.one(() => ring(n, a => k.at(x, 0, 0, () => k.at(0, R, 0, () => lx(k, [[1, 0], [0, 0]], { n: 10, m }), [0, 0, 0], [1, ry, rz]), [a, 0, 0]), from))
/** The back of a wheel: a dark dish. */
const behind = (k, q, h) => lx(k, [[0, -h * .5], [q * .5, -h * .5], [q, -h * .74]], { m: 'frame', n: 20 })
/** The wheels of the armies. Give one to roll(), or call it for a spare wheel. */
export const wheelLooks = {
  /** German pressed-steel disc of the half-tracks, Opel and Mercedes lorries: a dished plate, eight nuts and a long hub. front: that long hub. */
  german(k, r, w, { front = true, tread = 'block' } = {}) {
    const h = w / 2, q = r * .6; tire(k, r, w, { tread, rim: .58, n: 24 }); behind(k, q, h)
    lx(k, [[q, h * .5], [q * 1.03, h * .8], [q * .97, h * .86], [q * .9, h * .78], [q * .84, h * .2], [q * .62, -h * .02], [q * .5, h * .16], [q * .3, h * .24], [q * .27, h * .62], [q * .2, h * .74], [0, h * .76]], { m: 'main', hi: [1] })
    nuts(k, 8, q * .47, h * .16, r * .042); if (front) lx(k, [[q * .22, h * .6], [q * .2, h * 1.12], [q * .13, h * 1.2], [0, h * 1.2]], { m: 'main', n: 14, hi: [1] })
  },
  /** US combat rim of jeeps: two halves bolted together, a flat dish, five nuts and a driven hub. */
  jeep(k, r, w) {
    const h = w / 2, q = r * .64; tire(k, r, w, { tread: 'bar', rim: .62, n: 19 }); behind(k, q, h)
    lx(k, [[q, h * .62], [q * 1.02, h * .84], [q * .96, h * .88], [q * .88, h * .56], [q * .8, h * .34], [q * .74, h * .4], [q * .56, h * .42], [q * .5, h * .3], [q * .36, h * .34], [q * .3, h * .5], [q * .22, h * .56], [q * .2, h * .86], [q * .12, h * .92], [0, h * .92]], { m: 'main', hi: [1] })
    nuts(k, 8, q * .66, h * .38, r * .034, 'main', PI / 8); nuts(k, 5, q * .4, h * .3, r * .046, 'metal')
  },
  /** US combat wheel of half-tracks and armoured cars: a wide flat ring with its bolts, a deep dish with oval hand holes, a big hub. driven: the front hub stands out. */
  combat(k, r, w, { driven = true } = {}) {
    const h = w / 2, q = r * .62; tire(k, r, w, { tread: 'bar', rim: .6, n: 21 }); behind(k, q, h)
    lx(k, [[q, h * .6], [q * 1.02, h * .82], [q * .97, h * .88], [q * .92, h * .74], [q * .77, h * .7], [q * .72, h * .46], [q * .5, h * .2], [q * .44, h * .34], [q * .36, h * .38], [q * .32, h * .56], [0, h * .6]], { m: 'main', hi: [1] })
    nuts(k, 12, q * .845, h * .7, r * .026); holes(k, 5, q * .61, h * .36, q * .075, q * .14); nuts(k, 6, q * .4, h * .36, r * .036, 'metal', .3)
    if (driven) { lx(k, [[q * .27, h * .54], [q * .27, h * .84], [q * .22, h * .9], [q * .17, h * .92], [q * .15, h * 1.1], [0, h * 1.12]], { m: 'main', n: 14, hi: [1] }); nuts(k, 6, q * .215, h * .89, r * .02, 'metal') }
  },
  /** US 2 1/2-ton and Dodge lorries: a plain disc with a deep middle, round holes and six nuts. rear: the outer one of two, with the dish turned in. */
  truck(k, r, w, { rear = false } = {}) {
    const h = w / 2, q = r * .58; tire(k, r, w, { tread: 'bar', rim: .56, n: 22 }); behind(k, q, h); const d = rear ? -1 : 1
    lx(k, rear ? [[q, h * .6], [q * 1.03, h * .84], [q * .95, h * .86], [q * .86, h * .1], [q * .6, -h * .3], [q * .42, -h * .4], [q * .34, h * .3], [q * .26, h * .44], [0, h * .46]] : [[q, h * .6], [q * 1.03, h * .84], [q * .95, h * .86], [q * .86, h * .5], [q * .6, h * .74], [q * .44, h * .84], [q * .38, h * .7], [q * .26, h * .72], [q * .22, h * 1.02], [0, h * 1.06]], { m: 'main', hi: [1] })
    holes(k, 6, q * .72, rear ? -h * .08 : h * .64, q * .09, q * .12, PI / 6); nuts(k, 6, q * .47, rear ? -h * .36 : h * .83, r * .04, 'metal', d * .2)
  },
  /** Soviet ZiS and GAZ lorries: a disc with six long oval openings and a hub cap like a bell. */
  soviet(k, r, w) {
    const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .58, n: 22 }); behind(k, q, h)
    lx(k, [[q, h * .55], [q * 1.04, h * .8], [q * .95, h * .84], [q * .87, h * .44], [q * .56, h * .34], [q * .46, h * .52], [q * .3, h * .56], [q * .26, h * .92], [q * .18, h * 1.06], [0, h * 1.08]], { m: 'main', hi: [1] })
    holes(k, 6, q * .7, h * .42, q * .09, q * .17); nuts(k, 6, q * .39, h * .55, r * .034, 'metal', PI / 6)
  },
  /** British War Department split rim: two halves held by a ring of many nuts, five studs in a flat middle. */
  british(k, r, w) {
    const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .58, n: 24 }); behind(k, q, h)
    lx(k, [[q, h * .5], [q * 1.02, h * .74], [q * .95, h * .8], [q * .9, h * .4], [q * .84, h * .12], [q * .56, h * .06], [q * .5, h * .3], [q * .26, h * .34], [q * .22, h * .6], [0, h * .64]], { m: 'main', hi: [1] })
    nuts(k, 14, q * .7, h * .08, r * .03, 'metal'); nuts(k, 5, q * .39, h * .32, r * .042, 'metal')
  },
  /** A cast gun wheel with spokes that widen to the rim, on hard rubber: Pak 40, leFH 18, sIG 33. spokes: how many. */
  gunSpoked(k, r, w, { spokes = 8, tread = 'solid' } = {}) {
    const h = w / 2, q = r * .8; tire(k, r, w, { tread, rim: .78 })
    lx(k, [[q * .88, h * .5], [q * .9, h * .7], [q * 1.0, h * .8]].reverse(), { m: 'main', n: 28 }); lx(k, [[q * .99, -h * .6], [q * .88, -h * .4], [q * .88, h * .52], [q * .99, h * .62]].map(([a, b]) => [a, b]), { m: 'main', n: 28, hi: [2] })
    lx(k, [[q * .88, h * .5], [q * .88, -h * .4]], { m: 'main', n: 28 })
    k.one(() => ring(spokes, a => k.at(0, 0, 0, () => k.loft([{ y: q * .2, p: rect(h * 1.0, q * .13, h * .1) }, { y: q * .62, p: rect(h * .72, q * .16, h * .1) }, { y: q * .9, p: rect(h * .66, q * .3, h * .1) }], { m: 'main', top: false, low: false }), [a, 0, 0])))
    lx(k, [[0, -h * .8], [q * .2, -h * .8], [q * .26, -h * .5], [q * .27, h * .6], [q * .2, h * .74], [q * .16, h * .8], [q * .15, h * 1.3], [q * .1, h * 1.42], [0, h * 1.42]], { m: 'main', n: 16, hi: [3, 6] })
  },
  /** A pressed gun wheel: a full disc with a ring of slots, on hard rubber: Pak 38, early Pak 40, ZiS-2 with tread: 'block'. */
  gunDisc(k, r, w, { slots = 6, tread = 'solid' } = {}) {
    const h = w / 2, q = r * .8; tire(k, r, w, { tread, rim: .78 }); behind(k, q, h)
    lx(k, [[q, h * .7], [q * .97, h * .84], [q * .9, h * .6], [q * .8, h * .42], [q * .4, h * .6], [q * .3, h * .7], [q * .26, h * .7], [q * .2, h * 1.1], [q * .16, h * 1.3], [0, h * 1.3]], { m: 'main', hi: [1] }); holes(k, slots, q * .62, h * .52, q * .1, q * .16); nuts(k, 6, q * .33, h * .68, r * .025, 'metal')
  },
  /** A wooden wheel with an iron tyre: old field guns, carts and limbers. */
  wooden(k, r, w, { spokes = 12 } = {}) {
    const h = w / 2; lx(k, [[r * .97, -h], [r, -h * .9], [r, h * .9], [r * .97, h]], { m: 'metal', n: 30 }); lx(k, [[r * .97, h], [r * .86, h * .8], [r * .86, -h * .8], [r * .97, -h]], { m: 'trim', n: 30 })
    k.one(() => ring(spokes, a => k.at(0, 0, 0, () => k.loft([{ y: r * .12, p: rect(h * .9, r * .075) }, { y: r * .88, p: rect(h * .7, r * .055) }], { m: 'trim', top: false, low: false }), [a, 0, 0]))); lx(k, [[0, -h * 1.6], [r * .12, -h * 1.5], [r * .16, -h * .5], [r * .16, h * .5], [r * .1, h * 1.6], [0, h * 1.8]], { m: 'frame', n: 14 })
  },
}
/**
 * Wheels that turn and steer. at: [[x, z, r, w]...], x above 0 stands on both sides, and every wheel touches the ground: to lift one, give a node that is higher. look: one of wheelLooks, or (k, r, w). steer: from which z on they steer (default: the front ones).
 * Use it as roll(rig, [[.62, 1.1, .36, .15], [.62, -.93, .36, .15]], wheelLooks.jeep).
 */
export const roll = (rig, at, look, { steer, node } = {}) => wheels(rig, { at: at.map(a => a.map(v => v * M)), look, steer: steer === undefined ? undefined : steer * M, node })
/** A spare wheel: its middle at 0, its face along +Y (see put). */
export const spareWheel = (k, r, w, look = wheelLooks.jeep) => k.at(0, 0, 0, () => look(k, r, w, { front: false, driven: false }), [0, 0, PI / 2])

// ================================================================ half-tracks
/** One link of a German half-track: a steel frame with a rubber pad on the ground and tall teeth inside. w wide, p from pin to pin (in units, as gear() of armour.js wants it). */
export const padLink = (k, w, p) => {
  const b = (x, y, a, h, l, m) => k.at(x, y, 0, () => brick(k, a, h, l, { m, low: false }))
  k.at(0, 0, 0, () => brick(k, w, .07, p * .86, { m: 'frame' })); b(0, .065, w * .62, .09, p * .66, 'rubber'); for (const s of [1, -1]) k.at(s * w * .22, -.1, 0, () => k.loft([{ y: -.09, p: rect(.03, p * .2) }, { y: .07, p: rect(.06, p * .56) }], { m: 'metal', top: false }))
}
/** One piece of the American endless rubber band: a flat belt, two bars on the ground side and a steel guide inside. */
export const bandLink = (k, w, p) => {
  const b = (x, y, z, a, h, l, m) => k.at(x, y, z, () => brick(k, a, h, l, { m, low: false }))
  b(0, 0, 0, w, .06, p * 1.12, 'rubber'); for (const s of [1, -1]) b(s * w * .25, .055, s * p * .16, w * .52, .08, p * .42, 'rubber')
  b(0, -.08, 0, w * .12, .12, p * .5, 'metal')
}
const disc = {
  /** The outer road wheel of German half-tracks: a rubber tyre, a flat disc with eight round holes, a hub with bolts. */
  outer(k, r, { x = .1, w = .055, n = 8, hole = .15 } = {}) {
    lx(k, [[r, x - w], [r, x], [r * .97, x + .006], [r * .88, x + .006]], { m: 'rubber', n: 20 }); lx(k, [[r * .9, x + .004], [r * .86, x + .014], [r * .8, x], [r * .36, x], [r * .3, x + .03], [r * .18, x + .034], [r * .15, x + .06], [0, x + .06]], { m: 'main', hi: [0], n: 20 })
    holes(k, n, r * .6, x + .003, r * hole, r * hole); nuts(k, 6, r * .25, x + .032, r * .035, 'metal'); lx(k, [[0, x - w], [r, x - w]], { m: 'frame', n: 20 })
  },
  /** The one between them, seen in the gaps: a double wheel in the middle of the track, with ribs and larger openings and its hub sticking out. */
  inner(k, r, { x = .035, n = 6, hub = .1 } = {}) {
    lx(k, [[r, x - .07], [r, x], [r * .97, x + .005], [r * .86, x + .005]], { m: 'rubber', n: 18 }); lx(k, [[r * .88, x + .004], [r * .84, x + .012], [r * .78, x - .012], [r * .3, x - .004], [r * .26, x + .02], [r * .15, x + .024], [r * .14, x + hub * .8], [r * .1, x + hub], [0, x + hub]], { m: 'main', hi: [0], n: 18 })
    holes(k, n, r * .57, x - .006, r * .2, r * .16); lx(k, [[0, x - .07], [r, x - .07]], { m: 'frame', n: 18 })
  },
  /** The sprocket: a disc with twelve narrow slots, rubber cushions and rollers around it, a domed hub. */
  sprocket(k, r, { w = .24, n = 12 } = {}) {
    const x = w * .3; lx(k, [[r * .84, -x], [r * .95, -x], [r * .95, x], [r * .92, x + .012], [r * .84, x + .012]], { m: 'main', hi: [2] }); lx(k, [[r * .86, x + .008], [r * .8, x - .02], [r * .42, x - .01], [r * .38, x + .03], [r * .3, x + .05], [r * .22, x + .055], [r * .18, x + .09], [0, x + .1]], { m: 'main', hi: [3], n: 22 })
    k.one(() => ring(n, a => k.at(x - .012, 0, 0, () => k.at(0, r * .63, 0, () => brick(k, .02, r * .28, r * .06, { m: 'ink' })), [a, 0, 0]))); nuts(k, 8, r * .34, x + .036, r * .03, 'metal'); lx(k, [[0, -x], [r * .88, -x]], { m: 'frame', n: 16 })
    k.one(() => ring(n, a => k.at(0, 0, 0, () => k.at(0, r * .97, 0, () => { brick(k, w * .9, r * .13, r * .15, { m: 'metal', low: false }) }), [a, 0, 0]), PI / n))
  },
}
/** The skeleton wheels of the American half-track: two rims joined by bars, with spokes; the front one is the sprocket. */
const cage = (k, r, { w = .22, spokes = 12, hub = .3 } = {}) => {
  for (const s of [1, -1]) lx(k, [[r * .84, s * w * .5 - .012], [r, s * w * .5 - .012], [r, s * w * .5 + .012], [r * .84, s * w * .5 + .012], [r * .84, s * w * .5 - .012]], { m: 'main', n: 18, hi: s > 0 ? [2] : [] })
  k.one(() => ring(spokes, a => k.at(0, 0, 0, () => { k.at(0, r * .94, 0, () => brick(k, w, r * .07, r * .13, { m: 'metal' })); k.at(w * .4, r * .62, 0, () => brick(k, .025, r * .5, r * .09, { m: 'main' })) }, [a, 0, 0])))
  lx(k, [[0, -w * .5], [r * .8, -w * .46]], { m: 'frame', n: 12 }); lx(k, [[r * .46, w * .3], [r * .46, w * .44], [r * .4, w * .5], [r * hub, w * .5], [r * hub * .9, w * .72], [r * .1, w * .76], [0, w * .76]], { m: 'main', n: 14, hi: [1, 3] }); nuts(k, 6, r * .37, w * .49, r * .035, 'metal')
}
/**
 * The American running gear of the M2, M3, M5 and M9: a rubber band around a sprocket in front, an idler with its spring behind, one sprung bogie with four pairs of small wheels between them, and one return roller. The same on all of them.
 * z: the middle of the bogie. half: from the middle of the vehicle to the middle of a track. Front wheels: roll(rig, ..., wheelLooks.combat).
 */
export function americanGear(rig, { z = -1.4, half = .81, w = .3, sprocket = 1.05, idler = -1.02 } = {}) {
  const Z = v => (z + v) * M, L = f => (k, q) => real(k, () => f(k, q / M)), road = [-.6, -.225, .225, .6]
  return gear(rig, {
    half: half * M, w: w * M, pitch: .105 * M, in: .035 * M, link: bandLink, sag: .006,
    road: [{ at: road.map(Z), y: .2 * M, r: .155 * M, look: L((k, r) => { for (const x of [.045, -.115]) lx(k, [[r * .7, x], [r, x], [r, x + .07], [r * .7, x + .07]], { m: 'rubber', n: 16 }); lx(k, [[r * .74, .112], [r * .7, .06], [r * .3, .07], [r * .26, .13], [0, .135]], { m: 'main', n: 14, hi: [2] }); lx(k, [[0, -.115], [r * .8, -.115]], { m: 'frame', n: 12 }) }) }],
    sprocket: { at: [Z(sprocket), .6 * M], r: .3 * M, look: L((k, r) => cage(k, r)) }, idler: { at: [Z(idler), .6 * M], r: .265 * M, look: L((k, r) => cage(k, r, { spokes: 10, hub: .26 })) },
    rollers: { at: [[Z(0), .8 * M]], r: .085 * M, look: L((k, r) => { lx(k, [[0, -.08], [r, -.08], [r, .085], [r * .8, .095], [r * .74, .06], [r * .3, .06], [r * .3, .1], [0, .1]], { m: 'main', n: 16, hi: [2] }) }) },
    still: k => real(k, () => {
      // the bogie: a cast bracket that hangs from the frame, volute springs in it, and two arms that carry the wheels like a pair of scales
      const c = (x, y, a, b, h, m = 'main') => k.at(x, y, z, () => box(k, a, h, b, { m, b: .02 }))
      k.at(.06, 0, z, () => k.loft([{ y: .3, p: rect(.16, .2, .03) }, { y: .36, p: rect(.2, .28, .03) }, { y: .62, p: rect(.2, .28, .03) }, { y: .68, p: rect(.16, .22, .03) }], { m: 'main' })); c(-.06, .72, .3, .2, .1); beam(k, [.128, .67, z], [.128, .8, z], .016, .05, { up: [1, 0, 0], b: .003 }); k.at(.12, .8, z, () => lx(k, [[.032, 0], [.032, .022], [.018, .026], [.016, .036], [0, .036]], { n: 10, m: 'metal' })); c(-.22, .8, .1, .5, .3, 'frame')
      for (const s of [1, -1]) for (const x of [.15, -.15]) { beam(k, [x, .3, z + s * .06], [x, .2, z + s * .41], .035, .1); beam(k, [x, .22, z + s * .2], [x, .2, z + s * .64], .035, .06) }
      k.one(() => { for (const s of [1, -1]) { k.at(.15, .3, z + s * .06, () => k.rod(.045, .05, { axis: 'x', m: 'metal', n: 8 })); k.at(.15, .2, z + s * .41, () => k.rod(.035, .05, { axis: 'x', m: 'metal', n: 8 })) } })
      // the spring of the idler, along the frame
      k.at(-.02, .68, z - .72, () => { k.lathe([[.03, 0], [.03, .42]], { axis: 'z', m: 'metal', n: 6 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, .02 + i * .06, () => k.lathe([[.045, 0], [.07, .015], [.045, .03]], { axis: 'z', m: 'frame', n: 8 })) }); k.at(0, .06, .44, () => box(k, .1, .26, .05, { m: 'main', b: .012 })) })
    }),
  })
}

// ================================================================ under the car
/** A leaf spring along Z around its middle, l long: bent up at the ends (arch below 0: down), n leaves, with its clamps. */
export function leafSpring(k, l = .95, { arch = .07, n = 3, w = .05, m = 'frame' } = {}) {
  for (let i = 0; i < n; i++) { const q = 1 - i * .2; bent(k, Array.from({ length: 5 }, (_, j) => { const t = (j / 4 - .5) * -l * q; return [t, -i * .014 + arch * (t / l * 2) ** 2] }), -w / 2, w / 2, .012, { m }) }
  k.one(() => { for (const s of [1, -1]) k.at(-w * .7, arch, s * l / 2, () => k.rod(.025, w * 1.4, { axis: 'x', m: 'metal', n: 8 })) }); for (const s of [1, -1]) k.at(0, -.02, s * .06, () => box(k, w * 1.5, .1, .02, { m: 'metal', b: .005 }))
}
/** An axle across the car, half: to the wheel. live: driven, with the ball of the differential at x = off. */
export function axle(k, half, { live = true, off = 0, r = .04, m = 'frame' } = {}) {
  k.at(-half, 0, 0, () => k.rod(r, half * 2, { axis: 'x', m, n: 8 })); if (live) k.at(off, 0, 0, () => { k.lathe([[0, -.13], [r * 2, -.12], [r * 3.4, -.05], [r * 3.6, 0], [r * 3.4, .05], [r * 2, .12], [0, .13]], { axis: 'z', m, n: 14 }); k.lathe([[0, .12], [r * 1.2, .12], [r * 1.2, .24], [0, .24]], { axis: 'z', m, n: 8 }) }); for (const s of [1, -1]) k.at(s * (half - .03), 0, 0, () => k.lathe([[0, -.05], [r * 2.2, -.05], [r * 2.2, .05], [0, .05]], { axis: 'x', m, n: 12 }))
}
/** Two frame rails along Z from z0 to z1, half apart, with cross members at the places listed. */
export function chassis(k, z0, z1, half = .36, y = .5, { h = .11, cross: c = [], m = 'frame' } = {}) { for (const s of [1, -1]) k.at(s * half, y, (z0 + z1) / 2, () => box(k, .05, h, Math.abs(z1 - z0), { m, b: .008 })); for (const z of c) k.at(0, y, z, () => box(k, half * 2, h * .7, .06, { m, b: .008 })) }

// ================================================================ in front
/** A headlamp that looks to +Z, its middle at 0: a bowl, a bright rim and glass. mask: a cover with a slit (blackout). foot: the length of the post below it. */
export function headlamp(k, r = .1, { mask = false, foot = 0, m = 'main', rim = 'metal' } = {}) {
  k.lathe([[0, -r * 1.0], [r * .45, -r * .88], [r * .82, -r * .45], [r * .98, 0], [r * 1.02, r * .14]], { axis: 'z', m, n: 18, soft: true }); k.lathe([[r * 1.02, r * .1], [r * 1.08, r * .16], [r * 1.08, r * .28], [r * .9, r * .34]], { axis: 'z', m: mask ? m : rim, n: 18, hi: [1] })
  k.lathe([[r * .9, r * .28], [r * .5, r * .4], [0, r * .44]], { axis: 'z', m: mask ? 'frame' : 'glass', n: 18, soft: true }); if (mask) k.at(0, 0, r * .42, () => brick(k, r * 1.1, r * .3, r * .1, { m: 'glass' })); if (foot) { k.at(0, -r - foot / 2, 0, () => box(k, r * .34, foot + r * .3, r * .5, { m, b: .006 })); k.at(0, -r - foot, 0, () => box(k, r * 1.1, .02, r * 1.0, { m, b: .005 })) }
}
/** The small American blackout lamp: a can with a cat's eye. */
export const blackout = (k, r = .035, m = 'main') => { k.lathe([[0, -r * 1.6], [r, -r * 1.4], [r, r * .6], [r * .8, r * .8]], { axis: 'z', m, n: 12, hi: [2] }); k.lathe([[r * .8, r * .7], [0, r * .7]], { axis: 'z', m: 'frame', n: 12 }); k.at(0, r * .1, r * .72, () => brick(k, r * 1.1, r * .4, r * .1, { m: 'glass' })) }
/** The width rod of German vehicles: a thin rod with a white ball, l high. */
export const widthRod = (k, l = .4) => { k.at(0, 0, 0, () => k.lathe([[.012, 0], [.009, l], [0, l]], { n: 5, m: 'metal' })); k.at(0, l, 0, () => k.lathe([[0, -.028], [.024, -.016], [.028, 0], [.024, .016], [0, .028]], { n: 8, m: 'accent', soft: true })) }
/**
 * A radiator front that looks to +Z, its foot in the middle at y = 0: a dark core behind slats. w wide, h high, top: the width at the top. lean: how far the top leans back (m).
 * slats: how many, way: 'across' (armoured shutters) or 'up' (pressed grille). open: how far shutters stand open (radians).
 */
export function radiator(k, w, h, { top = w, lean = 0, slats = 6, way = 'across', open = .5, rim = .035, m = 'main' } = {}) {
  const a = Math.atan(lean / h), H = Math.hypot(h, lean), at = t => lerp(w, top, t)
  k.at(0, 0, 0, () => {
    k.at(0, 0, -.05, () => k.loft([{ y: 0, p: rect(w - .02, .04) }, { y: H, p: rect(top - .02, .04) }], { m: 'ink' }))
    for (const s of [1, -1]) beam(k, [s * (w / 2 - rim / 2), 0, 0], [s * (top / 2 - rim / 2), H, 0], rim, .09, { m, up: [0, 0, 1] }); k.at(0, H - rim / 2, 0, () => box(k, top, rim, .09, { m, b: .008 })); k.at(0, rim / 2, 0, () => box(k, w, rim, .09, { m, b: .008 }))
    for (let i = 0; i < slats; i++) if (way === 'across') { const t = (i + .5) / slats, l = (H - rim * 2) / slats; k.at(0, rim + (H - rim * 2) * t, .02, () => box(k, at(t) - rim * 2, l * 1.02, .018, { m, b: .006 }), [-open, 0, 0]) } else { const x = lerp(-1, 1, (i + .5) / slats); beam(k, [x * (w / 2 - rim), rim, .02], [x * (top / 2 - rim), H - rim, .02], (w - rim * 2) / slats * .5, .03, { m, up: [0, 0, 1] }) }
  }, [-a, 0, 0])
}
/** The unditching roller of American half-tracks: a drum across, w wide, on two arms with coil springs. It hangs in front of a bumper whose face is at z = 0. */
export function ditchRoller(k, w = 1.1, { r = .155, z = .32, y = -.02 } = {}) {
  k.at(-w / 2, y, z, () => { k.lathe([[0, 0], [r * .9, 0], [r, .02], [r, w - .02], [r * .9, w], [0, w]], { axis: 'x', m: 'main', n: 22, hi: [1, 3] }); k.one(() => { for (const x of [0, w]) k.at(x, 0, 0, () => k.lathe([[0, -.03], [r * .3, -.03], [r * .3, .03], [0, .03]], { axis: 'x', m: 'metal', n: 8 })) }) })
  for (const s of [1, -1]) { const x = s * (w / 2 + .035); beam(k, [x, y + .02, -.02], [x, y, z], .03, .09); k.at(x, 0, 0, () => { const a = [0, .1, .02], b = [0, y - .02, z - .1], d = sub(b, a), l = Math.hypot(...d); k.at(...a, () => { k.lathe([[.018, 0], [.018, l]], { axis: 'z', m: 'metal', n: 6 }); k.one(() => { for (let i = 0; i < 6; i++) k.at(0, 0, l * (.14 + i * .13), () => k.lathe([[.03, 0], [.045, .012], [.03, .024]], { axis: 'z', m: 'frame', n: 8 })) }) }, [Math.atan2(-d[1], d[2]), 0, 0]) }) }
}
/** A winch between two frame rails: a drum with its rope across, w wide, gears at one end. */
export function winch(k, w = .62, r = .09) { k.at(-w / 2, 0, 0, () => { k.lathe([[0, 0], [r * 1.7, 0], [r * 1.7, .025], [r, .03], [r, w - .03], [r * 1.7, w - .025], [r * 1.7, w], [0, w]], { axis: 'x', m: 'main', n: 18, hi: [2] }); k.one(() => { for (let i = 0; i < 9; i++) k.at(.05 + i * (w - .1) / 8.5, 0, 0, () => k.lathe([[r, -.018], [r * 1.24, 0], [r, .018]], { axis: 'x', m: 'metal', n: 14 })) }); k.at(w + .09, 0, 0, () => k.lathe([[0, -.09], [r * 1.5, -.08], [r * 1.7, 0], [r * 1.4, .1], [0, .12]], { axis: 'x', m: 'main', n: 14 })) }) }
/** A towing hook that looks to +Z, open above. */
export const towHook = (k, s = 1, m = 'main') => k.at(0, 0, 0, () => { k.at(0, 0, 0, () => box(k, .07, .06, .06, { m, b: .01 })); pipe(k, [[0, 0, .02], [0, -.01, .09], [0, .04, .13], [0, .1, .11], [0, .11, .06]], .02, m) }, [0, 0, 0], s)

// ================================================================ inside and on top
const soft = (w, l, r) => { const o = []; for (const [sx, sz, a] of [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]]) for (let i = 0; i <= 2; i++) { const t = (a + i / 2) * PI / 2; o.push([sx * (w / 2 - r) + Math.sin(t) * r, sz * (l / 2 - r) + Math.cos(t) * r]) } return o }
/** A bucket seat: its front edge looks to +Z, its foot at y = 0. back: how high its back is; w wide. legs: the bent tube below it. */
export function seat(k, { w = .44, l = .42, h = .3, back = .42, m = 'frame', tube = 'main', lean = .16 } = {}) {
  k.at(0, h - .05, .02, () => k.loft([{ y: 0, p: rect(w * .96, l * .96, .05) }, { y: .02, p: rect(w, l, .06) }, { y: .08, p: rect(w, l, .06) }, { y: .11, p: rect(w * .88, l * .86, .08), hi: true }], { m }))
  k.at(0, h + .1, -l * .46, () => k.at(0, 0, 0, () => put(k, [0, back / 2, 0], [0, 0, 1], () => k.loft([{ y: -.03, p: soft(w * .96, back * .98, .07) }, { y: .03, p: soft(w, back, .08) }, { y: .055, p: soft(w * .86, back * .86, .07), hi: true }], { m })), [-lean, 0, 0]))
  for (const s of [1, -1]) pipe(k, [[s * w * .44, .0, l * .4], [s * w * .44, h - .06, l * .42], [s * w * .44, h - .06, -l * .4], [s * w * .46, h + .1, -l * .52], [s * w * .46, h + back * .7, -l * .52 - back * .7 * lean]], .014, tube, 5); for (const s of [1, -1]) pipe(k, [[s * w * .44, h - .06, -l * .38], [s * w * .44, 0, -l * .42]], .014, tube, 5)
}
/** A bench along Z, l long, that looks to -X (for the left side; mirror it for the right): cushions of their own on a box or on legs, and back rests on the wall. n: how many places. d: how deep. back: 0 for none. chest: false stands it on legs. */
export function bench(k, l, { n = 4, d = .36, h = .36, back = .3, chest = true, m = 'frame', gap = .09, wall = .06, foot = 'main' } = {}) {
  if (chest) k.at(0, h / 2 - .02, 0, () => box(k, d * .84, h - .05, l, { m: foot, b: .01 })); else k.one(() => { for (let i = 0; i <= n; i++) k.at(-d * .4, h / 2, (i / n - .5) * l * .96, () => brick(k, .03, h, .03, { m: foot })) })
  const q = l / n; for (let i = 0; i < n; i++) k.at(0, h, (i - (n - 1) / 2) * q, () => { k.at(0, .02, 0, () => k.loft([{ y: -.03, p: rect(d, q * .95, .04) }, { y: .03, p: rect(d, q * .95, .04) }, { y: .055, p: rect(d * .84, q * .8, .05), hi: true }], { m, low: false })); if (back) k.at(d / 2 + wall / 2, gap + back / 2, 0, () => box(k, wall, back, q * .95, { m, b: .02 }), [0, 0, -.12]) })
}
/** A steering wheel in front of a driver: its middle at 0, tilted towards -Z, with its column going down. r: how large. */
export function steeringWheel(k, r = .21, { tilt = .62, column = .5, m = 'frame', spokes = 3 } = {}) { k.at(0, 0, 0, () => { k.lathe([[r - .016, 0], [r, -.016], [r + .016, 0], [r, .016], [r - .016, 0]], { m, n: 24 }); k.one(() => ring(spokes, a => k.at(0, -.01, 0, () => k.at(0, 0, r / 2, () => brick(k, .025, .012, r, { m })), [0, a, 0]))); k.lathe([[0, -column], [.022, -column], [.022, -.02], [.04, 0], [.03, .025], [0, .03]], { m, n: 10 }) }, [-tilt, 0, 0]) }
/** An instrument board that looks to -Z, w wide and h high: round dials in a row. */
export function dashboard(k, w, h = .16, { dials = 4, at = 0, m = 'main' } = {}) { box(k, w, h, .03, { m, b: .008 }); k.one(() => { for (let i = 0; i < dials; i++) k.at(at + (i - (dials - 1) / 2) * h * .72, .01, -.016, () => { k.lathe([[h * .3, 0], [h * .3, -.01], [0, -.01]].reverse(), { axis: 'z', m: 'metal', n: 12 }); k.lathe([[0, -.014], [h * .24, -.014]], { axis: 'z', m: 'ink', n: 12 }) }) }) }
/**
 * A windscreen that folds: its foot at y = 0, looking to +Z. w wide, h high, panes: how many. top: a different width at the top. solid: how much of its lower part is sheet metal. fold: turned forward around its foot (PI / 2: flat on the hood). glass: panes you can see through.
 */
export function windscreen(k, w, h, { panes = 2, solid = 0, bar = .035, th = .03, fold = -.2, m = 'main', glass = true } = {}) {
  k.at(0, 0, 0, () => {
    for (const s of [1, -1]) k.at(s * (w - bar) / 2, h / 2, 0, () => box(k, bar, h, th, { m, b: .008 })); k.at(0, h - bar / 2, 0, () => box(k, w, bar, th, { m, b: .008 })); k.at(0, solid ? solid / 2 : bar / 2, 0, () => box(k, w - bar, solid || bar, th * .8, { m, b: .006 }))
    const y0 = solid || bar, q = (w - bar * 2) / panes; for (let i = 1; i < panes; i++) k.at((i - panes / 2) * q, (h + y0) / 2 - bar / 2, 0, () => box(k, bar * .8, h - y0, th * .9, { m, b: .006 }))
    if (glass) k.clear(() => { for (let i = 0; i < panes; i++) k.at((i - (panes - 1) / 2) * q, (h - bar + y0) / 2, 0, () => brick(k, q - bar * .5, h - bar - y0, .008, { m: 'glass' })) }, { cells: 0, full: .28 })
  }, [fold, 0, 0])
}
/** A canvas roof over bows. line: [z, y] of its ridge from front to back, w wide; side: how far it hangs down at the sides, back: how far behind. bows: at which points of the line a bow bends the cloth up. sag: how much it hangs between them. front: true closes it in front with a wall of cloth. */
export function canvasTop(k, line, w, { side = .12, back = 0, m = 'trim', sag = .035, round = .1, inside = 'frame', front = false } = {}) {
  const P = []; line.forEach((p, i) => { P.push([...p, 0]); const q = line[i + 1]; if (q) for (const t of [.25, .5, .75]) P.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t) - sag * Math.sin(t * PI), Math.sin(t * PI)]) }); if (back) P.push([line[line.length - 1][0] - .05, line[line.length - 1][1] - back, 0])
  const cut = d => [[w / 2 + d, -side], [w / 2 + d, -round], [w / 2 - round * .5, -round * .22], [w / 4, 0], [0, .012], [-w / 4, 0], [-w / 2 + round * .5, -round * .22], [-w / 2 - d, -round], [-w / 2 - d, -side]]
  const R = P.map(([z, y, s]) => cut(-s * .018).map(([x, dy], j) => [x, y + dy + (j % 8 ? 0 : sag * s), z])), nrm = (i, j) => { const a = R[Math.max(0, i - 1)][j], b = R[Math.min(R.length - 1, i + 1)][j], c = R[i][Math.max(0, j - 1)], d = R[i][Math.min(8, j + 1)], n = unit(cross(sub(d, c), sub(b, a))); return n[1] < -.05 || (Math.abs(n[1]) < .05 && n[0] * R[i][j][0] < 0) ? n.map(x => -x) : n }
  k.one(() => { begin(k, m); for (const [s, c] of [[1, m], [-1, inside]]) { slot(k, c); for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 8; j++) { const N = [nrm(i, j), nrm(i, j + 1), nrm(i + 1, j + 1), nrm(i + 1, j)].map(n => n.map(x => x * s)), o = N[1].map(x => x * -.008 * (s < 0 ? -1 : 0)); face(k, ...[R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]].map(p => add(p, o)), N[1], { N }) } } })
  if (front) panel(k, R[0].map(p => add(p, [0, 0, -.02])), { out: [0, 0, 1], m, inner: inside, th: .008 })
}
/** The bare hoops of a canvas roof: at each [z, y] a bow of tube w wide that stands on the walls at y0. */
export const hoops = (k, at, w, y0, { r = .014, m = 'main' } = {}) => { for (const [z, y] of at) pipe(k, [[w / 2, y0, z], [w / 2, y - .14, z], [w / 2 - .05, y - .04, z], [w / 2 - .16, y, z], [0, y + .015, z], [.16 - w / 2, y, z], [.05 - w / 2, y - .04, z], [-w / 2, y - .14, z], [-w / 2, y0, z]], r, m, 5) }
/** A canvas roof that lies folded: a soft roll across the car, w wide, with straps. */
export function foldedTop(k, w, { r = .08, m = 'trim' } = {}) { for (const [y, z, q] of [[r * .9, 0, r], [r * 1.1, -r * 1.3, r * .8]]) k.at(-w / 2, y, z, () => k.lathe([[0, 0], [q * .7, .0], [q, .03], [q * .92, w * .25], [q * 1.04, w * .5], [q * .92, w * .75], [q, w - .03], [q * .7, w], [0, w]], { axis: 'x', m, n: 10, soft: true })); k.one(() => { for (const x of [-.3, .3]) for (const [y, z, q] of [[r * .9, 0, r], [r * 1.1, -r * 1.3, r * .8]]) k.at(x * w - .02, y, z, () => k.lathe([[q * .9, 0], [q * 1.09, 0], [q * 1.09, .04], [q * .9, .04]], { axis: 'x', m: 'frame', n: 10 })) }) }
/** The wooden bed of a lorry: a floor of planks at y = 0, l long and w wide around 0, with boards h high on all sides (gate: the tail board hangs down). posts: how many on a side. */
export function woodenBed(k, w, l, h = .45, { boards = 3, planks = 7, posts = 4, gate = false, m = 'trim', steel = 'main' } = {}) {
  k.at(0, -.05, 0, () => box(k, w, .05, l, { m: 'frame', b: .01 })); k.one(() => { for (let i = 0; i < planks; i++) k.at((i - (planks - 1) / 2) * w / planks, -.01, 0, () => brick(k, w / planks * .92, .04, l * .99, { m })) })
  const wall = (len, fn) => fn(() => { for (let i = 0; i < boards; i++) k.at(0, (i + .5) * h / boards, 0, () => box(k, .03, h / boards * .92, len, { m, b: .008 })) })
  for (const s of [1, -1]) { k.at(s * w / 2, 0, 0, () => { wall(l, f => f()); k.one(() => { for (let i = 0; i < posts; i++) k.at(s * .025, h / 2 - .06, (i / (posts - 1) - .5) * l * .94, () => brick(k, .035, h + .14, .06, { m: steel })) }) }) }
  for (const s of [1, -1]) k.at(0, s < 0 && gate ? -.03 : 0, s * l / 2, () => wall(w, f => f()), [s < 0 && gate ? PI : 0, PI / 2, 0])
}
/** A wireless set that looks to -Z, its foot at y = 0: a box with dials and knobs. w wide. army: 'german' or 'us' only changes the face. */
export function radio(k, w = .4, h = .24, { l = .22, army = 'german', m = army === 'us' ? 'main' : 'panel' } = {}) { k.at(0, h / 2, 0, () => { box(k, w, h, l, { m, b: .012 }); k.at(0, 0, -l / 2, () => { k.one(() => { for (const x of army === 'us' ? [-.3, .3] : [-.26]) k.at(x * w, h * .16, 0, () => k.lathe([[h * .22, -.012], [0, -.012]].reverse(), { axis: 'z', m: 'ink', n: 12 })) }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i / 3 - .5) * w * .7, -h * .26, -.012, () => brick(k, .03, .03, .03, { m: 'metal' })) }); k.at(w * .16, h * .16, -.006, () => brick(k, w * .3, h * .26, .012, { m: 'metal' })) }) }) }
/** Rifles that stand or lie in a rack, side by side along X: n of them, muzzles up. For the inside of a carrier. */
export function rifleRack(k, n = 3, { gap = .09, m = 'trim' } = {}) { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * gap, 0, 0, () => { k.at(0, .3, 0, () => k.loft([{ y: -.28, p: rect(.045, .12, .01) }, { y: -.05, p: rect(.04, .07, .01) }, { y: .08, p: rect(.04, .06, .01) }, { y: .5, p: rect(.035, .045, .01) }], { m })); k.at(0, .76, .005, () => k.lathe([[.013, 0], [.013, .3], [0, .3]], { m: 'frame', n: 6 })); k.at(0, .36, -.04, () => brick(k, .03, .16, .04, { m: 'frame' })) }) }
/** A canvas bag, a pack or a rolled blanket pile for the outside: w x h x l around its middle, foot at y = 0. */
export const pack = (k, w = .3, h = .28, l = .16, m = 'trim') => { k.loft([{ y: 0, p: rect(w * .86, l * .86, .03) }, { y: h * .2, p: rect(w, l, .05) }, { y: h * .7, p: rect(w * .98, l, .05) }, { y: h, p: rect(w * .8, l * .7, .05) }], { m }); k.at(0, h * .78, .01, () => box(k, w * 1.02, h * .42, l * 1.04, { m, b: .03 })); k.one(() => { for (const s of [1, -1]) k.at(s * w * .24, h * .5, l * .53, () => brick(k, .03, h * .6, .02, { m: 'frame' })) }) }

// ================================================================ machine guns: along +Z, held at 0 (the pin of the mount), true size but a little thicker. They end at the muzzle they return.
const turned = (k, prof, m = 'frame', n = 9) => k.lathe(prof, { axis: 'z', m, n })
const block = (k, x, y, z, w, h, l, m = 'frame', b = .008) => k.at(x, y, z, () => box(k, w, h, l, { m, b }))
/** A belt of rounds that hangs through points. */
const belt = (k, pts) => k.one(() => { for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < 4; j++) k.at(...pts[i].map((v, q) => lerp(v, pts[i + 1][q], j / 4)), () => brick(k, .016, .02, .075, { m: 'metal' })) })
const stockOf = k => k.at(0, 0, 0, () => k.loft([{ y: -.55, p: rect(.045, .15, .012).map(([x, z]) => [x, z + .035]) }, { y: -.52, p: rect(.05, .16, .015).map(([x, z]) => [x, z + .035]) }, { y: -.36, p: rect(.05, .085, .015).map(([x, z]) => [x, z + .01]) }, { y: -.26, p: rect(.05, .08, .015) }], { m: 'frame' }), [PI / 2, 0, 0])
const grip = (k, z, m = 'frame') => k.at(0, -.1, z, () => box(k, .035, .13, .05, { m, b: .01 }), [.35, 0, 0])
/** MG 42: a square jacket with long slots, a cone at the muzzle. drum: the 50-round drum at its left. bipod: folded below. Returns the muzzle. */
export function mg42(k, { drum = true, bipod = true } = {}) {
  stockOf(k); block(k, 0, 0, -.06, .062, .085, .42); block(k, 0, .05, -.02, .055, .03, .26); grip(k, -.2); block(k, 0, -.055, -.13, .012, .035, .1)
  k.at(0, 0, .15, () => k.loft([{ y: 0, p: rect(.062, .075, .016) }, { y: .5, p: rect(.056, .066, .016) }, { y: .53, p: rect(.044, .05, .014) }], { m: 'frame' }), [PI / 2, 0, 0]); k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 5; i++) k.at(s * .0315, .006, .22 + i * .085, () => brick(k, .004, .024, .058, { m: 'ink' })) })
  turned(k, [[.024, .67], [.024, .7], [.036, .76], [.036, .78], [.014, .78]]); block(k, 0, .075, .18, .012, .035, .03)
  if (drum) k.at(.05, -.01, 0, () => k.lathe([[0, 0], [.075, 0], [.08, .01], [.08, .07], [.07, .08], [0, .08]], { axis: 'x', m: 'frame', n: 14, hi: [2] })); if (bipod) for (const s of [1, -1]) beam(k, [s * .02, -.05, .62], [s * .032, -.07, .28], .014, .02, { m: 'metal' }); return [0, 0, .79]
}
/** The MG 34 of armour.js in metres, with its drum and its folded bipod. Returns the muzzle. */
export const mg34 = (k, { drum = true, bipod = true } = {}) => gun34(k, { drum, bipod })
/** Browning .30, M1919A4: a square receiver, a jacket with holes, a pistol grip behind. ammo: its box of rounds at the left. */
export function browning30(k, { ammo = true } = {}) {
  block(k, 0, 0, -.06, .06, .13, .34); block(k, 0, .07, -.02, .055, .02, .2); k.at(0, -.03, -.27, () => box(k, .03, .1, .05, { m: 'frame', b: .01 }), [.25, 0, 0]); block(k, 0, .0, -.24, .03, .05, .04); turned(k, [[0, .11], [.034, .11], [.034, .55], [.026, .57], [.018, .58], [.018, .66], [.012, .66]], 'frame', 12)
  k.one(() => { for (let i = 0; i < 6; i++) for (const a of [0, 1.57, 3.14, -1.57]) k.at(0, 0, .16 + i * .07, () => k.at(0, .0345, 0, () => brick(k, .02, .003, .034, { m: 'ink' })), [0, 0, a + (i % 2) * .78]) }); block(k, 0, .055, .51, .01, .04, .02)
  if (ammo) { block(k, .13, -.07, -.03, .1, .18, .26, 'main', .01); belt(k, [[.1, .03, -.02], [.03, .035, -.02]]) } return [0, 0, .67]
}
/** Browning .50, M2 heavy barrel: a long receiver with two spade grips, a short jacket, a long bare barrel. ammo: its box of rounds at the left. */
export function browning50(k, { ammo = true } = {}) {
  block(k, 0, 0, -.22, .085, .15, .62); block(k, 0, .082, -.12, .08, .024, .34); block(k, 0, -.085, -.2, .06, .025, .3, 'metal'); for (const s of [1, -1]) { k.at(s * .055, .0, -.6, () => k.rod(.02, .11, { axis: 'y', m: 'frame', n: 8 }), [.0, 0, 0]); block(k, s * .035, .055, -.565, .03, .025, .09); block(k, s * .035, -.055, -.565, .03, .025, .09) } block(k, -.05, .02, -.1, .03, .03, .16, 'metal')
  turned(k, [[0, .08], [.044, .08], [.044, .3], [.03, .32], [.027, .34], [.022, 1.08], [.027, 1.09], [.027, 1.13], [.012, 1.13]], 'frame', 12); k.one(() => { for (let i = 0; i < 3; i++) for (const a of [0, 1.57, 3.14, -1.57]) k.at(0, 0, .12 + i * .06, () => k.at(0, .0445, 0, () => brick(k, .026, .003, .034, { m: 'ink' })), [0, 0, a + (i % 2) * .78]) }); block(k, 0, .1, -.42, .05, .03, .03)
  if (ammo) { block(k, .15, -.05, -.1, .13, .2, .3, 'main', .012); k.at(.15, .055, -.1, () => brick(k, .14, .014, .31, { m: 'main' })); belt(k, [[.13, .06, -.06], [.05, .045, -.06]]) } return [0, 0, 1.14]
}
/** A post for a gun that stands on y = 0, h high, with a cradle on top: hang the gun at [0, h + .06, 0]. legs: three braces at its foot. */
export function pedestal(k, h = .8, { r = .04, legs = true, m = 'main' } = {}) { k.lathe([[r * 2.2, 0], [r * 2.2, .02], [r * 1.1, .05], [r, h * .5], [r * .9, h - .06], [r * 1.4, h - .05], [r * 1.4, h], [0, h]], { m, n: 12, hi: [5] }); if (legs) ring(3, a => k.at(0, 0, 0, () => beam(k, [0, h * .42, r * .7], [0, .02, h * .34], .03, .035, { m }), [0, a, 0])); k.at(0, h + .02, 0, () => { for (const s of [1, -1]) k.at(s * .05, .02, 0, () => box(k, .015, .1, .12, { m: 'frame', b: .004 })) }) }
/** The gun shield of German half-tracks, around a gun held at 0: two bent halves with a slit between them. w wide, h high; it stands from y0. */
export function gunShield251(k, { w = .84, h = .36, y0 = -.12, z = .2, lean = .2, m = 'main' } = {}) { for (const s of [1, -1]) { const a = s * .05, b = s * w * .3, c = s * w * .5, p = (x, y, dz) => [x, y0 + y, z - y * lean - dz]; panel(k, [p(a, 0, 0), p(b, 0, .03), p(b * .94, h, .03), p(a, h, 0)], { m, th: .014, from: [0, 0, -2], hi: [2] }); panel(k, [p(b, 0, .03), p(c, .0, .14), p(c * .86, h * .94, .12), p(b * .94, h, .03)], { m, th: .014, from: [0, 0, -2], hi: [2] }) } }

// ================================================================ towed guns
/** A turned tube along +Z from its profile [[radius, along]...], painted in clean rings: bands = [[from, to, slot]...]. Camouflage is left off it, for patches make ragged edges on thin tubes. */
export function ringed(k, p, bands = [], { m = 'main', n = 16 } = {}) {
  const z0 = p[0][1], z1 = Math.max(...p.map(q => q[1])), cuts = [z0, ...bands.flatMap(b => [b[0], b[1]]), z1].filter(z => z >= z0 && z <= z1).sort((a, b) => a - b), at = z => { for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][1] > p[i][1] && z >= p[i][1] && z <= p[i + 1][1]) return [lerp(p[i][0], p[i + 1][0], (z - p[i][1]) / (p[i + 1][1] - p[i][1])), z]; return p[p.length - 1] }
  plain(k, () => k.one(() => { for (let i = 0; i + 1 < cuts.length; i++) { const [a, b] = [cuts[i], cuts[i + 1]]; if (b - a < 1e-4) continue; const c = (a + b) / 2, own = p.filter(q => q[1] > a + 1e-5 && q[1] < b - 1e-5); k.lathe([...(i ? [at(a)] : p.filter(q => q[1] <= a + 1e-5)), ...own, ...(b < z1 - 1e-5 ? [at(b)] : p.filter((q, j) => q[1] >= b - 1e-5 && j > 0))], { axis: 'z', n, m: bands.find(q => c > q[0] && c < q[1])?.[2] ?? m }) } }))
}
/** A long barrel along +Z from its steps [[z, r]...], as barrel() of armour.js, with a hole of radius bore. bands: painted rings, see ringed(). */
export function gunTube(k, way, { m = 'main', bore = .0375, n = 18, bands } = {}) { const e = way[way.length - 1], p = [...way.map(([z, r]) => [r, z]), [bore, e[0]]]; if (bands) ringed(k, p, bands, { m, n }); else k.lathe(p, { axis: 'z', m, n, hi: p.map((_, i) => i).filter(i => p[i + 1] && Math.abs(p[i][1] - p[i + 1][1]) < .02 && Math.abs(p[i][0] - p[i + 1][0]) > .006) }); k.lathe([[bore, e[0]], [bore * .9, e[0] - .2], [0, e[0] - .2]], { axis: 'z', m: 'ink', n: 12 }) }
/** The big German two-chamber muzzle brake (Pak 40, KwK 40): it starts at z on a tube of radius r and ends l further. The windows go right through from side to side. R: its radius. */
export function bigBrake(k, z, r, { R = .115, l = .42, m = 'main', bore = .0375 } = {}) {
  const L = (p, hi = []) => k.lathe(p.map(([a, b]) => [a, z + b * l]), { axis: 'z', m, n: 20, hi })
  // a wall between two openings: it spreads from r0 at a to r1 at b, above and below
  const web = (a, b, r0, r1, q) => { for (const s of [1, -1]) k.at(0, 0, z + a * l, () => k.loft([[0, r0], [(b - a) * l, r1]].map(([y, e]) => { const o = Array.from({ length: 7 }, (_, i) => { const t = (i / 6 - .5) * 2 * q; return [Math.sin(t) * e, -s * Math.cos(t) * e] }), n = o.map(([x, v]) => [x * .72, v * .72]).reverse(); return { y, p: [...o, ...n] } }), { m }), [PI / 2, 0, 0]) }
  L([[r, 0], [r * 1.3, .02], [r * 1.3, .1], [r * 1.18, .12], [r * 1.22, .2], [r * 1.3, .24], [bore, .25]], [1]); web(.235, .46, r * 1.28, R * .97, .82); L([[bore, .44], [R * .97, .44], [R, .46], [R, .5], [R * .97, .52], [bore, .52]], [2]); web(.51, .77, R * .92, R * .98, .72); L([[bore, .75], [R * .94, .75], [R * 1.03, .79], [R * 1.03, .92], [R * .93, 1], [bore, 1]], [2, 3])
  k.lathe([[bore * .9, z + .24 * l], [bore * .9, z + .76 * l]], { axis: 'z', m: 'ink', n: 10 }); k.lathe([[bore, z + l], [bore * .9, z + l - .1], [0, z + l - .1]], { axis: 'z', m: 'ink', n: 12 }); return z + l
}
/** A sliding breech, its front at z = 0, l long to the back: a block with bevelled corners and, behind, a round bay that runs out to one side, where the shell goes in. open: that side (-1 = right). w wide, h high. */
export function breech(k, w = .26, h = .27, l = .42, { m = 'main', bore = .055, open = -1 } = {}) {
  const c = w * .24, d = l * .3, o = [[-w / 2, -h / 2 + .02], [-w / 2 + .02, -h / 2], [w / 2 - .02, -h / 2], [w / 2, -h / 2 + .02], [w / 2, h / 2 - c * .8], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c * .8]], R = Math.min(bore * 1.5, h * .33), x0 = w * .1
  // the block, then a neck that grows round towards the barrel
  k.at(0, 0, -l + d, () => k.loft([{ y: 0, p: o.map(([x, y]) => [x, -y]) }, { y: l * .42, p: o.map(([x, y]) => [x, -y]) }, { y: l * .5, p: o.map(([x, y]) => [x * .86, -y * .86]) }, { y: l * .7, p: o.map(([x, y]) => [x * .8, -y * .8]) }], { m }), [PI / 2, 0, 0])
  // the bay: its wall is cut out of the rear end
  const cut = [[-w / 2, R], ...Array.from({ length: 9 }, (_, i) => { const a = PI / 2 - i / 8 * PI; return [x0 + Math.cos(a) * R, Math.sin(a) * R] }), [-w / 2, -R]], ring8 = [[-w / 2, h / 2 - c * .8], [-w / 2 + c, h / 2], [w / 2 - c, h / 2], [w / 2, h / 2 - c * .8], [w / 2, -h / 2 + .02], [w / 2 - .02, -h / 2], [-w / 2 + .02, -h / 2], [-w / 2, -h / 2 + .02]]
  panel(k, [...ring8, ...cut.reverse()].map(([x, y]) => [x * -open, y, -l]), { out: [0, 0, -1], th: d + .004, m, from: [0, 0, 9] })
  k.at(0, 0, -l + d - .004, () => { k.lathe([[0, -.004], [bore * 1.15, -.004], [bore * 1.15, 0]], { axis: 'z', m: 'metal', n: 16 }); k.lathe([[0, -.008], [bore * .8, -.008]], { axis: 'z', m: 'ink', n: 14 }) })
  // the wedge in its slot at the side, the lever on top, the return cylinder is the gun's own
  k.at(open * w / 2, 0, -l + d + l * .13, () => box(k, .012, R * 2, l * .2, { m: 'metal', b: .003 })); k.at(-open * w * .04, h / 2 + .012, -l * .62, () => { box(k, w * .5, .024, .05, { m: 'metal', b: .006 }); k.at(open * w * .22, 0, 0, () => k.lathe([[0, 0], [.02, 0], [.02, .06], [0, .065]], { m: 'metal', n: 8 })); k.at(0, 0, .11, () => box(k, w * .3, .03, .1, { m, b: .008 })) })
}
/** The slide a gun recoils on: an open trough from z1 (front) back to z0, w wide and h deep, its rim at y = 0, with rivets. */
export function slideTrough(k, z0, z1, { w = .2, h = .12, m = 'main', lip = .03 } = {}) { const l = z1 - z0, c = (z0 + z1) / 2; for (const s of [1, -1]) { k.at(s * w / 2, -h / 2, c, () => box(k, .022, h, l, { m, b: .006 })); k.at(s * (w / 2 + lip / 2), -.008, c, () => box(k, lip + .02, .018, l, { m, b: .005 })); rivets(k, [s * (w / 2 + .011), -h * .55, z0 + .08], [s * (w / 2 + .011), -h * .55, z1 - .08], Math.round(l / .13), [s, 0, 0], .011) } k.at(0, -h, c, () => box(k, w, .02, l, { m, b: .005 })); k.at(0, -h * .5, z0 + .01, () => box(k, w * .96, h * .9, .02, { m, b: .005 })) }
/** One leg of a split trail, in place for the left side (mirror it): a tube from [x, y, z] that runs back, l long, turned out by open (radians) and down to the ground, with its spade, a lifting handle, a towing eye. square: a box girder instead of a tube. bands: painted rings, see ringed(). */
export function trail(k, at, l, open, { r = .055, m = 'main', y1 = .16, eye = true, spade = .34, taper = .86, square = false, bands } = {}) {
  const drop = Math.asin(Math.max(-.9, Math.min(.9, (at[1] - y1) / l)))
  k.at(...at, () => {
    // now it runs along +Z
    k.at(0, 0, -.06, () => box(k, r * 2.6, r * 2.9, .26, { m, b: .02 })); if (square) k.at(0, 0, l / 2, () => k.loft([{ y: -l / 2, p: rect(r * 2, r * 2.4, .01) }, { y: l / 2, p: rect(r * 1.7, r * 1.7, .01) }], { m }), [PI / 2, 0, 0]); else ringed(k, [[0, .04], [r * 1.12, .04], [r * 1.12, .5], [r, .54], [r * taper, l - .1], [0, l - .1]], bands, { m, n: 14 })
    for (const z of [.72, l * .62]) k.lathe([[r * .9, z], [r * 1.18, z], [r * 1.18, z + .05], [r * .9, z + .05]], { axis: 'z', m, n: 14 }); pipe(k, [[0, r * .9, l * .5], [0, r + .07, l * .51], [0, r + .07, l * .6], [0, r * .9, l * .61]], .012, m, 5); pipe(k, [[r, .02, l - .5], [r + .06, .05, l - .42], [r + .07, .06, l - .2], [r + .02, .02, l - .12]], .013, m, 5)
    // the spade digs in: a curved blade across the end with ribs
    k.at(0, -.02, l - .06, () => { const w = spade; bent(k, [[.05, .1], [.03, 0], [-.02, -.09], [-.1, -.17]].map(([z, y]) => [z, y]), -w / 2, w / 2, .016, { m }); k.at(0, .1, .02, () => box(k, w, .02, .14, { m, b: .005 })); for (const s of [1, 0, -1]) panel(k, [[s * w * .4, .09, .06], [s * w * .4, .09, -.12], [s * w * .4, -.02, -.1], [s * w * .4, -.13, -.05]], { m, th: .012, out: [1, 0, 0] }) }, [drop, 0, 0])
    if (eye) k.at(0, .05, l + .02, () => { beam(k, [0, 0, -.1], [0, .0, .2], .04, .04, { m }); k.at(0, 0, .27, () => k.lathe([[.045, -.02], [.075, -.02], [.075, .02], [.045, .02], [.045, -.02]], { m: 'metal', n: 14 })) })
  }, [drop, PI + open * -1, 0])
}
/** A gun shield from its left half: [[x, y, z]...] from the middle, both sides alike, in one or two layers. bend: the x where the plate is folded: give the corners of the inner part and of the wing as two lists. gap: between the layers, 0 for one. */
export function gunShield(k, parts, { gap = .035, m = 'main', th = .012, back = [0, .8, -3], hi = [] } = {}) { for (const s of [1, -1]) for (const [i, P] of parts.entries()) { const Q = P.map(([x, y, z]) => [x * s, y, z]), o = { m, th, from: back, hi: hi[i] ?? [] }, { n } = panel(k, Q, o); if (gap) { const c = mean(Q); panel(k, Q.map(p => add(add(c, sub(p, c), .985), n, -gap)), { ...o, hi: [] }) } } }
/** A hand wheel for laying a gun, facing +Y: r large, with its knob. spokes: how many it has (most wheels of the time have 3 or 4). */
export const handWheel = (k, r = .1, m = 'metal', spokes = 3) => { k.lathe([[r - .012, 0], [r, -.012], [r + .012, 0], [r, .012], [r - .012, 0]], { m, n: 18 }); k.one(() => ring(spokes, a => k.at(0, 0, 0, () => k.at(0, 0, r / 2, () => brick(k, .02, .012, r, { m })), [0, a, 0]))); k.lathe([[0, -.1], [.018, -.1], [.018, .02], [0, .02]], { m, n: 8 }); k.at(0, 0, r, () => k.lathe([[.012, 0], [.016, .05], [0, .055]], { m: 'trim', n: 8 })) }
/** The telescope of an anti-tank gun on its arm: it looks to +Z. */
export const gunSight = (k, m = 'frame') => { box(k, .05, .09, .1, { m, b: .012 }); k.at(0, .05, -.12, () => k.lathe([[0, 0], [.022, 0], [.026, .03], [.026, .22], [.034, .25], [.034, .32], [0, .32]], { axis: 'z', m, n: 10, hi: [4] })); k.at(0, .05, .201, () => k.lathe([[.026, 0], [0, .004]], { axis: 'z', m: 'glass', n: 10 })) }
export { M }
