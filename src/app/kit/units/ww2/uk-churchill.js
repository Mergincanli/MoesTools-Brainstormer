// The Churchill family, from museum pieces and photographs of 1942 to 1945: IV, VII Crocodile and III AVRE. z = 0 is the middle of the turret ring; 1.7 units are a metre.
// Its shape is that of no other tank: two long boxes with the tracks all around them, and a narrow hull that hangs between them. Everything here takes `late` for the thick hull of the VII and VIII (round doors), else it is the hull of the I to VI (square doors, added plates).
import { both, oval, rect } from '../../shape.js'
import { cross, dot, lerp, mean, skin, sub, unit } from '../../forms.js'
import { loop } from '../../rig.js'
import * as A from './armour.js'
import { bent, painted } from './rolling.js'
import { bridgeClass, cruiserCupola, flapCupola, GREEN, pull, serial, solid, squadron } from './uk-cromwell.js'
import { fuelTrailer } from './us-sherman.js'

export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** British green with the warm, rusty steel of a bare track. */
const PAINT = { ...GREEN, frame: '#4b4539', metal: '#8f8370' }

// ---------------------------------------------------------------- the running gear
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })
/** The heavy cast link: a wedge with a tall bar across its back edge and two dark holes. */
export function churchillLink(k, w, p, { m = 'frame', top = 'metal' } = {}) {
  const a = p / 2, P = [[-a, -.05], [a, -.05], [a, .015], [-a + .13, .06], [-a + .1, .115], [-a, .115]]
  skin(k, [P.map(([z, y]) => [-w / 2, y, z]), P.map(([z, y]) => [w / 2, y, z])], { m, paint: (i, j) => (j === 4 || j === 3 ? top : m) })
  A.begin(k, 'ink'); for (const x of [-.22, .22]) k.quad(...[[-.09, .13], [.09, .13], [.09, -.02], [-.09, -.02]].map(([u, v]) => [x * w + u, .047 - v * .16, v + .02]), [0, 1, .1])
}
/** The eleven wheels of a side, from front to back: [z, y]. The first and the last hang higher. */
export const WHEELS = [[4.33, .8], [3.26, .48], [2.41, .48], [1.56, .48], [.73, .48], [-.1, .48], [-.94, .48], [-1.79, .48], [-2.64, .48], [-3.47, .48], [-4.59, .86]]
const FRONT = [5.0, 1.92], REAR = [-5.6, 1.92], HUB = .735
/** Eleven small steel wheels a side under the big loop of the track, each on its own coil spring; the toothed idler in front and the drive wheel behind, both as high as the hull. */
export function churchillGear(rig, { node } = {}) {
  const half = 1.74, w = .94, R = .31, g = rig.node(node ?? null), path = loop([[...REAR, HUB], [...FRONT, HUB], [...WHEELS[0], R + .05], [...WHEELS[1], R + .05], [...WHEELS[9], R + .05], [...WHEELS[10], R + .05]]), n = Math.round(path.length / .36), step = path.length / n, sets = []
  // the front wheel: on both faces a sunk ring with sixteen bolts inside the rim, and four long holes, a quarter of a turn apart
  const front = k => {
    lx(k, [[0, -.28], [.49, -.28], [.505, -.255], [.6, -.255], [.61, -.34], [.68, -.33], [.68, -.24]], { n: 22, hi: [4] }); lx(k, [[.52, .16], [.67, .18], [.69, .3], [.61, .31], [.6, .225], [.505, .225], [.49, .25], [.24, .25], [.2, .32], [0, .34]], { n: 22, hi: [2, 3] })
    for (const [x, s, r] of [[.25, 1, .225], [-.28, -1, .255]]) A.on(k, [0, 0, 0], [s, 0, 0], () => {
      k.one(() => ring(4, t => { const c = Math.cos(t), q = Math.sin(t); k.at(0, Math.abs(x), 0, () => k.plate(Array.from({ length: 12 }, (_, i) => { const a = (i + .5) / 12 * PI * 2, u = Math.cos(a) * .085 + Math.sign(Math.cos(a)) * .09, v = Math.sin(a) * .085 + .375; return [u * c + v * q, v * c - u * q] }), .012, { m: 'ink', b: 0 })) }, .45))
      k.one(() => ring(16, t => k.at(Math.sin(t) * .553, r, Math.cos(t) * .553, () => k.lathe([[.03, 0], [.026, .035], [0, .04]], { n: 6 })), .1)) })
    k.one(() => ring(20, t => k.at(.24, Math.cos(t) * .68, Math.sin(t) * .68, () => k.loft([{ y: -.02, p: rect(.08, .12) }, { y: .1, p: rect(.06, .05) }], { low: false, top: false }), [t, 0, 0])))
  }
  const big = k => {
    lx(k, [[0, -.3], [.48, -.3], [.54, -.34], [.68, -.33], [.68, -.24]], { n: 16, hi: [2] }); lx(k, [[.52, .16], [.67, .18], [.69, .3], [.54, .31], [.48, .22], [.24, .2], [.2, .32], [0, .34]], { n: 20, hi: [2] })
    k.one(() => ring(6, t => k.at(.225, Math.cos(t) * .36, Math.sin(t) * .36, () => lx(k, [[.085, .01], [0, .01]], { n: 8, m: 'ink' }))))
  }
  for (const s of [1, -1]) {
    let no = 60; const turning = (l, r, look) => { const id = no += 12; sets.push([s, rig.chain('drive', g, l.length, k => { k.piece = id; k.at(0, 0, 0, () => look(k), [0, 0, 0], [s, 1, 1]) }, (i, _, d) => [s * half, l[i][1], l[i][0], d / r]), 1]) }
    sets.push([s, rig.chain('drive', g, n, k => { k.piece = 50; k.one(() => k.at(0, 0, 0, () => churchillLink(k, w, step), [0, 0, 0], [s, 1, 1])) }, (i, _, d) => { const [y, z, a] = path.at((i + d) / n); return [s * half, y, z, PI / 2 - a] }), 1 / step])
    turning(WHEELS, R, k => {
      lx(k, [[R - .02, .3], [R, .31], [R, .4], [R - .02, .42], [R - .08, .42], [R - .1, .36], [.13, .36], [.11, .45], [0, .46]], { n: 13, hi: [2, 6] }); lx(k, [[0, .3], [R - .02, .3]], { m: 'frame', n: 9 }); lx(k, [[0, -.42], [R, -.42], [R, -.32]], { n: 9 }); lx(k, [[.09, -.34], [.09, .32]], { m: 'frame', n: 5 })
    })
    turning([FRONT], HUB, front); turning([REAR], HUB, big)
  }
  // each wheel trails behind a bracket that hangs from the hull in front of it: a web with a bolted pivot, the arm back to the axle between the two discs, the coil spring above. Nothing covers the discs.
  rig.add('drive', g, k => { k.piece = 150; k.mirror(() => { for (const [z, y] of WHEELS) { const high = y > .7, pz = z + (high ? .26 : .41), py = y + (high ? .4 : .17), top = high && z > 0 ? 1.5 : 1.14
    k.at(2.12, 0, 0, () => A.prism(k, [[z + (high ? .02 : .15), top], [pz - .11, py + .1], [pz - .1, py - .05], [pz - .03, py - .11], [pz + .04, py - .11], [pz + .1, py - .04], [pz + .11, py + .1], [z + .7, top]], { w: .1, b: .02 }))
    k.at(2.16, py, pz, () => lx(k, [[.085, 0], [.085, .05], [.05, .06], [.05, .11], [0, .11]], { n: 7 }))
    k.at(1.96, 0, 0, () => A.prism(k, [[pz + .06, py + .08], [pz + .06, py - .08], [z - .04, y - .08], [z - .04, y + .08]], { w: .14, b: 0, m: 'frame' }))
    k.at(1.98, y + .14, z - .04, () => { const h = Math.max(.42, 1.12 - y - .14); k.lathe([[.1, 0], [.17, h * .12], [.12, h * .25], [.17, h * .38], [.12, h * .5], [.17, h * .63], [.12, h * .76], [.17, h * .9]], { n: 7 }) }) } }) })
  rig.tick.push(o => { for (const [s, x, f] of sets) x.set(((o.roll ?? 0) - s * (o.turned ?? 0) * half) * f) })
}

