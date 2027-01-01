// The clothes, the webbing and the gear of the British army of World War II, for every British model: battledress of its patterns, denims, smock, jerkin, helmets with their nets, the web equipment of 1937, badges on the sleeve, tools.
// Measured on museum pieces and on photographs of men who wear it. As in people.js, clothes are drawn in the units of the man and gear in centimetres.
// The colours are free, but every tool starts from this order: main the serge, panel the helmet and dark green things, trim webbing, frame wood, hair and brown leather, metal steel and black leather, rubber red (badges), glass brass, accent the skin.
import { Vector3, Euler, Quaternion } from 'three'
import { cover } from '../../beasts.js'
import { fin, lerp, unit, cross, sub, dot } from '../../forms.js'
import { headShape } from './body.js'
import { surf, chinStrap, cloth, coats, trousers, wraps, shell, round, lay, hang, strap, pen, patch, button, sack, ribbon, around, guns, trunk, skirt, cm, CM, BELT } from './people.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x)
/** Begins a shape of one surface for k.tri and k.quad. id: shapes with the same id have no line of the pen between them. */
const free = (k, m, fn, id) => { if (id !== undefined && !k.held) k.piece = id - 1; k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() }) }
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
export const flat = (k, pts, z, h, m, b = Math.min(.3, h * .3)) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A box whose upper edge is at y: w wide, h high, from z on d thick. */
export const block = (k, x, y, z, w, h, d, m, b = .2, rot) => k.at(x, y - h / 2, z + d / 2, () => k.box(w, h, d, { m, b }), rot)
export const stud = (k, x, y, z, m = 'glass', r = .85) => k.at(x, y, z, () => k.lathe([[r, 0], [r * .8, .4], [0, .5]], { axis: 'z', n: 7, m }))
/** A buckle of the webbing: a flat frame of brass with the strap through it. */
export const buckle = (k, x, y, z, w = 3.6, m = 'glass', web = 'trim', rot) => k.at(x, y, z, () => { k.at(0, 0, .3, () => k.box(w, 2.5, .6, { m, b: 0 })); k.at(0, 0, .7, () => k.box(w - 1.3, 1.1, .4, { m: web, b: 0 })) }, rot)

// ================================================================ his stance
/** For soldier({ more }): sets each foot where it stands ([how far to its own side, how far in front, how far it turns out]; all from the middle of the man, both feet with plain numbers) and leans hips and shoulders against each other. tilt: the hip above the standing leg goes up, lean: the shoulders to a side, turn: the hips around. */
export const stance = ({ left, right, tilt = 0, lean = 0, turn = 0 } = {}) => r => {
  const L = r.p.legs; for (const [l, f] of [[L[0], left], [L[1], right]]) if (f) { l.to = [l.s * f[0], f[1]]; if (f[2] !== undefined) l.yaw = l.s * f[2] }
  r.p.hips.rotation.z = tilt; r.p.chest.rotation.z = lean; const step = r.p.hips; if (turn) { const was = r.p.step; r.p.step = (...a) => { const s = was(...a); step.rotation.y += turn; return s } }
}

// ================================================================ his face
/** Two thin lines on the forehead of a tired man, drawn after face(k) with the same who. All the rest, creases and beard, is in face() itself: its options tired and beard. */
export const weary = (k, { who = 'a', m = 'ink', lines = 1 } = {}) => cm(k, () => {
  const H = headShape(who), on = (x, y, d) => { const p = H.front(x, y); return [x, y, p[2] + d] }
  const line = (pts, w) => free(k, m, () => { const P = pts.map(([x, y]) => on(x, y, .09)); for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], t = unit(sub(b, a)), s = unit(cross([Math.sign(a[0]) * .4, 0, 1], t)), e = j => w * .5 * Math.sin(PI * clamp(j / (P.length - 1), .12, .88)), q = [a.map((x, j) => x + s[j] * e(i)), a.map((x, j) => x - s[j] * e(i)), b.map((x, j) => x - s[j] * e(i + 1)), b.map((x, j) => x + s[j] * e(i + 1))]; k.quad(...q, [Math.sign(a[0]) * .3, 0, 1]) } })
  if (lines) for (const s of [1, -1]) line([[1.7, 12.3], [2.9, 11.9], [4.1, 11.9], [4.9, 12.3]].map(([x, y]) => [x * s, y]), .07 * lines)
})

// ================================================================ the helmets
/** A net of square mesh over a helmet H, in the colour of its cords and without lines of the pen: n cords each way. id: that of the shell. */
export const mesh = (k, H, { m = 'main', n = 9, w = .3, d = .16, id = 77, step = 2.3 } = {}) => {
  // the place on the shell above a point of a grid that lies over the crown: far from the middle it runs down the side
  const at = (x, z) => { const a = Math.atan2(x, z), r = Math.hypot(x, z), R = 12.6, t = clamp(Math.asin(clamp(r / R / 1.42, 0, 1)) / (PI / 2) * 1.02 + r / R * .26, 0, .985), q = H.normal(a, t); return [H(a, t).map((e, i) => e + q[i] * d), q, r / R] }, lim = 1.36 * 12.6
  free(k, m, () => { for (let i = -n; i <= n; i++) for (const f of [0, 1]) { const o = i / n * lim * .97, l = Math.sqrt(Math.max(0, lim * lim - o * o)), N = Math.max(3, Math.round(l * 2 / step)); let was = null; for (let j = 0; j <= N; j++) { const s = -l + 2 * l * j / N, [p, q] = f ? at(o, s) : at(s, o), [g] = f ? at(o + .1, s) : at(s, o + .1), x = unit(sub(g, p)).map(e => e * w / 2); if (was) { const A = [was.p.map((e, c) => e + was.x[c]), was.p.map((e, c) => e - was.x[c]), p.map((e, c) => e - x[c]), p.map((e, c) => e + x[c])], c = cross(sub(A[2], A[0]), sub(A[3], A[1])); if (dot(c, q) < 0) A.reverse(); k.quad(...A, [was.q, was.q, q, q]) } was = { p, q, x } } } }, id)
}
/** Narrow strips of brown and green sacking knotted into the net, each with a loose end: [angle, height t from the crown 0 to the rim 1, length, turn, slot]. */
export const RAGS = Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, t = .16 + .76 * ((i * .618 + .13) % 1) ** .75; return [a, t, 3.4 + (i * 7 % 5) * .5, .5 + Math.sin(i * 3.7) * 1.1, ['main', 'panel', 'main', 'main', 'trim'][i % 5]] })
export const rags = (k, H, list = RAGS, id) => { list.forEach(([a, t, l, turn, m], n0) => {
  const at = (p, q) => { const s = (p - .4) * l, bend = Math.sin(p * 4 + n0) * .5, w = [.45, .75, .5, .7, .3][Math.round(p * 4)] * (q * 2 - 1), x = s * Math.cos(turn) - (w + bend) * Math.sin(turn), y = s * Math.sin(turn) + (w + bend) * Math.cos(turn), aa = a + x / (8 + 4 * t), tt = clamp(t - y / 19, .03, .985), h = H.normal(aa, tt), lift = .42 + .4 * bell((p - .4) * 6) + (p > .75 ? (p - .75) * 3.4 : 0) + .3 * (1 - Math.abs(q * 2 - 1)); return H(aa, tt).map((e, j) => e + h[j] * lift) }
  surf(k, at, { m, ps: 4, qs: 2, id })
}) }
/** The strap of the helmet: an elastic web band that lies against the cheeks and under the chin. x, y, z: where it leaves the liner. */
export const chin = (k, { m = 'trim', x = 8.3, y = 14.6, z = -.2, w = 1.7, up = false } = {}) => {
  const P = up ? [[x, y, z], [x + .6, y + 1.6, 5], [6.4, 18.6, 11.4], [0, 19.2, 13.4]] : [[x, y, z], [7.9, 9.4, 1.4], [5.8, 3.6, 4.8], [2.6, 1.0, 6.6], [0, .5, 7.0]], N = 10, sm = t => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? [-c[0], c[1], c[2] - .4]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)) }
  k.mirror(() => ribbon(k, Array.from({ length: N + 1 }, (_, i) => { const p = sm(i / N); return [p, unit([p[0], (p[1] - 10) * .3, p[2] * .55])] }), w, .3, { m }));
}
/** The Mk II, the flat dish: a bowl of 29 by 31 cm over all with a brim that dips at the sides. net: the slot of a net, rag: true or a list of rags, strap: 'chin' or 'up' (over the brim). */
export const mk2 = (k, { m = 'panel', net = null, rag = false, strap: st = 'chin', web = 'trim', tilt = .06, id = 77 } = {}) => { let H; cm(k, () => {
  H = shell(k, { top: 29, e: 2.12, z: -.6, tilt, bend: 1.3, m, id, bead: .35, size: a => [round(19.8, 19.4, 19)(a), round(11.2, 10.4, 11.4)(a)], rim: a => [round(17.7, 16.8, 16.6)(a), round(4.3, 3.9, 4.3)(a)] })
  if (net) mesh(k, H, { m: net, id }); if (rag) rags(k, H, Array.isArray(rag) ? rag : RAGS, id); if (st === 'up') chin(k, { m: web, y: 15.6, up: true }); else if (st) chinStrap(k, { m: web, y: 15.5, x: 8.8 })
}); return H }
/** The Mk III of 1944: deeper, level all around, its small brim falls towards the neck. */
export const mk3 = (k, { m = 'panel', net = null, rag = false, strap: st = 'chin', web = 'trim', tilt = .03, id = 77 } = {}) => { let H; cm(k, () => {
  H = shell(k, { top: 29.8, e: 2.5, z: -.8, tilt, m, id, bead: .35, size: a => [round(19.4, 18.8, 18.4)(a), round(11.9, 11.1, 12.7)(a)], rim: a => [round(17.5, 15.4, 13.4, 12.6, 12.6)(a), round(1.9, 1.5, 1.4, 1.7, 2.1)(a)] })
  if (net) mesh(k, H, { m: net, id }); if (rag) rags(k, H, Array.isArray(rag) ? rag : RAGS, id); if (st === 'up') chin(k, { m: web, y: 13.6, up: true }); else if (st) chinStrap(k, { m: web, y: 13.6, x: 8.6 })
}); return H }

// ================================================================ the battledress
const TRUNK = 65, ARM = s => (s > 0 ? 61 : 62)
/** The trunk in a blouse: loose over the chest, it hangs over the belt a little before the band draws it in. It ends at the root of the neck, as trunk() does. */
export const blouseShape = (fat = .05) => [...trunk(fat).slice(0, 3), ...[[-2.06, -.02, .93, .5, .55, 2.2], [-1.8, -.02, 1.05, .6, .6, 2.4], [-1.4, 0, 1.06, .72, .63, 2.5], [-.95, .02, 1.03, .76, .63, 2.5], [-.5, .02, 1.0, .75, .63, 2.45], [-.2, .02, .99, .74, .63, 2.4], [-.04, .02, .93, .68, .58, 2.3], [.08, .02, .88, .64, .55, 2.3]].map(([y, z, w, f, b, e]) => [y, z, w + fat, f + fat, b + fat, e])]
const BLOUSEFOLDS = [[1.5, 1.25, .8, .7, .05, .12], [1.48, -1.25, .8, -.7, .05, .12], [1.05, 1.15, .7, .5, .035, .1, 0], [1.05, -1.15, .7, -.5, .035, .1, 0], [.5, 1.3, .7, -.5, .05, .11], [.46, -1.3, .7, .5, .05, .11], [.3, .62, .5, -.7, .05, .1, .7], [.27, -.66, .5, .7, .05, .1, .7], [.2, .3, .4, .5, .035, .08, 0], [.34, 2.4, .8, -.5, .055, .12], [.32, -2.4, .8, .5, .055, .12], [.24, 3.0, .5, .3, .045, .1, .8], [1.3, 2.2, .7, .6, .045, .11, .7], [1.3, -2.2, .7, -.6, .045, .11, .7]].map(([y, v, a, b, deep, ...r]) => [y, v, a, b, deep * .55, ...r])
/** The surface S with its folds: what is sewn flat on the cloth goes along with every fold. For cover(). */
export const folded = S => Object.assign((u, v, d = 0) => { const n = S.normal(u, v); return (S.out ?? S)(u, v).map((x, i) => x + n[i] * d) }, { to: S.to, y: S.y, at: S.at, axes: S.axes, normal: S.normal, n: S.n })
/** What of the strokes of a painted cloth falls on a piece that is sewn on it: paint: a list of [slot, corners [y, v]], cut: the outline of the piece, [y, v], without hollows. d: how far off the cloth, id: that of the piece. */
const painted = (k, S, paint, cut, { id, d = .05, size = .4 } = {}) => {
  const turn = (() => { let s = 0; cut.forEach((p, i) => { const q = cut[(i + 1) % cut.length]; s += p[1] * q[0] - q[1] * p[0] }); return Math.sign(s) })()
  for (const [slot, pts] of paint) for (const o of [-2 * PI, 0, 2 * PI]) {
    let P = pts.map(([y, v]) => [y, v + o]); for (let i = 0; i < cut.length && P.length; i++) { const A = cut[i], B = cut[(i + 1) % cut.length], side = ([y, v]) => turn * ((B[1] - A[1]) * (y - A[0]) - (B[0] - A[0]) * (v - A[1])), Q = []; P.forEach((p, j) => { const q = P[(j + 1) % P.length], a = side(p), b = side(q); if (a >= 0) Q.push(p); if (a >= 0 !== b >= 0) { const t = a / (a - b); Q.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]) } }); P = Q }
    P = P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .006 }); if (P.length > 2) patch(k, S, P, slot, { id, d, size })
  }
}
/** A patch pocket sewn flat on the cloth, a flap over its upper part: y [top, bottom], v [from, to], flap: how much of it the flap covers, point: how much longer the flap is in its middle, pleat: the box pleat down its middle, stud: its button or null. h: how far it stands off, n: how finely it follows the folds, paint: the strokes of a camouflaged cloth, [slot, corners]. */
export const patchPocket = (k, S, [y1, y0], [v0, v1], { m = 'main', flap = .3, point = .2, pleat = false, stud: st = null, h = .024, n = 4, id = 86, paint = null } = {}) => {
  const F = folded(S), a = S.to(y1), b = S.to(y0), f = lerp(a, b, flap), c = (v0 + v1) / 2, no = i => { if (paint && !k.held) k.piece = i - 1 }; no(id)
  cover(k, F, { u: [a, b], v: [v0, v1], h, m, b: .012, na: n, nb: n, sink: .02, worn: false }); if (pleat) for (const s of [-.1, .1]) pen(k, S, [[lerp(y1, y0, flap + .04), c + s * (v1 - v0)], [y0 + .03, c + s * (v1 - v0)]], .018, { even: true, d: h + .012, seg: 5 })
  // the paint of the cloth runs on over the pocket and its flap
  if (paint) painted(k, S, paint, [[y1 - .01, v0 + .01], [y1 - .01, v1 - .01], [y0 + .01, v1 - .01], [y0 + .01, v0 + .01]], { id, d: h + .012 }); no(id + 1)
  cover(k, F, { u: [a - .02, q => f + (b - a) * point * (1 - Math.abs(q * 2 - 1))], v: [v0 - .02, v1 + .02], h: h + .024, m, b: .014, na: 2, nb: n, sink: .015, worn: false })
  if (paint) { const e = lerp(y1, y0, flap), g = e - (y1 - y0) * point; painted(k, S, paint, [[y1 + .01, v0 - .01], [y1 + .01, v1 + .01], [e, v1 + .01], [g + .015, c], [e, v0 - .01]], { id: id + 1, d: h + .036 }) }
  if (st) button(k, S, lerp(y1, y0, flap + point * .35), c, { m: st, r: .85, d: h + .03 })
}
/** A button of brown horn or pressed stuff, as on the leather jerkin: a broad disc with a raised rim and a hollow with four holes. In centimetres of its radius r. */
export const hornButton = (k, S, y, v, { m = 'frame', r = 1.3, d = .02 } = {}) => lay(k, S, y, v, () => { k.lathe([[r, 0], [r, .45], [r * .84, .62], [r * .68, .4], [0, .4]], { axis: 'z', n: 10, m }); k.one(() => { k.lathe([[0, 0], [0, 0]], { m: 'ink' }); for (const x of [-1, 1]) for (const h of [-1, 1]) { const a = x * r * .22, b = h * r * .22, e = r * .1; k.quad([a - e, b - e, .47], [a + e, b - e, .47], [a + e, b + e, .47], [a - e, b + e, .47]) } }) }, { d })
/** How high the cloth S lies at the distance r from the middle of the neck, in the direction a (0 the front). */
const lies = (S, a, r) => { let lo = 0, hi = S.n * .5; for (let i = 0; i < 14; i++) { const c = (lo + hi) / 2, p = S(c, a); if (Math.hypot(p[0], p[2]) < r) lo = c; else hi = c } return S((lo + hi) / 2, a)[1] }
/**
 * The collar of the blouse: short and soft, it stands a little at the nape and falls over, its points in front. S: the cloth below, on which it comes to lie. gap: half the angle it stays open, high: where its upper edge is in front and at the nape, w: how deep it falls, drop: how much longer its points are,
 * out: how far it falls outwards, off: how far it stands off the neck in front, spread: how far its two points lie apart when it is hooked shut (an angle).
 */
