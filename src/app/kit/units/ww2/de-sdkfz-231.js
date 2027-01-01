// The eight-wheeled armoured cars of the German army from 1937: Sd.Kfz. 231, 232, 233 and 263 (8-Rad). One hull with a sharp fold and a peak in each side, two mudguards on each side for all; what stands on the roof tells them apart. (The later 234 is another car: de-sdkfz-234.js.)
import { rect } from '../../shape.js'
import { cross, lerp, sub, unit } from '../../forms.js'
import { onPlate, slats, visor, wireMesh } from './de-leichter-spaehwagen.js'
import { mark } from './marks.js'
import { aerial, begin, coat, oblong, patches, tool } from './armour.js'
import { M, beam, box, brick, headlamp, kit, leafSpring, mg34, painted, panel, pipe, put, real, roll, seam, seat, tire, widthRod } from './rolling.js'

export const models = {}
const PI = Math.PI
/** Dark yellow with olive green and red-brown patches, and the sand of Africa. */
const YELLOW = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const SAND = { main: '#c9ae7c', panel: '#8f8c68', trim: '#8a6a48', frame: '#454037', metal: '#8d8779' }
const R = ([x, y, z]) => [-x, y, z], add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** A plate of the left or the right side, always given as if it lay at the left: for use in k.mirror. */
const left = p => ({ n: p.n.map((v, i) => (i ? v : Math.abs(v))), c: p.c.map((v, i) => (i ? v : Math.abs(v))), id: p.id })
/** The place on a plate that runs across the car (glacis, hood, driver, tail ...) at x and the height y, d in front of it. */
const across = (P, x, y, d = .002) => [x, y + P.n[1] * d, P.c[2] - (y - P.c[1]) * P.n[1] / P.n[2] + P.n[2] * d]
/** The same for a plate that lies nearly flat, at x and the length z. */
const onDeck = (P, x, z, d = .002) => [x, P.c[1] - (z - P.c[2]) * P.n[2] / P.n[1] + P.n[1] * d, z + P.n[2] * d]

// ================================================================ the car
/** The corners of the left half of the hull, [x, y, z] in metres, measured with a camera fit over ten photographs; z = 0 lies in the middle of the wheels. Every side plate is flat. */
export const H231 = { nose: [.48, 1.10, 2.93], glacis: [.475, 1.487, 2.64], foldF: [.69, 1.21, 2.64], noseLow: [.38, .705, 2.71], chin: [.36, .33, 2.30], drive: [.554, 1.70, 1.915], roofF: [.44, 1.915, 1.77], fold: [.98, 1.647, .742], roofM: [.778, 1.915, .742], roofR: [.574, 1.90, -.395], slope: [.675, 1.73, -.53], deck: [.49, 1.46, -2.615], foldR: [.655, 1.217, -2.65], tail: [.44, 1.02, -2.89], tailLow: [.355, .68, -2.66], chinR: [.35, .42, -2.5], low: [.36, .71, .742] }
/** The hull of the eight-wheeler. roof: false leaves it open above (and without its front driver plate, if driver is false). up: more corners of the side plates where a fixed box stands on the hull: [front, middle, rear]. cut: the right side is lower before the shield of the 233, where the gun swings. Returns its plates: front, rear (each left and right), low (below the fold, left and right), nose, glacis, hood, driver, back, deck, tail, under. */
export function hull231(k, { h = H231, roof = true, driver = true, up, cut = false } = {}) {
  const ids = { front: [], rear: [], low: [], lowR: [], cheek: [], cheekR: [] }, inner = 'frame', flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], { inner, ...o })
  k.mirror(s => {
    ids.front.push(panel(k, cut && s < 0 ? [h.fold, h.foldF, h.glacis, h.drive, [.70, 1.70, 1.50], [.573, 1.90, 1.41], h.roofM] : up ? [h.fold, h.foldF, h.glacis, h.drive, h.roofF, up[0], up[1]] : [h.fold, h.foldF, h.glacis, h.drive, h.roofF, h.roofM], { inner, hi: [0, ...(up ? [5] : [])] }))
    ids.rear.push(panel(k, up ? [h.fold, up[1], up[2], h.slope, h.deck, h.foldR] : [h.fold, h.roofM, h.roofR, h.slope, h.deck, h.foldR], { inner, hi: [5, 3] }))
    ids.cheek.push(panel(k, [h.glacis, h.foldF, h.nose], { inner, out: [1, 0, 1], hi: [2] })); ids.cheekR.push(panel(k, [h.deck, h.foldR, h.tail], { inner, out: [1, 0, -1], hi: [2] }))
    // below the fold: the sides draw in to the tub between the wheels
    ids.low.push(panel(k, [h.foldF, h.fold, h.low, h.noseLow], { inner, out: [1, -.6, 0] })); ids.lowR.push(panel(k, [h.fold, h.foldR, h.tailLow, h.low], { inner, out: [1, -.6, 0] }))
    panel(k, [h.nose, h.foldF, h.noseLow], { inner, out: [1, -.4, .4] }); panel(k, [h.foldR, h.tail, h.tailLow], { inner, out: [1, -.4, -.4] })
    panel(k, [h.noseLow, h.low, h.tailLow, h.chinR, h.chin], { inner, out: [1, 0, 0] })
  })
  if (driver) ids.driver = flat(h.roofF, h.drive, { out: [0, .3, 1], hi: [3] })
  ids.hood = flat(h.drive, h.glacis, { out: [0, 1, .3], hi: [1] }); ids.glacis = flat(h.glacis, h.nose, { out: [0, 1, 1], hi: [1] }); ids.nose = flat(h.nose, h.noseLow, { out: [0, -.4, 1] }); flat(h.noseLow, h.chin, { out: [0, -.6, 1] })
  flat(h.chin, h.chinR, { out: [0, -1, 0], m: 'frame' }); ids.under = flat(h.tail, h.tailLow, { out: [0, -.4, -1] }); flat(h.tailLow, h.chinR, { out: [0, -.6, -1] })
  ids.deck = flat(h.slope, h.deck, { out: [0, 1, 0], hi: [1] }); ids.tail = flat(h.deck, h.tail, { out: [0, .4, -1], hi: [3, 1] })
  if (!up) ids.back = flat(h.roofR, h.slope, { out: [0, .3, -1], hi: [3] })
  if (roof) { flat(h.roofF, h.roofM, { out: [0, 1, 0] }); flat(h.roofM, h.roofR, { out: [0, 1, 0] }) }
  return ids
}
/** The outline of the two mudguards [z, y] as seen from the left: the upper edge, then the lower one with an arch over each wheel. */
const GUARD = [
  [[2.40, 1.06], [.43, 1.06], [.12, .592], [.19, .592], [.476, .905], [.888, .905], [1.074, .702], [1.624, .702], [1.808, .905], [2.253, .905], [2.555, .692], [2.60, .692]],
  [[-.42, 1.06], [-2.345, 1.06], [-2.565, .675], [-2.505, .675], [-2.257, .902], [-1.834, .902], [-1.642, .698], [-1.118, .698], [-.923, .902], [-.512, .902], [-.248, .59], [-.165, .59]],
]
const OUT = 1.115
/** Where the slanted end of a mudguard lies at [x, y]: in front before the first wheel, behind after the last one. */
const endF = (x, y) => [x, y, 3.0655 - .162 * x - .407 * y], endR = (x, y) => [x, y, -2.965 + .10 * x + .44 * y]
/** The height of the flat upper side of a mudguard at x. */
export const guardTop = x => 1.2 - (x - .7) * .1
/** The two mudguards on each side of the eight-wheeler: pressed steel with a rounded shoulder, arches over the wheels, a locker door between each pair of wheels, slanted ends; a step hangs in the gap between them. */
export function guards231(k) {
  k.mirror(() => {
    for (const [i, P] of GUARD.entries()) k.one(() => {
      panel(k, P.map(([z, y]) => [OUT, y, z]), { out: [1, 0, 0], th: .014, inner: 'frame' })
      const a = i ? -.42 : 2.40, b = i ? -2.345 : .43, sh = [[OUT, 1.06], [1.095, 1.115], [1.05, 1.152], [.985, guardTop(.985)], [.66, guardTop(.66)]], end = (x, y, f) => (i ? (f ? [x, y, -.42 - .0 * y] : endR(x, y)) : (f ? endF(x, y) : [x, y, .43]))
      // the shoulder in three narrow faces, then the flat top
      for (let j = 0; j + 1 < sh.length; j++) { const p = sh[j], q = sh[j + 1], t = (v, f) => { const e = end(v[0], v[1], f), g = (v[1] - 1.06) * .55; return [v[0], v[1], f ? (i ? a - g : Math.min(e[2], a)) : (i ? Math.max(e[2], b) : b + g)] }; panel(k, [t(p, true), t(p, false), t(q, false), t(q, true)], { out: [1, 1.2, 0], th: .012, inner: 'frame', hi: j === 1 ? [3] : [] }) }
      // the slanted plate at the far end, and the one at the gap
      const far = i ? endR : endF, o = i ? [0, .3, -1] : [0, .3, 1]
      panel(k, [far(OUT, .692), far(OUT, 1.06), far(1.095, 1.115), far(1.05, 1.152), far(.985, guardTop(.985)), far(i ? .69 : .705, 1.2), far(i ? .62 : .60, .96), far(.47, .705)], { out: o, th: .012, inner: 'frame' })
      const g = ([x, y]) => [x, y, i ? -.42 + (1.06 - y) * .5425 : .43 - (1.06 - y) * .66]; panel(k, [g([OUT, .592]), g([OUT, 1.06]), g([1.095, 1.115]), g([1.05, 1.152]), g([.985, guardTop(.985)]), g([.67, guardTop(.67)]), g([.36, .72]), g([.36, .6])], { out: [0, .2, i ? 1 : -1], th: .012, inner: 'frame' })
    })
    // the locker doors: a leaning field between two wheels, with a latch and two hinges
    const X = OUT + .001; for (const d of [0, -2.775]) {
      const D = [[1.673, 1.0], [1.534, 1.098], [1.248, .722], [1.40, .716]].map(([z, y]) => [X, y, z + d]); D.forEach((a, i) => seam(k, a, D[(i + 1) % 4], [1, 0, 0], .011))
      k.at(X, .86, 1.43 + d, () => { box(k, .02, .055, .05, { b: .004 }); k.at(.014, -.012, 0, () => brick(k, .014, .022, .07, { m: 'metal' })) }, [.5, 0, 0])
    }
    // the step in the gap: a plate that hangs from a rail
    panel(k, [[1.0, .925, -.25], [1.0, .925, .205], [1.0, .484, .09], [1.0, .484, -.13]], { out: [1, 0, 0], th: .014, hi: [2] }); beam(k, [1.005, .935, -.36], [1.005, .935, .32], .03, .03, { b: 0 }); beam(k, [1.01, .67, -.19], [1.01, .67, .15], .024, .024, { b: 0 }); k.at(1.03, .495, -.02, () => brick(k, .1, .014, .2))
  })
}
/** The wheel of the older eight-wheelers: a disc set into the rim with six D-shaped openings at its rim, the valve in one of them, six large nuts that stand between the openings, and a hub with a ring of ten small bolts. */
export function wheel231(k, r, w) {
  const h = w / 2, q = r * .575, on = (x, R, a, fn) => k.at(x, Math.cos(a) * R, Math.sin(a) * R, fn, [a, 0, 0]); tire(k, r, w, { tread: 'bar', rim: .57, n: 21 })
  lx(k, [[q * 1.0, h * .62], [q * 1.05, h * .84], [q * 1.0, h * .93], [q * .945, h * .84], [q * .93, h * .36], [q * .89, h * .24], [q * .84, h * .26], [q * .62, h * .46], [q * .5, h * .52], [q * .48, h * .6], [q * .345, h * .62], [q * .335, h * .9], [q * .2, h * .95], [q * .19, h * 1.04], [0, h * 1.07]], { m: 'main', n: 20, hi: [1] })
  k.one(() => { ring(6, a => on(h * .375 + .002, q * .735, a, () => k.at(0, 0, 0, () => k.loft([{ y: -.004, p: NOTCH }, { y: .004, p: NOTCH }], { m: 'ink' }), [0, 0, .33 - PI / 2])), PI / 6) }); on(h * .3, q * .84, PI / 6, () => lx(k, [[.012, 0], [.012, .045], [.007, .05], [.007, .065], [0, .065]], { m: 'metal', n: 6 }))
  k.one(() => { ring(6, a => on(h * .58, q * .44, a, () => lx(k, [[.023, 0], [.021, .024], [0, .028]], { n: 6 }))); ring(10, a => on(h * .93, q * .285, a, () => lx(k, [[.0085, 0], [0, .011]], { n: 4, m: 'metal' }))) })
  lx(k, [[0, -h * .5], [q, -h * .72]], { m: 'frame', n: 10 })
}
/** Half a disc with its straight side to the rim. */
const NOTCH = [[-.034, -.061], [-.034, .061], [-.008, .057], [.02, .039], [.033, .013], [.033, -.013], [.02, -.039], [-.008, -.057]]
/** Arms, springs and shafts to the eight wheels. */
export const under231 = k => k.mirror(() => {
  for (const z of [2.05, .7, -.7, -2.05]) { for (const y of [.36, .52]) beam(k, [.34, y, z], [.76, lerp(y, .435, .4), z], .045, .18, { m: 'frame', b: 0 }); beam(k, [.3, .435, z], [.82, .435, z], .06, .06, { m: 'frame', b: 0 }) }
  for (const z of [1.375, -1.375]) { k.at(.6, .64, z, () => leafSpring(k, 1.2, { arch: .05, n: 3, w: .08 })); k.at(.5, .6, z, () => lx(k, [[.085, 0], [.085, .17], [.05, .19], [0, .19]], { m: 'main', n: 9 })) }
})
/** All eight wheels with their arms. */
export function gear231(rig) { roll(rig, [2.05, .7, -.7, -2.05].map(z => [.8, z, .435, .2]), wheel231, { steer: 0 }); rig.add('drive', null, k => real(k, () => under231(k))) }

