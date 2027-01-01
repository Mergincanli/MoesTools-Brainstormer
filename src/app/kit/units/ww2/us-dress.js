// The clothes, the webbing and the gear of the United States Army, 1942 to 1945, drawn after museum pieces. The weapon crews and the men of other games are dressed from here too.
// Colours, in the order all men of people.js have: main the jacket, panel the trousers, trim webbing and leggings, frame leather and wood, metal dark steel and studs, rubber the helmet, accent skin, ink, glass or glow a badge.
//
//   coat: fieldJacket41(), legs: woolTrousers(), head(k) { face(k); helmetM1(k, { net: 'ink' }) }, belt(k, S) { cartridgeBelt(k, S); canteen(k, S); firstAid(k, S) }, back(k, S) { haversack(k, S) }, chest(k, S) { packStraps(k, S) }
//
// Places on a man: [y, v], y the height (0 the waist, 2.3 the shoulder), v the angle (0 in front, above 0 to his left, PI the back).
import { BELT, CM, ankle, around, blots, button, chinStrap, cloth, coats, cm, face, hang, lay, patch, pen, pocket, ribbon, round, sack, shell, skirt, strap, surf, trousers, trunk, wraps } from './people.js'
import { cross, dot, lerp, sub, unit } from '../../forms.js'
import { SLOTS } from '../../shape.js'
import { Euler, Matrix4, Vector3 } from 'three'
import { overShoulder, patchPocket } from './uk-dress.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// ================================================================ tools
/** A flat piece of cloth sewn on a surface S: its corners [y, v], h thick (in the man's units), m its slot: pocket flaps, lapels, loops, badges. */
export function flat(k, S, pts, { m = 'main', h = .035, size = .26 } = {}) {
  const at = ([y, v], d) => { const u = S.to(y), n = S.normal(u, v); return (S.out ? S.out(u, v) : S(u, v)).map((x, i) => x + n[i] * d) }
  let a = 0; pts.forEach(([y, v], i) => { const [y1, v1] = pts[(i + 1) % pts.length]; a += v * y1 - v1 * y }); const P = a > 0 ? pts : [...pts].reverse()
  k.one(() => {
    patch(k, S, P, m, { d: h, size })
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(...sub(at(p, 0), at(q, 0))) / size)); for (let j = 0; j < n; j++) { const [s, t] = [j / n, (j + 1) / n].map(w => [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]); k.quad(at(s, -.02), at(t, -.02), at(t, h), at(s, h)) } })
  })
}
/** A line of stitches: thin and even. */
export const seam = (k, S, pts, w = .022) => pen(k, S, pts, w, { even: true, seg: 3 })
const line = (P, t) => { const s = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
/**
 * A collar that is folded over, on a trunk S: it stands up around the neck and falls down outside, on the shoulders. fold: the line where it turns over, edge: its lower edge, whose first place is the point of the collar; both as [y, v] from the front of the left side to the nape (v = PI).
 * A place above y 2.3 stands around the neck, one below lies on the cloth. off: how far it bulges between, h: how thick it is, lie: how far its under side is from the cloth, ribs: how many ribs a knitted one has.
 */
export function foldCollar(k, S, fold, edge, { m = 'main', off = .05, h = .03, n = 11, lie = .035, ribs = 0 } = {}) {
  const on = ([y, v], d) => {
    const t = clamp((y - 2.16) / .2, 0, 1), w = t * t * (3 - 2 * t), low = Math.min(y, 2.36), u = S.to(low), a = S.normal(u, v), p = (S.out && y < 2.1 ? S.out(u, v) : S(u, v)), r = .45 + .1 * Math.max(0, 2.5 - y), q = [Math.sin(v) * r, y, -.03 + Math.cos(v) * (r - .03) - Math.max(0, y - 2.4) * .12], o = [Math.sin(v), 0, Math.cos(v)]
    return [0, 1, 2].map(i => lerp(p[i], q[i], w) + unit(a.map((x, j) => lerp(x, o[j], w)))[i] * d)
  }
  const half = q => (q < .5 ? [1, q * 2] : [-1, 2 - q * 2]), at = (p, q, d) => { const [s, t] = half(q), a = line(fold, t), b = line(edge, t), v = lerp(a[1], b[1], p); return on([lerp(a[0], b[0], p), s < 0 ? 2 * PI - v : v], lie + off * Math.sin(Math.min(1, p * 1.15) * PI) + d) }
  k.one(() => {
    surf(k, (p, q) => at(p, q, h), { m, ps: [0, .12, .35, .65, 1], qs: n * 2 }); surf(k, (p, q) => at(1, q, h - (h + .03) * p), { m, ps: 1, qs: n * 2 })
    for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 4, qs: 1, turn: q === 1 })
    for (let i = 1; i < ribs; i++) surf(k, (p, r) => at(.04 + .9 * p, i / ribs + (r - .5) * .0045, h + .008), { m: 'ink', ps: 3, qs: 1 })
    // its inner side, down to the neck
    surf(k, (p, q) => { const [s, t] = half(q), [y, v] = line(fold, t); return on([y - p * .22, s < 0 ? 2 * PI - v : v], lerp(lie + h, -.02, Math.min(1, p * 2.5))) }, { m, ps: [0, .4, 1], qs: n * 2, turn: true })
  })
}
/** The two lines of a collar worn open, for foldCollar: neck: how high it stands at the nape, start: [y, v] where it begins in front, tip: [y, v] of its point. */
export const openCollar = ({ neck = 2.6, start = [1.86, .06], tip = [1.62, .5], fall = .34 } = {}) => [[start, [lerp(start[0], 2.34, .45), lerp(start[1], .72, .42)], [2.33, .74], [2.5, 1.35], [neck - .02, 2.2], [neck, PI]], [tip, [lerp(tip[0], 2.12, .5), lerp(tip[1], .96, .38)], [2.12, .96], [2.24, 1.4], [neck - fall + .02, 2.2], [neck - fall, PI]]]
/** A box in centimetres with worn edges, on the back side of which z = 0. */
const box = (k, x, y, z, w, h, l, m, b = .2, rot) => k.at(x, y, z + l / 2, () => k.box(w, h, l, { m, b }), rot)
/** A flat plate in centimetres seen from the front: corners [x, y], from z on, h thick. */
const plate = (k, pts, z, h, m, b = .2) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** The snap of the webbing, a dark dome in a ring. */
const snap = (k, x, y, z, { m = 'metal', r = .9 } = {}) => k.at(x, y, z, () => k.lathe([[r, 0], [r, .25], [r * .6, .55], [0, .6]], { axis: 'z', n: 8, m }))

/**
 * For a man whose ten slots are not enough: what fn draws in the slot `from` is painted in another tone of a slot. map: { from: [slot, tone] }, tone: 'light' (its light tone, the same all over) or 0 to 1, how much darker than the light makes it (.5 a shirt in the colour of the jacket, 1 its full shade).
 * It changes only the paint, never the lines. dyed() of people.js is the older one, without the dark tones.
 * up: the way up in the frame of what fn draws. A hanging arm or a leg needs none; for a limb that is raised above its joint give [0, -1, 0], for one that lies level the way that looks to the sky, or its dark tone comes out light.
 */
export function toned(k, map, fn, { up = [0, 1, 0] } = {}) {
  const own = Object.getOwnPropertyDescriptor(k, 'tri'), tri = k.tri, to = SLOTS.map(s => map[s] && [SLOTS.indexOf(map[s][0]), map[s][1]])
  k.tri = function (...a) {
    const d = to[this.s], was = this.s; if (!d) return tri.apply(this, a); const I = this.sub.i, N = this.sub.n, from = I.length; this.s = d[0]; try { tri.apply(this, a) } finally { this.s = was }
    for (let q = from; q < I.length; q += 3) if (d[1] === 'light') I[q + 2] = .65; else darken(N, q, d[1] * 1.5, up)
  }
  try { return fn() } finally { if (own) Object.defineProperty(k, 'tri', own); else delete k.tri }
}
/** Turns a normal in the list N, at the place q, away from the light. up: the way up there. */
export const darken = (N, q, w, up = [0, 1, 0]) => { const x = N[q] - w * up[0], y = N[q + 1] - w * up[1], z = N[q + 2] - w * (up[2] + .25), l = Math.hypot(x, y, z) || 1; N[q] = x / l; N[q + 1] = y / l; N[q + 2] = z / l }
/** ray(o, d): how far a line from o along d goes until it leaves the head that face() drew before, in the centimetres of the head. above: only what is higher than that. */
export const headRay = (k, above = -99) => {
  const { H, m } = k.skin ?? {}; if (!H) return () => 0; const M = k.m.clone().invert().multiply(m), v = new Vector3(), W = H.V.map(p => v.set(...p).applyMatrix4(M).toArray()), F = H.F.filter(f => W[f[0]][1] > above)
  return (o, d) => { let far = 0; for (const [a, b, c] of F) { const p = W[a], u = sub(W[b], p), w = sub(W[c], p), q = cross(d, w), g = dot(u, q); if (Math.abs(g) < 1e-9) continue; const s = sub(o, p), a1 = dot(s, q) / g, r = cross(s, u), b1 = dot(d, r) / g; if (a1 > -1e-6 && b1 > -1e-6 && a1 + b1 < 1 + 1e-6) far = Math.max(far, dot(w, r) / g) } return far }
}

