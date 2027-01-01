// The Crusader family, from photographs of 1941 to 1943, museum pieces and plans: Crusader II, Crusader III and the anti-aircraft tank Mk I. All in metres inside met(): +X is the left of the tank, +Z its front, z = 0 the third road wheel, y = 0 the ground.
import { rect } from '../../shape.js'
import { cross, dot, lerp, mean, skin, sub, unit } from '../../forms.js'
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, painted, panel, put, real } from './rolling.js'
import { serial } from './uk-cromwell.js'
import { rivets, stud } from './uk-gun-bofors-40mm.js'

export const models = {}
const PI = Math.PI, UP = .02, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
/** Everything in metres, with the ground of the photographs at y = 0. */
const met = (k, fn) => real(k, () => k.at(0, UP, 0, fn))
const pipe = (k, pts, r, m = 'main', n = 5) => k.tube(pts, r, { m, n, step: pts.length < 3 ? 1 : 2 })
const lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 18, ...o })
/** Flat faces around the point c, every one a list of corners in order; only the creases between them get a line. */
const faces = (k, list, c, { m = 'main' } = {}) => k.one(() => { A.begin(k, m); for (let P of list) { let n = [0, 0, 0]; const q = mean(P); P.forEach((a, i) => { n = n.map((v, j) => v + cross(sub(a, q), sub(P[(i + 1) % P.length], q))[j]) }); if (dot(n, sub(q, c)) < 0) { P = [...P].reverse(); n = n.map(v => -v) } for (let i = 1; i + 1 < P.length; i++) k.tri(P[0], P[i], P[i + 1], unit(n)) } })
/** A point between two others, and the rivets along such a line. */
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), row = (k, a, b, n, out, t0 = .06, t1 = .94, r = .0125) => rivets(k, mix(a, b, t0), mix(a, b, t1), n, out, r)
/** A worn edge from a to b, w wide, on a face that looks along n. */
const edge = (k, a, b, n, w = .014, m = 'main') => { const s = unit(cross(n, sub(b, a))).map(v => v * w / 2), l = unit(n).map(v => v * .005), q = (p, e) => p.map((v, i) => v + l[i] + s[i] * e); A.begin(k, m); const P = [q(a, -1), q(b, -1), q(b, 1), q(a, 1)]; if (dot(cross(sub(P[2], P[0]), sub(P[3], P[1])), n) < 0) P.reverse(); k.quad(...P, unit(n), undefined, 1) }

// ---------------------------------------------------------------- the running gear
/** The Christie wheel of the Crusader: two solid tyres with a gap for the track guides, 30 holes through the face of the outer one (tyre: its colour, for the crews painted it over or the dust lay on it; the tread stays dark), a dished disc with eight bolts, a flanged hub cap with a dome. */
export function crusaderWheel(k, { tyre = 'main' } = {}) {
  lx(k, [[.33, .035], [.405, .035], [.405, .114], [.4, .12]], { m: 'rubber', n: 26 }); lx(k, [[.402, .116], [.397, .1245], [.338, .1245], [.332, .118]], { m: tyre, n: 26 }); lx(k, [[.33, -.124], [.405, -.124], [.405, -.036], [.2, -.036]], { m: 'rubber', n: 20 }); lx(k, [[0, -.118], [.335, -.118]], { m: 'frame', n: 14 })
  lx(k, [[.336, .122], [.322, .127], [.314, .12], [.298, .068], [.17, .044], [.088, .05]], { n: 22, hi: [0] }); lx(k, [[.094, .045], [.094, .116], [.088, .122], [.064, .124], [.058, .146], [.036, .164], [0, .17]], { n: 14, hi: [1] })
  k.one(() => { ring(8, a => k.at(.052, Math.cos(a) * .197, Math.sin(a) * .197, () => stud(k, .017, .02, 5), [0, 0, -PI / 2]), PI / 8); ring(8, a => k.at(.121, Math.cos(a) * .076, Math.sin(a) * .076, () => stud(k, .009, .01, 4), [0, 0, -PI / 2])) })
  k.one(() => { A.begin(k, 'ink'); ring(30, a => { const c = [Math.cos(a) * .368, Math.sin(a) * .368], P = i => [.1272, c[0] + Math.cos(i * PI / 3) * .0155, c[1] + Math.sin(i * PI / 3) * .0155]; for (let i = 1; i < 5; i++) k.tri(P(0), P(i), P(i + 1), [1, 0, 0]) }) })
}
/** The front wheel: a smooth rim with six thin webs to a hub with six bolts. */
export function crusaderIdler(k) {
  lx(k, [[.24, -.1], [.29, -.1], [.29, -.04], [.2, -.04]], { n: 20 }); lx(k, [[.24, .03], [.29, .03], [.29, .095], [.28, .104], [.244, .104], [.236, .05]], { n: 24, hi: [3] }); lx(k, [[.24, .032], [.07, .022]], { n: 16, m: 'frame' }); lx(k, [[.075, .02], [.075, .125], [.068, .134], [.03, .136], [.026, .148], [0, .15]], { n: 12, hi: [1] }); lx(k, [[0, -.09], [.25, -.09]], { m: 'frame', n: 12 })
  k.one(() => { ring(6, a => k.at(.058, 0, 0, () => k.at(0, .155, 0, () => brick(k, .066, .17, .016)), [a, 0, 0])); ring(6, a => k.at(.134, Math.cos(a) * .052, Math.sin(a) * .052, () => stud(k, .009, .01, 4), [0, 0, -PI / 2]), PI / 6) })
}
/** The drive wheel: two toothed rings with twenty teeth and twenty bolts, a deep disc with eight round holes, a raised hub with eight bolts and a dome. */
export function crusaderSprocket(k) {
  for (const x of [-.115, .095]) { lx(k, [[.225, x - .012], [.302, x - .012], [.302, x + .012], [.225, x + .012]], { n: 20 }); k.one(() => ring(20, a => k.at(x, 0, 0, () => k.at(0, .318, 0, () => k.loft([{ y: -.022, p: rect(.022, .058) }, { y: .022, p: rect(.018, .022) }], { low: false })), [a, 0, 0]))) }
  lx(k, [[.228, .1], [.222, .06], [.16, .035]], { n: 20, hi: [] }); lx(k, [[.17, .034], [.152, .034], [.152, .09], [.145, .097], [.085, .1], [.08, .135], [.05, .165], [0, .172]], { n: 16, hi: [2] }); lx(k, [[0, -.1], [.23, -.1]], { m: 'frame', n: 12 })
  k.one(() => { ring(20, a => k.at(.107, Math.cos(a) * .252, Math.sin(a) * .252, () => stud(k, .009, .009, 4), [0, 0, -PI / 2])); ring(8, a => k.at(.098, Math.cos(a) * .116, Math.sin(a) * .116, () => stud(k, .014, .016, 5), [0, 0, -PI / 2])) })
  k.one(() => { A.begin(k, 'ink'); ring(8, a => { const P = i => { const q = a + Math.cos(i * PI / 4) * .14, R = .197 + Math.sin(i * PI / 4) * .022; return [.053 - (.222 - R) * .1, Math.cos(q) * R, Math.sin(q) * R] }; for (let i = 1; i < 7; i++) k.tri(P(0), P(i), P(i + 1), [1, 0, 0]) }, .2) })
}
/** The running gear of the whole family: five Christie wheels a side that carry the upper run as well, the drive wheel behind, tracks 27 cm wide. */
export const crusaderGear = (rig, { tyre } = {}) => A.gear(rig, {
  half: 1.09 * M, w: .275 * M, pitch: .1018 * M, in: .04, link: A.castLink({ guides: 1, pockets: 2, high: .062, thick: .035 }), sag: .012, rest: [1.709, .8545, 0, -.8545, -1.709].map(z => z * M),
  road: [{ at: [1.709, .8545, 0, -.8545, -1.709].map(z => z * M), y: (.435 + UP) * M, r: .405 * M, look: k => real(k, () => crusaderWheel(k, { tyre })) }],
  sprocket: { at: [-2.5 * M, (.555 + UP) * M], r: .3 * M, look: k => real(k, () => crusaderSprocket(k)) }, idler: { at: [2.505 * M, (.735 + UP) * M], r: .28 * M, look: k => real(k, () => k.at(0, 0, 0, () => crusaderIdler(k), [0, 0, 0], [1, .966, .966])) },
})