// ---------------------------------------------------------------- small parts
const SIGN = { 0: '00-20-24-04-00', 1: '10-14-03', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-22-20-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22', W: '04-00-12-20-24', H: '00-04 24-20 02-22', '-': '02-22' }
/** Painted letters and figures, h high, on the surface of put(): W, H, - and 0 to 9. Put it on the plate `on`. */
export function sign231(k, text, h, { m = 'ink', on, y = .004, fit = 9 } = {}) {
  const all = [...text], q = Math.min(1, fit / (all.length * 2.9 * h / 4)), u = h / 4, w = h * .15, step = 2.9 * u, W = all.length * step, way = k.m.determinant() < 0 ? -1 : 1
  painted(k, on, () => k.one(() => { begin(k, m); all.forEach((c, i) => { const x0 = W / 2 - i * step - u * .45; for (const l of (SIGN[c] ?? '').split(' ')) { const P = l.split('-').filter(Boolean).map(c => [(x0 - c[0] * u) * way, (c[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; const Q = [[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x * q, y, z]); k.quad(...Q, [0, 1, 0]) } } }) }))
}
/** A white number plate on a wall (see put). lines: one or two rows of signs. */
export function plate231(k, lines, w, h) { box(k, w, .012, h, { m: 'accent', b: 0 }); const id = k.piece, n = lines.length, s = h / n * (n > 1 ? .74 : .68); lines.forEach((t, i) => k.at(0, .004, ((n - 1) / 2 - i) * h / n * .94, () => sign231(k, t, s, { on: id, fit: w * .9 }))) }
/** A visor of the first years on a wall (see put): a thick flap with two slits on two hinges, and a strip above it that keeps the rain off. */
export function flap231(k, w = .28, h = .1, { hood = true, slits = true } = {}) {
  k.at(0, .004, 0, () => brick(k, w * 1.14, .01, h * 1.3)); k.at(0, .008, -.006, () => k.loft([{ y: 0, p: rect(w, h, .01) }, { y: .03, p: rect(w * .95, h * .86, .01), hi: true }], {})); if (slits) k.one(() => { for (const x of [-.22, .22]) k.at(x * w, .039, -h * .08, () => brick(k, w * .3, .004, .011, { m: 'ink' })) })
  for (const s of [1, -1]) k.at(s * w * .3, .028, h * .5, () => { brick(k, .034, .034, .055); k.at(0, .014, 0, () => k.lathe([[.016, 0], [.016, .008], [0, .013]], { n: 7, m: 'main' })) })
  if (hood) for (const s of [1, -1]) { beam(k, [0, .03, h * .84], [s * w * .42, .03, h * .8], .012, .05, { up: [0, 1, 0], b: 0 }); beam(k, [s * w * .42, .03, h * .8], [s * w * .6, .024, h * .5], .012, .045, { up: [0, 1, 0], b: 0 }) }
}
/** The driver's round mirror, held at the rod that carries it: it looks back and a little to the inside. */
const mirror231 = k => { brick(k, .045, .04, .035, { m: 'frame' }); k.at(0, 0, -.03, () => { k.lathe([[0, -.012], [.066, -.012], [.074, -.006], [.074, .005], [.05, .02], [0, .026]], { axis: 'z', n: 18, hi: [2] }); k.lathe([[0, -.016], [.06, -.013]], { axis: 'z', n: 18, m: 'glass' }) }, [0, .22, 0]) }
/** The night lamp on its stand, its foot at 0: a flat can with a hood over a slit, which looks to +Z. */
const nightLamp = k => { pipe(k, [[0, 0, 0], [0, .1, .02]], .016, 'main', 6); k.at(0, .05, .01, () => box(k, .075, .07, .06, { b: .006 })); k.lathe([[0, .1], [.07, .105], [.082, .125], [.07, .15], [.03, .162], [0, .162]], { n: 14, hi: [2] }); k.at(0, .103, .045, () => brick(k, .1, .01, .04, { m: 'ink' })) }
/** An eye for lifting on a wall (see put). */
const eye = k => { k.at(0, .008, 0, () => brick(k, .05, .016, .07)); pipe(k, [[0, .01, -.022], [0, .045, -.02], [0, .05, 0], [0, .045, .02], [0, .01, .022]], .009, 'main', 5) }
/** A hinge or latch of two blocks that lies on a plate (see put), l long. */
const latch = (k, l = .19) => { beam(k, [0, .008, -l / 2], [0, .008, l / 2], .028, .014, { b: 0 }); for (const s of [-.38, .36]) k.at(0, .026, s * l, () => brick(k, .044, .036, .03)); k.at(0, .03, 0, () => brick(k, .016, .016, l * .5, { m: 'metal' })) }
/** A lid with round corners on a plate (see put), w x l, with its dark joint. */
const hatch = (k, w, l, { r = .06, h = .012 } = {}) => { k.loft([{ y: 0, p: oblong(w + .016, l + .016, r) }, { y: .003, p: oblong(w + .016, l + .016, r) }], { m: 'ink' }); k.loft([{ y: .002, p: oblong(w, l, r) }, { y: h, p: oblong(w - .008, l - .008, r) }], {}) }
/** A flat steel box with a lid and two catches, its foot at y = 0. */
const chest = (k, w, h, l, m = 'main') => { k.at(0, h * .42, 0, () => box(k, w, h * .84, l, { m, b: .006 })); k.at(0, h * .9, 0, () => box(k, w + .016, h * .2, l + .016, { m, b: .005 })); for (const z of [-.28, .28]) k.at(w / 2 + .008, h * .7, z * l, () => brick(k, .012, h * .4, .028, { m: 'metal' })) }

/** The nose: two latches on the glacis, the lid in the hood, lamps on bent arms before the mudguards, the night lamp and the horn at the left, marker rods, hooks, the number. bars: two round bars lie in the latches. late: smoke tubes stand on the slanted ends of the mudguards. */
export function front231(k, ids, { no = ['WH', '123437'], bars = false, smoke = false, mesh = false, eyes = true, strip = false } = {}) {
  const G = ids.glacis, H = ids.hood, N = ids.nose
  for (const x of [.33, -.23]) put(k, across(G, x, 1.285), G.n, () => latch(k, .21)); if (bars) { for (const y of [1.325, 1.245]) { const p = across(G, 0, y, .034); pipe(k, [[-.47, p[1], p[2]], [.46, p[1], p[2]]], .02, 'frame', 8) } }
  put(k, onDeck(H, -.13, 2.24), H.n, () => hatch(k, .62, .37, { r: .1 }), [0, 0, 1]); for (const x of [.17, -.43]) put(k, onDeck(H, x, 2.10), H.n, () => k.at(0, .018, 0, () => { brick(k, .11, .02, .05); k.at(0, .014, 0, () => brick(k, .03, .016, .075)) }), [0, 0, 1])
  if (ids.driver && eyes) for (const s of [1, -1]) put(k, across(ids.driver, s * .24, 1.805), ids.driver.n, () => flap231(k, .29, .1, { hood: !strip }))
  if (strip) put(k, across(ids.driver, 0, 1.886), ids.driver.n, () => k.at(0, .03, 0, () => brick(k, .86, .06, .012), [.35, 0, 0]))
  put(k, across(N, 0, .89), N.n, () => plate231(k, [no.join('-')], .58, .115))
  k.mirror(s => {
    // a bent arm from the nose carries the lamp; a hook below
    k.at(.80, 1.0, 2.80, () => { headlamp(k, .105, { rim: 'main' }); if (mesh) k.at(0, 0, .03, () => k.one(() => { for (const t of [-.06, -.02, .02, .06]) { brick(k, .006, .19 - Math.abs(t) * .9, .006, {}); k.at(t, 0, .0, () => brick(k, .006, .19 - Math.abs(t) * .9, .006)); k.at(0, t, 0, () => brick(k, .19 - Math.abs(t) * .9, .006, .006)) } })) }); pipe(k, [[.45, .93, 2.79], [.6, .86, 2.80], [.78, .83, 2.775], [.80, .9, 2.765]], .02, 'main', 7)
    beam(k, [.575, 1.035, 2.66], [.515, .99, 2.93], .035, .06, { b: 0 }); pipe(k, [[.515, .985, 2.92], [.512, .965, 2.98], [.51, .99, 3.01], [.512, 1.05, 2.995]], .019, 'main', 6)
    k.at(1.03, 1.125, 2.37, () => { widthRod(k, .64); if (s > 0) k.at(-.012, .47, 0, () => mirror231(k)) }, [-.1, 0, 0])
    k.at(.84, .645, 2.66, () => brick(k, .3, .1, .01))
    if (s > 0) { k.at(.94, guardTop(.94), 2.27, () => nightLamp(k)); k.at(.79, 1.255, 2.33, () => { k.lathe([[0, -.07], [.03, -.06], [.05, -.02], [.052, .012], [.04, .02], [0, .016]], { axis: 'z', n: 13, hi: [3] }); brick(k, .02, .09, .02) }) }
    if (smoke) for (let i = 0; i < (s > 0 ? 4 : 3); i++) { const p = endF(1.06 - i * .1, .98); put(k, add(p, [0, .02, .055]), [0, .926, -.377], () => { k.lathe([[0, -.1], [.036, -.1], [.042, -.09], [.042, .07], [.046, .072], [.046, .084], [.036, .092], [.016, .1], [.016, .13], [.022, .132], [.02, .15], [0, .152]], { n: 11, m: i % 2 ? 'main' : 'panel', hi: [4] }); k.at(0, .0, -.035, () => brick(k, .03, .05, .05, { m: 'frame' })) }) }
  })
}
/** What the sides carry on every car: the visors before and behind the peak, eyes, two knobs, the signal arm on its post, the tubes that guard it, the escape hatch below the fold, the lid beside the engine. early: visors of the first years. guard: the bent tubes at the peak. */
export function sides231(k, ids, { early = true, guard = true, visors = true, rearAt = -.2 } = {}) {
  const V = (w, h) => (early ? flap231(k, w, h) : visor(k, w, h, { frame: false }))
  k.mirror(s => {
    const i = s > 0 ? 0 : 1, F = left(ids.front[i]), Q = left(ids.rear[i]), L = left(ids.low[i]), LR = left(ids.lowR[i])
    if (visors) { if (early || s > 0) put(k, onPlate(F, 1.782, 1.595), F.n, () => V(.27, .1), [0, 1, -.1]); put(k, onPlate(Q, 1.797, rearAt), Q.n, () => V(.27, .1), [0, 1, 0]) }
    put(k, onPlate(F, 1.81, 1.26), F.n, () => eye(k)); put(k, onPlate(Q, 1.5, -1.38), Q.n, () => eye(k))
    for (const [P, y, z] of [[F, 1.655, 1.08], [Q, 1.67, .42]]) put(k, onPlate(P, y, z), P.n, () => k.lathe([[.016, 0], [.018, .03], [.034, .04], [.038, .06], [.03, .08], [0, .088]], { n: 10, hi: [4] }))
    // the signal arm, and the bent tubes around it
    put(k, onPlate(F, 1.73, .93), F.n, () => k.at(0, .02, 0, () => brick(k, .06, .05, .1))); k.at(.985, 1.795, .93, () => { box(k, .045, .26, .05, { b: .006 }); k.at(.018, .0, .0, () => brick(k, .016, .2, .03, { m: 'trim' })) })
    if (guard) { const a = [.90, 1.55, .29], b = [1.02, 1.67, .31], c = [1.02, 1.945, .79], d = [1.01, 2.0, .9], e = [1.01, 1.98, .99], f = [1.0, 1.72, 1.215], g = [.87, 1.5, 1.215]; pipe(k, [a, b, c, d, e, f, g], .014, 'main', 7); pipe(k, [b, [1.0, 1.84, .78], [1.0, 1.85, .86], f], .01, 'main', 6); pipe(k, [[1.02, 1.945, .79], [1.0, 1.84, .78]], .01, 'main', 5) }
    // the escape hatch: its outline on the lower side, over the gap of the mudguards
    const E = [[-.345, 1.14], [-.425, 1.33], [-.40, 1.40], [-.3, 1.425], [.0, 1.455], [.30, 1.43], [.40, 1.405], [.43, 1.33], [.33, 1.13], [.25, 1.06], [-.27, 1.06]].map(([z, y]) => onPlate(LR, y, z + .0)); k.one(() => E.forEach((a, j) => seam(k, a, E[(j + 1) % E.length], LR.n, .013))); put(k, onPlate(LR, 1.37, .18), LR.n, () => { brick(k, .07, .02, .05); pipe(k, [[-.05, .02, 0], [.07, .03, 0]], .01, 'metal', 5) })
    // the lid beside the engine: two hinges on its upper edge
    put(k, onPlate(Q, 1.405, -1.98), Q.n, () => { hatch(k, .66, .19, { r: .05 }); for (const x of [-.2, .2]) k.at(x, .02, .105, () => { brick(k, .035, .024, .05); k.at(0, .012, .0, () => brick(k, .07, .014, .018)) }); k.at(0, .02, -.05, () => brick(k, .05, .016, .016, { m: 'metal' })) }, [0, 1, -.17])
  })
}
/** What lies on the mudguards: at the left a box with a wire frame, two flat boxes, the jack and the shovel; at the right a flat box at each end, a jack and a crowbar. */
export function kit231(k, { frame = true } = {}) {
  const on = (x, z, fn, turn = 0) => k.at(x, guardTop(x) + .004, z, fn, [0, turn, .1])
  k.mirror(s => {
    if (s > 0) {
      on(.9, 1.98, () => { chest(k, .17, .1, .32); if (frame) { k.at(.06, .1, 0, () => { const P = [[0, 0, -.165], [0, .36, -.165], [0, .36, .165], [0, 0, .165]]; for (let i = 0; i < 4; i++) beam(k, P[i], P[(i + 1) % 4], .012, .012, { up: [1, 0, 0], b: 0 }); beam(k, P[0], P[2], .008, .008, { up: [1, 0, 0], b: 0 }); beam(k, P[1], P[3], .008, .008, { up: [1, 0, 0], b: 0 }) }) } })
      on(.9, 1.05, () => chest(k, .19, .085, .36)); on(.9, .67, () => chest(k, .19, .085, .33, 'main'))
      on(.9, -.56, () => chest(k, .17, .095, .2)); on(.9, -.86, () => { k.at(0, .075, 0, () => k.lathe([[0, -.18], [.042, -.18], [.05, -.16], [.05, .06], [.036, .07], [.034, .16], [.055, .165], [.055, .185], [0, .185]], { axis: 'z', n: 12, m: 'frame', hi: [3] })); for (const z of [-.1, .06]) k.at(0, .05, z, () => brick(k, .13, .1, .03)) })
      kit(k, [.93, guardTop(.93) + .012, -1.58], [.1, 1, 0], () => tool(k, 'shovel', .95), [0, 0, 1])
    } else {
      on(.9, 1.72, () => chest(k, .19, .085, .34)); on(.9, .95, () => chest(k, .19, .085, .36)); on(.9, -.62, () => chest(k, .19, .1, .34))
      on(.84, -1.15, () => { k.at(0, .06, 0, () => k.lathe([[0, -.2], [.042, -.2], [.05, -.18], [.05, .06], [.036, .07], [.034, .18], [.055, .185], [.055, .2], [0, .2]], { axis: 'z', n: 12, m: 'frame', hi: [3] })); for (const z of [-.12, .05]) k.at(0, .04, z, () => brick(k, .13, .08, .03)) })
      on(.98, -1.5, () => { pipe(k, [[0, .03, -.62], [0, .03, .6], [0, .05, .68]], .014, 'metal', 6); for (const z of [-.4, .3]) k.at(0, .02, z, () => brick(k, .06, .05, .03)) })
    }
  })
}
/** The plate of the tail with its thirteen slats, on a wall (see put): a pressed frame, the lock in the middle of its upper edge, two hinges with three pointed bolts each below. */
const louvre231 = k => {
  const q = [[-.385, -.2], [.385, -.2], [.415, .2], [-.415, .2]]; k.loft([{ y: 0, p: q }, { y: .008, p: q }], { m: 'ink' }); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; beam(k, [a[0], .012, a[1]], [b[0], .012, b[1]], .036, .026, { b: .005 }) }
  k.one(() => { for (let i = 0; i < 13; i++) { const z = lerp(-.179, .179, (i + .5) / 13); k.at(0, .014, z, () => brick(k, .75 + z * .075, .009, .0195), [.42, 0, 0]) } })
  k.at(0, .018, .178, () => { k.loft([{ y: 0, p: [[-.075, .03], [.075, .03], [.02, -.026], [-.02, -.026]].reverse() }, { y: .012, p: [[-.07, .027], [.07, .027], [.018, -.023], [-.018, -.023]].reverse() }], {}); k.at(0, .018, .004, () => brick(k, .03, .014, .034, { m: 'metal' })) })
  for (const x of [-.232, .232]) { const p = [[-.056, -.05], [.056, -.05], [.045, .015], [.0, .035], [-.045, .015]]; k.at(x, 0, -.222, () => { k.loft([{ y: 0, p }, { y: .012, p }], {}); k.one(() => { for (const [a, z] of [[-.026, -.005], [.026, -.005], [0, .018]]) k.at(a, .012, z, () => k.lathe([[.012, 0], [.011, .006], [0, .016]], { n: 7 })) }); k.at(0, .014, -.052, () => k.lathe([[0, -.06], [.014, -.06], [.014, .06], [0, .06]], { axis: 'x', n: 8 })) }) }
}
/** The engine deck and the tail: two lids with a frame behind the rear driver, the large lid with four hinges, the silencers under wire mesh on the slanted ends of the mudguards, a headlamp for the rear driver and a number plate on each side, the convoy lights over the left plate, a second night lamp at the right, hooks. louvres: the tail plate of the cars up to 1941, else a plain one. spare: a wheel leans on the tail. */
export function rear231(k, ids, { no = ['WH', '123437'], louvres = true, spare = false, back = true } = {}) {
  const D = ids.deck, T = ids.tail, U = ids.under, top = (x, z, fn) => put(k, onDeck(D, x, z), D.n, fn, [0, 0, 1])
  if (back && ids.back) for (const s of [1, -1]) put(k, across(ids.back, s * .26, 1.815), ids.back.n, () => flap231(k, .27, .1))
  for (const s of [1, -1]) top(s * .24, -.93, () => { k.plate(rect(.44, .34, .01), .02, { b: .005 }); k.at(0, .02, 0, () => slats(k, .4, .3, 6)) })
  top(0, -1.18, () => brick(k, .98, .03, .03)); top(0, -1.82, () => { hatch(k, .8, .94, { r: .13 }); k.at(0, .013, .0, () => seam(k, [-.395, 0, .0], [.395, 0, 0], [0, 1, 0], .012)); for (const x of [.37, -.37]) for (const z of [.36, -.36]) k.at(x, .024, z, () => { brick(k, .05, .03, .1); k.at(0, .018, 0, () => brick(k, .09, .016, .03)) }) })
  if (louvres) put(k, across(T, 0, 1.245), T.n, () => louvre231(k)); else k.mirror(() => put(k, across(T, .3, 1.24), T.n, () => latch(k, .19)))
  for (const s of [1, -1]) { put(k, across(U, s * .19, .9), U.n, () => k.one(() => { for (const x of [-.09, 0, .09]) for (const z of [-.055, .03]) k.at(x, .002, z, () => brick(k, .05, .005, .06, { m: 'ink' })) })); put(k, across(U, s * .3, .985), U.n, () => { brick(k, .07, .05, .06); pipe(k, [[0, .02, 0], [0, .09, -.02], [0, .12, .03], [0, .1, .085]], .018, 'main', 6) }) }
  k.mirror(s => {
    const C = left(ids.cheekR[s > 0 ? 0 : 1])
    // number and lamp beside the tail
    k.at(.745, 1.155, -2.765, () => put(k, [0, 0, 0], [.25, .1, -1], () => { plate231(k, no, .29, .19); k.at(0, -.03, 0, () => { brick(k, .2, .05, .03, { m: 'frame' }); k.at(-.1, -.05, .02, () => brick(k, .03, .12, .04)) }); if (s > 0) k.at(-.02, -.004, .135, () => { box(k, .15, .06, .07, { b: .006 }); k.at(0, .024, .036, () => brick(k, .165, .03, .008)); for (const x of [-.036, .036]) k.at(x, .031, -.004, () => { brick(k, .054, .003, .03, { m: 'ink' }); k.at(0, .002, 0, () => brick(k, .04, .003, .02, { m: 'trim' })) }) }) }, [0, 1, 0]))
    k.at(.655, .945, -2.73, () => headlamp(k, .08, { rim: 'main' }), [0, PI, 0]); pipe(k, [[.43, .93, -2.74], [.52, .855, -2.735], [.635, .83, -2.72], [.655, .875, -2.72]], .016, 'main', 6)
    if (s < 0) { for (const x of [.77, .89]) beam(k, [x, 1.15, -2.47], [lerp(x, .83, .6), 1.25, -2.50], .02, .03, { b: 0 }); k.at(.83, 1.25, -2.5, () => { brick(k, .1, .014, .09); nightLamp(k) }, [0, PI, 0]) }
    put(k, mix(C.c, [.5, 1.3, -2.66], .25), C.n, () => { brick(k, .1, .04, .05) })
    // the silencer: a flat drum on the slanted end, under mesh in a frame
    const q = (x, y, d = 0) => { const p = endR(x, y); return [p[0], p[1] + d * .4, p[2] - d] }, P = [q(1.06, 1.15, .1), q(.66, 1.17, .1), q(.55, .8, .1), q(1.0, .74, .1)]
    wireMesh(k, P, { step: .036, w: .007, rim: .018 }); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], n = [0, .3, .92]; if (i !== 2) panel(k, [a, b, add(b, n, .09), add(a, n, .09)], { out: i === 0 ? [0, 1, 0] : i === 1 ? [-1, 0, 0] : [1, 0, 0], th: .008 }) }
    const m = q(.82, .97, -.01); k.at(...m, () => k.lathe([[0, -.17], [.1, -.17], [.125, -.15], [.125, -.02], [.118, -.015], [.118, .015], [.125, .02], [.125, .15], [.1, .17], [0, .17]], { axis: 'x', n: 16, m: 'trim' })); k.at(.79, .70, -2.69, () => pipe(k, [[0, .06, .02], [0, 0, 0], [0, -.03, -.06]], .022, 'trim', 7))
    k.at(1.05, 1.12, -2.3, () => widthRod(k, .6)); k.at(.86, .625, -2.60, () => brick(k, .3, .13, .01))
  })
  if (spare) put(k, across(T, 0, 1.24, .13), T.n, () => k.at(0, 0, 0, () => wheel231(k, .435, .2), [0, 0, PI / 2]))
}

// ================================================================ Sd.Kfz. 231
/** The corners of the left half of the turret, from its foot (y = 0 on the roof of the hull) and z = 0 where it turns. */
const T231 = (() => { const p = (x, y, z) => [x, y - 1.915, z - .72]; return { Lf: p(.50, 1.93, 1.467), Lm: p(.797, 1.93, .742), Lr: p(.53, 1.93, -.07), Tf: p(.385, 2.28, 1.36), Tm: p(.622, 2.384, .72), Tr: p(.385, 2.386, .215) } })()
/** The six-sided turret of the Sd.Kfz. 231: two plates on each side that meet in an edge, a front with a bolted panel for the two guns, a back with two doors. Returns the height and the place of the gun. */
export function turret231(k) {
  const t = T231, flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o), side = [], inner = 'frame'
  k.mirror(() => side.push([panel(k, [t.Lf, t.Lm, t.Tm, t.Tf], { inner, hi: [1, 2] }), panel(k, [t.Lm, t.Lr, t.Tr, t.Tm], { inner, hi: [2] })]))
  const F = flat(t.Tf, t.Lf, { out: [0, .3, 1], hi: [3] }), B = flat(t.Tr, t.Lr, { out: [0, .3, -1], hi: [3] }), A = flat(t.Tm, t.Tf, { out: [0, 1, 0] }), C = flat(t.Tm, t.Tr, { out: [0, 1, 0] })
  k.mirror(s => { const [a, b] = side[s > 0 ? 0 : 1].map(left)
    beam(k, [.505, .006, .75], [.80, .006, .02], .03, .03, { b: 0 }); beam(k, [.80, .006, .02], [.535, .006, -.79], .03, .03, { b: 0 })
    put(k, onPlate(a, .262, .235), a.n, () => { k.at(0, .006, .01, () => brick(k, .29, .012, .2)); k.at(0, .012, -.035, () => k.loft([{ y: 0, p: rect(.25, .085, .008) }, { y: .026, p: rect(.235, .07, .008), hi: true }], {})); k.at(0, .039, -.035, () => brick(k, .12, .004, .01, { m: 'ink' })); for (const x of [-.07, .07]) k.at(x, .01, .065, () => k.lathe([[.034, 0], [.034, .016], [.022, .03], [0, .03]], { n: 11, hi: [1] })) }, [0, 1, 0])
    put(k, onPlate(b, .255, -.245), b.n, () => { k.at(0, .006, 0, () => brick(k, .2, .012, .1)); k.at(0, .012, 0, () => k.loft([{ y: 0, p: rect(.16, .065, .008) }, { y: .02, p: rect(.145, .05, .006), hi: true }], {})); k.at(0, .033, 0, () => brick(k, .1, .004, .01, { m: 'ink' })) }, [0, 1, 0]); put(k, onPlate(b, .42, -.08), b.n, () => eye(k)); put(k, onPlate(a, .368, .39), a.n, () => eye(k))
    // one half of the door in the back, with its visor and hinges
    put(k, across(B, .17, .245), B.n, () => { hatch(k, .33, .38, { r: .03 }); k.at(.0, .012, .03, () => visor(k, .17, .06, { frame: false })); for (const z of [-.13, .12]) k.at(.155, .02, z, () => brick(k, .05, .026, .045)) })
  })
  seam(k, across(B, 0, .44), across(B, 0, .05), B.n, .012)
  // the roof: one lid left of the middle, its outer front corner cut off, on two hinges at the rear edge
  put(k, onDeck(C, .135, -.25), C.n, () => {
    const L = [[.08, .18], [.235, .035], [.235, -.15], [.205, -.18], [-.205, -.18], [-.235, -.15], [-.235, .15], [-.205, .18]], big = L.map(([x, z]) => [x * 1.04, z * 1.05]); k.loft([{ y: 0, p: big }, { y: .003, p: big }], { m: 'ink' }); k.loft([{ y: .002, p: L }, { y: .014, p: L.map(([x, z]) => [x * .98, z * .98]), hi: true }], {})
    for (const x of [-.13, .13]) { k.at(x, .016, -.14, () => brick(k, .05, .012, .09)); k.at(x, .02, -.192, () => k.lathe([[0, -.045], [.016, -.045], [.016, .045], [0, .045]], { axis: 'x', n: 8 })) }
    k.at(-.05, .02, .12, () => brick(k, .1, .014, .03, { m: 'metal' }))
  }, [0, 0, 1])
  // the panel of the guns: its foot stands out from the front, its head lies under the edge above
  const y0 = .125, y1 = .335, zf = y => across(F, 0, y, 0)[2], a = .405, b = .375, P0 = zf(y0) + .05, P1 = zf(y1) + .006, p = (x, y, z) => [x, y, z], Q = [p(-a, y0, P0), p(a, y0, P0), p(b, y1, P1), p(-b, y1, P1)], N = panel(k, Q, { out: [0, .2, 1], th: .01, hi: [0] })
  panel(k, [Q[0], Q[1], p(a, y0 + .005, zf(y0)), p(-a, y0 + .005, zf(y0))], { out: [0, -1, 0], th: .006, m: 'frame' }); k.mirror(() => panel(k, [Q[1], Q[2], p(b, y1, zf(y1)), p(a, y0, zf(y0))], { out: [1, 0, 0], th: .006 }))
  const dot3 = (P, x, y) => put(k, across(P, x, y, 0), P.n, () => k.lathe([[.0125, 0], [.0125, .004], [0, .012]], { n: 6 }))
  k.one(() => { for (let i = 0; i < 7; i++) dot3(F, -.33 + i * .11, .352); for (const s of [1, -1]) for (const y of [.18, .285]) dot3(F, s * .43, y); for (const x of [-.13, .0, .065]) dot3(N, x, .30); for (const x of [-.15, -.085, -.015, .05]) dot3(N, x, .165) })
  put(k, across(N, .29, .245), N.n, () => { k.loft([{ y: 0, p: rect(.21, .12, .02) }, { y: .006, p: rect(.2, .11, .02) }], {}); k.at(.095, .008, .05, () => brick(k, .05, .018, .02)) }); put(k, across(N, -.27, .26), N.n, () => k.lathe([[.012, .002], [0, .002]], { n: 8, m: 'ink' }))
  return { F, side: side.map(x => x[1]), N }
}
/** The 2 cm KwK 30 along +Z, held at 0: a round collar in the panel, a smooth barrel, a long flash hider with holes. z: where the collar begins, tip: the muzzle. */
export function kwk30(k, { z = .68, tip = 1.58 } = {}) {
  k.lathe([[.03, z - .06], [.066, z - .05], [.066, z + .045], [.058, z + .055], [.056, z + .1], [.045, z + .108], [.034, z + .108]], { axis: 'z', n: 16, hi: [2, 4] }); box(k, .1, .13, .5, { m: 'frame', b: 0 })
  k.moving('recoil', [0, 0, .25], () => {
    k.lathe([[.033, z], [.031, z + .3], [.027, tip - .2], [.034, tip - .195], [.034, tip - .155], [.028, tip - .15], [.03, tip - .01], [.03, tip], [.017, tip], [.016, tip - .06]], { axis: 'z', n: 14, m: 'frame', hi: [3, 6] }); k.lathe([[.018, tip - .05], [0, tip - .05]], { axis: 'z', n: 8, m: 'ink' })
    k.one(() => { for (let j = 0; j < 3; j++) ring(6, q => k.at(Math.sin(q) * .0295, Math.cos(q) * .0295, tip - .125 + j * .042, () => brick(k, .014, .006, .018, { m: 'ink' }), [0, 0, -q]), j * .5) })
  })
  return [0, 0, tip]
}
/** The plain cross on both sides, r high, at the height y and the length z behind the peak. */
const crosses = (k, ids, army, r, y, z) => k.mirror(s => { const P = left(ids.rear[s > 0 ? 0 : 1]); kit(k, onPlate(P, y, z), P.n, () => painted(k, P.id, () => k.at(0, 0, 0, () => mark(k, army, r * M), [0, 0, 0], [1, .45, 1])), [0, 1, -.1]) })
const camoOf = (army, seed) => (army === 'dak' ? [patches({ size: 1.4, cover: .2, seed, long: 1.5 })] : [patches({ size: 1.45, cover: .38, seed, long: 1.2 }), patches({ size: 1.2, cover: .28, seed: seed + 9, long: 1.1, m: 'trim' })])