// ---------------------------------------------------------------- the hull
export const SIDE = 2.36, ROOF = 2.84
const IN = 1.14, SKIN = [[5.24, 1.68], [5.32, 2.12], [4.8, 2.24], [2.7, 2.61], [-5.1, 2.61], [-5.7, 2.4], [-6.04, 1.95], [-5.86, 1.48], [-5.3, 1.14], [-4.5, 1.06], [3.3, 1.06], [4.3, 1.27]]
/** Domed heads of the bolts that hold the side plates. */
const domes = (k, l, r = .085) => k.one(() => { for (const [z, y, x = SIDE] of l) A.on(k, [x, y, z], [1, 0, 0], () => k.lathe([[r, 0], [r * .75, r * .5], [0, r * .75]], { n: 6 })) })
/** What holds the front wheel in its arm and tightens the track: two rails, the block that slides between them with the big nut, the screw, and the cross piece in front with two bolts on its face and three that look forward. y: out of the arm, x: forward. */
const wheelScrew = k => {
  for (const z of [.17, -.17]) k.at(-.04, .025, z, () => A.brick(k, .58, .05, .045)); k.at(.15, .006, 0, () => A.brick(k, .2, .012, .26, { m: 'ink' })); k.at(-.06, .05, 0, () => A.brick(k, .4, .1, .27))
  k.lathe([[.17, .09], [.17, .12], [.14, .12]], { n: 14, hi: [1] }); k.lathe([[.145, .1], [.145, .25], [.12, .27], [0, .27]], { n: 6, hi: [1] }); k.at(-.36, .05, 0, () => { A.brick(k, .16, .05, .1); k.at(-.06, .02, 0, () => k.lathe([[.045, 0], [.045, .05], [0, .06]], { n: 6 })) })
  const X = (x, z, p, m) => k.at(x, .09, z, () => k.lathe(p, { axis: 'x', n: 6, m })); X(0, 0, [[.045, .1], [.045, .3]], 'metal'); k.at(.32, .08, 0, () => A.brick(k, .12, .17, .5)); k.one(() => { for (const z of [.1, -.1]) k.at(.32, .165, z, () => k.lathe([[.042, 0], [.042, .04], [0, .05]], { n: 6 })) })
  X(.38, 0, [[.066, 0], [.066, .13], [0, .14]]); k.one(() => { for (const z of [.19, -.19]) X(.38, z, [[.045, 0], [.045, .08], [0, .09]]) })
}
/** The hull without its fittings: the narrow box in the middle, the two long side boxes and the arms that hold the front wheels. covered: the full fender hides the outer bearing of the front wheel. thick: the outline of the late side plate. Returns the ids of the nose, front and side plates (side[1] and side[-1]), for numbers. */
/** The outline of the thick side plate of the VII: upright in front, then slanting back. */
export const THICK7 = [[4.42, 1.28], [4.42, 1.76], [3.42, 2.54], [2.7, 2.58], [-4.2, 2.58], [-4.2, 1.28]]
export function churchillHull(k, { late = false, covered = false, thick = [[3.52, 1.1], [3.88, 2.3], [2.7, 2.58], [-4.2, 2.58], [-4.2, 1.1]] } = {}) {
  const id = { side: {} }
  A.prism(k, [[3.3, 2.0], [3.9, 2.06], [5.02, 1.76], [5.08, 1.68], [5.02, 1.12], [4.3, .87], [-4.4, .87], [-5.5, 1.24], [-6.2, 1.86], [-6.22, 2.1], [-6.1, 2.74], [-6.0, 2.78], [2.0, 2.78]], { w: IN * 2, b: .04 }); id.nose = k.piece
  A.prism(k, [[3.32, 2.08], [3.32, ROOF], [-1.7, ROOF], [-1.7, 2.08]], { w: IN * 2, b: .05 }); id.front = k.piece
  A.prism(k, [[3.3, 2.26], [4.02, 2.08], [4.0, 1.98], [3.3, 2.0]], { w: IN * 2 - .06, b: .03 })
  k.mirror(s => {
    // inside the loop of the track it is dark; the plate outside
    k.at(1.72, 0, 0, () => A.prism(k, [[4.5, 1.4], [4.4, 2.2], [2.6, 2.56], [-5.0, 2.56], [-5.4, 2.2], [-5.0, 1.24], [3.2, 1.0]], { w: 1.04, b: 0, m: 'frame' }))
    k.at(SIDE - .07, 0, 0, () => A.prism(k, SKIN, { w: .14, b: .035 })); k.at(IN + .02, 0, 0, () => A.prism(k, [[5.2, 1.68], [5.28, 2.12], [4.76, 2.26], [3.6, 2.58], [3.2, ROOF - .02], [-5.2, ROOF - .02], [-6.06, 2.5], [-6.3, 2.62], [-6.42, 2.44], [-6.28, 2.1], [-5.86, 1.48], [-5.2, 1.06], [3.4, .98], [4.3, 1.2]], { w: .14, b: .03 }))
    // the bearing of the front wheel with its big nut and the screw that tightens the track, on both sides of it
    for (const [x, s] of [[SIDE, 1], [IN - .05, -1]]) if (s < 0 || !covered) A.on(k, [x, 1.92, 5.0], [s, 0, 0], () => k.at(0, 0, 0, () => wheelScrew(k), [0, 0, 0], [s, 1, 1]))
    // the round cover over the drive wheel: twelve bolts around a flat middle; low in front of it the lid of the oil with its pull
    A.on(k, [SIDE, 1.92, -5.44], [1, 0, 0], () => {
      k.at(.37, 0, -.3, () => { k.lathe([[.15, 0], [.15, .03], [.13, .04], [0, .04]], { n: 14, hi: [1] }); k.tube([[.05, .04, -.02], [.05, .1, -.06], [.05, .1, -.18], [-.04, .1, -.2], [-.05, .1, -.06], [-.05, .04, -.02]], .014, { n: 4, step: 1 }) })
      k.lathe([[.36, 0], [.36, .05], [.34, .07], [.23, .07], [.225, .09], [0, .09]], { n: 24, hi: [1, 4] }); k.one(() => ring(12, a => k.at(Math.sin(a) * .288, .07, Math.cos(a) * .288, () => k.lathe([[.04, 0], [.04, .045], [0, .055]], { n: 6 })), PI / 12)) })
    if (!late) {
      // the added plate, pointed in front, with the square door
      k.at(SIDE + .04, 0, 0, () => A.prism(k, [[3.72, 1.66], [3.62, 1.78], [2.76, 2.44], [-.98, 2.5], [-.98, 1.16], [3.1, 1.16]], { w: .1, b: .03 })); id.side[s] = k.piece; A.on(k, [SIDE + .09, 1.8, 1.68], [1, 0, 0], () => {
        k.plate(rect(1.12, .98), .06, { b: .025 }); k.at(0, .06, 0, () => k.lathe([[.17, 0], [.16, .04], [.09, .06], [0, .06]], { n: 14, hi: [1] })); for (const z of [.34, -.34]) k.at(-.1, .06, z, () => k.plate(rect(.76, .15), .04, { b: .015 })); k.at(.6, .02, 0, () => A.brick(k, .09, .09, .96)) })
      k.one(() => { for (const [z, y] of [[3.12, 1.86], [2.62, 1.4], [.82, 1.36], [.82, 2.22], [.1, 1.72], [-.6, 1.36], [-.6, 2.26]]) A.on(k, [SIDE + .09, y, z], [1, 0, 0], () => k.lathe([[.1, 0], [.085, .05], [.045, .07], [.03, .12], [0, .12]], { n: 7 })) }); domes(k, [[4.4, 1.58], [3.9, 2.2], [-4.4, 1.5], [-4.4, 2.2], [-4.86, 1.4]], .06)
    } else {
      // one thick plate, with the round door that hangs on two hinges on its front edge; a slanted edge where it meets the arm in front
      k.at(SIDE + .02, 0, 0, () => A.prism(k, thick, { w: .1, b: .03 })); id.side[s] = k.piece; A.on(k, [SIDE + .07, 1.84, 2.19], [1, 0, 0], () => {
        k.lathe([[.47, 0], [.47, .02], [.44, .05], [0, .05]], { n: 20, hi: [1] }); k.at(.58, .03, 0, () => A.brick(k, .13, .08, .84)); for (const z of [.2, -.2]) { k.at(.2, .05, z, () => { k.plate(rect(.6, .15), .06, { b: .02 }); k.one(() => { for (const x of [-.2, 0]) k.at(x, .06, 0, () => k.lathe([[.045, 0], [0, .04]], { n: 5 })) }) }); k.at(.54, .08, z, () => A.brick(k, .13, .13, .22)) } })
      domes(k, [[3.2, 1.5], [1.2, 2.2], [1.2, 1.4], [-.6, 1.4], [-3.95, 1.4], [-3.95, 2.2]].map(([z, y]) => [z, y, SIDE + .07]), .055)
    }
  })
  return id
}
/** The armoured air inlets on both sides. */
export function airInlets(k, { z0 = -3.85, z1 = -1.2 } = {}) {
  k.mirror(() => {
    pull(k, [[SIDE - .02, 2.12], [2.66, 2.12], [2.7, 2.78], [2.62, 2.9], [SIDE - .02, 2.94]], z0 + .08, z1 - .08); pull(k, [[SIDE - .02, 1.68], [2.5, 1.68], [2.76, 1.86], [2.76, 2.2], [2.6, 2.28], [SIDE - .02, 2.28]], z0, z1); k.at(2.61, 2.285, (z0 + z1) / 2, () => A.brick(k, .14, .02, z1 - z0 - .24, { m: 'ink' }))
    k.one(() => { for (let i = 0; i < 3; i++) A.on(k, [2.685, 2.54, lerp(z0, z1, (i + .5) / 3)], [1, -.06, 0], () => k.plate(rect(.72, .36), .03, { b: .01 })) }); k.one(() => { for (const t of [.06, .94]) for (const y of [1.94, 2.12]) A.on(k, [2.76, y, lerp(z0, z1, t)], [1, 0, 0], () => k.lathe([[.05, 0], [0, .05]], { n: 5 })) })
  })
}
const CURVE = [[3.4, ROOF], [4.4, ROOF + .04], [5.2, ROOF + .03], [5.76, 2.62], [6.1, 2.22], [6.2, 1.78]], TAIL = [[-4.3, ROOF], [-5.6, ROOF], [-6.12, 2.68], [-6.46, 2.3], [-6.56, 1.88]]
/**
 * The guards over the tracks, in ribbed plates. front: 'full' (round fenders over the front wheels), 'half' (they were often torn off: a straight plate stands beside the track up to the wheel) or 'none'. from, to: how far the plates over the top run. tail: the round fenders behind.
 */