// ================================================================ what is sewn or painted on: flat things that follow a round surface
/** The letters and numbers of badges and stencils, as strokes in a field one wide and one high. */
const LETTERS = {
  A: [[[0, 0], [.5, 1], [1, 0]], [[.2, .36], [.8, .36]]], B: [[[0, 0], [0, 1], [.7, 1], [.95, .78], [.7, .53], [1, .27], [.75, 0], [0, 0]], [[0, .53], [.7, .53]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .52], [.75, .52]]],
  G: [[[.95, .8], [.7, 1], [.25, 1], [0, .7], [0, .3], [.25, 0], [.75, 0], [1, .3], [1, .48], [.6, .48]]], I: [[[.5, 0], [.5, 1]]], L: [[[0, 1], [0, 0], [.9, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O: [[[.3, 0], [0, .3], [0, .7], [.3, 1], [.7, 1], [1, .7], [1, .3], [.7, 0], [.3, 0]]],
  R: [[[0, 0], [0, 1], [.75, 1], [1, .76], [.75, .5], [0, .5]], [[.5, .5], [1, 0]]], S: [[[.95, .82], [.7, 1], [.25, 1], [0, .76], [.25, .54], [.75, .46], [1, .24], [.75, 0], [.25, 0], [0, .18]]], U: [[[0, 1], [0, .25], [.25, 0], [.75, 0], [1, .25], [1, 1]]],
  2: [[[0, .74], [.2, 1], [.76, 1], [1, .76], [.88, .5], [0, 0], [1, 0]]], 5: [[[.95, 1], [.1, 1], [.05, .56], [.6, .62], [1, .36], [.74, 0], [0, .08]]],
}
/**
 * Draws flat things on a surface without thickness: at(x, y, d) gives the place { p, n } of a point in centimetres, d off the cloth. id: all of them share it, so that no line is drawn between them.
 * area(points, m, d): a filled shape, seen from its middle (or from `from`) no side hides another; stroke(points, w, m, d): a line w wide; text(word, x, y, size, m, d): letters, x and y their middle, bend: they stand on a circle of that radius.
 */
export function flatWork(k, at, id = 91) {
  const go = (m, fn) => { if (!k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }, mid = (a, b, t = .5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]
  const tri = (a, b, c, d) => { const [A, B, C] = [a, b, c].map(q => at(q[0], q[1], d)), u = sub(B.p, A.p), v = sub(C.p, A.p), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * A.n[0] + n[1] * A.n[1] + n[2] * A.n[2] > 0) k.tri(A.p, B.p, C.p, [A.n, B.n, C.n]); else k.tri(A.p, C.p, B.p, [A.n, C.n, B.n]) }
  const T = {
    area(P, m, d = .1, { from, size = 1.7 } = {}) { const c = from ?? [0, 1].map(i => P.reduce((a, q) => a + q[i], 0) / P.length), r = Math.max(1, Math.round(Math.max(...P.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))) / size)); go(m, () => P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / size)); for (let j = 0; j < n; j++) { const p = mid(a, b, j / n), q = mid(a, b, (j + 1) / n); for (let e = 0; e < r; e++) { const [p0, q0, p1, q1] = [mid(c, p, e / r), mid(c, q, e / r), mid(c, p, (e + 1) / r), mid(c, q, (e + 1) / r)]; tri(p0, p1, q1, d); if (e) tri(p0, q1, q0, d) } } })) },
    stroke(P, w, m, d = .2) { go(m, () => { for (let i = 0; i + 1 < P.length; i++) { let [a, b] = [P[i], P[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = [-t[1] * w / 2, t[0] * w / 2], e = P.length > 2 ? w * .32 : 0; a = [a[0] - t[0] * (i ? e : 0), a[1] - t[1] * (i ? e : 0)]; b = [b[0] + t[0] * (i + 2 < P.length ? e : 0), b[1] + t[1] * (i + 2 < P.length ? e : 0)]; const n = Math.max(1, Math.ceil(l / 1.6)); for (let j = 0; j < n; j++) { const p = mid(a, b, j / n), q = mid(a, b, (j + 1) / n), c = [[p[0] + o[0], p[1] + o[1]], [q[0] + o[0], q[1] + o[1]], [q[0] - o[0], q[1] - o[1]], [p[0] - o[0], p[1] - o[1]]]; tri(c[0], c[1], c[2], d); tri(c[0], c[2], c[3], d) } } }) },
    text(word, x, y, h, m, d = .2, { w = .62, gap = .28, thick = .19, bend } = {}) { const W = [...word].map(c => (c === 'I' ? .3 : w) * h), all = W.reduce((a, b) => a + b, 0) + gap * h * (word.length - 1); let q = -all / 2; go(m, () => { [...word].forEach((c, i) => { for (const L of LETTERS[c] ?? []) T.stroke(L.map(([a, b]) => { const u = q + (c === 'I' ? .5 : a) * W[i], v = (b - .5) * h; if (!bend) return [x + u, y + v]; const f = u / bend; return [x + Math.sin(f) * (bend + v), y - bend + Math.cos(f) * (bend + v)] }), h * thick, m, d); q += W[i] + gap * h }) }) },
  }
  return T
}
/** The same on cloth: a surface S of a man, around the place [y, v]. flip: on the right arm, which is drawn as the mirror of the left one. */
export const sewn = (k, S, y, v, { flip = false, id } = {}) => { const at = onto(S, y, v); return flatWork(k, (a, b, d) => at(flip ? -a : a, b, d + .3), id) }
/** The same on a helmet H, around the angle a (0 the front) and t (0 the crown, 1 the rim), in the centimetres of the head. */
export const painted = (k, H, a, t, id = 72) => { const p = H(a, t), r = Math.hypot(p[0], p[2] + .7), l = Math.hypot(...sub(H(a, t + .03), H(a, t - .03))) / .06; return flatWork(k, (x, y, d) => { const a1 = a + x / r, t1 = clamp(t - y / l, .02, .985), n = H.normal(a1, t1); return { p: H(a1, t1).map((q, i) => q + n[i] * (d + .3)), n } }, id) }

// ================================================================ helmets
/**
 * The M1 helmet. net: the slot of a net, or null; strap: the web strap 'back' (hooked up behind, as most wore it), 'chin' or null; leather: the slot of the strap of the liner, which lies over the front, null for none. dress(k, H): a badge. mesh: how many cords run each way
 */
export function helmetM1(k, { m = 'rubber', net: cord = null, strap: st = 'back', web = 'trim', leather = 'frame', mesh = 14, dress } = {}) {
  let H; cm(k, () => {
    H = shell(k, { top: 30.2, e: 2.25, z: -.7, tilt: .05, m, id: 72, size: a => [round(19.2, 18.8, 18.4, 18.2, 18)(a), round(12.3, 11.9, 11.3, 12, 12.6)(a)], rim: a => [round(17.6, 15.6, 12.9, 12.6, 13.9)(a), round(2.5, 1.1, .7, .9, 1.5)(a)] })
    if (cord) helmetNet(k, H, { m: cord, n: mesh, id: 72 })
    const band = (P, w, slot) => ribbon(k, Array.from({ length: 21 }, (_, i) => { const [a, t] = line(P, i / 20), n = H.normal(a, Math.min(.95, t)); return [H(a, t).map((x, j) => x + n[j] * .08), n] }), w, .3, { m: slot })
    if (leather) { band([[-1.42, 1], [-1.1, .945], [-.6, .895], [0, .875], [.6, .895], [1.1, .945], [1.42, 1]], 1.1, leather); const p = H(.42, .885), n = H.normal(.42, .885); k.at(p[0] + n[0] * .3, p[1] + n[1] * .3, p[2] + n[2] * .3, () => k.box(1.6, 1.7, .5, { m: 'metal', b: .1 }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) }
    if (st === 'back') { band([[1.5, .99], [1.85, .93], [2.4, .885], [PI, .87], [2 * PI - 2.4, .885], [2 * PI - 1.85, .93], [2 * PI - 1.5, .99]], 1.7, web); const p = H(PI + .3, .872), n = H.normal(PI + .3, .872); k.at(p[0] + n[0] * .4, p[1] + n[1] * .4, p[2] + n[2] * .4, () => k.box(2.2, 2.4, .5, { m: 'metal', b: .1 }), [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0]) }
    else if (st) { chinStrap(k, { m: web, back: st === 'para' ? -6.5 : null }); if (st === 'para') chinCup(k, { m: leather ?? 'frame' }) }
    dress?.(k, H)
  }); return H
}
/** The cup on the chin of a parachutist, moulded of leather: an oval with a raised rim, narrow at both ends, where a tab of the same leather runs over the web strap into a small steel buckle. Draw it after chinStrap() with its own numbers, in the centimetres of the head. */
export function chinCup(k, { m = 'frame', buckle = 'metal' } = {}) {
  const ray = headRay(k), o = [0, 4.4, 5.4], W = .74, to = (a, h, d) => { const r = [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)], l = ray(o, r) + d; return [o.map((v, i) => v + r[i] * l), r] }, low = a => Math.atan(-1.61 * Math.cos(a) - .06)
  const P = (r, q, d) => { const c = Math.cos(q), s = Math.sin(q), a = c * r * W; return to(a, lerp(-.56, low(a), Math.min(1, (a / W) ** 2)) + s * r * (s > 0 ? .36 : .44), d)[0] }
  surf(k, (p, q) => P(1 + .1 * Math.sin(p * PI), -q * 2 * PI, [.55, 1.0, .95, .2][Math.round(p * 3)]), { m, ps: 3, qs: 20, turn: true })
  // the cup itself in light leather: a dark one looks like a beard from afar
  toned(k, { [m]: [m, 'light'] }, () => surf(k, (p, q) => P(1 - p, -q * 2 * PI, .6 + .25 * p), { m, ps: 3, qs: 20 }))
  k.mirror(() => { ribbon(k, Array.from({ length: 6 }, (_, i) => { const a = lerp(W * .9, 1.3, i / 5); return to(a, low(a), .42) }), 1.5, .4, { m }); const a = 1.27, [p, n] = to(a, low(a), .8), [p1] = to(a + .1, low(a + .1), .8), x = unit(sub(p1, p)), y = cross(n, x); k.one(() => { k.lathe([[0, 0], [0, 0]], { m: buckle }); for (const [u, v, w, h] of [[1, 0, .4, 2.5], [-1, 0, .4, 2.5], [0, 1.1, 2.3, .4], [0, -1.1, 2.3, .4]]) { const at = (e, f) => p.map((c, i) => c + x[i] * (u + e * w / 2) + y[i] * (v + f * h / 2) + n[i] * .2); k.quad(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1), n) } }) })
}
/** A net of cord over a helmet H, as it hangs over a dome: flat lines in the colour of the cord. n: how many run each way, w: how thick. id: that of the helmet below, so that no pen line comes between them. */
export function helmetNet(k, H, { m = 'trim', n = 14, w = .34, id } = {}) {
  if (id !== undefined) k.piece = id - 1
  const at = (x, z) => { const t = Math.min(.985, Math.hypot(x, z)), a = Math.atan2(x, z), d = H.normal(a, Math.max(.03, t)); return { p: H(a, t).map((q, c) => q + d[c] * .14), d } }
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m })
    for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      const c = ((i + .5) / n * 2 - 1) * .99, l = Math.sqrt(1 - c * c), N = Math.max(3, Math.round(l * 18)), P = Array.from({ length: N + 1 }, (_, j) => { const r = (j / N * 2 - 1) * l; return at((c + r) * .7071 * s, (c - r) * .7071) })
      const R = P.map(({ p, d }, j) => { const f = unit(sub((P[j + 1] ?? P[j]).p, (P[j - 1] ?? P[j]).p)), o = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]]; return [p.map((x, e) => x + o[e] * w / 2), p.map((x, e) => x - o[e] * w / 2), d] })
      for (let j = 0; j < N; j++) k.quad(R[j][0], R[j][1], R[j + 1][1], R[j + 1][0], [R[j][2], R[j][2], R[j + 1][2], R[j + 1][2]])
    } })
}
/** A cover for the helmet, cut from printed cloth by the man himself: slack over the dome with soft folds that run up from the rim, where it is bunched and tucked under, and a dense small mottle in two colours. Give it to helmetM1 as dress. */
export function clothCover(k, H, { m = 'rubber', spots = ['panel', 'trim'] } = {}) {
  const wave = (a, t) => .55 + .3 * Math.sin(a * 5 + Math.sin(a * 2 + 1) * 1.5 + t * 2) * (.25 + t) * Math.min(1, t * 6) + .26 * Math.max(0, Math.sin(a * 11 + 2.4 * Math.sin(a * 3))) * t * t + .5 * Math.exp(-(((t - .93) / .05) ** 2)) - .35 * Math.exp(-(((t - .84) / .04) ** 2))
  const C = (a, t, e = 0) => { const n = H.normal(a, clamp(t, .02, .97)), p = H(a, t); return p.map((x, i) => x + n[i] * (wave(a, t) + e)) }, d = .012
  C.normal = (a, t) => { const q = clamp(t, .02, .97), u = sub(C(a, Math.min(1, q + d)), C(a, q - d)), v = sub(C(a + d, q), C(a - d, q)); return unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]) }
  surf(k, (p, q) => C(q * 2 * PI, p), { m, ps: [0, .1, .24, .4, .54, .66, .76, .84, .89, .93, .97, 1], qs: 48, id: 72 }); surf(k, (p, q) => { const a = q * 2 * PI, o = C(a, 1); return [o[0] * (1 - .13 * p), o[1] - .5 * Math.sin(p * PI) + .5 * p, (o[2] + .7) * (1 - .13 * p) - .7] }, { m, ps: 2, qs: 32, id: 72 })
  const top = Object.assign((a, t) => C(a, t, .22), { normal: C.normal }); let r = 11; const next = () => (r = (r * 16807) % 2147483647) / 2147483647
  for (const [n, slot, w] of [[84, spots[0], .84], [66, spots[1], .64]]) blots(k, top, Array.from({ length: n }, (_, i) => { const t = .1 + .84 * Math.sqrt((i + .5) / n), a = i * 2.39996 + (slot === spots[1] ? 1.1 : 0) + (next() - .5) * .5; return [a, t, (.1 + .1 * next()) * w / Math.max(.35, Math.sin(t * PI * .55)), (.035 + .035 * next()) * w, next() * PI, 4 + (i % 2)] }), slot, { id: 72 })
}
/** A man's face after days in the field: that of people.js with a beard of some days and tired lines. who, look, hair, bare, beard ('moustache'): as in face(). stubble: how thick the beard is, 0 to 1. tired: how deep the lines are, 0 to 1. */
export const fieldFace = (k, { who = 'a', stubble = .8, tired = .9, hair = 'frame', beard = [], ...o } = {}) => face(k, { who, hair, id: 70, tired: +tired, beard: [stubble, ...[beard].flat()], ...o })

