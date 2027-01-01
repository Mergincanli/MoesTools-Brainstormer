// The Austrian Saurer RK-7 that runs on tracks or on four wheels it can let down: Sd.Kfz. 254, the armoured observation car of the German artillery.
import { rect } from '../../shape.js'
import { lerp, sub, unit } from '../../forms.js'
import { onPlate, visor } from './de-leichter-spaehwagen.js'
import { mark } from './marks.js'
import { aerial, begin, coat, gear, oblong, patches, tool } from './armour.js'
import { M, beam, box, brick, kit, mg34, painted, panel, pipe, put, real, roll, seam, tire } from './rolling.js'
import { plate231, sign231 } from './de-sdkfz-231.js'

export const models = {}
const PI = Math.PI
/** The dark grey of the first years and the sand of Africa. */
const GREY = { main: '#69727a', frame: '#3c3d3e', trim: '#8a6a48', panel: '#59626a', metal: '#8b8d8c', rubber: '#2f2c29', glow: '#fff0c4', accent: '#f1ecdf', ink: '#15120f', glass: '#cfe0dc' }
const SAND = { main: '#c9ae7c', panel: '#a8977a', trim: '#8a6a48', frame: '#454037', metal: '#8d8779' }
const R = ([x, y, z]) => [-x, y, z], add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 18, ...o }), ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const left = p => ({ n: p.n.map((v, i) => (i ? v : Math.abs(v))), c: p.c.map((v, i) => (i ? v : Math.abs(v))), id: p.id })
/** The place at x and the height y on a plate that runs across the car, d in front of it; onDeck: at x and the length z on one that lies flat. */
const across = (P, x, y, d = .002) => [x, y + P.n[1] * d, P.c[2] - (y - P.c[1]) * P.n[1] / P.n[2] + P.n[2] * d], onDeck = (P, x, z, d = .002) => [x, P.c[1] - (z - P.c[2]) * P.n[2] / P.n[1] + P.n[1] * d, z + P.n[2] * d]