export function trackGuards(k, { front = 'full', from = 3.4, to = -4.3, tail = true, ribs = true } = {}) {
  k.mirror(() => {
    pull(k, [[IN + .06, ROOF - .05], [IN + .06, ROOF], [SIDE + .02, ROOF], [SIDE + .06, ROOF - .04], [SIDE + .06, ROOF - .24], [SIDE + .02, ROOF - .24], [SIDE + .02, ROOF - .05]], to, from)
    if (ribs) k.one(() => { const n = Math.round((from - to) / .52); for (let i = 1; i < n; i++) k.at((IN + SIDE) / 2 + .05, ROOF + .012, lerp(from, to, i / n), () => A.brick(k, SIDE - IN - .06, .05, .05)) })
    if (front === 'full') {
      // the bent sheet over the wheel, a plate on each side that covers it down to the hull, with the half-moon window through which mud is cleared, a strip along the edge, and the rubber flap that hangs from it
      bent(k, CURVE, IN + .04, SIDE + .06, .05, { soft: true }); const LOW = [[6.2, 1.78], [5.3, 1.26], [4.7, 1.16], [3.9, 1.3], [3.4, 2.3]], X = SIDE + .05
      k.at(X, 0, 0, () => A.prism(k, [...CURVE, ...LOW.slice(1)], { w: .05, b: 0 })); k.at(IN + .06, 0, 0, () => A.prism(k, [...CURVE, [5.86, 1.76], [5.5, 2.12], [5.0, 2.36], [4.2, 2.44], [3.4, 2.46]], { w: .05, b: 0 }))
      A.on(k, [X + .03, 2.3, 4.08], [1, 0, 0], () => { const R = .52, P = Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + i / 8 * PI; return [Math.sin(a) * R, Math.cos(a) * .36 - .1] }); k.plate(P, .012, { m: 'ink', b: 0 }); k.one(() => { for (let i = 0; i < 8; i++) { const [a, b] = [P[i], P[i + 1]]; k.tube([[a[0], .015, a[1]], [b[0], .015, b[1]]], .022, { n: 4 }) } }) })
      k.at((IN + SIDE) / 2 + .05, 1.8, 6.2, () => A.brick(k, 1.32, .08, .08)); k.tube([[X + .02, 1.8, 6.2], [X + .02, 1.27, 5.3]], .04, { n: 5 })
      for (const m of ['rubber']) { skin(k, [[[IN + .08, 1.76, 6.2], [SIDE + .06, 1.76, 6.2], [SIDE + .06, 1.76, 6.14], [IN + .08, 1.76, 6.14]], [[IN + .1, 1.2, 6.24], [SIDE + .06, 1.2, 6.24], [SIDE + .06, 1.2, 6.18], [IN + .1, 1.2, 6.18]]].reverse(), { m }); k.at(X, 0, 0, () => A.prism(k, [[6.2, 1.76], [6.24, 1.2], [5.5, 1.1], [5.32, 1.24]], { w: .04, b: 0, m })) }
      k.one(() => { for (const x of [1.35, 2.2]) for (const [z, y] of [[4.5, ROOF + .04], [5.3, ROOF]]) k.at(x, y + .04, z, () => A.brick(k, .06, .1, .12)) })
    }
    if (front === 'half') { k.at(SIDE + .04, 0, 0, () => A.prism(k, [[from, ROOF], [4.72, ROOF - .02], [4.7, 2.22], [3.76, 2.2], [2.9, 2.56], [from - .6, 2.6]], { w: .05, b: 0 })); k.at(IN + .06, 0, 0, () => A.prism(k, [[from, ROOF], [4.5, ROOF - .02], [4.46, 2.3], [from, 2.5]], { w: .05, b: 0 })); k.at(IN + .1, ROOF - .03, (from + 4.5) / 2, () => A.brick(k, .14, .05, 4.5 - from)) }
    if (tail) { bent(k, [...TAIL].reverse(), IN + .16, SIDE + .06, .05, { soft: true }); k.at(SIDE + .04, 0, 0, () => A.prism(k, [...TAIL, [-6.4, 1.76], [-6.0, 1.9], [-5.6, 2.36], [-4.3, 2.4]], { w: .05, b: 0 })); k.at((IN + SIDE) / 2 + .11, 1.9, -6.55, () => A.brick(k, 1.14, .08, .07)) }
  })
}
/** On the front plate: the driver's port on the right (a square flap, on the late hull a round plug on a hinge), on the left a machine gun ('mg'), or nothing, when flameNozzle() goes there. slide: the sliding hatch of the AVRE over the man who loads. */
export function churchillFront(k, { late = false, gun = 'mg', slide = false } = {}) {
  const Z = 3.32
  if (late) {
    A.on(k, [-.36, 2.5, Z], [0, 0, 1], () => { k.lathe([[.29, 0], [.29, .03], [.24, .05], [.21, .05]], { n: 16, hi: [1] }); k.lathe([[.22, .03], [0, .03]], { n: 16, m: 'glass' }) })
    // the plug stands open beside it
    k.at(-.8, 2.5, Z + .22, () => { k.lathe([[.2, -.2], [.24, -.14], [.24, .12], [.2, .2], [0, .22]], { axis: 'z', n: 14, hi: [3] }); k.at(-.2, 0, -.14, () => A.brick(k, .24, .36, .1)) })
    A.on(k, [.5, 2.46, Z], [0, 0, 1], () => { k.lathe([[.34, 0], [.34, .07], [.31, .1], [.2, .1], [.2, .06]], { n: 18, hi: [1] }); k.one(() => ring(8, a => k.at(Math.sin(a) * .265, .1, Math.cos(a) * .265, () => k.lathe([[.034, 0], [0, .04]], { n: 4 })))); k.lathe([[.2, .04], [.17, .14], [0, .18]], { n: 10, soft: true }) })
  } else {
    A.on(k, [-.5, 2.48, Z], [0, 0, 1], () => { k.plate(rect(.78, .5), .06, { b: .02 }); k.at(.02, .06, 0, () => { k.plate(rect(.56, .4), .1, { b: .03 }); k.at(0, .1, .02, () => A.brick(k, .4, .05, .1, { m: 'ink' })); k.at(0, .12, .13, () => A.brick(k, .5, .08, .06)) }); for (const z of [.14, -.14]) k.at(.36, .1, z, () => A.brick(k, .16, .1, .12)) })
    A.on(k, [.52, 2.46, Z], [0, 0, 1], () => { k.at(0, .012, 0, () => A.brick(k, .62, .02, .46, { m: 'ink' })); k.one(() => { for (const s of [1, -1]) { k.at(s * .34, .05, 0, () => A.brick(k, .08, .1, .56)); k.at(0, .05, s * .25, () => A.brick(k, .7, .1, .07)) } }); k.lathe([[.2, 0], [.17, .12], [0, .16]], { n: 14, soft: true }) })
    k.one(() => { for (const x of [-1.0, 0, 1.02]) for (const y of [2.32, 2.66]) A.on(k, [x, y, Z], [0, 0, 1], () => k.lathe([[.055, 0], [0, .05]], { n: 6 })) })
  }
  if (gun === 'mg') k.at(.5, 2.46, Z + .12, () => { A.brick(k, .2, .16, .28); k.lathe([[.06, .1], [.06, .42], [.045, .44], [.045, .66], [0, .66]], { axis: 'z', n: 8, m: 'frame', hi: [1] }) })
  // the roof in front of the turret: periscopes and the two hatches with double doors
  for (const x of late ? [-.86, -.18, .56] : [-.7, .62]) k.at(x, ROOF, 2.98, () => { k.lathe([[.17, 0], [.17, .05], [.13, .07]], { n: 12, hi: [1] }); A.prism(k, [[-.1, .04], [.12, .04], [.16, .24], [-.1, .26]], { w: .24, b: .02 }); k.at(0, .16, .15, () => A.brick(k, .17, .1, .03, { m: 'glass' })) })
  k.at(.2, ROOF, 2.74, () => k.lathe([[.2, 0], [.22, .05], [.27, .06], [.27, .1], [.16, .15], [0, .16]], { n: 16, hi: [3] })); k.mirror(s => k.at(.6, ROOF, 2.24, () => { if (slide && s > 0) { k.at(0, 0, -.1, () => { k.one(() => { for (const x of [.42, -.42]) k.at(x, .05, 0, () => A.brick(k, .09, .1, 1.0)) }); k.at(0, .03, .14, () => k.plate(rect(.8, .62, .05), .09, { b: .03 })); k.at(0, .12, .3, () => A.handle(k)) }); return } k.plate(rect(.98, .74), .04, { b: .015 }); for (const s of [1, -1]) k.at(s * .24, .04, 0, () => { k.plate(rect(.44, .64), .05, { b: .02 }); k.at(0, .05, .12, () => A.handle(k, .18, .08)) }) }))
}
/** The flame gun of the Crocodile, in the place of the hull's machine gun: an armoured hood, open in front, with the short nozzle inside, that looks a little down. Stands at FLAME. */
export function flameNozzle(k) {
  k.lathe([[.19, -.06], [.17, .04], [.12, .1], [.12, .2]], { axis: 'z', n: 12, m: 'frame' }); let m
  k.at(0, 0, .1, () => {
    // the hood: a roof that falls to the front, two cheeks, open in front and below
    A.prism(k, [[-.06, .2], [.1, .28], [.54, .1], [.52, .04], [.1, .21], [-.06, .13]], { w: .36, b: .015 })
    for (const s of [1, -1]) k.at(s * .16, 0, 0, () => A.prism(k, [[-.06, .16], [.1, .25], [.52, .08], [.5, -.24], [.2, -.26], [-.04, -.1]], { w: .05, b: .012 })); k.at(0, -.22, .26, () => A.brick(k, .3, .05, .3)); k.at(0, -.04, .2, () => A.brick(k, .28, .34, .04, { m: 'ink' }))
    k.at(0, -.06, .2, () => { k.lathe([[.1, 0], [.1, .16], [.075, .18], [.075, .33], [.045, .33]], { axis: 'z', n: 12, m: 'metal', hi: [3] }); k.lathe([[.045, .33], [0, .3]], { axis: 'z', n: 8, m: 'ink' }) }); m = [0, -.1, .66]
  }, [.12, 0, 0]); return { mouth: [m] }
}
export const FLAME = [.5, 2.46, 3.42]
/** The joint for the trailer: an armoured housing on the back plate, the thick jointed pipe for the fuel, and the hook. */
export function trailerJoint(k) {
  A.prism(k, [[-6.1, 2.72], [-6.5, 2.66], [-6.62, 2.5], [-6.58, 2.16], [-6.3, 2.02], [-6.0, 2.02]], { w: .84, b: .04 }); k.at(0, 2.38, -7.12, () => { k.lathe([[.17, 0], [.17, .12], [.23, .14], [.23, .24], [.19, .26], [.19, .4], [.25, .42], [.25, .56]], { axis: 'z', n: 14, m: 'frame', hi: [2, 6] }) }); k.mirror(() => k.at(.32, 2.36, -6.66, () => A.brick(k, .1, .3, .3)))
}
/** What the engineers welded on: the heavy fittings on both sides that carried bridges, bundles and bobbins, sockets and hooks. */
export function avreFittings(k) {
  k.mirror(() => {
    k.at(SIDE + .17, 0, 0, () => A.prism(k, [[3.42, 1.78], [3.36, 2.12], [2.72, 2.46], [2.72, .84], [2.92, .78]], { w: .1, b: .025 })); k.at(SIDE + .24, 1.62, 2.66, () => A.brick(k, .4, 1.68, .1)); k.one(() => { for (const y of [2.1, 1.74, 1.36]) A.on(k, [SIDE + .22, y, 2.98], [1, 0, 0], () => { k.lathe([[.12, 0], [.12, .04], [.07, .04]], { n: 10 }); k.lathe([[.075, .02], [0, .02]], { n: 8, m: 'ink' }) }) })
    A.on(k, [SIDE + .09, 1.74, .2], [1, 0, 0], () => { k.plate(rect(.56, .82), .1, { b: .025 }); k.at(0, .1, .16, () => A.brick(k, .3, .12, .2)); k.at(0, .1, -.26, () => { k.lathe([[.14, 0], [.14, .3], [.1, .3]], { n: 12, hi: [1] }); k.lathe([[.1, .29], [0, .26]], { n: 10, m: 'ink' }) }) })
    A.on(k, [SIDE, 2.06, -4.5], [1, 0, 0], () => { k.plate(rect(.4, .5), .08, { b: .02 }); k.at(0, .1, .06, () => A.shackle(k, { w: .2, l: .36, r: .045 })) })
  })
}
/** The nose: towing eye, shackles and bolts, the lamps. late: smooth, with a bent handle in the middle. */
export function churchillNose(k, { late = false } = {}) {
  const N = (x, y, fn, up) => A.on(k, [x, y, 5.06], [0, -.09, 1], fn, up)
  if (late) N(.02, 1.42, () => k.tube([[0, 0, .22], [0, .14, .2], [0, .17, 0], [0, .14, -.2], [0, 0, -.22]], .045, { n: 6, step: 2 })); else { N(0, 1.4, () => { k.plate([[-.15, -.2], [.15, -.2], [.15, .06], [.07, .22], [-.07, .22], [-.15, .06]], .06, { b: .02 }); for (const s of [1, -1]) k.at(s * .08, .13, -.02, () => A.brick(k, .05, .18, .26)) }); k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .26, 1.85 + .012, 4.7, () => k.lathe([[.04, 0], [0, .045]], { n: 5 })) }) }
  if (!late) k.one(() => k.mirror(() => N(.96, 1.36, () => k.lathe([[.1, 0], [.09, .04], [.05, .08], [0, .09]], { n: 9 }))))
  k.mirror(() => { A.on(k, [IN + .02, 1.76, 5.22], [0, -.45, 1], () => k.at(0, .04, 0, () => A.shackle(k, { w: .2, l: .34, r: .042 }))); k.at(.98, 2.12, 4.34, () => { k.at(0, -.1, -.02, () => A.brick(k, .08, .24, .08)); k.at(0, .08, 0, () => { k.lathe([[0, -.16], [.09, -.14], [.15, -.04], [.15, .08], [.12, .1]], { axis: 'z', n: 12, hi: [3] }); k.lathe([[.13, .08], [0, .09]], { axis: 'z', n: 12, m: 'glass' }) }) }) })
  k.at(0, 2.0 - .02, 4.2, () => A.brick(k, 2.1, .05, .06), [.26, 0, 0])
}
/** The engine deck: the long covers, the two exhausts behind the turret, the grating and the fan cover at the back. */
export function churchillDeck(k, { rack = true } = {}) {
  const Y = 2.78
  k.mirror(() => { k.at(.54, Y, -3.3, () => { k.plate(rect(1.02, 2.3), .05, { b: .02 }); for (const z of [.7, -.7]) k.at(.1, .05, z, () => A.handle(k)); k.one(() => { for (const z of [-.9, -.3, .3, .9]) k.at(.42, .05, z, () => A.brick(k, .14, .07, .16)) }) })
    // the exhaust: a pipe with two clamped joints and its branches from the engine, then the wide silencer that ends open over the grating
    k.at(.4, Y + .23, 0, () => { k.lathe([[.1, -2.95], [.1, -1.75]], { axis: 'z', n: 9, m: 'frame' }); for (const z of [-2.02, -2.6]) { k.lathe([[.1, z - .07], [.16, z - .06], [.16, z + .06], [.1, z + .07]], { axis: 'z', n: 9, m: 'metal' }); k.at(.05, -.13, z + .24, () => k.lathe([[.1, -.12], [.08, .1]], { n: 7, m: 'frame' })) } k.lathe([[.12, -4.42], [.17, -4.42], [.17, -3.02], [.13, -2.92], [.1, -2.9]], { axis: 'z', n: 14, m: 'frame', hi: [1] }); k.lathe([[0, -4.4], [.13, -4.4]], { axis: 'z', n: 12, m: 'ink' }); for (const z of [-3.3, -4.1]) k.at(0, -.14, z, () => A.brick(k, .38, .14, .07)) }) })
  k.at(0, Y, -4.86, () => A.louvre(k, 2.0, .72, { n: 5, cross: 3, rim: .1 })); k.at(0, Y, -5.62, () => { k.plate(rect(1.9, .62), .05, { b: .02 }); k.mirror(() => k.at(.5, .05, 0, () => A.roundHatch(k, .16, { grip: false, hinge: null }))) })
  // the rack for bedding and tools at the back
  if (rack) { k.one(() => { for (const x of [-1, 1]) k.at(x, Y + .16, -5.3, () => A.brick(k, .05, .16, 1.3)); k.at(0, Y + .16, -5.95, () => A.brick(k, 2.05, .16, .05)) }); k.at(0, Y + .05, -5.62, () => A.bedroll(k, 1.7, .19)) }
}
/** The back: the slanted plates, the eyes on the ends of the side boxes, the towing gear. */
export function churchillStern(k) {
  A.on(k, [0, 2.3, -6.18], [0, .12, -1], () => { k.one(() => { for (const x of [-.98, -.5, .5, .98]) for (const z of [.26, -.22]) k.at(x, .01, z, () => k.lathe([[.045, 0], [0, .045]], { n: 5 })) }) })
  k.at(0, 1.8, -6.12, () => { k.at(0, 0, -.06, () => A.brick(k, .5, .34, .24)); k.at(0, .02, -.3, () => { A.brick(k, .2, .22, .3); k.at(0, 0, -.18, () => k.lathe([[.07, -.06], [.15, -.06], [.15, .06], [.07, .06], [.07, -.06]], { n: 12, m: 'metal' })) }) })
  k.mirror(() => { A.on(k, [IN + .02, 2.42, -6.3], [1, 0, 0], () => k.at(0, .07, 0, () => k.lathe([[.11, 0], [.09, .02], [0, .02]], { n: 10, m: 'metal' }))); k.one(() => { for (const x of [.2, .34]) k.at(x, 2.5, -6.2, () => A.brick(k, .05, .3, .1)) }) })
}
/** The rusty towing cable along the side, as they all carried it. Its front end hangs beside the door, it runs over the door and then down to the back. late: longer. */
export const sideCable = (k, { late = false, side = 1 } = {}) => k.at(0, 0, 0, () => A.cable(k, (late ? [[2.5, 1.96, 3.3], [2.52, 2.26, 2.92], [2.56, 2.44, 2.2], [2.54, 2.36, 1.3], [2.5, 2.06, .3], [2.5, 1.7, -.7], [2.5, 1.46, -1.7], [2.5, 1.34, -2.9], [2.5, 1.32, -4.0]] : [[2.54, 1.42, 3.0], [2.56, 1.86, 2.52], [2.62, 2.22, 1.7], [2.58, 2.14, .6], [2.54, 1.78, -.4], [2.54, 1.52, -1.3], [2.52, 1.5, -4.2]]), { r: .042, m: 'metal' }), [0, 0, 0], [side, 1, 1])
/** Three spare links upright on the side. z: where. */
export const sideLinks = (k, z = .3, x = SIDE + .06, link = churchillLink) => A.on(k, [x, 1.86, z], [1, 0, 0], () => A.spareTrack(k, 3, link, .82, .32))