// ---------------------------------------------------------------- the hull
const SLOPE = [0, .817, .576], glacis = z => 1.165 - (z - 2.33) * .7055, face = y => 2.751 - (.868 - y) * .2735, LOW = [0, -.264, .965]
/** The tub, the nose with its two rows of bolts, the fighting compartment. Returns the ids (for painted()) of the nose. */
export function crusaderHull(k) {
  const id = {}
  A.prism(k, [[2.33, 1.165], [2.751, .868], [2.69, .645], [2.25, .42], [1.95, .39], [-2.5, .39], [-2.74, .54], [-2.74, 1.16], [1.38, 1.19]], { w: 1.76, b: .012 }); id.nose = k.piece
  A.prism(k, [[1.41, 1.15], [1.41, 1.392], [-.84, 1.392], [-.84, 1.15]], { w: 1.76, b: .01 })
  rivets(k, [-.725, .822, face(.822)], [.725, .822, face(.822)], 11, LOW, .013); rivets(k, [-.8, .687, face(.687)], [.8, .687, face(.687)], 12, LOW, .013)
  rivets(k, [.03, 1.35, 1.41], [.82, 1.35, 1.41], 7, [0, 0, 1], .013); rivets(k, [-.04, 1.235, 1.41], [.75, 1.235, 1.41], 7, [0, 0, 1], .013)
  // the seam where the deck meets the slope, its bolts
  edge(k, [.87, 1.169, 2.31], [-.87, 1.169, 2.31], [0, 1, .02], .03); rivets(k, [-.8, 1.172, 2.25], [.8, 1.172, 2.25], 9, [0, 1, 0], .009)
  // the plates between the nose and the fenders
  k.mirror(() => { panel(k, [[.872, .80, 2.9], [.872, 1.11, 2.655], [.872, 1.15, 2.36], [.872, .87, 2.748], [.872, .79, 2.72]], { out: [-1, 0, 0], th: .012, inner: null }) })
  return id
}
/** The round hatch outline of the front machine gun turret, plated over, with four catches and a grip. */
export function platedOver(k) {
  const y = z => 1.19 - (z - 1.38) * .0263 + .004
  k.at(.3, y(1.85), 1.85, () => { k.lathe([[.306, 0], [.298, .002]], { n: 26, m: 'ink' }); for (const [x, z] of [[-.2, .2], [.2, .2], [-.17, -.2], [.17, -.2]]) k.at(x, 0, z, () => { brick(k, .07, .022, .022); k.at(.02, .012, 0, () => stud(k, .013, .014)) }, [0, x * 2, 0]); pipe(k, [[-.055, 0, .16], [-.055, .034, .16], [.055, .034, .16], [.055, 0, .16]], .007) })
}
/** The driver's box on the right, with the hinged door, its visor and the second look-out. open: the door stands forward and shows the dark inside. lid: the colour of the lids. */
export function driverBox(k, { open = false, lid = 'main' } = {}) {
  const A0 = -.115, B0 = -.86, fz = x => lerp(1.89, 1.81, (A0 - x) / (A0 - B0)), n = unit([-.107, 0, 1]).map((v, i) => [-v, v, v][i]) // it looks a little to the left
  const side = (x, z) => [[x, 1.16, z], [x, 1.453, z], [x, 1.453, 1.52], [x, 1.39, 1.37], [x, 1.16, 1.37]]
  skin(k, [side(A0, 1.89), side(B0, 1.81)], { hi: [1] })
  rivets(k, [A0 + .001, 1.2, 1.84], [A0 + .001, 1.42, 1.84], 3, [1, 0, 0], .011); rivets(k, [A0 + .001, 1.2, 1.5], [A0 + .001, 1.37, 1.5], 3, [1, 0, 0], .011); rivets(k, [B0 - .001, 1.2, 1.76], [B0 - .001, 1.42, 1.76], 3, [-1, 0, 0], .011)
  const P = (x, y, fn) => put(k, [x, y, fz(x)], n, fn)
  P(-.155, 1.31, () => k.one(() => { for (const z of [-.095, 0, .095]) k.at(0, .018, z, () => k.lathe([[0, -.036], [.02, -.036], [.02, .036], [0, .036]], { axis: 'z', n: 7 })) })); P(-.57, 1.31, () => { k.at(0, .006, 0, () => brick(k, .012, .012, .26, { m: 'ink' })) })
  const visor = () => { k.plate(rect(.34, .25, .01), .028, { b: .008, m: 'main' }); k.at(.01, .028, .02, () => { k.loft([{ y: 0, p: rect(.24, .13, .02) }, { y: .035, p: rect(.21, .1, .02), hi: true }], { m: lid }); k.at(.01, .0375, .012, () => brick(k, .105, .006, .03, { m: 'ink' })); k.at(0, .03, -.07, () => brick(k, .15, .05, .055, { m: lid })) }) }
  if (open) { P(-.36, 1.31, () => { k.at(0, .002, 0, () => brick(k, .33, .008, .24, { m: 'ink' })) }); put(k, [-.165, 1.31, fz(-.165) + .19], [-1, 0, .25], () => visor()) } else P(-.36, 1.31, visor)
  P(-.71, 1.315, () => { k.plate(rect(.2, .2, .015), .022, { b: .008 }); k.at(0, .022, 0, () => k.loft([{ y: 0, p: rect(.15, .13, .02) }, { y: .05, p: rect(.13, .08, .02).map(([x, z]) => [x, z + .015]), hi: true }], { m: lid })); k.at(0, .05, -.055, () => brick(k, .12, .012, .022, { m: 'ink' })) })
  P(-.84, 1.31, () => rivets(k, [0, 0, -.11], [0, 0, .11], 4, [0, 1, 0], .009)); k.at(-.4, 1.17, 1.93, () => brick(k, .05, .022, .05))
}
/** One lamp with its two hoops, the towing eyes, the plugs, the small side lamps, the brackets in the corners. shackles: D-shackles hang in the eyes. lamps: on which sides. eyes: false leaves two plugged holes in their place, as on tanks of 1942. */
export function crusaderNose(k, { shackles = false, lamps = [1, -1], eyes = true } = {}) {
  for (const s of [1, -1]) k.at(0, 0, 0, () => {
    const X = (x, z, fn) => put(k, [x, glacis(z), z], SLOPE, fn)
    // hoops: from the front edge over the lamp to the slope behind it
    pipe(k, [[.39, .85, 2.72], [.385, 1.02, 2.66], [.382, 1.13, 2.6], [.38, 1.155, 2.55], [.377, 1.12, 2.48], [.372, 1.06, 2.475]], .0125); pipe(k, [[.575, .85, 2.72], [.568, 1.02, 2.66], [.565, 1.13, 2.6], [.575, 1.155, 2.55], [.6, 1.11, 2.51], [.622, 1.0, 2.55]], .0125)
    k.one(() => { for (const x of [.39, .575]) put(k, [x, .842, face(.842)], LOW, () => { brick(k, .035, .016, .05); k.at(0, .008, -.01, () => stud(k, .01, .01)) }) })
    if (lamps.includes(s)) { X(.485, 2.56, () => brick(k, .07, .05, .06)); k.at(.485, 1.05, 2.567, () => { k.lathe([[0, -.095], [.045, -.09], [.078, -.045], [.084, .0], [.084, .035], [.076, .042]], { axis: 'z', n: 16, hi: [4] }); k.lathe([[.077, .036], [0, .042]], { axis: 'z', n: 14, m: 'glass' }); k.at(0, .035, .04, () => brick(k, .15, .07, .012)); k.at(0, -.02, .043, () => { for (const x of [-.03, 0, .03]) k.at(x, 0, 0, () => brick(k, .008, .05, .006, { m: 'ink' })) }) }) }
    // the plug with its square hole
    X(.8, 2.54, () => { k.lathe([[.062, 0], [.055, .012], [.03, .014]], { n: 12, hi: [0] }); k.at(0, .0135, 0, () => brick(k, .05, .004, .05, { m: 'ink' })) })
    // the towing eye: two bolted angles and the eye between them
    if (!eyes) put(k, [.69, .76, face(.76)], LOW, () => { k.lathe([[.052, 0], [.048, .012], [.03, .016], [.028, .004], [0, .004]], { n: 12, hi: [0] }); k.at(0, .0055, 0, () => k.lathe([[.026, 0], [0, .001]], { n: 8, m: 'ink' })) })
    else put(k, [.705, .757, face(.757)], LOW, () => { k.at(0, .012, 0, () => box(k, .17, .024, .16, { b: .006 })); k.at(-.004, .05, 0, () => box(k, .028, .08, .13, { b: .008 })); k.one(() => { for (const x of [-.06, .06]) for (const z of [-.05, 0, .05]) k.at(x, .024, z, () => stud(k, .011, .012)) }); if (shackles) k.at(-.004, .075, -.02, () => { k.lathe([[0, -.05], [.018, -.05], [.018, .05], [0, .05]], { axis: 'x', n: 8, m: 'metal' }); k.tube([[-.04, 0, .01], [-.046, .01, -.05], [-.03, .02, -.1], [0, .022, -.115], [.03, .02, -.1], [.046, .01, -.05], [.04, 0, .01]], .014, { n: 6, step: 2 }) }) })
    // the corner casting with its bolts, the side lamp on its bracket
    put(k, [.84, .8, face(.8)], LOW, () => { k.at(0, .01, 0, () => box(k, .09, .02, .22, { b: .006 })); rivets(k, [0, .02, -.085], [0, .02, .085], 4, [0, 1, 0], .01) })
    k.at(.83, 1.1, 2.47, () => { brick(k, .07, .02, .07); k.at(.01, .035, .0, () => { k.lathe([[0, -.04], [.026, -.036], [.03, .02], [.026, .034]], { axis: 'z', n: 10, hi: [2] }); k.lathe([[.027, .028], [0, .032]], { axis: 'z', n: 8, m: 'glass' }) }) })
  }, [0, 0, 0], [s, 1, 1])
}

