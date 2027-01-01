// The Cromwell family, from museum pieces and photographs of 1944: Cromwell IV and the command tank. z = 0 is the middle of the turret ring; 1.7 units are a metre.
import { ShapeUtils, Vector2 } from 'three'
import { rect } from '../../shape.js'
import { cross, dot, lerp, skin, sub } from '../../forms.js'
import * as A from './armour.js'
import { beam, bent, pack, painted, panel } from './rolling.js'

export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** The dark olive green of British vehicles from 1944 on. trim: canvas and wood. */
export const GREEN = { main: '#5c6340', frame: '#40432f', trim: '#a48d5c', panel: '#2f3128', metal: '#857f6e', rubber: '#393836', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// ---------------------------------------------------------------- small shapes that other British vehicles can use
/** A solid between two outlines of corners [x, y, z]: for every block with slanted sides. */
export const solid = (k, a, b, m = 'main') => skin(k, [a, b], { m })
/** An outline [[x, y]...] pulled along Z from z0 to z1. */
export const pull = (k, P, z0, z1, m = 'main') => skin(k, [P.map(([x, y]) => [x, y, z0]), P.map(([x, y]) => [x, y, z1])], { m })
/** The big bolt with its cone that holds the armour of British turrets. Y points out. r: how wide. */
export const boss = (k, r = .125) => k.lathe([[r, 0], [r * .9, r * .36], [r * .62, r * .46], [r * .58, r * .95], [0, r * 1.18]], { n: 7 })
/** A mark painted on a plate, white: 'triangle' (A squadron), 'square' (B), 'circle' (C), 'diamond' (headquarters). m: its colour. on: the id of the plate below. */
export const squadron = (k, form, r = .2, { on, w = r * .26, m = 'accent' } = {}) => painted(k, on, () => k.one(() => {
  const n = { triangle: 3, square: 4, circle: 14, diamond: 4 }[form], from = form === 'square' ? PI / 4 : 0, P = (q, i) => [Math.sin(from + i / n * PI * 2) * q, .012, Math.cos(from + i / n * PI * 2) * q], s = r - w / Math.cos(PI / n)
  A.begin(k, m); for (let i = 0; i < n; i++) k.quad(P(r, i), P(r, i + 1), P(s, i + 1), P(s, i), [0, 1, 0])
}))
const SIGNS = { T: '04-24 14-10', C: '24-04-00-20', c: '23-14-03-01-10-21', M: '00-04-12-24-20', K: '04-00 24-02-20', L: '04-00-20', Z: '04-24-00-20', H: '00-04 24-20 02-22', P: '00-04-24-22-02', D: '00-04-14-22-20-00', '/': '00-24', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-12-21-10-00', 6: '24-04-00-20-22-02', 7: '04-24-10', U: '04-00-20-24', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22', N: '00-04-20-24', E: '24-04-00-20 02-12', R: '00-04-24-22-02 12-20', W: '04-00-12-20-24' }
/** The number of a British or Canadian vehicle in painted figures, h high, on a surface with +Z up: T (tracked), CT (Canadian), L (lorry), Z, H, M, the digits and a full stop, which takes less room. on: the id of the plate below. back: a dark field behind it. */
export function serial(k, text, h = .2, { m = 'accent', on, back } = {}) {
  const u = h / 4, w = h * .17, step = 3.1 * u, all = [...text], way = k.m.determinant() < 0 ? -1 : 1, at = [0]; for (const c of all) at.push(at[at.length - 1] + (c === '.' ? .42 : 1) * step); const W = at[all.length]
  painted(k, on, () => k.one(() => {
    if (back) { A.begin(k, back === true ? 'ink' : back); const a = W / 2 + h * .2, b = h * .78; k.quad([-a, .006, b], [a, .006, b], [a, .006, -b], [-a, .006, -b], [0, 1, 0]) }
    A.begin(k, m); all.forEach((c, i) => { const x0 = W / 2 - at[i] - u * .55; if (c === '.') { const x = (x0 - u * .1) * way, z = -2 * u, r = w * .62; k.quad([x - r, .014, z + r], [x + r, .014, z + r], [x + r, .014, z - r], [x - r, .014, z - r], [0, 1, 0]); return } for (const l of (SIGNS[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .014, z]), [0, 1, 0]) } } })
  }))
}
/** The class of the bridge a vehicle may cross: black figures on a yellow disc. */
export const bridgeClass = (k, text, r = .17, { on } = {}) => painted(k, on, () => k.one(() => { A.begin(k, 'glow'); for (let i = 0; i < 16; i++) { const P = j => [Math.sin(j / 8 * PI) * r, .006, Math.cos(j / 8 * PI) * r]; k.tri([0, .006, 0], P(i), P(i + 1), [0, 1, 0]) } serial(k, text, r * .95, { m: 'ink' }) }))
/** The mirror on a stalk, or a wing marker: a rod with a ball. */
export const stalk = (k, h = .5) => { k.lathe([[.03, 0], [.02, h], [0, h]], { n: 5, m: 'frame' }); k.at(0, h, 0, () => k.lathe([[0, -.05], [.05, -.02], [.05, .03], [0, .06]], { n: 7, m: 'main' })) }

// ---------------------------------------------------------------- the running gear
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 17, ...o })
/** The big Christie wheel of the late cruiser tanks: two rubber tyres with a gap for the guides, a deep dish with a ring of bolts and a domed hub. */
export function cruiserWheel(k, r, { w = .64, gap = .15 } = {}) {
  const h = w / 2, a = (w - gap) / 2, q = r - .1
  lx(k, [[q, h - a], [r, h - a], [r, h - .02], [q, h]], { m: 'rubber' }); lx(k, [[q, -h], [r, -h], [r, -h + a], [q * .5, -h + a]], { m: 'rubber', n: 14 }); lx(k, [[0, -h + .01], [q, -h + .01]], { m: 'frame', n: 12 })
  lx(k, [[q, h - .01], [q - .05, h - .01], [q - .1, h - .13], [r * .6, h - .2], [r * .36, h - .2], [r * .32, h - .1], [r * .2, h - .06], [r * .17, h + .05], [0, h + .08]], { hi: [0, 6] })
  A.studs(k, 8, r * .47, h - .21, .034); A.studs(k, 6, r * .25, h - .09, .026, 'main', .3)
}
/** The drive wheel of the family: two toothed rings, bolted on between the teeth, on a drum whose face has eight large holes around the hub. r = .56. */
export function cruiserSprocket(k) {
  for (const x of [.2, -.2]) { k.one(() => ring(23, t => k.at(x, Math.cos(t) * .55, Math.sin(t) * .55, () => k.loft([{ y: -.03, p: rect(.07, .11) }, { y: .11, p: rect(.06, .05) }], { low: false, top: false }), [t, 0, 0]))) }
  lx(k, [[0, -.24], [.55, -.24], [.55, -.16]], { n: 14 }); lx(k, [[.4, -.16], [.4, .14], [.55, .15], [.56, .24], [.41, .25], [.39, .17], [.21, .17], [.2, .24], [.14, .27], [.12, .35], [0, .36]], { hi: [3, 7] })
  A.studs(k, 8, .17, .245, .026, 'main', .39); A.studs(k, 23, .485, .242, .02, 'main', PI / 23); k.one(() => ring(8, t => k.at(.172, Math.cos(t) * .3, Math.sin(t) * .3, () => lx(k, [[.062, .01], [0, .01]], { n: 9, m: 'ink' })), .2))
}
/** Cromwell, Centaur, Comet and Challenger (long: how much longer the Challenger's is): five big wheels that carry the upper run too, the drive wheel at the back. wheel: how one looks. */
export const cruiserGear = (rig, { z = 0, w = .6, half = 2.12, at = [2.65, 1.1, -.6, -2.24, -3.69], wheel = cruiserWheel } = {}) => A.gear(rig, {
  half, w, pitch: .19, in: .055, link: A.castLink({ guides: 1, pockets: 2, high: .09 }), rest: at, sag: .022,
  road: [{ at: at.map(q => q + z), y: .82, r: .672, look: k => wheel(k, .672) }],
  sprocket: { at: [at[at.length - 1] - 1.33 + z, 1.08], r: .56, look: cruiserSprocket },
  idler: { at: [at[0] + 1.29 + z, 1.05], r: .5, look: k => {
    lx(k, [[.42, -.24], [.5, -.24], [.5, -.09], [.4, -.09]], { n: 14 }); lx(k, [[0, -.22], [.43, -.22]], { m: 'frame', n: 12 }); lx(k, [[.4, .09], [.5, .09], [.5, .22], [.48, .24], [.43, .24], [.42, .12]], { hi: [2] }); lx(k, [[.42, .06], [.2, .03]], { m: 'ink' }); lx(k, [[.2, .03], [.2, .19], [.17, .2], [.165, .25], [.15, .265], [0, .27]], { hi: [4] })
    // six thin webs from the hub to the rim, a lug at the root of each
    k.one(() => ring(6, t => k.at(.12, 0, 0, () => k.at(0, .3, 0, () => A.brick(k, .14, .25, .034)), [t, 0, 0]))); A.studs(k, 6, .2, .17, .036)
  } },
})

// ---------------------------------------------------------------- the hull
const HALF = 1.66, ROOF = 2.55, GUARD = 1.98, BACK = -5.42
/** The hull of the Cromwell, Centaur and (with a front of its own: front false) the Comet: the tub, the nose, the box above it, the plates along the engine with the dark air gap below them. Returns the ids (for painted()) of the front plate and the nose, for numbers. */
export function cruiserHull(k, { front = true } = {}) {
  const id = {}
  A.prism(k, [[2.9, 2.0], [3.12, 1.86], [4.42, 1.52], [4.47, 1.44], [4.44, .98], [4.2, .84], [3.3, .72], [-4.6, .72], [-5.16, .96], [BACK + .06, 1.3], [BACK, 1.5], [BACK, 2.0]], { w: 3.5, b: .045 }); id.nose = k.piece
  A.prism(k, front ? [[3.15, 1.82], [3.15, ROOF], [-5.3, ROOF], [BACK, 2.44], [BACK, 1.8]] : [[2.3, 1.82], [2.3, ROOF], [-5.3, ROOF], [BACK, 2.44], [BACK, 1.8]], { w: HALF * 2, b: .045 }); id.front = k.piece
  k.mirror(() => {
    // the air gap below the edge of the engine deck, with its brackets, and the bolted plates above it
    k.at(HALF, 2.1, -3.3, () => A.brick(k, .02, .22, 3.86, { m: 'ink' })); k.one(() => { for (const z of [-1.9, -3.1, -4.3]) k.at(HALF + .1, 2.08, z, () => A.brick(k, .22, .17, .09)) })
    for (const [a, b] of [[-1.42, -3.32], [-3.36, -5.3]]) { pull(k, [[HALF - .02, 2.2], [HALF + .16, 2.17], [HALF + .16, 2.44], [HALF + .06, ROOF + .02], [HALF - .02, ROOF + .02]], b, a); k.one(() => { for (let i = 0; i < 5; i++) A.on(k, [HALF + .16, 2.31, lerp(a, b, (i + .5) / 5)], [1, 0, 0], () => k.lathe([[.04, 0], [0, .035]], { n: 5 })) }) }
  })
  return id
}
/** The guards over the tracks with their fenders. nose: 'round' (bent sheet, 1944) or 'square' (flat plates with a crease). */
export function guards(k, { nose = 'round' } = {}) {
  const F = nose === 'round' ? [[2.7, GUARD], [3.4, GUARD - .01], [3.95, 1.9], [4.4, 1.75], [4.68, 1.56], [4.78, 1.4]] : [[2.7, GUARD], [3.62, GUARD], [4.22, 1.87], [4.72, 1.34]], B = [[-4.8, GUARD], [-5.18, 1.92], [-6.0, 1.3]]
  k.mirror(() => {
    pull(k, [[1.6, GUARD - .05], [1.6, GUARD], [2.46, GUARD], [2.5, GUARD - .04], [2.5, GUARD - .16], [2.46, GUARD - .16], [2.46, GUARD - .05]], -4.82, 2.72)
    k.one(() => { for (let i = 0; i < 9; i++) A.on(k, [2.5, GUARD - .09, 1.1 - i * .7], [1, 0, 0], () => k.lathe([[.032, 0], [0, .03]], { n: 5 })) })
    // the front fender and the plate at its side, with a pressed rib
    bent(k, F, 1.72, 2.5, .05, { soft: nose === 'round', hi: nose === 'round' ? [] : [] }); k.at(2.47, 0, 0, () => A.prism(k, [[1.62, GUARD - .02], ...F.slice(1), nose === 'round' ? [4.3, 1.36] : [4.6, 1.24], nose === 'round' ? [3.72, 1.1] : [3.86, 1.02], [1.62, GUARD - .16]], { w: .06, b: 0 }))
    A.on(k, [2.51, 1.7, 3.0], [1, 0, 0], () => A.brick(k, .05, .05, 1.35, { foot: true }), [0, -.26, .96])
    // the marker that shows the driver how wide the tank is
    k.at(1.86, 1.93, 3.5, () => stalk(k, .52))
    // the wall between the fender and the nose
    k.at(1.7, 0, 0, () => A.prism(k, [[2.9, GUARD], [3.4, GUARD - .01], [4.3, 1.68], [4.42, 1.5], [2.9, 1.8]], { w: .06, b: 0 }))
    // the steps behind the drive wheel
    bent(k, B, 1.72, 2.5, .05); for (const x of [1.74, 2.48]) k.at(x, 0, 0, () => A.prism(k, x > 2 ? [[-2.95, GUARD - .02], [-4.8, GUARD - .02], [-5.18, 1.92], [-6.02, 1.36], [-6.06, 1.22], [-5.86, 1.1], [-4.5, 1.56], [-2.95, GUARD - .16]] : [[-4.8, GUARD - .02], [-5.18, 1.95], [-6.02, 1.36], [-6.06, 1.22], [-5.86, 1.1], [-4.8, 1.5]], { w: .06, b: 0 }))
    for (const t of [.3, .66, 1]) k.at(2.11, lerp(1.92, 1.3, t) + .05, lerp(-5.18, -6.0, t) - .02, () => A.brick(k, .74, .05, .2))
  })
}
/** The long boxes beside the turret. from, to: where along the hull. */
export function sideBins(k, from = 1.15, to = -1.34) {
  k.mirror(() => {
    pull(k, [[HALF - .02, GUARD], [2.36, GUARD], [2.36, 2.38], [HALF - .02, 2.56]], to, from); pull(k, [[HALF, 2.59], [HALF, 2.55], [2.4, 2.36], [2.4, 2.3], [2.44, 2.3], [2.44, 2.41]], to - .04, from + .04)
    k.one(() => { for (const t of [.16, .5, .84]) k.at(2.43, 2.3, lerp(to, from, t), () => { A.brick(k, .05, .2, .08, { m: 'frame' }) }) })
  })
}
/** The front plate: the round door of the driver on the right, the ringed machine gun on the left, periscopes and the fan on the roof. */
export function cruiserFront(k, { open = false, cast = false } = {}) {
  A.on(k, [-.66, 2.18, 3.15], [0, 0, 1], () => {
    k.lathe([[.36, 0], [.36, .03], [.33, .04]], { n: 18 }); k.at(.42, .04, 0, () => { A.brick(k, .1, .1, .66); k.one(() => { for (const z of [-.24, 0, .24]) k.at(0, .06, z, () => A.brick(k, .13, .08, .1)) }) })
    k.at(0, .03, 0, () => { k.lathe([[.31, 0], [.31, .1], [.26, .16], [.1, .19], [0, .19]], { n: 18, hi: [1] }); for (const z of [.13, -.13]) k.at(.2, .13, z, () => A.brick(k, .4, .08, .11)); k.at(-.02, .19, 0, () => A.brick(k, .26, .05, .1, { m: 'frame' })) })
  })
  A.on(k, [.42, 2.17, 3.15], [0, 0, 1], () => {
    if (cast) k.lathe([[.35, 0], [.34, .1], [.28, .22], [.18, .29], [0, .3]], { n: 18, soft: true }); else { k.lathe([[.36, 0], [.36, .08], [.33, .11], [.22, .11], [.2, .16], [.12, .24], [0, .26]], { n: 20, hi: [1] }); k.one(() => ring(10, a => k.at(Math.sin(a) * .285, .11, Math.cos(a) * .285, () => k.lathe([[.036, 0], [0, .04]], { n: 5 })))) }
    k.at(0, .28, .01, () => { A.brick(k, .2, .3, .16); k.at(0, .1, 0, () => k.lathe([[.062, 0], [.062, .36], [.045, .38], [.045, .62], [0, .62]], { n: 8, m: 'frame', hi: [1] })) })
  })
  for (const [x, z] of [[-1.0, 2.86], [-.42, 2.86], [.78, 2.86]]) k.at(x, ROOF, z, () => { k.lathe([[.2, 0], [.2, .05], [.16, .07], [.16, .15], [.1, .15]], { n: 12, hi: [1] }); k.at(0, .1, 0, () => k.lathe([[.12, .05], [0, .05]], { n: 10, m: 'ink' })); k.at(0, .12, 0, () => A.brick(k, .16, .12, .14, { m: 'frame' })) })
  k.at(.12, ROOF, 2.56, () => k.lathe([[.22, 0], [.24, .05], [.3, .06], [.3, .1], [.2, .16], [0, .18]], { n: 16, hi: [3] }))
  // the round lid of the driver's roof hatch and the doors at the sides, each with its small block
  k.at(-.72, ROOF, 2.3, () => A.lid(k, A.oblong(.86, .66, .08), .06)); k.mirror(() => A.on(k, [HALF, 2.28, 2.3], [1, 0, 0], () => { k.plate(rect(1.3, .5), .035, { b: 0 }); k.at(.34, .03, .04, () => k.loft([{ y: 0, p: rect(.52, .22) }, { y: .13, p: rect(.44, .15) }], {})); k.at(-.36, .04, .1, () => A.handle(k, .26, .1)); k.at(.72, .06, -.25, () => k.rod(.045, .5, { axis: 'z', n: 7 })) }))
}
/** On the nose: the two lamps in their guards, the bar with its bolts, shackles and towing brackets. cable: the steel cable that lies across it. */
export function cruiserNose(k, { cable = true } = {}) {
  const L = 1.3, y = z => 1.86 - (z - 3.12) * .2615, G = (x, z, fn, up) => A.on(k, [x, y(z) + .012, z], [0, .967, .253], fn, up)
  G(0, 3.98, () => A.brick(k, 3.3, .06, .07, { foot: true })); k.one(() => { for (let i = 0; i < 15; i++) for (const z of [3.3, 4.3]) G((i - 7) * .225, z, () => k.lathe([[.04, 0], [0, .045]], { n: 5 })) })
  k.mirror(() => {
    G(.9, 3.96, () => { k.at(0, .1, 0, () => A.brick(k, .12, .2, .12)); k.at(0, .24, -.03, () => { k.lathe([[0, -.15], [.1, -.13], [.16, -.04], [.16, .1], [.13, .12]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.14, .1], [0, .11]], { axis: 'z', n: 12, m: 'glass' }) }); for (const s of [1, -1]) k.tube([[s * .24, 0, -.3], [s * .25, .4, -.24], [s * .24, .44, -.12], [s * .22, .3, .22], [s * .21, 0, .34]], .028, { n: 5, step: 2 }) })
    G(1.42, 4.08, () => { A.brick(k, .4, .06, .44, { foot: true }); k.at(0, .12, 0, () => A.brick(k, .13, .2, .18)); k.at(0, .15, .02, () => A.shackle(k, { w: .22, l: .4, r: .055 }), [.24, 0, 0]) })
    A.on(k, [1.02, 1.24, 4.455], [0, -.05, 1], () => { k.plate(rect(.34, .42), .05, { b: .02 }); k.at(0, .1, 0, () => A.brick(k, .09, .18, .36)); k.at(.04, .16, -.04, () => k.lathe([[.045, -.12], [.045, .12], [0, .12]], { axis: 'x', n: 6, m: 'metal' })) })
    k.one(() => { for (const x of [1.42, 1.62]) for (const z of [1.1, 1.34]) A.on(k, [x, z, 4.455], [0, -.05, 1], () => k.lathe([[.042, 0], [0, .045]], { n: 5 })) })
  })
  if (cable) A.cable(k, [[-1.42, y(3.85) + .1, 3.85], [-1.1, y(3.5) + .1, 3.5], [-.4, y(3.62) + .07, 3.62], [.4, y(3.7) + .07, 3.7], [1.1, y(3.52) + .1, 3.52], [1.42, y(3.85) + .1, 3.85]], { r: .05 })
}
/** The engine deck: hinged plates, two air inlets and the net over the outlet, handles. cowl: the hood of 1944 that keeps the exhaust off the tanks behind. */
export function cruiserDeck(k, { cowl = true, roll = true, army } = {}) {
  const H = ROOF
  k.mirror(() => { k.at(.79, H, -2.72, () => { k.plate(rect(1.5, 1.86), .04, { b: .015 }); for (const z of [.6, -.6]) k.at(.3, .04, z, () => A.handle(k)); k.one(() => { for (let i = 0; i < 6; i++) for (const x of [.68, -.66]) k.at(x, .04, -.78 + i * .312, () => k.lathe([[.035, 0], [0, .03]], { n: 5 })) }) }); k.at(.79, H, -4.02, () => k.at(0, 0, 0, () => { k.plate(rect(1.5, .66), .04, { b: .015 }); k.at(.1, .04, 0, () => A.roundHatch(k, .15, { grip: false, hinge: null })) })) })
  k.at(0, H, -4.86, () => A.louvre(k, 3.1, .86, { kind: 'mesh', n: 5, cross: 11, rim: .1, h: .09 }))
  if (cowl) {
    // a hood over the outlet, open to the back and above
    k.at(0, H, 0, () => { skin(k, [-1.5, 1.5].map(x => [[x, .02, -4.46], [x, .2, -4.86], [x, .28, -5.44], [x, .24, -5.44], [x, .16, -4.88], [x, .02, -4.54]]), {}); k.mirror(() => k.at(1.52, 0, 0, () => A.prism(k, [[-4.44, .02], [-4.86, .21], [-5.46, .3], [-5.46, -.3], [-5.36, -.3], [-5.36, .02]], { w: .05, b: 0 }))); k.at(0, .13, -5.36, () => A.brick(k, 2.98, .22, .03, { m: 'ink' })); k.one(() => { for (const x of [-.75, 0, .75]) k.at(x, .13, -5.4, () => A.brick(k, .05, .26, .05)) }) })
  }
  if (roll) k.at(-.1, H + .04, -2.4, () => A.bedroll(k, 2.0, .19)); if (army) k.at(0, H + .045, -3.3, () => A.wrapMark(k, army, .44))
}
/** The back plate: the armour over the gearbox, the hook, two boxes with slots, shackles. Returns the id of the plate. */
export function cruiserStern(k) {
  let id
  A.on(k, [0, 1.86, BACK], [0, 0, -1], () => { k.plate(rect(3.12, .96), .09, { b: .025 }); id = k.piece; k.one(() => { for (const x of [-1.44, 1.44]) for (let i = 0; i < 5; i++) k.at(x, .09, (i - 2) * .2, () => k.lathe([[.045, 0], [0, .045]], { n: 5 })); for (const x of [-.7, 0, .7]) k.at(x, .09, .1, () => k.lathe([[.045, 0], [0, .045]], { n: 5 })) }); k.mirror(() => { for (const x of [.98, 1.3]) k.at(x, .14, -.28, () => A.brick(k, .06, .1, .24)) }) })
  // below it the hook, and on both sides a box with slots and a shackle
  A.on(k, [0, 1.24, BACK + .06], [0, -.3, -1], () => { k.at(0, .1, .02, () => { A.brick(k, .24, .26, .3); k.at(0, .16, 0, () => k.lathe([[.05, 0], [.11, 0], [.11, .1], [.05, .1], [.05, 0]], { n: 10, m: 'metal' })) }); k.mirror(() => { k.at(.56, 0, .02, () => { A.brick(k, .46, .2, .16, { foot: true }); for (const z of [.05, -.05]) k.at(0, .2, z, () => A.brick(k, .36, .012, .045, { m: 'ink' })) }); k.at(1.22, .06, .14, () => { A.brick(k, .2, .2, .2); k.at(0, .1, 0, () => A.shackle(k, { w: .24, l: .44, r: .055 })) }) }) })
  return id
}

