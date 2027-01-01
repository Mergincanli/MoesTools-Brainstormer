// The Valentine, from photographs of 1942-45 and museum tanks: the last one, Mk XI, then the early Mk II, the Bishop and the Archer. z = 0 is the middle of the turret ring; 1.7 units are a metre.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { bent, painted, panel, real } from './rolling.js'
import { GREEN, pull, serial, solid } from './uk-cromwell.js'
import { bar, pearBrake, round } from './uk-gun-17pdr.js'
import { cradle25, gun25 } from './uk-gun-25pdr.js'
import { name } from './uk-matilda.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o }), lz = (k, p, o) => k.lathe(p, { axis: 'z', n: 14, ...o })
const bolt = (k, r = .035) => k.lathe([[r, 0], [0, r * .95]], { n: 5 })
const GUARD = 1.93, OUT = 2.25, ROOF = 2.55, HALF = 1.93

// ---------------------------------------------------------------- the running gear
/** One shoe of the Valentine's late track: a plate with three raised pads, the middle one set back, and two horns inside. */
export const valentineLink = (k, w, p) => {
  A.begin(k, 'frame'); const a = w * .485, b = p * .44; for (const s of [1, -1]) { k.quad([-a, s * .025, s * b], [a, s * .025, s * b], [a, s * .025, -s * b], [-a, s * .025, -s * b]); k.quad([s * a, -.025, -s * b], [s * a, .025, -s * b], [s * a, .025, s * b], [s * a, -.025, s * b]) }
  const pad = (x, z, b, l) => k.loft([{ y: .02, p: rect(b, l).map(([a, c]) => [a + x, c + z]) }, { y: .075, p: rect(b * .9, l * .6).map(([a, c]) => [a + x, c + z]) }], { m: 'metal', low: false })
  for (const s of [1, -1]) { pad(s * w * .35, p * .14, w * .27, p * .46); A.begin(k, 'ink'); k.quad([s * w * .2 - .035, .028, -p * .06], [s * w * .2 + .035, .028, -p * .06], [s * w * .2 + .035, .028, -p * .4], [s * w * .2 - .035, .028, -p * .4], [0, 1, 0]); k.at(s * w * .2, -.02, 0, () => { A.begin(k, 'frame'); const q = p * .28; for (const f of [1, -1]) { const t = f * .022; k.quad([-f * .035, 0, f * q], [-f * .015, -.115, t], [f * .015, -.115, t], [f * .035, 0, f * q]); k.quad([f * .035, 0, f * q], [f * .015, -.115, t], [f * .015, -.115, -t], [f * .035, 0, -f * q]) } }) }
  pad(0, -p * .1, w * .36, p * .46)
}
/** Fifteen bolts, as the Valentine has them on all its wheels and on the drum: twelve, and three more between them, a third of a turn apart. */
const fifteen = (k, R, x, r, from = 0) => { A.studs(k, 12, R, x, r, 'main', from); A.studs(k, 3, R, x, r, 'main', from + PI / 12) }
/** A road wheel: rubber tyre, a dish with a bolted rim, dark hollows around the hub (gaps: how many; dark: their slot, as the early wheels have only shallow dents there) and a long domed hub in a ring of six nuts. The front wheel (studs) has a closed dish, and its nuts sit on long studs. */
export function valentineWheel(k, r, { gaps = 6, dark = 'ink', hub = .125, h = .12, x = .02, studs = false } = {}) {
  const q = r - .072; k.at(x, 0, 0, () => {
    lx(k, [[q, -h], [r, -h], [r, h - .025], [r - .02, h], [q, h]], { m: 'rubber', n: 16 }); lx(k, [[0, -h + .02], [q, -h + .02]], { m: 'frame', n: 12 })
    lx(k, [[q, h - .005], [q - .03, h + .012], [q - .06, h - .06], [hub * 1.9, h - .1], [hub * 1.7, h - .02], [hub * 1.05, h], [hub * .95, h + .08], [hub * .6, h + .15], [0, h + .16]], { hi: [0], n: r > .45 ? 14 : 12 })
    painted(k, dark === 'ink' ? undefined : k.piece, () => k.one(() => ring(gaps, t => k.at(h - .062, Math.cos(t) * r * .56, Math.sin(t) * r * .56, () => { A.begin(k, dark); k.quad([.012, .035, -r * .13], [.012, .035, r * .13], [0, -.045, r * .08], [0, -.045, -r * .08], [1, 0, 0]) }, [t, 0, 0])))); if (studs) k.one(() => ring(6, t => k.at(h - .1, Math.cos(t) * hub * 1.62, Math.sin(t) * hub * 1.62, () => lx(k, [[.03, 0], [.03, .07], [.016, .1], [0, .1]], { n: 5 })), .3)); else A.studs(k, 6, hub * 1.42, h - .012, .026); fifteen(k, q - .085, h - .07, .02, .12)
  })
}
/** The drive wheel: teeth on the inside, and outside them a wide domed drum with a ring of bolts. */
export function valentineSprocket(k) {
  k.one(() => ring(19, t => k.at(-.12, Math.cos(t) * .5, Math.sin(t) * .5, () => k.loft([{ y: -.05, p: rect(.09, .12) }, { y: .1, p: rect(.07, .05) }], { m: 'metal', low: false, top: false }), [t, 0, 0]))); lx(k, [[0, -.2], [.5, -.2], [.5, -.06], [.4, -.05]], { m: 'frame', n: 16 })
  lx(k, [[.42, -.05], [.455, -.04], [.455, .05], [.435, .06], [.455, .07], [.455, .16], [.435, .17], [.455, .18], [.45, .27], [.42, .325], [.36, .35], [.23, .36], [.215, .34], [.2, .355], [.06, .36], [.05, .4], [0, .41]], { n: 20, hi: [8] }); fifteen(k, .178, .352, .02, .24); for (const s of [1, -1]) k.at(.362, s * .32, s * .07, () => lx(k, [[.022, 0], [0, 0]], { n: 7, m: 'ink' }))
}
/** The Valentine's running gear (measured on two factory photographs, with the overall length of 5.41 m as the rule: first to last wheel 3.02 m, a hand's breadth of air between the tyres): on each side two bogies of one large and two small wheels, hung on a riveted bracket with one long spring that lies aslant between them. */
export const valentineGear = (rig, { link = valentineLink, dark } = {}) => A.gear(rig, {
  half: HALF, w: .605, pitch: .17, in: .045, link, sag: .02,
  road: [{ at: [1.61, -3.53], y: .495, r: .495, look: k => valentineWheel(k, .495, { hub: .13, dark }) }, { at: [.61, -.255, -1.665, -2.53], y: .405, r: .405, look: k => valentineWheel(k, .405, { dark }) }],
  sprocket: { at: [-4.67, .97], r: .5, look: valentineSprocket }, idler: { at: [2.92, 1.13], r: .475, look: k => valentineWheel(k, .475, { gaps: 0, hub: .15, studs: true }) },
  rollers: { at: [[-3.0, 1.38], [-1.33, 1.38], [.43, 1.38]], r: .2, look: k => { lx(k, [[.14, -.12], [.2, -.12], [.2, .12], [.14, .12]], { m: 'rubber', n: 12 }); lx(k, [[.145, .115], [.12, .13], [.1, .09], [.05, .1], [.04, .15], [0, .15]], { n: 10 }); A.studs(k, 5, .085, .095, .014) } },
  still: k => {
    for (const [z, s] of [[.692, 1], [-2.612, -1]]) k.at(0, 0, z, () => {
      // the bracket: a wedge of plate with flanges, the arms to the wheels, the spring towards the middle of the tank
      const Z = t => t * s; k.at(-.3, 0, 0, () => A.prism(k, [[Z(.42), 1.22], [Z(-.42), 1.22], [Z(-.07), .72], [Z(.1), .72]], { w: .3, b: .02 })); k.at(-.36, 1.2, 0, () => A.brick(k, .5, .06, 1.16))
      for (const [a, b] of [[.45, .12], [-.45, -.09]]) A.on(k, [-.15, .96, Z((a + b) / 2)], [1, 0, 0], () => A.brick(k, .05, .06, .62), [0, .5, Z((a - b))])
      k.one(() => { for (const [y, w] of [[1.12, .3], [.98, .2], [.84, .1]]) for (const t of [w, -w]) A.on(k, [-.145, y, Z(t)], [1, 0, 0], () => bolt(k, .022)) })
      for (const [a, ya, b, yb] of [[.05, .76, .918, .5], [0, .74, -.5, .5], [-.947, .43, -.08, .43]]) A.on(k, [-.3, (ya + yb) / 2, Z((a + b) / 2)], [1, 0, 0], () => A.brick(k, .13, .14, Math.hypot(a - b, ya - yb) + .1), [0, yb - ya, Z(b - a)])
      const P = [[-.24, .9], [-.66, .74]], L = Math.hypot(.42, .16), prof = [[0, 0]]; for (let i = 0; i < 6; i++) prof.push([.15, L * (i + .2) / 6], [.15, L * (i + .5) / 6], [.105, L * (i + .75) / 6]); prof.push([0, L])
      A.on(k, [-.16, P[0][1], Z(P[0][0])], [0, P[1][1] - P[0][1], Z(P[1][0] - P[0][0])], () => { k.lathe(prof, { n: 6 }); k.at(0, L, 0, () => k.lathe([[.1, -.02], [.1, .1], [.06, .15], [0, .15]], { n: 8 })) }, [1, 0, 0])
    })
    // the axles of the rollers, the front wheel with its crank, the housing of the drive
    k.one(() => { for (const z of [-3.0, -1.33, .43]) k.at(-.36, 1.38, z, () => k.rod(.055, .36, { axis: 'x', m: 'frame', n: 7 })) }); k.at(-.6, 1.13, 2.92, () => k.rod(.09, .6, { axis: 'x', m: 'frame', n: 8 })); A.on(k, [-.42, 1.22, 2.66], [1, 0, 0], () => A.brick(k, .16, .14, .66), [0, .35, -1])
    k.at(-.72, .97, -4.67, () => { lx(k, [[.5, 0], [.5, .22], [.42, .26], [.3, .46], [0, .46]], { n: 16 }); A.studs(k, 12, .455, .23, .026) })
  },
})