const TOP = [[2.91, .8], [2.66, 1.115], [1.36, 1.25], [-1.51, 1.25], [-1.97, 1.06], [-2.9, 1.04], [-3.03, .8]], X0 = .87, X1 = 1.32
/** The guards over the tracks, returns their ids (left first) for painted(): the steep plate in front, pressed ribs on the level part, the step down behind, the plate at the side with its bolts. */
export function crusaderGuards(k, { lip = true } = {}) {
  const id = []
  k.mirror(() => {
    bent(k, TOP, X0, X1, .014, { inner: 'frame', hi: [] }); id.push(k.piece); edge(k, [X0, 1.116, 2.656], [X1, 1.116, 2.656], [0, .8, .6], .016); edge(k, [X0, .803, 2.911], [X1, .803, 2.911], [0, .62, .78], .014)
    panel(k, [[X1, .8, 2.91], [X1, 1.115, 2.66], [X1, 1.25, 1.36], [X1, 1.25, -1.51], [X1, 1.06, -1.97], [X1, 1.04, -2.9], [X1, .8, -3.03], [X1, .69, -2.9], [X1, .97, -1.97], [X1, 1.18, -1.48], [X1, 1.18, 1.33]], { out: [1, 0, 0], th: .012, inner: 'frame' })
    // the joint across the fender, three long ribs, the bolts along the edge
    const g = z => lerp(1.115, 1.25, (2.66 - z) / 1.3); k.at(1.095, g(2.38) + .006, 2.38, () => brick(k, .45, .02, .05), [.1, 0, 0]); rivets(k, [.9, g(2.38) + .018, 2.38], [1.29, g(2.38) + .018, 2.38], 4, [0, 1, .1], .009)
    k.one(() => { for (const x of [.98, 1.09, 1.2]) beam(k, [x, g(2.3) + .004, 2.3], [x, g(1.42) + .004, 1.42], .035, .016, { b: 0 }) })
    rivets(k, [X1 + .001, 1.215, 1.25], [X1 + .001, 1.215, -1.45], 15, [1, 0, 0], .01); rivets(k, [X1 + .001, 1.06, 2.64], [X1 + .001, 1.18, 1.5], 7, [1, 0, 0], .01); rivets(k, [X1 + .001, 1.0, -2.0], [X1 + .001, .985, -2.88], 5, [1, 0, 0], .01)
    if (lip) { beam(k, [X1 + .006, 1.03, 2.45], [X1 + .006, 1.165, 1.5], .012, .022, { b: 0 }) }
    // the inner wall behind the track, seen below the guard
    for (const z of [-2.15, -2.75]) k.at(1.09, .98, z, () => brick(k, .42, .03, .03, { m: 'frame' }))
  }); return id
}
/** The boxes beside the turret: a short one in front and a long one behind, ridged lids that slope outwards, three catches on each. */
export function crusaderBins(k, { soft = 1 } = {}) {
  const F = [[.88, 1.25, 1.33], [.88, 1.40, 1.235], [1.045, 1.45, 1.217], [1.297, 1.391, 1.255], [1.309, 1.25, 1.333]], at = z => F.map(([x, y]) => [x, y, z])
  k.mirror(() => {
    skin(k, [F, at(.19)], { hi: [2] }); skin(k, [at(.15), at(-1.5)], { hi: [2] })
    const lid = t => [lerp(1.045, 1.297, t), lerp(1.45, 1.391, t)], N = [.228, .974, 0]
    k.one(() => { for (const [a, b] of [[1.15, .26], [.08, -1.43]]) { for (const t of [.3, .62]) { const [x, y] = lid(t); beam(k, [x, y + .002, a], [x, y + .002, b], .026, .014, { b: 0, up: N }) } beam(k, [1.308, 1.325, a - .03], [1.308, 1.325, b + .03], .014, .026, { b: 0 }); beam(k, [1.05, 1.452, a + .04], [1.05, 1.452, b - .05], .03, .012, { b: 0 }) } })
    // catches, and the bolts of the hinge strip
    k.one(() => { for (const z of [1.02, .68, .32, -.1, -.68, -1.3]) { k.at(1.302, 1.375, z, () => brick(k, .018, .07, .05)); k.at(1.262, 1.412, z, () => brick(k, .06, .024, .035, { m: 'frame' }), [0, 0, -.23]); } })
    rivets(k, [1.1, 1.445, 1.1], [1.1, 1.445, -1.4], 13, N, .008)
    // the small cap at the end of the bin
    k.at(1.2, 1.31, -1.5, () => k.lathe([[.055, -.005], [.05, -.03], [.03, -.055], [0, -.062]].reverse(), { axis: 'z', n: 12 }))
  })
}
/** The sand shields: four creased sheets a side with two columns of bolts at every joint. They cover the upper half of the wheels. dark(s, z): where a dark patch lies at z on the left (s = 1) or right side, as [[from, to]...] in heights. */
export function sandShields(k, { dark } = {}) {
  const S = [[1.325, 1.2], [1.34, 1.11], [1.366, 1.015], [1.366, .935], [1.354, .9], [1.366, .75], [1.358, .72], [1.36, .62]], id = []
  const top = z => (z > 2.66 ? lerp(1.115, .8, (z - 2.66) / .25) : z > 1.36 ? lerp(1.2, 1.1, (z - 1.36) / 1.3) : z > -1.51 ? 1.2 : z > -1.97 ? lerp(1.2, .99, (-1.51 - z) / .46) : z > -2.86 ? .985 : lerp(.985, .78, (-2.86 - z) / .17)), low = z => (z > 2.2 ? .62 + ((z - 2.2) / .71) ** 1.6 * .17 : .62)
  const x = y => { for (let i = 0; i + 1 < S.length; i++) if (y >= S[i + 1][1]) return lerp(S[i + 1][0], S[i][0], Math.min(1, (y - S[i + 1][1]) / (S[i][1] - S[i + 1][1]))); return S[S.length - 1][0] }
  // one slice of a dark patch, cut at every crease of the sheet
  const clip = (P, h, d) => P.flatMap((a, i) => { const b = P[(i + 1) % P.length], p = (a[1] - h) * d, q = (b[1] - h) * d, e = p / (p - q); return [...(p >= 0 ? [a] : []), ...(p >= 0 !== q >= 0 ? [[lerp(a[0], b[0], e), h]] : [])] })
  const paint = (s, za, zb) => dark(s, za).forEach(([a0, a1], i) => { const [b0, b1] = dark(s, zb)[i], ends = [[za, top(za)], [zb, top(zb)], [zb, low(zb)], [za, low(za)]], m = (ends[1][1] - ends[0][1]) / (zb - za), cap = (z, y) => Math.min(y, top(za) + m * (z - za)), P = [[za, Math.max(a0, low(za))], [za, cap(za, a1)], [zb, cap(zb, b1)], [zb, Math.max(b0, low(zb))]]; for (let j = 0; j + 1 < S.length; j++) { const Q = clip(clip(P, S[j][1] + (j ? 0 : .1), -1), S[j + 1][1] - (j + 2 === S.length ? .1 : 0), 1), n = unit([1, (S[j + 1][0] - S[j][0]) / (S[j][1] - S[j + 1][1]), 0]); for (let q = 1; q + 1 < Q.length; q++) { const t = [Q[0], Q[q], Q[q + 1]].map(([z, y]) => [x(y) + .004, y, z]), c = dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), n); if (Math.abs(c) > 1e-6) k.tri(...(c < 0 ? t.reverse() : t), n) } } })
  k.mirror(s => k.one(() => {
    for (const Z of [[2.905, 2.78, 2.66, 2.4, 2.05], [2.05, 1.36, .72], [.72, -.95], [-.95, -1.51, -1.97, -2.86, -2.99]]) {
      { A.begin(k, 'main'); for (let i = 0; i + 1 < Z.length; i++) { const [a, b] = [Z[i], Z[i + 1]], ys = z => [top(z), ...S.slice(1, -1).map(q => Math.max(low(z), Math.min(top(z), q[1]))), low(z)], P = ys(a), Q = ys(b); for (let j = 0; j + 1 < P.length; j++) { const c = [[x(P[j]), P[j], a], [x(Q[j]), Q[j], b], [x(Q[j + 1]), Q[j + 1], b], [x(P[j + 1]), P[j + 1], a]]; if (P[j] - P[j + 1] < .001 && Q[j] - Q[j + 1] < .001) continue; const n = unit(cross(sub(c[2], c[0]), sub(c[3], c[1]))), s = n[0] < 0 ? -1 : 1, N = n.map(v => v * s); if (s > 0) k.quad(...c, N); else k.quad(...c.reverse(), N) } } } id.push(k.piece)
      if (dark) { A.begin(k, 'panel'); const n = Math.round((Z[0] - Z[Z.length - 1]) / .07); for (let i = 0; i < n; i++) paint(s ?? 1, lerp(Z[0], Z[Z.length - 1], i / n), lerp(Z[0], Z[Z.length - 1], (i + 1) / n)) }
      if (Z[0] < 2.1) { A.begin(k, 'frame'); const z = Z[0]; for (let j = 0; j + 1 < S.length; j++) { const [a, b] = [Math.min(S[j][1], top(z)), S[j + 1][1]]; if (a > b) k.quad([x(a) + .006, a, z - .004], [x(b) + .006, b, z - .004], [x(b) + .006, b, z + .004], [x(a) + .006, a, z + .004], [1, 0, 0]) } }
    }
  }))
  k.mirror(() => {
    // the inner face, in shade
    panel(k, [[1.322, .8, 2.9], [1.322, 1.1, 2.66], [1.322, 1.2, 1.36], [1.322, 1.2, -1.51], [1.322, .985, -1.97], [1.322, .985, -2.86], [1.322, .64, -2.95], [1.322, .625, 2.2], [1.322, .69, 2.6]], { out: [-1, 0, 0], th: .002, m: 'frame', inner: null })
    for (const [z, a, b, n] of [[2.05, 1.1, .68, 5], [.72, 1.15, .66, 6], [-.95, 1.15, .66, 6], [-2.74, .94, .66, 4]]) for (const q of z < -2 ? [0] : [.035, -.035]) k.one(() => { for (let i = 0; i < n; i++) { const y = lerp(a, b, i / (n - 1)); put(k, [x(y), y, z + q], [1, 0, 0], () => stud(k, .0105, .01)) } })
  })
  return id
}
/** The engine deck, the grilles at the back and the plate below them with the hook, the towing eyes, the round housings of the final drive. hooks: the two brackets at the grille. */
export function crusaderStern(k, { hooks = true } = {}) {
  const sec = (z, h = 0) => [[.88, 1.16, z], [.62, 1.235, z], [.34, 1.378 - h, z], [-.34, 1.378 - h, z], [-.62, 1.235, z], [-.88, 1.16, z]], id = {}
  skin(k, [sec(-.84), sec(-2.62), [[.88, 1.1, -2.78], [.62, 1.205, -2.79], [.34, 1.235, -2.8], [-.34, 1.235, -2.8], [-.62, 1.205, -2.79], [-.88, 1.1, -2.78]]]); id.deck = k.piece
  // plates of the deck: two pairs of doors, hinges between them, bolts, grips
  for (const z of [-1.12, -1.66, -2.18]) k.at(0, 1.38, z, () => brick(k, .68, .004, .012, { m: 'ink' })); k.at(0, 1.38, -1.66, () => brick(k, .01, .004, 1.06, { m: 'ink' }))
  k.one(() => { for (const x of [-.24, .24]) for (const z of [-1.12, -1.66, -2.18]) k.at(x, 1.384, z, () => brick(k, .05, .014, .1)) }); for (const x of [-.17, .17]) for (const z of [-1.4, -1.92]) k.at(x, 1.382, z, () => pipe(k, [[-.05, 0, 0], [-.05, .03, 0], [.05, .03, 0], [.05, 0, 0]], .007))
  rivets(k, [-.3, 1.382, -2.4], [.3, 1.382, -2.4], 5, [0, 1, 0], .011); k.mirror(() => { put(k, [.48, 1.3065, -2.3], [.454, .891, 0], () => { k.plate(rect(.16, .3, .02), .012, { b: .005 }); rivets(k, [-.05, .012, .11], [-.05, .012, -.11], 3, [0, 1, 0], .009) }) })
  k.at(.2, 1.38, -.97, () => { k.lathe([[.05, 0], [.05, .02], [.03, .024], [.03, .07], [.02, .076], [.02, .09], [0, .092]], { n: 10, m: 'frame' }) })
  // the two raised covers over the inlets beside the engine
  k.mirror(() => { skin(k, [-.86, -1.72].map(z => [[.86, 1.2, z], [.86, 1.36, z], [.8, 1.43, z], [.47, 1.45, z], [.4, 1.4, z], [.4, 1.3, z]]), { hi: [2] }); k.one(() => { for (const z of [-.95, -1.28, -1.63]) put(k, [.83, 1.395, z], [.76, .65, 0], () => stud(k, .012, .014)); for (const z of [-.95, -1.63]) k.at(.53, 1.447, z, () => stud(k, .012, .014)) }); k.at(.64, 1.44, -1.3, () => pipe(k, [[0, 0, -.06], [0, .035, -.06], [0, .035, .06], [0, 0, .06]], .008)) })
  // the grilles: five slats over a dark gap, a bolted plate at each side
  k.at(0, 1.05, -2.745, () => brick(k, 1.24, .36, .01, { m: 'ink' })); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 1.178 - i * .073, -2.79, () => brick(k, 1.23, .011, .075), [-.5, 0, 0]) })
  k.mirror(() => { k.at(.645, 0, 0, () => A.prism(k, [[-2.62, 1.24], [-2.8, 1.235], [-2.86, .9], [-2.8, .86], [-2.62, .86]], { w: .05, b: .004 })); rivets(k, [.645, 1.2, -2.812], [.645, .93, -2.858], 4, [0, .15, -1], .01) })
  k.at(0, .875, -2.8, () => box(k, 1.3, .03, .1, { b: .006 }))
  // the plate below, its row of bolts, the sloping plate under it
  A.prism(k, [[-2.7, .87], [-2.78, .87], [-2.78, .575], [-2.62, .42], [-2.5, .42], [-2.5, .87]], { w: 1.24, b: .008 }); id.back = k.piece; rivets(k, [-.56, .6, -2.781], [.56, .6, -2.781], 10, [0, 0, -1], .013)
  if (hooks) { for (const x of [-.27, .27]) { beam(k, [x, 1.25, -2.74], [x, 1.0, -2.9], .045, .012, { up: [0, .3, -1] }); beam(k, [x, 1.0, -2.89], [x, 1.05, -2.96], .045, .014) } pipe(k, [[-.24, 1.245, -2.8], [-.1, 1.2, -2.86], [.1, 1.2, -2.86], [.24, 1.245, -2.8]], .009, 'frame') }
  // the hook
  k.at(0, .75, -2.78, () => { k.at(0, 0, -.02, () => box(k, .2, .2, .04, { b: .008 })); rivets(k, [-.08, .07, -.041], [.08, .07, -.041], 2, [0, 0, -1], .012); rivets(k, [-.08, -.07, -.041], [.08, -.07, -.041], 2, [0, 0, -1], .012); k.at(0, 0, -.08, () => box(k, .075, .09, .1, { b: .01 })); k.tube([[0, -.01, -.12], [0, -.04, -.17], [0, 0, -.205], [0, .045, -.185], [0, .05, -.15]], .018, { n: 6, step: 2 }) })
  k.mirror(() => {
    // the eye with its four bolts, the small stub beside it
    k.at(.5, .72, -2.78, () => { k.at(0, 0, -.014, () => box(k, .12, .2, .028, { b: .008 })); k.at(0, 0, -.05, () => box(k, .03, .12, .07, { b: .01 })); k.at(0, .01, -.07, () => k.lathe([[.018, -.022], [.036, -.022], [.036, .022], [.018, .022], [.018, -.022]], { axis: 'x', n: 10 })); k.one(() => { for (const x of [-.042, .042]) for (const y of [-.07, .07]) put(k, [x, y, -.028], [0, 0, -1], () => stud(k, .012, .013)) }) }); k.at(.42, .835, -2.8, () => k.lathe([[0, -.05], [.024, -.05], [.03, -.035], [.03, 0]], { axis: 'z', n: 9 }))
    // the housing of the final drive: a bolted round box beside the track
    k.at(.74, .555, -2.5, () => { k.lathe([[0, -.13], [.33, -.13], [.345, -.115], [.345, .115], [.33, .13], [0, .13]], { axis: 'x', n: 22, hi: [1, 3] }); k.one(() => { for (let i = 0; i < 6; i++) { const a = PI + lerp(-.75, 1.15, i / 5); for (const x of [-.08, .08]) put(k, [x, -Math.sin(a) * .345, Math.cos(a) * .345], [0, -Math.sin(a), Math.cos(a)], () => stud(k, .012, .012)) } }) })
    k.at(.75, 1.0, -2.73, () => box(k, .2, .3, .1, { b: .01 })); rivets(k, [.7, 1.11, -2.78], [.8, 1.11, -2.78], 2, [0, 0, -1], .012); rivets(k, [.7, .9, -2.78], [.8, .9, -2.78], 2, [0, 0, -1], .012)
    put(k, [.76, 1.2, -2.42], [.277, .961, 0], () => { k.at(0, .012, -.06, () => box(k, .15, .03, .09, { b: .006 })); k.tube([[-.045, .025, -.06], [-.055, .025, .05], [-.03, .025, .11], [.03, .025, .11], [.055, .025, .05], [.045, .025, -.06]], .014, { n: 6, step: 2 }) })
  })
  return id
}
/** The two air cleaners on the rear guards: three flat drums side by side in an open box, the thick pipe from the engine with its dust pot. */
export function airCleaners(k) {
  k.mirror(() => {
    const z0 = -2.07, z1 = -2.83, y = 1.235, r = .1
    k.one(() => { for (const x of [.965, 1.1, 1.235]) { const S = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI; S.push([z0 - r + Math.sin(a) * r, y + Math.cos(a) * r]) } for (let i = 0; i <= 6; i++) { const a = PI + i / 6 * PI; S.push([z1 + r + Math.sin(a) * r, y + Math.cos(a) * r]) } k.at(x, 0, 0, () => A.prism(k, S, { w: .098, b: .007 })) } })
    k.at(1.297, 1.245, -2.45, () => box(k, .02, .25, .5, { b: .006 })); k.at(1.09, 1.345, -2.45, () => box(k, .4, .02, .5, { b: .006 })); k.at(.9, 1.245, -2.45, () => brick(k, .02, .25, .5)); k.at(1.1, 1.112, -2.45, () => box(k, .44, .03, .78, { b: .006 }))
    k.one(() => { for (const z of [-2.13, -2.77]) { k.at(1.322, 1.115, z, () => brick(k, .014, .05, .09)); for (const q of [.035, -.035]) k.at(1.287, 1.235 + q, z + (z > -2.4 ? -.03 : .03), () => brick(k, .006, .03, .03, { m: 'ink' })) } }); edge(k, [1.307, 1.368, -2.21], [1.307, 1.368, -2.69], [1, .2, 0], .012)
    // the pipe to the engine, the pot that catches the dust
    k.at(1.17, 1.245, 0, () => k.lathe([[.0, -1.48], [.05, -1.49], [.055, -1.56], [.075, -1.84], [.075, -1.93], [.05, -1.95], [.05, -2.02]].reverse(), { axis: 'z', n: 14 })); pipe(k, [[1.0, 1.22, -2.0], [.98, 1.24, -1.9], [.86, 1.29, -1.82], [.72, 1.32, -1.8]], .052, 'main', 9); k.at(1.17, 1.12, -1.9, () => k.lathe([[.02, .1], [.032, .09], [.032, 0]].reverse(), { n: 9 }))
    k.at(1.16, 1.245, -1.92, () => k.lathe([[.072, -.012], [.084, -.012], [.084, .012], [.072, .012]], { axis: 'z', n: 14, hi: [1] }))
  })
}
/** The drum with extra petrol across the back, in two straps on brackets. It could be thrown off from inside. */
export function fuelDrum(k) {
  k.at(0, 1.41, -3.01, () => { k.lathe([[0, -.57], [.19, -.57], [.2, -.56], [.2, .56], [.19, .57], [0, .57]], { axis: 'x', n: 22, hi: [1, 3] }); for (const s of [1, -1]) { k.at(s * .571, 0, 0, () => { pipe(k, [[0, .03, .1], [s * .03, .03, .09], [s * .03, .03, -.09], [0, .03, -.1]], .008) }); k.at(s * .26, 0, 0, () => k.lathe([[.201, -.02], [.209, -.02], [.209, .02], [.201, .02]], { axis: 'x', n: 22, hi: [1] })); beam(k, [s * .26, -.12, .26], [s * .26, -.215, -.04], .04, .025); beam(k, [s * .26, -.36, .2], [s * .26, -.2, -.06], .03, .025) } k.at(0, .2, 0, () => pipe(k, [[-.05, 0, 0], [-.05, .07, 0], [.05, .07, 0]], .009)); k.at(.3, .2, .03, () => k.lathe([[.03, 0], [.03, .02], [0, .022]], { n: 9 })) })
}
/** The rack for spare links on the right guard: two angles with links standing in them. links: how many stand there. */
export function trackRack(k, { links = 3 } = {}) {
  const g = z => lerp(1.115, 1.25, (2.66 - z) / 1.3)
  for (const x of [-.91, -1.28]) beam(k, [x, g(2.3) + .03, 2.3], [x, g(1.62) + .03, 1.62], .012, .06, { b: 0 }); for (const z of [2.3, 1.62]) k.at(-1.095, g(z) + .03, z, () => brick(k, .37, .06, .014)); k.at(-1.095, g(2.27) + .06, 2.32, () => brick(k, .34, .05, .03))
  for (let i = 0; i < links; i++) { const z = 2.2 - i * .104; k.at(-1.095, g(z) + .03, z, () => { brick(k, .275, .03, .09, { m: 'metal' }); k.at(0, .05, 0, () => k.loft([{ y: -.04, p: rect(.07, .06) }, { y: .05, p: rect(.035, .02) }], { m: 'metal', low: false })) }, [.1, 0, 0]) }
}

