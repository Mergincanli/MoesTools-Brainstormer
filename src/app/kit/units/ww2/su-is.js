// The IS family: hull, running gear, turret and casemate of the Soviet heavy tanks and gun carriers of 1943 to 1945.
// Everything is in METRES inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 the middle of the 6.77 m long hull. Measured from factory drawings and from photographs.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, panel, pipe, put, real, seam } from './rolling.js'
import { both, rect } from '../../shape.js'
import { cross, dot, mean, skin, sub, unit } from '../../forms.js'
import { GREEN, bolt, boltRing, dark, holes, oneSide, onSlices, ridge, vanes, wallPoint } from './su-kv.js'
import { wrapFigures } from './us-sherman.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o }), at = (k, [p, n], fn, up) => put(k, p, n, fn, up)
/** One flat face with corners [x, y, z] in any order around it, that looks along out. N: its own normals at the corners. */
const face = (k, P, out, N) => { let n = cross(sub(P[1], P[0]), sub(P[2], P[0])); if (dot(n, out) < 0) { P = [...P].reverse(); N = N && [...N].reverse(); n = n.map(x => -x) } n = N ?? unit(n); if (P.length === 3) k.tri(...P, n); else k.quad(...P, n) }

/** Small bolt heads that point along X, drawn with as few faces as they need: n of them on the circle R round the axis, r wide, h high, foot at x. R = 0: one in the middle. */
const studs = (k, n, R, x, r, h, from = 0, m = 'main', sides = 5) => { A.begin(k, m); ring(n, a => { const y = Math.cos(a) * R, z = Math.sin(a) * R, l = Math.hypot(r, h), p = t => [x, y + Math.cos(t) * r, z + Math.sin(t) * r]; ring(sides, t => { const e = PI * 2 / sides, q = t + e / 2; k.tri(p(t), p(t + e), [x + h, y, z], [r / l, Math.cos(q) * h / l, Math.sin(q) * h / l]) }) }, from) }

// ================================================================ the running gear
/** The link of the IS track, .65 m wide: an open window on each side, a tall pointed horn in the middle, wings at both ends. */
export const isLink = k => real(k, () => {
  A.begin(k, 'frame'); const a = .23, w = .32, y1 = .018, y0 = -.018, z = .075, c = .048
  face(k, [[-a, y1, z], [a, y1, z], [a, y1, -z], [-a, y1, -z]], [0, 1, 0]); face(k, [[-w, y0, -c], [w, y0, -c], [w, y0, c], [-w, y0, c]], [0, -1, 0]); for (const s of [1, -1]) { face(k, [[-a, y0, s * z], [a, y0, s * z], [a, y1, s * z], [-a, y1, s * z]], [0, 0, s]); face(k, [[s * a, y1 - .005, c], [s * w, y1 - .005, c], [s * w, y1 - .005, -c], [s * a, y1 - .005, -c]], [0, 1, 0]); face(k, [[s * w, y0, c], [s * w, y0, -c], [s * w, y1 - .005, -c], [s * w, y1 - .005, c]], [s, 0, 0]) }
  for (const s of [1, -1]) k.at(s * .185, .016, .055, () => ridge(k, .16, .034, .013)); k.at(0, .016, -.052, () => ridge(k, .2, .034, .013))
  for (const s of [1, -1]) k.at(s * .185, .0175, -.01, () => dark(k, .062, .084)); k.at(0, .0175, .012, () => dark(k, .1, .06))
  A.begin(k, 'metal'); face(k, [[.262, -.022, -.036], [.262, -.022, -.076], [.262, .022, -.076], [.262, .022, -.036]], [1, 0, 0]); face(k, [[.232, .022, -.036], [.262, .022, -.036], [.262, .022, -.076], [.232, .022, -.076]], [0, 1, 0])
  A.begin(k, 'frame'); const [p, q, r, h] = [.03, .05, .016, .135]
  for (const s of [1, -1]) { face(k, [[s * p, y0, q], [s * p, y0, -q], [s * p * .5, -h, -r], [s * p * .5, -h, r]], [s, 0, 0]); face(k, [[-p, y0, s * q], [p, y0, s * q], [p * .5, -h, s * r], [-p * .5, -h, s * r]], [0, 0, s]) } face(k, [[-p * .5, -h, r], [-p * .5, -h, -r], [p * .5, -h, -r], [p * .5, -h, r]], [0, -1, 0])
})
/** The road wheel, .55 m: two cast discs with a gap for the horns; the outer one has fifteen ribs from the hub to the rim with a short one between each pair, five round holes and a wide domed cap with ten bolts and a nut in the middle. The idler is the same wheel. */
export function isWheel(k) {
  const R = .275
  lx(k, [[0, -.165], [.262, -.165]], { m: 'frame', n: 8 }); lx(k, [[R - .012, -.17], [R, -.16], [R, -.062], [.1, -.062]], { m: 'metal', n: 14 }); lx(k, [[.08, -.065], [.08, .065]], { m: 'frame', n: 6 }); lx(k, [[.1, .062], [R, .062], [R, .158]], { m: 'metal', n: 18 })
  lx(k, [[R, .158], [.266, .168], [.25, .166], [.245, .124], [.14, .108]], { n: 18, hi: [1] }); vanes(k, 15, [.14, .144], [.249, .162], .105, .013); holes(k, 5, .19, .0185, .1175, PI / 15, 7)
  // the short ribs: a ridge with two sides
  k.one(() => ring(15, a => k.at(0, 0, 0, () => { A.begin(k); for (const q of [1, -1]) { const P = [[.115, .212, q * .009], [.134, .214, 0], [.162, .249, 0], [.122, .249, q * .009]]; k.quad(...(q > 0 ? P : P.reverse()), [.5, 0, q * .87]) } }, [a, 0, 0]), PI / 15))
  lx(k, [[.146, .1], [.146, .154], [.114, .158], [.103, .182], [.066, .211], [0, .222]], { n: 14, hi: [1] }); k.one(() => { studs(k, 10, .13, .154, .014, .012); studs(k, 1, 0, .216, .016, .016, 0, 'main', 6) })
}
/** The return roller: two dishes, six short ribs, three round holes with a collar between them, a flat cap with six bolts. */
export function isRoller(k) {
  const R = .19
  lx(k, [[.05, -.15], [.18, -.15], [R, -.14], [R, -.06], [.05, -.06]], { m: 'metal', n: 12 }); lx(k, [[.05, .06], [R, .06], [R, .142], [.18, .15]], { m: 'metal', n: 16, hi: [2] }); lx(k, [[.18, .149], [.168, .147], [.163, .1], [.1, .094]], { n: 16, hi: [0] }); lx(k, [[.06, -.07], [.06, .07]], { m: 'frame', n: 6 })
  vanes(k, 6, [.1, .142], [.167, .136], .092, .014); k.one(() => ring(3, a => k.at(0, Math.cos(a) * .135, Math.sin(a) * .135, () => lx(k, [[.036, .094], [.028, .113]], { n: 9 })), PI / 6)); holes(k, 3, .135, .028, .109, PI / 6, 9)
  lx(k, [[.108, .09], [.108, .147], [.08, .151], [.066, .17], [0, .182]], { n: 12, hi: [1] }); k.one(() => { studs(k, 6, .093, .147, .014, .012); studs(k, 1, 0, .176, .013, .015, 0, 'main', 6) })
}
/** The drive wheel at the back: fourteen long teeth on two rings, a ring of bolts, a big domed cap. */
export function isSprocket(k) {
  for (const x of [-.12, .12]) { lx(k, [[.1, x - .02], [.3, x - .02], [.31, x], [.3, x + .02], [.2, x + .02]], { n: 16, hi: [2] }); k.one(() => ring(14, a => k.at(x, 0, 0, () => k.loft([{ y: .3, p: rect(.036, .084) }, { y: .392, p: rect(.026, .024) }], { low: false }), [a, 0, 0]))) }
  lx(k, [[.24, -.12], [.24, .13]], { m: 'frame', n: 16 }); lx(k, [[.238, .138], [.238, .158], [.228, .166], [.16, .166], [.155, .18], [.138, .184], [.12, .228], [.07, .257], [0, .265]], { n: 18, hi: [1, 4] })
  k.one(() => studs(k, 14, .272, .138, .0135, .012, PI / 14)); k.one(() => studs(k, 10, .2, .164, .0125, .011)); k.one(() => ring(3, a => k.at(.238, Math.cos(a) * .085, Math.sin(a) * .085, () => lx(k, [[.017, 0], [.012, .014], [0, .014]], { n: 6, m: 'frame' }))))
}
/** Where the axles are on the left; on the right each wheel stands .13 m further forward, because the torsion bars lie side by side. */
export const ISAXLES = [2.166, 1.26, .388, -.485, -1.41, -2.147]
/** The whole running gear of every tank and gun carrier on the IS hull. */
export function isGear(rig) {
  const look = fn => k => real(k, () => fn(k)); let out
  for (const s of [1, -1]) {
    const Z = ISAXLES.map(z => z + (s > 0 ? 0 : .13))
    out = A.gear(oneSide(rig, s), {
      half: 1.22 * M, w: .65 * M, pitch: .16 * M, in: .025 * M, link: isLink, sag: .02, road: [{ at: Z.map(z => z * M), y: .325 * M, r: .275 * M, look: look(isWheel) }],
      sprocket: { at: [-2.76 * M, .741 * M], r: .33 * M, look: look(isSprocket) }, idler: { at: [2.93 * M, .78 * M], r: .275 * M, look: look(isWheel) }, rollers: { at: [1.756, -.042, -1.78].map(z => [z * M, .9 * M]), r: .19 * M, look: look(isRoller) },
    })
    // the arms and their round housings in front of the wheels, the stops above the wheels, the big plate of the last gear
    rig.add('drive', null, k => real(k, () => k.at(0, 0, 0, () => {
      for (const z of Z) {
        k.at(.79, .585, z + .5, () => { lx(k, [[.12, 0], [.12, .02], [.085, .03], [.085, .13], [0, .14]], { n: 10 }); k.one(() => studs(k, 6, .103, .02, .014, .012)) })
        beam(k, [.88, .58, z + .46], [1.0, .335, z + .02], .07, .09, { b: 0 }); k.at(.845, .72, z, () => A.prism(k, [[-.075, -.12], [.075, -.12], [.085, 0], [.075, .12], [-.075, .12], [-.085, 0]], { w: .11, b: 0 }))
      }
      for (const z of [1.756, -.042, -1.78]) k.at(.79, .9, z, () => lx(k, [[.12, 0], [.11, .03], [.06, .05], [.055, .34]], { n: 10 }))
      k.at(.78, .741, -2.76, () => lx(k, [[.3, 0], [.3, .05], [.2, .12], [.16, .3]], { n: 18, hi: [1] })); beam(k, [.86, .93, 2.6], [.95, .8, 2.93], .08, .1); k.at(.78, .93, 2.58, () => lx(k, [[.1, 0], [.1, .1], [0, .12]], { n: 10 }))
    }, [0, 0, 0], [s, 1, 1])))
  }
  return out
}

