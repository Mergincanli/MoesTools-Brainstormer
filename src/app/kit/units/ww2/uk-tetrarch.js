// The Light Tank Mk VII Tetrarch, from photographs of the war and the tanks in Bovington and Kubinka. z = 0 is the middle between the four wheels; 1.7 units are a metre.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { bent, rivets } from './rolling.js'
import { GREEN, serial, solid, squadron } from './uk-cromwell.js'

export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 18, ...o })

// ---------------------------------------------------------------- the running gear
const R = .64, HALF = 1.69, WIDE = .46, AXLE = [2.37, .79, -.79, -2.37], AY = .71
/** The light link: a narrow plate with a sharp bar across it and two dark slots. */
export function tetrarchLink(k, w, p) {
  const a = p / 2, P = [[-a, -.03], [a, -.03], [a, .02], [.02, .03], [-.005, .078], [-.045, .078], [-a, .025]]
  skin(k, [P.map(([z, y]) => [-w / 2, y, z]), P.map(([z, y]) => [w / 2, y, z])], { m: 'frame', paint: (i, j) => (j === 3 || j === 4 ? 'metal' : 'frame') })
  A.begin(k, 'ink'); for (const x of [-.24, .24]) k.quad(...[[-.05, .072], [.05, .072], [.05, .025], [-.05, .025]].map(([u, v]) => [x * w + u, .032, v]), [0, 1, 0])
}
/** One of the big wheels in a thin rubber tyre: a deep dome with a ring of bolts round its hub. drive: the wheel at the back, flat, with two rings of bolts; its teeth hide behind it. */
export const bigWheel = (drive = false) => (k, r) => {
  const q = r - (drive ? .06 : .08), bolts = (n, R, x) => k.one(() => ring(n, t => k.at(x, Math.cos(t) * R, Math.sin(t) * R, () => lx(k, [[.036, 0], [.036, drive ? .03 : .05], [0, drive ? .04 : .062]], { n: 5 })), .2))
  lx(k, [[q, .17], [r - .02, .17], [r, .14], [r, -.17], [r - .02, -.2], [q, -.2]], { n: 24, m: 'rubber' })
  if (drive) { lx(k, [[q, .15], [q - .02, .175], [q - .05, .175], [q - .07, .13], [.12, .15], [.1, .17], [0, .175]], { n: 22, hi: [1] }); bolts(8, .42, .135); bolts(5, .22, .145); k.one(() => ring(20, t => k.at(-.1, Math.cos(t) * (r - .04), Math.sin(t) * (r - .04), () => k.loft([{ y: -.02, p: rect(.07, .12) }, { y: .09, p: rect(.05, .05) }], { low: false }), [t, 0, 0]))) }
  else { lx(k, [[q, .15], [q - .02, .175], [q - .05, .175], [q - .07, .125], [q - .12, .15], [.33, .195], [.17, .2], [.17, .23], [.14, .25], [.08, .25], [.07, .29], [0, .3]], { n: 22, hi: [1, 4, 7] }); bolts(8, .28, .19) }
  lx(k, [[0, -.12], [.2, -.12], [q - .06, -.15], [q, -.2]], { n: 18 }); lx(k, [[0, -.26], [.13, -.26], [.13, -.1]], { n: 8, m: 'frame' })
}
/** Four big wheels a side that carry the tank and the upper run of the track; the last one drives. For the Tetrarch and its howitzer version. */
export const tetrarchGear = (rig, { node } = {}) => A.gear(rig, { half: HALF, w: WIDE, pitch: .172, in: .05, link: tetrarchLink, node, road: [{ at: [AXLE[1], AXLE[2]], y: AY, r: R, look: bigWheel() }], sprocket: { at: [AXLE[3], AY], r: R, look: bigWheel(true) }, idler: { at: [AXLE[0], AY], r: R, look: bigWheel() }, rest: [AXLE[1], AXLE[2]], sag: .022,
  still: k => { for (const z of AXLE) { k.at(-.42, 0, 0, () => A.prism(k, [[z - .16, .62], [z + .16, .62], [z + .2, .9], [z + .06, 1.4], [z - .22, 1.4], [z - .2, .9]], { w: .22, b: .03, m: 'frame' })) } } })

