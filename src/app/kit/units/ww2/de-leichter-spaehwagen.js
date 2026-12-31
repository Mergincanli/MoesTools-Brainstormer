// The light four-wheeled armoured cars of the German army: Sd.Kfz. 221 and 222. Both stand on the same car and have nearly the same hull; the turret tells them apart.
import { SLOTS, rect } from '../../shape.js'
import { cross, dot, lerp, mean, sub, unit } from '../../forms.js'
import { mark } from './marks.js'
import { aerial, cable, coat, patches, tool } from './armour.js'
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
/** The 2 cm KwK 30/38 along +Z, held at 0: a receiver with its magazine at the left, a sleeve, a thin barrel and a flash hider like a funnel. Returns its muzzle. shield: the small plate before the gunner, tail: how long the part behind the receiver is. */
export function kwk38(k, { shield = true, magazine = true, tail = .26 } = {}) {
  box(k, .1, .13, .62, { m: 'frame', b: .012 }); k.at(0, .03, -.23 - tail / 2, () => box(k, .075, .09, tail, { m: 'frame', b: .01 })); k.at(0, -.09, -.05, () => box(k, .16, .07, .4, { m: 'frame', b: .012 })); k.at(0, .085, .02, () => box(k, .05, .04, .3, { m: 'metal', b: .006 }))
  if (magazine) k.at(.14, .06, -.02, () => { box(k, .2, .05, .15, { m: 'frame', b: .008 }); k.one(() => { for (const z of [-.045, 0, .045]) k.at(0, .027, z, () => brick(k, .17, .008, .014, { m: 'metal' })) }) }, [0, 0, .3])
  k.moving('recoil', [0, 0, .3], () => {
    k.lathe([[0, .3], [.05, .3], [.05, .66], [.056, .67], [.056, .74], [.046, .76], [.034, .78], [.03, 1.46], [.036, 1.47], [.036, 1.54], [.056, 1.72], [.03, 1.72], [.026, 1.56]], { axis: 'z', m: 'frame', n: 14, hi: [3, 9] }); k.lathe([[.027, 1.6], [0, 1.6]], { axis: 'z', m: 'ink', n: 10 })
  })
  if (shield) k.at(0, .02, .2, () => { for (const s of [1, -1]) k.at(s * .115, 0, 0, () => box(k, .12, .3, .014, { m: 'frame', b: .004 }), [-.35, 0, 0]) })
  return [0, 0, 1.72]
}

