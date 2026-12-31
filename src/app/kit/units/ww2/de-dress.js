// The dress of the German army, 1939 to 1945: the field blouses by their year, collar, badges, belt and everything that hangs on it. For the men of the line and for the crews of guns and vehicles.
// All of it is drawn after museum pieces: which side a thing hangs on, how many buttons, which way a front closes.
//
//   coat: tunic({ year: 43 })                          the blouse: 36, 40, 42, 43 or 44 set its buttons, pockets and collar; open, rolled, rank and more change it
//   ...kit({ ammo: 'rifle', spade: 'straight' })       belt, straps and all that hangs on them, for soldier(): pick each piece by name
//
// A man has eight colours that he can use. pale(k, fn) draws with the lighter tone of a slot: grey steel from black leather, mouse grey braid from field grey wool. So metal stands for black leather, and pale metal for buckles and buttons.
import { Euler, Quaternion, Vector3 } from 'three'
import { rect, oval } from '../../shape.js'
import { headShape } from './body.js'
import { cover } from '../../beasts.js'
import { MAN, ammoBelt, helmets, face, cm, surf, cloth, trunk, pen, patch, lay, hang, ribbon, strap, around, sack, roll, gear, grenades, CM, BELT } from './people.js'
import { lerp, unit, cross, sub } from '../../forms.js'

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
const ringD = (k, x, y, z, r, m = 'metal') => pale(k, () => k.at(x, y, z, () => k.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * 2 * PI; return [Math.sin(a) * r, Math.cos(a) * r, 0] }), .32, { m, n: 4, step: 1 })))

// ---------------------------------------------------------------- the blouse
/** A button of painted steel. */
export const steelButton = (k, S, y, v, { m = 'metal', r = 1, d = .01 } = {}) => pale(k, () => lay(k, S, y, v, () => k.lathe([[r, 0], [r * .85, .55], [r * .4, .62], [0, .5]], { axis: 'z', n: 8, m }), { d }))
/** A sewn-on pocket with a flap. y: [top, bottom], v: [from, to]. cut: 'wave' the pointed flap to 1942, 'straight' the plain one from 1943. pleat: the box pleat down its middle to 1941. deep: how far it stands off (the lower ones are roomy). */
export function tunicPocket(k, S, [y1, y0], [v0, v1], { m = 'main', cut = 'straight', pleat = false, deep = .04, flap = .36, stud = 'metal' } = {}) {
  const a = S.to(y1), b = S.to(y0), f = lerp(a, b, flap), c = (v0 + v1) / 2, low = cut === 'wave' ? q => bell((q - .5) / .15) * .1 + (bell(q / .16) + bell((1 - q) / .16)) * .035 : () => 0
  cover(k, S, { u: [a, b], v: [q => v0 + .025 * bell(q / .3), q => v1 - .025 * bell(q / .3)], h: deep, m, b: .025, na: 2, nb: 3, sink: .03, worn: false })
  if (pleat) for (const s of [-1, 1]) pen(k, S, [[lerp(y1, y0, flap), c + s * .055], [y0 + .04, c + s * .055]], .026, { even: true, d: deep + .018, seg: 2 })
  cover(k, S, { u: [a - .03, q => f + (b - a) * low(q)], v: [v0 - .025, v1 + .025], h: deep + .045, m, b: .022, na: 2, nb: cut === 'wave' ? 9 : 4, sink: .02, worn: false })
  if (stud) steelButton(k, S, lerp(y1, y0, flap * .74 + (cut === 'wave' ? .05 : 0)), c, { m: stud, r: .95, d: deep + .035 })
}
/**
 * The collar that stands a little and lies down on the blouse. It rests on the trunk S. open: worn open, its points far apart. m: its cloth. tabs: the two bars of braid on each side: their slot, light: in its lighter tone, patch: the cloth they are sewn on (null: none), core: the slot of the coloured lines in them. point: 1 gives it the long points of an officer's.
 */