// ================================================================ the hull
/** Its sizes: roof, shelf, floor, half width of the tub, middle of the turret ring. */
export const IS = { roof: 1.65, shelf: 1.276, floor: .465, tub: .79, out: 1.525, ring: .7 }
/** A place on the front plate of the tank (60 degrees) for put(): [place, the way it looks]. */
export const onFront = (x, y, d = 0) => [[x, y + d * .866, 2.15 + (1.65 - y) * 1.727 + d * .5], [0, .866, .5]]
/** The same on its lower front plate (30 degrees). */
export const onChin = (x, y, d = 0) => [[x, y - d * .5, 3.2 - (.87 - y) * .8 + d * .8], [0, -.62, .78]]
/** The same on the back plate (49 degrees). */
export const onBack = (x, y, d = 0) => [[x, y + d * .753, -2.55 - (1.65 - y) * 1.144 - d * .658], [0, .753, -.658]]
/** The same on the side of the upper hull (15 degrees); s: 1 left, -1 right. */
export const onSide = (s, y, z, d = 0) => [[s * (1.195 + (1.65 - y) * .281 + d * .963), y + d * .27, z], [s * .963, .27, 0]]
/** The tub between the tracks and the back: every vehicle of the family has it. nose: its corners in front, [z, y] from the shelf down. */
export function isTub(k, nose = [[2.8, 1.276], [3.1, 1.1], [3.175, 1.045], [3.215, .98], [3.222, .92], [3.2, .86], [2.885, .465]]) {
  const N = nose.map(([z, y]) => [z, y, IS.tub]); A.prism(k, [[-2.978, 1.276, IS.tub], ...N, [-2.96, .465, IS.tub], [-3.35, .92, IS.tub], [-3.35, .952, IS.tub]], { b: .012 })
}
/** The upper hull of the tank with its straight, cast nose of 1944: one steep plate from the lip to the roof, cheeks that fall away to both sides, sponsons that grow wider towards the turret. */
export function isUpper(k) {
  A.shell(k, [A.slice([[0, 2.2], [.8, 2.3], [1.3, .95], [1.3, -2.2], [1.27, -2.978], [0, -2.978]], 1.27), A.slice([[0, 2.14], [.5, 2.12], [1.195, .86], [1.195, -2.0], [1.17, -2.55], [0, -2.55]], 1.65)], { b: .014 })
  k.one(() => { A.begin(k); const n1 = [0, .866, .5]
    face(k, [[.44, 1.653, 2.15], [-.44, 1.653, 2.15], [-.78, 1.279, 2.8], [.78, 1.279, 2.8]], n1); face(k, [[.78, 1.279, 2.8], [-.78, 1.279, 2.8], [-.785, 1.103, 3.103], [.785, 1.103, 3.103]], n1)
    for (const s of [1, -1]) { const a = [s * .44, 1.653, 2.15], b = [s * .78, 1.279, 2.8], c = [s * .83, 1.276, 2.24], n2 = unit(cross(sub(b, a), sub(c, a))).map(v => v * (Math.sign(cross(sub(b, a), sub(c, a))[1]) || 1)), m = unit(mean([n1, n2])); face(k, [a, b, c], n2, [m, m, n2]) } })
}
/** The front of the tank: the driver's plug with its slit, the curved strips that keep splinters off, two periscopes in the edge of the roof, lamp and horn on the right cheek, the port of the fixed machine gun, two hooks, four spare links. */
export function isFront(k, { links = 4 } = {}) {
  at(k, onFront(0, 1.475), () => { k.plate([[-.2, -.17], [.2, -.17], [.17, .2], [-.17, .2]], .05, { b: .016 }); k.at(0, .05, -.03, () => { box(k, .26, .02, .13, { b: .005 }); k.at(0, .01, 0, () => dark(k, .19, .042)) }) })
  at(k, onFront(0, 1.36), () => { const P = (x, y) => [x, y, -.02 - x * x * .5 + .06]; pipe(k, [P(-.27, .012), P(-.14, .014), P(0, .015), P(.14, .014), P(.27, .012)], .018, 'main', 5); pipe(k, [[-.24, .01, -.075], [-.12, .012, -.05], [0, .012, -.04], [.12, .012, -.05], [.24, .01, -.075]], .014, 'main', 5) }); at(k, onFront(0, 1.225), () => box(k, .76, .03, .03, { b: 0 }))
  k.mirror(() => k.at(.3, 1.655, 2.02, () => { A.prism(k, [[-.08, 0], [.09, 0], [.09, .06], [.04, .085], [-.08, .07]], { w: .17, b: .01 }); put(k, [0, .034, .092], [0, 0, 1], () => dark(k, .12, .036, 'glass')) }))
  k.at(-.66, 1.425, 2.42, () => { k.at(0, -.05, 0, () => box(k, .05, .12, .05, { b: 0 })); kit(k, [0, .055, 0], [0, 1, 0], () => A.lamp(k, .17, { foot: 0, cover: false })) }); k.at(-.83, 1.4, 2.2, () => { lz(k, [[0, -.09], [.035, -.08], [.035, -.01], [.062, .01], [.062, .03], [.05, .036], [0, .03]], { n: 12, hi: [4] }); k.at(0, -.06, -.02, () => box(k, .03, .09, .03, { b: 0 })) })
  k.at(-.89, 1.5, 1.8, () => { lz(k, [[.05, -.1], [.05, .05], [.036, .056]], { n: 12 }); lz(k, [[0, .05], [.036, .055]], { n: 10, m: 'ink' }) })
  for (const s of [1, -1]) at(k, onChin(s * .46, .74), () => { k.plate([[-.07, -.13], [.07, -.13], [.055, .12], [-.055, .12]], .02, { b: .006 }); A.prism(k, [[.1, .02], [.09, .09], [-.02, .15], [-.13, .13], [-.12, .1], [-.03, .09], [-.03, .02]], { w: .055, b: .01 }) })
  if (links) at(k, onChin(0, .69, .0), () => { for (let i = 0; i < links; i++) k.at((i - (links - 1) / 2) * .163, .025, 0, () => k.one(() => kit(k, [0, 0, 0], [0, 1, 0], () => isLink(k))), [0, PI / 2, PI]); for (const z of [-.2, .22]) k.at(0, .055, z, () => box(k, links * .163 + .06, .03, .035, { b: 0 })) })
}
/** The mudguards: shelves with a lip, curved sheets over the tracks in front, sloped ones at the back. props: where their supports stand. */
export function isGuards(k, { props = [2.05, -.45, -2.45] } = {}) {
  k.mirror(() => {
    bent(k, [[3.385, .98], [3.36, 1.1], [3.26, 1.2], [3.08, 1.268], [2.8, 1.284], [2.72, 1.29]], .8, IS.out, .012, { inner: 'frame' }); bent(k, [[2.74, 1.276], [-2.8, 1.276]], .79, IS.out, .012, { inner: 'frame' }); k.at(IS.out - .005, 1.245, .0, () => box(k, .012, .075, 5.55, { b: 0 }))
    panel(k, [[IS.out, 1.29, 2.75], [IS.out, 1.268, 3.08], [IS.out, 1.2, 3.26], [IS.out, 1.1, 3.36], [IS.out, .98, 3.385], [IS.out, 1.05, 3.3], [IS.out, 1.16, 3.1], [IS.out, 1.22, 2.75]], { out: [1, 0, 0], th: .012 })
    panel(k, [[.8, 1.284, 2.7], [.8, 1.268, 3.08], [.8, 1.2, 3.26], [.8, 1.1, 3.36], [.8, .98, 3.385], [.8, .95, 3.2], [.8, 1.1, 2.95], [.8, 1.2, 2.72]], { out: [-1, 0, 0], th: .012 })
    seam(k, [.81, 1.158, 3.312], [IS.out - .01, 1.158, 3.312], [0, .71, .7], .011); k.at(1.165, 1.294, 2.76, () => box(k, .73, .016, .08, { b: 0 })); k.one(() => { for (const x of [.9, 1.1, 1.3, 1.45]) k.at(x, 1.302, 2.76, () => bolt(k, .013)) })
    // the sheet at the back lies in the plane of the back plate
    panel(k, [[.8, 1.283, -2.79], [IS.out, 1.283, -2.79], [IS.out, .95, -3.17], [.8, .9, -3.42]], { out: [0, .75, -.66], th: .012, inner: 'frame' })
    for (const z of props) panel(k, [[z > 1 ? .95 : 1.29, 1.283, z], [1.5, 1.283, z], [z > 1 ? .95 : 1.25, 1.42, z]], { out: [0, 0, 1], th: .014 })
  })
}
/** The deck over engine and gears: nets for the air, the lid with its dome, four round caps, the grille in two halves with slats across, the hoods of the exhausts. */
export function isDeck(k) {
  k.at(0, 1.652, -1.1, () => { k.plate(A.oblong(.66, .96, .06), .035, { b: .01 }); k.at(0, .035, -.05, () => { k.lathe([[.27, 0], [.24, .035], [.16, .065], [.07, .075], [0, .075]], { n: 20, soft: true }); k.at(0, .072, 0, () => k.lathe([[.05, 0], [.05, .016], [0, .022]], { n: 9, hi: [1] })) }); for (const x of [-.2, .2]) k.at(x, .04, .47, () => box(k, .1, .04, .1, { b: .01 })) })
  k.mirror(() => {
    k.at(.99, 1.652, -1.03, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, .26 * M, 1.12 * M, { kind: 'mesh', n: 9, cross: 3, rim: .06, h: .07 })))
    k.at(.56, 1.652, -1.52, () => { k.lathe([[.085, 0], [.085, .025], [.07, .04], [0, .044]], { n: 12, hi: [1] }) }); k.at(.62, 1.652, -.62, () => { k.lathe([[.07, 0], [.07, .02], [0, .03]], { n: 10 }) })
    // the raised grille: slats that lean back, over the dark
    k.at(.45, 1.652, -2.08, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, .9 * M, .8 * M, { n: 10, cross: 1, rim: .07, h: .16 })))
    k.at(1.03, 1.652, -1.72, () => { const R = (z, w, h) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * PI * 2; return [Math.cos(a) * w, .05 + Math.sin(a) * h, z] }); skin(k, [R(.12, .08, .05), R(0, .1, .06), R(-.16, .11, .055)], { soft: true }); put(k, [0, .05, -.162], [0, 0, -1], () => dark(k, .17, .07)) })
    for (const z of [-2.62]) at(k, onBack(.98, 1.6), () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .09), [1, 0, 0])); k.one(() => { for (let i = 0; i < 6; i++) k.at(1.15, 1.652, -.55 - i * .35, () => bolt(k, .015)) })
  })
  seam(k, [-1.17, 1.65, -.46], [1.17, 1.65, -.46], [0, 1, 0], .012); seam(k, [-1.17, 1.65, -1.62], [1.17, 1.65, -1.62], [0, 1, 0], .012)
}
/** The back plate: a wide lid on hinges with two round ones in it, many bolts, hooks and shackles below, the towing cable in a loop around it. lock: the clamp for the barrel (from September 1944). cable: the loop. */
export function isBack(k, { lock = true, cable = true } = {}) {
  at(k, onBack(0, 1.2), () => { k.plate([[-.76, -.36], [.76, -.36], [.76, .1], [.42, .42], [-.42, .42], [-.76, .1]], .022, { b: .008 }); k.mirror(() => {
    k.at(.31, .022, -.02, () => { k.lathe([[.255, 0], [.255, .012], [.245, .018], [0, .02]], { n: 24, hi: [1] }); k.at(0, .018, .2, () => k.lathe([[.028, 0], [.024, .016], [0, .018]], { n: 7 })); k.at(0, .02, -.235, () => { box(k, .15, .03, .07, { b: .006 }); k.at(0, .014, -.03, () => lx(k, [[0, -.075], [.017, -.075], [.017, .075], [0, .075]], { n: 7, m: 'metal' })) }) })
    k.at(.56, .025, -.36, () => { box(k, .24, .05, .13, { b: .012 }); k.at(0, .02, -.03, () => lx(k, [[0, -.12], [.028, -.12], [.028, .12], [0, .12]], { n: 8, m: 'metal' })) })
    k.one(() => { for (const [x, z] of [[.7, -.2], [.7, -.02], [.62, .16], [.5, .29], [.3, .37], [.1, .37], [.7, -.3], [.92, .3], [.92, .12], [.92, -.06], [.62, .5], [.4, .5], [.15, .5], [1.05, .42], [.86, .44]]) k.at(x, x > .8 || z > .45 ? 0 : .022, z, () => bolt(k, .02)) })
  }) })
  k.mirror(() => { put(k, [.56, .78, -3.24], [0, -.66, -.75], () => { k.plate([[-.08, -.13], [.08, -.13], [.06, .12], [-.06, .12]], .02, { b: .006 }); A.prism(k, [[-.09, .02], [-.09, .09], [.02, .15], [.12, .14], [.12, .11], [.03, .09], [.03, .02]], { w: .055, b: .01 }) }) })
  if (lock) at(k, onBack(0, 1.2), () => { for (const s of [1, -1]) { pipe(k, [[s * .27, .06, .36], [s * .06, .085, -.14]], .02, 'main', 6); k.at(s * .27, .04, .37, () => box(k, .09, .06, .09, { b: .01 })) } pipe(k, [[-.17, .068, .14], [.17, .068, .14]], .014, 'main', 5); k.at(0, .085, -.24, () => k.lathe([[.075, -.025], [.115, -.025], [.115, .025], [.075, .025], [.075, -.025]], { n: 16, hi: [2] })) })
  if (cable) { const P = [[-.42, .05, .54], [-.66, .05, .4], [-.84, .05, .08], [-.8, .05, -.26], [-.52, .06, -.52], [-.1, .07, -.63], [.36, .07, -.6], [.74, .06, -.36], [.86, .05, .02], [.7, .05, .36], [.44, .05, .54]]; at(k, onBack(0, 1.2), () => { k.tube(P, .017, { n: 5, m: 'frame', step: 3 }); for (const s of [1, -1]) k.at(s * .33, .05, .55, () => k.tube([[s * .1, 0, 0], [s * .02, 0, .045], [-s * .06, 0, .03], [-s * .06, 0, -.03], [s * .02, 0, -.045], [s * .1, 0, 0]], .016, { n: 5, m: 'metal', step: 2 })) }) }
}
/** A fuel drum along the upper edge of the hull, its front end at z, l long, on two saddles. */
export function isDrum(k, s, z, l = 1, { x = 1.345, y = 1.585, r = .185 } = {}) {
  k.at(s * x, y, z - l, () => {
    lz(k, [[0, .025], [r - .022, .025], [r - .02, 0], [r, .005], [r, l - .005], [r - .02, l], [r - .022, l - .025], [0, l - .025]], { n: 18, hi: [2, 4] }); k.one(() => { for (const q of [.22, .78]) lz(k, [[r, q * l - .017], [r + .009, q * l - .015], [r + .009, q * l + .015], [r, q * l + .017]], { n: 18, m: 'main' }) })
    for (const e of [.022, l - .022]) k.at(0, .01, e, () => box(k, .13, .022, .03, { m: 'frame', b: 0 })); k.at(0, r - .004, l * .5, () => k.lathe([[.036, 0], [.036, .016], [0, .024]], { n: 9 })); k.one(() => { for (const q of [.22, .78]) k.at(-s * .035, -r * .98, q * l, () => box(k, .3, .025, .045, { b: 0 }), [0, 0, s * -1.05]) })
  })
}