// ---------------------------------------------------------------- the hull
/** The Valentine's hull: the tub between the tracks, the long glacis with cut corners, the driver's box, the platform of the turret and the engine's box that falls away to the back. Returns the id of the driver's box. */
export function valentineHull(k) {
  A.prism(k, [[2.3, 1.98], [2.4, .74], [-4.2, .74], [-5.0, 1.14], [-5.05, 1.22], [-5.05, 1.74], [-4.5, 1.96], [-4.2, 1.96]], { w: 2.6, b: .03 })
  const P = (h, t, z, a, c, zc, d, za, e, g, zb) => [[h, t, z], [a, c, zc], [a - .04, d, za], [e, g, zb], [-e, g, zb], [-a + .04, d, za], [-a, c, zc], [-h, t, z]]
  // the nose, and over it the glacis plate with a lip
  skin(k, [P(.95, 1.93, 2.1, 1.28, 1.86, 2.1, 1.0, 2.1, .8, .74, 2.1), P(.68, 1.44, 3.1, 1.16, 1.33, 3.1, 1.02, 3.0, .72, .84, 2.9), P(.7, 1.41, 3.34, 1.12, 1.27, 3.32, 1.05, 3.24, .66, .93, 3.2)], {})
  const G = d => [[.96, 2.0 - d, 2.28], [1.27, 1.93 - d, 2.28], [1.13, 1.355 - d, 3.38], [.68, 1.495 - d, 3.4]].map(([x, y, z]) => [x, y, z])
  solid(k, [...G(0).slice(0, 4), ...G(0).reverse().map(([x, y, z]) => [-x, y, z])], [...G(.05), ...G(.05).reverse().map(([x, y, z]) => [-x, y, z])])
  k.one(() => { for (const [z, w, y] of [[2.44, .95, 1.932], [2.62, .98, 1.85], [2.95, 1.03, 1.7]]) A.on(k, [0, y, z], [0, .91, .41], () => A.brick(k, w, .045, .06, { foot: true })) })
  // the driver's box: an upright front plate, slanted doors on both sides
  const D = (a, y, z, b, c, zb, zc) => [[a, y, z], [b, c, zb], [b, 1.9, zc], [-b, 1.9, zc], [-b, c, zb], [-a, y, z]]; const id = k.piece
  skin(k, [D(.98, ROOF + .02, 1.3, 1.42, 2.14, 1.2, 1.2), D(.82, 2.4, 2.1, 1.1, 2.0, 2.32, 2.36)], {})
  // the platform, the slanted box of the engine and the fall to the back
  A.shell(k, [A.slice([[0, 1.3], [1.1, 1.3], [1.5, 1.05], [1.5, -1.1], [0, -1.1]], 1.9), A.slice([[0, 1.36], [1.12, 1.36], [1.5, 1.05], [1.5, -1.1], [0, -1.1]], 2.18), A.slice([[0, 1.42], [1.0, 1.42], [1.3, 1.0], [1.3, -1.1], [0, -1.1]], ROOF)], { b: .03, floor: false })
  const E = (a, y, b, c, z) => [[a, y, z], [b, c, z], [b, 1.9, z], [-b, 1.9, z], [-b, c, z], [-a, y, z]]
  skin(k, [E(1.0, ROOF + .03, 1.5, 2.16, -1.08), E(1.0, ROOF + .03, 1.5, 2.16, -3.15), E(1.24, 2.0, 1.34, 1.93, -4.5)], {}); return id
}
/** The guards: level sheets with a rim, bent down in front (with a pointed side plate) and behind, a small upright plate at the inner end of each. */
export function valentineGuards(k) {
  const F = [[2.55, GUARD], [3.27, GUARD + .01], [3.58, 1.69]], B = [[-4.72, GUARD], [-5.22, 1.8], [-5.5, 1.42]]
  k.mirror(() => {
    k.at((1.28 + OUT) / 2, GUARD - .02, -1.1, () => A.brick(k, OUT - 1.28, .04, 7.34)); bent(k, F, 1.5, OUT, .035, { wide: [[1.5, OUT], [1.56, OUT], [1.44, OUT]] }); bent(k, B, 1.52, OUT, .035)
    k.at(OUT - .015, GUARD - .05, -1.4, () => A.brick(k, .05, .1, 6.7)); k.at(OUT, 0, 0, () => { A.prism(k, [[1.92, GUARD - .06], [2.3, 1.67], [3.02, 1.42], [3.58, 1.69], [3.27, GUARD + .01], [1.92, GUARD]], { w: .035, b: 0 }); A.prism(k, [[-4.5, GUARD], [-4.72, GUARD], [-5.22, 1.8], [-5.5, 1.42], [-5.42, 1.42], [-5.0, 1.72], [-4.5, GUARD - .1]], { w: .035, b: 0 }) })
    // the plates at the inner end
    k.at(1.5, 0, 0, () => { A.prism(k, [[2.5, GUARD], [3.27, GUARD], [3.56, 1.7], [3.36, 1.42], [2.7, 1.7]], { w: .03, b: 0 }); A.prism(k, [[-4.1, GUARD], [-4.5, 2.12], [-4.86, 2.1], [-5.22, 1.8], [-5.5, 1.42], [-5.36, 1.3], [-4.9, 1.6]], { w: .03, b: 0 }) })
    k.one(() => { for (const [z, y] of [[2.05, 1.88], [2.55, 1.86], [3.0, 1.84], [2.42, 1.7], [2.98, 1.5]]) A.on(k, [OUT + .018, y, z], [1, 0, 0], () => bolt(k, .024)); for (const z of [.9, -.2, -1.3, -2.4, -3.5, -4.4]) A.on(k, [OUT + .01, GUARD - .05, z], [1, 0, 0], () => bolt(k, .022)); for (const x of [1.62, 1.84, 2.06]) A.on(k, [x, 1.865, -4.98], [0, .97, -.25], () => bolt(k, .024)) })
  })
}
/** The guard of a periscope: a ring collar on a round foot, open to the front, with the dark head of the glass standing inside. */
const collar = (k, r = .165, h = .19) => { k.lathe([[r + .05, -.02], [r + .05, .015], [0, .02]], { n: 16 }); A.arc(k, [r - .03, r], [0, h], [PI * .27, PI * 1.73], { axis: 'y', n: 13 }); k.at(0, .02, -.02, () => { A.brick(k, .2, .13, .13, { m: 'frame', foot: true }); k.at(0, .075, .068, () => A.brick(k, .15, .08, .008, { m: 'ink' })) }) }
/** The front: the driver's visor with its thick block, two round periscope mounts, the doors at the sides, two shaded lamps, lugs with shackles. */
export function valentineFront(k) {
  A.on(k, [-.04, 2.15, 2.235], [0, .48, .88], () => { k.plate(rect(.46, .25), .03, { b: .01 }); k.at(0, .03, 0, () => k.loft([{ y: 0, p: rect(.38, .19) }, { y: .15, p: rect(.33, .13) }], {})); k.at(-.29, .02, -.09, () => A.brick(k, .14, .05, .05)) })
  k.mirror(s => {
    k.at(.36, 2.465, 1.84, () => collar(k), [.16, 0, 0])
    // the door: a raised plate with its hinge and handle
    const W = [[1.08, 2.03, 2.26], [1.38, 2.16, 1.3], [1.01, 2.52, 1.4], [.84, 2.4, 2.05]].map(([x, y, z]) => [x + .02, y + .025, z + .01]); panel(k, W, { th: .03, from: [0, 1.5, 1.5] }); A.onWall(k, W, .5, .8, () => A.handle(k, .22, .09)); k.one(() => { for (const [u, v] of [[.12, .85], [.3, .88], [.86, .85], [.08, .2], [.36, .12], [.7, .12], [.92, .2]]) A.onWall(k, W, u, v, () => bolt(k, .026)) })
    // the lamp on its post, with a wire round it
    k.at(.99, 1.76, 2.98, () => { k.at(0, .1, 0, () => A.brick(k, .06, .28, .05)); k.at(0, .29, 0, () => { lz(k, [[0, -.13], [.08, -.11], [.13, -.02], [.13, .1], [.115, .12]], { hi: [3] }); lz(k, [[.12, .105], [0, .11]], { m: 'frame', n: 12 }); k.at(0, .02, .12, () => A.brick(k, .13, .03, .02, { m: 'glass' })) }); k.tube([[-.04, .02, .08], [.17, .06, .2], [.21, .26, .2], [.13, .4, .1]], .013, { n: 4, m: 'frame' }) })
    // a small side lamp on the guard
    k.at(2.06, GUARD + .11, 2.46, () => { k.at(0, -.08, 0, () => A.brick(k, .05, .08, .1)); lz(k, [[0, -.11], [.07, -.1], [.075, -.08], [.075, .1], [.06, .11]], { n: 10 }); lz(k, [[.062, .09], [0, .09]], { n: 10, m: 'ink' }) })
    // two lugs at each corner of the nose with a D shackle between them
    for (const x of [1.02, 1.24]) k.at(x, 0, 0, () => A.prism(k, [[3.1, 1.38], [3.36, 1.34], [3.5, 1.26], [3.5, 1.16], [3.4, 1.1], [3.1, 1.12]], { w: .07, b: .015 })); k.at(1.13, 1.2, 3.3, () => A.brick(k, .22, .26, .12)); k.one(() => { for (const y of [1.14, 1.24, 1.34]) A.on(k, [.92, y, 3.29], [0, 0, 1], () => bolt(k, .024)) })
    A.on(k, [1.02, 1.2, 3.46], [0, 0, 1], () => A.shackle(k, { w: .16, l: .3, r: .035 }))
  })
}
/** The engine deck: plates behind the turret, five air slots on each slant with a door below them, and the long ribbed cover with four handles that falls to the back. */
export function valentineDeck(k) {
  const y = ROOF + .03; k.at(0, y, -2.22, () => { k.plate(rect(.62, 1.76), .035, { b: .012 }); k.at(0, .035, .3, () => A.roundHatch(k, .14, { grip: false, hinge: null })); k.one(() => { for (let i = 0; i < 5; i++) for (const x of [-.27, .27]) k.at(x, .035, -.7 + i * .35, () => bolt(k, .026)) }) })
  k.mirror(() => {
    k.at(.66, y, -2.22, () => { k.plate(rect(.62, 1.76), .03, { b: .01 }); k.at(.1, .03, .4, () => A.handle(k, .24, .08), [0, PI / 2, 0]); k.at(.1, .03, -.45, () => A.handle(k, .24, .08), [0, PI / 2, 0]) })
    const N = [.42, .5, 0], S = (t, z, fn) => A.on(k, [lerp(1.0, 1.5, t), lerp(y, 2.16, t), z], N, fn, [0, 0, 1])
    S(.4, -1.98, () => k.plate(rect(.44, 1.5), .012, { b: 0, m: 'ink' })); k.one(() => { for (let i = 0; i < 6; i++) S(.4, -1.27 - i * .285, () => A.brick(k, .48, .06, .17, { foot: true })) }); S(.72, -1.98, () => A.brick(k, .05, .05, 1.62, { foot: true })); S(.05, -1.98, () => A.brick(k, .05, .06, 1.62, { foot: true }))
    k.one(() => { for (let i = 0; i < 5; i++) for (const z of [-2.92, -3.06]) S(.1 + i * .2, z, () => bolt(k, .024)); for (const z of [-1.55, -2.1, -2.65]) A.on(k, [1.505, 2.1, z], [1, 0, 0], () => { A.brick(k, .14, .05, .16); k.at(0, .02, .1, () => k.rod(.03, .16, { axis: 'x', n: 6 })) }) })
  })
  // the ribbed cover: plates with a round edge and a dark gap between them
  const n = [0, 1.35, -.58], up = [0, .58, 1.35], T = (x, t, fn, h = 0) => A.on(k, [x, lerp(y, 2.0, t) + h, lerp(-3.15, -4.5, t) - h * .43], n, fn, up)
  T(0, .47, () => k.plate([[-.98, .7], [.98, .7], [1.18, -.7], [-1.18, -.7]], .015, { b: 0, m: 'ink' })); k.one(() => { for (let i = 0; i < 7; i++) T((i - 3) * .305, .47, () => { A.brick(k, .2, .05, 1.4, { foot: true }); k.at(-.09, .05, -.7, () => k.rod(.045, 1.4, { axis: 'z', n: 6 })) }) })
  for (const x of [.17, -.2]) for (const t of [.2, .66]) T(x, t, () => A.handle(k, .26, .11), .045); for (const x of [.72, -.72]) T(x, .32, () => { k.at(0, .05, 0, () => A.brick(k, .1, .1, .12)); k.at(0, .1, 0, () => A.brick(k, .2, .04, .06)) }, .045); k.at(0, 1.99, -4.54, () => A.brick(k, 2.5, .07, .07))
}
/** The back: a shallow plate with two handles and hinges, the upright plate between the housings of the drive, shackles, bolts. */
export function valentineStern(k) {
  const n = [0, .93, -.37]; for (const x of [.3, -.3]) A.on(k, [x, 1.875, -4.76], n, () => A.handle(k, .3, .11)); k.one(() => { for (let i = 0; i < 4; i++) k.mirror(() => A.on(k, [1.12, 1.94 - i * .06, -4.58 - i * .14], n, () => bolt(k, .028))) })
  A.on(k, [0, 1.46, -5.05], [0, 0, -1], () => { k.plate(rect(2.3, .5), .035, { b: .015 }); k.mirror(() => { k.at(.42, .03, .25, () => { A.brick(k, .2, .07, .14); k.at(-.1, .04, .03, () => k.rod(.04, .2, { axis: 'x', n: 6 })); k.at(0, .03, -.16, () => A.brick(k, .11, .05, .2)) }); k.one(() => { for (let i = 0; i < 5; i++) k.at(1.06, .035, (i - 2) * .1, () => bolt(k, .026)) }) }) })
  k.mirror(() => { A.on(k, [1.33, 1.32, -5.02], [0, 0, -1], () => { k.plate(rect(.2, .72), .1, { b: .03 }); k.at(0, .1, -.02, () => { A.brick(k, .07, .2, .28); k.at(0, .1, -.02, () => A.shackle(k, { w: .15, l: .3, r: .034 })) }) }) }); k.one(() => { for (let i = 0; i < 7; i++) A.on(k, [(i - 3) * .33, 1.05, -4.86], [0, -.9, -.45], () => bolt(k, .026)) })
  A.on(k, [-.86, 1.62, -5.09], [0, 0, -1], () => { k.at(0, .05, 0, () => A.brick(k, .13, .1, .09, { m: 'frame' })); k.at(0, .1, 0, () => k.lathe([[.03, 0], [0, .01]], { n: 8, m: 'glass' })) })
}
/** What lies on the guards. Right: two long boxes, a crate of rounds, tools, a roll of canvas, a mirror on a stalk. Left: the silencer in its frame with a flat outlet, spare shoes that stand on edge, a shovel. */
export function valentineStowage(k) {
  // right
  for (const [a, b, h] of [[-3.48, -1.58, 2.18], [-1.56, 1.16, 2.22]]) {
    pull(k, [[-1.52, GUARD], [-2.2, GUARD], [-2.2, h - .04], [-1.52, h + .02]], a, b); pull(k, [[-1.5, h + .05], [-2.22, h], [-2.22, h - .06], [-1.5, h - .02]], a - .015, b + .015)
    k.one(() => { const n = b - a > 2 ? 4 : 3; for (let i = 0; i < n; i++) k.at(-2.22, h - .1, lerp(a, b, (i + .5) / n), () => { A.brick(k, .035, .17, .05, { m: 'frame' }); k.at(-.015, -.04, 0, () => A.brick(k, .035, .05, .07, { m: 'frame' })) }) })
  }
  k.at(-1.86, GUARD, 1.86, () => { for (const s of [1, -1]) { k.at(s * .27, .19, 0, () => A.brick(k, .035, .3, 1.24, { m: 'trim' })); k.at(0, .19, s * .62, () => A.brick(k, .56, .3, .035, { m: 'trim' })) } k.at(0, .03, 0, () => A.brick(k, .54, .04, 1.22, { m: 'trim' })); k.at(-.29, .2, 0, () => A.brick(k, .02, .04, 1.24, { m: 'frame' })); k.one(() => { for (let i = 0; i < 4; i++) k.at((i - 1.5) * .125, .2, -.45, () => { k.rod(.05, .62, { axis: 'z', m: 'metal', n: 7 }); k.at(0, 0, .62, () => lz(k, [[.045, 0], [.03, .14], [0, .24]], { m: 'main', n: 7 })) }) }); k.at(.05, .37, -.2, () => A.brick(k, .5, .03, .5, { m: 'trim' }), [0, .1, 0]) })
  k.at(-1.86, 2.24, -.4, () => A.tool(k, 'shovel', .8)); k.at(-1.75, 2.25, -1.15, () => { k.rod(.085, .9, { axis: 'z', n: 10 }); k.at(0, 0, .9, () => lz(k, [[.1, 0], [.1, .07], [.06, .1], [0, .1]], { n: 10 })) }, [0, .08, 0]); k.at(-2.02, 2.24, -1.05, () => k.rod(.03, 1.5, { axis: 'z', m: 'frame', n: 6 }))
  k.at(-1.86, GUARD, -4.16, () => { A.bedroll(k, .78, .19); k.at(.03, .02, .34, () => A.bedroll(k, .7, .15), [0, .12, 0]); k.at(-.02, .3, .16, () => A.bedroll(k, .6, .1), [0, -.1, .06]) })
  k.at(-1.98, GUARD, 2.95, () => { k.lathe([[.05, 0], [.05, .04], [.02, .06], [.018, .6], [0, .6]], { n: 6, m: 'frame' }); k.at(0, .66, .02, () => A.brick(k, .34, .16, .03)); k.at(0, .66, .002, () => A.brick(k, .29, .12, .004, { m: 'glass' })); k.at(.24, .03, .05, () => { A.brick(k, .13, .12, .12); k.at(0, .02, .07, () => lz(k, [[.05, 0], [0, .015]], { m: 'glass', n: 8 })) }) })
  // left
  k.at(1.84, 2.27, 0, () => {
    k.at(0, 0, -.88, () => lz(k, [[0, 0], [.17, 0], [.2, .03], [.2, 2.05], [.17, 2.08], [0, 2.08]], { n: 16 })); k.at(-.04, .02, -1.5, () => lz(k, [[.1, 0], [.12, .02], [.12, .62], [0, .62]], { n: 12 })); k.at(-.18, .02, -1.42, () => k.rod(.11, .2, { axis: 'x', n: 10 }))
    for (const z of [-.86, 1.18]) { k.tube([[-.32, .06, z], [.1, .1, z], [.3, -.34, z]], .025, { n: 4, step: 1 }); k.at(.0, -.24, z, () => A.brick(k, .5, .08, .05)) } k.at(.3, -.3, .16, () => A.brick(k, .03, .06, 2.1)); k.one(() => { for (const z of [-.5, .16, .8]) k.at(.26, -.22, z, () => A.brick(k, .05, .16, .05)) })
    // the flat outlet that widens to the front
    const O = (z, x, y, w, h) => ring4(x, y, w, h, z); skin(k, [O(1.16, 0, 0, .24, .24), O(1.5, .02, -.1, .3, .16), O(2.05, .1, -.25, .46, .07)], {}); k.at(.1, -.25, 2.055, () => A.brick(k, .4, .035, .006, { m: 'ink' }))
  })
  for (let i = 0; i < 4; i++) k.at(1.62, GUARD + .16, 2.3 + i * .17, () => { k.one(() => valentineLink(k, .3, .26)); k.at(0, -.04, 0, () => A.brick(k, .32, .08, .1, { m: 'frame' })) }, [PI / 2, 0, 0]); k.at(1.62, GUARD + .02, 2.55, () => A.brick(k, .36, .03, .74))
  k.at(1.95, GUARD, -2.2, () => A.tool(k, 'shovel', .85)); k.at(1.66, GUARD, -3.3, () => A.tool(k, 'pick', .7)); k.at(2.05, GUARD, -3.55, () => A.tool(k, 'bar', .75)); k.at(-1.34, 2.24, -3.3, () => A.aerial(k, 2.3, { r: .013 }), [.16, 0, 0])
}
const ring4 = (x, y, w, h, z) => [[x + w / 2, y + h / 2, z], [x + w / 2, y - h / 2, z], [x - w / 2, y - h / 2, z], [x - w / 2, y + h / 2, z]]
/** The towing cable that comes over the driver's left door and hangs with both eyes on the left shackle. */
export function valentineCable(k) {
  for (const d of [0, .09]) A.cable(k, [[.5 + d, ROOF + .08, 1.5], [.8 + d, 2.5, 1.9], [1.02 + d, 2.3, 2.3], [1.1 + d, 2.02, 2.75], [1.12 + d, 1.7, 3.2], [1.1 + d, 1.46, 3.5], [1.08 + d * .6, 1.2, 3.58 + d * .5]], { r: .032, eyes: false })
  A.on(k, [1.02, 1.24, 3.5], [0, 0, 1], () => { A.shackle(k, { w: .16, l: .34, r: .04 }); for (const x of [.0, .13]) k.at(x - .06, .1, -.2, () => { A.arc(k, [.055, .1], [-.03, .03], [0, PI * 2], { axis: 'y', m: 'metal', n: 10 }); k.at(0, 0, .16, () => A.brick(k, .07, .07, .16, { m: 'metal' })) }) })
}

