// The M7 Priest, from its manual and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the hull, +X its left side.
// To be used again (Priest Kangaroo, and other vehicles on the early Sherman or M3): earlyGear (bogies with the roller on top, open wheels), priestHull (the open box; gap: false closes the hole of the gun), priestPulpit (the round stand of the machine gun), priestInside, priestDeck, howitzer105; for the late chassis hullB1 (sand shields, folding plates, leaning back) and fittingsB1.
import { rect } from '../../shape.js'
import { sheet, skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { stencil } from './rolling.js'
import { openWheel } from './us-m3-lee.js'
import { boltedNose, castNose, NOSE47, onNose47, ringStar, discGear, plainSprocket, exhaustVanes, towing47, tailLamp, horn, domeCap, smallPrint } from './us-sherman.js'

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
/** A leaning plate with its thickness behind it: corners [x, t] on the front plate. out: how far its face stands before that plate. */
const slab = (k, P, th = .05, out = 0) => { const at = (x, t, q) => { const d = q - out; return m([x, lerp(TOP, 1.45, t) - NF[1] * d, lerp(1.31, 1.78, t) - NF[2] * d]) }; skin(k, [P.map(([x, t]) => at(x, t, th)), P.map(([x, t]) => at(x, t, .012)), P.map(([x, t], i) => { const c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]); return at(x + Math.sign(c[0] - x) * .012, t + Math.sign(c[1] - t) * .015, 0) })], { hi: i => i === 1, by: NF }) }
/** The leaning front plate, left and right of the gun, with the cheeks that run back to it. gap: the hole for the gun. */
const roomFront = (k, gap = true) => {
  slab(k, gap ? [[W, 0], [W, 1], [.24, 1], [.02, 0]] : [[W, 0], [W, 1], [-W, 1], [-W, 0]]); if (gap) {
    slab(k, [[-.74, 0], [-1.0, 1], [-W, 1], [-W, 0]]); const wall = (a, b, c, d) => k.one(() => skin(k, [m([a, b, c, d]), m([a, b, c, d].map(([x, y, z]) => [x + (a[0] > -.3 ? .04 : -.04), y, z - .01]))], {}))
    wall([.03, TOP - .02, 1.265], [.24, 1.45, 1.725], [.1, 1.5, 1.3], [.0, TOP - .01, 1.08]); wall([-.75, TOP - .02, 1.265], [-1.01, 1.45, 1.725], [-.66, 1.5, 1.24], [-.52, TOP - .01, 1.06])
  }
}
/**
 * An open box over the tracks: upright side walls that drop in a curve behind the driver, a front plate with a wide hole right of the middle, the bolted nose, a flat deck between two high boxes behind.
 * nose: draws another nose. gap: the hole for the gun. peak: the roof over the driver rises to the back, as on the later ones. Returns the ids of its side walls and its rear boxes, for signs on them: { walls: [left, right], boxes: [left, right] }.
 */