// ---------------------------------------------------------------- the pointed turret
/** Its ring: the place of the turret's joint in units, and how to draw in the same metres as the hull. */
export const RING = [0, (1.4 + UP) * M, .2 * M]
const top = (k, fn) => real(k, () => k.at(0, -1.4, -.2, fn))
const T = { TL: [.44, 1.95, 1.14], TW: [.79, 1.625, 1.2], TB: [.55, 1.415, 1.235], MT: [.565, 2.055, .5], MW: [1.045, 1.625, .535], MB: [.81, 1.415, .53], RT: [.42, 2.05, -.64], RW: [.85, 1.625, -.9], RB: [.69, 1.475, -.79], DB: [.72, 1.415, -.3], AF: [.175, 2.15, .3], H: [.14, 2.15, .02], E: [0, 0, 0] }, O = p => [-p[0], p[1], p[2]]
// the plates are flat: the fourth corner of each lies in the plane of the other three
for (const [a, b, c, p] of [['MT', 'MW', 'TW', 'TL'], ['MT', 'RT', 'MW', 'RW'], ['TW', 'MW', 'TB', 'MB'], ['MW', 'RW', 'MB', 'RB'], ['MW', 'RW', 'MB', 'DB']]) { const n = cross(sub(T[b], T[a]), sub(T[c], T[a])); T[p][0] = T[a][0] - (n[1] * (T[p][1] - T[a][1]) + n[2] * (T[p][2] - T[a][2])) / n[0] }
T.E = mix(T.MT, T.RT, .421)
/** The walls and the roof of flat plates; front: false leaves the front open (for a front of its own). Returns the ids of the side plates (upper: on the left and the right). */
export function pointedTurret(k, { front = true } = {}) {
  const t = T, c = [0, 1.7, .1], id = {}
  k.at(0, 0, .2, () => k.lathe([[.72, 1.385], [.72, 1.42]], { n: 28, m: 'frame' }))
  if (front) { faces(k, [[t.TL, O(t.TL), O(t.TW), O(t.TB), t.TB, t.TW]], c); id.front = k.piece }
  faces(k, [[t.TL, t.MT, t.MW, t.TW], [t.MT, t.RT, t.RW, t.MW], [t.TW, t.MW, t.MB, t.TB], [t.MW, t.RW, t.RB, t.DB, t.MB]], c); id.left = k.piece; faces(k, [[t.TL, t.MT, t.MW, t.TW], [t.MT, t.RT, t.RW, t.MW], [t.TW, t.MW, t.MB, t.TB], [t.MW, t.RW, t.RB, t.DB, t.MB]].map(P => P.map(O)), c); id.right = k.piece
  faces(k, [[t.RT, O(t.RT), O(t.RW), O(t.RB), t.RB, t.RW]], c); id.rear = k.piece; faces(k, [[t.TB, O(t.TB), O(t.MB), t.MB], [t.MB, O(t.MB), O(t.DB), t.DB], [t.DB, O(t.DB), O(t.RB), t.RB]], [0, 2, 0], { m: 'frame' })
  faces(k, [[t.TL, O(t.TL), O(t.AF), t.AF], [t.TL, t.MT, t.AF], [t.MT, t.E, t.H, t.AF], [t.AF, O(t.AF), O(t.H), t.H], [O(t.TL), O(t.MT), O(t.AF)], [O(t.MT), O(t.E), O(t.H), O(t.AF)]], [0, 1.5, 0]); id.roof = k.piece
  faces(k, [[t.H, O(t.H), O(t.RT), t.RT], [t.H, t.E, t.RT], [O(t.H), O(t.E), O(t.RT)]], [0, 1.5, 0]); id.hatch = k.piece
  // worn edges
  const nu = unit([.77, .6, .1]), nl = unit([.7, -.7, .1]); k.one(() => { edge(k, [.43, 1.952, 1.143], [-.43, 1.952, 1.143], [0, .5, .86], .018); for (const s of [1, -1]) { const S = p => [p[0] * s, p[1], p[2]], n = [nu[0] * s, .1, .1]; edge(k, S(t.TW), S(t.MW), [s, 0, .3], .016); edge(k, S(t.MW), S(t.RW), [s, 0, -.15], .016); edge(k, S(t.TL), S(t.MT), [s * .6, .8, .1], .012); edge(k, S(t.MT), S(t.RT), [s * .6, .8, 0], .012); edge(k, S(t.TL), S(t.TW), [s * .5, .4, .7], .014); edge(k, S(t.TW), S(t.TB), [s * .5, -.3, .7], .012) } })
  // the bolts: two rows along the sharp edge, one under the roof, a pair at every seam, a few between
  k.mirror(() => {
    const quad = (P, rows) => { const n = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))).map(v => v * 1), s = dot(n, sub(mean(P), c)) < 0 ? -1 : 1, N = n.map(v => v * s), q = (u, v) => mix(mix(P[0], P[1], u), mix(P[3], P[2], u), v); for (const [a, b, u, v, m] of rows) rivets(k, q(a, b), q(u, v), m, N, .0125) }
    quad([t.TL, t.MT, t.MW, t.TW], [[.07, .93, .93, .93, 5], [.14, .08, .9, .08, 4], [.06, .28, .06, .75, 3], [.94, .26, .94, .76, 4], [.5, .38, .5, .62, 2]])
    quad([t.MT, t.RT, t.RW, t.MW], [[.05, .93, .95, .93, 10], [.05, .08, .93, .08, 8], [.04, .26, .04, .76, 4], [.95, .25, .95, .75, 4], [.2, .58, .72, .6, 3]])
    quad([t.TW, t.MW, t.MB, t.TB], [[.08, .14, .92, .14, 5], [.06, .8, .06, .45, 2], [.94, .82, .94, .45, 2]]); quad([t.MW, t.RW, t.RB, t.MB], [[.05, .14, .95, .14, 10], [.05, .82, .05, .45, 2], [.95, .8, .95, .5, 2]])
    // the eyes to lift it by: an angle on the slope with two bolts
    for (const [u, P, Q] of [[.16, t.TL, t.MT], [.86, t.MT, t.RT]]) { const at = mix(P, Q, u); put(k, [at[0] + .02, at[1] - .02, at[2]], [.77, .6, 0], () => { k.at(0, .006, -.05, () => box(k, .1, .016, .1, { b: .004 })); k.at(0, .03, .0, () => box(k, .1, .06, .016, { b: .005 })); k.one(() => { for (const x of [.03, -.03]) k.at(x, .014, -.07, () => stud(k, .012, .012)) }); k.at(0, .045, .009, () => k.lathe([[.018, 0], [0, .001]], { axis: 'z', n: 8, m: 'ink' })) }) }
    // the pistol port: a plate that lies in the wall
    put(k, [.795, 1.853, -.14], unit(cross(sub(t.RW, t.MT), sub(t.MW, t.RT)).map(v => -v * -1)).map((v, i, a) => (a[0] < 0 ? -v : v)), () => { k.plate(rect(.19, .075, .005), .012, { b: .005 }) })
  })
  rivets(k, mix(O(t.RT), O(t.RW), .1), mix(O(t.RT), O(t.RW), .9), 4, [0, .55, -.83], .0125); rivets(k, mix(t.RT, t.RW, .1), mix(t.RT, t.RW, .9), 4, [0, .55, -.83], .0125); rivets(k, [-.72, 1.655, -.882], [.72, 1.655, -.882], 9, [0, .55, -.83], .0125)
  return id
}
const plane = (a, b, c) => { const n = unit(cross(sub(b, a), sub(c, a))), N = n[1] < 0 ? n.map(v => -v) : n; return { n: N, y: (x, z) => a[1] - (N[0] * (x - a[0]) + N[2] * (z - a[2])) / N[1] } }
const ROOFS = [[T.TL, O(T.TL), T.AF], [T.H, O(T.H), T.RT], ...[p => p, O].flatMap(q => [[T.TL, T.MT, T.AF], [T.MT, T.E, T.AF], [T.H, T.E, T.RT]].map(P => P.map(q))), [T.AF, O(T.AF), T.H]].map(P => plane(...P))
/** Puts fn on the leaning roof of the pointed turret at x, z: Y points out of it. flat: Y stays straight up. */
const onRoof = (k, x, z, fn, flat = false) => { const p = ROOFS.reduce((a, b) => (b.y(x, z) < a.y(x, z) ? b : a)); put(k, [x, p.y(x, z), z], flat ? [0, 1, 0] : p.n, fn) }
/** The slanted upper walls of the turret: 'front' and 'rear' part. side: 1 left, -1 right. u: from front to back, v: from the sharp edge up. fn is drawn in units, with +Z up the wall. */
const onSide = (k, part, side, u, v, fn) => { const P = (part === 'front' ? [T.TL, T.MT, T.MW, T.TW] : [T.MT, T.RT, T.RW, T.MW]).map(p => [p[0] * side, p[1], p[2]]), n = unit(cross(sub(P[2], P[0]), sub(P[3], P[1]))); kit(k, mix(mix(P[3], P[2], u), mix(P[0], P[1], u), v), n[1] < 0 ? n.map(a => -a) : n, fn) }
/** A periscope under its hood on a round base. */
const scope = (k, x, z, turn = 0) => onRoof(k, x, z, () => k.at(0, 0, 0, () => { k.lathe([[.085, -.01], [.085, .012], [.07, .018], [0, .018]], { n: 14, hi: [1] }); k.at(0, .05, 0, () => box(k, .12, .07, .1, { b: .012 })); k.at(0, .05, .052, () => brick(k, .085, .04, .006, { m: 'ink' })); k.at(0, .088, .02, () => box(k, .15, .012, .14, { b: .003, m: 'frame' }), [-.18, 0, 0]) }, [0, turn, 0]))
/** The box for kit at the back of the turret: a flat face above, sloping under, its lid with a catch. */
export function turretBin(k) {
  const P = [[-.66, 2.03], [-1.05, 1.98], [-1.14, 1.9], [-1.2, 1.66], [-1.13, 1.52], [-.8, 1.5]]
  A.prism(k, P, { w: .72, b: .012 }); k.at(0, 1.985, -.9, () => box(k, .74, .02, .42, { b: .005 }), [-.13, 0, 0]); k.at(.0, 1.79, -1.175, () => brick(k, .68, .01, .012, { m: 'ink' })); for (const x of [-.22, .22]) k.at(x, 1.9, -1.145, () => brick(k, .05, .09, .02, { m: 'frame' }))
}
/** The stalk of the driving mirror on the right front guard. The crews mostly took the glass off: then only the rod with its tip stands there. */
const mirrorRod = (k, h = .25, lean = [0, 0, 0]) => k.at(-1.16, lerp(1.115, 1.25, (2.66 - 2.43) / 1.3) + .006, 2.43, () => { k.at(0, .008, 0, () => box(k, .07, .016, .05, { b: .004 })); k.at(0, .012, 0, () => { k.lathe([[.009, 0], [.007, h], [0, h]], { n: 6, m: 'frame' }); k.at(0, h, 0, () => k.lathe([[0, -.012], [.014, -.004], [.014, .006], [0, .014]], { n: 7 })) }, lean) })
/** The two aerials of the pointed turret. The short one, its tall ribbed foot included h high, stands on the roof before the hatch, left of the middle; the long one on a small box of plate at the right rear corner (foot, rod and its lean). pennant: a limp flag below the top. */
function aerials(k, { short = .78, long = 2.1, lean = [0, 0, 0], pennant = false }) {
  onRoof(k, .44, .17, () => { k.at(0, .008, 0, () => box(k, .15, .03, .1, { b: .005 })); k.one(() => { for (const x of [.06, -.06]) for (const z of [.035, -.035]) k.at(x, .022, z, () => stud(k, .009, .009, 4)) }); k.lathe([[.038, .02], [.038, .035], [.029, .04], [.029, .155], [.022, .168]], { n: 10, hi: [1] }); k.lathe([[.02, .165], [.008, .175], [.005, short], [0, short]], { n: 7, m: 'frame' }) }, true)
  k.at(-.47, 2.06, -.665, () => {
    k.at(-.015, -.07, 0, () => k.loft([{ y: -.1, p: rect(.05, .1).map(([x, z]) => [x - .05, z]) }, { y: .07, p: rect(.15, .13) }], { b: 0 })); k.at(-.015, .004, 0, () => box(k, .17, .014, .15, { b: .004 }))
    k.at(-.015, .01, 0, () => { k.lathe([[.06, 0], [.052, .018], [.026, .07], [.016, .1], [.009, .105], [.0045, long], [0, long]], { n: 9, m: 'frame', hi: [1] }); if (pennant) k.one(() => { A.begin(k, 'trim'); const t = long - .06, P = [[0, t, 0], [.005, t - .3, 0], [.04, t - .33, -.13], [-.03, t - .22, -.17], [.03, t - .1, -.07]]; for (let i = 1; i < 4; i++) for (const s of [1, -1]) k.tri(P[0], P[s > 0 ? i : i + 1], P[s > 0 ? i + 1 : i], [s, 0, .1]) }) }, lean)
  })
}