// ---------------------------------------------------------------- the turret of the last marks. y = 0 is its foot
const roofY = z => (z > -.5 ? 1.18 - (z + .5) * .058 : 1.18 - (-.5 - z) * .03)
/** The turret of the Valentine IX to XI: bolted side plates that open to the back, a cast front with two round cheeks, a bulge above the gun, a slot on the left. Returns the id of its walls. */
export function valentineTurret(k, { prow = true } = {}) {
  k.lathe([[1.16, -.03], [1.16, .06]], { n: 26, m: 'frame' }); let id
  k.one(() => { id = k.piece; const B = [[0, .5], [1.09, .5], [1.235, -.86], [.94, -1.68], [0, -1.74]]; A.shell(k, [A.slice(B, .02), A.slice(B, (x, z) => roofY(z))], { b: .04, floor: false })
  // the cast front: undercut at the foot, round in plan
  const C = (s, z) => [[0, 1.38 - z], [.34, 1.38 - z], [.6, 1.25 - z * .9], [.84 * s, 1.0 - z * .7], [1.01 * s, .72 - z * .3], [1.092, .46], [0, .46]]
  A.shell(k, [A.slice(C(.98, .26), .03), A.slice(C(.98, .22), .26), A.slice(C(1, 0), .36), A.slice(C(1, 0), .84), A.slice(C(.99, .05), 1.0), A.slice(C(.95, .16), (x, z) => roofY(z))], { soft: true, b: 0, floor: false }); if (prow) besaProw(k) })
  if (prow) besaSlot(k)
  // the plate the gun looks out of, between two ribs, and the round bulge above it
  for (const [x, w, z] of [[.3, .12, 1.56], [-.24, .06, 1.58]]) k.at(x, 0, 0, () => A.prism(k, [[1.1, .34], [z - .06, .32], [z, .4], [z, .86], [z - .08, 1.02], [1.05, 1.07]], { w, b: .025 }))
  k.at(.03, .82, 1.32, () => lz(k, [[.27, -.06], [.27, .04], [.245, .15], [.18, .24], [.09, .28], [0, .29]], { n: 18, soft: true }), [0, 0, 0], [1, 1.05, 1]); k.at(.03, .42, 1.38, () => { lz(k, [[.27, -.04], [.27, .07], [.235, .1], [.2, .06]], { n: 18, hi: [1] }) }); k.at(.03, .3, 1.42, () => A.brick(k, .5, .1, .16))
  // left: the slot of the sight in the round cheek, and the oval lid on its side
  A.on(k, [.6, .72, 1.215], [.42, 0, .9], () => { k.plate(A.oblong(.19, .5, .09, 3), .035, { b: .015 }); k.at(0, .036, 0, () => k.plate(A.oblong(.09, .38, .044, 3), .006, { b: 0, m: 'ink' })) })
  A.on(k, [1.005, .52, .75], [.92, 0, .38], () => { k.plate(rect(.32, .3, .05), .05, { b: .02 }); k.at(0, .05, 0, () => k.lathe([[.115, 0], [.11, .025], [0, .03]], { n: 14, hi: [1] })) })
  k.one(() => {
    // the bolts of both seams, along the foot and round the back
    const q = [1.3, 0, .14], W = (s, z, y, fn) => A.on(k, [s * (1.09 + (.5 - z) * .1077), y, z], [s * q[0], 0, q[2]], fn)
    for (const s of [1, -1]) { for (const [z, y] of [[.42, 1.02], [.3, .86], [.42, .7], [.3, .54], [.42, .38], [.3, .22]]) W(s, z, y, () => bolt(k, .042)); for (const z of [.36, .1, -.16, -.42, -.68]) W(s, z, .08, () => bolt(k, .042)); for (const y of [.3, .56, .82, 1.04]) A.on(k, [s * 1.196, y, -.9], [s * .88, 0, -.29], () => bolt(k, .036)) }
    for (const x of [-.7, -.35, 0, .35, .7]) A.on(k, [x, .08, -1.74 + Math.abs(x) * .064], [0, 0, -1], () => bolt(k, .042))
  })
  // the round ports on both sides
  k.mirror(() => A.on(k, [1.09 + 1.08 * .1077, .56, -.58], [1.3, 0, .14], () => { k.plate(A.oblong(.32, .42, .14, 3), .035, { b: .015 }); k.at(0, .035, -.02, () => k.lathe([[.125, 0], [.12, .05], [.08, .075], [0, .08]], { n: 14, hi: [1] })); k.at(0, .05, .15, () => A.brick(k, .2, .06, .07)); k.one(() => { for (const [x, z] of [[.12, -.14], [-.12, -.14]]) k.at(x, .035, z, () => bolt(k, .024)) }) }))
  return id
}
/** The cast prow of the machine gun beside the gun of the Valentine X and XI, with its upright slot. */
export function besaProw(k) {
  solid(k, [[-.98, .3, .74], [-.98, .74, .74], [-.7, .96, .9], [-.24, .84, 1.14], [-.24, .3, 1.14]], [[-.68, .32, 1.62], [-.68, .72, 1.59], [-.5, .83, 1.58], [-.28, .8, 1.62], [-.28, .32, 1.64]])
}
const besaSlot = k => {
  A.on(k, [-.46, .56, 1.632], [-.03, 0, 1], () => { k.plate(A.oblong(.17, .42, .08, 3), .025, { b: .01 }); k.at(0, .026, 0, () => k.plate(A.oblong(.1, .34, .048, 3), .006, { b: 0, m: 'ink' })); k.one(() => { for (const [x, z] of [[.14, .16], [-.13, .18], [.14, -.18], [-.13, -.2]]) k.at(x, 0, z, () => bolt(k, .022)) }) })
}
/** Two smoke throwers on the right wall of a turret: wide tubes that point ahead and up. Drawn on the wall, whose front lies at -X. */
export function smokeThrowers(k) {
  A.brick(k, .16, .1, .66, { m: 'frame', foot: true }); for (const [x, z] of [[.06, .17], [.03, -.05]]) A.on(k, [x, .22, z], [-.86, .05, .5], () => { k.lathe([[0, -.3], [.06, -.3], [.07, -.24], [.105, -.2], [.105, .26], [.12, .27], [.12, .32], [.098, .32]], { n: 12, hi: [5] }); k.lathe([[0, .1], [.09, .1], [.1, .322]].reverse(), { n: 12, m: 'ink' }) }, [0, 0, 1])
}
/** Its roof: a hatch of two flaps that fold outward, periscopes with raised lids, a fan, feet for two aerials. */
export function valentineRoof(k, { aerials = [[-.86, -1.28, 1.9], [.24, -1.5, 1.5]] } = {}) {
  const R = (x, z, fn, turn = 0) => k.at(x, roofY(z), z, fn, [z > -.5 ? .058 : -.03, turn, 0])
  R(0, -.48, () => { k.plate(rect(1.52, .9, .06), .03, { b: .01 }); for (const s of [1, -1]) k.at(s * .355, .03, 0, () => { k.plate(rect(.69, .8, .07), .05, { b: .02 }); k.at(-s * .16, .05, .14, () => A.handle(k, .2, .08)); k.one(() => { for (const z of [.24, -.24]) k.at(s * .31, .05, z, () => { A.brick(k, .2, .04, .08); k.at(s * .06, .01, -.07, () => k.rod(.032, .14, { axis: 'z', n: 6 })) }) }) }) })
  for (const [x, z] of [[.48, .62], [-.62, -1.3]]) R(x, z, () => { k.lathe([[.17, 0], [.17, .04], [.14, .06], [0, .06]], { n: 14, hi: [1] }); k.at(0, .1, 0, () => A.brick(k, .2, .12, .14, { m: 'frame' })); k.at(0, .19, .0, () => A.brick(k, .3, .025, .26), [-.3, 0, 0]) })
  R(-.12, .46, () => { k.plate(rect(.42, .24, .03), .05, { b: .015 }); k.at(0, .07, 0, () => A.brick(k, .14, .06, .1)) }); R(-.62, .4, () => A.mushroom(k, .16, .1)); R(.74, .1, () => A.brick(k, .12, .1, .2, { foot: true }))
  for (const [x, z, h] of aerials) R(x, z, () => A.aerial(k, h, { r: .014 }))
}
/** The 75 mm gun of the Valentine XI with its flared brake. y = 0 is its axis, z = 0 the trunnions, .9 in front of the ring's middle. */
export function valentineGun(k, { tip = 4.35 } = {}) {
  lz(k, [[0, .0], [.19, .06], [.2, .5]], { n: 14 }); let e; k.moving('recoil', [0, 0, .5], () => { A.barrel(k, [[.3, .185], [.7, .18], [.78, .165], [1.7, .145], [tip - .5, .115]], { open: false, n: 14 }); e = A.brake(k, tip - .5, .115, { form: 'single', R: .18, l: .5 }) })
  return { mouth: [[0, 0, e]] }
}

// Valentine XI, 1944-45: a small low tank on two bogies a side, each with one large and two small wheels; a tall turret, wider behind, with a cast front; the 75 mm gun with its brake and the machine gun in a prow beside it; boxes on the right guard, the silencer on the left; three aerials of a command tank.
models['uk-valentine-11'] = { family: 'uk-valentine', real: true, paint: GREEN, build(rig) {
  valentineGear(rig)
  rig.add('body', null, k => {
    const id = valentineHull(k); valentineGuards(k); valentineFront(k); valentineDeck(k); valentineStern(k); valentineStowage(k); valentineCable(k)
    for (const d of [-.018, 0, .018]) A.on(k, [-.52 + d, 2.21, 2.21], [0, .48, .88], () => serial(k, 'c1', .27, { on: id }))
  })
  const tur = rig.node(null, [0, ROOF + .03, 0])
  rig.add('turret', tur, k => { valentineTurret(k); valentineRoof(k); A.on(k, [-1.165, .62, -.24], [-1.3, 0, .14], () => smokeThrowers(k)) })
  rig.main = rig.add('main', rig.node(tur, [0, .42, .9]), k => { k.at(-.46, .15, .74, () => { k.rod(.03, .34, { axis: 'z', m: 'frame', n: 8 }); k.at(0, 0, .3, () => lz(k, [[.03, 0], [.045, .02], [.045, .06], [0, .06]], { n: 8, m: 'frame' })) }); return valentineGun(k) })
  return { tur }
} }