export function priestHull(k, { nose = boltedNose, gap = true, peak = false } = {}) {
  k.at(0, 0, -.13, () => nose(k))
  // the tub between the tracks: closed in front and behind, a well with a floor in the middle
  A.prism(k, m([[2.2, 1.24], [2.3, .5], [1.2, .5], [1.05, 1.24]]), { w: 2.72, b: 0 }); A.prism(k, m([[-1.08, 1.6], [-1.08, .5], [-2.12, .52], [-2.4, .82], [-2.4, 1.6]]), { w: 2.72, b: 0 })
  k.mirror(() => k.at(.79 * M, 0, 0, () => A.prism(k, m([[1.25, 1.22], [1.25, .5], [-1.2, .5], [-1.2, 1.22]]), { w: .02 * M, b: 0 }))); k.at(0, .56 * M, 0, () => k.box(2.7, .1, 2.4 * M, { b: 0, m: 'frame' }))
  // the slope over the gears, and what lies over the tracks beside it
  A.prism(k, m([[2.2, 1.27], [2.21, LOW], [1.1, LOW], [1.1, 1.6], [1.55, 1.545], [1.76, 1.45]]), { w: 2 * (W - .04) * M, b: .03 })
  const ids = [], P = [[1.29, TOP], [1.76, 1.45], [2.19, 1.27], [2.19, LOW], [-1.36, LOW], [-1.36, 1.72], [-1.12, 1.74], [-1.12, WALL]], CURVE = { 1: peak ? [[-.17, WALL], [-.15, 2.07], [-.08, 2.16], [.6, 2.18], [.86, 2.275], [1.08, 2.275]] : [[-.42, WALL], [-.24, 1.955], [-.08, 2.03], [.06, 2.12], [.2, 2.175], [.36, TOP]], [-1]: [[.0, WALL], [.07, 1.95], [.12, 2.0], [.17, 2.13], [.22, TOP]] }
  for (const s of [1, -1]) k.at(s * (W - .025) * M, 0, 0, () => { A.prism(k, m([...P, ...CURVE[s]]), { w: .05 * M, b: .02 }); ids.push(k.piece) })
  k.mirror(() => k.at(1.0 * M, (LOW + .05) * M, 0, () => A.brick(k, .48 * M, .08, 2.5 * M, { m: 'frame' })))
  // the wall behind the crew
  k.at(0, (1.2 + WALL) / 2 * M, -1.09 * M, () => k.box(2.5 * M, (WALL - 1.2) * M, .08, { b: .02 }))
  roomFront(k, gap)
  if (peak) k.at(.65 * M, 0, 0, () => A.prism(k, m([[1.3, TOP - .03], [1.29, TOP], [1.09, 2.27], [.84, 2.27], [.84, 2.24], [1.09, 2.24]]), { w: 1.28 * M, b: .01 }))
  k.at(0, (TOP - .03) * M, 0, () => { if (!peak) k.plate(m([[.0, 1.3], [W - .01, 1.3], [W - .01, .86], [.0, .86]]), .05, { b: .015 }); const c = PULPIT, R = .5, arc = []; for (let i = 0; i <= 6; i++) { const a = lerp(.95, -1.1, i / 6); arc.push([c[0] + Math.sin(a) * R, c[1] + Math.cos(a) * R]) } k.plate(m([[-W + .01, 1.3], ...[...arc].reverse(), [-.45, .98], [-.5, 1.3]]), .05, { b: 0 }) })
  // behind: the deck, the boxes at both sides, the back plate with its cut, the doors under it
  A.prism(k, m([[-1.1, DECK], [-2.44, DECK], [-2.47, DECK - .03], [-2.47, 1.12], [-2.3, 1.12], [-2.3, 1.2], [-1.1, 1.2]]), { w: 1.8 * M, b: .03 })
  const boxes = []; for (const s of [1, -1]) k.at(s * 1.105 * M, 0, 0, () => { A.prism(k, m([[-1.34, 1.96], [-2.28, 1.96], [-2.34, 1.62], [-2.46, 1.52], [-2.46, LOW], [-1.34, LOW]]), { w: .41 * M, b: .03 }); boxes.push(k.piece) })
  k.mirror(() => { sheet(k, m([[.92, 1.16, -2.3], [1.42, 1.16, -2.3], [1.42, 1.13, -2.95], [.92, 1.13, -2.95]]), .05) })
  // short curved mudguards in front
  k.mirror(() => { const F = [[1.24, 2.16], [1.235, 2.42], [1.17, 2.74], [1.02, 3.0]], a = .82 * M, b = 1.4 * M; k.one(() => skin(k, F.map(([y, z]) => [[a, y * M, z * M], [b, y * M, z * M], [b, y * M - .05, z * M - .03], [a, y * M - .05, z * M - .03]]), {})); k.at(b - .02, 0, 0, () => A.prism(k, m([...F.map(([y, z]) => [z, y]), [2.95, .98], [2.68, 1.09], [2.4, 1.13], [2.16, 1.13]]), { w: .05, b: 0 })) })
  return { walls: ids, boxes }
}
/** The round stand of the machine gun at the front right corner, open on top, with its rail. It stands out a hand's width over the side wall. low: how far down its outer half reaches on that wall, in metres (the deep one of 1943 and later). box: a box of rounds hangs on the gun. */
export function priestPulpit(k, { gun = true, at = PULPIT, r = .53, h = 2.55, low, box = true } = {}) {
  k.at(at[0] * M, 0, at[1] * M, () => {
    k.lathe([[r - .04, TOP - .05], [r - .04, h - .02], [r - .03, h], [r - .01, h], [r, h - .02], [r, TOP - .06], [r - .14, TOP - .06]].map(p => m(p)).reverse(), { n: 28, hi: [2] }); k.lathe([[r + .002, h - .1], [r + .012, h - .1], [r + .012, h - .04], [r + .002, h - .04]].map(p => m(p)), { n: 28 })
    k.lathe([[r - .15, h - .02], [r - .05, h - .02], [r - .05, h + .035], [r - .15, h + .035], [r - .15, h - .02]].map(p => m(p)), { n: 26, m: 'metal', hi: [2] })
    if (low) { const a = Math.asin(Math.min(1, (W + at[0]) / r)); A.arc(k, [r * .5 * M, r * M + .015], [low * M, (TOP - .05) * M], [a - PI, -a], { axis: 'y', n: 14 }) }
    if (gun) k.at(-.12 * M, (h + .02) * M, (r - .1) * M, () => { A.brick(k, .3, .1, .2, { foot: true }); k.at(0, 0, 0, () => A.browning(k, { h: .4, tip: -.06, box }), [0, .12, 0]) })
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
/** The square hatch before the driver, its flap up, with the glass to look through. */
const driverHatch = k => {
  priestFront(k, .44, .3, () => { k.plate(A.oblong(.86, .74, .08), .05, { b: .02 }); k.at(0, .05, 0, () => k.plate(rect(.66, .54), .012, { m: 'ink', b: 0 })) }); k.at(.44 * M, 2.17 * M, 1.4 * M, () => { k.plate(A.oblong(.84, .62, .06), .08, { b: .025 }); k.at(0, .08, 0, () => A.brick(k, .4, .1, .2)); for (const x of [-.36, .36]) k.at(x, .04, -.3, () => A.brick(k, .14, .12, .12)); for (const x of [-.38, .38]) k.tube([[x, 0, .26], [x, -.38, .12]], .02, { n: 4, m: 'metal' }) }, [-.12, 0, 0]); k.at(.44 * M, 1.96 * M, 1.4 * M, () => A.brick(k, .34, .1, .04, { m: 'glass' }))
}
/** Racks with grousers, lamps, the hatch of the driver, grips, the deck and the back. on: what priestHull returns, for the signs. bare: nothing in front, no cable and tools on the deck, no rolls on the boxes. */
export function priestDeck(k, { army, star = .5, number = 'USA 4038761', on, bare = false } = {}) {
  if (!bare) {
  // racks: w wide, l long, n bars
  const rack = (x, y, z, w, l, n) => A.on(k, m([x, y, z]), [0, .66, .75], () => { k.box(w, .2, l, { foot: true, b: .02 }); k.at(0, .15, 0, () => k.box(w - .12, .1, l - .12, { m: 'ink', b: 0 })); k.one(() => { for (let i = 0; i < n; i++) k.at(0, .22, (i - (n - 1) / 2) * (l - .14) / n, () => { A.brick(k, w - .08, .07, .06, { m: 'metal' }); for (const q of [-.4, .4]) k.at(q * (w - .1), .05, 0, () => A.brick(k, .1, .09, .11, { m: 'metal' })) }) }) })
  rack(.44, 1.38, 1.9, .74, .8, 5); rack(.91, 1.38, 1.9, .74, .8, 5); rack(-1.03, 1.35, 1.98, .7, .26, 2)
  driverHatch(k)
  for (const x of [.98, -.98]) { priestFront(k, x, .42, () => { A.brick(k, .12, .16, .3); k.at(0, .07, -.14, () => A.brick(k, .1, .06, .22)) }); k.at(x * M, 1.86 * M, 1.58 * M, () => A.lamp(k, .15, { foot: .1, cover: false })) } { const at = (x, t, d) => m([x, lerp(TOP, 1.45, t) + NF[1] * d, lerp(1.31, 1.78, t) + NF[2] * d]); for (const x of [.98, -.98]) { for (const q of [.13, -.13]) k.tube([at(x + q, .1, 0), at(x + q, .12, .19), at(x + q, .22, .24), at(x + q, .5, .24), at(x + q, .62, .18), at(x + q, .66, 0)], .026, { n: 5, step: 2 }); for (const t of [.22, .5]) k.tube([at(x - .13, t, .24), at(x + .13, t, .24)], .024, { n: 4, step: 1 }) } }
  // under the left lamp the siren, under the right one the small lamp for the blackout
  k.at(-.98 * M, 1.75 * M, 1.7 * M, () => { k.lathe([[0, -.12], [.06, -.1], [.085, 0], [.085, .06], [.06, .07]], { axis: 'z', n: 10 }); k.lathe([[.065, .05], [0, .05]], { axis: 'z', n: 10, m: 'glass' }) }); k.at(.98 * M, 1.72 * M, 1.72 * M, () => k.lathe([[0, -.16], [.1, -.14], [.13, .06], [.13, .1], [.08, .1], [0, .06]], { axis: 'z', n: 10, m: 'metal' }))
  }
  // the flange with its bolts over the nose, the shackles
  k.at(0, 1.27 * M, 2.21 * M, () => { k.box(2.7, .09, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .18, .045, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.4, 0, 0]); k.mirror(() => k.at(.47 * M, .74 * M, 4.78, () => { A.prism(k, [[-.14, .16], [.14, .06], [.14, -.06], [-.14, -.16]], { w: .1, b: 0 }); k.at(0, -.02, .08, () => A.shackle(k, { w: .22, l: .34, r: .05 }), [-1.35, 0, 0]) }))
  // the walls: grips in two rows, sign and number, a rolled sheet on the left
  for (const s of [1, -1]) {
    k.one(() => { for (const z of [-.17, -.7]) for (const y of [1.33, 1.65]) priestSide(k, s, z, y, () => A.handle(k, .5, .08)) })
    if (star) priestSide(k, s, .3, 1.62, () => k.at(0, .006, 0, () => mark(k, army, .42))); if (number) priestSide(k, s, -1.76, 1.78, () => k.at(0, .012, 0, () => stencil(k, number, .16, { on: on?.boxes[s > 0 ? 0 : 1] })))
  }
  // the deck: a wide plate with the cable in a ring and the tools in it, caps, the grille, low rails
  const D = DECK * M + .005
  k.at(0, D, -1.84 * M, () => { k.plate(A.oblong(1.62 * M, 1.12 * M, .08), .05, { b: .02 }); if (!bare) k.at(0, .05, 0, () => { const R = .43 * M, P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 1.86 + .25; P.push([Math.sin(a) * R, .05, -Math.cos(a) * R]) } P.unshift([.3, .05, -.92]); A.cable(k, P, { r: .05, step: 1 }); k.at(-.32, .03, 0, () => A.tool(k, 'shovel', .8)); k.at(-.1, .03, 0, () => A.tool(k, 'axe', .8)); k.at(.12, .03, 0, () => A.tool(k, 'sledge', .8)); k.at(.34, .03, 0, () => A.tool(k, 'bar', .8)) }) })
  k.at(0, D, -1.18 * M, () => A.louvre(k, .62 * M, .16 * M, { kind: 'mesh', n: 3, cross: 9, rim: .04 })); k.mirror(() => { k.at(.52 * M, D, -1.18 * M, () => k.lathe([[.17, 0], [.16, .06], [.1, .09], [0, .1]], { n: 10 })); k.at(.76 * M, D, -1.2 * M, () => k.lathe([[.17, 0], [.16, .06], [.1, .09], [0, .1]], { n: 10 })); k.at(1.105 * M, 1.965 * M, -1.42 * M, () => A.brick(k, .5, .06, .08)); if (!bare) k.at(1.1 * M, 1.97 * M, -1.84 * M, () => A.bedroll(k, .9, .15), [0, PI / 2, 0]) })
  // the back: the doors of the engine, the air cleaners in the cut beside them, two flat pipes, the hook; tail lamps on the boxes
  const B = -2.47 * M; k.at(0, 0, -2.42 * M, () => { k.mirror(() => { k.at(.21 * M, .87 * M, 0, () => { k.box(.41 * M, .5 * M, .08, { b: .02 }); for (const y of [-.24, .24]) k.at(.36, y, -.05, () => A.brick(k, .26, .08, .05)) }); k.at(.6 * M, 1.04 * M, -.02, () => k.lathe([[0, -.16], [.16, -.16], [.16, .16], [0, .16]], { n: 10, m: 'frame' })) }) })
  k.mirror(() => { k.at(.17 * M, 1.29 * M, B - .01, () => { A.brick(k, .36, .08, .06, { m: 'ink' }); k.at(0, .07, -.02, () => A.brick(k, .42, .04, .1)) }); A.on(k, m([1.0, 1.36, -2.47]), [0, 0, -1], () => { k.lathe([[.1, 0], [.1, .1], [0, .12]], { n: 9 }); k.at(0, .1, 0, () => k.lathe([[.06, 0], [.06, .03], [0, .03]], { n: 7, m: 'glass' })) }); A.on(k, m([.6, .62, -2.2]), [0, -.4, -1], () => { A.brick(k, .24, .18, .2, { foot: true }); k.at(0, .14, 0, () => A.shackle(k, { w: .22, l: .3 })) }) })
  k.at(0, .55 * M, -2.3 * M, () => { k.box(.36, .26, .3, { b: .03 }); k.at(0, -.02, -.2, () => { A.brick(k, .14, .2, .3, { m: 'metal' }); k.at(0, .12, -.1, () => A.brick(k, .1, .16, .1, { m: 'metal' })) }) })
}

// ---------------------------------------------------------------- the gun: y = 0 is the axis of its barrel, z = 0 the pivot
/** yoke: with the clamp around the front of the recoil cylinder, its two arms and the collar with bolts on the sleeve, as close photographs show them. The 105 mm howitzer M2A1 of the M7: a short thick barrel in a sleeve, a round recoil cylinder above it, the trough of the cradle under it. */
export function howitzer105(k, { tip = 1.56, yoke = false } = {}) {
  const T = tip * M
  // cradle, the small shield in front of it, the cylinder on top in its clamps
  k.at(0, -.2 * M, -.34 * M, () => k.box(.24 * M, .1 * M, 2.5 * M, { b: .03 })); k.mirror(() => k.at(.13 * M, -.14 * M, -.34 * M, () => A.brick(k, .05, .16, 2.5 * M)))
  A.prism(k, m([[.42, -.1], [.46, -.42], [.38, -.44], [.02, -.44], [.02, -.1]]), { w: .34 * M, b: .03 }); A.on(k, m([0, -.27, .445]), [0, .1, 1], () => k.lathe([[.06, 0], [.06, .05], [0, .06]], { n: 6 }))
  k.mirror(() => k.at(.25 * M, 0, 0, () => A.prism(k, m([[.14, .26], [.4, -.1], [.42, -.46], [.0, -.46], [.0, .26]]), { w: .05, b: 0 })))
  k.at(0, .19 * M, 0, () => k.lathe(m([[0, -.6], [.072, -.6], [.072, .7], [.086, .7], [.086, .88], [.072, .92], [.06, .96], [.045, .96], [.04, .93], [0, .93]]), { axis: 'z', n: 14, hi: [3, 6] }))
  for (const z of [-.3, .3, .62]) k.at(0, .1 * M, z * M, () => A.brick(k, .2 * M, .13 * M, .09))
  k.mirror(() => { k.at(.24 * M, .0, -.62 * M, () => { k.lathe([[.15, -.03], [.2, -.03], [.2, .03], [.15, .03], [.15, -.03]], { axis: 'x', n: 12, m: 'metal' }); k.rod(.035, .2, { axis: 'x', m: 'metal', n: 5 }); A.brick(k, .06, .05, .34, { m: 'metal' }) }); k.at(.3 * M, .2, -.3 * M, () => A.brick(k, .14, .5, .2, { m: 'frame' })) })
  if (yoke) {
    k.at(0, .19 * M, 0, () => k.lathe(m([[.07, .66], [.09, .66], [.09, .78], [.07, .78]]), { axis: 'z', n: 14, hi: [1] })); k.mirror(() => k.at(.1 * M, 0, 0, () => A.prism(k, m([[.68, .22], [.77, .22], [.8, -.02], [.8, -.16], [.52, -.16], [.62, -.02]]), { w: .06, b: .015 })))
    k.mirror(() => k.at(.092 * M, 0, 0, () => A.prism(k, m([[-.1, .2], [-.04, .2], [-.02, -.12], [-.14, -.12]]), { w: .05, b: 0 })))
  }
  k.moving('recoil', [0, 0, .9], () => {
    if (yoke) { k.lathe(m([[.115, .78], [.13, .8], [.13, .9], [.095, .92]]), { axis: 'z', n: 16, hi: [1] }); k.one(() => { for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * PI * 2; k.at(Math.sin(a) * .131 * M, Math.cos(a) * .131 * M, .86 * M, () => A.brick(k, .05, .05, .06), [0, 0, -a]) } }) }
    k.at(0, 0, -.88 * M, () => { k.box(.3 * M, .27 * M, .34 * M, { b: .04 }); k.at(0, 0, -.17 * M, () => k.lathe([[0, -.03], [.16, -.03], [.16, .02]], { axis: 'z', n: 12, m: 'metal' })); k.at(-.2 * M, .06, -.06, () => A.brick(k, .2, .06, .06, { m: 'metal' })) })
    A.barrel(k, [[-.72 * M, .22], [.1 * M, .22], [.62 * M, .2], [.64 * M, .165], [T - .34, .145], [T - .06, .15], [T, .143]], { n: 16, bore: .09 })
  })
  return { mouth: [[0, 0, T]] }
}

/** The gun with its pivot in such a hull: it swings only a little to both sides. */
export function priestGun(rig, o) {
  const tur = rig.node(null, m([-.24, 1.91, 1.08])); rig.main = rig.add('main', tur, k => howitzer105(k, o)); rig.tick.push(q => { tur.rotation.y = Math.max(-.5, Math.min(.26, q.aim ?? 0)) })
  return tur
}
// M7 Priest, 1942-43: an open box on the running gear of the first Shermans, with the bolted nose in three parts and the rollers on top of the bogies; the short howitzer right of the middle in a wide hole, the round "pulpit" with its heavy machine gun at the right front corner, low side walls.
models['us-m7-priest-m7'] = { family: 'us-m7-priest', real: true, paint: OLIVE, paints: { uk: { main: '#5a6040', frame: '#434638' } }, build(rig, u) {
  const o = { army: u.army }
  earlyGear(rig, { z: -.13 })
  rig.add('body', null, k => { const on = priestHull(k); priestInside(k); priestPulpit(k); priestDeck(k, { ...o, on, number: u.army === 'uk' ? '' : undefined }) })
  return { tur: priestGun(rig) }
} }

// ---------------------------------------------------------------- the M7B1: the same open room on the welded chassis of the late M4A3
/** Its back plate leans: z in metres at the height y. */
const leanB1 = y => -2.85 - (1.745 - y) * .438
/** The top of its rear hull in metres: a level deck that falls to lower side plates, as on the Shermans. */
const topB1 = (x, z) => { const a = Math.abs(x), mid = 1.87 + (z + 1.12) * .072; return a < .8 ? mid : lerp(mid, 1.75 + (z + 1.12) * .12, Math.min(1, (a - .8) / (W - .8))) }
/** On that top, on the back plate, on the slope over the gears: x, y and z in metres. */
const onTopB1 = (k, x, z, fn, turn = 0) => { const e = .02, n = [topB1(x - e, z) - topB1(x + e, z), 2 * e, topB1(x, z - e) - topB1(x, z + e)]; A.on(k, m([x, topB1(x, z) + .004, z]), n, () => k.at(0, 0, 0, fn, [0, turn, 0]), [0, 0, 1]) }
const onBackB1 = (k, x, y, fn, turn = 0) => A.on(k, m([x, y, leanB1(y)]), [0, .438, -1], () => k.at(0, 0, 0, fn, [0, turn, 0]))
const onSlope = (k, x, z, fn) => A.on(k, m([x, lerp(1.45, 1.27, (z - 1.76) / .43), z]), [0, .922, .386], fn, [0, 0, 1])
const PULPITB1 = [-1.0, .67]
/** The hull of the M7B1: the smooth nose, straight sides down to the sand shields, folding plates on the walls (up), the falling shoulders, the back plate that leans out over the outlet of the V8. Returns { walls } for signs. */
export function hullB1(k) {
  k.at(0, 0, -.13, () => { castNose(k, NOSE47, [3.95, 1.45]); towing47(k); k.mirror(() => A.on(k, [.86, 1.06, 4.62], [0, -.25, 1], () => { k.at(0, .05, .02, () => A.brick(k, .3, .14, .2)); k.at(0, .1, 0, () => A.shackle(k, { w: .22, l: .32 })) })) })
  // the tub, the slope over the gears with the row of sunk bolts
  A.prism(k, m([[2.2, 1.24], [2.3, .5], [1.2, .5], [1.05, 1.24]]), { w: 2.72, b: 0 }); A.prism(k, m([[-1.08, 1.6], [-1.08, .47], [-2.4, .47], [-2.72, 1.24], [-2.72, 1.5]]), { w: 2.72, b: 0 })
  k.mirror(() => k.at(.79 * M, 0, 0, () => A.prism(k, m([[1.25, 1.22], [1.25, .5], [-1.2, .5], [-1.2, 1.22]]), { w: .02 * M, b: 0 }))); k.at(0, .56 * M, 0, () => k.box(2.7, .1, 2.4 * M, { b: 0, m: 'frame' }))
  A.prism(k, m([[2.2, 1.27], [2.21, LOW], [1.1, LOW], [1.1, 1.6], [1.55, 1.545], [1.76, 1.45]]), { w: 2 * (W - .04) * M, b: .03 }); k.one(() => { for (let i = 0; i < 17; i++) onSlope(k, (i - 8) * .094, 2.13, () => k.lathe([[.05, -.01], [.045, .035], [0, .04]], { n: 6 })) })
  // the side walls in one piece from front to back; on the left a peak over the driver
  const walls = [], B = [[leanB1(1.53), 1.53], [leanB1(LOW), LOW]], FRONT = { 1: [[-1.12, WALL], [-.17, WALL], [-.15, 2.07], [-.08, 2.16], [.6, 2.17], [.86, 2.275], [1.08, 2.275]], [-1]: [[-1.12, WALL], [.1, WALL], [.12, 2.05], [.2, 2.16], [.32, TOP]] }
  for (const s of [1, -1]) k.at(s * (W - .025) * M, 0, 0, () => { A.prism(k, m([[1.29, TOP], [1.76, 1.45], [2.19, 1.27], [2.19, LOW], ...[...B].reverse(), [-1.12, 1.75], ...FRONT[s]]), { w: .05 * M, b: .02 }); walls.push(k.piece) })
  k.mirror(() => k.at(1.0 * M, (LOW + .05) * M, 0, () => A.brick(k, .48 * M, .08, 2.5 * M, { m: 'frame' })))
  k.at(0, (1.2 + WALL) / 2 * M, -1.09 * M, () => k.box(2.5 * M, (WALL - 1.2) * M, .08, { b: .02 }))
  // the rear hull between the side plates, the back plate, its lower part between the tracks
  { const w = W - .03, R = f => [[w, 1.2], [w, 0], [.8, 0], [-.8, 0], [-w, 0], [-w, 1.2]].map(([x, y]) => f(x, y)), back = x => { let z = -2.9; for (let i = 0; i < 4; i++) z = leanB1(topB1(x, z)); return z }; k.one(() => { skin(k, [R((x, y) => m([x, y || topB1(x, -1.1), -1.1])), R((x, y) => m([x, y || topB1(x, back(x)), y ? leanB1(y) : back(x)]))]); A.prism(k, m([[leanB1(1.2), 1.2], [leanB1(1.08), 1.08], [leanB1(1.08) + .05, 1.07], [-2.7, 1.2]]), { w: 1.62 * M, b: 0 }) }) }
  k.at(0, .13, -.4, () => exhaustVanes(k))
  // the plates that fold down over the walls, here up: their hinges and rests
  const fold = (z0, z1, x = 0) => {
    A.prism(k, m([[z0, 1.945], [z0, 2.19], [z0 + .02, 2.21], [z1 - .02, 2.21], [z1, 2.19], [z1, 2.03], [z1 - .05, 1.945]]), { w: .035 * M, b: .012 })
    k.at(x, 0, 0, () => { k.one(() => { for (const z of [z0 + .04, z1 - .01]) for (const y of [2.03, 2.14]) k.at(.05, y * M, z * M, () => { A.brick(k, .07, .035, .26); for (const q of [-.09, 0, .09]) k.at(.02, .04, q, () => A.brick(k, .07, .07, .05)); k.at(-.02, -.06, 0, () => A.brick(k, .03, .11, .2)) }) }); k.one(() => { for (const t of [.06, .5, .88]) k.at(.03, 1.95 * M, lerp(z0, z1, t) * M, () => { k.lathe([[.1, 0], [.09, .03], [0, .03]], { axis: 'x', n: 10 }); k.at(.06, -.02, 0, () => A.brick(k, .09, .06, .16)) }) }) })
  }
  k.at((W - .018) * M, 0, 0, () => fold(-1.16, -.17)); k.mirror(s => { if (s < 0) k.at((W - .018) * M, 0, 0, () => fold(-1.16, .1)) }); k.at(0, 0, -1.09 * M, () => fold(-.62, .62), [0, PI / 2, 0])
  roomFront(k); sheet(k, m([[.03, 2.2, 1.31], [W - .02, 2.2, 1.31], [W - .02, 2.275, 1.06], [.1, 2.275, 1.06]]), .05)
  k.at(0, (TOP - .03) * M, 0, () => { const c = PULPITB1, R = .48, arc = []; for (let i = 0; i <= 6; i++) { const a = lerp(1.15, -.7, i / 6); arc.push([c[0] + Math.sin(a) * R, c[1] + Math.cos(a) * R]) } k.plate(m([[-W + .01, 1.3], ...[...arc].reverse(), [-.45, .98], [-.5, 1.3]]), .05, { b: 0 }) })
  // the stowage boxes, flush with the sides, each with a lid, a latch and a basket of wire on it
  k.mirror(() => {
    k.at(1.085 * M, 0, 0, () => A.prism(k, m([[-1.45, 1.96], [-2.54, 1.96], [-2.54, 1.5], [-1.45, 1.6]]), { w: .45 * M + .01, b: .015 })); k.at(1.085 * M, 1.95 * M, -1.995 * M, () => k.plate(rect(.47 * M, 1.11 * M), .045, { b: .012 })); k.at((W + .004) * M, 1.88 * M, -2.2 * M, () => { A.brick(k, .03, .16, .06); k.at(.02, -.08, 0, () => A.brick(k, .05, .07, .08)) })
    basket(k, 1.085 * M, 1.98 * M, -1.995 * M, .43 * M, .165 * M, 1.05 * M)
  })
  // the sand shields: a strip below the seam, falling to both ends, a curved guard over each sprocket and a sloping plate behind each track
  const top = [[1.9, 1.262], [2.24, 1.275], [2.4, 1.262], [2.54, 1.22], [2.66, 1.15], [2.76, 1.05], [2.84, .91], [2.9, .765]], under = top.map(([z, y]) => [z - .012, y - .012]), X = 1.345, I = .8
  k.mirror(() => {
    k.at((X - .012) * M, 0, 0, () => { A.prism(k, m([...under, [1.46, .99], [1.46, 1.265]]), { w: .035 * M, b: 0 }); A.prism(k, m([[1.455, 1.265], [1.455, .99], [-1.6, .99], [-1.6, 1.265]]), { w: .035 * M, b: 0 }); A.prism(k, m([[-1.605, 1.265], [-1.605, .99], [-1.68, .99], [leanB1(.81), .81], [leanB1(1.265), 1.265]]), { w: .035 * M, b: 0 }) })
    k.one(() => skin(k, top.map(([z, y]) => m([[I, y, z], [X, y, z], [X, y - .012, z - .008], [I, y - .012, z - .008]])), {})); k.at((I + .01) * M, 0, 0, () => A.prism(k, m([...under.slice(1), [2.5, .98], [2.0, 1.0], [2.0, 1.25]]), { w: .02 * M, b: 0 }))
    k.one(() => { for (const [z, y] of [[-2.9, 1.235], [-2.6, 1.235], [-2.3, 1.235], [-2.0, 1.235], [-1.68, 1.235], [-1.2, 1.235], [-.8, 1.235], [-.4, 1.235], [0, 1.235], [.4, 1.235], [.8, 1.235], [1.2, 1.235], [1.52, 1.23], [1.95, 1.23], [-1.64, 1.16], [-1.64, 1.06], [-1.56, 1.16], [-1.56, 1.06], [1.42, 1.16], [1.42, 1.06], [1.5, 1.16], [1.5, 1.06], [2.62, 1.05], [2.76, .85]]) A.on(k, m([X + .007, y, z]), [1, 0, 0], () => k.lathe([[.032, 0], [0, .02]], { n: 5 })) })
    onBackB1(k, (I + X) / 2, 1.03, () => { k.plate(rect((X - I) * M, .5 * M), .035, { b: .01 }); k.at(0, -.03, -.25 * M, () => A.brick(k, (X - I) * M, .1, .05)); k.one(() => { for (const x of [-.38, .38]) for (const z of [-.3, 0, .3]) k.at(x, .034, z, () => k.lathe([[.03, 0], [0, .02]], { n: 5 })); for (const x of [-.2, 0, .2]) k.at(x, .034, .38, () => k.lathe([[.03, 0], [0, .02]], { n: 5 })) }) })
  })
  return { walls }
}
/** A low basket of expanded metal: rails above and below, crossed wires between them. Its foot stands at [x, y, z]; sizes in units. */
const basket = (k, x, y, z, w, h, l) => k.at(x, y, z, () => {
  k.one(() => { for (const q of [.02, h]) for (const [a, b, c, d] of [[w / 2, 0, .035, l], [-w / 2, 0, .035, l], [0, l / 2, w, .035], [0, -l / 2, w, .035]]) k.at(a, q, b, () => A.brick(k, c, .035, d)); for (const a of [1, -1]) for (const b of [1, -1]) k.at(a * w / 2, h / 2, b * l / 2, () => A.brick(k, .04, h, .04)) })
  k.one(() => { A.begin(k, 'frame'); const t = .013, side = (P, L, n) => { const N = Math.round(L / .125); for (let i = 0; i < N; i++) for (const d of [1, -1]) { const a = (i + (d > 0 ? 0 : 1)) * L / N - L / 2, b = a + d * L / N, q = [P(a - t, .02), P(a + t, .02), P(b + t, h), P(b - t, h)]; k.quad(...q, n); k.quad(...[...q].reverse(), n.map(v => -v)) } }
    for (const s of [1, -1]) { side((u, v) => [s * w / 2, v, u], l, [-1, 0, 0]); side((u, v) => [u, v, s * l / 2], w, [0, 0, 1]) } })
})
/** An open box for cleats: w wide, l long, d deep, two bars over n bent cleats. */
const cleatBox = (k, w, l, { n = 0, d = .24 } = {}) => {
  k.one(() => { for (const s of [1, -1]) { k.at(s * w / 2, d / 2, 0, () => A.brick(k, .035, d, l)); k.at(0, d / 2, s * l / 2, () => A.brick(k, w, d, .035)) } }); k.at(0, .01, 0, () => k.plate(rect(w - .03, l - .03), .02, { m: 'ink', b: 0 }))
  k.one(() => { for (let i = 0; i < n; i++) k.at(0, .04, l * (-.4 + i * .8 / Math.max(1, n - 1)), () => k.loft([-.03, .03].map(y => ({ y, p: [[-w * .4, -.05], [-w * .22, -.05], [0, .1], [w * .22, -.05], [w * .4, -.05], [w * .4, -.02], [w * .24, -.0], [0, .15], [-w * .24, 0], [-w * .4, -.02]] })), { m: 'metal' }), [-.5, 0, 0]) })
  k.one(() => { for (const s of [1, -1]) k.at(s * w * .3, d * .78, 0, () => A.brick(k, .06, .05, l - .02)) }); k.one(() => { for (const s of [1, -1]) for (const e of [1, -1]) k.at(s * w * .3, d * .74, e * (l / 2 + .018), () => k.rod(.03, e * .02, { m: 'metal', n: 6 })) })
}
/** Racks with square cells for the rounds, at both walls: two rows deep behind, one row along the wall. */
const cellRacks = k => k.mirror(s => {
  const c = .121 * M, x0 = (W - .06) * M, z0 = -1.04 * M, y = 1.8 * M, block = (nx, nz, zs) => { const w = nx * c, l = nz * c; k.at(x0 - w / 2, 1.2 * M, zs + l / 2, () => k.box(w, y - 1.2 * M, l, { b: 0, m: 'frame', foot: true })); k.one(() => { for (let i = 0; i <= nx; i++) k.at(x0 - i * c, y, zs + l / 2, () => A.brick(k, .03, .06, l + .03)); for (let j = 0; j <= nz; j++) k.at(x0 - w / 2, y, zs + j * c, () => A.brick(k, w + .03, .06, .03)) }); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.at(x0 - (i + .5) * c, y + .004, zs + (j + .5) * c, () => { k.at(0, 0, 0, () => k.lathe([[.115, 0], [0, 0]], { n: 4, m: 'ink' }), [0, PI / 4, 0]); if ((i * 3 + j * 2 + (s > 0 ? 0 : 1)) % 4) k.lathe([[.08, 0], [.08, .05], [0, .06]], { n: 6, m: 'metal' }) }) }
  block(3, 2, z0); block(1, 7, z0 + 2 * c)
})
/** What stands on the M7B1: boxes for cleats, lamps in tall guards, horn, the engine deck with the two doors of bars, tools on the back plate, bows of the canvas cover along both sides, the cable from the right side to the nose. */
export function fittingsB1(k, { army, number, walls } = {}) {
  // before the driver and right of the gun
  driverHatch(k); priestFront(k, 1.02, .42, () => cleatBox(k, .44 * M, .5 * M, { n: 6 })); A.on(k, m([.45, 1.415, 1.94]), [0, .7, .71], () => cleatBox(k, .44 * M, .5 * M, { n: 6 })); priestFront(k, -1.12, .42, () => cleatBox(k, .24 * M, .5 * M, { n: 2 })); onSlope(k, -.76, 1.98, () => cleatBox(k, .26 * M, .28 * M, { n: 2 }))
  for (const s of [1, -1]) {
    onSlope(k, s * 1.05, 1.88, () => { A.lamp(k, .15, { foot: .12, cover: false }); k.at(0, .46, 0, () => { k.lathe([[0, -.1], [.05, -.07], [.06, .02], [.04, .08], [0, .1]], { axis: 'z', n: 8 }); k.at(0, -.06, 0, () => A.brick(k, .05, .08, .05)) }) })
    const P = P => P.map(([x, y, z]) => m([s * 1.05 + x, y, z])); k.tube(P([[.15, 1.34, 2.03], [.15, 1.52, 2.06], [.13, 1.7, 1.99], [.07, 1.77, 1.9], [-.07, 1.77, 1.9], [-.13, 1.7, 1.99], [-.15, 1.52, 2.06], [-.15, 1.34, 2.03]]), .032, { n: 5, step: 2 }); for (const q of [.145, -.145]) k.tube(P([[q, 1.59, 1.7], [q, 1.59, 2.035]]), .028, { n: 4, step: 1 })
  }
  onSlope(k, .79, 1.86, () => horn(k))
  // both sides: grips, footman loops, the bow of the canvas cover in its clips, star and number
  for (const s of [1, -1]) {
    k.one(() => { for (const z of [-.29, -.93]) for (const y of [1.33, 1.65]) priestSide(k, s, z, y, () => A.handle(k, .42, .09)) }); k.one(() => { for (const z of [-1.08, -.59, .12, .72]) if (s > 0 || z < .5) priestSide(k, s, z, 1.73, () => A.brick(k, .16, .05, .035)) })
    k.tube([[-1.12, 1.5], [-1.0, 1.57], [-.8, 1.6], [0, 1.61], [.5, 1.6], [1.0, 1.56], [1.3, 1.5], [1.42, 1.42], [1.45, 1.29]].map(([z, y]) => m([s * (W + .022), y, z])), .028, { n: 5, step: 2 }); k.one(() => { for (const z of [-.42, .1, .5]) priestSide(k, s, z, 1.59, () => A.brick(k, .07, .12, .12)) })
    if (army) priestSide(k, s, .735, 1.57, () => k.at(0, .004, 0, () => mark(k, army, .535), [0, 0, 0], [1, .2, 1]))
    if (number) { const on = walls?.[s > 0 ? 0 : 1]; priestSide(k, s, -2.62, 1.44, () => k.at(0, .012, 0, () => stencil(k, 'USA', .1, { on, m: 'metal' }))); priestSide(k, s, -2.62, 1.36, () => k.at(0, .012, 0, () => stencil(k, number, .11, { on, m: 'metal' }))) }
  }
  // small white stencils low on the right, above the sand shield: two lines in front, one under the rods
  if (number) for (const [z, y, L] of [[1.79, 1.31, [[[-.15, -.1], [-.085, -.04], [-.01, .02], [.045, .09], [.11, .15]], [[-.14, -.09], [-.07, .01], [.035, .06], [.08, .14]]]], [.93, 1.3, [[[-.09, -.01], [.02, .1]]]]]) smallPrint(k, walls?.[1], L, (u, v) => [-W * M, y * M + v, z * M + u], { h: .04, gap: .085 })
  if (army === 'us') k.at(0, 0, -.13, () => ringStar(k, .5, (x, v) => onNose47(x, v + .1), { ring: false }))
  // right side: three rods in a holder; the cable, held by clips, over the slope to its clamp on the nose
  priestSide(k, -1, .65, 1.38, () => { k.one(() => { for (const z of [-1, 0, 1]) k.at(-.52, .08, z * .055, () => k.rod(.026, 1.04, { axis: 'x', n: 5, m: 'metal' })) }); k.one(() => { for (const x of [-.53, .53]) k.at(x, .06, 0, () => A.brick(k, .04, .12, .2)) }); k.at(.02, .06, 0, () => A.brick(k, .06, .14, .22, { m: 'trim' })) })
  A.cable(k, [[-1.34, 1.57, -2.1], [-1.34, 1.52, -1.7], [-1.34, 1.47, -1.14], [-1.36, 1.525, -.48], [-1.36, 1.5, .09], [-1.38, 1.46, .73], [-1.365, 1.41, 1.17], [-1.36, 1.385, 1.5], [-1.35, 1.345, 1.84], [-1.3, 1.322, 2.09], [-1.12, 1.315, 2.2], [-.8, 1.31, 2.26], [-.4, 1.29, 2.33], [0, 1.265, 2.39], [.34, 1.24, 2.45]].map(p => m(p)), { r: .036, step: 2 })
  k.one(() => { for (const [z, y] of [[-1.14, 1.47], [-.48, 1.53], [1.2, 1.42]]) priestSide(k, -1, z, y, () => A.brick(k, .06, .14, .14)) }); k.at(.44 * M, 1.235 * M, 2.45 * M, () => A.brick(k, .1, .14, .16))
  // the engine deck: radiator cap behind its guard, fuel caps in front of the boxes, two doors of bars, one plate behind them
  const D = (x, z, fn, turn) => onTopB1(k, x, z, fn, turn)
  D(.03, -1.33, () => { domeCap(k, .15); k.at(0, .14, 0, () => A.brick(k, .36, .045, .045)); A.arc(k, [.24, .275], [0, .1], [PI * .55, PI * 1.45], { axis: 'y', n: 6 }) }); k.mirror(() => { D(.96, -1.3, () => { k.lathe([[.16, 0], [.16, .06], [.12, .1], [0, .12]], { n: 12, hi: [1] }); k.at(-.02, .06, -.17, () => A.brick(k, .14, .1, .1)) }) })
  k.mirror(() => D(.386, -1.915, () => { k.at(0, 0, 0, () => A.louvre(k, 1.24, 1.27, { n: 14, cross: 3, rim: .08 }), [0, PI / 2, 0]); k.at(-.42, .06, -.56, () => A.handle(k, .22, .1)); k.one(() => { for (const z of [-.44, .46]) k.at(.6, .06, z, () => A.brick(k, .16, .07, .2)) }) }))
  D(0, -2.575, () => { k.plate(rect(1.58 * M, .5 * M, .03), .04, { b: .015 }); k.one(() => { for (let i = 0; i < 7; i++) for (const z of [.36, -.36]) k.at((i - 3) * .42, .038, z, () => k.lathe([[.034, 0], [.02, .025], [0, .025]], { n: 6 })) }); k.mirror(() => k.at(1.2, .04, -.02, () => A.handle(k, .2, .08))) }); k.one(() => { for (const [x, z] of [[-.62, -1.34], [-.56, -1.45], [-.62, -2.55], [-.56, -2.68]]) D(x, z, () => k.lathe([[.055, 0], [.055, .13], [.03, .13]], { n: 8 })) })
  k.mirror(s => { D(1.14, -2.76, () => tailLamp(k)); A.on(k, m([1.18, 1.82, -1.115]), [0, 0, -1], () => A.handle(k, .06, .1)) })
  // the back plate: crank, bar, shovel and wrench across it, the grip, the holders
  const B = (x, y, fn, turn) => onBackB1(k, x, y, fn, turn); B(.72, 1.58, () => A.tool(k, 'crank', .85), PI / 2); B(-.12, 1.44, () => A.tool(k, 'shovel', .8), -PI / 2); B(-.38, 1.6, () => A.tool(k, 'wrench', 1), PI / 2); B(.3, 1.28, () => A.tool(k, 'bar', .62), PI / 2)
  B(-.86, 1.36, () => A.handle(k, .5, .16), PI / 2); B(-.28, 1.7, () => k.lathe([[.07, 0], [.07, .2], [.045, .2], [.045, .1], [0, .1]], { n: 9, hi: [1] })); k.one(() => { for (const x of [.68, -.68]) B(x, 1.1, () => A.brick(k, .28, .14, .06)); B(1.12, 1.4, () => A.brick(k, .16, .1, .1)); B(-.02, 1.16, () => A.brick(k, .1, .1, .1)) })
}
// M7B1, serial 3896 / USA 40152359, built by Pressed Steel Car in May 1944, as photographed that September: the Priest on the welded chassis of the late M4A3, with the smooth nose, sand shields that curve over the sprockets, folding plates that make the walls level, wire baskets on the rear boxes, falling shoulders, a back plate that leans out over the vanes of the V8, the cable along the right side.
models['us-m7-priest-m7b1'] = { family: 'us-m7-priest', real: true, paint: OLIVE, paints: { uk: { main: '#5a6040', frame: '#434638' } }, build(rig, u) {
  discGear(rig, { z: -.13, face: 'chevron', bolts: true, ribs: 5 })
  rig.add('body', null, k => {
    const { walls } = hullB1(k); priestInside(k, { shells: false }); cellRacks(k); priestPulpit(k, { at: PULPITB1, r: .51, low: 1.9, box: false }); fittingsB1(k, { army: u.army, number: u.army === 'us' ? '40152359' : '', walls })
    // a rolled cover and a net in the right basket, as in the photograph
    k.at(-1.085 * M, 1.99 * M, -1.98 * M, () => { A.bedroll(k, 1.62, .17); k.at(.1, .24, .14, () => A.bedroll(k, 1.2, .13, 'frame')) }, [0, PI / 2, 0])
  })
  return { tur: priestGun(rig, { yoke: true }) }
} }

// ---------------------------------------------------------------- the Priest without its gun, for carrying men
/** The gear of a middle Priest: the roller on an arm behind each bogie, open wheels with five spokes, a plain disc behind, steel track. */
export const middleGear = (rig, { z = -.13, face = 'chevron' } = {}) => {
  const c = [2.71, .285, -2.15].map(q => q + z), y = .59, lx = (k, p, n = 18, hi = []) => k.lathe(p, { axis: 'x', n, hi })
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link: A.blockLink({ face }), sag: .014,
    road: [{ at: c.flatMap(q => [q + .725, q - .725]), y, r: .432, look: openWheel }], sprocket: { at: [4.27 + z, 1.34], r: .5, look: k => plainSprocket(k, .26, { bolts: true }) },
    idler: { at: [-4.13 + z, 1.3], r: .47, look: k => { lx(k, [[.42, -.18], [.47, -.18], [.47, -.06], [.4, -.05], [.4, .05], [.47, .06], [.47, .17], [.45, .18], [.41, .18], [.37, .12], [.17, .04], [.16, .13], [.12, .18], [0, .19]], 20, [6, 11]); lx(k, [[0, -.17], [.43, -.17]], 12) } },
    rollers: { at: c.map(q => [q - .76, 1.56]), r: .18, look: k => lx(k, [[0, -.18], [.18, -.18], [.18, .18], [.13, .18], [.11, .12], [.06, .12], [.05, .2], [0, .2]], 12, [1]) },
    still: k => { for (const q of c) k.at(0, y, q, () => A.springBogie(k)); k.at(-.36, 1.3, -4.13 + z, () => { k.rod(.12, .3, { axis: 'x', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}
/** A point on the front plate in units, d metres before it. */
const before = (x, t, d = 0) => m([x, lerp(TOP, 1.45, t) + NF[1] * d, lerp(1.31, 1.78, t) + NF[2] * d])
/** The hole of the gun closed with two plates, one on the outside and one on the inside, the space between them for sand; the joint of the travel lock stays on the slope. Returns the id of the outer plate. */
export function sandPlates(k) {
  slab(k, [[.0, -.15], [.16, 1], [-.96, 1], [-.72, -.15]], .03, -.15)
  slab(k, [[.085, -.09], [.1, .985], [-.94, .985], [-.675, -.04]], .025, .03); const id = k.piece
  // the seam along the foot and the left edge, a strip that holds the plate at its right edge
  k.tube([before(-.93, .99, .02), before(-.4, 1.0, .02), before(.1, .99, .02), before(.09, .45, .02), before(.088, .1, .02)], .02, { n: 4, step: 1, m: 'metal' })
  A.on(k, m([-.3, 1.43, 1.83]), [0, .922, .386], () => { k.plate(A.oblong(.46, .2, .06), .04, { b: .01 }); k.one(() => { for (const x of [-.15, .15]) k.at(x, .1, 0, () => A.brick(k, .07, .16, .15)) }); k.rod(.03, .4, { axis: 'x', m: 'metal', n: 6 }) }, [0, 0, 1])
  return id
}
/** The lower edge of the driver's hatch on the front plate, the flap held up over it, with the glass block in its underside. */
const openHatch = k => {
  const H = [[.29, .12], [.69, .12], [.69, .58], [.29, .58]]
  k.one(() => { const a = H.map(([x, t]) => before(x, t, .008)); A.begin(k, 'ink'); k.quad(a[3], a[2], a[1], a[0], NF); A.begin(k); for (const [p, q] of [[H[0], H[3]], [H[1], H[2]], [H[3], H[2]]]) { const s = p[0] === q[0]; A.on(k, before((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, .012), NF, () => A.brick(k, s ? .045 : .74, .04, s ? .62 : .05), [0, 0, 1]) } })
  k.at(.49 * M, 2.185 * M, 1.33 * M, () => {
    k.at(0, 0, .3, () => { k.plate(A.oblong(.88, .62, .14), .06, { b: .02 }); k.at(0, -.03, -.01, () => k.plate(A.oblong(.76, .5, .1), .03, { m: 'frame', b: 0, low: true })); k.at(0, -.07, 0, () => A.brick(k, .46, .09, .16, { m: 'frame' })); k.at(0, -.12, .01, () => A.brick(k, .34, .02, .08, { m: 'glass' })); for (const x of [-.27, .27]) k.at(x, -.06, .1, () => A.brick(k, .08, .06, .2, { m: 'metal' })) })
    k.one(() => { for (const x of [-.3, .3]) k.at(x, .03, -.02, () => k.rod(.045, .2, { axis: 'x', n: 7 })) })
  }, [-.1, 0, 0])
  k.tube([[.4 * M, 2.2 * M, 1.62 * M], before(.4, .56, .02)], .018, { n: 5, step: 1, m: 'metal' })
}
/** A lamp high on the front plate behind its two bars; below it the small lamp for the blackout, or the siren. */
const highLamp = (k, x, siren) => {
  priestFront(k, x, .27, () => { A.brick(k, .13, .16, .3); k.at(0, .1, -.06, () => A.brick(k, .09, .1, .12)) }); k.at(x * M, 2.0 * M, 1.525 * M, () => { k.at(0, .1, 0, () => { k.lathe([[0, -.16], [.08, -.14], [.14, -.03], [.15, .04], [.15, .08], [.135, .09], [.125, .08]], { axis: 'z', n: 14, hi: [4] }); k.lathe([[.126, .075], [0, .09]], { axis: 'z', m: 'glass', n: 14 }) }) })
  const P = L => L.map(([a, y, z]) => m([x + a, y, z])), e = Math.sign(x) * .04; k.tube(P([[-.115, 1.79, 1.57], [-.115, 1.82, 1.67], [-.12, 2.0, 1.7], [-.12, 2.17, 1.66], [-.07, 2.24, 1.62], [.07, 2.24, 1.62], [.12, 2.17, 1.66], [.12, 2.0, 1.7], [.115, 1.82, 1.67], [.115, 1.79, 1.57]]), .026, { n: 5, step: 2 })
  k.tube(P([[e + .12, 1.93, 1.5], [e + .14, 1.94, 1.66], [e + .14, 1.8, 1.72], [e + .12, 1.72, 1.63]]), .02, { n: 4, step: 2 }); k.tube(P([[-.12, 2.05, 1.69], [-.12, 2.06, 1.41]]), .02, { n: 4, step: 1 })
  if (siren) { k.at(x * M, 1.83 * M, 1.66 * M, () => { k.lathe([[0, -.18], [.09, -.15], [.13, -.02], [.13, .05], [.1, .08], [0, .05]], { axis: 'z', n: 10, m: 'frame' }); k.at(.02, -.06, .04, () => k.rod(.028, .24, { axis: 'x', n: 5, m: 'metal' }), [0, 0, -.7]) }) } else k.at(x * M, 1.83 * M, 1.66 * M, () => { k.lathe([[0, -.13], [.06, -.1], [.09, 0], [.09, .06], [.07, .07]], { axis: 'z', n: 10 }); k.lathe([[.07, .05], [0, .05]], { axis: 'z', n: 10, m: 'glass' }) })
}
/** The high plates that the gunners bolted outside the walls of the open room. They stand up to a man's chest. Returns their ids: [left, right]. */
export const gunnersPlates = k => [1, -1].map(s => {
  const L = s > 0 ? [[1.0, 2.41], [1.0, 2.06], [.44, 2.05], [.44, 1.75], [-1.0, 1.72], [-1.0, 2.41]] : [[.4, 2.37], [.4, 2.08], [.55, 2.08], [.55, 1.71], [-1.0, 1.7], [-1.0, 2.37]]; let id
  k.at(s * (W + .02) * M, 0, 0, () => { A.prism(k, m(L), { w: .028 * M, b: .012 }); id = k.piece; k.one(() => { for (const [z, y] of s > 0 ? [[.95, 2.12], [.75, 2.1], [.5, 2.1], [.38, 1.82], [.38, 2.0], [-.1, 1.8], [-.55, 1.8], [-.94, 1.8], [-.94, 2.1], [-.94, 2.35]] : [[.5, 1.76], [0, 1.76], [-.5, 1.76], [-.94, 1.76], [-.94, 2.04], [-.94, 2.31], [.5, 2.02]]) A.on(k, [s * .024, y * M, z * M], [s, 0, 0], () => k.lathe([[.045, 0], [.04, .035], [0, .04]], { n: 6 })) })
    // stays from the plate down to the wall of the room, on the inside
    k.one(() => { for (const z of [.2, -.4, -.92]) k.at(-s * .06, 2.02 * M, z * M, () => A.brick(k, .06, .58 * M, .1)) }) }); return id
})
const BRUSH = { D: '00-04-14-23-21-10-00', 1: '10-14 14-03', 4: '14-02-22 13-10', 3: '03-04-24-23-12-21-20-00-01' }
/** Figures painted by hand, h high, on a surface with +Z up (only D, 1, 3, 4). */
const brushed = (k, text, h) => k.one(() => {
  const u = h / 4, w = h * .09, n = text.length; A.begin(k, 'accent'); [...text].forEach((c, i) => { const x0 = (n * 1.45 - 1.9 - i * 2.9 + 1.45) * u; for (const l of BRUSH[c].split(' ')) { const P = l.split('-').map(q => [x0 - q[0] * u, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w, (b[1] - a[1]) / d * w]; k.quad([a[0] - e[0] - e[1], 0, a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], 0, b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], 0, b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], 0, a[1] - e[1] - e[0]], [0, 1, 0]) } } })
})
/** How high the early round stand is, in metres. */
const KANGAROO = 2.43
/** The .50 on its carriage that runs round the ring of the pulpit; the node turns about the middle of the ring. */
const ringGun = (rig, u, tip = .13) => {
  const tur = rig.node(null, m([PULPIT[0], KANGAROO + .035, PULPIT[1]])), r = .44 * M; rig.main = rig.add('main', tur, k => {
    k.at(0, 0, r, () => { k.plate(A.oblong(.42, .26, .06), .05, { b: .01, m: 'metal' }); k.one(() => { for (const x of [-.15, .15]) k.at(x, .05, 0, () => k.lathe([[.05, 0], [.05, .05], [0, .05]], { n: 8, m: 'metal' })) }); for (const x of [.1, -.1]) k.at(x, .2, .0, () => A.brick(k, .04, .36, .18)); k.at(0, .1, 0, () => k.lathe([[.1, 0], [.07, .1], [0, .1]], { n: 9 })); k.at(0, 0, 0, () => A.browning(k, { h: .36, tip }), [0, 0, 0]) })
    return { mouth: [[0, .42 - Math.sin(tip) * 1.72, r + Math.cos(tip) * 1.72]] }
  }); rig.tick.push(q => { tur.rotation.y = q.aim ?? 0 }); return tur
}
/** What the crew hung on its front: two rails with a length of spare track behind each, three spare road wheels, a net, a ground sheet, the towing cable in loops. */
const frontStores = k => {
  const link = A.blockLink({ face: 'chevron' }), bar = (x0, x1, y, z) => k.at((x0 + x1) / 2 * M, y * M, z * M, () => { A.brick(k, (x1 - x0) * M, .1, .03); k.at(0, -.04, -.05, () => A.brick(k, (x1 - x0) * M, .025, .1)) })
  bar(-1.0, 1.36, 1.285, 2.5); bar(-.8, .8, .93, 2.9); k.one(() => { for (const x of [-.72, .72]) k.at(x * M, 1.1 * M, 2.72 * M, () => A.brick(k, .07, .06, .75), [.72, 0, 0]) })
  A.on(k, m([.2, 1.28, 2.31]), [0, .9, .42], () => A.spareTrack(k, 9, link, .7, .259, { bar: false }), [0, 0, 1]); A.on(k, m([.0, 1.09, 2.755]), [0, .5, .86], () => A.spareTrack(k, 9, link, .7, .259, { bar: false }), [0, 0, 1])
  A.on(k, m([.98, 1.36, 1.98]), [0, .922, .386], () => { k.box(.58 * M, .17, .42 * M, { foot: true, b: .01 }); k.at(0, .17, 0, () => k.plate(rect(.53 * M, .37 * M), .01, { m: 'ink', b: 0 })) }, [0, 0, 1])
  for (const x of [.9, 1.13, 1.36]) k.at(x * M, 1.71 * M, 2.03 * M, () => openWheel(k, .432), [.6 * x, 0, 0])
  // the net: an uneven roll; the sheet over its left end
  k.at(-.8 * M, 1.53 * M, 1.95 * M, () => { const n = 12; skin(k, Array.from({ length: n + 1 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const a = j / 9 * PI * 2, e = i === 0 || i === n ? .55 : 1, r = e * (.23 + .045 * Math.sin(i * 2.3 + j * 1.7) + .03 * Math.sin(i * 5.1 - j * 2.9)); return [i / n * .78 * M, Math.cos(a) * r * .8, Math.sin(a) * r * 1.1] })), { m: 'panel' }); k.one(() => { for (const q of [.2, .5, .8]) k.at(q * .78 * M, 0, 0, () => k.lathe([[.2, -.015], [.235, -.015], [.235, .015], [.2, .015]], { axis: 'x', n: 9, m: 'trim' })) }) }, [.1, .05, .03])
  k.at(-.02 * M, 1.53 * M, 2.06 * M, () => A.bedroll(k, .95, .12), [0, -.12, -.06])
  A.on(k, m([.45, 1.47, 2.28]), [0, .86, .5], () => { const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * PI * 4.2, r = .62 + .05 * Math.sin(i * .9); P.push([Math.sin(a) * r * 1.15, .04 + i * .006, Math.cos(a) * r * .72]) } A.cable(k, P, { r: .034, step: 1, m: 'metal' }) }, [0, 0, 1])
}
/** The emptied room: flat shelves over the tracks, the wireless, the seat and dials of the driver, what men bring along. */
const menRoom = k => {
  k.mirror(s => { k.at(1.03 * M, 1.2 * M, -.35 * M, () => k.plate(rect(.5 * M, 1.4 * M), .03, { b: 0 })); k.at(.8 * M, 1.02 * M, -.3 * M, () => A.brick(k, .04, .36 * M, 1.5 * M)); k.one(() => { for (const z of [-.95, -.5, .1]) k.at(1.275 * M, 1.55 * M, z * M, () => A.brick(k, .04, .66 * M, .1)) }) })
  // driver: dials on the left, seat, levers
  k.at(.98 * M, 1.66 * M, 1.05 * M, () => { A.brick(k, .6 * M, .44, .1, { m: 'frame' }); for (const x of [-.3, -.05, .2]) k.at(x, .05, -.05, () => k.lathe([[0, -.03], [.08, -.03], [.08, 0]], { axis: 'z', n: 8, m: 'metal' })) })
  k.at(.49 * M, .98 * M, .62 * M, () => { k.box(.5, .12, .46, { m: 'trim', foot: true, b: .03 }); k.at(0, .1, -.25, () => A.brick(k, .48, .5, .1, { m: 'trim', foot: true })); k.at(0, -.3, 0, () => k.rod(.06, .6, { axis: 'y', n: 7, m: 'metal' })) }); for (const x of [.4, .58]) k.tube([[x * M, .7 * M, 1.02 * M], [x * M, 1.22 * M, .92 * M]], .025, { n: 5, step: 1, m: 'metal' })
  // the wireless on the left shelf, cans, packs
  k.at(1.05 * M, 1.22 * M, -.02 * M, () => { k.box(.34, .36, .78, { foot: true, m: 'frame', b: .02 }); for (const z of [-.24, 0, .24]) k.at(-.18, .2, z, () => k.lathe([[0, -.03], [.06, -.03], [.06, 0]], { axis: 'x', n: 8, m: 'metal' })) })
  k.at(1.03 * M, 1.22 * M, -.68 * M, () => A.jerrycan(k)); k.at(1.03 * M, 1.22 * M, -.85 * M, () => A.jerrycan(k)); k.at(-1.02 * M, 1.22 * M, -.3 * M, () => { k.box(.46, .32, .3, { foot: true, m: 'trim', b: .05 }); k.at(.02, 0, .4, () => k.box(.5, .2, .34, { foot: true, m: 'panel', b: .02 })) }); k.at(-.9 * M, 1.22 * M, -.84 * M, () => A.bedroll(k, .6, .12, 'trim'))
}
// Priest Kangaroo, once gun D1 of the 13th Canadian Field Regiment, with men of the 4th Canadian Infantry Brigade south of Caen, 7 August 1944: a Priest without its howitzer, the hole closed by two plates with sand between them, high plates bolted along both sides, the machine gun still on its round stand, spare track, road wheels and nets in front. Its back after another carrier of that evening.
models['ca-m7-priest-kangaroo'] = { family: 'us-m7-priest', real: true, paint: OLIVE, build(rig) {
  middleGear(rig)
  rig.add('body', null, k => {
    const on = priestHull(k, { peak: true }); sandPlates(k); openHatch(k); highLamp(k, -1.07, true); highLamp(k, 1.07, false); priestPulpit(k, { gun: false, h: KANGAROO, low: 2.09 }); menRoom(k); priestDeck(k, { star: 0, number: '', on, bare: true })
    const high = gunnersPlates(k); frontStores(k)
    for (const s of [1, -1]) A.on(k, m([s * (W + .035), s > 0 ? 2.02 : 1.95, .17]), [s, 0, 0], () => k.at(0, .004, 0, () => mark(k, 'us', .4)))
    // gun number on the stand and on the left box, the number of the regiment under the lamp and behind
    for (const [c, a] of [['D', -.44], ['1', -.25]]) k.at(PULPIT[0] * M, 2.27 * M, PULPIT[1] * M, () => A.on(k, [0, 0, .546 * M], [0, 0, 1], () => brushed(k, c, .31)), [0, a, 0]); priestFront(k, -1.14, .69, () => k.at(0, .006, 0, () => brushed(k, '43', .21)))
    A.on(k, m([1.1, 1.8, -2.31]), [0, .17, -1], () => k.at(0, .012, 0, () => brushed(k, 'D1', .22))); A.on(k, m([1.19, 1.3, -2.462]), [0, 0, -1], () => k.at(0, .008, 0, () => brushed(k, '43', .17)))
    k.at(1.12 * M, 2.2 * M, 1.12 * M, () => A.aerial(k, 3))
    // the deck: a folded sheet and one shovel
    k.at(.3 * M, DECK * M + .06, -1.62 * M, () => { k.box(.9, .1, .5, { m: 'trim', foot: true, b: .04 }); k.at(.08, .1, .03, () => k.box(.7, .07, .4, { m: 'trim', foot: true, b: .03 })) }, [0, .12, 0]); k.at(-.3 * M, DECK * M + .1, -1.9 * M, () => A.tool(k, 'shovel', .95), [0, PI / 2, 0])
  })
  return { tur: ringGun(rig) }
} }
