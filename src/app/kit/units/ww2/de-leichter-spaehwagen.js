// The light four-wheeled armoured cars of the German army: Sd.Kfz. 221 and 222. Both stand on the same car and have nearly the same hull; the turret tells them apart.
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { mark } from './marks.js'
import { cable, coat, patches, tool } from './armour.js'
import { M, axle, beam, bent, box, brick, headlamp, kit, mg34, painted, panel, pipe, plain, put, real, roll, seam, seat, steeringWheel, stencil, tire, towHook, widthRod } from './rolling.js'

export const models = {}
const PI = Math.PI
/** Dark yellow with green and red-brown patches (1943 on), the dark grey of the first years, and the sand of Africa. */
const YELLOW = { main: '#bfa366', frame: '#454037', trim: '#7b4a32', panel: '#66703f', metal: '#8d8779', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const GREY = { ...YELLOW, main: '#69727a', panel: '#59626a', trim: '#8a6a48', frame: '#3c3d3e', metal: '#8b8d8c' }
const SAND = { main: '#c9ae7c', panel: '#8f8c68', trim: '#8a6a48', frame: '#454037', metal: '#8d8779' }
const R = ([x, y, z]) => [-x, y, z], add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 24, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** The place on a flat plate (as panel() gives it) at the height y and the length z, d in front of it. */
export const onPlate = (p, y, z, d = 0) => [p.c[0] - (p.n[1] * (y - p.c[1]) + p.n[2] * (z - p.c[2])) / p.n[0] + p.n[0] * d, y + p.n[1] * d, z + p.n[2] * d]

// ================================================================ helpers that other open-topped cars can use
/** Wire mesh inside a flat, convex outline of corners [x, y, z]: thin bars both ways, seen from both sides, with a rim around it. step: from bar to bar, w: how wide a bar is, rim: how thick the frame is (0: none). */
export function wireMesh(k, P, { step = .07, w = .013, m = 'main', rim = .022, rimM = m } = {}) {
  const c = mean(P); let n = [0, 0, 0]; P.forEach((a, i) => { n = add(n, cross(sub(a, c), sub(P[(i + 1) % P.length], c))) }); n = unit(n)
  const U = unit(sub(P[1], P[0])), W = cross(n, U), F = P.map(p => [dot(sub(p, c), U), dot(sub(p, c), W)]), at = (a, b) => add(add(c, U, a), W, b)
  // the bars get no ink line, or the mesh would be a black sheet
  k.clear(() => {
    k.loft([{ y: 0, p: [[0, 0]] }], { m, top: false, low: false }); k.s = SLOTS.indexOf(m)
    for (const q of [0, 1]) {
      const lo = Math.min(...F.map(f => f[q])), hi = Math.max(...F.map(f => f[q])), N = Math.max(1, Math.round((hi - lo) / step))
      for (let i = 1; i < N; i++) {
        const t = lerp(lo, hi, i / N), X = []; F.forEach((f, j) => { const g = F[(j + 1) % F.length]; if ((f[q] - t) * (g[q] - t) < 0) X.push(lerp(f[1 - q], g[1 - q], (t - f[q]) / (g[q] - f[q]))) }); if (X.length < 2) continue
        const [a, b] = [Math.min(...X), Math.max(...X)], p = (s, e) => (q ? at(e, t + s * w / 2) : at(t + s * w / 2, e)), A = [p(-1, a), p(1, a), p(1, b), p(-1, b)]
        for (const s of [1, -1]) { const nn = n.map(x => x * s), T = dot(cross(sub(A[2], A[0]), sub(A[3], A[1])), nn) < 0 ? [...A].reverse() : A; k.quad(...T, nn) }
      }
    }
  }, { cells: 0, full: .92 })
  if (rim) P.forEach((a, i) => beam(k, a, P[(i + 1) % P.length], rim, rim, { m: rimM, up: n, b: 0 }))
}
/**
 * An open turret of flat plates that lean in. low, high: the left half of its outline from front to back, [[x, z]...], at the foot and at the rim; h: how high it is.
 * slots: openings in the front plate for guns, [[x, width, how deep (0..1)]...]. inner: the colour inside. Returns { front, rear, left: [...], right: [...] }: its plates, as panel() gives them.
 */
export function plateTurret(k, low, high, h, { slots = [], th = .016, inner = 'frame', m = 'main', floor = 0 } = {}) {
  const n = low.length, zc = (low[0][1] + low[n - 1][1]) / 2, P = (i, t) => [lerp(low[i][0], high[i][0], t), floor + h * t, lerp(low[i][1], high[i][1], t)], out = { left: [], right: [] }, f = { th, inner, m, from: [0, floor - .2, zc] }
  const F = (x, t) => [x, floor + h * t, lerp(low[0][1], high[0][1], t)], cut = [...slots].sort((a, b) => b[0] - a[0]).flatMap(([x, w, d]) => { const r = w * .3; return [F(x + w / 2, 1), F(x + w / 2, 1 - d + r / h), F(x + w / 2 - r, 1 - d), F(x - w / 2 + r, 1 - d), F(x - w / 2, 1 - d + r / h), F(x - w / 2, 1)] })
  out.front = panel(k, [R(P(0, 0)), P(0, 0), P(0, 1), ...cut, R(P(0, 1))], { ...f, hi: slots.length ? [2, 2 + cut.length] : [2] })
  k.mirror(s => { for (let i = 0; i + 1 < n; i++) (s > 0 ? out.left : out.right).push(panel(k, [P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1)], { ...f, hi: [2] })) })
  out.rear = panel(k, [P(n - 1, 0), R(P(n - 1, 0)), R(P(n - 1, 1)), P(n - 1, 1)], { ...f, hi: [2] })
  return out
}
/** A visor flap of pressed plate on a wall (see put): w wide, h high, with its slit. open: it stands up and the hole below it is seen. */
export function visor(k, w = .3, h = .14, { open = false, frame = true } = {}) {
  if (frame) box(k, w * 1.18, .018, h * 1.34, { b: .006 })
  const flap = () => { k.loft([{ y: 0, p: rect(w, h, .012) }, { y: .036, p: rect(w * .84, h * .56, .008), hi: true }], {}); k.at(0, .037, -h * .06, () => brick(k, w * .56, .008, .016, { m: 'ink' })) }
  if (!open) return k.at(0, .008, 0, flap)
  k.at(0, .011, 0, () => brick(k, w * .92, .008, h * .84, { m: 'ink' })); k.at(0, .024, h * .52, () => k.at(0, 0, -h / 2, flap), [1.25, 0, 0])
}
/** A plate of slats over an opening, with a frame, on a wall (see put): w wide below, top wide above, h high, n slats. */
export function slats(k, w, h, n = 9, { top = w, m = 'main' } = {}) {
  const at = t => lerp(w, top, t), q = [[-w / 2, -h / 2], [w / 2, -h / 2], [top / 2, h / 2], [-top / 2, h / 2]]
  k.loft([{ y: 0, p: q }, { y: .012, p: q }], { m: 'ink' }); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; beam(k, [a[0], .014, a[1]], [b[0], .014, b[1]], .035, .03, { m, b: .005 }) }
  k.one(() => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.at(0, .016, lerp(-h / 2, h / 2, t), () => brick(k, at(t) - .05, .012, h / n * .52, { m }), [.35, 0, 0]) } })
}
/** The 2 cm KwK 30/38 along +Z, held at 0: a receiver with its magazine at the left, a sleeve, a thin barrel and a flash hider like a funnel. Returns its muzzle. shield: the small plate before the gunner and the sight, tail: how long the part behind the receiver is. */
export function kwk38(k, { shield = true, magazine = true, tail = .26 } = {}) {
  box(k, .1, .13, .62, { m: 'frame', b: .012 }); k.at(0, .03, -.23 - tail / 2, () => box(k, .075, .09, tail, { m: 'frame', b: .01 })); k.at(0, -.09, -.05, () => box(k, .16, .07, .4, { m: 'frame', b: .012 })); k.at(0, .085, .02, () => box(k, .05, .04, .3, { m: 'metal', b: .006 }))
  if (magazine) k.at(.14, .06, -.02, () => { box(k, .2, .05, .15, { m: 'frame', b: .008 }); k.one(() => { for (const z of [-.045, 0, .045]) k.at(0, .027, z, () => brick(k, .17, .008, .014, { m: 'metal' })) }) }, [0, 0, .3])
  k.moving('recoil', [0, 0, .3], () => {
    k.lathe([[0, .3], [.042, .3], [.042, .64], [.048, .65], [.048, .72], [.038, .74], [.029, .77], [.025, 1.5], [.031, 1.505], [.031, 1.56], [.044, 1.7], [.034, 1.7], [.022, 1.58]], { axis: 'z', m: 'frame', n: 14, hi: [3, 9] }); k.lathe([[.026, 1.62], [0, 1.62]], { axis: 'z', m: 'ink', n: 10 })
  })
  // one flat plate before the gunner, the sight on its arm at the right
  if (shield) { k.at(-.01, .0, .26, () => box(k, .26, .25, .014, { m: 'frame', b: .004 })); pipe(k, [[-.05, .02, -.05], [-.2, .05, -.05], [-.3, .03, -.02]], .016, 'frame'); k.at(-.31, .05, -.02, () => { box(k, .05, .13, .06, { m: 'frame', b: .008 }); k.lathe([[0, -.05], [.022, -.05], [.022, .06], [0, .06]], { axis: 'z', m: 'metal', n: 9 }) }) }
  return [0, 0, 1.7]
}