// ================================================================ clothes
const BODYFOLDS = [[1.42, 1.3, .8, .55, .045, .11], [1.42, -1.3, .8, -.55, .045, .11], [.66, 1.35, .9, -.35, .05, .11], [.6, -1.35, .9, .35, .05, .11], [.3, .85, .8, -.12, .055, .11, .7], [.28, -.9, .8, .12, .055, .11, .7], [.3, 2.3, .9, -.2, .05, .11, .7], [.32, -2.3, .9, .2, .05, .11, .7]]
/** The rows of a jacket that a belt pulls in: loose over the belt. It ends at the root of the neck. */
const bloused = fat => trunk(fat).map(r => { const y = -r[0], d = y > .2 && y < .7 ? .035 : y < .05 && y > -.05 ? -.02 : 0; return [r[0], r[1], r[2] + d, r[3] + d, r[4] + d, r[5]] })
/** What shows in the open neck of a jacket: the wool shirt with its own collar, and the skin of the throat. low: how far down the opening goes. tie: the slot of a tie. */
export function shirtNeck(k, S, { m = 'panel', low = 1.3, wide = .4, skin = 'accent', stud = 'frame' } = {}) {
  flat(k, S, [[low - .04, 0], [1.95, wide], [2.4, wide + .3], [2.4, -wide - .3], [1.95, -wide]], { m, h: .012, size: .3 })
  // the skin of the throat, of one piece with the neck
  if (skin) patch(k, S, [[1.98, .0], [2.2, .24], [2.34, .5], [2.34, -.5], [2.2, -.24]], skin, { d: .024, size: .22, id: 70 })
  foldCollar(k, S, ...openCollar({ neck: 2.64, start: [2.02, .05], tip: [1.8, .36], fall: .2 }), { m, off: .015, h: .02, lie: .012 })
  if (low < 1.8) { seam(k, S, [[1.92, .05], [low + .02, .05]], .016); button(k, S, 1.72, 0, { m: stud, r: .6, d: .02 }) }
}
/** The round end of a forearm S at the elbow, so that a bent arm shows no flat lid there. s: 1 the left arm, -1 the right one. */
export const elbow = (k, S, s, m) => { const u = S.to(.294), ring = q => S(u, q * 2 * PI), R = Array.from({ length: 12 }, (_, i) => ring(i / 12)), c = [0, 1, 2].map(i => R.reduce((a, p) => a + p[i], 0) / 12); surf(k, (p, q) => { const g = ring(q); return [lerp(g[0], c[0], p), lerp(g[1], c[1], p) + .09 * (1 - (1 - p) ** 2), lerp(g[2], c[2], p)] }, { m, ps: 3, qs: 20, id: s > 0 ? 61 : 62, turn: true, ink: (p, q) => S.normal(u, q * 2 * PI) }) }
/** The sleeves of a field jacket with half the triangles of those in people.js: for a man whose cloth is cut up by paint. */
const plainSleeves = ({ m = 'main' } = {}) => ({
  upper: (k, a, s, bent = .6) => cloth(k, [[-.27, 0, .17, .18, .18], [-.17, 0, .28, .3, .3], [.05, 0, .36, .39, .385], [.6, 0, .36, .39, .38], [a, .03, .335, .355, .345], [a + .18, .05, .25, .25, .25], [a + .25, .05, .1, .1, .1]], { m, n: 16, seg: 2, id: s > 0 ? 61 : 62, folds: [[-.3, 1.9, 1.0, .5, .045, .12, .8], [-.66, 1.2, 1.1, -.5, .05, .13], [-a + .46, PI - .15, 2.1, .2, .03 + .06 * bent, .14], [-a + .14, PI, 2.3, .06, .03 + .066 * bent, .14]] }),
  fore: (k, b, s, bent = .6) => cloth(k, [[-.35, .03, .06, .06, .06], [-.28, .03, .22, .22, .21], [-.14, .04, .31, .33, .3], [.1, .03, .335, .365, .335], [.6, 0, .315, .33, .325], [b - .02, 0, .25, .25, .25], [b + .06, 0, .215, .215, .215]], { m, n: 16, seg: 2, id: s > 0 ? 61 : 62, folds: [[-.16, PI, 2.3, -.06, .03 + .066 * bent, .12], [-.5, PI + .15, 2.0, -.2, .03 + .05 * bent, .13], [-b + .62, .8, 1.5, .2, .045, .11, .7], [-b + .5, -1.6, 1.2, -.15, .04, .1, .7]] }),
})
/** The straps on the shoulders of a US jacket, with their button near the neck. */
const loops = (k, S, { m, stud }) => k.mirror(() => { flat(k, S, [[2.22, 1.36], [2.27, 1.55], [2.22, 1.74], [1.93, 1.75], [1.93, 1.36]], { m, h: .05 }); button(k, S, 2.2, 1.55, { m: stud, r: .75, d: .05 }) })
/**
 * The field jacket of 1941, second pattern: olive drab poplin, collar and lapels open over the wool shirt, six buttons on a flap (the edge at his right), two slanted pockets without flaps, loops on the shoulders, a tab with a button at each cuff, a pleat behind each arm, a band sewn across the small of the back, tabs at the hips.
 */
export const fieldJacket41 = ({ m = 'main', shirt = 'panel', stud = 'frame', fat = .03, patchOn = null, rankOn = null } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); rankOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .36; elbow(k, S, s, m); flat(k, S, [[y + .08, -.75], [y + .08, -1.75], [y, -1.95], [y - .08, -1.75], [y - .08, -.75]], { m, h: .035 }); button(k, S, y, -1.62, { m: stud, r: .75, d: .035 }); button(k, S, y, -.55, { m: stud, r: .75 }); return S },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: BODYFOLDS, open: true })
      shirtNeck(k, S, { m: shirt, stud })
      k.mirror(() => flat(k, S, [[1.28, -.02], [1.62, .3], [2.0, .4], [2.2, .36], [1.93, .66], [1.86, .58], [1.72, .84], [1.5, .5]], { m, h: .06, size: .22 }))
      foldCollar(k, S, ...openCollar({ neck: 2.6, start: [2.12, .36], tip: [1.88, .72] }), { m, off: .05, h: .035 })
      // the flap over the zipper: its edge at his right, the stitches at his left, the buttons between
      pen(k, S, [[1.28, -.1], [.6, -.1], [0, -.1]], .017, { even: true }); seam(k, S, [[1.26, .12], [.6, .12], [0, .12]], .014); for (const y of [1.2, .8, .4]) button(k, S, y, 0, { m: stud, r: .9 })
      k.mirror(() => { flat(k, S, [[.92, .56], [.94, .66], [.2, .98], [.17, .88]], { m, h: .03 }); pen(k, S, [[.93, .66], [.2, .98]], .018, { even: true }) }); loops(k, S, { m, stud })
      k.mirror(() => pen(k, S, [[1.85, 2.2], [1.2, 2.42], [.42, 2.5]], .017, { even: true })); for (const y of [.4, .18]) seam(k, S, [[y, 2.0], [y, PI], [y, 2 * PI - 2.0]], .018)
      return S
    },
    pelvis(k) {
      const S = cloth(k, skirt(.86, .0, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.5, .75, .7, .25, .03, .1], [-.5, -.85, .7, -.25, .03, .1]] })
      pen(k, S, [[-.1, -.1], [-.5, -.1], [-.85, -.1]], .017, { even: true }); seam(k, S, [[-.1, .12], [-.5, .12], [-.84, .12]], .014); button(k, S, -.68, 0, { m: stud, r: .9 })
      k.mirror(() => { flat(k, S, [[-.52, 1.75], [-.52, 2.15], [-.6, 2.24], [-.68, 2.15], [-.68, 1.75]], { m, h: .03 }); for (const v of [2.08, 2.34, 2.56]) button(k, S, -.6, v, { m: stud, r: .7, d: v < 2.3 ? .03 : 0 }) }); return S
    },
  }
}
/** The canvas leggings of 1938: those of people.js, their cord paler than the web (cord: another slot for it). y: their upper end, from the knee. For trousers({ wear: leggings() }). */
export const leggings = ({ m = 'trim', y = .98, cord = null, hook = 'metal' } = {}) => { const L = wraps.leggings({ m, y, lace: cord ?? 'glow', hook }); return cord ? L : Object.assign((k, ...a) => toned(k, { glow: [m, 'light'] }, () => L(k, ...a)), { foot: L.foot, boots: L.boots }) }
/** Wool serge trousers, light shade: straight and roomy, bloused over leggings, or over the tall boots of the parachute troops and Rangers (tall). */
export const woolTrousers = ({ m = 'panel', web = 'trim', shoe = 'frame', y = .98, fat = .02, cord, boots = {}, tall = false } = {}) => tall ? trousers({ m, fat, to: 1.44, puff: .08, boots: { m: shoe, lace: 'ink', ...boots }, wear: jumpBoots({ m: shoe }) }) : trousers({ m, fat, to: y - .06, puff: .07, boots: { m: shoe, cap: false, lace: 'ink', ...boots }, wear: leggings({ m: web, y, cord }) })