// Sd.Kfz. 231 (8-Rad), built up to 1941 with the louvred tail, North Africa 1941-42: as the car on a recovery lorry with its cross behind the peak. In dark yellow the same car in Italy, 1943.
models['de-sdkfz-231-8rad'] = {
  family: 'de-sdkfz-231', real: true, paint: YELLOW, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', camo = camoOf(army, 6); gear231(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => { const ids = hull231(k); guards231(k); front231(k, ids); sides231(k, ids); kit231(k); rear231(k, ids); crosses(k, ids, army, .115, 1.585, -.72) })))
    const tur = rig.node(null, [0, 1.915 * M, .72 * M]), off = [0, 1.915 * M, .72 * M]
    rig.add('turret', tur, k => coat(k, { camo, off }, () => real(k, () => { turret231(k); kit(k, [.66, .33, -.12], [0, 1, 0], () => aerial(k, 1.6 * M, { r: .018 })); beam(k, [.5, .33, -.12], [.7, .33, -.12], .08, .03, { b: 0 }) })))
    const y = .235; let m; const g = rig.add('main', tur, k => real(k, () => k.at(-.05, y, 0, () => { m = kwk30(k) }))); rig.add('secondary', tur, k => real(k, () => k.at(.3, y - .045, .28, () => mg34(k, { drum: false, bipod: false }))))
    rig.main = { ...g, mouth: [[-.05 * M, y * M, m[2] * M]] }
    return { tur }
  },
}