// ================================================================ the car
/** The corners of the left half of the hull, [x, y, z] in metres, measured from ten photographs of ten cars, so that every plate is flat. At the 221 the nose gets narrower downwards; at the 222 it gets wider, the widest line of the hull lies a little higher and the seam beside the driver further back. */
const HULL = { roofF: [.368, 1.619, .908], drive: [.517, 1.389, 1.026], noseTop: [.393, 1.141, 1.664], noseLow: [.335, .685, 2.03], fold: [.95, 1.271, .449], foldE: [.97, 1.271, -.58], roofM: [.714, 1.577, .361], roofE: [.733, 1.577, -.619], roofR: [.34, 1.577, -1.508], tailTop: [.317, 1.191, -2.188], tailTip: [.483, .786, -2.474], tailLow: [.45, .645, -2.33], bend: true }
const HULL2 = { ...HULL, roofF: [.357, 1.614, .897], drive: [.49, 1.322, 1.065], noseTop: [.284, 1.142, 1.666], noseLow: [.421, .689, 2.042], fold: [.937, 1.328, .281], foldE: [.953, 1.328, -.59], roofM: [.734, 1.584, .284], roofE: [.751, 1.584, -.619], roofR: [.341, 1.584, -1.509], bend: false }
const RING = { z: -.27, y: 1.58 }
/** Which half of the car a plate of ids belongs to, always given as if it lay at the left. */
const lay = ([l, r], s) => { const p = s > 0 ? l : r, q = v => v.map((x, i) => (i ? x : Math.abs(x))); return { n: q(p.n), c: q(p.c), id: p.id } }
/** The hull of the light armoured car: flat plates that lean in above and below one sharp fold, a nose like a wedge, a long sloping tail. It is open under the turret (r: how wide). Returns its plates: driver, hood, nose, deck, tail, side (left and right), front, back. */
export function lightCar(k, h, r) {
  const ids = { side: [], front: [], back: [] }, flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o), inner = 'frame'
  k.mirror(() => {
    // above the fold
    const f = panel(k, [h.roofF, h.drive, h.noseTop, ...(h.bend ? [] : [h.noseLow]), h.fold, h.roofM], { inner, hi: [h.bend ? 4 : 5] }), s = panel(k, [h.roofM, h.fold, h.foldE, h.roofE], { inner, hi: [3] }), b = panel(k, [h.roofE, h.foldE, h.tailTip, h.tailTop, h.roofR], { inner, hi: [4] }); ids.front.push(f); if (h.bend) panel(k, [h.noseTop, h.noseLow, h.fold], { inner, out: [1, .2, .3] }); ids.side.push(s); ids.back.push(b)
    // below it they draw in to the narrow tub
    const S = [.6, .65, .75], T = [.6, .65, -.85]; panel(k, [h.fold, h.foldE, T, S], { inner, out: [1, -.4, 0] }); panel(k, [h.fold, S, [.47, .62, 1.92], h.noseLow], { inner, out: [1, -.5, .2] }); panel(k, [h.foldE, h.tailTip, h.tailLow, T], { inner, out: [1, -.6, -.2] })
    panel(k, [S, [.47, .62, 1.92], [.45, .42, 1.62], [.56, .41, .7], [.56, .41, -.85], [.48, .41, -1.95], h.tailLow, T], { inner, out: [1, 0, 0] })
  })
  // the roof, cut out round under the turret
  k.one(() => k.mirror(() => {
    const { z } = RING, bay = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.sin(a) * r, h.roofM[1], z - Math.cos(a) * r] })
    panel(k, [[0, h.roofF[1], h.roofF[2]], h.roofF, h.roofM, h.roofE, h.roofR, [0, h.roofR[1], h.roofR[2]], ...bay], { inner, out: [0, 1, 0], hi: [1, 2, 3] })
  }))
  ids.driver = flat(h.roofF, h.drive, { out: [0, .3, 1], hi: [3], inner }); ids.hood = flat(h.drive, h.noseTop, { out: [0, 1, .4], inner }); ids.nose = flat(h.noseTop, h.noseLow, { out: [0, .5, 1], hi: [3] })
  flat(h.noseLow, [.47, .62, 1.92], { out: [0, -1, .3] }); flat([.47, .62, 1.92], [.45, .42, 1.62], { out: [0, -.5, 1] }); flat([.45, .42, 1.62], [.56, .41, .7], { out: [0, -1, 0], m: 'frame' }); flat([.56, .41, .7], [.56, .41, -.85], { out: [0, -1, 0], m: 'frame' }); flat([.56, .41, -.85], [.48, .41, -1.95], { out: [0, -1, 0], m: 'frame' })
  ids.deck = flat(h.roofR, h.tailTop, { out: [0, 1, -.4], hi: [3] }); ids.tail = flat(h.tailTop, h.tailTip, { out: [0, .4, -1], hi: [3] }); flat(h.tailTip, h.tailLow, { out: [0, -1, -1] }); flat(h.tailLow, [.48, .41, -1.95], { out: [0, -1, -.6], m: 'frame' })
  return ids
}
/** A fender folded from flat sheet along line [[z, y]...] (front to back), from x0 to x1, its outer edge turned down by lip. */
export function foldedFender(k, line, x0, x1, { lip = .05, m = 'main', wide } = {}) { bent(k, line, x0, x1, .016, { m, wide }); edge(k, line, line.map((_, i) => (wide?.[i]?.[1] ?? x1) - .004), lip, m) }
/** The turned-down edge of a sheet along line [[z, y]...] (front to back), at the widths X, lip deep. */
function edge(k, line, X, lip, m = 'main') {
  const D = line.slice(0, -1).map((p, i) => unit([line[i + 1][0] - p[0], line[i + 1][1] - p[1]])), low = line.map(([z, y], i) => { const a = D[i - 1] ?? D[i], b = D[i] ?? a, n = unit([a[1] + b[1], -a[0] - b[0]]), c = Math.max(.5, n[0] * a[1] - n[1] * a[0]); return [z - n[0] * lip / c, y - n[1] * lip / c] })
  k.one(() => { for (let i = 0; i + 1 < line.length; i++) panel(k, [[X[i], line[i][1], line[i][0]], [X[i + 1], line[i + 1][1], line[i + 1][0]], [X[i + 1], low[i + 1][1], low[i + 1][0]], [X[i], low[i][1], low[i][0]]], { out: [1, 0, 0], th: .014, m }) })
}
/** A flap of rubber cloth that hangs from the end of a fender, from x0 to x1, with the strip and the bolts that hold it. */
const flap = (k, x0, x1, y, z, l) => {
  bent(k, [[z, y], [z - .004, y - l * .55], [z - .022, y - l]], x0, x1, .012, { m: 'frame', soft: true })
}
/** The fenders: angular, over the front wheels with a slanting apron from the fender to the nose, over the rear wheels down to a step; a flap hangs behind each wheel. */
export function lightFenders(k, h) {
  k.mirror(() => {
    const F1 = [.92, .965, 1.755], F2 = [.965, 1.07, 1.69], F3 = [.965, 1.085, 1.17], F4 = [.965, .61, .9], N = add(h.noseTop, [.012, -.004, .004]), Q = [.61, .925, 1.825], E = add(mix(h.noseTop, h.noseLow, .9), [.012, 0, .004]), o = { inner: 'main', th: .014 }
    k.one(() => { panel(k, [F2, F3, [.6, 1.12, 1.19], N], { ...o, out: [0, 1, 0] }); panel(k, [F3, F4, [.56, .61, .9], [.6, 1.12, 1.19]], { ...o, out: [0, .4, -1] }); panel(k, [N, F2, F1, Q], { ...o, out: [0, .5, 1] }); panel(k, [N, Q, E], { ...o, out: [0, .6, .8] }) })
    edge(k, [F1, F2, F3, F4].map(p => [p[2], p[1]]), [F1, F2, F3, F4].map(p => p[0] - .004), .05); beam(k, add(F1, [-.004, -.018, -.004]), add(Q, [0, -.018, -.004]), .012, .042, { b: 0 }); beam(k, add(Q, [0, -.018, -.004]), E, .012, .03, { b: 0 })
    foldedFender(k, [[-.54, .56], [-.82, .56], [-1.09, 1.065], [-1.67, 1.05], [-1.97, .59]], .5, .965)
    // the low lid beside the hull on the front fender, the tread on the step before the rear wheel
    k.one(() => panel(k, [[.83, 1.108, 1.2], [.8, 1.105, 1.32], [.5, 1.142, 1.6], [.64, 1.128, 1.2]], { out: [0, 1, 0], th: .03, hi: [0, 1] }))
    k.at(.77, .565, -.68, () => { box(k, .3, .008, .2, { b: .002 }); k.one(() => { for (let i = 0; i < 7; i++) k.at((i - 3) * .04, .006, 0, () => brick(k, .012, .006, .18, { m: 'ink' })) }) })
    flap(k, .575, .955, .625, .905, .265); flap(k, .57, .955, .6, -1.972, .255); k.one(() => { for (let i = 0; i < 7; i++) put(k, [.6 + i * .055, .628, -1.945], [0, .546, -.838], () => k.lathe([[.011, 0], [.009, .008], [0, .009]], { n: 5 })) })
  })
}
/** Lamps on bent pipes, the horn under the left one, rods with white balls, the bumper of one tube, the sheet under the nose, hooks and the number. lamp: how high the lamps stand. frame: the crossed marker frame on the left fender and upright rods (221); else posts for it on both fenders, the siren in its hoop at the left and rods that lean out (222). */
export function lightFront(k, ids, { no = '1327225', lamp = 1.03, frame = false } = {}) {
  k.mirror(s => {
    pipe(k, [[.44, .79, 1.9], [.5, .775, 1.945], [.555, .82, 1.945], [.555, lamp - .1, 1.93]], .017, 'main', 7); k.at(.555, lamp, 1.94, () => headlamp(k, .112)); if (s > 0) k.at(.475, .735, 2.0, () => { k.lathe([[0, -.07], [.03, -.065], [.06, -.02], [.066, 0], [.066, .02], [.05, .026], [0, .022]], { axis: 'z', m: 'frame', n: 16, hi: [4] }); k.one(() => { for (let i = 0; i < 5; i++) k.at((i - 2) * .02, 0, .027, () => brick(k, .006, .075 - Math.abs(i - 2) * .012, .004, { m: 'metal' })) }) })
    if (frame) k.at(.925, 1.07, 1.6, () => { k.lathe([[.018, 0], [.018, .1], [.01, .12]], { n: 7, m: 'main' }); widthRod(k, .44) }); else k.at(.94, 1.0, 1.7, () => widthRod(k, .34), [.15, 0, -.42])
    if (!frame) k.at(.915, 1.085, 1.3, () => { k.loft([{ y: 0, p: rect(.09, .12) }, { y: .1, p: rect(.05, .045) }, { y: .3, p: rect(.05, .04) }], { m: 'main' }); k.at(0, .21, .023, () => brick(k, .03, .17, .006, { m: 'ink' })) })
    // the bumper sits on two brackets; hooks look out over the sheet
    beam(k, [.44, .655, 1.98], [.44, .66, 2.1], .05, .05); k.at(.34, .53, 2.0, () => towHook(k, .9))
  })
  if (frame) k.at(.92, 1.24, 1.45, () => k.at(-.18, 0, 0, () => { const w = .18, t = .27, b = { m: 'frame', b: 0 }; for (const y of [0, t]) beam(k, [-w, y, 0], [w, y, 0], .014, .02, b); beam(k, [-w, 0, 0], [-w, t, 0], .02, .014, b); beam(k, [w, -.17, 0], [w, t + .02, 0], .022, .022, b); k.at(w, -.17, 0, () => box(k, .05, .11, .05, { m: 'frame', b: .008 })); beam(k, [-w, 0, 0], [w, t, 0], .01, .012, b); beam(k, [-w, t, 0], [w, 0, 0], .01, .012, b) }), [0, -.4, 0])
  else k.at(.785, 1.085, 1.47, () => { k.at(0, .05, 0, () => box(k, .06, .1, .06, { b: .01 })); k.lathe([[.05, .1], [.095, .115], [.1, .14], [.07, .165], [.03, .19], [0, .195]], { n: 14, hi: [2] }); pipe(k, [[-.13, 0, -.03], [-.13, .18, 0], [-.08, .24, .02], [.08, .24, .02], [.13, .18, 0], [.13, 0, -.03]], .011) })
  pipe(k, [[.87, .65, 2.04], [.68, .655, 2.095], [.45, .66, 2.12], [-.45, .66, 2.12], [-.68, .655, 2.095], [-.87, .65, 2.04]], .028, 'main', 8); const r = .05; k.one(() => panel(k, [[-.55, .6, 2.02], [.55, .6, 2.02], [.52, .39 + r, 1.955], [.52 - r, .39, 1.94], [-.52 + r, .39, 1.94], [-.52, .39 + r, 1.955]], { out: [0, .3, 1], th: .014 }))
  const N = ids.nose; put(k, add([0, .775, N.c[2] - (.775 - N.c[1]) * N.n[1] / N.n[2]], N.n, .009), N.n, () => { box(k, .52, .014, .115, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .009, 0, () => stencil(k, 'WH-' + no, no.length > 6 ? .06 : .068, { m: 'ink', on: id, gap: .28 })) })
}
/** A half-round hood of an exhaust on a wall (see put), l long and w wide: closed above, open below. */
const hood = (k, l, w) => k.at(0, 0, -l / 2, () => {
  const D = (q, d) => Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [Math.cos(a) * w / 2 * q, Math.sin(a) * w * d] }); k.loft([{ y: 0, p: D(1, .62) }, { y: l * .45, p: D(1, .6) }, { y: l * .66, p: D(.98, .53) }, { y: l * .82, p: D(.88, .4) }, { y: l * .94, p: D(.66, .22) }, { y: l, p: D(.4, .08) }], { soft: true }); k.at(0, -.001, w * .26, () => k.plate(D(.84, .5).map(([x, z]) => [x, z - w * .26]), .002, { m: 'ink' }))
}, [PI / 2, 0, 0], [1, 1, -1])
/** Behind: the grille with its many slats in a door with round corners, the lids over and beside the engine, both exhausts with half-round hoods and drums, caged lamps at the corners, the number on a box on the right fender. cross: a white cross painted across the slats. */
export function lightRear(k, ids, h, { no = ['WH', '1327225'], cross: white = false, cap = false } = {}) {
  const T = ids.tail, D = ids.deck, n = 19, W = t => lerp(.59, .52, t), H = .335
  put(k, add(T.c, T.n, .002), T.n, () => {
    const door = q => rect(.63, .43, .045).map(([x, z]) => [x * (1 - z * .14) * q, z * q]); k.loft([{ y: 0, p: door(1) }, { y: .014, p: door(.98), hi: true }], {}); k.at(0, .015, .018, () => k.plate([[-W(0) / 2, -H / 2], [W(0) / 2, -H / 2], [W(1) / 2, H / 2], [-W(1) / 2, H / 2]], .003, { m: 'ink' }))
    // the slats; where the cross is, pieces of them are white
    k.one(() => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, z = lerp(-H / 2, H / 2, t) + .018, w = W(t) - .012, y = Math.abs(t - .5) * H; k.at(0, .021, z, () => brick(k, w, .009, H / n * .56), [.3, 0, 0]); if (!white || y > .155) continue; for (const q of [1, -1]) { const [a, b] = y < .03 ? [0, 0] : y < .052 ? [.036, .19] : [.036, .06]; if (b) k.at(q * (a + b) / 2, .0235, z, () => brick(k, b - a, .009, H / n * .6, { m: 'accent' }), [.3, 0, 0]) } } })
    for (const x of [.23, -.23]) k.at(x, .014, -.2, () => { box(k, .055, .022, .055, { b: .005 }); k.at(0, .012, -.012, () => lx(k, [[.014, -.04], [.014, .04]], { n: 7 })) }); k.at(0, .014, -.192, () => box(k, .26, .018, .03, { b: .004 })); k.at(0, .018, .197, () => box(k, .05, .022, .03, { m: 'metal', b: .005 }))
  })
  put(k, add(D.c, D.n, .002), D.n, () => {
    const c = .06, p = [[-.225, .27], [.225, .27], [.23, -.28 + c], [.23 - c * .3, -.28 + c * .3], [.23 - c, -.28], [-.23 + c, -.28], [-.23 + c * .3, -.28 + c * .3], [-.23, -.28 + c]]; k.loft([{ y: 0, p }, { y: .014, p: p.map(q => q.map(v => v * .985)), hi: true }], {})
    for (const x of [.115, -.115]) k.at(x, .012, .27, () => { box(k, .06, .022, .075, { b: .005 }); k.at(0, .014, .008, () => lx(k, [[.015, -.04], [.015, .04]], { n: 7 })) }); k.at(0, .014, -.235, () => pipe(k, [[-.03, 0, 0], [-.025, .022, 0], [.025, .022, 0], [.03, 0, 0]], .007, 'metal')); for (const x of [.27, -.27]) k.at(x, 0, .33, () => pipe(k, [[-.022, 0, 0], [-.018, .026, 0], [.018, .026, 0], [.022, 0, 0]], .008))
  })
  k.mirror(s => {
    const P = lay(ids.back, s), at = (y, z, d) => onPlate(P, y, z, d)
    // the lid beside the engine: a sheet with round corners on two hinges at its upper edge, and the joint before it
    const [a, b, c, d] = [at(1.225, -2.06), at(1.315, -1.64), at(1.16, -1.6), at(1.06, -2.0)], m = mean([a, b, c, d]), up = sub(mix(a, b, .5), mix(d, c, .5)), w = Math.hypot(...sub(a, b)), l = Math.hypot(...up)
    put(k, add(m, P.n, .002), P.n, () => { k.loft([{ y: 0, p: rect(w, l, .035) }, { y: .014, p: rect(w - .012, l - .012, .032), hi: true }], {}); for (const x of [.25, -.25]) k.at(x * w, .014, l * .44, () => { for (const e of [.024, -.024]) k.at(e, 0, 0, () => box(k, .03, .022, .075, { b: .005 })); k.at(0, .013, .012, () => lx(k, [[.014, -.05], [.014, .05]], { n: 7 })) }); k.at(0, .014, -l * .36, () => box(k, .04, .02, .02, { m: 'metal', b: .004 })) }, up)
    if (cap) { seam(k, at(1.5, -1.62, .004), at(1.3, -1.57, .012), P.n, .007); seam(k, at(1.3, -1.57, .012), at(1.03, -1.51, .004), P.n, .007); put(k, at(1.35, -1.44, .002), P.n, () => { k.lathe([[.08, 0], [.08, .016], [.072, .022], [0, .022]], { n: 18, hi: [1] }); k.one(() => ring(3, g => k.at(Math.sin(g) * .055, .022, Math.cos(g) * .055, () => k.lathe([[.009, 0], [0, .006]], { n: 5, m: 'metal' })))) }) }
    // the exhaust: hood, bent pipe, a drum behind the fender with its short outlet
    const e = at(1.08, -2.14); put(k, e, P.n, () => hood(k, .22, .14), sub(at(1.16, -2.16), at(.98, -2.12))); const o = at(1.0, -2.12, .035); pipe(k, [o, add(o, [.05, -.09, -.05]), add(o, [.115, -.17, -.1]), [.63, .812, -2.225], [.63, .808, -2.16]], .03, 'frame', 8)
    k.at(.63, .805, -2.17, () => { k.lathe([[0, 0], [.07, 0], [.082, .012], [.082, .32], [.07, .335], [0, .335]], { axis: 'z', m: 'frame', n: 16 }); k.at(0, -.075, .06, () => k.rod(.022, .09, { axis: 'y', m: 'frame', n: 8 }), [PI, 0, 0]) })
    // the lamp at the corner looks back out of a cage of wire
    pipe(k, [[.46, .76, -2.38], [.54, .77, -2.4], [.585, .81, -2.42]], .012); k.at(.585, .875, -2.43, () => { k.lathe([[0, .07], [.03, .065], [.055, .03], [.058, 0], [.05, -.006]], { axis: 'z', n: 14 }); k.lathe([[.05, .0], [0, -.012]], { axis: 'z', m: 'frame', n: 12 }); for (const q of [0, PI / 2]) k.at(0, 0, 0, () => pipe(k, [[-.068, 0, .02], [-.066, 0, -.03], [0, 0, -.055], [.066, 0, -.03], [.068, 0, .02]], .006), [0, 0, q + .6]); k.lathe([[.066, -.036], [.074, -.03], [.066, -.024]], { axis: 'z', n: 14 }) })
    // the slope of the rear fender: at the right the number on a box, at the left a round reflector
    const S = [0, .546, -.838], v = (x, y) => [x, y, -1.67 - (1.05 - y) * .652]
    if (s < 0) put(k, v(.785, .845), S, () => k.at(0, .035, 0, () => { box(k, .29, .07, .3, { b: .01 }); k.at(0, .042, .03, () => { box(k, .275, .012, .2, { m: 'accent', b: .003 }); const id = k.piece; k.at(0, .008, .047, () => stencil(k, no[0], .066, { m: 'ink', on: id })); k.at(0, .008, -.043, () => stencil(k, no[1], no[1].length > 6 ? .054 : .061, { m: 'ink', on: id })) }) }, [-.09, 0, 0]))
    else { put(k, v(.8, .82), S, () => { k.lathe([[.045, 0], [.045, .024], [.038, .03]], { n: 14 }); k.lathe([[.038, .026], [0, .032]], { n: 12, m: 'trim' }) }); put(k, v(.8, .97), S, () => box(k, .15, .05, .09, { b: .008 })) }
  })
  k.at(0, .5, -2.12, () => towHook(k, 1), [0, PI, 0])
}
/** Axles, springs and what is under the car. */
const under = k => { for (const z of [1.4, -1.4]) { k.at(0, .46, z, () => axle(k, .74, { r: .045 })); for (const s of [1, -1]) for (const y of [.36, .58]) beam(k, [s * .5, y, z + .12], [s * .7, .46, z], .04, .05, { m: 'frame' }) } }
/** The wheel of the first cars: a deep disc behind a large three-cornered plate with three holes. */
export function plateWheel(k, r, w) {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .58, n: 22 }); lx(k, [[0, -h * .5], [q, -h * .72]], { m: 'frame' })
  lx(k, [[q, h * .5], [q * 1.03, h * .78], [q * .96, h * .84], [q * .88, h * .6], [q * .8, h * .12], [q * .66, h * .02], [0, h * .02]], { m: 'main', hi: [1] })
  const o = []; for (let c = 0; c < 3; c++) for (const d of [-.42, -.14, .14, .42]) { const a = c / 3 * PI * 2 + d, l = q * (.64 - Math.abs(d) * .16); o.push([Math.sin(a) * l, Math.cos(a) * l]) }
  k.at(h * .02, 0, 0, () => k.loft([{ y: 0, p: o }, { y: h * .74, p: o.map(p => p.map(v => v * .98)) }, { y: h * .86, p: o.map(p => p.map(v => v * .88)), hi: true }], { m: 'main' }), [0, 0, -PI / 2]); k.one(() => ring(3, a => k.at(h * .88, Math.cos(a) * q * .4, Math.sin(a) * q * .4, () => lx(k, [[r * .05, .004], [0, .004]], { m: 'ink', n: 10 })), PI / 2))
}
/** The wheel of the later cars: a pressed disc with a ring in it and a flat hub with six nuts. */
export function ringWheel(k, r, w) {
  const h = w / 2, q = r * .6; tire(k, r, w, { tread: 'block', rim: .58, n: 22 }); lx(k, [[0, -h * .5], [q, -h * .72]], { m: 'frame' })
  lx(k, [[q, h * .5], [q * 1.03, h * .78], [q * .96, h * .84], [q * .88, h * .5], [q * .82, h * .44], [q * .76, h * .52], [q * .7, h * .5], [q * .62, h * .3], [q * .42, h * .34], [q * .38, h * .62], [q * .32, h * .7], [q * .14, h * .7], [q * .12, h * .82], [0, h * .84]], { m: 'main', hi: [1, 9] })
  k.one(() => ring(6, a => k.at(h * .42, Math.cos(a) * q * .5, Math.sin(a) * q * .5, () => lx(k, [[r * .045, 0], [r * .04, r * .05], [0, r * .055]], { n: 6, m: 'main' })), .3)); k.at(h * .4, Math.cos(2.2) * q * .7, Math.sin(2.2) * q * .7, () => lx(k, [[r * .04, .012], [0, .012]], { m: 'ink', n: 8 }))
}
/** A locker with a sloping lid under the fold of the hull, for the left side: from z0 to z1, y0 to y1, its face at x. */
export function sideLocker(k, z0, z1, y0, y1, x = .94, { split = .62, catches = 3, deep = .16 } = {}) {
  const c = (z0 + z1) / 2, l = z1 - z0, s = lerp(y0, y1, split); panel(k, [[x, y0, z0], [x, y0, z1], [x, y1 - .06, z1], [x, y1 - .06, z0]], { out: [1, 0, 0] }); panel(k, [[x, y1 - .06, z0], [x, y1 - .06, z1], [x - deep, y1 + .02, z1], [x - deep, y1 + .02, z0]], { out: [.3, 1, 0], hi: [0] }); for (const [z, d] of [[z0, -1], [z1, 1]]) panel(k, [[x, y0, z], [x, y1 - .06, z], [x - deep, y1 + .02, z], [x - .34, y0, z]], { out: [0, 0, d] }); panel(k, [[x, y0, z0], [x, y0, z1], [x - .34, y0, z1], [x - .34, y0, z0]], { out: [0, -1, 0], m: 'frame' })
  const b = catches > 1 ? .1 : 0; for (const y of b ? [s, s - b] : [s]) seam(k, [x, y, z0 + .01], [x, y, z1 - .01], [1, 0, 0], .011); if (b) k.at(x + .006, s - b / 2, c, () => { box(k, .012, .2, .04, { b: .003 }); k.at(.006, -.09, 0, () => lx(k, [[.028, 0], [.028, .02], [.018, .026], [0, .026]], { m: 'metal', n: 10 })) })
  for (let i = 0; i < catches; i++) if (!b || i !== 1) k.at(x + .008, s - b / 2, c + (catches > 1 ? i / (catches - 1) - .5 : 0) * l * .68, () => { box(k, .02, .11, .035, { m: 'metal', b: .004 }); k.at(.008, .03, 0, () => box(k, .02, .03, .05, { b: .004 })) })
}
/** The driver's visors, those in the slanting plates beside him, the rail over them, lifting eyes, the shovel, the doors under the fold with their boxes, the spare wheel at the right. look: the wheel. deep: the locker at the left reaches lower and has two drawers (222). post: at which side a post stands before the turret (1 left, -1 right, 0 none). */
export function lightSides(k, ids, h, { look = ringWheel, deep = false, wide = false, post = 1 } = {}) {
  const D = ids.driver, n = D.n, F = h.fold[1], at = (x, y) => [x, y, D.c[2] - (y - D.c[1]) * n[1] / n[2]]
  if (wide) put(k, at(.02, 1.49), n, () => visor(k, .5, .135, { open: true })); else { put(k, at(.17, 1.475), n, () => visor(k, .42, .125, { open: true })); put(k, at(-.26, 1.48), n, () => visor(k, .23, .105)) }
  const rail = (P, m) => k.one(() => { for (let i = 0; i + 1 < P.length; i++) beam(k, add(P[i], m, .02), add(P[i + 1], m, .02), .012, .042, { up: m, b: 0 }) }); rail([at(-.35, 1.575), at(-.22, 1.597), at(.22, 1.597), at(.35, 1.575)], n)
  k.mirror(s => {
    const P = lay(ids.front, s), Q = lay(ids.side, s), B = lay(ids.back, s), on = (y, z, d) => onPlate(P, y, z, d), eye = (p, q) => put(k, p, q.n, () => pipe(k, [[-.03, 0, 0], [-.026, .028, 0], [.026, .028, 0], [.03, 0, 0]], .009))
    put(k, on(1.46, .715), P.n, () => visor(k, .27, .13, { open: wide ? s < 0 : s > 0 }), [.15, 1, -.1])
    rail([on(1.555, .83), on(1.562, .56)], P.n); rail([on(1.545, .865), on(1.38, .915)], P.n); eye(on(1.36, .955), P); eye(onPlate(Q, 1.5, h.foldE[2] + .19), Q); eye(onPlate(B, 1.48, -1.02), B)
    // the post beside the turret, held by two stays
    if (s === post) { const x = .955, z = h.fold[2] + .02; beam(k, [x, F - .01, z], [x, 1.6, z], .05, .022, { up: [1, 0, 0], b: .004 }); pipe(k, [[x, 1.585, z], [.86, 1.57, z + .13], on(1.525, z + .27)], .01); pipe(k, [[x, 1.55, z], [h.roofM[0] + .01, 1.555, z - .03]], .01); pipe(k, [[x, F + .06, z], onPlate(P, F + .05, z + .13)], .01) }
    // the shovel lies on the slanting plate at the left
    if (s > 0) kit(k, on(1.335, .575, .008), P.n, () => tool(k, 'shovel', .8), sub(on(1.17, .95), on(1.5, .2)))
    // the door under the fold: it leans in with the plate; a box with a sloping lid on it, two hinges behind
    const lo = [.6, .65], x = (y, d = 0) => lerp(lo[0], .955, (y - lo[1]) / (F - lo[1])) + d, W = unit([1, -(.955 - lo[0]) / (F - lo[1]), 0]), door = [[.4, F - .1], [.33, F - .17], [.36, .71], [.88, .71], [.89, F - .3], [.62, F - .19]].map(([z, y]) => [x(y, .004), y, z]); door.forEach((a, i) => seam(k, a, door[(i + 1) % door.length], W))
    sideLocker(k, .47, .86, .65, 1.0, .925, { split: .72, catches: 1, deep: .14 }); for (const y of [F - .16, .75]) put(k, [x(y, .004), y, .29], W, () => box(k, .1, .03, .09, { b: .008 }))
    // the little box behind the slope of the front fender
    k.at(.87, .965, .985, () => { k.loft([{ y: -.135, p: [[-.09, -.05], [.085, -.05], [.085, .03], [-.09, .03]] }, { y: .13, p: [[-.09, -.05], [.085, -.05], [.085, .18], [-.09, .18]] }, { y: .145, p: [[-.08, -.045], [.075, -.045], [.075, .17], [-.08, .17]], hi: true }], {}); k.at(0, .06, -.054, () => box(k, .03, .09, .014, { m: 'metal', b: .003 })) })
    // the threshold under the door
    k.at(.66, .625, .55, () => box(k, .12, .03, .5, { b: .005 }))
    if (s > 0) {
      sideLocker(k, -.52, .15, .6, F - .14); if (deep) for (const z of [-.355, -.015]) { k.at(.79, .505, z, () => box(k, .27, .175, .325, { b: .008 })); k.at(.927, .55, z, () => box(k, .014, .07, .03, { m: 'metal', b: .003 })) }
      // the stand of a machine gun and the extinguisher on the slope before the rear wheel
      const S = [0, .47, .882], v = (X, y) => [X, y, -.82 - (y - .56) * .535]; kit(k, v(.86, .8), S, () => tool(k, 'extinguisher', .85), [0, 1, -.5]); put(k, v(.69, .82), S, () => { for (const e of [1, -1]) pipe(k, [[e * .012, .03, .3], [e * .03, .035, -.05], [e * .035, .03, -.28]], .013, 'frame'); k.at(0, .03, .29, () => box(k, .09, .035, .045, { m: 'frame', b: .006 })); for (const z of [.14, -.17]) k.at(0, .012, z, () => box(k, .13, .024, .03, { b: .004 })) }, [0, 1, -.5])
    } else {
      // the spare wheel stands in the bay between the fenders
      put(k, [.8, .84, -.2], [1, -.2, 0], () => k.at(0, 0, 0, () => look(k, .42, .19), [0, 0, PI / 2])); k.at(.62, .84, -.2, () => box(k, .2, .16, .16, { m: 'frame', b: .01 }))
      cable(k, [[-.09, 0, .12], [.0, .03, .05], [.09, .02, -.1], [.02, .02, -.3]].map(([a, , b]) => add([.8, .84, -.98], [a, b * .875, -b * .485 + .02])), { r: .018, eyes: false })
    }
  })
}
/** Crosses on both sides: on the plate below the turret, or (rear) on the plate behind it. r: how large (m). */
export const lightCrosses = (k, ids, army, { r = .15, y = 1.465, z = -.19, rear = false } = {}) => k.mirror(s => { const p = lay(rear ? ids.back : ids.side, s); kit(k, onPlate(p, y, z, .002), p.n, () => painted(k, p.id, () => k.at(0, 0, 0, () => mark(k, army, r * M), [0, 0, 0], [1, .3, 1]))) })
/** What is seen inside through the open turret: the floor, two seats, the wheel. */
const cabin = k => { k.at(0, .5, -.2, () => box(k, 1.05, .03, 1.7, { m: 'frame', b: .005 })); k.at(.1, .52, .28, () => seat(k, { h: .26, back: .4, w: .42 })); k.at(0, .52, -.6, () => seat(k, { h: .46, back: .22, w: .4 })); k.at(.1, 1.18, .72, () => steeringWheel(k, .19, { tilt: .7, column: .4 })) }