export const softCollar = (k, { S = null, m = 'main', gap = .5, drop = .26, high = [2.34, 2.6], out = .13, h = .035, id, w = .25, off = .04, tip = .1, spread = 0 } = {}) => {
  const at = (p, q, d = 0) => { const g = gap + spread * p, a = lerp(g, 2 * PI - g, q), s = Math.sin(a), c = Math.cos(a), e = bell(Math.min(q, 1 - q) / .12), back = (1 - c) / 2, r = lerp(.405 + off * (1 - back), .5 + out + .02 * e, p ** .85) + d, z = .01 + c * r * .95 + e * p * tip, y = lerp(high[0], high[1], back ** .8) - p * (w + drop * e) + .05 * Math.sin(p * PI); return [s * r * 1.02, Math.max(y, S && p > .3 ? lies(S, Math.atan2(s * r * 1.02, z), Math.hypot(s * r * 1.02, z)) + .012 + d * .6 : -9), z] }
  surf(k, (p, q) => at(p, q, h), { m, ps: 5, qs: 22, id, turn: true }); surf(k, (p, q) => at(p, q, 0), { m, ps: 2, qs: 18, id })
  surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: 22, id, turn: true }); for (const q of [0, 1]) surf(k, (p, r) => at(p, q, h * r), { m, ps: 5, qs: 1, id, turn: q === 0 })
}
/** The V of an open neck: the shirt without a collar, and the skin at the pit of the throat. to: how far down it goes, w: half its width at the top (an angle). */
export const openNeck = (k, S, { shirt = 'trim', to = 1.86, w = .5, skin = 'accent', deep = 2.08 } = {}) => {
  const V = (top, end, wide, h, m) => cover(k, S, { u: [S.to(top), S.to(end)], v: [q => -wide * (1 - q) - .015, q => wide * (1 - q) + .015], h, m, b: 0, na: 4, nb: 3, sink: .02, worn: false }); V(2.34, to, w, .022, shirt); if (skin) V(2.38, deep, w * .82, .036, skin)
}
/**
 * The blouse of the battledress. pattern: 1937 and 1940 have hidden buttons and a pleat in the pockets of the breast, 1942 (the plain one) shows its buttons and has no pleats. buttons: true shows them with any pattern. neck: 'open' (the hook undone, the shirt shows), 'closed', or null for a neck of your own (then to: where its front is shut).
 * folds: more of them. m: serge, stud: buttons, shirt: its slot, badges(k, S, s): what is sewn on each sleeve, straps: false leaves out the shoulder straps, over(k, S): what comes on the trunk before the webbing.
 */
export const blouse = ({ m = 'main', pattern = 1940, neck = 'open', stud: st = 'frame', shirt = 'trim', fat = .05, badges, straps = true, buttons = pattern > 1941, over, folds = [], to = neck === 'open' ? 1.86 : 2.3 } = {}) => {
  const B = coats.battledress({ m, stud: st, fat }), plain = pattern > 1941, shown = buttons
  return { ...B,
    upper(k, a, s, bent) { const S = B.upper(k, a, s, bent); badges?.(k, S, s); return S },
    torso(k) {
      const S = cloth(k, blouseShape(fat), { m, n: 26, seg: 2, id: TRUNK, folds: [...BLOUSEFOLDS, ...folds.map(([y, v, a, b, deep, ...r]) => [y, v, a, b, deep * .6, ...r])] })
      if (neck === 'open') openNeck(k, S, { shirt, to }); if (neck) softCollar(k, neck === 'open' ? { S, m, gap: .5 } : { S, m, gap: .02, spread: .17, drop: .2, high: [2.37, 2.6], off: 0, tip: .04 })
      // the front, left over right: its edge, and the seam beside it
      cover(k, folded(S), { u: [S.to(to), S.to(-.02)], v: [-.075, .115], h: .026, m, b: .012, na: 8, nb: 2, sink: .02, worn: false }); if (!shown) pen(k, S, [[to - .1, .075], [1, .075], [.05, .075]], .014, { even: true, d: .042 })
      if (shown) for (const y of [2.08, 1.68, 1.28, .88, .48]) if (y < to) button(k, S, y, .01, { m: st, r: 1.0, d: .04 }); if (neck === 'open') button(k, S, 2.0, .2, { m: st, r: .9, d: .05 })
      k.mirror(() => {
        patchPocket(k, S, [1.7, .86], [.27, .97], { m, pleat: !plain, stud: shown ? st : null })
        if (straps) shoulderStrap(k, S, { m, stud: st })
      })
      over?.(k, S); return S
    },
    pelvis(k) { return cloth(k, [[-.06, .02, .9 + fat, .65 + fat, .56 + fat, 2.3], [.02, .02, .93 + fat, .68 + fat, .59 + fat, 2.3], [.26, .02, .93 + fat, .67 + fat, .6 + fat, 2.3], [.3, .02, .9 + fat, .63 + fat, .56 + fat, 2.3]], { m, n: 22, id: 67 }) },
  }
}
/** The plain strap on a shoulder of the blouse, buttoned beside the collar. Under k.mirror. */
export const shoulderStrap = (k, S, { m = 'main', stud: st = 'frame', w = 5 } = {}) => { strap(k, S, [[2.27, 1.5], [2.14, 1.52], [1.98, 1.54]], w, { m, h: .4, d: .12 }); button(k, S, 2.26, 1.46, { m: st, r: .7, d: .012 }) }
/** The web anklet, 13 cm high, two short straps with buckles of brass on the outer side: wraps.anklets of people.js in the measures of the British one. For trousers({ wear }). y: where it comes out of the trousers. */
export const anklets = ({ m = 'trim', strap: st = m, metal = 'glass', y = 1.72 } = {}) => wraps.anklets({ m, strap: st, metal, y, edge: [.9, -1.6, -1.7] })
/**
 * The trousers of the battledress: wide, with the large pocket for the map on the front of the left thigh, the small one with pleats for the bandage below the belt on the right, one pocket behind on the right; they fall over the anklets. plain: the pattern of 1942 with buttons that show, pockets: false leaves out the two at the belt, which a long coat hides.
 * more(k, s, S): what is strapped to a thigh (s: 1 the left, -1 the right one). wear: another thing around the leg (then to: where the trousers end).
 */
export const serge = ({ m = 'main', anklet = 'trim', metal = 'glass', boot: bt = 'metal', plain = false, stud: st = 'frame', more, wear, to = 1.8, puff = .11, fat = .045, pockets = true } = {}) => {
  const T = trousers({ m, fat, to, puff, wear: wear ?? anklets({ m: anklet, metal }), boots: { m: bt, shaft: wear ? 0 : 1.6 } })
  return { ...T,
    seat(k) {
      const S = T.seat(k); if (!pockets) return S; patchPocket(k, S, [-.36, -.9], [-.92, -.4], { m, flap: .3, point: .12, stud: plain ? st : null, h: .03 }); for (const v of [-.74, -.58]) pen(k, S, [[-.58, v], [-.86, v]], .016, { even: true, d: .045 })
      patchPocket(k, S, [-.5, -1.1], [PI + .3, PI + .95], { m, flap: .26, point: .1, stud: plain ? st : null, h: .03 }); return S
    },
    thigh(k, a, s) { const S = T.thigh(k, a, s); if (s > 0) { patchPocket(k, S, [-.24, -1.62], [-.42, 1.22], { m, flap: .2, point: .24, stud: plain ? st : null, h: .03 }) } more?.(k, s, S); return S },
  }
}

/** The denim overalls that are worn over the battledress for dirty work: the same cut in thin cotton that has faded, a size too large and full of creases. The blouse; options as blouse(). */
export const denim = (o = {}) => blouse({ fat: .1, stud: 'metal', buttons: true, folds: [[.9, .5, .5, .9, .04, .08], [.86, -.55, .5, -.9, .04, .08], [.7, 1.6, .5, .4, .05, .09], [.66, -1.7, .5, -.4, .05, .09], [1.0, 2.7, .6, .8, .045, .09], [.9, -2.7, .6, -.8, .045, .09], [.1, 1.0, .35, .4, .05, .08], [.08, -1.0, .35, -.4, .05, .08], [1.9, .75, .4, 1.0, .03, .07], [1.88, -.8, .4, -1.0, .03, .07]], ...o })
/** The trousers of the denims; options as serge(). */
export const denimLegs = (o = {}) => serge({ fat: .08, puff: .13, to: 1.76, stud: 'metal', ...o })