// ---------------------------------------------------------------- turrets. y = 0 is the ring; the gun turns at y = .68
/**
 * A cast turret out of rings of corners from low to high, round everywhere, with a real window for the gun. half: its outline [[x, z]...] of the left side, from the edge of the window to the middle of the back; rows: [[y, how large], ...]; the window lies between the rows open[0] and open[1]. slope(z): how much lower the roof is there. crisp: the roof is a separate flat plate.
 */
export function casting(k, half, rows, { open = [1, 2], deep = .34, slope = () => 0, crisp = false, at = -.05, m = 'main' } = {}) {
  const O = both(half), n = O.length, R = rows.map(([y, q], i) => O.map(([x, z]) => [x * (Math.abs(x) <= half[0][0] + 1e-6 && z > 0 ? 1 : q), y - slope(z) * y / rows[rows.length - 1][0], (z - at) * q + at])), F = []
  const quad = (a, b, c, d, N, out) => { if (dot(cross(sub(c, a), sub(d, b)), out) < 0) { [a, b, c, d] = [d, c, b, a]; N = [...N].reverse() } k.quad(a, b, c, d, N) }
  for (let i = 0; i + 1 < R.length; i++) F.push(O.map((_, j) => { const a = R[i][j], b = R[i][(j + 1) % n], c = R[i + 1][(j + 1) % n], d = R[i + 1][j]; let N = unit(cross(sub(c, a), sub(d, b))); const e = sub(mean([a, b, c, d]), [0, mean([a, c])[1] - .1, at]); if (dot(N, e) < 0) N = N.map(x => -x); return { P: [a, b, c, d], N } }))
  const soft = (i, j) => { const v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) { const f = F[a]?.[(b + n) % n]; if (f) f.N.forEach((x, q) => { v[q] += x }) } if (i === R.length - 1 && !crisp) v[1] += 2.5; return v }
  const last = R[R.length - 1], id = k.piece + 1
  k.one(() => {
    A.begin(k, m)
    F.forEach((r, i) => r.forEach((f, j) => { if (j === n - 1 && i >= open[0] && i < open[1]) return; quad(...f.P, [soft(i, j), soft(i, j + 1), soft(i + 1, j + 1), soft(i + 1, j)], f.N) }))
    const c = [0, mean(last)[1] + (crisp ? 0 : .03), mean(last)[2]], up = [0, 1, 0]
    // the roof in bars from left to right, so that a slope in it stays flat
    const L = last.map((p, i) => [p, i]).filter(([p]) => p[0] >= -1e-6); for (let i = 0; i + 1 < L.length; i++) { const [a, ia] = L[i], [b, ib] = L[i + 1], pa = [-a[0], a[1], a[2]], pb = [-b[0], b[1], b[2]], w = crisp ? unit(cross(sub(pb, a), sub(pa, b))).map((v, _, l) => v * Math.sign(l[1] || 1)) : null, N = crisp ? [w, w, w, w] : [soft(R.length - 1, ia), soft(R.length - 1, ib), soft(R.length - 1, ib).map((v, q) => (q ? v : -v)), soft(R.length - 1, ia).map((v, q) => (q ? v : -v))]; if (Math.abs(a[2] - b[2]) > 1e-4) quad(a, b, pb, pa, N, up) }
    // the sides of the window
    const x = half[0][0], lo = R[open[0]][0], hi = R[open[1]][0], z = lo[2] - deep, w = (a, b, c2, d, N) => quad(a, b, c2, d, [N, N, N, N], N)
    for (const s of [1, -1]) w([s * x, lo[1], lo[2]], [s * x, hi[1], hi[2]], [s * x, hi[1], z], [s * x, lo[1], z], [-s, 0, 0]); w([-x, lo[1], lo[2]], [x, lo[1], lo[2]], [x, lo[1], z], [-x, lo[1], z], [0, 1, 0]); w([-x, hi[1], hi[2]], [x, hi[1], hi[2]], [x, hi[1], z], [-x, hi[1], z], [0, -1, 0])
  })
  k.at(0, (R[open[0]][0][1] + R[open[1]][0][1]) / 2, R[open[0]][0][2] - deep + .01, () => A.brick(k, half[0][0] * 2, R[open[1]][0][1] - R[open[0]][0][1], .02, { m: 'ink' }))
  return id
}
const PLAN4 = [[.46, 1.6], [.84, 1.6], [1.1, 1.52], [1.26, 1.28], [1.4, .5], [1.46, -.4], [1.41, -1.1], [1.2, -1.52], [.74, -1.7], [0, -1.74]], PLAN7 = [[.46, 1.68], [.8, 1.68], [1.02, 1.59], [1.12, 1.36], [1.42, .2], [1.5, -.5], [1.42, -1.1], [1.16, -1.6], [.8, -1.72], [0, -1.74]]
/** The cast turret of the Churchill IV: round shoulders everywhere. */
export const turret4 = k => { k.lathe([[1.4, -.06], [1.4, .03]], { n: 18, m: 'frame' }); return casting(k, PLAN4, [[0, .985], [.34, 1], [1.0, .985], [1.14, .95], [1.25, .87], [1.3, .74]]) }
/** The turret of the VII and VIII: cast walls that spread out at the foot, a flat roof plate that falls to the front. */
export const turret7 = k => { k.lathe([[1.44, -.06], [1.44, .03]], { n: 18, m: 'frame' }); const id = casting(k, PLAN7, [[0, 1.05], [.1, 1.04], [.24, .995], [.36, .99], [1.02, .98], [1.24, .965], [1.3, .935]], { open: [3, 4], crisp: true, slope: z => Math.max(0, z - .45) * .15 }); return id }
/** The outline of the welded turret of the III. */
export const PLAN3 = [[0, 1.3], [1.36, 1.3], [1.47, 1.12], [1.5, -1.1], [1.18, -1.62], [0, -1.62]]
/** The turret of the Churchill III (and V, with its howitzer): flat welded plates, beads of weld on the edges, the front in two cheeks beside the window. */
export function turret3(k) {
  k.lathe([[1.42, -.06], [1.42, .05]], { n: 18, m: 'frame' }); const top = z => 1.3 - Math.max(0, z - .3) * .14; let id
  k.one(() => {
    id = k.piece; A.shell(k, [A.slice(PLAN3, .02), A.slice(PLAN3, (x, z) => top(z))], { b: .045, floor: false }); const f = 1.62, bar = (x0, x1, y0, y1) => solid(k, [[x0, y0, 1.28], [x1, y0, 1.28], [x1, y0, f], [x0, y0, f]], [[x0, y1, 1.28], [x1, y1, 1.28], [x1, y1, f], [x0, y1, f]])
    bar(-1.33, -.46, .04, top(f) - .02); bar(.46, 1.33, .04, top(f) - .02); bar(-.46, .46, 1.0, top(f) - .02); bar(-.46, .46, .04, .32)
  })
  k.at(0, .66, 1.3, () => A.brick(k, .92, .72, .02, { m: 'ink' }))
  // the beads of weld
  k.one(() => k.mirror(() => { k.tube([[1.34, .06, 1.63], [1.34, top(1.62) - .04, 1.63]], .03, { n: 5 }); k.tube([[1.485, .06, 1.13], [1.485, top(1.12) - .05, 1.13]], .03, { n: 5 }); k.tube([[1.51, .06, -1.1], [1.51, 1.25, -1.1]], .03, { n: 5 }); k.tube([[1.36, top(1.62) - .02, 1.6], [1.49, top(1.1) + .0, 1.12], [1.49, 1.29, .3], [1.51, 1.29, -1.1]], .025, { n: 5, step: 1 }) }))
  return id
}
/** What lies on the roof: the commander's cupola on the left ('drum': with periscopes, 1944; 'flaps': the first one), the loader's double hatch on the right, periscopes, the fan, aerials. */
export function churchillRoof(k, { cupola = 'flaps', open = false, y = 1.3, slope = () => 0, aerials = [[-.7, -1.35, 1.5]] } = {}) {
  k.at(.6, y, -.5, () => (cupola === 'drum' ? cruiserCupola(k, { r: .7 }) : flapCupola(k, { r: .68, open })))
  k.at(-.62, y, -.5, () => { k.plate(rect(.84, 1.06, .06), .05, { b: .02 }); for (const s of [1, -1]) k.at(0, .05, s * .26, () => { k.plate(rect(.74, .48, .05), .06, { b: .025 }); k.at(.1, .06, s * .08, () => A.handle(k)); k.one(() => { for (const x of [-.24, .24]) k.at(x, .06, s * .23, () => A.brick(k, .12, .08, .11)) }) }) })
  for (const x of [-.62, .7]) k.at(x, y - slope(.72), .72, () => A.periscope(k, { s: 1.05 })); k.at(.04, y - slope(.52), .52, () => k.lathe([[.22, -.02], [.24, .05], [.31, .06], [.31, .1], [.18, .17], [0, .18]], { n: 16, hi: [3] })); k.at(0, y, -1.3, () => { k.lathe([[.05, 0], [.05, .3]], { n: 6, m: 'frame' }); k.at(0, .32, 0, () => A.brick(k, .26, .05, .1, { m: 'frame' })) })
  for (const [x, z, h] of aerials) k.at(x, y - .04, z, () => A.aerial(k, h, { r: .018 }))
}
/** The box on the back of the turret, its floor falls away to the back. */
export const turretBin = (k, { w = 1.7, z = -1.68, y = [.14, 1.12] } = {}) => { A.prism(k, [[z, y[0]], [z, y[1]], [z - .84, y[1]], [z - .84, y[0] + .34], [z - .5, y[0]]], { w, b: .035 }); k.at(0, y[1] + .01, z - .43, () => k.plate(rect(w + .06, .88), .05, { b: .02 })); k.one(() => { for (const x of [-w * .3, w * .3]) k.at(x, y[1] - .1, z - .86, () => A.brick(k, .09, .22, .05, { m: 'frame' })) }) }
/** The ports of a turret: a round one with a clamp on each side. wall(z, y): the place on it and the way it looks. */
export const sidePorts = (k, wall) => k.mirror(() => { const [p, n] = wall(-.95, .6); A.on(k, p, n, () => { k.plate(A.oblong(.36, .34, .08), .08, { b: .03 }); k.at(0, .08, .14, () => A.brick(k, .3, .08, .07)) }) })