// ================================================================ the early marks: 2-pounder, turret for two men, sand shields of the desert. In units, as above.
/** Light stone of the desert in 1942. Wood and canvas are 'trim'. */
export const STONE = { main: '#d2b27c', frame: '#55503f', trim: '#a08a5c', panel: '#6a6c4c', metal: '#8d8473', rubber: '#3a3835', glow: '#ffc54a', accent: '#f4f1e6', ink: '#15140f', glass: '#b6d0d2' }
/** The track of 1941-42: a plate with two outer pads, the middle one set back with a square hole, two horns inside. Lighter than valentineLink. */
export const earlyLink = (k, w, p) => {
  const a = w * .485, b = p * .44; A.begin(k, 'frame'); for (const s of [1, -1]) k.quad([-a, s * .025, s * b], [a, s * .025, s * b], [a, s * .025, -s * b], [-a, s * .025, -s * b])
  const pad = (x, z, c, l) => k.loft([{ y: .02, p: rect(c, l).map(([u, v]) => [u + x, v + z]) }, { y: .07, p: rect(c * .92, l * .66).map(([u, v]) => [u + x, v + z]) }], { m: 'metal', low: false })
  for (const s of [1, -1]) { pad(s * w * .33, p * .1, w * .32, p * .56); A.begin(k, 'frame'); const x = s * w * .2, q = p * .28; for (const f of [1, -1]) k.quad([x - f * .035, -.02, f * q], [x - f * .02, -.13, 0], [x + f * .02, -.13, 0], [x + f * .035, -.02, f * q]) }
  pad(0, -p * .16, w * .3, p * .5); A.begin(k, 'ink'); k.quad([-.05, .074, -p * .03], [.05, .074, -p * .03], [.05, .074, -p * .3], [-.05, .074, -p * .3], [0, 1, 0])
}
/** The guards with the sand shields of the desert tanks. strip: instead of the ledge a flat rail stands off on brackets, from end to end, as the Bishop has it (its shadow falls on the shield as a dark band). In all: level sheets, folded down at both ends, and long side plates with straps over their joints. rail: the height of the ledge along them (0: none), foot: how low they reach. */
export function sandShields(k, { rail = 1.4, foot = 1.1, straps = [1.06, -.95, -3.15], strip = false } = {}) {
  k.mirror(() => {
    const F = [[2.6, GUARD], [3.56, 1.55]], B = [[-4.78, GUARD], [-5.5, 1.36]]
    k.at((1.28 + OUT) / 2, GUARD - .02, -1.09, () => A.brick(k, OUT - 1.28, .04, 7.38)); bent(k, F, 1.5, OUT, .035); bent(k, B, 1.5, OUT, .035)
    k.at(OUT, 0, 0, () => A.prism(k, [[2.6, GUARD + .01], [3.57, 1.56], [3.27, foot - .01], [-4.95, foot], [-5.51, 1.36], [-4.78, GUARD + .01]], { w: .035, b: 0 }))
    k.at(1.5, 0, 0, () => { A.prism(k, [[2.5, GUARD], [2.6, GUARD], [3.56, 1.55], [3.3, 1.32], [2.7, 1.66]], { w: .03, b: 0 }); A.prism(k, [[-4.1, GUARD], [-4.5, 2.12], [-4.86, 2.1], [-5.1, 1.86], [-5.5, 1.36], [-4.9, 1.5]], { w: .03, b: 0 }) })
    for (const z of straps) { k.at(OUT + .03, (GUARD + foot) / 2, z, () => A.brick(k, .035, GUARD - foot + .02, .08)); k.at(OUT - .1, GUARD + .015, z, () => A.brick(k, .28, .03, .08)) }
    if (strip) { k.at(OUT + .14, rail, -.95, () => k.plate(rect(.09, 7.8), .022, { b: 0 }), [0, 0, -PI / 2]); k.one(() => { for (const z of [2.7, 1.5, .1, -1.35, -2.7, -3.8, -4.7]) k.at(OUT + .075, rail, z, () => A.brick(k, .13, .07, .16)) }) } else if (rail) k.at(OUT + .005, rail, -1.0, () => k.plate(rect(.05, 7.2), .07, { b: 0 }), [0, 0, -PI / 2])
    k.one(() => { for (const z of straps) for (const y of [foot + .08, foot + .3, GUARD - .22]) for (const d of [.09, -.09]) A.on(k, [OUT + .018, y, z + d], [1, 0, 0], () => bolt(k, .018)); for (const z of [2.3, 1.7, .5, -.2, -1.6, -2.4, -3.8, -4.5]) A.on(k, [OUT + .018, GUARD - .07, z], [1, 0, 0], () => bolt(k, .018)); for (const [z, y] of [[2.5, 1.5], [2.5, 1.25], [2.72, 1.72], [2.95, 1.5]]) A.on(k, [OUT + .018, y, z], [1, 0, 0], () => bolt(k, .018)) })
  })
}
/** The rivets of the early hull: along the lip and the sides of the glacis, round the driver's box and along the platform. */
export function earlyRivets(k) {
  const g = [0, .91, .41], G = (x, t, fn) => A.on(k, [x, lerp(1.99, 1.46, t), lerp(2.3, 3.36, t)], g, fn), r = (k, s = .028) => k.lathe([[s, 0], [s * .6, s * .8], [0, s]], { n: 5 })
  k.one(() => {
    for (let i = 0; i < 12; i++) G((i - 5.5) * .118, .94, () => r(k)); for (let i = 0; i < 9; i++) G((i - 4) * .2, .03, () => r(k, .022))
    k.mirror(() => { for (let i = 0; i < 6; i++) A.on(k, [lerp(1.2, 1.06, i / 5), lerp(1.9, 1.38, i / 5), lerp(2.36, 3.28, i / 5)], [.35, .86, .36], () => r(k)); for (let i = 0; i < 4; i++) A.on(k, [.1 + i * .22, 2.35, 2.145], [0, .48, .88], () => r(k, .02)) })
    k.mirror(() => { for (let i = 0; i < 9; i++) A.on(k, [1.5, 2.1, .9 - i * .23], [1, 0, 0], () => r(k, .022)); for (let i = 0; i < 6; i++) A.on(k, [.2 + i * .17, ROOF + .0, 1.34], [0, 1, .2], () => r(k, .02)) })
  })
}
/** The silencer of the early marks on the left guard: a half-round cover on two slanted straps, open behind, and a pipe that runs on to the front with a flat end. */
export function earlySilencer(k) {
  k.at(1.74, 2.2, 0, () => {
    lz(k, [[.27, -1.5], [.285, -1.47], [.285, 1.1], [.27, 1.13], [0, 1.13]], { n: 18, hi: [0, 2] }); lz(k, [[0, -1.42], [.262, -1.42]], { n: 16, m: 'ink' }); k.at(.0, -.02, 0, () => lz(k, [[0, -1.58], [.1, -1.56], [.13, -1.4], [.13, -1.3]], { n: 10, m: 'frame' })); k.at(-.16, -.02, -1.5, () => k.rod(.08, .3, { axis: 'x', n: 8, m: 'frame' }))
    for (const z of [1.17, -1.3]) { k.tube([[-.3, .12, z], [-.08, .3, z], [.14, .22, z], [.42, -.25, z]], .03, { n: 4, step: 1 }); k.at(.05, -.25, z, () => A.brick(k, .7, .04, .07)) } k.one(() => { for (const z of [.7, .25, -.2, -.65, -1.1]) k.at(.24, -.19, z, () => A.brick(k, .035, .16, .05)) }); k.at(.3, -.245, -.1, () => A.brick(k, .05, .05, 2.5))
    lz(k, [[.1, 1.1], [.1, 1.42], [0, 1.42]], { n: 10, m: 'frame' }); skin(k, [ring4(.02, 0, .2, .2, 1.38), ring4(.06, -.06, .21, .17, 1.75), ring4(.14, -.18, .34, .07, 2.15)], {}); k.at(.14, -.18, 2.155, () => A.brick(k, .28, .035, .006, { m: 'ink' }))
  })
}
/** The long-range fuel drum of the desert tanks, on its feet over the left guard behind the silencer: 1.25 m long, with two bands. Its middle lies at z. */
export function fuelDrum(k, z = -2.55, x = 1.84) {
  k.at(x, 2.58, z, () => { lz(k, [[0, -1.03], [.33, -1.03], [.35, -1.05], [.36, -1.0], [.36, 1.0], [.35, 1.05], [.33, 1.03], [0, 1.03]], { n: 20, hi: [2, 4] }); for (const d of [.53, -.53]) { lz(k, [[.365, d - .04], [.378, d - .04], [.378, d + .04], [.365, d + .04]], { n: 20, m: 'frame' }); for (const s of [1, -1]) k.at(s * .2, -.48, d + .0, () => A.brick(k, .05, .36, .07)); k.at(0, -.4, d, () => A.brick(k, .5, .08, .06)) } k.at(0, 0, 1.032, () => { A.brick(k, .5, .035, .012); k.at(.1, .2, 0, () => lz(k, [[.05, 0], [.05, .03], [0, .03]], { n: 8 })) }) })
}
/** The two long boxes on the right guard with their clasps, and the open rack in front of them. gap: the forward half of the rear box stands open. rack: false leaves the rack away. */
export function earlyBoxes(k, { gap = false, rack = true } = {}) {
  const B = gap ? [[-3.48, -1.5, 2.2], [-.72, 1.16, 2.26]] : [[-3.48, -1.58, 2.18], [-1.56, 1.16, 2.24]]
  for (const [a, b, h] of B) {
    pull(k, [[-1.52, GUARD], [-2.2, GUARD], [-2.2, h - .04], [-1.52, h + .02]], a, b); pull(k, [[-1.5, h + .05], [-2.22, h], [-2.22, h - .06], [-1.5, h - .02]], a - .015, b + .015)
    k.one(() => { const n = b - a > 2.2 ? 3 : 2; for (let i = 0; i < n; i++) k.at(-2.225, h - .1, lerp(a, b, (i + .5) / n), () => A.brick(k, .04, .18, .055, { m: 'frame' })) })
  }
  if (gap) { k.at(-1.86, GUARD + .02, -1.11, () => { A.brick(k, .68, .04, .76); k.at(.3, .15, 0, () => A.brick(k, .03, .3, .76, { m: 'ink' })); k.at(0, .1, 0, () => A.brick(k, .6, .2, .7, { m: 'ink' })); k.at(-.06, .2, -.12, () => A.brick(k, .4, .16, .3, { m: 'trim' }), [0, .2, .1]) }); k.at(-1.62, 2.44, -1.11, () => A.brick(k, .05, .42, .78), [0, 0, .5]) }
  if (rack) k.at(-1.86, GUARD, 1.84, () => { k.one(() => { for (const y of [.06, .24]) { for (const s of [1, -1]) { k.at(s * .3, y, 0, () => A.brick(k, .03, .06, 1.1)); k.at(0, y, s * .55, () => A.brick(k, .6, .06, .03)) } } for (const x of [.3, -.3]) for (const z of [.54, 0, -.54]) k.at(x, .14, z, () => A.brick(k, .04, .28, .05)) }) })
}