// ================================================================ Sd.Kfz. 263
/** The corners of the fixed box of the Sd.Kfz. 263: its sides run on flat from the fold up to the roof. */
export const BOX263 = { front: [.20, 2.283, 1.683], middle: [.526, 2.274, .742], rear: [.347, 2.278, -.144] }
/** A round port in a wall (see put), closed by its flat plug, with a bent strip over it that keeps the rain off. */
const port = k => { k.lathe([[.088, 0], [.088, .005], [0, .006]], { n: 18, m: 'ink' }); k.lathe([[.08, .004], [.078, .012], [0, .013]], { n: 18 }); pipe(k, Array.from({ length: 8 }, (_, i) => { const a = -1.45 + i / 7 * 2.9; return [Math.sin(a) * .125, .012, Math.cos(a) * .105] }), .01, 'main', 5) }
/** The tall box that stands in place of a turret: the front wall with the ball of the machine gun, the roof with two lids, the back wall with its wide hatch and two visors, ports with a brow in the sides. ids: what hull231() gave. */
export function box263(k, ids, { h = H231, b = BOX263 } = {}) {
  const flat = (p, q, o) => panel(k, [p, q, R(q), R(p)], { inner: 'frame', ...o }), F = flat(b.front, h.roofF, { out: [0, .3, 1], hi: [3] }), B = flat(b.rear, h.slope, { out: [0, .3, -1], hi: [3] }), A = flat(b.front, b.middle, { out: [0, 1, 0] }); flat(b.middle, b.rear, { out: [0, 1, 0] })
  put(k, across(F, -.14, 1.985, 0), F.n, () => { k.lathe([[.085, 0], [.085, .012], [.07, .02], [.066, .034], [.04, .05], [.02, .05]], { n: 16, hi: [1] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .076, .014, Math.cos(a) * .076, () => k.lathe([[.008, 0], [0, .008]], { n: 5 })))); k.at(.075, .004, .1, () => k.lathe([[.014, 0], [0, .002]], { n: 7, m: 'ink' })) })
  put(k, across(F, .02, 2.16, 0), F.n, () => { for (const x of [-.07, .07]) k.at(x, .012, 0, () => brick(k, .03, .024, .05)) })
  k.mirror(s => {
    const i = s > 0 ? 0 : 1, P = left(ids.front[i]), Q = left(ids.rear[i]); put(k, onPlate(P, 2.045, 1.25), P.n, () => port(k)); put(k, onPlate(Q, 2.035, .43), Q.n, () => port(k))
    seam(k, onPlate(P, 1.915, 1.765), onPlate(P, 1.915, .742), P.n, .009); seam(k, onPlate(Q, 1.915, .742), onPlate(Q, 1.915, -.37), Q.n, .009)
    put(k, across(B, s * .33, 1.825), B.n, () => flap231(k, .25, .085))
    // a wire rack for packs on the side behind the box
    const r = (y, z, d = 0) => onPlate(Q, y, z, d), T = [r(1.68, -.72, .11), r(1.50, -1.30, .11)], U = [r(1.56, -.72, .11), r(1.43, -1.24, .11)]; pipe(k, [r(1.69, -.68), T[0], T[1], r(1.49, -1.35)], .009, 'main', 5); pipe(k, [r(1.56, -.68), U[0], U[1], r(1.42, -1.28)], .009, 'main', 5); for (const t of [0, .33, .67, 1]) pipe(k, [mix(T[0], T[1], t), mix(U[0], U[1], t)], .008, 'main', 5)
  })
  // the wide hatch of the back wall in two leaves, and the lids of the roof
  put(k, across(B, 0, 2.065), B.n, () => { const O = (q, y) => ({ y, p: [[-.36 * q, -.15 * q], [.36 * q, -.15 * q], [.39 * q, -.12 * q], [.285 * q, .13 * q], [.26 * q, .15 * q], [-.26 * q, .15 * q], [-.285 * q, .13 * q], [-.39 * q, -.12 * q]] }); k.loft([O(1.03, 0), O(1.03, .003)], { m: 'ink' }); k.loft([O(1, .002), O(.985, .016)], {}); seam(k, [0, .012, -.145], [0, .012, .145], [0, 1, 0], .012); for (const x of [-.25, .25]) k.at(x, .024, -.14, () => brick(k, .09, .028, .04)); for (const x of [-.06, .06]) k.at(x, .024, .03, () => brick(k, .03, .02, .07, { m: 'metal' })) })
  k.at(0, 2.278, .78, () => { hatch(k, .62, .5, { r: .07, h: .018 }); seam(k, [0, .014, -.245], [0, .014, .245], [0, 1, 0], .012); for (const s of [1, -1]) for (const z of [-.15, .15]) k.at(s * .3, .03, z, () => brick(k, .05, .03, .07)) })
  return { F, B, A }
}
/** The lengthwise line of the frame aerial [z, y] from front to back. */
const LOOP = [[2.0, 2.64], [1.8, 2.75], [1.4, 2.86], [.9, 2.905], [.3, 2.875], [-.35, 2.815], [-1.0, 2.735], [-1.74, 2.61], [-2.2, 2.51], [-2.42, 2.43]]
/** The frame aerial of the Sd.Kfz. 263: three long tubes over the whole car joined by five cross tubes, on two posts at the roof and two on the engine deck; the crank mast beside it stands at the right behind the box. */
export function frame263(k, { mast = true } = {}) {
  const w = .635, at = z => { const i = Math.max(0, LOOP.findIndex((p, j) => j + 1 < LOOP.length && z <= p[0] && z >= LOOP[j + 1][0])), [a, b] = [LOOP[i], LOOP[i + 1]]; return lerp(a[1], b[1], (a[0] - z) / (a[0] - b[0])) }, tube = P => k.tube(P, .0185, { m: 'main', n: 7, step: 3 })
  const edge = s => LOOP.map(([z, y]) => [s * w, y, z]).slice(1, -1), [f, r] = [LOOP[0], LOOP[LOOP.length - 1]], front = s => [[s * w, f[1] + .05, f[0] - .1], [s * (w - .05), f[1] + .012, f[0] - .022], [s * (w - .14), f[1], f[0]]], back = s => [[s * w, r[1] + .05, r[0] + .1], [s * (w - .05), r[1] + .012, r[0] + .022], [s * (w - .14), r[1], r[0]]]
  tube([...front(1).slice().reverse(), ...edge(1), ...back(1)]); tube([...front(-1).slice().reverse(), ...edge(-1), ...back(-1)]); for (const q of [f, r]) tube([[w - .14, q[1], q[0]], [0, q[1], q[0]], [.14 - w, q[1], q[0]]]); tube(LOOP.map(([z, y]) => [0, y, z]))
  for (const z of [1.05, -.35, -1.96]) tube([[w, at(z) - .012, z], [0, at(z) - .012, z], [-w, at(z) - .012, z]])
  k.mirror(() => {
    // a post: a tube with a thick rubber sleeve at both ends
    const post = (a, b) => { const d = unit(sub(b, a)), l = Math.hypot(...sub(b, a)); put(k, a, d, () => k.lathe([[.045, 0], [.045, .02], [.032, .03], [.034, .15], [.024, .17], [.022, l - .2], [.036, l - .19], [.038, l - .05], [.028, l - .03], [0, l - .03]], { n: 11, hi: [4] })) }
    post([.455, 2.235, 1.12], [.46, at(1.05) - .01, 1.05]); k.at(.43, 2.23, 1.12, () => box(k, .12, .05, .1, { b: .008 })); pipe(k, [[.43, 2.22, 1.16], [.475, 2.16, 1.12], [.43, 2.22, 1.06]], .011, 'main', 5); post([.515, 1.547, -1.97], [.43, at(-1.96) - .01, -1.96])
  })
  if (mast) k.at(-.42, 1.715, -.66, () => { k.lathe([[.12, 0], [.12, .015], [.07, .03], [.062, .16], [.055, .17], [.05, .62], [.062, .63], [.062, .68], [.042, .69], [.038, .98], [0, .98]], { n: 14, hi: [1, 6] }); k.at(.0, .3, 0, () => { brick(k, .15, .05, .05); k.at(-.09, 0, 0, () => k.lathe([[0, -.02], [.05, -.02], [.05, .02], [0, .02]], { axis: 'x', n: 12, m: 'frame' })) }) })
}