// ================================================================ the car
/** The corners of the left half of the hull, [x, y, z] in metres, measured from the side view of the works and from front views. fold: how high its widest line lies (222: 1.33, 221: 1.27). */
export const lightHull = (fold = 1.33) => ({ roofF: [.34, 1.62, .92], drive: [.45, 1.365, 1.01], noseTop: [.33, 1.125, 1.62], noseLow: [.45, .7, 2.03], fold: [.95, fold, .38], foldE: [.95, fold, -.58], roofM: [.74, 1.585, .4], roofE: [.74, 1.585, -.58], roofR: [.41, 1.585, -1.36], tailTop: [.34, 1.2, -2.24], tailTip: [.53, .785, -2.53], tailLow: [.5, .645, -2.38] })
const RING = { z: -.27, r: .62, y: 1.585 }
/** The hull of the light armoured car: flat plates that lean in above and below one sharp fold, a nose like a wedge, a long sloping tail. It is open under the turret. Returns its plates: driver, hood, nose, deck, tail, side (left and right), front, back. */
export function lightCar(k, h = lightHull()) {
  const ids = { side: [], front: [], back: [] }, flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o), inner = 'frame'
  k.mirror(() => {
    // above the fold
    const f = panel(k, [h.roofF, h.drive, h.noseTop, h.noseLow, h.fold, h.roofM], { inner, hi: [5] }), s = panel(k, [h.roofM, h.fold, h.foldE, h.roofE], { inner, hi: [3] }), b = panel(k, [h.roofE, h.foldE, h.tailTip, h.tailTop, h.roofR], { inner, hi: [4] }); ids.front.push(f); ids.side.push(s); ids.back.push(b)
    // below it they draw in to the narrow tub
    const S = [.6, .65, .75], T = [.6, .65, -.85]; panel(k, [h.fold, h.foldE, T, S], { inner, out: [1, -.4, 0] }); panel(k, [h.fold, S, [.47, .62, 1.92], h.noseLow], { inner, out: [1, -.5, .2] }); panel(k, [h.foldE, h.tailTip, h.tailLow, T], { inner, out: [1, -.6, -.2] })
    panel(k, [S, [.47, .62, 1.92], [.45, .42, 1.62], [.56, .41, .7], [.56, .41, -.85], [.48, .41, -1.95], h.tailLow, T], { inner, out: [1, 0, 0] })
    // the roof, cut out round under the turret
    const { z, r } = RING, bay = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.sin(a) * r, h.roofM[1], z - Math.cos(a) * r] })
    panel(k, [[0, h.roofF[1], h.roofF[2]], h.roofF, h.roofM, h.roofE, h.roofR, [0, h.roofR[1], h.roofR[2]], ...bay], { inner, out: [0, 1, 0], hi: [1, 2, 3] })
  })
  ids.driver = flat(h.roofF, h.drive, { out: [0, .3, 1], hi: [3], inner }); ids.hood = flat(h.drive, h.noseTop, { out: [0, 1, .4], inner }); ids.nose = flat(h.noseTop, h.noseLow, { out: [0, .5, 1], hi: [3] })
  flat(h.noseLow, [.47, .62, 1.92], { out: [0, -1, .3] }); flat([.47, .62, 1.92], [.45, .42, 1.62], { out: [0, -.5, 1] }); flat([.45, .42, 1.62], [.56, .41, .7], { out: [0, -1, 0], m: 'frame' }); flat([.56, .41, .7], [.56, .41, -.85], { out: [0, -1, 0], m: 'frame' }); flat([.56, .41, -.85], [.48, .41, -1.95], { out: [0, -1, 0], m: 'frame' })
  ids.deck = flat(h.roofR, h.tailTop, { out: [0, 1, -.4], hi: [3] }); ids.tail = flat(h.tailTop, h.tailTip, { out: [0, .4, -1], hi: [3] }); flat(h.tailTip, h.tailLow, { out: [0, -1, -1] }); flat(h.tailLow, [.48, .41, -1.95], { out: [0, -1, -.6], m: 'frame' })
  return ids
}
/** A fender folded from flat sheet along line [[z, y]...] (front to back), from x0 to x1, its outer edge turned down by lip. */
export function foldedFender(k, line, x0, x1, { lip = .075, m = 'main', wide } = {}) {
  bent(k, line, x0, x1, .016, { m, wide })
  const D = line.slice(0, -1).map((p, i) => unit([line[i + 1][0] - p[0], line[i + 1][1] - p[1]])), low = line.map(([z, y], i) => { const a = D[i - 1] ?? D[i], b = D[i] ?? a, n = unit([a[1] + b[1], -a[0] - b[0]]), c = Math.max(.5, n[0] * a[1] - n[1] * a[0]); return [z - n[0] * lip / c, y - n[1] * lip / c] }), X = i => (wide?.[i]?.[1] ?? x1) - .004
  k.one(() => { for (let i = 0; i + 1 < line.length; i++) panel(k, [[X(i), line[i][1], line[i][0]], [X(i + 1), line[i + 1][1], line[i + 1][0]], [X(i + 1), low[i + 1][1], low[i + 1][0]], [X(i), low[i][1], low[i][0]]], { out: [1, 0, 0], th: .014, m }) })
}
/** The fenders: angular, over the front wheels with a point at the lamp, over the rear wheels down to a step. */
export function lightFenders(k) {
  k.mirror(() => {
    foldedFender(k, [[1.82, .99], [1.7, 1.085], [1.14, 1.1], [.88, .6]], .42, .965, { wide: [[.5, .9], [.46, .965], [.46, .965], [.56, .965]] })
    foldedFender(k, [[-.62, .56], [-.86, .56], [-1.15, 1.085], [-1.7, 1.085], [-2.04, .58]], .5, .965)
    // the lid of the tool box let into the front fender, the tread on the rear one
    k.one(() => { const y = 1.104, p = [[.86, y, 1.18], [.86, y, 1.24], [.52, y + .05, 1.5], [.5, y + .075, 1.18]]; panel(k, p, { out: [0, 1, 0], th: .05, hi: [1] }) })
    k.at(.8, 1.09, -1.42, () => { box(k, .14, .012, .34, { b: .003 }); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .032, .008, 0, () => brick(k, .01, .008, .32, { m: 'ink' })) }) })
  })
}
/** Lamps on bent pipes, rods with white balls, marker posts, the siren in its hoop on the left fender, the round bumper, hooks and the number on the nose. */
export function lightFront(k, ids, { no = '1327225', siren = true } = {}) {
  k.mirror(s => {
    pipe(k, [[.42, .84, 1.86], [.5, .8, 1.9], [.58, .84, 1.88], [.58, .95, 1.86]], .02, 'main', 7); k.at(.58, 1.06, 1.87, () => headlamp(k, .125)); k.at(.85, 1.09, 1.64, () => widthRod(k, .34), [.35, 0, 0])
    k.at(.84, 1.09, 1.34, () => { k.loft([{ y: 0, p: rect(.09, .15) }, { y: .11, p: rect(.05, .05) }, { y: .32, p: rect(.05, .045) }], { m: 'main' }); k.at(0, .22, .026, () => brick(k, .03, .19, .006, { m: 'ink' })) })
    // the bumper: one tube, bent back a little at its ends
    beam(k, [.4, .68, 2.0], [.4, .71, 2.24], .05, .05); k.at(.36, .6, 1.98, () => towHook(k, .9))
  })
  pipe(k, [[.9, .7, 2.16], [.62, .72, 2.235], [.2, .72, 2.25], [-.2, .72, 2.25], [-.62, .72, 2.235], [-.9, .7, 2.16]], .028, 'main', 8)
  if (siren) k.at(.72, 1.11, 1.5, () => { k.at(0, .05, 0, () => box(k, .06, .1, .06, { b: .01 })); k.lathe([[.05, .1], [.1, .115], [.105, .14], [.07, .165], [.03, .19], [0, .195]], { n: 14, hi: [2] }); pipe(k, [[-.13, 0, -.03], [-.13, .2, 0], [-.08, .25, .02], [.08, .25, .02], [.13, .2, 0], [.13, 0, -.03]], .011) })
  const N = ids.nose; put(k, add([0, .8, 1.936], N.n, .004), N.n, () => { box(k, .52, .014, .115, { m: 'accent', b: .004 }); const id = k.piece; k.at(0, .009, 0, () => stencil(k, 'WH-' + no, .068, { m: 'ink', on: id, gap: .28 })) })
}
/** Behind: the slats over the radiator, the lids over the engine, both exhausts with their hoods, lamps and numbers on the fenders. */
export function lightRear(k, ids, h, { no = ['WH', '1327225'], lids = true } = {}) {
  const T = ids.tail, D = ids.deck; put(k, add(T.c, T.n, .004), T.n, () => { slats(k, .84, .4, 9, { top: .62 }); for (const s of [1, -1]) k.at(s * .24, .02, -.215, () => box(k, .08, .03, .05, { b: .006 })) })
  put(k, add(D.c, D.n, .004), D.n, () => { k.plate([[-.27, .3], [.27, .3], [.23, -.38], [-.23, -.38]], .016, { b: .006 }); for (const s of [1, -1]) k.at(s * .15, .02, .31, () => box(k, .1, .03, .09, { b: .008 })); k.at(0, .02, -.3, () => box(k, .09, .02, .02, { m: 'metal', b: .003 })) })
  k.mirror(s => {
    const B = ids.back[s > 0 ? 0 : 1], P = { n: B.n.map((v, i) => (i ? v : Math.abs(v))), c: B.c.map((v, i) => (i ? v : Math.abs(v))) }, at = (y, z, d) => onPlate(P, y, z, d)
    if (lids) { const p = [at(1.33, -1.45, .012), at(1.2, -1.96, .012), at(.93, -1.86, .012), at(1.05, -1.36, .012)]; panel(k, p, { out: P.n, th: .016, hi: [0, 3] }); for (const t of [.22, .74]) put(k, mix(p[0], p[1], t), P.n, () => { box(k, .1, .03, .1, { b: .01 }); k.at(-.05, .02, 0, () => k.rod(.018, .1, { axis: 'x', m: 'main', n: 7, b: .003 })) }, [0, 1, -.3]); put(k, mix(p[2], p[3], .5).map((v, i) => v + (i === 1 ? .07 : 0)), P.n, () => box(k, .05, .03, .035, { m: 'metal', b: .005 })) }
    // the round cap, the hood of the exhaust, its pipe and the silencer under the fender
    put(k, at(1.4, -1.08, .002), P.n, () => { k.lathe([[.085, 0], [.085, .014], [.07, .022], [0, .022]], { n: 18, hi: [1] }) })
    const e = at(1.0, -2.1); put(k, e, P.n, () => { k.loft([{ y: 0, p: [[-.075, -.1], [.075, -.1], [.075, .04], [.045, .09], [-.045, .09], [-.075, .04]] }, { y: .05, p: [[-.055, -.1], [.055, -.1], [.055, .03], [.03, .07], [-.03, .07], [-.055, .03]] }, { y: .072, p: [[-.03, -.1], [.03, -.1], [.03, .02], [.015, .04], [-.015, .04], [-.03, .02]], hi: true }], {}) }, [0, 1, .1])
    pipe(k, [add(e, [.03, -.06, 0]), add(e, [.06, -.17, -.02]), add(e, [.1, -.3, -.04]), [.62, .63, -2.13], [.63, .6, -2.05]], .032, 'trim', 7); k.at(.66, .6, -2.06, () => k.lathe([[0, 0], [.075, 0], [.08, .015], [.08, .5], [.07, .52], [0, .52]], { axis: 'z', m: 'trim', n: 14 }), [-.08, 0, 0])
    // on the slope of the rear fender: a box with the lamp, and the number below it
    const S = [0, .56, -.828]; put(k, [.8, .955, -1.79], S, () => { k.at(0, .05, 0, () => box(k, .19, .1, .2, { b: .012 })); if (s > 0) k.at(0, .1, .02, () => { k.lathe([[.045, 0], [.045, .03], [0, .034]], { m: 'trim', n: 12 }); pipe(k, [[-.055, 0, -.03], [-.055, .03, .05], [.055, .03, .05], [.055, 0, -.03]], .008) }) })
    put(k, [.78, .73, -1.945], S, () => { const o = [[-.16, -.09], [.16, -.09], [.16, .03], [.09, .09], [-.09, .09], [-.16, .03]]; k.at(0, .01, 0, () => k.loft([{ y: 0, p: o }, { y: .014, p: o }], { m: 'accent' })); const id = k.piece; k.at(0, .026, .042, () => stencil(k, no[0], .06, { m: 'ink', on: id })); k.at(0, .026, -.042, () => stencil(k, no[1], .056, { m: 'ink', on: id })) })
  })
  k.at(0, .62, -2.42, () => towHook(k, 1.1), [0, PI, 0])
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
export function sideLocker(k, z0, z1, y0, y1, x = .94, { split = .46, catches = 3 } = {}) {
  const c = (z0 + z1) / 2, l = z1 - z0, s = lerp(y0, y1, split); panel(k, [[x, y0, z0], [x, y0, z1], [x, y1 - .06, z1], [x, y1 - .06, z0]], { out: [1, 0, 0] }); panel(k, [[x, y1 - .06, z0], [x, y1 - .06, z1], [x - .16, y1 + .02, z1], [x - .16, y1 + .02, z0]], { out: [.3, 1, 0], hi: [0] }); for (const [z, d] of [[z0, -1], [z1, 1]]) panel(k, [[x, y0, z], [x, y1 - .06, z], [x - .16, y1 + .02, z], [x - .34, y0, z]], { out: [0, 0, d] }); panel(k, [[x, y0, z0], [x, y0, z1], [x - .34, y0, z1], [x - .34, y0, z0]], { out: [0, -1, 0], m: 'frame' })
  seam(k, [x, s, z0 + .01], [x, s, z1 - .01], [1, 0, 0], .014); for (let i = 0; i < catches; i++) k.at(x + .008, s, c + (catches > 1 ? i / (catches - 1) - .5 : 0) * l * .68, () => { box(k, .02, .11, .035, { m: 'metal', b: .004 }); k.at(.008, .03, 0, () => box(k, .02, .03, .05, { b: .004 })) })
}
/** The driver's visors, those in the slanting plates beside him, the strip over the joint, lifting eyes, the shovel, the doors under the fold with their boxes, the spare wheel at the right. look: the wheel. deep: the locker at the left reaches lower and has two drawers (222). */
export function lightSides(k, ids, h, { look = ringWheel, deep = false, wide = false } = {}) {
  const D = ids.driver, n = D.n, F = h.fold[1], at = (x, y) => [x, y, D.c[2] - (y - D.c[1]) * n[1] / n[2]]
  if (wide) put(k, at(.02, 1.485), n, () => visor(k, .46, .135, { open: true })); else { put(k, at(.17, 1.49), n, () => visor(k, .25, .125, { open: true })); put(k, at(-.18, 1.49), n, () => visor(k, .22, .11)) }
  bent(k, [[1.0, 1.6], [.92, 1.632], [.8, 1.628]], -.38, .38, .012, { wide: [[-.4, .4], [-.36, .36], [-.42, .42]] })
  k.mirror(s => {
    const f = ids.front[s > 0 ? 0 : 1], P = { n: f.n.map((v, i) => (i ? v : Math.abs(v))), c: f.c.map((v, i) => (i ? v : Math.abs(v))) }, on = (y, z, d) => onPlate(P, y, z, d)
    put(k, on(1.475, .775), P.n, () => visor(k, .25, .125, { open: wide && s < 0 }), [.15, 1, -.1])
    beam(k, add(h.roofM, [.012, -.01, 0]), add(h.fold, [.008, .012, 0]), .05, .02, { up: [.8, .6, 0], b: 0 }); if (s > 0) pipe(k, [on(1.545, .57, .0), on(1.57, .5, .05), add(h.roofM, [.035, .03, -.02]), [.8, 1.56, .2], [.81, 1.52, .14]], .012)
    for (const q of [on(1.3, 1.0), [.86, lerp(F, 1.585, .5), -.44]]) put(k, q, P.n, () => pipe(k, [[-.035, 0, 0], [-.03, .03, 0], [.03, .03, 0], [.035, 0, 0]], .009))
    // the shovel (left) and the axe (right) lie on the slanting plate
    if (s > 0) kit(k, on(1.24, 1.02, .008), P.n, () => tool(k, 'shovel', .66), sub(on(1.24, 1.02), on(1.44, .42)))
    // the door under the fold: it leans in with the plate; a box on it, two hinges behind
    const lo = [.6, .65], x = (y, d = 0) => lerp(lo[0], .95, (y - lo[1]) / (F - lo[1])) + d, W = unit([1, -(.95 - lo[0]) / (F - lo[1]), 0]), door = [[.33, F - .14], [.33, .7], [.86, .7], [.86, F - .33], [.62, F - .22]].map(([z, y]) => [x(y, .004), y, Math.min(z, .86)]); door.forEach((a, i) => seam(k, a, door[(i + 1) % door.length], W))
    k.at(x(.86, .06), .86, .58, () => { box(k, .2, .36, .3, { b: .012 }); k.at(.0, .19, 0, () => box(k, .22, .03, .32, { b: .006 })); k.at(.105, .1, 0, () => box(k, .015, .07, .04, { m: 'metal', b: .003 })) }); for (const y of [F - .22, .8]) put(k, [x(y, .004), y, .27], W, () => box(k, .12, .03, .09, { b: .008 }))
    // the little box behind the slope of the front fender
    k.at(.87, .94, .9, () => { k.loft([{ y: -.13, p: [[-.09, -.03], [.09, -.03], [.09, .05], [-.09, .05]] }, { y: .13, p: [[-.09, -.05], [.09, -.05], [.09, .18], [-.09, .18]] }, { y: .15, p: [[-.08, -.04], [.08, -.04], [.08, .17], [-.08, .17]], hi: true }], {}) })
    if (s > 0) {
      sideLocker(k, -.6, .1, deep ? .62 : .64, F - .06); if (deep) for (const z of [-.427, -.073]) { k.at(.775, .54, z, () => box(k, .33, .17, .345, { b: .008 })); k.at(.945, .57, z, () => box(k, .02, .06, .035, { m: 'metal', b: .003 })) }
      kit(k, [.8, .8, -.99], [0, .485, .875], () => tool(k, 'extinguisher', .7), [0, 1, -.5])
    } else {
      // the spare wheel stands in the bay between the fenders
      put(k, [.8, F - .42, -.2], [1, -.2, 0], () => k.at(0, 0, 0, () => look(k, .42, .19), [0, 0, PI / 2])); k.at(.62, F - .42, -.2, () => box(k, .2, .16, .16, { m: 'frame', b: .01 }))
      cable(k, [[-.09, 0, .12], [.0, .03, .05], [.09, .02, -.1], [.02, .02, -.3]].map(([a, , b]) => add([.8, .84, -1.02], [a, b * .875, -b * .485 + .02])), { r: .018, eyes: false })
    }
  })
}
/** Crosses on both sides and on the back. r: how large (m). */
export const lightCrosses = (k, ids, army, { r = .16, z = -.2 } = {}) => k.mirror(s => { const p = ids.side[s > 0 ? 0 : 1]; kit(k, [p.c[0], p.c[1], z].map((v, q) => v + p.n[q] * .002), p.n, () => painted(k, p.id, () => mark(k, army, r * M))) })
/** What is seen inside through the open turret: the floor, two seats, the wheel. */
const cabin = k => { k.at(0, .5, -.2, () => box(k, 1.05, .03, 1.7, { m: 'frame', b: .005 })); k.at(.1, .52, .28, () => seat(k, { h: .26, back: .4, w: .42 })); k.at(0, .52, -.6, () => seat(k, { h: .46, back: .22, w: .4 })); k.at(.1, 1.18, .72, () => steeringWheel(k, .19, { tilt: .7, column: .4 })) }

// ---------------------------------------------------------------- the turrets
/** The little turret of the Sd.Kfz. 221: seven plates no higher than a man's hand is long, and a machine gun in a slit. Its foot lies at y = 0, z = 0 is the middle. */
function turret221(k) {
  const low = [[.17, .64], [.64, .17], [.64, -.33], [.32, -.62]], high = [[.12, .44], [.48, .1], [.48, -.26], [.24, -.48]], h = .2, T = plateTurret(k, low, high, h, { slots: [[0, .1, .8]] })
  for (const l of [T.left, T.right]) for (const i of [1, 2]) put(k, add(l[i].c, l[i].n, .001), l[i].n, () => visor(k, i === 1 ? .24 : .2, .085, { frame: false }))
  return { T, low, high, h }
}
export { turret221 }

// Sd.Kfz. 221: a low wedge on four wheels, faceted plates that meet in one sharp fold, a tiny seven-sided turret like an open shield with one machine gun; wheels with a three-cornered hub plate, the spare wheel at the right side.
models['de-sdkfz-221'] = {
  family: 'de-leichter-spaehwagen', real: true, paint: GREY, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', dak = army === 'dak', camo = dak ? [patches({ size: 1.5, cover: .34, seed: 5, long: 1.5 })] : [], h = lightHull(1.27)
    roll(rig, [[.8, 1.4, .455, .2], [.8, -1.4, .455, .2]], plateWheel)
    rig.add('drive', null, k => real(k, () => under(k)))
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = lightCar(k, h); plain(k, () => cabin(k)); lightFenders(k); lightFront(k, ids, { no: '235774' }); lightRear(k, ids, h, { no: ['WH', '235774'] }); lightSides(k, ids, h, { look: plateWheel, wide: true }); lightCrosses(k, ids, army)
    })))
    const tur = rig.node(null, [0, RING.y * M, RING.z * M])
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { turret221(k) })))
    const g = rig.add('main', tur, k => real(k, () => k.at(0, .16, .2, () => mg34(k, { drum: false }))))
    rig.main = { ...g, mouth: [[0, .16 * M, .98 * M]] }
    return { tur }
  },
}