// ================================================================ badges on the sleeve
/** What is sewn on the outer side of an upper sleeve (s: 1 the left one, -1 the right one) and bends with it. Returns { cloth(points, slot), lines(list, w, slot) } with places in centimetres around the point y below the shoulder: x towards the back of the arm (text: as it is read), y up. d: how far off the cloth. Things with the same id have no line of the pen between them. */
export const sewn = (k, S, s, y, { v = -PI / 2, text = false, id } = {}) => {
  const F = folded(S), c = S.at(S.to(y)), R = Math.hypot(...sub(S(S.to(y), v), c.slice(0, 3))) / CM, at = ([x, h]) => [y + h * CM, v + x * (text ? s : 1) / R], place = (p, d) => { const [h, a] = at(p), u = S.to(h); return [F(u, a, d), S.normal(u, a)] }
  return {
    cloth: (pts, m, { d = .012, size = .17, id: i = id } = {}) => patch(k, S, pts.map(at), m, { d, size, id: i }),
    lines: (list, w, m, { d = .02, id: i = id } = {}) => free(k, m, () => { for (const L of list) for (let j = 0; j + 1 < L.length; j++) { const [a, b] = [L[j], L[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2], N = Math.max(1, Math.ceil(l / 2.4)), P = q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; for (let e = 0; e < N; e++) { const p = P(e / N), q = P((e + 1) / N), C = [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]].map(o => place(o, d)), t = cross(sub(C[1][0], C[0][0]), sub(C[2][0], C[0][0])); if (dot(t, C[0][1]) < 0) C.reverse(); k.quad(...C.map(o => o[0]), C.map(o => o[1])) } } }, i),
  }
}
// Capital letters as strokes, 4 wide and 6 high
export const LETTERS = (() => { const U = [[0, 6], [0, 0]], O = [[1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0]], D = [[0, 0], [0, 6], [2.6, 6], [4, 4.6], [4, 1.4], [2.6, 0], [0, 0]], P = [[0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]; return { A: [[[0, 0], [2, 6], [4, 0]], [[.8, 2.2], [3.2, 2.2]]], B: [U, P, [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]], C: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1]]], D: [D], E: [[[4, 6], [0, 6], [0, 0], [4, 0]], [[0, 3], [3, 3]]], F: [[[4, 6], [0, 6], [0, 0]], [[0, 3], [3, 3]]], G: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.8], [2.4, 2.8]]], H: [U, [[4, 0], [4, 6]], [[0, 3], [4, 3]]], I: [[[2, 0], [2, 6]]], J: [[[4, 6], [4, 1], [3, 0], [1, 0], [0, 1]]], K: [U, [[4, 6], [0, 2.4]], [[1.4, 3.6], [4, 0]]], L: [[[0, 6], [0, 0], [4, 0]]], M: [[[0, 0], [0, 6], [2, 2.6], [4, 6], [4, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]], O: [O], P: [U, P], Q: [O, [[2.4, 1.8], [4.4, -.6]]], R: [U, P, [[2.2, 3], [4, 0]]], S: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3], [3, 3], [4, 2], [4, 1], [3, 0], [1, 0], [0, 1]]], T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]], U: [[[0, 6], [0, 1], [1, 0], [3, 0], [4, 1], [4, 6]]], V: [[[0, 6], [2, 0], [4, 6]]], W: [[[0, 6], [1, 0], [2, 4], [3, 0], [4, 6]]], X: [[[0, 6], [4, 0]], [[0, 0], [4, 6]]], Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]], Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]] } })()
/** The arched title of a regiment or a corps at the top of the sleeve, with its name in letters: text, m: its ground, letters: their slot, w: how long it is, high: how high its letters are. */
export const title = (k, S, s, { text = '', m = 'rubber', letters = 'trim', y = .1, w = 9.4, high = 1.45, id = 92 } = {}) => {
  const B = sewn(k, S, s, y, { text: true, id }), sag = x => -((x / w * 2) ** 2) * 1.5, h = high / 2 + .5, n = 8; B.cloth([...Array.from({ length: n + 1 }, (_, i) => { const x = (i / n - .5) * w; return [x, h + sag(x)] }), ...Array.from({ length: n + 1 }, (_, i) => { const x = (.5 - i / n) * (w - .3); return [x, -h + sag(x)] })], m)
  const wide = c => (c === ' ' ? 3 : c === 'I' ? 2.4 : c === 'M' || c === 'W' ? 6.6 : 5.6), full = [...text].reduce((a, c) => a + wide(c), 0), q = (w - 1.2) / full; let x = -(w - 1.2) / 2; const L = []
  for (const c of text) { const g = wide(c) * q; if (c !== ' ') { const x0 = x + g * .12, e = g * .76, mid = x + g / 2, tilt = -mid / w * 1.5 * 8 / w; for (const p of LETTERS[c] ?? []) L.push(p.map(([a, b]) => { const X = c === 'I' ? mid : x0 + a / 4 * e, Y = (b / 6 - .5) * high; return [X, Y + sag(mid) + (X - mid) * tilt] })) } x += g } B.lines(L, Math.min(.34, q * 1.5), letters)
}
/** The strips below the sign of the division, 5 cm by 1.3: scarlet for the infantry, red and blue for the engineers (m2: the half towards the front). n: how many. */
export const strips = (k, S, s, { m = 'rubber', m2 = null, n = 1, y = -.82, w = 5.2, h = 1.4, id } = {}) => { for (let i = 0; i < n; i++) { const B = sewn(k, S, s, y - i * .115, { id }), bar = (a, b, q) => B.cloth([[a, -h / 2], [b, -h / 2], [b, h / 2], [a, h / 2]], q); if (m2) { bar(-w / 2, 0, m2); bar(0, w / 2, m) } else bar(-w / 2, w / 2, m) } }
/** The sign of the 53rd (Welsh) Division: a red W on a bar, its arms with round ends and a full triangle between them, on khaki, with the two red bars of the second brigade below (brigade: how many). */
export const welshSign = (k, S, s, { m = 'rubber', ground = 'main', y = -.4, brigade = 2 } = {}) => {
  const B = sewn(k, S, s, y, { id: 91 }), h = -1.45 - brigade * 1.2; B.cloth([[-3.4, 4], [3.4, 4], [3.4, h - .5], [-3.4, h - .5]], ground, { id: 90 })
  B.cloth([[-2.75, 3], [-2.7, 3.25], [-2.45, 3.3], [-2.1, 2.95], [-1.0, .75], [0, 2.15], [1.0, .75], [2.1, 2.95], [2.45, 3.3], [2.7, 3.25], [2.75, 3], [2.65, 2.55], [1.55, .45], [2.7, .45], [2.7, -.2], [-2.7, -.2], [-2.7, .45], [-1.55, .45], [-2.65, 2.55]], m, { d: .02 }); for (let i = 0; i < brigade; i++) B.cloth([[-2.6, -1.05 - i * 1.2], [2.6, -1.05 - i * 1.2], [2.6, -1.65 - i * 1.2], [-2.6, -1.65 - i * 1.2]], m, { d: .02 })
}
/** What a commando wears on both sleeves: the title of the commandos and below it the sign of Combined Operations, a dark shape with a round top and on it in red an anchor, an eagle with spread wings, a submachine gun that points to the front, two bombs on a bar. For blouse({ badges }). m: its red, ground: its dark blue or black. */
export const commandoSigns = (k, S, s = 1, o = {}) => {
  if (typeof s === 'object') { o = s; s = 1 } const { m = 'rubber', ground = 'ink' } = o
  title(k, S, s, { text: 'COMMANDO', m: ground, letters: m, w: 8.4 })
  const B = sewn(k, S, s, -.5, { id: 91 }); B.cloth([...Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [-Math.cos(a) * 3.2, .5 + Math.sin(a) * 2.9] }), [3.2, -3.2], [-3.2, -3.2]], ground, { id: 90 })
  const red = P => B.cloth(P, m, { d: .02 }), both = P => { red(P); red(P.map(([x, y]) => [-x, y]).reverse()) }
  B.lines([[0, 1, 2, 3, 4, 5, 6].map(i => [Math.sin(i / 3 * PI) * .34, 2.55 + Math.cos(i / 3 * PI) * .34]), [[-.62, 1.8], [.62, 1.8]]], .2, m); red([[-.17, 2.2], [.17, 2.2], [.19, -2.4], [-.19, -2.4]])
  both([[0, 1.5], [.5, 1.62], [1.3, 1.6], [2.2, 1.35], [1.7, 1.1], [1.9, .95], [1.3, .75], [1.35, .6], [.4, .35], [0, .35]])
  red([[-2.55, .02], [-.75, .02], [-.7, .14], [1.0, .14], [1.15, 0], [2.4, -.35], [2.4, -.72], [1.2, -.36], [.75, -.3], [.62, -.72], [.36, -.72], [.4, -.3], [-.5, -.3], [-.55, -.95], [-.85, -.95], [-.8, -.3], [-1.25, -.2], [-1.35, -.62], [-1.6, -.6], [-1.5, -.18], [-2.55, -.18]])
  both([[.95, -1.15], [1.22, -.85], [1.5, -1.15], [1.5, -1.95], [1.32, -2.15], [1.45, -2.35], [1.0, -2.35], [1.13, -2.15], [.95, -1.95]]); red([[-1.55, -2.45], [1.55, -2.45], [1.55, -2.72], [-1.55, -2.72]])
}

// ================================================================ the web equipment of 1937
/** The belt, 5.7 cm wide: a hook of brass in front with a runner at each side. d: how far off the cloth, front: how much further in front, for a man who bends down, so that his blouse does not swallow it. */
export const belt37 = (k, S, { m = 'trim', metal = 'glass', d = .5, front = 0, y = BELT } = {}) => {
  const off = v => d + front * Math.max(0, Math.cos(v)) ** 1.5
  if (front) ribbon(k, Array.from({ length: 29 }, (_, i) => { const v = i / 28 * 2 * PI, u = S.to(y); return [S(u, v, off(v) * CM), S.normal(u, v)] }), 5.7 * CM, .6 * CM, { m }); else strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], 5.7, { m, h: .6, d, seg: 9 })
  lay(k, S, y, 0, () => { for (const s of [1, -1]) k.at(s * 1.75, 0, .2, () => k.box(1.2, 6, .8, { m: metal, b: .15 })); k.at(0, 0, .3, () => k.box(2.8, 2.7, .7, { m: metal, b: .2 })); k.at(0, 2.2, .1, () => k.box(2.2, 1.2, .3, { m: 'ink', b: 0 })); k.at(0, -2.2, .1, () => k.box(2.2, 1.2, .3, { m: 'ink', b: 0 })) }, { off: off(0) + .5 })
  for (const s of [1, -1]) { const v = around(S, y, s * .075); lay(k, S, y, v, () => k.box(1.1, 6.1, .6, { m: metal, b: .1 }), { off: off(v) + .55 }) }
}
/** One of the two large pouches: 23 high, 12.5 wide, 7 deep, a lid with a tab and a press stud, a buckle above it for brace and pack. Hang it on the trunk at y = .74, v = .56: its lower third is below the belt. */
export const pouch37 = (k, { m = 'trim', metal = 'glass' } = {}) => {
  sack(k, 12.8, 23, 7, { m, e: 9, top: 1, low: .97, n: 14 }); k.at(0, .3, 3.7, () => k.box(13.3, 1.1, 7.6, { m, b: .35 })); flat(k, [[-6.7, .8], [6.7, .8], [6.8, -6.4], [6.1, -7.2], [-6.1, -7.2], [-6.8, -6.4]], 7, .65, m); block(k, 0, -4.4, 7.6, 3, 5.4, .45, m, .1); stud(k, 0, -5.9, 8.0, metal, 1.05)
  k.at(0, -17.8, 7.35, () => k.box(12, .3, .3, { m: 'ink', b: 0 })); block(k, 0, 6.2, .6, 2.6, 6.2, .6, m, 0); buckle(k, 0, 3.6, 1.1, 3.8, metal, m)
}
/**
 * A strap that runs over a shoulder. pts: places [y, v] on the cloth, { x, z } on top of the shoulder, or { at, n } anywhere (n: the way it faces there). w, h, d: how wide, how thick, how far off the cloth, in centimetres; under: it leaves the cloth, so that its other face is seen too. No twist where the shoulder turns from front to back.
 */
export const overShoulder = (k, S, pts, w = 5, { m = 'trim', h = .5, d = .6, seg = 3, id, under = false } = {}) => {
  const P = pts.map(p => { if (p.n) return [p.at, unit(p.n)]; let u, v; if (Array.isArray(p)) { v = p[1]; u = S.to(p[0]) } else { v = Math.atan2(p.x, p.z); const y = lies(S, v, Math.hypot(p.x, p.z)); u = S.to(y) } const n = S.normal(u, v), q = S(u, v); return [q.map((e, i) => e + n[i] * d * CM), n] }), N = (P.length - 1) * seg
  const sm = (i, c) => { const s = i / seg, a = Math.min(P.length - 2, Math.floor(s)), f = s - a, g = j => P[clamp(j, 0, P.length - 1)][c], A = g(a - 1), B = g(a), C = g(a + 1), D = g(a + 2); return B.map((_, j) => .5 * (2 * B[j] + (C[j] - A[j]) * f + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * f * f + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * f ** 3)) }
  ribbon(k, Array.from({ length: N + 1 }, (_, i) => [sm(i, 0), unit(sm(i, 1))]), w * CM, h * CM, { m, id, under })
}
/** Where a place of a thing in his hand (in its centimetres) is in the frame of his chest: for a sling or a strap. hold: { place, rot } of the thing, grip: the place of it that lies there, bones: as given to soldier(). */
export const toChest = ({ place, rot }, { bow = .13, chest = .5 }, at, grip = [0, 0, 0]) => new Vector3(...at).sub(new Vector3(...grip)).multiplyScalar(CM).applyEuler(new Euler(...rot, 'YXZ')).add(new Vector3(...place)).applyQuaternion(new Quaternion().setFromEuler(new Euler(bow, -chest, 0, 'YXZ')).invert()).toArray()
/** The straps in front. pack: the pair that carries the small pack, 5 cm broad over the shoulder to the upper corner of the pack (corner), with a hook of brass above the pouch, and a narrow one from there under the arm to its lower corner; else only the braces, which cross behind and end at the height foot, under the belt. x: where they run in front (an angle). */
export const straps37 = (k, S, { m = 'trim', metal = 'glass', pack = true, x = .56, d = .9, low = .74, corner = [.6, 2.06, -.92], foot = 0 } = {}) => k.mirror(q => {
  strap(k, S, [[low, x], [1.0, x * .98], [1.26, x * .98]], 2.6, { m, h: .5, d, seg: 2 })
  overShoulder(k, S, pack ? [[1.24, x * .97], [1.62, x * 1.1], [1.95, x * 1.42], { x: .69, z: .26 }, { x: .73, z: -.02 }, { x: .75, z: -.34 }, { at: [(corner[0] + .75) / 2, corner[1] - .02, corner[2] + .26], n: [0, .9, -.4] }, { at: corner, n: [0, .75, -.66] }] : [[1.24, x * .97], [1.62, x * 1.1], [1.95, x * 1.42], { x: .66, z: .26 }, { x: .68, z: -.05 }, { x: .64, z: -.34 }, [1.86, 2.4], [1.42, 2.72], [.95, PI - .06]], 5, { m, h: .55, d: d + (q > 0 ? 0 : .3) })
  if (pack) { lay(k, S, 1.2, x * .98, () => { k.box(5.6, 1.5, .7, { m: metal, b: .1 }); k.at(0, -2.2, .1, () => k.box(3.4, 3.2, .6, { m: metal, b: .15 })); k.at(0, -2.2, .5, () => k.box(1.7, 1.3, .3, { m, b: 0 })) }, { off: d + .6 }); strap(k, S, [[1.06, x + .05], [.86, 1.05], [.64, 1.7], [.56, 2.3], [.54, 2.95]], 2.6, { m, h: .5, d: d - .25, seg: 3 })
    // the two braces come out below the pack, already crossed, and run down through the belt
    // the last bit leaves the blouse and goes in behind the belt, also on a man who bends
    const e = d - .4, y = BELT + .1, v = around(S, y, .61), n = S.normal(S.to(y), v), p = S(S.to(y), v)
    overShoulder(k, S, [[.66, around(S, .66, .538)], [.3, around(S, .3, .574)], [y, v], { at: p.map((c, i) => c + n[i] * (e - 2.7) * CM + [p[0] * .05, -.21, 0][i]), n }], 2.6, { m, h: .5, d: e, seg: 2 }) }
  else strap(k, S, [[.97, PI - .06], [.5, PI + .32], [foot, PI + .62]], 2.7, { m, h: .5, d: d + (q > 0 ? 0 : .3), seg: 3 })
})
/** The small carriers for five-round clips, for men who are no riflemen: a pair of pockets with a flap and a stud at each side of the buckle, above and in front of the belt. at: how far from the buckle. Draw them with belt(k, S). */
export const carriers37 = (k, S, { m = 'trim', metal = 'glass', at = .125, d = 1.1 } = {}) => { for (const s of [1, -1]) hang(k, S, BELT + .42, around(S, BELT, s * at), () => { block(k, 0, 1, 0, 14.6, 12.6, .7, m, .1); for (const x of [-3.7, 3.7]) k.at(x, 0, .6, () => { sack(k, 6.8, 10.6, 4.2, { m, e: 6, n: 10, top: .98, low: .94 }); k.at(0, .2, 2.2, () => k.box(7.2, .9, 4.6, { m, b: .3 })); flat(k, [[-3.6, .6], [3.6, .6], [3.6, -3.4], [0, -5.4], [-3.6, -3.4]], 4.2, .5, m, .1); stud(k, 0, -3.7, 4.7, metal, .8) }); block(k, 0, 5.6, .4, 2.6, 5.4, .6, m, 0); buckle(k, 0, 3.4, .8, 3.7, metal, m) }, { off: d }) }
/** The ends of the braces in front, where no large pouch covers them: they come through under the belt and hang down with their brass tips. */
export const frontEnds = (k, S, { m = 'trim', metal = 'glass', at = .125, l = 10, d = 1 } = {}) => { for (const s of [1, -1]) hang(k, S, BELT - .1, around(S, BELT, s * at), () => { block(k, 0, 0, 0, 2.6, l, .6, m, 0); block(k, 0, -l + 1.6, -.1, 2.8, 1.9, .9, metal, .1) }, { off: d, turn: s * .05 }) }
/** What hangs from the belt behind: the ends of the two braces, each with a buckle and a brass tip. out: how far they stand off below, for a man who sits. Draw it with belt(k, S). */
export const braceEnds = (k, S, { m = 'trim', metal = 'glass', l = 13, at = .11, d = 1.2, out = 0 } = {}) => { for (const s of [1, -1]) hang(k, S, BELT, around(S, BELT, .5 + s * at), () => k.at(0, 0, 0, () => { block(k, 0, 4.4, 0, 2.6, l, .6, m, 0); buckle(k, 0, -3.6, .4, 3.7, metal, m); block(k, 0, 4.4 - l + 1.6, -.1, 2.8, 1.8, .9, metal, .1) }, [-out, 0, s * .4]), { off: d }) }
/**
 * The large shovel as it is carried behind the small pack: the blade up behind the head, bent a little away from the neck, hollow, with a round end, the socket of the shaft riveted on its back; the shaft with its T handle hangs down to the thigh. In centimetres around the lower edge of the blade.
 * m: the blade, pale with dried mud, rim: its bare edge, wood: the shaft, mud: patches of earth on it, or null.
 */