// ---------------------------------------------------------------- the turret
/** The outline of the turret from above: [x, z] of the left side. */
export const PLAN27 = [[0, 1.3], [1.32, 1.3], [1.53, -.72], [1.03, -2.1], [0, -2.1]]
const topY = z => (z > -.1 ? 1.34 - (z + .1) * .055 : 1.34), LOW = .05
/** The square turret of the Cromwell and Centaur without its bolts: six flat walls and a front with a real window for the gun. */
export function turret27(k) {
  k.lathe([[1.36, -.02], [1.36, .08]], { n: 26, m: 'frame' })
  let id; k.one(() => {
    id = k.piece; A.shell(k, [A.slice(PLAN27, LOW), A.slice(PLAN27, (x, z) => topY(z))], { b: .05, floor: false })
    // the front, 76 mm thick, in four bars around the window
    const f = 1.6, bar = (x0, x1, y0, y1) => { const X = (x, z) => (Math.abs(x) > 1.2 ? Math.sign(x) * (1.32 - (z - 1.3) * .104) : x); solid(k, [[X(x0, 1.3), y0, 1.3], [X(x1, 1.3), y0, 1.3], [X(x1, f), y0, f], [X(x0, f), y0, f]], [[X(x0, 1.3), y1(1.3), 1.3], [X(x1, 1.3), y1(1.3), 1.3], [X(x1, f), y1(f), f], [X(x0, f), y1(f), f]]) }
    const top = z => topY(z) - .012; bar(-1.32, -.36, LOW, top); bar(.54, 1.32, LOW, top); bar(-.36, .54, 1.0, top); bar(-.36, .54, LOW, () => .3)
  })
  k.at(.09, .65, 1.305, () => A.brick(k, .96, .76, .02, { m: 'ink' })); return id
}
/** The bolts of that turret, the ports, the strips that turn shots away from the ring, the eyes to lift it by. */
export function bolts27(k) {
  k.one(() => {
    for (const [x, y] of [[-1.03, .84], [-.64, 1.08], [-.72, .42], [1.06, 1.08], [.84, .5]]) A.on(k, [x, y, 1.6], [0, 0, 1], () => boss(k)) // front
    for (const [x, y] of [[-.74, 1.06], [0, 1.06], [.74, 1.06], [-.74, .4], [0, .34], [.74, .4]]) A.on(k, [x, y, -2.1], [0, 0, -1], () => boss(k)) // back
  })
  k.mirror(() => {
    const side = (z, y, fn) => A.on(k, [1.53 - (z + .72) * .104, y, z], [1, 0, .104], fn), rear = (t, y, fn) => A.on(k, [lerp(1.53, 1.03, t), y, lerp(-.72, -2.1, t)], [1.38, 0, -.5], fn)
    k.one(() => { for (const [z, y] of [[1.24, 1.02], [.4, 1.06], [-.44, 1.06], [1.24, .42], [.4, .4], [-.44, .4]]) side(z, y, () => boss(k)); for (const [t, y] of [[.86, 1.08], [.84, .42], [.14, .38]]) rear(t, y, () => boss(k)) })
    side(1.18, 1.14, () => A.liftEye(k, .13)); rear(.88, 1.2, () => A.liftEye(k, .12))
    // the pistol port with its three clamps
    rear(.42, .74, () => { k.lathe([[.27, 0], [.26, .08], [.17, .15], [0, .18]], { n: 16, soft: true }); k.one(() => ring(3, a => k.at(Math.sin(a) * .3, .05, Math.cos(a) * .3, () => { A.brick(k, .16, .12, .22); k.at(0, .06, 0, () => boss(k, .07)) }, [0, a, 0]), .5)) })
    solid(k, [[1.36, 0, 1.0], [1.66, 0, .97], [1.7, 0, -.55], [1.44, 0, -.6]], [[1.36, .16, 1.0], [1.44, .16, .99], [1.5, .16, -.6], [1.42, .16, -.62]])
  })
}
/** The commander's cupola of 1944: a low drum with eight periscopes around it and a lid of two halves. */
export function cruiserCupola(k, { r = .7, open = false } = {}) {
  k.lathe([[r, 0], [r, .05], [r * .95, .08], [r * .84, .09]], { n: 24, hi: [1] }); k.lathe([[r * .7, .05], [r * .7, .2], [r * .64, .22], [0, .22]], { n: 20, hi: [1] })
  ring(8, a => k.at(0, .08, 0, () => k.at(0, 0, r * .74, () => { A.prism(k, [[-.12, 0], [.13, 0], [.09, .15], [-.12, .18]], { w: .36, b: .02 }); k.at(0, .075, .118, () => A.brick(k, .24, .08, .03, { m: 'glass' }), [-.26, 0, 0]) }), [0, a, 0]), PI / 8)
  for (const s of [1, -1]) k.at(s * .02, .22, 0, () => k.at(0, 0, 0, () => { k.plate(Array.from({ length: 8 }, (_, i) => { const a = i / 7 * PI; return [s * Math.sin(a) * r * .58, Math.cos(a) * r * .58] }), .05, { b: .02 }); k.at(s * r * .3, .05, 0, () => A.handle(k), [0, PI / 2, 0]) }, [0, 0, open ? s * -1.9 : 0]))
}
/** The first cupola: a flat turning ring with two square flaps, that stand up when open. */
export function flapCupola(k, { r = .7, open = true } = {}) {
  k.lathe([[r, 0], [r, .07], [r * .94, .1], [r * .82, .1], [r * .8, .06]], { n: 24, hi: [1] }); k.lathe([[r * .81, .05], [0, .05]], { n: 20, m: open ? 'ink' : 'main' })
  for (const s of [1, -1]) k.at(s * (open ? .36 : .02), .1, -.08, () => { k.plate([[0, -.36], [s * .33, -.36], [s * .33, .36], [0, .36]], .06, { b: .02 }); k.at(s * .16, .06, 0, () => A.handle(k), [0, PI / 2, 0]) }, [0, 0, open ? s * 1.2 : 0]); k.at(0, .08, .48, () => A.periscope(k, { s: .9 }))
}
/** The roof: cupola on the left, the loader's two flaps on the right, the fan, periscopes, the lamp on the side. cupola: 'drum' or 'flaps'. */
export function roof27(k, { cupola = 'drum', lamp = true, aerials = [[-.6, -1.75, 1.35]] } = {}) {
  k.at(.62, 1.34, -.55, () => (cupola === 'drum' ? cruiserCupola(k) : flapCupola(k)))
  k.at(-.62, 1.34, -.55, () => { k.plate(rect(.92, 1.12, .06), .05, { b: .02 }); for (const s of [1, -1]) k.at(0, .05, s * .27, () => { k.plate(rect(.8, .5, .05), .06, { b: .025 }); k.at(.1, .06, s * .1, () => A.handle(k)); k.one(() => { for (const x of [-.25, .25]) k.at(x, .06, s * .24, () => A.brick(k, .12, .08, .12)) }) }) })
  const y = topY(.7); k.at(.05, y, .72, () => k.lathe([[.24, -.02], [.26, .05], [.34, .06], [.34, .11], [.2, .19], [0, .2]], { n: 18, hi: [3] })); k.at(-.66, y, .62, () => A.periscope(k, { s: 1.05 })); k.at(.82, y, .68, () => A.periscope(k, { s: 1.05 })); k.at(-.36, topY(1.2), 1.18, () => A.roundHatch(k, .12, { grip: false, hinge: null }))
  k.at(-.02, 1.34, -.2, () => { k.at(0, .1, 0, () => A.brick(k, .06, .22, .3)); k.at(0, .16, .1, () => A.brick(k, .12, .06, .06, { m: 'frame' })) }); k.at(-.02, 1.34, -1.6, () => A.mushroom(k, .22, .13))
  for (const [x, z, h] of aerials) k.at(x, 1.34, z, () => A.aerial(k, h, { r: .018 }))
  if (lamp) A.on(k, [1.53 - (-.24 + .72) * .104, .92, -.24], [1, 0, .1], () => { k.at(.04, .14, 0, () => A.brick(k, .1, .3, .1)); k.at(0, .32, .02, () => { k.lathe([[0, -.18], [.1, -.15], [.18, -.02], [.18, .06], [.15, .08]], { axis: 'x', n: 14, hi: [3] }); k.lathe([[.16, .06], [0, .07]], { axis: 'x', n: 12, m: 'glass' }) }, [0, 0, 0]) })
}
/** What moves behind the window: the inner shield with the machine gun, seen in its shade. */
const cradle = k => { A.prism(k, [[-.2, -.3], [.1, -.3], [.24, -.14], [.24, .14], [.1, .3], [-.2, .3]], { w: .8, b: .03 }); k.at(.32, .04, .2, () => { k.lathe([[.09, 0], [.085, .1], [.05, .11]], { axis: 'z', n: 10 }); k.lathe([[.045, .08], [.045, .42], [0, .42]], { axis: 'z', n: 8, m: 'frame' }) }) }
/** The 75 mm gun with its flared brake. y = 0 is its axis, z = 0 the trunnions, 1.2 in front of the turret ring's middle. tip: where it ends. */
export function gun75(k, { tip = 3.66 } = {}) {
  cradle(k); let e; k.moving('recoil', [0, 0, .5], () => { A.barrel(k, [[.1, .235], [.42, .23], [.46, .19], [1.5, .165], [tip - .6, .14]], { open: false, n: 14 }); e = A.brake(k, tip - .62, .14, { form: 'single', R: .235, l: .62 }) })
  return { mouth: [[0, 0, e]] }
}
/** The dummy of the command tank: a plain wide pipe on a flange, without a brake. */
export function gunDummy(k, { tip = 3.0 } = {}) {
  A.prism(k, [[-.2, -.3], [.1, -.3], [.16, -.2], [.16, .2], [.1, .3], [-.2, .3]], { w: .8, b: .03 }); k.at(.3, .1, .1, () => { A.brick(k, .22, .26, .3); k.at(0, .02, .2, () => A.brick(k, .13, .13, .2, { m: 'frame' })) })
  A.barrel(k, [[.06, .3], [.16, .3], [.17, .2], [tip, .2]], { n: 16, bore: .165 }); return { mouth: [[0, 0, tip]] }
}
/** Hangs a turret and a gun on the hull. Returns the turret's joint. */
const crown = (rig, body, gun) => { const tur = rig.node(null, [0, ROOF, 0]); rig.add('turret', tur, body); rig.main = rig.add('main', rig.node(tur, [0, .65, 1.2]), gun); return { tur } }