/** The big cast shield of the 2-pounder from 1941 on: a high round middle with the slit for the gun, a smaller round ear at each side with a slit of its own, for the machine gun on the right and the sight on the left. */
export function castShield(k) {
  const Z = 1.17, Y = 1.665, st = [[-.475, .05, .2], [-.455, .1, .215], [-.41, .17, .23], [-.35, .215, .238], [-.28, .225, .24], [-.225, .19, .238], [-.208, .13, .235], [-.192, .29, .25], [-.165, .335, .256], [-.1, .35, .26], [.1, .35, .26], [.165, .335, .256], [.192, .28, .25], [.206, .07, .235], [.27, .07, .23], [.284, .17, .232], [.315, .205, .235], [.37, .2, .228], [.415, .16, .21], [.44, .085, .185], [.475, .05, .17]]
  const P = (x, d, h, a) => { const c = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .82, s = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .9; return [x, Y + s * h + (a > 0 ? .0 : 0), Z + d * c] }, n = 9
  const arcs = st.map(([x, d, h]) => [...Array.from({ length: n + 1 }, (_, i) => P(x, d, h, lerp(PI / 2, -PI / 2, i / n))), [x, Y - h, Z - .03], [x, Y + h, Z - .03]])
  skin(k, arcs, { soft: true }); const id = k.piece
  // the flat flange behind it
  const o = (w, h, c) => [[-w + c, h], [w - c, h], [w, h - c], [w, -h + c], [w - c, -h], [-w + c, -h], [-w, -h + c], [-w, h - c]]; put(k, [0, 1.668, 1.19], [0, .175, .985], () => k.plate(o(.5, .262, .07), .02, { b: .006 }))
  // the three slits
  const slit = (x, w, d, h, a0, a1, m = 'ink') => k.one(() => { A.begin(k, m); const N = 7, q = (i, s) => { const a = lerp(a0, a1, i / N), e = i === 0 || i === N ? .45 : 1, p = P(x + s * w / 2 * e, d + .006, h + .004, a); return p }; for (let i = 0; i < N; i++) { const a = lerp(a0, a1, (i + .5) / N); k.quad(q(i, -1), q(i + 1, -1), q(i + 1, 1), q(i, 1), [0, Math.sin(a), Math.cos(a)]) } })
  slit(0, .1, .35, .26, .72, -.8); slit(-.28, .05, .224, .24, .75, -.8); slit(.238, .062, .07, .23, 1.2, -1.2)
  // on the plate beside it the look-out with its four bolts on the left, the bolts along the edges
  const g = y => 1.235 - (y - 1.415) * .1776, V = [0, .175, .985]; put(k, [.575, 1.635, g(1.635)], V, () => { k.at(0, .004, 0, () => box(k, .11, .008, .05, { b: .002 })); k.at(0, .009, 0, () => brick(k, .085, .004, .026, { m: 'ink' })); k.one(() => { for (const x of [-.05, .05]) for (const z of [-.05, .05]) k.at(x, 0, z, () => stud(k, .011, .012)) }) }); k.mirror(() => { rivets(k, [.5, 1.875, g(1.875)], [.7, 1.68, g(1.68)], 4, V, .0125); rivets(k, [.7, 1.575, g(1.575)], [.575, 1.455, g(1.455)], 3, V, .0125) }); put(k, [-.565, 1.64, g(1.64)], V, () => { k.at(0, .03, 0, () => box(k, .1, .06, .14, { b: .02 })); k.at(0, .061, 0, () => brick(k, .03, .004, .09, { m: 'ink' })) }); rivets(k, [-.4, 1.928, 1.146], [.4, 1.928, 1.146], 7, V, .0125)
  for (const x of [-.12, .12]) k.at(x, 1.915, 1.33, () => k.tube([[-.022, -.01, 0], [-.024, .03, 0], [0, .05, 0], [.024, .03, 0], [.022, -.01, 0]], .009, { n: 5, step: 2 }))
  return id
}
/** The 2-pounder and the Besa beside it, as they look out of the cast shield. y = 0, z = 0: the trunnions, .9 in front of the third wheel. */
export function gun2pdr(k) {
  let e = 1.85; k.moving('recoil', [0, 0, .5 * M], () => real(k, () => { A.barrel(k, [[.4, .064], [.95, .062], [.955, .054], [1.1, .053], [e - .05, .04], [e - .048, .045], [e, .045]], { bore: .026, n: 16 }) }))
  real(k, () => { k.at(-.275, .03, 0, () => { k.lathe([[.02, .42], [.02, .66], [.027, .67], [.027, .72], [.02, .725], [0, .71]].map(([r, z]) => [r, z]), { axis: 'z', n: 10, m: 'frame' }) }) }); return { mouth: [[0, 0, e * M]] }
}
/** The front of the 6-pounder turret: a flat plate with a wide window, its lower right corner cut off, bolts all around it. c: a plate welded over the right upper corner. */
export function windowFront(k, { m = 'main' } = {}) {
  const z = y => 1.235 - (y - 1.415) * .1776, t = T, n = [0, .175, .985], W = [[-.05, 1.84], [.385, 1.84], [.385, 1.525], [.12, 1.525], [.07, 1.485], [.02, 1.525], [-.05, 1.6]], q = ([x, y], d = 0) => [x, y, z(y) + d], F = [t.TL, t.TW, t.TB, O(t.TB), O(t.TW), O(t.TL)]
  // the plate around the window, in parts that share their corners
  faces(k, [[t.TL, t.TW, q(W[1])], [t.TW, t.TB, q(W[2]), q(W[1])], [t.TB, q(W[4]), q(W[3]), q(W[2])], [t.TB, O(t.TB), q(W[4])], [O(t.TB), q(W[5]), q(W[4])], [O(t.TB), O(t.TW), q(W[6]), q(W[5])], [O(t.TW), O(t.TL), q(W[0]), q(W[6])], [O(t.TL), t.TL, q(W[1]), q(W[0])]], [0, 1.7, 0], { m }); const id = k.piece
  faces(k, W.map((a, i) => { const b = W[(i + 1) % W.length]; return [q(a), q(b), q(b, -.1), q(a, -.1)] }), [.17, 1.7, 3], { m: 'frame' }); faces(k, [W.map(a => q(a, -.085))], [0, 1.7, 0], { m: 'ink' })
  const R = (a, b, c) => rivets(k, [a[0], a[1], z(a[1])], [b[0], b[1], z(b[1])], c, n, .0135); R([-.36, 1.9], [.37, 1.9], 7); k.mirror(() => { R([.45, 1.87], [.7, 1.655], 4); R([.7, 1.59], [.56, 1.455], 3) }); R([-.4, 1.455], [.4, 1.455], 6); R([-.12, 1.82], [-.12, 1.6], 3); R([.45, 1.8], [.45, 1.56], 3); R([-.36, 1.72], [-.36, 1.56], 2)
  return id
}
/** The 6-pounder with the collar at its muzzle and the Besa in its block, left of it. y = 0, z = 0: the trunnions, .9 in front of the third wheel, .05 left of the middle. */
export function gun6pdr(k, { m = 'main' } = {}) {
  let e = 1.87; k.moving('recoil', [0, 0, .3 * M], () => real(k, () => { A.barrel(k, [[.15, .078], [.7, .07], [1.64, .051], [1.655, .056], [1.69, .072], [e - .01, .074], [e, .068]], { bore: .034, n: 16, m }) }))
  real(k, () => { k.at(.1, -.05, .24, () => box(k, .4, .3, .06, { m: 'frame', b: .01 })); k.at(.165, .045, .36, () => { k.loft([{ y: -.06, p: rect(.15, .22, .02) }, { y: .06, p: rect(.13, .2, .02), hi: true }], { m }); k.at(0, .0, .1, () => k.lathe([[.026, 0], [.026, .09], [.02, .095], [.02, .16], [.026, .165], [.026, .2], [0, .2]], { axis: 'z', n: 10, m: 'frame' })) }); for (const x of [.1, .24]) k.at(x, .14, .3, () => brick(k, .03, .09, .06, { m: 'frame' })) })
  return { mouth: [[0, 0, e * M]] }
}

