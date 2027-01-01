// The heavy armoured car of AEC on the parts of the Matador gun tractor. Real metres inside real(); +X is its left side, +Z its front, y = 0 the road. Mk II and Mk III share this hull and this turret.
import { lerp } from '../../forms.js'
import * as A from './armour.js'
import { bridgeClass, serial } from './uk-cromwell.js'
import { bar, begin, bore, face, pierced, round } from './uk-gun-17pdr.js'
import { M, axle, beam, bent, box, brick, kit, leafSpring, painted, panel, pipe, put, real, rivets, roll, seam, tire } from './rolling.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, OLIVE = { main: '#6b6d47', frame: '#454637', trim: '#a48f60', panel: '#a8382c', metal: '#8b8677', rubber: '#3b3a37', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
/** The main measures: axles, wheel radius, half width over the fenders, height of the hull roof, middle of the turret ring. */
export const AEC = { axles: [1.967, -1.626], r: .597, half: 1.345, roof: 1.875, ring: [0, 1.875, .05] }
const HALF = AEC.half, side = z => (z >= -.1 ? .92 - .243 * (z + .1) : z >= -.62 ? lerp(.63, .92, (z + .62) / .52) : .63 + .02 * (z + .62)), both = (P, s) => P.map(([x, y, z]) => [x * s, y, z])
const onPlate = (x, t) => [x, lerp(.94, 1.325, t), lerp(2.66, 2.3, t)], PN = [0, .683, .73], onNose = (x, t) => [x, lerp(1.335, 1.76, t), lerp(2.28, 1.51, t)], NN = [0, .876, .483]
/** The number of an AEC: F and five figures, h high. */
export function numberF(k, text, h = .1, { on } = {}) {
  serial(k, text, h, { on }); const u = h / 4, w = h * .085, x = text.length * 1.55 * u - .55 * u
  painted(k, on, () => k.one(() => { begin(k, 'accent'); for (const [a, b, c, d] of [[0, -2, 0, 2], [0, 2, 2, 2], [0, 0, 1.6, 0]]) { const p = [x - a * u, b * u], q = [x - c * u, d * u], v = a === c ? [w, 0] : [0, w]; face(k, [p[0] - v[0], .014, p[1] - v[1]], [q[0] - v[0], .014, q[1] - v[1]], [q[0] + v[0], .014, q[1] + v[1]], [p[0] + v[0], .014, p[1] + v[1]], [0, 1, 0]) } }))
}
/** The wheel: a tall tyre with coarse bars; in front a dish with a big hub drum that stands out, behind a deep hollow with a small hub. */
export const aecWheel = (k, r, w, front) => real(k, () => wheelIn(k, r / M, w / M, front))
function wheelIn(k, r, w, front) {
  const lx = (p, o) => k.lathe(p, { axis: 'x', n: 22, ...o }), h = w / 2, nuts = (n, R, x, d, m = 'main') => k.one(() => { for (let i = 0; i < n; i++) k.at(x, Math.cos(i / n * PI * 2) * R, Math.sin(i / n * PI * 2) * R, () => lx([[d, 0], [0, d * .9]], { n: 5, m })) })
  tire(k, r, w, { tread: 'bar', rim: .5, n: 32 }); lx([[0, -h * .5], [.15, -h * .5], [.29, -h * .72]], { m: 'frame', n: 16 })
  if (front) { lx([[.297, h * .5], [.305, h * .8], [.28, h * .86], [.255, h * .6], [.235, h * .2], [.15, h * .16], [.145, h * .95], [.135, h * 1.03], [.115, h * 1.03], [.11, h * .97], [.055, h * .97], [.05, h * 1.12], [0, h * 1.13]], { hi: [1] }); nuts(10, .195, h * .18, .022); nuts(8, .088, h * .98, .013) } else { lx([[.297, h * .5], [.305, h * .8], [.28, h * .86], [.255, h * .5], [.225, -h * .1], [.12, -h * .3], [.095, h * .1], [.09, h * .34], [.05, h * .38], [.045, h * .62], [0, h * .63]], { hi: [1] }); nuts(10, .175, -h * .2, .02) }
}
/** The wheels, the axles with their springs. */
export function aecWheels(rig) {
  AEC.axles.forEach((z, i) => roll(rig, [[1.157, z, AEC.r, .345]], (k, r, w) => aecWheel(k, r, w, !i), { steer: i ? 9 : 0 }))
  rig.add('drive', null, k => real(k, () => { for (const z of AEC.axles) { k.at(0, .6, z, () => axle(k, 1.0, { off: -.1, r: .062 })); for (const s of [1, -1]) k.at(s * .66, .75, z, () => leafSpring(k, 1.15, { arch: .06, n: 4, w: .085 })) } }))
}
/** The hull with its fenders and bins, without what is on it. Returns the numbers of its plates. */
export function aecHull(k) {
  const ids = {}
  // between the wheels: the belly, the plate under the nose with its two bays, the back plate
  k.at(0, .83, -.15, () => brick(k, 1.04, .62, 4.5, { m: 'main' }))
  const B = [[-HALF, 0], [HALF, 0], [HALF, .1], [HALF - .05, .16], [.86, .27], [.75, .36], [.7, .5], [.56, 1], [-.56, 1], [-.7, .5], [-.75, .36], [-.86, .27], [-HALF + .05, .16], [-HALF, .1]].map(([x, t]) => [x, lerp(.925, .48, t), lerp(2.645, 1.98, t)]), belly = panel(k, B, { out: [0, -1, .6], inner: 'frame' })
  for (const x of [-.2, .3]) seam(k, [x, lerp(.925, .48, .3), lerp(2.645, 1.98, .3)], [x + .06, .49, 1.99], belly.n, .012)
  const R = [[.585, 1.35, -2.53], [.52, .56, -2.43]], back = panel(k, [...R, ...both([...R].reverse(), -1)], { out: [0, 0, -1], inner: 'frame' }); ids.back = back.id
  const on = (x, y) => [x, y, lerp(-2.43, -2.53, (y - .56) / .79)]; seam(k, on(.55, .93), on(-.55, .93), back.n, .012); for (const y of [.9, .6]) rivets(k, on(.46, y), on(-.46, y), 6, back.n, .015); for (const s of [1, -1]) rivets(k, on(s * .55, 1.28), on(s * .5, .66), 5, back.n, .015)
  // the wedge in front: the driver's plate with its window, his hatch, the roof
  const nose = panel(k, [[.342, 1.335, 2.28], [.529, 1.76, 1.51], [-.529, 1.76, 1.51], [-.342, 1.335, 2.28]], { out: NN, hi: [0, 2] }), top = panel(k, [[.529, 1.76, 1.51], [.61, 1.87, 1.176], [-.61, 1.87, 1.176], [-.529, 1.76, 1.51]], { out: [0, 1, .3] })
  panel(k, [[.61, 1.87, 1.176], [.92, 1.875, -.1], [.63, 1.875, -.62], [-.63, 1.875, -.62], [-.92, 1.875, -.1], [-.61, 1.87, 1.176]], { out: [0, 1, 0] }); ids.nose = nose.id
  const deck = panel(k, [[.63, 1.875, -.62], [.597, 1.69, -2.36], [-.597, 1.69, -2.36], [-.63, 1.875, -.62]], { out: [0, 1, 0] }); ids.deck = deck
  for (const s of [1, -1]) {
    ids['side' + s] = panel(k, both([[.342, 1.335, 2.28], [.342, 1.1, 2.28], [.92, 1.1, -.1], [.92, 1.875, -.1], [.61, 1.87, 1.176], [.529, 1.76, 1.51]], s), { out: [s, 0, .24], hi: [3, 4, 5] })
    ids['slant' + s] = panel(k, both([[.92, 1.1, -.1], [.63, 1.1, -.62], [.63, 1.875, -.62], [.92, 1.875, -.1]], s), { out: [s, 0, -.55], hi: [2] })
    panel(k, both([[.63, 1.1, -.62], [.63, 1.875, -.62], [.597, 1.69, -2.36], [.592, 1.35, -2.53], [.56, .95, -2.5]], s), { out: [s, 0, 0], hi: [1] })
    // the fenders: flat on top, the front one ends in the wide plate that both share
    bent(k, [[2.3, 1.325], [1.49, 1.325], [1.137, 1.17]], 0, 0, .022, { inner: 'frame', wide: [[side(2.3) - .02, HALF], [side(1.49) - .02, HALF], [side(1.137) - .02, HALF]].map(a => (s > 0 ? a : [-a[1], -a[0]])) })
    bent(k, [[-.8, 1.17], [-1.146, 1.375], [-2.11, 1.375], [-2.52, 1.145]], 0, 0, .022, { inner: 'frame', wide: [[.6, HALF], [.59, HALF], [.58, HALF], [.7, HALF]].map(a => (s > 0 ? a : [-a[1], -a[0]])) })
    panel(k, both([[.7, 1.145, -2.52], [HALF, 1.145, -2.52], [HALF, 1.115, -2.5], [.7, .99, -2.5]], s), { out: [0, 0, -1], th: .015 })
    // the long bin between the wheels: its lids, its walls
    ids['bin' + s] = panel(k, both([[side(1.137) - .02, 1.17, 1.137], [HALF, 1.17, 1.137], [HALF, 1.17, -.8], [.61, 1.17, -.8], [.62, 1.17, -.62], [.91, 1.17, -.1]], s), { out: [0, 1, 0] })
    const w = panel(k, both([[HALF, 1.165, 1.137], [HALF, 1.165, -.8], [HALF, .58, -.8], [HALF, .58, 1.137]], s), { out: [s, 0, 0], hi: [0] }); ids['wall' + s] = w; seam(k, [s * HALF, 1.15, .13], [s * HALF, .59, .13], w.n, .009); rivets(k, [s * HALF, .83, .98], [s * HALF, .83, -.68], 6, w.n, .01)
    for (const [z, d] of [[1.137, 1], [-.8, -1]]) panel(k, both([[.5, 1.165, z], [HALF, 1.165, z], [HALF, .58, z], [.5, .58, z]], s), { out: [0, 0, d], inner: '' }); panel(k, both([[.5, .58, 1.137], [HALF, .58, 1.137], [HALF, .58, -.8], [.5, .58, -.8]], s), { out: [0, -1, 0], inner: '' })
  }
  const plate = panel(k, [onPlate(HALF, 0), onPlate(HALF, 1), onPlate(-HALF, 1), onPlate(-HALF, 0)], { out: PN, hi: [3], inner: 'frame' }); ids.plate = plate.id
  panel(k, [[HALF, .94, 2.66], [HALF, .895, 2.635], [-HALF, .895, 2.635], [-HALF, .94, 2.66]], { out: [0, 0, 1], th: .012 })
  return ids
}
/** The bolts, seams and lids that are the same on every hull: driver's window and hatch, the door on the right, the lids of the engine, the cover over the air outlet. */
export function aecHullParts(k, ids) {
  // the plate across the front: two rows of bolts, the eyes to tow it by with their long feet, a peephole beside each
  for (const x of [.325, -.325]) { seam(k, onPlate(x, .99), onPlate(x, .02), PN, .012); rivets(k, onPlate(x + .045, .85), onPlate(x + .045, .1), 5, PN, .012); rivets(k, onPlate(x - .045, .85), onPlate(x - .045, .1), 5, PN, .012) }
  rivets(k, onPlate(-1.2, .03), onPlate(1.2, .03), 9, PN, .011)
  for (const s of [1, -1]) {
    const x = s * .66; put(k, onPlate(x, .3), PN, () => { k.at(0, .035, 0, () => { k.lathe([[.045, -.02], [.075, -.02], [.075, .02], [.045, .02]], { axis: 'x', n: 14, hi: [1] }); k.lathe([[.045, .019], [.045, -.019]], { axis: 'x', n: 12, m: 'ink' }) }) }); k.at(x, 0, 0, () => A.prism(k, [[onPlate(0, .36)[2] + .055, onPlate(0, .36)[1] + .05], [onPlate(0, .88)[2] + .008, onPlate(0, .88)[1] + .008], [onPlate(0, .88)[2] - .01, onPlate(0, .88)[1] - .01], [onPlate(0, .3)[2] - .01, onPlate(0, .3)[1] - .01]], { w: .03, b: 0 }))
    put(k, onPlate(x - s * .12, .24), PN, () => k.lathe([[.032, 0], [.032, .006], [0, .006]], { n: 10, m: 'ink' }))
    // a rod with a small plate shows the driver how wide he is; a side lamp in its hood; the rows of bolts of the hull
    k.at(s * 1.03, 1.325, 2.17, () => { brick(k, .12, .02, .05); k.at(0, .2, 0, () => k.rod(.008, .4, { axis: 'y', n: 5, m: 'frame' })); pipe(k, [[0, 0, 0], [0, .4, 0]], .009, 'frame', 5); k.at(0, .42, .012, () => brick(k, .17, .085, .012, { m: 'frame' })) })
    k.at(s * 1.2, 1.325, 2.2, () => { k.at(0, .045, 0, () => { k.lathe([[0, -.05], [.036, -.045], [.036, .035]], { axis: 'z', n: 10, m: 'frame' }); k.lathe([[.036, .033], [0, .036]], { axis: 'z', n: 10, m: 'glass' }) }); bent(k, [[.07, 0], [.05, .1], [-.05, .11], [-.13, .0]], -.055, .055, .01, { inner: 'frame' }) })
    const n = ids['side' + s].n, m = ids['slant' + s].n, S = (y, z) => [s * side(z), y, z]
    for (const z of [1.62, 1.5]) rivets(k, S(1.4, z), S(lerp(1.335, 1.76, (2.28 - z) / .77) - .05, z), 4, n, .019); rivets(k, S(1.24, -.03), S(1.8, -.03), 6, n, .019); for (const z of [-.16, -.56]) rivets(k, S(1.24, z), S(1.8, z), 6, m, .017); rivets(k, [s * .608, 1.2, -.68], [s * .608 + s * .02, 1.78, -.68], 6, [s, 0, 0], .014); rivets(k, [s * .608, 1.68, -2.02], [s * .604, 1.61, -2.3], 5, [s, 0, 0], .014); rivets(k, [s * .604, 1.58, -2.34], [s * .598, 1.4, -2.47], 4, [s, 0, 0], .014)
    rivets(k, onNose(s * .315, .07), onNose(s * .487, .93), 9, NN, .017)
    // the lids of the bin with their hinge and catches
    const e = [0, 1, 0]; seam(k, [s * (HALF - .02), 1.172, 1.1], [s * (HALF - .02), 1.172, -.78], e, .02); for (const [z, x] of [[1.06, .68], [.42, .84], [-.72, .66]]) seam(k, [s * x, 1.172, z], [s * (HALF - .03), 1.172, z], e, .012); k.one(() => { for (const [x, z] of [[.8, .84], [.95, .16], [.95, -.4]]) k.at(s * x, 1.18, z, () => { brick(k, .035, .025, .1, { m: 'frame' }); brick(k, .1, .012, .03, { m: 'frame' }) }) })
    // behind: the block with the eye between fender and hull
    k.at(s * .645, 1.17, -2.42, () => { box(k, .13, .025, .24, { b: .006 }); k.at(s * .01, .0, -.13, () => k.lathe([[.0, -.014], [.055, -.014], [.055, .014], [0, .014]], { n: 12 })); k.at(s * .01, .016, -.14, () => k.lathe([[.026, 0], [0, .001]], { n: 9, m: 'ink' })); k.one(() => { for (const q of [-.035, .035]) A.prism(k, [[-.09, .01], [.12, .01], [.12, .13], [.09, .13]], { w: .016, b: 0, x: q }) }) })
  }
  // the driver: a glass in his window, the lid folded back, a sill, two periscopes in the hatch
  put(k, onNose(.045, .77), NN, () => { k.plate(A.oblong(.58, .24, .045), .016, { b: .006 }); k.at(0, .014, .0, () => k.plate(A.oblong(.51, .17, .03), .006, { b: 0, m: 'ink' })); k.at(0, .018, .0, () => k.plate(A.oblong(.48, .145, .025), .006, { b: 0, m: 'glass' })) }); beam(k, onNose(-.34, .59), onNose(.4, .59), .022, .016, { b: 0, up: NN })
  const H = (x, z) => [x, 1.76 + (1.51 - z) * .329 + .002, z], hn = [0, .95, .313]; for (const [a, b] of [[[-.24, 1.18], [-.24, 1.46]], [[.36, 1.18], [.36, 1.46]]]) seam(k, H(...a), H(...b), hn, .014); seam(k, [-.3, 1.878, .98], [.36, 1.878, .98], [0, 1, 0], .014); for (const x of [-.24, .36]) seam(k, [x, 1.876, 1.17], [x, 1.878, .98], [0, 1, 0], .014)
  for (const x of [-.08, .22]) put(k, H(x, 1.32), hn, () => peri(k)); for (const x of [-.3, .39]) put(k, H(x, 1.5), hn, () => box(k, .05, .045, .07, { b: .006 }))
  // the door in the right side only
  { const n = ids['side-1'].n; put(k, [-side(.335) - .001, 1.415, .335], n, () => { k.plate(A.oblong(.47, .39, .05), .012, { b: .005 }); k.at(0, .01, 0, () => k.plate(A.oblong(.41, .33, .035), .008, { b: 0, m: 'ink' })); k.at(0, .014, 0, () => k.plate(A.oblong(.395, .315, .03), .008, { b: 0 })) }) }
  // the head lamp on the left beside the nose, behind two hoops
  k.at(.5, 1.45, 2.1, () => { k.lathe([[0, -.09], [.05, -.08], [.085, -.03], [.092, .03], [.092, .05], [.082, .055]], { axis: 'z', n: 14, m: 'frame' }); k.lathe([[.082, .05], [0, .06]], { axis: 'z', n: 14, m: 'glass' }); k.at(0, -.1, 0, () => brick(k, .05, .07, .05, { m: 'frame' })) }); for (const x of [.41, .61]) bent(k, [[2.29, 1.27], [2.29, 1.44], [2.22, 1.54], [2.12, 1.57], [2.0, 1.53], [1.93, 1.44], [1.92, 1.32]], x - .014, x + .014, .008, { soft: true })
  // the engine: two lids with a seam, handles, plugs, and the bar catches along both edges
  const D = (x, z) => [x, 1.87 + (z + .74) * .1111 + .003, z], dn = ids.deck.n; seam(k, D(0, -.95), D(0, -2.3), dn, .014); for (const z of [-.92, -1.62]) seam(k, D(-.58, z), D(.58, z), dn, .012)
  for (const s of [1, -1]) { for (const z of [-1.08, -1.78]) kit(k, D(s * .33, z), dn, () => A.handle(k, .3, .1), [1, 0, .4 * s]); put(k, D(s * .3, -1.45), dn, () => k.lathe([[.05, 0], [.05, .02], [.035, .03], [.03, .07], [0, .075]], { n: 9 })); k.one(() => { for (const z of [-1.21, -1.42, -1.65]) k.at(s * .625, 1.805 + (z + 1.21) * .111, z, () => { k.at(s * .02, -.04, 0, () => brick(k, .025, .13, .03, { m: 'frame' })); k.at(s * .045, -.04, 0, () => brick(k, .02, .02, .13, { m: 'frame' })) }) }) }
  // the cover over the air outlet: thick, with cheeks, open below
  const C = [[.605, 1.75, -2.325], [.565, 1.4, -2.625]], cn = [0, .65, -.76], c = panel(k, [...C, ...both([...C].reverse(), -1)], { out: cn, th: .035, hi: [1], inner: 'ink' }); ids.cover = c
  // three short lines of small white letters on it: the photograph shows where they stand, not what they say
  put(k, [-.05, 1.645, -2.415], c.n, () => painted(k, c.id, () => k.one(() => { begin(k, 'accent'); [[4, 7, 4, 5], [2, 5, 4], [4, 3]].forEach((words, i) => { let x = (words.reduce((a, b) => a + b + 1, -1)) * .0115, z = .05 - i * .05; for (const w of words) { for (let j = 0; j < w; j++, x -= .023) face(k, [x, .006, z + .013], [x - .015, .006, z + .013], [x - .015, .006, z - .013], [x, .006, z - .013], [0, 1, 0]); x -= .023 } }) })))
  for (const s of [1, -1]) panel(k, both([[.6, 1.7, -2.34], [.603, 1.735, -2.33], [.565, 1.385, -2.62], [.575, 1.34, -2.545]], s), { out: [s, 0, 0], th: .015 }); panel(k, [[.56, 1.345, -2.525], [.56, 1.6, -2.34], [-.56, 1.6, -2.34], [-.56, 1.345, -2.525]], { out: cn, m: 'ink', th: .004 }); k.one(() => { for (const x of [-.3, .3]) k.at(x, 1.375, -2.6, () => brick(k, .1, .03, .05, { m: 'frame' })) })
}
/** A periscope under a flat hood that leans up in front. */
const peri = k => { k.at(0, .035, 0, () => brick(k, .13, .07, .075, { m: 'frame' })); k.at(0, .036, .0385, () => brick(k, .1, .04, .003, { m: 'glass' })); k.at(0, .085, .03, () => brick(k, .19, .01, .16), [-.22, 0, 0]) }
/** A fan in the roof under its flat cap. */
const fan = k => k.lathe([[.165, 0], [.165, .02], [.13, .03], [.13, .05], [.11, .065], [.05, .078], [0, .08]], { n: 18, hi: [1, 3] })

