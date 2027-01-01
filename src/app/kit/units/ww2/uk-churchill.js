// The Churchill family, from museum pieces and photographs of 1942 to 1945: IV, VII Crocodile and III AVRE. z = 0 is the middle of the turret ring; 1.7 units are a metre.
// Its shape is that of no other tank: two long boxes with the tracks all around them, and a narrow hull that hangs between them. Everything here takes `late` for the thick hull of the VII and VIII (round doors), else it is the hull of the I to VI (square doors, added plates).
import { both, oval, rect } from '../../shape.js'
import { cross, dot, lerp, mean, skin, sub, unit } from '../../forms.js'
import { loop } from '../../rig.js'
import * as A from './armour.js'
import { beam, bent, painted } from './rolling.js'
import { letters } from './uk-daimler.js'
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
/**
 * Eleven small steel wheels a side under the big loop of the track, each on its own coil spring; the toothed idler in front and the drive wheel behind, both as high as the hull.
 * wheels, ends: where the small wheels and the two big ones stand (and how large these are); half, w, pitch, link: the track; brackets(k): what the wheels hang on; plain: a front wheel without holes.
 */
export function churchillGear(rig, { node, wheels = WHEELS, ends = [FRONT, REAR], half = 1.74, w = .94, pitch = .36, link = churchillLink, plain = false, brackets } = {}) {
  const R = .31, g = rig.node(node ?? null), N = wheels.length, path = loop([ends[1], ends[0]].map(([z, y, r = HUB]) => [z, y, r]).concat( [0, 1, N - 2, N - 1].map(i => [...wheels[i], R + .05]))), n = Math.round(path.length / pitch), step = path.length / n, sets = []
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
    sets.push([s, rig.chain('drive', g, n, k => { k.piece = 50; k.one(() => k.at(0, 0, 0, () => link(k, w, step), [0, 0, 0], [s, 1, 1])) }, (i, _, d) => { const [y, z, a] = path.at((i + d) / n); return [s * half, y, z, PI / 2 - a] }), 1 / step])
    turning(wheels, R, k => {
      lx(k, [[R - .02, .3], [R, .31], [R, .4], [R - .02, .42], [R - .08, .42], [R - .1, .36], [.13, .36], [.11, .45], [0, .46]], { n: 13, hi: [2, 6] }); lx(k, [[0, .3], [R - .02, .3]], { m: 'frame', n: 9 }); lx(k, [[0, -.42], [R, -.42], [R, -.32]], { n: 9 }); lx(k, [[.09, -.34], [.09, .32]], { m: 'frame', n: 5 })
    })
    for (const [e, look] of [[ends[0], plain ? big : front], [ends[1], big]]) { const q = e[2] ?? HUB; turning([e], q, q === HUB ? look : k => k.at(0, 0, 0, () => look(k), [0, 0, 0], [1, q / HUB, q / HUB])) }
  }
  // each wheel trails behind a bracket that hangs from the hull in front of it: a web with a bolted pivot, the arm back to the axle between the two discs, the coil spring above. Nothing covers the discs.
  if (brackets) rig.add('drive', g, k => { k.piece = 150; brackets(k) }); else rig.add('drive', g, k => { k.piece = 150; k.mirror(() => { for (const [z, y] of WHEELS) { const high = y > .7, pz = z + (high ? .26 : .41), py = y + (high ? .4 : .17), top = high && z > 0 ? 1.5 : 1.14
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
/** The outline of the thick side plate of the VII: upright in front, then slanting back. */
export const THICK7 = [[4.42, 1.28], [4.42, 1.76], [3.42, 2.54], [2.7, 2.58], [-4.2, 2.58], [-4.2, 1.28]]
/** The hull without its fittings: the narrow box in the middle, the two long side boxes and the arms that hold the front wheels. covered: the full fender hides the outer bearing of the front wheel. thick: the outline of the late side plate. early: the side plate of the I and II, in one piece up to the top edge, with a smooth door. well: [z behind, z in front] leaves the hull open to above between them, down to the floor. Returns the ids of the nose, front and side plates (side[1] and side[-1]), for numbers. */
export function churchillHull(k, { late = false, covered = false, thick = [[3.52, 1.1], [3.88, 2.3], [2.7, 2.58], [-4.2, 2.58], [-4.2, 1.1]], early = false, well } = {}) {
  const id = { side: {} }
  if (well) {
    const [b, f] = well, W = { w: IN * 2, b: .04 }; A.prism(k, [[f, 2.78], [f, .87], [4.3, .87], [5.02, 1.12], [5.08, 1.68], [5.02, 1.76], [3.9, 2.06], [3.3, 2.0], [2.0, 2.78]], W); id.nose = k.piece; A.prism(k, [[3.32, 2.08], [3.32, ROOF], [f, ROOF], [f, 2.08]], { w: IN * 2, b: .05 }); id.front = k.piece
    A.prism(k, [[b, .87], [b, ROOF], [-1.9, ROOF], [-1.96, 2.78], [-6.0, 2.78], [-6.1, 2.74], [-6.22, 2.1], [-6.2, 1.86], [-5.5, 1.24], [-4.4, .87]], W); k.at(0, 1.0, (b + f) / 2, () => A.brick(k, IN * 2, .26, f - b, { m: 'frame' }))
  } else {
  A.prism(k, [[3.3, 2.0], [3.9, 2.06], [5.02, 1.76], [5.08, 1.68], [5.02, 1.12], [4.3, .87], [-4.4, .87], [-5.5, 1.24], [-6.2, 1.86], [-6.22, 2.1], [-6.1, 2.74], [-6.0, 2.78], [2.0, 2.78]], { w: IN * 2, b: .04 }); id.nose = k.piece
  A.prism(k, [[3.32, 2.08], [3.32, ROOF], [-1.7, ROOF], [-1.7, 2.08]], { w: IN * 2, b: .05 }); id.front = k.piece
  }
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
    if (early) {
      k.at(SIDE + .02, 0, 0, () => A.prism(k, [[3.98, 1.5], [4.3, 1.76], [3.3, 2.26], [2.7, 2.66], [-5.0, 2.66], [-5.0, 1.16], [3.5, 1.16]], { w: .1, b: .025 })); id.side[s] = k.piece
      A.on(k, [SIDE + .07, 1.78, 1.6], [1, 0, 0], () => { k.plate(rect(1.06, 1.1), .05, { b: .02 }); for (const z of [.36, -.36]) k.at(.42, .05, z, () => { k.plate(rect(.3, .15), .035, { b: .01 }); k.at(.13, .03, 0, () => k.lathe([[.05, -.12], [.05, .12], [0, .12]], { axis: 'z', n: 6 })) }); k.at(-.42, .05, 0, () => A.brick(k, .07, .06, .16)) })
      domes(k, [...Array(12)].map((_, i) => [2.3 - i * .62, 2.56, SIDE + .07]), .032); domes(k, [...Array(12)].map((_, i) => [3.2 - i * .7, 1.26, SIDE + .07]), .032)
    } else if (!late) {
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
 * A cast turret out of rings of corners from low to high, round everywhere, with a real window for the gun. half: its outline [[x, z]...] of the left side, from the edge of the window to the middle of the back; rows: [[y, how large, how far its front draws back], ...]; the window lies between the rows open[0] and open[1]. slope(z): how much lower the roof is there. crisp: the roof is a separate flat plate.
 */
export function casting(k, half, rows, { open = [1, 2], deep = .34, slope = () => 0, crisp = false, at = -.05, m = 'main' } = {}) {
  const O = both(half), n = O.length, R = rows.map(([y, q, pull = 0]) => O.map(([x, z]) => { const Z = (z - at) * q + at; return [x * (Math.abs(x) <= half[0][0] + 1e-6 && z > 0 ? 1 : q), y - slope(z) * y / rows[rows.length - 1][0], pull ? Z - pull * Math.min(1, Math.max(0, (Z - .3) / 1.3)) : Z] })), F = []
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
/** The one port of the cast turret, on its right far back: a square flap with round corners under a small hood. The left has none. p: the place, n: the way it looks. */
export const castPort = (k, p, n) => A.on(k, p, n, () => { k.plate(A.oblong(.54, .5, .1), .05, { b: .02 }); k.at(0, .05, -.02, () => k.plate(A.oblong(.38, .34, .05), .1, { b: .03 })); k.at(0, .1, .16, () => A.brick(k, .42, .1, .07)) })
/** The one port of the welded turret: a round plug in the right wall, hardly raised. */
export const roundPort = (k, p, n) => A.on(k, p, n, () => k.plate(oval(.155, .155, 20), .022, { b: .008 }))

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
export const crown = (rig, body, gun, tag = 'main', { z = 1.1, y = .67 } = {}) => { const tur = rig.node(null, [0, ROOF + .07, 0]); rig.add('turret', tur, body); const g = rig.add(tag, rig.node(tur, [0, y, z]), gun); return { tur, g } }

// Churchill IV, 1942: a cast turret with round shoulders and a long, thin 6-pounder that ends in a small ring; square doors, a pointed added plate, air boxes, and bare front wheels where the fenders were torn off. Light khaki with large dark patches, as in Tunisia and Italy.
models['uk-churchill-4'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, main: '#847b54', panel: '#4c5039' }, build(rig, u) {
  const camo = [A.bands({ width: 1.75, gap: 2.35, slant: .75, wave: 1.2, seed: 9, at: 1.1 })]
  churchillGear(rig)
  rig.add('body', null, k => {
    let id; A.coat(k, { camo }, () => { id = churchillHull(k); airInlets(k); trackGuards(k, { front: 'half', from: 3.0 }); churchillFront(k); churchillNose(k); churchillDeck(k); churchillStern(k) }); sideCable(k); sideCable(k, { side: -1 })
    A.on(k, [-.5, 1.42, 5.06], [0, -.09, 1], () => serial(k, 'T172355', .13, { on: id.nose }))
  })
  const { tur, g } = crown(rig, k => A.coat(k, { camo, off: [4, 0, 7] }, () => { turret4(k); churchillRoof(k, { cupola: 'flaps', open: true }); turretBin(k); castPort(k, [-1.405, .48, -1.05], [-1, .03, -.07]) }), k => gun6pdr(k)); rig.main = g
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
    turret3(k); const slope = z => Math.max(0, z - .3) * .14; churchillRoof(k, { cupola: 'flaps', slope }); turretBin(k, { z: -1.6 }); k.mirror(s => { A.on(k, [1.485, .66, .72], [1, 0, .013], () => A.wrapMark(k, u.army, .32)); sideBars(k, () => 1.5, s > 0 ? [.04, -.4, -.84] : [-.24, -.56, -.88], { roll: s > 0 }) }); roundPort(k, [-1.492, .53, .1], [-1, 0, .013])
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

// ================================================================ the cast Mk IV as it fought in Italy: the NA 75 and the command tank
// Hull and turret measured on the running Mk IV at Bovington; the rest from the workshop pictures of Bone and from photographs of the 25th Tank Brigade in Italy, 1944 and 1945.
const GLYPHS = { A: '00-02-14-22-20 02-22', B: '00-04-14-23-12-02 12-21-10-00', C: '24-04-00-20', D: '00-04-14-22-10-00', E: '24-04-00-20 02-12', I: '10-14', K: '04-00 24-02-20', L: '04-00-20', N: '00-04-20-24', O: '00-20-24-04-00', R: '00-04-24-22-02-20', S: '24-04-02-22-20-00', T: '04-24 14-10', W: '04-00-12-20-24', Y: '04-12-24 12-10', o: '01-21-24-04-01 00-20', '.': '10-11', 0: '00-20-24-04-00', 1: '10-14', 2: '04-24-22-02-00-20', 3: '04-24-20-00 02-22', 4: '04-02-22 24-20', 5: '24-04-02-12-21-10-00', 6: '24-04-00-20-22-02', 7: '04-24-10', 8: '00-20-24-04-00 02-22', 9: '00-20-24-04-02-22' }
/** Painted words: every letter the Churchills wore, h high, on a surface with +Z up. on: the id of the plate below. back: a dark field behind them. bold: how thick the brush. */
export function words(k, text, h = .2, { m = 'accent', on, back, bold = .18, gap = 3.1 } = {}) {
  const u = h / 4, w = h * bold, step = gap * u, all = [...text], way = k.m.determinant() < 0 ? -1 : 1, W = all.length * step
  painted(k, on, () => k.one(() => {
    if (back) { A.begin(k, back); const a = W / 2 + h * .25, b = h * .8; k.quad([-a, .006, b], [a, .006, b], [a, .006, -b], [-a, .006, -b], [0, 1, 0]) }
    A.begin(k, m); all.forEach((c, i) => { const x0 = W / 2 - i * step - u * .55; for (const l of (GLYPHS[c] ?? '').split(' ')) { const P = l.split('-').filter(q => q).map(q => [(x0 - q[0] * u) * way, (q[1] - 2) * u]); for (let j = 0; j + 1 < P.length; j++) { const [a, b] = [P[j], P[j + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * w / 2, (b[1] - a[1]) / d * w / 2]; k.quad(...[[a[0] - e[0] - e[1], a[1] - e[1] + e[0]], [b[0] + e[0] - e[1], b[1] + e[1] + e[0]], [b[0] + e[0] + e[1], b[1] + e[1] - e[0]], [a[0] - e[0] + e[1], a[1] - e[1] - e[0]]].map(([x, z]) => [x, .014, z]), [0, 1, 0]) } } })
  }))
}
/** Flat fields of colour side by side on a surface, painted on: [[x0, x1, colour], ...], h high. */
const fields = (k, L, h, on) => painted(k, on, () => k.one(() => { for (const [a, b, m] of L) { A.begin(k, m); k.quad([a, .01, h / 2], [b, .01, h / 2], [b, .01, -h / 2], [a, .01, -h / 2], [0, 1, 0]) } }))

const PLAN4B = w => [[w, 1.66], [.94, 1.66], [1.14, 1.57], [1.25, 1.32], [1.4, .5], [1.5, -.3], [1.46, -.75], [1.1, -1.56], [.86, -1.86], [0, -1.92]]
/** The cast turret of the Mk IV: a long round shoulder in front, tight ones beside it, the back corners cut. w, open: the window for the gun. The only port is on the right, with its hood; rows of small hooks for bedding. */
export function castTurret(k, { w = .48, open = [.33, .96] } = {}) {
  k.lathe([[1.42, -.06], [1.42, .03]], { n: 20, m: 'frame' }); const P = PLAN4B(w), id = casting(k, P, [[0, .955], [.1, .99], [open[0], 1], [open[1], 1, .02], [1.11, .985, .06], [1.2, .955, .16], [1.27, .91, .34], [1.31, .84, .56]], { open: [2, 3] })
  castPort(k, [-1.31, .48, -1.09], [-.91, .03, -.41])
  const hook = (x, y, z, n) => A.on(k, [x, y, z], n, () => { for (const s of [1, -1]) k.at(0, .035, s * .05, () => A.brick(k, .09, .08, .03)); k.at(0, .07, 0, () => A.brick(k, .03, .03, .12)) })
  k.one(() => { for (const y of [.86, 1.07]) { hook(-1.03, y, -1.66, [-.8, .03, -.6]); hook(-1.36, y, -.98, [-.91, .03, -.41]) } for (const [z, x] of [[.62, 1.38], [.04, 1.46], [-.52, 1.48]]) hook(x, 1.04, z, [1, .12, z > 0 ? .12 : -.02]); for (const [z, x] of [[-.25, 1.5], [-.7, 1.47]]) hook(x, .42, z, [1, 0, -.02]) })
  return id
}
/** The box on its back: the corners below are folded in. On both its sides hangs a bottle against fire. extra: what the crew hung behind it. */
export function foldedBin(k, { extra } = {}) {
  A.prism(k, [[-1.86, .28, .86], [-1.86, 1.15, .86], [-2.84, 1.1, .86], [-2.84, .32, .58]], { b: .03 }); k.at(0, 1.15, -2.36, () => k.plate(rect(1.78, 1.02), .04, { b: .015 }), [.05, 0, 0]); k.one(() => { for (const x of [-.5, .5]) k.at(x, 1.1, -2.88, () => A.brick(k, .1, .2, .05, { m: 'frame' })) })
  k.mirror(() => k.at(.95, .56, -2.06, () => { k.lathe([[0, 0], [.07, .01], [.08, .05], [.08, .3], [.045, .37], [.04, .44], [0, .45]], { n: 9, hi: [2] }); k.at(-.06, .2, 0, () => A.brick(k, .1, .05, .2, { m: 'frame' })) })); extra?.()
}
/** The foot of an aerial: a cone of rubber ('cone') or a post with a cup on it ('post'), as on all Churchills; the rod, h high. */
export const aerialFoot = (k, h = 1.4, form = 'cone') => { const y = form === 'post' ? .46 : 0; if (y) { k.lathe([[.1, 0], [.1, .03], [.045, .04], [.045, .4]], { n: 8, m: 'frame' }); k.lathe([[.045, .38], [.11, .5], [.1, .52], [0, .52]], { n: 9, m: 'rubber' }) } else k.lathe([[.15, 0], [.15, .03], [.05, .2], [.04, .26], [0, .27]], { n: 10, m: 'rubber' }); k.lathe([[.022, y], [.012, h], [0, h]], { n: 5, m: 'frame' }) }
/** The roof of that turret: the turning ring with the commander's two flaps on the left, the loader's hatch, turned a little, on the right, two periscopes, the fan, the smoke thrower. flaps: they stand open. aerials: [x, z, height, foot]. */
export function castRoof(k, { open = true, hatch = false, aerials = [[.66, -1.3, 1.5, 'cone'], [-.66, -1.3, .95, 'post']] } = {}) {
  const y = 1.33; k.at(.7, y - .01, -.36, () => flapCupola(k, { r: .74, open }))
  k.at(-.62, y, -.42, () => {
    k.plate(A.oblong(1.14, .84, .06), .05, { b: .02 }); if (hatch) k.at(0, .05, 0, () => k.plate(rect(.94, .68), .01, { m: 'ink', b: 0 }))
    for (const s of [1, -1]) k.at(s * (hatch ? .5 : .02), .05, 0, () => k.at(s * (hatch ? 0 : .235), 0, 0, () => { k.plate(rect(.45, .7), .06, { b: .02 }); k.at(0, .06, 0, () => A.handle(k, .2, .08), [0, PI / 2, 0]) }), [0, 0, hatch ? s * -1.15 : 0])
    k.one(() => { for (const s of [1, -1]) for (const z of [-.24, .24]) k.at(s * .5, .06, z, () => A.brick(k, .2, .09, .12)) })
  }, [0, -.38 + PI / 2, 0])
  for (const [x, z] of [[-.66, .62], [.84, .62]]) k.at(x, y - .03, z, () => { k.lathe([[.26, -.02], [.26, .04], [.22, .06], [0, .06]], { n: 18, hi: [1] }); A.periscope(k, { s: 1.05 }) }, [.05, 0, 0]); k.at(.3, y - .05, .66, () => k.lathe([[.24, -.02], [.25, .03], [.3, .05], [.3, .08], [.18, .14], [0, .16]], { n: 20, hi: [3] }), [.08, 0, 0])
  k.at(-.92, y - .16, .98, () => k.lathe([[.06, -.05], [.06, .16], [.04, .16]], { n: 8 }), [.5, 0, 0]); k.at(0, y, -1.5, () => k.lathe([[.1, 0], [.09, .05], [0, .08]], { n: 10 })); for (const [x, z, h, f] of aerials) k.at(x, y - .04, z, () => aerialFoot(k, h, f))
}
/** The round plate on the hull roof over which the turret turns; it lies over the guards. */
export const turretDisc = k => k.at(0, ROOF, 0, () => k.lathe([[2.0, -.03], [2.0, .04], [1.96, .065], [1.4, .065]], { n: 40, hi: [1] }))

/** The front of the Mk IV: the driver's square flap with its slot, beside it the gun in its square opening; on the roof two tall round housings of periscopes, the fan, a wide hatch on each side whose two lids meet across. gun: 'besa' or 'browning'. open: the front lids stand up. visor: the driver's flap is swung open to his right, its glass block shows. */
export function castFront(k, { gun = 'besa', open = false, visor = false } = {}) {
  const Z = 3.32
  if (visor) A.on(k, [-.5, 2.48, Z], [0, 0, 1], () => {
    k.plate(rect(.78, .5), .06, { b: .02 }); k.at(0, .064, 0, () => A.brick(k, .52, .012, .38, { m: 'ink' })); k.one(() => { for (const s of [1, -1]) { k.at(0, .09, s * .215, () => A.brick(k, .6, .07, .05)); k.at(s * .285, .09, 0, () => A.brick(k, .05, .07, .46)) } }); for (const z of [.14, -.14]) k.at(.34, .1, z, () => A.brick(k, .12, .12, .12))
    k.at(.35, .13, 0, () => k.at(-.29, 0, 0, () => { k.plate(rect(.5, .44), .1, { b: .03 }); k.at(0, -.05, .01, () => { A.brick(k, .36, .1, .26); k.at(0, -.05, .02, () => A.brick(k, .28, .012, .15, { m: 'ink' })); k.at(0, -.056, -.01, () => A.brick(k, .24, .012, .07, { m: 'glass' })) }) }), [0, 0, -2.06])
  }); else A.on(k, [-.5, 2.48, Z], [0, 0, 1], () => { k.plate(rect(.78, .5), .06, { b: .02 }); k.at(.02, .06, 0, () => { k.plate(rect(.56, .4), .1, { b: .03 }); k.at(0, .1, .02, () => A.brick(k, .4, .05, .1, { m: 'ink' })); k.at(0, .12, .13, () => A.brick(k, .5, .08, .06)) }); for (const z of [.14, -.14]) k.at(.36, .1, z, () => A.brick(k, .16, .1, .12)) })
  A.on(k, [.52, 2.46, Z], [0, 0, 1], () => { k.at(0, .012, 0, () => A.brick(k, .62, .02, .46, { m: 'ink' })); k.one(() => { for (const s of [1, -1]) { k.at(s * .34, .05, 0, () => A.brick(k, .08, .1, .56)); k.at(0, .05, s * .25, () => A.brick(k, .7, .1, .07)) } }); k.lathe([[.2, 0], [.17, .12], [0, .16]], { n: 14, soft: true }) })
  k.one(() => { for (const x of [-1.0, 0, 1.02]) for (const y of [2.32, 2.66]) A.on(k, [x, y, Z], [0, 0, 1], () => k.lathe([[.055, 0], [0, .05]], { n: 6 })) })
  k.at(.52, 2.47, Z + .12, () => { if (gun === 'besa') { A.brick(k, .2, .16, .28); k.lathe([[.06, .1], [.06, .42], [.045, .44], [.045, .66], [0, .66]], { axis: 'z', n: 8, m: 'frame', hi: [1] }) } else browningJacket(k, .62) })
  k.mirror(() => {
    k.at(.9, ROOF, 2.98, () => { k.lathe([[.18, 0], [.17, .04], [.165, .24], [.15, .27], [0, .27]], { n: 16, hi: [2] }); k.at(0, .17, .15, () => { A.brick(k, .2, .13, .05, { m: 'ink' }); k.at(0, -.01, .02, () => A.brick(k, .15, .07, .03, { m: 'glass' })) }) })
    k.at(.6, ROOF, 2.3, () => {
      k.plate(rect(1.06, .9), .035, { b: .012 }); k.at(0, .035, -.22, () => { k.plate(rect(.94, .4), .05, { b: .018 }); k.at(0, .05, 0, () => A.handle(k, .24, .08)) })
      if (open) { k.at(0, .035, .2, () => k.plate(rect(.88, .36), .01, { m: 'ink', b: 0 })); k.at(0, .06, .42, () => { k.at(0, 0, 0, () => k.plate(rect(.94, .05), .42, { b: .015 })); k.at(0, .24, .035, () => A.brick(k, .6, .05, .03, { m: 'frame' })) }, [.3, 0, 0]) }
      else k.at(0, .035, .21, () => { k.plate(rect(.94, .4), .05, { b: .018 }); k.at(0, .05, .02, () => A.handle(k, .24, .08)) })
      k.one(() => { for (const x of [-.36, .36]) for (const z of [-.44, .42]) k.at(x, .07, z, () => A.brick(k, .2, .09, .1)) })
    })
  })
  k.at(0, ROOF, 2.92, () => k.lathe([[.2, 0], [.21, .05], [.28, .06], [.28, .1], [.18, .15], [0, .17]], { n: 20, hi: [3] })); k.at(0, 1.99, 4.02, () => A.brick(k, 2.16, .05, .05), [.26, 0, 0])
}
/** The flat box for spare glass blocks on the inner wall of the right guard, next to the driver: a lid that looks inwards, with a catch. */
export const glassBox = k => k.at(-1.085, 2.58, 4.2, () => { A.brick(k, .17, .48, .5); k.at(.09, 0, 0, () => A.brick(k, .03, .5, .52)); k.at(.11, .0, 0, () => A.brick(k, .012, .02, .5, { m: 'frame' })); k.at(.115, .02, -.12, () => A.brick(k, .03, .11, .07, { m: 'metal' })) })
/** The barrel of the .30 Browning in its jacket full of holes, along +Z. */
export const browningJacket = (k, l = .6) => { k.lathe([[.055, -.06], [.055, l * .84], [.035, l * .86], [.03, l], [0, l]], { axis: 'z', n: 9, m: 'frame', hi: [1] }); k.one(() => { for (let i = 0; i < 5; i++) for (const a of [-1.05, 0, 1.05]) k.at(Math.sin(a) * .054, Math.cos(a) * .054, .04 + i * l * .155 + (a ? .03 : 0), () => k.lathe([[.018, .004], [0, .004]], { n: 5, m: 'ink' }), [0, 0, -a]) }) }

/** On both sides of the Mk III to VI: the bent plate that leads mud off the track in front of the door, and the bolted plate behind the air box. */
export function sidePlates(k) {
  k.mirror(() => {
    k.at(SIDE + .17, 0, 0, () => A.prism(k, [[2.56, 2.46], [2.74, 2.58], [4.28, 2.12], [4.56, 1.68], [4.46, 1.6], [4.19, 2.0]], { w: .3, b: .02 }))
    k.at(SIDE + .03, 0, 0, () => A.prism(k, [[-3.98, 2.34], [-4.6, 2.34], [-4.6, 1.14], [-3.98, 1.14]], { w: .06, b: .02 })); k.one(() => { for (let i = 0; i < 7; i++) for (const z of [-4.07, -4.5]) A.on(k, [SIDE + .06, 1.24 + i * .17, z], [1, 0, 0], () => k.lathe([[.03, 0], [0, .035]], { n: 5 })); A.on(k, [SIDE + .06, 1.66, -4.28], [1, 0, 0], () => A.handle(k, .26, .07)) })
  })
}
const GX = [IN + .06, SIDE + .06]
/** The flat plates over the track, with their ribs close together. s: side, from, to: along Z. */
export function guardTop(k, s, from, to, { ribs = .36 } = {}) {
  k.at(0, 0, 0, () => { pull(k, [[GX[0], ROOF - .05], [GX[0], ROOF], [SIDE + .02, ROOF], [GX[1], ROOF - .04], [GX[1], ROOF - .24], [SIDE + .02, ROOF - .24], [SIDE + .02, ROOF - .05]], to, from); if (ribs) k.one(() => { const n = Math.max(1, Math.round((from - to) / ribs)); for (let i = 0; i <= n; i++) k.at((GX[0] + GX[1]) / 2, ROOF + .012, lerp(from - .05, to + .05, i / n), () => A.brick(k, SIDE - IN - .04, .05, .05)) }) }, [0, 0, 0], [s, 1, 1])
}
/** The front end of a guard: the smooth plate to the front wheel, its side with the slanted lower edge, the plate on the inside. fender: the round sheet over the wheel, which many crews tore off. Returns the id of that sheet. */
export function guardFront(k, s, { fender = true, from = 5.14, to = 3.4 } = {}) {
  let id; k.at(0, 0, 0, () => {
    pull(k, [[GX[0], ROOF - .04], [GX[0], ROOF + .01], [SIDE + .02, ROOF + .01], [GX[1], ROOF - .03], [SIDE + .02, ROOF - .05]], to, from); k.at(SIDE + .02, 0, 0, () => A.prism(k, [[from, ROOF - .01], [from, 2.16], [4.5, 2.16], [3.5, 2.5], [1.7, 2.58], [1.7, ROOF - .01]], { w: .05, b: 0 })); k.at(GX[0], 0, 0, () => A.prism(k, [[from, ROOF - .01], [from, 1.9], [4.5, 2.1], [3.3, 2.3], [3.3, ROOF - .01]], { w: .05, b: 0 }))
    k.one(() => { for (const x of [GX[0] + .1, GX[1] - .1]) k.at(x, ROOF + .05, from - .3, () => A.brick(k, .05, .08, .12)) })
    if (!fender) return
    const C = [[from - .04, ROOF + .02], [5.5, ROOF + .01], [5.82, 2.72], [6.06, 2.5], [6.2, 2.2], [6.24, 1.96]], X = SIDE + .06; bent(k, C, IN + .05, X, .05, { soft: true }); id = k.piece; k.at(X - .02, 0, 0, () => A.prism(k, [...C.map(([z, y]) => [z, y - .02]), [5.1, 1.5]], { w: .05, b: 0 })); k.at(GX[0], 0, 0, () => A.prism(k, [...C.map(([z, y]) => [z, y - .02]), [5.1, 1.56]], { w: .05, b: 0 }))
    k.at((IN + SIDE) / 2 + .05, 1.95, 6.25, () => A.brick(k, SIDE - IN, .07, .05)); k.tube([[X + .01, 1.95, 6.24], [X + .01, 1.5, 5.12]], .03, { n: 4 }); k.one(() => { for (const x of [1.36, 2.2]) k.at(x, ROOF + .06, 5.36, () => A.brick(k, .05, .1, .1)) })
    k.at(GX[0] - .02, 1.98, 5.2, () => k.at(0, 0, 0, () => k.lathe([[.22, 0], [.2, .07], [.13, .13], [0, .15]], { n: 14, soft: true }), [0, 0, PI / 2]))
  }, [0, 0, 0], [s, 1, 1]); return id
}

// ---------------------------------------------------------------- the American gun in the turret of the Mk IV
/** What was welded into the widened window: the plate of the Sherman's mount, turned over, a round cheek with a hook on each side of the slot, and on the left the tall slot of the machine gun. In the frame of the turret. */
export function plate75(k) {
  const y = .67, h = .82, Z = 1.6
  k.mirror(() => A.on(k, [.57, y, Z - .04], [0, 0, 1], () => k.plate([[-.31, -h / 2], [.18, -h / 2], [.27, -h / 2 + .05], [.31, -h / 2 + .14], [.31, h / 2 - .14], [.27, h / 2 - .05], [.18, h / 2], [-.31, h / 2]], .07, { b: .01 }))); for (const s of [1, -1]) k.at(0, y + s * (h / 2 - .03), Z, () => A.brick(k, .6, .08, .1))
  // the bead of weld around it
  const R = [[.74, h / 2], [.85, h / 2 - .06], [.9, h / 2 - .17]], L = [...R, ...[...R].reverse().map(([a, b]) => [a, -b]), ...R.map(([a, b]) => [-a, -b]), ...[...R].reverse().map(([a, b]) => [-a, b])]; k.one(() => k.tube([...L, L[0]].map(([a, b]) => [a, y + b, Z + .045]), .03, { n: 5, step: 1 }))
  k.mirror(() => skin(k, [[.25, 1, 1], [.35, 1, 1], [.44, .95, .92], [.51, .84, .72], [.56, .66, .42], [.59, .45, .1]].map(([x, a, b]) => [...Array.from({ length: 11 }, (_, i) => { const t = (i / 10 - .5) * PI; return [x, y + Math.sin(t) * .41 * a, Z + .02 + Math.cos(t) * .44 * b] }), [x, y + .41 * a, Z - .1], [x, y - .41 * a, Z - .1]]), { soft: true }))
  k.mirror(() => k.at(.42, y + .37, Z + .2, () => k.tube([[0, -.06, .02], [0, .06, .07], [0, .15, .04], [0, .15, -.06], [0, .05, -.1]], .026, { n: 5, m: 'frame', step: 2 })))
  A.on(k, [.745, y, Z + .032], [0, 0, 1], () => { k.plate(A.oblong(.22, .6, .09), .006, { m: 'ink', b: 0 }); k.one(() => { for (const s of [1, -1]) k.at(s * .12, .02, 0, () => A.brick(k, .03, .05, .5)) }) })
}
/** The 75 mm M3 on its roller between the cheeks: a short thick sleeve, a plain barrel without a brake, the .30 Browning on its left. y = 0 is its axis, z = 0 the trunnions, 1.5 in front of the ring's middle. tip: where it ends. */
export function gunM3(k, { tip = 3.45 } = {}) {
  k.lathe([[.49, -.24], [.51, -.22], [.51, .22], [.49, .24]], { axis: 'x', n: 26, hi: [1, 2] }); browningAt(k); k.moving('recoil', [0, 0, .5], () => { A.barrel(k, [[.4, .235], [.6, .23], [.66, .195], [.9, .185], [.92, .15], [1.6, .138], [tip, .112]], { n: 16, bore: .07 }) }); return { mouth: [[0, 0, tip]] }
}
const browningAt = k => k.at(.745, .03, .08, () => browningJacket(k, .62))
/** Four spare links upright on the side, side by side under two bars. */
export const fourLinks = (k, z, link = churchillLink) => A.on(k, [SIDE + .03, 1.84, z], [1, 0, 0], () => A.spareTrack(k, 4, link, .84, .3))

// Churchill NA 75 "Boyne", North Irish Horse, Italy, summer 1944: the round cast turret of the Mk IV with the gun of a Sherman, a plain barrel without a brake between two round cheeks with hooks; bare track between the flat guards in front and the air boxes, four spare links behind the door, its name on the air box. Light mud with black patches.
models['uk-churchill-4-na75'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, main: '#a6966c', panel: '#45453a', trim: '#8a7a58', frame: '#4a443a' }, build(rig) {
  const camo = [A.patches({ size: 2.7, cover: .36, seed: 11, long: .9 })]; churchillGear(rig)
  rig.add('body', null, k => {
    A.coat(k, { camo }, () => { churchillHull(k); airInlets(k); sidePlates(k); turretDisc(k); castFront(k, { gun: 'browning' }); churchillNose(k); churchillDeck(k, { rack: false }); churchillStern(k); for (const s of [1, -1]) { guardTop(k, s, 3.4, 1.7); guardFront(k, s, { fender: false }) } })
    k.mirror(s => { fourLinks(k, s > 0 ? .1 : .3); A.on(k, [2.762, 2.03, -2.52], [1, 0, 0], () => { if (s > 0) words(k, 'BOYNE', .21, { back: 'ink' }) }) }); sideCable(k); sideCable(k, { side: -1 })
  })
  const { tur, g } = crown(rig, k => { A.coat(k, { camo, off: [4, 0, 5.6] }, () => { castTurret(k, { w: .88, open: [.25, 1.08] }); plate75(k); castRoof(k); foldedBin(k) }) }, k => A.coat(k, { camo: [] }, () => gunM3(k)), 'main', { z: 1.5 }); rig.main = g
  return { tur }
} }

// Churchill IV of a regiment's headquarters, 51st Royal Tank Regiment, May 1944 before the Hitler Line: the diamond of the headquarters on the turret, three aerials for its two radio sets, a canvas tied over the muzzle, both front hatches and the driver's flap open, the number of the regiment in its brigade on the nose, on the left a round fender that says NOT TO BE STOWED ON DECK, on the right none.
models['uk-churchill-4-command'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, main: '#746c49', panel: '#a5372a', trim: '#9c8a62', glow: '#dcae35' }, build(rig) {
  churchillGear(rig); let id
  rig.add('body', null, k => {
    id = churchillHull(k); airInlets(k); sidePlates(k); turretDisc(k); castFront(k, { open: true, visor: true }); glassBox(k); churchillNose(k); A.on(k, [0, 1.52, 5.24], [0, -.09, 1], () => A.shackle(k, { w: .2, l: .36, r: .04 })); A.on(k, [-.53, 1.45, 5.06], [0, -.09, 1], () => serial(k, '162', .22, { on: id.nose, back: 'frame' })); churchillDeck(k, { rack: false }); churchillStern(k); trackGuards(k, { front: 'none', from: -4.0, to: -4.3, ribs: false }); sideCable(k, { side: -1 })
    for (const s of [1, -1]) { guardTop(k, s, 3.4, -4.0); const on = guardFront(k, s, { fender: s > 0 }); if (s > 0) for (const [t, y, z, ny, nz] of [['NOT TO BE', 2.61, 5.94, .737, .676], ['STOWED', 2.35, 6.13, .42, .906], ['ON DECK', 2.08, 6.22, .165, .986]]) A.on(k, [1.79, y + ny * .05, z + nz * .05], [0, ny, nz], () => words(k, t, .125, { on, bold: .2 })) }
    A.on(k, [SIDE + .15, 1.8, 1.68], [1, 0, 0], () => { k.plate(rect(.64, .5), .075, { b: .01 }); const on = k.piece; k.at(0, .075, 0, () => fields(k, [[-.3, -.1, 'panel'], [-.1, .1, 'accent'], [.1, .3, 'panel']], .46, on)) })
  })
  const { tur, g } = crown(rig, k => {
    const on = castTurret(k); castRoof(k, { open: true, hatch: true, aerials: [[.66, -1.3, 1.6, 'cone'], [-.66, -1.3, 1.05, 'post'], [-.04, -1.52, 1.45, 'cone']] }); foldedBin(k, { extra: () => k.at(-.35, .7, -3.05, () => { k.box(.62, .5, .36, { b: .03 }); k.at(0, .1, -.19, () => A.brick(k, .5, .04, .02, { m: 'frame' })) }) })
    k.mirror(() => A.on(k, [1.435, .74, .3], [1, .0, .115], () => squadron(k, 'diamond', .3, { w: .075, on, m: 'glow' }))); k.at(-.1, 1.36, .2, () => A.bedroll(k, 1.1, .13), [0, .3, 0])
  }, k => { const m = gun6pdr(k); k.moving('recoil', [0, 0, .5], () => { k.lathe([[.12, 2.5], [.14, 2.56], [.145, 2.64], [.165, 2.74], [.17, 2.98], [.155, 3.06], [0, 3.09]], { axis: 'z', n: 12, m: 'trim', soft: true }); k.lathe([[.135, 2.6], [.158, 2.625], [.135, 2.65]], { axis: 'z', n: 12, m: 'frame' }) }); return m }); rig.main = g
  return { tur }
} }

// ---------------------------------------------------------------- the recovery vehicle
const DRUM = [[0, -1.14], [.34, -1.14], [.36, -1.18], [.42, -1.16], [.42, -.52], [.445, -.5], [.445, -.44], [.42, -.42], [.42, .42], [.445, .44], [.445, .5], [.42, .52], [.42, 1.16], [.36, 1.18], [.34, 1.14], [0, 1.14]]
/** The angular fenders of flat sheets that the Churchill I and II had over all four corners; the front ones are open behind, so that the track shows. box: the flat boxes on the rear ones. Returns nothing. */
export function facetGuards(k, { box = true } = {}) {
  const X0 = 1.3, X1 = SIDE + .08, TOP = ROOF + .03, MID = (X0 + X1) / 2
  k.mirror(() => {
    bent(k, [[6.2, 2.2], [5.88, 2.6], [5.5, TOP], [4.2, TOP]], X0, X1, .045); k.at(X1 - .025, 0, 0, () => A.prism(k, [[4.3, TOP - .02], [5.5, TOP - .02], [5.87, 2.58], [6.18, 2.2], [5.47, 1.36], [5.0, 1.42], [4.3, 1.66]], { w: .05, b: 0 })); k.at(X0 + .025, 0, 0, () => A.prism(k, [[3.9, TOP - .02], [5.5, TOP - .02], [5.87, 2.58], [6.18, 2.2], [5.95, 2.1], [5.5, 2.4], [3.9, 2.5]], { w: .05, b: 0 }))
    A.on(k, [X1, 2.28, 5.44], [1, 0, 0], () => k.at(0, .012, 0, () => A.brick(k, .8, .02, .03, { m: 'ink' }))); k.at(MID, TOP + .005, 5.44, () => A.brick(k, X1 - X0 - .12, .02, .035, { m: 'ink' })); domes(k, [[5.34, 2.7], [5.34, 2.3], [5.34, 1.9], [5.56, 2.5], [5.56, 2.0], [4.44, 2.66], [4.44, 2.3], [4.44, 1.9], [4.9, 1.6], [5.3, 1.5]].map(([z, y]) => [z, y, X1]), .032); k.one(() => { for (const z of [4.5, 4.95]) k.at(X0 + .16, TOP + .03, z, () => A.brick(k, .05, .07, .2)) })
    bent(k, [[-4.9, TOP], [-5.72, TOP], [-6.68, 2.42], [-6.7, 1.58]], X0, X1, .045); k.at(X1 - .025, 0, 0, () => A.prism(k, [[-4.9, TOP - .02], [-5.72, TOP - .02], [-6.66, 2.41], [-6.68, 1.6], [-6.2, 1.24], [-5.7, 1.2], [-5.9, 1.7], [-5.6, 2.3], [-4.9, 2.4]], { w: .05, b: 0 })); k.at(X0 + .025, 0, 0, () => A.prism(k, [[-4.9, TOP - .02], [-5.72, TOP - .02], [-6.66, 2.41], [-6.68, 1.6], [-6.4, 1.6], [-6.2, 2.3], [-5.4, 2.6], [-4.9, 2.6]], { w: .05, b: 0 }))
    if (box) k.at(MID, TOP, -5.66, () => { k.at(0, .015, 0, () => A.brick(k, .84, .05, .62, { m: 'ink' })); k.at(0, .03, .0, () => k.plate(rect(.86, .64), .12, { b: .02 })); k.at(0, .14, 0, () => k.plate(oval(.05, .05, 6), .02, { b: 0 })) }, [-.1, 0, 0])
  })
}
/** The air inlets of the Churchill I and II: a tub of bent sheet with a round belly and a round front end, its lid falling outwards, a bolted plate on the outside; behind it the hole in the side through which the mud falls. */
export function tubInlets(k, { z0 = -3.9, z1 = -.6 } = {}) {
  const S = [[-.04, 1.48], [.26, 1.53], [.42, 1.72], [.47, 2.02], [.47, 2.6], [-.04, 2.8]], at = (z, w) => S.map(([x, y]) => [SIDE + (x > 0 ? x * w : x), 2.1 + (y - 2.1) * (w < 1 && y < 2.1 ? .7 + .3 * w : 1), z])
  k.mirror(() => {
    skin(k, [at(z0, 1), at(z1 - .55, 1), at(z1 - .3, .9), at(z1 - .1, .62), at(z1, .2)]); k.at(SIDE + .47, 0, 0, () => A.prism(k, [[z1 - 1.3, 2.62], [z1 - 1.0, 2.5], [z1 - 1.0, 2.14], [z1 - 1.14, 2.02], [z0 - .02, 2.02], [z0 - .02, 2.62]], { w: .07, b: .015 })); domes(k, [0, 1, 2, 3, 4, 5].map(i => [lerp(z0 + .22, z1 - 1.25, i / 5), 2.32, SIDE + .505]), .035)
    k.at(SIDE + .2, 2.08, z0 - .005, () => A.brick(k, .42, .9, .02, { m: 'ink' })); A.on(k, [SIDE + .07, 1.9, z0 - .46], [1, 0, 0], () => { k.plate(oval(.44, .3, 16), .025, { b: 0 }); k.plate(oval(.38, .24, 14), .035, { m: 'ink', b: 0 }); k.one(() => { for (const x of [-.24, -.08, .08, .24]) k.at(x, .035, .02, () => A.brick(k, .07, .03, .3, { m: 'metal' })) }) })
  })
}
/** What lies along both guards of the recovery vehicle: baulks of timber end to end in steel stirrups, outside them the draw bars. from, to: the ends; gaps: where the stirrups stand. */
export function timberRack(k, s, { from = 1.9, to = -5.24, gaps = [.27, -1.68, -3.5] } = {}) {
  const Y = ROOF + .02, H = .42, E = [from, ...gaps.slice(1), to]
  k.at(0, 0, 0, () => {
    // two baulks side by side behind, one broad baulk in front
    for (let i = 0; i + 1 < E.length; i++) { const [a, b] = [E[i] - .03, E[i + 1] + .03], l = a - b, h = H - i * .025; if (!i) k.at(1.72, Y + h / 2, (a + b) / 2, () => k.box(.92, h, l, { b: .03, m: 'trim' })); else for (const x of [1.49, 1.95]) k.at(x, Y + h / 2 + (x < 1.7 ? .012 : 0), (a + b) / 2, () => k.box(.45, h, l - (x < 1.7 ? .05 : 0), { b: .025, m: 'trim' })) }
    for (const z of gaps) { const P = [[1.22, Y - .02], [1.22, Y + H + .03], [2.2, Y + H + .03], [2.5, Y + .24], [2.5, Y - .03]]; for (let i = 0; i + 1 < P.length; i++) beam(k, [...P[i], z], [...P[i + 1], z], .11, .045, { up: [0, 0, 1], b: 0 }) }
    // the plates that close both ends, and the two bars with their holes
    k.at(1.72, Y + .2, from + .01, () => { A.brick(k, .98, .05, .05); for (const x of [-.47, 0, .47]) k.at(x, 0, 0, () => A.brick(k, .06, .42, .05)) }); k.at(1.72, Y + .2, to - .02, () => { k.at(0, .2, 0, () => A.brick(k, 1.0, .05, .06)); for (const x of [-.48, 0, .48]) k.at(x, 0, 0, () => A.brick(k, .06, .42, .06)) })
    k.at(2.37, Y + .2, from + .1, () => k.box(.3, .44, .05, { b: .015 }), [0, .3, 0]); k.at(2.33, Y + .07, (from + to) / 2, () => A.brick(k, .36, .03, from - to)); k.at(2.3, Y + .13, 0, () => k.lathe([[0, to + .1], [.055, to + .1], [.055, from - .05], [0, from - .05]], { axis: 'z', n: 6, m: 'metal' }))
    k.at(2.43, Y + .16, (from + to) / 2, () => A.brick(k, .07, .16, from - to - .1, { m: 'metal' })); k.one(() => { for (let z = from - .3; z > to + .2; z -= .44) k.at(2.468, Y + .16, z, () => A.brick(k, .01, .07, .07, { m: 'ink' })) }); k.one(() => { for (let z = from - .5; z > to + .2; z -= .8) for (const x of [1.22, 2.21]) k.at(x, Y + .12, z, () => A.brick(k, .035, .26, .05)) })
  }, [0, 0, 0], [s, 1, 1])
}
/** A chain from a to b in turned links. */
export function chainLinks(k, pts, { p = .15, r = .055, m = 'metal' } = {}) {
  k.one(() => { let i = 0; for (let j = 0; j + 1 < pts.length; j++) { const [a, b] = [pts[j], pts[j + 1]], l = Math.hypot(...sub(b, a)), n = Math.max(1, Math.round(l / p)); for (let q = 0; q < n; q++, i++) { const t = (q + .5) / n, c = a.map((v, w) => lerp(v, b[w], t)), e = unit(sub(b, a)).map(v => v * (l / n) * .62), up = i % 2 ? [.7, .1, .7] : [.7, .1, -.7]; beam(k, sub(c, e), c.map((v, w) => v + e[w]), r * 2, r * .7, { m, up, b: 0 }) } } })
}
/** Two Bren guns upright on their mount, feet on y = 0. Returns where they shoot from. */
export function twinBren(k) {
  k.lathe([[.3, 0], [.3, .05], [.09, .1], [.075, .9], [.1, .95], [.1, 1.0], [0, 1.0]], { n: 10, m: 'frame' }); k.at(0, 1.02, 0, () => A.brick(k, .36, .12, .16, { m: 'frame' })); k.tube([[-.2, 1.08, -.06], [-.2, .84, -.3], [.2, .84, -.3], [.2, 1.08, -.06]], .025, { n: 5, m: 'frame' })
  for (const x of [-.12, .12]) k.at(x, .78, 0, () => {
    k.box(.1, .62, .2, { b: .02, m: 'frame' }); k.at(0, .42, .03, () => A.brick(k, .09, .5, .15, { m: 'frame' })); k.at(0, .1, -.16, () => A.brick(k, .06, .1, .2, { m: 'frame' }), [.3, 0, 0]); k.at(0, -.5, -.02, () => k.box(.1, .42, .2, { b: .03, m: 'trim' }))
    k.at(0, 0, .05, () => k.lathe([[.05, .6], [.05, .74], [.034, .76], [.034, 1.36], [.055, 1.48], [.055, 1.5], [.03, 1.5]], { n: 7, m: 'frame' })); k.at(0, 0, -.05, () => k.lathe([[.028, .6], [.028, 1.2], [0, 1.21]], { n: 5, m: 'frame' })); k.at(0, 1.18, 0, () => A.brick(k, .05, .05, .15, { m: 'frame' }))
  })
  return [-.12, .12].map(x => [x, 2.28, .05])
}
/** The A-frame over the nose: two square legs in brackets on the edge of the nose, the head with its bolts, the chain hoist, its chains and hook, and the rope that holds it from behind. tie: where that rope ends. */
export function aFrame(k, { head = [0, 6.05, 9.1], foot = [1.0, 1.84, 4.98], tie = [.1, 3.24, 2.5] } = {}) {
  const [, y, z] = head
  for (const s of [1, -1]) {
    const f = [s * foot[0], foot[1], foot[2]], h = [s * .13, y, z], at = t => f.map((v, i) => lerp(v, h[i], t)); beam(k, f, at(1.03), .2, .24); beam(k, at(.44), at(.62), .25, .29); k.one(() => { for (const t of [.47, .59]) beam(k, at(t).map((v, i) => v - (i ? 0 : .16)), at(t).map((v, i) => v + (i ? 0 : .16)), .05, .05, { m: 'metal' }) })
    beam(k, at(-.02), at(.06), .28, .3); k.one(() => { for (const x of [-.17, .17]) k.at(f[0] + x, f[1] - .04, f[2] - .02, () => A.prism(k, [[-.16, -.12], [.14, -.16], [.12, .16], [-.06, .2]], { w: .05, b: 0 })) }); k.at(f[0], f[1] + .05, f[2], () => k.lathe([[0, -.24], [.045, -.24], [.045, .24], [0, .24]], { axis: 'x', n: 6, m: 'metal' }))
  }
  k.at(0, y + .03, z + .06, () => { for (const [v, w] of [[.0, .14], [.1, -.06], [-.12, .02]]) k.at(0, v, w, () => k.lathe([[0, -.3], [.035, -.3], [.035, .3], [0, .3]], { axis: 'x', n: 6, m: 'metal' })); k.at(0, -.02, -.02, () => A.brick(k, .1, .3, .34, { m: 'frame' })) })
  // the block under the head, then the hoist across it: the wheel for the hand chain, the drum, the bag for the slack chain
  k.at(0, y - .26, z + .1, () => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => A.brick(k, .04, .42, .22)); k.lathe([[.1, -.07], [.1, .07]], { axis: 'x', n: 9, m: 'metal' }) })
  const Y = y - .62, Z = z + .12; k.at(0, Y, Z, () => {
    k.lathe([[0, -.34], [.3, -.34], [.33, -.31], [.27, -.27], [.33, -.23], [.3, -.2], [.1, -.2], [.1, -.12], [.15, -.1], [.15, .3], [.11, .34], [0, .34]], { axis: 'x', n: 16, m: 'frame', hi: [1, 4] }); k.at(.48, -.16, 0, () => { k.lathe([[0, -.34], [.05, -.3], [.17, .1], [.18, .16], [.15, .16], [0, .05]], { n: 9, m: 'panel' }); k.at(-.06, .2, 0, () => A.brick(k, .24, .05, .06, { m: 'metal' })) })
    const low = 2.0 - Y; chainLinks(k, [[-.02, -.12, .06], [.0, low, .05]]); chainLinks(k, [[.16, -.12, -.06], [.04, low, -.03]]); chainLinks(k, [[-.27, -.28, .28], [-.26, low + .5, .22]], { r: .035, p: .13 }); chainLinks(k, [[-.27, -.28, -.28], [-.24, low + .46, -.12]], { r: .035, p: .13 }); chainLinks(k, [[-.26, low + .5, .22], [-.25, low + .32, .06], [-.24, low + .46, -.12]], { r: .035, p: .13 })
    k.at(.02, low - .1, 0, () => { A.brick(k, .12, .16, .2, { m: 'metal' }); k.tube([[0, -.05, 0], [0, -.16, 0], [0, -.26, .09], [0, -.38, .06], [0, -.4, -.05], [0, -.32, -.13]], .042, { n: 6, m: 'metal', step: 2 }) })
  })
  k.tube([[0, y - .02, z - .1], [tie[0] * .5, lerp(y, tie[1], .52) - .1, lerp(z, tie[2], .5)], tie, [tie[0], tie[1] - .18, tie[2] - .55]], .034, { n: 5, m: 'metal', step: 5 })
}
/** The open turret ring of the recovery vehicle: the raised ring, the steel rope wound around it, and the boards over it that leave a square for the crew. */
const openRing = k => {
  k.one(() => ring(24, t => { const a = [Math.sin(t) * 1.5, ROOF + .09, Math.cos(t) * 1.5], b = [Math.sin(t + PI / 12) * 1.5, ROOF + .09, Math.cos(t + PI / 12) * 1.5]; beam(k, a, b, .12, .2, { b: 0 }) }))
  const wound = (r, y, n, from, to) => k.tube(Array.from({ length: n + 1 }, (_, i) => { const t = lerp(from, to, i / n); return [Math.sin(t) * (r + .02 * Math.sin(t * 3)), y, Math.cos(t) * (r + .02 * Math.cos(t * 2))] }), .05, { n: 5, m: 'metal', step: 1 })
  wound(1.64, ROOF + .06, 26, 0, PI * 2); wound(1.75, ROOF + .06, 26, .2, PI * 2 + .2); wound(1.68, ROOF + .16, 26, .9, PI * 2 + .62); wound(1.86, ROOF + .06, 20, PI * .55, PI * 1.5)
  k.tube([[1.3, ROOF + .18, -1.0], [1.36, ROOF + .36, -.72], [1.28, ROOF + .46, -.56], [1.14, ROOF + .4, -.6], [1.16, ROOF + .24, -.84]], .05, { n: 6, m: 'metal', step: 2 })
  // the boards: behind and in front across, then one on each side
  k.at(-.06, ROOF + .24, -1.14, () => k.box(2.5, .07, .52, { b: .015, m: 'trim' })); k.at(0, ROOF + .25, 1.2, () => k.box(2.46, .07, .5, { b: .015, m: 'trim' })); for (const s of [1, -1]) k.at(s * 1.12, ROOF + .21, .05, () => k.box(.34, .07, 2.0, { b: .015, m: 'trim' }), [0, s * .03, 0])
}
/** Under the open ring: floor, two seats, a box and the drive shaft's cover, as far as light falls in. */
const crewRoom = k => {
  k.at(0, 1.24, .1, () => A.brick(k, .5, .22, 3.0, { m: 'frame' })); for (const s of [1, -1]) k.at(s * .66, 0, .7, () => { k.at(0, 1.5, 0, () => k.box(.52, .12, .5, { b: .04, m: 'rubber' })); k.at(0, 1.3, 0, () => A.brick(k, .2, .34, .2, { m: 'frame' })); k.at(0, 1.84, -.26, () => k.box(.5, .5, .1, { b: .04, m: 'rubber' }), [-.12, 0, 0]) })
  k.at(.72, 1.13, -.95, () => A.bin(k, .6, .6, .5)); k.at(-.74, 1.45, -1.0, () => { k.box(.5, .66, .56, { b: .03 }); k.at(.1, .34, 0, () => A.handle(k, .2, .06)) }); k.at(-.9, 1.9, -.1, () => k.lathe([[0, -.5], [.11, -.48], [.11, .4], [.05, .48], [0, .5]], { axis: 'z', n: 9, m: 'metal' }))
}

// Churchill ARV Mark I of the Royal Electrical and Mechanical Engineers' school at Arborfield, 23 April 1943: no turret, the crew sits under boards in the open ring with two Bren guns, timber and draw bars along both guards, a fuel drum across the back, the jib standing. What its left side carried is taken from a sister vehicle.
models['uk-churchill-arv'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, main: '#756446', trim: '#a8946b', panel: '#8f7b56', metal: '#857c6c', frame: '#3d3a33' }, build(rig) {
  churchillGear(rig)
  rig.add('body', null, k => {
    churchillHull(k, { early: true, covered: true, well: [-1.5, 1.5] }); tubInlets(k); facetGuards(k); crewRoom(k); openRing(k)
    // the guards: whole on the right; on the left only two rails are left in front of the timber, and the track runs bare between them
    for (const s of [1, -1]) { k.at(s * 1.86, ROOF - .01, s > 0 ? -1.56 : -.4, () => A.brick(k, 1.16, .05, s > 0 ? 7.0 : 9.3)); k.at(s * (SIDE + .05), ROOF - .08, -1.56, () => A.brick(k, .05, .14, 6.9)); timberRack(k, s) }
    k.at(SIDE + .02, ROOF + .02, 3.1, () => A.brick(k, .16, .06, 2.3, { m: 'panel' })); k.at(1.28, ROOF + .0, 3.1, () => A.brick(k, .12, .06, 2.3)); k.at(1.8, ROOF, 2.02, () => A.brick(k, 1.1, .05, .12))
    // front: the driver's port on the right, on the left the empty place of the howitzer
    A.on(k, [-.5, 2.46, 3.32], [0, 0, 1], () => { k.plate(rect(.78, .5), .06, { b: .02 }); k.at(.02, .06, 0, () => { k.plate(rect(.56, .4), .08, { b: .03 }); k.at(0, .08, .02, () => A.brick(k, .36, .05, .09, { m: 'ink' })) }); for (const z of [.14, -.14]) k.at(.36, .1, z, () => A.brick(k, .16, .1, .12)) })
    A.on(k, [.62, 2.44, 3.32], [0, 0, 1], () => { k.at(0, .012, 0, () => A.brick(k, .82, .02, .6, { m: 'ink' })); k.one(() => { for (const s of [1, -1]) { k.at(s * .43, .04, 0, () => A.brick(k, .07, .1, .68)); k.at(0, .04, s * .32, () => A.brick(k, .9, .1, .06)) } }) }); k.tube([[.5, 2.5, 3.3], [.62, 2.2, 3.9], [.66, 2.12, 4.5]], .035, { n: 5, m: 'metal' })
    churchillNose(k); k.mirror(() => k.at(.5, 0, 0, () => A.prism(k, [[5.0, 1.82], [5.44, 1.72], [5.4, 1.5], [5.06, .98]], { w: .22, b: .02 }))); chainLinks(k, [[-.7, 2.13, 4.0], [-.3, 2.12, 4.3], [-.1, 2.1, 4.1], [.25, 2.1, 4.36], [.45, 2.08, 4.1], [.3, 2.14, 3.8]], { r: .07, p: .18 }); k.tube([[-.9, 2.1, 4.12], [.2, 1.98, 4.6], [.9, 2.0, 4.46]], .04, { n: 5, m: 'metal' })
    // the long timber across the roof, its iron shoes, the chain over it; behind it the driver's hatch stands open
    k.at(.05, ROOF + .2, 2.94, () => { k.box(3.3, .2, .54, { b: .025, m: 'trim' }); k.at(0, -.14, -.05, () => A.brick(k, 3.1, .12, .4, { m: 'trim' })); k.one(() => { for (const x of [-1.64, -1.2, 1.3, 1.64]) k.at(x, -.05, 0, () => A.brick(k, .05, .34, .58)) }); k.at(-.3, .11, .2, () => k.at(.4, 0, -.3, () => A.brick(k, .3, .03, .08, { m: 'metal' }))) })
    chainLinks(k, [[.05, ROOF + .33, 2.3], [.3, ROOF + .34, 2.8], [.52, ROOF + .33, 3.22], [.66, 2.84, 3.36], [.86, 2.58, 3.62], [1.08, 2.58, 4.0], [1.2, 2.6, 4.3]], { r: .065, p: .17 })
    k.at(-.56, ROOF + .012, 2.2, () => A.brick(k, .8, .02, .56, { m: 'ink' })); k.at(-.56, ROOF + .3, 2.56, () => { for (const x of [-.225, .225]) k.at(x, 0, 0, () => k.box(.43, .46, .06, { b: .02 })) }, [.16, 0, 0]); k.at(.56, ROOF, 2.2, () => { k.plate(rect(.94, .62), .04, { b: .015 }); for (const s of [1, -1]) k.at(s * .23, .04, 0, () => { k.plate(rect(.42, .54), .05, { b: .02 }); k.at(0, .05, .1, () => A.handle(k, .18, .08)) }) })
    // the flat engine deck with its covers; on it two pairs of links, the snatch block and its rope, and the bar with a cross handle
    const Y = 2.78; k.mirror(() => { k.at(.56, Y, -3.62, () => { k.plate(rect(1.04, 3.2), .045, { b: .02 }); k.one(() => { for (const z of [-1.3, -.5, .5, 1.3]) k.at(.4, .05, z, () => A.brick(k, .1, .05, .14)) }); for (const z of [.9, -.5]) k.at(-.1, .045, z, () => A.handle(k, .22, .07)) }) }); k.at(0, Y, -5.62, () => A.louvre(k, 2.16, .62, { n: 5, cross: 1, rim: .05 }))
    for (const [x, z, a, y] of [[.42, -5.5, .4, .04], [-.42, -5.35, .2, .04], [-.3, -5.4, .25, .2]]) k.at(x, Y + y, z, () => k.one(() => { for (const d of [.18, -.18]) k.at(0, .07, d, () => churchillLink(k, .9, .36)) }), [0, a, 0])
    k.at(-.02, Y + .05, -4.42, () => { k.at(0, .16, 0, () => { k.lathe([[0, -.09], [.1, -.09], [.3, -.07], [.24, 0], [.3, .07], [.1, .09], [0, .09]], { n: 16, m: 'metal', hi: [2] }); for (const y of [-.13, .13]) k.at(0, y - .02, 0, () => k.plate([[-.2, -.42], [.2, -.42], [.34, 0], [.16, .44], [-.16, .44], [-.34, 0]], .04, { b: .01 })); k.at(0, .15, 0, () => k.lathe([[.1, 0], [.08, .06], [0, .07]], { n: 8, m: 'metal' })); k.tube([[0, 0, -.4], [0, .06, -.62], [.14, .05, -.72], [.1, 0, -.52]], .05, { n: 5, m: 'metal' }) }, [0, 0, .1]) }, [0, .5, 0])
    for (const [x, r] of [[.1, .05], [-.06, .045]]) k.tube([[x, Y + .3, -4.9], [x + .12, Y + .34, -5.5], [x + .2, Y + .22, -6.15]], r, { n: 5, m: 'metal' }); k.at(-.88, Y, -4.5, () => { k.lathe([[.03, 0], [.03, .4], [0, .41]], { n: 5, m: 'metal' }); k.at(0, .4, 0, () => A.brick(k, .4, .05, .05, { m: 'metal' }), [0, .4, 0]) }); k.at(-.66, Y + .06, -2.5, () => { for (const x of [-.06, .06]) k.at(x, 0, 0, () => A.brick(k, .05, .06, .8, { m: 'frame' })) }, [0, .1, 0])
    // the fuel drum across the back, nearer to the left, in its two straps; the box beside it
    churchillStern(k); k.at(.36, 2.24, -6.72, () => { k.lathe(DRUM, { axis: 'x', n: 20, hi: [4, 5, 9] }); k.at(.62, .41, .08, () => { k.lathe([[.16, 0], [.16, .03], [.12, .03]], { n: 12, hi: [1] }); k.lathe([[.1, 0], [.1, .05], [0, .06]], { n: 9 }) }); k.at(-1.19, .08, 0, () => A.handle(k, .2, .06), [0, 0, PI / 2]); for (const x of [-.8, .8]) k.at(x, -.05, .46, () => A.brick(k, .1, .6, .14)) }); k.at(-1.0, 1.98, -6.42, () => k.box(.44, .4, .36, { b: .03 }))
    // the sides: a tow rope in a bow around the door; on the left also the tubes under the inlet and the long bar over the wheels
    k.at(0, 0, 0, () => A.cable(k, [[SIDE + .14, 1.5, 3.78], [SIDE + .13, 1.9, 3.1], [SIDE + .17, 2.34, 2.3], [SIDE + .18, 2.46, 1.7], [SIDE + .17, 2.16, .98], [SIDE + .12, 1.52, .5], [SIDE + .12, 1.42, .2], [SIDE + .12, 1.46, -.5], [SIDE + .2, 1.44, -1.2], [SIDE + .26, 1.42, -2.2], [SIDE + .2, 1.4, -3.7]], { r: .04, m: 'metal' }), [0, 0, 0], [-1, 1, 1])
    for (const y of [1.34, 1.5]) k.at(SIDE + .2, y - .06, -2.5, () => k.lathe([[0, -1.2], [.075, -1.2], [.075, 1.2], [0, 1.2]], { axis: 'z', n: 8, m: 'metal' })); k.one(() => { for (const z of [-1.6, -3.4]) k.at(SIDE + .16, 1.42, z, () => A.brick(k, .26, .4, .08)) }); k.at(SIDE + .02, 1.05, -.4, () => A.brick(k, .06, .14, 7.2, { m: 'metal' }))
  })
  const g = rig.node(null, [0, 1.94, -.15]); rig.main = rig.add('main', g, k => ({ mouth: twinBren(k) }))
  rig.add('secondary', null, k => { aFrame(k) })
  return { tur: g }
} }

// ---------------------------------------------------------------- the Black Prince: the same idea, wider and longer, with twelve wheels a side
const B12 = [[5.2, .68], ...Array.from({ length: 10 }, (_, i) => [4.26 - i * .848, .48]), [-4.36, .78]], BW = 2.95, BT = ROOF + .02, BIN = 1.5
const line = T => z => { if (z <= T[0][0]) return T[0][1]; for (let i = 0; i + 1 < T.length; i++) if (z <= T[i + 1][0]) return lerp(T[i][1], T[i + 1][1], (z - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[T.length - 1][1] }
/** How high the guards of the Black Prince are, and how far down their sides reach, along the hull; the gap in front is the window for the mud. */
const guardY = line([[-6.25, 2.06], [-6.18, 2.5], [-5.95, 2.82], [-5.55, 2.96], [-4.27, 2.99], [-3, 2.94], [-1.82, 2.89], [2.6, 2.88], [3.47, 2.84], [4.73, 2.76], [5.5, 2.68], [5.96, 2.6], [6.4, 2.47], [6.75, 2.33], [7.0, 2.16], [7.12, 2.05]]), guardLow = line([[-6.25, 1.98], [-5.5, 2.3], [-5.4, 2.42], [3.47, 2.42], [4.56, 2.34], [4.66, 2.44], [4.82, 2.53], [5.0, 2.56], [5.28, 2.46], [5.5, 2.24], [5.7, 1.98], [5.96, 1.92]])
/** Its link: a heavy wavy bar across one edge, six webs that run to the narrower other edge, small square holes between them and a round one in the middle. */
export function princeLink(k, w, p, { m = 'rubber', top = 'metal' } = {}) {
  const a = p / 2, q = w * .4, e = w / 2
  A.begin(k, m); k.quad([-q, .02, a], [q, .02, a], [e, .02, -a], [-e, .02, -a], [0, 1, 0]); k.quad([-e, -.05, -a], [e, -.05, -a], [q, -.05, a], [-q, -.05, a], [0, -1, 0]); for (const s of [1, -1]) k.quad([s * q, -.05, a], [s * q, .02, a], [s * e, .02, -a], [s * e, -.05, -a], [s, 0, .2])
  for (const t of [-.94, -.56, -.2, .2, .56, .94]) { const x0 = t * e * .97, x1 = t * q * .97, h = .03, H = .078; for (const s of [1, -1]) k.quad([x0 + s * h, .02, -a + .1], [x0, H, -a + .1], [x1, H * .65, a], [x1 + s * h, .02, a], [s, .5, 0]) }
  k.at(0, .035, -a + .055, () => A.brick(k, w * 1.02, .125, .11, { m })); A.begin(k, top); k.quad([-w * .48, .1015, -a + .09], [w * .48, .1015, -a + .09], [w * .48, .1015, -a + .03], [-w * .48, .1015, -a + .03], [0, 1, 0])
  A.begin(k, 'ink'); for (const [x, z, b, c] of [[-.19, .09, .045, .035], [-.19, -.02, .045, .035], [.19, .09, .045, .035], [.19, -.02, .045, .035], [0, .05, .04, .04]]) k.quad([x * w - b, .026, z + c], [x * w + b, .026, z + c], [x * w + b, .026, z - c], [x * w - b, .026, z - c], [0, 1, 0])
}
/** What its wheels hang on: five plates a side with three round holes and an arch over every second wheel, a pointed block at every pivot, one plate each for the first and the last wheel; coil springs in the gaps. */
const princeBrackets = k => k.mirror(() => {
  const X = 2.75, plate = P => k.at(X, 0, 0, () => A.prism(k, P, { w: .08, b: .012 })), pivot = (z, y) => k.at(X + .07, y, z, () => { k.lathe([[.085, -.02], [.085, .06], [.05, .09], [0, .09]], { axis: 'x', n: 6, m: 'metal' }); k.at(0, 0, 0, () => A.prism(k, [[-.07, .04], [.07, .04], [.03, .27], [-.01, .29]], { w: .1, b: 0 })) })
  for (let i = 1; i < 11; i += 2) {
    const f = B12[i][0], b = B12[i + 1][0]
    plate([[b + .06, 1.3], [b + .36, .76], [b + .38, .6], [b + .52, .6], [f - .31, .74], [f - .27, .87], [f - .15, .97], [f, 1.0], [f + .15, .97], [f + .27, .87], [f + .33, .74], [f + .36, .6], [f + .5, .6], [f + .58, .74], [f + .6, 1.3]]); pivot(f + .43, .68); pivot(b + .45, .68)
    for (const d of [-.5, -.23, .04]) A.on(k, [X + .042, 1.14, f + d], [1, 0, 0], () => k.plate(oval(.078, .078, 10), .006, { m: 'ink', b: 0 }))
  }
  const [a, z] = [B12[0], B12[11]]; plate([[a[0] - .22, 1.34], [a[0] + .34, .9], [a[0] + .36, .76], [a[0] + .52, .76], [a[0] + .56, .96], [a[0] + .42, 1.34]]); pivot(a[0] + .44, .86); plate([[z[0] + .2, 1.34], [z[0] + .36, .98], [z[0] + .38, .86], [z[0] + .54, .86], [z[0] + .72, 1.34]]); pivot(z[0] + .45, .95)
  for (const [q, y] of B12) k.at(2.44, y + .28, q - .06, () => { const h = 1.34 - y - .28; k.lathe([[.1, 0], [.15, h * .2], [.1, h * .4], [.15, h * .6], [.1, h * .8]], { n: 6, m: 'frame' }) })
})
/** One cross-section of its guard at z: flat on top, upright at the side, then drawn in above the plate of the hull. g: how much larger, for the straps over the joints. */
const guardRing = (z, g = 0) => { const y = guardY(z) + g, l = Math.min(guardLow(z), y - .08) - g * .5, u = z < -5.45 || z > 4.66 ? 1 : z > 3.47 ? (z - 3.47) / 1.19 : 0, m = Math.min(2.62, Math.max(l, lerp(2.62, l + .02, u)), y - .07), x = BW + g, x2 = lerp(2.86, BW, u) + g; return [[1.72, y - .045], [1.72, y], [x - .06, y], [x, y - .05], [x, m], [x2, l], [x2 - .05, l], [x - .05, m], [x - .05, y - .09], [x - .1, y - .045]].map(([a, b]) => [a, b, z]) }
/** The guards of the Black Prince with their ribs and joints, and the round fender in front on the right; the left one is torn off, as on the tank in the museum. */
const princeGuards = k => {
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    const Z = [-6.25, -6.18, -5.95, -5.55, -5.45, -4.27, -3, -1.82, 2.6, 3.47, 4.56, 4.66, 4.82, 5.0, 5.28, 5.5, ...(s > 0 ? [5.56] : [5.7, 5.96])]; skin(k, Z.map(z => guardRing(z))); const id = k.piece
    for (const z of [-4.27, -1.82, .7, 3.47]) { skin(k, [guardRing(z - .045, .022), guardRing(z + .045, .022)]); k.one(() => { for (const y of [.14, .32]) A.on(k, [BW + .02, guardY(z) - y, z], [1, 0, 0], () => k.lathe([[.028, 0], [0, .03]], { n: 5 })) }) }
    k.one(() => { for (let z = -3.8; z < (s > 0 ? 5.4 : 5.8); z += .47) { if ([-4.27, -1.82, .7, 3.47].some(j => Math.abs(j - z) < .16)) continue; k.at(2.27, guardY(z) + .012, z, () => A.brick(k, 1.04, .05, .045), [Math.atan2(guardY(z - .2) - guardY(z + .2), .4), 0, 0]) } })
    // the wall between the track and the nose
    k.at(1.7, 0, 0, () => A.prism(k, s > 0 ? [[4.3, BT], [5.0, 2.72], [5.66, 2.62], [5.8, 2.3], [6.2, 2.04], [4.3, 2.04]] : [[4.3, BT], [5.0, 2.72], [5.96, 2.57], [6.6, 2.34], [6.98, 2.06], [6.3, 1.98], [4.3, 2.04]], { w: .05, b: 0 }))
    if (s > 0) {
      // torn: the ragged edge of the sheet, and what is left of its side, crumpled
      k.one(() => { for (const [x, l] of [[1.84, .16], [2.1, .07], [2.36, .14], [2.62, .05], [2.84, .1]]) skin(k, [[[x - .13, 2.67, 5.54], [x + .13, 2.67, 5.54], [x + .13, 2.63, 5.54], [x - .13, 2.63, 5.54]], [[x - .09, 2.67 - l * .5, 5.56 + l], [x + .05, 2.68 - l * .3, 5.56 + l], [x + .05, 2.64 - l * .3, 5.56 + l], [x - .09, 2.63 - l * .5, 5.56 + l]]]) })
      skin(k, [[[2.9, 2.64, 5.42], [2.95, 2.64, 5.42], [2.97, 2.26, 5.48], [2.92, 2.26, 5.48]], [[2.86, 2.6, 5.66], [2.9, 2.62, 5.66], [3.02, 2.2, 5.62], [2.97, 2.18, 5.62]], [[2.9, 2.5, 5.78], [2.94, 2.52, 5.78], [2.95, 2.02, 5.7], [2.9, 2.02, 5.7]], [[2.84, 2.36, 5.92], [2.88, 2.38, 5.92], [3.0, 2.0, 5.8], [2.95, 1.98, 5.8]]])
    } else {
      // the fender: its outer shoulder gets rounder to the front, its front edge runs slanting back to the outside
      const at = (x, t) => { const q = (x - 1.5) / 1.56; return lerp(lerp(5.96, 7.12, t), lerp(5.96, 6.7, t), q) }, sect = t => { const y = guardY(lerp(5.96, 7.12, t)) + .018, d = Math.min(lerp(.05, .5, t), y - 1.99), x = 2.97 + .06 * Math.sin(Math.min(1, t * 1.3) * PI / 2), l = lerp(1.9, 1.97, t); return [[1.5, y - .05], [1.5, y], [2.5, y - d * .05], [2.82, y - d * .26], [x, Math.max(l + .02, y - d)], [x, l], [x - .05, l], [x - .05, Math.max(l + .01, y - d - .03)], [2.78, y - d * .26 - .05], [2.47, y - d * .05 - .05]].map(([a, b]) => [a, b, at(a, t)]) }
      skin(k, [0, .2, .4, .6, .8, 1].map(sect), { soft: false }); const on = k.piece, e = sect(1); k.tube([[1.5, 2.0, at(1.5, 1)], [2.45, 1.99, at(2.45, 1)], [3.03, 1.96, at(3.03, 1)], [3.02, 1.93, 6.1]], .03, { n: 5, step: 2 }); skin(k, [guardRing(5.9, .03), guardRing(5.99, .03)]); k.at(1.5, 0, 0, () => A.prism(k, [[5.96, 2.58], [6.55, 2.36], [7.08, 2.04], [6.5, 1.9], [5.96, 1.95]], { w: .05, b: 0 }))
      k.one(() => { for (const y of [2.5, 2.3, 2.1]) A.on(k, [BW + .03, y, 5.94], [1, 0, 0], () => k.lathe([[.03, 0], [0, .035]], { n: 5 })) })
      // the mark of the driving school: a field divided slantwise, red and yellow, and over it a white strip with its name
      const Q = (x, t) => [x, guardY(lerp(5.96, 7.12, t)) + .032, at(x, t)], up = [0, .9, .42], D = [.125, .26, .42, .57], g = x => D.map(t => Q(x, t)); painted(k, on, () => k.one(() => { const mark = (m, P) => { A.begin(k, m); for (let i = 1; i + 1 < P.length; i++) k.tri(P[0], P[i], P[i + 1], up) }; const a = g(2.48), b = g(1.94), c = D.map((t, i) => Q(lerp(1.94, 2.48, [0, .304, .674, 1][i]), t))
        mark('accent', [Q(1.94, .04), Q(1.94, .125), Q(2.48, .125), Q(2.48, .04)])
        for (let i = 0; i < 3; i++) { mark('panel', [c[i], c[i + 1], a[i + 1], a[i]]); mark('glow', [b[i], b[i + 1], c[i + 1], c[i]]) } })); A.on(k, mean([Q(1.94, .04), Q(2.48, .04), Q(2.48, .125), Q(1.94, .125)]), unit(cross(sub(Q(2.48, .125), Q(2.48, .04)), [1, 0, 0])), () => letters(k, 'D M AFV SCHOOLS', .05, { m: 'ink', thick: .12 })); return
    }
  }, [0, 0, 0], [s, 1, 1])
}
/** The hull of the Black Prince: a wider box between the two loops of the track, upright front plate, a long flat nose with one crease, thick sides with the round door. */
const princeHull = k => {
  A.prism(k, [[3.0, BT - .1], [4.35, BT - .1], [4.35, 2.14], [5.86, 1.94], [6.25, 1.74], [6.2, 1.3], [5.5, .98], [5.2, .87], [-4.2, .87], [-5.1, 1.2], [-5.8, 1.84], [-5.88, 2.2], [-5.74, 2.8], [-5.6, 2.84]], { w: BIN * 2, b: .03 }); A.prism(k, [[4.36, 2.16], [4.36, BT], [-5.6, BT], [-5.6, 2.16]], { w: 3.4, b: .03 }); const front = k.piece
  k.mirror(() => {
    k.at(2.2, 0, 0, () => A.prism(k, [[5.6, 1.3], [5.5, 1.86], [4.4, 2.1], [3.4, 2.5], [-4.6, 2.5], [-4.7, 1.24], [4.4, 1.0]], { w: 1.0, b: 0, m: 'frame' })); k.at(1.6, 0, 0, () => A.prism(k, [[4.5, 2.2], [5.7, 2.02], [6.2, 2.0], [6.52, 1.92], [6.52, 1.44], [6.36, 1.24], [5.5, 1.0], [-4.3, .96], [-5.5, 1.3], [-6.0, 1.9], [-6.02, 2.6], [-5.7, BT - .01], [4.3, BT - .01]], { w: .18, b: .02 }))
    // the thick plate of the side, its seams, the arm of the front wheel that stands a little further in
    k.at(2.82, 0, 0, () => A.prism(k, [[5.53, 1.32], [5.53, 2.12], [4.6, 2.3], [3.47, 2.4], [-4.52, 2.4], [-4.52, 1.24], [4.4, 1.26]], { w: .12, b: .025 })); k.at(2.8, 0, 0, () => A.prism(k, [[-4.54, 1.26], [-4.54, 2.4], [-5.5, 2.36], [-5.9, 2.0], [-5.7, 1.72], [-5.2, 1.42]], { w: .12, b: .025 })); k.at(2.78, 0, 0, () => A.prism(k, [[5.5, 1.34], [5.5, 2.08], [6.2, 1.98], [6.48, 1.92], [6.48, 1.42], [6.36, 1.3]], { w: .1, b: .02 }))
    for (const [x, s] of [[2.83, 1], [1.5, -1]]) A.on(k, [x, 1.68, 6.06], [s, 0, 0], () => k.at(0, 0, 0, () => wheelScrew(k), [0, 0, 0], [s, .62, 1]))
    A.on(k, [2.86, 1.98, -5.2], [1, 0, 0], () => { k.lathe([[.3, 0], [.3, .03], [.27, .05], [.18, .05], [.17, .07], [0, .07]], { n: 20, hi: [1] }); k.one(() => ring(12, a => k.at(Math.sin(a) * .225, .05, Math.cos(a) * .225, () => k.lathe([[.03, 0], [.03, .035], [0, .045]], { n: 5 })))) }); k.at(2.72, 1.66, -5.84, () => k.box(.34, .2, .26, { b: .03 }))
    // the ledge on which the guard stands, bolted
    k.at(2.89, 2.4, -.9, () => A.brick(k, .05, .06, 8.7)); k.one(() => { for (let i = 0; i < 14; i++) A.on(k, [2.915, 2.4, -4.9 + i * .62], [1, 0, 0], () => k.lathe([[.022, 0], [0, .025]], { n: 4 })) })
    // the round door on its two straps, the block of its hinge, the pipe that guards its upper edge
    A.on(k, [2.88, 1.88, 2.94], [1, 0, 0], () => { k.lathe([[.49, 0], [.49, .025], [.47, .045], [0, .045]], { n: 26, hi: [1] }); for (const z of [.22, -.22]) { k.at(.36, .045, z, () => { k.plate(rect(.56, .15), .05, { b: .015 }); k.one(() => { for (const x of [-.18, -.02, .14]) k.at(x, .05, 0, () => k.lathe([[.03, 0], [0, .03]], { n: 5 })) }) }); k.at(.76, .01, z, () => k.box(.2, .18, .36, { b: .02 })) } k.at(.66, .05, 0, () => A.brick(k, .1, .1, .74)) }); k.tube([[2.9, 2.3, 3.5], [2.98, 2.41, 3.36], [3.0, 2.43, 3.1], [2.98, 2.42, 2.7]], .035, { n: 6 }); k.at(2.93, 2.24, 2.34, () => A.brick(k, .1, .06, .16))
    for (const [z, y] of [[.91, 1.67], [1.89, 1.66], [4.01, 1.62], [4.99, 1.64]]) A.on(k, [2.88, y, z], [1, 0, 0], () => k.plate(rect(.07, .6), .06, { b: .015 })); domes(k, [[1.06, 2.14], [1.06, 1.9], [1.06, 1.66], [1.06, 1.42], [1.72, 2.14], [1.72, 1.9], [1.72, 1.66], [1.72, 1.42], [2.42, 1.4], [4.34, 2.12], [4.54, 2.1], [4.16, 1.88], [4.62, 1.92], [4.16, 1.56], [4.8, 1.68], [4.8, 1.44], [.4, 1.44], [-1.2, 1.4], [-1.2, 2.2], [-4.3, 1.4], [-4.3, 2.2]].map(([z, y]) => [z, y, 2.88]), .045)
    // three spare links upright, their inner side out: two edges that guide the wheels, square holes, a nut that holds each
    A.on(k, [2.88, 1.84, -.23], [1, 0, 0], () => { for (const x of [-.42, 0, .42]) k.at(x, -.03, 0, () => { k.plate(rect(.4, 1.02, .03), .1, { b: .012 }); k.one(() => { for (const z of [.17, -.17]) k.at(0, .13, z, () => A.brick(k, .4, .08, .035)); k.at(-.1, .11, .47, () => A.brick(k, .14, .09, .14)); k.at(-.1, .11, -.47, () => A.brick(k, .14, .09, .1)); for (const z of [.1, -.1]) for (const q of [-.09, .1]) k.at(q, .105, z, () => A.brick(k, .13, .012, .075, { m: 'ink' })); k.at(0, .1, 0, () => k.lathe([[.06, 0], [.06, .03], [.035, .035], [.035, .08], [0, .08]], { n: 6 })) }) }) })
    k.one(() => { for (const z of [3.04, 1.34, -.36, -2.04, 4.84]) k.at(2.78, 1.2, z, () => A.brick(k, .05, .12, .08)) }); k.at(2.92, 2.24, -1.12, () => A.brick(k, .08, .05, .2))
  })
  return front
}
/** Its upright front: the round plug in front of the driver on its hinge, the number, the ball of the machine gun in a bolted ring; on the nose a lug, two studs, the hooks for towing. */
const princeFront = (k, on, number) => {
  const Z = 4.365, F = (x, y, fn) => A.on(k, [x, y, Z], [0, 0, 1], fn)
  F(-.55, 2.5, () => { k.lathe([[.3, 0], [.3, .03], [.27, .05], [0, .05]], { n: 22, hi: [1] }) }); k.at(-.8, 2.5, Z + .05, () => { for (const y of [.11, -.11]) { k.at(.04, y, .04, () => k.box(.5, .15, .09, { b: .02 })); k.at(-.27, y, .01, () => k.box(.14, .17, .13, { b: .02 })) } k.at(0, 0, .01, () => A.brick(k, .2, .12, .06)) }); F(-1.3, 2.66, () => { k.at(0, .05, 0, () => A.brick(k, .2, .05, .05)); k.at(.03, .05, 0, () => A.brick(k, .05, .09, .16)) })
  F(-.13, 2.66, () => words(k, 'N', .24, { on, bold: .2 })); F(.09, 2.69, () => { squadron(k, 'circle', .078, { on, w: .034 }); painted(k, on, () => k.one(() => { A.begin(k, 'accent'); k.quad([-.07, .012, -.1], [.07, .012, -.1], [.07, .012, -.135], [-.07, .012, -.135], [0, 1, 0]) })) }); F(-.06, 2.36, () => words(k, number, .24, { on, bold: .2 }))
  F(.55, 2.48, () => { k.lathe([[.37, 0], [.37, .05], [.34, .08], [.24, .08], [.22, .05]], { n: 24, hi: [1] }); k.one(() => ring(10, a => k.at(Math.sin(a) * .3, .08, Math.cos(a) * .3, () => k.lathe([[.035, 0], [.03, .04], [0, .045]], { n: 6 })))); k.lathe([[.22, .04], [.2, .15], [.12, .23], [0, .25]], { n: 14, soft: true }) })
  k.at(.56, 2.42, Z + .32, () => { k.box(.22, .26, .36, { b: .025 }); k.at(0, .03, .182, () => A.brick(k, .14, .05, .01, { m: 'ink' })); k.lathe([[.05, .17], [.05, .34], [.036, .35], [.036, .54], [0, .54]], { axis: 'z', n: 8, m: 'frame' }) }, [.12, 0, 0])
  k.at(.25, 1.95, 5.74, () => { k.box(.26, .09, .16, { b: .02 }); k.at(0, 0, .082, () => A.brick(k, .2, .05, .01, { m: 'ink' })) }); k.one(() => { for (const x of [.52, .98]) k.at(x, 2.02, 5.3, () => k.lathe([[.025, 0], [.02, .12], [0, .13]], { n: 5 })) })
  k.mirror(() => { k.at(1.08, 1.64, 6.27, () => { k.tube([[0, .12, -.08], [0, .13, .08], [0, .02, .15], [0, -.1, .08], [0, -.12, -.04]], .05, { n: 5, step: 2 }); k.at(0, 0, -.03, () => A.brick(k, .2, .3, .05)) }); k.one(() => { for (let i = 0; i < 6; i++) k.at(1.475, 2.26 - i * .035, 4.6 + i * .26, () => k.lathe([[0, -.045], [.025, -.03], [.03, 0]], { axis: 'x', n: 5 })); for (const y of [2.3, 2.5, 2.7]) F(1.62, y, () => k.lathe([[.035, 0], [0, .04]], { n: 5 })) }); k.tube([[1.67, 2.52, 4.9], [1.56, 2.52, 4.9], [1.55, 2.4, 4.92], [1.56, 2.3, 4.98], [1.67, 2.3, 4.98]], .02, { n: 4, step: 1 }); k.tube([[1.67, 2.42, 5.26], [1.56, 2.42, 5.26], [1.55, 2.3, 5.28], [1.56, 2.2, 5.34], [1.67, 2.2, 5.34]], .02, { n: 4, step: 1 }) })
  k.at(0, 1.6, 6.24, () => { A.brick(k, .52, .22, .06); for (const x of [-.2, .2]) k.at(x, 0, .03, () => A.brick(k, .05, .2, .08)); k.at(0, .1, .06, () => A.brick(k, .42, .05, .12)); k.at(0, 0, .08, () => k.lathe([[.045, -.18], [.045, .2], [0, .2]], { n: 7, m: 'metal' })) })
  // the roof in front of the turret: two periscopes that turn, one under its bent guard, the fan, the wide plate with its doors
  const Y = BT; for (const x of [-.86, .86]) k.at(x, Y, 4.04, () => { k.lathe([[.2, 0], [.2, .03], [.15, .05], [0, .05]], { n: 14, hi: [1] }); k.at(0, .1, 0, () => k.box(.24, .14, .14, { b: .02 })); k.at(0, .11, .072, () => A.brick(k, .18, .07, .01, { m: 'glass' })) }); k.at(-.42, Y, 4.0, () => { k.lathe([[.17, 0], [.17, .03], [.12, .05], [0, .05]], { n: 12, hi: [1] }); A.prism(k, [[-.12, .04], [.1, .04], [.14, .15], [-.1, .2]], { w: .2, b: .02 }) }); k.at(.08, Y, 4.02, () => k.lathe([[.22, 0], [.24, .04], [.16, .09], [0, .1]], { n: 16, hi: [1] }))
  k.at(0, Y, 3.32, () => { k.plate(rect(2.4, 1.02), .04, { b: .015 }); for (const s of [1, -1]) for (const z of [.18, -.33]) { k.at(s * .6, .04, z * 1, () => { k.plate(rect(1.08, z > 0 ? .58 : .36), .035, { b: .015 }); k.at(.1, .03, 0, () => A.handle(k, .2, .06)); k.one(() => { for (const x of [-.36, .36]) k.at(x, .045, z > 0 ? .24 : -.14, () => A.brick(k, .12, .05, .08)) }) }) } })
}
/** The deck over its engine: a box on each side whose inner wall is a grille, bolted covers, the slanting grating across the back. */
const princeDeck = k => {
  const Y = BT; k.mirror(s => {
    k.at(1.26, Y + .2, -3.08, () => { k.box(.9, .42, 2.32, { b: .025 }); k.one(() => { for (const [x, z] of [[.36, 1.05], [-.3, 1.05], [.36, -1.05], [-.3, -1.05]]) k.at(x, .24, z, () => A.brick(k, .1, .07, .08)) }); k.at(0, .24, 1.08, () => A.liftEye(k, .07)) }); A.on(k, [.808, Y + .22, -3.1], [-1, 0, 0], () => A.louvre(k, 1.9, .34, { n: 4, cross: 4, rim: .05, h: .04 })); k.one(() => { for (let i = 0; i < 6; i++) k.at(1.76, Y + .01, -2.1 - i * .4, () => k.lathe([[.03, 0], [0, .05]], { n: 5 })) })
    k.at(.4, Y, -2.72, () => k.plate(rect(.78, 1.1), .03, { b: .01 })); k.at(.4, Y, -3.72, () => k.plate(rect(.78, .8), .03, { b: .01 })); k.at(.84, Y, -4.98, () => { k.plate(rect(1.64, 1.3), .03, { b: .01 }); for (const [x, z] of [[.5, .3], [-.3, .3], [.5, -.35], [-.3, -.35]]) k.at(x, .03, z, () => A.handle(k, .18, .06)) }); k.at(.3, Y + .03, -3.3, () => A.liftEye(k, .07))
    k.at(1.62, 2.72, -5.98, () => A.prism(k, [[.3, .14], [-.34, -.1], [-.34, -.24], [.3, -.06]], { w: .08, b: .01 }))
  })
  k.at(0, 2.76, -5.96, () => A.louvre(k, 3.1, .56, { n: 5, cross: 7, rim: .06, kind: 'mesh' }), [-.36, 0, 0])
  // the back, as the late Churchill had it: no picture of this tank shows it
  k.at(0, 1.78, -5.86, () => { k.box(.5, .36, .24, { b: .03 }); k.at(0, .02, -.24, () => { A.brick(k, .2, .22, .3); k.at(0, 0, -.18, () => k.lathe([[.07, -.06], [.15, -.06], [.15, .06], [.07, .06], [.07, -.06]], { n: 12, m: 'metal' })) }) }); k.one(() => { for (const x of [-1.2, -.6, .6, 1.2]) for (const y of [2.1, 2.5]) A.on(k, [x, y, -5.86 + (y - 2.2) * .24], [0, .23, -1], () => k.lathe([[.045, 0], [0, .045]], { n: 5 })) })
}
// the turret, measured from its ring: y = 0 is the roof of the hull
const princeTurret = k => {
  const lo = .16, W = (z, x, t, r, e) => [[-x, lo, z], [x, lo, z], [x, t, z], [x - e, r, z], [-x + e, r, z], [-x, t, z]]
  k.lathe([[1.9, -.02], [1.9, .17], [1.7, .2]], { n: 30, m: 'frame' }); skin(k, [W(-1.88, 1.76, 1.58, 1.65, .2), W(.02, 2.34, 1.58, 1.66, .2), W(.14, 2.33, 1.59, 1.66, .2), W(.72, 2.17, 1.6, 1.66, .16), W(1.48, 1.96, 1.38, 1.43, .1)])
  // four bolts and a peg on each cheek, the weld bead on its front edge, the round port on the left
  const C = (z, y, fn, s = 1) => A.on(k, [s * (2.34 - z * .257), y, z], [s, 0, .257], fn); for (const s of [1, -1]) { k.one(() => { for (const z of [.2, .46]) for (const y of [1.38, .42]) C(z, y, () => k.lathe([[.04, 0], [.035, .03], [0, .035]], { n: 6 }), s) }); C(.72, 1.32, () => k.box(.1, .1, .12, { b: .01 }), s) }
  A.on(k, [2.07, .96, -.88], [1, 0, -.305], () => { k.lathe([[.19, 0], [.18, .05], [.14, .08], [0, .09]], { n: 16, hi: [1] }) })
  k.one(() => { for (const x of [-1.1, -.45, .45, 1.1]) for (const y of [.5, 1.3]) A.on(k, [x, y, -1.88], [0, 0, -1], () => k.lathe([[.04, 0], [0, .035]], { n: 5 })) })
  // the box on its back, a little off the middle
  k.at(.1, 1.06, -2.42, () => { k.box(2.16, .9, .92, { b: .03 }); k.at(0, .47, 0, () => k.plate(rect(2.22, .98), .05, { b: .015 })); k.one(() => { for (const x of [-.7, 0, .7]) k.at(x, .38, -.475, () => A.brick(k, .09, .22, .04, { m: 'frame' })) }) })
  // the roof: cupola on the right, the vane to aim by and the gunner's periscope before it, on the left the loader's doors, his periscope and the fan
  const y = 1.655; k.at(-1.02, y, .04, () => cruiserCupola(k, { r: .66 })); k.at(-1.06, 1.57, .96, () => { for (const x of [-.07, .07]) k.tube([[x, 0, -.16], [x, .16, -.17], [x, .2, -.1], [x, .31, -.06], [x, .36, 0], [x, .31, .06], [x, .2, .1], [x, .16, .17], [x, 0, .16]], .018, { n: 4, m: 'panel', step: 1 }); k.at(0, .17, 0, () => A.brick(k, .03, .34, .03, { m: 'panel' })); k.at(0, .01, 0, () => A.brick(k, .24, .04, .4)) })
  const slope = [.29, 0, 0], low = z => 1.66 - (z - .72) * .302; for (const [x, z] of [[-1.28, 1.2], [1.26, 1.1]]) k.at(x, low(z), z, () => { k.lathe([[.23, -.01], [.23, .03], [.17, .06], [0, .06]], { n: 16, hi: [1] }); k.at(0, .13, 0, () => k.box(.26, .16, .15, { b: .02 })); k.at(0, .14, .078, () => A.brick(k, .2, .08, .01, { m: 'glass' })) }, slope); k.at(.64, low(1.02), 1.02, () => k.lathe([[.23, -.02], [.24, .04], [.17, .09], [0, .1]], { n: 16, hi: [1] }), slope)
  k.at(.92, y, -.58, () => { k.plate(rect(1.14, 1.06, .05), .05, { b: .02 }); for (const s of [1, -1]) k.at(0, .05, s * .24, () => { k.plate(rect(.98, .45, .04), .06, { b: .02 }); k.at(0, .06, -s * .08, () => A.handle(k)); k.one(() => { for (const x of [-.32, .32]) k.at(x, .07, s * .2, () => A.brick(k, .16, .08, .1)) }) }) })
  for (const x of [-.5, 1.12]) k.at(x, y, -1.56, () => k.lathe([[.13, 0], [.13, .03], [.06, .1], [.05, .18], [0, .19]], { n: 10, m: 'frame' })); k.at(.1, y, .3, () => A.mushroom(k, .2, .11))
}
/** The canvas over its gun shield, in folds: a roll along the top, a step above the lower edge, drawn tight around the gun, the machine gun and the sight. */
const princeCanvas = k => {
  // how far its front stands out at a height, and the folds in it: lines along which the cloth is raised
  const out = line([[.18, 2.74], [.42, 2.76], [.54, 2.62], [.74, 2.47], [.94, 2.42], [1.2, 2.44], [1.3, 2.3], [1.38, 2.02], [1.44, 1.72]]), FOLDS = [[.17, [[1.6, 1.2], [.9, 1.16], [.2, 1.2], [-.6, 1.14], [-1.6, 1.22]]], [.13, [[1.6, .5], [1.0, .56], [.3, .47], [-.5, .5], [-1.1, .55], [-1.6, .46]]], [.15, [[1.5, 1.08], [1.2, .86], [1.16, .6]]], [.15, [[-1.5, 1.06], [-1.24, .84], [-1.2, .58]]], [.14, [[-1.42, .66], [-1.1, .76], [-.98, .98]]], [.13, [[.5, 1.06], [.38, .8], [.5, .56]]], [.13, [[-.56, 1.06], [-.36, .82], [-.46, .58]]], [.1, [[1.3, .4], [.7, .3], [0, .36]]], [.1, [[-.3, .4], [-.9, .28], [-1.4, .36]]]]
  const lift = (x, y) => { let h = 0; for (const [a, P] of FOLDS) { let d = 9; for (let i = 0; i + 1 < P.length; i++) { const [[p, q], [u, v]] = [P[i], P[i + 1]], l = (u - p) ** 2 + (v - q) ** 2, t = Math.min(1, Math.max(0, ((x - p) * (u - p) + (y - q) * (v - q)) / l)); d = Math.min(d, Math.hypot(x - p - t * (u - p), y - q - t * (v - q))) } h = Math.max(h, a * Math.exp(-((d / .075) ** 2))) } return h }
  const X = Array.from({ length: 23 }, (_, i) => 1.56 - i * 1.56 / 11), rings = [.18, .3, .4, .48, .55, .64, .73, .82, .91, 1.0, 1.08, 1.15, 1.22, 1.3, 1.37, 1.44].map((y, i) => {
    const f = Math.max(1.72, out(y)), side = (s, a) => [[1.98, 1.46], [1.91, 1.68], [1.81, lerp(1.68, f - .2, .45)], [1.69, lerp(1.68, f - .2, .8)]].map(([x, z], j) => [s * (x + (j && i && i < 14 ? .025 * Math.sin(y * 9 + j * 2.4 + s) : 0)), y, Math.min(z, 1.46 + (f - 1.46) * (.25 + j * .25))])
    return [...side(1), ...X.map(x => [x, y, f - .2 * Math.max(0, (Math.abs(x) - 1.1) / .46) ** 2 + (i ? lift(x, y) : 0)]), ...side(-1).reverse()]
  }); skin(k, rings, { m: 'trim', soft: true }); const edge = [[1.99, 1.47], [1.8, 1.98], [1.58, 2.56], [1.3, 2.72]]
  for (const s of [1, -1]) { k.tube(edge.map(([x, z]) => [s * (x + .02), .2, z + .02]), .025, { n: 4, step: 1 }); k.at(s * 1.99, .78, 1.47, () => A.brick(k, .05, 1.2, .07)); k.one(() => { for (let i = 0; i < 7; i++) A.on(k, [s * 2.016, .3 + i * .165, 1.47], [s, 0, .2], () => k.lathe([[.022, 0], [0, .025]], { n: 4 })) }) } k.tube([[-1.3, .2, 2.74], [0, .2, 2.77], [1.3, .2, 2.74]], .025, { n: 4, step: 1 })
  // the cord that ties it down where the corner turns
  for (const s of [1, -1]) k.tube([[s * 1.62, .22, 2.5], [s * 1.68, .6, 2.3], [s * 1.66, 1.0, 2.24]], .016, { n: 4, m: 'trim', step: 2 })
  // the eye of the sight on the right; on the left the bag over the machine gun, with a black patch on its face and the muzzle out of its mouth
  A.on(k, [-.86, .84, 2.44], [0, 0, 1], () => { k.lathe([[.15, -.04], [.14, .06], [.09, .08], [.08, .02]], { n: 12, m: 'trim' }); k.lathe([[.08, .03], [0, .03]], { n: 10, m: 'ink' }) });
  k.at(.88, .9, 2.46, () => {
    A.prism(k, [[-.14, .25], [.06, .24], [.18, .18], [.21, .0], [.17, -.22], [-.12, -.27]], { w: .5, b: .06, m: 'trim' }); A.on(k, [0, -.105, .2], [0, -.18, 1], () => k.plate(rect(.4, .2), .014, { m: 'frame', b: 0 }))
    k.at(0, .12, .15, () => { k.lathe([[.15, -.06], [.135, .05], [.105, .075], [.085, .04]], { axis: 'z', n: 14, m: 'trim', hi: [2] }); k.lathe([[.088, .045], [0, .045]], { axis: 'z', n: 12, m: 'ink' }); k.lathe([[.036, 0], [.036, .25], [.05, .26], [.05, .34], [.03, .34]], { axis: 'z', n: 9, m: 'frame', hi: [3] }) })
  })
}
/** The long 17-pounder with its ball-shaped brake, as it leaves the canvas. Returns where it shoots from. */
const gun17 = k => {
  let e = 0; k.moving('recoil', [0, 0, .5], () => { A.barrel(k, [[.7, .2], [1.02, .195], [1.14, .172], [3.6, .145], [6.05, .112]], { open: false }); e = A.brake(k, 6.02, .112, { form: 'ball', R: .195, l: .74, bore: .08 }) })
  k.lathe([[.19, .98], [.26, .96], [.24, 1.1], [.19, 1.14]], { axis: 'z', n: 14, m: 'trim' }); return { mouth: [[0, 0, e]] }
}

// Black Prince, the fourth of six built: as it stands in the Tank Museum at Bovington, dark green, its number on the front, the left front fender torn off, canvas over the gun shield, the red vane on the roof. Its deck is drawn after the third, photographed from above in May 1945.
models['uk-black-prince'] = { family: 'uk-churchill', real: true, paint: { ...PAINT, main: '#3f5039', frame: '#3a3b35', trim: '#5b5a45', panel: '#b8352b', glow: '#f0b400', metal: '#8d8a78', rubber: '#80683f' }, build(rig) {
  churchillGear(rig, { wheels: B12, ends: [[5.94, 1.63, .66], [-5.24, 1.98]], half: 2.22, w: 1.0, pitch: .38, link: (k, w, p) => k.at(0, 0, 0, () => princeLink(k, w, p), [0, PI, 0]), plain: true, brackets: princeBrackets })
  rig.add('body', null, k => { const on = princeHull(k); princeFront(k, on, '4'); princeGuards(k); princeDeck(k) })
  const { tur, g } = crown(rig, k => k.at(0, -.07, 0, () => { princeTurret(k); princeCanvas(k) }), gun17, 'main', { z: 1.4, y: .76 }); rig.main = g
  return { tur }
} }
