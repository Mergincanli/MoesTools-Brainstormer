// The dress of the German army, 1939 to 1945: the field blouses by their year, collar, badges, belt and everything that hangs on it. For the men of the line and for the crews of guns and vehicles.
// All of it is drawn after museum pieces: which side a thing hangs on, how many buttons, which way a front closes.
//
//   coat: tunic({ year: 43 })                          the blouse: 36, 40, 42, 43 or 44 set its buttons, pockets and collar; open, rolled, rank and more change it
//   ...kit({ ammo: 'rifle', spade: 'straight' })       belt, straps and all that hangs on them, for soldier(): pick each piece by name
//
// A man has eight colours that he can use. pale(k, fn) draws with the lighter tone of a slot: grey steel from black leather, mouse grey braid from field grey wool. So metal stands for black leather, and pale metal for buckles and buttons.
import { Euler, Quaternion, Vector3 } from 'three'
import { rect, oval } from '../../shape.js'
import { cover } from '../../beasts.js'
import { MAN, ammoBelt, shell, round, face, cm, surf, cloth, trunk, pen, patch, lay, hang, ribbon, strap, around, sack, gear, grenades, flex, CM, BELT } from './people.js'
import { lerp, unit, cross, sub } from '../../forms.js'
import { tentRoll } from './de-dress-special.js'

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), bell = x => Math.exp(-x * x), add = (a, b, s = 1) => a.map((x, i) => x + b[i] * s)
const free = (k, m, fn) => k.one(() => { k.lathe([[0, 0], [0, 0]], { m }); fn() })
/** Everything in fn in the lighter tone of its slot: bare steel on black, braid on wool. */
export const pale = (k, fn) => { const own = Object.hasOwn(k, 'tri'), was = k.tri; k.tri = function (a, b, c, n, ink) { return was.call(this, a, b, c, n, ink, 1) }; try { fn() } finally { if (own) k.tri = was; else delete k.tri } }
const maybe = (k, yes, fn) => (yes ? pale(k, fn) : fn())
/** A point on a smooth line through points. */
const smooth = (V, t) => { const s = clamp(t, 0, 1) * (V.length - 1), i = Math.min(V.length - 2, Math.floor(s)), f = s - i, a = V[i - 1] ?? V[i], b = V[i], c = V[i + 1], d = V[i + 2] ?? c; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f)) }

// ---------------------------------------------------------------- small shapes, in centimetres: X to the right as you look at it, Y up, Z out of the cloth
/** An upright box with slanting sides: rows [y, width, depth] from below to above, its back on z = 0. */
const taper = (k, rows, m, { c = .7, x = 0, y = 0, z = 0 } = {}) => k.at(x, y, z, () => k.loft(rows.map(([q, w, d]) => ({ y: q, p: rect(w, d, Math.min(c, w * .3, d * .3)).map(([a, b]) => [a, b + d / 2]) })), { m }))
/** A flat piece seen from the front: its outline [x, y], from z on h thick. */
const flat = (k, pts, z, h, m, b = 0) => k.at(0, 0, z, () => k.plate(pts.map(([x, y]) => [x, -y]), h, { m, b }), [PI / 2, 0, 0])
/** A flat bar: x and y are the middle of its upper edge. */
const bar = (k, x, y, z, w, h, d, m) => flat(k, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], z, d, m)
const knob = (k, x, y, z, m = 'metal', r = .8) => pale(k, () => k.at(x, y, z, () => k.lathe([[r, 0], [r * .8, .4], [0, .5]], { axis: 'z', n: 6, m })))
/** A buckle: a frame with a tongue, w wide and h high. */
const buckle = (k, x, y, z, w, h, m = 'metal') => pale(k, () => { for (const s of [1, -1]) { bar(k, x, y + s * h / 2 + .3, z, w, .6, .5, m); bar(k, x + s * (w / 2 - .3), y + h / 2, z, .6, h, .5, m) } bar(k, x, y + .2, z + .3, .5, h * .55, .3, m) })
const ringD = (k, x, y, z, r, m = 'metal') => pale(k, () => k.at(x, y, z, () => k.tube(Array.from({ length: 8 }, (_, i) => { const a = i / 7 * 2 * PI; return [Math.sin(a) * r, Math.cos(a) * r, 0] }), .32, { m, n: 4, step: 1 })))

/**
 * Hangs a piece on the belt so that it lies against the cloth: its back touches the belt above and the widest place of the skirt below, so nothing of it sinks in and nothing floats. y, v and fn as for hang(). w, h: how wide it is and how far down it goes, in centimetres, off: how far off the cloth, turn: turned around Z.
 * The pockets of a blouse count too: S.lumps = [[top, bottom, from, to, how thick]]. wrap: a soft thing, it bends around the body: its back lies on the cloth from edge to edge.
 * fn(on): on(X, Y) tells how far back the cloth lies there (Z), for a strap from the piece to the belt.
 */
export const rest = (k, S, y, v, fn, { w = 16, h = 22, off = .3, turn = 0, lean = .5, wrap: soft = false } = {}) => {
  const u = S.to(y), n = S.normal(u, v), z = unit([n[0], 0, n[2]]), x = [z[2], 0, -z[0]], P = S(u, v), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), end = S.at(S.n)[1], rows = []
  for (let i = -1; i <= 10; i++) { const q = y - i / 10 * h * CM; if (q < end) break; const a = S.to(q); let most = -99; for (let j = -14; j <= 14; j++) { const e = v + j * .1, p = sub((S.out ?? S)(a, e), P), X = (p[0] * x[0] + p[2] * x[2]) / CM; if (Math.abs(X) > w / 2) continue; const lump = (S.lumps ?? []).find(([t, b, f, g]) => q < t && q > b && wrap(e - f) > 0 && wrap(g - e) > 0); most = Math.max(most, (p[0] * z[0] + p[2] * z[2] + (lump ? lump[4] : 0)) / CM) } if (most > -99) rows.push([i / 10 * h, most]) }
  const top = Math.max(0, ...rows.filter(r => r[0] <= 2.5).map(r => r[1])), slope = clamp(Math.max(-.05, ...rows.filter(r => r[0] > 2.5).map(r => (r[1] - top) / r[0])), -.05, lean)
  const on = (X, Y) => { const u = S.to(Math.min(.02, y + Y * CM)), at = j => { const p = sub((S.out ?? S)(u, v + (j - 30) * .06), P); return [(p[0] * x[0] + p[2] * x[2]) / CM, (p[0] * z[0] + p[2] * z[2]) / CM] }; for (let j = 0; j < 60; j++) { const [[a, c], [b, d]] = [at(j), at(j + 1)]; if (a <= X && b > X) return lerp(c, d, (X - a) / (b - a)) - top - off + slope * Y } return 0 }
  let way = () => fn(on)
  if (soft) {
    // how far the cloth falls back to both sides of the middle, the nearest at any height
    const N = 12, back = Array(N + 1).fill(-99); for (let i = 0; i <= 10; i++) { const q = y - i / 10 * h * CM; if (i && q < end) break; const u = S.to(Math.max(q, end + .03)), L = Array.from({ length: 61 }, (_, j) => { const p = sub((S.out ?? S)(u, v + (j - 30) * .06), P); return [(p[0] * x[0] + p[2] * x[2]) / CM, (p[0] * z[0] + p[2] * z[2]) / CM - top - slope * i / 10 * h] }); for (let n = 0; n <= N; n++) { const X = (n / N - .5) * w; for (let j = 0; j < 60; j++) { const [[a, c], [b, d]] = [L[j], L[j + 1]]; if (a <= X && b > X) back[n] = Math.max(back[n], lerp(c, d, (X - a) / (b - a))) } } }
    const at = X => { const t = clamp(X / w + .5, 0, .9999) * N, i = Math.floor(t); return clamp(lerp(back[i], back[i + 1], t - i), -7, 0) }; way = () => flex(k, ([X, Y, Z]) => [X, Y, Z + (at(X - 1.2) + at(X) + at(X + 1.2)) / 3], () => fn(on), null, .25)
  }
  hang(k, S, y, v, () => k.at(0, 0, top + off, () => k.at(0, 0, 0, way, [-Math.atan(slope), 0, 0]), [0, 0, turn]))
}

// ---------------------------------------------------------------- the blouse
/** A button of painted steel. */
export const steelButton = (k, S, y, v, { m = 'metal', r = 1, d = .01 } = {}) => pale(k, () => lay(k, S, y, v, () => k.lathe([[r, 0], [r * .85, .55], [r * .4, .62], [0, .5]], { axis: 'z', n: 8, m }), { d }))
/** The cloth S with its folds and bulges, for what is sewn on it. */
const folded = S => Object.assign((u, v, d = 0) => { const n = S.normal(u, v); return S.out(u, v).map((x, i) => x + n[i] * d) }, { to: S.to, y: S.y, at: S.at, axes: S.axes, normal: S.normal, n: S.n })
/** A sewn-on pocket with a flap. y: [top, bottom], v: [from, to]. cut: 'wave' the pointed flap to 1942, 'straight' the plain one from 1943. pleat: the box pleat down its middle to 1941. deep: how far it stands off (the lower ones are roomy). */
export function tunicPocket(k, S, [y1, y0], [v0, v1], { m = 'main', cut = 'straight', pleat = false, deep = .04, flap = .36, stud = 'metal', na = 2, nb = 3 } = {}) {
  const a = S.to(y1), b = S.to(y0), f = lerp(a, b, flap), c = (v0 + v1) / 2, low = cut === 'wave' ? q => bell((q - .5) / .15) * .1 + (bell(q / .16) + bell((1 - q) / .16)) * .035 : () => 0
  cover(k, S, { u: [a, b], v: [q => v0 + .025 * bell(q / .3), q => v1 - .025 * bell(q / .3)], h: deep, m, b: .025, na, nb, sink: .03, worn: false })
  if (pleat) for (const s of [-1, 1]) pen(k, S, [[lerp(y1, y0, flap), c + s * .055], [y0 + .04, c + s * .055]], .017, { even: true, d: deep + .018, seg: 2 })
  cover(k, S, { u: [a - .03, q => f + (b - a) * low(q)], v: [v0 - .025, v1 + .025], h: deep + .03, m, b: .022, na: 2, nb: cut === 'wave' ? 9 : 4, sink: .02, worn: false })
  if (stud) steelButton(k, S, lerp(y1, y0, flap * .74 + (cut === 'wave' ? .05 : 0)), c, { m: stud, r: .95, d: deep + .022 })
}
/** The trunk in a blouse: its top is cut around the neck, low in front and high behind, so that the neck stands free in the collar. fat: how thick the cloth is. */
export const bodice = (fat = 0) => trunk(fat).slice(1).map((r, i) => [r[0] + ([.09, .07][i] ?? 0), ...r.slice(1)])
const root = (a, y, w) => [Math.sin(a) * w, y, .018 + Math.cos(a) * (w - .03)]
/** Places on the leaf of fallCollar(): at(p, q, d), as its more() gets it. */
const leafOn = (S, { fold, edge, wide = .43, puff = .05 }) => (p, q, d = 0) => { const [a, y] = smooth(fold, q), [ye, ve] = smooth(edge, q), A = root(a, y, wide), u = S.to(ye), B = S(u, ve, .045), n = S.normal(u, ve), o = unit([Math.sin(a), .75, Math.cos(a)]), g = unit(add(o.map(x => x * (1 - p)), n, p)), r = Math.sin(p * PI) * puff + (p < .12 ? -.03 * (1 - p / .12) : 0); return A.map((x, i) => lerp(x, B[i], p) + g[i] * (r + d)) }
/**
 * A collar that rises a little at the neck and falls down over the cloth S, in one half that is mirrored. fold: its upper line as [angle around the neck, height], edge: its lower one as [height, angle] on S, both from the front to the back. wide: how far the fold stands from the middle of the neck, puff: how much the cloth bulges between fold and edge, shut: it closes around the neck, nothing below it is seen.
 * more(at): draws on it, with at(p, q, d) a place on it: p from 0 at the fold to 1 at the edge, q from 0 in front to 1 behind, d off it.
 */
