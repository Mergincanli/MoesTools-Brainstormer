// The M7 Priest, from its manual and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the hull, +X its left side.
// To be used again (M7B1, Priest Kangaroo, and other vehicles on the early Sherman or M3): earlyGear (bogies with the roller on top, open wheels), priestHull (the open box; gap: false closes the hole of the gun), priestPulpit (the round stand of the machine gun), priestInside, priestDeck, howitzer105.
import { rect } from '../../shape.js'
import { sheet, skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { stencil } from './rolling.js'
import { boltedNose } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Olive drab. trim is canvas and wood, panel the black patches of 1944. */
const OLIVE = { main: '#6a6a42', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// ---------------------------------------------------------------- the running gear of 1941 and 1942
/** One early bogie: the roller sits right on top of it, the springs stand behind a ribbed plate. The axles are at y = 0. */
export function earlyBogie(k) {
  for (const d of [1, -1]) {
    A.prism(k, [[d * .1, .3], [d * .1, .08], [d * .6, -.1], [d * .8, -.11], [d * .86, .02], [d * .78, .12], [d * .6, .12]], { w: .72, b: 0 }); k.at(0, .27, d * .4, () => A.brick(k, .62, .13, .36), [d * .26, 0, 0])
    k.at(.34, 0, d * .743, () => k.lathe([[.095, 0], [.095, .05], [.05, .1], [0, .1]], { axis: 'x', n: 7 })); k.at(d * .25, .98, 0, () => A.prism(k, [[-.16, -.1], [.16, -.1], [.08, .1], [-.08, .1]], { w: .07, b: 0 }))
  }
  A.prism(k, [[-.36, .92], [.36, .92], [.38, .6], [.3, .5], [.2, .06], [-.2, .06], [-.3, .5], [-.38, .6]], { w: .7, b: .03 })
  k.one(() => { for (const z of [-.24, 0, .24]) k.at(.37, .48, z, () => A.brick(k, .12, .76, .1), [z * -.3, 0, 0]) }); k.at(.36, .1, 0, () => A.brick(k, .12, .16, .4)); k.at(.2, .92, 0, () => A.brick(k, .5, .06, .84))
}
/** A smooth block of rubber with the steel connectors at its ends: the first tracks of American tanks, light and medium. */
export const smoothLink = (k, w, p) => { A.blockLink({ face: 'flat' })(k, w, p); k.at(0, .072, 0, () => A.brick(k, w * .78, .06, p * .74, { m: 'rubber' })) }
/** The upright springs of the M3 and the first Shermans: open wheels with five spokes, smooth rubber blocks for a track. */
export const earlyGear = (rig, { z = 0, link = smoothLink, wheels = 'open' } = {}) => {
  const c = [2.71, .285, -2.15].map(q => q + z), at = c.flatMap(q => [q + .725, q - .725]), r = .432, y = .59, lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link, sag: .014,
    road: [{ at, y, r, look: k => {
      lx(k, [[r - .1, -.19], [r, -.19], [r, .17], [r - .03, .19], [r - .1, .19]], { m: 'rubber' })
      if (wheels === 'open') { lx(k, [[r - .1, .12], [r - .1, .19], [r - .15, .17], [r - .15, .06]], { hi: [1] }); lx(k, [[r - .15, .07], [0, .07]].map(p => p), { n: 10, m: 'ink' }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.13, 0, 0, () => k.at(0, r * .5, 0, () => A.brick(k, .1, r * .5, .13)), [i / 5 * PI * 2, 0, 0]) }); lx(k, [[r * .34, .06], [r * .32, .17], [r * .16, .2], [0, .2]], { n: 10, hi: [1] }) } else { lx(k, [[r - .1, .18], [r * .62, .08], [r * .32, .05], [r * .28, .13], [0, .14]], { hi: [0] }); k.one(() => { for (let i = 0; i < 5; i++) k.at(.1, 0, 0, () => k.at(0, r * .5, 0, () => A.brick(k, .05, r * .4, .06)), [i / 5 * PI * 2, 0, 0]) }) }
      lx(k, [[0, -.18], [r - .1, -.18]], { n: 10 })
    } }],
    sprocket: { at: [4.27 + z, 1.34], r: .5, look: k => { for (const x of [.26, -.26]) lx(k, [[0, x - .035], [.44, x - .035], [.44, x + .035], [.2, x + .035]], { n: 13 }); k.one(() => { for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2; k.at(.26, Math.cos(t) * .42, Math.sin(t) * .42, () => k.loft([{ y: -.03, p: rect(.07, .21) }, { y: .14, p: rect(.06, .08) }], { low: false }), [t, 0, 0]) } }); lx(k, [[.3, -.3], [.3, .3], [.26, .36], [.12, .37], [.1, .32], [0, .32]], { hi: [1] }); A.studs(k, 9, .2, .36, .035); A.studs(k, 9, .36, .28, .04) } },
    idler: { at: [-4.13 + z, 1.3], r: .47, look: k => A.spoked(k, .47, { x: [-.16, .16], rim: .08, spokes: 6, arm: .08, hub: .34, bolts: 0, dome: .1, n: 14 }) },
    rollers: { at: c.map(q => [q, 1.6]), r: .16, look: k => lx(k, [[0, -.18], [.16, -.18], [.16, .18], [.1, .14], [.05, .2], [0, .2]], { n: 10, hi: [1] }) },
    still: k => { for (const q of c) k.at(0, y, q, () => earlyBogie(k)); k.at(-.36, 1.3, -4.13 + z, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}

// ---------------------------------------------------------------- the hull
const NF = [0, .536, .844], W = 1.31, LOW = 1.12, TOP = 2.19, WALL = 1.93, DECK = 1.7, PULPIT = [-.86, .69]
/** On the leaning front plate: x in metres, t from its upper (0) to its lower edge (1). */
export const priestFront = (k, x, t, fn, up) => A.on(k, [x * M, lerp(TOP, 1.45, t) * M, lerp(1.31, 1.78, t) * M], NF, fn, up)
/** On a side: s = 1 left, -1 right; z and y in metres. */
export const priestSide = (k, s, z, y, fn, up) => A.on(k, [s * W * M, y * M, z * M], [s, 0, 0], fn, up)
/** A leaning plate with its thickness behind it: corners [x, t] on the front plate. */
const slab = (k, P, th = .05) => { const at = (x, t, d) => m([x, lerp(TOP, 1.45, t) - NF[1] * d, lerp(1.31, 1.78, t) - NF[2] * d]); skin(k, [P.map(([x, t]) => at(x, t, th)), P.map(([x, t]) => at(x, t, .012)), P.map(([x, t], i) => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); return at(x + Math.sign(c[0] - x) * .012, t + Math.sign(c[1] - t) * .015, 0) })], { hi: i => i === 1, by: NF }) }
/**
 * An open box over the tracks: upright side walls that drop in a curve behind the driver, a front plate with a wide hole right of the middle, the bolted nose, a flat deck between two high boxes behind.
 * nose: draws another nose. gap: the hole for the gun. Returns the ids of its side walls and its rear boxes, for signs on them: { walls: [left, right], boxes: [left, right] }.
 */