// ---------------------------------------------------------------- guns: y = 0 is the axis, z = 0 the trunnions, 1.1 in front of the ring's middle
const block = k => { A.prism(k, [[-.14, -.32], [.16, -.32], [.32, -.14], [.32, .14], [.16, .32], [-.14, .32]], { w: .86, b: .03 }); k.at(.3, .06, .28, () => { k.lathe([[.09, 0], [.085, .1], [.05, .11]], { axis: 'z', n: 10 }); k.lathe([[.045, .08], [.045, .44], [0, .44]], { axis: 'z', n: 8, m: 'frame' }) }) }
/** The 6-pounder: slim, with a small ring as its muzzle. tip: where it ends (2.4 m in front of the middle of the turret). */
export function gun6pdr(k, { tip = 3.05 } = {}) {
  block(k); k.moving('recoil', [0, 0, .5], () => A.barrel(k, [[.2, .24], [.56, .23], [.62, .165], [1.5, .15], [tip - .34, .105], [tip - .33, .155], [tip - .02, .155], [tip, .14]], { n: 14, bore: .07 })); return { mouth: [[0, 0, tip]] }
}
/** The 75 mm with its flared brake. */
export function gun75c(k, { tip = 3.5 } = {}) {
  let e; block(k); k.moving('recoil', [0, 0, .5], () => { A.barrel(k, [[.2, .24], [.56, .235], [.62, .19], [1.6, .165], [tip - .56, .14]], { open: false, n: 14 }); e = A.brake(k, tip - .58, .14, { form: 'single', R: .23, l: .58 }) }); return { mouth: [[0, 0, e]] }
}
/** The Petard: a short, very wide mortar tube on a hinge. On its right stands a wedge of plate, highest in front; on its left is the hinge with its big bolt, below it a catch. */
export function petard(k) {
  A.prism(k, [[-.14, -.33], [.2, -.33], [.26, -.2], [.26, .2], [.2, .33], [-.14, .33]], { w: .88, b: .03 })
  k.tube([[.34, -.2, .24], [.44, -.16, .5], [.36, -.2, .86]], .04, { n: 6, m: 'metal', step: 2 })
  let tip = 2.1; k.moving('recoil', [0, 0, .9], () => {
    k.lathe([[0, .3], [.2, .3], [.24, .5], [.285, .62], [.285, tip - .03], [.27, tip], [.25, tip]], { axis: 'z', n: 22, hi: [4] }); k.lathe([[.25, tip], [.235, tip - .5], [.05, tip - .52], [.05, tip - .2], [0, tip - .18]], { axis: 'z', n: 16, m: 'ink' })
    k.at(-.35, 0, 0, () => A.prism(k, [[.3, -.02], [.34, .22], [1.12, .43], [1.2, .38], [1.14, -.16], [.5, -.18]], { w: .24, b: .025 }))
    k.at(.31, 0, 0, () => { A.prism(k, [[.24, -.12], [.3, .1], [.86, .16], [1.02, .08], [1.02, -.12], [.8, -.22]], { w: .12, b: .02 }); k.at(.06, -.02, .9, () => lx(k, [[.1, 0], [.1, .07], [.06, .08], [.06, .12], [0, .12]], { n: 8 })) })
    A.prism(k, [[.72, -.24], [1.16, -.24], [1.12, -.42], [.96, -.46], [.76, -.38]], { w: .22, b: .02 })
  })
  return { mouth: [[0, 0, tip]] }
}
/** The sign of the 79th Armoured Division: a yellow triangle on its point with the black head of a bull. */
const bullSign = (k, r, on) => painted(k, on, () => k.one(() => {
  const P = q => [0, 1, 2].map(i => [Math.sin(PI + i / 3 * PI * 2) * q, Math.cos(PI + i / 3 * PI * 2) * q]), flat = (p, y, m) => { const a = p.reduce((t, [x, z], i) => { const [u, w] = p[(i + 1) % p.length]; return t + x * w - u * z }, 0); if (a > 0) p = [...p].reverse(); A.begin(k, m); for (let i = 1; i + 1 < p.length; i++) k.tri([p[0][0], y, p[0][1]], [p[i][0], y, p[i][1]], [p[i + 1][0], y, p[i + 1][1]], [0, 1, 0]) }
  flat(P(r), .006, 'ink'); flat(P(r * .86), .01, 'glow'); k.at(0, 0, r * .12, () => { flat([[-.16, .16], [.16, .16], [.12, -.18], [0, -.36], [-.12, -.18]].map(p => p.map(q => q * r)), .014, 'ink'); for (const s of [1, -1]) flat([[s * .14, .18], [s * .4, .3], [s * .36, .1], [s * .14, .04]].map(p => p.map(q => q * r)), .014, 'ink'); flat([[-.05, .1], [.05, .1], [.08, -.2], [-.08, -.2]].map(p => p.map(q => q * r)), .018, 'accent') })
}))
/** Three upright bars on the side of a turret, for bedding and spare links. wall(z): how far out it is. roll: with a rolled canvas strapped to them. */
const sideBars = (k, wall, zs, { roll = false, y = .72, h = .66 } = {}) => { k.one(() => { for (const z of zs) A.on(k, [wall(z) + .01, y, z], [1, 0, .05], () => { A.brick(k, .07, .05, h, { foot: true }); for (const s of [1, -1]) k.at(0, .03, s * h * .46, () => A.brick(k, .11, .06, .08)) }) }); if (roll) k.at(wall(zs[1]) + .24, y + .02, (zs[0] + zs[2]) / 2, () => A.bedroll(k, Math.abs(zs[0] - zs[2]) + .5, .2), [0, PI / 2, 0]) }
/** Hangs a turret and a gun on the hull. Returns the turret's joint. */
export const crown = (rig, body, gun, tag = 'main') => { const tur = rig.node(null, [0, ROOF + .07, 0]); rig.add('turret', tur, body); const g = rig.add(tag, rig.node(tur, [0, .67, 1.1]), gun); return { tur, g } }