export function fallCollar(k, S, { fold, edge, m = 'main', h = .035, wide = .43, id = 91, puff = .05, shut = false, more } = {}) {
  const at = leafOn(S, { fold, edge, wide, puff })
  const Q = [0, .05, .12, .22, .36, .52, .68, .84, 1]
  k.mirror(() => {
    surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: Q, id })
    surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: 8, id }); surf(k, (p, q) => at(q, 0, h * (1 - p)), { m, ps: 1, qs: 4, id, turn: true })
    // the part that stands, inside: it begins on the fold itself, at the same places, so that no gap opens between the two
    surf(k, (p, q) => { const [a, y] = smooth(fold, q), low = shut ? root(a, y - .01, .345) : root(a, y - .19, wide - .03); return at(0, q, h).map((x, i) => lerp(x, low[i], p)) }, { m, ps: 1, qs: Q, id, turn: true })
    more?.(at)
  })
}
/**
 * The two bars of braid on each half of a collar: straight, 7.5 cm long and 3.5 cm high together, side by side along the front part of the leaf. at: a place on the leaf (see fallCollar), called inside k.mirror(). m: their slot, light: in its lighter tone.
 * under: the slot of the cloth patch they are sewn on (null: none), core: the slot of the line along the middle of each bar (null: none), line: how wide that line is. l, w, gap: how long and how high a bar is and how far apart they are, in centimetres. from: [p, q], the middle of their front end. id: that of the collar, so that they get no line of ink.
 */
export function collarBars(k, at, { m = 'main', light = true, under = null, core = null, line = .4, l = 7.4, w = 1.35, gap = .7, from = [.52, .05], id = 91 } = {}) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], A = at(...from), dir = unit(sub(at(from[0] + .03, from[1] + .36), A)), up = unit(sub(at(from[0] - .2, from[1] + .15), at(from[0] + .2, from[1] + .15))), out = unit(cross(dir, up)), side = cross(out, dir)
  // the place on the leaf that lies x along the bar and y above its middle, so that a bar stays straight on the round collar
  const place = (x, y, d) => { let p = from[0], q = from[1] + x * .8; const e = 1e-3, R = (p, q) => { const o = sub(at(p, q), A); return [dot(o, dir) - x, dot(o, side) - y] }; for (let i = 0; i < 7; i++) { const [a, b] = R(p, q), [c, f] = R(p + e, q), [g, h] = R(p, q + e), pa = (c - a) / e, pb = (f - b) / e, qa = (g - a) / e, qb = (h - b) / e, D = pa * qb - pb * qa || 1e-9; p = clamp(p - (a * qb - b * qa) / D, 0, 1); q = clamp(q - (pa * b - pb * a) / D, 0, 1) } return { at: at(p, q, d), n: unit(sub(at(p, q, .1), at(p, q))) } }
  const strip = (x0, x1, y0, y1, d, slot) => { k.piece = id - 1; free(k, slot, () => { const n = 4, P = [y0, y1].map(y => Array.from({ length: n + 1 }, (_, i) => place(lerp(x0, x1, i / n) * CM, y * CM, d))); for (let i = 0; i < n; i++) { const [a, b, c, f] = [P[0][i], P[0][i + 1], P[1][i + 1], P[1][i]]; k.quad(a.at, b.at, c.at, f.at, [a.n, b.n, c.n, f.n]) } }) }
  if (under) strip(-.35, l + .35, -w - gap / 2 - .35, w + gap / 2 + .35, .012, under)
  for (const s of [1, -1]) { const y = s * (gap + w) / 2; maybe(k, light, () => strip(0, l, y - w / 2, y + w / 2, .024, m)); if (core) strip(.3, l - .3, y - line / 2, y + line / 2, .034, core) }
}
/** The lines of the collar of a blouse: [angle around the neck, height] where it folds, [height, angle on the trunk] where it ends, both from the hook in front to the nape. open: worn open. point: 1 for an officer's long points, stand: how high it stands at the nape, over: how thick the smock is that it is pulled out over.
 * lift: how much higher the fold is in front. flat: the older, wide lines. Only for a tunic() on which collarBraid() of de-dress-special.js is drawn afterwards: it knows no others. tunic({ braid }) needs neither. */
const collarLines = ({ open = false, point = 0, stand = 2.47, over = 0, lift = 0, flat = false }) => {
  if (flat) return { fold: [[.03, 2.24], [.5, 2.26], [1.1, 2.32], [1.8, 2.39], [2.5, 2.44], [PI, 2.47]], edge: [[1.88, .19], [1.93, .44], [2.11, .98], [2.24, 1.57], [2.29, 2.3], [2.28, PI]], wide: .43, shut: true }
  const e = stand - 2.47, rise = a => (1 - Math.cos(a)) / 2, F = open ? [[.5, 2.17], [.74, 2.27], [1.05, 2.36], [1.4, 2.42], [1.85, 2.46], [2.45, 2.48], [PI, 2.48]] : [[.03, 2.2], [.36, 2.235], [.72, 2.3], [1.12, 2.375], [1.6, 2.435], [2.35, 2.475], [PI, 2.48]]
  const E = open ? [[1.93, .46], [2.0, .53], [2.09, .7], [2.17, .97], [2.235, 1.5], [2.22, 2.3], [2.17, PI]] : [[1.9 - point * .05, .2 + point * .01], [1.985 - point * .02, .315], [2.08, .48], [2.17, .77], [2.235, 1.48], [2.22, 2.3], [2.17, PI]]
  return { fold: F.map(([a, y]) => [a, y + e * rise(a) + (over * 1.05 + lift) * (1 - rise(a))]), edge: E.map(([y, v]) => [y + over * .35, v]), wide: (open ? .455 : .425) + over * .4, puff: .02, shut: !open }
}
// a thick coat reaches higher at the throat: there the fold goes up with it, so that it is not buried in the cloth
const linesOn = (S, { open = false, over = 0, ...o } = {}) => {
  let a = 0, b = S.n; for (let i = 0; i < 20; i++) { const c = (a + b) / 2; if (S(c, 0)[2] < .41) a = c; else b = c }
  const up = S(a, 0)[1] - 2.16 - over * 1.05; return collarLines({ open, over, ...o, lift: open || up < .03 ? 0 : up })
}
/** Where a strap lies that goes around the neck over the collar of layCollar(): at(p, q, d), p from 0 at the fold to 1 at the edge, q from 0 in front to 1 at the nape, d off the trunk's cloth, for the left half. The options are those of layCollar(). */
export const collarLeaf = (S, { open, point, stand, over, flat } = {}) => leafOn(S, linesOn(S, Object.fromEntries(Object.entries({ open, point, stand, over, flat }).filter(([, v]) => v !== undefined))))
/**
 * The collar of the blouse: it stands close around the neck, hooked at the pit of the throat, and falls steeply, so that only its edge lies on the collarbone. It rests on the trunk S. open: worn open, its points apart. m: its cloth. tabs: the slot of the two bars of braid on each side (null: none), light, patch, core: see collarBars(). matt: the dull grey bars woven from 1940 on, with a broad line of the wool in each (as they are if tabs is the slot of the wool itself).
 * braid: the slot of the flat silver braid that a sergeant has along the edge and the front of it. point: 1 gives it the long points of an officer's. stand: how high it stands behind. over: how thick the smock is that it is pulled out over. Returns nothing; more(at) draws on each half.
 */