// ---------------------------------------------------------------- the turrets
/** The little turret of the Sd.Kfz. 221: eight plates no higher than a man's hand is long, a broad one in front with a slit for the machine gun, visors in the side plates and in those behind them. Its foot lies at y = 0, z = 0 is the middle. Measured from four photographs. */
export function turret221(k) {
  const low = [[.41, .57], [.55, .23], [.54, -.22], [.25, -.57]], high = [[.29, .44], [.41, .17], [.4, -.17], [.16, -.46]], h = .21, T = plateTurret(k, low, high, h, { slots: [[0, .1, .8]] })
  k.mirror(() => { for (const i of [1, 2]) put(k, add(add(T.left[i].c, T.left[i].n, .001), [0, .015, 0]), T.left[i].n, () => visor(k, i === 1 ? .3 : .29, .125, { frame: false })) })
  return { T, low, high, h }
}
// Sd.Kfz. 221: a low wedge on four wheels, faceted plates that meet in one sharp fold, a tiny eight-sided turret like an open shield with one machine gun; wheels with a three-cornered hub plate, the spare wheel at the right side, a crossed marker frame on the left fender.
models['de-sdkfz-221'] = {
  family: 'de-leichter-spaehwagen', real: true, paint: GREY, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', dak = army === 'dak', camo = dak ? [patches({ size: 1.5, cover: .34, seed: 5, long: 1.5 })] : [], h = HULL
    roll(rig, [[.8, 1.4, .455, .2], [.8, -1.4, .455, .2]], plateWheel)
    rig.add('drive', null, k => real(k, () => under(k)))
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = lightCar(k, h, .5); plain(k, () => cabin(k)); lightFenders(k, h); lightFront(k, ids, { no: '235774', lamp: .985, frame: true }); lightRear(k, ids, h, { no: ['WH', '235774'], cross: !dak }); lightSides(k, ids, h, { look: plateWheel, wide: true, post: -1 }); lightCrosses(k, ids, army, { r: .19, y: 1.385, z: -1.38, rear: true })
    })))
    const tur = rig.node(null, [0, RING.y * M, RING.z * M])
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { turret221(k) })))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, .15, .18, () => mg34(k, { drum: false }))))
    rig.main = { ...g, mouth: [[0, .15 * M, .96 * M]] }
    return { tur }
  },
}

