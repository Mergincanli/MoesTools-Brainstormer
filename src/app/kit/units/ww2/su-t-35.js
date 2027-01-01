// The five-turret heavy tank T-35 of the Kharkov locomotive works as it was built in 1935-36: round turrets, the short 76 mm gun KT-28, two 45 mm guns, rail aerial, rows of bolts on tall skirts.
// Metres inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 the middle of the track. Measured from a drawing with four views, a drawing of the hull without its skirts and photographs of the tank kept at Kubinka.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, panel, pipe, put, real } from './rolling.js'
import { GREEN } from './su-t-34.js'
import { cheek45, dt, gun45, kt28, ktFrame, ringEye, studsAt, towerScope } from './su-bt.js'
import { lampDome, t28Body, t28Idler, t28Link, t28Small } from './su-t-28.js'
import { rect } from '../../shape.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })
const look = fn => k => real(k, () => fn(k)), m = l => l.map(v => v * M), at = (k, [p, n], fn, up) => put(k, p, n, fn, up)
const DECK = 1.83, HALF = .975, TOP = 2.455, EDGE = 1.61, WHEELS = [3.329, 2.37, 1.487, .528, -.335, -1.294, -2.151, -3.104]

// ================================================================ the running gear behind the skirts
/** A road wheel, .62 m: two discs with thick rubber on one axle. */
function wheel(k, r = .31) {
  lx(k, [[r, .07], [r, .165], [r - .07, .172]], { m: 'rubber', n: 17 }); lx(k, [[0, -.17], [r, -.17], [r, -.075], [.07, 0], [r, .07]], { m: 'rubber', n: 9 }); lx(k, [[r - .07, .172], [r - .09, .16], [.08, .13], [.055, .178], [0, .182]], { n: 14, hi: [0] })
}
const roller = (k, r = .15) => { lx(k, [[r, .08], [r, .18], [0, .17]], { m: 'rubber', n: 12 }); lx(k, [[0, -.18], [r, -.18], [r, -.08]], { m: 'rubber', n: 8 }) }
/** The drive wheel, of which the skirt leaves little to see: one toothed rim and a plain drum. */
function teeth(k) { const N = 17, r = .385; k.at(.1, 0, 0, () => k.at(0, 0, 0, () => k.plate(Array.from({ length: N * 4 }, (_, i) => { const a = i / (N * 4) * PI * 2, q = [r - .04, r + .03, r + .03, r - .04][i % 4]; return [Math.sin(a) * q, Math.cos(a) * q] }), .03, { b: 0 }), [0, 0, -PI / 2])); lx(k, [[0, -.24], [r - .02, -.24], [r - .02, -.16], [.2, -.1], [.2, .1]], { n: 14, m: 'frame' }) }
/** What holds the wheels: for each pair two bent arms with their pins, which stand before the wheels below the skirt; the small wheel that keeps the track tight. */
function arms(k) {
  for (let i = 0; i < 8; i += 2) { const c = (WHEELS[i] + WHEELS[i + 1]) / 2; for (const s of [1, -1]) { const z = (s > 0 ? WHEELS[i] : WHEELS[i + 1]); beam(k, [.215, .355, z], [.215, .455, c + s * .06], .03, .105); beam(k, [.215, .355, z], [.215, .72, z + s * .3], .03, .12); for (const [y, q] of [[.355, z], [.455, c + s * .06]]) k.at(.225, y, q, () => lx(k, [[.058, 0], [.046, .036], [0, .042]], { n: 7 })) } }
  k.at(0, .665, 3.93, () => { for (const s of [1, -1]) k.at(s * .1 - .04, 0, 0, () => lx(k, [[0, 0], [.17, 0], [.17, .08], [.12, .084], [0, .08]], { n: 14, m: 'rubber' })); beam(k, [-.02, 0, 0], [-.02, .2, -.42], .06, .09) })
}
/** The gear of the T-35: eight wheels a side in four pairs, a tooth wheel behind, the idler with six holes in front. */
const gear35 = rig => A.gear(rig, {
  half: 1.283 * M, w: .526 * M, pitch: .147 * M, in: .035 * M, link: (k, w, p) => k.at(0, 0, 0, () => t28Link(k, w / M, p / M), [0, 0, 0], M), sag: .01,
  road: [{ at: m(WHEELS), y: .39 * M, r: .31 * M, look: look(wheel) }], sprocket: { at: m([-4.308, 1.03]), r: .385 * M, look: look(teeth) },
  idler: { at: m([4.366, 1.236]), r: .415 * M, look: look(k => k.at(0, 0, 0, () => t28Idler(k), [0, 0, 0], [1.3, 1.078, 1.078])) }, rollers: { at: [3.03, 2.06, .72, -.616, -1.95, -3.2].map(z => m([z, 1.44])), r: .15 * M, look: look(roller) }, still: k => real(k, () => arms(k)),
})