// ---------------------------------------------------------------- the turret for two men. y = 0 is its foot, z = 0 the middle of the ring
const SEAM = .52, roof2 = z => (z > -.35 ? 1.07 - (z + .35) * .11 : 1.07 + (z + .35) * .12)
/** The turret of the Valentine I, II and IV: side plates in one piece with rows of bolts, a cast front with two round cheeks around the window of the gun, a cast back that overhangs. lid: gets the id of the port on the left, for a sign painted over it. */
export function earlyTurret(k, { lid } = {}) {
  k.lathe([[1.16, -.03], [1.16, .05]], { n: 26, m: 'frame' }); let id
  const S = [[0, SEAM], [1.11, SEAM], [1.13, -.2], [1.02, -1.13], [0, -1.13]], W = A.slice(S, .02)
  k.one(() => { A.shell(k, [W, A.slice(S, (x, z) => roof2(z))], { b: .03, floor: false }); id = k.piece })
  // the ridge where the two halves of the roof meet
  A.prism(k, [[SEAM, roof2(SEAM) - .02, .9], [-.35, roof2(-.35) - .005, 1.07], [-1.13, roof2(-1.13) - .02, .9], [-1.13, .5, .9], [SEAM, .5, .9]], { b: 0 })
  // the cast back: it leans out over the deck and swells at the top
  const Q = (w, c, z, y) => [[1.015, y, -1.12], [w, y, z], [c, y, z - .05], [-c, y, z - .05], [-w, y, z], [-1.015, y, -1.12]]
  skin(k, [Q(.66, .3, -1.3, .12), Q(.7, .3, -1.46, .34), Q(.7, .3, -1.5, .7), Q(.68, .3, -1.48, roof2(-1.5))], {}); skin(k, [[[.66, .92, -1.48], [0, .95, -1.53], [-.66, .92, -1.48], [-.42, .68, -1.48], [0, .58, -1.52], [.42, .68, -1.48]], [[.5, .91, -1.56], [0, .92, -1.65], [-.5, .91, -1.56], [-.32, .74, -1.57], [0, .66, -1.6], [.32, .74, -1.57]]], { soft: true })
  // the cast front: two cheeks, a lip above the window, a sill below it
  const C = [[SEAM, roof2(SEAM)], [.82, .93], [1.03, .84], [1.17, .69], [1.21, .5], [1.16, .32], [1.03, .2], [1.0, .02], [SEAM, .02]], at = (x, f) => C.map(([z, y]) => [x, y, SEAM + (z - SEAM) * f])
  skin(k, [at(-.43, 1), at(-.74, 1), at(-.9, .9), at(-1.03, .58), at(-1.1, .12), at(-1.11, 0)], { soft: true }); skin(k, [at(.56, 1), at(.76, .99), at(.92, .86), at(1.04, .54), at(1.1, .12), at(1.11, 0)], { soft: true })
  for (const P of [[[SEAM, roof2(SEAM)], [.82, .93], [1.03, .85], [1.0, .79], [SEAM, .79]], [[SEAM, .02], [1.0, .02], [1.04, .18], [1.0, .22], [SEAM, .22]]]) skin(k, [-.44, .57].map(x => P.map(([z, y]) => [x, y, z])), {})
  k.at(.06, .5, SEAM + .02, () => A.brick(k, 1.0, .6, .01, { m: 'ink' }))
  // right: the square hole beside the machine gun; both sides: the boss of the trunnion with its bolts
  A.on(k, [-.66, .56, 1.2], [0, .12, 1], () => { k.plate(rect(.19, .26), .03, { b: .008 }); k.at(0, .032, 0, () => k.plate(rect(.11, .18), .006, { b: 0, m: 'ink' })) })
  for (const s of [1, -1]) A.on(k, [s * 1.02, .5, .8], [s * .86, 0, .5], () => { k.lathe(s > 0 ? [[.15, -.06], [.15, .1], [.17, .11], [.17, .17], [.13, .2], [0, .2]] : [[.11, -.04], [.11, .06], [0, .07]], { n: s > 0 ? 14 : 6, hi: [1] }); k.one(() => ring(4, a => k.at(Math.sin(a) * .2, .0, Math.cos(a) * .2, () => bolt(k, .035)), .7)) })
  const P = (s, z, y, fn) => A.on(k, [s * (z > -.2 ? lerp(1.13, 1.11, (z + .2) / (SEAM + .2)) : lerp(1.02, 1.13, (z + 1.13) / .93)), y, z], [s, 0, z > -.2 ? .03 : -.12], fn)
  k.one(() => {
    for (const s of [1, -1]) { for (const [z, y] of [[.44, .88], [.36, .74], [.44, .6], [.36, .46], [.44, .32], [.36, .18]]) P(s, z, y, () => bolt(k, .036)); for (let i = 0; i < 6; i++) P(s, .2 - i * .24, .08, () => bolt(k, .036)) }
    for (const x of [-.7, -.35, 0, .35, .7]) A.on(k, [x, .09, 1.01 - Math.max(0, Math.abs(x) - .6) * .9], [0, 0, 1], () => bolt(k, .03))
  })
  // the shutters of the ports behind: on the left one that hinges in front and is round behind, a square one on the right
  P(1, -.34, .56, () => { k.plate([[-.03, -.19], [-.15, -.13], [-.2, 0], [-.15, .13], [-.03, .19], [.21, .19], [.21, -.19]], .045, { b: .015 }); lid?.(k.piece); for (const z of [.12, -.12]) k.at(.2, .05, z, () => { A.brick(k, .1, .07, .1); k.at(.02, .04, 0, () => k.rod(.03, .11, { axis: 'z', n: 6 })) }); k.at(.06, .045, 0, () => k.lathe([[.03, 0], [.02, .015], [0, .018]], { n: 7 })) }); P(-1, -.34, .58, () => { k.plate(rect(.38, .32), .03, { b: .01 }); k.at(0, .03, -.03, () => k.plate(rect(.2, .2), .05, { b: .015 })); k.at(0, .05, .09, () => A.brick(k, .3, .07, .06)) })
  return id
}
/** Its roof, after a row of tanks seen from above in Tripoli: a large hatch of two flaps that fold to the front and back, two periscopes in their collars, a long slot with a row of bolts along the front edge, a fan, a socket post on the right, the pointed vane in front. open: the flaps lie open. aerials: [x, z, height]. */
export function earlyRoof(k, { open = false, aerials = [[-.62, -1.28, 4.0]] } = {}) {
  const R = (x, z, fn, turn = 0) => k.at(x, roof2(z), z, fn, [z > -.35 ? .11 : -.12, turn, 0])
  if (open) {
    k.at(-.02, roof2(-.33) - .005, -.35, () => { k.plate(rect(1.06, .88), .012, { m: 'ink', b: 0 }); k.one(() => { for (const [x, z, a, b] of [[.56, 0, .06, 1.0], [-.56, 0, .06, 1.0], [0, .47, 1.18, .06], [0, -.47, 1.18, .06]]) k.at(x, .02, z, () => A.brick(k, a, .06, b)) }) })
    k.at(-.02, roof2(.16) + .05, .18, () => k.at(0, .18, .08, () => { k.plate(rect(.98, .42, .04), .05, { b: .015 }); k.one(() => { for (const x of [.3, -.3]) k.at(x, -.03, 0, () => A.brick(k, .06, .05, .34)) }) }, [-.95, 0, 0])); k.at(-.02, roof2(-.95) + .03, -1.02, () => { k.plate(rect(.98, .42, .04), .05, { b: .015 }); k.at(0, .05, 0, () => A.handle(k, .24, .08)) }, [.05, 0, 0])
  } else for (const s of [1, -1]) R(-.02, -.35 + s * .235, () => { k.plate(rect(1.04, .44, .05), .05, { b: .018 }); k.at(.2, .05, -s * .05, () => A.handle(k, .2, .07)); k.one(() => { for (const x of [.34, -.34]) k.at(x, .05, s * .2, () => { A.brick(k, .1, .04, .2); k.at(-.06, .01, s * .07, () => k.rod(.032, .12, { axis: 'x', n: 6 })) }) }) })
  for (const [x, z] of [[.64, .32], [-.74, .1]]) R(x, z, () => collar(k, .155, .16)); k.one(() => { for (let i = 0; i < 11; i++) R((i - 5) * .16, .5, () => bolt(k, .024)) }); k.at(.06, .944, .74, () => { for (const z of [.055, -.055]) k.at(0, .01, z, () => A.brick(k, 1.16, .035, .025)); k.one(() => { for (const x of [-.38, 0, .38]) k.at(x, .006, 0, () => A.brick(k, .35, .012, .085, { m: 'ink' })) }) }, [.146, 0, 0])
  R(-.88, -.3, () => { k.plate(rect(.16, .2), .03, { b: .008 }); k.at(0, .03, 0, () => k.lathe([[.03, 0], [.03, .3], [0, .3]], { n: 7, m: 'frame' })) }); R(.96, -.14, () => A.prism(k, [[-.1, 0], [0, .1], [.1, 0]].map(([z, y]) => [z, y, .06]), { b: 0 })); R(.72, -.95, () => A.mushroom(k, .13, .1)); R(-.68, .6, () => k.at(0, 0, 0, () => k.plate([[-.07, 0], [.07, 0], [.05, .1], [.014, .46], [-.014, .46], [-.05, .1]], .02, { b: 0, m: 'frame' }), [-PI / 2, 0, 0]))
  k.one(() => { for (let i = 0; i < 6; i++) for (const s of [1, -1]) { const z = .4 - i * .28; R(s * (z > -.2 ? 1.02 : lerp(.92, 1.03, (z + 1.13) / .93)), z, () => bolt(k, .024)) } for (const x of [-.5, 0, .5]) R(x, -1.4, () => bolt(k, .024)) })
  for (const [x, z, h] of aerials) R(x, z, () => { k.lathe([[.09, 0], [.05, .06], [.035, .2], [0, .22]], { n: 8, m: 'frame' }); k.at(0, .1, 0, () => A.aerial(k, h, { r: .014 })) })
}
/** The gun of these marks between the cheeks: a round mantlet that turns about X with the 2-pounder in its collar, the Besa in its slot on the right, the sight on the left. y = 0 the axis, z = 0 the trunnions, .74 before the middle of the ring. */
export function earlyGun(k, { tip = 2.68 } = {}) {
  lx(k, [[0, -.43], [.3, -.43], [.33, -.38], [.33, -.3], [.36, -.14], [.42, -.06], [.42, .18], [.37, .26], [.34, .32], [.34, .46], [.32, .55], [0, .55]], { n: 22, soft: false, hi: [1] })
  k.at(0.03, .0, .36, () => { lz(k, [[.19, -.1], [.19, .1], [.165, .13], [.1, .135]], { n: 18, hi: [1] }) }); k.at(.38, .0, .32, () => { lz(k, [[.085, -.03], [.085, .03], [.055, .035], [.045, .02]], { n: 12 }); lz(k, [[.05, .022], [0, .022]], { n: 9, m: 'ink' }) })
  k.at(-.28, .0, .32, () => { A.brick(k, .15, .2, .05, { m: 'ink' }); k.at(.0, .02, .0, () => lz(k, [[.03, 0], [.03, .2], [.02, .22], [.02, .4], [.032, .42], [.032, .46], [0, .46]], { n: 8, m: 'frame' })) }); k.at(-.25, -.24, .255, () => A.brick(k, .2, .035, .02, { m: 'ink' }))
  let e = tip; k.moving('recoil', [.03, 0, .4], () => A.barrel(k, [[.4, .088], [.9, .084], [.92, .07], [tip - .4, .058], [tip - .05, .056], [tip - .04, .064], [tip, .064]], { bore: .034, n: 14 })); return { mouth: [[.03, 0, e]] }
}
/** A bag or a rolled blanket in canvas, l long. */
const roll = (k, l, r, m = 'trim') => { k.at(0, r, 0, () => { lx(k, [[0, -l / 2], [r * .85, -l / 2 + .02], [r, -l * .3], [r * .94, 0], [r, l * .3], [r * .85, l / 2 - .02], [0, l / 2]], { n: 9, m, soft: true }); k.one(() => { for (const x of [l * .22, -l * .22]) k.at(x - .02, 0, 0, () => lx(k, [[r * 1.05, 0], [r * 1.05, .045]], { n: 9, m: 'frame' })) }) }) }
/** A spare road wheel lying flat. */
const spareWheel = k => { k.lathe([[.34, 0], [.42, .02], [.42, .2], [.4, .22], [.34, .22]], { n: 16, m: 'rubber', hi: [2] }); k.lathe([[.34, .2], [.3, .1], [.14, .1], [.12, .2], [0, .2]], { n: 14 }) }

// Valentine II, T27293 in the Western Desert, 27 March 1942: plain light stone, long sand shields with a ledge over six wheels a side, the small turret for two men with its flat bolted sides and the thin 2-pounder between two round cheeks, the big silencer and the long fuel drum on the left guard, spare wheels on the engine deck.
models['uk-valentine-2'] = { family: 'uk-valentine', real: true, paint: STONE, build(rig) {
  valentineGear(rig, { link: earlyLink, dark: 'trim' })
  rig.add('body', null, k => {
    const id = valentineHull(k); sandShields(k); valentineFront(k); earlyRivets(k); valentineDeck(k); valentineStern(k); earlySilencer(k); fuelDrum(k); earlyBoxes(k)
    A.on(k, [1.14, 2.3, 1.72], [.58, .8, .1], () => k.at(0, .05, 0, () => serial(k, 'T.27293', .135, { m: 'ink', on: id })), [-.6, .5, 0])
    // kit: bags beside the driver, a helmet on the silencer, two spare wheels on the deck, tools
    k.at(1.72, GUARD, 2.15, () => { roll(k, .62, .14); k.at(.06, .0, -.34, () => roll(k, .6, .17), [0, .2, 0]); k.at(0, .0, .36, () => roll(k, .5, .11), [0, -.15, 0]) }); k.at(1.84, 2.46, -.98, () => k.lathe([[.25, 0], [.25, .014], [.18, .05], [.16, .12], [.1, .17], [0, .19]], { n: 16, soft: true }), [0, 0, -.35])
    for (const [x, z, a] of [[.32, -1.95, .03], [.2, -2.82, 0]]) k.at(x, ROOF + .1, z, () => spareWheel(k), [a, 0, 0]); k.at(-1.86, 2.25, -.3, () => A.tool(k, 'shovel', .8)); k.at(-1.8, 2.22, -2.4, () => A.tool(k, 'pick', .7))
  })
  const tur = rig.node(null, [0, ROOF + .03, 0])
  rig.add('turret', tur, k => {
    earlyTurret(k); earlyRoof(k)
    k.at(.38, .3, -1.72, () => A.bin(k, .5, .4, .3)); k.at(.98, .3, -1.28, () => { A.brick(k, .2, .5, .26, { m: 'trim', foot: true }); k.at(.02, .5, 0, () => A.brick(k, .23, .05, .3, { m: 'frame' })) }, [0, .5, 0])
  })
  rig.main = rig.add('main', rig.node(tur, [0, .5, .74]), k => earlyGun(k))
  return { tur }
} }

// ---------------------------------------------------------------- Tripoli, January 1943
/** A dark field of camouflage around [x, y, z] (units, on the whole vehicle), rx, ry, rz wide; slant: how far it leans to the front on its way up. Many of them make one layer for coat(). */
const fieldsOf = (m, L) => ({ m, grain: .4, f: (x, y, z) => Math.max(...L.map(([a, b, c, rx, ry, rz, s = 0]) => 1 - ((x - a) / rx) ** 2 - ((y - b) / ry) ** 2 - ((z - c - (y - b) * s) / rz) ** 2 + Math.sin(z * 5 + y * 3 + x) * .09)) })
const TRIPOLI = fieldsOf('panel', [[-2.3, 1.75, -.1, .9, .55, .9, .9], [-2.2, 1.9, -2.75, .7, .6, .7, .8], [-2.2, 1.75, 2.45, 1.0, .5, .5, .6], [-2.2, 1.4, -4.75, 1.0, .5, .55, .5], [2.2, 1.75, 1.3, .9, .6, .8, .9], [2.2, 1.9, -1.7, .9, .7, .8, .8], [2.2, 1.5, -4.3, .9, .6, .6, .6], [.5, 1.7, 2.9, .75, .7, .5], [-.3, 2.6, -2.9, .9, .8, .5, 0], [-1.15, 3.25, -.34, .62, .8, .66, .4], [1.1, 3.25, -.1, .5, .75, .5, -.45], [.9, 3.2, -1.3, .7, .8, .4, 0], [0, 3.7, .1, .55, .3, .35]])
/** A tall tin for petrol or water, with a cap. */
const tin = k => { k.loft([{ y: 0, p: rect(.38, .38, .04) }, { y: .56, p: rect(.38, .38, .04) }, { y: .6, p: rect(.34, .34, .03), hi: true }], {}); k.at(.08, .6, .08, () => k.lathe([[.06, 0], [.06, .04], [0, .045]], { n: 7, m: 'frame' })); k.at(-.05, .62, -.05, () => A.brick(k, .2, .04, .03)) }