// Cromwell IV, 1944: a low box hull on five big rubber-tyred wheels, a square turret of flat plates held by rows of big bolts, a square window with the 75 mm gun and its flared brake, round front fenders and the exhaust hood over the back.
models['uk-cromwell-4'] = { family: 'uk-cromwell', real: true, paint: GREEN, build(rig, u) {
  cruiserGear(rig)
  rig.add('body', null, k => {
    const id = cruiserHull(k); guards(k); sideBins(k); cruiserFront(k); cruiserNose(k); cruiserDeck(k, { army: u.army }); id.back = cruiserStern(k)
    A.on(k, [0, 1.26, 4.46], [0, -.05, 1], () => serial(k, 'T187600', .22, { on: id.nose })); A.on(k, [1.2, 2.2, 3.15], [0, 0, 1], () => squadron(k, 'triangle', .2, { on: id.front })); A.on(k, [.98, 1.94, BACK - .09], [0, 0, -1], () => squadron(k, 'triangle', .22, { on: id.back }))
    k.mirror(() => k.at(1.95, GUARD, 1.9, () => { A.tool(k, 'shovel', .75) })); k.mirror(() => k.at(2.2, GUARD, -2.6, () => A.tool(k, 'bar', .8)))
  })
  return crown(rig, k => {
    const id = turret27(k); bolts27(k); roof27(k)
    k.mirror(() => A.on(k, [1.53 - (.34 + .72) * .104, .73, .34], [1, 0, .104], () => serial(k, 'T187600', .2, { on: id })))
    A.on(k, [0, .7, -2.1], [0, 0, -1], () => A.wrapMark(k, u.army, .34))
  }, k => gun75(k))
} }

// Cromwell command tank, 1944: the same hull and square bolted turret, but the gun is a plain empty pipe; aerials on turret and hull, two map boards on the roof, the diamond of the headquarters at the back.
models['uk-cromwell-command'] = { family: 'uk-cromwell', real: true, paint: { ...GREEN, glow: '#f0c000' }, build(rig, u) {
  cruiserGear(rig)
  rig.add('body', null, k => {
    const id = cruiserHull(k); guards(k); sideBins(k, 1.15); cruiserFront(k, { cast: true }); cruiserNose(k, { cable: false }); cruiserDeck(k, { cowl: false, army: u.army }); id.back = cruiserStern(k)
    A.on(k, [0, 1.26, 4.46], [0, -.05, 1], () => serial(k, 'T187617', .22, { on: id.nose })); A.on(k, [1.2, 2.24, 3.15], [0, 0, 1], () => bridgeClass(k, '27', .2, { on: id.front })); A.on(k, [.98, 1.94, BACK - .09], [0, 0, -1], () => squadron(k, 'diamond', .26, { on: id.back }))
    k.mirror(() => k.at(2.2, GUARD, -2.6, () => A.tool(k, 'bar', .8))); k.at(1.38, ROOF + .04, -4.05, () => A.aerial(k, 1.9, { r: .02 }))
  })
  return crown(rig, k => {
    turret27(k); bolts27(k); roof27(k, { cupola: 'flaps', lamp: false, aerials: [[-.8, -1.75, 2.2], [.8, -1.75, 2.2], [0, -1.86, .9]] })
    // the two map boards on their legs, higher in front, each with a map; the cable that hangs along the right side
    k.mirror(s => k.at(.72, topY(1), .92, () => { k.at(0, .5, 0, () => { k.plate(rect(.96, .7), .05, { b: .015, m: 'trim' }); k.at(s * .06, .052, .02, () => k.plate(rect(.62, .46), .012, { m: 'accent', b: 0 })) }, [-.42, 0, 0]); k.one(() => { for (const x of [-.4, .4]) { k.tube([[x, 0, .26], [x, .6, .27]], .025, { n: 5, m: 'frame' }); k.tube([[x, 0, -.24], [x, .4, -.27]], .025, { n: 5, m: 'frame' }) } }) }))
    A.cable(k, [[-1.4, 1.14, 1.2], [-1.56, .86, .9], [-1.62, .68, .4], [-1.66, .66, -.1], [-1.66, .84, -.5], [-1.6, 1.1, -.74]], { r: .035 })
    A.on(k, [0, .7, -2.1], [0, 0, -1], () => A.wrapMark(k, u.army, .34))
  }, k => gunDummy(k))
} }