export function layCollar(k, S, { m = 'main', open = false, tabs = 'main', light = true, matt = tabs === m, patch: under = null, core = null, braid = null, h = .035, stand = 2.47, point = 0, over = 0, flat = false, more } = {}) {
  const H = open ? h + .012 : h
  fallCollar(k, S, { ...linesOn(S, { open, point, stand, over, flat }), m, h: H, more(at) {
    const on = (p, q, d = 0) => at(p, q, H + d)
    if (braid) { surf(k, (p, q) => on(lerp(.8, .94, p), lerp(.012, 1, q), .014), { m: braid, ps: 1, qs: [0, .05, .12, .22, .36, .52, .68, .84, 1], id: 91 }); surf(k, (p, q) => on(lerp(.05, .8, p), lerp(.012, .05, q), .014), { m: braid, ps: 4, qs: 1, id: 91 }) }
    if (tabs) collarBars(k, on, { m: tabs, light, under, core: core ?? (matt ? m : null), line: core ? .4 : .5, ...(braid ? { from: [.44, .075], w: 1.2, gap: .5 } : {}) })
    more?.(on)
  } })
}
/** The grey shirt that shows in an open blouse: its front down to the first button that is closed, its own soft collar, open at the throat. inner: its slot, skin: that of the neck, low: where the opening ends. */
export function shirtFront(k, S, { inner = 'rubber', skin = 'accent', low = 1.74 } = {}) {
  patch(k, S, [[2.36, -1.0], [2.36, 1.0], [2.2, .62], [2.0, .36], [low, .02], [2.0, -.36], [2.2, -.62]], inner, { d: .02 }); patch(k, S, [[2.37, -.62], [2.37, .62], [2.2, .26], [2.02, .03], [2.2, -.2]], skin, { d: .032, id: 71 })
  pen(k, S, [[2.02, .02], [low, .02]], .022, { even: true, d: .03 }); steelButton(k, S, 1.9, 0, { m: inner, r: .55, d: .03 })
  fallCollar(k, S, { m: inner, h: .018, wide: .41, puff: .012, id: 93, fold: [[.3, 2.16], [.7, 2.24], [1.2, 2.34], [1.9, 2.42], [2.5, 2.46], [PI, 2.48]], edge: [[1.97, .2], [2.04, .36], [2.14, .64], [2.22, 1.2], [2.28, 2.2], [2.28, PI]] })
}
/** The boards on the shoulders: rounded at the neck, sewn into the sleeve, a coloured edge around them. m: their cloth, edge: the colour of the branch, light: in its lighter tone. officer: braided silver cord instead of cloth. braid: the slot of the flat silver braid that a sergeant has around the strap, pips: how many stars on it, star: their slot, the grey metal of the buttons if not given. */
export function shoulderStraps(k, S, { m = 'main', edge = 'trim', light = false, stud = 'metal', w = 4.6, d = .55, officer = false, braid = null, pips = 0, star = stud } = {}) {
  // from the edge of the collar to the seam of the sleeve, where it is sewn in
  const L = [[2.25, 1.5], [2.165, 1.508], [2.075, 1.52], [1.94, 1.535]], PS = [0, .03, .09, .2, .42, .66, .88, 1], at = (p, q, wide, e) => { const [y, v] = smooth(L, p), u = S.to(y), n = S.normal(u, v), t = unit(sub(S(S.to(y - .02), v), S(S.to(y + .02), v))), s = unit(cross(n, t)), x = (q * 2 - 1) * wide * CM / 2 * Math.sqrt(clamp(1 - (1 - Math.min(1, p * 5)) ** 2, .02, 1)), z = (p > .86 ? lerp(e, .1, ((p - .86) / .14) ** 2) : e) * CM; return S(u, v).map((c, i) => c + s[i] * x + n[i] * z) }
  k.mirror(() => {
    const slab = (wide, e, h, slot, p0 = 0) => { surf(k, (p, q) => at(lerp(p0, 1, p), q, wide, e + h), { m: slot, ps: PS, qs: 2, id: 92 }); for (const q of [0, 1]) surf(k, (p, r) => at(lerp(p0, 1, p), q, wide, e + h * r), { m: slot, ps: PS, qs: 1, turn: q === 1, id: 92 }) }
    if (edge) maybe(k, light, () => slab(w + 1.1, d, .35, edge)); slab(w, d + .15, .45, m, .025)
    if (braid) { pale(k, () => slab(w - .3, d + .55, .12, braid, .04)); slab(w - 2.1, d + .62, .14, m, .13) }
    const top = d + (braid ? .8 : .6)
    for (let i = 0; i < pips; i++) { const p = .6 - i * .24, [y, v] = smooth(L, p), n = S.normal(S.to(y), v); lay(k, S, y, v, () => pale(k, () => flat(k, Array.from({ length: 8 }, (_, j) => { const a = j / 4 * PI, r = j % 2 ? .62 : 1.15; return [Math.sin(a) * r, Math.cos(a) * r] }), 0, .5, star)), { d: top * CM }) }
    // the cords of an officer's board lie side by side: the lines between them end inside it
    if (officer) for (const x of [-.25, 0, .25]) free(k, 'ink', () => { const N = 8, W = x ? .016 : .024, R = [-1, 1].map(s => Array.from({ length: N + 1 }, (_, i) => at(lerp(x ? .17 : .27, .93, i / N), .5 + x + s * W, w, d + .64))); for (let i = 0; i < N; i++) k.quad(R[0][i], R[0][i + 1], R[1][i + 1], R[1][i], [.2, 1, 0]) })
    const [y, v] = smooth(L, .15); lay(k, S, y, v, () => pale(k, () => k.lathe([[1, 0], [.9, .5], [.45, .68], [0, .7]], { axis: 'z', n: 9, m: stud })), { d: top * CM })
  })
}
/** A flat badge sewn on a surface S: its outline [x, y] in centimetres around [height, angle]. It follows the cloth. */
export const badge = (k, S, y, v, pts, m, { d = .02, light = false, size = .22 } = {}) => { const u = S.to(y), e = .02, w = Math.hypot(...sub(S(u, v + e), S(u, v - e))) / (2 * e); maybe(k, light, () => patch(k, S, pts.map(([a, b]) => [y + b * CM, v + a * CM / w]), m, { d, size })) }
/** The army's eagle on the right breast, as a small plain bird: straight wings, nothing in its claws. m: its slot, light: in its lighter tone, back: the cloth below it (null: none). */
export function breastEagle(k, S, { m = 'main', light = true, back = null, y = 1.75, v = -.44, s = 1, d = .02 } = {}) {
  const f = l => l.map(p => p.map(x => x * s)); if (back) badge(k, S, y, v, f([[-5.2, 1.6], [-4.8, .1], [-1.2, -2.4], [1.2, -2.4], [4.8, .1], [5.2, 1.6]]), back, { d })
  badge(k, S, y, v, f([[-4.6, 1.2], [-4.3, .2], [-1.5, -.45], [-.6, -.6], [-.8, -1.7], [0, -2.0], [.8, -1.7], [.6, -.6], [1.5, -.45], [4.3, .2], [4.6, 1.2], [.8, .7], [.5, 1.55], [-.3, 1.8], [-.8, .7]]), m, { light, d: d + (back ? .012 : 0) })
}
/** Chevrons of a Gefreiter (n: 1) or Obergefreiter (n: 2) on the left upper arm. A is that arm's surface. */
export const chevrons = (k, A, { n = 1, m = 'main', light = true, back = null, y = -.62, v = -PI / 2, d = .02 } = {}) => { if (back) badge(k, A, y, v, [[-4.4, 2.4], [4.4, 2.4], [0, -5]], back, { d }); for (let i = 0; i < n; i++) { const w = 3.7 - i * 1.25, h = 5 * w / 3.7, t = 1.0, q = 1.6; badge(k, A, y, v, [[-w, q], [-w + t * 1.25, q], [0, q - h + t * 1.75], [w - t * 1.25, q], [w, q], [0, q - h]], m, { light, d: d + .012 }) } }

/** A set-in sleeve that falls flat from the shoulder. v 0 is the elbow, PI its bend. fat: how thick and wide the cloth is, cuff(k, S, b, s): what is drawn at the wrist instead of a turned hem. */
export const sleeve = ({ m = 'main', fat = .01, cuff } = {}) => ({
  upper(k, a, s, bent = .6) { const h = .012 + .07 * bent; return cloth(k, [[-.262, 0, .0004, .0004, .0004], [-.24, 0, .13, .14, .14], [-.15, 0, .262 + fat, .28 + fat, .28 + fat], [.06, 0, .345 + fat, .375 + fat, .375 + fat], [.45, 0, .355 + fat, .395 + fat, .38 + fat], [1.1, 0, .34 + fat, .36 + fat, .355 + fat], [a, .03, .33 + fat, .35 + fat, .34 + fat], [a + .16, .05, .27 + fat, .27 + fat, .27 + fat]], { m, n: 20, seg: 2.3, id: s > 0 ? 61 : 62, folds: [[-.3, 1.9, 1.0, .5, .04, .1, 0], [-.62, 1.2, 1.1, -.5, .05, .11, .5], [-1.0, .9, 1.0, -.5, .035, .11, 0], [-a + .78, PI - .35, 1.7, .34, h * .75, .1, .45], [-a + .46, PI - .15, 2.1, .2, h, .1, .5], [-a + .14, PI, 2.3, .06, h * 1.1, .1, .5], [-a + .3, .5, .9, -.3, .04, .1, 0]] }) },
  fore(k, b, s, bent = .6) {
    const h = .012 + .07 * bent, S = cloth(k, [[-.3, .03, .0004, .0004, .0004], [-.27, .03, .17, .18, .16], [-.18, .04, .3 + fat, .32 + fat, .29 + fat], [.06, .03, .335 + fat, .365 + fat, .335 + fat], [.5, 0, .32 + fat, .335 + fat, .33 + fat], [1.0, 0, .28 + fat, .28 + fat, .28 + fat], [b - .02, 0, .25 + fat, .25 + fat, .25 + fat], [b + .06, 0, .215 + fat, .215 + fat, .215 + fat]], { m, n: 20, seg: 2.3, id: s > 0 ? 61 : 62, folds: [[-.14, PI, 2.3, -.06, h * 1.1, .09, .5], [-.42, PI + .15, 2.0, -.2, h * .9, .1, .5], [-.74, PI + .4, 1.6, -.32, h * .65, .1, .4], ...(cuff ? [] : [[-b + .66, .8, 1.5, .2, .024, .09, .4], [-b + .5, -1.6, 1.2, -.15, .02, .08, 0]])] })
    if (cuff) cuff(k, S, b, s); return S
  },
})

/** The deep cuff of an officer's tunic, turned back over the sleeve and open behind: give it as cuff in sleeve(). */
export const turnBack = (m = 'main') => (k, S, b) => { cover(k, S, { u: [S.to(-b + .7), S.to(-b + .02)], v: [PI * .1, 2 * PI + PI * .16], h: .055, m, b: .022, na: 2, nb: 14, sink: .02, worn: false }) }

const YEARS = {
  36: { buttons: 5, cut: 'wave', pleat: true, long: 1.42 }, 40: { buttons: 5, cut: 'wave', pleat: true, long: 1.42 }, 42: { buttons: 6, cut: 'wave', pleat: false, long: 1.44 },
  43: { buttons: 6, cut: 'straight', pleat: false, long: 1.5 }, 44: { buttons: 6, cut: 'straight', pleat: false, long: .5, short: true },
}
const PULL = [[1.5, 1.45, .55, .6, .033, .12, .5], [1.5, -1.45, .55, -.6, .033, .12, .5], [1.1, 1.45, .5, .5, .021, .11, 0], [1.1, -1.45, .5, -.5, .021, .11, 0], [.6, 1.4, 1, -.35, .03, .12, .5], [.54, -1.4, 1, .35, .03, .12, .5], [.2, .8, .9, -.12, .03, .1, 0], [.18, -.9, .9, .12, .03, .1, 0], [.24, 2.4, 1, -.25, .036, .12, .5], [.28, -2.4, 1, .25, .036, .12, .5], [1.3, 2.3, .8, .5, .027, .11, .45], [1.3, -2.3, .8, -.5, .027, .11, .45], [.6, 2.75, .6, -.4, .024, .1, 0], [.62, -2.75, .6, .4, .024, .1, 0]]
/**
 * The field blouse. year: 36 (dark green collar if collar says so, five buttons, pleated pockets with pointed flaps), 40 (the same, grey collar), 42 (no pleats, six buttons), 43 (straight flaps), 44 (short, a band at the waist, two pockets).
 * m: wool, collar and board: their slots, piping: the edge of the boards, tabs: the braid on the collar, tabLight: in its lighter tone, patch: the cloth below it, core: the coloured line in it, matt: the dull bars of the later years (see layCollar), braid: the silver braid of a sergeant along the edge of the collar. eagle: false for none, eagleOn: its cloth. rank: 0 to 2 chevrons. open: the collar worn open, inner: what shows in it (a slot, or null for the skin alone).
 * rolled: sleeves turned up over the forearm. step: [left, right], how far the skirt is lifted by a thigh that comes forward (below 0: one that goes back), so that it lies over the leg. long: how far the skirt goes down. buttons: 5 or 6, if not those of the year. bends: [left, right], how far an arm is bent (0 to 1) if it hangs down: a straight sleeve has no folds in the elbow. breast: false leaves out the breast pockets that bags cover. fine: the pockets of the skirt in small pieces, for a skirt that is laid over the thighs afterwards. For an officer: cuffs: true (turned back), point: 1 (a pointed collar), boards: { officer: true, m: silver }.
 */