// Churchill IV, 1942: a cast turret with round shoulders and a long, thin 6-pounder that ends in a small ring; square doors, a pointed added plate, air boxes, and bare front wheels where the fenders were torn off. Light khaki with large dark patches, as in Tunisia and Italy.
models['uk-churchill-4'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, main: '#847b54', panel: '#4c5039' }, build(rig, u) {
  const camo = [A.bands({ width: 1.75, gap: 2.35, slant: .75, wave: 1.2, seed: 9, at: 1.1 })]
  churchillGear(rig)
  rig.add('body', null, k => {
    let id; A.coat(k, { camo }, () => { id = churchillHull(k); airInlets(k); trackGuards(k, { front: 'half', from: 3.0 }); churchillFront(k); churchillNose(k); churchillDeck(k); churchillStern(k) }); sideCable(k); sideCable(k, { side: -1 })
    A.on(k, [-.5, 1.42, 5.06], [0, -.09, 1], () => serial(k, 'T172355', .13, { on: id.nose }))
  })
  const { tur, g } = crown(rig, k => A.coat(k, { camo, off: [4, 0, 7] }, () => { turret4(k); churchillRoof(k, { cupola: 'flaps', open: true }); turretBin(k); sidePorts(k, (z, y) => [[1.42, y, z], [1, .03, -.12]]) }), k => gun6pdr(k)); rig.main = g
  return { tur }
} }

/** How far the wall of a turret is from the middle at z, from its outline. */
const wallX = (P, q, z) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; if (z <= a[1] && z >= b[1] && a[1] !== b[1]) return q * lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1])) } return q * 1.4 }

// Churchill VII Crocodile, 1944: the thick hull with a round door in each side and round fenders over the front wheels, a cast turret with a flat roof and the 75 mm gun, a stubby flame nozzle beside the driver, a jointed pipe at the back and the armoured fuel trailer on two tall tyres.
models['uk-churchill-7-crocodile'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, glow: '#f0b000' }, build(rig, u) {
  churchillGear(rig); let id
  rig.add('body', null, k => {
    id = churchillHull(k, { late: true, covered: true, thick: THICK7 }); airInlets(k); trackGuards(k); churchillFront(k, { late: true, gun: null }); churchillNose(k, { late: true }); churchillDeck(k, { rack: false }); churchillStern(k); trailerJoint(k); k.mirror(() => sideLinks(k, .35)); sideCable(k, { late: true })
    A.on(k, [0, 1.86, 4.67], [0, .966, .259], () => serial(k, 'T347848', .2, { on: id.nose, back: true }), [0, .26, -.96]); A.on(k, [-.5, 1.4, 5.06], [0, -.09, 1], () => bridgeClass(k, '40', .15, { on: id.nose })); k.mirror(s => A.on(k, [SIDE + .075, 2.12, -.64], [1, 0, 0], () => serial(k, 'T347848', .15, { on: id.side[s] })))
  })
  fuelTrailer(rig, { z: -10.5 })
  const { tur, g } = crown(rig, k => {
    turret7(k); const slope = z => Math.max(0, z - .45) * .15; churchillRoof(k, { cupola: 'drum', slope, aerials: [[-.75, -1.4, 1.5], [.2, -1.5, 1.2]] }); turretBin(k); k.mirror(() => sideBars(k, z => wallX(PLAN7, .99, z), [-.25, -.65, -1.05]))
    A.wrapMark(k, u.army, .36, (x, y) => [wallX(PLAN7, .985, .56 + x) + .01, .68 + y, .56 + x]); A.wrapMark(k, u.army, .36, (x, y) => [-wallX(PLAN7, .985, .56 + x) - .01, .68 + y, .56 + x])
  }, k => gun75c(k), 'secondary'); rig.second = g
  const f = rig.node(null, FLAME); rig.main = rig.add('main', f, k => flameNozzle(k)); rig.tick.push(o => { f.rotation.y = Math.max(-.35, Math.min(.35, o.aim ?? 0)) })
  return { tur }
} }

// Churchill III AVRE, 1944: a turret of flat welded plates with the Petard, a mortar tube as short and wide as a dustbin; tracks bare all the way round, square doors, the engineers' heavy fittings on both sides, bars for bedding on the turret and the bull's head of the 79th Armoured Division on the nose.
models['uk-churchill-3-avre'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, panel: '#4a7391', glow: '#f0b000' }, build(rig, u) {
  churchillGear(rig)
  rig.add('body', null, k => {
    const id = churchillHull(k); airInlets(k); churchillFront(k, { slide: true }); churchillNose(k); churchillDeck(k); churchillStern(k); avreFittings(k); k.mirror(() => k.at(IN + .04, 0, 0, () => A.prism(k, [[3.1, ROOF], [4.56, ROOF - .03], [4.58, 2.36], [3.5, 2.4], [3.1, 2.5]], { w: .05, b: 0 }))); A.on(k, [-.27, 1.38, 5.06], [0, -.09, 1], () => squadron(k, 'triangle', .13, { on: id.nose })); A.on(k, [-.6, 1.4, 5.06], [0, -.09, 1], () => serial(k, '1233', .13, { on: id.nose, back: 'panel' })); A.on(k, [.5, 1.46, 5.06], [0, -.09, 1], () => bullSign(k, .26, id.nose))
  })
  const { tur, g } = crown(rig, k => {
    turret3(k); const slope = z => Math.max(0, z - .3) * .14; churchillRoof(k, { cupola: 'flaps', slope }); turretBin(k, { z: -1.6 }); k.mirror(s => { A.on(k, [1.485, .66, .66], [1, 0, .013], () => A.wrapMark(k, u.army, .34)); sideBars(k, () => 1.5, [.04, -.4, -.84], { roll: s > 0 }) }); sidePorts(k, () => [[1.36, .6, -1.34], [.85, 0, -.52]])
  }, k => petard(k)); rig.main = g
  return { tur }
} }