// ================================================================ the Comet
// Its hull is that of the Cromwell, but welded, .2 higher, with guards that lie level above four return rollers. From photographs of 1944 and 1945.
const C = { roof: 2.75, guard: 2.24, front: 2.75, back: -5.72, out: 2.62 }
/** The front wheel of 1944: a dish with a rubber tyre and eight small round holes near its edge. */
const cometIdler = k => {
  const r = .54; lx(k, [[r - .1, -.26], [r, -.26], [r, -.06], [r - .1, -.05]], { m: 'rubber', n: 14 }); lx(k, [[0, -.24], [r - .09, -.24]], { m: 'frame', n: 12 }); lx(k, [[r - .1, .05], [r, .06], [r, .24], [r - .02, .26], [r - .1, .26]], { m: 'rubber' })
  lx(k, [[r - .09, .25], [r - .13, .24], [r - .17, .12], [.2, .08], [.18, .2], [.12, .25], [.1, .34], [0, .35]], { hi: [0, 5] }); k.one(() => ring(8, t => k.at(.108, Math.cos(t) * .325, Math.sin(t) * .325, () => lx(k, [[.042, .012], [0, .012]], { n: 8, m: 'ink' })))); A.studs(k, 6, .15, .23, .025)
}
/** A return roller: two small rubber tyres on one hub, a dish with five holes. */
const cometRoller = k => { lx(k, [[.14, -.3], [.24, -.3], [.24, -.08], [.14, -.07]], { m: 'rubber', n: 14 }); lx(k, [[.12, -.09], [.12, .09]], { m: 'frame', n: 8 }); lx(k, [[.14, .07], [.24, .08], [.24, .3], [.2, .32], [.19, .31]], { m: 'rubber', n: 16 }); lx(k, [[.19, .31], [.17, .3], [.15, .2], [.06, .18], [.05, .23], [0, .24]], { n: 14, hi: [0] }) }
/** The running gear of the Comet: the five wheels of the Cromwell under a wider track (18 inches) that runs back over four rollers. */
export const cometGear = rig => A.gear(rig, {
  half: 2.15, w: .74, pitch: .19, in: .055, link: A.castLink({ guides: 1, pockets: 4, high: .09 }), sag: .012,
  road: [{ at: [2.65, 1.1, -.6, -2.24, -3.69], y: .82, r: .672, look: k => cruiserWheel(k, .672) }], rollers: { at: [[1.9, 1.69], [.3, 1.69], [-1.36, 1.69], [-2.98, 1.69]], r: .24, look: cometRoller },
  sprocket: { at: [-5.08, 1.18], r: .56, look: cruiserSprocket }, idler: { at: [4.05, 1.34], r: .54, look: cometIdler },
  // the round ends of the axle arms between the wheels
  still: k => { for (const z of [1.9, .28, -1.4, -2.95]) k.at(-.42, 1.02, z, () => { lx(k, [[.2, -.05], [.2, .06], [.15, .1], [0, .1]], { n: 12, hi: [1] }) }) },
})
/** The welded hull of the Comet. Returns the ids of the nose, the front and the back plate. */
export function cometHull(k) {
  const { roof: H, front: F, back: B } = C, id = {}
  A.prism(k, [[2.6, 2.05], [4.38, 1.6], [4.46, 1.52], [4.42, 1.02], [4.16, .86], [3.3, .72], [-4.7, .72], [-5.3, .9], [B + .16, 1.2], [B + .16, 2.0]], { w: 3.5, b: .045 }); id.nose = k.piece
  A.prism(k, [[F, 1.85], [F, H], [-5.6, H], [B, H - .06], [B, 1.56], [B + .1, 1.52]], { w: HALF * 2, b: .04 }); id.front = k.piece
  k.mirror(() => {
    // the ear at each end of the front plate
    A.on(k, [HALF - .02, 2.56, F - .09], [0, 0, 1], () => { k.plate([[0, -.17], [-.12, -.17], [-.27, -.04], [-.29, .06], [-.24, .15], [-.12, .18], [0, .18]], .13, { b: .02 }); k.at(-.17, .131, .05, () => k.lathe([[.06, .004], [0, .004]], { n: 10, m: 'ink' })) })
    // the door of the driver (and of the gunner) in the side: its block of glass behind armour, the hinge in front, a handle
    A.on(k, [HALF, 2.5, 2.06], [1, 0, 0], () => { k.plate(rect(1.06, .44), .035, { b: 0 }); k.at(.22, .03, .02, () => k.loft([{ y: 0, p: rect(.52, .24) }, { y: .13, p: [[-.2, .02], [.26, .02], [.26, .09], [-.2, .09]] }], {})); k.at(-.3, .04, .1, () => A.handle(k, .26, .1)); k.at(.58, .06, -.22, () => k.rod(.045, .44, { axis: 'z', n: 7 })) })
    // beside the engine: slanted armour above the dark gap where the air goes in, two clips on it
    k.at(HALF, 2.36, -3.1, () => A.brick(k, .02, .22, 4.0, { m: 'ink' })); pull(k, [[HALF - .02, 2.5], [1.9, 2.4], [1.97, 2.46], [1.78, H + .01], [HALF - .02, H + .01]], -5.1, -1.12); for (const z of [-2.0, -4.0]) A.on(k, [1.87, 2.61, z], [.84, .54, 0], () => { A.brick(k, .1, .05, .2, { foot: true }); k.at(0, .06, -.06, () => A.brick(k, .16, .05, .07)) })
  })
  return id
}
/** The guards of the Comet: level from end to end, the front end bent down in a curve, the back end cut off at a slant, and a side plate that hangs low at both ends. */
export function cometGuards(k) {
  const G = C.guard, X = C.out, F = [[4.0, G], [4.25, G - .03], [4.48, G - .12], [4.68, G - .26], [4.8, G - .4], [4.85, G - .5]], R = [[-5.83, G], [-6.2, 1.38]]
  k.mirror(() => {
    k.at((HALF + X) / 2, G - .025, -.91, () => A.brick(k, X - HALF - .02, .05, 9.84)); bent(k, F, 1.7, X - .01, .05, { soft: true }); bent(k, R, 1.7, X - .01, .05)
    k.at(X - .025, 0, 0, () => A.prism(k, [...F.slice(0, 5), [4.85, 1.72], [3.96, 1.48], [1.98, 2.13], [-3.18, 2.13], [-5.84, 1.27], [-6.2, 1.38], [-5.83, G]], { w: .05, b: 0 }))
    // inside: the walls down to the nose and the back plate
    k.at(1.72, 0, 0, () => { A.prism(k, [[2.76, G - .01], ...F.slice(0, 5), [4.85, 1.76], [4.5, 1.4], [4.3, 1.5], [2.76, 1.95]], { w: .05, b: 0 }); A.prism(k, [[-4.9, G - .01], [-5.83, G - .01], [-6.2, 1.38], [-6.0, 1.26], [-5.3, 1.6]], { w: .05, b: 0 }) })
    // ribs on the back end, stiffeners across the top, bolts along the edge
    for (const t of [.36, .72, .98]) A.on(k, [(1.7 + X) / 2, lerp(G, 1.38, t), lerp(-5.83, -6.2, t) - .012], [0, .4, -.92], () => A.brick(k, .84, .07, .05, { foot: true }))
    k.at(2.14, G + .03, 4.0, () => A.brick(k, .86, .07, .05)); k.at(2.24, G + .04, -4.5, () => A.brick(k, .62, .08, .07)); k.at(2.24, G + .04, -2.5, () => A.brick(k, .62, .08, .07)); k.at(2.2, G + .05, -3.5, () => A.brick(k, .05, .1, .86), [0, .62, 0])
    k.one(() => { for (const [z, y] of [[4.1, 2.12], [4.1, 1.7], [3.4, 2.14], [2.6, 2.14], [-3.9, 2.12], [-4.8, 2.12], [-5.6, 2.12], [-5.7, 1.5], [1.4, 2.185], [.4, 2.185], [-.6, 2.185], [-1.6, 2.185], [-2.6, 2.185]]) A.on(k, [X, y, z], [1, 0, 0], () => k.lathe([[.032, 0], [0, .03]], { n: 5 })) })
    k.at(1.82, G, 3.7, () => stalk(k, .5))
    // the box beside the turret: a slanted lid with a lip, three clasps
    pull(k, [[HALF - .02, G], [2.34, G], [2.34, 2.52], [HALF - .02, 2.7]], -1.1, 1.36); pull(k, [[HALF, 2.75], [HALF, 2.7], [2.36, 2.52], [2.36, 2.45], [2.41, 2.45], [2.41, 2.55]], -1.13, 1.39); k.one(() => { for (const z of [-.86, .13, 1.12]) k.at(2.4, 2.44, z, () => A.brick(k, .05, .16, .08)) })
  })
}
/** The front plate of the Comet: the round plug in front of the driver on two hinges, the ringed machine gun in its square sleeve, what stands on the roof behind it. */
export function cometFront(k) {
  const { roof: H, front: F } = C
  A.on(k, [-.62, 2.4, F], [0, 0, 1], () => { k.lathe([[.31, 0], [.31, .02]], { n: 18, m: 'frame' }); k.lathe([[.3, .02], [.3, .13], [.27, .17], [.14, .2], [0, .2]], { n: 20, hi: [1] }); k.at(-.06, .2, 0, () => { A.brick(k, .24, .07, .11, { foot: true }); k.at(.02, .09, 0, () => A.brick(k, .07, .1, .26)) }); for (const z of [.14, -.14]) k.at(-.3, .12, z, () => A.brick(k, .3, .1, .11)); k.at(-.42, .07, 0, () => { k.lathe([[.07, -.3], [.07, .3], [0, .3]], { axis: 'z', n: 7, hi: [1] }); A.brick(k, .14, .14, .44) }) })
  A.on(k, [.44, 2.38, F], [0, 0, 1], () => { k.lathe([[.4, 0], [.4, .09], [.37, .12], [.24, .12], [.22, .18]], { n: 22, hi: [1] }); k.lathe([[.22, .14], [.2, .24], [.12, .3], [0, .3]], { n: 14, soft: true }); k.one(() => ring(8, a => k.at(Math.sin(a) * .31, .12, Math.cos(a) * .31, () => k.lathe([[.045, 0], [.04, .035], [0, .045]], { n: 6 })), PI / 8)) })
  // the sleeve, open on its sides, and the barrel
  k.at(.44, 2.38, F + .24, () => { A.brick(k, .24, .2, .14); for (const y of [.09, -.09]) k.at(0, y, .24, () => A.brick(k, .24, .05, .42)); k.at(0, 0, .44, () => A.brick(k, .24, .22, .08)); k.at(0, 0, .22, () => A.brick(k, .14, .12, .4, { m: 'frame' })); k.lathe([[.05, .4], [.05, .74], [0, .74]], { axis: 'z', n: 8, m: 'frame' }) }, [.12, 0, 0])
  for (const x of [-1.02, -.3, .92]) k.at(x, H, 2.44, () => { k.lathe([[.19, 0], [.19, .05], [.15, .07], [0, .07]], { n: 12, hi: [1] }); A.prism(k, [[-.1, .05], [.14, .05], [.14, .19], [-.08, .21]], { w: .26, b: .02 }); k.at(0, .13, .145, () => A.brick(k, .19, .08, .02, { m: 'glass' })) }); k.at(.34, H, 2.4, () => k.lathe([[.2, 0], [.22, .04], [.29, .05], [.29, .1], [.2, .14], [0, .15]], { n: 16, hi: [3] }))
}
/** On the nose of the Comet: two small lamps under hoods with wire guards, shackles in flat plates, a bent lashing plate, the tow cable in its loops. */
export function cometNose(k, { cable = true } = {}) {
  const y = z => 1.6 + (4.38 - z) * .2528, G = (x, z, fn) => A.on(k, [x, y(z) + .01, z], [0, .97, .245], fn), N = (x, h, fn) => A.on(k, [x, h, 4.44 + (h - 1.27) * .08], [0, -.08, 1], fn)
  k.mirror(() => {
    G(.92, 3.62, () => { k.at(0, .07, 0, () => A.brick(k, .1, .14, .1)); k.at(0, .22, 0, () => { k.lathe([[0, -.16], [.11, -.13], [.15, -.02], [.15, .1], [.12, .11]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.13, .09], [0, .1]], { axis: 'z', n: 12, m: 'glass' }); k.at(0, .12, .1, () => A.brick(k, .28, .04, .14)) }); for (const s of [1, -1]) k.tube([[s * .22, 0, -.24], [s * .22, .4, -.2], [s * .22, .44, 0], [s * .22, .38, .2], [s * .22, 0, .26]], .028, { n: 5, step: 2 }) })
    G(1.33, 3.74, () => A.arc(k, [.3, .35], [0, .12], [-.9, .9], { n: 5, axis: 'y' })); N(1.2, 1.32, () => { k.plate(rect(.17, .42), .06, { b: .02 }); k.at(0, .1, .12, () => { A.brick(k, .1, .16, .14); A.shackle(k, { w: .2, l: .36, r: .05 }) }) })
    for (const h of [1.4, 1.14]) N(1.58, h, () => k.lathe([[.045, 0], [0, .045]], { n: 5 }))
  })
  G(0, 4.26, () => k.plate(rect(.4, .24), .07, { b: .02 }))
  if (cable) for (const [d, h] of [[0, .05], [.1, .13]]) A.cable(k, [[-.98 + d, y(4.2) + h, 4.18], [-1.3 + d, y(3.9) + h, 3.86], [-1.12, y(3.4) + h, 3.4 - d], [-.5, y(3.16) + h, 3.14 - d], [.5, y(3.16) + h, 3.14 - d], [1.12, y(3.4) + h, 3.4 - d], [1.3 - d, y(3.9) + h, 3.86], [.98 - d, y(4.2) + h, 4.18]], { r: .045, m: 'metal', eyes: !d })
}
/** The engine deck of the Comet: the raised cover over the air inlet behind the turret, plates with loops, the outlet under its two hoods that keep the exhaust from the tank behind. */
export function cometDeck(k) {
  const H = C.roof, B = C.back
  k.at(0, H + .06, -2.5, () => A.brick(k, 2.7, .12, .7, { m: 'ink' })); A.prism(k, [[-2.0, H + .1], [-2.08, H + .22], [-2.92, H + .22], [-3.0, H + .1]], { w: 2.96, b: .03 })
  k.mirror(() => {
    k.at(.8, H, -3.76, () => { k.plate(rect(1.52, 1.4), .035, { b: .012 }); for (const [x, z] of [[.46, .5], [-.36, .5], [.46, -.5], [-.36, -.5]]) k.at(x, .035, z, () => A.handle(k, .2, .08)); k.one(() => { for (let i = 0; i < 4; i++) k.at(.68, .035, -.6 + i * .4, () => k.lathe([[.032, 0], [0, .03]], { n: 5 })) }) }); k.at(.95, H, -1.7, () => A.roundHatch(k, .17, { grip: false, hinge: 0 }))
    // a hood: the plate rises in a curve and ends above the back edge; a cheek at each end
    k.at(.79, 0, 0, () => { const L = [[-4.62, H + .02], [-4.68, H + .2], [-4.8, H + .34], [-4.98, H + .4], [-5.64, H + .36], [-5.72, H + .3]]; bent(k, L, -.74, .74, .045, { soft: true }); k.at(0, H + .17, -5.3, () => A.brick(k, 1.4, .3, .03, { m: 'ink' })); for (const x of [.72, -.72]) k.at(x, 0, 0, () => A.prism(k, [...L, [-5.6, H + .02]], { w: .045, b: 0 })) })
  })
  k.at(0, H, -5.12, () => A.louvre(k, 3.14, .94, { kind: 'mesh', n: 5, cross: 11, rim: .09, h: .06 })); k.at(0, H + .09, -3.13, () => crutch(k), [.24, 0, 0])
}
/** The rest for the barrel of a tank that drives with its turret turned back: it is hinged on the deck behind the turret box and leans against it. Two legs that cross like an X, the ring that holds the barrel on top. */
const crutch = k => {
  for (const s of [1, -1]) { k.at(s * .46, -.02, 0, () => A.brick(k, .09, .15, .2)); k.at(s * .22, .6, 0, () => A.brick(k, .09, .1, .13)) }
  k.at(0, 0, 0, () => k.lathe([[0, -.5], [.032, -.5], [.032, .5], [0, .5]], { axis: 'x', n: 7, m: 'metal' }))
  k.one(() => { for (const s of [1, -1]) for (const [a, b, w] of [[[.44, .02], [.2, .56], .075], [[.42, .04], [0, .3], .07], [[0, .3], [.2, .56], .07]]) beam(k, [s * a[0], a[1], 0], [s * b[0], b[1], 0], w, .05, { up: [0, 0, 1], b: 0 }); k.at(0, .29, 0, () => A.brick(k, .13, .1, .05)) })
  k.at(0, .66, 0, () => { A.arc(k, [.165, .225], [-.045, .045], [0, PI], { n: 8 }); A.arc(k, [.165, .215], [-.035, .035], [PI * 1.08, PI * 1.92], { n: 6 }) })
}
/** The back of the Comet: the upper plate with its bolts, a box in the middle, two hooded lamps, two square covers with six bolts each; below it the bar for towing with the hook. Returns the id of the plate. */
export function cometStern(k) {
  const B = C.back; let id
  A.on(k, [0, 2.14, B], [0, 0, -1], () => {
    k.plate(rect(3.24, 1.12), .06, { b: .02 }); id = k.piece; k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 5; i++) k.at(s * 1.54, .06, (i - 2) * .24, () => k.lathe([[.04, 0], [0, .04]], { n: 5 })) }); for (const x of [-1.24, -.76, .76, 1.24]) k.at(x, .08, .52, () => A.brick(k, .16, .06, .08))
    k.at(0, .06, -.12, () => { k.plate(rect(.62, .56, .04), .3, { b: .03 }); k.at(0, .3, .2, () => A.brick(k, .66, .05, .06)); k.at(0, .16, .33, () => k.rod(.07, .12, { n: 8 })) }); k.tube([[.12, .2, .22], [.4, .2, .26], [.52, .06, .26]], .035, { n: 6 })
    k.mirror(() => { k.at(.9, .06, .2, () => { k.plate(rect(.36, .36), .05, { b: .015 }); k.one(() => { for (const x of [.12, -.12]) for (const z of [.125, 0, -.125]) k.at(x, .05, z, () => k.lathe([[.03, 0], [0, .034]], { n: 5 })) }) }); k.at(1.12, .06, -.34, () => { k.at(0, .16, .06, () => A.brick(k, .46, .32, .05)); for (const x of [.21, -.21]) k.at(x, .14, -.03, () => A.brick(k, .04, .28, .14)); k.at(0, .1, -.05, () => A.brick(k, .36, .16, .1, { m: 'frame' })); k.at(0, .05, .18, () => A.brick(k, .2, .1, .14)) }) })
  })
  A.on(k, [0, 1.28, B + .16], [0, 0, -1], () => {
    k.at(0, .12, .04, () => { A.brick(k, 1.9, .16, .2); k.one(() => { for (const x of [-.88, -.42, .42, .88]) k.at(x, .02, 0, () => A.brick(k, .11, .2, .3)) }); k.at(0, .18, -.02, () => { A.brick(k, .22, .22, .26); k.at(0, .16, -.02, () => k.lathe([[.05, 0], [.12, 0], [.12, .1], [.05, .1], [.05, 0]], { n: 10, m: 'metal' })) }) })
    k.mirror(() => k.at(1.28, .06, -.02, () => { A.brick(k, .2, .16, .2); k.at(0, .09, 0, () => A.shackle(k, { w: .22, l: .4, r: .05 })) })); k.one(() => { for (let i = 0; i < 8; i++) k.at((i - 3.5) * .4, 0, -.26, () => k.lathe([[.04, 0], [0, .04]], { n: 5 })) })
  })
  return id
}
/** The outline of the Comet's turret: [x, z] of the left side, from the seam in front to the back; the box behind it goes on in the same line. */
const PLAN34 = [[0, 1.07], [1.45, 1.07], [1.62, .4], [1.66, .05], [1.36, -1.52], [0, -1.52]], top34 = z => (z > .1 ? 1.27 - (z - .1) * .28 : 1.27 + (z - .1) * .045)
/** How far the wall of that turret (and its box) is from the middle at z. */
const wall34 = z => { const P = [[1.45, 1.07], [1.62, .4], [1.66, .05], [1.14, -2.62]]; for (let i = 0; i + 1 < P.length; i++) if (z <= P[i][1] && z >= P[i + 1][1]) return lerp(P[i][0], P[i + 1][0], (z - P[i][1]) / (P[i + 1][1] - P[i][1])); return 1.45 }
/** The turret of the Comet: rolled side plates, a cast front, the wide opening under a canvas cover, the long box behind. cover: false shows the bare mantlet. Returns the id of the side plates. */
export function turret34(k) {
  k.lathe([[1.46, -.08], [1.46, .03]], { n: 26, m: 'frame' }); let id
  k.one(() => { id = k.piece; A.shell(k, [A.slice(PLAN34, .02), A.slice(PLAN34, (x, z) => top34(z))], { b: .05, floor: false }) })
  // the casting: a lip below, a cheek on each side, a bar above
  const T = top34(1.07) - .015
  k.one(() => { A.shell(k, [A.slice([[0, 1.95], [.86, 1.95], [1.16, 1.8], [1.4, 1.36], [1.44, 1.05]], .02), A.slice([[0, 1.93], [.85, 1.93], [1.15, 1.79], [1.4, 1.36], [1.44, 1.05]], .15)], { b: .03, floor: false }) })
  k.mirror(() => solid(k, [[1.1, .1, 1.04], [1.44, .1, 1.04], [1.4, .1, 1.36], [1.26, .1, 1.62], [1.1, .1, 1.66]], [[1.1, T, 1.04], [1.44, T, 1.04], [1.4, T - .04, 1.32], [1.26, T - .08, 1.46], [1.1, T - .09, 1.48]])); k.at(0, 0, 0, () => pull(k, [[-1.12, .8], [1.12, .8], [1.12, T], [-1.12, T]], 1.04, 1.34))
  return id
}
/** The canvas over the mantlet: buttoned to the casting all around, round over the drum behind it, creased where the barrel lifts it. The sight looks out on the left, the machine gun on the right of the barrel. */
export function cover34(k) {
  const S = [[.13, 1.9, 1.9], [.24, 1.9, 1.88], [.42, 1.86, 1.84], [.62, 1.8, 1.79], [.8, 1.7, 1.69], [.92, 1.54, 1.54], [.99, 1.34, 1.36]]
  A.shell(k, S.map(([y, z, s]) => A.slice([[0, z], [.5, z], [.86, s - .02], [1.08, s - .14], [1.16, s - .34], [1.16, 1.0]], y)), { m: 'trim', soft: true, b: 0, floor: false })
  k.one(() => { k.tube([[-1.05, .2, 1.76], [-.8, .2, 1.89], [0, .2, 1.915], [.8, .2, 1.89], [1.05, .2, 1.76]], .022, { n: 5, m: 'frame', step: 2 }) })
  // creases that run away from the barrel
  k.one(() => { for (const s of [1, -1]) { k.tube([[s * .3, .74, 1.76], [s * .5, .84, 1.67], [s * .86, .9, 1.52]], .03, { n: 5, m: 'trim', step: 3 }); k.tube([[s * .3, .44, 1.86], [s * .6, .36, 1.86], [s * .92, .3, 1.8]], .03, { n: 5, m: 'trim', step: 3 }) } })
  k.at(.6, .68, 1.74, () => { k.lathe([[.115, -.06], [.115, .1], [.075, .11], [.075, .07]], { axis: 'z', n: 14, m: 'frame', hi: [1] }); k.lathe([[.08, .075], [0, .075]], { axis: 'z', n: 10, m: 'ink' }) })
  k.at(-.62, .6, 1.76, () => { k.box(.27, .27, .2, { b: .03, m: 'main' }); k.at(0, 0, .1, () => k.lathe([[.085, .006], [0, .006]], { axis: 'z', n: 12, m: 'ink' })); k.lathe([[.045, .08], [.045, .3], [0, .3]], { axis: 'z', n: 8, m: 'frame' }) })
}
/** The box on the back of the turret with its lid, clips, straps and the two extinguishers. */
export function box34(k) {
  const P = [[0, -1.0], [1.5, -1.0], [1.13, -2.6], [0, -2.6]]; k.one(() => A.shell(k, [A.slice(P, .24), A.slice(P, (x, z) => top34(z) - .01)], { b: .03 })); k.at(0, 0, 0, () => A.shell(k, [A.slice([[0, -1.3], [1.45, -1.3], [1.15, -2.64], [0, -2.64]], (x, z) => top34(z) - .05), A.slice([[0, -1.3], [1.45, -1.3], [1.15, -2.64], [0, -2.64]], (x, z) => top34(z) + .035)], { b: .025, floor: false }))
  const side = (z, y, fn) => A.on(k, [wall34(z) + .03, y, z], [.977, 0, -.212 * -1], fn)
  k.mirror(() => { for (const z of [-1.72, -2.42]) side(z, .68, () => { k.at(0, .02, 0, () => k.plate(rect(.075, .84), .03, { b: 0, m: 'trim' })); for (const y of [.4, -.42]) k.at(0, .03, y, () => A.brick(k, .13, .05, .06, { m: 'frame' })) }); side(-2.06, .9, () => k.at(0, .03, 0, () => A.brick(k, .05, .04, .4), [0, .7, 0])) })
  k.mirror(() => A.on(k, [.64, .7, -2.6], [0, 0, -1], () => { k.at(0, .11, -.24, () => k.lathe([[0, 0], [.09, 0], [.11, .05], [.11, .32], [.06, .4], [.05, .5], [0, .5]], { axis: 'z', n: 10, hi: [1] })); k.at(0, .1, -.04, () => A.brick(k, .27, .1, .07, { m: 'frame' })) })); k.one(() => { for (const x of [-.96, 0, .96]) k.at(x, 1.06, -2.63, () => A.brick(k, .12, .18, .05)) })
}
/** The roof of that turret: the cupola on its cast cone on the left, the loader's doors on the right, periscopes, fan, aiming vane, aerials, the lamp at the side, lifting eyes, spare links. */
export function roof34(k, { link = A.castLink({ guides: 1, pockets: 4, high: .09 }) } = {}) {
  k.at(.66, top34(-.48) - .03, -.48, () => { k.lathe([[.86, 0], [.8, .07], [.68, .17], [.64, .19]], { n: 24, hi: [1] }); k.at(0, .15, 0, () => cruiserCupola(k, { r: .66 })); k.at(.02, .2, .86, () => { k.at(0, -.06, 0, () => A.brick(k, .3, .2, .06)); k.tube([[-.13, 0, 0], [-.13, .24, 0], [.13, .24, 0], [.13, 0, 0]], .02, { n: 4, m: 'frame', step: 1 }); k.tube([[0, 0, 0], [0, .3, 0]], .016, { n: 4, m: 'frame' }) }) })
  k.at(-.66, top34(-.5), -.5, () => { k.plate(rect(.96, 1.1, .06), .05, { b: .02 }); for (const s of [1, -1]) k.at(0, .05, s * .27, () => { k.plate(rect(.84, .5, .05), .06, { b: .025 }); k.at(.1, .06, s * .1, () => A.handle(k)); k.one(() => { for (const x of [-.26, .26]) k.at(x, .06, s * .24, () => A.brick(k, .12, .08, .12)) }) }) })
  const S = [.274, 0, 0]; for (const x of [.72, -.7]) k.at(x, top34(.68), .68, () => A.periscope(k, { s: 1.05 }), S); k.at(.02, top34(.62), .62, () => k.lathe([[.22, -.02], [.24, .05], [.31, .06], [.31, .11], [.18, .18], [0, .19]], { n: 18, hi: [3] }), S); k.at(-.2, top34(1), .98, () => A.roundHatch(k, .1, { grip: false, hinge: null }), S)
  k.at(-.86, top34(-1.46) + .02, -1.46, () => { k.lathe([[.13, 0], [.13, .03], [.06, .05], [.06, .16]], { n: 9, m: 'frame' }); A.aerial(k, 1.7, { r: .018 }) }); k.at(.0, top34(-1.62) + .02, -1.62, () => A.aerial(k, .8, { r: .024 })); k.at(.1, top34(-1.05), -1.05, () => A.mushroom(k, .2, .12))
  k.mirror(s => {
    A.on(k, [wall34(.92) + .01, .8, .92], [.96, 0, .28], () => { k.plate([[-.09, -.12], [.09, -.12], [.1, .06], [.05, .14], [-.05, .14], [-.1, .06]], .1, { b: .02 }); k.at(0, .101, .03, () => k.lathe([[.045, .004], [0, .004]], { n: 8, m: 'ink' })) })
    A.on(k, [wall34(-1.12) + .06, .76, -1.12], [.977, 0, .212], () => { A.spareTrack(k, 4, link, .74, .2, { along: 'z', bar: false }); for (const z of [.46, -.46]) k.at(0, .03, z, () => A.brick(k, .8, .08, .07)) })
    if (s > 0) { k.at(wall34(.3), .98, .3, () => { k.at(.12, -.04, 0, () => A.brick(k, .26, .07, .08)); k.at(.26, .04, 0, () => A.brick(k, .06, .18, .08)); k.at(.26, .24, .02, () => { k.lathe([[0, -.18], [.1, -.15], [.17, -.02], [.17, .07], [.14, .09]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.15, .07], [0, .08]], { axis: 'z', n: 12, m: 'glass' }) }) }) }
  })
}
/** The 77 mm gun: long and slim, with a smooth bulb that has two round holes on each side. y = 0 is its axis. tip: where it ends. */
export function gun77(k, { tip = 5.72 } = {}) {
  k.lathe([[.3, .6], [.27, .78], [.21, .92], [.2, 1.0]], { axis: 'z', n: 16, m: 'trim', soft: true }); k.lathe([[.215, .93], [.22, .95], [.22, .99], [.18, 1.0]], { axis: 'z', n: 14, m: 'frame' })
  k.moving('recoil', [0, 0, .6], () => {
    A.barrel(k, [[.5, .175], [1.4, .165], [tip - .6, .118]], { open: false, n: 14 }); const z = tip - .62, R = .2
    k.lathe([[.118, z], [.15, z + .01], [.15, z + .1], [.13, z + .11], [R * .94, z + .22], [R, z + .3], [R, z + .46], [R * .9, z + .56], [R * .72, z + .62], [.08, z + .62]], { axis: 'z', n: 16, hi: [1] }); k.lathe([[.085, tip], [.075, tip - .2], [0, tip - .2]], { axis: 'z', n: 10, m: 'ink' })
    for (const s of [1, -1]) for (const q of [.27, .47]) A.on(k, [s * (R - .012), 0, z + q], [s, 0, 0], () => k.lathe([[.085, .012], [0, .02]], { n: 10, m: 'ink' }))
  })
  return { mouth: [[0, 0, tip]] }
}
/** The sign of the 11th Armoured Division: a black bull that charges to the left as you look at it, its tail up, on yellow. w: how wide the field is. */
export const chargingBull = (k, w = .5, { on } = {}) => painted(k, on, () => k.one(() => {
  const h = w * .39, B = [[13, 58], [4, 54], [1, 44], [8, 50], [19, 50], [20, 38], [26, 44], [31, 40], [42, 32], [58, 29], [76, 32], [100, 37], [121, 39], [130, 35], [132, 26], [123, 18], [107, 16], [108, 10], [127, 11], [139, 23], [138, 38], [132, 50], [135, 64], [131, 74], [139, 86], [146, 92], [136, 96], [126, 87], [118, 72], [112, 74], [107, 84], [105, 95], [110, 103], [95, 103], [97, 84], [94, 76], [76, 82], [67, 82], [69, 95], [78, 108], [66, 111], [57, 100], [54, 84], [48, 88], [45, 98], [34, 111], [26, 107], [38, 92], [38, 84], [30, 93], [21, 95], [15, 86], [11, 71]].map(([x, y]) => [(75 - x) / 150 * w, (59 - y) / 59 * h])
  A.begin(k, 'glow'); k.quad([-w / 2, .006, h], [w / 2, .006, h], [w / 2, .006, -h], [-w / 2, .006, -h], [0, 1, 0]); A.begin(k, 'ink'); for (const [a, b, c] of ShapeUtils.triangulateShape(B.map(p => new Vector2(...p)), [])) { const P = [a, b, c].map(i => [B[i][0], .012, B[i][1]]), s = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]); s > 0 ? k.tri(...P, [0, 1, 0]) : k.tri(P[0], P[2], P[1], [0, 1, 0]) }
}))