// Valentine II, T16319 in the main square of Tripoli, 26 January 1943: sand with large dark patches, the ring of a squadron on the turret, two aerials at its back, the hatch open to both sides; a row of tall tins, a crate and rolled bedding on the engine deck.
models['uk-valentine-2-command'] = { family: 'uk-valentine', real: true, paint: { ...STONE, main: '#d6bb8c', panel: '#62664c', glow: '#b2402f' }, build(rig) {
  valentineGear(rig, { link: earlyLink, dark: 'trim' }); const at = [0, ROOF + .03, 0]
  rig.add('body', null, k => {
    A.coat(k, { camo: [TRIPOLI] }, () => { valentineHull(k); sandShields(k, { rail: 1.45 }); valentineFront(k); earlyRivets(k); valentineDeck(k); valentineStern(k); earlyBoxes(k, { gap: true }) }); earlySilencer(k)
    for (let i = 0; i < 4; i++) k.at(-.86, ROOF + .07, -1.5 - i * .42, () => tin(k), [0, .04 * (i % 2), .05]); k.at(-.86, ROOF + .06, -3.3, () => { A.brick(k, .62, .5, .56, { m: 'frame', foot: true }); k.at(-.32, .25, 0, () => A.brick(k, .02, .1, .2)) })
    k.at(.25, ROOF + .05, -2.75, () => { roll(k, 1.1, .24); k.at(.05, .02, .5, () => roll(k, .95, .2), [0, .12, 0]); k.at(-.05, .34, .22, () => roll(k, .9, .19), [0, -.1, .05]) })
    k.at(-1.9, 2.26, -2.45, () => A.tool(k, 'bar', .8)); k.at(-1.7, 2.25, -2.6, () => A.tool(k, 'pick', .7)); k.at(-1.84, 2.27, .2, () => A.tool(k, 'shovel', .8)); k.at(-1.86, GUARD + .06, 1.86, () => { A.brick(k, .5, .3, .9, { m: 'trim', foot: true }); k.at(.02, .3, .05, () => roll(k, .5, .1), [0, .5, 0]) })
    k.at(1.72, GUARD, 2.15, () => { A.bin(k, .6, .34, .5); k.at(0, .0, .48, () => roll(k, .55, .13)) })
  })
  const tur = rig.node(null, at)
  rig.add('turret', tur, k => {
    let id, lid; A.coat(k, { camo: [TRIPOLI], off: at }, () => { id = earlyTurret(k, { lid: q => { lid = q } }); earlyRoof(k, { open: true, aerials: [] }); k.at(-.3, .3, -1.74, () => A.bin(k, .5, .4, .3)) })
    // the ring of the squadron with its number (on the left round the port, as on the next tank of the row), and the number of the tank below it
    wallRing(k, 1, -.34, .56, .33, id); A.on(k, [lerp(1.02, 1.13, .79 / .93), .56, -.38], [1, 0, -.12], () => k.at(0, .05, 0, () => serial(k, '11', .17, { m: 'glow', on: lid })))
    const S = (z, y, fn) => A.on(k, [-lerp(1.13, 1.11, Math.max(0, z + .2) / .72), y, z], [-1, 0, .03], fn); S(.14, .68, () => { k.at(0, .012, 0, () => ringMark(k, .2, id)); k.at(0, .01, 0, () => serial(k, '11', .17, { m: 'glow', on: id })) }); S(.08, .29, () => k.at(0, .01, 0, () => serial(k, 'T16319', .125, { m: 'ink', on: id })))
    for (const [x, z, h, l] of [[-.72, -1.2, 3.6, .02], [.5, -1.32, 3.4, -.03]]) k.at(x, .95, z, () => { k.lathe([[.09, 0], [.05, .06], [.035, .2], [0, .22]], { n: 8, m: 'frame' }); k.at(0, .1, 0, () => { A.aerial(k, h, { r: .014 }); if (x < 0) k.one(() => { A.begin(k, 'frame'); const P = [[0, h - .05, 0], [0, h - .42, 0], [.05, h - .28, -.55]], n = [1, 0, .1]; k.tri(...P, n); k.tri(P[0], P[2], P[1], n.map(v => -v)) }) }) }, [0, 0, l])
    k.at(-.95, .25, -1.3, () => { A.brick(k, .22, .5, .3, { m: 'trim', foot: true }) }, [0, -.5, 0]); k.at(.86, .28, -1.38, () => roll(k, .5, .16), [0, .7, 0]); k.at(.1, roof2(-1.3) + .02, -1.36, () => roll(k, .8, .12), [0, .1, 0])
  })
  rig.main = rig.add('main', rig.node(tur, [0, .5, .74]), k => earlyGun(k))
  return { tur }
} }
/** A painted ring on the side wall of the early turret (s: 1 left, -1 right) round [z, y]; it follows the bend of the wall. */
const wallRing = (k, s, z0, y0, r, on, w = .05, m = 'glow') => painted(k, on, () => k.one(() => { A.begin(k, m); const P = (q, i) => { const z = z0 + Math.sin(i / 12 * PI) * q; return [s * ((z > -.2 ? lerp(1.13, 1.11, (z + .2) / (SEAM + .2)) : lerp(1.02, 1.13, (z + 1.13) / .93)) + .012), y0 + Math.cos(i / 12 * PI) * q, z] }; for (let i = 0; i < 24; i++) { const Q = [P(r, i), P(r, i + 1), P(r - w, i + 1), P(r - w, i)]; k.quad(...(s > 0 ? Q : Q.reverse()), [s, 0, 0]) } }))
/** A painted ring of radius r on a wall. */
const ringMark = (k, r, on, w = .045, m = 'glow') => painted(k, on, () => k.one(() => { A.begin(k, m); for (let i = 0; i < 18; i++) { const P = (q, j) => [Math.sin(j / 9 * PI) * q, 0, Math.cos(j / 9 * PI) * q]; k.quad(P(r, i), P(r, i + 1), P(r - w, i + 1), P(r - w, i), [0, 1, 0]) } }))

// ================================================================ the Bishop
const BOX = 4.86, KINK = 3.95
/** The tall fixed box of the Bishop on the platform of the hull: walls that turn in at the front and back, a slanted plate over the front, the narrow housing of the gun with its upright plate, two doors behind. Returns the ids of the side walls, of the slanted walls in front of them and of the doors, left first: { side, front, door }. */
export function bishopBox(k) {
  const F = 2.58, D = [1.79, -.05], E = [1.79, -1.5], G = [1.48, -2.12], C = [1.36, 1.2], K = [1.35, 1.3], T = [1.5, .9], ids = { side: [], front: [], door: [] }
  k.mirror(s => {
    panel(k, [[C[0], F, C[1]], [D[0], F, D[1]], [D[0], BOX, D[1]], [T[0], BOX, T[1]], [K[0], KINK, K[1]]], { th: .04, from: [0, 3.5, -.5] }); ids.front.push(k.piece); panel(k, [[D[0], F, D[1]], [E[0], F, E[1]], [E[0], BOX, E[1]], [D[0], BOX, D[1]]], { th: .04, from: [0, 3.5, 0] }); ids.side.push(k.piece)
    panel(k, [[E[0], F, E[1]], [G[0], F + .17, G[1]], [G[0], BOX, G[1]], [E[0], BOX, E[1]]], { th: .04, from: [0, 3.5, 0] })
    // the front below the slant, the sides and the front of the gun's housing
    panel(k, [[C[0], F, C[1]], [K[0], KINK, K[1]], [.6, KINK, K[1]], [.6, F, C[1]]], { th: .04, from: [0, 3.5, 0] }); panel(k, [[.6, F, C[1]], [.6, KINK, K[1]], [.6, 4.42, 1.08], [.6, 4.3, 1.62], [.6, F, 1.6]], { th: .04, from: [0, 3.5, 1.4] }); panel(k, [[.6, F, 1.6], [.6, 4.3, 1.62], [.3, 4.3, 1.62], [.3, F, 1.6]], { th: .04, from: [0, 3.5, 0] })
    // two bolts that hold the housing, seen on its side, the brackets of the upright plate
    for (const y of [3.3, 3.95]) { A.on(k, [.61, y - .1, 1.34], [1, 0, 0], () => { k.tube([[0, .02, -.14], [0, .05, 0], [.05, .08, .08]], .018, { n: 4, step: 2 }); k.lathe([[.035, 0], [0, .05]], { n: 6 }) }); k.at(.4, y, 1.72, () => { A.brick(k, .26, .09, .16); k.at(.04, -.14, -.04, () => A.brick(k, .12, .22, .07)) }) }
    // the door with its three hinges
    panel(k, [[.015, F + .17, -2.14], [1.46, F + .17, -2.14], [1.46, BOX - .02, -2.14], [.015, BOX - .02, -2.14]], { th: .04, out: [0, 0, -1] }); ids.door.push(k.piece); for (const y of [2.98, 3.76, 4.54]) k.at(1.44, y, -2.18, () => { A.brick(k, .2, .2, .05); k.at(.08, 0, -.02, () => k.lathe([[.06, -.13], [.06, .13]], { n: 8 })); k.at(.0, 0, -.03, () => lz(k, [[.03, -.01], [0, -.01]], { n: 6, m: 'ink' })) })
    if (s < 0) k.at(.1, 3.6, -2.19, () => { k.tube([[0, .24, .02], [0, .22, -.05], [0, -.22, -.05], [0, -.24, .02]], .018, { n: 4, m: 'frame', step: 1 }) })
    k.one(() => { for (let i = 0; i < 9; i++) { const t = i / 8, p = t < .5 ? [lerp(T[0], D[0], t * 2), lerp(T[1], D[1], t * 2)] : [D[0], lerp(D[1], E[1], t * 2 - 1)]; A.on(k, [p[0] + .01, BOX - .09, p[1]], t < .5 ? [.95, 0, .29] : [1, 0, 0], () => bolt(k, .024)) } for (let i = 0; i < 9; i++) for (const q of [-.07]) A.on(k, [D[0] + .004, lerp(F + .1, BOX - .25, i / 8), D[1] + q], [1, 0, 0], () => bolt(k, .016)) })
  })
  // the slant over the front with the lid above the gun, the roof, the top of the housing
  const Z = y => lerp(K[1], T[1], (y - KINK) / (BOX - KINK)), X = y => lerp(K[0], T[0], (y - KINK) / (BOX - KINK)), top = 4.42
  panel(k, [[-T[0], BOX, T[1]], [T[0], BOX, T[1]], [X(top), top, Z(top)], [-X(top), top, Z(top)]], { th: .04, from: [0, 3.5, 0] }); k.mirror(() => panel(k, [[.6, top, Z(top)], [X(top), top, Z(top)], [K[0], KINK, K[1]], [.6, KINK, K[1]]], { th: .04, from: [0, 3.5, 0] })); panel(k, [[-.6, top, Z(top)], [.6, top, Z(top)], [.6, 4.3, 1.62], [-.6, 4.3, 1.62]], { th: .04, out: [0, 1, .2] })
  A.on(k, [.05, 4.63, Z(4.63)], [0, K[1] - T[1], BOX - KINK], () => { k.plate([[.46, .18], [-.46, .18], [-.46, -.1], [-.3, -.2], [.3, -.2], [.46, -.1]], .03, { b: .01 }); for (const x of [.26, -.26]) k.at(x, .035, .18, () => A.brick(k, .14, .05, .08)) })
  const P = [[T[0], T[1]], [D[0], D[1]], [E[0], E[1]], [G[0], G[1]]]; panel(k, [...P.map(([x, z]) => [x, BOX, z]), ...[...P].reverse().map(([x, z]) => [-x, BOX, z])], { th: .04, out: [0, 1, 0] })
  // what stands on the roof: two round lids, the eight-sided hood of the fan, the foot of a lamp, the stub of an aerial
  k.at(-.75, BOX, .3, () => { k.lathe([[.3, 0], [.3, .05], [.27, .07], [0, .075]], { n: 18, hi: [1] }) }); k.at(-.1, BOX, .15, () => { k.plate(A.oblong(.62, .7, .12), .12, { b: .03 }); k.at(0, .12, 0, () => A.handle(k, .2, .07)) }); k.at(.1, BOX, -1.55, () => k.lathe([[.34, 0], [.34, .14], [.3, .17], [0, .17]], { n: 8, hi: [1] }))
  k.at(-1.32, BOX, .05, () => { k.lathe([[.15, 0], [.15, .05], [.06, .06], [.04, .1], [0, .24]], { n: 10 }); k.at(0, .06, 0, () => A.brick(k, .34, .03, .2)) }); k.at(-1.5, BOX, -1.35, () => { k.lathe([[.05, 0], [.05, .2], [0, .2]], { n: 8 }); k.at(0, .2, 0, () => k.lathe([[.035, 0], [.035, .17], [0, .17]], { n: 7, m: 'frame' })) })
  // the upright plate around the gun and the dark behind it
  k.at(0, 3.5, 1.3, () => A.brick(k, .62, 1.7, .02, { m: 'ink' })); k.at(0, 2.9, 1.6, () => A.brick(k, .6, .66, .05)); const U = [[-.36, 3.2], [-.36, 4.5], [-.3, 4.6], [.3, 4.6], [.36, 4.5], [.36, 3.2], [.25, 3.2], [.25, 4.12], [.15, 4.27], [-.15, 4.27], [-.25, 4.12], [-.25, 3.2]]; panel(k, U.map(([x, y]) => [x, y, 1.76]), { th: .06, out: [0, 0, 1] })
  return ids
}
/** A black square with a white letter, as on the vehicles of a battery. r: half its height. */
const letter = (k, c, r, on) => { painted(k, on, () => k.one(() => { A.begin(k, 'ink'); k.quad([-r * .8, .008, r], [r * .8, .008, r], [r * .8, .008, -r], [-r * .8, .008, -r], [0, 1, 0]) })); k.at(0, .006, 0, () => name(k, c, r * 1.35, { on })) }