export function tunic({ year = 43, m = 'main', collar = m, board = collar, piping = 'trim', pipeLight = false, tabs = m, tabLight = true, patch: under = null, core = null, matt, braid = null, eagle = m, eagleOn = null, rank = 0, rankOn = null, open = false, inner = 'panel', rolled = false, stud = 'metal', fat = .03, step = [0, 0], long, boards = {}, buttons, cuffs = false, point = 0, bends = [], breast = true, fine = false } = {}) {
  const Y = { ...YEARS[year], ...(long ? { long } : {}), ...(buttons ? { buttons } : {}) }, C = sleeve({ m, cuff: cuffs ? turnBack(m) : undefined }), hem = Y.long, first = open ? 1 : 0, B = Y.buttons === 5 ? [2.13, 1.62, 1.11, .58] : [2.13, 1.72, 1.3, .86, .4]
  return {
    upper(k, a, s, bent) { const S = C.upper(k, a, s, bends[s > 0 ? 0 : 1] ?? bent); if (rank && s > 0) chevrons(k, S, { n: rank, m: tabs || m, light: tabLight, back: rankOn }); return S },
    fore(k, b, s, bent) {
      if (rolled) return turnedUp(k, b, s, { m })
      const S = C.fore(k, b, s, bends[s > 0 ? 0 : 1] ?? bent); if (cuffs) return S
      // the slit of the cuff behind, with its button
      pen(k, S, [[-b + .62, .5], [-b + .02, .5]], .02, { even: true, seg: 2 }); steelButton(k, S, -b + .16, .74, { m: stud, r: .7 }); return S
    },
    torso(k) {
      const S = cloth(k, bodice(fat), { m, n: 26, seg: 2, id: 65, folds: PULL })
      if (open) {
        // the shirt with its collar, and the two lapels
        if (inner) shirtFront(k, S, { inner }); else patch(k, S, [[2.37, -.8], [2.37, .8], [2.2, .5], [1.74, .02], [2.2, -.5]], 'accent', { d: .03, id: 71 })
        k.mirror(() => { patch(k, S, [[1.7, -.02], [1.9, .19], [2.05, .4], [2.02, .66], [1.93, .8], [1.83, .42]], m, { d: .04, size: .3 }) })
      }
      layCollar(k, S, { m: collar, open, tabs, light: tabLight, matt, patch: under, core, braid, point, flat: !!boards.braid && !braid && !tabs })
      // the left front lies over the right one
      pen(k, S, [[open ? 1.72 : 2.18, -.085], [1.66, -.085], [1.1, -.085], [.5, -.085], [0, -.085]], .02, { even: true, d: .03 }); for (const y of B.slice(first)) steelButton(k, S, y, 0, { m: stud, r: 1.05 })
      if (breast) for (const s of [1, -1]) tunicPocket(k, S, [1.6, .74], s > 0 ? [.2, .98] : [-.98, -.2], { m, cut: Y.cut, pleat: Y.pleat, deep: .035, stud })
      shoulderStraps(k, S, { m: board, edge: piping, light: pipeLight, stud, ...boards }); if (eagle) breastEagle(k, S, { m: eagle, back: eagleOn })
      if (Y.short) pen(k, S, [[.17, 0], [.17, PI], [.17, 2 * PI]], .03, { even: true, seg: 9, d: .045 })
      // the two seams of the back
      k.mirror(() => { pen(k, S, [[1.55, 1.95], [1.1, 2.28], [.55, 2.5], [0, 2.54]], .016, { even: true, seg: 3 }) }); return S
    },
    pelvis(k) {
      const w = .93 + fat, f = .68 + fat, b = .59 + fat, lift = Math.max(0, step[0], step[1]) * .25, over = [1, -1].flatMap((s, i) => step[i] ? [[-hem - .05, s * (step[i] > 0 ? .68 : 2.3), 1.3, 0, Math.abs(step[i]), .85, 0]] : [])
      const rows = Y.short ? [[-.12, .02, w + .02, f + .02, b + .02, 2.3], [.0, .02, w + .05, f + .05, b + .05, 2.3], [.22, .02, w + .1, f + .06, b + .15, 2.3], [.44, .02, w + .11, f + .05, b + .2, 2.3], [hem, .02, w + .1, f + .03, b + .19, 2.3]]
        : [[-.1, .02, w, f, b, 2.3], [.12, .02, w + .03, f + .02, b + .05, 2.3], [.5, .01, w + .15, f + .06 + lift * .4, b + .17, 2.3], [1.0, .01, w + .22, f + .15 + lift, b + .23, 2.6], [hem, .01, w + .27, f + .22 + lift * 1.6, b + .27, 2.8]]
      const S = cloth(k, rows, { m, n: 28, seg: Y.short ? 1 : 2, id: 65, folds: Y.short ? [[-.1, .9, .8, .1, .03, .08, 0], [-.12, -2.3, .9, -.1, .03, .08, 0]] : [[-.19, .9, .8, .1, .04, .09, 0], [-.21, -2.3, .9, -.1, .045, .09, 0], [-.8, .1, .5, .1, .03, .16, 0], [-.7, 2.6, .8, .25, .045, .14, .45], [-.8, -2.4, .8, -.25, .045, .14, .45], [-1.15, 1.65, .5, .2, .045, .2, 0], [-1.1, -1.65, .5, -.2, .045, .2, 0], ...over] })
      if (Y.short) { pen(k, S, [[.02, 0], [.02, PI], [.02, 2 * PI]], .03, { even: true, seg: 6 }); pen(k, S, [[0, -.085], [-hem, -.085]], .032, { even: true }); steelButton(k, S, -hem + .12, 0, { m: stud, r: 1.05 }); return S }
      // its front below the belt: one more button, then the edge of the left half runs down over the right one to a corner that is a little round
      pen(k, S, [[0, -.085], [-.5, -.085], [-.95, -.085], [-hem + .14, -.082], [-hem + .01, -.03]], .022, { even: true, d: .03 }); steelButton(k, S, -.44, 0, { m: stud, r: 1.05 })
      for (const s of [1, -1]) tunicPocket(k, over.length ? folded(S) : S, [-.4, -hem + .12], s > 0 ? [.36, 1.22] : [-1.22, -.36], { m, cut: Y.cut, pleat: Y.pleat, deep: fine ? .075 : .05, flap: .32, stud, ...(fine ? { na: 7, nb: 8 } : over.length ? { na: 4, nb: 5 } : {}) })
      S.lumps = [[-.36, -hem + .1, .32, 1.26, .1], [-.36, -hem + .1, -1.26, -.32, .1]]
      // the slit behind, the seams beside it
      pen(k, S, [[-.42, PI], [-hem, PI]], .022, { even: true }); k.mirror(() => pen(k, S, [[0, 2.54], [-hem, 2.5]], .016, { even: true })); return S
    },
  }
}
/** A forearm bare below a sleeve that is turned up twice. watch: a wrist watch on the left one. */
export function turnedUp(k, b, s, { m = 'main', skin = 'accent', watch = true } = {}) {
  const S = cloth(k, [[-.2, .02, .2, .2, .2], [0, .02, .27, .29, .28], [.4, .01, .295, .31, .31], [.8, 0, .262, .272, .28], [1.2, 0, .222, .232, .242], [b + .06, 0, .19, .205, .21]], { m: skin, n: 12, folds: [[-.75, 1.2, .8, .5, .012, .12, 0]] })
  const R = cloth(k, [[-.3, .02, .2, .2, .2], [-.18, .03, .35, .36, .34], [.06, .02, .39, .41, .39], [.34, .01, .4, .41, .4], [.46, 0, .385, .395, .385], [.48, 0, .29, .29, .29]], { m, n: 14, id: s > 0 ? 61 : 62, folds: [[-.02, PI, 1.1, .05, .05, .08], [-.3, .6, 1.2, .1, .03, .07, .6]] }); pen(k, R, [[-.14, 0], [-.18, PI], [-.14, 2 * PI]], .036, { even: true, seg: 6 })
  if (watch && s > 0) { strap(k, S, [[-b + .2, 0], [-b + .2, PI], [-b + .2, 2 * PI]], 1.6, { m: 'metal', h: .3, d: .05, seg: 5 }); lay(k, S, -b + .2, PI / 2, () => { pale(k, () => k.lathe([[1.5, 0], [1.5, .7], [1.2, .8]], { axis: 'z', n: 10, m: 'metal' })); k.lathe([[1.25, .78], [0, .8]], { axis: 'z', n: 10, m: 'ink' }) }, { off: .3 }) }
  return S
}

// ---------------------------------------------------------------- his face
/** A face after weeks in the field: face() of people.js with stubble (beard: 0 to 1), creases (tired: how deep) and a moustache if he has one. who, look, hair, bare: as in face(). */
export const tiredFace = (k, { who = 'a', beard = .5, tired = 1, moustache = false, hair = 'frame', ...o } = {}) => face(k, { who, hair, beard: moustache ? ['moustache', beard] : beard, tired: .75 * tired, id: 70, ...o })