// Comet I, spring of 1945, 29th Armoured Brigade: five big wheels below four small return rollers, level guards with low corners, an upright front plate, a low welded turret with a canvas cover over the mantlet, the long slim 77 mm gun with its round brake, spare links and a long box on the turret, two hoods over the outlet at the back.
models['uk-comet'] = { family: 'uk-cromwell', real: true, paint: { ...GREEN, trim: '#857a56', panel: '#a02c22', glow: '#efb424' }, build(rig, u) {
  cometGear(rig)
  rig.add('body', null, k => {
    const id = cometHull(k); cometGuards(k); cometFront(k); cometNose(k); cometDeck(k); id.back = cometStern(k)
    const N = (x, fn) => A.on(k, [x, 1.27, 4.445], [0, -.08, 1], fn); N(-.68, () => serial(k, '52', .24, { on: id.nose, back: 'panel' })); N(0, () => serial(k, 'T335049', .14, { on: id.nose })); N(.68, () => chargingBull(k, .5, { on: id.nose }))
    const B = (x, y, fn) => A.on(k, [x, y, C.back - .062], [0, 0, -1], fn); B(.15, 2.53, () => serial(k, 'T335049', .15, { on: id.back })); B(.6, 1.93, () => chargingBull(k, .46, { on: id.back })); B(-.6, 1.93, () => serial(k, '52', .19, { on: id.back, back: 'panel' }))
    k.at(2.16, C.guard, -1.9, () => A.tool(k, 'shovel', .7)); k.at(-2.16, C.guard, -1.9, () => A.tool(k, 'pick', .7)); k.at(-2.0, C.guard, -3.5, () => A.tool(k, 'bar', .7))
  })
  const tur = rig.node(null, [0, C.roof + .06, 0])
  rig.add('turret', tur, k => {
    const id = turret34(k); cover34(k); box34(k); roof34(k); k.mirror(() => A.on(k, [wall34(-.38), .74, -.38], [.982, 0, .19 * -1], () => squadron(k, 'triangle', .3, { on: id, m: 'glow' })))
  })
  rig.main = rig.add('main', rig.node(tur, [0, .58, 1.1]), k => gun77(k))
  return { tur }
} }