// ---------------------------------------------------------------- the hull
const FY = 2.12, IN = 1.07, OUT = 1.97, TOP = 2.6, BOW = [[3.42, 1.6], [3.2, 1.76], [2.75, 1.96], [2.2, 2.09], [1.6, FY], [-2.3, FY], [-2.75, 2.06], [-3.06, 1.88], [-3.28, 1.6]]
const slope = z => lerp(1.66, 2.1, (3.4 - z) / 1.9), sag = z => (z < -1.1 ? TOP - (-1.1 - z) * .2 : TOP)
/** The riveted hull without its fittings: the boat with its flat nose, the superstructure, the long curved mudguards. Returns the ids of the nose, front and rear plates, for numbers. */
export function tetrarchHull(k) {
  const id = {}
  A.prism(k, [[3.4, 1.66], [3.27, .74], [2.75, .55], [-2.5, .55], [-2.86, .8], [-2.96, 1.75], [-2.8, 2.1], [1.5, 2.1]], { w: 1.36 * 2, b: .04 }); id.nose = k.piece; A.prism(k, [[-2.6, .62], [-3.04, .92], [-3.36, 1.6], [-3.3, 1.9], [-2.6, 1.9]], { w: IN * 2 - .04, b: .03 }); id.rear = k.piece
  A.prism(k, [[1.62, 2.0], [1.5, TOP], [-1.1, TOP], [-3.52, sag(-3.52)], [-3.42, 1.58], [-3.0, 1.5]], { w: IN * 2, b: .035 }); id.front = k.piece
  k.mirror(() => {
    k.at(1.33, 0, 0, () => A.prism(k, [...BOW.slice(0, 5), [1.2, FY], [1.2, 1.95], [3.4, 1.5]].map(([z, y]) => [z, y - .015]), { w: .05, b: 0 }))
    bent(k, BOW.slice(0, 5), 1.31, OUT, .045, { soft: true }); bent(k, BOW.slice(4), IN - .02, OUT, .045, { soft: true }); k.one(() => { bent(k, BOW.map(([z, y]) => [z, y + .004]), OUT - .03, OUT + .01, .12, { soft: true }) }); k.one(() => { for (const x of [1.52, 1.76]) bent(k, BOW.slice(0, 5).map(([z, y]) => [z * .985 + .02, y + .025]), x - .03, x + .03, .03, { soft: true }) })
    // the three struts under the mudguard
    for (const z of [1.45, -.1, -1.7]) k.at(1.66, FY - .1, z, () => A.brick(k, .58, .12, .05))
  })
  return id
}
/** The front: the driver's hood in the middle with its door, bars and rivets across the slope, the two towing eyes. */
export function tetrarchFront(k) {
  solid(k, [[-.72, 1.95, 1.4], [.72, 1.95, 1.4], [.56, 1.86, 2.24], [-.56, 1.86, 2.24]], [[-.7, TOP - .01, 1.4], [.7, TOP - .01, 1.4], [.54, TOP - .02, 2.12], [-.54, TOP - .02, 2.12]])
  A.on(k, [0, 2.25, 2.18], [0, .16, 1], () => {
    // one wide door that hangs on two hinges on the right; in it the driver's window, a slot below a small raised flap
    k.at(0, 0, .01, () => { k.plate(rect(.98, .54), .045, { b: .02 }); for (const z of [.19, -.17]) k.at(.4, .06, z, () => { A.brick(k, .26, .05, .07); k.at(.12, 0, 0, () => k.lathe([[0, -.06], [.05, -.06], [.05, .06], [0, .06]], { n: 8 })) }) })
    k.at(-.12, .045, -.02, () => { k.plate(rect(.36, .3), .03, { b: .01 }); k.at(0, .03, -.05, () => A.brick(k, .24, .02, .11, { m: 'ink', foot: true })); k.at(0, .1, .07, () => A.brick(k, .3, .04, .2), [1.1, 0, 0]); for (const x of [.17, -.17]) k.at(x, .06, -.03, () => A.brick(k, .03, .08, .22)) })
  })
  const n = [0, 1, .23]; k.one(() => { for (const z of [2.42, 2.76, 3.1]) A.on(k, [0, slope(z) + .02, z], n, () => k.plate(rect(2.36, .1), .035, { b: .012 })) })
  rivets(k, [-1.28, 1.56, 3.4], [1.28, 1.56, 3.4], 15, [0, -.14, 1], .03); k.mirror(() => { rivets(k, [1.28, 1.4, 3.375], [1.28, .84, 3.3], 4, [0, -.14, 1], .03); rivets(k, [.8, 2.2, 1.59], [1.0, 2.2, 1.59], 2, [0, .2, 1], .03); rivets(k, [.62, 2.52, 1.53], [1.0, 2.52, 1.53], 3, [0, .2, 1], .03) })
  k.mirror(() => { A.on(k, [.84, 1.3, 3.36], [0, -.14, 1], () => { k.lathe([[.15, 0], [.15, .035], [.07, .05], [0, .05]], { n: 12, hi: [1] }); k.at(0, .02, 0, () => k.tube([[0, 0, .1], [0, .14, .1], [0, .17, 0], [0, .14, -.1], [0, 0, -.1]], .035, { n: 6, step: 2, m: 'metal' })) }) })
}
/** The towing cable that crews hung over the nose, from the hood to the right towing eye. */
export const noseCable = k => A.cable(k, [[-1.0, 2.06, 1.95], [-1.12, 1.98, 2.5], [-1.04, 1.79, 3.1], [-.9, 1.66, 3.44], [-.62, 1.46, 3.47], [-.42, 1.26, 3.44], [-.52, 1.12, 3.42], [-.8, 1.14, 3.46]], { r: .035, m: 'metal', eyes: false })
/** The stowage boxes on the mudguards with the bottles and the horn in front of them, the headlamps, the lifting plates. */
export function tetrarchBoxes(k, { canvas = true, number } = {}) {
  k.mirror(s => {
    solid(k, [[IN - .02, FY, -.62], [1.78, FY, -.62], [1.78, FY, .74], [IN - .02, FY, .98]], [[IN - .02, TOP + .01, -.62], [1.76, TOP - .15, -.62], [1.76, TOP - .15, .72], [IN - .02, TOP + .01, .94]]); const box = k.piece; if (number) A.on(k, [1.775, 2.27, .06], [1, .05, 0], () => serial(k, number, .15, { on: box })); solid(k, [[IN, TOP + .0, -.65], [1.8, TOP - .165, -.65], [1.8, TOP - .165, .75], [IN, TOP + .0, .98]], [[IN, TOP + .035, -.65], [1.8, TOP - .125, -.65], [1.8, TOP - .125, .75], [IN, TOP + .035, .98]]); for (const z of [.42, -.3]) A.on(k, [1.77, 2.4, z], [1, .05, 0], () => k.plate(rect(.1, .18), .035, { b: .012 }))
    k.at(1.3, FY + .2, 1.34, () => { k.lathe([[0, -.32], [.07, -.3], [.1, -.24], [.1, .2], [.06, .28], [.04, .34], [0, .34]], { axis: 'z', n: 10, m: s > 0 ? 'frame' : 'main', hi: [3] }); for (const z of [-.14, .12]) k.at(0, -.1, z, () => A.brick(k, .22, .2, .05)) })
    k.at(s > 0 ? 1.62 : 1.36, FY - .04, 1.86, () => A.lamp(k, s > 0 ? .15 : .175, { foot: s > 0 ? .18 : .22, cover: s > 0 }))
    // the plate between the hull front and the nose, and the open strut across the mudguard
    k.at(IN - .03, 0, 0, () => A.prism(k, [[1.5, 2.05], [2.3, 1.96], [1.56, 2.36], [1.5, 2.36]], { w: .05, b: 0 })); k.one(() => { k.tube([[IN - .01, 2.44, 1.52], [OUT - .1, FY + .03, 1.7]], .032, { n: 5 }); k.tube([[IN - .01, FY + .02, 1.52], [OUT - .1, FY + .03, 1.7]], .032, { n: 5 }) })
  })
  // a shovel on the right mudguard, on the left the rolled canvas
  k.at(-1.5, FY, -1.5, () => A.tool(k, 'shovel', .8))
  if (canvas) k.at(1.46, FY + .03, -1.42, () => { k.lathe([[0, -.78], [.14, -.8], [.21, -.72], [.24, -.4], [.225, -.2], [.25, .02], [.23, .3], [.245, .5], [.2, .74], [.12, .8], [0, .78]].map(([r, z]) => [r, z]), { axis: 'z', n: 12, m: 'trim' }); for (const z of [-.45, .1, .55]) k.at(0, 0, z, () => k.lathe([[.25, -.03], [.265, -.02], [.265, .02], [.25, .03]], { axis: 'z', n: 12, m: 'frame' })) }, [0, 0, 0], [1.2, 1, 1])
}
/** The engine deck that falls to the back with its covers and louvres, the louvred end plate with the two silencers upright at its corners. */
export function tetrarchDeck(k) {
  const T = Math.atan(.2), at = (x, z, fn) => k.at(x, sag(z) + .005, z, fn, [-T, 0, 0])
  for (const [z, l] of [[-1.62, .84], [-2.6, .92]]) k.mirror(() => at(.5, z, () => { k.plate(rect(.92, l), .045, { b: .02 }); k.at(-.05, .045, 0, () => A.handle(k)); k.one(() => { for (const q of [-.3, .3]) k.at(.36, .045, q, () => A.brick(k, .14, .06, .12)) }) })); at(0, -3.25, () => k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .24, 0, 0, () => k.lathe([[.03, 0], [0, .025]], { n: 5 })) }))
  k.mirror(() => {
    // the long louvres on the sides, under the edge of the deck
    k.at(IN + .04, 0, 0, () => A.prism(k, [[-.72, 2.2], [-.72, 2.56], [-2.7, 2.17], [-2.7, 2.13], [-1.0, 2.16]], { w: .12, b: .02 })); k.one(() => { for (const [y, z] of [[2.42, -1.42], [2.34, -1.78], [2.26, -2.1]]) k.at(IN + .105, y, (z - .78) / 2, () => A.brick(k, .02, .025, z + .78, { m: 'ink' })) })
    // a silencer: it stands at the corner, its pipe comes from under the mudguard
    k.at(1.25, 1.66, -3.36, () => { k.lathe([[0, -.52], [.09, -.52], [.15, -.45], [.15, .42], [.1, .5], [.08, .56], [.05, .56]], { n: 12, m: 'frame', hi: [2, 3] }); k.lathe([[.06, .555], [0, .52]], { n: 8, m: 'ink' }); for (const y of [-.24, .24]) k.at(-.1, y, .02, () => A.brick(k, .22, .07, .3)) }, [-.24, 0, 0]); k.tube([[1.25, 1.18, -3.25], [1.27, 1.03, -3.14], [1.34, 1.08, -2.98], [1.42, 1.5, -2.86], [1.44, 1.8, -2.6], [1.44, 1.86, -2.2], [1.44, 1.86, -1.3]], .07, { n: 7, m: 'frame', step: 2 })
    k.tube([[1.5, 1.98, -2.86], [1.12, 2.28, -2.9]], .035, { n: 5 }); A.on(k, [.78, 1.42, -3.29], [0, -.4, -1], () => { k.lathe([[.12, 0], [.12, .03], [0, .04]], { n: 10 }); k.at(0, .02, 0, () => k.tube([[-.09, 0, 0], [-.09, .13, 0], [0, .17, 0], [.09, .13, 0], [.09, 0, 0]], .034, { n: 6, m: 'metal', step: 2 })) })
  })
  A.on(k, [0, 1.85, -3.475], [0, -.185, -1], () => A.louvre(k, 1.96, .46, { n: 5, cross: 0, rim: .06 }))
}
/** The drum with extra fuel that the airborne tanks carried across the back, in its cradle. */
export const fuelDrum = (k, z = -2.62) => { const y = sag(z) + .4; k.at(-.72, y, z, () => k.lathe([[0, .02], [.28, .02], [.31, 0], [.31, .06], [.295, .07], [.295, .46], [.315, .48], [.295, .5], [.295, .92], [.315, .94], [.295, .96], [.295, 1.37], [.31, 1.38], [.31, 1.44], [.28, 1.42], [0, 1.42]], { axis: 'x', n: 18, hi: [2, 6, 10, 13] })); for (const x of [-.36, .36]) { k.at(x, y - .3, z, () => A.brick(k, .08, .2, .62, { m: 'frame' })); k.at(x - .025, y, z, () => k.lathe([[.3, 0], [.325, 0], [.325, .05], [.3, .05]], { axis: 'x', n: 16, m: 'frame' })) } }