export const bigShovel = (k, { m = 'trim', rim = 'metal', wood = 'frame', mud = 'main', lean = .24, out = .2 } = {}) => {
  // half its width and the way it bends at the height y: -13 its lower end, 22 its round tip
  const half = y => (y < 11 ? 9.6 + .3 * clamp((y + 13) / 24, 0, 1) : 9.9 * Math.sqrt(Math.max(0, 1 - ((y - 11) / 11) ** 2.3))), at = (p, q, d = 0) => { const y = -13 + 35 * (1 - (1 - p) ** 1.35), x = (q * 2 - 1) * half(y); return [x, y, .9 * (x / 9.6) ** 2 - .012 * Math.max(0, y) ** 1.5 * .3 + d] }
  k.at(0, -9, 0, () => k.at(0, 9, 0, () => {
    const ps = [0, .2, .4, .55, .68, .8, .9, .97, 1]; surf(k, (p, q) => at(p, q, .9), { m, ps, qs: 8, id: 95 }); surf(k, (p, q) => at(p, q, 0), { m, ps, qs: 8, turn: true, id: 95 })
    const edge = s => surf(k, (p, q) => at(p, s, .9 * (s ? 1 - q : q)), { m: rim, ps, qs: 1 }); edge(0); edge(1); for (const s of [0, 1]) surf(k, (p, q) => { const a = at(p, s, .95), b = at(p, s ? .955 : .045, .98); return s ? [0, 1, 2].map(j => lerp(b[j], a[j], q)) : [0, 1, 2].map(j => lerp(a[j], b[j], q)) }, { m: rim, ps, qs: 1, id: 96 })
    if (mud) free(k, mud, () => { const P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * PI, r = 1 + .13 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5); return [.36 + Math.sin(a) * .32 * r, .5 + Math.cos(a) * .36 * r] }), c = [.36, .5]; P.forEach((p, i) => { const q = P[(i + 1) % P.length], [A, B, C] = [c, p, q].map(([a, b]) => at(a, b, .97)); k.tri(A, B, C, [0, 0, 1]); k.tri(A, C, B, [0, 0, 1]) }) }, 95)
    flat(k, [[-2.3, -5], [2.3, -5], [2.2, 0], [1.2, 7.4], [0, 8.6], [-1.2, 7.4], [-2.2, 0]], 1, 1, rim, .3); for (const y of [-1, 4.4]) k.at(0, y, 2, () => k.lathe([[.8, 0], [.6, .4], [0, .5]], { axis: 'z', n: 7, m }))
  }), [lean, 0, 0])
  k.at(0, -9, 1, () => k.at(0, 9, 0, () => { k.lathe([[1.75, -72], [1.6, -40], [1.8, -16], [1.9, -9]], { n: 9, m: wood }); k.at(-6, -73, 0, () => k.lathe([[0, 0], [1.6, .3], [2.0, 6], [1.6, 11.7], [0, 12]], { axis: 'x', n: 8, m: wood })) }), [-out, 0, 0])
}
/**
 * The small pack, 28 by 29 and 11 deep: the flap with its two long straps and buckles. cape: the slot of a gas cape folded under the flap, mug: the slot of the enamel mug that hangs from a strap, shovel: true puts the large shovel behind it, the blade up behind the neck, the shaft hanging down below.
 * Hang it at y = 2.08, v = PI.
 */
export const pack37 = (k, { m = 'trim', metal = 'glass', cape = null, mug = null, shovel = false, steel = 'trim', wood = 'frame' } = {}) => {
  if (shovel) k.at(1.4, 0, 1, () => bigShovel(k, { m: steel, wood }), [0, 0, .03])
  const z = shovel ? 3.6 : 0; k.at(0, 0, z, () => {
    sack(k, 28.4, 29, 11, { m, e: 9, top: .98, low: .98, n: 14 }); if (cape) k.at(0, -6.4, 9.4, () => { const b = [[-14, -5.2, 2], [-10, -5.8, 3.3], [0, -6, 3.7], [10, -5.8, 3.3], [14, -5.2, 2]].map(([x, y, q]) => [x * .975, y, q]); k.loft([[-6.6, .7, .3], [-4.6, .98, .9], [0, 1, 1], [4, .98, .95], [6.4, .8, .4]].map(([y, s, t]) => ({ y, p: [...b.map(([x, , q]) => [x * s, q * t]), [12.6 * s, -3], [-12.6 * s, -3]].reverse() })), { m: cape, soft: true }); pen2(k, [[-13, 1.6], [-4, .4], [5, 1.9], [13, .8]], 4.0); pen2(k, [[-12, -2.6], [-2, -3.2], [8, -2.2], [12.6, -3]], 3.8) })
    k.at(0, .5, 5.8, () => k.box(29.2, 1.7, 11.6, { m, b: .5 })); const f = cape ? -3.4 : -13, zf = cape ? 11.6 : 10.9; flat(k, [[-14.7, 1.1], [14.7, 1.1], [14.9, f + 1.4], [13.8, f], [4, f - .5], [-4, f + .3], [-13.8, f], [-14.9, f + 1.4]], zf, .8, m)
    k.mirror(() => { const u = zf + (cape ? 2.2 : .8), l = cape ? 15 : 17; block(k, 6.8, f + 1.2 + (cape ? 0 : 10), u - (cape ? .3 : 0), 2.6, l, .6, m, 0); buckle(k, 6.8, f + 1.2 + (cape ? 0 : 10) - l + 1, u - (cape ? 1.6 : .4), 3.9, metal, m); block(k, 6.8, f + 1.2 + (cape ? 0 : 10) - l, (cape ? u - 2.4 : u - .9), 2.6, 3.8, .6, m, 0) }); k.at(0, -28.2, 5.6, () => k.box(27.4, .9, 10, { m, b: .3 }))
    if (mug) k.at(9.4, -20, 15.6, () => { k.lathe([[0, -8.4], [4.0, -8.4], [4.3, -8], [4.3, 0], [4.6, .2], [3.9, .25]], { n: 14, m: mug }); k.lathe([[3.9, .1], [3.8, -7], [0, -7]], { n: 12, m: 'ink' }); k.tube([[4.2, -1.4, 0], [7, -1.8, 0], [7, -5.6, 0], [4.2, -6.6, 0]], .55, { m: mug, n: 6, step: 2 }) }, [.12, -.5, .5])
  }, [shovel ? -.13 : 0, 0, 0])
}
/** A line of the pen on a flat front at z, through [x, y] places. */
const pen2 = (k, pts, z, w = .5) => free(k, 'ink', () => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], e = j => w / 2 * Math.sin(PI * clamp(j / (pts.length - 1), .1, .9)); k.quad([a[0], a[1] - e(i), z], [b[0], b[1] - e(i + 1), z], [b[0], b[1] + e(i + 1), z], [a[0], a[1] + e(i), z], [0, 0, 1]) } })
/** The bottle in brown-green felt with its cork, in the open carrier: two upright straps and a band around it. It hangs from the end of a brace on the right hip. m: the slot of its felt. */
export const bottle37 = (k, { m = 'main', web = 'trim', metal = 'glass' } = {}) => k.at(0, -3, 0, () => {
  sack(k, 14.4, 18.6, 8, { m, e: 3.4, top: .72, low: .94, n: 14 }); k.at(0, .1, 4, () => { k.lathe([[1.9, -1.2], [1.9, .8], [1.5, 1.2]], { n: 9, m: 'metal' }); k.lathe([[1.4, .9], [1.7, 1.2], [1.7, 2.8], [0, 3.1]], { n: 8, m: 'ink' }) })
  k.mirror(() => { block(k, 4.2, 1.4, 7.5, 2.5, 17.6, .8, web, 0, [.02, 0, 0]); block(k, 4.2, 6.6, .4, 2.6, 9, .6, web, 0); buckle(k, 4.2, 3.4, .8, 3.6, metal, web); k.at(4.2, .6, 4.4, () => k.box(2.5, .7, 7.4, { m: web, b: 0 })) }); k.at(0, -9.2, 4, () => k.loft([-1.3, 1.3].map(y => ({ y, p: Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI, s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** .62 * 7.7, Math.sign(c) * Math.abs(c) ** .62 * 4.75] }) })), { m: web })); k.at(0, -18.7, 4, () => k.box(11.6, .8, 6.6, { m: web, b: .3 }))
})
/** The digging tool: its head in a cover of web like a broad kidney, the wooden handle of 40 cm strapped across it. It hangs on the ends of the braces at the small of the back. */
export const tool37 = (k, { m = 'trim', wood = 'frame', steel = 'metal', metal = 'glass' } = {}) => {
  flat(k, [[-15.4, .4], [-8, 1.4], [6, .6], [13.6, .2], [15.4, -1.6], [15.2, -6], [12.6, -10.6], [7, -13.6], [0, -14.4], [-8, -13.4], [-14, -10.8], [-16.2, -6.4], [-16.4, -1.4]].reverse(), .2, 4.6, m, 1.1); flat(k, [[-14.6, -.6], [13.8, -.8], [13.6, -5.6], [11.4, -9.4], [6, -12], [0, -12.8], [-7.6, -11.8], [-13, -9.4], [-14.8, -5.6]].reverse(), 4.7, .25, m, 0)
  k.at(1, .6, 6.6, () => { k.lathe([[0, -20.4], [2.3, -20.2], [2.3, -15], [1.75, -14.4], [1.6, 6], [1.9, 18.6], [0, 19]], { axis: 'x', n: 9, m: wood }); k.lathe([[2.35, -20.3], [2.5, -20.1], [2.5, -15.6], [2.3, -15.4]], { axis: 'x', n: 9, m: steel }) }, [0, 0, -.03])
  for (const x of [-9.6, 7]) { k.at(x, .6, 6.6, () => k.lathe([[2.0, -1.3], [2.35, -1.2], [2.35, 1.2], [2.0, 1.3]], { axis: 'x', n: 9, m })); block(k, x, -1.4, 5.2, 2.6, 8.6, .6, m, 0); buckle(k, x, -4.2, 5.6, 3.7, metal, m) }
}
/** The frog with the spike of the No. 4 rifle in its steel tube, 25 cm long. sword: the long bayonet of the older rifle in its leather scabbard instead. */
export const frog37 = (k, { m = 'trim', steel = 'metal', wood = 'frame', sword = false } = {}) => { block(k, 0, 3.4, .2, 4.8, 13, .8, m, .1); block(k, 0, -2.6, 1.6, 4.9, 2.6, .9, m, .1); k.at(0, 0, 2.1, () => { if (sword) { k.one(() => k.loft([[-46, .6, .4], [-44, 1.4, .8], [-2, 1.7, 1.0]].map(([y, a, b]) => ({ y, p: [[-a, -b], [a, -b], [a, b], [-a, b]] })), { m: steel })); block(k, 0, .2, -.8, 6.6, .9, 1.6, steel, .1); block(k, 0, 11.4, -1.1, 2.5, 11.2, 2.2, wood, .5); k.at(0, 11.8, 0, () => k.box(2.9, 1.4, 2.4, { m: steel, b: .3 })) } else { k.lathe([[0, -24.4], [.9, -24], [1.15, -3], [1.35, -2.6], [1.35, 0]], { n: 8, m: steel }); k.lathe([[1.5, .2], [1.7, .6], [1.7, 5.4], [1.3, 6], [0, 6]], { n: 9, m: steel }); k.at(1.6, 4, 0, () => k.box(1.6, 1.6, 1.4, { m: steel, b: .2 })) } }) }
/** The light bag of the gas mask of 1943 at the left hip: a dark canvas bag with a flap shut by a tab at each corner, a small pocket at its side. sling37 is its strap. */
export const maskBag43 = (k, { m = 'trim', metal = 'glass' } = {}) => { sack(k, 22, 25, 9.6, { m, e: 6, top: .96, low: .97, n: 14 }); k.at(0, .3, 4.8, () => k.box(22.4, 1.4, 9.8, { m, b: .5 })); flat(k, [[-11.1, .8], [11.1, .8], [11.5, -7], [10.8, -8.8], [0, -7.8], [-10.8, -8.8], [-11.5, -7]], 9.3, .8, m); k.mirror(() => { block(k, 8.6, -4.6, 10, 1.6, 6.8, .5, m, 0); stud(k, 8.6, -10, 10.3, metal, .8) }); k.at(-11.4, -8, 4.6, () => k.box(1.4, 13, 6, { m, b: .5 })) }
/** The square bag of the gas mask of 1939 to 1942, high on the breast between the pouches: canvas, a flap with two press studs over the top, a pleat at each side of its front, a loop with the end of its cord below. Hang it at y = 1.9, v = 0. */
export const maskBag40 = (k, { m = 'trim', metal = 'glass', w = 27, h = 27, d = 8.4 } = {}) => {
  sack(k, w, h, d, { m, e: 5.5, top: .97, low: .95, n: 16 }); k.at(0, .2, d * .5, () => k.box(w + .5, 1.5, d + .6, { m, b: .5 }))
  flat(k, [[-w * .5 - .3, .9], [w * .5 + .3, .9], [w * .5 + .5, -h * .27], [w * .5 - .6, -h * .33], [0, -h * .3], [-w * .5 + .6, -h * .33], [-w * .5 - .5, -h * .27]], d, .75, m)
  for (const x of [-1, 1]) { stud(k, x * w * .33, -h * .26, d + .75, metal, .95); pen2(k, [[x * w * .3, -h * .36], [x * w * .31, -h * .5], [x * w * .3, -h * .62]].map(([a, b]) => [a, b]), d + .06, .1); upright(k, x * w * .36, -h * .36, -h * .86, d + .08) }
  pen2(k, [[-w * .4, -h * .9], [0, -h * .91], [w * .4, -h * .9]], d * .98, .35)
}
/** The cord of that bag around the neck, and its thin string around the body. Draw it before the bag. */
export const maskCord40 = (k, S, { m = 'trim', d = .9 } = {}) => k.mirror(() => { strap(k, S, [[1.7, .42], [2.0, .5], [2.22, .78], [2.42, 1.4]], 3.2, { m, h: .4, d, seg: 3 }); strap(k, S, [[.62, .6], [.5, 1.2], [.42, 1.9], [.4, PI]], .9, { m, h: .5, d: d + .1, seg: 4 }) })
/** An upright line of the pen on a flat front at z, from y0 down to y1. */
const upright = (k, x, y0, y1, z, w = .4) => free(k, 'ink', () => k.quad([x - w / 2, y1, z], [x + w / 2, y1, z], [x + w / 2, y0, z], [x - w / 2, y0, z], [0, 0, 1]))
/** The gas cape in a tight roll, tied with two tapes: across the top of the small pack or high on the back. l: how long, r: how thick. */
export const capeRoll = (k, { m = 'panel', tie = 'trim', l = 36, r = 5 } = {}) => { k.lathe([[0, -l / 2], [r * .5, -l / 2 + .2], [r * .9, -l / 2 + .6], [r * 1.02, -l * .36], [r * .97, -l * .24], [r * 1.05, -l * .1], [r, l * .12], [r * .96, l * .24], [r * 1.04, l * .36], [r * .9, l / 2 - .6], [r * .5, l / 2 - .2], [0, l / 2]], { axis: 'x', n: 12, m, soft: true }); for (const x of [-l * .24, l * .24]) k.at(x, 0, 0, () => k.lathe([[r * .99, -1.1], [r * 1.06, -1], [r * 1.06, 1], [r * .99, 1.1]], { axis: 'x', n: 12, m: tie })); for (const a of [.5, -.35]) k.at(0, Math.sin(a) * r * 1.03, Math.cos(a) * r * 1.03, () => k.box(l * .8, .28, .28, { m: 'ink', b: 0 })) }
/** A strap across the breast from the right shoulder to the left hip and on over the back (flip: the other way): of the mask, a map case, a satchel. */
export const sling37 = (k, S, { m = 'trim', w = 3.8, d = 2.1, flip = false, h = .45, low = -.02 } = {}) => { const f = flip ? -1 : 1; overShoulder(k, S, [[low, 1.62 * f], [.4, 1.2 * f], [1.0, .55 * f], [1.6, -.14 * f], [1.98, -.7 * f], { x: -.54 * f, z: .22 }, { x: -.6 * f, z: -.05 }, { x: -.56 * f, z: -.34 }, [1.75, -2.5 * f], [.95, (-PI - .25) * f], [.1, -4.4 * f]], w, { m, h, d }) }
/** The clasp knife on its white cord: it hangs at the belt. */
export const claspKnife = (k, { m = 'metal', cord = 'trim' } = {}) => { k.tube([[0, 3, .6], [.4, -2, 1.4], [0, -5.4, 1.2]], .35, { m: cord, n: 4, step: 2 }); k.at(0, -10.4, 1.2, () => k.box(2.6, 10, 1.6, { m, b: .5 }), [0, 0, .08]) }