// ================================================================ the hull
/** Places on the front plate, on the steep plate above it. d: how far above. */
const glacis = (x, z, d = 0) => [[x, 1.285 + (4.62 - z) * .2717 + d * .965, z + d * .262], [0, .965, .262]], brow = (x, y, d = 0) => [[x, y + d * .701, 3.7 - (y - 1.535) * .983 + d * .713], [0, .701, .713]]
function hull(k) {
  const H = HALF; A.prism(k, [[4.62, 1.285, H], [3.7, 1.535, H], [3.41, DECK, H], [-3.0, DECK, H], [-4.3, 1.69, H], [-4.56, 1.5, H], [-4.64, 1.28, H], [-4.64, 1.08, H], [-4.38, .78, H], [-3.44, .43, H], [3.62, .43, H], [4.42, .93, H], [4.62, 1.07, H], [4.655, 1.235, H]], { b: .008 })
  // the hexagonal platform under the main turret, the boxes at its sides over the tracks
  A.shell(k, [0, 1].map(i => A.slice([[0, 2.09], [.5, 2.09], [H, 1.8], [H, .5], [.5, .22], [0, .22]], [DECK - .01, TOP][i])), { b: .008 })
  k.mirror(s => {
    k.at(1.155, (DECK + TOP) / 2 - .005, 1.085, () => box(k, .38, TOP - DECK - .01, 1.11, { b: .006 })); k.at(1.155, TOP - .01, 1.085, () => { for (const z of [.25, -.2]) { k.at(0, 0, z, () => { k.plate([[0, .11], [.07, .05], [.07, -.05], [0, -.11], [-.07, -.05], [-.07, .05]].map(([a, b]) => [b, a]), .016, { b: .003 }) }) } })
    studsAt(k, [1.58, 1.3, .9, .59].flatMap(z => [[1.345, 2.4, z], [1.345, 1.88, z]]).concat([2.27, 2.14, 2.01].flatMap(y => [[1.345, y, 1.58], [1.345, y, .59]])), [1, 0, 0], .013, 4); studsAt(k, [2.35, 2.14, 1.93].flatMap(y => [[1.02, y, 1.642], [1.29, y, 1.642]]), [0, 0, 1], .013, 4); { const n = [.521, 0, .854], p = t => [.5 + t * .475, 0, 2.09 - t * .29]; studsAt(k, [.12, .88].flatMap(t => [2.38, 2.14, 1.9].map(y => { const q = p(t); return [q[0], y, q[2]] })), n, .013, 4) }
    // the jack on its bracket, a plate on two arms above it
    k.at(1.475, 0, 1.03, () => { k.at(0, TOP + .03, 0, () => { box(k, .25, .02, .43, { b: .004 }); k.one(() => { for (const z of [-.14, -.07, .07, .14]) k.at(0, .012, z, () => brick(k, .2, .012, .025)) }) }); for (const z of [.13, -.13]) panel(k, [[-.125, TOP + .02, z], [.11, TOP + .02, z], [.04, 2.1, z], [-.125, 2.03, z]], { out: [0, 0, Math.sign(z)], th: .012 }); k.lathe([[.05, 1.86], [.05, 1.92], [.032, 1.93], [.032, 1.99], [.072, 2.0], [.072, 2.1], [.058, 2.11], [.066, 2.34], [.045, 2.36], [.045, 2.46]], { n: 14, hi: [3] }); k.at(.05, 2.04, 0, () => box(k, .06, .05, .05, { b: .006 })); k.at(0, 1.85, 0, () => box(k, .16, .03, .2, { b: .005 })) })
  })
  // the plates on the nose, bolts, the shackles
  const P = []; for (let i = 0; i < 13; i++) P.push([-.9 + i * .15, 1.09, 4.625]); studsAt(k, P, [0, -.1, 1], .013, 4); studsAt(k, Array.from({ length: 9 }, (_, i) => glacis(-.88 + i * .22, 4.52)[0]), [0, .965, .262], .012, 4)
  k.mirror(s => {
    for (const [z, y, f] of [[4.57, 1.0, 1], [-4.62, .98, -1]]) k.at(.71, y, z, () => { box(k, .15, .18, .05, { b: .006 }); k.at(0, -.03, f * .05, () => { lx(k, [[0, -.14], [.035, -.14], [.035, .14], [0, .14]], { n: 9 }); for (const x of [-.045, .045]) k.at(x, 0, 0, () => lx(k, [[.055, -.016], [.055, .016]], { n: 10 })); pipe(k, [[-.1, 0, 0], [-.115, -.1, f * .01], [-.08, -.2, f * .015], [0, -.24, f * .02], [.08, -.2, f * .015], [.115, -.1, f * .01], [.1, 0, 0]], .024, 'main', 6) }) })
    // the inner walls of the mudguards in front, the tube of the idler
    panel(k, [[.965, DECK, 3.43], [.965, DECK, 4.5], [.965, 1.6, 4.66], [.965, 1.3, 4.62], [.965, 1.55, 3.7]], { out: [-1, 0, 0], th: .012 }); k.at(.97, 1.236, 4.366, () => lx(k, [[.1, 0], [.1, .05], [.06, .06], [.06, .2]], { n: 12 }))
  })
  // the lamps in their armour, the siren between them
  k.mirror(() => { at(k, glacis(.24, 4.0), () => lampDome(k)); at(k, glacis(.24, 4.19), () => k.at(0, .02, 0, () => box(k, .05, .05, .03, { b: 0 }))); at(k, glacis(.24, 3.82), () => k.at(0, .04, 0, () => box(k, .05, .05, .04, { b: 0 }))) }); k.at(0, 1.56, 3.84, () => { lz(k, [[0, -.12], [.045, -.12], [.05, -.08], [.03, -.05], [.03, 0], [.065, .14]], { n: 12 }); lz(k, [[.063, .138], [0, .05]], { n: 10, m: 'ink' }) })
  // the driver's plate with its slit, his door in two leaves on the deck
  at(k, brow(.565, 1.682), () => { k.plate(rect(.37, .38), .018, { b: .005 }); k.at(0, .018, 0, () => { k.plate(A.oblong(.17, .05, .02), .008, { b: .002 }); k.at(0, .008, 0, () => brick(k, .13, .004, .018, { m: 'ink' })) }); k.one(() => { for (const x of [-.155, .155]) for (const z of [-.15, -.05, .05, .15]) k.at(x, .018, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }); for (const x of [-.12, .12]) k.at(x, .02, .19, () => box(k, .08, .03, .04, { b: .004 })) })
  k.at(.55, DECK, 3.19, () => { k.plate(rect(.66, .48), .012, { b: .003 }); for (const s of [1, -1]) k.at(s * .158, .01, 0, () => { k.plate(rect(.305, .44), .016, { b: .004 }); for (const z of [-.14, .14]) k.at(s * .13, .02, z, () => box(k, .09, .016, .06, { b: .003 })) }) })
}
/** The mudguards with their bent ends, held to the skirts by straps; the skirts with their rows of bolts. */
function guards(k) {
  const L = [[4.86, 1.6], [4.78, 1.69], [4.66, 1.76], [4.5, 1.815], [4.32, DECK], [-3.9, DECK], [-4.3, 1.79], [-4.62, 1.69], [-4.86, 1.53]], F = [[4.68, 1.455], [4.68, 1.06], [3.55, .5], [-3.62, .49], [-4.28, .62], [-4.56, .8], [-4.7, 1.05], [-4.66, 1.28], [-4.45, 1.43], [-3.6, 1.5], [0, 1.53], [3.5, 1.53]], X = 1.6
  k.mirror(s => {
    k.one(() => bent(k, L, HALF - .01, EDGE, .012, { soft: false })); for (let i = 3; i < 7; i++) beam(k, [EDGE - .006, L[i][1] - .02, L[i][0]], [EDGE - .006, L[i + 1][1] - .02, L[i + 1][0]], .01, .05)
    for (const z of s > 0 ? [4.37, 2.95, 1.87, .39, -.9, -2.92] : [4.37, 3.33, 1.91, .52, -.9, -2.92]) { const b = z > 4 ? 1.4 : 1.44; k.at(EDGE + .004, (DECK + b) / 2, z, () => box(k, .012, DECK - b + .03, .055, { b: 0 })); k.at((EDGE + HALF) / 2, DECK + .004, z, () => brick(k, EDGE - HALF, .008, .055)); studsAt(k, [1.06, 1.3, 1.53].map(x => [x, DECK + .006, z]), [0, 1, 0], .01, 4); studsAt(k, [[EDGE + .01, b + .03, z]], [1, 0, 0], .014, 6) }
    beam(k, [EDGE, 1.6, -4.82], [EDGE, 1.36, -4.52], .02, .05); put(k, [X - .012, 0, 0], [1, 0, 0], () => k.plate(F.map(([z, y]) => [z, y]), .014, { b: .004 }), [0, 1, 0])
    // bolts: the long upper row, pairs at the joints, groups at the springs, the field at the front, round the back
    const V = [], o = X + .002; for (let z = 3.4; z > -4.3; z -= .2) V.push([o, 1.47, z]); for (const z of [1.88, .084, -1.64]) for (let i = 0; i < 7; i++) V.push([o, .58 + i * .13, z + .035], [o, .58 + i * .13, z - .035]); for (const z of [2.84, .99, -.83, -2.63]) for (const [a, b] of [[0, .78], [-.05, .7], [.05, .7], [-.13, .63], [0, .63], [.13, .63], [-.13, .55], [-.04, .55], [.04, .55], [.13, .55]]) V.push([o, b, z + a])
    for (const [z, y] of [[3.82, 1.42], [3.95, 1.4], [3.9, 1.3], [3.95, 1.2], [3.85, 1.2], [3.8, 1.1], [3.9, 1.06], [4.0, 1.12], [3.75, .98], [3.85, .94], [3.95, .98], [3.7, .84], [3.8, .8], [3.9, .84], [3.65, .7], [3.75, .68], [3.55, .62], [3.45, .75], [3.45, .6], [4.15, 1.4], [4.35, 1.4], [4.25, 1.15], [4.4, 1.1], [4.61, 1.4], [4.61, 1.13], [3.55, .95], [3.5, 1.1], [-4.0, 1.38], [-4.25, 1.3], [-4.42, 1.15], [-4.5, .98], [-4.35, .8], [-4.1, .72], [-3.9, .62], [-3.7, .7], [-3.72, .85], [-3.75, 1.0], [-3.78, 1.15], [-3.8, 1.3]]) V.push([o, y, z])
    studsAt(k, V, [1, 0, 0], .019, 4); put(k, [X + .002, 1.24, 3.63], [1, 0, 0], () => k.plate(A.oblong(.15, .22, .03), .02, { b: .006 }), [0, 1, 0])
  })
}
/** Behind the turrets: the wide cover over the radiators with the round lid of the air cleaner, the silencer across, the slats over the fan, the back plate with two lids. */
function tail(k) {
  k.at(0, DECK, -1.815, () => { k.at(0, .03, 0, () => brick(k, 2.06, .06, 1.34, { m: 'ink' })); k.at(0, .055, 0, () => k.plate(rect(2.14, 1.41), .018, { b: .004 })); k.one(() => { for (const x of [-.98, -.62, .62, .98]) for (const z of [-.62, -.32, 0, .32, .62]) k.at(x, .073, z, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) }); k.at(0, .07, -.03, () => { k.plate(rect(.74, .98), .018, { b: .004 }); k.lathe([[.32, .016], [.32, .035], [.3, .045], [.25, .05], [.14, .075], [0, .085]], { n: 22, hi: [1] }) }); for (const x of [-.6, .6]) k.at(x, .07, .0, () => box(k, .2, .05, .15, { b: .006 })) })
  k.mirror(() => { for (const z of [-1.3, -1.7, -2.1]) k.at(1.02, DECK + .035, z, () => brick(k, .1, .07, .012)) })
  for (const x of [-.22, .22]) k.at(x, DECK + .08, -2.5, () => { A.prism(k, [[.13, 0], [.13, .03], [-.1, .09], [-.1, 0]], { w: .22, b: .005 }) })
  k.at(-.92, DECK + .11, -2.78, () => lx(k, [[0, 0], [.08, 0], [.1, .02], [.1, 1.82], [.08, 1.84], [0, 1.84]], { n: 16, m: 'frame', hi: [2] })); k.mirror(() => k.at(.7, DECK, -2.78, () => box(k, .05, .06, .24, { b: 0 }))); k.at(0, DECK + .11, -2.92, () => { lz(k, [[.05, -.1], [.05, .04]], { n: 10, m: 'frame' }); lz(k, [[0, -.101], [.045, -.101]], { n: 8, m: 'ink' }) })
  // the hood over the fan with seven curved slats
  const a = Math.atan2(.15, 1.13); k.at(0, 1.845, -3.6, () => k.at(0, 0, 0, () => { box(k, 1.76, .1, 1.16, { b: .008 }); k.at(0, .05, 0, () => { k.at(0, 0, -.0, () => brick(k, 1.2, .012, .98, { m: 'ink' })); k.one(() => { for (let i = 0; i < 7; i++) bent(k, [[.44 - i * .145, .002], [.4 - i * .145, .055], [.34 - i * .145, .075], [.29 - i * .145, .07]], -.58, .58, .01, { soft: false }) }); for (const x of [-.6, .6]) k.at(x, .03, 0, () => box(k, .025, .06, 1.02, { b: .004 })) }); k.mirror(() => k.at(.73, .05, .42, () => { k.plate(rect(.2, .24), .014, { b: .003 }); k.at(.06, .02, -.09, () => box(k, .06, .02, .05, { b: 0 })) })) }, [-a, 0, 0]))
  k.mirror(() => { put(k, [.285, 1.27, -4.642], [0, 0, -1], () => { k.plate(rect(.29, .3), .016, { b: .004 }); k.at(0, .016, 0, () => brick(k, .03, .02, .16)); k.one(() => { for (const x of [-.12, .12]) for (const z of [-.12, .12]) k.at(x, .016, z, () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }) }); studsAt(k, [0, 1, 2, 3, 4, 5].map(i => [HALF - .08, 1.66 - i * .03 - Math.max(0, i - 3) * .03, -4.33 - i * .05]), [0, .6, -.8], .012, 4) })
}
/** On the mudguards: two tow cables on the left, spare links, jack stands and a crowbar on the right, a pick and a shovel. */
function stowed(k) {
  const Y = DECK + .03
  for (const [x, z] of [[1.17, -1.05], [1.42, -1.22]]) { A.cable(k, [[x, Y, z - .2], [x, Y, z - 1.4], [x, Y, z - 2.5]], { r: .02, eyes: false, step: 1 }); for (const [e, f] of [[z, -1], [z - 2.7, 1]]) pipe(k, [[x, Y, e + f * .22], [x - .05, Y, e + f * .1], [x - .03, Y, e + f * .01], [x + .03, Y, e + f * .01], [x + .05, Y, e + f * .1], [x, Y, e + f * .22]], .018, 'metal', 5); }
  for (const z of [-1.9, -3.05]) k.at(1.3, Y, z, () => brick(k, .42, .045, .05)); for (const [x, z, l] of [[1.28, -.1, .62], [1.45, -.1, .8]]) k.at(x, Y, z - l / 2 - .2, () => k.rod(.017, l, { axis: 'z', m: x > 1.4 ? 'frame' : 'trim', n: 6 })); k.at(1.28, Y, -.28, () => pipe(k, [[-.18, 0, .05], [0, .01, 0], [.18, 0, .05]], .02, 'frame', 5))
  k.at(-1.3, DECK, -3.56, () => { for (let i = 0; i < 4; i++) k.at(0, .05, .24 - i * .16, () => k.one(() => t28Link(k, .5, .147)), [0, 0, 0]); k.one(() => { for (const x of [-.16, .16]) k.at(x, .13, 0, () => brick(k, .035, .02, .78)) }) })
  k.at(-1.3, Y + .03, -2.05, () => { k.rod(.045, 1.0, { axis: 'z', m: 'frame', n: 9 }); for (const z of [.02, .98]) k.at(0, .02, z, () => box(k, .3, .035, .04, { b: 0 })) }); k.at(-1.16, Y, -1.0, () => k.rod(.014, 1.3, { axis: 'z', m: 'frame', n: 6 })); k.at(-1.42, Y, -.7, () => { k.rod(.018, .8, { axis: 'z', m: 'trim', n: 6 }); k.at(0, 0, -.1, () => box(k, .18, .012, .24, { m: 'frame', b: 0 })) })
}

// ================================================================ the turrets
/** A 45 mm turret: a low round drum with the cast cheek in front, bolted flanges beside it, the door over its back half, two periscopes. y = 0: the deck; it looks to +Z. */
function drum45(k) {
  const R = .665, H = .63; k.lathe([[R + .03, 0], [R + .03, .014], [R, .018]], { n: 28 }); k.lathe([[R, .01], [R, H - .012], [R - .012, H], [0, H]], { n: 40, hi: [1] }); k.at(0, .36, .64, () => cheek45(k, { w: .46, foot: .2 }))
  k.mirror(s => {
    for (const [a, w] of [[.85, .11]]) { const n = [Math.sin(a), 0, Math.cos(a)]; put(k, [n[0] * R, .345, n[2] * R], n, () => k.plate(rect(w, .5), .016, { b: .004 })); studsAt(k, [.14, .345, .55].map(y => [n[0] * (R + .014) + n[2] * .015, y, n[2] * (R + .014) - n[0] * .015]), n, .02, 6) }
    const b = 1.45, n = [Math.sin(b), 0, Math.cos(b)], p = (d, y) => [n[0] * R + n[2] * d, y, n[2] * R - n[0] * d]; put(k, p(0, .44), n, () => { k.plate(A.oblong(.13, .045, .018), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .1, .004, .018, { m: 'ink' })) }); put(k, p(.02, .29), n, () => k.lathe([[.026, 0], [.022, .014], [0, .018]], { n: 10 })); studsAt(k, [[-.1, .49], [.1, .49], [-.1, .4], [.1, .4], [-.03, .33], [.07, .33], [-.03, .25], [.07, .25]].map(([d, y]) => p(d, y)), n, .012, 4)
    studsAt(k, [1.1, 1.75, 2.1, 2.5].flatMap(q => [.58, .06].map(y => [Math.sin(q) * R, y, Math.cos(q) * R])), [1, 0, 0], .012, 4)
    k.at(.3, H, .28, () => towerScope(k, { h: .225, r: .055, foot: .105 }))
    k.at(.17, H, -.24, () => { k.plate([[-.165, .22], [.3, .22], [.3, -.02], [.18, -.2], [-.165, -.2]].map(([x, z]) => [x * s, z]).reverse(), .018, { b: .004 }); k.at(0, .02, .2, () => box(k, .06, .02, .14, { b: 0 })); k.at(-.045, .03, .22, () => k.rod(.014, .09, { axis: 'x', n: 6, b: 0 })) })
  })
  k.at(0, H, .15, () => k.lathe([[.14, 0], [.14, .012], [.1, .03], [0, .04]], { n: 18, soft: true })); k.at(.1, H + .018, -.3, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .16, .05))); k.at(.5, H, -.1, () => ringEye(k, .026)); k.at(-.5, H, -.1, () => ringEye(k, .026))
}
/** The rail aerial around the main turret, open in front, on eight sloping struts. */
function rail(k) {
  const Y = .78, Q = [[.99, .95], [1.15, .73], [1.29, .35], [1.33, -.05], [1.22, -.6], [1.05, -1.1], [.77, -1.55], [.35, -1.82], [0, -1.87]], L = [...Q.map(([x, z]) => [x, Y, z]), ...Q.slice(0, -1).reverse().map(([x, z]) => [-x, Y, z])]; pipe(k, L, .019, 'main', 6)
  k.mirror(() => { for (const [b, t] of [[[.79, .42], [1.14, .76]], [[.885, -.05], [1.3, -.22]], [[.73, -.82], [1.09, -.98]], [[.57, -1.17], [.79, -1.52]]]) { pipe(k, [[b[0] - .01, .31, b[1]], [(b[0] * 2 + t[0]) / 3 + .02, .44, (b[1] * 2 + t[1]) / 3], [t[0], Y - .01, t[1]]], .016, 'main', 6); k.at(b[0] + .005, .3, b[1], () => box(k, .03, .11, .08, { b: 0 })); k.at(t[0], Y, t[1], () => box(k, .05, .05, .05, { b: .008 })) } })
}
/** The main turret as on the T-28 before 1938: one wide door and a raised star on the roof, two ribs, two periscopes, a strip with bolts on each side. */
function main35(k) {
  const H = .747, wall = (a, y) => [[Math.sin(a) * .885, y, Math.cos(a) * .885], [Math.sin(a), 0, Math.cos(a)]]
  t28Body(k); ktFrame(k, { f: .9, y0: .17, y1: .69 }); rail(k)
  k.at(-.55, .41, 0, () => { lz(k, [[.225, .3], [.225, .71], [.212, .725], [.19, .725], [.18, .69], [.15, .685]], { n: 22, hi: [2] }); lz(k, [[.155, .68], [.14, .705], [.1, .715], [.095, .73], [.05, .77], [0, .775]], { n: 14, hi: [1] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .165, Math.cos(a) * .165, .69, () => lz(k, [[.012, 0], [0, .01]], { n: 5 })))); k.at(0, 0, .75, () => dt(k, .3)) })
  k.mirror(s => {
    at(k, wall(1.86, .47), () => box(k, .075, .014, .44, { b: .003 })); studsAt(k, [.29, .38, .47, .56, .65].flatMap(y => [1.83, 1.89].map(a => { const [p, n] = wall(a, y); return [p[0] + n[0] * .01, y, p[2] + n[2] * .01] })), [.97, 0, -.25], .01, 5); const c = 1.25; at(k, wall(c, .5), () => { k.plate(A.oblong(.13, .045, .018), .006, { b: .002 }); k.at(0, .007, 0, () => brick(k, .1, .004, .018, { m: 'ink' })) }); at(k, wall(c, .33), () => k.lathe([[.026, 0], [.022, .014], [0, .018]], { n: 10 })); studsAt(k, [[-.1, .55], [.1, .55], [-.1, .45], [.1, .45]].map(([d, y]) => [Math.sin(c + d) * .885, y, Math.cos(c + d) * .885]), wall(c, 0)[1], .012, 4)
    k.at(.43, H, .38, () => towerScope(k, { h: .225, r: .058, foot: .11 })); k.at(.49, H - .004, -.12, () => k.plate(A.oblong(.1, .8, .05, 4), .016, { b: .006 }), [0, s * .12, 0])
  })
  const S = Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5 + PI, r = i % 2 ? .155 : .36; return [Math.sin(a) * r, .28 + Math.cos(a) * r] }), T = S.map(([x, z]) => [x * .86, .28 + (z - .28) * .86]); k.at(0, H - .002, 0, () => { k.plate(S, .012, { b: 0 }); k.at(0, .004, 0, () => k.plate(T, .0095, { b: 0, m: 'main' })) })
  k.at(0, H, -.52, () => { k.plate(A.oblong(.8, .54, .05), .012, { b: .004 }); k.at(0, .01, 0, () => k.plate(A.oblong(.74, .48, .04), .018, { b: .005 })); for (const x of [-.25, .25]) k.at(x, .026, .25, () => { box(k, .06, .022, .14, { b: 0 }); k.at(-.05, .006, .03, () => k.rod(.014, .1, { axis: 'x', n: 6, b: 0 })) }); k.at(0, .028, -.16, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .18, .05))); studsAt(k, [-.3, -.1, .1, .3].map(x => [x, .012, -.258]), [0, 1, 0], .01, 4) })
  k.at(-.5, H - .01, -.62, () => { k.lathe([[.055, 0], [.055, .07], [.03, .075], [0, .075]], { n: 12, hi: [1] }); pipe(k, [[0, .07, 0], [-.25, .09, .0], [-.64, .045, .1]], .007, 'frame', 4) }); put(k, [0, .45, -1.385], [0, 0, -1], () => { k.plate(A.oblong(.07, .2, .03), .012, { b: .003 }); k.at(0, .012, 0, () => brick(k, .03, .008, .14, { m: 'frame' })) })
}