// ---------------------------------------------------------------- the turret. y = 0 is its foot; the gun turns at y = .46, z = 1.02
const LOW = [[0, 1.18], [.86, 1.18], [1.18, .78], [1.2, -.08], [1.16, -.72], [.72, -1.3], [0, -1.3]], HIGH = [[0, .98], [.68, .98], [.84, .7], [.84, -.08], [.82, -.42], [.52, -.78], [0, -.78]], RT = .46, roofY = z => (z > -.08 ? 1.0 - (z + .08) * .06 : 1.0 + (z + .08) * .34)
/** The x of the leaning side wall at a height and a z. */
const wall = (y, z = 0) => lerp(1.2, .84, y / 1.0) - (z < -.08 ? (-.08 - z) * .06 : 0)
/** The small riveted turret with leaning walls and a roof like a tent. */
export function tetrarchTurret(k, { army, aerials = [[-.5, -.62, 1.9], [.52, -.66, 1.4]] } = {}) {
  k.lathe([[1.2, -.06], [1.2, .03]], { n: 26, m: 'frame' }); A.shell(k, [A.slice(LOW, 0), A.slice(LOW.map(([x, z]) => [x * .995, z]), .06), A.slice(HIGH, (x, z) => roofY(z))], { b: .04, floor: false }); const id = k.piece
  rivets(k, [-.78, .09, 1.18], [.78, .09, 1.18], 11, [0, .2, 1], .03); k.mirror(s => {
    rivets(k, [wall(.12, .6), .12, .62], [wall(.12, -.6), .12, -.62], 8, [1, .36, 0], .03); rivets(k, [wall(.2, .7) - .01, .2, .7], [wall(.84, .6) - .01, .84, .64], 5, [1, .36, 0], .03)
    A.on(k, [wall(.68, .3), .68, .32], [1, .36, 0], () => { k.plate(rect(.3, .17), .05, { b: .02 }); k.at(0, .05, 0, () => A.brick(k, .2, .02, .055, { m: 'ink', foot: true })); k.at(0, .05, .065, () => A.brick(k, .26, .05, .04)) })
  })
  // the smoke thrower: one wide tube on the left side, well back; it points up and forward
  k.at(1.06, .74, -.52, () => { k.lathe([[0, -.46], [.045, -.46], [.045, -.2], [.12, -.14], [.125, .3], [.135, .31], [.135, .37], [.105, .37]], { axis: 'z', n: 12, m: 'main', hi: [5] }); k.lathe([[.108, .365], [0, .28]], { axis: 'z', n: 10, m: 'ink' }); k.at(-.12, -.04, -.04, () => A.brick(k, .2, .13, .18)); k.at(0, -.1, -.34, () => A.brick(k, .05, .18, .05, { m: 'frame' })) }, [-.72, .3, 0])
  // the roof: the big hatch, two periscopes, the lamp on its arm
  k.at(0, roofY(-.42) + .01, -.44, () => { k.plate(rect(1.0, .6, .06), .05, { b: .02 }); k.mirror(() => k.at(.27, .05, 0, () => A.handle(k))) }, [-.33, 0, 0]); k.at(0, roofY(.3), .32, () => { k.plate(rect(1.06, .6, .06), .05, { b: .02 }); for (const x of [.3, -.3]) k.at(x, .05, 0, () => A.brick(k, .09, .06, .44)) }, [.06, 0, 0]); k.mirror(s => k.at(.5, roofY(.76), .74, () => A.periscope(k, { s: .82 })))
  k.at(-1.02, .62, .86, () => { A.brick(k, .32, .06, .22); k.at(-.02, .02, .05, () => A.lamp(k, .16, { foot: .06, cover: false })) }); for (const [x, z, h] of aerials) k.at(x, .62, z - .24, () => { A.brick(k, .14, .12, .26); k.at(0, .05, -.04, () => A.aerial(k, h)) })
  if (army) A.on(k, [0, .4, -1.04], [0, .55, -1], () => A.wrapMark(k, army, .24)); return id
}
/** The rounded shield with raised ends, the machine gun in its block, and the thin 2-pounder. adaptor: the Littlejohn, a narrower tube half a metre long, screwed on the muzzle. */
export function gun2pdr(k, { adaptor = true } = {}) {
  const P = [[-.12, -.3], [.12, -.31], [.3, -.22], [.41, -.04], [.41, .14], [.32, .3], [.14, .39], [-.12, .39]]; A.prism(k, P, { w: 1.34, b: .03 }); k.mirror(() => k.at(.7, 0, 0, () => A.prism(k, P.map(([z, y]) => [z * 1.12, (y - .04) * 1.1 + .04]), { w: .11, b: .03 })))
  k.at(-.36, 0, .42, () => { A.brick(k, .28, .26, .16); k.at(0, 0, .08, () => { k.lathe([[.05, 0], [.05, .1], [.032, .1], [.032, .26], [0, .26]], { axis: 'z', n: 8, m: 'frame' }) }) }); k.at(.4, .08, .41, () => k.lathe([[.06, 0], [.06, .03], [.03, .03]], { axis: 'z', n: 10 })); k.at(.4, .08, .435, () => k.lathe([[.03, 0], [0, 0]], { axis: 'z', n: 8, m: 'ink' })); k.one(() => { for (const x of [-.54, -.12, .12, .54]) for (const y of [.24, -.18]) k.at(x, y, .345, () => k.lathe([[.03, 0], [0, .025]], { axis: 'z', n: 5 })) })
  k.lathe([[.24, .36], [.22, .47], [.15, .48], [.13, .5], [.12, .66], [.1, .68]], { axis: 'z', n: 6, hi: [1] }); let tip = 2.42
  k.moving('recoil', [0, 0, .9], () => { if (adaptor) { tip = 3.12; k.lathe([[.095, .5], [.085, 1.3], [.07, 2.24], [.092, 2.25], [.092, 2.42], [.062, 2.45], [.05, tip - .1], [.06, tip - .09], [.06, tip], [.034, tip]], { axis: 'z', n: 12, hi: [3, 7] }) } else k.lathe([[.095, .5], [.085, 1.3], [.07, tip - .16], [.09, tip - .15], [.09, tip], [.04, tip]], { axis: 'z', n: 12, hi: [3] }); k.lathe([[.045, tip - .002], [0, tip - .04]], { axis: 'z', n: 8, m: 'ink' }) })
  return { mouth: [[0, 0, tip]] }
}