// Sd.Kfz. 263 (8-Rad) of the Afrika Korps, Libya 1941-42: a tall fixed box with one machine gun in place of the turret, over the whole car the frame aerial on four posts. In grey as the cars of the first years.
models['de-sdkfz-263-8rad'] = {
  family: 'de-sdkfz-231', real: true, paint: { ...YELLOW, main: '#69727a', panel: '#59626a', trim: '#8a6a48', frame: '#3c3d3e', metal: '#8b8d8c' }, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', camo = army === 'dak' ? [patches({ size: 1.1, cover: .2, seed: 27, long: 1.4 })] : [], no = ['WH', army === 'dak' ? '1022910' : '852148']; gear231(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const b = BOX263, ids = hull231(k, { roof: false, up: [b.front, b.middle, b.rear] }); guards231(k); front231(k, ids, { bars: true, strip: true, no }); sides231(k, ids, { rearAt: -.1 }); kit231(k); rear231(k, ids, { no, back: false }); box263(k, ids); frame263(k); crosses(k, ids, army, .115, 1.575, -.58)
      // a rolled tarpaulin in two straps on the end of the left mudguard
      const p = endF(.98, .95); put(k, add(p, [0, .05, .09]), unit([.25, .9, -.42]), () => { k.lathe([[0, -.2], [.085, -.2], [.1, -.18], [.1, .18], [.085, .2], [0, .2]], { n: 12, m: 'trim', soft: true }); k.one(() => { for (const y of [-.1, .1]) k.lathe([[.104, y - .014], [.104, y + .014]], { n: 12, m: 'frame' }) }) })
    })))
    const at = [-.14 * M, 1.985 * M, 1.74 * M], g = rig.node(null, at); let m; const o = rig.add('main', g, k => real(k, () => k.at(0, 0, -.2, () => { m = mg34(k, { drum: false, bipod: false }) })))
    rig.main = { ...o, mouth: [[0, 0, (m[2] - .2) * M]] }
    return { gun: g }
  },
}