/** The flat can that hangs on the right wall of the hull just before the front drum: its narrow side at the wall, its broad side to the front. z: its middle. */
export function isCan(k, z, { y = 1.57 } = {}) {
  at(k, onSide(-1, y, z), () => k.at(0, .135, -.155, () => { k.plate(A.oblong(.13, .25, .052, 4), .29, { b: .006 }); k.at(0, .288, 0, () => k.plate(A.oblong(.142, .262, .056, 4), .02, { b: .005 })); k.at(0, .1, -.127, () => box(k, .05, .05, .01, { m: 'frame', b: 0 })) }, [PI / 2, 0, 0]))
}

// ================================================================ the turret of the IS-2 and IS-1
// Its frame: y = 0 is the roof of the hull, z = 0 the middle of the turret ring.
export const ISWALL = [
  [.02, [[0, .98], [.46, .97], [.7, .72], [.87, .3], [.92, -.18], [.86, -.68], [.54, -1.08], [0, -1.2]]],
  [.1, [[0, 1.05], [.56, 1.04], [.76, .77], [.94, .3], [.985, -.2], [.92, -.78], [.6, -1.22], [0, -1.33]]],
  [.3, [[0, 1.09], [.64, 1.07], [.8, .8], [.955, .33], [1.0, -.2], [.94, -.8], [.63, -1.27], [0, -1.4]]],
  [.46, [[0, 1.08], [.6, 1.06], [.74, .79], [.88, .32], [.92, -.2], [.87, -.78], [.59, -1.22], [0, -1.345]]],
  [.79, [[0, .96], [.47, .95], [.54, .7], [.63, .28], [.665, -.2], [.65, -.72], [.44, -1.03], [0, -1.13]]],
]
/** The cast turret: a long egg with a flat roof plate, the joint of the front casting, rails for riders in two rows, hooks, plugs. Returns the id of its wall. */
export function isTurret(k) {
  k.lathe([[1.04, -.002], [1.04, .03], [.98, .045]], { n: 30, m: 'main' }); k.lathe([[.9, 0], [.9, .06]], { n: 28, m: 'frame' })
  A.shell(k, ISWALL.map(([y, P]) => A.slice(P, y)), { soft: true, b: 0 }); const id = k.piece, on = (s, a, y, fn, up) => onSlices(k, ISWALL, s, a, y, fn, up)
  k.at(0, .784, 0, () => k.plate(both(ISWALL[4][1].map(([x, z]) => [x * .985, z * .99])), .022, { b: .007 })); seam(k, [.56, .806, .5], [-.56, .806, .5], [0, 1, 0], .01)
  k.mirror(() => {
    // the round ends of the front casting beside the mantlet
    k.at(0, .4, .98, () => lx(k, [[.4, .36], [.402, .42], [.395, .5], [.36, .585], [.29, .65], [.17, .69], [0, .7]], { n: 26, soft: true }))
  })
  for (const s of [1, -1]) {
    const rail = (a, y, l) => on(s, a, y, () => k.tube([[-l / 2, -.01, 0], [-l / 2 + .01, .045, 0], [-l / 2 + .035, .055, 0], [l / 2 - .035, .055, 0], [l / 2 - .01, .045, 0], [l / 2, -.01, 0]], .012, { n: 5, step: 1 }))
    const hook = () => { k.at(0, .03, 0, () => A.prism(k, [[-.06, -.03], [-.05, .02], [0, .055], [.05, .03], [.055, -.005], [.03, .01], [.0, .015], [-.02, -.03]], { w: .035, b: .006 })) }
    rail(4.45, .7, .34); rail(5.5, .7, .36); rail(3.75, .13, .4); rail(5.0, .13, .4); rail(6.0, .13, .34)
    on(s, 1.75, .62, hook); on(s, 6.35, .6, hook); on(s, 3.75, .42, () => k.lathe([[.046, 0], [.042, .012], [.024, .016], [.022, .03], [0, .036]], { n: 10 })); put(k, [s * .7, .4, .98], [s, .1, 0], () => k.lathe([[.05, -.03], [.045, .008], [0, .014]], { n: 12 })); put(k, [s * .6, .62, 1.12], [s * .7, .7, .2], hook)
  }
  // the machine gun in the back, a little left of the middle
  onSlices(k, ISWALL, 1, 6.85, .46, () => { k.lathe([[.2, -.05], [.2, .012], [.185, .026], [.14, .03]], { n: 22, hi: [1] }); k.at(0, .024, 0, () => boltRing(k, 8, .162, .014)); k.lathe([[.135, .02], [.128, .07], [.096, .115], [.048, .134], [0, .136]], { n: 18, soft: true }); k.at(0, .1, 0, () => k.lathe([[.022, 0], [.02, .16], [0, .16]], { n: 7, m: 'frame' })) })
  return id
}
/** The commander's cupola: a cast dome with six slits, a turning ring with a flat lid of two halves and a periscope. */
export function isCupola(k) {
  k.lathe([[.45, -.05], [.44, .02], [.425, .1], [.39, .175], [.33, .225], [.3, .235]], { n: 26, soft: true }); k.one(() => ring(6, a => k.at(0, .1, 0, () => k.at(0, 0, .424, () => { brick(k, .2, .028, .03, { m: 'ink' }) }), [0, a, 0]), PI / 6))
  k.lathe([[.32, .22], [.32, .25], [.31, .258], [.265, .258]], { n: 24, hi: [1] }); k.lathe([[.262, .24], [.262, .262], [.252, .272], [0, .276]], { n: 22, hi: [1] }); k.at(.0, .276, .08, () => { k.lathe([[.06, 0], [.06, .02], [0, .024]], { n: 10 }); k.at(0, .015, 0, () => box(k, .1, .05, .08, { b: .01 })) }); seam(k, [-.25, .273, -.03], [.25, .273, -.03], [0, 1, 0], .012)
}
/** What stands on the roof: the cupola on the left, the loader's round lid on the right with its spring rod, the dome of the fan, two turning periscopes. gun: draws the machine gun on the cupola's ring. */
export function isRoof(k, { gun } = {}) {
  k.at(.27, .8, -.52, () => { isCupola(k); if (gun) k.at(0, .27, .29, () => gun(k)) })
  k.at(-.33, .806, -.38, () => { k.lathe([[.275, 0], [.275, .006], [.262, .012]], { n: 24 }); k.lathe([[.258, 0], [.258, .026], [.246, .034], [0, .037]], { n: 24, hi: [1] }); k.at(0, .04, .16, () => box(k, .15, .035, .13, { b: .008 })); pipe(k, [[.08, .06, .25], [.33, .06, .2]], .016, 'main', 6); kit(k, [0, .034, -.08], [0, 1, 0], () => A.handle(k, .22, .06)) })
  k.at(-.02, .806, .33, () => { k.lathe([[.18, 0], [.18, .014], [.165, .022], [.155, .022]], { n: 20, hi: [1] }); k.lathe([[.15, .02], [.135, .05], [.09, .075], [.04, .086], [0, .088]], { n: 18, soft: true }) })
  for (const [x, z] of [[.33, .22], [-.36, .26]]) k.at(x, .806, z, () => { k.lathe([[.085, 0], [.085, .014], [.07, .02], [.07, .07], [.06, .08], [0, .082]], { n: 14, hi: [1, 3] }); k.at(0, .05, .066, () => box(k, .09, .036, .02, { m: 'glass', b: 0 })) }); k.at(.55, .806, -.05, () => { k.lathe([[.05, 0], [.05, .05], [.035, .055], [.03, .02]], { n: 10 }); k.lathe([[.012, .02], [.01, .12], [.005, .16], [.0035, .85], [0, .85]], { n: 5, m: 'frame' }) })
  // the sheet over the gap of the mantlet
  A.prism(k, [[.93, .815], [1.18, .825], [1.42, .77], [1.42, .755], [1.18, .81], [.93, .8]].map(([z, y]) => [z, y, .5]), { b: .003 }); k.one(() => { for (const x of [-.42, -.21, 0, .21, .42]) k.at(x, .815, .98, () => bolt(k, .013)) })
}
/** The heavy DShK on its ring mount: held at the pivot over y = 0, it looks along +Z. tip: how far it points up. */
export function isDshk(k, { tip = .0 } = {}) {
  k.lathe([[.07, 0], [.07, .02], [.045, .03], [.04, .12], [0, .12]], { n: 10 }); for (const x of [-.075, .075]) k.at(x, .17, 0, () => box(k, .02, .16, .09, { b: .004 })); k.at(0, .1, 0, () => box(k, .18, .04, .1, { b: .008 }))
  k.at(0, .245, 0, () => {
    k.at(0, 0, -.1, () => { box(k, .085, .1, .46, { m: 'frame', b: .012 }); k.at(0, .055, .1, () => box(k, .11, .04, .22, { m: 'frame', b: .01 })) }); k.at(0, -.1, .05, () => lz(k, [[0, -.12], [.036, -.12], [.036, .36], [.02, .38], [0, .38]], { n: 8, m: 'main' }))
    lz(k, [[0, .12], [.03, .12], [.032, .15], [.026, .16], [.03, .2], [.025, .21], [.029, .26], [.024, .27], [.028, .32], [.022, .33], [.021, .84], [.034, .87], [.036, .93], [.022, .95], [.018, .95]], { n: 9, m: 'frame' }); k.at(0, .05, .72, () => box(k, .012, .1, .02, { m: 'frame', b: 0 }))
    k.at(0, -.045, .16, () => lz(k, [[0, 0], [.014, 0], [.014, .5], [0, .5]], { n: 6, m: 'frame' })); for (const x of [-.05, .05]) k.at(x, .0, -.38, () => box(k, .02, .13, .025, { m: 'trim', b: 0 })); k.at(0, .1, -.3, () => box(k, .05, .16, .04, { m: 'frame', b: .008 }))
    k.at(.15, -.06, .0, () => { k.plate(A.oblong(.16, .3, .03), .0, { b: 0 }); k.at(0, -.09, 0, () => k.plate(A.oblong(.14, .3, .04), .2, { b: .016 })) }) }, [-tip, 0, 0])
}
/** The 122 mm D-25T in the wide mantlet of June 1944: a rounded casting between the cheeks, a flange with bolts, a short sleeve, the long barrel with its double brake. y = 0 is the bore, z = 0 the trunnions. tip: the end of the brake. */
export function gunD25(k, { tip = 4.62 } = {}) {
  const S = (x0, x1) => { const Q = [[-.06, .39], [.14, .4], [.3, .35], [.4, .25], [.445, .1], [.44, -.08], [.38, -.25], [.24, -.37], [.05, -.42], [-.06, -.42]]; skin(k, [Q.map(([z, y]) => [x0 + .02, y * .96, z * .95]), Q.map(([z, y]) => [x0, y, z]), Q.map(([z, y]) => [x1, y, z]), Q.map(([z, y]) => [x1 - .02, y * .96, z * .95])], { soft: true }) }
  S(.405, -.405)
  // the flange that leans with the casting, the sleeve
  lz(k, [[.3, .36], [.265, .43], [.255, .47], [.24, .485], [.2, .485]], { n: 22, hi: [2] }); k.at(0, 0, .478, () => k.one(() => ring(6, a => k.at(Math.cos(a) * .215, Math.sin(a) * .215, 0, () => lz(k, [[.026, 0], [.024, .02], [0, .028]], { n: 6 })), PI / 6)))
  k.at(.3, .07, .385, () => { lz(k, [[.05, -.1], [.05, .014], [.035, .02]], { n: 10 }); lz(k, [[.036, .019], [0, .021]], { n: 9, m: 'ink' }) }); k.at(-.31, .03, .385, () => { lz(k, [[.04, -.1], [.04, .02], [.026, .026]], { n: 10 }); lz(k, [[.027, .025], [0, .027]], { n: 8, m: 'ink' }) }); for (const s of [1, -1]) put(k, [s * .28, .3, .345], [0, .75, .66], () => k.lathe([[.022, 0], [0, .014]], { n: 6 }))
  k.moving('recoil', [0, 0, .6], () => { A.barrel(k, [[.45, .16], [.6, .158], [.78, .15], [.8, .142], [2.4, .118], [tip - .62, .1], [tip - .6, .1]], { n: 18, open: false }); A.brake(k, tip - .62, .1, { form: 'double', R: .165, l: .62, bore: .062 }) })
}
/** A turret joint, its gun joint and the gun: trunnion = the bore above the trunnions in the frame of the turret. */
export function isMount(rig, trunnion, gun, tip) {
  const tur = rig.node(null, [0, IS.roof * M, IS.ring * M]), g = rig.node(tur, trunnion.map(v => v * M)); rig.main = { ...rig.add('main', g, k => real(k, () => gun(k))), mouth: [[0, 0, tip * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); return { tur, g }
}
/** White figures on the cast turret, h high, their middle at a (counted along ISWALL from the front) and y. Draw it outside of real(). */
export const isNumber = (k, text, s, a, y, h, id, len = .47) => wrapFigures(k, text, h * M, (u, v) => wallPoint(ISWALL, s, a + s * u / M / len, y + v / M).map((x, i) => (i ? x : x + s * .007) * M), { on: id, wide: h * .52 * M, w: h * .15 * M, gap: h * .2 * M })

// ================================================================ the casemate of the ISU-152 and ISU-122
/** Its outline from above, [x, z] of the left half from front to back, at the foot and at the roof: the front leans back 30 degrees, the sides 15, the back stands upright. */
export const ISCASE = [[1.2, [[0, 2.543], [1.076, 2.543], [1.456, 1.44], [1.3, -.398], [0, -.398]]], [2.254, [[0, 1.944], [.985, 1.944], [1.17, 1.408], [1.015, -.398], [0, -.398]]]]
/** Where the gun sits: its middle (right of the centre), the bore, the trunnions. */
export const ISGUN = [-.257, 1.8, 2.36]
/** A place on the front plate of the casemate (30 degrees) for put(). */
export const onCase = (x, y, d = 0) => [[x, y + d * .494, 2.543 - (y - 1.2) * .5683 + d * .869], [0, .494, .869]]
/** The same on the lower front plate of the welded hull. */
export const onWeld = (x, y, d = 0) => [[x, y - d * .541, 3.14 - (.885 - y) * .643 + d * .841], [0, -.541, .841]]
/** The hull behind the casemate with the welded nose of flat plates below it. */
export function isuHull(k) {
  isTub(k, [[2.56, 1.2], [2.85, 1.19], [3.2, .975], [3.14, .885], [2.87, .465]])
  A.shell(k, [A.slice([[0, -.36], [1.28, -.36], [1.3, -2.2], [1.27, -2.978], [0, -2.978]], 1.27), A.slice([[0, -.36], [1.195, -.36], [1.195, -2.0], [1.17, -2.55], [0, -2.55]], 1.65)], { b: .014 })
  k.one(() => { seam(k, [-.78, 1.192, 2.835], [.78, 1.192, 2.835], [0, 1, .03], .012); for (const x of [-.2, .28]) at(k, [[x, 1.1, 3.0], [0, .85, .52]], () => box(k, .12, .014, .02, { b: 0 })) })
  // hooks, and the spare links: four in the middle, one beyond each hook
  for (const s of [1, -1]) at(k, onWeld(s * .47, .7), () => { k.plate([[-.07, -.13], [.07, -.13], [.055, .12], [-.055, .12]], .02, { b: .006 }); A.prism(k, [[.1, .02], [.09, .09], [-.02, .15], [-.13, .13], [-.12, .1], [-.03, .09], [-.03, .02]], { w: .055, b: .01 }) })
  at(k, onWeld(0, .7), () => { for (const x of [-.245, -.082, .082, .245, -.69, .69]) k.at(x, .025, 0, () => k.one(() => kit(k, [0, 0, 0], [0, 1, 0], () => isLink(k))), [0, PI / 2, PI]); for (const z of [-.2, .22]) for (const [x, w] of [[0, .7], [.69, .2], [-.69, .2]]) k.at(x, .055, z, () => box(k, w, .03, .035, { b: 0 })) })
}
/** The walls of the casemate with their weld seams, the driver's port, lamp, horn and plugs on the front, rails and tools on the sides, the flap in the back. Returns the id of the walls. */
export function isuCase(k) {
  A.shell(k, ISCASE.map(([y, P]) => A.slice(P, y)), { b: .016 }); const id = k.piece
  k.one(() => { for (const s of [1, -1]) for (const j of [1, 2]) { const [a, b] = ISCASE.map(([y, P]) => [s * P[j][0], y, P[j][1]]), n = j > 1 ? [s, .27, .06] : [s * .75, .35, .6]; seam(k, a, b, n, .02, 'main') } })
  // the front: port with its hood, the bent pipe of the wires, lamp and horn, two domed plugs
  at(k, onCase(.45, 1.42), () => { k.plate(A.oblong(.36, .25, .03), .012, { b: 0 }); k.at(0, .012, -.01, () => { k.plate(A.oblong(.29, .18, .035), .035, { b: .012 }); k.at(0, .036, -.02, () => dark(k, .14, .014)) }); k.at(0, .03, .125, () => box(k, .35, .045, .02, { b: 0 })) })
  at(k, onCase(.67, 1.4), () => pipe(k, [[0, .02, .2], [0, .02, -.08], [-.035, .02, -.15]], .013, 'main', 5))
  at(k, onCase(.86, 1.72), () => { box(k, .05, .06, .05, { b: 0 }) }); k.at(.86, 1.75, 2.36, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.lamp(k, .19, { foot: 0, cover: false }))); k.at(.79, 1.47, 2.48, () => { lz(k, [[0, -.09], [.04, -.08], [.04, -.02], [.066, 0], [.066, .025], [.052, .03], [0, .024]], { n: 12, hi: [4] }) })
  for (const [x, y] of [[.44, 1.95], [-.85, 1.93]]) at(k, onCase(x, y), () => k.lathe([[.046, -.01], [.044, .008], [.028, .022], [0, .026]], { n: 12 }))
  for (const s of [1, -1]) {
    const on = (a, y, fn, up) => onSlices(k, ISCASE, s, a, y, fn, up), u = z => 2 + (1.424 - z) / 1.82
    for (const z of [.91, .145]) on(u(z), 2.145, () => k.tube([[-.265, -.01, 0], [-.255, .045, 0], [-.225, .055, 0], [.225, .055, 0], [.255, .045, 0], [.265, -.01, 0]], .012, { n: 5, step: 1 }))
    // the rod with its knob in front, and what hangs behind it: a spade on the left, a pick and a bar on the right
    on(u(1.3), 2.06, () => { pipe(k, [[0, -.005, .2], [0, .04, .17], [0, .035, -.13]], .013, 'main', 5); k.at(0, .035, -.15, () => lx(k, [[0, -.05], [.03, -.05], [.03, .05], [0, .05]], { n: 8 })) })
    on(s > 0 ? u(.36) : u(.86), s > 0 ? 1.5 : 1.55, () => {
      if (s > 0) { const L = (x, m, r, l) => k.at(x, .035, 0, () => lx(k, [[0, 0], [r, 0], [r, l], [0, l]], { n: 7, m })); L(-.45, 'trim', .017, .62); k.at(.3, .03, 0, () => k.plate([[-.13, -.085], [.09, -.1], [.17, 0], [.09, .1], [-.13, .085]], .012, { m: 'frame', b: 0 })); for (const x of [-.3, .05]) k.at(x, .03, 0, () => box(k, .04, .05, .06, { b: 0 })) }
      else { beam(k, [-.42, .035, -.12], [.34, .035, .12], .036, .03, { m: 'trim', b: 0 }); beam(k, [.25, .04, .3], [.32, .05, .1], .045, .035, { m: 'frame', b: 0 }); beam(k, [.32, .05, .1], [.34, .04, -.12], .045, .035, { m: 'frame', b: 0 }); k.at(-.1, .03, -.02, () => box(k, .05, .05, .07, { b: 0 })) }
    })
  }
  onSlices(k, ISCASE, 1, 1.45, 1.52, () => { box(k, .13, .02, .24, { b: 0 }); for (const x of [-.06, .06]) k.at(x, .03, 0, () => box(k, .014, .05, .24, { b: 0 })) }); onSlices(k, ISCASE, -1, 1.55, 1.58, () => { k.at(0, .025, 0, () => box(k, .035, .02, .34, { m: 'frame', b: 0 })) })
  // the back wall: the lower half of the square flap on its thick hinge, a plug, a hook
  put(k, [.41, 2.12, -.398], [0, 0, -1], () => { k.plate(A.oblong(.64, .26, .03), .028, { b: .008 }); k.at(0, .05, -.17, () => { lx(k, [[0, -.36], [.03, -.36], [.03, .36], [0, .36]], { n: 8 }); for (const x of [-.16, .16]) { k.at(x, -.02, .03, () => box(k, .16, .02, .24, { b: 0 })); for (const d of [-.05, .05]) A.prism(k, [[-.02, -.02], [.14, -.02], [-.02, .05]], { w: .014, b: 0, x: x + d }) } }) })
  put(k, [-.33, 1.95, -.398], [0, 0, -1], () => { k.lathe([[.06, 0], [.055, .02], [.03, .03], [0, .032]], { n: 12 }) })
  return id
}
/** The roof: two round hatches of unequal place, the dome of the sight between them, the bolted plate over the gun, a bar across, a square flap at the back, aerial, vent, rail. gun: draws the machine gun over the right hatch. */
export function isuRoof(k, { gun } = {}) {
  const Y = 2.254, bolts = (a, b, n) => k.one(() => { for (let i = 0; i < n; i++) k.at(a[0] + (b[0] - a[0]) * i / (n - 1), Y, a[1] + (b[1] - a[1]) * i / (n - 1), () => bolt(k, .015)) })
  const eye = () => { k.lathe([[.075, 0], [.075, .014], [.06, .02], [.06, .075], [.05, .085], [0, .087]], { n: 12, hi: [1, 3] }); k.at(0, .055, .056, () => box(k, .08, .034, .02, { m: 'glass', b: 0 })) }
  const hatch = (x, z, r, a, halves) => k.at(x, Y, z, () => {
    k.lathe([[r, -.01], [r, .02], [r - .025, .045], [r - .03, .06], [r - .05, .06]], { n: 26, hi: [1, 3] }); k.lathe([[r - .045, .03], [r - .045, .062], [r - .06, .072], [0, .076]], { n: 24, hi: [1] })
    if (halves) seam(k, [-r + .06, .072, 0], [r - .06, .072, 0], [0, 1, 0], .012); k.at(.02, .072, r * .5, eye); for (const s of [1, -1]) k.at(s * r * .62, .08, 0, () => { box(k, .05, .03, .13, { b: 0 }) }); k.at(-.02, .076, -r * .5, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .05)))
  }, [0, a, 0])
  hatch(-.72, 1.286, .335, 0, true); hatch(.359, 1.425, .33, .2, false); if (gun) k.at(-.72, Y + .05, 1.286 + .27, () => gun(k))
  k.at(-.152, Y, 1.185, () => { k.lathe([[.2, 0], [.2, .012], [.185, .02]], { n: 20 }); k.lathe([[.18, .01], [.165, .06], [.12, .1], [.06, .118], [0, .122]], { n: 20, soft: true }); put(k, [0, .055, .176], [0, .35, .94], () => dark(k, .12, .035)) })
  k.at(ISGUN[0], Y, 1.87, () => { k.plate([[-.46, -.1], [.46, -.1], [.46, .075], [-.46, .075]], .026, { b: .006 }); k.one(() => { for (let i = 0; i < 5; i++) for (const z of [-.065, .045]) k.at(-.38 + i * .19, .026, z, () => bolt(k, .016)) }) })
  k.at(0, Y + .018, .657, () => { box(k, 1.96, .036, .05, { b: 0 }) }); for (const x of [-.75, -.2, .5]) k.at(x, Y + .04, .63, () => lx(k, [[0, -.12], [.02, -.12], [.02, .12], [0, .12]], { n: 6, m: 'metal' }))
  bolts([-1.0, .52], [-.95, -.3], 6); bolts([1.0, .52], [.95, -.3], 6); bolts([-.8, -.33], [0, -.33], 5)
  k.at(.41, Y, -.17, () => { k.plate(A.oblong(.64, .44, .03), .026, { b: .008 }); k.at(0, .035, .235, () => lx(k, [[0, -.34], [.022, -.34], [.022, .34], [0, .34]], { n: 7 })); k.at(.08, .026, .02, eye); for (const x of [-.2, .24]) k.at(x, .026, -.13, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .13, .05))) })
  pipe(k, [[-.05, Y + .075, -.36], [-.95, Y + .075, -.36]], .012, 'main', 5); for (const x of [-.12, -.5, -.88]) pipe(k, [[x, Y - .01, -.36], [x, Y + .075, -.36]], .01, 'main', 5)
  k.at(-.857, Y, 1.8, () => { k.lathe([[.075, 0], [.075, .018], [.05, .028], [.028, .04], [.026, .13], [.014, .15], [0, .15]], { n: 10, hi: [1] }); pipe(k, [[0, .14, 0], [0, .75, 0]], .008, 'frame', 4) }); k.at(.84, Y, 1.72, () => k.lathe([[.065, 0], [.065, .016], [.05, .026], [0, .03]], { n: 12, hi: [1] }))
}
/** The casting that is bolted to the front plate around the gun: a wide foot with bolts along both sides, round cheeks, a bent sheet on top that covers the gap. Its frame: x = 0 the middle of the gun, y and z as in the hull. */
export function isuCheeks(k) {
  at(k, onCase(0, 1.735), () => { k.plate(A.oblong(1.01, 1.17, .05), .034, { b: .01 }); k.mirror(() => k.one(() => { for (let i = 0; i < 8; i++) k.at(.476, .034, -.5 + i * .143, () => k.lathe([[.026, 0], [.024, .018], [0, .024]], { n: 6 })) })) })
  A.shell(k, [[1.24, 2.64], [1.34, 2.74], [1.5, 2.81], [1.7, 2.845], [1.9, 2.825], [2.05, 2.75], [2.15, 2.65], [2.205, 2.5], [2.225, 2.3]].map(([y, z]) => { const b = 2.543 - (y - 1.2) * .5683, q = t => z - t * (z - b); return A.slice([[0, z], [.33, q(.03)], [.41, q(.2)], [.445, q(.5)], [.455, q(.96)], [0, b]], y) }), { soft: true, b: 0 })
  k.mirror(() => put(k, [.45, 1.86, 2.38], [1, .1, 0], () => A.prism(k, [[-.05, -.02], [-.04, .025], [0, .055], [.05, .03], [.055, 0], [.02, .015], [-.01, -.02]], { w: .03, b: 0 })))
  const V = [[2.12, 2.262, 2.14], [2.5, 2.258, 2.48], [2.7, 2.232, 2.58]].map(([z, y, zs]) => [[-.46, y - .045, zs], [-.27, y, z], [.27, y, z], [.46, y - .045, zs], [.46, y - .067, zs], [.27, y - .022, z], [-.27, y - .022, z], [-.46, y - .067, zs]]); skin(k, V)
  for (const [z, d] of [[V[2], 1], [V[0], -1]]) { A.begin(k); for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) face(k, [z[a], z[b], z[7 - b], z[7 - a]], [0, 0, d]) }
}
/** The 152 mm ML-20S and its moving mask: the round upper part with two hooks, the heavy box below with six big bolts and a small bolted lid, the thick sleeve, the brake with ten slits a side. y = 0 is the bore, z = 0 the trunnions. tip: the end of the brake. */
export function gunML20(k, { tip = 3.43 } = {}) {
  A.shell(k, [[-.53, .6, .33], [-.5, .74, .385], [-.42, .81, .42], [-.28, .85, .435], [-.13, .83, .43], [-.03, .775, .42], [.025, .7, .4], [.055, .585, .4], [.1, .55, .415], [.2, .5, .425], [.3, .41, .43], [.38, .31, .43], [.42, .2, .42]].map(([y, z, w]) => A.slice([[0, z], [w * .72, z - .008], [w * .9, z - .045], [w * .985, z - .12], [w, z - .2], [w, .05], [0, .05]], y)), { soft: true, b: 0 })
  // the rim that slides over the casting behind it
  k.mirror(() => { const L = [[.17, .395], [.26, .325], [.34, .22], [.39, .08], [.4, -.08], [.365, -.24], [.3, -.38], [.22, -.49]]; skin(k, L.map(([z, y], i) => { const [a, b] = [L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * .04, (b[0] - a[0]) / l * .04]; return [[.4, y - n[1], z - n[0]], [.468, y - n[1], z - n[0]], [.468, y + n[1], z + n[0]], [.4, y + n[1], z + n[0]]] })) })
  const Bz = y => y > -.13 ? .82 - (y + .13) * .94 : y > -.28 ? .85 - (y + .28) * .2 : .85 + (y + .28) * .28
  k.mirror(() => { for (const [x, y] of [[.225, .0], [.32, -.09], [.32, -.31]]) k.at(x, y, y > -.05 ? .72 : Bz(y) - .02, () => lz(k, [[.034, 0], [.034, .025], [.022, .043], [0, .048]], { n: 8, hi: [1] })); put(k, [.36, .27, .4], [.35, .5, .8], () => A.prism(k, [[-.05, -.02], [-.04, .025], [0, .055], [.05, .03], [.055, 0], [.02, .015], [-.01, -.02]], { w: .03, b: 0 })) })
  k.at(0, -.21, .832, () => put(k, [0, 0, 0], [0, 0, 1], () => { k.plate(A.oblong(.46, .19, .03), .012, { m: 'ink', b: 0 }); k.at(0, .004, 0, () => { k.plate(A.oblong(.435, .165, .025), .016, { b: 0 }); k.loft([{ y: .014, p: rect(.36, .13) }, { y: .045, p: rect(.24, .05) }], { low: false }); k.one(() => { for (const x of [-.19, .19]) for (const z of [-.052, .052]) k.at(x, .016, z, () => bolt(k, .021)) }) }) }))
  k.at(-.3, .16, .52, () => { lz(k, [[.03, -.06], [.03, .006], [0, .008]], { n: 8, m: 'ink' }) })
  k.moving('recoil', [0, 0, .6], () => {
    A.barrel(k, [[.42, .165], [1.22, .16], [1.24, .138], [2.3, .128], [tip - .77, .124], [tip - .75, .124]], { n: 20, open: false })
    const R = .141, z = tip - .75; lz(k, [[.124, z], [R - .004, z + .012], [R, z + .03], [R, tip - .012], [R - .012, tip], [.09, tip]], { n: 20, hi: [1, 3] }); lz(k, [[.09, tip], [.078, tip - .1], [0, tip - .1]], { n: 14, m: 'ink' })
    k.one(() => { A.begin(k, 'ink'); for (const s of [0, PI]) for (let i = 0; i < 10; i++) { const a = tip - .075 - i * .046, r = R + .0025, P = j => { const q = s - .8 + j * .4; return [Math.cos(q) * r, Math.sin(q) * r] }; for (let j = 0; j < 4; j++) { const [p, q] = [P(j), P(j + 1)], m = s - .6 + j * .4; k.quad([...q, a], [...p, a], [...p, a - .022], [...q, a - .022], [Math.cos(m), Math.sin(m), 0]) } } })
  })
}
/** The towing cable of the gun carriers: from the left hook up over the edge of the deck and down to the right hook. */
export function isuCable(k) {
  k.tube([[.5, .84, -3.38], [.64, .97, -3.37], [.8, 1.2, -3.1], [.84, 1.45, -2.82], [.7, 1.63, -2.6], [.4, 1.69, -2.53], [-.4, 1.69, -2.53], [-.7, 1.63, -2.6], [-.84, 1.45, -2.82], [-.8, 1.2, -3.1], [-.64, .97, -3.37], [-.5, .84, -3.38]], .018, { n: 5, m: 'frame', step: 3 })
  for (const s of [1, -1]) k.at(s * .5, .82, -3.38, () => k.tube([[.03, .06, 0], [.045, 0, 0], [0, -.05, 0], [-.045, 0, 0], [-.03, .06, 0]], .02, { n: 5, m: 'metal', step: 2 }))
}
/** White figures on the sides of the casemate, h high, their middle at a (2 to 3 is the side behind the corner) and y. Draw it outside of real(). */
export const isuNumber = (k, text, s, a, y, h, id, len = 1.82) => wrapFigures(k, text, h * M, (u, v) => wallPoint(ISCASE, s, a + s * u / M / len, y + v / M).map(x => x * M), { on: id, wide: h * .46 * M, w: h * .13 * M, gap: h * .2 * M })

