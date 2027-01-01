// The Valentine, from photographs of 1945 and museum tanks: the last one, Mk XI. z = 0 is the middle of the turret ring; 1.7 units are a metre.
import { rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import * as A from './armour.js'
import { bent, panel } from './rolling.js'
import { GREEN, pull, serial, solid } from './uk-cromwell.js'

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
/** A road wheel: rubber tyre, a dish with a bolted rim, dark hollows around the hub (gaps: how many) and a long domed hub in a ring of six nuts. The front wheel (studs) has a closed dish, and its nuts sit on long studs. */
export function valentineWheel(k, r, { gaps = 6, hub = .125, h = .12, x = .02, studs = false } = {}) {
  const q = r - .085; k.at(x, 0, 0, () => {
    lx(k, [[q, -h], [r, -h], [r, h - .025], [r - .02, h], [q, h]], { m: 'rubber', n: 16 }); lx(k, [[0, -h + .02], [q, -h + .02]], { m: 'frame', n: 12 })
    lx(k, [[q, h - .005], [q - .03, h + .012], [q - .06, h - .06], [hub * 1.9, h - .1], [hub * 1.7, h - .02], [hub * 1.05, h], [hub * .95, h + .08], [hub * .6, h + .15], [0, h + .16]], { hi: [0], n: r > .45 ? 14 : 12 })
    k.one(() => ring(gaps, t => k.at(h - .062, Math.cos(t) * r * .56, Math.sin(t) * r * .56, () => { A.begin(k, 'ink'); k.quad([.012, .035, -r * .13], [.012, .035, r * .13], [0, -.045, r * .08], [0, -.045, -r * .08], [1, 0, 0]) }, [t, 0, 0]))); if (studs) k.one(() => ring(6, t => k.at(h - .1, Math.cos(t) * hub * 1.62, Math.sin(t) * hub * 1.62, () => lx(k, [[.03, 0], [.03, .07], [.016, .1], [0, .1]], { n: 5 })), .3)); else A.studs(k, 6, hub * 1.42, h - .012, .026); fifteen(k, q - .085, h - .07, .02, .12)
  })
}
/** The drive wheel: teeth on the inside, and outside them a wide domed drum with a ring of bolts. */
export function valentineSprocket(k) {
  k.one(() => ring(19, t => k.at(-.12, Math.cos(t) * .5, Math.sin(t) * .5, () => k.loft([{ y: -.05, p: rect(.09, .12) }, { y: .1, p: rect(.07, .05) }], { m: 'metal', low: false, top: false }), [t, 0, 0]))); lx(k, [[0, -.2], [.5, -.2], [.5, -.06], [.4, -.05]], { m: 'frame', n: 16 })
  lx(k, [[.42, -.05], [.455, -.04], [.455, .05], [.435, .06], [.455, .07], [.455, .16], [.435, .17], [.455, .18], [.45, .27], [.42, .325], [.36, .35], [.23, .36], [.215, .34], [.2, .355], [.06, .36], [.05, .4], [0, .41]], { n: 20, hi: [8] }); fifteen(k, .178, .352, .02, .24); for (const s of [1, -1]) k.at(.362, s * .32, s * .07, () => lx(k, [[.022, 0], [0, 0]], { n: 7, m: 'ink' }))
}
/** The Valentine's running gear: on each side two bogies of one large and two small wheels, hung on a riveted bracket with one long spring that lies aslant between them. */
export const valentineGear = rig => A.gear(rig, {
  half: HALF, w: .605, pitch: .17, in: .045, link: valentineLink, sag: .02,
  road: [{ at: [1.61, -3.455], y: .518, r: .518, look: k => valentineWheel(k, .518, { hub: .13 }) }, { at: [.615, -.23, -1.615, -2.46], y: .42, r: .42, look: k => valentineWheel(k, .42) }],
  sprocket: { at: [-4.67, .97], r: .5, look: valentineSprocket }, idler: { at: [2.92, 1.13], r: .475, look: k => valentineWheel(k, .475, { gaps: 0, hub: .15, studs: true }) },
  rollers: { at: [[-3.0, 1.38], [-1.33, 1.38], [.43, 1.38]], r: .2, look: k => { lx(k, [[.14, -.12], [.2, -.12], [.2, .12], [.14, .12]], { m: 'rubber', n: 12 }); lx(k, [[.145, .115], [.12, .13], [.1, .09], [.05, .1], [.04, .15], [0, .15]], { n: 10 }); A.studs(k, 5, .085, .095, .014) } },
  still: k => {
    for (const [z, s] of [[.692, 1], [-2.537, -1]]) k.at(0, 0, z, () => {
      // the bracket: a wedge of plate with flanges, the arms to the wheels, the spring towards the middle of the tank
      const Z = t => t * s; k.at(-.3, 0, 0, () => A.prism(k, [[Z(.42), 1.22], [Z(-.42), 1.22], [Z(-.07), .72], [Z(.1), .72]], { w: .3, b: .02 })); k.at(-.36, 1.2, 0, () => A.brick(k, .5, .06, 1.16))
      for (const [a, b] of [[.45, .12], [-.45, -.09]]) A.on(k, [-.15, .96, Z((a + b) / 2)], [1, 0, 0], () => A.brick(k, .05, .06, .62), [0, .5, Z((a - b))])
      k.one(() => { for (const [y, w] of [[1.12, .3], [.98, .2], [.84, .1]]) for (const t of [w, -w]) A.on(k, [-.145, y, Z(t)], [1, 0, 0], () => bolt(k, .022)) })
      for (const [a, ya, b, yb] of [[.05, .76, .918, .518], [0, .74, -.5, .52], [-.923, .44, -.08, .44]]) A.on(k, [-.3, (ya + yb) / 2, Z((a + b) / 2)], [1, 0, 0], () => A.brick(k, .13, .14, Math.hypot(a - b, ya - yb) + .1), [0, yb - ya, Z(b - a)])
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
/** The front: the driver's visor with its thick block, two round periscope mounts, the doors at the sides, two shaded lamps, lugs with shackles. */
export function valentineFront(k) {
  A.on(k, [-.04, 2.15, 2.235], [0, .48, .88], () => { k.plate(rect(.46, .25), .03, { b: .01 }); k.at(0, .03, 0, () => k.loft([{ y: 0, p: rect(.38, .19) }, { y: .15, p: rect(.33, .13) }], {})); k.at(-.29, .02, -.09, () => A.brick(k, .14, .05, .05)) })
  k.mirror(s => {
    k.at(.36, 2.455, 1.82, () => { k.lathe([[.17, -.05], [.17, .05], [.2, .055], [.2, .1], [.17, .125], [0, .13]], { n: 16, hi: [3] }); k.at(0, .13, -.03, () => A.brick(k, .16, .04, .1, { m: 'frame' })) }, [.1, 0, 0])
    // the door: a raised plate with its hinge and handle
    const W = [[1.08, 2.03, 2.26], [1.38, 2.16, 1.3], [1.01, 2.52, 1.4], [.84, 2.4, 2.05]].map(([x, y, z]) => [x + .02, y + .025, z + .01]); panel(k, W, { th: .03, from: [0, 1.5, 1.5] }); A.onWall(k, W, .5, .8, () => A.handle(k, .22, .09)); k.one(() => { for (const [u, v] of [[.12, .85], [.3, .88], [.86, .85], [.08, .2], [.36, .12], [.7, .12], [.92, .2]]) A.onWall(k, W, u, v, () => bolt(k, .026)) })
    // the lamp on its post, with a wire round it
    k.at(.99, 1.76, 2.98, () => { k.at(0, .1, 0, () => A.brick(k, .06, .28, .05)); k.at(0, .29, 0, () => { lz(k, [[0, -.13], [.08, -.11], [.13, -.02], [.13, .1], [.115, .12]], { hi: [3] }); lz(k, [[.12, .105], [0, .11]], { m: 'frame', n: 12 }); k.at(0, .02, .12, () => A.brick(k, .13, .03, .02, { m: 'glass' })) }); k.tube([[-.04, .02, .08], [.17, .06, .2], [.21, .26, .2], [.13, .4, .1]], .013, { n: 4, m: 'frame' }) })
    // two lugs at each corner of the nose with a D shackle on the inner one
    for (const x of [1.02, 1.24]) k.at(x, 0, 0, () => A.prism(k, [[3.1, 1.38], [3.36, 1.34], [3.5, 1.26], [3.5, 1.16], [3.4, 1.1], [3.1, 1.12]], { w: .07, b: .015 })); k.at(1.13, 1.2, 3.3, () => A.brick(k, .22, .26, .12)); k.one(() => { for (const y of [1.14, 1.24, 1.34]) A.on(k, [.92, y, 3.29], [0, 0, 1], () => bolt(k, .024)) })
    if (s < 0) A.on(k, [1.02, 1.2, 3.46], [0, 0, 1], () => A.shackle(k, { w: .16, l: .3, r: .035 }))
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