// ================================================================ the running gear
/** One link of its narrow track, in units: a bar across with pointed ends, two plates beside an open middle, a tooth inside. */
export const link254 = (k, w, p) => {
  const t = .03 * M; k.at(0, t * .55, 0, () => k.loft([{ y: -t * .3, p: [[-w / 2, 0], [-w * .36, -p * .2], [w * .36, -p * .2], [w / 2, 0], [w * .36, p * .2], [-w * .36, p * .2]] }, { y: t * .45, p: [[-w / 2, 0], [-w * .4, -p * .1], [w * .4, -p * .1], [w / 2, 0], [w * .4, p * .1], [-w * .4, p * .1]] }], { m: 'metal', low: false }))
  k.at(0, 0, 0, () => brick(k, w * .84, t * .6, p * .98, { m: 'frame', low: false })); k.loft([{ y: t * .33, p: rect(w * .2, p * .5) }], { m: 'ink', low: false }); k.at(0, 0, 0, () => k.loft([{ y: 0, p: [[-w * .12, p * .3], [-w * .12, -p * .3], [w * .12, 0]] }, { y: .062 * M, p: [[-w * .05, p * .07], [-w * .05, -p * .07], [w * .05, 0]] }], { m: 'metal', low: false }), [PI, 0, 0])
}
/** The closed wheel at each end of the track: a flat dished disc, a hub with a ring of 12 bolts. teeth: the drive wheel in front. */
const endWheel = teeth => (k, r) => {
  const h = .05 * M; lx(k, [[0, -h], [r * .96, -h], [r, -h * .7], [r, h * .7], [r * .95, h], [r * .84, h * .9], [r * .5, h * .5], [r * .46, h * .9], [r * .38, h * 1.0], [r * .22, h * .9], [r * .2, h * 1.25], [r * .1, h * 1.3], [0, h * 1.3]], { n: 24, hi: [3] })
  k.one(() => ring(12, a => k.at(h, Math.cos(a) * r * .33, Math.sin(a) * r * .33, () => lx(k, [[.016 * M, -.006 * M], [0, .018 * M]], { n: 5 })))); if (teeth) k.one(() => ring(26, a => k.at(0, Math.cos(a) * r, Math.sin(a) * r, () => k.loft([{ y: -.005 * M, p: rect(h * 1.1, .034 * M) }, { y: .028 * M, p: rect(h * .9, .012 * M) }], { m: 'metal', low: false }), [a, 0, 0])))
}
/** A roller: two rubber-tyred discs with a gap for the teeth, six holes. */
const roller = holes => (k, r) => {
  const e = v => v * M; lx(k, [[r * .3, e(-.07)], [r, e(-.066)], [r, e(-.03)], [r * .5, e(-.026)]], { m: 'rubber', n: 14 }); lx(k, [[r * .5, e(.026)], [r, e(.03)], [r, e(.064)], [r * .94, e(.072)], [r * .72, e(.072)]], { m: 'rubber', n: 16 })
  lx(k, [[r * .76, e(.07)], [r * .7, e(.074)], [r * .62, e(.05)], [r * .3, e(.05)], [r * .24, e(.072)], [0, e(.074)]], { n: 16 }); if (holes) k.one(() => ring(6, a => k.at(.0505 * M, Math.cos(a) * r * .46, Math.sin(a) * r * .46, () => lx(k, [[r * .085, 0], [0, .001 * M]], { n: 6, m: 'ink' }))))
}
/** The fine tread of its road tyres: narrow grooves that run across in a zigzag, and twice as many short cuts all along both shoulders. */
function tread254(k, r, h) {
  const on = (x, q, a) => [h * x, Math.cos(a) * q, Math.sin(a) * q], N = 36, step = PI * 2 / N, e = .0065 / r, X = [-.64, -.32, 0, .32, .64]; begin(k, 'ink')
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = (i + (j % 2 ? .28 : -.28)) * step, b = (i + (j % 2 ? -.28 : .28)) * step, m = (a + b) / 2; k.quad(on(X[j], r * 1.004, a - e), on(X[j], r * 1.004, a + e), on(X[j + 1], r * 1.004, b + e), on(X[j + 1], r * 1.004, b - e), [0, Math.cos(m), Math.sin(m)]) }
  for (const s of [1, -1]) for (let i = 0; i < N * 2; i++) { const a = (i / 2 - .28) * step, c = e * 1.15; for (const [x0, q0, x1, q1, n] of [[.66, 1.0, .875, .962, .35], [.875, .962, .985, .885, .8]]) k.quad(on(s * x0, r * q0, a - c), on(s * x0, r * q0, a + c), on(s * x1, r * q1, a + c), on(s * x1, r * q1, a - c), [s * n, Math.cos(a), Math.sin(a)]) }
}
/** The wheel for the road: a deep dish with a large domed hub and one six-sided nut. */
export function wheel254(k, r, w) {
  const h = w / 2, q = r * .585; tire(k, r, w, { tread: 'none', rim: .58 }); k.one(() => tread254(k, r, h))
  lx(k, [[q * .99, h * .55], [q * 1.05, h * .82], [q * 1.0, h * .9], [q * .92, h * .72], [q * .87, h * .1], [q * .72, h * .0], [q * .68, h * .05], [q * .63, h * .42], [q * .5, h * .72], [q * .32, h * .88], [0, h * .92]], { m: 'main', n: 22, hi: [1] }); k.at(h * .9, 0, 0, () => lx(k, [[.036, 0], [.034, .022], [.02, .026], [0, .026]], { n: 6 }))
  k.at(h * .02, q * .55, q * .56, () => lx(k, [[.02, 0], [0, .002]], { n: 8, m: 'ink' })); lx(k, [[0, -h * .5], [q, -h * .7]], { m: 'frame', n: 10 })
}
/** A coil spring from a to b: thick rings on a rod between two cups. */
const coil = (k, a, b, n, r = .058) => { const d = unit(sub(b, a)), l = Math.hypot(...sub(b, a)), P = [[0, -.02], [r * 1.05, -.02], [r * 1.05, .012]]; for (let i = 0; i < n; i++) { const y = .02 + (i + .5) * (l - .04) / n, e = (l - .04) / n; P.push([r * .72, y - e * .46], [r, y]) } P.push([r * .74, l - .02], [r * 1.05, l - .012], [r * 1.05, l + .02], [0, l + .02]); put(k, a, d, () => k.lathe(P, { n: 10 })) }
/** What carries the wheels, for the left side, in metres: the long beam outside the track, arms, springs and damper cylinders. */
function legs254(k) {
  const X = .79; k.at(X, .385, 0, () => box(k, .028, .115, 1.5, { b: .008 })); for (const z of [.68, .215, -.68]) k.at(X + .012, .385, z, () => lx(k, [[.034, 0], [.034, .014], [.024, .016], [.024, .03], [0, .03]], { n: 6 }))
  for (const z of [.2, -.66]) { for (const s of [1, -1]) { beam(k, [X, .44, z + s * .2], [X, .59, z + s * .13], .03, .03, { b: 0 }); beam(k, [X, .44, z + s * .03], [X, .59, z + s * .13], .03, .03, { b: 0 }) } k.at(X, .6, z, () => k.lathe([[0, -.19], [.05, -.19], [.056, -.17], [.056, .17], [.05, .19], [0, .19]], { axis: 'z', n: 11, hi: [3] })) }
  k.at(.66, .66, 0, () => k.lathe([[0, -.95], [.032, -.95], [.032, .5], [.05, .52], [.05, .6], [0, .6]], { axis: 'z', n: 8, m: 'main' })); k.at(.7, .72, -.05, () => box(k, .06, .12, .12, { b: .008 }))
  // in front: the arm runs from the end of the beam to the hub, a lever before it, the spring above
  beam(k, [X, .39, .72], [.84, .47, 1.2], .05, .1, {}); beam(k, [.84, .5, 1.2], [.80, .62, 1.56], .1, .07, {}); beam(k, [.84, .42, 1.2], [.80, .47, 1.5], .07, .05, {}); k.at(.84, .473, 1.208, () => lx(k, [[.07, -.04], [.07, .1]], { n: 10 })); beam(k, [.5, .473, 1.208], [.9, .473, 1.208], .07, .07, { m: 'frame', b: 0 })
  coil(k, [.825, .645, .745], [.825, .785, .415], 8); beam(k, [.8, .74, .37], [.8, .84, .47], .05, .03, { b: 0 }); beam(k, [.5, .83, .41], [.83, .8, .41], .05, .05, { b: 0 })
  // behind: a cast arm from its pivot forward to the hub, a steep spring
  beam(k, [.78, .39, -1.77], [.785, .47, -1.21], .05, .12, {}); k.at(.79, .39, -1.775, () => lx(k, [[.055, -.03], [.055, .02], [.034, .022], [.034, .045], [0, .045]], { n: 12 })); beam(k, [.5, .473, -1.208], [.82, .473, -1.208], .07, .07, { m: 'frame', b: 0 })
  coil(k, [.82, .56, -1.655], [.82, .955, -1.83], 9); beam(k, [.5, .97, -1.84], [.84, .97, -1.84], .07, .03, { b: 0 }); beam(k, [.80, .42, -1.74], [.81, .55, -1.66], .05, .04, { b: 0 })
}
/** Tracks and wheels of the Sd.Kfz. 254; down: it stands on its wheels and the tracks hang free. */
export function gear254(rig) {
  const m = v => v * M; gear(rig, { half: m(.643), w: m(.245), pitch: m(.0705), in: m(.03), link: link254, road: [{ at: [.91, .43, -.05, -.455, -.946, -1.56].map(m), y: m(.365), r: m(.15), look: roller(true) }], sprocket: { at: [1.61, .69].map(m), r: m(.285), look: endWheel(true) }, idler: { at: [-2.16, .645].map(m), r: m(.265), look: endWheel(false) }, rollers: { at: [[.68, .89], [-.29, .89], [-1.41, .895]].map(p => p.map(m)), r: m(.1), look: roller(true) }, sag: .012 })
  roll(rig, [[.91, 1.208, .473, .2], [.805, -1.208, .473, .2]], wheel254, { steer: 0 }); rig.add('drive', null, k => real(k, () => k.mirror(() => legs254(k))))
}