/** The turret of the Sd.Kfz. 222: ten flat plates, wider and taller than that of the 221, with slits for the cannon, the machine gun and the sight. screen: the wire mesh over it, 'shut', 'open' or none. Its foot lies at y = 0. */
export function turret222(k, { screen = 'shut' } = {}) {
  const low = [[.47, .69], [.73, .4], [.73, -.31], [.52, -.6], [.27, -.76]], high = [[.4, .53], [.59, .32], [.59, -.27], [.42, -.49], [.21, -.61]], h = .245, T = plateTurret(k, low, high, h, { slots: [[.07, .15, .78], [.345, .09, .74], [-.27, .05, .42]] })
  k.one(() => { for (const [x, w] of [[-.27, .11]]) put(k, [x, .07, .69 - .16 * .29], T.front.n, () => box(k, w, .02, .1, { b: .005 })) })
  for (const l of [T.left, T.right]) { const p = l[1]; k.mirror(s => { if ((s > 0) === (l === T.left)) { put(k, add(p.c, p.n, .001).map((v, i) => (i === 2 ? v - .08 : v)), p.n, () => { k.plate(rect(.27, .13, .03), .012, { b: .004 }); k.at(0, .012, -.005, () => { box(k, .17, .03, .06, { b: .008 }); k.at(0, .016, 0, () => brick(k, .12, .006, .014, { m: 'ink' })) }) }) } }) }
  k.mirror(() => put(k, add(T.left[3].c, T.left[3].n, .001), T.left[3].n, () => k.plate(rect(.17, .15, .02), .012, { b: .004 })))
  if (screen) k.mirror(() => {
    // each half: walls on the rim and a flat roof, a gap for the guns between them
    const H = .145, a = [.17, 0, .51], b = [.385, 0, .51], c = [.57, 0, .31], d = [.57, 0, -.27], e = [.17, 0, -.27], up = (p, i = .035) => [p[0] - (p[0] > .3 ? i : 0), H, p[2] - (p[2] > .2 ? i : 0)], draw = () => { for (const [p, q] of [[a, b], [b, c], [c, d]]) wireMesh(k, [p, q, up(q), up(p)]); wireMesh(k, [up(a), up(b), up(c), up(d), up(e)], { step: .08 }) }
    if (screen === 'shut') k.at(0, h + .012, 0, draw); else k.at(.58, h + .02, 0, () => k.at(-.58, 0, 0, draw), [0, 0, -1.7])
  })
  return { T, low, high, h }
}
// Sd.Kfz. 222: the same faceted car as the 221, but on it a broad ten-sided turret with a tent of wire mesh, out of which a long thin 2 cm cannon and a machine gun look; lockers down to the sill at the left, wheels with a flat round hub.
models['de-sdkfz-222'] = {
  family: 'de-leichter-spaehwagen', real: true, paint: YELLOW, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', dak = army === 'dak', camo = dak ? [patches({ size: 1.5, cover: .34, seed: 5, long: 1.5 })] : [patches({ size: 1.35, cover: .36, seed: 14, long: 1.3 }), patches({ size: 1.15, cover: .3, seed: 31, long: 1.2, m: 'trim' })], h = lightHull()
    roll(rig, [[.8, 1.4, .455, .2], [.8, -1.4, .455, .2]], ringWheel)
    rig.add('drive', null, k => real(k, () => under(k)))
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = lightCar(k, h); plain(k, () => cabin(k)); lightFenders(k); lightFront(k, ids); lightRear(k, ids, h); lightSides(k, ids, h, { deep: true }); lightCrosses(k, ids, army)
    })))
    const tur = rig.node(null, [0, RING.y * M, RING.z * M])
    rig.add('turret', tur, k => coat(k, { camo, off: [0, 0, 3] }, () => real(k, () => { turret222(k); kit(k, [-.3, .245, -.55], [0, 1, 0], () => aerial(k, .95, { r: .022 })) })))
    let m; const g = rig.add('main', tur, k => real(k, () => k.at(.07, .185, 0, () => { m = kwk38(k) }))); rig.add('secondary', tur, k => real(k, () => k.at(.345, .13, .22, () => mg34(k, { drum: false }))))
    rig.main = { ...g, mouth: [[.07 * M, .185 * M, m[2] * M]] }
    return { tur }
  },
}