// Tetrarch, the light tank of the 6th Airborne Division, 1944: four big domed wheels a side with nothing above them, a flat nose, long curved mudguards, a small turret with leaning walls and one smoke tube on its left, a pencil-thin gun made longer by the Littlejohn adaptor, and a fuel drum across the back.
models['uk-tetrarch'] = { family: 'uk-tetrarch', real: true, paint: { ...GREEN, frame: '#46433a' }, build(rig, u) {
  tetrarchGear(rig)
  rig.add('body', null, k => {
    const id = tetrarchHull(k); tetrarchFront(k); noseCable(k); tetrarchBoxes(k, { number: 'T9277' }); tetrarchDeck(k); fuelDrum(k)
    A.on(k, [.1, 1.24, -3.2], [0, -.46, -1], () => serial(k, 'T9277', .17, { on: id.rear }))
    const N = (x, y, fn) => A.on(k, [x, y, 3.3 + (y - .95) * .14 + .005], [0, -.14, 1], fn); N(-.12, 1.0, () => serial(k, '85', .19, { on: id.nose, back: true })); N(-1.08, 1.02, () => { squadron(k, 'circle', .2, { on: id.nose, w: .035 }); serial(k, '7', .2, { on: id.nose }) })
  })
  const tur = rig.node(null, [0, TOP + .04, .2]); rig.add('turret', tur, k => { tetrarchTurret(k, { army: u.army }) }); rig.main = rig.add('main', rig.node(tur, [0, RT, 1.02]), k => gun2pdr(k))
  return { tur }
} }