// ---------------------------------------------------------------- the turret, from the middle of its ring: six flat walls, .11 to the left of the middle
const T = (x, y, z) => [x, y - AEC.ring[1], z - AEC.ring[2]], TF = [.747, -.336, .8], TK = [.965, -.75, -.03], TS = [.754, -.525, -.7], TR = [.634, -.397, -1.08], LOW = 2.005, slope = z => (z > -.03 ? lerp(2.69, 2.51, (z + .03) / .83) : z > -.7 ? 2.69 : lerp(2.69, 2.495, (-.7 - z) / .38))
/** The shell of the turret with the hole for the gun, the ring below it. */
export function aecTurret(k) {
  const ids = {}, F = (a, y, i) => T(a[i], y, a[2]); k.lathe([[.8, 0], [.8, .075], [.845, .08], [.845, .13], [.5, .13]], { n: 36, hi: [3] })
  k.one(() => { const [x0, x1, y0, y1] = [-.065, .365, 2.115, 2.445], z = .8, P = (...p) => p.map(([x, y]) => T(x, y, z)), o = { out: [0, 0, 1], th: .06 }; panel(k, P([TF[1], LOW], [TF[0], LOW], [TF[0], y0], [TF[1], y0]), o); panel(k, P([TF[1], y1], [TF[0], y1], [TF[0], 2.51], [TF[1], 2.51]), o); panel(k, P([TF[1], y0], [x0, y0], [x0, y1], [TF[1], y1]), o); panel(k, P([x1, y0], [TF[0], y0], [TF[0], y1], [x1, y1]), o) })
  for (const [i, s] of [[0, 1], [1, -1]]) {
    ids['front' + s] = panel(k, [F(TF, LOW, i), F(TF, 2.51, i), F(TK, 2.69, i), F(TK, LOW, i)], { out: [s, 0, .2], hi: [0, 1, 2] }); ids['side' + s] = panel(k, [F(TK, LOW, i), F(TK, 2.69, i), F(TS, 2.69, i), F(TR, 2.495, i), F(TR, LOW, i)], { out: [s, 0, -.3], hi: [1, 2, 3] })
  }
  const r = panel(k, [F(TR, LOW, 0), F(TR, 2.495, 0), F(TR, 2.495, 1), F(TR, LOW, 1)], { out: [0, 0, -1], hi: [1] }); ids.back = r
  for (const [a, b, y0, y1] of [[TF, TK, 2.51, 2.69], [TK, TS, 2.69, 2.69], [TS, TR, 2.69, 2.495]]) panel(k, [F(a, y0, 0), F(b, y1, 0), F(b, y1, 1), F(a, y0, 1)], { out: [0, 1, 0] })
  panel(k, [F(TF, LOW, 0), F(TK, LOW, 0), F(TR, LOW, 0), F(TR, LOW, 1), F(TK, LOW, 1), F(TF, LOW, 1)], { out: [0, -1, 0], m: 'frame', inner: '' }); k.at(...T(.12, 1.975, -.98), () => box(k, .98, .055, .09, { b: .008 }))
  // the dark behind the hole and the curved inner shield
  k.at(...T(.15, 2.28, .66), () => brick(k, .43, .33, .02, { m: 'ink' }))
  return ids
}
/** What is on the turret of the Mk III: two fans, two hatches, periscopes, the pot of the aerial, the stand for the Bren, the lamp, the loops to lift it by. */
export function aecRoof(k, ids) {
  const at = (x, z) => T(x, slope(z), z), fr = [0, .977, .212], up = [0, 1, 0], rr = [0, .89, -.456]
  put(k, at(.1, .45), fr, () => fan(k)); put(k, at(.075, -.4), up, () => fan(k)); for (const x of [.51, -.43]) put(k, at(x, .44), fr, () => peri(k)); for (const [x, z] of [[.5, .03], [-.3, .03]]) put(k, at(x, z), z > 0 ? fr : up, () => peri(k))
  // each hatch: a rim and two flaps, hinged in front and behind
  for (const x of [.48, -.27]) put(k, at(x, -.36), up, () => { k.plate(A.oblong(.4, .47, .03), .018, { b: .005 }); for (const s of [1, -1]) k.at(0, .016, s * .108, () => { k.plate(A.oblong(.35, .205, .02), .024, { b: .007 }); k.one(() => { for (const q of [-.11, .11]) k.at(q, .015, s * .11, () => k.rod(.014, .07, { axis: 'x', n: 6 })) }) }); kit(k, [0, .04, .08], up, () => A.handle(k, .2, .07)) })
  // the mouth of the smoke bomb thrower, the vane sight, the pot, the stand
  put(k, at(-.22, .69), fr, () => { k.lathe([[.035, .0], [.062, 0], [.062, .035], [.035, .035]], { n: 12, hi: [1] }); k.lathe([[.036, .02], [0, .02]], { n: 10, m: 'ink' }) }); k.at(...at(.36, .27), () => pipe(k, [[.07, 0, 0], [.07, .11, 0], [0, .15, 0], [-.07, .11, 0], [-.07, 0, 0]], .007, 'frame', 4))
  put(k, at(-.3, -.88), rr, () => k.lathe([[.085, 0], [.085, .02], [.06, .03]], { n: 12 })); k.at(...at(-.3, -.88), () => { k.lathe([[.07, 0], [.07, .12], [.05, .14], [.03, .15], [.022, .19], [0, .2]], { n: 12, hi: [1] }); kit(k, [0, .18, 0], up, () => A.aerial(k, 1.3)) })
  k.at(...at(.43, -.9), () => { k.at(0, .03, 0, () => box(k, .15, .1, .11, { m: 'frame', b: .008 })); pipe(k, [[0, .05, 0], [0, .36, 0]], .021, 'frame', 7); k.lathe([[.018, .3], [.03, .33], [.075, .41], [.085, .41], [.085, .425], [.07, .425], [.02, .36]], { n: 10, m: 'frame' }) })
  // loops: one on each front wall, one on the back
  const loop = (p, n) => put(k, p, n, () => k.one(() => { pipe(k, [[.045, .012, -.09], [.045, .02, .04], [.035, .03, .085], [0, .035, .1], [-.035, .03, .085], [-.045, .02, .04], [-.045, .012, -.09]], .012, 'main', 5); for (const s of [1, -1]) k.at(s * .045, .01, -.05, () => brick(k, .04, .02, .04)) }))
  loop(T(.82, 2.5, .53), ids.front1.n); loop(T(-.45, 2.5, .53), ids['front-1'].n); loop(T(.12, 2.43, -1.08), ids.back.n)
  for (const [s, i, z, y] of [[1, 0, .29, 2.3], [-1, 1, .235, 2.345]]) { const t = (.8 - z) / .83; put(k, T(lerp(TF[i], TK[i], t) + s * .002, y, z), ids['front' + s].n, () => turretSign(k, s, { on: ids['front' + s].id })) }
  // behind the corner on both sides: a bolted patch, the vane over it; a round port in the back
  for (const [s, i] of [[1, 0], [-1, 1]]) { const n = ids['side' + s].n, W = (z, y) => { const t = (-.03 - z) / 1.05; return T(lerp(TK[i], TR[i], t), y, z) }; put(k, W(-.2, 2.38), n, () => { brick(k, .19, .012, .19); k.one(() => { for (const [a, b] of [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1]]) k.at(a * .075, .005, b * .075, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) }); put(k, W(-.24, 2.55), n, () => { k.at(0, .05, 0, () => brick(k, .012, .1, .1, { m: 'frame' })); k.at(0, .02, -.05, () => brick(k, .12, .035, .025, { m: 'frame' })) }); put(k, W(-.62, 2.56), n, () => { k.at(0, .035, 0, () => brick(k, .03, .07, .05, { m: 'frame' })); k.at(0, .06, -.03, () => brick(k, .09, .02, .02, { m: 'frame' })) }) }
  put(k, T(-.02, 2.19, -1.08), ids.back.n, () => { k.lathe([[.147, 0], [.147, .012], [0, .014]], { n: 20 }); k.one(() => { for (let i = 0; i < 8; i++) k.at(Math.sin(i / 4 * PI) * .12, .012, Math.cos(i / 4 * PI) * .12, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) })
  k.at(...T(1.01, 2.46, -.12), () => { pipe(k, [[-.07, -.13, -.02], [.01, -.13, -.01], [.01, -.06, 0]], .012, 'frame', 5); k.lathe([[0, -.1], [.045, -.09], [.08, -.03], [.088, .03], [.088, .05], [.078, .055]], { axis: 'z', n: 14 }); k.lathe([[.078, .05], [0, .06]], { axis: 'z', n: 14, m: 'glass' }) })
}
/** The sign on both front walls of the turret of F 88884: a pale triangle that points forward, and astride its back edge a small dark figure like a tube on a stand. f: where the front is, 1 for the viewer's left. */
export function turretSign(k, f, { on } = {}) {
  painted(k, on, () => k.one(() => {
    const Q = (m, h, ...L) => { begin(k, m); for (const P of L) face(k, ...P.map(([u, v]) => [f * u, h, v]), [0, 1, 0]) }
    Q('accent', .006, [[0, .19], [.32, .02], [.32, .015], [0, -.19]])
    Q('ink', .012, [[-.08, .008], [.1, .022], [.1, .056], [-.08, .042]], [[-.085, .0], [-.045, .003], [-.045, .05], [-.085, .047]], [[.07, .012], [.108, .016], [.108, .064], [.07, .06]], [[-.012, .03], [.042, .03], [.035, -.032], [-.022, -.032]], [[.03, -.015], [.062, -.02], [.066, -.062], [.036, -.066]], [[-.022, -.014], [-.01, -.034], [-.082, -.058], [-.086, -.044]], [[-.05, -.04], [-.034, -.036], [-.044, -.076], [-.056, -.074]])
  }))
}
/** The 75 mm gun with the machine gun beside it, around its trunnions (z = .62, y = 2.22): a plain barrel with a thicker foot, a flared end with a hole in each side. */
export function aecGun(k) {
  const z0 = .62, q = z => z - z0
  // the curved inner shield that fills the hole
  bar(k, [[.29, -.13], [.29, .19], [-.08, .19], [-.08, -.13]], -.02, .14, { b: .02 }); k.at(.1, .03, 0, () => k.lathe([[0, -.17], [.15, -.17], [.15, .17], [0, .17]], { axis: 'x', n: 20 }))
  bar(k, [[.095, -.1], [.095, .06], [-.095, .06], [-.095, -.1]], .1, .23, { b: .012 })
  // the Besa in its square casing with the lug at the side
  k.at(.225, .09, 0, () => { bar(k, [[.062, -.065], [.062, .06], [-.062, .06], [-.062, -.065]], .1, .36, { b: .014 }); k.lathe([[.026, .355], [.026, .375], [.013, .376], [.013, .34]], { axis: 'z', n: 10, m: 'ink' }); k.at(.075, .0, .17, () => { brick(k, .03, .08, .08); k.at(.016, 0, 0, () => k.lathe([[.022, 0], [0, .012]], { axis: 'x', n: 8, m: 'frame' })) }) })
  k.moving('recoil', [0, 0, .4], () => {
    k.lathe([[.085, .1], [.085, .3], [.078, .33], [.075, q(1.19)], [.0575, q(1.26)], [.053, q(2.47)], [.066, q(2.485)], [.066, q(2.6)]], { axis: 'z', n: 18, hi: [1, 6] })
    pierced(k, [[.066, q(2.6)], [.07, q(2.63)], [.092, q(2.72)], [.095, q(2.735)], [.095, q(2.775)]], [[q(2.665), .034]], .04, { n: 20 }); bore(k, q(2.775), .095, .04)
  })
  return { mouth: [[0, 0, q(2.78)]] }
}
/** A steel channel to put under the wheels in sand or mud, l long, h wide: a sheet with rows of slots between ribs, and two rims. It stands on its edge, its open side to +X. */
export function sandChannel(k, l = 1.72, h = .36) {
  brick(k, .012, h, l); for (const s of [1, -1]) k.at(.025, s * h / 2, 0, () => brick(k, .062, .014, l))
  k.one(() => { for (let i = 0; i <= 9; i++) k.at(.016, 0, (i / 9 - .5) * (l - .05), () => brick(k, .02, h - .02, .022)) }); k.one(() => { begin(k, 'frame'); for (const s of [1, -1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const z = ((i + .5) / 9 - .5) * (l - .05), y = ((j + .5) / 3 - .5) * h * .84; face(k, [s * .0065, y - .02, z - .042], [s * .0065, y + .02, z - .042], [s * .0065, y + .02, z + .042], [s * .0065, y - .02, z + .042], [s, 0, 0]) } })
}

// AEC Mk III, 1944: a car as high as a tank on four huge wheels, a wide sloped plate right across both front fenders, a narrow wedge behind it for the driver, long bins between the wheels, and a six-sided box of a turret with a 75 mm gun.
models['uk-car-aec-3'] = {
  family: 'uk-aec', real: true, paint: OLIVE,
  build(rig) {
    const at = v => v.map(x => x * M); aecWheels(rig)
    rig.add('body', null, k => real(k, () => {
      const ids = aecHull(k); aecHullParts(k, ids)
      for (const s of [1, -1]) { put(k, [s * (side(1.13) + .001), 1.6, 1.13], ids['side' + s].n, () => numberF(k, 'F88884', .1, { on: ids['side' + s].id })); k.at(s * 1.255, 1.36, .12, () => k.at(0, 0, 0, () => sandChannel(k), [0, 0, 0], [s, 1, 1])); for (const z of [.62, -.4]) pipe(k, [[s * (HALF - .02), 1.175, z], [s * (HALF - .01), 1.55, z], [s * 1.22, 1.555, z], [s * (side(z) - .01), 1.5, z]], .011, 'trim', 4) }
      put(k, onPlate(-1.0, .6), PN, () => bridgeClass(k, '14', .125, { on: ids.plate })); put(k, [0, 1.13, -2.504], [0, -.13, -.99], () => numberF(k, 'F88884', .1, { on: ids.back }))
      // on the fenders: the fire extinguisher, a rolled sheet behind
      k.at(1.05, 1.31, 1.22, () => k.lathe([[0, -.16], [.045, -.15], [.055, -.12], [.055, .12], [.03, .16], [.018, .2], [0, .2]], { axis: 'z', n: 10, m: 'panel' }), [-.41, -.25, 0]); for (const s of [1, -1]) kit(k, [s * 1.0, 1.375, -1.62], [0, 1, 0], () => A.bedroll(k, .95 * M, .115 * M), [1, 0, 0])
      put(k, onPlate(.66, .1), PN, () => kit(k, [0, .035, 0], [0, 1, 0], () => A.shackle(k, { w: .2, l: .3, r: .035 })))
    }))
    const tur = rig.node(null, at(AEC.ring)), g = rig.node(tur, at(T(.04, 2.22, .62)))
    rig.add('turret', tur, k => real(k, () => aecRoof(k, aecTurret(k)))); rig.main = rig.add('main', g, k => { let r; real(k, () => { r = aecGun(k) }); return { mouth: r.mouth.map(at) } })
    return { tur }
  },
}