/** The turret of the Sd.Kfz. 222: eight flat plates, wider and taller than that of the 221, with slits for the cannon, the machine gun and the sight. mesh: over it a low tent of wire mesh in two halves with steel frames; the left one reaches over the middle with a step, the right one is cut to fit it; behind it is open. Its foot lies at y = 0, z = 0 is the middle. Measured from six photographs of four turrets. */
export function turret222(k, { mesh = true } = {}) {
  const low = [[.49, .69], [.7, .38], [.65, -.45], [.34, -.73]], high = [[.39, .54], [.54, .32], [.49, -.35], [.27, -.56]], h = .245, T = plateTurret(k, low, high, h, { slots: [[.045, .115, .8], [.352, .05, .78], [-.31, .032, .32]] }), f = T.front, on = (x, y, d = 0) => add([x, y, f.c[2] - (y - f.c[1]) * f.n[1] / f.n[2]], f.n, d)
  // the rolled lip of the gun slot, the strip below the slit of the sight
  k.one(() => pipe(k, [on(.112, h, .006), on(.112, .085, .006), on(.092, .052, .006), on(.045, .038, .006), on(-.002, .052, .006), on(-.022, .085, .006), on(-.022, h, .006)], .011)); put(k, on(-.308, .088, .001), f.n, () => k.plate(rect(.07, .165, .008), .012, { b: .003 }))
  k.mirror(() => {
    // a visor in each side plate on two hinges
    const p = T.left[1]; put(k, onPlate(p, .152, -.17, .001), p.n, () => { k.loft([{ y: 0, p: rect(.29, .135, .025) }, { y: .014, p: rect(.28, .125, .022), hi: true }], {}); k.at(0, .013, -.012, () => visor(k, .19, .07, { frame: false })); for (const x of [.085, -.085]) k.at(x, .012, .062, () => { box(k, .035, .018, .05, { b: .004 }); k.at(0, .012, 0, () => lx(k, [[.01, -.022], [.01, .022]], { n: 6 })) }) })
  })
  // the round-cornered port in the rear plate
  put(k, add(T.rear.c, T.rear.n, .001), T.rear.n, () => { k.loft([{ y: 0, p: rect(.24, .13, .02) }, { y: .013, p: rect(.23, .12, .018), hi: true }], {}); for (const x of [.07, -.07]) k.at(x, .012, .06, () => box(k, .035, .02, .045, { b: .004 })) })
  if (mesh) tent(k, h + .014)
  return { T, low, high, h }
}
/** The closed mesh screen of the 222 (see turret222), its foot at the height y. */
function tent(k, y) {
  const H = .145, F = [[.39, .53], [.535, .315], [.485, -.35]], U = [[.36, .5], [.49, .29], [.445, -.31]], lo = i => [F[i][0], y, F[i][1]], up = i => [U[i][0], y + H, U[i][1]], roof = (x, z) => [x, y + H, z], net = (P, step = .043) => wireMesh(k, P, { step, w: .008, rim: 0 }), bar = (a, b, w = .024) => beam(k, a, b, w, .014, { b: 0 })
  k.mirror(s => {
    // walls: steel frames, mesh at the side and beside the window for the guns in front
    const m = .15, a = [m, y, F[0][1]], b = [m, y + H, U[0][1]], e = [.012, y, F[0][1]], g = [.012, y + H, U[0][1]]; k.one(() => { for (const [p, q] of [[lo(0), up(0)], [lo(1), up(1)], [lo(2), up(2)], [lo(0), lo(1)], [lo(1), lo(2)], [up(0), up(1)], [up(1), up(2)], [lo(0), e], [up(0), g], [a, b]]) bar(p, q) })
    net([lo(1), lo(2), up(2), up(1)]); net([lo(0), lo(1), up(1), up(0)]); net([e, a, b, g])
    // hinges on the edge of the turret
    for (const z of [.16, -.2]) k.at(.505 + z * .07, y - .004, z, () => box(k, .035, .03, .06, { b: .005 }))
  })
  // the roof: along the middle runs the joint with its step
  const J = [[.07, .5], [.07, .4], [-.11, .4], [-.11, -.02], [.07, -.02], [.07, -.235]], back = [[.07, -.235], [.33, -.25], [.445, -.31]]
  k.one(() => { for (let i = 0; i + 1 < J.length; i++) bar(roof(...J[i]), roof(...J[i + 1]), .03) }); k.mirror(s => k.one(() => { bar(roof(s > 0 ? .07 : -.07, -.235), roof(.33, -.25)); bar(roof(.33, -.25), roof(.445, -.31)) }))
  net([roof(.07, .5), up(0), up(1), up(2), roof(.07, -.235)]); net([roof(-.11, .4), roof(.07, .4), roof(.07, -.02), roof(-.11, -.02)]); k.at(0, 0, 0, () => { net([roof(-.11, .5), R(up(0)), R(up(1)), R(up(2)), roof(-.11, -.235)]); net([roof(-.11, .4), roof(.07, .4), roof(.07, .5), roof(-.11, .5)]); net([roof(-.11, -.02), roof(.07, -.02), roof(.07, -.235), roof(-.11, -.235)]) })
  // the bent rods that stiffen both roofs and serve as grips
  for (const s of [1, -1]) { const x = v => (s > 0 ? v : -v), i = s > 0 ? -.05 : .15; pipe(k, [[x(.46), y + H + .012, .17], [x(i + .05), y + H + .012, .33], [x(i), y + H + .014, .3], [x(i), y + H + .014, .08], [x(i + .05), y + H + .012, .04], [x(.46), y + H + .012, 0]], .007) }
}
// Sd.Kfz. 222: the same faceted car as the 221, but on it a broad eight-sided turret under a low tent of wire mesh, out of which a long thin 2 cm cannon and a machine gun look; lockers down to the sill at the left, wheels with a flat round hub.
models['de-sdkfz-222'] = {
  family: 'de-leichter-spaehwagen', real: true, paint: YELLOW, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', dak = army === 'dak', camo = dak ? [patches({ size: 1.5, cover: .34, seed: 5, long: 1.5 })] : [patches({ size: 1.35, cover: .36, seed: 14, long: 1.3 }), patches({ size: 1.15, cover: .3, seed: 31, long: 1.2, m: 'trim' })], h = HULL2
    roll(rig, [[.8, 1.4, .455, .2], [.8, -1.4, .455, .2]], ringWheel)
    rig.add('drive', null, k => real(k, () => under(k)))
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = lightCar(k, h, .62); plain(k, () => cabin(k)); lightFenders(k, h); lightFront(k, ids); lightRear(k, ids, h, { cap: true }); lightSides(k, ids, h, { deep: true }); lightCrosses(k, ids, army)
    })))
    const tur = rig.node(null, [0, RING.y * M, RING.z * M])
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => {
      turret222(k); put(k, [-.285, .13, -.675], [0, .38, -.92], () => { box(k, .09, .02, .08, { b: .004 }); k.at(0, .05, 0, () => box(k, .03, .1, .05, { b: .006 })) }); k.at(-.285, .13, -.775, () => { k.lathe([[0, 0], [.032, 0], [.034, .05], [.022, .07], [.02, .2], [.013, .22]], { m: 'frame', n: 9 }); k.lathe([[.011, .2], [.006, 1.15], [0, 1.15]], { m: 'frame', n: 5 }) })
    })))
    let m; const x = .045, y = .205, g = rig.add('main', tur, k => real(k, () => k.at(x, y, 0, () => { m = kwk38(k) }))); rig.add('secondary', tur, k => real(k, () => k.at(.352, .16, .2, () => mg34(k, { drum: false, bipod: false }))))
    rig.main = { ...g, mouth: [[x * M, y * M, m[2] * M]] }
    return { tur }
  },
}