// ================================================================ the Centaur with the anti-aircraft turret
// The hull of the Cromwell with flat front fenders, no machine gun and boxes that differ left and right. From the maker's photographs of the Mk I and Mk II.
/** The big wheel with the first tyre: a ring of round holes through the rubber. */
export function holedWheel(k, r, o) { cruiserWheel(k, r, o); const h = (o?.w ?? .64) / 2; k.one(() => ring(30, t => k.at(h - .008, Math.cos(t) * (r - .05), Math.sin(t) * (r - .05), () => lx(k, [[.033, .004], [0, .004]], { n: 6, m: 'ink' })))) }
/** Level guards with flat fenders: a crease, a steep front plate, a side plate with a pressed rib that hangs low in front and behind. */
export function flatGuards(k) {
  const G = GUARD, F = [[2.4, G], [3.96, G], [4.5, 1.88], [4.78, 1.36]], R = [[-4.8, G], [-5.3, 1.86], [-6.02, 1.3]], X = 2.5
  k.mirror(() => {
    k.at((HALF + X) / 2 - .03, G - .025, -1.2, () => A.brick(k, X - HALF, .05, 7.24)); bent(k, F, 1.72, X, .05); bent(k, R, 1.72, X, .05)
    k.at(X - .02, 0, 0, () => A.prism(k, [[2.0, G], ...F.slice(1), [4.6, 1.26], [3.98, 1.42], [2.12, 1.87], [-3.0, 1.87], [-4.08, 1.6], [-5.72, 1.14], [-6.02, 1.3], [-5.3, 1.86], [-4.8, G]], { w: .06, b: 0 }))
    k.at(1.72, 0, 0, () => { A.prism(k, [[2.9, G], ...F.slice(1), [4.6, 1.3], [4.44, 1.4], [4.3, 1.62], [2.9, 1.8]], { w: .06, b: 0 }); A.prism(k, [[-4.8, G - .02], [-5.3, 1.84], [-6.02, 1.3], [-5.86, 1.12], [-4.8, 1.5]], { w: .06, b: 0 }) })
    // the seams and the pressed ribs of the side plate, its bolts
    A.on(k, [X + .012, 1.8, 3.1], [1, 0, 0], () => A.brick(k, .05, .04, 1.3, { foot: true }), [0, -.33, .94]); A.on(k, [X + .012, 1.76, -4.4], [1, 0, 0], () => A.brick(k, .05, .04, 1.1, { foot: true }), [0, .3, .95]); for (const z of [3.94, -3.3]) A.on(k, [X + .012, z > 0 ? 1.7 : 1.85, z], [1, 0, 0], () => k.plate(rect(.02, z > 0 ? .5 : .2), .008, { b: 0, m: 'ink' }))
    k.one(() => { for (const [z, y] of [[3.86, 1.9], [3.86, 1.54], [4.02, 1.9], [4.02, 1.5], [4.44, 1.8], [4.66, 1.44], [2.9, 1.92], [2, 1.93], [1.2, 1.93], [.4, 1.93], [-.4, 1.93], [-1.2, 1.93], [-2, 1.93], [-2.8, 1.93], [-3.6, 1.92], [-4.6, 1.92], [-5.2, 1.74]]) A.on(k, [X + .01, y, z], [1, 0, 0], () => k.lathe([[.03, 0], [0, .028]], { n: 5 })) })
    k.at(1.86, G, 3.5, () => stalk(k, .42)); for (const t of [.3, .66, 1]) k.at(2.11, lerp(1.86, 1.3, t) + .05, lerp(-5.3, -6.02, t) - .02, () => A.brick(k, .74, .05, .2))
  })
}
/** A box on a guard: an upright outer wall, a slanted lid with a lip, clasps. folds: how many run along the lid. s: 1 left, -1 right. z0, z1: from back to front. */
export function guardBox(k, s, z0, z1, { x0 = HALF - .02, x1 = 2.36, low = 2.36, high = 2.56, clasps = 3, folds = 0 } = {}) {
  const G = GUARD, L = z1 - z0; pull(k, [[x0, G], [x1, G], [x1, low], [x0, high]].map(([x, y]) => [x * s, y]), z0, z1); pull(k, [[x0, high + .045], [x0, high], [x1 + .03, low - .02], [x1 + .03, low - .07], [x1 + .06, low - .07], [x1 + .06, low + .02]].map(([x, y]) => [x * s, y]), z0 - .03, z1 + .03)
  const d = x1 - x0, h = high - low; A.on(k, [(x0 + x1) / 2 * s, (low + high) / 2 + .04, (z0 + z1) / 2], [s * h, d, 0], () => k.one(() => { for (let i = 1; i <= folds; i++) k.at((i / (folds + 1) - .5) * d, 0, 0, () => k.plate(rect(.025, L * .97), .012, { b: 0 })) }), [0, 0, 1])
  k.one(() => { for (let i = 0; i < clasps; i++) k.at((x1 + .05) * s, low - .08, lerp(z0, z1, (i + .5) / clasps), () => { A.brick(k, .05, .2, .07, { m: 'frame' }); k.at(-.06 * s, .13, 0, () => A.brick(k, .16, .04, .05, { m: 'frame' })) }) }); A.on(k, [x1 * s, lerp(G, low, .36), (z0 + z1) / 2], [s, 0, 0], () => A.brick(k, L * .9, .04, .05, { foot: true }))
}
/** The front of the anti-aircraft tanks: the driver's round port swung open on its long hinge, a bolted disc where the machine gun was, the door with its block on the left side only, what stands on the roof. swing: how far the driver's port is turned back from the plate. hatches: false leaves out the lids on the roof and the door, for hatches of your own. Returns the id of the disc. */
export function blankFront(k, { swing = 0, hatches = true } = {}) {
  A.on(k, [-.5, 2.2, 3.15], [0, 0, 1], () => {
    k.lathe([[.27, .03], [.3, .03], [.31, .012], [.34, .01]], { n: 20, hi: [0] }); k.lathe([[.27, .025], [0, .012]], { n: 20, m: 'ink' }); k.at(-.06, .02, .02, () => A.brick(k, .12, .03, .3, { m: 'frame' })); k.at(.37, .05, 0, () => { A.brick(k, .09, .1, .68); k.at(.02, .06, -.36, () => k.rod(.045, .72, { axis: 'z', n: 7 })) })
    k.at(.74 - swing * .12, .06 + swing * .26, 0, () => { k.lathe([[.31, 0], [.31, .13], [.28, .15], [.25, .11], [0, .11]], { n: 22, hi: [2] }); k.at(0, .15, -.01, () => { A.brick(k, .4, .1, .22); k.at(0, .055, 0, () => A.brick(k, .26, .01, .07, { m: 'ink' })) }); k.one(() => { for (const z of [.19, -.2]) k.at(0, .12, z, () => A.brick(k, .22, .05, .05)) }); for (const z of [.13, -.13]) k.at(-.29, .06, z, () => A.brick(k, .2, .08, .1)) }, [0, 0, swing])
  })
  let disc; A.on(k, [.46, 2.2, 3.15], [0, 0, 1], () => { k.lathe([[.365, 0], [.365, .045], [.35, .055], [0, .055]], { n: 26, hi: [1] }); disc = k.piece; k.one(() => ring(6, a => k.at(Math.sin(a) * .28, .055, Math.cos(a) * .28, () => k.lathe([[.03, 0], [0, .025]], { n: 6 })), PI / 6)) })
  for (const x of [-1.02, -.56]) k.at(x, ROOF, 2.88, () => { k.lathe([[.17, 0], [.17, .1], [.14, .12], [.14, .15], [.1, .15]], { n: 14, hi: [1] }); k.lathe([[.1, .13], [0, .13]], { n: 10, m: 'ink' }); k.at(0, .14, 0, () => A.brick(k, .14, .1, .12, { m: 'frame' })) })
  k.at(.02, ROOF, 2.82, () => k.lathe([[.22, 0], [.22, .05], [.31, .06], [.31, .1], [.2, .15], [0, .165]], { n: 20, hi: [3] })); if (!hatches) return disc
  k.at(-.76, ROOF, 2.3, () => { k.plate(rect(.94, .68, .05), .04, { b: .015 }); for (const s of [1, -1]) k.at(s * .23, .04, 0, () => { k.plate(rect(.43, .6, .04), .05, { b: .02 }); k.at(0, .05, .1, () => A.handle(k, .2, .07)) }) }); k.at(.66, ROOF, 2.3, () => { k.plate(rect(.8, .6, .05), .05, { b: .02 }); k.at(0, .05, 0, () => A.handle(k, .22, .08)) })
  A.on(k, [HALF, 2.26, 2.32], [1, 0, 0], () => {
    k.plate(rect(1.26, .5), .035, { b: 0 }); k.at(.4, .03, .05, () => { k.loft([{ y: 0, p: rect(.38, .3) }, { y: .15, p: [[-.16, -.02], [.16, -.02], [.16, .12], [-.16, .12]] }], {}); k.at(0, .086, -.09, () => A.brick(k, .3, .02, .07, { m: 'ink' }), [-.66, 0, 0]) }); k.at(-.18, .04, .02, () => A.handle(k, .2, .08), [0, PI / 2, 0]); k.one(() => { for (const [x, z] of [[-.5, .16], [-.5, -.16], [-.3, .18], [.12, .18]]) k.at(x, .035, z, () => k.lathe([[.035, 0], [0, .035]], { n: 5 })) }); k.at(.66, .05, -.25, () => k.rod(.04, .5, { axis: 'z', n: 7 }))
  })
  return disc
}
/** The nose of the anti-aircraft tanks: rivets, two angle irons across it, a lamp between two bent rods on each side, shackles folded back on top and D shackles that hang in front, the extinguisher across the left guard (tube). lens: what the lamps show in front. */
export function blankNose(k, { tube = true, lens = 'glass' } = {}) {
  const y = z => 1.86 - (z - 3.12) * .2615, G = (x, z, fn, up) => A.on(k, [x, y(z) + .012, z], [0, .967, .253], fn, up), N = (x, h, fn) => A.on(k, [x, h, 4.455], [0, -.05, 1], fn)
  for (const z of [3.5, 4.02]) G(0, z, () => { A.brick(k, 3.34, .04, .13, { foot: true }); k.at(0, .055, -.05, () => A.brick(k, 3.34, .11, .035)) })
  k.one(() => { for (const [z, n, w] of [[3.26, 9, .3], [3.76, 7, .42], [4.24, 15, .22], [4.36, 15, .22]]) for (let i = 0; i < n; i++) G((i - (n - 1) / 2) * w, z, () => k.lathe([[.034, 0], [0, .035]], { n: 5 })); for (const s of [1, -1]) for (const x of [1.36, 1.6]) for (const h of [1.12, 1.36]) N(s * x, h, () => k.lathe([[.04, 0], [0, .04]], { n: 5 })) })
  k.mirror(s => {
    G(.86, 3.78, () => { k.at(0, .08, 0, () => A.brick(k, .1, .16, .1)); k.at(0, .25, 0, () => { k.lathe([[0, -.13], [.1, -.11], [.17, -.02], [.17, .1], [.14, .11]], { axis: 'z', n: 16, hi: [3] }); k.lathe([[.15, .09], [0, .1]], { axis: 'z', n: 14, m: lens }) }) })
    for (const x of [.64, 1.06]) { const g = y(4.32), b = y(3.5); k.tube([[x, g, 4.32], [x + .01, g + .36, 4.25], [x + .01, g + .46, 4.16], [x, b + .3, 3.62], [x, b + .24, 3.53], [x, b, 3.5]], .03, { n: 6, step: 2 }) }
    G(1.42, 4.12, () => { A.brick(k, .36, .07, .4, { foot: true }); k.at(0, .13, .08, () => { A.brick(k, .13, .16, .16); k.lathe([[.05, -.17], [.05, .17], [0, .17]], { axis: 'x', n: 7 }) }); k.at(0, .17, .04, () => k.tube([[-.13, 0, .06], [-.15, 0, -.18], [-.09, 0, -.34], [0, 0, -.4], [.09, 0, -.34], [.15, 0, -.18], [.13, 0, .06]], .05, { n: 6 })) })
    N(1.06, 1.36, () => { k.plate(rect(.2, .26), .06, { b: .02 }); k.at(0, .08, .04, () => A.brick(k, .09, .14, .16)) }); k.at(1.06, 1.33, 4.6, () => { k.lathe([[.04, -.19], [.04, .19], [0, .19]], { axis: 'x', n: 7 }); k.tube([[-.1, .02, 0], [-.14, -.1, .02], [-.14, -.24, .03], [-.08, -.34, .03], [0, -.38, .03], [.08, -.34, .03], [.14, -.24, .03], [.14, -.1, .02], [.1, .02, 0]], .045, { n: 6 }) })
  })
  if (tube) k.at(2.1, GUARD + .03, 3.36, () => { for (const x of [-.22, .2]) k.at(x, .04, 0, () => A.brick(k, .06, .1, .26)); k.at(0, .13, 0, () => { k.lathe([[0, -.36], [.05, -.36], [.09, -.32], [.09, .24], [.05, .32], [.05, .37], [0, .37]], { axis: 'x', n: 12 }); k.tube([[-.36, 0, 0], [-.46, .01, 0], [-.52, -.05, .02], [-.52, -.16, .04]], .035, { n: 6, m: 'frame' }); k.at(.4, 0, 0, () => A.brick(k, .06, .12, .05, { m: 'frame' })) }) }, [0, -.12, 0])
}
// the corners of the turret, from the solved photograph; y from the roof of the hull
const AA = { base: .12, slot: .28, pin: [.5, 1.42], R: .78, foot: 1.48, wall: -.27 }, onFront = (x, y) => [x, y, 1.85 - (y - .12) * .074]
/** The turret of the A.A. Mk II: a front of one plate with ten bolts and a window that is open above, sides that spread, rear plates that rise to a wall with two notches around the open back. Returns the id of the side plate. */
export function skyTurret(k) {
  const B = AA.base, s0 = AA.slot, W = AA.wall, H = AA.foot, inner = 'frame', o = { inner, th: .07, from: [0, .7, 0] }; let id
  k.lathe([[1.36, -.02], [1.36, B]], { n: 26, m: 'frame' }); k.at(0, B - .01, 0, () => k.plate([[-1.06, 1.8], [-1.48, .1], [-1.0, -1.66], [1.0, -1.66], [1.48, .1], [1.06, 1.8]], .03, { m: 'frame', b: 0 }))
  const front = [[-1.1, B], [1.1, B], [1.05, 1.13], [.93, 1.2], [s0, 1.2], [s0 - .01, .44], [.2, .35], [-.2, .35], [-s0 + .01, .44], [-s0, 1.2], [-.93, 1.2], [-1.05, 1.13]].map(p => onFront(...p)); panel(k, front, { inner, th: .12, out: [0, 0, 1], hi: [2, 3, 9, 10], edge: .03 })
  const back = [[-1.02, B, -1.68], [1.02, B, -1.68], [.97, 1.65, -1.42], [-.97, 1.65, -1.42]]; panel(k, back, { ...o, hi: [2], edge: .03 }); k.one(() => { for (const x of [-.7, .7]) for (const y of [.4, 1.3]) A.on(k, [x, y, -1.68 + (y - B) * .17], [0, .17, -1], () => k.lathe([[.045, 0], [0, .045]], { n: 6 })) })
  k.mirror(s => {
    const q = [[1.1, B, 1.8], [1.5, B, .1], [1.43, 1.09, .1], [1.05, 1.13, 1.72]], r = [[1.5, B, .1], [1.02, B, -1.68], [.97, 1.65, -1.42], [1.19, 1.72, -.62], [1.24, 1.38, -.5], [1.43, 1.09, .1]]
    const p = panel(k, q, { ...o, hi: [2], edge: .03 }); if (s > 0) id = p.id; panel(k, r, { ...o, hi: [2, 4], edge: .03 })
    // the roof in front of the opening: a strip beside the slot of the guns, two slanted corners; the wing of the wall
    const up = { ...o, out: [0, 1, 0], th: .05 }; panel(k, [[s0, 1.18, 1.74], [.93, 1.18, 1.74], [.93, H, W], [s0, H, W]], up); panel(k, [[.93, 1.18, 1.74], [1.05, 1.13, 1.74], [1.43, 1.09, .1]], up); panel(k, [[.93, 1.18, 1.74], [1.43, 1.09, .1], [.93, H, W]], up); panel(k, [[1.43, 1.09, .1], [1.24, 1.38, -.5], [.93, H, W]], up)
    panel(k, [[.93, H - .02, W], [1.24, 1.36, -.5], [1.19, 1.72, -.62], [.93, 1.67, W]], { ...o, out: [.6, .1, .9], th: .05, hi: [2], edge: .03 })
  })
  const j = 1.18 + .3 * .55; panel(k, [[-s0, j, .64], [s0, j, .64], [s0, H, W], [-s0, H, W]], { ...o, out: [0, 1, 0], th: .05 }); panel(k, [[-s0, j, .64], [s0, j, .64], [s0, j - .3, .64], [-s0, j - .3, .64]], { inner, th: .04, out: [0, 0, 1] })
  // the wall with a notch in front of each of the two men
  panel(k, [[-.93, H - .02], [.93, H - .02], [.93, 1.67], [.44, 1.67], [.42, 1.58], [.35, 1.52], [.25, 1.54], [.22, 1.67], [-.33, 1.67], [-.35, 1.58], [-.42, 1.52], [-.52, 1.54], [-.55, 1.67], [-.93, 1.67]].map(([x, y]) => [x, y, W - (y - H) * .1]), { ...o, out: [0, 0, 1], th: .05, hi: [2, 7, 12], edge: .03 })
  return id
}
/** What is bolted to that turret and what one sees in its open back: the men's seats and boxes, the frame of bent tube for the canvas, the foot of the aerial, the lamp. */
export function skyFittings(k) {
  k.one(() => { for (const s of [1, -1]) for (const [x, y] of [[.54, 1.05], [.91, 1.04], [.76, .64], [.52, .23], [.93, .22]]) A.on(k, onFront(x * s, y), [0, .074, 1], () => boss(k, .062)) })
  k.mirror(s => {
    A.on(k, [1.17, 1.02, 1.44], [.97, .06, .22], () => { for (const z of [.08, -.09]) k.at(0, .01, z, () => { k.plate([[-.05, -.09], [.05, -.09], [.09, -.05], [.09, .05], [.05, .09], [-.05, .09], [-.09, .05], [-.09, -.05]], .05, { b: .015, m: z > 0 ? 'frame' : 'main' }); k.lathe([[z > 0 ? .055 : .035, .054], [0, .054]], { n: 10, m: 'ink' }) }) })
    A.on(k, [1.12, .97, -.9], [1.85, .15, -.5], () => k.lathe([[.085, 0], [.085, .09], [0, .24]], { n: 12, hi: [0] })); k.at(.99, 1.62, -1.3, () => k.tube([[0, -.08, 0], [.06, .02, 0], [.07, .16, -.04], [.02, .2, -.06]], .028, { n: 5, m: 'frame' }))
    // a seat, the box for magazines on the wall
    k.at(.5, .42, -.72, () => { k.box(.5, .1, .42, { b: .03, m: 'trim' }); k.at(0, .34, -.3, () => k.box(.46, .42, .08, { b: .03, m: 'trim' }), [-.16, 0, 0]); k.at(0, -.18, 0, () => k.rod(.05, .3, { n: 7, m: 'frame' })) }); k.at(1.05, .62, -.72, () => { A.brick(k, .22, .44, .62, { m: 'panel' }); k.one(() => { for (const z of [-.2, 0, .2]) k.at(0, .23, z, () => A.brick(k, .16, .06, .13, { m: 'frame' })) }) }, [0, -s * .26, 0])
  })
  k.tube([[.7, 1.6, -1.12], [.68, 1.72, -1.1], [.47, 1.96, -.9], [.42, 1.99, -.88], [-.42, 1.99, -.88], [-.47, 1.96, -.9], [-.68, 1.72, -1.1], [-.7, 1.6, -1.12]], .026, { n: 6, m: 'frame', step: 1 })
  k.at(.61, 1.46, -.17, () => { k.lathe([[.075, 0], [.075, .04], [.05, .06], [.05, .2], [.035, .22], [.035, .32], [0, .32]], { n: 9, m: 'frame', hi: [2] }); const T = [0, 1, 2].map(i => [Math.sin(i * 2.094) * .15, .3, Math.cos(i * 2.094) * .15]); k.one(() => { T.forEach((p, i) => { k.tube([[p[0] * .3, .12, p[2] * .3], p], .012, { n: 4, m: 'frame' }); k.tube([p, T[(i + 1) % 3]], .012, { n: 4, m: 'frame' }) }) }) })
  k.at(.5, 1.22, 1.5, () => { k.lathe([[.07, 0], [.05, .05], [.05, .14]], { n: 8, m: 'frame' }); k.at(0, .27, 0, () => { k.lathe([[0, -.1], [.1, -.08], [.145, .02], [.145, .07], [.12, .08]], { axis: 'z', n: 16, hi: [3] }); k.lathe([[.125, .06], [0, .07]], { axis: 'z', n: 14, m: 'glass' }); k.at(.17, 0, -.02, () => A.brick(k, .1, .04, .04, { m: 'frame' })) }) }); k.at(-.62, 1.2, 1.36, () => A.periscope(k, { s: .8 }), [.14, 0, 0])
}
/** Two 20 mm Polsten guns side by side in a shield that is a piece of a drum and turns with them. y = 0, z = 0: its axis. */
export function polstens(k) {
  const R = AA.R, P = Array.from({ length: 9 }, (_, i) => { const a = lerp(-.25, 1.55, i / 8); return [Math.cos(a) * R, Math.sin(a) * R] }), end = 2.42
  bent(k, P, -.27, .27, .05, { soft: true, inner: 'frame' }); k.mirror(() => k.at(.25, 0, 0, () => A.prism(k, [...P.map(([z, y]) => [z * .94, y * .94]), [.4, -.12], [.05, .3]], { w: .03, b: 0, m: 'frame' }))); A.on(k, [0, Math.sin(-.17) * R, Math.cos(-.17) * R], [0, -.17, 1], () => k.lathe([[.045, 0], [.045, .04], [0, .06]], { n: 6 }))
  k.at(0, -.02, .2, () => A.brick(k, .46, .3, .66, { m: 'frame' })); k.moving('recoil', [0, 0, .3], () => k.mirror(() => k.at(.17, .0, 0, () => {
    k.at(0, 0, -.34, () => { A.brick(k, .15, .2, 1.5, { m: 'frame' }); k.at(0, .13, .16, () => A.brick(k, .12, .1, .34, { m: 'panel' })); k.at(0, 0, -.8, () => k.lathe([[.075, -.12], [.075, .1]], { axis: 'z', n: 8, m: 'frame' })) })
    // the jacket with its slots, the collar, the thin barrel with a flared end
    k.lathe([[.085, R - .03], [.085, R + .03], [.068, R + .04], [.068, R + .5], [.08, R + .51], [.08, R + .6], [.05, R + .62], [.036, R + .66], [.03, end - .1], [.045, end - .07], [.045, end], [.024, end]], { axis: 'z', n: 12, m: 'frame', hi: [3, 5, 9] }); k.lathe([[.026, end - .01], [0, end - .04]], { axis: 'z', n: 8, m: 'ink' })
    k.one(() => { for (let i = 0; i < 6; i++) for (const a of [.4, 1.57, 2.74, -1.57]) k.at(0, 0, R + .1 + i * .068, () => k.at(0, .067, 0, () => A.brick(k, .055, .008, .034, { m: 'ink' })), [0, 0, a]) })
  })))
  return { mouth: [[.17, 0, end], [-.17, 0, end]] }
}

// Centaur A.A. Mk II, 1944: the low bolted hull of the Cromwell on five wheels with holes in their tyres, flat fenders, a blank disc where the machine gun was; a tall turret of flat plates, open at the back, with two thin 20 mm guns that stand up out of a curved shield.
models['uk-centaur-aa'] = { family: 'uk-cromwell', real: true, paint: { ...GREEN, trim: '#6b5a3c', panel: '#33362b' }, build(rig) {
  cruiserGear(rig, { wheel: holedWheel })
  rig.add('body', null, k => {
    const id = cruiserHull(k); flatGuards(k); guardBox(k, 1, -.98, 1.08); guardBox(k, -1, -1.3, 3.12, { x1: 2.28, low: 2.3, clasps: 5 }); guardBox(k, -1, -4.6, -2.9, { low: 2.3, high: 2.42, x0: 1.86, clasps: 2 }); blankFront(k); blankNose(k); cruiserDeck(k, { cowl: false, roll: false }); cruiserStern(k)
    A.on(k, [.04, 1.29, 4.462], [0, -.05, 1], () => serial(k, 'T184415U', .2, { on: id.nose })); k.at(2.16, GUARD, -2.6, () => A.tool(k, 'bar', .8))
  })
  const tur = rig.node(null, [0, ROOF, 0]); rig.add('turret', tur, k => { const id = skyTurret(k); skyFittings(k); A.on(k, [1.33, .62, .7], [.975, .07, .22], () => squadron(k, 'triangle', .11, { on: id, w: .022 })) })
  rig.main = rig.add('main', rig.node(tur, [0, ...AA.pin], [-.5, 0, 0]), k => polstens(k))
  return { tur }
} }