// ================================================================ the plain Mk VII
// Its hull is that of the Crocodile, its tracks run bare. From T173250 at Duxford (both sides, front) and T252348/K on Hill 112 (front, back), with the maker's pictures of 1944 for the roof.
/** The front of the VII with the driver's round port shut: the thick plug on two straps, the ball of the machine gun in a bolted ring, tall round housings of the periscopes on the roof, a wide lid on each side. */
export function pluggedFront(k) {
  const Z = 3.32
  A.on(k, [-.42, 2.56, Z], [0, 0, 1], () => {
    k.lathe([[.3, 0], [.3, .02], [.25, .035]], { n: 22, hi: [0] }); k.lathe([[.245, .02], [.245, .17], [.22, .2], [0, .205]], { n: 22, hi: [2] })
    for (const z of [.11, -.11]) { k.at(.2, .2, z, () => A.brick(k, .4, .06, .11)); k.at(.4, .11, z, () => { A.brick(k, .13, .22, .13); k.at(0, .02, 0, () => k.lathe([[.05, -.1], [.05, .1], [0, .1]], { axis: 'z', n: 6 })) }) }
  })
  A.on(k, [.44, 2.54, Z], [0, 0, 1], () => {
    k.lathe([[.31, 0], [.31, .06], [.28, .085], [.2, .085], [.2, .05]], { n: 22, hi: [1] }); k.one(() => ring(8, a => k.at(Math.sin(a) * .25, .085, Math.cos(a) * .25, () => k.lathe([[.034, 0], [.03, .03], [0, .04]], { n: 6 })), PI / 8)); k.lathe([[.2, .05], [.185, .16], [.13, .24], [0, .26]], { n: 16, soft: true })
    // the square armour around the barrel, turned a little, its hole and the muzzle
    k.at(0, .3, -.01, () => { k.plate([[-.13, -.09], [-.06, -.15], [.13, -.13], [.14, .06], [.06, .15], [-.12, .13]], .11, { b: .025 }); k.at(.02, .11, 0, () => { k.lathe([[.06, 0], [.06, .012], [0, .012]], { n: 10, m: 'ink' }); k.lathe([[.036, 0], [.036, .22], [.02, .22]], { n: 8, m: 'frame', hi: [1] }) }) }, [.12, 0, 0])
  })
  // the edge of the roof plate, the bolted straps on both ends of the front
  k.mirror(() => { k.at(IN - .05, 2.56, Z + .02, () => A.brick(k, .1, .46, .05)); k.one(() => { for (const y of [2.4, 2.56, 2.72]) A.on(k, [IN - .05, y, Z + .045], [0, 0, 1], () => k.lathe([[.035, 0], [0, .035]], { n: 6 })) }) })
  k.mirror(() => {
    k.at(.84, ROOF, 2.92, () => { k.lathe([[.19, 0], [.17, .04], [.165, .26], [.15, .28], [.12, .28]], { n: 18, hi: [2] }); k.lathe([[.125, .24], [0, .24]], { n: 14, m: 'ink' }); k.at(0, .2, .15, () => { A.brick(k, .21, .17, .05, { m: 'ink' }); k.at(0, -.01, .02, () => A.brick(k, .16, .08, .03, { m: 'glass' })) }) })
    k.at(.6, ROOF, 2.18, () => { k.plate(rect(1.02, .82, .03), .05, { b: .02 }); k.at(0, .05, .1, () => A.handle(k, .24, .09)); k.one(() => { for (const x of [-.36, .36]) k.at(x, .06, -.4, () => A.brick(k, .22, .08, .1)) }) })
  })
  k.at(-.14, ROOF, 2.96, () => { k.lathe([[.14, 0], [.13, .1], [.1, .11]], { n: 14, hi: [1] }); k.lathe([[.1, .09], [0, .09]], { n: 12, m: 'ink' }); k.at(0, .12, 0, () => A.brick(k, .12, .1, .09)) }); k.at(.26, ROOF, 2.8, () => k.lathe([[.19, 0], [.2, .05], [.27, .06], [.27, .1], [.2, .13], [0, .15]], { n: 20, hi: [3] }))
}
/** The nose of the VII: the bead across the sloping plate, a lug with a hole in the middle, shackles beside it. */
export function heavyNose(k) {
  const N = (x, y, fn, up) => A.on(k, [x, y, 5.06], [0, -.09, 1], fn, up)
  A.on(k, [0, 1.9, 4.56], [0, .966, .259], () => { A.brick(k, 2.1, .035, .05, { foot: true }); k.one(() => { for (let i = 0; i < 12; i++) k.at((i - 5.5) * .175, .03, 0, () => k.lathe([[.018, 0], [0, .025]], { n: 4 })) }) })
  N(0, 1.44, () => { k.at(0, .1, 0, () => k.at(0, 0, 0, () => A.prism(k, [[-.11, .2], [.06, .2], [.17, .02], [.17, -.1], [.06, -.2], [-.11, -.2]], { w: .11, b: .02 }), [PI / 2, 0, 0])); for (const s of [1, -1]) A.on(k, [s * .056, .16, .03], [s, 0, 0], () => k.lathe([[.06, .004], [0, .004]], { n: 10, m: 'ink' })) })
  k.mirror(() => { A.on(k, [IN + .02, 1.76, 5.22], [0, -.45, 1], () => k.at(0, .04, 0, () => A.shackle(k, { w: .2, l: .34, r: .042 }))); })
}
/** What shows where no guards cover the track: a short bent plate under its upper run in front, bolts along the edge of the thick plate, the drip edge over the door. */
export function bareSides(k) {
  k.mirror(() => {
    bent(k, [[3.2, 2.62], [3.7, 2.57], [4.05, 2.45]], IN + .1, SIDE + .06, .04); domes(k, Array.from({ length: 11 }, (_, i) => [3.0 - i * .4, 2.47, SIDE + .07]), .04); domes(k, [[3.72, 2.02]].map(p => [...p, SIDE + .07]), .055)
    A.on(k, [SIDE + .07, 2.44, 1.98], [1, 0, 0], () => A.brick(k, .46, .07, .05, { foot: true })); A.on(k, [SIDE, 2.24, 4.5], [1, 0, 0], () => k.lathe([[.05, 0], [.05, .12], [0, .13]], { n: 8 })); A.on(k, [SIDE + .07, 1.98, 3.5], [1, 0, 0], () => k.lathe([[.05, 0], [.05, .14], [.065, .15], [0, .17]], { n: 8 }))
  })
}
const HIGH = 1.4, dip = z => Math.max(0, z - .35) * .17
/** The cast turret of the VII, taller behind than in front, with the long swellings on both sides of the window. */
export function heavyTurret(k) {
  k.lathe([[1.44, -.06], [1.44, .03]], { n: 18, m: 'frame' }); const id = casting(k, PLAN7, [[0, 1.05], [.1, 1.04], [.24, .995], [.36, .99], [1.08, .98], [HIGH - .07, .965], [HIGH, .93]], { open: [3, 4], crisp: true, slope: dip })
  k.mirror(() => k.at(.66, .73, 1.63, () => k.lathe([[.12, 0], [.115, .05], [.085, .1], [.045, .13], [0, .14]], { axis: 'z', n: 14, soft: true }), [0, 0, 0], [1, 2.7, 1]))
  // the small hooks for bedding on the walls, the clamp and the cover on the back
  k.one(() => k.mirror(() => { for (const z of [.0, -.42, -.84]) for (const y of [.52, 1.16]) A.on(k, [wallX(PLAN7, .985, z) + .005, y, z], [1, 0, .06], () => A.brick(k, .1, .05, .035, { foot: true })) }))
  A.on(k, [0, .74, -1.72], [0, 0, -1], () => { k.lathe([[.34, 0], [.33, .025], [0, .03]], { n: 22, hi: [0] }); k.at(-.06, .1, .32, () => { A.brick(k, .44, .2, .05); for (const x of [.2, -.2]) k.at(x, 0, -.06, () => A.brick(k, .05, .2, .14)) }); k.at(.84, .06, .3, () => A.brick(k, .12, .5, .22, { foot: true })); k.one(() => { for (const x of [-.86, .86]) for (const z of [-.36, .02]) k.at(x, .01, z, () => k.lathe([[.045, 0], [.045, .08], [0, .1]], { n: 7 })) }) })
  return id
}
/** The commander's cupola of the VII: a low cast ring with eight dark windows, two flat lids with their hinges, two heads of periscopes that turn. y = 0 is the roof. */
export function ringCupola(k, { r = .72, lamp = true } = {}) {
  k.lathe([[r + .08, -.02], [r + .08, .035], [r + .03, .05], [r - .04, .05]], { n: 26, hi: [1] }); k.lathe([[r - .05, .04], [r - .06, .19], [r - .1, .22], [r - .22, .22], [r - .23, .2], [0, .2]], { n: 26, hi: [2] })
  k.one(() => ring(8, a => k.at(0, .115, 0, () => k.at(0, 0, r - .06, () => { A.brick(k, .3, .085, .03, { m: 'ink' }); for (const s of [1, -1]) k.at(s * .2, 0, -.005, () => A.brick(k, .05, .15, .05)) }), [0, a, 0]), PI / 8))
  for (const s of [1, -1]) { k.at(s * .015, .2, 0, () => { k.plate(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [s * Math.sin(a) * (r - .25), Math.cos(a) * (r - .25)] }), .05, { b: .02 }); k.at(s * .2, .05, 0, () => A.handle(k, .2, .07), [0, PI / 2, 0]) }); k.one(() => { for (const z of [.17, -.17]) k.at(s * (r - .2), .24, z, () => k.lathe([[.04, -.09], [.04, .09], [0, .09]], { axis: 'z', n: 7 })) }) }
  for (const s of [1, -1]) k.at(-s * .1, .21, s * (r - .19), () => { A.prism(k, [[-.09, 0], [.1, 0], [.1, .2], [.03, .23], [-.09, .23]], { w: .3, b: .02 }); k.at(0, .15, .1, () => A.brick(k, .24, .09, .02, { m: 'glass' })) }, [0, s > 0 ? 0 : 2.6, 0])
  if (lamp) k.at(.16, .1, -r - .02, () => { k.at(0, .16, 0, () => A.brick(k, .06, .4, .06, { m: 'frame' })); k.at(0, .46, .03, () => { k.lathe([[0, -.16], [.09, -.14], [.15, -.03], [.15, .07], [.12, .08]], { axis: 'z', n: 16, m: 'frame', hi: [3] }); k.lathe([[.13, .06], [0, .07]], { axis: 'z', n: 14, m: 'glass' }) }, [0, .5, 0]) })
}
/** The roof of the VII: the edge of the plate, the cupola on the left, the loader's lid on the right, sockets of the periscopes, the flat fan, the aiming vane, the feet of the aerials. */
export function heavyRoof(k, { aerials = [[-.95, -1.2, 1.5], [.1, -1.45, 1.5]] } = {}) {
  const at = (x, z, fn) => k.at(x, HIGH - dip(z), z, fn, [z > .35 ? .168 : 0, 0, 0])
  at(.62, -.5, () => ringCupola(k)); at(-.62, -.55, () => { k.plate(rect(.94, 1.06, .05), .05, { b: .02 }); for (const s of [1, -1]) k.at(0, .05, s * .26, () => { k.plate(rect(.84, .49, .04), .05, { b: .02 }); k.at(-.02, .05, s * .06, () => A.handle(k, .24, .07)) }); k.one(() => { for (const z of [-.5, .5]) k.at(-.3, .08, z, () => A.brick(k, .2, .12, .12)) }) })
  for (const [x, z] of [[-.66, .78], [.62, .62]]) at(x, z, () => { k.lathe([[.17, -.01], [.17, .06], [.14, .08], [.12, .08]], { n: 16, hi: [1] }); k.lathe([[.125, .05], [0, .05]], { n: 12, m: 'ink' }); k.at(0, .1, .0, () => A.brick(k, .16, .12, .1)); k.at(0, .11, .052, () => A.brick(k, .12, .06, .01, { m: 'glass' })) }); at(-.02, .86, () => k.lathe([[.26, -.02], [.27, .03], [.32, .05], [.31, .09], [.2, .13], [0, .15]], { n: 22, hi: [2] }))
  // the vane for a quick aim: two light frames, one behind the other
  at(.2, .22, () => { for (const z of [.12, -.12]) k.tube([[-.11, 0, z], [-.11, .2, z], [-.05, .32, z], [.05, .32, z], [.11, .2, z], [.11, 0, z]], .016, { n: 4, m: 'frame', step: 1 }); k.at(0, .17, .12, () => A.brick(k, .02, .3, .02)); k.at(0, .015, 0, () => A.brick(k, .3, .03, .34)) })
  for (const [x, z, h] of aerials) at(x, z, () => { k.lathe([[.1, 0], [.1, .04], [.06, .06], [.06, .16]], { n: 9 }); A.aerial(k, h, { r: .018 }) }); k.one(() => { for (const [x, z] of [[.32, 1.0], [-.36, 1.06], [.86, .3]]) at(x, z, () => k.lathe([[.045, 0], [.045, .06], [0, .07]], { n: 6 })) })
}
/** A bundle of camouflage net, tied with rope. w: how long along Z, h: how high. Local X points out of the wall. */
export function netRoll(k, w = 1.5, h = .92, { m = 'trim' } = {}) {
  const S = [[-.5, .5], [-.42, .8], [-.22, .97], [.04, 1.0], [.28, .93], [.44, .74], [.5, .46]]; skin(k, S.map(([t, q], i) => Array.from({ length: 12 }, (_, j) => { const a = j / 12 * PI * 2, d = 1 + .07 * Math.sin(j * 2.4 + i * 1.7); return [Math.max(-.02, .17 + Math.cos(a) * .24 * q * d), Math.sin(a) * h / 2 * q * d, t * w] })), { m, soft: true })
  k.one(() => { for (const [t, q] of [[-.3, .92], [-.02, 1.02], [.26, .95]]) k.tube(Array.from({ length: 8 }, (_, j) => { const a = lerp(-1.75, 1.75, j / 7); return [.17 + Math.cos(a) * .265 * q, Math.sin(a) * h * .53 * q, t * w + Math.sin(a) * .07] }), .018, { n: 4, m: 'accent' }) })
}