// ---------------------------------------------------------------- the helmet
/** A line of thickness w over a helmet H through [angle, t] places (t from 0 at the crown to 1 at the rim). h: a band that stands off, 0: only drawn. */
export const overHelmet = (k, H, pts, w, { m = 'ink', d = .12, h = 0, seg = 3 } = {}) => { const N = (pts.length - 1) * seg, P = Array.from({ length: N + 1 }, (_, i) => { const [a, t] = pts.length > 2 ? smooth(pts, i / N) : [lerp(pts[0][0], pts[1][0], i / N), lerp(pts[0][1], pts[1][1], i / N)], n = H.normal(a, t); return [add(H(a, t), n, d), n] }); if (h) return ribbon(k, P, w, h, { m }); free(k, m, () => { const R = P.map(([p, n], i) => { const s = unit(cross(n, sub((P[i + 1] ?? P[i])[0], (P[i - 1] ?? P[i])[0]))); return [add(p, s, w / 2), add(p, s, -w / 2), n] }); for (let i = 0; i < N; i++) k.quad(R[i][0], R[i][1], R[i + 1][1], R[i + 1][0], [R[i][2], R[i][2], R[i + 1][2], R[i + 1][2]]) }) }
/** Chicken wire bent over the helmet: thin, six-sided meshes that are never quite even, hooked under the rim. id: that of the helmet, then no line is drawn along the wire. */
export function chickenWire(k, H, { m = 'metal', n = 13, w = .17, id } = {}) {
  const T = [.12, .29, .46, .62, .77, .9], off = (j, i, s) => Math.sin(i * 12.99 + j * 78.2 + s * 37.7) * .5, at = (a, t, j, i, s) => [a + off(j, i, s) * .07, t + off(j, i, s + 1) * .018]
  if (id !== undefined) k.piece = id - 1
  k.one(() => T.forEach((t, j) => { const cells = j ? n : 7, u = T[j + 1] ?? 1.02, y = (u - t) * .3, e = PI / cells, seg = j > 2 ? 2 : 1, up = i => { const c = ((i % cells) + cells) % cells, [a, b] = at((i + (j % 2) / 2) / cells * 2 * PI, j ? t + y : .12, j, c, 0); return [a, b] }, foot = i => { const c = ((i % cells) + cells) % cells; return at((i + (j % 2) / 2) / cells * 2 * PI + e, t - y * .6, j, c, 3) }
    for (let i = 0; i < cells; i++) { const A = up(i); overHelmet(k, H, [A, [A[0] + off(j, i, 5) * .03, j ? u - y * .2 : .26]], w, { m, seg }); if (j) { overHelmet(k, H, [foot(i - 1), A], w, { m, seg }); overHelmet(k, H, [A, foot(i)], w, { m, seg }) } else overHelmet(k, H, [A, up(i + 1)], w, { m, seg }) } }))
}
/** The field cap of 1943: a low crown that is flat above and a little higher in front, a long peak, a flap all around it that is closed in front with two buttons; above them the small bird and the cockade. m: wool, bird: false leaves the badge out. */
export const cap43 = (k, { m = 'main', stud = 'metal', bird = m, core = 'frame', id } = {}) => cm(k, () => {
  const H = shell(k, { top: 25.9, e: 3.7, z: -.75, tilt: .03, bend: 1, m, id, bead: .2, size: a => [round(23, 22.2, 21.4)(a), round(10.2, 8.8, 10.7)(a)], rim: a => [round(16.8, 15.7, 14.6)(a), round(.2, .3, .3)(a)] })
  // the peak: long, bent down a little at its sides
  const top = d => (p, w) => { const g = lerp(-1.02, 1.02, w), b = H(g, .97), e = Math.cos(g / 1.02 * PI / 2) ** .5; return [b[0] * (1 + .05 * p), b[1] - (1.1 * p + 1.5 * p * p + .9 * p * (g / 1.02) ** 2) * e - d * Math.min(1, .15 + e * 1.4), b[2] + 7.4 * p * e] }
  surf(k, top(0), { m, ps: 4, qs: 12 }); surf(k, top(.45), { m: 'ink', ps: 1, qs: 12, turn: true }); surf(k, (p, w) => top(.45 * p)(1, w), { m, ps: 1, qs: 12 }); overHelmet(k, Object.assign((a, t) => top(-.05)(t, .5 + a), { normal: () => [0, 1, .3] }), [[-.4, .84], [-.2, .84], [0, .84], [.2, .84], [.4, .84]], .1, { d: 0, seg: 2 })
  // the flap
  surf(k, (p, w) => { const a = w * 2 * PI, t = lerp(.95, .7 + .13 * bell(Math.min(w, 1 - w) / .06), p), n = H.normal(a, t); return H(a, t).map((x, i) => x + n[i] * .55) }, { m, ps: 1, qs: 30, turn: true })
  // everything lies on the wool: at(t) is the front of the crown, t from 0 above to 1 at the rim
  const on = (t, d, fn, s = 1) => { const p = H(0, t), n = H.normal(0, t); k.at(p[0], p[1] + n[1] * d, p[2] + n[2] * d, fn, [-Math.atan2(n[1], n[2]), 0, 0], s) }
  for (const t of [.84, .925]) on(t, .5, () => pale(k, () => k.lathe([[.68, 0], [.64, .4], [0, .5]], { axis: 'z', n: 8, m: stud })))
  if (bird) { on(.6, .05, () => pale(k, () => flat(k, [[-2.3, .9], [-2.1, .3], [-.6, -.1], [0, -1.1], [.6, -.1], [2.1, .3], [2.3, .9], [.4, .6], [0, 1.2], [-.4, .6]], 0, .2, bird))); on(.71, .1, () => { pale(k, () => k.lathe([[.9, 0], [.85, .25], [0, .28]], { axis: 'z', n: 9, m: bird })); k.lathe([[.42, .3], [0, .34]], { axis: 'z', n: 7, m: core }) }) }
  return H
})
/** The strap of a bread bag, or a ring cut from a tyre tube, buckled around the helmet to hold leaves. */
export const helmetBand = (k, H, { m = 'metal', t = .66, w = 2, leaves = null } = {}) => {
  overHelmet(k, H, Array.from({ length: 13 }, (_, i) => [i / 12 * 2 * PI, t + .02 * Math.cos(i / 12 * 2 * PI)]), w, { m, h: .35, d: .1, seg: 2 })
  if (leaves) for (const [a, tt, l, q] of [[.5, .5, 5, .3], [.9, .55, 6, -.2], [-.7, .5, 5.4, .2], [2.4, .52, 6, .3], [3.6, .5, 5.6, -.3], [1.6, .5, 5, .1]]) overHelmet(k, H, [[a, t], [a + q * .5, lerp(t, tt, .6)], [a + q, tt - .16]], l * .4, { m: leaves, d: .9, h: .2, seg: 1 })
}

// ---------------------------------------------------------------- what hangs on the belt: each in centimetres around the middle of its upper edge, for hang()
/** The belt of black leather with its box buckle of grey steel: the sign on it is left out, only its ring is there. m: leather. web: a woven belt of the last year. */
export function koppel(k, S, { m = 'metal', y = BELT, w = 4.5, steel = 'metal', v = 0 } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], w, { m, h: .5, d: .25, seg: 8 })
  lay(k, S, y, v, () => pale(k, () => k.one(() => { k.box(6.6, w + .5, 1.0, { m: steel, b: .3 }); k.at(0, 0, .5, () => k.lathe([[1.95, 0], [1.95, .22], [1.6, .3], [1.5, .1], [0, .2]], { axis: 'z', n: 14, m: steel })) })), { off: .5 }); lay(k, S, y, v + .3, () => bar(k, 0, w / 2 + .2, 0, 1.3, w + .4, .5, m), { off: .55 })
}
/** The three-pocket pouch for the clips of the rifle, black pebbled leather: each pocket with its own lid, whose strap goes down to a stud at the lower edge. sides: 1 his left, -1 his right. */
export function riflePouch(k, S, { m = 'metal', sides = [1, -1], y = BELT, at = .148 } = {}) {
  for (const s of sides) { for (const i of [-1, 0, 1]) lay(k, S, y, around(S, y, s * at + i * .0665), () => { taper(k, [[-6.2, 5.0, 3.4], [2.6, 5.9, 4.3]], m, { z: .2, c: .5 }); taper(k, [[.6, 6.2, 5.0], [3.3, 6.2, 4.9], [3.9, 5.7, 4.2]], m, { z: .2, c: .8 }); bar(k, 0, 1.2, 4.7, 1.5, 6.6, .6, m); knob(k, 0, -4.6, 4.9, 'metal', .7) }); lay(k, S, y + .2, around(S, y, s * at), () => ringD(k, 0, .4, 1.4, 1.5)) }
}
/**
 * The pouch for three magazines of the MP 38 and MP 40 in centimetres around the middle of its upper edge, for rest(): three long pockets of canvas sewn on one sheet, 17 wide and 25 high, on each a lid whose leather strap goes down over it to a stud halfway.
 * s: 1 the left one, -1 the right one. The left one has the small pocket for the loader at its outer edge. m: canvas, web: leather.
 */