// ================================================================ the vehicles
/** Square letters by brush for the name of a tank, as lines in a box of 1 by 1. */
const NAME = (() => {
  const p = t => t.split(' ').map(l => l.split('-').map(q => [q[0] / 4, q[1] / 4])), O = p('00-40-44-04-00')
  return { О: O, Б: p('44-04-00-40-42-02'), Е: p('44-04-00-40 02-32'), В: p('00-04-34-32-02 32-42-40-00'), А: p('00-04-44-40 02-42'), Я: p('40-44-04-02-42 12-00'), П: p('00-04-44-40'), Д: p('00-10-14-34-30-40 10-30'), Р: p('00-04-44-42-02'), У: p('04-02-42 44-40-00'), Г: p('00-04-44') }
})()
/** IS-2, Chelyabinsk, the end of 1944: the straight cast nose, the wide mantlet, the heavy machine gun on the cupola and the clamp for the barrel on the back plate. The number is that of the tank in front of the Reichstag. */
models['su-is-2-1944'] = { family: 'su-is', real: true, paint: GREEN, build(rig) {
  isGear(rig)
  rig.add('body', null, k => real(k, () => {
    isTub(k); isUpper(k); isFront(k); isGuards(k); isDeck(k); isBack(k); for (const s of [1, -1]) { isDrum(k, s, -.67); isDrum(k, s, -1.7) } isCan(k, -.5)
    kit(k, [1.2, 1.285, 1.6], [0, 1, 0], () => A.bin(k, .3 * M, .17 * M, .8 * M, { straps: 0, lidH: .07 })); for (const s of [1, -1]) at(k, onSide(s, 1.5, .1, 0), () => pipe(k, [[-.3, 0, 0], [-.29, .05, 0], [-.26, .06, 0], [.26, .06, 0], [.29, .05, 0], [.3, 0, 0]], .012, 'main', 5))
  }))
  const { tur } = isMount(rig, [0, .4, 1.1], k => gunD25(k), 4.62)
  rig.add('turret', tur, k => { let id; real(k, () => { id = isTurret(k); isRoof(k, { gun: isDshk }) }); for (const s of [1, -1]) isNumber(k, '434', s, 2.72, .41, .35, id)
    // the name of that tank, "Fighting Girlfriend", in duller paint behind the number: known from the right side
    wrapFigures(k, 'БОЕВАЯ ПОДРУГА', .17 * M, (u, v) => wallPoint(ISWALL, -1, 4.55 - u / M / .575, .585 + v / M).map((x, i) => (i ? x : x - .007) * M), { on: id, m: 'metal', hand: NAME, wide: .068 * M, w: .019 * M, gap: .027 * M })
  })
  return { tur }
} }
/** ISU-152, Chelyabinsk, the winter of 1944 to 1945: the welded hull, late wheels, links on the nose, the heavy machine gun on the right hatch, a thick mask right of the middle. The number is that of a vehicle in Manchuria in August 1945. */
models['su-isu-152'] = { family: 'su-isu', real: true, paint: GREEN, build(rig) {
  isGear(rig)
  rig.add('body', null, k => { let id; real(k, () => {
    isuHull(k); isGuards(k, { props: [-.45, -2.45] }); isDeck(k); isBack(k, { lock: false, cable: false }); for (const s of [1, -1]) for (const z of [-.58, -1.64]) isDrum(k, s, z, 1.03, { x: 1.35, y: 1.6, r: .19 }); isCan(k, -.49, { y: 1.6 })
    id = isuCase(k); isuRoof(k, { gun: isDshk }); k.at(ISGUN[0], 0, 0, () => isuCheeks(k)); isuCable(k)
    k.at(1.36, 1.3, 1.95, () => k.one(() => { for (const x of [-.06, .06]) k.at(x, .035, 0, () => k.tube([[0, 0, .1], [-.05, 0, .04], [-.045, 0, -.05], [0, 0, -.09], [.045, 0, -.05], [.05, 0, .04], [0, 0, .1]], .02, { n: 5, m: 'main', step: 2 })) }), [0, .3, 0])
  }); for (const s of [1, -1]) isuNumber(k, '155', s, 2.72, 1.83, .3, id) })
  const g = rig.node(null, ISGUN.map(v => v * M)), tip = 3.43; rig.main = { ...rig.add('main', g, k => real(k, () => gunML20(k, { tip }))), mouth: [[0, 0, tip * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  return {}
} }