// ---------------------------------------------------------------- what the crews carried, in units (put it on with kit())
/** The steel helmet of the crew, hung on a wall by its strap: a flat dish with a wide brim. */
const helmet = k => k.lathe([[.25, 0], [.255, .02], [.17, .05], [.155, .12], [.1, .17], [0, .185]], { n: 18, hi: [0] })
/** A steel chest for ammunition with two catches on its long side and a rope to carry it by. w across, h high, l long, in metres. */
const chest = (k, w, h, l, m = 'panel') => { k.at(0, h / 2, 0, () => box(k, w, h, l, { m, b: .01 })); k.at(0, h - .03, 0, () => box(k, w + .012, .03, l + .012, { m, b: .006 })); for (const s of [1, -1]) { k.one(() => { for (const z of [-l * .3, l * .3]) k.at(s * (w / 2 + .006), h - .05, z, () => brick(k, .012, .09, .045, { m: 'frame' })) }); pipe(k, [-.25, -.15, -.05, .05, .15, .25].map((t, i) => [s * (w / 2 + .01), h * .55 + (i % 2 ? .02 : -.02), t * l]), .007, 'trim', 4); pipe(k, [[-.05, h * .5, s * (l / 2)], [-.05, h * .42, s * (l / 2 + .02)], [.05, h * .42, s * (l / 2 + .02)], [.05, h * .5, s * (l / 2)]], .007, 'metal', 4) } }
/** A rolled tarpaulin along X with two straps, l long, r thick, in metres. */
const roll = (k, l, r, m = 'trim') => { k.lathe([[0, -l / 2], [r * .5, -l / 2 + .006], [r * .55, -l / 2 - .012], [r * .9, -l / 2], [r, -l / 2 + .03], [r * .93, -l * .2], [r * 1.02, 0], [r * .93, l * .2], [r, l / 2 - .03], [r * .9, l / 2], [r * .55, l / 2 + .012], [r * .5, l / 2 - .006], [0, l / 2]], { axis: 'x', n: 12, m, soft: true }); for (const s of [-1, 1]) k.at(s * l * .22, 0, 0, () => k.lathe([[r * .95, -.016], [r * 1.02, -.014], [r * 1.02, .014], [r * .95, .016]], { axis: 'x', n: 12, m: 'frame' })) }
/** A tied canvas sack that lies along X: the low end with its neck at 0, the fat end at .84 metres. */
const sack = k => skin(k, [[0, .02, .05], [.02, .075, .09], [.1, .11, .13], [.2, .1, .15], [.27, .115, .17], [.42, .15, .2], [.58, .18, .22], [.72, .185, .21], [.81, .14, .17], [.84, .05, .08]].map(([x, h, w], i) => Array.from({ length: 10 }, (_, j) => { const a = j / 10 * PI * 2, c = Math.cos(a), q = 1 + .05 * Math.sin(j * 2.4 + i * 1.7); return [x, h + c * h * (c < 0 ? 1 : q), Math.sin(a) * w * q] })), { m: 'panel', soft: true })
/** A loose bundle of canvas: a soft lump w by h by l, in metres. */
const bundle = (k, w, h, l, m = 'trim') => skin(k, Array.from({ length: 7 }, (_, i) => { const t = i / 6, q = Math.sin(t * PI) ** .5, a = i % 2 ? .93 : 1; return Array.from({ length: 9 }, (_, j) => { const b = j / 9 * PI * 2; return [Math.sin(b) * w / 2 * q * a, h / 2 + Math.cos(b) * h / 2 * (q * (1 - .12 * ((i + j) % 2))), (t - .5) * l] }) }), { m, soft: true })

// ================================================================ the tanks
/** The pale sand of the desert, with the dark number that the photographs show in accent. */
const SAND = { main: '#cbb587', frame: '#5d5441', trim: '#b3a57a', panel: '#6b6447', metal: '#8a8271', rubber: '#454039', glow: '#ffc54a', accent: '#57442f', ink: '#16140f', glass: '#c3d3d0' }

// Crusader II, number T45114, Western Desert, 2 October 1942: plain pale sand from end to end, the low pointed turret with the big round cast shield of the 2-pounder and its three slits, no machine gun turret in front, long sand shields, an ammunition chest and rolled tarpaulins on the left fender.
models['uk-crusader-2'] = { family: 'uk-crusader', real: true, paint: SAND, build(rig, u) {
  crusaderGear(rig)
  rig.add('body', null, k => met(k, () => {
    mirrorRod(k); crusaderHull(k); platedOver(k); driverBox(k, { lid: 'main' }); crusaderNose(k, { eyes: false }); crusaderGuards(k, { lip: false }); crusaderBins(k); sandShields(k); crusaderStern(k); airCleaners(k); trackRack(k, { links: 4 })
    // on the left fender the chest and two rolled tarpaulins that reach over the deck, tools on the right one, a bundle and a box behind the turret
    k.at(1.1, 1.185, 1.98, () => chest(k, .27, .205, .6), [.104, 0, 0]); k.at(.47, 1.25, 2.38, () => roll(k, .68, .1), [0, -.16, .03]); k.at(.55, 1.29, 2.12, () => roll(k, .8, .098), [0, .1, .05])
    for (const [x, q] of [[-.9, 0], [-1.0, .05]]) pipe(k, [[x, 1.31, 1.36], [x - q, 1.25, 2.34]], .014, x < -.95 ? 'trim' : 'metal'); k.at(.62, 1.44, -1.06, () => bundle(k, .4, .2, .44)); k.at(.62, 1.445, -1.5, () => chest(k, .36, .17, .26))
  }))
  const tur = rig.node(null, RING)
  rig.add('turret', tur, k => top(k, () => {
    const id = pointedTurret(k); castShield(k); turretBin(k)
    scope(k, 0, .17); scope(k, -.33, .42, .35); aerials(k, { long: 2.03, lean: [-.2, 0, -.04], pennant: true })
    onSide(k, 'front', 1, .5, .24, () => serial(k, 'T.45114', .135, { m: 'accent', on: id.left })); onSide(k, 'front', 1, .15, .76, () => helmet(k))
  }))
  rig.main = rig.add('main', rig.node(tur, [0, .265 * M, .7 * M]), gun2pdr)
  return { tur }
} }