export const mpPouch = (k, { s = 1, m = 'panel', web = 'frame', steel = 'metal', loader = s > 0 } = {}) => {
  taper(k, [[-20.6, 15.6, .9], [-19.6, 16.4, .9], [2.4, 16.8, .9]], m, { c: .2, y: 0, z: -.1 })
  for (const i of [-1, 0, 1]) k.at(i * 5.65, 3, .2, () => {
    taper(k, [[-24.6, 4.9, 2.9], [-23.4, 5.5, 3.9], [0, 5.6, 4]], m, { c: 1.2 }); taper(k, [[-7.3, 5.8, 4.7], [-.3, 5.7, 4.5], [.4, 5.1, 3.8]], m, { c: .9 })
    flat(k, [[-.95, -14.6], [0, -15.6], [.95, -14.6], [.95, -3.4], [0, -2.9], [-.95, -3.4]], 4.6, .45, web); pale(k, () => k.at(0, -11.8, 5.05, () => k.lathe([[.75, 0], [0, .5]], { axis: 'z', n: 7, m: steel })))
  })
  for (const x of [-5, 5]) flat(k, [[x - 1.2, -2.6], [x + 1.2, -2.6], [x + 1.2, 3.2], [x - 1.2, 3.2]], .1, .7, web)
  if (loader) k.at(s * 8.6, -12.6, 1.6, () => { taper(k, [[-9.4, 5.2, 3.4], [-8.6, 6.2, 4], [0, 6.2, 4]], m, { c: 1 }); flat(k, [[-3.4, .4], [3.4, .4], [3.4, -2.6], [0, -5], [-3.4, -2.6]], 3.7, .7, m, .2); pale(k, () => k.at(0, -3.4, 4.4, () => k.lathe([[.7, 0], [.6, .4], [0, .5]], { axis: 'z', n: 7, m: steel }))) }, [0, s * .35, s * .16])
}
/** A set of three long pockets for magazines, each with its own lid and strap. of: 'mp40' (mpPouch) or 'stg44', the bent ones. m: canvas, web: straps, s: 1 on his left, -1 on his right. */
export function magPouch(k, { m = 'trim', web = 'metal', of = 'mp40', s = 1 } = {}) {
  if (of === 'mp40') return mpPouch(k, { s, m, web })
  const w = 7.2, h = 26, d = 3.9
  for (const i of [-1, 0, 1]) k.at(i * (w + .15), 3, .2, () => {
    const P = Array.from({ length: 8 }, (_, j) => { const t = j / 7; return [s * 3.4 * t * t, -h * t, d * [1, 1, 1.05, 1.14, 1.22, 1.22, 1.08, .74][j], w - [.2, .1, 0, -.1, -.1, 0, .3, 1.2][j]] }); k.loft([...P].reverse().map(([x, y, q, e]) => ({ y, p: rect(e, q, 1.2).map(([a, b]) => [a + x, b + q / 2]) })), { m, soft: true })
    taper(k, [[-6.2, w + .3, d + .5], [-.2, w + .3, d + .5], [.5, w - .3, d - .2]], m, { c: .8 }); bar(k, 0, -3.6, d + .5, 1.6, 6.4, .5, web); knob(k, 0, -8.6, d + .9, 'metal', .75)
  })
  for (const x of [-w * .8, w * .8]) bar(k, x, 3.4, .1, 2.6, 6, .7, web)
}
/** The bread bag: soft canvas, narrow above and wide below with round corners, its flap covers the whole front; two rings above, two short leather straps low on the flap, three loops over the belt. m: canvas, web: its leather. */
export function brotbeutel(k, { m = 'panel', web = 'metal' } = {}) {
  const W = p => lerp(11.6, 14.8, Math.min(1, p * 1.5) ** .8) * (p > .7 ? Math.max(0, 1 - ((p - .7) / .302) ** 4) ** .4 : 1), at = (p, q) => { const s = q * 2 - 1, x = Math.sign(s) * Math.abs(s) ** .8; return [x * W(p), .6 - 22.6 * p - .5 * Math.cos(s * 2) * p, (3.2 + 3.6 * Math.sin(Math.min(1, p * 1.25) * PI * .62) - 1.6 * (Math.max(0, p - .7) / .3) ** 2) * (1 - .46 * Math.abs(s) ** 6) + .45 * Math.sin(s * 4.2 + 1) * p * (1 - p) * 2] }
  for (const x of [-9.6, 0, 9.6]) bar(k, x, 4.4, .3, 2.4, 5.6, .8, m)
  k.at(0, -1.2, 0, () => {
    const ps = [0, .06, .16, .3, .46, .6, .7, .8, .88, .94, .98, 1], qs = [0, .05, .14, .3, .5, .7, .86, .95, 1]; surf(k, at, { m, ps, qs, id: 95 })
    // its sides and its bottom, back to the cloth
    for (const q of [0, 1]) surf(k, (p, r) => { const a = at(p, q); return [a[0] * (1 - .05 * r), a[1], a[2] * (1 - r)] }, { m, ps, qs: 1, turn: q === 0, id: 95 }); surf(k, (r, q) => { const a = at(0, q); return [a[0], a[1], a[2] * r] }, { m, ps: 1, qs, id: 95 })
    // the seam of the flap, close to its edge
    free(k, 'ink', () => { const L = Array.from({ length: 31 }, (_, i) => { const a = (i / 30 * 2 - 1) * 2.5, c = at(.5 + .455 * Math.cos(a), .5 + .47 * Math.sin(a)); return [c[0], c[1], c[2] + .12] }); for (let i = 0; i < 30; i++) { const [a, b] = [L[i], L[i + 1]], n = [a[0] * .04, 0, 1], e = unit(cross(n, sub(b, a))); k.quad(add(a, e, .09), add(a, e, -.09), add(b, e, -.09), add(b, e, .09), [n, n, n, n]) } })
    k.mirror(() => { bar(k, 9, 1.4, 3.6, 2.2, 2.8, .5, m); ringD(k, 9, -1.8, 4.6, 1.3) }); for (const [x, y] of [[-8.6, -13.6], [8.6, -13]]) { const z = at(-(y - .6) / 22.6, x / W(.6) / 2 + .5)[2]; bar(k, x, y + 1.6, z + .1, 1.5, 3.4, .5, web) }
  })
}
/** The water bottle: egg-shaped, in grey-brown felt, its cup upside down on top, held by one leather strap that is buckled over the cup. felt, cup, web: their slots. It clips to the right ring of the bread bag. */
export function feldflasche(k, { felt = 'rubber', cup = 'metal', web = 'metal' } = {}) {
  k.at(0, 1.5, .4, () => {
    k.at(0, 0, 4.4, () => k.lathe([[0, -26.4], [2.6, -26], [5, -24.4], [6.7, -21.4], [7.2, -17.6], [6.9, -14.2], [6.1, -11.8], [5.2, -10.4], [4.3, -9.6], [3.6, -8]], { n: 14, m: felt, soft: true }), [0, 0, 0], [1, 1, .64])
    k.at(0, 0, 4.4, () => { k.loft([[-10.3, 1.1], [-9.7, 1.06], [-9.5, 1.01], [-1.4, .9], [-.4, .82], [0, .7]].map(([y, s]) => ({ y, p: oval(4.9 * s, 3.7 * s, 12) })), { m: cup, soft: false }); pale(k, () => k.tube([[-4.6, -2.4, 1], [-5.6, -3, 1.6], [-5.6, -7.4, 1.6], [-4.9, -8, 1]], .3, { m: cup, n: 4, step: 1 })) })
    bar(k, 0, .4, 7.9, 1.5, 11, .7, web); ribbon(k, [[0, .1, 4], [0, .3, 7.4], [0, -1, 8.4]].map(p => [p, unit([0, .9, p[2] > 7 ? .8 : .2])]), 1.5, .4, { m: web }); buckle(k, 0, -6, 8.6, 2.6, 2.2); ribbon(k, [[0, -10.4, 8.6], [0, -14, 9.2], [0, -19, 9.1], [0, -23.4, 7.4], [0, -25.6, 4.6]].map((p, i) => [p, unit([0, -.12 * i * i * .5, 1])]), 1.5, .45, { m: web }); bar(k, 0, -13, 9.5, 3.4, 1.2, .3, web); ringD(k, 0, 1.2, 2.4, 1.3)
  })
}
/** The fluted tin of the gas mask, its lid at y = 0. l: 27 cm the long one of the war, 24.5 the short one. sheet: the slot of the gas sheet in its bag strapped on it, or null. */
export function maskTin(k, { m = 'panel', web = m, l = 27, r = 6.1, sheet = null } = {}) {
  gear.gasTin(k, { m, l, r, web }); pale(k, () => { k.at(0, -4.6, r * 1.98, () => k.box(1.6, 5.4, .8, { m: 'metal', b: .2 })) }); if (sheet) { taper(k, [[-20, 12, 2.6], [-9.4, 12, 2.6]], sheet, { z: r * 1.75, c: .7 }); for (const y of [-11.5, -17.5]) bar(k, 0, y, r * 1.75 + 2.6, 12.4, 1.4, .4, web) }
}
/**
 * The mask tin behind the left hip without its strap over the breast: the strap is doubled and goes around the tin and the belt near the lid, and the short strap at the foot of the tin hooks into the belt. Give it to rest(k, S, BELT + .1, ..., on => tinOnBelt(k, { on })), on: see there.
 */