// ================================================================ Sd.Kfz. 233
/** What stands on the open hull of the Sd.Kfz. 233: the driver's cover at the left, a low shield in front with an opening for the gun and its plates at the sides, a rim around the fighting room, the rear driver's roof. The right side plate must be cut (see cut in the model). */
export function shield233(k, { h = H231 } = {}) {
  const o = { inner: 'frame', th: .016 }, D = h.drive, F = h.roofF, zd = y => lerp(D[2], F[2], (y - D[1]) / (F[1] - D[1]))
  // the driver's cover: the left part of the old driver plate with the visor, a roof, a wall beside the gun
  const P = panel(k, [[0, D[1], D[2]], D, F, [0, F[1], F[2]]], { ...o, out: [0, .3, 1], hi: [2] }); panel(k, [[0, F[1], F[2]], F, [.60, 1.915, 1.41], [0, 1.915, 1.41]], { ...o, out: [0, 1, 0] }); panel(k, [[0, D[1], D[2]], [0, F[1], F[2]], [0, 1.915, 1.41], [0, 1.70, 1.41]], { ...o, out: [-1, 0, 0] })
  put(k, across(P, .24, 1.80), P.n, () => { k.at(0, .004, 0, () => brick(k, .285, .008, .145, { m: 'ink' })); for (const [a, b, w, l] of [[0, -.08, .33, .018], [.15, 0, .018, .16], [-.15, 0, .018, .16]]) k.at(a, .01, b, () => brick(k, w, .02, l)) })
  k.at(.24, 1.905, 1.86, () => { box(k, .33, .022, .17, { b: .006 }); k.at(0, .0, -.075, () => k.lathe([[.014, -.15], [.014, .15]], { axis: 'x', n: 7 })) }, [.1, 0, 0])
  // the shield
  const z = y => lerp(1.41, 1.26, (y - 1.9) / .225), x = y => lerp(.61, .57, (y - 1.9) / .225), q = (a, y) => [a, y, z(y)]
  const S = panel(k, [q(.61, 1.9), q(.58, 2.08), q(.53, 2.125), q(-.53, 2.125), q(-.58, 2.08), q(-.61, 1.9), q(-.45, 1.9), q(-.45, 2.045), q(.09, 2.045), q(.09, 1.9)], { ...o, out: [0, .6, 1], hi: [2] })
  k.mirror(s => { panel(k, [q(.61, 1.9), q(.58, 2.08), [.595, 2.115, 1.2], [.615, 2.115, 1.11], [.66, 1.905, 1.17]], { ...o, out: [1, .2, 0], hi: [1] }) })
  k.one(() => { for (const a of [.14, .32, .5]) put(k, q(a, 1.94), S.n, () => k.lathe([[.012, 0], [0, .01]], { n: 6 })) })
  // the rim of the open room and the roof over the rear driver
  k.mirror(() => { panel(k, [h.roofM, [.56, 1.9, -.14], [.49, 1.9, -.14], [.70, 1.905, .742]], { ...o, out: [0, 1, 0] }); panel(k, [[.778, 1.915, .742], [.61, 1.9, 1.40], [.55, 1.9, 1.38], [.70, 1.905, .742]], { ...o, out: [0, 1, 0] }) })
  panel(k, [[.605, 1.902, -.14], h.roofR, R(h.roofR), [-.605, 1.902, -.14]], { ...o, out: [0, 1, 0], hi: [3] }); k.at(0, 1.903, -.27, () => { hatch(k, .8, .2, { r: .04 }); seam(k, [0, .012, -.09], [0, .012, .09], [0, 1, 0], .012) })
  return { P, S }
}
/** The fighting room under the open roof: floor, seats, rounds in racks, the wireless set. */
export const room233 = k => {
  k.at(0, .62, .35, () => brick(k, 1.0, .03, 2.1, { m: 'frame' })); for (const [a, z] of [[.25, .55], [-.22, -.35]]) k.at(a, .64, z, () => seat(k, { h: .6, back: .3, w: .36 }))
  k.mirror(s => { k.at(.5, 1.25, .1, () => box(k, .2, .5, .7, { m: 'panel', b: .01 })); k.one(() => { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) k.at(.42 + j * .1, 1.5, -.16 + i * .105, () => k.lathe([[.038, 0], [.038, .06], [.03, .1], [0, .145]], { n: 7, m: 'metal' })) }) })
}
/** The 7.5 cm gun KwK 37 (StuK 37) with its armoured box along +Z, held at its trunnions: the box leans back in front, a thick sleeve, a short tube; behind it the breech. Returns the muzzle. */
export function gun233(k) {
  const w = .23, c = -.02, L = [[.25, .2], [.394, .178], [.548, -.085], [.27, -.09]], p = ([z, y], s) => [c + s * w, y, z], o = { inner: 'frame', th: .014 }
  const face = panel(k, [p(L[1], 1), p(L[2], 1), p(L[2], -1), p(L[1], -1)], { ...o, out: [0, .4, 1], hi: [3] }); panel(k, [p(L[0], 1), p(L[1], 1), p(L[1], -1), p(L[0], -1)], { ...o, out: [0, 1, 0] }); panel(k, [p(L[2], 1), p(L[3], 1), p(L[3], -1), p(L[2], -1)], { ...o, out: [0, -1, 0] }); for (const s of [1, -1]) panel(k, L.map(q => p(q, s)), { ...o, out: [s, 0, 0] })
  k.one(() => { for (const x of [-.19, -.13, .13, .19]) for (const y of [.14, .09]) put(k, across(face, c + x, y, 0), face.n, () => k.lathe([[.01, 0], [0, .009]], { n: 6 })); for (const x of [-.19, .19]) put(k, across(face, c + x, -.05, 0), face.n, () => k.lathe([[.01, 0], [0, .009]], { n: 6 })) })
  k.lathe([[.06, .3], [.105, .44], [.105, .5], [.084, .51], [.083, .86], [.078, .875], [.06, .88]], { axis: 'z', n: 20, hi: [2, 4] })
  for (const s of [1, -1]) k.at(s * .2, -.03, 0, () => box(k, .03, .24, .55, { m: 'frame', b: .006 })); k.at(.2, -.02, -.18, () => put(k, [.03, 0, 0], [1, 0, 0], () => k.lathe([[.085, 0], [.1, .01], [.1, .025], [.08, .025]], { n: 16, m: 'metal' })))
  k.moving('recoil', [0, 0, .3], () => {
    k.lathe([[.06, -.3], [.06, 1.085], [.056, 1.11], [.0375, 1.11], [.0375, .98]], { axis: 'z', n: 20, hi: [1] }); k.lathe([[.038, 1.0], [0, 1.0]], { axis: 'z', n: 12, m: 'ink' }); k.at(0, 0, -.46, () => box(k, .22, .24, .36, { m: 'metal', b: .02 })); k.at(0, -.1, -.1, () => brick(k, .2, .08, .6, { m: 'frame' }))
  })
  return [0, 0, 1.11]
}