/** T-35 of 1935-36, the tank of the works photograph: very long, five turrets in two storeys, the short 76 mm gun on top, 45 mm guns front right and rear left, machine guns front left and rear right, a rail around the top turret, skirts with hundreds of bolts. */
models['su-t-35-1935'] = { family: 'su-t-35', real: true, paint: GREEN, build(rig) {
  gear35(rig); rig.add('body', null, k => real(k, () => { hull(k); guards(k); tail(k); stowed(k) }))
  // the four small turrets: [x, z, which way they look, 45 mm or machine gun]
  for (const [x, z, back, gun] of [[-.42, 2.72, 0, 1], [.4, -.412, 1, 1], [.676, 2.43, 0, 0], [-.77, -.14, 1, 0]]) { const n = rig.node(null, [x * M, DECK * M, z * M]); n.rotation.y = back ? PI : 0; rig.add('secondary', n, k => real(k, () => { if (gun) { drum45(k); k.at(0, .36, .64, () => gun45(k)) } else t28Small(k) })) }
  const tur = rig.node(null, [0, TOP * M, 1.146 * M]), g = rig.node(tur, [.03 * M, .468 * M, .9 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => kt28(k, { up: .2, low: .29, end: .76 }))), mouth: [[0, 0, .76 * M]] }; rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  rig.add('turret', tur, k => real(k, () => main35(k))); return { tur }
} }