export function tinOnBelt(k, { m = 'panel', web = m, sheet = null, on = () => 0 } = {}) {
  const a = .8, u = [Math.sin(a), -Math.cos(a)], w = [Math.cos(a), Math.sin(a)], R = 6.9
  k.at(-9, 0, 0, () => maskTin(k, { m, web, sheet }), [0, .1, a])
  for (const [d, hook] of [[9.4, false], [23, true]]) {
    const C = [-9 + u[0] * d, u[1] * d], around = b => [[C[0] + w[0] * R * Math.sin(b), C[1] + w[1] * R * Math.sin(b), 6.1 + R * Math.cos(b)], [w[0] * Math.sin(b), w[1] * Math.sin(b), Math.cos(b)]], [T] = around(PI / 2), x = T[0] + (hook ? .4 : .2), z = on(x, -1.8) + 1.1, top = 1.3
    ribbon(k, [...[-.9, -.5, 0, .5, 1, 1.4].map(around), ...(hook ? [[[x, lerp(T[1], top, .45), lerp(4.6, z, .6)], [0, .25, 1]], [[x, -2.6, z + .3], [0, 0, 1]]] : [[[x, Math.max(top, T[1] + .8), z + 2.2], [0, 1, .5]], [[x, top, z - 1.2], [0, 1, 0]]])], 2.3, .4, { m: web, under: true })
    if (hook) pale(k, () => { k.at(x, -3, z + .6, () => k.box(3.1, 1, .6, { m: 'metal', b: .1 })); k.at(x, -.6, z + .5, () => k.box(1.3, 4.6, .5, { m: 'metal', b: .1 })); k.at(x, 1.5, z - .4, () => k.box(1.3, .5, 2.2, { m: 'metal', b: .1 })) })
  }
}
/** The strap of the gas mask tin: from his left hip over the breast to the right shoulder, down the back to the tin. Draw it with chest(k, S). */
export const maskStrap = (k, S, { m = 'panel', w = 2.2, d = 1.35 } = {}) => strap(k, S, [[-.02, 1.75], [.45, 1.12], [1.0, .5], [1.45, .04], [1.8, -.36], [2.04, -.7], [2.3, -1.5], [2.1, -2.35], [1.55, -2.9], [.95, -3.4], [.4, -3.85], [.02, -4.15]], w, { m, h: .35, d, seg: 2 })
/** The straight spade in its carrier of black leather, the blade shows in the open front, two straps cross at its neck, the round wooden handle hangs down. bayonet: strapped over it. */
export function shortSpade(k, { m = 'metal', wood = 'frame', bayonet: by = true } = {}) {
  for (const x of [-4, 4]) bar(k, x, 3.4, .2, 2.4, 6.6, .7, m); k.at(0, 0, .3, () => {
    // the carrier: its frame lies around the blade, which shows in the middle
    const arch = (w, top, low, r) => [[w, low], ...[0, .25, .5].map(a => [w - r + r * Math.cos(a * PI), top - r + r * Math.sin(a * PI)]), ...[.5, .75, 1].map(a => [-w + r + r * Math.cos(a * PI), top - r + r * Math.sin(a * PI)]), [-w, low]]
    flat(k, arch(7.9, .8, -18.4, 3), 0, 1.5, m, .25); flat(k, arch(5.2, -2.8, -17.6, 2), 1.46, .1, m); flat(k, [[-.9, -17], [0, -12], [.9, -17]], 1.6, .5, m, .2)
    // the socket of the blade, the handle with its knob
    flat(k, [[-1.8, -15], [0, -13.4], [1.8, -15], [1.7, -25], [-1.7, -25]], .7, 1.7, m, .4)
    k.at(0, 0, 1.5, () => k.lathe([[0, -51], [1.8, -50.6], [2.4, -49], [2.1, -47.2], [1.45, -45.4], [1.35, -36], [1.55, -24]], { n: 10, m: wood }))
    // the two straps that cross at the neck
    for (const s of [1, -1]) { k.at(s * 3.7, -17.8, 2.1, () => k.box(9.4, 1.5, .5, { m, b: 0 }), [0, 0, s * .52]); k.at(s * -1.9, -21.2, 2.5, () => k.box(1.2, 3.4, .4, { m, b: 0 }), [0, 0, s * -.7]) } pale(k, () => k.at(5.2, -16.9, 2.5, () => k.box(1.6, 2.1, .4, { m, b: .1 }), [0, 0, .52]))
  })
  if (by) k.at(-.6, .4, 2.6, () => sideBayonet(k, { m, wood }))
}
/** The folding spade of the later war: a pointed blade folded back on its handle, in a carrier of leather, a black nut on the joint, the wooden handle hangs down. */
export function foldingSpade(k, { m = 'metal', wood = 'frame', bayonet: by = false } = {}) {
  for (const x of [-4, 4]) bar(k, x, 3.4, .2, 2.4, 6.6, .7, m); k.at(0, 0, .3, () => {
    flat(k, [[-7.6, .6], [7.6, .6], [7.8, -10], [5.4, -17], [0, -22], [-5.4, -17], [-7.8, -10]], 0, 1.8, m, .3); k.at(0, .6, 2.6, () => k.lathe([[0, -1.8], [2.6, -1.6], [2.6, 1.6], [0, 1.8]], { n: 10, m })); k.at(0, 0, 3.0, () => k.lathe([[0, -44], [1.7, -43.6], [1.9, -41], [1.45, -37], [1.45, -3]], { n: 8, m: wood })); bar(k, 0, -8, 3.6, 5, 2.2, 1.3, m); bar(k, 0, -15, 3.6, 5, 2.2, 1.3, m)
  })
  if (by) k.at(-5.4, .4, 1.8, () => sideBayonet(k, { m, wood }))
}
/** The bayonet of the rifle in its black steel scabbard and leather frog: 39 cm, brown grips, the grip above the belt. */
export function sideBayonet(k, { m = 'metal', wood = 'frame' } = {}) {
  flat(k, [[-2.4, 4], [2.4, 4], [2.0, -7], [1.5, -12], [-1.5, -12], [-2.0, -7]], 0, .8, m, .1); flat(k, [[-1.25, 1], [1.25, 1], [1.15, -23], [.5, -25.4], [-.5, -25.4], [-1.15, -23]], .7, 1.3, m, .3); k.at(0, -25.2, 1.3, () => k.lathe([[0, -1], [.8, -.7], [.7, .3], [0, .5]], { n: 7, m }))
  pale(k, () => k.at(0, 1.4, 1.3, () => k.box(4.6, .9, 1.7, { m, b: .1 }))); flat(k, [[-1.2, 2], [1.2, 2], [1.1, 8], [1.6, 11.6], [1.2, 12.6], [-1.3, 12.6], [-1.1, 8]], .3, 2.1, wood, .5); pale(k, () => k.at(0, 13, 1.3, () => k.box(3.0, 1.3, 1.9, { m, b: .3 }))); bar(k, 0, 4.6, 1.9, 2.6, 1.4, .8, m)
}
/** The hard leather holster of the P 38 or P 08: butt to the front, so it hangs on the left hip of a man who draws with his right hand. small: for a pocket pistol. */
export function pistolHolster(k, { m = 'metal', small = false } = {}) {
  k.at(0, 1.5, 0, () => { bar(k, -3, 4, .1, 2.6, 7, .8, m); bar(k, 4, 4, .1, 2.6, 7, .8, m); flat(k, [[-8.6, -.4], [7.0, 1.2], [8.2, -5], [7.4, -13], [6.6, -21], [4.4, -23], [1.6, -22.4], [-.4, -15], [-5.2, -11], [-8.6, -6.4]], .2, 4.2, m, 1.1); flat(k, [[-9.2, .4], [7.4, 2.0], [8.6, -3], [7.8, -8.6], [2.4, -11.6], [-4.6, -10.6], [-9.2, -6]], 3.4, 1.7, m, .8); bar(k, .4, -6.8, 5.0, 1.8, 8.4, .5, m); knob(k, .4, -13.6, 5.1) }, [0, 0, 0], small ? .74 : 1)
}
/** The gunner's box for spare bolt, sight and oil can: upright, hard black leather, its lid held by one long strap. pad: the slot of the cloth for hot barrels tucked behind the strap, or null. */
export function gunnersBox(k, { m = 'metal', pad = null } = {}) {
  for (const x of [-4.4, 4.4]) bar(k, x, 3.4, .1, 2.6, 6.4, .7, m); k.at(0, 3.2, .2, () => { taper(k, [[-19, 14.6, 5.4], [-1, 14.8, 5.8]], m, { c: .8 }); taper(k, [[-5.6, 15.4, 6.6], [-.4, 15.4, 6.6], [.4, 14.6, 5.8]], m, { c: .9 }); if (pad) taper(k, [[-16, 11.4, 1.8], [-6.4, 11.4, 1.8]], pad, { z: 5.8, c: .6 }); bar(k, 0, 0, pad ? 7.5 : 6.5, 1.7, 18.6, .5, m); knob(k, 0, -17.4, pad ? 8 : 7) }); for (const x of [-5.6, 5.6]) for (const y of [-6, -12.6]) knob(k, x, y, 5.9, m, .5)
}
/** The pot for cooking with its lid that is a pan: kidney-shaped, painted green, one strap around it, the wire handle. */
export function kochgeschirr(k, { m = 'panel', web = 'metal' } = {}) {
  const P = s => [[-7.4, 1.2], [-8.8, 3.4], [-8.6, 6.4], [-6, 8.6], [0, 9.6], [6, 8.6], [8.6, 6.4], [8.8, 3.4], [7.4, 1.2], [3, 2.2], [-3, 2.2]].map(([x, z]) => [x * s, (z - 5) * s + 5]); k.loft([{ y: -14.6, p: P(.94) }, { y: -14, p: P(1) }, { y: -5.4, p: P(1) }], { m }); k.loft([{ y: -5.4, p: P(1.05) }, { y: -.7, p: P(1.05) }, { y: 0, p: P(.96) }], { m }); bar(k, 0, .4, 9.7, 1.6, 15.4, .5, web); k.at(0, .1, 5.6, () => k.box(1.6, .6, 9.4, { m: web, b: 0 })); buckle(k, 0, -8, 10.2, 2.6, 2.2); pale(k, () => k.tube([[-8.9, -4.4, 4.6], [-9.6, -7, 5], [-9.4, -14, 5.4]], .3, { m: 'metal', n: 4, step: 2 }))
}
/** The tent cloth, rolled, printed with its rain. l: its length, r: its thickness. m, b, g: sand, brown and green, rain: the slot of the strokes. */
export const zeltRoll = (k, { l = 34, r = 5.8, m = 'trim', b = 'frame', g = 'panel', rain: wet = g, tie = 'metal', ties = [-.5, .5] } = {}) => tentRoll(k, { l, r, m, ink: { b, g }, rain: wet, tie, ties })
/** The pack for the assault: a frame of web on the straps, the pot above, the rolled tent cloth below, the small bag behind it. Hang it at y = 1.5, v = PI. */
export function assaultPack(k, { web = 'panel', pot = 'panel', leather = 'metal', bag: small = true, cloth: tent = {} } = {}) {
  k.mirror(() => flat(k, [[2.4, 0], [6, 0], [13.6, -26], [10, -26]], .2, .8, web)); bar(k, 0, .6, .2, 13, 3, .9, web); bar(k, 0, -22.4, .2, 28, 4, .9, web); k.at(0, -1.6, 1.1, () => kochgeschirr(k, { m: pot, web: leather }))
  if (small) k.at(0, -17, .8, () => sack(k, 26, 12, 5.6, { m: web, e: 4, n: 12 })); k.at(0, -22.6, 7, () => zeltRoll(k, { l: 32, r: 5.7, tie: leather, ...tent })); k.mirror(() => ringD(k, 13.4, -25.6, 1, 1.6))
}
/**
 * The straps over the shoulders: broad and black over the shoulder, a narrower end with its buckle that hooks into the ring behind the pouch, the two halves sewn to a ring between the shoulder blades, one strap from there down to the belt.
 * x: how far from the middle they run in front (an angle). help: the two thin straps under the arms to the corners of a pack. lift: how much further off the cloth they lie in front, over what is sewn on it.
 */
export function yStraps(k, S, { m = 'metal', x = .7, steel = 'metal', help = false, low = .06, d = .5, lift = 0 } = {}) {
  k.mirror(() => {
    strap(k, S, [[low, x * 1.08], [.45, x], [.92, x * .93]], 2.2, { m, h: .4, d: .55 + lift, seg: 2 }); strap(k, S, [[.86, x * .94], [1.35, x * .98], [1.8, x * 1.12], [2.1, x * 1.45], [2.275, 1.5], [2.17, 2.2], [1.86, 2.72], [1.5, PI - .07]], 3.4, { m, h: .4, d: .15 + lift, seg: 3 }); lay(k, S, .62, x * .97, () => buckle(k, 0, 0, 0, 3.6, 3.2, steel), { off: d + .5 + lift }); lay(k, S, 1.86, x * 1.16, () => knob(k, 0, 0, 0, steel, .7), { off: .5 + lift }); lay(k, S, 2.0, 2.44, () => ringD(k, 0, 0, .4, 1.5, steel), { off: .5 })
    if (help) { strap(k, S, [[1.86, x * 1.3], [1.4, 1.35], [.9, 1.9], [.42, 2.5]], 1.8, { m, h: .35, d, seg: 3 }) }
  })
  strap(k, S, [[1.46, PI], [.9, PI], [-.06, PI]], 2.8, { m, h: .4, d, seg: 3 }); lay(k, S, 1.48, PI, () => { flat(k, [[-3.4, 3.4], [3.4, 3.4], [1.9, -6], [-1.9, -6]], 0, .4, m); ringD(k, 0, 0, .8, 2.1, steel) }, { off: d + .2 }); lay(k, S, .72, PI, () => knob(k, 0, 0, 0, steel, .7), { off: d + .4 })
}
/**
 * The sling of a weapon that hangs on the man: from its front end over a shoulder and across the back to its rear end. Draw it with chest(k, S). pose, gun, bones: those that soldier() gets. a, b: where the sling holds the weapon in front and behind, in its own centimetres.
 * over: the way across the body as [height, angle, how many centimetres further off (over a collar)], from front to back; the ends lie free in the air. via: places on the weapon that its rear end passes before b, where a hand or a sleeve is in the way; there it lies flat on the side of the weapon.
 */