/** A layer of camouflage for coat() of armour.js from a rule f(x, y, z) in metres: above 0 it is dark. y0, z0: where the joint of the part lies. */
const layer = (f, y0 = UP, z0 = 0) => ({ m: 'panel', grain: .36, f: (x, y, z) => f(x / M, y / M - y0, z / M + z0) })
// Crusader III, number T126299 (the fifth figure may be a 7), Libya, 1 January 1943: the same pointed turret with a flat front plate, a wide window with the 6-pounder and the Besa in it, a collar at the muzzle; sand with dark patches along the sand shields, shackles at the nose, two aerials.
models['uk-crusader-3'] = { family: 'uk-crusader', real: true, paint: { ...SAND, main: '#c8b084', panel: '#5b5b41' }, build(rig, u) {
  crusaderGear(rig, { tyre: 'trim' })
  // the dark patches as the photographs show them on the front and the left; the right side and the back continue in the same manner
  const hump = (z, c, w) => Math.exp(-(((z - c) / w) ** 4)), band = (L, z) => (L ? .78 : .77) + .045 * Math.sin(z * (L ? 7.2 : 6.1) + (L ? 4.4 : 1)) + (L ? .24 * hump(z, -1.62, .22) + .6 * hump(z, -.24, .25) + .7 * hump(z, 2.9, .72) : .15 * hump(z, 1.2, .38) + .6 * hump(z, .42, .27) + .7 * hump(z, 2.9, .5))
  const hull = (x, y, z) => {
    const L = x > 0, a = .1 - Math.abs(z + (L ? .24 : -.42) - Math.sin(y * 7) * .05), side = Math.abs(x) > .86
    const low = y < 1.17 && z < -1.6 ? band(L, z) - y : -1
    const front = z - (L ? 2.2 : 2.52) - .07 * Math.sin(y * 11 + 1), nose = Math.min(z - 2.3, .27 - Math.abs(x + .27 + .05 * Math.sin(y * 17)), .93 - y)
    const deck = .24 - Math.hypot((z + 1.75 + .12 * Math.sin(x * 4)) * .8, Math.abs(x) < .9 ? 0 : 1)
    return side ? Math.max(a + .07, low, front) : Math.max(nose, y > 1.15 ? deck : -1)
  }
  const tower = (x, y, z) => { const L = x > 0; return Math.max(z - (L ? 1.2 - (y - 1.6) * .95 : 1.22 - (y - 1.9) * 1.2) + .04 * Math.sin(y * 21), L ? -1 : .2 - Math.abs(z + .2 + (y - 1.7) * .5), z > -.5 ? -1 : .1 + .1 * Math.sin(x * 5) - Math.abs(y - 1.72)) }
  rig.add('body', null, k => A.coat(k, { camo: [layer(hull)] }, () => met(k, () => {
    crusaderHull(k); platedOver(k); driverBox(k); crusaderNose(k, { shackles: true }); crusaderGuards(k, { lip: false }); crusaderBins(k); crusaderStern(k); airCleaners(k)
    // spare links laid across the slope in front of the driver, bedding and tools on the right fender
    for (let i = 0; i < 7; i++) put(k, [-.18 - i * .104, glacis(2.43) + .02, 2.43 - i * .004], SLOPE, () => { brick(k, .088, .035, .275, { m: 'metal' }); k.at(0, .02, .0, () => k.loft([{ y: 0, p: rect(.06, .07) }, { y: .085, p: rect(.02, .035) }], { m: 'metal', low: false })) })
    k.at(-1.09, 1.27, 2.0, () => roll(k, .72, .085), [0, PI / 2 + .06, .1]); for (const [x, q] of [[-.93, 0], [-1.24, .03]]) pipe(k, [[x, 1.29, 1.36], [x - q, 1.2, 2.4]], .014, 'trim'); for (const z of [2.3, 1.66]) k.at(-1.095, lerp(1.115, 1.25, (2.66 - z) / 1.3) + .04, z, () => brick(k, .4, .05, .03))
  })))
  rig.add('body', null, k => met(k, () => sandShields(k, { dark: (s, z) => {
    return [[.5, band(s > 0, z)]]
  } })))
  const tur = rig.node(null, RING)
  rig.add('turret', tur, k => A.coat(k, { camo: [layer(tower, -1.4, .2)] }, () => top(k, () => {
    const id = pointedTurret(k, { front: false }); windowFront(k, { m: 'panel' }); turretBin(k)
    // the plate on the right upper corner of the front, its square corner stands out past the slope of the side, the fan, the periscopes, the sight hole
    { const V = [0, .175, .985], w = (x, y, d = .016) => [x, y, 1.235 - (y - 1.415) * .1776 + d]; panel(k, [[-.36, 1.99], [-.665, 1.985], [-.665, 1.745], [-.585, 1.765], [-.43, 1.945], [-.36, 1.95]].map(([x, y]) => w(x, y)), { out: V, th: .016, inner: 'main' }); k.one(() => { for (const [x, y] of [[-.64, 1.965], [-.54, 1.965], [-.455, 1.95], [-.61, 1.79]]) put(k, w(x, y, .016), V, () => stud(k, .0125, .012)) }) }
    onRoof(k, .14, .78, () => { k.lathe([[.19, 0], [.18, .014], [.135, .016], [.13, .04], [.09, .064], [0, .072]], { n: 20, hi: [1] }); k.one(() => ring(8, a => k.at(Math.sin(a) * .16, .015, Math.cos(a) * .16, () => stud(k, .009, .009, 4)))) })
    scope(k, .37, .82); scope(k, -.34, .4, .3); onRoof(k, -.27, .98, () => { k.lathe([[.032, 0], [.03, .006], [.02, .006]], { n: 10 }); k.lathe([[.02, .0065], [0, .007]], { n: 8, m: 'ink' }) })
    // the two flaps of the hatch with their hinges
    edge(k, [-.02, 2.152, -.02], [.05, 2.06, -.6], [0, 1, 0], .016, 'ink'); for (const [x, z] of [[.3, .03], [-.3, .03]]) onRoof(k, x, z - .02, () => { brick(k, .09, .022, .05); k.at(0, .014, -.03, () => brick(k, .05, .018, .09)) }); onRoof(k, -.22, -.32, () => pipe(k, [[-.05, 0, 0], [-.05, .035, 0], [.05, .035, 0], [.05, 0, 0]], .008))
    k.at(-.79, 1.9, -.52, () => { k.at(0, -.05, 0, () => brick(k, .05, .1, .05)); k.lathe([[0, -.09], [.05, -.08], [.085, -.03], [.09, .03], [.08, .04]], { axis: 'z', n: 14, hi: [3] }); k.lathe([[.081, .034], [0, .04]], { axis: 'z', n: 12, m: 'glass' }) })
    aerials(k, { long: 2.15, lean: [-.05, 0, -.03] })
    onSide(k, 'front', 1, .6, .25, () => serial(k, 'T126299', .135, { m: 'accent', on: id.left }))
  })))
  rig.main = rig.add('main', rig.node(tur, [.05 * M, .3 * M, .7 * M]), k => gun6pdr(k))
  return { tur }
} }