// Sd.Kfz. 233, the car WH-237778 in Tunisia, spring 1943: no turret, a low shield on the open hull, the short 7.5 cm gun in a slanted box at the right of the driver, smoke tubes on the front mudguards, the spare wheel on the tail.
models['de-sdkfz-233'] = {
  family: 'de-sdkfz-231', real: true, paint: YELLOW, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', camo = army === 'dak' ? [patches({ size: 1.5, cover: .2, seed: 41, long: 1.5 })] : camoOf(army, 41), no = ['WH', '237778']; gear231(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hull231(k, { roof: false, driver: false, cut: true }); room233(k); guards231(k); front231(k, ids, { no, bars: true, smoke: true, mesh: true }); sides231(k, ids, { early: false }); shield233(k); kit233(k); rear231(k, ids, { no, louvres: false, spare: true }); crosses(k, ids, army, .1, 1.58, -.75)
    })))
    const at = [-.14 * M, 1.88 * M, 1.2 * M], g = rig.node(null, at); let m; const o = rig.add('main', g, k => coat(k, { camo, off: at }, () => real(k, () => { m = gun233(k) })))
    rig.main = { ...o, mouth: [[0, 0, m[2] * M]] }
    rig.add('body', null, k => real(k, () => kit(k, [-.75, 1.195, -2.04], [0, 1, 0], () => aerial(k, 1.15 * M, { r: .018 }))))
    rig.add('secondary', null, k => real(k, () => { k.at(.25, 1.9, .6, () => { k.lathe([[.03, -.9], [.03, .2], [.02, .21], [.02, .3], [0, .3]], { n: 9, m: 'frame' }); k.at(0, .34, -.35, () => mg34(k, { drum: true, bipod: false })) }) }))
    return { gun: g }
  },
}
/** What lies on the mudguards of the late cars: at the left a box with the wire frame, flat boxes, jack and shovel; at the right a rolled tarpaulin, a strapped bundle, a drum and the long tool box with two catches. */
function kit233(k) {
  const on = (x, z, fn, turn = 0) => k.at(x, guardTop(Math.abs(x)) + .004, z, fn, [0, turn, x > 0 ? .1 : -.1]), roll2 = (r, l, m = 'trim') => { k.lathe([[0, -l], [r * .8, -l], [r, -l + .02], [r, l - .02], [r * .8, l], [0, l]], { axis: 'z', n: 12, m, soft: true }); k.one(() => { for (const z of [-l * .5, l * .5]) k.lathe([[r * 1.05, z - .014], [r * 1.05, z + .014]], { axis: 'z', n: 12, m: 'frame' }) }) }
  on(.9, 1.98, () => { chest(k, .17, .1, .32); k.at(.06, .1, 0, () => { const P = [[0, 0, -.165], [0, .36, -.165], [0, .36, .165], [0, 0, .165]]; for (let i = 0; i < 4; i++) beam(k, P[i], P[(i + 1) % 4], .012, .012, { up: [1, 0, 0], b: 0 }); beam(k, P[0], P[2], .008, .008, { up: [1, 0, 0], b: 0 }); beam(k, P[1], P[3], .008, .008, { up: [1, 0, 0], b: 0 }) }) })
  on(.9, 1.05, () => chest(k, .19, .085, .36)); on(.9, .67, () => chest(k, .19, .085, .33)); on(.9, -.56, () => chest(k, .17, .095, .2)); on(.9, -.92, () => k.at(0, .09, 0, () => roll2(.085, .22, 'panel'))); kit(k, [.93, guardTop(.93) + .012, -1.58], [.1, 1, 0], () => tool(k, 'shovel', .95), [0, 0, 1])
  on(-.9, 1.0, () => { chest(k, .2, .09, .62); k.at(.0, .17, 0, () => roll2(.075, .32)) }, 0); on(-.92, 1.75, () => chest(k, .19, .1, .3)); on(-.92, -.79, () => k.at(0, .065, 0, () => roll2(.062, .2, 'main'))); on(-.96, -1.95, () => { k.at(0, .1, 0, () => box(k, .2, .2, .7, { b: .008 })); k.at(0, .19, 0, () => box(k, .215, .03, .715, { b: .006 })); for (const z of [-.16, .2]) k.at(-.106, .16, z, () => brick(k, .014, .07, .03, { m: 'metal' })) })
}