export function carrySling(k, S, { pose: P, gun: g, bones = {}, a = [0, 0, 30], b = [0, 0, -20], over = SLUNG.left, via = [], m = 'metal', w = 3, d = .9, h = .4 } = {}) {
  const B = { ...MAN, ...P.bones, ...bones }, turn = new Euler(...(P.rot ?? [0, 0, 0]), 'YXZ'), at = q => new Vector3(...q.map(x => x * CM)).applyEuler(turn), key = P.butt ? g.butt : g.grip.at ?? g.grip, zero = new Vector3(...(P.butt ?? P.place)).sub(at(key)), back = new Euler(B.bow, -B.chest, 0, 'YXZ')
  const own = q => { const v = at(q).add(zero).toArray(), r = new Vector3(...v); r.applyQuaternion(quat(back).invert()); return r.toArray() }
  const N = (over.length - 1) * 3, body = Array.from({ length: N + 1 }, (_, i) => { const [y, v, up] = smooth(over.map(([p, q, r = 0]) => [p, q, r]), i / N), u = S.to(y); return [S(u, v, (d + up) * CM), S.normal(u, v)] }), A = own(a), Z = own(b), n0 = body[0][1], n1 = body[N][1]
  // where it lies on the weapon: the side of the weapon that looks the same way as the breast
  const V = via.map(own), x0 = own([0, 0, 0]), x1 = own([1, 0, 0]), flank = unit(sub(x1, x0)), s = flank[0] * n1[0] + flank[1] * n1[1] + flank[2] * n1[2] < 0 ? -1 : 1, nz = via.length ? flank.map(x => x * s) : n1, next = V[0] ?? Z
  ribbon(k, [[A, n0], [A.map((x, i) => lerp(x, body[0][0][i], .5)), n0], ...body, [next.map((x, i) => lerp(x, body[N][0][i], .5)), unit(add(n1, nz))], ...V.map(p => [p, nz]), [Z, nz]], w * CM, h * CM, { m, under: via.length > 0 })
}
/** Ways of a sling over the body for carrySling(): over his left shoulder, or around the neck. */
export const SLUNG = { left: [[1.25, .35], [1.8, .72], [2.27, 1.45], [2.0, 2.5], [1.4, 3.2], [.8, 3.95]], neck: [[1.86, .4, .3], [2.1, .74, 1.6], [2.2, 1.25, 1.9], [2.25, 2.1, 2.5], [2.25, PI, 3.1], [2.25, 4.18, 2.5], [2.2, 5.03, 1.9], [2.08, 5.52, 1.6], [1.6, 5.75, 0]] }
const quat = e => new Quaternion().setFromEuler(e)
/** One or two belts of cartridges for the machine gun around the neck, their ends hang down on the breast. ends: how far down [left, right]. m: brass, link: the steel of the belt. x: how far apart they hang, as an angle. */
export function cartridgeBelt(k, S, { m = 'trim', link = 'metal', ends = [.5, .2], x = .5, n = 50, d = 1.1 } = {}) {
  const P = [[ends[1], -x * .8], [1.0, -x * .92], [1.6, -x * 1.15], [2.08, -x * 1.75], [2.29, -1.65], [2.2, -2.45], [2.1, -PI], [2.2, -2 * PI + 2.45], [2.29, -2 * PI + 1.65], [2.08, -2 * PI + x * 1.75], [1.6, -2 * PI + x * 1.15], [1.0, -2 * PI + x * .92], [ends[0], -2 * PI + x * .8]]
  strap(k, S, P, 2.2, { m: link, h: .4, d, seg: 3 }); const at = t => { const [y, v] = smooth(P, t), u = S.to(y); return [S(u, v, (d + .7) * CM), S.normal(u, v)] }
  // each round lies across the belt, its tip outward on the right side of the man and inward on the left one
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, [p, q] = at(t), f = unit(sub(at(Math.min(1, t + .004))[0], at(Math.max(0, t - .004))[0])), c = unit(cross(f, q)), R = .62 * CM, ring = (o, r) => [[f, 1], [q, 1], [f, -1], [q, -1]].map(([e, s]) => p.map((x, j) => x + c[j] * o * CM + e[j] * s * r)); free(k, m, () => { const A = ring(-3.2, R), B = ring(1.3, R), C = ring(1.9, R * .62), T = p.map((x, j) => x + c[j] * 4.2 * CM), N = [f, q, f.map(x => -x), q.map(x => -x)]; for (let j = 0; j < 4; j++) { const l = (j + 1) % 4, w = [N[j], N[j], N[l], N[l]]; k.quad(A[j], A[l], B[l], B[j], [w[0], w[2], w[2], w[0]]); k.quad(B[j], B[l], C[l], C[j], [w[0], w[2], w[2], w[0]]); k.tri(C[j], C[l], T, [N[j], N[l], c]) } k.quad(A[3], A[2], A[1], A[0]) }) }
}
/** A machine gun of people.js with a belt that hangs from its feed on the left, the tips of the rounds to the muzzle. l: how far down it hangs, z: where the feed is. */
export const fed = (g, { l = 26, z = 14.4, m = 'trim', step = 1.9 } = {}) => ({ ...g, draw(k, o = {}) { g.draw(k, { ...o, belt: 0 }); ammoBelt(k, [[3.2, 1.9, z], [6.4, 1.7, z], [8.2, -3, z + .3], [7.9, -l * .55, z - .2], [6.8, -l, z - 1.2]], { m, side: -1, step, l: 7.4 }) } })
/** A weapon held in another way: what is different at its two grips. bar: the way the hand lies on it (a barrel lies aslant in the palm), back: the way the back of the hand looks, at: where. With both chosen well the wrists stay straight and the elbows hang down. */
export const held = (g, grip, grip2) => ({ ...g, grip: { ...g.grip, ...grip }, ...(g.grip2 ? { grip2: { ...g.grip2, ...grip2 } } : {}) })
/** Stick grenades pushed under the belt: the head leans out above it, the handle comes out below. at: where around the belt [.., ..], lean: how far they lean to the side. m: the heads, wood, leather: their slots. */
export const beltGrenades = (k, S, { n = 1, at = [.047, .232, -.047], m = 'rubber', wood = 'frame', leather = 'metal', lean = .1, y = BELT } = {}) => {
  for (const a of (Array.isArray(at) ? at : [at]).slice(0, n)) hang(k, S, y, around(S, y, a), () => { k.at(0, 1.5, 2.6, () => grenades.stick(k, { m, wood }), [.05, 0, a > 0 ? lean : -lean]); bar(k, 0, 2.25, 3.9, 4.6, 4.5, .5, leather); for (const s of [1, -1]) k.at(s * 2.9, 0, 2.1, () => k.box(.5, 4.5, 4.2, { m: leather, b: 0 }), [0, s * -.35, 0]) }, { off: .3 })
}

/**
 * All that a man of the line carries, for soldier(): soldier(rig, u, { ..., ...kit({ ... }) }). Each piece hangs where the rules and the photographs have it: going round from the buckle to his right side the pouch, the water bottle on the bread bag, over them the tent cloth, the end of the mask tin, the spade with the bayonet, the left pouch.
 * ammo: 'rifle', 'mp40', 'stg44', 'mg' (box right, pistol left), 'pistol' or null. ammoSides: [1, -1] or one of them. bag, bottle, tin: false leaves it out. sling: false, its strap is doubled around tin and belt and does not cross the breast (tinOnBelt). spade: 'straight', 'folding' or null, spadeAt: where around the belt. bayonet: with or without a spade. zelt: 'belt', 'back' (on the pack), or null. straps: false for none, lift: how far they lie off the breast (over the flaps of a smock). sticks: grenades in the belt.
 * buckle: the slot of the box buckle, drawn in its lighter tone. canvas: the slot of bread bag, straps and pack; paintM: of tin and pot; pouch: of the magazine pouches; felt, cup, leather, wood, sheet: their slots; tent: { m, b, g } the splinter cloth. extra: { belt, chest, back } adds more.
 */
export function kit({ ammo = 'rifle', ammoSides = [1, -1], bag = true, bottle = true, tin = true, sling = true, spade = 'straight', spadeAt = .3, bayonet = true, zelt = null, straps = true, lift = 0, sticks = 0, stickM = 'rubber', stickAt, belt: koppelOn = true, buckle: steel = 'metal', canvas = 'panel', paintM = canvas, pouch = canvas, felt = 'rubber', cup = 'metal', leather = 'metal', wood = 'frame', web = canvas, sheet = null, pad = null, tent = {}, holsterM = leather, slant = .24, pack = {}, extra = {} } = {}) {
  const all = (...f) => (k, S) => { for (const g of f) if (g) g(k, S) }, put = (y, at, fn, o) => (k, S) => rest(k, S, y, around(S, BELT, at), on => fn(k, on), o)
  return {
    belt: all(koppelOn && ((k, S) => koppel(k, S, { m: leather, steel })),
      ammo === 'rifle' && ((k, S) => riflePouch(k, S, { m: leather, sides: ammoSides, at: sticks ? .163 : .148 })), (ammo === 'mp40' || ammo === 'stg44') && ((k, S) => { for (const s of ammoSides) rest(k, S, BELT, around(S, BELT, s * (ammo === 'mp40' ? .145 : .165)), () => magPouch(k, { m: pouch, web: leather, of: ammo, s }), { w: ammo === 'mp40' ? 15 : 19, h: 24, off: .6, turn: s * (ammo === 'mp40' ? slant + .1 : slant) }) }),
      ammo === 'mg' && put(BELT, -.16, k => gunnersBox(k, { m: leather, pad }), { w: 15, h: 17, off: .5 }), (ammo === 'mg' || ammo === 'pistol') && put(BELT, .16, k => pistolHolster(k, { m: holsterM }), { w: 16, h: 22, off: .5 }),
      bag && put(BELT - .06, -.415, k => brotbeutel(k, { m: canvas, web: leather }), { w: 29, h: 22, off: .3, wrap: true }), bottle && put(BELT - .22, -.315, k => feldflasche(k, { felt, cup, web: leather }), { w: 12, h: 24, off: bag ? 3.4 : .4 }),
      zelt === 'belt' && put(BELT - .2, -.47, k => k.at(0, 0, 6.4, () => zeltRoll(k, { l: 27, r: 5.3, tie: leather, ...tent })), { w: 26, h: 8, off: bag ? 2.2 : .8 }),
      tin && put(BELT + .1, .37, (k, on) => (sling ? k.at(-9, 0, 0, () => maskTin(k, { m: paintM, web, sheet }), [0, .1, .8]) : tinOnBelt(k, { m: paintM, web, sheet, on })), { w: 20, h: 20, off: zelt === 'belt' ? 2.6 : .8 }),
      spade === 'straight' && put(BELT, spadeAt, k => shortSpade(k, { m: leather, wood, bayonet }), { w: 15, h: 19, off: .5 }), spade === 'folding' && put(BELT, spadeAt, k => foldingSpade(k, { m: leather, wood, bayonet }), { w: 15, h: 22, off: .5 }), !spade && bayonet && put(BELT, .27, k => sideBayonet(k, { m: leather, wood }), { w: 5, h: 26, off: .5 }),
      sticks > 0 && ((k, S) => beltGrenades(k, S, { n: sticks, at: stickAt, m: stickM, wood, leather })), extra.belt),
    chest: all(straps && ((k, S) => yStraps(k, S, { m: leather, lift, help: zelt === 'back' })), tin && sling && ((k, S) => maskStrap(k, S, { m: web })), extra.chest),
    back: all(zelt === 'back' && ((k, S) => hang(k, S, 1.42, PI, () => assaultPack(k, { web: canvas, pot: paintM, leather, cloth: { m: tent.m, b: tent.b, g: tent.g }, ...pack }), { off: 1.6 })), extra.back),
  }
}

