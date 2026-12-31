// The Cromwell family, from museum pieces and photographs of 1944: Cromwell IV and the command tank. z = 0 is the middle of the turret ring; 1.7 units are a metre.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { bent, painted } from './rolling.js'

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
/** A mark painted on a plate, white: 'triangle' (A squadron), 'square' (B), 'circle' (C), 'diamond' (headquarters). on: the id of the plate below. */
export const squadron = (k, form, r = .2, { on, w = r * .26 } = {}) => painted(k, on, () => k.one(() => {
  const n = { triangle: 3, square: 4, circle: 14, diamond: 4 }[form], from = form === 'square' ? PI / 4 : 0, P = (q, i) => [Math.sin(from + i / n * PI * 2) * q, .012, Math.cos(from + i / n * PI * 2) * q], s = r - w / Math.cos(PI / n)
  A.begin(k, 'accent'); for (let i = 0; i < n; i++) k.quad(P(r, i), P(r, i + 1), P(s, i + 1), P(s, i), [0, 1, 0])
}))
const SIGNS = { T: '04-24 14-10', C: '24-04-00-20', M: '00-04-12-24-20', K: '04-00 24-02-20', L: '04-00-20', Z: '04-24-00-20', H: '00-04 24-20 02-22', P: '00-04-24-22-02', D: '00-04-14-22-20-00', '/': '00-24', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-12-21-10-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22' }
/** The number of a British or Canadian vehicle in painted figures, h high, on a surface with +Z up: T (tracked), CT (Canadian), L (lorry), Z, H, M and the digits. on: the id of the plate below. back: a dark field behind it. */
export function serial(k, text, h = .2, { m = 'accent', on, back } = {}) {
  const u = h / 4, w = h * .17, step = 3.1 * u, all = [...text], way = k.m.determinant() < 0 ? -1 : 1, W = all.length * step
  painted(k, on, () => k.one(() => {
    if (back) { A.begin(k, back === true ? 'ink' : back); const a = W / 2 + h * .2, b = h * .78; k.quad([-a, .006, b], [a, .006, b], [a, .006, -b], [-a, .006, -b], [0, 1, 0]) }
    A.begin(k, m); all.forEach((c, i) => { const x0 = W / 2 - i * step - u * .55; for (const l of (SIGNS[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .014, z]), [0, 1, 0]) } } })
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
  A.studs(k, 8, r * .47, h - .21, .034); A.studs(k, 5, r * .25, h - .09, .03, 'main', .3)
}
/** Cromwell, Centaur, Comet and Challenger (long: how much longer the Challenger's is): five big wheels that carry the upper run too, the drive wheel at the back. */
export const cruiserGear = (rig, { z = 0, w = .6, half = 2.12, at = [2.65, 1.1, -.6, -2.24, -3.69] } = {}) => A.gear(rig, {
  half, w, pitch: .19, in: .055, link: A.castLink({ guides: 1, pockets: 2, high: .09 }), rest: at, sag: .022,
  road: [{ at: at.map(q => q + z), y: .82, r: .672, look: k => cruiserWheel(k, .672) }],
  sprocket: { at: [at[at.length - 1] - 1.33 + z, 1.08], r: .56, look: k => {
    for (const x of [.2, -.2]) { k.one(() => ring(23, t => k.at(x, Math.cos(t) * .55, Math.sin(t) * .55, () => k.loft([{ y: -.03, p: rect(.07, .11) }, { y: .11, p: rect(.06, .05) }], { low: false, top: false }), [t, 0, 0]))) }
    lx(k, [[0, -.24], [.55, -.24], [.55, -.16]], { n: 14 }); lx(k, [[.4, -.16], [.4, .14], [.55, .15], [.56, .24], [.4, .25], [.37, .17], [.27, .17], [.26, .26], [.17, .28], [.14, .36], [0, .37]], { hi: [3, 7] })
    A.studs(k, 9, .21, .26, .032); k.one(() => ring(6, t => k.at(.172, Math.cos(t) * .32, Math.sin(t) * .32, () => lx(k, [[.04, .01], [0, .01]], { n: 6, m: 'ink' })), .2))
  } },
  idler: { at: [at[0] + 1.29 + z, 1.05], r: .5, look: k => {
    lx(k, [[.42, -.24], [.5, -.24], [.5, -.09], [.4, -.09]], { n: 14 }); lx(k, [[0, -.22], [.43, -.22]], { m: 'frame', n: 12 }); lx(k, [[.4, .09], [.5, .09], [.5, .22], [.48, .24], [.42, .24], [.4, .12], [.2, .08], [.18, .22], [.11, .25], [.09, .33], [0, .34]], { hi: [2, 7] })
    k.one(() => ring(8, t => k.at(.12, 0, 0, () => k.at(0, .3, 0, () => A.brick(k, .1, .26, .05)), [t, 0, 0]))); A.studs(k, 6, .145, .23, .025)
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