/** The wool flannel shirt, worn alone in warm weather, tucked into the trousers: collar open, a band with buttons in front, two breast pockets with flaps, buttoned cuffs. legs: the slot of the trousers, of which the waist is seen under the belt. */
export const woolShirt = ({ m = 'main', legs = 'panel', stud = 'frame', fat = .0 } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper: A.upper,
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .34; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .018, { even: true, seg: 6 }); for (const h of [.08, .22]) button(k, S, y - h, -1.9, { m: stud, r: .7 }); return S },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: [...BODYFOLDS, [.16, .5, .6, .06, .05, .1], [.16, -.5, .6, -.06, .05, .1]], open: true }); shirtNeck(k, S, { m, low: 1.86, stud })
      foldCollar(k, S, ...openCollar({ neck: 2.6, start: [2.0, .05], tip: [1.72, .44], fall: .32 }), { m, h: .03 })
      k.mirror(() => pen(k, S, [[1.9, .085], [.9, .085], [0, .085]], .018, { even: true })); for (const y of [1.6, 1.15, .7, .25]) button(k, S, y, 0, { m: stud, r: .75 })
      k.mirror(() => patchPocket(k, S, [1.6, .82], [.3, .96], { m, flap: .3, point: .12, stud, h: .018 }))
      pen(k, S, [[1.78, 2.0], [1.72, PI], [1.78, 2 * PI - 2.0]], .018, { even: true }); return S
    },
    pelvis(k) { const S = cloth(k, [[-.04, .02, .93, .67, .59, 2.3], [.04, .02, .97, .7, .63, 2.3], [.2, .02, .98, .7, .66, 2.3], [.42, .02, 1.0, .69, .7, 2.3]], { m: legs, n: 22, id: 63 }); pen(k, S, [[-.2, 0], [-.4, 0]], .03, { even: true }); return S },
  }
}
/** The work suit of herringbone twill, second pattern (from the end of 1942), its jacket: straight hem, no waistband, two very large pockets on the breast with a straight flap, dark star buttons, worn over the shirt with the collar open. */
export const hbtJacket = ({ m = 'main', shirt = 'panel', stud = 'metal', long = .98, fat = .055, patchOn = null } = {}) => {
  const A = coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (s > 0) patchOn?.(k, S); return S },
    fore(k, b, s, bent) { const S = A.fore(k, b, s, bent), y = -b + .34; elbow(k, S, s, m); pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .018, { even: true, seg: 6 }); button(k, S, y - .14, -1.9, { m: stud, r: .95 }); return S },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 26, seg: 2, id: 65, folds: BODYFOLDS, open: true }); shirtNeck(k, S, { m: shirt, stud: 'frame', low: 1.62 })
      k.mirror(() => flat(k, S, [[1.56, -.02], [1.78, .12], [2.0, .3], [2.14, .42], [1.93, .62], [1.86, .5], [1.74, .58]], { m, h: .05, size: .22 })); foldCollar(k, S, ...openCollar({ neck: 2.58, start: [2.08, .34], tip: [1.8, .72], fall: .34 }), { m, off: .06, h: .035 })
      pen(k, S, [[1.6, -.1], [.9, -.1], [0, -.1]], .017, { even: true }); seam(k, S, [[1.5, .1], [.9, .1], [0, .1]], .014); for (const y of [1.44, 1.02, .6, .22]) button(k, S, y, 0, { m: stud, r: 1.0 })
      const pads = [1, -1].map(side => softPocket(k, S, 1.6, .66, { side, w: 16.5, h: 24, deep: 1.3, flap: .24, corner: .8, pleat: false, m, stud, studs: [[0, 1.8]], r: .95 }))
      k.mirror(() => pen(k, S, [[1.8, 2.3], [1.0, 2.42], [.05, 2.45]], .017, { even: true })); return padded(S, pads)
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .04, fat), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-.55, .75, .7, .3, .04, .1], [-.55, -.85, .7, -.3, .04, .1], [-.55, 2.7, .8, .2, .045, .1]] })
      pen(k, S, [[-.1, -.1], [-.5, -.1], [-long + .01, -.1]], .017, { even: true }); button(k, S, -.52, 0, { m: stud, r: 1.0 }); return S
    },
  }
}
/** The trousers of the work suit, second pattern: a very large pocket with a straight flap outside on each hip and thigh. */
export const hbtTrousers = ({ m = 'main', web = 'trim', shoe = 'frame', stud = 'metal', y = .98, fat = .045, cord } = {}) => { const T = trousers({ m, fat, to: y - .06, puff: .07, boots: { m: shoe, cap: false, lace: 'ink' }, wear: leggings({ m: web, y, cord }) }); return { ...T, thigh(k, a, s) { const S = T.thigh(k, a, s); softPocket(k, S, -.4, 1.5, { w: 21, h: 24, deep: 1.7, flap: .24, corner: .8, pleat: false, m, stud, studs: [[0, 1.8]], r: .95 }); return S } } }

/** The place on a surface S that lies x and y centimetres from [y0, v0], measured along the cloth: x to his left, y up, d off the cloth. */
const onto = (S, y0, v0) => {
  const n = 120, u0 = S.to(y0), L = [0]; let was = S(u0, v0 - PI); for (let i = 1; i <= n; i++) { const p = S(u0, v0 - PI + i / n * 2 * PI); L.push(L[i - 1] + Math.hypot(...sub(p, was))); was = p }
  const mid = L[n / 2], at = x => { const t = clamp(x * CM + mid, 0, L[n] - 1e-6); let i = 0; while (L[i + 1] < t) i++; return v0 - PI + (i + (t - L[i]) / (L[i + 1] - L[i])) / n * 2 * PI }
  const F = (x, y, d = 0) => { const v = at(x), u = S.to(y0 + y * CM), n1 = S.normal(u, v); return { p: (S.out ? S.out(u, v) : S(u, v)).map((q, i) => q + n1[i] * d * CM), n: n1 } }
  /** Which x and y a place [y, v] has. */
  F.back = (y, v) => { const t = (((v - v0 + PI) / PI / 2) % 1 + 1) % 1 * n, i = Math.min(n - 1, Math.floor(t)); return [(lerp(L[i], L[i + 1], t - i) - mid) / CM, (y - y0) / CM] }
  return F
}
/**
 * A pocket of cloth sewn flat on a round body and filled a little: it follows the cloth below it and bulges by a few centimetres. [y, v]: the middle of its upper edge, side: 1 at his left, -1 at his right (as its mirror). w, h: its size, deep: how far it bulges, in centimetres.
 * turn: how it slants (the outer end up), flap: how much of it the flap covers, slant: how much deeper the flap is at its outer end, corner: how round the lower corners are, pleat: a fold down its middle, edge: the slot of a rim of canvas around it, studs: [x, y above the edge of the flap].
 * Returns high(x, y): how far it stands off the cloth there, in centimetres; high.at(y, v) says it for a place on S: give these to padded(), so that straps and gear lie over the pocket.
 */
export function softPocket(k, S, y, v, { side = 1, w = 16, h = 18, deep = 2, turn = 0, flap = .42, slant = 0, corner = 2.6, pleat = true, edge = null, m = 'main', stud = 'ink', studs = [], r = .8, id } = {}) {
  const at = onto(S, y, v * side), c = Math.cos(turn), s = Math.sin(turn), P = (x, q, d) => at((x * c - q * s) * side, x * s + q * c, d)
  const half = (q, W, H) => { const t = clamp((-q - (H - corner)) / corner, 0, 1); return W / 2 - corner * (1 - Math.sqrt(1 - t * t * .98)) }, soft = t => Math.sqrt(clamp(t, 0, 1) * (2 - clamp(t, 0, 1)))
  const high = (x, q, W = w, H = h, D = deep) => { const e = half(q, W, H); return Math.abs(x) >= e || q > 0 || q < -H ? 0 : D * soft((e - Math.abs(x)) / 2.4) * soft((H + q) / 2.6) * (.5 + .5 * soft(-q / (H * .7))) }
  const body = (W, H, D, slot, thin) => { const rows = thin ? [0, .08, .5, .88, 1] : [0, .05, .14, .3, .5, .7, .84, .93, .98, 1]; surf(k, (p, q) => { const y1 = -p * H, x = (q * 2 - 1) * half(y1, W, H); return P(x, y1, Math.max(high(x * .999, y1 * .999, W, H, D), 0) - (p === 0 || p === 1 || q === 0 || q === 1 ? .35 : .0)).p }, { m: slot, ps: rows, qs: thin ? [0, .06, .5, .94, 1] : [0, .02, .1, .22, .5, .78, .9, .98, 1], turn: side < 0, id }) }
  if (edge) body(w + 2.4, h + 1.2, .5, edge, true)
  body(w, h, deep, m)
  if (pleat) { const N = 5, a = -h * flap - .4, z = -h + 1.4; pleats(k, Array.from({ length: N + 1 }, (_, i) => { const q = lerp(a, z, i / N), o = P(0, q, high(0, q) + .12); return [o.p, o.n] }), .3) }
  if (flap) {
    const W = w / 2 + .5, low = x => -h * flap - slant * x / W, F = (x, t, d = 0) => { const q = lerp(.5, low(x), t); return P(x, q, Math.max(high(x * .94, Math.min(q, -.6)), .15) + .4 + d - (t < .01 ? .5 : 0)).p }, xs = [0, .04, .2, .5, .8, .96, 1], rim = t => (t < .02 || t > .98 ? 0 : 1)
    k.one(() => { surf(k, (p, q) => F((q * 2 - 1) * W, p, 0), { m, ps: [0, .1, .35, .7, 1], qs: xs, turn: side < 0 }); surf(k, (p, q) => F((q * 2 - 1) * W, 1, -p * .7), { m, ps: 1, qs: xs, turn: side < 0 }); for (const e of [0, 1]) surf(k, (p, q) => F((e * 2 - 1) * W, q, -p * .8), { m, ps: 1, qs: [0, .1, .35, .7, 1], turn: (e === 1) === (side > 0) }) })
    for (const [x, up] of studs) { const q = low(x) + up, o = P(x, q, Math.max(high(x * .94, q), .15) + .4), z = o.n, X = unit([z[2], 0, -z[0]]); k.at(...o.p, () => k.lathe([[r, 0], [r * .8, .35], [0, .5]], { axis: 'z', n: 8, m: stud }), [-Math.asin(z[1]), Math.atan2(z[0], z[2]), 0], CM) }
  }
  const lift = (x, q) => { const X = x * side, a = X * c + q * s, b = -X * s + q * c; return high(a, b) + (b < .4 && b > -h * flap && Math.abs(a) < w / 2 + .4 ? .6 : 0) }
  return Object.assign(lift, { at: (yy, vv) => lift(...at.back(yy, vv)) })
}
/** The surface S with its pockets on it: what hangs or runs over it now lies on the pockets. pads: what softPocket returned. */
export const padded = (S, pads) => { const up = (u, v) => { const y = S.at(u)[1]; return Math.max(0, ...pads.map(f => f.at(y, v))) * CM }; return Object.assign((u, v, h = 0) => S(u, v, h + up(u, v)), S, { out: (u, v) => { const n = S.normal(u, v), h = up(u, v); return (S.out ? S.out(u, v) : S(u, v)).map((x, i) => x + n[i] * h) } }) }
/** A fold in cloth or a stitched line in space: a thin dark band through [point, the way it faces]. */
const pleats = (k, P, w) => ribbon(k, P, w * CM, .001, { m: 'ink' })
/** A tape tied around a limb S at the height y: it runs over a pocket (high, of softPocket, whose upper edge has its middle at [y0, v0]) and is knotted at the angle v, its two ends hang down, ends: how long. */
export function tieTape(k, S, y, { m = 'trim', w = 1.8, v = 1.35, high = null, y0 = 0, v0 = 0, ends = 13 } = {}) {
  const N = 26, at = onto(S, y, v0), girth = (() => { let l = 0, was = S(S.to(y), 0); for (let i = 1; i <= 60; i++) { const p = S(S.to(y), i / 60 * 2 * PI); l += Math.hypot(...sub(p, was)); was = p } return l / CM })()
  const lift = x => high ? Math.max(high(x, (y - y0) / CM), high(x - 1.4, (y - y0) / CM), high(x + 1.4, (y - y0) / CM)) : 0
  ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const x = (i / N - .5) * girth * .999, o = at(x, 0, lift(x) + .15); return [o.p, o.n] }), w * CM, .3 * CM, { m })
  const u = S.to(y), knot = (() => { let l = 0, was = S(u, v0); const n = 30; for (let i = 1; i <= n; i++) { const p = S(u, lerp(v0, v, i / n)); l += Math.hypot(...sub(p, was)); was = p } return l / CM * Math.sign(v - v0) })(), o = at(knot, 0, lift(knot) + .3)
  k.at(...o.p, () => k.box(2.6, 2.4, 1.4, { m, b: .5 }), [-Math.asin(o.n[1]), Math.atan2(o.n[0], o.n[2]), 0], CM)
  for (const [q, l] of [[-1, ends], [1, ends * .8]]) ribbon(k, Array.from({ length: 6 }, (_, i) => { const t = i / 5, x = knot + q * (.6 + 3.4 * t - 1.2 * t * t), yy = -t * l, e = at(x, yy, (high ? Math.max(high(x, (y - y0) / CM + yy), high(x, (y - y0) / CM + yy + 1.5)) : 0) + .5 + .7 * Math.sin(t * PI)); return [e.p, e.n] }), w * .85 * CM, .25 * CM, { m })
}
/**
 * The jump jacket of 1942 as riggers made it stronger for Normandy: two breast pockets that slant down to the middle, two straight ones below, all with bulging sides and two press studs, a cloth belt with a buckle, loops on the shoulders, a deep pleat in the back, cuffs with two press studs, canvas on the elbows and around the lower pockets.
 * plain: sleeves of fewer triangles, for a suit that is cut up by paint.
 */