// ================================================================ the Centaur with the 95 mm howitzer
// The hull of the Centaur as the Royal Marines drove it inland in June 1944: the front fenders gone, hatches open, tow gear on the nose, a scale of degrees around the turret. From two photographs of 13 June 1944 and the two tanks that stand at the coast where they landed.
/** A flat painted shape of corners [x, y, z] that looks along n, whichever way its corners run. */
const flat = (k, P, n) => { const Q = dot(cross(sub(P[1], P[0]), sub(P[2], P[0])), n) < 0 ? [...P].reverse() : P; for (let i = 1; i + 1 < Q.length; i++) k.tri(Q[0], Q[i], Q[i + 1], n) }
// the wall of the turret as one line around it, from the middle of the back over the left side to the front and on
const WALL27 = (() => { const h = [[0, -2.1], [1.03, -2.1], [1.53, -.72], [1.289, 1.6]], P = [...h, ...h.slice(1).reverse().map(([x, z]) => [-x, z])]; let from = 0; return P.map((p, i) => { const q = P[(i + 1) % P.length], n = Math.hypot(q[0] - p[0], q[1] - p[1]), w = { p, d: [(q[0] - p[0]) / n, (q[1] - p[1]) / n], n, from }; from += n; return w }) })(), ROUND27 = WALL27[WALL27.length - 1].from + WALL27[WALL27.length - 1].n
/** How far along that line a bearing lies: 0 at the back, 90 on the left side, 180 in front, in degrees. */
const bearing27 = b => { const e = [Math.sin(b / 180 * PI), -Math.cos(b / 180 * PI)]; for (const { p, d, n, from } of WALL27) { const t = -(p[0] * e[1] - p[1] * e[0]) / (d[0] * e[1] - d[1] * e[0]); if (t >= -1e-6 && t <= n && (p[0] + d[0] * t) * e[0] + (p[1] + d[1] * t) * e[1] > 0) return from + t } return 0 }
/** The place s along that line: where it is, how it runs, how the wall looks. edge: how far to stay away from the corners. */
const spot27 = (s, edge = 0) => { const q = (s + ROUND27) % ROUND27, w = WALL27.find(w => q < w.from + w.n + 1e-6), t = Math.min(w.n - (w === WALL27[WALL27.length - 1] ? 0 : edge), Math.max(w.from ? edge : 0, q - w.from)); return { x: w.p[0] + w.d[0] * t, z: w.p[1] + w.d[1] * t, d: w.d, n: [w.d[1], 0, -w.d[0]] } }
/** The scale of degrees the Royal Marines painted around their turrets, to lay the howitzer from the landing craft: a line for every degree, a longer one for every fifth, a long one for every tenth, with figures in two rows. 0 is at the back. on: the id of the turret. */
export function degreeScale(k, { on, m = 'accent' } = {}) {
  const front = z => z > 1.55
  painted(k, on, () => k.one(() => { A.begin(k, m); for (let b = 0; b < 360; b++) {
    const { x, z, d, n } = spot27(bearing27(b)), ten = b % 10 === 0, over = front(z) && x > -.5 && x < .64, l = ten ? (over ? .19 : front(z) ? .3 : .43) : b % 5 === 0 ? .08 : .05, w = (ten ? .026 : b % 5 === 0 ? .024 : .015) / 2, y = topY(z) - .035
    flat(k, [[-w, y], [w, y], [w, y - l], [-w, y - l]].map(([t, v]) => [x + d[0] * t + n[0] * .012, v, z + d[1] * t + n[2] * .012]), n)
  } }))
  const word = (b, text, low, off = 0) => { const s = bearing27(b) + off, { x, z } = spot27(s), over = front(z) && x > -.5 && x < .64, h = over ? .13 : .15, step = h * .56; [...text].forEach((c, i) => {
    // in the upper row the line runs between the last two figures
    const t = low ? ((text.length - 1) / 2 - i) * step : (text.length - 1.5 - i) * step + (i === text.length - 1 ? -.02 : .02), q = spot27(s + t, h * .3)
    A.on(k, [q.x, topY(q.z) - (low ? (front(z) ? .42 : .56) : .182), q.z], q.n, () => k.at(0, 0, 0, () => serial(k, c, h, { on, m }), [0, 0, 0], [.72, 1, 1]))
  }) }
  for (const b of [10, 30, 50, 70, 90, 110, 140, 160, 170, 190, 210, 250, 270, 290, 310, 330, 350]) word(b, String(b), false, b === 140 ? .05 : 0)
  for (const b of [20, 40, 60, 80, 100, 120, 130, 150, 200, 220, 230, 240, 260, 280, 300, 320, 340, 360]) word(b, String(b), true, b === 220 ? -.12 : 0)
}
/** The 95 mm howitzer: a short smooth tube and the long thick weight around its muzzle that is cut flat below; behind the window the inner shield with the hole of the machine gun. y = 0 is its axis, z = 0 the trunnions. tip: where it ends. */
export function howitzer95(k, { tip = 2.4 } = {}) {
  A.prism(k, [[-.2, -.31], [.12, -.31], [.2, -.22], [.2, .22], [.12, .31], [-.2, .31]], { w: .86, b: .03 })
  k.at(.3, .07, .2, () => { k.lathe([[.1, 0], [.095, .05], [.05, .055]], { axis: 'z', n: 12, hi: [0] }); k.lathe([[.036, .02], [.036, .15], [0, .15]], { axis: 'z', n: 8, m: 'frame' }) })
  k.moving('recoil', [0, 0, .4], () => {
    k.lathe([[.19, .18], [.19, .34], [.165, .36], [.155, .46], [.128, tip - .6], [.128, tip - .55]], { axis: 'z', n: 18, hi: [1] })
    const n = 24, R = .19, cut = .148, D = (r, c, z) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, u = Math.cos(a), q = u * r < -c ? c / -u : r; return [Math.sin(a) * q, u * q, z] }), a = tip - .62
    skin(k, [D(.125, .125, a), D(R - .012, cut - .012, a), D(R, cut, a + .015), D(R, cut, tip - .015), D(R - .012, cut - .012, tip), D(.098, .098, tip), D(.084, .084, tip - .012), D(.08, .08, tip - .3)], { hi: (i, j) => i === 1 || i === 3 })
    k.at(0, 0, tip - .29, () => k.lathe([[.08, 0], [0, 0]], { axis: 'z', n: 12, m: 'ink' }))
  })
  return { mouth: [[0, 0, tip]] }
}
/** What is left of the waterproofing around the window for the gun: a torn dark seam and white scraps. on: the id of the turret. */
function scraps27(k, on) {
  const W = (P, m) => { A.begin(k, m); flat(k, P.map(([x, y]) => [x, y, 1.611]), [0, 0, 1]) }
  painted(k, on, () => k.one(() => {
    for (const P of [[[-.43, .28], [-.36, .3], [-.36, 1.0], [-.41, 1.05], [-.45, .8]], [[.54, .3], [.6, .26], [.62, .6], [.58, 1.04], [.54, 1.0]], [[-.41, 1.05], [-.36, 1.0], [.54, 1.0], [.58, 1.04], [.2, 1.045]], [[-.43, .28], [-.1, .2], [.3, .24], [.6, .26], [.54, .3], [-.36, .3]]]) W(P, 'frame')
  }))
  painted(k, on, () => k.one(() => {
    for (const P of [[[-.58, .98], [-.56, 1.07], [-.47, 1.1], [-.42, 1.04], [-.46, .94], [-.52, .92]], [[-.52, .84], [-.49, .85], [-.475, .7], [-.5, .62], [-.525, .68]], [[-.44, .8], [-.41, .78], [-.4, .66], [-.425, .6], [-.455, .66]], [[-.56, .54], [-.53, .54], [-.49, .42], [-.52, .42]], [[-.54, .32], [-.44, .3], [-.38, .22], [-.46, .18], [-.55, .24]], [[.63, .46], [.66, .44], [.65, .28], [.61, .27]], [[.3, .2], [.44, .21], [.5, .17], [.34, .16]]]) W(P, 'accent')
  }))
  k.at(-.2, .24, 1.62, () => k.plate([[-.18, -.05], [.2, -.03], [.14, .07], [-.02, .03], [-.14, .06]], .02, { b: 0 }), [.5, 0, 0]); k.at(.36, .25, 1.62, () => k.plate([[-.16, -.04], [.14, -.05], [.16, .05], [.02, .02]], .02, { b: 0 }), [.35, .1, 0])
}
/** The same wheel for a tank with much on it: the holes as flat patches. */
export function lightWheel(k, r, o) { cruiserWheel(k, r, o); const h = (o?.w ?? .64) / 2; k.one(() => { A.begin(k, 'ink'); ring(30, t => flat(k, [0, 1, 2, 3, 4, 5].map(i => [h - .004, Math.cos(t) * (r - .05) + Math.cos(i * PI / 3) * .033, Math.sin(t) * (r - .05) + Math.sin(i * PI / 3) * .033]), [1, 0, 0])) }) }
/** The level guards of a Centaur that has lost its front fenders: a bare shelf with a lip along its edge, bent and torn in front, the wall of the hull below it, steep flat fenders with side plates behind. */
export function bareGuards(k) {
  const G = GUARD, X = 2.5, R = [[-4.8, G], [-5.3, 1.86], [-6.02, 1.3]]
  k.mirror(s => {
    const f = s > 0 ? [[2.86, G], [3.1, G - .005], [3.22, G - .03], [3.3, G - .08]] : [[2.86, G], [3.0, G + .015], [3.1, G + .05]]
    k.at((HALF + X) / 2 - .03, G - .025, -.97, () => A.brick(k, X - HALF, .05, 7.68)); bent(k, f, 1.7, X, .04); bent(k, R, 1.72, X, .05)
    k.at(X - .02, 0, 0, () => { A.prism(k, [[2.9, G], [2.86, G - .11], [-2.3, G - .11], [-2.34, G]], { w: .05, b: 0 }); if (s > 0) A.prism(k, [[2.88, G - .02], [3.3, G - .08], [3.22, G - .27], [3.1, G - .2], [2.88, G - .11]], { w: .04, b: 0 }); A.prism(k, [[-2.34, G], [-2.3, G - .11], [-2.62, 1.86], [-5.6, 1.1], [-6.02, 1.3], [-5.3, 1.86], [-4.8, G]], { w: .05, b: 0 }) })
    k.at(1.72, 0, 0, () => A.prism(k, [[-4.8, G - .02], [-5.3, 1.84], [-6.02, 1.3], [-5.86, 1.12], [-4.8, 1.5]], { w: .06, b: 0 }))
    // the end of the hull's side wall under the shelf, leaning at its front edge
    k.at(1.77, 0, 0, () => A.prism(k, [[3.1, G - .02], [3.2, 1.9], [3.5, 1.42], [3.4, 1.36], [2.6, 1.5], [2.6, G - .02]], { w: .1, b: .01 })); k.at(1.72, 0, 0, () => A.prism(k, [[3.1, G - .02], [3.2, 1.9], [3.34, 1.66], [3.1, 1.7]], { w: .16, b: 0 }))
    k.one(() => { for (const z of [-2.7, -3.3, -3.9, -4.5, -5.0]) A.on(k, [X + .008, z < -4.8 ? 1.84 : G - .07, z], [1, 0, 0], () => k.lathe([[.03, 0], [0, .03]], { n: 5 })); for (let i = 0; i < 6; i++) if (s < 0) A.on(k, [X + .008, G - .055, 2.72 - i * .17], [1, 0, 0], () => k.lathe([[.024, .003], [0, .003]], { n: 6, m: 'ink' })) })
    // the low upright plate that keeps mud off the air inlet, and the mesh over that inlet
    k.at(HALF + .36, 0, 0, () => A.prism(k, [[-3.3, G], [-3.34, G + .05], [-4.6, G + .2], [-4.66, G]], { w: .03, b: 0 }))
    k.one(() => { A.begin(k, 'metal'); const y0 = 1.99, y1 = 2.17, h = y1 - y0, n = [1, 0, 0]; for (let z = -5.24; z < -1.5; z += .1) for (const q of [1, -1]) flat(k, [[HALF + .016, y0, z + (q < 0 ? h : 0)], [HALF + .016, y0, z + .02 + (q < 0 ? h : 0)], [HALF + .016, y1, z + .02 + (q > 0 ? h : 0)], [HALF + .016, y1, z + (q > 0 ? h : 0)]], n) })
    k.one(() => { for (const z of [-2.2, -3.9]) A.on(k, [HALF + .16, 2.33, z], [1, .1, 0], () => A.handle(k, .2, .07), [0, 1, 0]) })
  })
}
/** The hatches of that tank as it drove: one flap of the driver's hatch thrown open to the right, the angled door of the hull gunner swung forward on its hinge, so that it stands out from the left side like a wall with a roof. */
function marineHatches(k) {
  k.at(-.76, ROOF, 2.3, () => { k.plate(rect(.94, .68, .05), .04, { b: .015 }); k.at(.23, .04, 0, () => { k.plate(rect(.43, .6, .04), .05, { b: .02 }); k.at(0, .05, .1, () => A.handle(k, .2, .07)) }); k.at(-.23, .042, 0, () => k.plate(rect(.4, .56, .04), .006, { b: 0, m: 'ink' })); k.at(-.47, .08, 0, () => { k.at(-.25, 0, 0, () => k.plate(rect(.44, .6, .04), .06, { b: .02 })); k.at(-.2, -.02, 0, () => A.brick(k, .3, .05, .08, { m: 'frame' })); k.at(0, 0, -.28, () => k.rod(.03, .56, { axis: 'z', n: 6 })) }, [0, 0, -.3]) })
  const z0 = 1.88, z1 = 2.84, m = (z0 + z1) / 2, L = z1 - z0
  k.at(1.4, ROOF, m, () => { A.brick(k, .52, .012, L, { m: 'ink', foot: true }); k.at(-.28, 0, 0, () => A.brick(k, .06, .05, L + .1, { foot: true })); for (const s of [1, -1]) k.at(-.01, 0, s * (L / 2 + .02), () => A.brick(k, .54, .05, .05, { foot: true })); k.at(.02, .012, -.24, () => A.brick(k, .36, .02, .24, { m: 'frame', foot: true })) })
  A.on(k, [HALF, 2.3, m], [1, 0, 0], () => { k.plate(rect(L, .46), .01, { b: 0, m: 'ink' }); for (const s of [1, -1]) k.at(s * (L / 2 + .02), 0, -.01, () => A.brick(k, .05, .04, .5, { foot: true })); k.at(0, 0, -.25, () => A.brick(k, L + .1, .04, .05, { foot: true })) })
  k.at(2.15, 2.3, 2.9, () => A.brick(k, .94, .48, .07)); k.at(2.15, 2.545, 2.64, () => A.brick(k, .94, .05, .58)); k.at(2.6, 2.3, 2.84, () => A.brick(k, .04, .44, .1)); k.at(1.68, 2.04, 2.88, () => k.rod(.045, .5, { axis: 'y', n: 7 }))
  A.on(k, [1.94, 2.29, 2.935], [0, 0, 1], () => { k.loft([{ y: 0, p: rect(.4, .3) }, { y: .14, p: [[-.17, -.04], [.17, -.04], [.17, .12], [-.17, .12]] }], {}); k.at(0, .08, -.1, () => A.brick(k, .3, .02, .07, { m: 'ink' }), [-.66, 0, 0]) }); A.on(k, [2.42, 2.38, 2.935], [0, 0, 1], () => A.handle(k, .2, .07))
}
/** The sign of the 2nd battery of the Royal Marine Armoured Support Group: a dark blue field with a yellow, a green and a red stripe and a white 2. w across, h high. Slots: glass (blue), glow, trim (green), panel (red). */
export const batterySign = (k, w = .48, h = .5, { on } = {}) => painted(k, on, () => k.one(() => {
  const bar = (y0, y1, m, o = .004) => { A.begin(k, m); flat(k, [[-w / 2, o, y0], [w / 2, o, y0], [w / 2, o, y1], [-w / 2, o, y1]], [0, 1, 0]) }
  bar(-h / 2, h / 2, 'glass'); bar(h * .15, h * .21, 'glow', .008); bar(h * .1, h * .15, 'main', .008); bar(0, h * .1, 'panel', .008); 
  A.begin(k, 'accent'); const c = h * .175, P = [[-1, 1.05], [-.86, 1.55], [-.45, 1.9], [.1, 1.97], [.62, 1.78], [.9, 1.3], [.84, .75], [.5, .15], [-.3, -.85], [-1, -1.9], [1.05, -1.9]].map(([x, y]) => [-x * c, y * c]), t = h * .042; P.slice(1).forEach((q, i) => { const p = P[i], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), e = [-d[1] / l * t, d[0] / l * t], j = [d[0] / l * t * .5, d[1] / l * t * .5]; flat(k, [[p[0] + e[0] - j[0], .012, p[1] + e[1] - j[1]], [q[0] + e[0] + j[0], .012, q[1] + e[1] + j[1]], [q[0] - e[0] + j[0], .012, q[1] - e[1] + j[1]], [p[0] - e[0] - j[0], .012, p[1] - e[1] - j[1]]], [0, 1, 0]) })
}))
/** The back of the Centaurs that waded ashore: a deep box of bolted plates over the air outlet, with the fittings of the wading gear at its foot; below it the turning hook, slats and two corner plates. Returns the id of the box. */
export function wadingStern(k) {
  const Z = -5.76, B = (x, y, z, r = .04) => A.on(k, [x, y, z], [0, 0, -1], () => k.lathe([[r, 0], [0, r]], { n: 6 }))
  A.prism(k, [[-5.3, 2.53], [Z, 2.53], [Z, 1.46], [Z + .06, 1.42], [-5.3, 1.42]], { w: 3.24, b: .02 }); const id = k.piece
  k.at(0, 2.545, -5.53, () => A.brick(k, 3.34, .035, .54)); k.at(0, 2.47, Z - .01, () => A.brick(k, 3.24, .1, .03))
  k.one(() => { for (const x of [1.3, .55, -.15, -.85]) for (const s of [1, -1]) k.at(x + s * .035, 2.49, Z - .045, () => A.brick(k, .02, .1, .07, { m: 'frame' }), [0, 0, s * .4]) })
  k.one(() => { for (const x of [1.45, .95, .65, .3, -.05, -.5, -1.1]) B(x, 2.45, Z - .025, .03); for (const y of [2.16, 1.98, 1.8, 1.62]) B(-1.51, y, Z); for (const y of [2.2, 2.0, 1.84]) B(1.52, y, Z); for (const [x, y] of [[.76, 1.98], [.76, 1.86], [.46, 1.78], [-.34, 1.9], [-.34, 1.76], [-.26, 1.56], [-.74, 1.56], [.1, 1.98]]) B(x, y, Z, .034) })
  // the panel that was welded on for the wading trunk: what is left of its upper edge, the angle below
  k.at(.38, 2.17, Z - .02, () => A.brick(k, 1.2, .035, .05)); k.at(.97, 2.08, Z - .01, () => A.brick(k, .03, .2, .03)); k.at(-.21, 2.1, Z - .01, () => A.brick(k, .03, .14, .03)); k.at(.38, 1.47, Z - .03, () => A.brick(k, 1.24, .045, .07)); for (const x of [.98, -.22]) k.at(x, 1.53, Z - .03, () => A.brick(k, .06, .15, .06))
  for (const [x, y] of [[1.46, 1.62], [1.12, 1.62], [-1.04, 1.64], [-1.4, 1.64]]) { k.at(x, y, Z - .03, () => A.brick(k, .07, .3, .05)); k.one(() => { for (const s of [1, -1]) B(x, y + s * .12, Z - .055, .03) }) }
  k.mirror(s => { k.one(() => { for (const [y, z] of [[2.34, -5.64], [2.34, -5.42], [2.16, -5.42], [1.9, -5.64], [1.54, -5.62]]) A.on(k, [1.62, y, z], [1, 0, 0], () => k.lathe([[.045, 0], [0, .045]], { n: 6 })) }); if (s < 0) k.at(1.6, 1.95, Z - .02, () => A.brick(k, .05, .98, .04, { m: 'frame' })) })
  // the sloping plate under the box
  const S = (x, y, fn) => A.on(k, [x, y, lerp(-5.37, -5.16, (1.3 - y) / .34)], [0, -.5, -1], fn)
  k.mirror(() => {
    k.at(1.18, 0, 0, () => A.prism(k, [[-5.3, 1.42], [-5.62, 1.42], [-5.66, 1.3], [-5.36, .98], [-5.2, 1.0]], { w: .34, b: .03 })); k.at(1.66, 0, 0, () => A.prism(k, [[-5.1, 1.96], [-5.52, 1.96], [-5.5, 1.3], [-5.3, .9], [-5.1, .9]], { w: .22, b: .02 })); k.one(() => { for (const y of [1.8, 1.44]) A.on(k, [1.67, y, -5.51], [0, 0, -1], () => k.lathe([[.045, 0], [0, .05]], { n: 6 })) })
    A.on(k, [1.66, 1.12, -5.42], [0, -.4, -1], () => { A.brick(k, .14, .2, .2) })
  })
  k.one(() => { for (const x of [.62, .36, -.5, -.82]) S(x, 1.18, () => A.brick(k, .07, .08, .3, { m: 'frame', foot: true })) })
  S(.02, 1.16, () => { k.at(0, .08, 0, () => A.brick(k, .36, .2, .38)); k.at(.04, .26, -.02, () => { k.lathe([[.2, -.07], [.22, -.05], [.22, .05], [.2, .07], [.1, .08], [.1, .11], [0, .11]], { axis: 'x', n: 16, hi: [1] }); k.lathe([[.09, -.16], [.09, -.07]], { axis: 'x', n: 9 }); k.lathe([[0, -.16], [.09, -.16]], { axis: 'x', n: 9 }) }); k.tube([[.06, .26, .16], [.04, .22, .34], [-.03, .16, .5]], .04, { n: 6 }); k.at(-.3, .2, .1, () => k.rod(.035, .26, { axis: 'x', n: 6, m: 'metal' })) })
  return id
}
/** A heap of camouflage net with its strips of cloth, thrown over the back of the deck. */
function netHeap(k) {
  const X = [-1.5, -1.3, -1.0, -.7, -.4, -.1, .2, .5, .8, 1.1, 1.4, 1.68, 1.95, 2.2, 2.34], Z = [-5.84, -5.74, -5.5, -5.25, -5.0, -4.75, -4.5, -4.25, -4.0, -3.84], rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
  const H = (x, z) => { const a = (x - .42) / 1.94, b = (z + 4.84) / 1.02, e = Math.max(0, 1 - a ** 4) ** .6 * Math.max(0, 1 - b ** 4) ** .6, floor = x < 1.64 ? ROOF + .03 : lerp(ROOF + .03, GUARD + .02, Math.min(1, (x - 1.64) / .5)); return floor + e * (.43 + .15 * Math.sin(x * 2.3 + 1) * Math.cos(z * 2.6) + .15 * (rnd(Math.round(x * 20), Math.round(z * 20)) - .5)) }
  const P = X.map((x, i) => Z.map((z, j) => [x + (i ? i === X.length - 1 ? .12 * rnd(j, 51) : 0 : -.2 * rnd(j, 52)), H(x, z), z + (j === Z.length - 1 ? .26 * rnd(i, 53) * (i % 3 ? 1 : .2) : 0)])); k.one(() => { A.begin(k, 'frame'); const up = (a, b, c) => { let n = cross(sub(b, a), sub(c, a)); if (n[1] < 0) { n = n.map(v => -v); [b, c] = [c, b] } const l = Math.hypot(...n); k.tri(a, b, c, n.map(v => v / l)) }; for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Z.length; j++) { up(P[i][j], P[i + 1][j], P[i + 1][j + 1]); up(P[i][j], P[i + 1][j + 1], P[i][j + 1]) } }); const id = k.piece
  // the edge that hangs over the back and the left guard
  painted(k, id, () => { A.begin(k, 'frame'); for (let i = 0; i + 1 < X.length; i++) { const d = .1 + .16 * rnd(i, 3), e = .1 + .16 * rnd(i + 1, 3), a = P[i][0], b = P[i + 1][0]; flat(k, [a, b, [b[0], b[1] - e, b[2] - .03], [a[0], a[1] - d, a[2] - .03]], [0, 0, -1]) } for (let j = 0; j + 1 < Z.length; j++) { const a = P[X.length - 1][j], b = P[X.length - 1][j + 1]; flat(k, [a, b, [b[0] + .02, b[1] - .04, b[2]], [a[0] + .02, a[1] - .04, a[2]]], [1, 0, 0]) } })
  for (const [q, m] of [[0, 'main'], [1, 'trim'], [2, 'main']]) painted(k, id, () => { A.begin(k, m); for (let i = 0; i < (q === 1 ? 64 : 84); i++) {
    const x = lerp(-1.42, 2.26, rnd(i, q + 5)), z = lerp(-5.76, -3.92, rnd(i, q + 9)), a = rnd(i, q + 13) * PI, l = .07 + .07 * rnd(i, q + 17), w = .022 + .016 * rnd(i, q + 21), c = Math.cos(a), d = Math.sin(a), Q = [[-w, -l], [w, -l], [w, l], [-w, l]].map(([u, v]) => { const X1 = Math.min(2.33, Math.max(-1.49, x + u * c - v * d)), Z1 = Math.min(-3.85, Math.max(-5.82, z + u * d + v * c)); return [X1, H2(X1, Z1) + .025, Z1] })
    flat(k, Q, [0, 1, 0])
  } for (let i = 0; i < 9; i++) { const x = lerp(-1.35, 2.2, (i + rnd(i, q + 31)) / 9), y = H2(x, -5.83) - .05, a = (rnd(i, q + 33) - .5) * 1.6, c = Math.cos(a) * .03, d = Math.sin(a) * .03; flat(k, [[x - c - d, y + .09, -5.885], [x + c - d, y + .09, -5.885], [x + c + d, y - .1, -5.885], [x - c + d, y - .1, -5.885]], [0, 0, -1]) } })
  // the height of the heap between its corners, so that the strips lie on it
  function H2(x, z) { const i = Math.max(0, X.findIndex(v => v >= x) - 1), j = Math.max(0, Z.findIndex(v => v >= z) - 1), t = (x - X[i]) / (X[i + 1] - X[i]), u = (z - Z[j]) / (Z[j + 1] - Z[j]), [a, b, c, d] = [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]].map(p => p[1]); return t > u ? a + (b - a) * t + (c - b) * u : a + (c - d) * t + (d - a) * u }
}
/** A chain that hangs along pts: open links, each turned against the last. p: how long one is. */
export function hangingChain(k, pts, { p = .125, w = .038, r = .016, m = 'metal' } = {}) {
  const L = pts.slice(1).map((b, i) => Math.hypot(...sub(b, pts[i]))), all = L.reduce((a, b) => a + b, 0), n = Math.round(all / p), at = s => { let i = 0; while (i < L.length - 1 && s > L[i]) s -= L[i++]; return pts[i].map((v, q) => lerp(v, pts[i + 1][q], s / L[i])) }
  k.one(() => { for (let i = 0; i < n; i++) { const a = at(i * all / n), b = at((i + 1) * all / n), c = a.map((v, q) => (v + b[q]) / 2), d = sub(b, a); A.on(k, c, i % 2 ? [.75, .1, .66] : [-.66, .1, .75], () => { const h = p * .7; k.tube([[0, 0, -h], [w, 0, -h * .5], [w, 0, h * .5], [0, 0, h], [-w, 0, h * .5], [-w, 0, -h * .5], [0, 0, -h]], r, { n: 3, m, step: 1 }) }, d) } })
}
/** What lay on the nose of that tank: spare links of track with their horns up, two links thrown on top, a doubled chain that hangs over the edge, the towing cable from the right shackle over the right guard, a lamp of its own. */
function marineNose(k) {
  const y = z => 1.86 - (z - 3.12) * .2615, link = A.castLink({ guides: 1, pockets: 2, high: .09 }), turned = (x, h, z, r, t = 0) => k.at(x, h, z, () => k.at(0, 0, 0, () => k.at(0, 0, 0, () => k.one(() => link(k, .58, .19)), [0, PI / 2, 0]), [PI, 0, 0]), [.255, r, t])
  for (let i = 0; i < 9; i++) turned(.84 - i * .196 - .07, y(3.72) + .1, 3.72, 0)
  turned(-.06, y(3.76) + .24, 3.8, .5, .35); turned(.72, y(3.74) + .24, 3.78, -.5, -.4)
  for (const d of [0, .07]) hangingChain(k, [[-.62 + d, y(4.2) + .05, 4.2], [-.5 + d, y(4.4) + .07, 4.42], [-.42 + d, 1.38, 4.53], [-.2 + d, 1.06 - d * .6, 4.54], [.1, .9 - d, 4.54], [.38 - d, .96 - d * .6, 4.54], [.56 - d, 1.18, 4.54], [.62 - d, 1.42, 4.53], [.66 - d, y(4.3) + .07, 4.3], [.65 - d, y(4.1) + .05, 4.1]])
  k.at(.5, 1.16, 4.56, () => k.tube([[-.05, .12, 0], [-.05, -.03, 0], [.05, -.03, 0], [.05, .12, 0]], .018, { n: 4, m: 'accent' }))
  A.cable(k, [[-1.16, y(4.3) + .13, 4.34], [-1.24, y(3.8) + .2, 3.8], [-1.52, 2.2, 3.34], [-1.95, 2.1, 3.06], [-2.4, 2.07, 2.6], [-2.58, 1.9, 2.1], [-2.5, 2.05, 1.62], [-2.2, 2.05, 1.5], [-2.0, 2.06, 2.0], [-1.94, 2.12, 2.9], [-1.62, 2.2, 3.26], [-1.4, y(3.7) + .22, 3.68], [-1.44, y(4.0) + .26, 4.0]], { r: .05, m: 'metal' })
  k.tube([[-1.8, 2.1, 3.04], [-2.3, 2.16, 2.66], [-2.5, 2.1, 2.2], [-2.56, 1.84, 1.84], [-2.46, 2.06, 1.44], [-2.14, 2.05, 1.66], [-1.86, 2.1, 2.5], [-1.8, 2.1, 3.04]], .05, { n: 4, m: 'metal', step: 3 })
  k.at(-1.36, y(3.42) + .17, 3.42, () => { k.lathe([[0, -.14], [.1, -.12], [.15, -.02], [.155, .07], [.13, .1], [0, .11]], { axis: 'z', n: 14, hi: [3] }); k.at(0, -.16, 0, () => A.brick(k, .07, .12, .07, { m: 'frame' })) })
}