// ================================================================ what raiders wear: smock, beret, veil, rucksack, rope, dagger
/** One stroke of the broad brush on the smock, from [y, v] to [y, v], w half its width: round where it begins, bristles where it ends. bend: how far its middle swings out. Gives [part, slot, corners]. */
const stroke = (part, m, [y0, v0], [y1, v1], w, bend = 0) => {
  const l = Math.hypot(y1 - y0, v1 - v0), t = [(y1 - y0) / l, (v1 - v0) / l], n = [-t[1], t[0]], at = (q, s) => { const b = bend * Math.sin(clamp(q, 0, 1) * PI), f = 1 - .16 * Math.sin(q * 7 + y0 * 3); return [lerp(y0, y1, q) + n[0] * (s * w * f + b), lerp(v0, v1, q) + n[1] * (s * w * f + b)] }
  return [part, m, [at(.03, -.6), at(-.03, 0), at(.03, .6), at(.14, .95), at(.38, 1), at(.62, .96), at(.84, .94), at(1.02, .84), at(.9, .52), at(1.08, .26), at(.93, -.02), at(1.06, -.3), at(.88, -.6), at(1.0, -.84), at(.8, -.98), at(.5, -1), at(.22, -.95)]]
}
/** The strokes of the smock: brown and green in slanting bands that cross each other on the sand. b, g: their slots, long: how far the smock hangs below the belt, back: false leaves out those that a rucksack hides. */
export const smockPaint = ({ b = 'frame', g = 'panel', long = 1.75, back = true } = {}) => {
  const s = q => -.12 - q * (long - .2)
  return [
    stroke('trunk', g, [2.08, -1.25], [.95, -.55], .36, .08), stroke('trunk', b, [1.5, .1], [.02, -.66], .34, -.06), stroke('trunk', b, [2.1, 1.25], [1.1, .4], .36, .08), stroke('trunk', g, [1.15, .72], [-.02, .3], .33, .08), stroke('trunk', b, [1.2, -1.7], [.05, -1.25], .36, .05), stroke('trunk', g, [1.5, 1.75], [.03, 1.25], .34),
    ...(back ? [stroke('trunk', b, [2.0, 2.2], [.75, 2.7], .4, .1), stroke('trunk', g, [1.9, 3.45], [.6, 2.95], .4, -.1), stroke('trunk', b, [1.5, 4.15], [.1, 3.6], .36), stroke('trunk', g, [.75, 2.1], [.0, 2.5], .32)] : []), stroke('trunk', g, [1.0, 4.75], [.05, 4.3], .3),
    stroke('skirt', g, [s(-.02), -.1], [s(.75), .42], .33, .06), stroke('skirt', b, [s(.12), -.95], [s(.94), -.4], .36, -.08), stroke('skirt', g, [s(.02), -1.75], [s(.8), -1.3], .34), stroke('skirt', b, [s(.2), 1.3], [s(.95), .85], .33), stroke('skirt', g, [s(.1), 2.1], [s(.85), 1.7], .34), stroke('skirt', b, [s(.1), 2.6], [s(.9), 2.95], .4), stroke('skirt', g, [s(.3), 3.75], [s(.96), 3.4], .4), stroke('skirt', b, [s(.02), 4.4], [s(.7), 4.1], .33),
    stroke('arm', g, [.3, .3], [-.85, 1.0], .5, .1), stroke('arm', b, [-.5, -.1], [-1.55, .5], .46), stroke('arm', b, [.25, 2.3], [-.75, 1.9], .5), stroke('arm', g, [-.5, 3.2], [-1.55, 2.6], .52), stroke('arm', b, [.2, 4.2], [-.9, 4.8], .56), stroke('arm', g, [-.7, 5.2], [-1.6, 5.5], .46),
    stroke('fore', b, [.0, 1.5], [-1.0, .9], .54), stroke('fore', g, [-.1, 3.2], [-1.05, 2.6], .56), stroke('fore', b, [-.25, 4.3], [-1.12, 4.7], .5), stroke('fore', g, [-.02, 5.6], [-1.0, 6.0], .52),
  ]
}
/** The tail of the smock, sewn to its hem behind: a broad tongue of the same painted cloth with two rows of studs at its end. way: 'behind' (it hangs loose to the back of the knees) or 'front' (drawn up between the legs and shut on the studs in front). S: the skirt of the smock. */
const smockTail = (k, S, { m, b, g, stud: st, long, way }) => {
  const at = (y, v, d) => S(S.to(y), v).map((x, i) => x + S.normal(S.to(y), v)[i] * d), behind = way === 'behind', e = behind ? at(-long + .12, PI, .0) : at(-long + .04, 0, .05)
  // its middle line, from the hem to the end
  const P = behind ? [[e[1] + .12, e[2] - .03], [e[1] - .2, e[2] - .05], [e[1] - .8, e[2] + .05], [e[1] - 1.42, e[2] + .03], [e[1] - 1.86, e[2] - .07]] : [[-long - .42, -.3], [-long - .36, e[2] * .45], [-long - .1, e[2] - .05], [-long + .12, at(-long + .12, 0, .06)[2]], [-long * .56, at(-long * .56, 0, .07)[2]]]
  const line = p => { const s = clamp(p, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, q = j => P[clamp(j, 0, P.length - 1)]; return [0, 1].map(c => .5 * (2 * q(i)[c] + (q(i + 1)[c] - q(i - 1)[c]) * f + (2 * q(i - 1)[c] - 5 * q(i)[c] + 4 * q(i + 1)[c] - q(i + 2)[c]) * f * f + (3 * q(i)[c] - q(i - 1)[c] - 3 * q(i + 1)[c] + q(i + 2)[c]) * f ** 3)) }
  const half = p => (behind ? lerp(.62, .43, clamp(p * 1.3, 0, 1)) : lerp(.3, .4, clamp(p * 1.6, 0, 1))), f = (p, q, d = 0) => { const [y, z] = line(p), [y1, z1] = line(clamp(p, 0, 1) + .02), [y0, z0] = line(clamp(p, 0, 1) - .02), l = Math.hypot(y1 - y0, z1 - z0), s = q * 2 - 1, out = behind ? -1 : 1, n = [(behind ? 1 : -1) * (z1 - z0) / l * out, (behind ? -1 : 1) * (y1 - y0) / l * out], w = behind ? .035 * Math.sin(s * 2.4 + 1) * p : 0; return [s * half(p), y + n[0] * (d + w), z + n[1] * (d + w) - (behind ? -1 : 1) * s * s * .05] }
  k.piece = 91; for (const d of [.022, -.022]) surf(k, (p, q) => f(p, q, d), { m, ps: 9, qs: 4, id: 92, turn: (d > 0) === behind }); for (const q of [0, 1]) surf(k, (p, r) => f(p, q, .022 - .044 * r), { m, ps: 9, qs: 1, id: 92, turn: (q === 0) !== behind }); surf(k, (r, q) => f(1, q, .022 - .044 * r), { m, ps: 1, qs: 4, id: 92, turn: behind })
  for (const [slot, p0, p1, q0, q1, w] of [[g, .06, .4, .1, .5, .3], [b, .3, .74, .62, .98, .26], [g, .62, .98, .2, .44, .2]]) for (const d of behind ? [.03, -.03] : [.03]) surf(k, (p, q) => { const c = lerp(q0, q1, p), h = w * (1 - .35 * (p * 2 - 1) ** 4); return f(lerp(p0, p1, p) + .006 * Math.sin(q * 12) * p, lerp(clamp(c - h, .01, .99), clamp(c + h, .01, .99), q), d) }, { m: slot, ps: 5, qs: 4, id: 92, turn: (d > 0) === behind })
  for (const p of behind ? [.8, .88, .96] : [.72, .83, .94]) for (const q of [.14, .86]) { const a = f(p, q, .03); k.at(...a, () => k.lathe([[.85 * CM, 0], [.68 * CM, .4 * CM], [0, .5 * CM]], { axis: 'z', n: 7, m: st }), [0, behind ? PI : 0, 0]) }
}
/** The Denison smock of 1942, of paratroopers and commandos: a pullover of heavy painted cloth down to the thighs, a short zip under a flap that ends in a point on the breast, a collar that falls open, four pockets with brass studs, knitted cuffs, two rows of studs for the tail. tail: 'behind' (it hangs loose), 'front' (shut between the legs) or null, neck: how far down the neck stays open, gathers: false leaves out the short creases above the belt, pocket: how far the pockets of the breast stand off (less under webbing). m: the sand, b, g: brown and green, knit: the cuffs. front: how far its hem stands off before the thighs. badges(k, S, s): what is sewn on a sleeve. */
export const denison = ({ m = 'main', b = 'frame', g = 'panel', knit = 'trim', stud: st = 'glass', long = 1.75, fat = .075, front = .34, back = true, tail = 'behind', neck = 1.9, gathers = true, pocket = .055, paint = smockPaint({ b, g, long, back }), badges } = {}) => {
  const C = coats.smock({ m, long, fat, neck: false, fly: false }), dress = (k, S, part, id) => { for (const [p, slot, pts] of paint) if (p === part) patch(k, S, pts, slot, { id, d: .04, size: part === 'arm' || part === 'fore' ? .46 : .6 }) }, arm = s => (s > 0 ? 61 : 62)
  const on = (part, q) => paint.filter(p => p[0] === part).map(([, slot, pts]) => [slot, pts.map(([y, v]) => [y, v * q])])
  return { ...C,
    upper(k, a, s) { const S = C.upper(k, a, s); dress(k, S, 'arm', arm(s)); badges?.(k, S, s); return S },
    // the wide sleeve is gathered into a narrow cuff that is knitted: its painted strokes end above the gathers
    fore(k, l, s, bent = .6) {
      const h = .03 + .06 * bent, e = l - .36, q = (l - .5) / 1.12, S = cloth(k, [[-.35, .03, .06, .06, .06], [-.31, .03, .19, .19, .19], [-.18, .04, .35, .37, .34], [.06, .03, .385, .415, .385], [.5, 0, .37, .385, .38], [e - .22, 0, .335, .335, .335], [e - .07, 0, .32, .32, .32], [e, 0, .25, .25, .25], [e + .03, 0, .19, .19, .19]], { m, n: 20, seg: 2.6, id: arm(s), open: true, folds: [[-.14, PI, 2.3, -.06, h * 1.1, .09], [-.42, PI + .15, 2.0, -.2, h * .9, .1], [-.74, PI + .4, 1.6, -.32, h * .65, .1, .8], [-e + .2, .8, 1.3, .25, .04, .08, .6], [-e + .16, -1.9, 1.2, -.25, .04, .08, .6]] })
      for (const [p, slot, pts] of paint) if (p === 'fore') patch(k, S, pts.map(([y, v]) => [y < 0 ? y * q : y, v]), slot, { id: arm(s), d: .04, size: .46 })
      cloth(k, [[e - .05, 0, .12, .12, .12], [e - .02, 0, .225, .225, .225], [e + .1, 0, .23, .23, .23], [l - .06, 0, .208, .208, .208], [l + .06, 0, .204, .204, .204]], { m: knit, n: 18, seg: 1.6, id: 58 }); return S
    },
    torso(k) {
      const S = C.torso(k); dress(k, S, 'trunk', 65); openNeck(k, S, { shirt: knit, to: neck + .02, w: .5 }); softCollar(k, { S, m, gap: .44, w: .28, drop: .3, out: .18, h: .045 })
      // the flap over the zip: it begins where the neck stays open and ends in a point
      k.piece = 89; cover(k, folded(S), { u: [S.to(neck), q => S.to(1.1 - .09 * (1 - Math.abs(q * 2 - 1)))], v: [-.085, .085], h: .058, m, b: .012, na: 7, nb: 2, sink: .02, worn: false }); painted(k, S, on('trunk', 1), [[neck - .01, -.078], [neck - .01, .078], [1.1, .078], [1.025, 0], [1.1, -.078]], { id: 90, d: .07 })
      k.mirror(q => { patchPocket(k, S, [1.66, .84], [.3, 1.0], { m, paint: on('trunk', q), stud: st, h: pocket, n: 5 }); strap(k, S, [[2.3, 1.5], [2.14, 1.52], [2.0, 1.54]], 4.8, { m, h: .5 }) })
      if (gathers) k.one(() => { for (const v of [-1.1, -.62, .28, .7, 1.2, 2.4, 3.8]) pen(k, S, [[.34, v * 1.04], [.02, v]], .04, { seg: 2 }) }); return S
    },
    pelvis(k) {
      // the skirt of the smock stands off in front, over a thigh that is lifted
      const S = cloth(k, skirt(long, .1, fat).map(([y, z, w, f, r, e], i) => [y, z, w + .012 * i, f + [0, .03, .12, .26, front][i], r, e]), { m, n: 26, seg: 2, id: 65, folds: [[-.16, .9, .8, .1, .045, .09, .6], [-.18, -2.3, .9, -.1, .05, .09, .6], [-long * .5, .75, .7, .3, .03, .1], [-long * .55, -.85, .7, -.3, .03, .1], [-long * .5, 2.6, .8, .2, .045, .12], [-long * .56, -2.4, .8, -.2, .045, .12]] }); dress(k, S, 'skirt', 65); k.one(() => { for (const v of [-1.2, -.5, .2, .86, 1.5, 2.5, 3.6]) pen(k, S, [[-.12, v], [-.5, v * 1.03]], .04, { seg: 2 }) })
      k.mirror(q => { patchPocket(k, S, [-long * .44, -long + .14], [.4, 1.16], { m, paint: on('skirt', q), flap: .32, point: .16, stud: st, h: .075, n: 6, id: 88 }); if (tail !== 'front') for (const y of [.62, .75, .88]) button(k, S, -long * y, .22, { m: st, r: .85, d: .05 }); strap(k, S, [[-long + .16, 1.42], [-long + .12, 1.85]], 3, { m, h: .5, d: .1, seg: 1 }) })
      if (tail) smockTail(k, S, { m, b, g, stud: st, long, way: tail }); return S
    },
  }
}
/** A veil of net as a scarf: a face veil of green and brown netting, laid loosely around the neck, its folds run round and slip over each other, its two ends hang down in front. Draw it with chest(k, S), before straps. S: the cloth below. m: green, m2: the brown of the lower end. ends: false leaves them away. */
export const veil = (k, S, { m = 'panel', m2 = m, ends = true, id = 84 } = {}) => {
  const at = (p, q) => { const a = q * 2 * PI, c = Math.cos(a), s = Math.sin(a), back = (1 - c) / 2, top = 2.33 + .2 * back, fold = .045 * Math.sin(p * 13 + a * 1.4) + .03 * Math.sin(p * 7 - a * 2.3 + 1), bow = Math.sin(p * PI) ** .8, r = lerp(.46, .66, p ** .6) + .04 * Math.max(0, c) + bow * .1 + fold * bow, y0 = lerp(top, 2.12 + .08 * back - .06 * Math.max(0, c), p) + bow * .05 + .02 * Math.sin(a * 3), z = .02 + c * r * .92; return [s * r * 1.04, p > .6 ? Math.max(y0, lies(S, Math.atan2(s * r * 1.04, z), Math.hypot(s * r * 1.04, z)) + .015) : y0, z] }
  surf(k, at, { m, ps: 9, qs: 26, id }); surf(k, (p, q) => { const a = at(1, q); return [a[0], a[1] - .1 * p, a[2] - .02] }, { m, ps: 1, qs: 26, id })
  if (ends) for (const [v0, v1, y1, w, slot] of [[-.12, -.3, 1.42, .15, m2], [.14, .2, 1.24, .19, m]]) surf(k, (p, q) => { const y = lerp(2.16, y1 + (q < .5 ? .1 * (1 - q * 2) : 0), p), v = lerp(v0, v1, p), t = q * 2 - 1, W = w * lerp(.5, 1.15, p ** .7), F = S(S.to(y), v + t * W / .8, .035 + .05 * Math.sin(p * PI * .5 + .4) + .022 * Math.sin(q * 14 + v0 * 9)); return F }, { m: slot, ps: 5, qs: 8, turn: true })
}
/** The beret of wool as the British wear it: low, a leather band level on the head, the crown pulled down over the right ear, the badge over the left eye. In the frame of head(k). m, band, badge: their slots. */
export const beret = (k, { m = 'rubber', band = 'metal', badge = 'glass', id } = {}) => cm(k, () => k.at(0, 17.3, -.8, () => {
  const base = round(10.3, 10.3, 9.9, 9.2, 9.1, 9.5, 10.7, 11.7, 11.8), F = (p, q) => {
    const a = q * 2 * PI, s = Math.sin(a), c = Math.cos(a), right = Math.max(0, -s), left = Math.max(0, s), B = base(a), out = B + 1.3 + 3.2 * right ** 1.2 - .5 * left - .2 * Math.max(0, -c), rim = 3.4 + 2.0 * left + 1.0 * Math.max(0, c) - 6.2 * right ** 1.5 - 1.2 * Math.max(0, -c), foot = -.4 - Math.max(0, -c) * 1.6
    if (p < .4) { const t = p / .4; return [s * lerp(B, out, Math.sin(t * PI / 2)), lerp(foot, rim, t), c * lerp(B, out, Math.sin(t * PI / 2))] }
    const w = (p - .4) / .6 * PI / 2, r = Math.cos(w) ** .7, dent = .5 * Math.sin(a * 2 + .6) * Math.sin(w * 2) ** 2; return [s * out * r + 1.0 * Math.sin(w), rim + (7.8 - rim) * Math.sin(w) ** (1.05 + .5 * right) - dent, c * out * r]
  }
  surf(k, F, { m, ps: [0, .14, .28, .4, .47, .56, .68, .84, 1], qs: 24, id, turn: true })
  surf(k, (p, q) => { const a = q * 2 * PI, B = base(a) + .25; return [Math.sin(a) * B, lerp(-1.3, .4, p) - Math.max(0, -Math.cos(a)) * 1.6, Math.cos(a) * B] }, { m: band, ps: 1, qs: 28, turn: true }); surf(k, (p, q) => { const a = q * 2 * PI, B = base(a) + .25 - p * 2.6; return [Math.sin(a) * B, -1.3 - Math.max(0, -Math.cos(a)) * 1.6 + p * .8, Math.cos(a) * B] }, { m: band, ps: 1, qs: 28 })
  // the badge of his old regiment: a small wreath under a crown, flat on the cloth
  if (badge) { const q = .062, A = F(.16, q), B = F(.36, q), r = Math.hypot(A[0], A[2]), R = Math.hypot(B[0], B[2]); k.at(...A.map((e, i) => (e + B[i]) / 2), () => k.one(() => { k.lathe([[1.35, -.3], [1.3, .3], [.85, .42], [.8, .2], [0, .3]], { axis: 'z', n: 10, m: badge }); k.at(0, 1.7, .1, () => k.box(1.3, .6, .5, { m: badge, b: 0 })); k.at(0, 2.2, .1, () => k.box(1.7, .5, .5, { m: badge, b: 0 })) }), [Math.atan2(R - r, B[1] - A[1]), q * 2 * PI, 0]) }
}))
/** The Bergen rucksack of canvas on a frame of steel tube, 50 high: a lid with two long straps, a large pocket behind and one on each side, soft where it is not full. In centimetres around the middle of its upper edge; hang it at y = 2.05, v = PI. Its own straps: bergenStraps(k, S). */
export const bergen = (k, { m = 'panel', web = 'trim', metal = 'metal', buckle: bm = metal } = {}) => {
  k.tube([[-17, -38, 1.4], [-19, -49, 4], [0, -52, 8], [19, -49, 4], [17, -38, 1.4]], .8, { m: metal, n: 4, step: 2 })
  sack(k, 37, 47, 19, { m, e: 3.2, top: .74, low: 1.02, n: 12 }); k.at(0, 2.4, -.8, () => sack(k, 33.4, 13.5, 22, { m, e: 2.8, top: .72, low: 1.05, n: 12 }))
  const pouch = (w, h, d) => { sack(k, w, h, d, { m, e: 3.6, top: .9, low: .98, n: 8 }); flat(k, [[-w * .5, 1.2], [w * .5, 1.2], [w * .53, -h * .3], [w * .4, -h * .42], [0, -h * .45], [-w * .4, -h * .42], [-w * .53, -h * .3]], d - .3, .9, m, 0); k.at(0, .7, d * .5, () => k.box(w * .98, 1.4, d * .96, { m, b: 0 })); block(k, 0, .5, d + .6, 2.4, h * .62, .5, web, 0); buckle(k, 0, -h * .5, d + 1.0, 3.6, bm, web) }
  k.at(0, -19, 18.4, () => pouch(18.6, 23, 7.6)); k.mirror(() => k.at(16.6, -21, 9.4, () => pouch(15, 21, 6.6), [0, PI / 2 - .12, 0]))
  k.mirror(() => { block(k, 10.4, 1.6, 20.6, 2.6, 17.4, .8, web, 0, [.13, 0, 0]); buckle(k, 10.4, -13.6, 21.4, 3.8, bm, web) }); pen2(k, [[-15, -11.4], [-6, -12.4], [5, -11.6], [15, -12.2]], 20.9)
}
/** The straps of the rucksack, 5.5 cm broad: from the upper edge of the frame over the shoulders and back under the arms to its lower end. Draw them with chest(k, S), outside the other webbing. */
export const bergenStraps = (k, S, { m = 'trim', metal = 'metal', d = 1.6 } = {}) => k.mirror(() => { overShoulder(k, S, [{ at: [.5, 1.84, -.98], n: [0, .35, -.94] }, { at: [.58, 2.12, -.72], n: [0, .75, -.66] }, { x: .74, z: -.34 }, { x: .8, z: -.02 }, { x: .8, z: .28 }, [1.76, .98], [1.3, 1.02], [.86, 1.2]], 5.5, { m, d, h: .8 }); overShoulder(k, S, [[.92, 1.17], [.6, 1.42], [.36, 1.85], [.2, 2.4]], 3, { m, d: d - .3, h: .5 }); lay(k, S, .92, 1.17, () => { k.box(5, 1.1, .6, { m: metal, b: .1 }); k.at(0, -1.6, 0, () => k.box(3.8, .9, .6, { m: metal, b: .1 })) }, { off: d + .9, turn: -.35 }) })
const cord = (k, P, r, m) => k.tube(P, r, { m, n: 6, step: 2 })
/** A laid rope along the points P: its three strands show as short slanting strokes on the side that is seen. N: the way out of the body at each point. r: half its thickness. every: the distance of the strokes, in thicknesses. */
export const laidRope = (k, P, N, r, m, { every = 1.7, w = .17, step = 2 } = {}) => {
  const n = P.length, D = [], at = (L, i) => L[clamp(i, 0, n - 1)]
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < (i + 2 === n ? step + 1 : step); j++) { const t = j / step, c = L => [0, 1, 2].map(x => { const a = at(L, i - 1)[x], b = at(L, i)[x], c = at(L, i + 1)[x], d = at(L, i + 2)[x]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) }); D.push({ p: c(P), n: unit(c(N)) }) }
  k.tube(D.map(e => e.p), r, { m, n: 6, step: 1 }); let run = 0, next = r
  free(k, 'ink', () => { for (let i = 0; i + 1 < D.length; i++) { const A = D[i], B = D[i + 1], v = sub(B.p, A.p), l = Math.hypot(...v), t = unit(v), o = unit(sub(A.n, t.map(x => x * dot(A.n, t)))), s = cross(t, o); for (; next < run + l; next += r * 2 * every) { const g = next - run, q = (a, e) => A.p.map((x, c) => x + t[c] * (g + a * r * .8 + e * r * w) + (o[c] * Math.cos(a) + s[c] * Math.sin(a)) * r * 1.09); for (const [a, b] of [[-1.15, 0], [0, 1.15]]) k.quad(q(a, -.5), q(b, -.5), q(b, .5), q(a, .5), o) } run += l } })
}
/** The toggle rope of the commandos, two metres of hemp with an eye at one end and a wooden toggle at the other: wound n times around the waist below the belt, the end with the toggle hangs down in front. Draw it with belt(k, S). */
export const ropeWaist = (k, S, { m = 'trim', wood = 'frame', n = 2, y = -.4, v = -.1, r = 1.25, d = 1.5 } = {}) => {
  const at = (h, a, e) => S(S.to(h), a, e * CM); for (let j = 0; j < n; j++) { const h = i => y - j * .145 + .025 * Math.sin(i * 2.1 + j), A = Array.from({ length: 15 }, (_, i) => i / 14 * 2 * PI); laidRope(k, A.map((a, i) => at(h(i % 14), a, d)), A.map(a => [Math.sin(a), 0, Math.cos(a)]), r * CM, m) }
  // the end: an eye around both turns, the rope down over the cloth, the toggle across it
  lay(k, S, y - .07, v, () => k.lathe([[2.0, -3.2], [2.5, -1], [2.5, 1], [2.0, 3.2]], { n: 8, m }), { off: d + .4 }); const E = [.2, .45, .7, .92].map((e, i) => [y - e, v + .025 * (i % 2)]), P = E.map(([h, a]) => at(h, a, r + .5)), N = E.map(([h, a], i) => at(h, a, r + 4).map((x, c) => x - P[i][c])); laidRope(k, P, N, r * CM, m)
  lay(k, S, y - .96, v + .02, () => { k.lathe([[0, -6], [1.5, -5.6], [1.9, 0], [1.5, 5.6], [0, 6]], { axis: 'x', n: 8, m: wood }); k.lathe([[2.0, -1.5], [2.5, 0], [2.0, 1.5]], { axis: 'x', n: 8, m }) }, { off: 2.4, turn: .2 })
}
/** The same rope laid double across the breast, from the left shoulder to the right hip and round behind, closed with its toggle in front. Draw it with chest(k, S), after the straps. */
export const ropeSling = (k, S, { m = 'trim', wood = 'frame', d = 1.7, r = 1.15 } = {}) => {
  const P = [[2.22, 1.4], [1.78, .78], [1.22, .26], [.66, -.28], [.24, -1.0], [.14, -1.75], [.5, -2.5], [1.1, -PI], [1.75, -3.95], [2.22, -4.88]]
  for (const o of [-.065, .065]) { const Q = P.map(([y, v], i) => [y - o * (i > 3 && i < 7 ? 1 : .55), v + o * (i > 3 && i < 7 ? .2 : 1.1)]), T = ([y, v], e) => S(S.to(y), v, (e + .2 * Math.sin(v * 5 + o * 40)) * CM), L = Q.map(q => T(q, d)), N = Q.map((q, i) => { const e = T(q, d + 3); return e.map((x, c) => x - L[i][c]) }); laidRope(k, [...L, L[0]], [...N, N[0]], r * CM, m) }
  lay(k, S, 1.02, .08, () => { k.lathe([[0, -6], [1.5, -5.6], [1.9, 0], [1.5, 5.6], [0, 6]], { axis: 'x', n: 8, m: wood }); k.lathe([[2.0, -1.6], [2.5, 0], [2.0, 1.6]], { axis: 'x', n: 8, m }) }, { off: d + 1.6, turn: .55 })
}
/** The dagger in its sheath: a thin ribbed grip, blackened or of brass, an oval guard, brown leather with a metal tip, a loop for the belt. In centimetres, upright, the guard at y = 0. Hang it on the belt or on the side of a thigh. */
export const dagger = (k, { m = 'metal', grip = m, sheath = 'frame', tip = grip } = {}) => {
  block(k, 0, 5, -.2, 3.4, 11, .7, sheath, .1); k.at(0, 0, 1.6, () => {
    k.lathe([[0, 12.6], [.8, 12.4], [.8, 11.4], [1.15, 10.8], [1.0, 9.6], [1.4, 6], [1.15, 1.6], [1.2, .8]].reverse(), { n: 9, m: grip }); k.at(0, .4, 0, () => k.box(5.2, .9, 2.0, { m, b: .2 }))
    k.one(() => k.loft([[-19, .7, .5], [-17, 1.1, .7], [-2, 1.8, .9], [0, 1.9, 1.0]].map(([q, a, b]) => ({ y: q, p: [[-a, -b], [a, -b], [a, b], [-a, b]] })), { m: sheath })); k.at(0, -20.2, 0, () => k.lathe([[0, -.6], [.8, -.3], [1.0, 3]], { n: 8, m: tip })); k.at(0, 4, 0, () => k.lathe([[1.5, -.7], [1.65, 0], [1.5, .7]], { n: 8, m: 'ink' })); k.at(0, -4, 0, () => k.box(4.2, 1.6, 2.3, { m: sheath, b: .3 }))
  })
}