export const jumpJacket = ({ m = 'main', dark = 'panel', shirt = 'panel', stud = 'ink', fat = .05, long = 1.24, patchOn = null, flagOn = null, plain = false } = {}) => {
  const A = plain ? plainSleeves({ m }) : coats.feldbluse({ m })
  return {
    upper(k, a, s, bent) { const S = A.upper(k, a, s, bent); if (dark) { patch(k, S, [[-a + .42, -.8], [-a + .34, 0], [-a + .42, .8], [-a - .1, .85], [-a - .155, .6], [-a - .155, -.6], [-a - .1, -.85]], dark, { id: s > 0 ? 61 : 62, d: .05, size: .3 }); pen(k, S, [[-a, -.8], [-a + .42, -.8], [-a + .42, .8], [-a, .8]], .018, { even: true, d: .035 }) } if (s > 0) patchOn?.(k, S); else flagOn?.(k, S); return S },
    fore(k, b, s, bent) {
      const S = A.fore(k, b, s, bent); elbow(k, S, s, dark ?? m); if (dark) { patch(k, S, [[.08, -.95], [.2, -1.15], [.29, -1.5], [.29, 1.5], [.2, 1.15], [.08, .95], [-.42, .85], [-.56, .6], [-.56, -.6], [-.42, -.85]], dark, { id: s > 0 ? 61 : 62, d: .03, size: .3 }); pen(k, S, [[.06, .85], [-.42, .85], [-.56, .5], [-.56, -.5], [-.42, -.85], [.06, -.85]], .018, { even: true, d: .035 }) }
      const y = -b + .36; pen(k, S, [[y, 0], [y, PI], [y, 2 * PI]], .02, { even: true, seg: 6 }); for (const h of [.09, .24]) button(k, S, y - h, -1.9, { m: stud, r: .7 }); return S
    },
    torso(k) {
      const S = cloth(k, bloused(fat), { m, n: 22, seg: 1.6, id: 65, folds: BODYFOLDS, open: true }); shirtNeck(k, S, { m: shirt })
      foldCollar(k, S, ...openCollar({ neck: 2.62, start: [1.84, .07], tip: [1.56, .48], fall: .36 }), { m, off: .06, h: .035 })
      pen(k, S, [[1.72, -.1], [.9, -.1], [0, -.1]], .018, { even: true }); loops(k, S, { m, stud })
      const pads = [1, -1].map(side => softPocket(k, S, 1.46, .64, { side, w: 16.5, h: 18, deep: 2.4, turn: .34, flap: .46, slant: 1, m, stud, studs: [[-5.4, 1.9], [5.4, 1.9]] }))
      pen(k, S, [[2.0, PI], [1.0, PI], [0, PI]], .018, { even: true }); strap(k, S, [[.2, 0], [.2, PI], [.2, 2 * PI]], 4.4, { m, h: .4, d: .75, seg: 10 }); return padded(S, pads)
    },
    pelvis(k) {
      const S = cloth(k, skirt(long, .07, fat), { m, n: 22, seg: 1.6, id: 65, folds: [[-.16, .9, .8, .1, .04, .09, .6], [-.6, 2.5, .8, .25, .045, .1], [-.66, -2.4, .8, -.25, .045, .1], [-.95, .1, .7, .1, .03, .1]] })
      pen(k, S, [[-.1, -.1], [-.6, -.1], [-long + .01, -.1]], .018, { even: true }); pen(k, S, [[-.1, PI], [-.7, PI], [-long + .01, PI]], .018, { even: true }); const pads = [1, -1].map(side => softPocket(k, S, -.3, .74, { side, w: 16.5, h: 16.5, deep: 3, turn: .03, flap: .4, slant: .8, m, stud, edge: dark, studs: [[-5.4, 1.8], [5.4, 1.8]] })); return padded(S, pads)
    },
  }
}
/** The tall laced boots of the parachute troops: shafts with a row of laces, a cap over the toes. y: their upper end, from the knee. For trousers({ wear: jumpBoots() }). */
export const jumpBoots = ({ m = 'frame', y = 1.5, lace = 'ink' } = {}) => Object.assign((k, b) => {
  const S = cloth(k, [[y - .16, 0, .33, .35, .38, 2], [y, 0, .35, .37, .4, 2], [y + .3, .0, .325, .345, .385, 2], [b - .36, .01, .3, .33, .36, 2], [b - .12, .02, .27, .29, .3, 2], [b, .02, .2, .22, .22, 2]], { m, n: 16, seg: 1.6, id: 74, folds: [[-b + .4, PI, 1.2, .08, .02, .07, .5]] })
  k.mirror(() => pen(k, S, [[-y, .34], [-b + .1, .34]], .022, { even: true })); k.one(() => { const n = 6; for (let i = 0; i < n; i++) { const h = -y - .08 - i * (b - y - .16) / (n - 1); pen(k, S, [[h, -.3], [h - .03, 0], [h, .3]], .034, { m: lace, even: true, seg: 1, d: .03 }) } })
}, { foot: k => ankle(k, { m, id: 74 }), boots: { shaft: 0, id: 74 } })
/** The jump trousers: a bulging pocket with two press studs outside on each thigh, tapes around the leg that hold it down, their ends loose, canvas on the knees, bloused over tall laced boots. dark: the canvas, null for none. knife: fn(k), the trench knife strapped to the right calf. */
export const jumpTrousers = ({ m = 'main', dark = 'panel', band = 'trim', boot: shoe = 'frame', y = 1.5, knife = null } = {}) => {
  const B = jumpBoots({ m: shoe, y }), T = trousers({ m, fat: .05, to: y - .04, puff: .07, boots: { m: shoe, lace: 'ink' }, wear: Object.assign((k, b, s, S) => {
    if (dark && S) { patch(k, S, [[.3, -.95], [.3, .95], [-.62, .85], [-.7, 0], [-.62, -.85]], dark, { id: 63, d: .055, size: .4 }); pen(k, S, [[.2, .95], [-.62, .85], [-.7, 0], [-.62, -.85], [.2, -.95]], .016, { even: true, d: .06 }) } B(k, b)
    if (knife && s < 0) { hang(k, S, -.5, 1.5, () => knife(k), { off: .4 }); for (const h of [-.62, -1.24]) strap(k, S, [[h, 1.5 - PI], [h, 1.5], [h, 1.5 + PI]], 1.3, { m: shoe, h: .3, d: h < -1 ? .2 : .1, seg: 9 }) }
  }, { foot: B.foot, boots: B.boots }) })
  return { ...T, thigh(k, a, s) {
    const S = T.thigh(k, a, s); if (dark) { patch(k, S, [[-a + .62, -.85], [-a + .66, 0], [-a + .62, .85], [-a - .2, .95], [-a - .2, -.95]], dark, { id: 63, d: .055, size: .4 }); pen(k, S, [[-a, -.92], [-a + .62, -.85], [-a + .66, 0], [-a + .62, .85], [-a, .92]], .016, { even: true, d: .06 }) }
    const v0 = 1.5, high = softPocket(k, S, -.42, v0, { w: 19, h: 25, deep: 4.2, flap: .3, slant: 1, corner: 3.4, m, edge: dark, studs: [[-6.4, 1.9], [6.4, 1.9]] })
    if (band) { tieTape(k, S, -1.02, { m: band, high, y0: -.42, v0, v: 1.5 }) } return S
  } }
}