export function layCollar(k, S, { m = 'main', open = false, tabs = 'main', light = true, patch: under = null, core = null, h = .035, stand = 2.63, point = 0 } = {}) {
  const E = open ? [[2.0, .46], [2.05, .66], [2.2, 1.14], [2.31, 1.62], [2.31, 2.3], [2.28, PI]] : [[1.98 - point * .15, .16 + point * .05], [2.05 - point * .06, .42], [2.19, .98], [2.31, 1.57], [2.31, 2.3], [2.28, PI]]
  const F = open ? [[.36, 2.24], [.75, 2.4], [1.3, 2.53], [2.0, 2.6], [2.6, 2.62], [PI, stand]] : [[.05, 2.29], [.5, 2.37], [1.1, 2.5], [1.8, 2.59], [2.5, 2.62], [PI, stand]]
  // half of it: q from 0 at its front edge to 1 at the back, p from 0 at the fold to 1 at its lower edge
  const at = (p, q, d = 0) => { const [a, y] = smooth(F, q), [ye, ve] = smooth(E, q), A = [Math.sin(a) * .425, y, .05 + Math.cos(a) * .425], u = S.to(ye), B = S(u, ve, .045), n = S.normal(u, ve), o = unit([Math.sin(a), .75, Math.cos(a)]), g = unit(add(o.map(x => x * (1 - p)), n, p)), r = Math.sin(p * PI) * .05 + (p < .12 ? -.03 * (1 - p / .12) : 0); return A.map((x, i) => lerp(x, B[i], p) + g[i] * (r + d)) }
  k.mirror(() => {
    surf(k, (p, q) => at(p, q, h), { m, ps: 4, qs: [0, .05, .12, .22, .36, .52, .68, .84, 1], id: 91 })
    surf(k, (p, q) => at(1, q, h * (1 - p)), { m, ps: 1, qs: 8, id: 91 }); surf(k, (p, q) => at(q, 0, h * (1 - p)), { m, ps: 1, qs: 4, id: 91, turn: true })
    // the part that stands, inside
    surf(k, (p, q) => { const [a, y] = smooth(F, q); return [Math.sin(a) * lerp(.425, .4, p), y + .01 - p * .22, .05 + Math.cos(a) * lerp(.425, .4, p)] }, { m, ps: 1, qs: 8, id: 91, turn: true })
    if (!tabs) return
    // on a collar of another colour the bars need no line of ink around them
    const id = under || tabs !== m ? 91 : undefined, band = (q0, q1, p0, p1, d, slot) => surf(k, (p, q) => at(lerp(p0, p1, p), lerp(q0, q1, q), h + d), { m: slot, ps: 3, qs: 1, id })
    if (under) band(.012, .125, .13, .93, .012, under)
    for (const q of [.026, .076]) { maybe(k, light, () => band(q, q + .034, .19, .87, .026, tabs)); if (core) band(q + .0135, q + .0205, .24, .82, .034, core) }
  })
}
/** The boards on the shoulders: rounded at the neck, sewn into the sleeve, a coloured edge around them. m: their cloth, edge: the colour of the branch, light: in its lighter tone. officer: braided silver cord instead of cloth. */
export function shoulderStraps(k, S, { m = 'main', edge = 'trim', light = false, stud = 'metal', w = 4.6, d = .55, officer = false } = {}) {
  const L = [[2.335, 1.49], [2.2, 1.5], [2.04, 1.52], [1.86, 1.545]], at = (p, q, wide, e) => { const [y, v] = smooth(L, p), u = S.to(y), n = S.normal(u, v), t = unit(sub(S(S.to(y - .02), v), S(S.to(y + .02), v))), s = unit(cross(n, t)), x = (q * 2 - 1) * wide * CM / 2 * Math.sqrt(clamp(1 - (1 - Math.min(1, p * 4.4)) ** 2, .04, 1)), z = (e + .5 * Math.sin(p * PI) - d * .8 * bell((p - 1) / .3)) * CM; return S(u, v).map((c, i) => c + s[i] * x + n[i] * z) }
  k.mirror(() => {
    const slab = (wide, e, h, slot, p0 = 0) => { surf(k, (p, q) => at(lerp(p0, 1, p), q, wide, e + h), { m: slot, ps: [0, .06, .14, .24, .5, 1], qs: 2, id: 92 }); for (const q of [0, 1]) surf(k, (p, r) => at(lerp(p0, 1, p), q, wide, e + h * r), { m: slot, ps: 5, qs: 1, turn: q === 1, id: 92 }) }
    if (edge) maybe(k, light, () => slab(w + 1.5, d, .5, edge)); slab(w, d + .2, .7, m, .03)
    if (officer) for (const x of [.3, .7]) free(k, 'ink', () => { const P = Array.from({ length: 6 }, (_, i) => at(lerp(.12, .98, i / 5), x, w, d + 1.02)), Q = Array.from({ length: 6 }, (_, i) => at(lerp(.12, .98, i / 5), x + .05, w, d + 1.02)); for (let i = 0; i < 5; i++) k.quad(P[i], P[i + 1], Q[i + 1], Q[i], [.2, 1, 0]) })
    const [y, v] = smooth(L, .11); steelButton(k, S, y, v, { m: stud, r: .85, d: (d + .95) * CM })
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
export const chevrons = (k, A, { n = 1, m = 'main', light = true, back = null, y = -.62, v = PI / 2, d = .02 } = {}) => { if (back) badge(k, A, y, v, [[-4.4, 2.4], [4.4, 2.4], [0, -5]], back, { d }); for (let i = 0; i < n; i++) { const w = 3.7 - i * 1.25, h = 5 * w / 3.7, t = 1.0, q = 1.6; badge(k, A, y, v, [[-w, q], [-w + t * 1.25, q], [0, q - h + t * 1.75], [w - t * 1.25, q], [w, q], [0, q - h]], m, { light, d: d + .012 }) } }

/** A set-in sleeve that falls flat from the shoulder. v 0 is the elbow, PI its bend. fat: how thick and wide the cloth is, cuff(k, S, b, s): what is drawn at the wrist instead of a turned hem. */
export const sleeve = ({ m = 'main', fat = .01, cuff } = {}) => ({
  upper(k, a, s, bent = .6) { const h = .03 + .06 * bent; return cloth(k, [[-.262, 0, .0004, .0004, .0004], [-.24, 0, .13, .14, .14], [-.15, 0, .262 + fat, .28 + fat, .28 + fat], [.06, 0, .345 + fat, .375 + fat, .375 + fat], [.45, 0, .355 + fat, .395 + fat, .38 + fat], [1.1, 0, .34 + fat, .36 + fat, .355 + fat], [a, .03, .33 + fat, .35 + fat, .34 + fat], [a + .16, .05, .27 + fat, .27 + fat, .27 + fat]], { m, n: 20, seg: 2.3, id: s > 0 ? 61 : 62, folds: [[-.3, 1.9, 1.0, .5, .04, .1, .8], [-.62, 1.2, 1.1, -.5, .05, .11], [-1.0, .9, 1.0, -.5, .035, .11, 0], [-a + .78, PI - .35, 1.7, .34, h * .75, .1, .8], [-a + .46, PI - .15, 2.1, .2, h, .1], [-a + .14, PI, 2.3, .06, h * 1.1, .1], [-a + .3, .5, .9, -.3, .04, .1, .7]] }) },
  fore(k, b, s, bent = .6) {
    const h = .03 + .06 * bent, S = cloth(k, [[-.3, .03, .0004, .0004, .0004], [-.27, .03, .17, .18, .16], [-.18, .04, .3 + fat, .32 + fat, .29 + fat], [.06, .03, .335 + fat, .365 + fat, .335 + fat], [.5, 0, .32 + fat, .335 + fat, .33 + fat], [1.0, 0, .28 + fat, .28 + fat, .28 + fat], [b - .02, 0, .25 + fat, .25 + fat, .25 + fat], [b + .06, 0, .215 + fat, .215 + fat, .215 + fat]], { m, n: 20, seg: 2.3, id: s > 0 ? 61 : 62, folds: [[-.14, PI, 2.3, -.06, h * 1.1, .09], [-.42, PI + .15, 2.0, -.2, h * .9, .1], [-.74, PI + .4, 1.6, -.32, h * .65, .1, .8], ...(cuff ? [] : [[-b + .66, .8, 1.5, .2, .045, .09, .7], [-b + .5, -1.6, 1.2, -.15, .04, .08, .7]])] })
    if (cuff) cuff(k, S, b, s); return S
  },
})

/** The deep cuff of an officer's tunic, turned back over the sleeve and open behind: give it as cuff in sleeve(). */
export const turnBack = (m = 'main') => (k, S, b) => { cover(k, S, { u: [S.to(-b + .7), S.to(-b + .02)], v: [PI * .1, 2 * PI + PI * .16], h: .055, m, b: .022, na: 2, nb: 14, sink: .02, worn: false }) }

const YEARS = {
  36: { buttons: 5, cut: 'wave', pleat: true, long: 1.42 }, 40: { buttons: 5, cut: 'wave', pleat: true, long: 1.42 }, 42: { buttons: 6, cut: 'wave', pleat: false, long: 1.44 },
  43: { buttons: 6, cut: 'straight', pleat: false, long: 1.5 }, 44: { buttons: 6, cut: 'straight', pleat: false, long: .5, short: true },
}
const PULL = [[1.5, 1.45, .55, .6, .055, .12, .8], [1.5, -1.45, .55, -.6, .055, .12, .8], [1.1, 1.45, .5, .5, .035, .11, 0], [1.1, -1.45, .5, -.5, .035, .11, 0], [.6, 1.4, 1.0, -.35, .055, .12], [.54, -1.4, 1.0, .35, .055, .12], [.2, .8, .9, -.12, .06, .1, .8], [.18, -.9, .9, .12, .06, .1, .8], [.24, 2.4, 1.0, -.25, .07, .12], [.28, -2.4, 1.0, .25, .07, .12], [1.3, 2.3, .8, .5, .045, .11, .8], [1.3, -2.3, .8, -.5, .045, .11, .8], [.6, 2.75, .6, -.4, .04, .1, .7], [.62, -2.75, .6, .4, .04, .1, .7]]
/**
 * The field blouse. year: 36 (dark green collar if collar says so, five buttons, pleated pockets with pointed flaps), 40 (the same, grey collar), 42 (no pleats, six buttons), 43 (straight flaps), 44 (short, a band at the waist, two pockets).
 * m: wool, collar and board: their slots, piping: the edge of the boards, tabs: the braid on the collar, tabLight: in its lighter tone, patch: the cloth below it, core: the coloured line in it. eagle: false for none, eagleOn: its cloth. rank: 0 to 2 chevrons. open: the collar worn open, inner: what shows in it (a slot, or null for the skin alone).
 * rolled: sleeves turned up over the forearm. step: [left, right], how far each thigh comes forward, so that the skirt lies over it. long: how far the skirt goes down. buttons: 5 or 6, if not those of the year. For an officer: cuffs: true (turned back), point: 1 (a pointed collar), boards: { officer: true, m: silver }.
 */
export function tunic({ year = 43, m = 'main', collar = m, board = collar, piping = 'trim', pipeLight = false, tabs = m, tabLight = true, patch: under = null, core = null, eagle = m, eagleOn = null, rank = 0, rankOn = null, open = false, inner = 'panel', rolled = false, stud = 'metal', fat = .03, step = [0, 0], long, boards = {}, buttons, cuffs = false, point = 0 } = {}) {
  const Y = { ...YEARS[year], ...(long ? { long } : {}), ...(buttons ? { buttons } : {}) }, C = sleeve({ m, cuff: cuffs ? turnBack(m) : undefined }), hem = Y.long, first = open ? 1 : 0, B = Y.buttons === 5 ? [2.13, 1.62, 1.11, .58] : [2.13, 1.72, 1.3, .86, .4]
  return {
    upper(k, a, s, bent) { const S = C.upper(k, a, s, bent); if (rank && s > 0) chevrons(k, S, { n: rank, m: tabs || m, light: tabLight, back: rankOn }); return S },
    fore(k, b, s, bent) {
      if (rolled) return turnedUp(k, b, s, { m })
      const S = C.fore(k, b, s, bent); if (cuffs) return S
      // the slit of the cuff behind, with its button
      pen(k, S, [[-b + .62, .5], [-b + .02, .5]], .03, { even: true, seg: 2 }); steelButton(k, S, -b + .16, .74, { m: stud, r: .7 }); return S
    },
    torso(k) {
      const S = cloth(k, open ? trunk(fat).slice(1) : trunk(fat), { m, n: 26, seg: 2, id: 65, folds: PULL })
      if (open) {
        // the throat, the shirt and the two lapels
        if (inner) patch(k, S, [[2.415, -1.0], [2.415, 1.0], [2.3, .52], [1.98, .3], [1.74, .02], [1.98, -.3], [2.3, -.52]], inner, { d: .025 }); patch(k, S, [[2.418, -.8], [2.418, .8], [2.3, .34], [2.2, .2], [2.0, .0], [2.2, -.2], [2.3, -.34]], 'accent', { d: inner ? .04 : .03, id: 71 })
        // the top of the chest, up to the neck
        surf(k, (p, q) => { const a = q * 2 * PI, e = S(.12, a, .045), c = [0, 2.5, .08]; return e.map((x, i) => lerp(x, c[i], p)) }, { m: 'accent', ps: 2, qs: 14, turn: true, id: 71 })
        k.mirror(() => { patch(k, S, [[1.7, -.02], [1.98, .22], [2.3, .42], [2.16, .62], [2.0, .74], [1.86, .4]], m, { d: .055, size: .5 }) })
      }
      layCollar(k, S, { m: collar, open, tabs, light: tabLight, patch: under, core, point })
      // the left front lies over the right one
      pen(k, S, [[open ? 1.72 : 2.2, -.085], [1.1, -.085], [-.0, -.085]], .032, { even: true }); for (const y of B.slice(first)) steelButton(k, S, y, 0, { m: stud, r: 1.05 })
      for (const s of [1, -1]) tunicPocket(k, S, [1.6, .74], s > 0 ? [.2, .98] : [-.98, -.2], { m, cut: Y.cut, pleat: Y.pleat, deep: .035, stud })
      shoulderStraps(k, S, { m: board, edge: piping, light: pipeLight, stud, ...boards }); if (eagle) breastEagle(k, S, { m: eagle, back: eagleOn })
      if (Y.short) pen(k, S, [[.17, 0], [.17, PI], [.17, 2 * PI]], .03, { even: true, seg: 9, d: .045 })
      // the two seams of the back
      k.mirror(() => { pen(k, S, [[1.55, 1.95], [1.1, 2.28], [.55, 2.5], [0, 2.54]], .028, { even: true, seg: 3 }) }); return S
    },
    pelvis(k) {
      const w = .93 + fat, f = .68 + fat, b = .59 + fat, lift = (step[0] + step[1]) * .3
      const rows = Y.short ? [[-.12, .02, w + .02, f + .02, b + .02, 2.3], [.0, .02, w + .05, f + .05, b + .05, 2.3], [.22, .02, w + .08, f + .06, b + .1, 2.3], [.44, .02, w + .08, f + .04, b + .12, 2.3], [hem, .02, w + .06, f + .02, b + .1, 2.3]]
        : [[-.1, .02, w, f, b, 2.3], [.12, .02, w + .03, f + .02, b + .05, 2.3], [.5, .01, w + .15, f + .06 + lift * .4, b + .17, 2.3], [1.0, .01, w + .22, f + .15 + lift, b + .23, 2.6], [hem, .01, w + .27, f + .22 + lift * 1.6, b + .27, 2.8]]
      const S = cloth(k, rows, { m, n: 28, seg: Y.short ? 1 : 2, id: 65, folds: Y.short ? [[-.1, .9, .8, .1, .04, .08, .6], [-.12, -2.3, .9, -.1, .04, .08, .6]] : [[-.17, .9, .8, .1, .05, .09, .6], [-.19, -2.3, .9, -.1, .055, .09, .6], [-.8, .1, .5, .1, .035, .16, 0], [-.7, 2.6, .8, .25, .06, .14], [-.8, -2.4, .8, -.25, .06, .14], [-1.15, 1.65, .5, .2, .06, .2, .7], [-1.1, -1.65, .5, -.2, .06, .2, .7]] })
      if (Y.short) { pen(k, S, [[.02, 0], [.02, PI], [.02, 2 * PI]], .03, { even: true, seg: 6 }); pen(k, S, [[0, -.085], [-hem, -.085]], .032, { even: true }); steelButton(k, S, -hem + .12, 0, { m: stud, r: 1.05 }); return S }
      // its front below the belt: one more button, then the two halves part
      pen(k, S, [[0, -.085], [-.8, -.085], [-hem, -.1]], .032, { even: true }); steelButton(k, S, -.44, 0, { m: stud, r: 1.05 }); patch(k, S, [[-1.0, -.08], [-hem + .005, -.1], [-hem + .005, .02]], 'ink', { d: .014 })
      for (const s of [1, -1]) tunicPocket(k, S, [-.4, -hem + .12], s > 0 ? [.36, 1.22] : [-1.22, -.36], { m, cut: Y.cut, pleat: Y.pleat, deep: .085, flap: .32, stud })
      // the slit behind, the seams beside it
      pen(k, S, [[-.42, PI], [-hem, PI]], .036, { even: true }); patch(k, S, [[-.9, PI], [-hem + .005, PI - .05], [-hem + .005, PI + .05]], 'ink', { d: .014 }); k.mirror(() => pen(k, S, [[0, 2.54], [-hem, 2.5]], .026, { even: true })); return S
    },
  }
}
/** A forearm bare below a sleeve that is turned up twice. watch: a wrist watch on the left one. */
export function turnedUp(k, b, s, { m = 'main', skin = 'accent', watch = true } = {}) {
  const S = cloth(k, [[-.2, .02, .2, .2, .2], [0, .02, .27, .29, .28], [.4, .01, .295, .31, .31], [.8, 0, .25, .26, .27], [1.2, 0, .19, .2, .21], [b + .06, 0, .165, .18, .185]], { m: skin, n: 12, folds: [[-.75, 1.2, .8, .5, .012, .12, .5]] })
  const R = cloth(k, [[-.3, .02, .2, .2, .2], [-.18, .03, .35, .36, .34], [.06, .02, .39, .41, .39], [.34, .01, .4, .41, .4], [.46, 0, .385, .395, .385], [.48, 0, .29, .29, .29]], { m, n: 14, id: s > 0 ? 61 : 62, folds: [[-.02, PI, 1.1, .05, .05, .08], [-.3, .6, 1.2, .1, .03, .07, .6]] }); pen(k, R, [[-.14, 0], [-.18, PI], [-.14, 2 * PI]], .036, { even: true, seg: 6 })
  if (watch && s > 0) { strap(k, S, [[-b + .2, 0], [-b + .2, PI], [-b + .2, 2 * PI]], 1.6, { m: 'metal', h: .3, d: .05, seg: 5 }); lay(k, S, -b + .2, PI / 2, () => { pale(k, () => k.lathe([[1.5, 0], [1.5, .7], [1.2, .8]], { axis: 'z', n: 10, m: 'metal' })); k.lathe([[1.25, .78], [0, .8]], { axis: 'z', n: 10, m: 'ink' }) }, { off: .3 }) }
  return S
}

// ---------------------------------------------------------------- his face
/** A face after weeks in the field: face() of people.js with folds beside the mouth and under the eyes. beard: how thick the stubble is, 0 to 1. tired: how strong the folds are. moustache, who, look, hair, bare: as in face(). */
export function tiredFace(k, { who = 'a', beard = .5, tired = 1, moustache = false, hair = 'frame', ink = hair ?? 'ink', ...o } = {}) {
  // the root of the neck behind stays under the collar
  const own = Object.hasOwn(k, 'tri'), was = k.tri, low = p => p[1] < .4 && p[2] < -3.6; k.tri = function (a, b, c, ...x) { return low(a) && low(b) && low(c) ? undefined : was.call(this, a, b, c, ...x) }
  try { face(k, { who, hair, beard: moustache ? 'moustache' : 'none', id: 70, ...o }) } finally { if (own) k.tri = was; else delete k.tri }
  const H = headShape(who), on = (x, y, d = .1) => [x, y, H.front(x, y)[2] + d]
  const stroke = (P, w, slot) => { if (!k.held) k.piece = 69; free(k, slot, () => { for (let i = 0; i + 1 < P.length; i++) { const a = on(...P[i]), b = on(...P[i + 1]), n = unit([a[0] * .13, 0, 1]), e = unit(cross(n, sub(b, a))), q = j => w / 2 * (P.length < 3 ? 1 : .35 + .65 * Math.sin(PI * j / (P.length - 1))); if (a[2] > 0 && b[2] > 0) k.quad(add(a, e, q(i)), add(a, e, -q(i)), add(b, e, -q(i + 1)), add(b, e, q(i + 1)), [n, n, n, n]) } }) }
  cm(k, () => {
    if (tired) for (const s of [1, -1]) for (const L of [[[1.7, 12.25], [2.6, 11.75], [3.7, 11.7], [4.7, 12.1]], [[1.95, 9.0], [2.75, 8.0], [3.2, 7.0], [3.25, 6.1]]]) stroke(L.map(([x, y]) => [x * s, y]), .15 * tired, 'ink')
    if (beard) { k.piece = 69; k.one(() => { for (let i = 0; i < 150 * beard; i++) { const x = (((i * .61803) % 1) * 2 - 1) * 5.9, y = 3.5 + ((i * .75488) % 1) * 4.6, X = Math.abs(x); if ((X < 2.6 && y < 4.3) || (X < 2.7 && y > 5.5 && y < 7) || (X > 2.2 && y > 5 + X * .5) || (X < 2.2 && y > 7.9)) continue; stroke([[x, y], [x * 1.01, y - .42]], .15, ink) } }) }
  })
}

// ---------------------------------------------------------------- the helmet
/** A line of thickness w over a helmet H through [angle, t] places (t from 0 at the crown to 1 at the rim). h: a band that stands off, 0: only drawn. */
export const overHelmet = (k, H, pts, w, { m = 'ink', d = .12, h = 0, seg = 3 } = {}) => { const N = (pts.length - 1) * seg, P = Array.from({ length: N + 1 }, (_, i) => { const [a, t] = pts.length > 2 ? smooth(pts, i / N) : [lerp(pts[0][0], pts[1][0], i / N), lerp(pts[0][1], pts[1][1], i / N)], n = H.normal(a, t); return [add(H(a, t), n, d), n] }); if (h) return ribbon(k, P, w, h, { m }); free(k, m, () => { const R = P.map(([p, n], i) => { const s = unit(cross(n, sub((P[i + 1] ?? P[i])[0], (P[i - 1] ?? P[i])[0]))); return [add(p, s, w / 2), add(p, s, -w / 2), n] }); for (let i = 0; i < N; i++) k.quad(R[i][0], R[i][1], R[i + 1][1], R[i + 1][0], [R[i][2], R[i][2], R[i + 1][2], R[i + 1][2]]) }) }
/** Chicken wire bent over the helmet: six-sided meshes, hooked under the rim. */
export function chickenWire(k, H, { m = 'ink', n = 13, w = .26 } = {}) {
  k.one(() => { const T = [.1, .27, .45, .62, .77, .9]; T.forEach((t, j) => { const cells = j ? n : 7; for (let i = 0; i < cells; i++) { const a = (i + (j % 2) / 2) / cells * 2 * PI, e = PI / cells, u = T[j + 1] ?? 1; if (!j) { overHelmet(k, H, [[a, .1], [a + 2 * PI / 7, .1]], w, { m, seg: 1 }); overHelmet(k, H, [[a, .1], [a, .24]], w, { m, seg: 1 }); continue } const y = (u - t) * .3; const seg = j > 2 ? 2 : 1; overHelmet(k, H, [[a, t + y], [a, u - y * .2]], w, { m, seg }); overHelmet(k, H, [[a - e, t - y * .6], [a, t + y]], w, { m, seg }); overHelmet(k, H, [[a, t + y], [a + e, t - y * .6]], w, { m, seg }) } }) })
}
/** The field cap of 1943 with its long peak: a flap all around it that is closed in front with two buttons, above them the small bird and the cockade. m: wool, bird: false leaves the badge out. */
export const cap43 = (k, { m = 'main', stud = 'metal', bird = m, ...o } = {}) => helmets.fieldCap(k, { m, of: 'plain', ...o, dress(q, H) {
  surf(q, (p, w) => { const a = w * 2 * PI, t = lerp(.95, .66 + .15 * bell(Math.min(w, 1 - w) / .07), p), n = H.normal(a, t); return H(a, t).map((x, i) => x + n[i] * .5) }, { m, ps: 1, qs: 28, turn: true })
  // everything lies on the wool: at(t) is the front of the crown, t from 0 above to 1 at the rim
  const on = (t, d, fn, s = 1) => { const p = H(0, t), n = H.normal(0, t); q.at(p[0], p[1] + n[1] * d, p[2] + n[2] * d, fn, [-Math.atan2(n[1], n[2]), 0, 0], s) }
  for (const t of [.83, .93]) on(t, .5, () => pale(q, () => q.lathe([[.72, 0], [.68, .4], [0, .5]], { axis: 'z', n: 8, m: stud })))
  if (bird) { on(.6, .05, () => pale(q, () => flat(q, [[-2.3, .9], [-2.1, .3], [-.6, -.1], [0, -1.1], [.6, -.1], [2.1, .3], [2.3, .9], [.4, .6], [0, 1.2], [-.4, .6]], 0, .2, bird))); on(.7, .1, () => { pale(q, () => q.lathe([[.9, 0], [.85, .25], [0, .28]], { axis: 'z', n: 9, m: bird })); q.lathe([[.45, .3], [0, .34]], { axis: 'z', n: 7, m: 'ink' }) }) }
} })
/** The strap of a bread bag, or a ring cut from a tyre tube, buckled around the helmet to hold leaves. */
export const helmetBand = (k, H, { m = 'metal', t = .66, w = 2, leaves = null } = {}) => {
  overHelmet(k, H, Array.from({ length: 13 }, (_, i) => [i / 12 * 2 * PI, t + .02 * Math.cos(i / 12 * 2 * PI)]), w, { m, h: .35, d: .1, seg: 2 })
  if (leaves) for (const [a, tt, l, q] of [[.5, .5, 5, .3], [.9, .55, 6, -.2], [-.7, .5, 5.4, .2], [2.4, .52, 6, .3], [3.6, .5, 5.6, -.3], [1.6, .5, 5, .1]]) overHelmet(k, H, [[a, t], [a + q * .5, lerp(t, tt, .6)], [a + q, tt - .16]], l * .4, { m: leaves, d: .9, h: .2, seg: 1 })
}

// ---------------------------------------------------------------- what hangs on the belt: each in centimetres around the middle of its upper edge, for hang()
/** The belt of black leather with its box buckle of grey steel: the sign on it is left out, only its ring is there. m: leather. web: a woven belt of the last year. */
export function koppel(k, S, { m = 'metal', y = BELT, w = 4.5, steel = 'metal', v = 0 } = {}) {
  strap(k, S, [[y, 0], [y, PI], [y, 2 * PI]], w, { m, h: .5, d: .25, seg: 8 })
  lay(k, S, y, v, () => pale(k, () => { k.box(6.4, w + .4, 1.0, { m: steel, b: .3 }); k.at(0, 0, .5, () => k.lathe([[2.0, 0], [2.0, .2], [1.5, .25], [1.5, .1], [0, .15]], { axis: 'z', n: 12, m: steel })) }), { off: .5 }); lay(k, S, y, v + .3, () => bar(k, 0, w / 2 + .2, 0, 1.3, w + .4, .5, m), { off: .55 })
}
/** The three-pocket pouch for the clips of the rifle, black pebbled leather: each pocket with its own lid, whose strap goes down to a stud at the lower edge. sides: 1 his left, -1 his right. */
export function riflePouch(k, S, { m = 'metal', sides = [1, -1], y = BELT, at = .148 } = {}) {
  for (const s of sides) { for (const i of [-1, 0, 1]) lay(k, S, y, around(S, y, s * at + i * .0665), () => { taper(k, [[-6.2, 5.0, 3.4], [2.6, 5.9, 4.3]], m, { z: .2, c: .5 }); taper(k, [[.6, 6.2, 5.0], [3.3, 6.2, 4.9], [3.9, 5.7, 4.2]], m, { z: .2, c: .8 }); bar(k, 0, 1.2, 4.7, 1.5, 6.6, .6, m); knob(k, 0, -4.6, 4.9, 'metal', .7) }); lay(k, S, y + .2, around(S, y, s * at), () => ringD(k, 0, .4, 1.4, 1.5)) }
}
/** A set of three long pockets for the magazines of the MP 40 or the bent ones of the StG 44, each with its own lid and strap. of: 'mp40' or 'stg44'. m: canvas, web: straps. loops: over the belt. */
export function magPouch(k, { m = 'trim', web = 'metal', of = 'mp40', s = 1 } = {}) {
  const bent = of === 'stg44', w = bent ? 7.4 : 5.3, h = bent ? 26 : 24, d = bent ? 3.8 : 4.4
  for (const i of [-1, 0, 1]) k.at(i * (w + .15), 3, .2, () => {
    if (bent) { const P = Array.from({ length: 5 }, (_, j) => { const t = j / 4; return [s * 2.6 * t * t, -h * t] }); k.loft([...P].reverse().map(([x, y]) => ({ y, p: rect(w - .1, d, .6).map(([a, b]) => [a + x, b + d / 2]) })), { m }) } else taper(k, [[-h, w - .3, d * .92], [-h * .5, w, d * 1.04], [0, w, d]], m, { c: .7 })
    taper(k, [[-6.2, w + .3, d + .5], [-.2, w + .3, d + .5], [.5, w - .3, d - .2]], m, { c: .8 }); bar(k, 0, -3.6, d + .5, 1.6, 6.4, .5, web); knob(k, 0, -8.6, d + .9, 'metal', .75)
  })
  for (const x of [-w * .8, w * .8]) bar(k, x, 3.4, .1, 2.6, 6, .7, web)
}
/** The bread bag: a soft wide bag whose flap reaches its lower edge, round corners, two rings with leather tabs below them, three loops over the belt. m: canvas, web: its leather. */
export function brotbeutel(k, { m = 'panel', web = 'metal' } = {}) {
  for (const x of [-10.5, 0, 10.5]) bar(k, x, 4.2, .3, 2.6, 6.4, .8, m)
  k.at(0, -1.4, 0, () => {
    sack(k, 29, 22, 6.5, { m, top: .93, low: .94, n: 14, e: 3.4 }); const Q = [[-13.6, .6], [13.6, .6], [14.5, -5], [15.0, -13], [14.2, -18], [11, -20.9], [6, -21.8], [-1, -21.4], [-7, -21.9], [-11.4, -20.8], [-14.3, -17.6], [-15.0, -13], [-14.5, -5]]; flat(k, Q, 5.7, 1.0, m, .3); k.at(0, 0, 0, () => k.loft([[-2, 28.4, 7.0], [-.6, 27.8, 6.8], [.5, 26.4, 5.6]].map(([y, w, d]) => ({ y, p: rect(w, d, 2.6).map(([a, b]) => [a, b + 3.4]) })), { m }))
    k.mirror(() => { bar(k, 9.6, .4, 6.7, 2.0, 2.6, .4, web); ringD(k, 9.6, -2.6, 7.1, 1.3); bar(k, 9.6, -10, 6.7, 1.4, 4.2, .5, web) })
  })
}
/** The water bottle: egg-shaped, in grey-brown felt, its cup upside down on top, held by one leather strap that is buckled over the cup. felt, cup, web: their slots. It clips to the right ring of the bread bag. */
export function feldflasche(k, { felt = 'rubber', cup = 'metal', web = 'metal' } = {}) {
  k.at(0, 1.5, .4, () => {
    k.at(0, -9, 0, () => sack(k, 14, 17, 8.6, { m: felt, e: 2.1, top: .52, low: .4, n: 12 }))
    k.at(0, 0, 4.4, () => { k.loft([[-10.2, 1.03], [-9.6, 1], [-1.4, .9], [-.4, .82], [0, .7]].map(([y, s]) => ({ y, p: oval(4.9 * s, 3.7 * s, 12) })), { m: cup, soft: false }); pale(k, () => k.tube([[-4.6, -2.4, 1], [-5.6, -3, 1.6], [-5.6, -7.4, 1.6], [-4.9, -8, 1]], .3, { m: cup, n: 4, step: 1 })) })
    bar(k, 0, .4, 7.9, 1.5, 11, .7, web); ribbon(k, [[0, .1, 4], [0, .3, 7.4], [0, -1, 8.4]].map(p => [p, unit([0, .9, p[2] > 7 ? .8 : .2])]), 1.5, .4, { m: web }); buckle(k, 0, -6, 8.6, 2.6, 2.2); ribbon(k, [[0, -10.4, 8.6], [0, -14, 9.2], [0, -19, 9.1], [0, -23.4, 7.4], [0, -25.6, 4.6]].map((p, i) => [p, unit([0, -.12 * i * i * .5, 1])]), 1.5, .45, { m: web }); bar(k, 0, -13, 9.5, 3.4, 1.2, .3, web); ringD(k, 0, 1.2, 2.4, 1.3)
  })
}
/** The fluted tin of the gas mask, its lid at y = 0. l: 27 cm the long one of the war, 24.5 the short one. sheet: the slot of the gas sheet in its bag strapped on it, or null. */
export function maskTin(k, { m = 'panel', web = m, l = 27, r = 6.1, sheet = null } = {}) {
  gear.gasTin(k, { m, l, r, web }); pale(k, () => { k.at(0, -4.6, r * 1.98, () => k.box(1.6, 5.4, .8, { m: 'metal', b: .2 })) }); if (sheet) { taper(k, [[-20, 12, 2.6], [-9.4, 12, 2.6]], sheet, { z: r * 1.75, c: .7 }); for (const y of [-11.5, -17.5]) bar(k, 0, y, r * 1.75 + 2.6, 12.4, 1.4, .4, web) }
}
/** The strap of the gas mask tin: from his left hip over the breast to the right shoulder, down the back to the tin. Draw it with chest(k, S). */
export const maskStrap = (k, S, { m = 'panel', w = 2.2, d = 1.35 } = {}) => strap(k, S, [[-.02, 1.75], [.45, 1.12], [1.0, .5], [1.45, .04], [1.8, -.36], [2.04, -.7], [2.3, -1.5], [2.1, -2.35], [1.55, -2.9], [.95, -3.4], [.4, -3.85], [.02, -4.15]], w, { m, h: .35, d, seg: 2 })
/** The straight spade in its carrier of black leather, the blade shows in the open front, two straps cross at its neck, the round wooden handle hangs down. bayonet: strapped over it. */
export function shortSpade(k, { m = 'metal', wood = 'frame', bayonet: by = true } = {}) {
  for (const x of [-4, 4]) bar(k, x, 3.4, .2, 2.4, 6.6, .7, m); k.at(0, 0, .3, () => {
    const P = [[-8, .6], [8, .6], [8.2, -14.6], [6.4, -18.6], [-6.4, -18.6], [-8.2, -14.6]]; flat(k, P, 0, 1.0, m, .2); pale(k, () => flat(k, [[-6, -1.6], [6, -1.6], [6.2, -14], [5, -17], [-5, -17], [-6.2, -14]], .9, .5, m)); flat(k, [[-1.9, -18], [1.9, -18], [1.5, -25], [-1.5, -25]], .3, 2.2, m, .3)
    k.at(0, 0, 1.4, () => k.lathe([[0, -53], [2.0, -52.6], [2.5, -51], [2.0, -49.2], [1.45, -47], [1.35, -36], [1.6, -24.6]], { n: 9, m: wood })); for (const a of [.62, -.62]) k.at(0, -18.2, 2.2, () => k.box(12, 1.5, .5, { m, b: 0 }), [0, 0, a])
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
/** Splinter cloth on a roll: give it to roll() as spots. b, g: the slots of brown and green. */
export const splinterRoll = (b = 'frame', g = 'panel', l = 19) => [[b, [[-1, .1], [-.55, .5], [-.42, 1.4], [-.7, 1.9], [-1, 1.3]]], [g, [[-.55, .5], [-.1, -.1], [.15, .7], [-.1, 1.5], [-.42, 1.4]]], [b, [[.26, .5], [.7, -.1], [1, .5], [.85, 1.5], [.45, 1.6]]], [g, [[-.9, -1.3], [-.3, -.8], [-.26, -.2], [-.75, -.1]]], [b, [[-.16, -1.3], [.36, -1.0], [.45, -.3], [.1, 0]]], [g, [[.52, -1.2], [1, -1.0], [.95, -.2], [.62, -.3]]], [b, [[-.6, 2.0], [-.1, 1.7], [.2, 2.4], [-.3, 2.8]]], [g, [[.3, 1.8], [.8, 1.9], [.7, 2.7], [.25, 2.6]]]].map(([s, p]) => [s, p.map(([x, a]) => [x * l, a])])
/** The tent cloth, rolled, in splinter cloth. l: its length, r: its thickness. m, b, g: sand, brown and green. */
export const zeltRoll = (k, { l = 34, r = 5.8, m = 'trim', b = 'frame', g = 'panel', tie = 'metal', ties = [-.5, .5] } = {}) => roll(k, l, r, { m, tie, ties, spots: splinterRoll(b, g, l / 2) })
/** The pack for the assault: a frame of web on the straps, the pot above, the rolled tent cloth below, the small bag behind it. Hang it at y = 1.5, v = PI. */
export function assaultPack(k, { web = 'panel', pot = 'panel', leather = 'metal', bag: small = true, cloth: tent = {} } = {}) {
  k.mirror(() => flat(k, [[2.4, 0], [6, 0], [13.6, -26], [10, -26]], .2, .8, web)); bar(k, 0, .6, .2, 13, 3, .9, web); bar(k, 0, -22.4, .2, 28, 4, .9, web); k.at(0, -1.6, 1.1, () => kochgeschirr(k, { m: pot, web: leather }))
  if (small) k.at(0, -17, .8, () => sack(k, 26, 12, 5.6, { m: web, e: 4, n: 12 })); k.at(0, -22.6, 7, () => zeltRoll(k, { l: 32, r: 5.7, tie: leather, ...tent })); k.mirror(() => ringD(k, 13.4, -25.6, 1, 1.6))
}
/**
 * The straps over the shoulders: broad and black over the shoulder, a narrower end with its buckle that hooks into the ring behind the pouch, the two halves sewn to a ring between the shoulder blades, one strap from there down to the belt.
 * x: how far from the middle they run in front (an angle). help: the two thin straps under the arms to the corners of a pack.
 */
export function yStraps(k, S, { m = 'metal', x = .7, steel = 'metal', help = false, low = .06, d = .5 } = {}) {
  k.mirror(() => {
    strap(k, S, [[low, x * 1.08], [.45, x], [.92, x * .93]], 2.2, { m, h: .4, d: .55, seg: 2 }); strap(k, S, [[.86, x * .94], [1.35, x * .98], [1.8, x * 1.12], [2.1, x * 1.45], [2.275, 1.5], [2.17, 2.2], [1.86, 2.72], [1.5, PI - .07]], 3.4, { m, h: .4, d: .15, seg: 3 }); lay(k, S, .62, x * .97, () => buckle(k, 0, 0, 0, 3.6, 3.2, steel), { off: d + .5 }); lay(k, S, 1.86, x * 1.16, () => knob(k, 0, 0, 0, steel, .7), { off: .5 }); lay(k, S, 2.0, 2.44, () => ringD(k, 0, 0, .4, 1.5, steel), { off: .5 })
    if (help) { strap(k, S, [[1.86, x * 1.3], [1.4, 1.35], [.9, 1.9], [.42, 2.5]], 1.8, { m, h: .35, d, seg: 3 }) }
  })
  strap(k, S, [[1.46, PI], [.9, PI], [-.06, PI]], 2.8, { m, h: .4, d, seg: 3 }); lay(k, S, 1.48, PI, () => { flat(k, [[-3.4, 3.4], [3.4, 3.4], [1.9, -6], [-1.9, -6]], 0, .4, m); ringD(k, 0, 0, .8, 2.1, steel) }, { off: d + .2 }); lay(k, S, .72, PI, () => knob(k, 0, 0, 0, steel, .7), { off: d + .4 })
}
/**
 * The sling of a weapon that hangs on the man: from its front end over a shoulder and across the back to its rear end. Draw it with chest(k, S). pose, gun, bones: those that soldier() gets. a, b: where the sling holds the weapon in front and behind, in its own centimetres.
 * over: the way across the body as [height, angle], from front to back; the ends lie free in the air.
 */
export function carrySling(k, S, { pose: P, gun: g, bones = {}, a = [0, 0, 30], b = [0, 0, -20], over = SLUNG.left, m = 'metal', w = 3, d = .9, h = .4 } = {}) {
  const B = { ...MAN, ...P.bones, ...bones }, turn = new Euler(...(P.rot ?? [0, 0, 0]), 'YXZ'), at = q => new Vector3(...q.map(x => x * CM)).applyEuler(turn), key = P.butt ? g.butt : g.grip.at ?? g.grip, zero = new Vector3(...(P.butt ?? P.place)).sub(at(key)), back = new Euler(B.bow, -B.chest, 0, 'YXZ')
  const own = q => { const v = at(q).add(zero).toArray(), r = new Vector3(...v); r.applyQuaternion(quat(back).invert()); return r.toArray() }
  const N = (over.length - 1) * 3, body = Array.from({ length: N + 1 }, (_, i) => { const [y, v] = smooth(over, i / N), u = S.to(y); return [S(u, v, d * CM), S.normal(u, v)] }), A = own(a), Z = own(b), n0 = body[0][1], n1 = body[N][1]
  ribbon(k, [[A, n0], [A.map((x, i) => lerp(x, body[0][0][i], .5)), n0], ...body, [Z.map((x, i) => lerp(x, body[N][0][i], .5)), n1], [Z, n1]], w * CM, h * CM, { m })
}
/** Ways of a sling over the body for carrySling(): over his left shoulder, or around the neck. */
export const SLUNG = { left: [[1.25, .35], [1.8, .72], [2.27, 1.45], [2.0, 2.5], [1.4, 3.2], [.8, 3.95]], neck: [[1.98, .34], [2.24, .78], [2.42, 1.6], [2.4, PI], [2.38, 4.6], [2.1, 5.4], [1.6, 5.75]] }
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
/** Stick grenades pushed under the belt: the head leans out above it, the handle comes out below. at: where around the belt [.., ..], lean: how far they lean to the side. m: the heads, wood, leather: their slots. */
export const beltGrenades = (k, S, { n = 1, at = [.047, .232, -.047], m = 'rubber', wood = 'frame', leather = 'metal', lean = .1, y = BELT } = {}) => {
  for (const a of (Array.isArray(at) ? at : [at]).slice(0, n)) hang(k, S, y, around(S, y, a), () => { k.at(0, 1.5, 2.6, () => grenades.stick(k, { m, wood }), [.05, 0, a > 0 ? lean : -lean]); bar(k, 0, 2.25, 3.9, 4.6, 4.5, .5, leather); for (const s of [1, -1]) k.at(s * 2.9, 0, 2.1, () => k.box(.5, 4.5, 4.2, { m: leather, b: 0 }), [0, s * -.35, 0]) }, { off: .3 })
}
/** The short strokes of rain on printed cloth: n of them on the surface S, l long and slant leaning, in the slot m. id: that of the surface. */
export function rain(k, S, { m = 'panel', n = 60, l = 4.4, w = .46, slant = .5, id = 65, d = .02, seed = .37 } = {}) {
  if (!k.held) k.piece = id - 1; const top = S.at(0)[1] - .2, low = S.at(S.n)[1] + .12
  free(k, m, () => { for (let i = 0; i < n; i++) { const v = ((i * .61803 + seed) % 1) * 2 * PI, y = lerp(low, top, (i * .75488 + seed) % 1), L = l * (.7 + .6 * ((i * .37) % 1)) * CM / 2, W = Math.hypot(...sub(S(S.to(y), v + .02), S(S.to(y), v - .02))) / .04, P = [-1, 0, 1].map(e => { const a = v + e * L * slant / W, u = S.to(clamp(y + e * L, low - .1, top + .15)), q = S.normal(u, a); return [(S.out ? S.out(u, a) : S(u, a)).map((x, z) => x + q[z] * d), q] }), t = unit(sub(P[2][0], P[0][0])), r = unit(cross(P[1][1], t)), a = add(P[1][0], r, w * CM / 2), b = add(P[1][0], r, -w * CM / 2), N = [P[1][1], P[1][1], P[1][1]]; k.tri(P[0][0], b, a, N); k.tri(P[2][0], a, b, N) } })
}

/**
 * All that a man of the line carries, for soldier(): soldier(rig, u, { ..., ...kit({ ... }) }). Each piece hangs where the rules and the photographs have it: going round from the buckle to his right side the pouch, the water bottle on the bread bag, over them the tent cloth, the end of the mask tin, the spade with the bayonet, the left pouch.
 * ammo: 'rifle', 'mp40', 'stg44', 'mg' (box right, pistol left), 'pistol' or null. ammoSides: [1, -1] or one of them. bag, bottle, tin: false leaves it out. sling: false, its strap is doubled and looped around the belt and does not cross the breast. spade: 'straight', 'folding' or null. bayonet: with or without a spade. zelt: 'belt', 'back' (on the pack), or null. straps: false for none. sticks: grenades in the belt.
 * canvas: the slot of bread bag, straps and pack; paintM: of tin and pot; pouch: of the magazine pouches; felt, cup, leather, wood, sheet: their slots; tent: { m, b, g } the splinter cloth. extra: { belt, chest, back } adds more.
 */
export function kit({ ammo = 'rifle', ammoSides = [1, -1], bag = true, bottle = true, tin = true, sling = true, spade = 'straight', bayonet = true, zelt = null, straps = true, sticks = 0, stickM = 'rubber', stickAt, belt: koppelOn = true, canvas = 'panel', paintM = canvas, pouch = canvas, felt = 'rubber', cup = 'metal', leather = 'metal', wood = 'frame', web = canvas, sheet = null, pad = null, tent = {}, holsterM = leather, slant = .24, pack = {}, extra = {} } = {}) {
  const all = (...f) => (k, S) => { for (const g of f) if (g) g(k, S) }, put = (y, at, fn, o) => (k, S) => hang(k, S, y, around(S, BELT, at), () => fn(k), o)
  return {
    belt: all(koppelOn && ((k, S) => koppel(k, S, { m: leather })),
      ammo === 'rifle' && ((k, S) => riflePouch(k, S, { m: leather, sides: ammoSides, at: sticks ? .163 : .148 })), (ammo === 'mp40' || ammo === 'stg44') && ((k, S) => { for (const s of ammoSides) hang(k, S, BELT, around(S, BELT, s * (ammo === 'mp40' ? .145 : .165)), () => k.at(0, 0, 0, () => magPouch(k, { m: pouch, web: ammo === 'mp40' ? web : leather, of: ammo, s }), [-.13, 0, 0]), { off: 1.3, turn: s * slant }) }),
      ammo === 'mg' && put(BELT, -.16, k => gunnersBox(k, { m: leather, pad }), { off: .6 }), (ammo === 'mg' || ammo === 'pistol') && put(BELT, .15, k => pistolHolster(k, { m: holsterM }), { off: .6 }),
      bag && put(BELT - .06, -.415, k => brotbeutel(k, { m: canvas, web: leather }), { off: .6 }), bottle && put(BELT - .22, -.315, k => feldflasche(k, { felt, cup, web: leather }), { off: bag ? 3.4 : .6 }),
      zelt === 'belt' && put(BELT - .2, -.47, k => k.at(0, 0, 6.4, () => zeltRoll(k, { l: 27, r: 5.3, tie: leather, ...tent })), { off: bag ? 2.2 : .8 }),
      tin && put(BELT + .1, .37, k => { k.at(-9, 0, 0, () => maskTin(k, { m: paintM, web, sheet }), [0, .1, .8]); if (!sling) { bar(k, -8.6, 5.4, 5.6, 2.2, 10, .5, web); bar(k, -8.6, .4, 6, 3, 1.4, .5, 'metal') } }, { off: zelt === 'belt' ? 2.6 : 1.2 }),
      spade === 'straight' && put(BELT, .275, k => shortSpade(k, { m: leather, wood, bayonet }), { off: .6 }), spade === 'folding' && put(BELT, .275, k => foldingSpade(k, { m: leather, wood, bayonet }), { off: .6 }), !spade && bayonet && put(BELT, .27, k => sideBayonet(k, { m: leather, wood }), { off: .7 }),
      sticks > 0 && ((k, S) => beltGrenades(k, S, { n: sticks, at: stickAt, m: stickM, wood, leather })), extra.belt),
    chest: all(straps && ((k, S) => yStraps(k, S, { m: leather, help: zelt === 'back' })), tin && sling && ((k, S) => maskStrap(k, S, { m: web })), extra.chest),
    back: all(zelt === 'back' && ((k, S) => hang(k, S, 1.42, PI, () => assaultPack(k, { web: canvas, pot: paintM, leather, cloth: { m: tent.m, b: tent.b, g: tent.g }, ...pack }), { off: 1.6 })), extra.back),
  }
}