// ================================================================ what officers wear and carry
/** Shirt and tie in an open neck: the soft collar of the shirt lies low around the neck, its points beside a small knot, the tie below it. to: how far down they show, w: half how wide at the top (an angle). */
export const shirtTie = (k, S, { shirt = 'trim', tie = 'panel', to = 1.72, w = .52 } = {}) => {
  cover(k, S, { u: [S.to(2.36), S.to(to)], v: [q => -w * (1 - q) ** .8 - .02, q => w * (1 - q) ** .8 + .02], h: .024, m: shirt, b: 0, na: 5, nb: 4, sink: .02, worn: false })
  softCollar(k, { S, m: shirt, gap: .1, high: [2.33, 2.58], w: .1, drop: .15, out: -.03, off: -.01, h: .022, tip: .06 })
  const at = S(S.to(2.24), 0), tilt = -.62; k.at(at[0], 2.275, at[2] + .03, () => cm(k, () => k.loft([[-1.9, .95, .75], [-1.5, 1.15, .95], [1.1, 1.75, 1.15], [1.7, 1.5, .8]].map(([y, a, b]) => ({ y, p: [[-a, -b], [a, -b], [a * .85, b], [-a * .85, b]] })), { m: tie, soft: true })), [tilt, 0, 0])
  cover(k, S, { u: [S.to(2.2), S.to(to - .02)], v: [p => -.055 - p * .045, p => .055 + p * .045], h: .05, m: tie, b: .015, na: 5, nb: 2, sink: .02, worn: false })
}
/** The collar of the blouse as officers wear it, faced and pressed open: broad points that lie flat, small lapels below them down to the first button that is shut. Over shirtTie. */
export const openCollar = (k, S, { m = 'main', to = 1.72 } = {}) => {
  k.mirror(() => cover(k, S, { u: [S.to(2.16), S.to(to)], v: [p => .42 * (1 - p) ** .8 - .01, p => .42 * (1 - p) ** .8 + .3 * (1 - p) ** .6 * Math.min(1, .55 + p) + .02], h: .045, m, b: .02, na: 5, nb: 3, sink: .02, worn: false })); softCollar(k, { S, m, gap: .52, high: [2.3, 2.6], w: .26, drop: .24, out: .17, off: .08, h: .04 })
}
/** The blouse of an officer: blouse() with its collar pressed open over shirt and tie. rank: how many pips, pip: their slot, back: the slot of the cloth below them (scarlet for the infantry). */
export const officerDress = ({ shirt = 'trim', tie = 'panel', rank = 2, pip = 'trim', back = 'rubber', to = 1.72, over, ...o } = {}) => blouse({ neck: null, to, ...o, over(k, S) { shirtTie(k, S, { shirt, tie, to }); openCollar(k, S, { m: o.m ?? 'main', to }); pips37(k, S, rank, { m: pip, back }); over?.(k, S) } })
/** The pips of an officer on both shoulder straps, from the sleeve inwards: 1 the second lieutenant, 2 the lieutenant, 3 the captain. Stars with four long points and a small round middle. m: worsted or brass, back: the cloth they are sewn on, or null. Draw them after the blouse; r: how far their points reach, d: how far off the shoulder. */
export const pips37 = (k, S, n, { m = 'trim', back = 'rubber', mid = back ?? 'frame', r = 1.75, d = .1 } = {}) => k.mirror(() => { for (let i = 0; i < n; i++) lay(k, S, 2.05 + i * .09 * (r / 1.75), 1.535 - i * .012, () => { const star = (R, q, z, h, slot) => flat(k, Array.from({ length: 16 }, (_, j) => { const a = j / 16 * 2 * PI, e = [R, R * .56, R * .74, R * .56][j % 4] * q; return [Math.sin(a) * e, Math.cos(a) * e] }).reverse(), z, h, slot, 0); if (back) flat(k, [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([x, y]) => [x * r * 1.3, y * r * 1.3]).reverse(), 0, .3, back, 0); k.one(() => { const z = back ? .3 : .06; star(r, 1, z, .2, m); k.at(0, 0, z + .2, () => k.lathe([[r * .26, 0], [r * .2, .12], [0, .15]], { axis: 'z', n: 8, m: mid })) }) }, { d }) })
/** The peaked cap of the service dress: khaki cloth, peak and band too, the crown a little higher in front and soft at the sides; a brown leather strap above the peak with a button at each end, a brass badge in front. In the frame of head(k). m: cloth, leather, brass: their slots. */
export const serviceCap = (k, { m = 'panel', leather = 'frame', brass = 'glass', id } = {}) => cm(k, () => k.at(0, 17.4, -.8, () => {
  const base = round(10.3, 9.2, 10.9), ring = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], low = a => -1.2 - Math.max(0, -Math.cos(a)) * 1.5
  surf(k, (p, q) => { const a = q * 2 * PI; return ring(a, base(a) + .5, lerp(low(a), 3.4, p)) }, { m, ps: 1, qs: 24, turn: true })
  surf(k, (p, q) => { const a = q * 2 * PI, c = Math.cos(a), s = Math.abs(Math.sin(a)), B = base(a) + .45, out = B + 2.5 + .3 * s, rim = 6.6 + 1.7 * Math.max(0, c) - .5 * s + .25 * Math.sin(a * 3 + 1); if (p < .45) { const t = p / .45; return ring(a, lerp(B, out, t ** .8), lerp(3.3, rim - .7, t)) } if (p < .58) { const t = (p - .45) / .13 * PI / 2; return ring(a, out + .12 * Math.sin(t * 2), rim - .7 + Math.sin(t) * 1.0) } const t = (p - .58) / .42; return ring(a, out * (1 - t), lerp(rim + .3, 8.0, t ** .7) - .35 * Math.sin(t * PI)) }, { m, ps: [0, .22, .45, .52, .58, .7, .85, 1], qs: 24, id, turn: true })
  // the peak: a stiff leaf that falls forward
  const leaf = (p, q, d) => { const a = lerp(-1.16, 1.16, q), e = Math.cos(a / 1.16 * PI / 2) ** .55, r = base(a) + .4 + p * 5.4 * e; return [Math.sin(a) * r, .8 - p * 2.6 * e - .5 * Math.sin(a) ** 2 * (1 - p) + d, Math.cos(a) * r] }
  surf(k, (p, q) => leaf(p, q, .35), { m, ps: 3, qs: 14 }); surf(k, (p, q) => leaf(p, q, 0), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => leaf(1, q, .35 * (1 - p)), { m, ps: 1, qs: 14 })
  for (const d of [0, .75]) k.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10 * 2 - 1) * 1.32; return ring(a, base(a) + .95, .9 + d - Math.cos(a) * .2) }), .42, { m: leather, n: 5, step: 1 }); k.mirror(() => k.at(9.9, 1.4, 2.7, () => k.lathe([[.95, 0], [.8, .5], [0, .7]], { axis: 'x', n: 7, m: brass })))
  k.at(0, 4.3, 11.4, () => k.one(() => { k.lathe([[1.7, 0], [1.5, .5], [0, .8]], { axis: 'z', n: 8, m: brass }); k.at(0, 2.2, .1, () => k.box(1.6, 1.7, .7, { m: brass, b: .2 })) }), [-.12, 0, 0])
}))
/**
 * The trench coat of an officer: thin khaki cotton down below the knee, two rows of leather buttons, wide lapels open over shirt and tie, the storm flap on his right breast, a shoulder strap with the pips of brass, a strap and buckle at each cuff, the shield over the back, a slit behind. Its halves swing with the legs. Its own belt is left off for the web belt.
 * m: cloth, stud: buttons, rank: how many pips, pip: their slot, shirt, tie: slots, long: how far below the waist.
 */