// ================================================================ webbing and gear
/** The cartridge belt of 1923: ten pockets for clips, five on each side, each with a pointed flap and a snap, a web belt with two brass ends in front. n: 6 with { pw: 9.4, ph: 17, pd: 4 }: the belt of the BAR man. */
export function cartridgeBelt(k, S, { m = 'trim', n = 10, pw = 7.1, ph = 8.6, pd = 2.7, y = BELT, metal = 'metal' } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 6.4, { m, h: .5, d: .25, seg: 10 })
  lay(k, S, y, 0, () => { for (const s of [1, -1]) box(k, s * 1.35, 0, 0, .75, 5.9, .6, metal, .1); for (const q of [1.5, -1.5]) box(k, 0, q, .2, 2.4, .8, .6, metal, .1) }, { off: .75 })
  let L = 0, was = null; for (let i = 0; i <= 48; i++) { const p = S(S.to(y), i / 48 * 2 * PI); if (was) L += Math.hypot(...sub(p, was)); was = p } L /= CM
  const step = Math.min((pw + .35) / L, .4 / (n / 2 - 1))
  for (const s of [1, -1]) for (let i = 0; i < n / 2; i++) lay(k, S, y, around(S, y, s * ((5 + pw / 2) / L + i * step)), () => k.at(0, ph / 2 - .3, 0, () => {
    sack(k, pw - .2, ph, pd, { m, e: 5, top: .98, low: .94, n: 10 }); const w = pw / 2; plate(k, [[-w, .7], [w, .7], [w, -ph * .36], [0, -ph * .6], [-w, -ph * .36]], pd * .94, .6, m, .15); box(k, 0, .3, 0, pw - .2, .8, pd + .3, m, .15); snap(k, 0, -ph * .42, pd * .94 + .6, { m: metal, r: .85 })
  }), { off: .5 })
}
/** The hook of thick wire that carries a pouch in the eyelets of a belt. */
const wire = (k, m = 'metal') => { k.at(0, 1.6, .6, () => k.lathe([[0, -2.6], [.38, -2.6], [.38, 2.6], [0, 2.6]], { axis: 'x', n: 5, m })); for (const x of [-2.4, 2.4]) box(k, x, .6, .3, .7, 2.4, .7, m, 0) }
/** The water bottle in its cover of 1910, hooked to the belt: two flaps with a snap each, the dark cap above. at: where on the belt, .25 is the left hip, .5 the back (the manual: left rear). mark: the letters US in black. */
export const canteen = (k, S, { m = 'trim', at = .36, cap = 'ink', drop = .22, mark = true } = {}) => hang(k, S, BELT - drop, around(S, BELT, at), () => {
  wire(k); k.at(0, -1.4, 0, () => {
    k.at(0, 0, 0, () => sack(k, 14.2, 18, 8.6, { m, e: 2.5, top: .58, low: .82, n: 14 })); k.at(0, -.4, 4.3, () => { k.lathe([[2.3, -1.6], [2.3, 2.2], [2, 2.7], [0, 2.8]], { n: 10, m: cap }); k.lathe([[3.1, -1.8], [2.6, .2]], { n: 10, m: cap }) })
    k.mirror(() => { plate(k, [[.35, -.6], [3.6, -1], [5.4, -4.4], [5.2, -8.4], [3.4, -10], [1.2, -9.4], [.35, -6]], 8.0, .7, m, .15); snap(k, 3.2, -7.8, 8.7) }); plate(k, [[-.3, -9.6], [.3, -9.6], [.3, -17.6], [-.3, -17.6]], 8.2, .3, 'ink', 0)
    if (mark) flatWork(k, (x, y, d) => { const q = Math.min(.96, Math.abs(x) / 7.1), z = 1 - q ** 2.5; return { p: [x, y, 4.3 + 4.45 * z ** .4 + d], n: unit([Math.sign(x) * q ** 1.5, 0, z ** .6]) } }).text('US', 0, -13.4, 3.1, 'ink', .3, { w: .62, gap: .6, thick: .16 })
  })
}, { off: .9 })
/** The bandage pouch of 1942 with its wide flap (the manual: right front). */
export const firstAid = (k, S, { m = 'trim', at = -.15, drop = .24, off = .9 } = {}) => hang(k, S, BELT - drop, around(S, BELT, at), () => { wire(k); k.at(0, -.6, 0, () => { sack(k, 11.6, 7.6, 3.4, { m, e: 6, top: .98, low: .94, n: 10 }); plate(k, [[-5.9, .6], [5.9, .6], [5.9, -2.6], [4, -4.8], [-4, -4.8], [-5.9, -2.6]], 3.2, .6, m, .15); snap(k, 0, -3.1, 3.8) }) }, { off })
/** The pistol belt of 1936: a web belt with three rows of eyelets and a flat buckle, for pouches on wire hooks. */
export function pistolBelt(k, S, { m = 'trim', y = BELT, metal = 'metal', n = 7 } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 5.8, { m, h: .5, d: .3, seg: 10 })
  k.one(() => { for (let i = 0; i < n * 2; i++) lay(k, S, y, around(S, y, (i < n ? 1 : -1) * (.075 + (i % n) * .4 / n)), () => { for (const q of [1.8, 0, -1.8]) k.at(0, q, 0, () => k.lathe([[.3, .02], [0, .03]], { axis: 'z', n: 6, m: 'ink' })) }, { off: .83 }) })
  lay(k, S, y, 0, () => { plate(k, [[-3.6, -2.9], [3.6, -2.9], [3.6, 2.9], [-3.6, 2.9]], 0, .5, metal, .1); plate(k, [[-2.2, -1.7], [2.2, -1.7], [2.2, 1.7], [-2.2, 1.7]], .4, .4, m, 0); box(k, 0, 0, .6, 1, 4.6, .8, metal, .1) }, { off: .8 })
}
/** The pouch for three long magazines of the .45 submachine gun on the belt: three narrow cells side by side on one sheet of canvas, each with its own flap, pointed below, and a snap. */
export const smgCase = (k, S, { m = 'rubber', at = .13, h = 27 } = {}) => hang(k, S, BELT + .2, around(S, BELT, at), () => {
  plate(k, [[-7.5, .6], [7.5, .6], [7.5, -h], [-7.5, -h]], 0, .7, m, .15); box(k, 0, -.1, .3, 14, 1, 3, m, .3)
  for (const x of [-4.75, 0, 4.75]) k.at(x, 0, .5, () => { sack(k, 4.4, h - .5, 3.1, { m, e: 4.5, top: .99, low: .97, n: 10 }); plate(k, [[-2.3, .5], [2.3, .5], [2.3, -5.4], [0, -8], [-2.3, -5.4]], 3.05, .55, m, .12); snap(k, 0, -5.3, 3.6, { r: 1.05 }) })
}, { off: 1.0 })
/** The pouch of the wire cutters of 1938: narrow, with a pointed flap, on the belt. */
export const cutterPouch = (k, S, { m = 'trim', at = -.25 } = {}) => hang(k, S, BELT - .16, around(S, BELT, at), () => { wire(k); k.at(0, -.6, 0, () => { sack(k, 9, 21, 3.6, { m, e: 5, top: .98, low: .8, n: 10 }); plate(k, [[-4.7, .6], [4.7, .6], [4.7, -3.4], [0, -7], [-4.7, -3.4]], 3.5, .6, m, .15); snap(k, 0, -4.6, 4.1) }) }, { off: .9 })
/** The hand axe of 1910, its head in a canvas cover on the belt, the handle down. */
export const handAxe = (k, S, { m = 'trim', at = -.36, wood = 'frame' } = {}) => hang(k, S, BELT - .16, around(S, BELT, at), () => { wire(k); k.at(0, -1, 0, () => {
  plate(k, [[-4.6, 0], [4.8, 0], [7.4, 1], [7.8, -9.4], [4.4, -8], [-4.6, -8]], .4, 3.4, m, .4); plate(k, [[-1.4, .4], [2.6, .4], [2.6, -6.6], [.6, -8.2], [-1.4, -6.6]], 3.7, .5, m, .1); snap(k, .6, -5.4, 4.2); k.at(-1.2, 0, 2, () => k.tube([[0, -7, 0], [.3, -18, 0], [-.4, -27, 0], [.6, -34, 0]], 1.35, { m: wood, n: 7, step: 2 }))
}) }, { off: .9 })
/** A canvas bag for charges with a wide flap and two tabs, slung over the right shoulder to the left hip (flip: the other way). T: the trunk, for its strap. */
export const chargeBag = (k, S, { m = 'trim', at = .27, w = 27, h = 25, d = 9 } = {}) => hang(k, S, BELT - .06, around(S, BELT, at), () => {
  sack(k, w, h, d, { m, e: 5, top: .96, low: .95, n: 14 }); plate(k, [[-w / 2 - .4, .8], [w / 2 + .4, .8], [w / 2 + .4, -h * .5], [w / 2 - 2, -h * .58], [-w / 2 + 2, -h * .58], [-w / 2 - .4, -h * .5]], d * .92, .8, m, .25); k.at(0, .2, d * .46, () => k.box(w * .95, 1.5, d * .92, { m, b: .5 }))
  for (const x of [-w * .25, w * .25]) { box(k, x, -h * .55, d + .5, 2.4, h * .34, .6, m, .1); box(k, x, -h * .68, d + .8, 3.4, 2.4, .7, 'metal', .1) }
}, { off: 2.2 })
/** The web sling of a bag in one piece, from the left hip over the right shoulder and down across the back. flip: the other way. */
export const slingStrap = (k, S, { m = 'trim', w = 3.8, d = .9, flip = false } = {}) => { const f = flip ? 1 : -1; overShoulder(k, S, [[.0, -1.5 * f], [.3, -.95 * f], [.78, -.3 * f], [1.36, .32 * f], [1.84, .84 * f], { x: .62 * f, z: .24 }, { x: .67 * f, z: -.04 }, { x: .6 * f, z: -.33 }, [1.9, 2.5 * f], [1.55, 2.78 * f], [1.08, 3.3 * f], [.52, 3.95 * f], [.0, 4.66 * f]], w, { m, h: .45, d, seg: 4 }) }
/**
 * Where the four ends of the suspenders meet the belt of a man who stoops or turns, because his belt does not go along with his chest. bow, chest: as in his bones. note(k, S) in belt() of soldier() remembers the places on the belt, to(k) in chest() gives them as the chest sees them, for the option to of suspenders(): [[front left, front right], [rear left, rear right]], each [point, the way it faces].
 */