// ================================================================ the hull
/** The corners of the left half of the hull, [x, y, z] in metres, from the plan; y = 0 is the road under the wheels, z = 0 the middle between them. */
export const H254 = { roofF: [.56, 1.955, .65], plate: [.695, 1.727, .827], bend: [.59, 1.69, 1.19], hood: [.49, 1.506, 1.86], foldF: [.69, 1.389, 1.626], fold: [.92, 1.715, .09], foldR: [.92, 1.72, -1.583], roof: [.75, 1.96, .095], roofR: [.75, 1.967, -1.687], lowF: [.524, 1.137, 1.70], low: [.535, 1.137, .09], foot: [.495, 1.137, -1.94], tail: [.49, .82, -2.037] }
/** The hull: a flat roof, sides that lean in above and below one fold, a hood that falls to the nose, the apron before it, a box for the engine at the left. Returns its plates. */
export function hull254(k, h = H254) {
  const ids = { front: [], side: [], low: [], lowF: [] }, flat = (a, b, o) => panel(k, [a, b, R(b), R(a)], o)
  k.mirror(s => {
    ids.front.push(panel(k, [h.roof, h.fold, h.foldF, h.hood, h.bend, h.plate, h.roofF], { hi: [0, 1] })); ids.side.push(panel(k, [h.roof, h.roofR, h.foldR, h.fold], { hi: [0, 2] })); panel(k, [h.roofR, h.foldR, h.foot], { out: [1, 0, -1], hi: [0] })
    ids.low.push(panel(k, [h.fold, h.foldR, h.foot, h.low], { out: [1, -.6, 0] })); ids.lowF.push(panel(k, [h.foldF, h.fold, h.low, h.lowF], { out: [1, -.6, 0] }))
    // the tub between the tracks
    panel(k, [h.lowF, h.foot, [.49, 1.1, -1.94], [.49, 1.1, 1.72]], { out: [1, -.3, 0] }); panel(k, [[.49, 1.1, 1.86], [.49, 1.1, -1.95], [.49, .82, -2.04], [.48, .48, -2.04], [.48, .44, -1.9], [.48, .44, 1.5], [.49, .62, 1.78], [.49, .8, 1.88]], { out: [1, 0, 0] }); beam(k, [.5, .83, 1.3], [.5, .83, -1.95], .03, .035, { b: 0 })
  })
  ids.roof = panel(k, [h.roofF, h.roof, h.roofR, R(h.roofR), R(h.roof), R(h.roofF)], { out: [0, 1, 0] }); ids.plate = flat(h.roofF, h.plate, { out: [0, .5, 1], hi: [3] }); ids.hoodR = flat(h.plate, h.bend, { out: [0, 1, .1] }); ids.hood = flat(h.bend, h.hood, { out: [0, 1, .3] })
  ids.back = panel(k, [R(h.roofR), h.roofR, h.foot, h.tail, R(h.tail), R(h.foot)], { out: [0, .3, -1], hi: [0] })
  flat([.49, 1.1, 1.86], [.49, .8, 1.88], { out: [0, 0, 1] }); flat([.49, .8, 1.88], [.49, .62, 1.78], { out: [0, -.4, 1] }); flat([.49, .62, 1.78], [.48, .44, 1.5], { out: [0, -.6, 1] }); flat([.48, .44, 1.5], [.48, .44, -1.9], { out: [0, -1, 0], m: 'frame' }); flat([.48, .48, -2.04], [.48, .44, -1.9], { out: [0, -1, -.3], m: 'frame' })
  // the apron: a wide flat plate, its ends bent back to the hull, a lip below
  ids.apron = panel(k, [[-.485, 1.487, 1.945], [.485, 1.487, 1.945], [.515, 1.065, 2.06], [-.515, 1.065, 2.06]], { out: [0, .2, 1], th: .014, hi: [0] })
  k.mirror(() => {
    const a = [0, 1.487, 1.945], b = [.485, 1.487, 1.945], c = [.69, 1.40, 1.655], A = [0, 1.065, 2.06], B = [.515, 1.065, 2.06], C = [.69, 1.12, 1.74]
    panel(k, [b, c, C, B], { out: [1, 0, .6], th: .014, hi: [0] }); panel(k, [A, B, [.49, 1.03, 1.9], [0, 1.03, 1.92]], { out: [0, -1, .3], th: .012 }); panel(k, [a, b, h.hood, [0, h.hood[1], h.hood[2]]], { out: [0, 1, 0], th: .012 }); panel(k, [b, c, h.foldF, h.hood], { out: [.4, 1, 0], th: .012 })
  })
  // the engine box under the fold at the left: upright outside, open to the track below
  const f = z => mix(h.fold, h.foldF, (h.fold[2] - z) / (h.fold[2] - h.foldF[2])), d = p => [p[0], 1.137, p[2]], t1 = f(1.337), t2 = f(.4); ids.box = panel(k, [t1, t2, d(t2), d(t1)], { out: [1, 0, .1], hi: [1] }); panel(k, [t1, d(t1), [.545, 1.137, 1.69], h.foldF], { out: [1, 0, .6] }); panel(k, [t2, d(t2), [.53, 1.137, .38]], { out: [0, 0, -1] }); panel(k, [d(t1), d(t2), [.53, 1.137, .38], [.53, 1.137, 1.69]], { out: [0, -1, 0] })
  return ids
}
/** A lid with round corners on a plate (see put), w x l, with its dark joint and hinge blocks at the places [x, z, turn]. */
const lidOn = (k, w, l, r, hinges = [], h = .014) => { k.loft([{ y: 0, p: oblong(w + .014, l + .014, r) }, { y: .003, p: oblong(w + .014, l + .014, r) }], { m: 'ink' }); k.loft([{ y: .002, p: oblong(w, l, r) }, { y: h, p: oblong(w - .008, l - .008, r) }], {}); for (const [x, z, a = 0] of hinges) k.at(x, h + .012, z, () => { brick(k, .075, .024, .05); k.at(0, .016, 0, () => brick(k, .085, .014, .016)) }, [0, a, 0]) }
/** Roof, front and back: lids, visors, door, lamps, rods, hooks, number. open: the driver's flap stands up. */
export function fittings254(k, ids, { no = '616658', open = true } = {}) {
  const { roof: Q, plate: F, back: B, hood: H } = ids, top = (x, z, fn) => put(k, onDeck(Q, x, z), Q.n, fn, [0, 0, 1])
  // the round lid in two halves, off the middle to the right, and the square one behind
  top(-.26, -.464, () => { k.lathe([[.405, 0], [.36, .04], [.34, .046], [.335, .04]], { n: 26, hi: [1] }); k.lathe([[.335, .04], [.33, .05], [0, .056]], { n: 26 }); k.at(0, .05, 0, () => { seam(k, [0, .004, -.32], [0, .004, .32], [0, 1, 0], .012); for (const s of [1, -1]) k.at(s * .25, .012, 0, () => { box(k, .05, .025, .16, { b: .006 }); k.at(-s * .03, .012, 0, () => brick(k, .06, .02, .06)) }); k.at(.0, .004, .0, () => k.at(.13, 0, -.02, () => lidOn(k, .15, .22, .04, [[0, .12], [0, -.12]], .01))) }, [0, -.79, 0]) })
  top(0, -1.315, () => { lidOn(k, .64, .44, .05, [[.32, .12, PI / 2], [.32, -.12, PI / 2], [-.32, .12, PI / 2], [-.32, -.12, PI / 2]]); k.at(0, .016, 0, () => brick(k, .05, .012, .43)) })
  // the driver sits at the right: his flap, and the lid in the hood beside it
  put(k, across(F, -.285, 1.845), F.n, () => visor(k, .42, .125, { open })); put(k, onDeck(H, .255, 1.36), H.n, () => lidOn(k, .385, .52, .07, [[.11, .26], [-.11, .26], [.11, -.26], [-.11, -.26]]), [0, 0, 1])
  put(k, onDeck(H, 0, 1.83), H.n, () => brick(k, .94, .03, .04), [0, 0, 1]); k.at(0, 1.5, 1.91, () => brick(k, .72, .012, .05, { m: 'ink' })); k.at(0, .905, 1.895, () => put(k, [0, 0, 0], [0, 0, 1], () => plate231(k, ['WH-' + no], .5, .1)))
  k.mirror(s => {
    const P = left(ids.side[s > 0 ? 0 : 1]), L = left(ids.front[s > 0 ? 0 : 1]); put(k, onPlate(P, 1.828, -.5), P.n, () => visor(k, .29, .12, { frame: false }), [0, 1, 0]); if (s < 0) put(k, onPlate(L, 1.815, .43), L.n, () => visor(k, .3, .13, { frame: false }), [0, 1, -.1])
    // the arm that gives the turn, upright at the fold
    k.at(.905, 1.835, .12, () => { box(k, .05, .25, .055, { m: 'panel', b: .008 }); for (const y of [.09, -.05]) beam(k, [0, y, 0], [-.11 + y * .3, y, 0], .025, .025, { b: 0 }) })
    // lamp on a bent pipe, and the long rod with a white ball; at the left the rod has a mirror
    k.at(.72, 1.352, 1.845, () => { k.lathe([[0, -.15], [.05, -.14], [.1, -.085], [.122, -.01], [.124, .012], [.112, .018]], { axis: 'z', n: 18, hi: [4] }); k.lathe([[.112, .01], [.06, .028], [0, .034]], { axis: 'z', n: 18, m: s < 0 ? 'glass' : 'panel' }) }); pipe(k, [[.72, 1.24, 1.8], [.72, 1.12, 1.79], [.68, 1.09, 1.8], [.6, 1.13, 1.86]], .017, 'main', 6)
    pipe(k, [[.56, 1.49, 1.79], [.585, 1.6, 1.785], [.64, 1.672, 1.785], [1.12, 1.68, 1.785]], .011, 'main', 6); k.at(1.135, 1.68, 1.785, () => k.lathe([[0, -.032], [.027, -.018], [.032, 0], [.027, .018], [0, .032]], { n: 9, m: 'accent', soft: true })); if (s > 0) k.at(.98, 1.68, 1.77, () => { k.lathe([[0, -.02], [.06, -.012], [.076, .004], [.07, .01], [0, .01]], { axis: 'z', n: 14, hi: [2] }) })
    // open hooks under the apron and at the tail
    pipe(k, [[.44, 1.0, 1.88], [.44, 1.03, 1.98], [.44, .98, 2.05], [.44, .9, 2.03], [.44, .88, 1.96], [.44, .92, 1.93]], .022, 'main', 7)
  })
  k.at(.6, 1.12, 1.98, () => { k.at(0, 0, -.03, () => brick(k, .1, .03, .06)); k.lathe([[.018, 0], [.018, .09], [.03, .1], [.03, .12], [0, .12]], { n: 8 }); k.at(0, .12, .0, () => { k.lathe([[0, 0], [.07, .004], [.085, .02], [.075, .045], [.03, .055], [0, .055]], { n: 14, hi: [2] }); k.at(0, .01, .07, () => brick(k, .1, .012, .05)) }) })
  // the back: a door in two leaves under a rain strip, a flap in the right leaf, the number on the left one
  put(k, across(B, 0, 1.33), B.n, () => {
    k.at(0, 0, 0, () => lidOn(k, .8, .98, .1)); seam(k, [0, .014, -.49], [0, .014, .49], [0, 1, 0], .013); for (const x of [.4, -.4]) for (const z of [.37, -.37]) k.at(x, .018, z, () => { k.loft([{ y: -.018, p: oblong(.15, .08, .036) }, { y: .014, p: oblong(.14, .07, .034), hi: true }], {}); k.at(0, .018, 0, () => brick(k, .03, .03, .1)) })
    k.at(0, .03, .545, () => brick(k, .9, .07, .016)); for (const s of [1, -1]) k.at(s * .47, .03, .533, () => brick(k, .07, .07, .016), [0, s * .4, 0])
    k.at(-.21, .014, .33, () => { lidOn(k, .24, .15, .035, [[.055, .07], [-.055, .07]]) }); k.at(-.09, .024, -.02, () => k.lathe([[.016, -.01], [.016, .012], [0, .014]], { n: 8, m: 'metal' }))
  }, [0, 1, 0])
  put(k, across(B, .155, 1.06, .016), B.n, () => { const T = [[-.15, -.1], [.15, -.1], [.15, .0], [.07, .1], [-.07, .1], [-.15, .0]]; k.loft([{ y: 0, p: T }, { y: .008, p: T }], { m: 'accent' }); const id = k.piece; k.at(0, .008, 0, () => number(k, no, id)) }, [0, 1, 0])
  // lamps on brackets beside the door, the frame under the back with its lower beam
  k.mirror(s => { beam(k, [.44, 1.09, -1.97], [.67, 1.09, -1.97], .04, .05, { b: 0 }); beam(k, [.65, 1.1, -1.97], [.65, 1.24, -1.99], .03, .03, { b: 0 }); k.at(.65, 1.275, -1.99, () => (s > 0 ? (box(k, .18, .075, .06, { b: .01 }), k.one(() => { for (const x of [-.06, -.02, .02, .06]) k.at(x, 0, -.032, () => brick(k, .026, .045, .006, { m: 'glow' })) })) : (k.lathe([[0, .05], [.06, .03], [.066, -.02], [.06, -.03], [0, -.03]], { axis: 'z', n: 14, hi: [2] }), k.at(0, 0, -.032, () => brick(k, .07, .03, .006, { m: 'trim' })))))
    panel(k, [[.48, .8, -2.03], [.48, .8, -2.12], [.48, .66, -2.33], [.48, .47, -2.33], [.48, .47, -2.03]], { out: [1, 0, 0], th: .02 }); pipe(k, [[.36, .8, -2.06], [.36, .84, -2.13], [.36, .80, -2.2], [.36, .73, -2.19], [.36, .72, -2.1]], .016, 'main', 6) })
  k.at(0, .815, -2.07, () => box(k, .98, .025, .11, { b: .005 })); k.at(0, .6, -2.05, () => brick(k, .94, .36, .02, { m: 'frame' })); k.at(0, .49, -2.31, () => box(k, .98, .06, .05, { b: .008 })); k.at(0, .47, -2.17, () => brick(k, .94, .02, .28, { m: 'frame' }))
}
/** WH over the figures on the small plate of the back. */
const number = (k, no, id) => { k.at(0, 0, .045, () => sign231(k, 'WH', .05, { on: id })); k.at(0, 0, -.05, () => sign231(k, no, .07, { on: id, fit: .27 })) }
/** What hangs on the sides. Left: shovel and crowbar over the engine box, the silencer with its pipes, a flat shield over it, the folding aerial with its rest. Right: the engine hatch, axe and crank. */
export function sides254(k, ids, { rod = true } = {}) {
  const L = left(ids.front[0]), S = left(ids.side[0]), W = left(ids.lowF[1]), V = left(ids.low[1]), along = unit(sub(H254.fold, H254.foldF))
  kit(k, onPlate(L, 1.585, .98, .014), L.n, () => tool(k, 'shovel', .88), along.map(v => -v)); { const a = onPlate(L, 1.455, 1.42, .025), b = onPlate(L, 1.66, .46, .025); pipe(k, [a, b], .013, 'metal', 6); for (const t of [.18, .8]) put(k, mix(a, b, t), L.n, () => brick(k, .03, .035, .05), along) }
  k.at(.735, 1.254, 0, () => { k.lathe([[.028, .42], [.028, -.06], [.04, -.065], [.04, -.085], [.08, -.09], [.092, -.1], [.092, -.57], [.08, -.58], [.04, -.585], [.04, -.61], [.028, -.615], [.028, -1.62]].reverse(), { axis: 'z', n: 14, m: 'panel' }) }); pipe(k, [[.735, 1.254, -1.6], [.74, 1.25, -1.7], [.775, 1.235, -1.78], [.84, 1.21, -1.81]], .028, 'panel', 8)
  k.at(.735, 1.4, -.33, () => box(k, .11, .03, .66, { b: .009 })); beam(k, [.66, 1.25, -1.43], [.75, 1.3, -1.43], .03, .05, { b: 0 }); beam(k, [.60, 1.2, -.33], [.72, 1.17, -.33], .05, .03, { b: 0 })
  if (rod) kit(k, [.845, 1.84, -1.44], [0, 1, 0], () => { k.at(0, 0, 0, () => aerial(k, 1.6 * M, { r: .018 }), [0, 0, 0], 1.25) }); k.at(.815, 1.825, -1.44, () => brick(k, .12, .03, .12))
  { const z0 = .66, z1 = .03, y = 1.925, X = .87; k.at(X, y, (z0 + z1) / 2, () => box(k, .03, .05, z0 - z1, { b: .006 })); for (const z of [.62, .1]) beam(k, [X, y, z], [lerp(.72, .8, (.62 - z) / .52) - .06, y - .03, z], .025, .03, { b: 0 }) }
  // the right side, drawn as if it lay at the left and mirrored
  k.at(0, 0, 0, () => {
    const E = [[.845, 1.47], [.80, 1.515], [.30, 1.62], [.245, 1.59], [.235, 1.24], [.29, 1.18], [.78, 1.18], [.845, 1.24]].map(([z, y]) => onPlate(W, y, z)); k.one(() => E.forEach((a, i) => seam(k, a, E[(i + 1) % 8], W.n, .013))); for (const z of [.7, .36]) put(k, onPlate(W, 1.185, z), W.n, () => { brick(k, .09, .03, .05); k.at(0, .018, 0, () => brick(k, .1, .014, .016)) }, [0, 1, 0]); put(k, onPlate(W, 1.48, .33), W.n, () => brick(k, .05, .025, .02, { m: 'metal' }), [0, 1, 0])
    kit(k, onPlate(V, 1.60, -.42, .014), V.n, () => tool(k, 'axe', .9), [0, 0, 1]); const c = (z, y) => onPlate(V, y, z, .025); pipe(k, [c(-1.27, 1.46), c(-1.02, 1.45), c(-.96, 1.42), c(-.95, 1.28), c(-.92, 1.25), c(-.26, 1.25)], .013, 'metal', 6); for (const [z, y] of [[-1.25, 1.46], [-.88, 1.25], [-.26, 1.25]]) put(k, c(z, y), V.n, () => brick(k, .05, .04, .04))
  }, [0, 0, 0], [-1, 1, 1])
}
/** The frame aerial: one tube around the roof, its front bar bent down, on four posts with sleeves. */
export function frame254(k) {
  const y = 2.28, x = .67, P = s => [[0, 2.19, .645], [s * .40, 2.19, .645], [s * .49, 2.197, .625], [s * .55, 2.215, .56], [s * .63, 2.262, .33], [s * x, y, .17], [s * x, y, -1.45], [s * (x - .03), y, -1.55], [s * (x - .1), y, -1.595], [0, y, -1.6]]; for (const s of [1, -1]) k.tube(P(s), .0165, { m: 'main', n: 7, step: 3 })
  k.mirror(() => { for (const z of [.163, -1.43]) k.at(x - .01, 1.962, z, () => k.lathe([[.055, 0], [.055, .01], [.032, .014], [.032, .085], [.022, .09], [.022, y - 1.985], [.028, y - 1.98], [.028, y - 1.94], [0, y - 1.935]], { n: 9 })) })
}