/** The four-sided tower of the anti-aircraft tank Mk I, open above: leaning plates with a deep slot for the gun and two slits for the sights in front; the walls are drawn inside too. Returns the ids of its plates. */
export function openTower(k) {
  const F = [.945, 1.545, 1.3], f = [.637, 2.67, .575], B = [.945, 1.545, -.8], b = [.637, 2.635, -.355], id = {}, c = [0, 2, .2], q = (P, u, v) => mix(mix(P[0], P[1], u), mix(P[3], P[2], u), v), N = unit([0, .542, .84])
  // the front in strips between the openings; u from left to right of the tank
  const z = y => lerp(1.3, .575, (y - 1.545) / 1.125), w = y => lerp(.945, .637, (y - 1.545) / 1.125), W = (x, y) => [x, y, z(y)], yt = 2.668, strip = (...P) => P.map(p => W(...p))
  const arcs = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [.025 + Math.cos(a) * .135, 1.9 - Math.sin(a) * .135] })
  const front = [strip([w(1.545), 1.545], [w(2.22), 2.22], [.49, 2.22], [.16, 2.22], [.16, 1.9], [.16, 1.545]), strip([w(2.22), 2.22], [w(yt), yt], [.49, yt], [.49, 2.22]), strip([.39, 2.22], [.39, yt], [.16, yt], [.16, 2.22]), strip([-.11, 1.545], [-.11, 1.9], [-.11, 2.22], [-.395, 2.22], [-w(2.22), 2.22], [-w(1.545), 1.545]), strip([-.11, 2.22], [-.11, yt], [-.295, yt], [-.295, 2.22]), strip([-.395, 2.22], [-.395, yt], [-w(yt), yt], [-w(2.22), 2.22])]
  for (let i = 0; i < 8; i++) front.push(strip(arcs[i], arcs[i + 1], [arcs[i + 1][0], 1.545], [arcs[i][0], 1.545]))
  faces(k, front, c); id.front = k.piece
  const S = [B, F, f, b]; faces(k, [S], c); id.left = k.piece; faces(k, [S.map(O)], c); id.right = k.piece; faces(k, [[B, O(B), O(b), b]], c); id.rear = k.piece
  // inside, and the thick upper edge
  const sh = (p, d) => [p[0] - Math.sign(p[0]) * d, p[1], p[2] - Math.sign(p[2] - .1) * d * 1.4]; k.one(() => { A.begin(k, 'frame'); for (const [P, n] of [[S, [-1, -.3, 0]], [S.map(O), [1, -.3, 0]], [[B, O(B), O(b), b], [0, -.3, 1]]]) { const R = P.map(p => sh(p, .014)), m = unit(n); if (dot(cross(sub(R[2], R[0]), sub(R[3], R[1])), m) < 0) R.reverse(); k.quad(...R, m) } })
  faces(k, front.slice(0, 6).map(P => P.map(p => [p[0] * .985, p[1], p[2] - .016])), [0, 2.2, 3], { m: 'frame' })
  for (const [a, e] of [[f, b], [O(f), O(b)], [b, O(b)]]) beam(k, [a[0], a[1] - .008, a[2]], [e[0], e[1] - .008, e[2]], .022, .022, { b: 0 }); for (const s of [1, -1]) edge(k, [F[0] * s, F[1], F[2]], [f[0] * s, f[1], f[2]], [s * .6, .3, .7], .02)
  // the raised rim of the gun slot, its five fins
  const rim = [[.16, yt + .03], [.16, 2.3], [.16, 1.9], ...arcs.slice(1, 8), [-.11, 1.9], [-.11, 2.3], [-.11, yt + .03]]; k.one(() => { for (let i = 0; i + 1 < rim.length; i++) { const [a, e] = [rim[i], rim[i + 1]], A0 = W(...a), A1 = W(...e), o = p => p.map((v, j) => v + N[j] * .075), g = p => p.map((v, j) => v - N[j] * .05), d = [(a[1] - e[1]), e[0] - a[0]], l = Math.hypot(...d) || 1, out = [-d[0] / l, -d[1] / l * .84, d[1] / l * .54].map(v => v * .016), M0 = p => p.map((v, j) => v - out[j]); A.begin(k, 'main'); const Q = (P, n) => { const s = dot(cross(sub(P[2], P[0]), sub(P[3], P[1])), n) < 0; k.quad(...(s ? P.reverse() : P), unit(n)) }; Q([o(A0), o(A1), g(A1), g(A0)], out.map(v => -v)); Q([M0(o(A0)), M0(o(A1)), M0(A1), M0(A0)], out.map(v => v)); Q([o(A0), o(A1), M0(o(A1)), M0(o(A0))], N) } })
  k.one(() => { for (const a of [-1.15, -.6, 0, .6, 1.15]) { const p = [.025 + Math.sin(a) * .135, 1.9 - Math.cos(a) * .135], e = [.025 + Math.sin(a) * .235, 1.9 - Math.cos(a) * .235]; faces(k, [[W(...p), W(...e), W(...p).map((v, j) => v + N[j] * .07)], [W(...p), W(...e), W(...p).map((v, j) => v + N[j] * .07)].map((v, j) => [v[0] + .008, v[1], v[2]])], [p[0] + .004, 1.9, 0]) } })
  // the folded flaps of the sight slits, the small port high on each side
  k.one(() => { for (const x of [.44, -.345]) for (const d of [.062, -.062]) beam(k, W(x + d, 2.2).map((v, j) => v + N[j] * .008), W(x + d, yt).map((v, j) => v + N[j] * .008), .018, .018, { b: 0, up: N }) })
  for (const s of [1, -1]) put(k, q(S.map(p => [p[0] * s, p[1], p[2]]), .36, .87), [s * .964, .264, 0], () => { k.at(0, .003, 0, () => brick(k, .085, .006, .05)); k.at(0, .005, 0, () => brick(k, .062, .007, .03, { m: 'ink' })) })
  return id
}
/** What you see through the open top: the floor, the platform that turns with the gun, two seats, the handwheels, clips of rounds on the wall. T: the trunnions [y, z]. */
function towerInside(k, [Y, Z]) {
  k.at(0, 1.58, .22, () => k.lathe([[.84, 0], [0, .002]], { n: 20, m: 'ink' }))
  for (const s of [1, -1]) { k.at(.025 + s * .2, 1.83, Z - .02, () => box(k, .035, .5, .42, { b: .008 })); k.at(.025 + s * .225, Y, Z, () => k.lathe([[0, 0], [.085, 0], [.085, .025], [.05, .035], [0, .035]].map(([r, x]) => [r, x * s]), { axis: 'x', n: 14, hi: [2] })); k.at(s * .46, 1.88, -.02, () => { k.lathe([[0, 0], [.15, 0], [.17, .025], [.16, .05], [0, .035]], { n: 14, m: 'trim', hi: [2] }); k.at(0, -.15, 0, () => k.lathe([[.025, 0], [.025, .15]], { n: 7, m: 'frame' })); k.at(0, .16, -.16, () => box(k, .26, .2, .035, { m: 'trim', b: .01 })) }); k.at(s * .36, 2.1, .36, () => { k.lathe([[.085, -.01], [.1, -.01], [.1, .01], [.085, .01], [.085, -.01]], { axis: 'x', n: 14, m: 'metal' }); brick(k, .012, .18, .016, { m: 'metal' }); brick(k, .05, .03, .03, { m: 'frame' }) }) }
  k.one(() => { for (let i = 0; i < 4; i++) k.at(-.45 + i * .075, 1.95, -.42, () => { k.lathe([[0, 0], [.03, 0], [.03, .2], [.021, .24], [.021, .3]], { n: 7, m: 'trim' }); k.lathe([[.021, .3], [.016, .38], [0, .42]], { n: 7, m: 'frame' }) }) })
}
/** The 40 mm Bofors without its carriage: y = 0 is the bore, z = 0 the trunnions: casing with slots, square body, loader with a clip of four rounds, brake cylinder, the two cartwheel sights on their arms, the barrel with its cone. Returns the muzzle in metres. */
function bofors(k, tip = 2.88) {
  k.at(0, -.03, -.1, () => box(k, .27, .32, .95, { b: .014 })); k.at(0, -.05, -.62, () => box(k, .2, .22, .12, { b: .012 })); k.lathe([[.135, .36], [.125, .4], [.12, .95], [.12, 1.17], [.108, 1.18]], { axis: 'z', n: 20 }); k.lathe([[.112, 1.17], [.126, 1.175], [.126, 1.235], [.116, 1.24]], { axis: 'z', m: 'metal', n: 20, hi: [2] }); k.lathe([[.116, 1.24], [.116, 1.255], [.123, 1.26], [.123, 1.3], [.11, 1.31], [.09, 1.315], [.086, 1.37], [.062, 1.38]], { axis: 'z', n: 20, hi: [3] }); k.at(0, -.155, .36, () => k.lathe([[0, 0], [.048, 0], [.048, .62], [.038, .64], [.038, .7], [0, .71]], { axis: 'z', n: 12, hi: [3] }))
  for (const s of [1, -1]) { k.at(s * .085, .25, -.2, () => box(k, .014, .28, .26, { b: 0 }), [-.25, 0, 0]); k.at(s * .15, .02, .1, () => box(k, .03, .12, .2, { b: .008 })) }
  for (let i = 0; i < 4; i++) k.at(0, .19 + i * .068, -.36 - i * .01, () => { k.lathe([[0, 0], [.031, 0], [.031, .012], [.028, .02], [.027, .24], [.02, .275], [.02, .32]], { axis: 'z', m: 'trim', n: 8 }); k.lathe([[.02, .32], [.02, .4], [.012, .46], [0, .48]], { axis: 'z', m: 'frame', n: 8 }) })
  for (const x of [.415, -.37]) { pipe(k, [[x, .36, .3], [x, .38, .98]], .014, 'frame'); k.at(x, .375, .98, () => box(k, .05, .05, .07, { m: 'frame', b: .008 })); k.at(x, .49, .99, () => { k.lathe([[.084, -.006], [.095, -.006], [.095, .006], [.084, .006], [.084, -.006]], { axis: 'z', m: 'metal', n: 18 }); k.one(() => { beam(k, [-.085, 0, 0], [.085, 0, 0], .009, .009, { m: 'metal', b: 0 }); beam(k, [0, -.085, 0], [0, .085, 0], .009, .009, { m: 'metal', b: 0 }) }) }); pipe(k, [[x, .36, .32], [x * .4, .2, .2]], .016, 'frame') }
  k.moving('recoil', [0, 0, .3], () => { A.barrel(k, [[1.28, .062], [1.5, .058], [1.51, .052], [tip - .28, .042]], { open: false, n: 14 }); k.lathe([[.043, tip - .285], [.05, tip - .28], [.05, tip - .245], [.045, tip - .24], [.066, tip - .01], [.068, tip], [.056, tip]], { axis: 'z', n: 18, hi: [1, 4] }); k.lathe([[.056, tip - .001], [.026, tip - .12], [0, tip - .12]], { axis: 'z', m: 'ink', n: 16 }) }); return tip
}
/** Khaki green of 1942 and 1943 in Britain. */
const KHAKI = { main: '#757251', frame: '#46463a', trim: '#a08a5a', panel: '#5d4f3a', metal: '#88816f', rubber: '#3a3936', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// Crusader III anti-aircraft tank Mk I, number T43776, gunnery school at Lulworth, 25 March 1943: the Crusader hull without sand shields under a tall tower of four leaning plates, open above, with the 40 mm Bofors in a deep slot, two cartwheel sights on arms and a lamp on the front edge; the petrol drum across the back.
models['uk-crusader-aa'] = { family: 'uk-crusader', real: true, paint: KHAKI, build(rig, u) {
  crusaderGear(rig)
  rig.add('body', null, k => met(k, () => {
    const id = crusaderHull(k); platedOver(k); driverBox(k, { open: true }); crusaderNose(k); const guard = crusaderGuards(k)[1]; crusaderBins(k); crusaderStern(k, { hooks: false }); airCleaners(k); fuelDrum(k); trackRack(k, { links: 2 })
    kit(k, [-.1, .755, face(.755)], LOW, () => serial(k, 'T43776', .18, { on: id.nose })); k.at(0, 1.39, .26, () => k.lathe([[.78, 0], [.78, .13]], { n: 26 }))
    // the kit in its bag on the deck, the rolled canvas along the right boxes, a coil of rope on the fender
    mirrorRod(k, .27, [.4, 0, -.2])
    // the field for a sign on the front of the right guard, in white that has worn off in places
    { const n = [0, .62, .78], q = (u, v) => [-lerp(.875, 1.312, u), lerp(.806, 1.112, v), lerp(2.909, 2.663, v)].map((c, i) => c + n[i] * .006), fill = (m, P) => { A.begin(k, m); for (let i = 1; i + 1 < P.length; i++) { const t = [P[0], P[i], P[i + 1]].map(p => q(...p)); k.tri(...(dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), n) < 0 ? t.reverse() : t), n) } }, dab = (u, v, r, s = 1) => fill('main', Array.from({ length: 8 }, (_, i) => { const b = i / 8 * PI * 2, d = r * (1 + .25 * Math.sin(i * 2.7 + u * 9)); return [u + Math.cos(b) * d * s, v + Math.sin(b) * d] }))
      painted(k, guard, () => { fill('accent', [[.55, .45], [.04, .04], [.96, .04], [.965, .93], [.9, .97], [.78, .9], [.72, .74], [.6, .8], [.5, .7], [.42, .78], [.3, .72], [.2, .86], [.04, .84], [.04, .04]]); k.at(0, n[1] * .001, n[2] * .001, () => { dab(.52, .52, .06); dab(.68, .3, .075); dab(.25, .42, .05); dab(.83, .58, .035); dab(.4, .2, .035, 1.5); dab(.86, .2, .025) }) }) }
    k.at(.1, 1.155, 1.96, () => sack(k)); k.at(-1.0, 1.47, .1, () => roll(k, 2.0, .045), [0, PI / 2, 0]); pipe(k, [[-.9, 1.17, 1.95], [-.93, 1.17, 2.2], [-.99, 1.16, 2.4], [-.97, 1.165, 2.53], [-.93, 1.2, 2.61], [-.98, 1.235, 2.6], [-1.07, 1.215, 2.55], [-1.09, 1.165, 2.47], [-1.02, 1.16, 2.42]], .02, 'trim', 7)
  }))
  const tur = rig.node(null, RING), up = .36, Y = 2.05, Z = .12
  rig.add('turret', tur, k => top(k, () => {
    const id = openTower(k); towerInside(k, [Y, Z])
    // the lamp on the front edge, the canvas cover rolled up at the back, the feet of two aerials (no rods in them on that day)
    k.at(.27, 2.66, .5, () => { k.lathe([[.02, 0], [.02, .08]], { n: 7, m: 'frame' }); k.at(0, .15, .0, () => { k.lathe([[0, -.09], [.05, -.08], [.085, -.03], [.092, .03], [.082, .045]], { axis: 'z', n: 16, hi: [3] }); k.lathe([[.083, .038], [0, .046]], { axis: 'z', n: 14, m: 'glass' }) }) }); k.at(0, 2.665, -.41, () => roll(k, 1.32, .06)); for (const [x, z] of [[.56, -.3], [.12, -.33]]) k.at(x, 2.63, z, () => k.lathe([[.05, 0], [.045, .02], [.024, .05], [.02, .12], [.012, .125], [0, .125]], { n: 9, m: 'frame', hi: [3] }))
    // at the back: a sleeve with its caps, a round-ended slot beside it, two angles to hang things on
    const R = (x, y, fn, up) => put(k, [x, y, lerp(-.8, -.355, (y - 1.545) / 1.09)], [0, .378, -.926], fn, up); R(.24, 2.12, () => k.at(0, .05, 0, () => k.lathe([[0, -.34], [.045, -.34], [.045, -.26], [.038, -.25], [.038, .25], [.045, .26], [.045, .34], [0, .34]], { axis: 'z', n: 12, hi: [1, 5] }), [0, .0, 0])); R(.05, 2.05, () => { k.plate(A.oblong(.09, .58, .045), .006, { b: 0, m: 'ink' }) }); for (const x of [.45, -.4]) R(x, 2.06, () => { k.at(0, .04, .0, () => brick(k, .13, .08, .012)); for (const s of [1, -1]) k.at(s * .03, .04, -.05, () => brick(k, .012, .08, .1)) })
    kit(k, [-.945 + (1.68 - 1.545) * .274, 1.68, -.42], [-.964, .264, 0], () => serial(k, 'T43776', .18, { on: id.right }))
  }))
  const g = rig.add('main', tur, k => top(k, () => k.at(.025, Y, Z, () => bofors(k), [-up, 0, 0]))); rig.main = { ...g, mouth: [[.025 * M, (Y - 1.4 + Math.sin(up) * 2.88) * M, (Z - .2 + Math.cos(up) * 2.88) * M]] }
  return { tur }
} }