export const beltEnds = ({ bow = 0, chest = 0 }, { x = .5, y = -.02, rear = .4 } = {}) => {
  const turn = new Matrix4().makeRotationFromEuler(new Euler(bow, -chest, 0, 'YXZ')); let R
  return {
    note(k, S) { const u = S.to(y); R = [x * .96, PI + rear].map(v => [1, -1].map(s => [S(u, v * s, .8 * CM), S.normal(u, v * s).map((q, i) => q + S(u, v * s, .8 * CM)[i])].map(p => new Vector3(...p).applyMatrix4(k.m)))) },
    to(k) { const M = k.m.clone().multiply(turn).invert(); return R.map(r => r.map(([p, q]) => { const [a, b] = [p, q].map(w => w.clone().applyMatrix4(M).toArray()); return [a, unit(sub(b, a))] })) },
  }
}
/** The web suspenders of 1936, which carry the belt: wide over the shoulders, narrow with a buckle in front, crossed behind. to: where their ends meet the belt, from beltEnds(), for a man who stoops or turns. top: how high on the shoulder they lie, lower for a broad collar. */
export function suspenders(k, S, { m = 'trim', x = .5, to, top = 2.22 } = {}) {
  // a narrow end along places of the chest and then, free of it, to the belt
  const end = (pts, s, [E, o], n = 9) => {
    const L = Array.from({ length: n + 1 }, (_, i) => { const [y, v] = line(pts, i / n), u = S.to(y); return [S(u, v * s, .5 * CM), S.normal(u, v * s)] }).filter(([p]) => Math.hypot(...sub(p, E)) > .3 && p[1] > E[1] + .12), [p, q] = L[L.length - 1]
    for (let i = 1; i < 4; i++) { const t = i / 3; L.push([p.map((w, j) => lerp(w, E[j], t) + q[j] * .5 * CM * Math.sin(t * PI)), unit(q.map((w, j) => lerp(w, o[j], t)))]) } ribbon(k, L, 2.6 * CM, .5 * CM, { m })
  }
  if (to) [1, -1].forEach((s, i) => { end([[1.0, x + .02], [.5, x], [.06, x * .96]], s, to[0][i]); end([[1.0, PI], [.5, PI + .22], [.05, PI + .4]], s, to[1][i]) })
  k.mirror(() => {
    if (!to) { strap(k, S, [[.06, x * .96], [.5, x], [1.0, x + .02]], 2.6, { m, h: .5, d: .5, seg: 3 }); strap(k, S, [[1.0, PI], [.5, PI + .22], [.05, PI + .4]], 2.6, { m, h: .5, d: .5, seg: 3 }) }
    strap(k, S, [[.95, x + .02], [1.5, x * 1.2], [1.95, x * 1.7], [top, 1.42], [2.0, 2.2], [1.6, 2.62], [1.0, PI - .02]], 4.8, { m, h: .5, d: .6, seg: 3 })
    lay(k, S, .95, x + .02, () => { box(k, 0, 1.5, 0, 5.8, .8, 1, 'metal', 0); box(k, 0, -1.5, 0, 4.4, .8, 1, 'metal', 0); for (const q of [1, -1]) box(k, q * 2.4, 0, 0, .8, 3.4, 1, 'metal', 0) }, { off: .7 })
  })
}
/** The pouch for two magazines of the carbine, on the belt: a rounded flap with one snap. */
export const carbinePouch = (k, S, { m = 'trim', at = .1 } = {}) => hang(k, S, BELT + .3, around(S, BELT, at), () => { sack(k, 9.2, 11.6, 4, { m, e: 5, top: .98, low: .94, n: 10 }); plate(k, [[-4.8, .7], [4.8, .7], [4.8, -4.6], [2.8, -6.8], [-2.8, -6.8], [-4.8, -4.6]], 3.8, .7, m, .15); snap(k, 0, -5.2, 4.5) }, { off: 1.0 })
/** The field bag of 1936, the musette of the airborne: a square canvas bag, a flap with two web tabs and buckles, on the back or at the hip. In centimetres from the middle of its upper edge. */
export const fieldBag = (k, { m = 'trim' } = {}) => { sack(k, 29, 27, 10, { m, e: 7, top: .97, low: .96, n: 14 }); k.at(0, .2, 5, () => k.box(28.4, 1.4, 10, { m, b: .4 })); plate(k, [[-14.8, .9], [14.8, .9], [15, -13], [13, -15.4], [-13, -15.4], [-15, -13]], 9.6, .8, m, .25); k.mirror(() => { box(k, 8.4, -12.5, 10.4, 2.6, 15, .5, m, 0); box(k, 8.4, -16.4, 10.8, 3.8, 2.6, .8, 'metal', .1); box(k, 12.8, .8, 4.4, 2.6, 2.8, 1, 'metal', .1) }) }
/** A coil of thin rope at the belt of a parachutist: loose round loops, each a little turned, bound together above: n loops, l long, w wide, in centimetres from the place where it hangs. */
export const ropeCoil = (k, { m = 'trim', n = 5, l = 25, w = 13 } = {}) => {
  for (let i = 0; i < n; i++) { const a = [.1, -.13, .03, .2, -.05, -.22, .14][i % 7], b = [1, .9, 1.05, .82, .96, .88, 1.02][i % 7], z = .8 + i * .62; k.at(0, 0, z, () => k.tube(Array.from({ length: 12 }, (_, j) => { const q = j / 11 * 2 * PI, s = Math.sin(q), c = Math.cos(q); return [s * w * .5 * b * (1 - .25 * c), (c - 1) * l * .5 * b, Math.sin(q * 2 + i) * .5] }), .54, { m, n: 4, step: 1 }), [0, 0, a]) }
  for (let i = 0; i < 3; i++) k.at(0, -1.2 - i * 1.0, .8 + (n - 1) * .31, () => k.lathe([[1.75, -.5], [2.2, 0], [1.75, .5]], { n: 10, m }), [0, 0, i * .12 - .1], [.95, 1, (n * .31 + .9) / 2])
}
/** The T-handled shovel of 1910 in its web cover, hung on the belt by a wire hook, the handle down. */
export const shovel1910 = (k, { m = 'trim', wood = 'frame' } = {}) => {
  plate(k, [[-3, 2], [3, 2], [8.6, 0], [9.2, -11], [7, -18], [2.6, -21.4], [-2.6, -21.4], [-7, -18], [-9.2, -11], [-8.6, 0]], 0, 2.2, m, .5); plate(k, [[-9.3, -4], [9.3, -4], [9.4, -7], [-9.4, -7]], 2, .5, m, 0); box(k, 0, -5.5, 2.4, 3.4, 2.4, .8, 'metal', .1)
  k.at(0, 0, 1.4, () => { k.lathe([[1.5, -45], [1.5, -19]], { n: 9, m: wood }); k.at(-5.6, -45.6, 0, () => k.lathe([[0, 0], [1.5, .3], [1.75, 5.6], [1.5, 10.9], [0, 11.2]], { axis: 'x', n: 9, m: wood })) })
}
/** The trench knife M3 in its scabbard, in centimetres: the guard at y = 0, the grip of leather rings up. */
export const trenchKnife = (k, { m = 'rubber', grip = 'frame', steel = 'metal' } = {}) => { plate(k, [[-1.8, .4], [1.8, .4], [1.8, -14], [.6, -18.6], [-.6, -18.6], [-1.8, -14]], .3, 1.6, m, .3); box(k, 0, .8, .2, 5.4, .8, 2, steel, .1); k.at(0, 1, 1.2, () => k.lathe([[1.35, 0], [1.6, 5], [1.3, 9.6]], { n: 8, m: grip })); k.at(0, 10.6, 1.2, () => k.lathe([[0, .9], [1.5, .8], [1.5, 0]].reverse(), { n: 8, m: steel })) }
/** The leather holster of 1916 for the .45 pistol, on the belt: a long flap with a stud, narrow below. */
export const holster = (k, S, { m = 'frame', at = -.24 } = {}) => hang(k, S, BELT - .14, around(S, BELT, at), () => { wire(k); k.at(0, -.4, 0, () => { plate(k, [[-6.2, 0], [5.2, 0], [5.6, -9], [2.4, -16], [1.8, -25], [0, -27], [-3.4, -26], [-4.2, -16], [-6.4, -9]], .3, 3.6, m, .8); plate(k, [[-6.5, .9], [5.5, .9], [5.9, -8], [3.4, -12.6], [-.4, -14.4], [-4, -12.6], [-6.8, -8]], 3.6, .7, m, .3); snap(k, -.4, -12, 4.3, { m: 'metal', r: .8 }); box(k, -.6, -20, 3.4, 6.4, 1.2, .6, m, 0) }) }, { off: .9 })
/** The small web pouch for two magazines of the pistol. */
export const pistolPouch = (k, S, { m = 'trim', at = .12 } = {}) => hang(k, S, BELT + .26, around(S, BELT, at), () => { sack(k, 9.4, 12, 2.8, { m, e: 5, top: .98, low: .94, n: 10 }); plate(k, [[-4.9, .7], [4.9, .7], [4.9, -4], [2.6, -6], [-2.6, -6], [-4.9, -4]], 2.7, .6, m, .15); snap(k, 0, -4.6, 3.3) }, { off: 1.0 })
/** The bag of the assault gas mask M7 by itself, black rubber cloth, its mouth rolled shut and clipped: at a place of hang(). */
export const assaultMask = (k, { m = 'metal', web = 'trim' } = {}) => { sack(k, 28, 28, 8, { m, e: 5, top: .9, low: .94, n: 14 }); k.at(0, .4, 4.2, () => k.lathe([[0, -14], [2.2, -13.8], [2.5, 0], [2.2, 13.8], [0, 14]], { axis: 'x', n: 8, m })); for (const x of [-9.5, 9.5]) { box(k, x, -.8, 5.4, 2.4, 5, 2.6, web, .2); box(k, x, -3.2, 7.6, 2.8, 1.2, .8, 'metal', .1) } }
/** The bag of the assault gas mask M7, high on the breast; a web strap around the neck and one around the body hold it. */
export function maskBag(k, S, { m = 'metal', web = 'trim', at = .04, y = 1.5 } = {}) {
  k.mirror(() => strap(k, S, [[y - .1, .56], [1.86, .66], [2.2, 1.2], [2.3, 2.0], [2.3, PI]], 3.2, { m: web, h: .4, d: .15, seg: 4 })); strap(k, S, [[y - .95, .5], [y - .98, PI], [y - .95, 2 * PI - .5]], 3.2, { m: web, h: .4, d: 1.1, seg: 8 })
  hang(k, S, y, at, () => assaultMask(k, { m, web }), { off: 1.4 })
}
/** The short bayonet M1 (or the long one of 1942) in its olive scabbard, in centimetres: the guard at y = 0, the grip up. The ring looks to +X. */
export const bayonet = (k, { m = 'rubber', grip = 'ink', steel = 'metal', l = 27 } = {}) => {
  plate(k, [[-1.7, -.6], [1.7, -.6], [1.6, -l + 3], [.6, -l], [-.6, -l], [-1.6, -l + 3]], .4, 1.7, m, .3); box(k, 0, -1.6, .2, 4, 2.6, 2.2, steel, .2); box(k, .6, .2, .5, 6.2, .8, 1.6, steel, .1); plate(k, [[-1.5, .6], [1.5, .6], [1.6, 5], [1.35, 9.6], [-1.35, 9.6], [-1.4, 4]], .2, 2.3, grip, .5); box(k, 0, 10.4, .3, 3, 1.8, 2.1, steel, .3)
}
/**
 * The haversack of 1928, packed light: narrow and long, a flap with bound edges that comes down over it, on the flap the round-edged pouch of the meat can with its own flap and snap. shovel: the T-handled one in its carrier, hung from the flap, its handle down. blade: the bayonet at the left side, its grip at the shoulder.
 */