export function priestHull(k, { nose = boltedNose, gap = true } = {}) {
  k.at(0, 0, -.13, () => nose(k))
  // the tub between the tracks: closed in front and behind, a well with a floor in the middle
  A.prism(k, m([[2.2, 1.24], [2.3, .5], [1.2, .5], [1.05, 1.24]]), { w: 2.72, b: 0 }); A.prism(k, m([[-1.08, 1.6], [-1.08, .5], [-2.12, .52], [-2.4, .82], [-2.4, 1.6]]), { w: 2.72, b: 0 })
  k.mirror(() => k.at(.79 * M, 0, 0, () => A.prism(k, m([[1.25, 1.22], [1.25, .5], [-1.2, .5], [-1.2, 1.22]]), { w: .02 * M, b: 0 }))); k.at(0, .56 * M, 0, () => k.box(2.7, .1, 2.4 * M, { b: 0, m: 'frame' }))
  // the slope over the gears, and what lies over the tracks beside it
  A.prism(k, m([[2.2, 1.27], [2.21, LOW], [1.1, LOW], [1.1, 1.6], [1.55, 1.545], [1.76, 1.45]]), { w: 2 * (W - .04) * M, b: .03 })
  const ids = [], P = [[1.29, TOP], [1.76, 1.45], [2.19, 1.27], [2.19, LOW], [-1.36, LOW], [-1.36, 1.72], [-1.12, 1.74], [-1.12, WALL]], CURVE = { 1: [[-.42, WALL], [-.24, 1.955], [-.08, 2.03], [.06, 2.12], [.2, 2.175], [.36, TOP]], [-1]: [[.0, WALL], [.07, 1.95], [.12, 2.0], [.17, 2.13], [.22, TOP]] }
  for (const s of [1, -1]) k.at(s * (W - .025) * M, 0, 0, () => { A.prism(k, m([...P, ...CURVE[s]]), { w: .05 * M, b: .02 }); ids.push(k.piece) })
  k.mirror(() => k.at(1.0 * M, (LOW + .05) * M, 0, () => A.brick(k, .48 * M, .08, 2.5 * M, { m: 'frame' })))
  // the wall behind the crew
  k.at(0, (1.2 + WALL) / 2 * M, -1.09 * M, () => k.box(2.5 * M, (WALL - 1.2) * M, .08, { b: .02 }))
  // the front plate, left and right of the gun, with the cheeks that run back to it, and the roof strips behind it
  slab(k, gap ? [[W, 0], [W, 1], [.24, 1], [.02, 0]] : [[W, 0], [W, 1], [-W, 1], [-W, 0]]); if (gap) {
    slab(k, [[-.74, 0], [-1.0, 1], [-W, 1], [-W, 0]]); const wall = (a, b, c, d) => k.one(() => skin(k, [m([a, b, c, d]), m([a, b, c, d].map(([x, y, z]) => [x + (a[0] > -.3 ? .04 : -.04), y, z - .01]))], {}))
    wall([.03, TOP - .02, 1.265], [.24, 1.45, 1.725], [.1, 1.5, 1.3], [.0, TOP - .01, 1.08]); wall([-.75, TOP - .02, 1.265], [-1.01, 1.45, 1.725], [-.66, 1.5, 1.24], [-.52, TOP - .01, 1.06])
  }
  k.at(0, (TOP - .03) * M, 0, () => { k.plate(m([[.0, 1.3], [W - .01, 1.3], [W - .01, .86], [.0, .86]]), .05, { b: .015 }); const c = PULPIT, R = .5, arc = []; for (let i = 0; i <= 6; i++) { const a = lerp(.95, -1.1, i / 6); arc.push([c[0] + Math.sin(a) * R, c[1] + Math.cos(a) * R]) } k.plate(m([[-W + .01, 1.3], ...[...arc].reverse(), [-.45, .98], [-.5, 1.3]]), .05, { b: 0 }) })
  // behind: the deck, the boxes at both sides, the back plate with its cut, the doors under it
  A.prism(k, m([[-1.1, DECK], [-2.44, DECK], [-2.47, DECK - .03], [-2.47, 1.12], [-2.3, 1.12], [-2.3, 1.2], [-1.1, 1.2]]), { w: 1.8 * M, b: .03 })
  const boxes = []; for (const s of [1, -1]) k.at(s * 1.105 * M, 0, 0, () => { A.prism(k, m([[-1.34, 1.96], [-2.28, 1.96], [-2.34, 1.62], [-2.46, 1.52], [-2.46, LOW], [-1.34, LOW]]), { w: .41 * M, b: .03 }); boxes.push(k.piece) })
  k.mirror(() => { sheet(k, m([[.92, 1.16, -2.3], [1.42, 1.16, -2.3], [1.42, 1.13, -2.95], [.92, 1.13, -2.95]]), .05) })
  // short curved mudguards in front
  k.mirror(() => { const F = [[1.24, 2.16], [1.235, 2.42], [1.17, 2.74], [1.02, 3.0]], a = .82 * M, b = 1.4 * M; k.one(() => skin(k, F.map(([y, z]) => [[a, y * M, z * M], [b, y * M, z * M], [b, y * M - .05, z * M - .03], [a, y * M - .05, z * M - .03]]), {})); k.at(b - .02, 0, 0, () => A.prism(k, m([...F.map(([y, z]) => [z, y]), [2.95, .98], [2.68, 1.09], [2.4, 1.13], [2.16, 1.13]]), { w: .05, b: 0 })) })
  return { walls: ids, boxes }
}
/** The round stand of the machine gun at the front right corner, open on top, with its rail. It stands out a hand's width over the side wall. */
export function priestPulpit(k, { gun = true, at = PULPIT, r = .53, h = 2.55 } = {}) {
  k.at(at[0] * M, 0, at[1] * M, () => {
    k.lathe([[r - .04, TOP - .05], [r - .04, h - .02], [r - .03, h], [r - .01, h], [r, h - .02], [r, TOP - .06], [r - .14, TOP - .06]].map(p => m(p)).reverse(), { n: 28, hi: [2] }); k.lathe([[r + .002, h - .1], [r + .012, h - .1], [r + .012, h - .04], [r + .002, h - .04]].map(p => m(p)), { n: 28 })
    k.lathe([[r - .15, h - .02], [r - .05, h - .02], [r - .05, h + .035], [r - .15, h + .035], [r - .15, h - .02]].map(p => m(p)), { n: 26, m: 'metal', hi: [2] })
    if (gun) k.at(-.12 * M, (h + .02) * M, (r - .1) * M, () => { A.brick(k, .3, .1, .2, { foot: true }); k.at(0, 0, 0, () => A.browning(k, { h: .4, tip: -.06 }), [0, .12, 0]) })
  })
}
/** What you see from above: the dark floor, stools, the rounds in their tubes at both sides, the dials of the driver. */
export function priestInside(k, { shells = true } = {}) {
  k.mirror(s => {
    // the rounds stand upright in their tubes over the tracks, a hand's width higher than the wall
    if (shells) k.at(1.03 * M, 0, -.6 * M, () => { k.one(() => { for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) if (s > 0 ? i + j * 3 !== 14 : i + j * 3 !== 12) { const h = (i * 2 + j * 5) % 7 ? 0 : -.1; k.at((i - 1) * .27, 1.66 * M + h, (j - 2) * .275, () => { k.lathe([[.115, 0], [.115, .5], [.125, .5], [.125, .56], [.1, .58]], { n: 9, m: 'frame', hi: [3] }); k.lathe([[.1, .575], [0, .575]], { n: 9, m: (i + j) % 4 ? 'frame' : 'trim' }) }) } }); k.at(0, 1.17 * M, 0, () => k.box(.47 * M, .5 * M, .86 * M, { foot: true, b: .02, m: 'frame' })) })
    for (const [x, z] of [[.95, .1]]) k.at(x * M, 1.2 * M, z * M, () => { k.rod(.05, .34, { axis: 'y', m: 'metal', n: 6 }); k.at(0, .34, 0, () => k.lathe([[.22, 0], [.26, .03], [.22, .1], [0, .11]], { n: 12, m: 'trim' })) })
    if (s > 0) { k.at(.7 * M, 1.7 * M, 1.0 * M, () => { A.brick(k, .8 * M, .5, .1, { m: 'frame' }); for (const x of [-.3, -.05, .2, .45]) k.at(x, .06, -.05, () => k.lathe([[0, -.03], [.08, -.03], [.08, 0]], { axis: 'z', n: 8, m: 'metal' })) }); k.at(.42 * M, 1.0 * M, .5 * M, () => { A.brick(k, .5, .5, .5, { m: 'trim', foot: true }); k.at(0, .45, -.24, () => A.brick(k, .5, .6, .1, { m: 'trim', foot: true })) }) }
  })
  // the legs of the gun, spread over the floor
  for (const s of [1, -1]) k.tube([[-.24 * M + s * .3, 1.35 * M, .75 * M], [-.24 * M + s * .5, 1.2 * M, .4 * M], [-.24 * M + s * .85, .72 * M, -.95 * M]], .12, { n: 4, step: 1 })
}
/** Racks with grousers, lamps, the hatch of the driver, grips, the deck and the back. on: what priestHull returns, for the signs. */
export function priestDeck(k, { army, star = .5, number = 'USA 4038761', on } = {}) {
  // racks: w wide, l long, n bars
  const rack = (x, y, z, w, l, n) => A.on(k, m([x, y, z]), [0, .66, .75], () => { k.box(w, .2, l, { foot: true, b: .02 }); k.at(0, .15, 0, () => k.box(w - .12, .1, l - .12, { m: 'ink', b: 0 })); k.one(() => { for (let i = 0; i < n; i++) k.at(0, .22, (i - (n - 1) / 2) * (l - .14) / n, () => { A.brick(k, w - .08, .07, .06, { m: 'metal' }); for (const q of [-.4, .4]) k.at(q * (w - .1), .05, 0, () => A.brick(k, .1, .09, .11, { m: 'metal' })) }) }) })
  rack(.44, 1.38, 1.9, .74, .8, 5); rack(.91, 1.38, 1.9, .74, .8, 5); rack(-1.03, 1.35, 1.98, .7, .26, 2)
  // the square hatch before the driver, its flap up, with the glass to look through
  priestFront(k, .44, .3, () => { k.plate(A.oblong(.86, .74, .08), .05, { b: .02 }); k.at(0, .05, 0, () => k.plate(rect(.66, .54), .012, { m: 'ink', b: 0 })) }); k.at(.44 * M, 2.17 * M, 1.4 * M, () => { k.plate(A.oblong(.84, .62, .06), .08, { b: .025 }); k.at(0, .08, 0, () => A.brick(k, .4, .1, .2)); for (const x of [-.36, .36]) k.at(x, .04, -.3, () => A.brick(k, .14, .12, .12)); for (const x of [-.38, .38]) k.tube([[x, 0, .26], [x, -.38, .12]], .02, { n: 4, m: 'metal' }) }, [-.12, 0, 0]); k.at(.44 * M, 1.96 * M, 1.4 * M, () => A.brick(k, .34, .1, .04, { m: 'glass' }))
  for (const x of [.98, -.98]) { priestFront(k, x, .42, () => { A.brick(k, .12, .16, .3); k.at(0, .07, -.14, () => A.brick(k, .1, .06, .22)) }); k.at(x * M, 1.86 * M, 1.58 * M, () => A.lamp(k, .15, { foot: .1, cover: false })) } { const at = (x, t, d) => m([x, lerp(TOP, 1.45, t) + NF[1] * d, lerp(1.31, 1.78, t) + NF[2] * d]); for (const x of [.98, -.98]) { for (const q of [.13, -.13]) k.tube([at(x + q, .1, 0), at(x + q, .12, .19), at(x + q, .22, .24), at(x + q, .5, .24), at(x + q, .62, .18), at(x + q, .66, 0)], .026, { n: 5, step: 2 }); for (const t of [.22, .5]) k.tube([at(x - .13, t, .24), at(x + .13, t, .24)], .024, { n: 4, step: 1 }) } }
  // under the left lamp the siren, under the right one the small lamp for the blackout
  k.at(-.98 * M, 1.75 * M, 1.7 * M, () => { k.lathe([[0, -.12], [.06, -.1], [.085, 0], [.085, .06], [.06, .07]], { axis: 'z', n: 10 }); k.lathe([[.065, .05], [0, .05]], { axis: 'z', n: 10, m: 'glass' }) }); k.at(.98 * M, 1.72 * M, 1.72 * M, () => k.lathe([[0, -.16], [.1, -.14], [.13, .06], [.13, .1], [.08, .1], [0, .06]], { axis: 'z', n: 10, m: 'metal' }))
  // the flange with its bolts over the nose, the shackles
  k.at(0, 1.27 * M, 2.21 * M, () => { k.box(2.7, .09, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .18, .045, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.4, 0, 0]); k.mirror(() => k.at(.47 * M, .74 * M, 4.78, () => { A.prism(k, [[-.14, .16], [.14, .06], [.14, -.06], [-.14, -.16]], { w: .1, b: 0 }); k.at(0, -.02, .08, () => A.shackle(k, { w: .22, l: .34, r: .05 }), [-1.35, 0, 0]) }))
  // the walls: grips in two rows, sign and number, a rolled sheet on the left
  for (const s of [1, -1]) {
    k.one(() => { for (const z of [-.17, -.7]) for (const y of [1.33, 1.65]) priestSide(k, s, z, y, () => A.handle(k, .5, .08)) })
    if (star) priestSide(k, s, .3, 1.62, () => k.at(0, .006, 0, () => mark(k, army, .42))); if (number) priestSide(k, s, -1.76, 1.78, () => k.at(0, .012, 0, () => stencil(k, number, .16, { on: on?.boxes[s > 0 ? 0 : 1] })))
  }
  // the deck: a wide plate with the cable in a ring and the tools in it, caps, the grille, low rails
  const D = DECK * M + .005
  k.at(0, D, -1.84 * M, () => { k.plate(A.oblong(1.62 * M, 1.12 * M, .08), .05, { b: .02 }); k.at(0, .05, 0, () => { const R = .43 * M, P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 1.86 + .25; P.push([Math.sin(a) * R, .05, -Math.cos(a) * R]) } P.unshift([.3, .05, -.92]); A.cable(k, P, { r: .05, step: 1 }); k.at(-.32, .03, 0, () => A.tool(k, 'shovel', .8)); k.at(-.1, .03, 0, () => A.tool(k, 'axe', .8)); k.at(.12, .03, 0, () => A.tool(k, 'sledge', .8)); k.at(.34, .03, 0, () => A.tool(k, 'bar', .8)) }) })
  k.at(0, D, -1.18 * M, () => A.louvre(k, .62 * M, .16 * M, { kind: 'mesh', n: 3, cross: 9, rim: .04 })); k.mirror(() => { k.at(.52 * M, D, -1.18 * M, () => k.lathe([[.17, 0], [.16, .06], [.1, .09], [0, .1]], { n: 10 })); k.at(.76 * M, D, -1.2 * M, () => k.lathe([[.17, 0], [.16, .06], [.1, .09], [0, .1]], { n: 10 })); k.at(1.105 * M, 1.965 * M, -1.42 * M, () => A.brick(k, .5, .06, .08)); k.at(1.1 * M, 1.97 * M, -1.84 * M, () => A.bedroll(k, .9, .15), [0, PI / 2, 0]) })
  // the back: the doors of the engine, the air cleaners in the cut beside them, two flat pipes, the hook; tail lamps on the boxes
  const B = -2.47 * M; k.at(0, 0, -2.42 * M, () => { k.mirror(() => { k.at(.21 * M, .87 * M, 0, () => { k.box(.41 * M, .5 * M, .08, { b: .02 }); for (const y of [-.24, .24]) k.at(.36, y, -.05, () => A.brick(k, .26, .08, .05)) }); k.at(.6 * M, 1.04 * M, -.02, () => k.lathe([[0, -.16], [.16, -.16], [.16, .16], [0, .16]], { n: 10, m: 'frame' })) }) })
  k.mirror(() => { k.at(.17 * M, 1.29 * M, B - .01, () => { A.brick(k, .36, .08, .06, { m: 'ink' }); k.at(0, .07, -.02, () => A.brick(k, .42, .04, .1)) }); A.on(k, m([1.0, 1.36, -2.47]), [0, 0, -1], () => { k.lathe([[.1, 0], [.1, .1], [0, .12]], { n: 9 }); k.at(0, .1, 0, () => k.lathe([[.06, 0], [.06, .03], [0, .03]], { n: 7, m: 'glass' })) }); A.on(k, m([.6, .62, -2.2]), [0, -.4, -1], () => { A.brick(k, .24, .18, .2, { foot: true }); k.at(0, .14, 0, () => A.shackle(k, { w: .22, l: .3 })) }) })
  k.at(0, .55 * M, -2.3 * M, () => { k.box(.36, .26, .3, { b: .03 }); k.at(0, -.02, -.2, () => { A.brick(k, .14, .2, .3, { m: 'metal' }); k.at(0, .12, -.1, () => A.brick(k, .1, .16, .1, { m: 'metal' })) }) })
}