export const trench = ({ m = 'main', stud: st = 'frame', shirt = 'trim', tie = 'rubber', rank = 3, pip = 'glass', long = 3.3, fat = .08 } = {}) => {
  const G = coats.greatcoat({ m, stud: st, long, fat }), A = coats.smock({ m, fat })
  const at = (p, q, d = 0) => { const a = lerp(-.12, PI + .06, q), e = lerp(1, .74, Math.min(1, p * 1.3)), sq = x => Math.sign(x) * Math.abs(x) ** e, s = sq(Math.sin(a)), c = sq(Math.cos(a)), grow = clamp(p / .14 - .45, 0, 1), W = lerp(.94, 1.1, grow) + fat, r = 1 + p * .2 + (.035 * Math.sin(a * 6 + .6) + .02 * Math.sin(a * 11)) * p ** .7; return [s * (W * r + d), -.12 - p * (long - .12), .02 + (c > 0 ? c * lerp(.75, .86, grow) : c * lerp(.67, .86, grow)) * r + (c > 0 ? .6 * Math.sin(Math.min(1, p * 1.15) * PI / 2) * c ** .6 : 0) + d * c] }
  return { ...G,
    upper: (k, a, s) => A.upper(k, a, s), fore(k, b, s) { const S = A.fore(k, b, s); strap(k, S, [[-b + .46, 0], [-b + .46, PI], [-b + .46, 2 * PI]], 2.6, { m, h: .5, d: .15, seg: 5 }); lay(k, S, -b + .46, -1.9, () => { k.box(2.8, 3.6, .8, { m: st, b: .3 }); k.at(0, 0, .4, () => k.box(1.3, 1.8, .4, { m, b: 0 })) }, { off: .6 }); return S },
    torso(k) {
      const S = cloth(k, trunk(fat), { m, n: 24, seg: 2, id: TRUNK, folds: [...BLOUSEFOLDS, [.3, 1.9, .5, .4, .04, .09], [.3, -1.9, .5, -.4, .04, .09]] }); shirtTie(k, S, { shirt, tie, to: 1.42, w: .54 })
      k.mirror(() => { cover(k, S, { u: [S.to(2.03), S.to(1.36)], v: [p => .34 * (1 - p) - .02, p => .42 * (1 - p) + .58 * (1 - p) ** .5 * Math.min(1, .74 + p) + .02], h: .08, m, b: .02, na: 5, nb: 3, sink: .02, worn: false }); for (const y of [1.14, .52]) button(k, S, y, .36, { m: st, r: 1.35, d: .03 }); shoulderStrap(k, S, { m, stud: st }) })
      pen(k, S, [[1.36, -.04], [1.12, -.48], [.5, -.52], [0, -.52]], .04, { even: true, d: .035 }); cover(k, S, { u: [S.to(2.08), p => S.to(1.28 - .12 * Math.sin(p * PI))], v: [-1.4, -.74], h: .06, m, b: .02, na: 3, nb: 5, sink: .02, worn: false }); button(k, S, 1.36, -.82, { m: st, r: 1.1, d: .08 })
      softCollar(k, { S, m, gap: .5, high: [2.34, 2.64], w: .32, drop: .32, out: .22, off: .17, h: .05 }); pips37(k, S, rank, { m: pip, back: null, mid: st, r: 1.45 }); cover(k, S, { u: [S.to(2.1), p => S.to(1.24 - .16 * Math.sin(p * PI))], v: [2.1, 2 * PI - 2.1], h: .05, m, b: .02, na: 3, nb: 10, sink: .02, worn: false }); return S
    },
    pelvis(k) { const w = .92 + fat, f = .67 + fat, b = .57 + fat; return cloth(k, [[-.1, .02, w, f, b, 2.3], [.16, .02, w, f, b, 2.3]], { m, n: 18, id: TRUNK }) },
    // from under the belt down. The left half of the skirt laps over the right one, which goes on far below it: no gap opens when a leg swings
    tail(k) {
      const right = k.m.determinant() < 0, A = right ? -.62 : -.5, on = (p, q, d = 0) => at(p, (lerp(A, PI + .06, q) + .12) / (PI + .18), d - (right ? .07 * clamp(1 - q * 4, 0, 1) + .08 * clamp(q * 6 - 5, 0, 1) : 0))
      surf(k, (p, q) => on(p, q), { m, ps: 6, qs: 20, id: 64 }); surf(k, (p, q) => on(p, q, -.05), { m: 'ink', ps: 2, qs: 14, turn: true }); surf(k, (p, q) => on(1, q, -.05 * p), { m, ps: 1, qs: 20, id: 64 }); for (const q of [0, 1]) surf(k, (p, r) => on(p, q, -.05 * r), { m, ps: 6, qs: 1, turn: q === 1, id: 64 })
      k.one(() => { for (const [q, a, b] of right ? [[.5, .5, .96], [.8, .1, .5], [.44, .12, .2]] : [[.42, .12, .2], [.6, .55, .96]]) k.tube([0, .5, 1].map((t, i) => on(lerp(a, b, t), q + .014 * i * i, .004)), .009, { m: 'ink', n: 3, step: 1 }) })
      if (!right) free(k, 'ink', () => { for (let i = 0; i < 12; i++) { const [a, b] = [i / 12, (i + 1) / 12].map(p => [on(p, 0, .012), on(p, .008, .014)]); k.quad(a[0], b[0], b[1], a[1], [0, 0, 1]) } })
      if (!right) k.one(() => k.tube([.34, .5, .667, .833, .99].map(p => on(p, .95, .012)), .011, { m: 'ink', n: 4, step: 1 }))
      if (!right) for (const p of [.17, .35]) for (const v of [.36, -.36]) { const q = (v - A) / (PI + .06 - A), a = on(p, q, .03); k.at(...a, () => cm(k, () => k.lathe([[1.35, 0], [1.1, .5], [0, .7]], { axis: 'z', n: 7, m: st })), [-.2, v * .9, 0]) }
    },
  }
}
/** The web case of the revolver: a wide flap with two studs in a slanting line, below it the narrow case of the barrel, straight in front. In centimetres from the belt down; the barrel is towards the front on the right hip; flip: for the left one. open: empty, the flap folded back over the belt. */
export const pistolCase = (k, { m = 'trim', metal = 'glass', open = false, flip = false } = {}) => { const f = flip ? -1 : 1, F = P => flip ? P.map(([x, y]) => [-x, y]).reverse() : P, plate = (P, z, h, b) => flat(k, F(P), z, h, m, b)
  plate([[-8.6, 1.4], [6.4, 1.4], [7, -5], [7.2, -24], [5.6, -26.4], [1.6, -26.4], [.4, -24.6], [-.2, -15], [-7.4, -7.6]], 0, 4.4, 1.2); plate([[.4, -23.2], [7.2, -23.2], [7.2, -24.2], [.4, -24.2]], 4.3, .3, 0)
  if (open) { k.at(-1 * f, 1.2, 2.2, () => k.box(12.6, .5, 3, { m: 'ink', b: 0 })); k.at(0, 0, 0, () => plate([[-8.6, 9.4], [6.6, 8.6], [6.6, 1.4], [-8.6, 1.4]], .4, .8, .1), [-.18, 0, 0]) }
  else { k.at(-1.1 * f, 1.8, 2.5, () => k.box(15.6, 1.4, 5.4, { m, b: .5 })); plate([[-8.9, 2.2], [6.9, 2.2], [7.2, -2.6], [3.4, -7], [-8.2, -5.4], [-9.4, -2]], 4.6, .8, .2); for (const x of [-2.6, 1]) stud(k, x * f, -4.3, 5.4, metal, 1.1) }
}
/** The small square pouch of the officer's set, for the cartridges of the revolver or for the compass: a flap with one stud, a buckle above it that takes the end of a brace. Hang it on the belt at y = .3, v = .5. */
export const smallPouch = (k, { m = 'trim', metal = 'glass', w = 9.4, h = 10.4 } = {}) => { sack(k, w, h, 5.4, { m, e: 7, n: 12, top: .98, low: .95 }); k.at(0, .2, 2.8, () => k.box(w + .4, 1, 5.8, { m, b: .3 })); flat(k, [[-w * .52, .8], [w * .52, .8], [w * .53, -h * .46], [w * .4, -h * .56], [-w * .4, -h * .56], [-w * .53, -h * .46]], 5.3, .6, m); stud(k, 0, -h * .44, 5.9, metal, .95); block(k, 0, 6.4, .4, 2.6, 6.4, .6, m, 0); buckle(k, 0, 3.4, .9, 3.8, metal, m) }
/** The case of the field glasses: a stiff web box that is narrower above, a lid that falls over, one stud. */
export const glassCase = (k, { m = 'trim', metal = 'glass' } = {}) => { k.loft([[-15, 7.8, 3.2], [-14.4, 8.2, 3.6], [-3, 7.6, 3.4], [0, 7, 3.2]].map(([y, a, b]) => ({ y, p: [[-a, -b * .7], [-a * .8, -b], [a * .8, -b], [a, -b * .7], [a, b * .7], [a * .8, b], [-a * .8, b], [-a, b * .7]].map(([x, z]) => [x, z + 3.6]) })), { m, soft: true }); k.at(0, .4, 3.6, () => k.box(15.2, 1.6, 7.4, { m, b: .5 })); flat(k, [[-7.6, 1], [7.6, 1], [7.9, -4.6], [2.4, -7.6], [-2.4, -7.6], [-7.9, -4.6]], 7.1, .7, m); stud(k, 0, -5.8, 7.8, metal, 1) }
/**
 * Field glasses on the breast on a thin strap of leather, 6 by 30: two barrels that are thick in front, the hinge between them. They lie against the cloth, and the strap runs into the lugs at their outer sides. m: black, web: leather, y: the height of their middle,
 * over: how thick what lies under them is, in centimetres (buttons, a sling), neck: how far the strap lies off the cloth (more over lapels); d: for the neck only, as it was.
 */