// Bishop, S32944 of C Troop in the Western Desert, 25 September 1942: a Valentine in plain sand with a fixed box almost as tall as the tank on its back, the short 25-pounder without a brake in a narrow housing in front, two doors behind, long sand shields with an upper rail, boxes on the right guard and a fuel drum on the left.
models['uk-bishop'] = { family: 'uk-valentine', real: true, paint: { ...STONE, main: '#d8bf90', panel: '#9a4232', glow: '#0e1a2c' }, build(rig) {
  valentineGear(rig, { link: earlyLink, dark: 'trim' })
  rig.add('body', null, k => {
    const nose = valentineHull(k) - 2; sandShields(k, { rail: 1.68, foot: 1.08, strip: true }); valentineFront(k); earlyRivets(k); valentineDeck(k); valentineStern(k); earlySilencer(k); fuelDrum(k, -3.25, 1.9); earlyBoxes(k, { rack: false })
    // the plates for the cloth that hid the wheels, below the rail, and the brackets of the sun shield on the boxes
    k.one(() => { k.mirror(() => { for (const z of [2.3, 1.2, .8, -.7, -2.1, -3.0, -4.4]) { k.at(OUT + .06, 1.47, z, () => A.brick(k, .025, .1, .08)); k.at(OUT + .03, 1.5, z, () => A.brick(k, .06, .03, .05)) } }) }); k.one(() => { for (const z of [-1.2, .5]) { k.at(-2.05, 2.42, z, () => A.brick(k, .05, .34, .2)); k.at(-1.98, 2.42, z + .08, () => A.brick(k, .14, .3, .04)) } })
    // in front and behind the sign of the battery, red with a pale corner and the letter of the troop, and the sign of the artillery, red over blue with a white 2 and a white bar
    const flatOn = (w, a, b, m, y = .006) => k.one(() => { A.begin(k, m); k.quad([w[0], y, b], [w[1], y, b], [w[1], y, a], [w[0], y, a], [0, 1, 0]) })
    A.on(k, [-.68, 1.16, 3.29], [0, -.28, .96], () => { painted(k, nose, () => { flatOn([-.17, .17], -.21, 0, 'panel'); flatOn([0, .17], 0, .21, 'panel'); flatOn([-.17, 0], 0, .21, 'glass') }); k.at(0, .014, 0, () => name(k, 'C', .32, { on: nose })) });
    const two = (w, h, on) => { painted(k, on, () => { flatOn([-w, w], 0, h, 'panel'); flatOn([-w, w], -h, 0, 'glow'); flatOn([-w * .5, w * .5], h * .74, h * .93, 'accent', .01) }); k.at(0, .012, -h * .2, () => name(k, '2', h * .95, { on })) }
    A.on(k, [.77, 1.13, 3.287], [0, -.28, .96], () => two(.155, .17, nose)); A.on(k, [.93, 1.42, -5.088], [0, 0, -1], () => { k.plate(rect(.4, .26), .006, { m: 'panel', b: 0 }); const q = k.piece; k.at(0, .004, 0, () => two(.2, .13, q)) })
    A.on(k, [-.93, 1.39, -5.088], [0, 0, -1], () => { k.plate(rect(.4, .4), .006, { m: 'panel', b: 0 }); const q = k.piece; k.at(0, .004, 0, () => { painted(k, q, () => flatOn([0, .2], 0, .2, 'glass')); k.at(0, .014, 0, () => name(k, 'C', .32, { on: q })) }) })
    // the towing hitch in the middle of the back with its pin
    A.on(k, [0, 1.5, -5.08], [0, 0, -1], () => { k.plate(rect(.3, .26, .03), .04, { b: .01 }); for (const z of [.07, -.07]) k.at(0, .14, z, () => A.brick(k, .2, .22, .045)); k.at(0, .2, -.16, () => { k.lathe([[.035, -.1], [.035, .32], [.055, .33], [.055, .37], [0, .38]], { n: 9, m: 'frame' }) }, [PI / 2, 0, 0]); k.at(0, .12, -.24, () => A.brick(k, .11, .1, .24)); k.one(() => { for (const x of [.11, -.11]) for (const z of [.09, -.09]) k.at(x, .04, z, () => bolt(k, .022)) }) })
    // the driving mirror on its stalk, on the right front guard; a closed crate with a long slot behind it
    k.at(-1.95, GUARD, 2.5, () => { k.lathe([[.045, 0], [.03, .04], [.016, .07], [.014, .62], [0, .62]], { n: 7 }); k.at(0, .62, .02, () => { A.brick(k, .28, .15, .03); k.at(0, 0, -.017, () => A.brick(k, .24, .11, .006, { m: 'glass' })) }) }, [.1, 0, 0])
    // right: a roll of sheet and a tube on the rear box, a tin of charges on the guard behind; left: bags; the towing cable across the back
    k.at(-1.78, 2.26, -2.5, () => { k.rod(.11, 1.5, { axis: 'z', n: 9, m: 'trim' }); k.at(-.24, .0, .1, () => A.tool(k, 'bar', .6)); k.at(.2, .06, .15, () => { k.rod(.09, 1.95, { axis: 'z', n: 8 }); for (const z of [-.6, .6]) k.at(0, 0, z, () => k.rod(.1, .05, { axis: 'z', n: 8, m: 'frame' })) }) }); k.at(-1.86, GUARD, -4.2, () => { A.brick(k, .62, .52, .6, { m: 'frame', foot: true }); k.at(0, .52, 0, () => A.brick(k, .66, .06, .64, { m: 'frame' })); k.at(-.32, .36, 0, () => A.brick(k, .03, .05, .3)) })
    k.at(-1.88, GUARD, 1.72, () => { A.brick(k, .5, .34, .86, { foot: true }); k.at(-.252, .19, .05, () => A.brick(k, .01, .09, .56, { m: 'ink' })); for (const s of [1, -1]) k.at(0, .17, s * .41, () => A.brick(k, .53, .35, .05)); k.at(-.26, .31, 0, () => A.brick(k, .02, .07, .86)) }); k.at(1.72, GUARD, 2.15, () => { roll(k, .62, .15); k.at(.05, 0, -.33, () => roll(k, .55, .15), [0, .2, 0]) })
    A.cable(k, [[1.0, 2.3, -4.0], [1.05, 1.98, -4.5], [.7, 1.86, -4.95], [.1, 1.72, -5.15], [-.35, 1.66, -5.16]], { r: .035 })
  })
  rig.add('turret', null, k => {
    const id = bishopBox(k); for (const [i, s] of [1, -1].entries()) A.on(k, [s * 1.79, 3.62, -.88], [s, 0, 0], () => letter(k, 'C', .3, id.side[i]))
    for (const [i, s] of [1, -1].entries()) A.on(k, [s * 1.655, 3.02, .35], [.945, 0, .327].map((v, q) => (q ? v : v * s)), () => name(k, 'S32944', .15, { m: 'ink', on: id.front[i] }))
    // the ladder is only paint, on the left door
    A.on(k, [.36, 3.68, -2.145], [0, 0, -1], () => painted(k, id.door[0], () => k.one(() => { A.begin(k, 'frame'); const q = (a, b, c, d) => k.quad([a, .006, d], [b, .006, d], [b, .006, c], [a, .006, c], [0, 1, 0]); for (const x of [-.22, .17]) q(x, x + .05, -.78, .78); for (let i = 0; i < 6; i++) { const z = -.75 + i * .3; q(-.22, .22, z - .035, z + .035) } })))
  })
  rig.main = rig.add('main', rig.node(null, [0, 3.92, 1.05], [-.19, 0, 0]), k => { let e; real(k, () => { k.moving('recoil', [0, 0, 0], () => { e = gun25(k) }); cradle25(k) }); return { mouth: [[0, 0, e * A.M]] } })
} }

// ================================================================ the Archer
/** What the Archer has in place of the Valentine's upper hull: long front plates from the nose up to the roof of the driver, walls that lean in, open above; behind them the low engine box. Returns { side, wall, glacis }: the ids of the plates for painted marks (left first). */
export function archerHull(k) {
  A.prism(k, [[2.3, 1.9], [2.4, .74], [-4.2, .74], [-5.0, 1.14], [-5.05, 1.22], [-5.05, 1.74], [-4.5, 1.96], [-4.2, 1.96], [-1.2, 1.96], [-1.1, 1.9]], { w: 2.6, b: .03 })
  const P = (h, t, z, a, c, zc, d, za, e, g, zb) => [[h, t, z], [a, c, zc], [a - .04, d, za], [e, g, zb], [-e, g, zb], [-a + .04, d, za], [-a, c, zc], [-h, t, z]]
  skin(k, [P(.95, 1.9, 2.1, 1.28, 1.86, 2.1, 1.0, 2.1, .8, .74, 2.1), P(.6, 1.6, 2.8, 1.22, 1.5, 2.6, .9, 2.45, .86, .75, 2.4), P(.4, 1.42, 3.34, 1.19, 1.24, 3.13, .88, 2.74, .9, .76, 2.6)], {})
  // the room, measured with the cameras of four photographs: 1.8 m high at the front, 2.1 m at the back of its sides, 2.25 m at the top of the shield behind
  const F = 2.6, ids = { side: [], wall: [], glacis: null }, at = { from: [0, 2.6, .5], th: .035 }, tl = [1.12, 3.1, 2.28], tr = [-1.12, 3.1, 2.28], f = [1.5, F, 1.45], h = [1.36, 3.34, 1.35], r = [1.3, 3.6, -.42], c = [1.5, F, -.32], R = [1.03, 3.7, -1.08], C = [1.12, F, -1.45], T = [1.2, 3.83, -.72]
  k.mirror(() => {
    panel(k, [[1.5, 1.93, 1.95], f, h, tl, [1.2, 1.25, 3.21]], at); ids.wall.push(k.piece); panel(k, [f, c, r, h], at); ids.side.push(k.piece); panel(k, [[1.5, 1.93, 1.95], f, [1.5, F, -1.45], [1.5, 1.93, -1.45]], at)
    // the shield behind: a flat plate with the gun in it, a long corner plate on each side, and over them a narrow strip that leans in
    panel(k, [c, C, R, r], at); panel(k, [C, [.27, F, -1.45], [.27, 3.7, -1.08], R], at); panel(k, [R, [0, 3.7, -1.08], [0, T[1], T[2]], T], { th: .03, out: [0, 1, -.5] }); panel(k, [r, R, T], { th: .03, out: [0, 1, -.5] }); panel(k, [[1.5, F, -.3], [1.5, F, -1.45], [1.1, F, -1.45]], { th: .02, out: [0, 1, 0] })
    for (const [a, b] of [[h, r], [r, T], [[1.22, 3.21, 1.77], h]]) k.tube([a, b].map(([x, y, z]) => [x - .03, y, z]), .022, { n: 4 })
  })
  const Z = y => -1.45 + .336 * (y - F); panel(k, [[-.27, 3.36, Z(3.36)], [.27, 3.36, Z(3.36)], [.27, 3.7, Z(3.7)], [-.27, 3.7, Z(3.7)]], at); panel(k, [[-.27, F, -1.45], [.27, F, -1.45], [.27, 2.76, Z(2.76)], [-.27, 2.76, Z(2.76)]], at); A.on(k, [0, 3.44, Z(3.44) - .005], [0, .336, -1], () => { k.plate([[.34, .1], [.3, -.12], [-.3, -.12], [-.34, .1]], .035, { b: .01 }); k.one(() => { for (const x of [.24, -.24]) for (const z of [.05, -.07]) k.at(x, .035, z, () => bolt(k, .02)) }) }); for (const s of [1, -1]) A.on(k, [-.56, 3.3, Z(3.3) + (s > 0 ? -.005 : .045)], [0, .336 * s, -s], () => k.plate(A.oblong(.15, .32, .07, 3), .008, { m: 'ink', b: 0 })); k.tube([[T[0], T[1], T[2]], [-T[0], T[1], T[2]]], .02, { n: 4 })
  // the front in three plates: a narrow one on the middle line, through which the driver looks, and two that turn back from it and reach lower at their outer corners
  const a = [-.38, 3.08, 2.52], b = [.38, 3.08, 2.52], n = x => [x, 1.44, 3.36], low = s => [s * 1.2, 1.25, 3.21]; panel(k, [tr, a, n(-.4), low(-1)], at); ids.glacis = [k.piece]; panel(k, [a, b, n(.4), n(-.4)], at); ids.glacis.push(k.piece); panel(k, [b, tl, low(1), n(.4)], at)
  const q = [1.22, 3.21, 1.77]; panel(k, [tr, a, b, tl, q, [-q[0], q[1], q[2]]], { th: .035, out: [0, 1, 0] }); k.at(0, 3.24, 1.76, () => A.brick(k, 2.42, .08, .03))
  A.on(k, [0, 3.142, 2.14], [0, .76, .13], () => k.plate([[.62, -.3], [.62, -.12], [.4, .22], [-.4, .22], [-.62, -.12], [-.62, -.3]], .02, { b: .006 })); for (const x of [-.29, .29]) k.at(x, 3.145, 2.15, () => { k.lathe([[.16, -.03], [.16, .1], [.13, .1], [.13, .0]], { n: 16, hi: [1] }); k.at(0, .05, .0, () => A.brick(k, .2, .08, .12, { m: 'ink' })) }, [.17, 0, 0])
  // the engine box
  const E = (x, y, c, d, z) => [[x, y, z], [c, d, z], [c, 1.9, z], [-c, 1.9, z], [-c, d, z], [-x, y, z]]; skin(k, [E(1.0, F, 1.5, 2.2, -1.38), E(1.0, F, 1.5, 2.2, -3.0), E(1.24, 2.0, 1.34, 1.93, -4.5)], {}); return ids
}
/** The engine covers of the Archer: flat plates with five steps on both slants, two smooth doors with crossed stays that fall to the back, handles, the beam with its brackets across the stern. */
export function archerDeck(k) {
  const F = 2.6; k.at(0, F, -2.2, () => { k.plate(rect(1.7, 1.4), .03, { b: .01 }); for (const x of [.5, -.5]) k.at(x, .03, .3, () => A.handle(k, .2, .07)); k.at(0, .03, .45, () => k.lathe([[.14, 0], [.13, .05], [0, .06]], { n: 12, hi: [1] })) }); k.mirror(() => k.one(() => { for (let i = 0; i < 5; i++) A.on(k, [1.25, 2.42, -1.75 - i * .25], [.4, .5, 0], () => A.brick(k, .5, .06, .14, { foot: true }), [0, 0, 1]) }))
  const up = [0, .6, 1.5], n = [0, 1.5, -.6], T = (x, t, fn) => A.on(k, [x, lerp(F, 2.0, t) + .0, lerp(-3.0, -4.5, t)], n, fn, up)
  for (const s of [1, -1]) T(s * .5, .45, () => { k.plate(rect(.95, 1.28), .09, { b: .02 }); k.at(-s * .12, .09, -.05, () => k.tube([[0, .03, -.25], [s * .18, .05, .0], [0, .03, .22]], .02, { n: 4, step: 1 })); for (const z of [.3, -.35]) k.at(s * .36, .09, z, () => A.brick(k, .14, .03, .08)); k.at(0, .09, .38, () => A.handle(k, .16, .06)) })
  k.one(() => { for (const s of [1, -1]) for (let i = 0; i < 4; i++) T(s * lerp(1.06, 1.2, i / 3), .1 + i * .26, () => bolt(k, .026)) })
  A.on(k, [0, 1.46, -5.06], [0, 0, -1], () => { k.at(0, .04, .18, () => A.brick(k, 2.1, .12, .16)); k.at(0, .03, -.08, () => A.brick(k, 2.3, .06, .05)); k.one(() => { for (const x of [.7, -.7]) { k.at(x, .12, .1, () => A.brick(k, .22, .1, .3)); k.at(x, .18, .18, () => A.brick(k, .1, .05, .34)) } for (let i = 0; i < 6; i++) k.at((i - 2.5) * .36, .06, -.17, () => bolt(k, .026)) }) })
  k.mirror(() => A.on(k, [1.33, 1.32, -5.02], [0, 0, -1], () => { k.plate(rect(.2, .72), .1, { b: .03 }); k.at(0, .1, -.02, () => { A.brick(k, .07, .2, .28); k.at(0, .1, -.02, () => A.shackle(k, { w: .15, l: .3, r: .034 })) }) })); k.one(() => { for (let i = 0; i < 7; i++) A.on(k, [(i - 3) * .33, 1.05, -4.86], [0, -.9, -.45], () => bolt(k, .026)) })
}
/** What is in the Archer's open room: the floor, the seat of the driver who looks forward, the layer's and the commander's seats, the rack of rounds on the left with its round holes, more rounds on the right wall, the set. */
function archerRoom(k) {
  k.at(0, 1.98, .5, () => A.brick(k, 2.9, .03, 3.3, { m: 'frame' })); k.at(0, 2.0, 1.35, () => { A.brick(k, .5, .34, .5, { m: 'frame', foot: true }); k.at(0, .36, 0, () => A.brick(k, .52, .1, .5, { m: 'trim', foot: true })); k.at(0, .62, -.26, () => A.brick(k, .5, .46, .09, { m: 'trim' })) }); for (const x of [-.2, .2]) k.at(x, 2.0, 2.0, () => k.tube([[0, 0, 0], [0, .5, -.05], [0, .72, -.2]], .025, { n: 5, m: 'metal' }))
  const hole = (x, z, y) => k.at(x, y, z, () => { k.lathe([[.135, 0], [.135, .03], [.1, .03]], { n: 10 }); k.lathe([[.1, .012], [0, .012]], { n: 10, m: 'ink' }) })
  // the rack: nine upright tubes in three rows, each row a step nearer the front, the one along the wall a little higher
  k.at(1.24, 2.0, .46, () => A.brick(k, .31, .88, .94, { foot: true })); k.at(0, 2.78, 0, () => k.plate([[1.1, .28], [.94, .28], [.55, .46], [.5, .58], [.5, 1.36], [1.1, 1.36]].map(([x, z]) => [x, z]), .02, { b: 0 })); k.at(.8, 2.0, .9, () => A.brick(k, .58, .77, .88, { foot: true }))
  k.one(() => { for (let i = 0; i < 3; i++) { hole(1.24, .15 + i * .3, 2.88); hole(.945, .44 + i * .3, 2.8); hole(.65, .6 + i * .3, 2.8) } })
  // three ready rounds on the right wall, a case for the sight, the seats
  k.one(() => { for (let i = 0; i < 3; i++) k.at(-1.28 + i * .03, 2.25 + i * .25, -.34, () => { lz(k, [[0, 0], [.095, 0], [.09, .8], [.062, .92], [.062, 1.05], [.05, 1.2], [0, 1.34]], { n: 9, m: 'metal' }) }); for (const z of [-.12, .5]) k.at(-1.33, 2.5, z, () => A.brick(k, .05, .8, .06)) })
  k.at(-.78, 2.0, .3, () => { k.rod(.04, .5, { axis: 'y', n: 7, m: 'frame' }); k.at(0, .5, 0, () => k.plate(A.oblong(.36, .36, .12), .07, { m: 'trim', b: .02 })) }); k.at(.72, 2.0, -.55, () => { k.rod(.04, .45, { axis: 'y', n: 7, m: 'frame' }); k.at(0, .45, 0, () => k.plate(A.oblong(.36, .36, .12), .07, { m: 'trim', b: .02 })) }); k.at(.98, 2.0, -.62, () => { A.brick(k, .36, .85, .46, { foot: true, m: 'frame' }); k.at(-.21, .7, 0, () => A.brick(k, .02, .2, .3)) })
  // the pedestal of the gun
  A.prism(k, [[-1.0, 1.96], [.1, 1.96], [-.2, 2.55], [-.8, 2.55]], { w: .62, b: .03 })
}
/** The 17-pounder as the Archer carries it, in metres, z = 0 the trunnions: the breech ring with its block, the yoke of the recoil gear above it, sights and handwheel, the long tapering tube with the pear at its end. Returns the muzzle. */
export function archerGun(k, { tip = 3.6 } = {}) {
  let e; k.moving('recoil', [0, 0, 0], () => {
    A.barrel(k, [[-.2, .115], [.42, .112], [.44, .1], [1.3, .088], [tip, .064]], { open: false, n: 18 }); e = pearBrake(k, tip, .064)
    bar(k, [[-.18, -.36], [.18, -.36], [.18, .12], [.14, .15], [-.14, .15], [-.18, .12]], -.5, -.16, { b: .012 }); bar(k, [[-.18, -.36], [.18, -.36], [.18, .12], [.14, .15], [.08, .15], [.08, .02], ...round([0, .02], .08, PI / 2, PI * 1.5, 6), [-.08, .15], [-.14, .15], [-.18, .12]], -.68, -.5, { b: .012 }); k.at(0, -.2, -.685, () => A.brick(k, .2, .2, .016, { m: 'metal' })); k.at(0, 0, -.505, () => lz(k, [[0, -.004], [.052, -.004]], { m: 'ink', n: 12 }))
  })
  // the cradle with its yoke, two cylinders beside the tube, the plate that closes the slot
  A.prism(k, [[-.35, .13], [-.28, .25], [-.05, .27], [.2, .2], [.2, .13]], { w: .2, b: .015 }); k.at(0, .26, -.17, () => k.lathe([[.045, 0], [.045, .03], [0, .035]], { n: 8 })); for (const s of [1, -1]) { k.at(s * .215, .02, -.45, () => k.rod(.05, .95, { axis: 'z', n: 9 })); k.at(s * .2, -.16, -.05, () => A.brick(k, .05, .34, .5)) } k.at(0, .0, .38, () => lz(k, [[.19, -.05], [.19, .04], [.17, .07], [.115, .07]], { n: 20, hi: [1] }))
  k.at(.33, .12, -.2, () => { A.brick(k, .1, .12, .16); k.at(.0, .02, -.3, () => k.rod(.022, .5, { axis: 'z', n: 7, m: 'frame' })) }); k.at(.34, -.14, -.42, () => { lz(k, [[.1, -.01], [.12, -.01], [.12, .01], [.1, .01], [.1, -.01]], { n: 14, m: 'metal' }); k.one(() => { for (const a of [0, 1.05, 2.1]) k.at(0, 0, 0, () => A.brick(k, .21, .016, .012, { m: 'metal' }), [0, 0, a]) }); k.rod(.016, .25, { axis: 'z', n: 5, m: 'metal' }) }); k.at(-.33, .1, -.36, () => { A.brick(k, .06, .18, .5); k.at(-.03, .04, -.2, () => A.brick(k, .03, .05, .16, { m: 'frame' })) }); return e
}
const DRABS = { ...GREEN, main: '#666c48', panel: '#4b5038' }