// ---------------------------------------------------------------- the gun: y = 0 is the axis of its barrel, z = 0 the pivot
/** The 105 mm howitzer M2A1 of the M7: a short thick barrel in a sleeve, a round recoil cylinder above it, the trough of the cradle under it. */
export function howitzer105(k, { tip = 1.56 } = {}) {
  const T = tip * M
  // cradle, the small shield in front of it, the cylinder on top in its clamps
  k.at(0, -.2 * M, -.34 * M, () => k.box(.24 * M, .1 * M, 2.5 * M, { b: .03 })); k.mirror(() => k.at(.13 * M, -.14 * M, -.34 * M, () => A.brick(k, .05, .16, 2.5 * M)))
  A.prism(k, m([[.42, -.1], [.46, -.42], [.38, -.44], [.02, -.44], [.02, -.1]]), { w: .34 * M, b: .03 }); A.on(k, m([0, -.27, .445]), [0, .1, 1], () => k.lathe([[.06, 0], [.06, .05], [0, .06]], { n: 6 }))
  k.mirror(() => k.at(.25 * M, 0, 0, () => A.prism(k, m([[.14, .26], [.4, -.1], [.42, -.46], [.0, -.46], [.0, .26]]), { w: .05, b: 0 })))
  k.at(0, .19 * M, 0, () => k.lathe(m([[0, -.6], [.072, -.6], [.072, .7], [.086, .7], [.086, .88], [.072, .92], [.06, .96], [.045, .96], [.04, .93], [0, .93]]), { axis: 'z', n: 14, hi: [3, 6] }))
  for (const z of [-.3, .3, .62]) k.at(0, .1 * M, z * M, () => A.brick(k, .2 * M, .13 * M, .09))
  k.mirror(() => { k.at(.24 * M, .0, -.62 * M, () => { k.lathe([[.15, -.03], [.2, -.03], [.2, .03], [.15, .03], [.15, -.03]], { axis: 'x', n: 12, m: 'metal' }); k.rod(.035, .2, { axis: 'x', m: 'metal', n: 5 }); A.brick(k, .06, .05, .34, { m: 'metal' }) }); k.at(.3 * M, .2, -.3 * M, () => A.brick(k, .14, .5, .2, { m: 'frame' })) })
  k.moving('recoil', [0, 0, .9], () => {
    k.at(0, 0, -.88 * M, () => { k.box(.3 * M, .27 * M, .34 * M, { b: .04 }); k.at(0, 0, -.17 * M, () => k.lathe([[0, -.03], [.16, -.03], [.16, .02]], { axis: 'z', n: 12, m: 'metal' })); k.at(-.2 * M, .06, -.06, () => A.brick(k, .2, .06, .06, { m: 'metal' })) })
    A.barrel(k, [[-.72 * M, .22], [.1 * M, .22], [.62 * M, .2], [.64 * M, .165], [T - .34, .145], [T - .06, .15], [T, .143]], { n: 16, bore: .09 })
  })
  return { mouth: [[0, 0, T]] }
}

/** The gun with its pivot in such a hull: it swings only a little to both sides. */
export function priestGun(rig) {
  const tur = rig.node(null, m([-.24, 1.91, 1.08])); rig.main = rig.add('main', tur, k => howitzer105(k)); rig.tick.push(q => { tur.rotation.y = Math.max(-.5, Math.min(.26, q.aim ?? 0)) })
  return tur
}
// M7 Priest, 1942-43: an open box on the running gear of the first Shermans, with the bolted nose in three parts and the rollers on top of the bogies; the short howitzer right of the middle in a wide hole, the round "pulpit" with its heavy machine gun at the right front corner, low side walls.
models['us-m7-priest-m7'] = { family: 'us-m7-priest', real: true, paint: OLIVE, paints: { uk: { main: '#5a6040', frame: '#434638' } }, build(rig, u) {
  const o = { army: u.army }
  earlyGear(rig, { z: -.13 })
  rig.add('body', null, k => { const on = priestHull(k); priestInside(k); priestPulpit(k); priestDeck(k, { ...o, on, number: u.army === 'uk' ? '' : undefined }) })
  return { tur: priestGun(rig) }
} }