/** The flat engine deck of the VII: long plates with handles and hinges, the exhaust pipes in two pairs that end in a flat, bent mouth, the raised outlet grating at the back. */
export function heavyDeck(k) {
  const Y = 2.78
  k.mirror(() => {
    k.at(.56, Y, -2.72, () => { k.plate(rect(1.08, 1.62), .035, { b: .012 }); for (const z of [.52, -.52]) k.at(.3, .035, z, () => A.handle(k, .22, .09)) }); k.at(.56, Y, -4.28, () => { k.plate(rect(1.08, 1.42), .035, { b: .012 }); k.at(.36, .035, .1, () => A.handle(k, .22, .09)); k.at(.32, .035, -.44, () => { k.lathe([[.085, 0], [.085, .09], [.06, .1], [0, .1]], { n: 12, hi: [1] }) }) })
    k.one(() => { for (const z of [-2.1, -2.7, -3.3, -3.9, -4.5]) k.at(1.06, Y + .05, z, () => A.brick(k, .12, .06, .1)) })
  })
  // two thin pipes side by side, a clamp, the mouth that both run into
  k.mirror(() => { for (const x of [.24, .46]) k.at(x, Y + .13, 0, () => k.lathe([[.052, -4.32], [.052, -1.9]], { axis: 'z', n: 8, m: 'metal' })); k.at(.35, Y + .1, -3.1, () => A.brick(k, .42, .1, .06, { m: 'frame' })); const O = (w, h, y, z) => oval(w / 2, h / 2, 10).map(([a, b]) => [.35 + a, Y + y + b, z]); skin(k, [O(.36, .14, .13, -4.26), O(.42, .16, .14, -4.42), O(.52, .13, .2, -4.62), O(.54, .1, .3, -4.7)], { m: 'metal', soft: true }) })
  k.at(0, Y, -5.4, () => { A.louvre(k, 2.16, .86, { n: 6, cross: 2, rim: .06, h: .13 }); k.at(0, .1, -.46, () => A.brick(k, 2.2, .24, .05)); k.mirror(() => { k.at(1.08, .09, -.2, () => A.brick(k, .06, .2, .5)); k.at(1.0, .14, .46, () => A.brick(k, .12, .14, .12, { m: 'frame' })) }) })
}
/** The back of the VII: a row of rings and bolts on the upper plate, the angle iron along its lower edge, the towing bracket in the recess below, and the ears with a hole at the ends of the side boxes, the arms behind the drive wheels. */
export function heavyStern(k) {
  A.on(k, [0, 2.4, -6.19], [0, .12, -1], () => {
    k.one(() => { for (let i = 0; i < 5; i++) k.at((i - 2) * .44, 0, .28, () => { k.lathe([[.045, 0], [.045, .03], [.025, .03], [.025, .01]], { n: 9 }) }); for (const [x, z] of [[-.98, .02], [-.98, -.24], [.98, .02], [.98, -.24], [-.5, .1], [-.5, -.14], [.56, .02], [.0, .2], [.0, .06], [0, -.16], [-.1, -.16], [.1, -.16], [.2, -.16], [-.2, -.16], [-.2, .06], [-.2, .2]]) k.at(x, 0, z, () => k.lathe([[.034, 0], [0, .04]], { n: 6 })) })
    k.at(0, .05, -.42, () => A.brick(k, 2.2, .1, .06)); k.at(0, .1, -.38, () => A.brick(k, 2.2, .03, .12)) })
  k.at(0, 1.72, -6.22, () => { A.brick(k, .26, .5, .1); k.at(0, .1, -.08, () => A.brick(k, .16, .16, .16)); A.on(k, [0, .12, -.16], [0, 0, -1], () => k.lathe([[.05, .004], [0, .004]], { n: 10, m: 'ink' })); k.at(0, -.2, -.1, () => k.lathe([[.045, -.14], [.045, .14], [0, .14]], { n: 8, m: 'metal' })) })
  k.mirror(() => {
    for (const s of [1, -1]) A.on(k, [IN + .02 + s * .072, 2.44, -6.29], [s, 0, 0], () => { k.lathe([[.12, 0], [.12, .012], [.085, .014]], { n: 14 }); k.lathe([[.088, .012], [0, .012]], { n: 12, m: 'ink' }) })
    k.at(SIDE + .06, 0, 0, () => { A.prism(k, [[-5.7, 2.34], [-5.84, 2.4], [-6.62, 1.95], [-6.64, 1.86], [-6.52, 1.86], [-5.76, 2.22]], { w: .09, b: .02 }); A.prism(k, [[-5.66, 1.7], [-5.7, 1.56], [-6.6, 1.8], [-6.64, 1.89], [-6.5, 1.92]], { w: .09, b: .02 }) }); k.one(() => { for (const [z, y] of [[-5.82, 2.31], [-5.98, 2.22], [-5.78, 1.64], [-5.94, 1.68]]) A.on(k, [SIDE + .1, y, z], [1, 0, 0], () => k.lathe([[.05, 0], [.05, .04], [0, .05]], { n: 6 })) })
  })
}
/** The gun of the VII in its shield: the bracket with the round-topped plate of the machine gun on its left, a slim barrel with a bolted collar behind the flared brake. y = 0 is its axis. */
export function heavyGun(k, { tip = 3.66 } = {}) {
  A.prism(k, [[-.14, -.34], [.12, -.34], [.24, -.16], [.24, .16], [.12, .34], [-.14, .34]], { w: .88, b: .03 }); k.at(.3, .04, .36, () => { A.prism(k, [[-.14, -.25], [.1, -.25], [.1, .2], [.04, .27], [-.08, .27], [-.14, .2]], { w: .13, b: .02 }); A.on(k, [0, .16, .1], [0, 0, 1], () => { k.lathe([[.05, 0], [.05, .02], [.03, .02]], { n: 9 }); k.lathe([[.03, .012], [0, .012]], { n: 8, m: 'ink' }) }); k.at(-.02, -.06, .1, () => k.lathe([[.034, 0], [.034, .34], [.02, .34]], { axis: 'z', n: 8, m: 'frame' })) })
  let e; k.moving('recoil', [0, 0, .5], () => { const z = tip - .62; A.barrel(k, [[.14, .23], [.3, .225], [.34, .165], [1.4, .148], [z, .118]], { open: false, n: 16 }); k.lathe([[.11, z - .12], [.165, z - .11], [.165, z - .05], [.145, z - .04], [.145, z + .02], [.165, z + .03], [.165, z + .08], [.12, z + .09]], { axis: 'z', n: 16, hi: [1, 5] }); e = A.brake(k, tip - .53, .12, { form: 'single', R: .215, l: .53 }) })
  return { mouth: [[0, 0, e]] }
}

// Churchill VII, 1944, T173250 as it stands at Duxford: the bare track runs all the way round over two long boxes, a round door in each thick side, a round plug beside the ball of the machine gun, a tall cast turret with a flat roof and long swellings beside the window, the 75 mm gun with its flared brake, a tied net on the turret.
models['uk-churchill-7'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, trim: '#6d5f45', accent: '#ebe6d6', glow: '#e8b92a' }, build(rig) {
  churchillGear(rig)
  rig.add('body', null, k => {
    const id = churchillHull(k, { late: true, thick: THICK7 }); airInlets(k, { z0: -3.8, z1: -1.02 }); bareSides(k); k.mirror(() => A.on(k, [2.5, 2.935, -2.35], [.12, 1, 0], () => A.louvre(k, .28, 2.5, { kind: 'mesh', n: 14, cross: 2, rim: .03, h: .03 }), [0, 0, 1])); pluggedFront(k); heavyNose(k); heavyDeck(k); heavyStern(k); k.mirror(() => sideLinks(k, .86, SIDE + .1, (k, w, p) => churchillLink(k, w, p, { m: 'panel', top: 'panel' })))
    A.on(k, [.6, 1.46, 5.06], [0, -.09, 1], () => serial(k, 'T173250', .16, { on: id.nose })); A.on(k, [-.62, 1.42, 5.06], [0, -.09, 1], () => { squadron(k, 'circle', .2, { on: id.nose, m: 'glow', w: .03 }); serial(k, '40', .17, { on: id.nose }) }); k.mirror(s => A.on(k, [SIDE + .075, 1.84, -.38], [1, 0, 0], () => serial(k, 'T173250', .17, { on: id.side[s] })))
  })
  const { tur, g } = crown(rig, k => { heavyTurret(k); heavyRoof(k); k.at(wallX(PLAN7, .985, -.42), .74, -.3, () => netRoll(k), [0, .02, 0]) }, k => heavyGun(k)); rig.main = g
  return { tur }
} }