// Sd.Kfz. 254 of the Afrika Korps, 1941-42, on its wheels with the tracks free: a closed box with the frame aerial on its roof, the plain cross on its nose, spare links above it. In grey: a car of an armoured artillery regiment with crosses on its sides and back.
models['de-sdkfz-254-observation'] = {
  family: 'de-sdkfz-254', real: true, paint: GREY, paints: { dak: SAND },
  build(rig, u) {
    const army = u.army ?? 'de', dak = army === 'dak', camo = dak ? [patches({ size: .9, cover: .26, seed: 8, long: 1.2 })] : []; gear254(rig)
    rig.add('body', null, k => coat(k, { camo }, () => real(k, () => {
      const ids = hull254(k); fittings254(k, ids, { no: dak ? '616663' : '616658' }); sides254(k, ids); frame254(k); const cross = (p, n, r, id, up) => kit(k, p, n, () => painted(k, id, () => k.at(0, 0, 0, () => mark(k, army, r * M), [0, 0, 0], [1, .2, 1])), up)
      if (dak) { cross(across(ids.apron, 0, 1.28), ids.apron.n, .15, ids.apron.id, [0, 1, 0]); k.at(0, 1.515, 1.925, () => { for (let i = 0; i < 13; i++) k.at((i - 6) * .0705, 0, 0, () => k.at(0, 0, 0, () => link254(k, .2 * M, .0705 * M), [PI, PI / 2, 0], 1 / M)) }) }
      else { k.mirror(s => { const V = left(ids.low[s > 0 ? 0 : 1]); cross(onPlate(V, 1.47, -.72, .003), V.n, .17, V.id, [0, 1, 0]) }); cross(across(ids.back, .05, 1.47, .018), ids.back.n, .15, undefined, [0, 1, 0]) }
    })))
    const at = [-.26 * M, 2.14 * M, -.06 * M], tur = rig.node(null, at); let m; const g = rig.add('main', tur, k => real(k, () => { k.lathe([[.05, -.17], [.05, -.15], [.02, -.13], [.02, -.03], [0, -.03]], { n: 9, m: 'frame' }); k.at(0, .0, -.3, () => { m = mg34(k, { drum: true, bipod: true }) }) }))
    rig.main = { ...g, mouth: [[0, 0, (m[2] - .3) * M]] }
    return { tur }
  },
}