export const fieldGlasses = (k, S, { m = 'metal', web = 'frame', y = 1.18, d = .8, neck = Math.min(d, .9), over = .5 } = {}) => {
  // where the breast is fullest behind them, above and below: there they touch it
  const out = h => Math.max(...[0, .14, -.14, .22, -.22].map(v => (S.out ?? S)(S.to(y + h * CM), v)[2])), [a, b, c] = [3.6, -2, -7.4].map(out), tip = clamp(Math.atan2(a - c, 11 * CM), -.3, .3), z = Math.max((a * 7.4 + c * 3.6) / 11, b) + (over - .65) * CM, sin = Math.sin(tip), cos = Math.cos(tip), at = ([x, h, q]) => [x * CM, y + (h * cos - q * sin) * CM, z + (h * sin + q * cos) * CM]
  const P = [[y + .4, .3], [Math.max(1.84, y + .6), .44], ...(neck >= 1 ? [[2.06, .66], [2.2, .98]] : [[2.12, .62]])], way = P.slice(1).flatMap((p, i) => [0, .25, .5, .75].map(t => p.map((e, j) => lerp(P[i][j], e, t)))).concat([P[P.length - 1]])
  for (const s of [1, -1]) overShoulder(k, S, [{ at: at([s * 5.9, -.4, 3.2]), n: [s, 0, .25] }, { at: at([s * 6, 2.6, 2.9]), n: [s * .8, .1, .6] }, ...way.map(([h, v]) => [h, s * v])], 1.3, { m: web, h: .35, d: neck, seg: 2, under: true })
  k.at(0, y, z, () => cm(k, () => {
    k.mirror(() => { k.at(3.6, 0, 3.4, () => { k.lathe([[0, -7.6], [2.0, -7.6], [2.7, -7.8], [2.8, -7], [2.6, -2.6], [2.1, -2], [2.1, 1.4], [1.6, 1.8], [1.6, 3], [1.9, 3.2], [1.9, 4.2], [0, 4.2]], { n: 12, m }); k.at(-1.2, .2, 0, () => k.box(3, 4, 3.8, { m, b: .6 })); k.lathe([[2.75, -5.8], [2.95, -5.7], [2.95, -5.2], [2.75, -5.1]], { n: 12, m: 'ink' }) }); k.at(5.9, .2, 3.3, () => k.box(.8, 1.3, 1.9, { m, b: .2 })) })
    k.at(0, -.6, 3.4, () => { k.box(2.4, 1.2, 1.6, { m, b: .2 }); k.at(0, -2.6, 0, () => k.box(2.2, 1, 1.4, { m, b: .2 })) })
  }), [tip, 0, 0])
}
/** The case for maps: a flat folder of canvas with a clear window over the map, a flap, loops with pencils at its side. On a strap: sling37. m: canvas, map: the slot of the paper. */
export const mapFolder = (k, { m = 'trim', map = null, edge = 'frame', w = 24, h = 27 } = {}) => { const a = w / 2; flat(k, [[-a, 0], [a, 0], [a + .3, -h + 1], [a - 1, -h], [-a + 1, -h], [-a - .3, -h + 1]], 0, 1.8, m, .4); if (map) { flat(k, [[-a + 2, -8.6], [a - 4.4, -8.6], [a - 4.4, -h + 2], [-a + 2, -h + 2]], 1.8, .25, map, 0); pen2(k, [[-a + 3, -12], [-2, -14.6], [3, -13.4], [a - 5.6, -17]], 2.1, .35); pen2(k, [[-4, -9.4], [-2.4, -16], [-5, -h + 3]], 2.1, .35) } flat(k, [[-a - .4, .9], [a + .4, .9], [a + .4, -6], [a - 1.4, -7.4], [-a + 1.4, -7.4], [-a - .4, -6]], 2, .6, m, .1); stud(k, 0, -6, 2.6); k.at(0, .4, 1.2, () => k.box(w + 1, 1, 2.6, { m, b: .3 })); for (const i of [0, 1]) k.at(a - 2.4 + i * 1.4, -15, 2.4, () => k.lathe([[0, -7], [.5, -6], [.5, 5.6], [0, 5.8]], { n: 6, m: i ? 'rubber' : edge })) }
/** The white cord of the whistle: from the left shoulder in a loop under the arm to the pocket of the breast. */
export const whistleCord = (k, S, { m = 'trim', d = .9 } = {}) => { const at = P => k.tube(P.map(([y, v]) => S(S.to(y), v, d * CM)), .5 * CM, { m, n: 5, step: 2 }); at([[2.2, 1.32], [1.92, 1.16], [1.62, .98], [1.5, .74]]); at([[2.2, 1.4], [1.8, 1.3], [1.44, 1.06], [1.46, .76]]) }
/** The sign of the 3rd Infantry Division: a black triangle, and in it a red one that stands on its point. red: its slot. */
export const thirdSign = (k, S, s, { red = 'rubber', y = -.42 } = {}) => { const B = sewn(k, S, s, y, { id: 90 }); B.cloth([[0, 3.3], [3.8, -3.1], [-3.8, -3.1]], 'ink'); B.cloth([[-1.9, .1], [1.9, .1], [0, -3.1]], red, { d: .02 }) }
/** A plain oblong of red cloth: the 1st Canadian Infantry Division. */
export const redPatch = (k, S, s, { m = 'rubber', y = -.44 } = {}) => sewn(k, S, s, y).cloth([[-3.8, 2.5], [3.8, 2.5], [3.8, -2.5], [-3.8, -2.5]], m)

// ================================================================ weapons
/** The No. 4 rifle: as guns.no4, with the wood where it really runs on under the receiver and the loose web sling. */
export const no4 = { ...guns.no4, draw(k, o = {}) { guns.no4.draw(k, { ...o, strap: null }); k.mirror(() => fin2(k, [[-1.8, -1.5], [14, -1.2], [14, -4.2], [3.6, -5], [2.6, -6.2], [-1.2, -6.3]], 2.02, .5, 'frame')); fin2(k, [[-4.6, .8], [-3.4, 3.6], [-2.4, 4.4], [-1.6, 3.2], [-1.4, .8]], -1.2, 2.4, 'metal'); if (o.strap !== null) webSling(k, { m: o.strap ?? 'trim', sag: o.sag ?? 9 }) } }
/** A flat plate in the plane of a gun, [z, y] places, from x on th thick. */
const fin2 = (k, pts, x, th, m) => k.at(x + th / 2, 0, 0, () => fin(k, pts, th, { m, b: Math.min(.2, th * .3) }))
/** The web sling of a rifle, loose below it: from the butt (z0, y0) to the band (z1, y1). sag: how far it hangs down. For a rifle that stands on its butt: low (below 1) lets the slack sink towards the butt, twist (radians) turns the flat of the strap to the side halfway, as a slack strap does, out: how far it hangs off to the right of the gun, past a magazine. */
export const webSling = (k, { m = 'trim', z0 = -25, y0 = -14.6, z1 = 44.6, y1 = -4.6, sag = 9, w = 3, low = 1, twist = 0, out = 1.2 } = {}) => { const N = 12, L = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [-.4 - Math.sin(t * PI) * out, lerp(y0, y1, t) - Math.sin(t ** low * PI) ** .8 * sag, lerp(z0, z1, t)] }); ribbon(k, L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(N, i + 1)], n = unit([.5, b[2] - a[2], -(b[1] - a[1])]); if (!twist) return [p, n]; const q = twist * Math.sin(i / N * PI) ** .6, c = Math.cos(q), s = Math.sin(q); return [p, unit([n[0] * c - s, n[1] * c, n[2] * c])] }), w, .4, { m, under: !!twist }) }
/**
 * The Sten Mk II with the T of steel tube for a butt, 76 cm long, measured on a photograph from the side: a pipe with a cocking slot on the right, the magazine level to the left in a short sleeve, before it the nut of the barrel with its holes and 8 cm of thin barrel; below a flat housing with a square guard. The butt falls away steeply: a tube with a three-cornered web behind the trigger, where the hand lies, and a plate with two holes 10 cm below the barrel.
 * m: steel, strap: the slot of a web sling or null, sag: how far it hangs down.
 */
export const sten2 = { len: 76, butt: [0, -10.4, -36.8], grip: { at: [0, -7.9, -13], bar: [0, .86, .5], thick: 1.6 }, grip2: { at: [0, -.2, 25.4], bar: [0, 0, 1], thick: 2.3 }, muzzle: 38, draw(k, { m = 'metal', strap = null, sag = 14 } = {}) {
  const side = (pts, x, th, slot = m, b = .2) => k.at(x, 0, 0, () => fin(k, pts, th, { m: slot, b }))
  k.lathe([[0, -11.4], [1.9, -11.4], [2.25, -11], [2.25, -9.6], [1.95, -9.4], [1.95, 12], [2.35, 12.2], [2.35, 20.2], [2.0, 20.4], [2.0, 29.6], [1.7, 30], [.85, 30.1], [.85, 38], [.5, 38], [.5, 37], [0, 37]], { axis: 'z', n: 12, m })
  // the housing of the trigger, its square guard, the trigger
  side([[-11, -1.4], [11, -1.4], [3.4, -6.6], [-.6, -6.8], [-2.4, -5.4], [-11, -5.4]], 0, 3.0); k.tube([[0, -5.2, -9.4], [0, -8.9, -9.2], [0, -9.1, -8.8], [0, -9.1, -4.4], [0, -8.9, -4], [0, -5.2, -3.9]], .34, { m, n: 5, step: 1 }); k.tube([[0, -5.2, -7.2], [0, -6.8, -7.1], [0, -8.2, -6.5]], .32, { m, n: 5, step: 2 }); for (const s of [1, -1]) k.at(s * 1.5, -4, -1.4, () => k.lathe([[.9, 0], [.8, .3], [0, .35]].map(([r, h]) => [r, h * s]), { axis: 'x', n: 8, m }))
  // right: the slot with its handle, the port for the cases; left: the sleeve and the magazine
  k.at(-1.86, .7, 0, () => { k.box(.3, .9, 17, { m: 'ink', b: 0 }); k.at(-1.5, 0, 8, () => k.lathe([[0, -1.5], [.75, -1.4], [.75, .6], [0, 1.4]], { axis: 'x', n: 8, m })) }); k.at(-2.2, .3, 16, () => k.box(.5, 2, 5, { m: 'ink', b: 0 }))
  k.at(4.2, 0, 16.2, () => k.box(5.6, 3.4, 5.4, { m, b: .4 })); k.at(16.4, 0, 16.2, () => k.box(20, 2.3, 3.4, { m, b: .25 })); k.at(26.2, 0, 16.2, () => k.box(.6, 2.6, 3.8, { m, b: 0 }))
  k.one(() => { for (const a of [.1, 1.67, 3.24, 4.81]) for (const z of [23, 25.4, 27.8]) k.at(Math.cos(a) * 1.93, Math.sin(a) * 1.93, z, () => k.lathe([[.6, .12], [0, .12]], { n: 6, m: 'ink' }), [0, 0, a - PI / 2]) })
  // the sights: a plate with a hole behind, a small blade in front
  k.at(0, 2.9, -10.2, () => k.box(1.7, 2.1, .5, { m, b: .1 })); k.at(0, 3.3, -9.92, () => k.lathe([[.3, 0], [0, .03]], { axis: 'z', n: 7, m: 'ink' })); k.at(0, 2.8, 20, () => k.box(.5, 1.3, 1.2, { m, b: 0 }))
  // the butt
  k.tube([[0, -2.8, -10.6], [0, -4.6, -17], [0, -10.2, -36.6]], 1.0, { m, n: 8, step: 2 }); side([[-18.4, -5], [-11, -3.2], [-11.2, -5.6], [-14.8, -9.3], [-15.8, -9.3]], 0, .7, m, 0); for (const s of [1, -1]) k.at(s * .36, -6.2, -14.6, () => k.lathe([[1.15, 0], [0, .04 * s]], { axis: 'x', n: 10, m: 'ink' }))
  side([[-38.2, -4.9], [-37.3, -4.8], [-35.5, -15.6], [-36.4, -15.9]], 0, 3.2, m, .3); for (const y of [-6.6, -14]) k.at(0, y, -37.95 + (-4.9 - y) * .165 - .02, () => k.lathe([[.75, 0], [0, -.04]], { axis: 'z', n: 8, m: 'ink' })); if (strap) webSling(k, { m: strap, z0: -32, y0: -9.6, z1: 20, y1: -2.6, sag, w: 2.6 })
} }