// Archer, S279769 near Kranenburg, 23 February 1945: a low open room with long plates that lean back from the nose, white stars and the sign L2; the driver looks ahead while the long 17-pounder with its pear points the other way, over the engine; five spare shoes and a half-round trough on the front, the silencer on the left guard, boxes behind it.
models['uk-archer'] = { family: 'uk-valentine', real: true, paint: DRABS, build(rig) {
  valentineGear(rig, { link: earlyLink })
  rig.add('body', null, k => {
    const id = archerHull(k); valentineGuards(k); archerDeck(k); archerRoom(k)
    // the front: the open slot of the driver under two hooks, the trough, five spare shoes, lamps and lugs
    const N = [0, .84, 1.64], S = (x, t, fn, h = 0) => A.on(k, [x, lerp(1.44, 3.08, t) + h * .46, lerp(3.36, 2.52, t) + h * .89], N, fn, [0, 1.64, -.84])
    S(0, .79, () => { k.plate(rect(.62, .31), .012, { m: 'ink', b: 0 }); for (const [x, z, a, b] of [[0, .175, .68, .05], [0, -.175, .68, .05], [.33, 0, .05, .37], [-.33, 0, .05, .37]]) k.at(x, .02, z, () => A.brick(k, a, .05, b)); for (const x of [.17, -.17]) k.at(x, .04, .24, () => A.brick(k, .09, .09, .07)) })
    k.one(() => { for (let i = 0; i < 5; i++) S(-.15, .1 + i * .092, () => { k.at(0, .09, 0, () => valentineLink(k, .46, .17)); k.at(0, .03, 0, () => A.brick(k, .4, .06, .03, { m: 'frame' })) }) })
    // the half-round trough: from the foot of the middle plate, just left of the shoes, up to the left corner of the roof, a flat bar along its right side that stands out above
    A.on(k, [.76, 2.33, 2.8], [.266, .442, .857], () => { A.arc(k, [.115, .145], [-1.1, 1.1], [-PI / 2, PI / 2], { axis: 'z', n: 7 }); k.at(.19, .03, .05, () => A.brick(k, .1, .06, 2.3)); k.at(0, .05, 1.1, () => A.brick(k, .2, .1, .02, { m: 'ink' })); k.at(0, .05, -1.1, () => A.brick(k, .2, .1, .02, { m: 'ink' })) }, [.68, 1.7, -1.09])
    k.mirror(() => { for (const x of [1.02, 1.24]) k.at(x, 0, 0, () => A.prism(k, [[2.7, 1.3], [3.1, 1.36], [3.36, 1.34], [3.5, 1.26], [3.5, 1.16], [3.4, 1.1], [3.0, .98], [2.7, .9]], { w: .07, b: .015 })); k.at(1.13, 1.2, 3.24, () => A.brick(k, .22, .2, .12)); for (const z of [1.18, 1.06, .94]) for (const x of [.94, .84]) A.on(k, [x, z, 3.34 - (1.42 - z) * 1.12], [0, -1.12, 1], () => bolt(k, .022)); A.on(k, [1.0, 1.52, 3.133], [.266, .442, .857], () => k.tube([[-.09, .05, .03], [.02, .06, -.05], [.1, .02, 0]], .016, { n: 4, step: 1 })); A.on(k, [1.02, 1.2, 3.46], [0, 0, 1], () => A.shackle(k, { w: .16, l: .3, r: .035 })) })
    k.at(-1.45, 1.96, 2.86, () => { k.at(0, .1, 0, () => A.brick(k, .06, .24, .05)); k.at(0, .3, 0, () => { lz(k, [[0, -.13], [.08, -.11], [.13, -.02], [.13, .1], [.115, .12]], { hi: [3] }); lz(k, [[.12, .105], [0, .11]], { m: 'glass', n: 12 }) }) })
    // marks: a star and L2 in front, number, star and L2 on both sides, 46 on the right guard
    A.on(k, [-.77, 2.36, 2.771], [-.266, .442, .857], () => star(k, .36, id.glacis[0]), [.02, 1.64, -.84]); S(0, .625, () => k.at(0, .006, 0, () => serial(k, 'L2', .15, { on: id.glacis[1] })))
    for (const [i, s] of [1, -1].entries()) { const V = (z, y, fn) => A.on(k, [s * (1.5 - .195 * (y - 2.6)), y, z], [s, .195, 0], fn); V(.76, 2.98, () => star(k, .36, id.side[i])); V(.02, 3.1, () => k.at(0, .006, 0, () => serial(k, 'L2', .13, { on: id.side[i] }))); A.on(k, [s * 1.33, 2.62, 1.96], [s * .93, .216, .296], () => k.at(0, .02, 0, () => name(k, 'S279769', .17, { on: id.wall[i] }))) }
    A.on(k, [-1.88, 1.838, 3.452], [0, .31, .25], () => { k.plate(rect(.46, .32), .012, { m: 'panel', b: 0 }); const q = k.piece; k.at(0, .012, 0, () => serial(k, '46', .2, { on: q })) }); A.on(k, [1.72, 1.838, 3.452], [0, .31, .25], () => k.plate(rect(.3, .24), .012, { m: 'accent', b: 0 }))
    // left guard: the silencer with its bent ends, rolled kit, boxes; right guard: a cable drum, three long boxes
    k.at(1.84, 2.16, 0, () => { lz(k, [[0, -.55], [.15, -.53], [.17, -.5], [.17, 1.1], [.15, 1.13], [0, 1.15]], { n: 14, m: 'frame' }); for (const z of [-.3, .9]) { lz(k, [[.175, z], [.19, z], [.19, z + .06], [.175, z + .06]], { n: 12 }); k.at(0, -.19, z + .03, () => A.brick(k, .2, .1, .06)) } k.tube([[0, 0, -.5], [0, .03, -.72], [-.12, .06, -.84], [-.34, .06, -.86]], .07, { n: 7, m: 'frame', step: 2 }); k.at(0, -.03, 1.14, () => { A.brick(k, .17, .13, .16, { m: 'frame' }); k.at(0, 0, .082, () => A.brick(k, .12, .08, .01, { m: 'ink' })) }) })
    k.at(1.84, GUARD, 1.78, () => { roll(k, .62, .14); k.at(0, 0, .34, () => roll(k, .5, .1), [0, .3, 0]); k.at(.05, .0, .62, () => A.brick(k, .36, .12, .2, { m: 'frame', foot: true })) }); k.at(1.72, 2.42, .28, () => k.tube([[-.28, .52, .1], [0, .05, -.1], [.03, -.1, -.14]], .028, { n: 5, m: 'frame', step: 1 }))
    for (const [x, a, b, h] of [[1.86, -2.75, -1.02, .5], [-1.86, -1.3, 1.02, .52], [-1.86, -2.5, -1.34, .5], [-1.86, -4.25, -2.54, .36]]) k.at(x, GUARD, (a + b) / 2, () => { k.at(0, h / 2, 0, () => A.brick(k, .68, h, b - a)); k.at(0, h, 0, () => A.brick(k, .74, .05, b - a + .03)); k.one(() => { for (let i = 0; i < 2; i++) k.at(Math.sign(x) * .36, h - .1, (i - .5) * (b - a) * .55, () => A.brick(k, .04, .18, .05, { m: 'frame' })) }) })
    k.at(1.86, GUARD, -3.4, () => { k.one(() => { for (const y of [.06, .26]) { for (const s of [1, -1]) { k.at(s * .3, y, 0, () => A.brick(k, .03, .06, 1.1)); k.at(0, y, s * .55, () => A.brick(k, .6, .06, .03)) } } }); k.at(0, .02, .2, () => roll(k, .55, .16)); k.at(0, .02, -.2, () => roll(k, .55, .15), [0, .1, 0]) })
    k.at(-1.86, GUARD + .3, 2.35, () => { for (const s of [1, -1]) k.at(s * .17, 0, 0, () => lx(k, [[0, -.012], [.28, -.012], [.28, .012], [0, .012]], { n: 16, m: 'frame' })); lx(k, [[.2, -.16], [.2, .16]], { n: 12, m: 'trim' }); k.at(0, -.2, 0, () => A.brick(k, .3, .2, .1, { m: 'frame' })) }); k.at(-1.86, 2.48, -.2, () => A.tool(k, 'shovel', .8)); k.at(-1.86, 2.32, -3.4, () => A.tool(k, 'pick', .7)); k.at(-1.02, 3.2, 1.85, () => A.aerial(k, 2.0, { r: .014 }))
  })
  // the gun looks to the back: its joint is turned half round, so what it draws and its muzzle still run along +Z
  rig.main = rig.add('main', rig.node(null, [0, 3.08, -.95], [-.05, PI, 0]), k => { let e; real(k, () => { e = archerGun(k) }); return { mouth: [[0, 0, e * A.M]] } })
} }
/** A flat white star with its point up, r high, on a wall with +Z up. */
const star = (k, r, on) => painted(k, on, () => k.one(() => { A.begin(k, 'accent'); const P = i => { const q = i % 2 ? r * .4 : r, a = i / 5 * PI; return [Math.sin(a) * q, .014, Math.cos(a) * q] }; for (let i = 0; i < 10; i++) k.tri([0, .014, 0], P(i), P(i + 1), [0, 1, 0]) }))