// Centaur IV "Hunter", H Troop, 2nd Battery, Royal Marine Armoured Support Group, near Tilly-sur-Seulles on 13 June 1944: the low bolted hull without front fenders, its name on the blank disc, track and a chain on the nose, a short howitzer with a long weight around its muzzle, and white degrees all around the turret.
models['uk-centaur-4'] = { family: 'uk-cromwell', real: true, paint: { ...GREEN, panel: '#9c3b34', glow: '#d8b23c', glass: '#3b5578', trim: '#8d7f58' }, build(rig) {
  cruiserGear(rig, { wheel: lightWheel })
  rig.add('body', null, k => {
    const id = cruiserHull(k); bareGuards(k); guardBox(k, 1, -1.77, .78, { low: 2.3, high: 2.53 }); guardBox(k, -1, -1.6, 1.22, { x1: 2.28, low: 2.3, clasps: 3 })
    const disc = blankFront(k, { swing: .6, hatches: false }); marineHatches(k); blankNose(k, { tube: false, lens: 'frame' }); marineNose(k); cruiserDeck(k, { cowl: false, roll: false }); const back = wadingStern(k); netHeap(k)
    // the name on the disc, the sign of the battery, the number, a small board with weight, height and length
    const N = (x, h, z, fn) => A.on(k, [x, h, z], [0, 0, 1], fn), thin = (sx, fn) => k.at(0, 0, 0, fn, [0, 0, 0], [sx, 1, 1]); N(.46, 2.13, 3.208, () => thin(.9, () => serial(k, 'HUNTER', .125, { on: disc }))); N(1.27, 2.28, 3.15, () => batterySign(k, .48, .48, { on: id.front }))
    A.on(k, [.52, 1.31, 4.462], [0, -.05, 1], () => thin(.78, () => serial(k, 'T.185363', .18, { on: id.nose }))); N(-1.5, 2.3, 3.155, () => { k.plate(rect(.24, .42), .02, { b: 0, m: 'frame' }); const on = k.piece; ['WT', 'HT', 'LT'].forEach((t, i) => k.at(0, .02, .13 - i * .13, () => serial(k, t, .085, { on }))) })
    A.on(k, [1.22, 1.98, -5.765], [0, 0, -1], () => batterySign(k, .42, .5, { on: back })); A.on(k, [-.94, 2.1, -5.765], [0, 0, -1], () => thin(.68, () => serial(k, 'T.185363', .25, { on: back })))
    // an ammunition box across the right guard, a roll behind the box, a pack and a case behind the turret
    k.at(-2.14, 2.4, 2.84, () => { A.brick(k, .96, .2, .36); k.at(0, .125, 0, () => A.brick(k, 1.0, .06, .4)); k.one(() => { for (const x of [-.3, .3]) k.at(x, .07, .2, () => A.brick(k, .08, .14, .03, { m: 'frame' })) }); k.at(-.2, -.14, 0, () => A.brick(k, .3, .12, .3, { m: 'frame' })) }, [0, 0, -.2]); k.at(-2.1, GUARD, -2.5, () => A.bedroll(k, 1.2, .17), [0, PI / 2, 0])
    k.at(1.12, ROOF + .04, -2.5, () => pack(k, .34, .32, .24, 'frame'), [0, .4, 0], 1.7); k.at(1.42, ROOF + .07, -2.05, () => A.brick(k, .3, .1, .44, { m: 'trim' }), [0, .3, 0]); k.at(.3, ROOF + .05, -2.55, () => A.bedroll(k, 1.1, .17))
  })
  const t = crown(rig, k => {
    const id = turret27(k); bolts27(k); roof27(k, { cupola: 'flaps', lamp: false, aerials: [[.98, -1.42, 1.3], [-.95, -1.42, 1.3]] }); degreeScale(k, { on: id }); scraps27(k, id)
    // a steel helmet over the loader's periscope, a tin box over the other one
    k.at(-.66, topY(.62) + .14, .64, () => k.lathe([[.27, 0], [.28, .02], [.2, .06], [.18, .14], [.11, .2], [0, .22]], { n: 18, hi: [0] })); k.at(.84, topY(.72), .74, () => { k.at(0, .18, 0, () => A.brick(k, .32, .36, .32)); k.at(0, .36, 0, () => A.brick(k, .35, .03, .35)) })
    for (const [x, z] of [[.98, -1.42], [-.95, -1.42]]) k.at(x, 1.34, z, () => k.lathe([[.1, 0], [.09, .05], [.035, .17], [0, .18]], { n: 9, m: 'frame' }))
  }, k => howitzer95(k))
  return t
} }