export const haversack = (k, S, { m = 'trim', shovel = true, blade = true, wood = 'frame', y = 1.88 } = {}) => hang(k, S, y, PI, () => {
  sack(k, 27, 37, 8.6, { m, top: .92, low: .82, n: 14 }); k.at(0, .1, 4.2, () => k.box(25, 1.6, 8.4, { m, b: .5 }))
  plate(k, [[-12.6, .8], [12.6, .8], [13.4, -8], [13.4, -25], [11, -28.4], [-11, -28.4], [-13.4, -25], [-13.4, -8]], 8.4, .8, m, .25)
  // the straps that bind the sides
  for (const s of [1, -1]) for (const h of [-9, -20]) { box(k, s * 13.0, h, 1.6, 1.1, 2.4, 7, m, 0); box(k, s * 13.4, h, 4.0, 1.2, 3.4, 1.6, 'metal', .1) }
  k.at(0, -2.4, 9, () => { sack(k, 18.4, 17, 4, { m, e: 5, top: .98, low: .9, n: 12 }); plate(k, [[-9.8, .7], [9.8, .7], [9.8, -5.2], [7.4, -7.4], [2.2, -9], [-2.2, -9], [-7.4, -7.4], [-9.8, -5.2]], 3.9, .7, m, .2); snap(k, 0, -7, 4.6, { r: 1.2 }) })
  if (shovel) k.at(0, -20.5, 9.8, () => k.at(0, 0, 0, () => shovel1910(k, { m, wood }), [.05, 0, 0]))
  if (blade) k.at(-14.6, -5, 3.6, () => k.at(0, 0, 0, () => bayonet(k), [0, -PI / 2 + .25, .03]))
}, { off: 1 })
/** The straps of the haversack: over the shoulders, down the breast to the belt, a buckle on each, and a second strap that runs back under the arm. S: the trunk. */
export function packStraps(k, S, { m = 'trim', x = .56, w = 4.4, side = true } = {}) {
  k.mirror(() => {
    strap(k, S, [[.06, x * .94], [.9, x], [1.7, x * 1.25], [2.2, 1.45], [2.0, 2.2], [1.72, 2.66]], w, { m, h: .5, d: .7, seg: 3 }); if (side) strap(k, S, [[.98, x + .06], [.72, 1.2], [.42, 1.9], [.26, 2.5]], 2.4, { m, h: .45, d: .6, seg: 3 })
    lay(k, S, .98, x, () => { box(k, 0, 1.7, 0, w + 1.4, .7, 1, 'metal', 0); box(k, 0, -1.7, 0, w + 1.4, .7, 1, 'metal', 0); for (const s of [1, -1]) box(k, s * (w / 2 + .5), 0, 0, .7, 3.6, 1, 'metal', 0) }, { off: .8 })
  })
}
/** A cotton bandolier for the rifle: one soft band with six pockets sewn side by side, a clip in each, their mouths at its upper edge, on a thin strap from his left shoulder to his right hip. flip: the other way. d: how far off the cloth. */
export function bandolier(k, S, { m = 'trim', flip = false, d = 1.1, w = 9.6, n = 6, deep = 2.1 } = {}) {
  const f = flip ? -1 : 1, P = [[2.1, 1.08 * f], [1.76, .74 * f], [1.3, .3 * f], [.8, -.24 * f], [.42, -.84 * f], [.2, -1.42 * f]], B = [[2.1, 1.08 * f], [2.27, 1.5 * f], [1.9, 2.3 * f], [1.2, PI * f], [.55, 4.0 * f], [.2, 4.86 * f]]
  strap(k, S, B, 2.2, { m, h: .3, d, seg: 4 })
  const mid = t => line(P, t), at = (t, x, h) => { const [y, v] = mid(t), [y1, v1] = mid(Math.min(1, t + .01)), [y0, v0] = mid(Math.max(0, t - .01)), u = S.to(y), r = Math.hypot(...sub(S(u, v + .02), S(u, v - .02))) / .04, g = unit([(v1 - v0) * r, y1 - y0, 0]), c = Math.abs(g[0]) < 1e-9 ? 1 : Math.sign(g[0]), yy = y + g[0] * c * x * CM, vv = v - g[1] * c * x * CM / r, e = S.to(yy); return S(e, vv, (d + h) * CM) }
  const N = 5, ps = Array.from({ length: n * N + 1 }, (_, i) => i / (n * N)), swell = p => { const q = (p * n) % 1; return Math.sqrt(Math.max(0, 1 - Math.abs(q * 2 - 1) ** 3)) }, qs = [0, .06, .3, .62, .92, 1]
  k.one(() => surf(k, (p, q) => { const e = Math.min(1, Math.min(q, 1 - q) / .14), z = swell(p); return at(p, (q - .5) * w * (p === 0 || p === 1 ? .55 : 1 - .05 * (1 - z)), q === 0 || q === 1 ? -.4 : .35 + deep * z * (.35 + .65 * Math.sqrt(e)) * (1.1 - .35 * q)) }, { m, ps, qs, turn: f > 0 }))
  // the seams between the pockets, and the flap of each
  const run = (a, b, h, th) => ribbon(k, a.map((_, i) => { const p = at(a[i], b[i], h), n1 = S.normal(S.to(mid(a[i])[0]), mid(a[i])[1]); return [p, n1] }), th * CM, .001, { m: 'ink' })
  for (let i = 1; i < n; i++) run([i / n, i / n, i / n], [-w * .42, 0, w * .42], .75, .28); for (let i = 0; i < n; i++) run([.08, .3, .5, .7, .92].map(q => (i + q) / n), [w * .2, w * .13, w * .11, w * .13, w * .2], deep + .55, .24)
}
/** The fragmentation grenade Mk 2 in centimetres, its middle at 0: cast iron cut into blocks by grooves both ways, five rows of eight, the lever down its side, the ring. m: its body, top: the fuze. */
export const mk2 = (k, { m = 'rubber', top = 'metal' } = {}) => {
  const R = [[-4.5, 1.3], [-3.3, 2.35], [-1.7, 2.85], [0, 2.95], [1.6, 2.65], [3.1, 1.95]], r = y => { let i = 0; while (i < 4 && R[i + 1][0] < y) i++; return lerp(R[i][1], R[i + 1][1], (y - R[i][0]) / (R[i + 1][0] - R[i][0])) }, at = (a, y, d) => [Math.sin(a) * (r(y) + d), y, Math.cos(a) * (r(y) + d)], n = 8, w = PI / n
  k.lathe([[0, -4.5], ...R.map(([y, x]) => [x - .35, y]), [1.3, 4]], { n, m: 'ink' })
  k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + w, c = w * .84, y0 = R[j][0] + .12, y1 = R[j + 1][0] - .12, o = [at(a - c, y0, .1), at(a + c, y0, .1), at(a + c, y1, .1), at(a - c, y1, .1)], q = [at(a - w, y0 - .1, -.34), at(a + w, y0 - .1, -.34), at(a + w, y1 + .1, -.34), at(a - w, y1 + .1, -.34)]; k.quad(...o, unit([Math.sin(a), -.3 + .15 * j, Math.cos(a)])); for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; k.quad(q[e], q[f], o[f], o[e]) } } })
  k.lathe([[1.2, 3.3], [1.5, 3.7], [1.4, 5.6], [0, 5.8]], { n: 8, m: top }); k.tube([[.2, 6.1, 0], [2.3, 5.9, 0], [3.6, 3, 0], [3.8, -1.4, 0]], .5, { m: top, n: 4, step: 2 }); k.at(-1.6, 5, 1.2, () => k.lathe([[1.1, -.2], [1.5, 0], [1.1, .2]], { axis: 'z', n: 10, m: top }))
}

// ================================================================ badges for the shoulder: patchOn of a jacket. S is the upper arm. The slot glass is their clean colour: green, blue
/** The Fourth Infantry Division: four green ivy leaves, one to each point of a khaki square that stands on its corner, their stems together in the middle. */
export const ivy = (k, S, { cloth: c = 'trim', leaf = 'rubber', y = -.3, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, y, v), L = [[0, .5], [.3, .9], [1.2, .75], [1.05, 1.5], [1.6, 2.0], [.95, 2.3], [.7, 2.75], [0, 3.95], [-.7, 2.75], [-.95, 2.3], [-1.6, 2.0], [-1.05, 1.5], [-1.2, .75], [-.3, .9]]
  B.area([[0, 4.7], [4.7, 0], [0, -4.7], [-4.7, 0]], c, .12); for (let i = 0; i < 4; i++) { const q = Math.cos(i * PI / 2), w = Math.sin(i * PI / 2), at = ([a, b]) => [a * q - b * w, a * w + b * q]; B.area(L.map(at), leaf, .2, { from: at([0, 1.9]) }); B.stroke([[0, .1], [0, 3.2]].map(at), .18, c, .26) }
}
/** The 82nd Airborne Division: two white letters A, back to back with round outer legs, in a blue disc on a red square; above it the bent blue tab with AIRBORNE. */
export const allAmerican = (k, S, { red = 'panel', blue = 'glass', white = 'glow', y = -.3, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, y, v), arc = (r, a, b, n, y0 = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [Math.sin(t) * r, y0 + Math.cos(t) * r] })
  B.area([[-2.9, 3], [2.9, 3], [2.9, -3.1], [-2.9, -3.1]], red, .12); B.area(arc(2.15, 0, 2 * PI, 18).slice(0, -1), blue, .2)
  for (const e of [1, -1]) { B.stroke([[.3 * e, 1.6], [.3 * e, -1.7]], .34, white, .28); B.stroke([[.3 * e, 1.55], [.8 * e, 1.4], [1.25 * e, .95], [1.52 * e, .3], [1.58 * e, -.4], [1.42 * e, -1.1]], .36, white, .28); B.stroke([[.3 * e, -.25], [1.55 * e, -.25]], .32, white, .28) }
  B.area([...arc(10.0, -.31, .31, 6, -4.9), ...arc(8.3, .31, -.31, 6, -4.9)], blue, .12, { from: [0, 4.25] }); B.text('AIRBORNE', 0, 4.25, 1.05, white, .2, { bend: 9.15, w: .56, gap: .2, thick: .2 })
}
/** The flag of the landing on the right sleeve S: 13 stripes and 48 stars, the stars to the rear, as it was then (never turned around as today). */
export const sleeveFlag = (k, S, { red = 'panel', white = 'glow', blue = 'glass', y = -.36, v = -PI / 2 } = {}) => {
  const w = 11, h = 7, r = h / 13, B = sewn(k, S, y, v, { flip: true })
  B.area([[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]], white, .12); for (let i = 0; i < 13; i += 2) { const q = h / 2 - r * (i + .5), x = i < 7 ? -w / 2 + 4.4 : -w / 2; B.stroke([[x, q], [w / 2, q]], r, red, .28) }
  B.area([[-w / 2, h / 2], [-w / 2 + 4.6, h / 2], [-w / 2 + 4.6, h / 2 - r * 7], [-w / 2, h / 2 - r * 7]], blue, .28); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const x = -w / 2 + .38 + j * .55, q = h / 2 - .36 - i * .61; B.area([[x, q + .17], [x + .17, q], [x, q - .17], [x - .17, q]], white, .36) }
}
/** The blue diamond of the Rangers with RANGERS and its edge in gold. gold: a slot, its light tone is taken (an orange gives a gold). */
export const rangers = (k, S, { blue = 'glass', gold = 'trim', y = -.3, v = -PI / 2 } = {}) => {
  const B = sewn(k, S, y, v), d = (a, b, m, q) => B.area([[-a, 0], [0, -b], [a, 0], [0, b]], m, q), lit = fn => toned(k, { [gold]: [gold, 'light'] }, fn); lit(() => d(5.1, 3.2, gold, .12)); d(4.35, 2.65, blue, .2); lit(() => B.text('RANGERS', 0, 0, 1.25, gold, .28, { w: .54, gap: .22, thick: .2 }))
}
/** The one chevron of a private first class, khaki on dark cloth, worn on both arms: rankOn of a jacket. */
export const chevron = (k, S, { m = 'trim', dark = 'ink', y = -.82, v = -PI / 2 } = {}) => { const B = sewn(k, S, y, v), V = (w, o) => [[-w, -1.5 + o], [0, 1.5 + o], [w, -1.5 + o]]; B.stroke(V(4.0, 0), 2.0, dark, .12); B.stroke(V(3.7, .05), .85, m, .2) }
