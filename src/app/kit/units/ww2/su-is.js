// The IS family: hull, running gear, turret and casemate of the Soviet heavy tanks and gun carriers of 1943 to 1945.
// Everything is in METRES inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 the middle of the 6.77 m long hull. Measured from factory drawings and from photographs.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, painted, panel, pipe, put, real, seam } from './rolling.js'
import { both, rect } from '../../shape.js'
import { cross, dot, mean, skin, sub, unit } from '../../forms.js'
import { GREEN, KVAXLES, bolt, boltRing, dark, holes, kvGuards, kvIdler, kvLinks, kvRoller, kvSprocket, oneSide, onSlices, ridge, vanes, wallPoint } from './su-kv.js'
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
/** The walls of the casemate with their weld seams, the driver's port, lamp, horn and plugs on the front, rails and tools on the sides, the flap in the back. early: the tools of the first ISU-122, only a pick on the right, its handle low at the back. Returns the id of the walls. */
export function isuCase(k, { early = false } = {}) {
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
    if (early && s < 0) { const P = (z, y, d = .035) => { const q = wallPoint(ISCASE, -1, u(z), y); return [q[0] - d, y, z] }; beam(k, P(.5, 1.35), P(1.34, 1.62), .036, .032, { m: 'trim', b: 0 }); beam(k, P(1.24, 1.72), P(1.345, 1.61), .05, .04, { m: 'frame', b: 0 }); beam(k, P(1.345, 1.61), P(1.36, 1.33), .05, .04, { m: 'frame', b: 0 }); for (const z of [.72, 1.16]) put(k, P(z, 1.35 + (z - .5) * .321, .02), [-1, .27, 0], () => box(k, .05, .04, .07, { b: 0 })) }
    if (early) { if (s > 0) for (const z of [1.2, .32]) on(u(z), 1.33, () => box(k, .05, .05, .08, { b: 0 })) } else on(s > 0 ? u(.36) : u(.86), s > 0 ? 1.5 : 1.55, () => {
      if (s > 0) { const L = (x, m, r, l) => k.at(x, .035, 0, () => lx(k, [[0, 0], [r, 0], [r, l], [0, l]], { n: 7, m })); L(-.45, 'trim', .017, .62); k.at(.3, .03, 0, () => k.plate([[-.13, -.085], [.09, -.1], [.17, 0], [.09, .1], [-.13, .085]], .012, { m: 'frame', b: 0 })); for (const x of [-.3, .05]) k.at(x, .03, 0, () => box(k, .04, .05, .06, { b: 0 })) }
      else { beam(k, [-.42, .035, -.12], [.34, .035, .12], .036, .03, { m: 'trim', b: 0 }); beam(k, [.25, .04, .3], [.32, .05, .1], .045, .035, { m: 'frame', b: 0 }); beam(k, [.32, .05, .1], [.34, .04, -.12], .045, .035, { m: 'frame', b: 0 }); k.at(-.1, .03, -.02, () => box(k, .05, .05, .07, { b: 0 })) }
    })
  }
  if (!early) onSlices(k, ISCASE, 1, 1.45, 1.52, () => { box(k, .13, .02, .24, { b: 0 }); for (const x of [-.06, .06]) k.at(x, .03, 0, () => box(k, .014, .05, .24, { b: 0 })) }); if (!early) onSlices(k, ISCASE, -1, 1.55, 1.58, () => { k.at(0, .025, 0, () => box(k, .035, .02, .34, { m: 'frame', b: 0 })) })
  // the back wall: the lower half of the square flap on its thick hinge, a plug, a hook
  put(k, [.41, 2.12, -.398], [0, 0, -1], () => { k.plate(A.oblong(.64, .26, .03), .028, { b: .008 }); k.at(0, .05, -.17, () => { lx(k, [[0, -.36], [.03, -.36], [.03, .36], [0, .36]], { n: 8 }); for (const x of [-.16, .16]) { k.at(x, -.02, .03, () => box(k, .16, .02, .24, { b: 0 })); for (const d of [-.05, .05]) A.prism(k, [[-.02, -.02], [.14, -.02], [-.02, .05]], { w: .014, b: 0, x: x + d }) } }) })
  put(k, [-.33, 1.95, -.398], [0, 0, -1], () => { k.lathe([[.06, 0], [.055, .02], [.03, .03], [0, .032]], { n: 12 }) })
  return id
}
/** The roof: two round hatches of unequal place, the dome of the sight between them, the bolted plate over the gun, a bar across, a square flap at the back, aerial, vent, rail. gun: draws the machine gun over the right hatch. */
export function isuRoof(k, { gun, rail = [-.05, -.95] } = {}) {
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
  pipe(k, [[rail[0], Y + .075, -.36], [rail[1], Y + .075, -.36]], .012, 'main', 5); for (const x of rail[1] < -.9 ? [-.12, -.5, -.88] : [rail[0] - .01, rail[1] + .01]) pipe(k, [[x, Y - .01, -.36], [x, Y + .075, -.36]], .01, 'main', 5)
  k.at(-.857, Y, 1.8, () => { k.lathe([[.075, 0], [.075, .018], [.05, .028], [.028, .04], [.026, .13], [.014, .15], [0, .15]], { n: 10, hi: [1] }); pipe(k, [[0, .14, 0], [0, .75, 0]], .008, 'frame', 4) }); k.at(.84, Y, 1.72, () => k.lathe([[.065, 0], [.065, .016], [.05, .026], [0, .03]], { n: 12, hi: [1] }))
}
/** The casting that is bolted to the front plate around the gun: a wide foot with bolts along both sides, round cheeks, a bent sheet on top that covers the gap. Its frame: x = 0 the middle of the gun, y and z as in the hull. bolts: false leaves them out (SU-152). */
export function isuCheeks(k, { bolts = true } = {}) {
  at(k, onCase(0, 1.735), () => { k.plate(A.oblong(1.01, 1.17, .05), .034, { b: .01 }); if (bolts) k.mirror(() => k.one(() => { for (let i = 0; i < 8; i++) k.at(.476, .034, -.5 + i * .143, () => k.lathe([[.026, 0], [.024, .018], [0, .024]], { n: 6 })) })) })
  A.shell(k, [[1.24, 2.64], [1.34, 2.74], [1.5, 2.81], [1.7, 2.845], [1.9, 2.825], [2.05, 2.75], [2.15, 2.65], [2.205, 2.5], [2.225, 2.3]].map(([y, z]) => { const b = 2.543 - (y - 1.2) * .5683, q = t => z - t * (z - b); return A.slice([[0, z], [.33, q(.03)], [.41, q(.2)], [.445, q(.5)], [.455, q(.96)], [0, b]], y) }), { soft: true, b: 0 })
  k.mirror(() => put(k, [.45, 1.86, 2.38], [1, .1, 0], () => A.prism(k, [[-.05, -.02], [-.04, .025], [0, .055], [.05, .03], [.055, 0], [.02, .015], [-.01, -.02]], { w: .03, b: 0 })))
  const V = [[2.12, 2.262, 2.14], [2.5, 2.258, 2.48], [2.7, 2.232, 2.58]].map(([z, y, zs]) => [[-.46, y - .045, zs], [-.27, y, z], [.27, y, z], [.46, y - .045, zs], [.46, y - .067, zs], [.27, y - .022, z], [-.27, y - .022, z], [-.46, y - .067, zs]]); skin(k, V)
  for (const [z, d] of [[V[2], 1], [V[0], -1]]) { A.begin(k); for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) face(k, [z[a], z[b], z[7 - b], z[7 - a]], [0, 0, d]) }
}
/** The moving mask of the ISU-152 and ISU-122: the round upper part with two hooks, the heavy box below with six big bolts and a small bolted lid. y = 0 is the bore, z = 0 the trunnions. */
export function isuMask(k) {
  A.shell(k, [[-.53, .6, .33], [-.5, .74, .385], [-.42, .81, .42], [-.28, .85, .435], [-.13, .83, .43], [-.03, .775, .42], [.025, .7, .4], [.055, .585, .4], [.1, .55, .415], [.2, .5, .425], [.3, .41, .43], [.38, .31, .43], [.42, .2, .42]].map(([y, z, w]) => A.slice([[0, z], [w * .72, z - .008], [w * .9, z - .045], [w * .985, z - .12], [w, z - .2], [w, .05], [0, .05]], y)), { soft: true, b: 0 })
  // the rim that slides over the casting behind it
  k.mirror(() => { const L = [[.17, .395], [.26, .325], [.34, .22], [.39, .08], [.4, -.08], [.365, -.24], [.3, -.38], [.22, -.49]]; skin(k, L.map(([z, y], i) => { const [a, b] = [L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * .04, (b[0] - a[0]) / l * .04]; return [[.4, y - n[1], z - n[0]], [.468, y - n[1], z - n[0]], [.468, y + n[1], z + n[0]], [.4, y + n[1], z + n[0]]] })) })
  const Bz = y => y > -.13 ? .82 - (y + .13) * .94 : y > -.28 ? .85 - (y + .28) * .2 : .85 + (y + .28) * .28
  k.mirror(() => { for (const [x, y] of [[.225, .0], [.32, -.09], [.32, -.31]]) k.at(x, y, y > -.05 ? .72 : Bz(y) - .02, () => lz(k, [[.034, 0], [.034, .025], [.022, .043], [0, .048]], { n: 8, hi: [1] })); put(k, [.36, .27, .4], [.35, .5, .8], () => A.prism(k, [[-.05, -.02], [-.04, .025], [0, .055], [.05, .03], [.055, 0], [.02, .015], [-.01, -.02]], { w: .03, b: 0 })) })
  k.at(0, -.21, .832, () => put(k, [0, 0, 0], [0, 0, 1], () => { k.plate(A.oblong(.46, .19, .03), .012, { m: 'ink', b: 0 }); k.at(0, .004, 0, () => { k.plate(A.oblong(.435, .165, .025), .016, { b: 0 }); k.loft([{ y: .014, p: rect(.36, .13) }, { y: .045, p: rect(.24, .05) }], { low: false }); k.one(() => { for (const x of [-.19, .19]) for (const z of [-.052, .052]) k.at(x, .016, z, () => bolt(k, .021)) }) }) }))
  k.at(-.3, .16, .52, () => { lz(k, [[.03, -.06], [.03, .006], [0, .008]], { n: 8, m: 'ink' }) })
}
/** The 152 mm ML-20S in this mask: the thick sleeve, the brake with ten slits a side. tip: the end of the brake. */
export function gunML20(k, { tip = 3.43 } = {}) {
  isuMask(k)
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

// ================================================================ the stepped hull and the first turret: IS-85 and IS-2 of the winter of 1943 to 1944
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
/** A skin over a net of points: rows with equally many [x, y, z]. from: a point inside it. Corners are round where the faces meet at a small angle and sharp above it; a row that ends where it began is closed. */
const cloth = (k, R, from, { m = 'main', sharp = .77 } = {}) => {
  const J = R[0].length - 1, loop = Math.hypot(...sub(R[0][0], R[0][J])) < 1e-6 && Math.hypot(...sub(R[R.length - 1][0], R[R.length - 1][J])) < 1e-6; let out = 0
  const F = R.slice(0, -1).map((r, i) => r.slice(0, -1).map((a, j) => { const P = [a, r[j + 1], R[i + 1][j + 1], R[i + 1][j]], n = cross(sub(P[2], P[0]), sub(P[3], P[1])); out += dot(n, sub(mean(P), from)); return { P, n: Math.hypot(...n) < 1e-9 ? null : unit(n) } })), s = out < 0 ? -1 : 1
  for (const f of F.flat()) if (f.n) f.n = f.n.map(x => x * s)
  const N = (i, j, n) => { let v = [0, 0, 0]; for (const a of [i - 1, i]) for (const b of [j - 1, j]) { const f = F[a]?.[loop ? (b + J) % J : b]; if (f?.n && dot(f.n, n) > sharp) v = v.map((x, q) => x + f.n[q]) } return unit(v) }
  A.begin(k, m); F.forEach((r, i) => r.forEach((f, j) => { if (!f.n) return; const W = [N(i, j, f.n), N(i, j + 1, f.n), N(i + 1, j + 1, f.n), N(i + 1, j, f.n)]; if (s > 0) k.quad(...f.P, W); else k.quad(...[...f.P].reverse(), W.reverse()) })); return k.piece
}
/** A closed ring from a left half outline [x, z, y?] at height y. */
const round = (half, y) => { const H = half.map(([x, z, h = y]) => [x, h, z]); return [...H, ...[...H].reverse().slice(1).map(([x, h, z]) => [-x, h, z])] }
/** The upper hull from above, [x, z] of the left half: its foot at 1.27 and its roof at 1.65. Driver's plate, cheek, the bent side, the straight side, the back. */
export const ISSTEP = [[[0, 2.358], [.43, 2.358], [.7, 2.03], [.86, 1.85], [1, 1.62], [1.157, 1.31], [1.25, 1.06], [1.3, .85], [1.3, -2.2], [1.27, -2.985], [0, -2.985]], [[0, 2.145], [.33, 2.145], [.55, 1.88], [.78, 1.56], [.9, 1.37], [1.06, 1.08], [1.145, .87], [1.195, .6], [1.195, -2], [1.17, -2.55], [0, -2.55]]]
/** A place on the driver's plate (30 degrees) for put(). */
export const onStep = (x, y, d = 0) => [[x, y + d * .489, 2.145 + (1.65 - y) * .561 + d * .872], [0, .489, .872]]
/** The cast nose from y 1.14 down to the floor, round over the front edge; top: the rows above it, [edge, crease] of the left side as [x, y, z]. */
const castNose = (k, top) => cloth(k, [...top, [[.79, 1.075, 2.87], [.64, 1.138, 2.87]], [[.79, 1.042, 3.02], [.67, 1.068, 3.05]], [[.79, 1.01, 3.08], [.69, 1.03, 3.115]], [[.79, .965, 3.12], [.705, .975, 3.155]], [[.79, .915, 3.12], [.71, .915, 3.145]], [[.79, .465, 2.862], [.72, .465, 2.886]]].map(([e, c]) => [e, c, [0, c[1], c[2]], [-c[0], c[1], c[2]], [-e[0], e[1], e[2]]]), [0, .9, 2.3], { sharp: .55 })
/** The cast bow with its step: the flat nose, round over the front edge, the driver's box with cheeks that run into the bent sides. */
export function isStepHull(k) {
  isTub(k, [[2.05, 1.272], [2.87, 1.05], [3.02, 1.02], [3.07, .99], [3.1, .95], [3.095, .91], [2.85, .465]])
  castNose(k, [[[.79, 1.245, 2.0], [.42, 1.347, 2.33]], [[.79, 1.16, 2.45], [.53, 1.242, 2.6]]])
  cloth(k, [round(ISSTEP[0], 1.27), round(ISSTEP[1], 1.63), round(ISSTEP[1].map(([x, z]) => [x * .985, z > 0 ? z - .02 : z + .02]), 1.65)], [0, 1.4, 0], { sharp: .86 })
  k.at(0, 1.56, 0, () => k.plate(both(ISSTEP[1].map(([x, z]) => [x * .985, z > 0 ? z - .02 : z + .02])), .09, { b: 0 }))
  A.begin(k); face(k, [onStep(.325, 1.638, .003)[0], onStep(-.325, 1.638, .003)[0], onStep(-.412, 1.345, .003)[0], onStep(.412, 1.345, .003)[0]], [0, .489, .872])
  // the rough weld where the casting of the bow meets the bent side plates, the strip that holds the gutter of the shelf
  k.mirror(() => { const a = [.79, 1.625, 1.575], b = [.872, 1.3, 1.84]; seam(k, a, b, [.8, .25, .55], .008) })
}
/** The two hooks on the lower plate of a cast nose. */
const isHooks = k => {for (const s of [1, -1]) at(k, onChin(s * .44, .76, -.045), () => { k.plate([[-.07, -.13], [.07, -.13], [.055, .12], [-.055, .12]], .02, { b: .006 }); A.prism(k, [[.1, .02], [.09, .09], [-.02, .15], [-.13, .13], [-.12, .1], [-.03, .09], [-.03, .02]], { w: .055, b: .01 }) }) }
/** The sheets that close the gap between a cast nose and the mudguards. */
const isGaps = k => {k.mirror(() => { panel(k, [[.795, 1.29, 2.06], [.795, 1.28, 2.87], [.795, 1.05, 2.87], [.795, 1.22, 2.06]], { out: [-1, 0, 0], th: .01 }); panel(k, [[.8, 1.27, 2.9], [.8, 1.2, 3.24], [.8, .99, 3.33], [.71, 1.0, 3.16], [.72, 1.08, 3.05]], { out: [-.6, .5, .5], th: .01 }); k.one(() => { for (const z of [2.2, 2.4, 2.6, 2.8]) k.at(.84, 1.29, z, () => bolt(k, .013)) }) }) }
/** What the stepped bow carries: the driver's plug with its slit, two periscopes, lamp and horn on the right, the port of the fixed machine gun, two hooks, the strip across the nose. */
export function isStepFront(k) {
  at(k, onStep(0, 1.492), () => { k.plate(A.oblong(.332, .252, .05), .004, { m: 'ink', b: 0 }); k.loft([{ y: 0, p: A.oblong(.306, .226, .045) }, { y: .022, p: A.oblong(.3, .22, .045) }, { y: .05, p: A.oblong(.21, .11, .012) }], { low: false }); k.at(0, .029, -.072, () => put(k, [0, 0, 0], [0, .9, -.42], () => dark(k, .125, .011), [0, 1, 0])) })
  k.mirror(() => k.at(.19, 1.645, 2.06, () => { A.prism(k, [[-.09, 0], [.075, 0], [.08, .055], [.03, .085], [-.09, .07]], { w: .17, b: .01 }); put(k, [0, .032, .078], [0, 0, 1], () => dark(k, .12, .036, 'glass')) }))
  // lamp and horn stand on the nose in front of the right cheek
  k.at(-.43, 1.3, 2.44, () => { k.at(0, .05, -.02, () => box(k, .05, .16, .05, { b: 0 })); kit(k, [0, .122, 0], [0, 1, 0], () => A.lamp(k, .175, { foot: 0, cover: false })) })
  k.at(-.605, 1.405, 2.36, () => { lz(k, [[0, -.1], [.036, -.09], [.036, -.01], [.062, .01], [.062, .03], [.05, .038], [0, .03]], { n: 12, hi: [4] }); k.one(() => ring(6, a => k.at(Math.cos(a) * .032, Math.sin(a) * .032, .037, () => put(k, [0, 0, 0], [0, 0, 1], () => dark(k, .01, .028), [Math.cos(a), Math.sin(a), 0])))); k.at(0, -.07, -.02, () => box(k, .03, .1, .03, { b: 0 })) })
  put(k, [-.79, 1.47, 1.72], [-.5, .12, .86], () => { k.lathe([[.066, -.06], [.062, .012], [.046, .016]], { n: 14 }); k.lathe([[.046, .014], [0, .014]], { n: 12, m: 'ink' }); k.lathe([[.016, 0], [.016, .05], [0, .05]], { n: 7, m: 'metal' }) }); put(k, [-.92, 1.6, 1.42], [-.8, .27, .5], () => k.lathe([[.018, 0], [0, .003]], { n: 7, m: 'ink' }))
  isHooks(k); isGaps(k)
  panel(k, [[-.785, 1.05, 2.885], [-.785, 1.3, 2.885], [-.5, 1.285, 2.885], [-.38, 1.235, 2.885], [.38, 1.235, 2.885], [.5, 1.285, 2.885], [.785, 1.3, 2.885], [.785, 1.05, 2.885], [.64, 1.12, 2.885], [-.64, 1.12, 2.885]], { out: [0, 0, 1], th: .012 })
}
/** The wall of the first turret, [x, z, y] of its left half: the foot on the ring, the edge where it is widest (low in the middle, higher at both ends), the edge of the roof. */
const FOOT1 = [[0, .96], [.58, .96], [.66, .93], [.71, .82], [.83, .55], [.92, .27], [.955, 0], [.945, -.33], [.86, -.98], [.78, -1.07], [.62, -1.15], [.42, -1.21], [.25, -1.23], [0, -1.24]].map(([x, z]) => [x, .02, z])
const EDGE1 = [[0, 1.02, .22], [.6, 1.02, .22], [.7, 1, .21], [.76, .87, .195], [.88, .58, .155], [.99, .28, .115], [1.03, 0, .09], [1.02, -.35, .1], [.94, -1.09, .16], [.86, -1.2, .175], [.7, -1.31, .2], [.48, -1.41, .215], [.29, -1.46, .225], [0, -1.48, .23]].map(([x, z, y]) => [x, y, z])
const TOP1 = tilt => [[0, .9], [.55, .9], [.625, .86], [.66, .74], [.73, .42], [.79, .16], [.82, -.05], [.81, -.35], [.755, -.83], [.7, -.97], [.58, -1.05], [.44, -1.1], [.25, -1.145], [0, -1.16]].map(([x, z]) => [x, .755 - Math.max(0, z - .05) * tilt, z])
/** A point of that wall: s the side, a counts the corners from the front (0 to 13), y its height. */
export const wall1 = (s, a, y, tilt = .052) => { const T = TOP1(tilt), j = Math.min(12, Math.floor(a)), e = mix(EDGE1[j], EDGE1[j + 1], a - j), t = mix(T[j], T[j + 1], a - j), p = mix(e, t, (y - e[1]) / (t[1] - e[1])); return [p[0] * s, p[1], p[2]] }
/** Puts fn on it: Y points out of it, +Z up. d: this far off the wall. */
export const onWall1 = (k, s, a, y, fn, { tilt, d = 0 } = {}) => { const p = wall1(s, a, y, tilt), q = wall1(s, a + .05, y, tilt), r = wall1(s, a, y + .04, tilt); let n = unit(cross(sub(q, p), sub(r, p))); if (n[0] * s + (Math.abs(p[0]) < .3 ? -n[2] * 9 : 0) < 0) n = n.map(x => -x); if (fn) put(k, p.map((x, i) => x + n[i] * d), n, fn); return p.map((x, i) => x + n[i] * d) }
/** A towing or lifting hook of a cast turret, on y = 0. */
const isHook = k => k.at(0, .03, 0, () => A.prism(k, [[-.06, -.03], [-.05, .02], [0, .055], [.05, .03], [.055, -.005], [.03, .01], [0, .015], [-.02, -.03]], { w: .035, b: .006 }))
/** The first cast turret of the family (IS-85, and IS-2 until March 1944): round cheeks beside a narrow mantlet, a roof that falls to the front, rails in long pieces along its edge, the machine gun in the back. tilt: the fall of the front roof. bulge: [x, z, r] of the swelling under the cupola. Returns the id of its wall. */
export function isTurret1(k, { tilt = .052, bulge = [.42, -.54, .44] } = {}) {
  k.lathe([[1.04, -.002], [1.04, .03], [.98, .045]], { n: 28, m: 'main' })
  const T = TOP1(tilt), all = L => { const H = L.map(p => [...p]); return [...H, ...[...H].reverse().slice(1).map(([x, y, z]) => [-x, y, z])] }
  const low = FOOT1.map((p, i) => { const q = mix(p, EDGE1[i], .74); return [q[0], .02 + (EDGE1[i][1] - .02) * .36, q[2]] }), up = EDGE1.map((p, i) => { const q = mix(p, T[i], .1); return [q[0] * 1.008, q[1], q[2] * 1.006] }), rim = T.map(([x, y, z]) => [x * .985, y + .008, z > 0 ? z - .012 : z + .014])
  const id = cloth(k, [all(FOOT1), all(low), all(EDGE1), all(up), all(T), all(rim)], [0, .4, -.2], { sharp: .7 })
  for (const s of [1, -1]) cloth(k, [rim.map(([x, y, z]) => [x * s, y, z]), rim.map(([, y, z]) => [0, y, z])], [0, .2, 0])
  // the two roof plates and the joint between them, the joint of the front casting
  const q = (P, c) => P.filter(([, , z]) => (c ? z > .04 : z < .06)).map(([x, , z]) => [Math.max(0, x - .055), z > .8 ? z - .05 : z < -.9 ? z + .05 : z])
  k.at(0, .758, 0, () => k.plate(both([[0, .045], [.758, .045], ...q(rim.slice(6))]), .018, { b: .005 })); k.at(0, .758, .05, () => k.plate(both([...q(rim.slice(0, 6), 1).map(([x, z]) => [x, (z - .05) / Math.cos(tilt)]), [.758, .005]]), .018, { b: .005 }), [tilt, 0, 0]); seam(k, [.755, .776, .047], [-.755, .776, .047], [0, 1, 0], .014)
  const B = bulge; painted(k, id, () => k.at(B[0], 0, B[1], () => k.lathe([[B[2] + .065, .3], [B[2] + .04, .5], [B[2] + .012, .72], [B[2] - .01, .765], [B[2] - .05, .78]], { n: 26, soft: true })))
  // the round cheeks
  k.mirror(() => k.at(0, .385, 1.06, () => { lx(k, [[.35, .318], [.351, .42], [.338, .52], [.3, .6], [.235, .665], [.13, .712], [0, .728]], { n: 26, soft: true }); lx(k, [[.06, .318], [.35, .318]], { n: 12, m: 'frame' }) }))
  for (const s of [1, -1]) {
    const on = (a, y, fn) => onWall1(k, s, a, y, fn, { tilt }), line = (a, y0, y1) => { for (let i = 0; i < 4; i++) { const p = onWall1(k, s, a, y0 + (y1 - y0) * i / 4, null, { tilt, d: .001 }), r = onWall1(k, s, a, y0 + (y1 - y0) * (i + 1) / 4, null, { tilt, d: .001 }); seam(k, p, r, [s, .3, .3], .011) } }; line(3, .2, .7)
    // the long rail: it stands on four feet, its ends bend to the wall
    const P = []; for (let a = 6.1; a <= 12.75; a += .42) P.push(onWall1(k, s, a, .7, null, { tilt, d: s > 0 && a > 6.6 && a < 8.9 ? .085 : .055 })); k.tube([onWall1(k, s, 6.05, .7, null, { tilt }), ...P, onWall1(k, s, 12.82, .7, null, { tilt })], .013, { n: 5, step: 1 })
    for (const a of [7.1, 8.1, 9.7, 11.4]) pipe(k, [onWall1(k, s, a, .7, null, { tilt }), onWall1(k, s, a, .7, null, { tilt, d: s > 0 && a < 8.9 ? .085 : .055 })], .011, 'main', 5)
    on(3.4, .6, () => isHook(k)); put(k, [s * .645, .6, 1.13], [s * .62, .62, .42], () => isHook(k)); on(5.15, .46, () => k.lathe([[.05, 0], [.046, .01], [0, .014]], { n: 12 })); put(k, [s * .715, .34, 1.12], [s * .93, -.1, .25], () => k.lathe([[.045, -.03], [.04, .01], [0, .014]], { n: 12 }))
  }
  onWall1(k, -1, 12.99, .66, () => isHook(k), { tilt }); onWall1(k, 1, 11.05, .44, () => isBall(k), { tilt })
  return id
}
/** The ball of the machine gun in the back of the turret, with eight bolts; the barrel looks out along Y. */
export function isBall(k) {
  k.lathe([[.215, -.06], [.212, .03], [.2, .045], [.15, .048]], { n: 24, hi: [1] }); k.at(0, .044, 0, () => boltRing(k, 8, .172, .015)); k.lathe([[.14, .036], [.132, .085], [.1, .13], [.05, .15], [0, .152]], { n: 20, soft: true }); k.at(0, .11, 0, () => k.lathe([[.022, 0], [.02, .2], [0, .2]], { n: 7, m: 'frame' })); k.one(() => { for (const a of [.5, 2.1, 4.2]) k.at(Math.sin(a) * .05, .143, Math.cos(a) * .05, () => bolt(k, .013)) })
}
/** The roof of the first turret. at: places [x, z] of fan, periscope, hood, lid with its radius, rod [z, x0, x1], cupola, aerial. */
export function isRoof1(k, { tilt = .052, fan = [-.12, .33], eye = [-.42, .37], hood = [.42, .51], lid = [-.35, -.37, .224], rod = [-.108, -.48, .11], cupola = [.42, -.54], aerial = [.62, -.06], cover = .325, lobes = false } = {}) {
  const Y = z => .775 - Math.max(0, z - .05) * tilt, up = ([x, z], fn) => k.at(x, Y(z), z, fn, [z > .05 ? tilt : 0, 0, 0])
  k.at(cupola[0], .768, cupola[1], () => { isCupola(k); k.one(() => { for (const a of [.7, 2.44, 3.84, 5.58]) k.at(Math.sin(a) * .275, .262, Math.cos(a) * .275, () => box(k, .05, .03, .035, { b: 0 }), [0, a, 0]) }) })
  // the loader's lid; its spring is a rod in a tube beside it
  up(lid, () => { k.lathe([[lid[2] + .012, 0], [lid[2] + .012, .006], [lid[2], .01]], { n: 20, m: 'frame' }); k.lathe([[lid[2] - .004, 0], [lid[2] - .004, .022], [lid[2] - .014, .028], [0, .03]], { n: 22, hi: [1] }); k.at(-.08, .03, .02, () => k.lathe([[.018, 0], [0, .012]], { n: 6 })) })
  pipe(k, [[rod[1], .825, rod[0]], [rod[2], .825, rod[0]]], .019, 'main', 7); k.at(rod[1] + .04, .8, rod[0], () => box(k, .1, .07, .07, { b: .01 })); k.at(rod[1] + .05, .805, rod[0] - .08, () => box(k, .1, .03, .16, { b: .006 })); k.at(rod[2], .8, rod[0], () => box(k, .035, .06, .05, { b: .008 })); k.at(rod[1] - .02, .775, rod[0] + .03, () => k.lathe([[.026, 0], [.026, .05], [0, .058]], { n: 8 })); k.at(rod[2] - .03, .775, rod[0] + .045, () => bolt(k, .016)); k.at(rod[2] + .03, .775, rod[0] + .045, () => bolt(k, .016))
  up(fan, () => { k.lathe([[.15, 0], [.15, .03]], { n: 14, m: 'ink' }); const q = lobes ? .8 : 1; k.lathe([[.16 * q, .026], [.195 * q, .022], [.19 * q, .05], [.155 * q, .086], [.09 * q, .11], [0, .118]], { n: 20, soft: true }); k.one(() => ring(4, a => k.at(Math.sin(a) * .185, 0, Math.cos(a) * .185, () => box(k, lobes ? .1 : .05, .05, lobes ? .09 : .04, { b: 0 }), [0, a, 0]), lobes ? 0 : PI / 4)) })
  up(eye, () => { k.lathe([[.098, 0], [.098, .012], [.07, .018], [.07, .062], [.058, .072], [0, .074]], { n: 16, hi: [1, 3] }); boltRing(k, 6, .084, .01, 0); k.at(0, .05, .066, () => box(k, .09, .036, .018, { m: 'glass', b: 0 })) })
  up(hood, () => { k.lathe([[.11, 0], [.11, .012], [.078, .02]], { n: 16 }); k.at(0, .012, 0, () => boltRing(k, 6, .095, .01)); k.lathe([[.076, .01], [.076, .1], [.07, .135], [.05, .168], [.024, .184], [0, .188]], { n: 16, soft: true }); k.at(0, .1, .0705, () => { box(k, .07, .052, .02, { b: 0 }); put(k, [0, 0, .0105], [0, 0, 1], () => dark(k, .05, .032, 'glass')) }) })
  up(aerial, () => { k.lathe([[.072, 0], [.072, .02], [.052, .03], [.046, .05], [.03, .05], [.026, .02]], { n: 12 }); k.lathe([[.014, .02], [.014, .15], [.006, .17], [.0035, .95], [0, .95]], { n: 5, m: 'frame' }) })
  // the bent sheet over the gap above the mantlet
  const d = (x, z) => [z, x - .012 - (tilt - .052) * .9]; bent(k, [d(.6, 1.395), d(.69, 1.32), d(.755, 1.19), d(.785, 1.05), d(.775, .9)], -cover, cover, .014, { soft: true, inner: 'frame' })
}
/** The narrow mask of the first turret, .63 m wide, and what is bolted to it: y = 0 is the bore, z = 0 the trunnions. tube: draws sleeve and barrel. f: how far its front stands out. */
export function isMask1(k, { f = .42, sight = .038, gun = .026 } = {}) {
  const Q = [[-.06, .32], [.1, .335], [.25, .31], [f - .06, .22], [f - .005, .1], [f, -.05], [f - .05, -.19], [.25, -.3], [.1, -.345], [-.06, -.345]], W = .312
  skin(k, [Q.map(([z, y]) => [W - .012, y * .97, z * .97]), Q.map(([z, y]) => [W, y, z]), Q.map(([z, y]) => [-W, y, z]), Q.map(([z, y]) => [-W + .012, y * .97, z * .97])], { soft: true }); for (const s of [1, -1]) { A.begin(k, 'main'); const c = [s * (W - .012), 0, .1]; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; face(k, [c, [s * (W - .012), p[1] * .97, p[0] * .97], [s * (W - .012), q[1] * .97, q[0] * .97]], [s, 0, 0]) }) }
  const z = y => { for (let i = 1; i < Q.length; i++) if (Q[i][1] <= y) { const [a, b] = [Q[i - 1], Q[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) } return f }
  for (const [x, r] of [[-.245, gun], [.245, sight]]) k.at(x, .15, z(.15), () => { lz(k, [[r + .012, -.05], [r + .012, .006], [r, .009]], { n: 12 }); lz(k, [[r, .008], [0, .009]], { n: 10, m: 'ink' }) })
  for (const s of [1, -1]) put(k, [s * .135, .255, z(.255)], [0, .7, .7], () => k.lathe([[.02, -.01], [.018, .01], [0, .014]], { n: 6 }))
  // the flange with its four great bolts
  lz(k, [[.19, f - .05], [.19, f + .015], [.175, f + .03], [.13, f + .032]], { n: 24, hi: [1] }); k.one(() => ring(4, a => k.at(Math.cos(a) * .2, Math.sin(a) * .2, f - .03, () => { lz(k, [[.045, 0], [.045, .03], [.03, .045]], { n: 9 }); lz(k, [[.03, .03], [.028, .062], [0, .066]], { n: 6 }) }), PI / 4))
}
/** A piece of a turned wall with open sides: prof = [[r, z]...], the half angles a to both sides of up and of down, t thick. */
const jaw = (k, prof, a, t, n = 5) => { for (const s of [0, PI]) { const P = (r, z, i) => { const q = s - a + 2 * a * i / n; return [Math.sin(q) * r, Math.cos(q) * r, z] }, o = prof.map(([r, z]) => Array.from({ length: n + 1 }, (_, i) => P(r, z, i))), u = prof.map(([r, z]) => Array.from({ length: n + 1 }, (_, i) => P(r - t, z, i))), c = [0, 0, mean(prof.map(p => [0, 0, p[1]]))[2]]; cloth(k, o, c); cloth(k, u, mean(o.flat()), { m: 'frame' }); for (const i of [0, n]) cloth(k, prof.map((_, j) => [o[j][i], u[j][i]]), P(prof[0][0] - t / 2, c[2], n / 2)) } }
/** The first brake of the 122 mm gun, .63 m long: a sleeve with a clamp, a swelling with a window on each side, a smaller ring with a second one. z: where it begins. */
export function isBrake1(k, z, { bore = .061 } = {}) {
  lz(k, [[.088, z], [.116, z + .002], [.12, z + .012], [.12, z + .2], [.152, z + .258], [bore, z + .258]], { n: 20, hi: [1] }); lz(k, [[.12, z + .15], [.131, z + .154], [.131, z + .186], [.12, z + .19]], { n: 20 }); for (const s of [1, -1]) k.at(0, s * .138, z + .17, () => box(k, .06, .035, .03, { b: 0 }))
  jaw(k, [[.15, z + .25], [.172, z + .33], [.174, z + .36], [.168, z + .415]], .92, .05); lz(k, [[bore, z + .41], [.168, z + .412], [.14, z + .458], [.137, z + .475], [bore, z + .476]], { n: 20 })
  jaw(k, [[.137, z + .47], [.137, z + .605]], .9, .04); lz(k, [[bore, z + .6], [.137, z + .6], [.138, z + .622], [.13, z + .63], [bore, z + .63]], { n: 20, hi: [2] }); lz(k, [[bore, z + .63], [bore * .96, z + .52], [0, z + .52]], { n: 12, m: 'ink' })
}
/** The D-25T of the first IS-2 in the narrow mask. tip: the end of the brake. */
export function gunD25first(k, { tip = 4.72 } = {}) {
  isMask1(k, { f: .43 }); k.moving('recoil', [0, 0, .6], () => { lz(k, [[.155, .44], [.155, .6], [.148, .66], [.12, .665]], { n: 22, hi: [1] }); A.barrel(k, [[.6, .121], [1.1, .112], [1.9, .101], [3.6, .088], [tip - .63, .087]], { n: 18, open: false }); isBrake1(k, tip - .63) })
}
/** The 85 mm D-5T: a short sleeve, a thin plain barrel with a low ring at the muzzle. */
export function gunD5(k, { tip = 3.4 } = {}) {
  isMask1(k, { f: .39, sight: .03, gun: .03 }); k.moving('recoil', [0, 0, .5], () => { lz(k, [[.138, .4], [.138, .53], [.132, .56], [.1, .565], [.09, .59]], { n: 20, hi: [1] }); A.barrel(k, [[.56, .084], [1.0, .079], [2.2, .065], [tip - .115, .059], [tip - .11, .0665], [tip - .01, .0665], [tip, .061]], { n: 16, bore: .0425 }) })
}
/** The towing cable that hangs on both hooks of the back plate and runs over the edge of the deck. */
export function isLoop(k) {
  const q = (x, y, d = .045) => onBack(x, y, d)[0], L = [[.5, .73, -3.33], [.66, .8, -3.4], [.9, .93, -3.44], q(1.06, 1.08), q(1.12, 1.26), q(1.04, 1.44), q(.86, 1.585), [.62, 1.69, -2.56], [.25, 1.7, -2.53]], P = [...L, ...[...L].reverse().map(([x, y, z]) => [-x, y, z])]; k.tube(P, .0185, { n: 5, m: 'frame', step: 2 })
  k.mirror(() => { k.tube([[.66, .8, -3.4], [.78, .865, -3.425]], .03, { n: 6, m: 'metal' }); k.tube([[.66, .82, -3.41], [.55, .79, -3.37], [.49, .72, -3.33], [.53, .69, -3.33], [.62, .73, -3.37], [.68, .79, -3.405]], .018, { n: 5, m: 'metal', step: 2 }) })
}
/** Spare links on the lower back plate, one over the other, held by a strap. */
export const isSpare = k => put(k, [0, .69, -3.16], [0, -.66, -.75], () => { for (const z of [-.085, .085]) k.at(0, .025, z, () => k.one(() => kit(k, [0, 0, 0], [0, 1, 0], () => isLink(k)))); k.at(0, .06, 0, () => box(k, .05, .02, .42, { b: 0 })); k.one(() => { for (const z of [-.19, .19]) k.at(0, .05, z, () => bolt(k, .018)) }) }, [0, .75, -.66])
/** The rolled weather sheet on a front mudguard; s: the side. */
export function isSheet(k, s, [z0, z1] = [2.02, 2.84], [x, w] = [1.16, .34], h = .2) {
  const S = [[0, .7, .55], [.06, .93, .85], [.3, 1, 1], [.55, .97, .93], [.8, 1, .97], [.95, .9, .7], [1, .68, .4]]; k.at(s * x, 1.285, z0, () => { const R = S.map(([t, a, b]) => Array.from({ length: 10 }, (_, i) => { const q = i / 9 * PI; return [Math.cos(q) * w * a, Math.sin(q) * h * b + (i % 3 === 1 ? .008 : 0), t * (z1 - z0)] })); skin(k, R, { m: 'trim', soft: true }); k.one(() => { for (const t of [.3, .8]) k.tube(Array.from({ length: 7 }, (_, i) => { const q = i / 6 * PI; return [Math.cos(q) * w * 1.01, Math.sin(q) * h * 1.03 + .006, t * (z1 - z0)] }), .009, { n: 4, m: 'frame', step: 1 }) }) })
}
/** Two shackles that lie on a mudguard. */
export const isShackles = (k, [x, y, z], turn = .2) => k.at(x, y, z, () => k.one(() => { for (const s of [1, -1]) { k.at(0, .03, s * .095, () => { k.tube([[-.055, 0, -s * .07], [-.085, 0, 0], [-.06, 0, s * .075], [0, 0, s * .1], [.06, 0, s * .075], [.085, 0, 0], [.055, 0, -s * .07]], .02, { n: 6, step: 2 }); k.at(0, 0, -s * .065, () => lx(k, [[0, -.1], [.018, -.1], [.018, .1], [0, .1]], { n: 7, m: 'metal' })) }) } }), [0, turn, 0])

/** IS-2, Chelyabinsk, number 3124, January and February 1944, on trial near Moscow: the stepped bow, the first turret with its narrow mask, the first brake, two spare links on the back, no heavy machine gun and no clamp for the barrel yet. */
models['su-is-2-1943'] = { family: 'su-is', real: true, paint: GREEN, build(rig) {
  isGear(rig)
  rig.add('body', null, k => real(k, () => {
    isStepHull(k); isStepFront(k); isGuards(k, { props: [2.035, .148, -2.81] }); isDeck(k); isBack(k, { lock: false, cable: false }); isLoop(k); isSpare(k); for (const s of [1, -1]) { isDrum(k, s, -.53, 1.03); isDrum(k, s, -1.6, 1.03) } isSheet(k, 1)
  }))
  const { tur } = isMount(rig, [0, .385, 1.07], k => gunD25first(k), 4.72); rig.add('turret', tur, k => real(k, () => { isTurret1(k); isRoof1(k) }))
  return { tur }
} }
/** IS-85, Chelyabinsk, the winter of 1943 to 1944, on trial in the snow (252 is cast into its cupola): the hull of the first IS-2, the turret with the steeper front roof, the thin 85 mm gun without a brake, a long box on the left shelf, two shackles on the right mudguard. */
models['su-is-1'] = { family: 'su-is', real: true, paint: GREEN, build(rig) {
  isGear(rig)
  rig.add('body', null, k => real(k, () => {
    isStepHull(k); isStepFront(k); isGuards(k, { props: [2.035, .148, -2.81] }); isDeck(k); isBack(k, { lock: false, cable: false }); isLoop(k); for (const s of [1, -1]) { isDrum(k, s, -.53, 1.03); isDrum(k, s, -1.6, 1.03) } isCan(k, -.33)
    k.at(1.41, 1.29, .72, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.bin(k, .18 * M, .17 * M, 1.02 * M, { straps: 0, lidH: .05 }))); isShackles(k, [-1.2, 1.3, 2.42])
  }))
  const roof = { tilt: .087, fan: [-.12, .43], eye: [-.42, .38], hood: [.41, .44], lid: [-.37, -.4, .235], rod: [-.12, -.5, .12], cupola: [.38, -.58], aerial: [.64, -.13], cover: .345, lobes: true }
  const { tur } = isMount(rig, [0, .385, 1.07], k => gunD5(k), 3.4); rig.add('turret', tur, k => real(k, () => { isTurret1(k, { tilt: .087, bulge: [.38, -.58, .44] }); isRoof1(k, roof) }))
  return { tur }
} }

// ================================================================ ISU-122
/** The hull behind the casemate with the cast nose of 1944 below it. */
export function isuCastHull(k) {
  isTub(k, [[2.4, 1.2], [2.87, 1.05], [3.02, 1.02], [3.07, .99], [3.1, .95], [3.095, .91], [2.85, .465]]); castNose(k, [[[.79, 1.2, 2.45], [.7, 1.262, 2.5]]])
  A.shell(k, [A.slice([[0, -.36], [1.28, -.36], [1.3, -2.2], [1.27, -2.978], [0, -2.978]], 1.27), A.slice([[0, -.36], [1.195, -.36], [1.195, -2.0], [1.17, -2.55], [0, -2.55]], 1.65)], { b: .014 }); isHooks(k); isGaps(k)
}
/** The 122 mm A-19S in the mask of the ISU-152: a sleeve, a long barrel that grows thinner, a low ring at the muzzle, no brake. */
export function gunA19(k, { tip = 4.07 } = {}) {
  isuMask(k); k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.42, .134], [1.33, .131], [1.37, .122], [1.375, .107], [2.4, .096], [tip - .25, .08], [tip - .24, .091], [tip - .012, .091], [tip, .084]], { n: 20, bore: .061 }))
}
/** A weather sheet rolled up tight, from z0 to z1 along a mudguard; r: how thick. */
export function isRoll(k, x, y, [z0, z1], r = .175) {
  k.at(x, y, z0, () => { const l = z1 - z0; lz(k, [[0, .03], [r * .5, .0], [r * .96, .01], [r, .05], [r * .97, l * .2], [r * 1.02, l * .5], [r * .97, l * .8], [r, l - .05], [r * .9, l], [r * .62, l - .02], [r * .58, l + .02], [r * .2, l - .01], [0, l - .03]], { n: 13, m: 'trim' }); k.one(() => { for (const t of [.2, .8]) lz(k, [[r * .97, l * t - .016], [r + .006, l * t - .014], [r + .006, l * t + .014], [r * .97, l * t + .016]], { n: 13, m: 'frame' }) }) })
}
/** ISU-122, Chelyabinsk, May or June of 1944, as photographed when it was new: the cast nose without links, two spare links on the back, the sheet rolled up on the right mudguard, no heavy machine gun yet, the long gun without a brake. */
models['su-isu-122'] = { family: 'su-isu', real: true, paint: GREEN, build(rig) {
  isGear(rig)
  rig.add('body', null, k => real(k, () => {
    isuCastHull(k); isGuards(k, { props: [-.45, -2.45] }); isDeck(k); isBack(k, { lock: false, cable: false }); isSpare(k); for (const s of [1, -1]) for (const z of [-.58, -1.63]) isDrum(k, s, z, 1.03, { x: 1.35, y: 1.6, r: .19 }); at(k, onSide(-1, 1.36, -.13), () => k.at(0, .1, -.06, () => { k.plate(A.oblong(.31, .17, .07, 4), .4, { b: .008 }); k.at(.05, .398, 0, () => k.lathe([[.04, 0], [.04, .025], [0, .03]], { n: 9 })); for (const y of [.09, .31]) k.at(0, y, 0, () => k.plate(A.oblong(.318, .178, .074, 4), .03, { m: 'frame', b: 0 })) }, [PI / 2, 0, 0]))
    isuCase(k, { early: true }); isuRoof(k, { rail: [-.22, -.75] }); k.at(ISGUN[0], 0, 0, () => isuCheeks(k)); isuCable(k); isRoll(k, -1.3, 1.47, [1.74, 2.86])
  }))
  const g = rig.node(null, ISGUN.map(v => v * M)), tip = 4.07; rig.main = { ...rig.add('main', g, k => real(k, () => gunA19(k, { tip }))), mouth: [[0, 0, tip * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  return {}
} }

// ================================================================ SU-152, on the hull of the KV-1S
// Measured with fitted cameras on photographs of both sides and of the front; the same frame as the hull of the KV: z = 0 the middle of its 6.75 m.
/** The light road wheel of the KV-1S: eight ribs from the hub to the rim, a round hole between each pair with a short rib on both sides of it, a wide hub cap with three bolts. */
export function kvsWheel(k) {
  const R = .3
  lx(k, [[R - .012, -.17], [R, -.16], [R, -.068], [.12, -.068]], { m: 'metal', n: 16 }); lx(k, [[0, -.165], [.288, -.165]], { m: 'frame', n: 10 }); lx(k, [[.1, -.07], [.1, .07]], { m: 'frame', n: 7 }); lx(k, [[.12, .068], [R, .068], [R, .158]], { m: 'metal', n: 20 })
  lx(k, [[R, .158], [.292, .168], [.274, .166], [.267, .112], [.1, .1]], { n: 20, hi: [1] }); vanes(k, 8, [.11, .166], [.272, .158], .1, .015); vanes(k, 8, [.165, .128], [.27, .154], .106, .012, PI / 8 * .62); vanes(k, 8, [.165, .128], [.27, .154], .106, .012, PI / 8 * 1.38); holes(k, 8, .212, .021, .1105, PI / 8, 6)
  lx(k, [[.118, .1], [.118, .166], [.106, .174], [.09, .176], [.055, .2], [0, .208]], { n: 14, hi: [1] }); k.one(() => { studs(k, 3, .07, .19, .012, .01, .5); studs(k, 1, 0, .205, .014, .012, 0, 'main', 6) })
}
/** The running gear of the KV-1S: the wheels above, rollers and drive wheel of the KV, a front wheel with six windows, links in one piece and in two by turns. */
export function kvsGear(rig) {
  const look = fn => k => real(k, () => fn(k)), up = .97; let out
  for (const s of [1, -1]) {
    const Z = KVAXLES.map(z => z + (s > 0 ? .125 : 0))
    out = A.gear(oneSide(rig, s), {
      half: 1.3 * M, w: .7 * M, pitch: .16 * M, in: .027 * M, link: kvLinks, sag: .018, road: [{ at: Z.map(z => z * M), y: .355 * M, r: .3 * M, look: look(kvsWheel) }],
      sprocket: { at: [-2.86 * M, .8 * M], r: .372 * M, look: look(kvSprocket) }, idler: { at: [2.95 * M, .845 * M], r: .355 * M, look: look(kvIdler) }, rollers: { at: [1.7, -.09, -1.8].map(z => [z * M, up * M]), r: .19 * M, look: look(k => kvRoller(k)) },
    })
    rig.add('drive', null, k => real(k, () => k.at(0, 0, 0, () => {
      for (const z of Z) {
        k.at(.9, .645, z + .4, () => { lx(k, [[.125, 0], [.125, .02], [.092, .03], [.092, .135], [0, .145]], { n: 10 }); k.one(() => studs(k, 3, .045, .143, .013, .01)) })
        beam(k, [1, .635, z + .36], [1.1, .37, z + .02], .07, .1, { b: 0 }); k.at(.95, .79, z + .02, () => { A.prism(k, [[-.075, -.12], [.075, -.12], [.075, .02], [.1, .1], [-.1, .1], [-.075, .02]], { w: .11, b: 0 }) })
      }
      for (const z of [1.7, -.09, -1.8]) k.at(.9, up, z, () => lx(k, [[.1, 0], [.09, .04], [.06, .06], [.055, .3]], { n: 10 }))
      k.at(.88, .845, 2.95, () => lx(k, [[.1, 0], [.09, .3]], { n: 10 })); k.at(.88, .8, -2.86, () => lx(k, [[.29, 0], [.29, .1], [.2, .16], [.18, .3]], { n: 18, hi: [1] })); beam(k, [.98, .85, 2.86], [.98, .87, 2.52], .06, .09)
    }, [0, 0, 0], [s, 1, 1])))
  }
  return out
}
/** A place on the lower front plate, on the sloped end of the deck and on the lower back of the KV-1S for put(). */
export const onKvNose = (x, y, d = 0) => [[x, y - d * .495, 3.345 - (1.05 - y) * .57 + d * .869], [0, -.495, .869]]
export const onKvEnd = (x, z, d = 0) => [[x, 1.655 + (z + 1.97) * .155 + d * .988, z - d * .153], [0, .988, -.153]]
/** A towing eye of the KV with its shackle, on y = 0. */
const kvEye = (k, hang = true) => {
  k.lathe([[.13, 0], [.12, .02], [.06, .026]], { n: 14 }); A.prism(k, [[-.055, 0], [.055, 0], [.06, .07], [.035, .115], [-.035, .115], [-.06, .07]], { w: .055, b: .01 }); k.at(0, .065, 0, () => lx(k, [[0, -.085], [.026, -.085], [.026, .085], [0, .085]], { n: 8, m: 'metal' }))
  if (hang) k.tube([[.062, .065, .03], [.064, .07, -.07], [.045, .075, -.16], [0, .078, -.195], [-.045, .075, -.16], [-.064, .07, -.07], [-.062, .065, .03]], .024, { n: 6, step: 2 })
}
/** The hull of the KV-1S behind and below the casemate: the wedge of the bow, the deck that falls away over the gears, the rounded back with the gap for the air under it. */
export function kvsHull(k) {
  A.prism(k, [[2.16, 1.6], [1.4, 1.655], [-1.97, 1.655], [-3.1, 1.48], [-3.25, 1.4], [-3.37, 1.28], [-3.41, 1.19], [-3.395, 1.155], [-3.27, 1.15], [-3.2, 1.25], [-3.03, 1.24], [-3.17, 1.06], [-3.25, .88], [-3.235, .7], [-3.16, .57], [-3.05, .49], [-2.9, .45], [2.73, .45], [2.91, .49], [3.1, .66], [3.33, 1.05], [3.356, 1.107], [3.335, 1.19], [3.26, 1.24], [2.325, 1.36]].map(([z, y]) => [z, y, .9]), { b: .012 })
  // the bent edge of the bow with its lip, the seam on the glacis
  at(k, onKvNose(0, 1.025), () => k.plate(rect(1.786, .15), .014, { b: .004 })); k.at(0, 1.12, 3.335, () => lx(k, [[0, -.9], [.055, -.9], [.055, .9], [0, .9]], { n: 12 })); seam(k, [-.84, 1.262, 3.17], [.84, 1.262, 3.17], [0, .99, .13], .01)
  for (const s of [1, -1]) at(k, onKvNose(s * .5, .82), () => kvEye(k))
  // the deck: engine lid with its dome, long nets, hoods of the exhausts, two round lids, the joint before the sloped end
  k.at(0, 1.655, -1.09, () => { k.plate(A.oblong(.84, .94, .08), .03, { b: .01 }); k.at(0, .03, 0, () => { k.lathe([[.32, 0], [.29, .035], [.18, .062], [.07, .07], [0, .07]], { n: 20, soft: true }); k.at(0, .066, 0, () => k.lathe([[.05, 0], [.05, .016], [0, .022]], { n: 9, hi: [1] })) }); for (const x of [-.24, .24]) k.at(x, .035, .45, () => box(k, .1, .04, .08, { b: .01 })) })
  k.mirror(() => {
    k.at(.65, 1.655, -1.09, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, .25 * M, .98 * M, { kind: 'mesh', n: 9, cross: 3, rim: .06, h: .08 })))
    k.at(.47, 1.655, -1.7, () => { k.plate(A.oblong(.3, .24, .05), .014, { b: .004 }); const R = (z, y, w, h) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2; return [Math.cos(a) * w, y + Math.sin(a) * h, z] }); skin(k, [R(.1, .02, .1, .03), R(.07, .06, .115, .055), R(-.02, .078, .12, .05), R(-.15, .08, .13, .045)], { soft: true }); put(k, [0, .08, -.151], [0, 0, -1], () => dark(k, .2, .05)) })
    at(k, onKvEnd(.42, -2.36), () => { k.lathe([[.27, 0], [.27, .01], [.262, .014]], { n: 24, m: 'frame' }); k.lathe([[.245, 0], [.245, .022], [.234, .03], [0, .032]], { n: 24, hi: [1] }); k.at(0, .03, 0, () => bolt(k, .026)); k.at(0, .012, .26, () => box(k, .16, .035, .06, { b: .008 })) })
    k.one(() => { for (let i = 0; i < 7; i++) k.at(.85, 1.655, -.62 - i * .19, () => bolt(k, .015)); for (let i = 0; i < 6; i++) at(k, onKvEnd(.85, -2.05 - i * .18), () => bolt(k, .015)); for (let i = 0; i < 4; i++) k.at(.12 + i * .2, 1.655, -1.93, () => bolt(k, .014)) }); k.at(.76, 1.65, -1.86, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07)))
  })
  seam(k, [-.89, 1.655, -1.965], [.89, 1.655, -1.965], [0, 1, 0], .012); at(k, onKvEnd(0, -3.04), () => seam(k, [-.89, 0, 0], [.89, 0, 0], [0, 1, 0], .01))
  // the back: the net in the gap, two eyes with shackles, a round plug
  put(k, [0, 1.2, -3.12], [0, -.2, -1], () => dark(k, 1.7, .1)); bent(k, [[-3.18, 1.02], [-3.27, 1.03], [-3.32, 1.08]].reverse(), -.86, .86, .012); k.mirror(() => put(k, [.52, .8, -3.243], [0, 0, -1], () => kvEye(k))); put(k, [.5, 1.02, -3.22], [0, .2, -1], () => k.lathe([[.07, 0], [.066, .012], [0, .016]], { n: 14 }))
}
/** The casemate of the SU-152, [x, z] of the left half at the foot and at the roof: the front leans back 29 degrees, the sides spread to a corner at z .9 and run in again to the back, which leans forward a little. */
export const SUCASE = [[1.36, [[0, 2.285], [1.145, 2.285], [1.48, .88], [1.12, -.49], [0, -.49]]], [2.15, [[0, 1.845], [.865, 1.845], [1.15, .9], [.82, -.37], [0, -.37]]]]
/** The gun: bore and trunnions. */
export const SUGUN = [-.257, 1.69, 2.202]
/** A place on the front plate and on the back wall of this casemate for put(). */
export const onSuCase = (x, y, d = 0) => [[x, y + d * .487, 2.285 - (y - 1.36) * .557 + d * .873], [0, .487, .873]]
export const onSuRear = (x, y, d = 0) => [[x, y + d * .15, -.37 - (2.15 - y) * .152 - d * .989], [0, .15, -.989]]
/** The walls with driver's plug, lamp, horn and plugs, a rail in two pieces along each side, the flap of the back. Returns the id of the walls. */
export function suCase(k) {
  A.shell(k, [A.slice(SUCASE[0][1].map(([x, z]) => [x, z]), 1.36), A.slice(SUCASE[1][1], 2.15)], { b: .012 }); const id = k.piece
  k.one(() => { for (const s of [1, -1]) for (const [j, n] of [[1, [s * .75, .4, .6]], [2, [s, .35, .05]], [3, [s * .7, .3, -.7]]]) { const [a, b] = SUCASE.map(([y, P]) => [s * P[j][0], y, P[j][1]]); seam(k, a, b, n, .02, 'main') } })
  at(k, onSuCase(.5, 1.475), () => { k.plate([[-.21, -.13], [.21, -.13], [.21, .12], [.17, .17], [-.17, .17], [-.21, .12]], .014, { b: .005 }); k.at(0, .014, -.03, () => { k.loft([{ y: 0, p: A.oblong(.29, .19, .02) }, { y: .018, p: A.oblong(.285, .185, .02) }, { y: .066, p: A.oblong(.17, .06, .01) }], { low: false }); put(k, [0, .044, -.061], [0, .8, -.6], () => dark(k, .13, .012), [0, .6, .8]) }); k.at(0, .03, .1, () => box(k, .3, .035, .02, { b: 0 })) })
  at(k, onSuCase(.86, 1.56), () => box(k, .05, .09, .05, { b: 0 })); k.at(.86, 1.6, 2.25, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.lamp(k, .185, { foot: 0, cover: false }))); k.at(.79, 1.42, 2.33, () => { lz(k, [[0, -.09], [.04, -.08], [.04, -.02], [.062, 0], [.062, .025], [.05, .032], [0, .024]], { n: 12, hi: [4] }) }); at(k, onSuCase(.45, 1.94), () => k.lathe([[.046, -.01], [.044, .008], [.028, .022], [0, .026]], { n: 12 })); at(k, onSuCase(-.8, 1.62), () => k.lathe([[.02, 0], [0, .012]], { n: 6 }))
  for (const s of [1, -1]) {
    const w = (a, y, d = 0) => { const p = wallPoint(SUCASE, s, a, y); return [p[0] + s * d, p[1], p[2]] }
    for (const [a, b] of [[1.07, 1.97], [2.05, 2.96]]) { const [p, q] = [w(a, 2.09, .075), w(b, 2.09, .075)]; pipe(k, [p, q], .012, 'main', 5); for (const t of [.02, .34, .66, .98]) pipe(k, [w(a + (b - a) * t, 2.1), w(a + (b - a) * t, 2.09, .075)], .009, 'main', 4) }
    // two bolted stirrups on the panel behind
    for (const a of [2.16, 2.9]) onSlices(k, SUCASE, s, a, 1.6, () => k.tube([[0, -.01, .07], [0, .04, .065], [0, .045, 0], [0, .04, -.065], [0, -.01, -.07]], .01, { n: 5, m: 'main', step: 1 }))
  }
  // the back wall: the lower half of the flap with its two hinges, a plug, the joint, a rail
  at(k, onSuRear(.22, 1.99), () => { k.plate(A.oblong(.58, .2, .03), .02, { b: .006 }); k.at(0, .04, -.13, () => { lx(k, [[0, -.33], [.026, -.33], [.026, .33], [0, .33]], { n: 8 }); for (const x of [-.14, .14]) { k.at(x, -.012, .06, () => box(k, .14, .02, .2, { b: 0 })); for (const d of [-.05, .05]) A.prism(k, [[-.02, -.02], [.12, -.02], [-.02, .05]], { w: .014, b: 0, x: x + d }) } }) }); at(k, onSuRear(-.5, 1.96), () => k.lathe([[.055, 0], [.05, .016], [.028, .026], [0, .028]], { n: 12 }))
  { const [p, q] = [onSuRear(-.06, 2.12, .07)[0], onSuRear(-.78, 2.12, .07)[0]]; pipe(k, [p, q], .011, 'main', 5); for (const x of [-.1, -.42, -.74]) pipe(k, [onSuRear(x, 2.11)[0], onSuRear(x, 2.12, .07)[0]], .009, 'main', 4) }
  return id
}
/** The roof: the tall hood of the periscope in front on the right, two round lids with their spring rods, a flap with a dome at the back, two periscopes, the strip across, aerial, bolts. */
export function suRoof(k) {
  const Y = 2.15, row = (a, b, n) => k.one(() => { for (let i = 0; i < n; i++) k.at(a[0] + (b[0] - a[0]) * i / (n - 1), Y, a[1] + (b[1] - a[1]) * i / (n - 1), () => bolt(k, .016)) })
  const hatch = (x, z, r0, rod) => { k.at(x, Y, z, () => { k.lathe([[r0 + .014, 0], [r0 + .014, .008], [r0, .012]], { n: 24, m: 'frame' }); k.lathe([[r0 - .004, 0], [r0 - .004, .026], [r0 - .016, .033], [0, .036]], { n: 26, hi: [1] }) }); const [a, b] = rod; pipe(k, [[a[0], Y + .05, a[1]], [b[0], Y + .05, b[1]]], .022, 'main', 7); for (const [p, l] of [[a, .05], [b, .05]]) k.at(p[0], Y + .025, p[1], () => box(k, .07, l, .08, { b: .008 })); beam(k, [a[0], Y + .04, a[1]], [x + (a[0] - x) * .35, Y + .045, z + (a[1] - z) * .35], .09, .025) }
  hatch(-.56, 1.13, .27, [[-.18, .62], [-.35, 1.3]]); hatch(.35, 1.28, .285, [[.1, .84], [-.2, 1.5]]); k.at(.47, Y + .034, 1.4, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .24, .07)))
  k.at(-.62, Y, 1.6, () => { k.lathe([[.115, 0], [.115, .012], [.085, .02]], { n: 16 }); k.at(0, .012, 0, () => boltRing(k, 6, .1, .01)); k.lathe([[.082, .01], [.082, .12], [.074, .165], [.052, .2], [.024, .218], [0, .222]], { n: 16, soft: true }); k.at(0, .12, .076, () => { box(k, .07, .06, .02, { b: 0 }); put(k, [0, 0, .0105], [0, 0, 1], () => dark(k, .045, .04)) }) })
  k.at(-.8, Y, 1.56, () => { k.lathe([[.075, 0], [.075, .016], [.05, .026], [.028, .04], [.026, .12], [.014, .14], [0, .14]], { n: 11, hi: [1] }); pipe(k, [[0, .13, 0], [0, .9, 0]], .007, 'frame', 4) })
  for (const [x, z, a] of [[-.77, .4, .35], [.79, .78, -.35]]) k.at(x, Y, z, () => { k.plate(A.oblong(.22, .17, .03), .014, { b: .004 }); k.at(0, .05, 0, () => lx(k, [[0, -.09], [.05, -.085], [.055, -.05], [.055, .085], [.045, .09], [0, .09]], { n: 11, hi: [3] })); put(k, [.0905, .05, 0], [1, 0, 0], () => dark(k, .05, .05)) }, [0, a, 0])
  k.at(0, Y, .63, () => box(k, 1.9, .03, .05, { b: 0 })); k.at(0, Y + .015, .63, () => k.one(() => { for (let i = 0; i < 8; i++) k.at(-.85 + i * .243, 0, 0, () => bolt(k, .016)) }))
  k.at(.44, Y, -.1, () => { k.plate(A.oblong(.67, .5, .03), .026, { b: .008 }); k.at(0, .035, .25, () => lx(k, [[0, -.33], [.022, -.33], [.022, .33], [0, .33]], { n: 7 })); k.at(.08, .026, -.02, () => { k.lathe([[.085, 0], [.085, .014], [.07, .02], [.06, .05], [.035, .068], [0, .074]], { n: 14, hi: [1] }) }); k.at(.08, .026, -.02, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .26, .1))); for (const x of [-.24, .26]) k.at(x, .03, -.18, () => box(k, .06, .04, .05, { b: 0 })) }); k.at(-.55, Y, -.25, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .24, .05)))
  row([-.78, 1.8], [.78, 1.8], 7); k.mirror(() => { row([.86, 1.68], [1.08, 1.0], 4); row([1.08, .75], [.8, -.25], 5) }); row([-.7, -.32], [.02, -.32], 4)
}
/** A towing cable from the shackle of the bow up over the mudguard and back along the foot of the casemate; s: the side. */
export function suCable(k, s) {
  const P = [[.5, .7, 3.27], [.53, .9, 3.33], [.68, 1.14, 3.4], [.86, 1.33, 3.26], [1.02, 1.395, 2.95], [1.2, 1.385, 2.4], [1.38, 1.385, 1.75], [1.545, 1.385, .95], [1.5, 1.385, .4], [1.4, 1.385, -.1]].map(([x, y, z]) => [x * s, y, z]); k.tube(P, .02, { n: 6, m: 'frame', step: 3 })
  k.tube([[s * .5, .66, 3.26], [s * .535, .9, 3.335]], .034, { n: 7, m: 'metal' }); k.tube([[s * 1.43, 1.39, .04], [s * 1.38, 1.39, -.2]], .034, { n: 7, m: 'metal' }); k.at(s * 1.355, 1.392, -.3, () => k.tube([[.02, 0, .09], [.05, 0, 0], [0, 0, -.07], [-.05, 0, 0], [-.02, 0, .09]], .018, { n: 5, m: 'metal', step: 2 }), [0, s * .2, 0])
}
/** SU-152, Chelyabinsk, 1943: number 5252 of the 1452nd self-propelled regiment in the Crimea, April 1944. The early cover over the mask, rails on all sides, no fans in the roof yet, a pick on the right behind, long rods on the left. */
models['su-su-152'] = { family: 'su-isu', real: true, paint: GREEN, build(rig) {
  kvsGear(rig)
  rig.add('body', null, k => { let id; real(k, () => {
    kvsHull(k); kvGuards(k, { brackets: [[-1.46, 0], [-2.66, 0]] }); k.mirror(() => { k.at(1.285, 1.362, 2.9, () => box(k, .74, .014, .06, { b: 0 })); for (const x of [1.1, 1.47]) k.at(x, 1.366, 2.87, () => lx(k, [[0, -.07], [.016, -.07], [.016, .07], [0, .07]], { n: 6 })) })
    id = suCase(k); suRoof(k); k.at(SUGUN[0], -.11, -.158, () => isuCheeks(k, { bolts: false })); for (const s of [1, -1]) { suCable(k, s); for (const z of [-.66, -1.73]) isDrum(k, s, z, 1.02, { x: 1.3, y: 1.595, r: .19 }) }
    // the pick on the right; on the left three long rods in two holders
    { const w = (a, y, d) => { const p = wallPoint(SUCASE, -1, a, y); return [p[0] - d, p[1], p[2]] }; beam(k, w(2.12, 1.78, .04), w(2.86, 1.8, .04), .036, .034, { m: 'trim', b: 0 }); beam(k, w(2.84, 2.0, .05), w(2.86, 1.78, .05), .05, .04, { m: 'frame', b: 0 }); beam(k, w(2.86, 1.78, .05), w(2.81, 1.56, .05), .05, .04, { m: 'frame', b: 0 }); for (const a of [2.3, 2.7]) k.at(...w(a, 1.79, .03), () => box(k, .05, .06, .05, { b: 0 })) }
    for (const [i, y] of [[0, 1.56], [1, 1.61], [2, 1.66]]) pipe(k, [[1.5 - i * .022, y, 1.22 - i * .05], [1.475 - i * .022, y, -.62 - i * .03]], .014, i ? 'trim' : 'frame', 5); for (const z of [1.02, -.42]) k.at(z > 0 ? 1.45 : 1.36, 1.6, z, () => box(k, z > 0 ? .1 : .25, .17, .035, { b: 0 }))
  }); wrapFigures(k, '5252', .26 * M, (u, v) => wallPoint(SUCASE, -1, 1.56 - u / M / 1.44, 1.86 + v / M).map((x, i) => (i ? x : x - .006) * M), { on: id, wide: .125 * M, w: .032 * M, gap: .045 * M, slant: .22 }) })
  const g = rig.node(null, SUGUN.map(v => v * M)), tip = 3.43; rig.main = { ...rig.add('main', g, k => real(k, () => gunML20(k, { tip }))), mouth: [[0, 0, tip * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  return {}
} }

// ================================================================ IS-3
// Measured on the armour drawing, the cutaway and with cameras fitted to two side photographs. The hull: y = 0 the ground, z = 0 as on the IS-2. Its roof lies at 1.53.
const R3 = 1.53
/** A place on a plate of the pike nose for put(): x chooses the left or the right one. */
export const onPike = (x, y, d = 0) => { const s = x < 0 ? -1 : 1, l = Math.hypot(.374, 1.4286, 1), n = [s * .374 / l, 1.4286 / l, 1 / l]; return [[x + n[0] * d, y + n[1] * d, 3.47 - Math.abs(x) * .374 - (y - .79) * 1.4286 + n[2] * d], n] }
/** The same on the back plate (50 degrees) and on the thin sheets of the sides. */
export const onBack3 = (x, y, d = 0) => [[x, y + d * .773, -2.68 - (R3 - y) * 1.22 - d * .634], [0, .773, -.634]]
export const onSheet3 = (s, y, z, d = 0) => [[s * (1.235 + (R3 - y) * .808 + d * .778), y + d * .628, z], [s * .778, .628, 0]]
/** The hull: the tub, the pike nose of two plates that meet in a ridge, the roof with its sloped front, the thin outer sheets over the tracks, the back plate that runs out into the rear mudguards. */
export function is3Hull(k) {
  isTub(k, [[2.3, 1.276], [2.5, 1.2], [3.2, .76], [3.22, .72], [2.76, .465]])
  const A0 = [0, .79, 3.47], C = [0, 1.385, 2.62], F0 = [0, .465, 2.79], mid = [0, 1.165, 2.934]
  for (const s of [1, -1]) {
    const B = [s * .795, .73, 3.26], E = [s * .795, 1.165, 2.637], D = [s * 1.235, R3, 1.84], S = [s * 1.53, 1.165, 2.19], F = [s * .795, .465, 2.75], T = [s * 1.235, R3, -2.68], U = [s * 1.53, 1.165, -3.125]
    cloth(k, [[A0, B], [mid, E], [C, D]], [0, .9, 2], { sharp: .9 }); A.begin(k); face(k, [D, E, S], [s * .4, .8, .5]); A.begin(k); face(k, [A0, B, F, F0], [0, -.5, .9])
    A.begin(k); face(k, [D, S, U, T], [s, .8, 0]); A.begin(k, 'frame'); face(k, [[s * .79, 1.16, 2.19], [s * 1.52, 1.16, 2.19], [s * 1.52, 1.16, -3.1], [s * .79, 1.16, -3.1]], [0, -1, 0]); A.begin(k); face(k, [[s * 1.53, 1.165, 2.19], U, [s * 1.53, 1.13, -3.12], [s * 1.53, 1.13, 2.19]], [s, 0, 0])
    // the front mudguard with its lip, the sheet that closes it towards the nose
    k.at(0, 0, 0, () => bent(k, [[3.335, .9], [3.31, .99], [3.23, 1.075], [3.08, 1.138], [2.88, 1.166], [2.1, 1.166]], .79, 1.53, .012, { inner: 'frame' }), [0, 0, 0], [s, 1, 1])
    panel(k, [[s * .8, 1.166, 2.66], [s * .8, 1.166, 2.88], [s * .8, 1.138, 3.08], [s * .8, 1.075, 3.23], [s * .8, .99, 3.31], [s * .8, .9, 3.335], [s * .8, .7, 3.25], [s * .8, .9, 3.0]], { out: [-s, 0, 0], th: .01 })
    // the joints of the sheets
    for (const z of s > 0 ? [1.25, .25, -.85, -2.05] : [.95, -.15, -1.05, -2.2]) seam(k, onSheet3(s, 1.515, z)[0], onSheet3(s, 1.18, z)[0], [s * .778, .628, 0], .009)
    // the flat crescent at the edge of the roof under the overhang of the turret
    k.at(0, R3 - .012, .7, () => { const P = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 1.02; P.push([s * Math.cos(a) * 1.415, Math.sin(a) * 1.415]) } k.plate(s > 0 ? P : [...P].reverse(), .012, { b: 0, low: true }) }); for (const z of [.32, 1.08]) at(k, onSheet3(s, 1.47, z), () => box(k, .03, .05, .03, { b: 0 }))
    // the rear mudguard goes on in the plane of the back plate
    panel(k, [[s * .8, R3 - .004, -2.685], T, U, [s * 1.53, .985, -3.345], [s * 1.47, .955, -3.38], [s * .8, .93, -3.412]], { out: [0, .77, -.63], th: .012, inner: 'frame' }); seam(k, onBack3(s * .81, 1.165)[0], onBack3(s * 1.52, 1.165)[0], [0, .773, -.634], .011); k.one(() => { for (const x of [.86, 1.07, 1.28, 1.48]) at(k, onBack3(s * x, 1.195), () => bolt(k, .013)) })
  }
  A.begin(k); face(k, [[.8, R3, -2.68], [-.8, R3, -2.68], [-.8, .925, -3.418], [.8, .925, -3.418]], [0, .77, -.63]); A.begin(k); face(k, [[1.235, R3, 1.84], [-1.235, R3, 1.84], [-1.235, R3, -2.68], [1.235, R3, -2.68]], [0, 1, 0]); A.begin(k); face(k, [C, [1.235, R3, 1.84], [-1.235, R3, 1.84]], [0, .98, .18])
}
/** What the nose carries: the driver's lid with its periscope, lamp and horn on the left, two hooks, two shackles on the left mudguard. */
export function is3Front(k) {
  const q = .1832, up = (z, d = 0) => [0, 1.385 + (2.62 - z) * q + d, z]
  put(k, up(2.18, .002), [0, .984, .18], () => { const P = [[0, .33], [.28, .1], [.28, -.22], [-.28, -.22], [-.28, .1]]; k.plate(P.map(([x, z]) => [x * 1.06, z * 1.05]), .004, { m: 'ink', b: 0 }); k.plate(P, .024, { b: .007 }); k.at(0, .024, .05, () => { k.lathe([[.115, 0], [.11, .012], [.09, .016]], { n: 16 }); A.prism(k, [[-.06, .01], [.075, .01], [.08, .06], [.03, .09], [-.06, .075]], { w: .17, b: .008 }); put(k, [0, .04, .081], [0, 0, 1], () => dark(k, .12, .034, 'glass')) }) }, [0, 0, 1])
  at(k, onPike(.46, 1.36), () => box(k, .05, .12, .05, { b: 0 })); k.at(.46, 1.43, 2.5, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.lamp(k, .18, { foot: 0, cover: false }))); k.at(.66, 1.41, 2.4, () => { lz(k, [[0, -.1], [.045, -.09], [.045, -.03], [.03, -.02], [.03, .05], [.056, .09], [.05, .095], [0, .07]], { n: 12, hi: [5] }); k.at(0, -.05, -.05, () => box(k, .04, .07, .05, { b: 0 })) })
  for (const s of [1, -1]) at(k, onPike(s * .63, 1.04), () => { k.plate([[-.06, -.17], [.06, -.17], [.05, .15], [-.05, .15]], .018, { b: .005 }); A.prism(k, [[-.15, .018], [-.13, .07], [-.02, .135], [.1, .13], [.145, .085], [.12, .07], [.06, .09], [.0, .07], [.0, .018]], { w: .05, b: .01 }); pipe(k, [[0, .02, .17], [0, .05, .165], [0, .1, .14]], .012, 'metal', 5) })
  isShackles(k, [1.14, 1.172, 2.5], .35)
}
/** The deck: three grilles with slats across, the middle one on hinges with a plug and a ring to lift it; two grilles over the fans with slats lengthwise and a plain plate between them; the hoods of the exhausts. */
export function is3Deck(k) {
  const grid = (x, z, w, l, n, turn) => k.at(x, R3, z, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.louvre(k, (turn ? l : w) * M, (turn ? w : l) * M, { n, cross: 0, rim: .05, h: turn ? .1 : .06 }), turn ? [1, 0, 0] : undefined))
  grid(0, -1.18, .58, .68, 7); for (const s of [1, -1]) { grid(s * .52, -1.22, .42, .78, 8); grid(s * .59, -2.14, .62, .88, 7, true) }
  k.at(0, R3, -2.14, () => k.plate(rect(.54, .9), .055, { b: .012 })); k.at(0, R3, -1.585, () => { k.plate(rect(.58, .11), .03, { b: .006 }); k.lathe([[.075, .03], [.07, .042], [0, .044]], { n: 14 }); k.at(0, .044, 0, () => dark(k, .022, .022)); for (const x of [-.2, .2]) k.at(x, .035, -.05, () => lx(k, [[0, -.07], [.018, -.07], [.018, .07], [0, .07]], { n: 7 })) })
  k.at(0, R3 + .045, -1.06, () => k.tube([[-.03, 0, 0], [-.04, .02, .03], [0, .025, .055], [.04, .02, .03], [.03, 0, 0]], .01, { n: 5, m: 'metal', step: 2 })); k.at(-.72, R3, -1.56, () => { k.lathe([[.085, 0], [.085, .02], [.075, .028], [0, .03]], { n: 14, hi: [1] }); k.at(0, .03, 0, () => dark(k, .022, .022)) }); k.at(.95, R3, -.95, () => k.lathe([[.07, 0], [.07, .018], [0, .024]], { n: 12 }))
  k.mirror(() => {
    k.at(1.1, R3, 0, () => { const R = (z, w, h) => [[-w, 0, z], [-w, h * .7, z], [-w * .7, h, z], [w * .7, h, z], [w, h * .7, z], [w, 0, z]]; skin(k, [R(-1.74, .06, .03), R(-1.8, .085, .075), R(-2.12, .09, .1), R(-2.3, .1, .13), R(-2.42, .11, .165)]); put(k, [0, .08, -2.422], [0, 0, -1], () => dark(k, .19, .13)) })
    k.one(() => { for (let i = 0; i < 6; i++) k.at(.935, R3, -1.76 - i * .155, () => bolt(k, .016)); for (let i = 0; i < 5; i++) k.at(.82, R3, -.86 - i * .17, () => bolt(k, .014)) }); seam(k, [.95, R3, -1.655], [1.22, R3, -1.655], [0, 1, 0], .01)
  })
}
/** The back plate: one wide lid on a long hinge with two round ones in it, the clamp for the barrel, hooks and shackles below, the towing cable in a loop around it. */
export function is3Back(k) {
  at(k, onBack3(0, 1.215), () => {
    k.plate([[-.76, -.36], [.76, -.36], [.76, .3], [-.76, .3]], .02, { b: .007 }); k.one(() => { for (const x of [-.7, -.35, 0, .35, .7]) k.at(x, .02, .26, () => bolt(k, .017)) })
    k.mirror(() => {
      k.at(.34, .02, -.04, () => { k.lathe([[.245, 0], [.245, .012], [.235, .018], [0, .02]], { n: 24, hi: [1] }); k.at(-.02, .018, .17, () => k.lathe([[.03, 0], [.026, .016], [0, .018]], { n: 8 })); k.at(0, .02, -.225, () => { box(k, .2, .03, .07, { b: .006 }); k.at(0, .014, -.03, () => lx(k, [[0, -.1], [.017, -.1], [.017, .1], [0, .1]], { n: 7, m: 'metal' })) }) })
      k.one(() => { for (const z of [-.26, -.1, .06, .2]) { k.at(.71, .02, z, () => bolt(k, .018)); k.at(.8, 0, z, () => bolt(k, .018)) } }); k.at(.54, .03, -.38, () => { box(k, .17, .055, .12, { b: .01 }) })
      // the clamp: a fork of two bars that carries a ring
      pipe(k, [[.24, .055, .25], [.075, .085, -.16]], .021, 'main', 6); k.at(.24, .04, .27, () => box(k, .08, .05, .08, { b: .01 }))
    })
    k.at(0, .04, -.385, () => lx(k, [[0, -.74], [.02, -.74], [.02, .74], [0, .74]], { n: 8, m: 'metal' })); k.at(0, .085, -.24, () => k.lathe([[.08, -.025], [.118, -.025], [.118, .025], [.08, .025], [.08, -.025]], { n: 18, hi: [2] }))
  })
  k.mirror(() => { put(k, [.56, .76, -3.26], [0, -.66, -.75], () => { k.plate([[-.08, -.13], [.08, -.13], [.06, .12], [-.06, .12]], .02, { b: .006 }); A.prism(k, [[-.09, .02], [-.09, .09], [.02, .15], [.12, .14], [.12, .11], [.03, .09], [.03, .02]], { w: .055, b: .01 }) }) })
  const q = (x, y, d = .05) => onBack3(x, y, d)[0], L = [[.52, .7, -3.38], [.7, .76, -3.46], [.93, .88, -3.5], q(1.06, 1.06), q(1.06, 1.26), q(.96, 1.42), q(.78, 1.5), [.45, 1.6, -2.64]], P = [...L, ...[...L].reverse().map(([x, y, z]) => [-x, y, z])]; k.tube(P, .0185, { n: 5, m: 'frame', step: 2 })
  k.mirror(() => { k.tube([[.7, .76, -3.46], [.58, .715, -3.4]], .03, { n: 6, m: 'metal' }); k.tube([[.6, .74, -3.42], [.5, .715, -3.37], [.45, .67, -3.34], [.5, .65, -3.34], [.6, .69, -3.39]], .018, { n: 5, m: 'metal', step: 2 }) })
}
/** The bowl of the turret: for its left half from front to back the widest line, the edge of the roof and the foot, [x, z, y] each. Its frame: y = 0 the roof of the hull, z = 0 the ring. */
const WIDE3 = [[.345, 1.5, .25], [.48, 1.4, .24], [.64, 1.245, .215], [.84, 1.02, .175], [1.05, .8, .14], [1.24, .58, .11], [1.345, .31, .09], [1.39, 0, .085], [1.355, -.36, .09], [1.24, -.7, .11], [1.01, -1.03, .135], [.74, -1.27, .15], [.5, -1.385, .155], [0, -1.42, .155]]
const EDGE3 = [[.345, 1.34, .52], [.4, 1.25, .535], [.45, 1.1, .562], [.52, .86, .605], [.59, .6, .65], [.65, .34, .698], [.695, .08, .745], [.71, -.15, .75], [.69, -.38, .75], [.6, -.58, .75], [.44, -.73, .75], [.28, -.8, .75], [.15, -.825, .75], [0, -.84, .75]]
const FOOT3 = [[.335, 1.34], [.45, 1.27], [.585, 1.14], [.79, .965], [1.015, .775], [1.205, .565], [1.315, .305], [1.36, 0], [1.325, -.35], [1.21, -.68], [.985, -1], [.72, -1.235], [.485, -1.35], [0, -1.385]]
/** How far the wall has come in towards the roof at part t of its height: round at the cheeks, hollow like a dish at the sides and the back. */
const DISH = [[0, 0], [.2, .12], [.45, .395], [.65, .655], [.85, .885], [1, 1]], dish = (j, t) => { let i = 0; while (i < DISH.length - 2 && DISH[i + 1][0] < t) i++; const [a, b] = [DISH[i], DISH[i + 1]], d = a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]), w = Math.min(1, Math.max(0, (j - .5) / 3)); return d * w + t ** 2.1 * (1 - w) }
/** A point of this wall: s the side, a counts the corners from the cheek (0) to the back (13), t its height from the widest line (0) to the roof (1). */
export const wall3 = (s, a, t) => { const j = Math.min(12, Math.floor(a)), W = mix(WIDE3[j], WIDE3[j + 1], a - j), E = mix(EDGE3[j], EDGE3[j + 1], a - j), d = dish(a, t); return [s * (W[0] + (E[0] - W[0]) * d), W[2] + (E[2] - W[2]) * t, W[1] + (E[1] - W[1]) * d] }
/** Puts fn on it: Y points out of it, +Z up. Returns the point that lies d in front of the wall. */
export const onWall3 = (k, s, a, t, fn, d = 0) => { const e = Math.min(12.9, a), p = wall3(s, e, t), q = wall3(s, e + .08, t), r = wall3(s, e, Math.min(1, t + .05)); let n = unit(cross(sub(q, p), sub(t > .95 ? p : r, t > .95 ? wall3(s, e, t - .05) : p))); if (n[1] < 0) n = n.map(x => -x); const P = wall3(s, a, t).map((x, i) => x + n[i] * d); if (fn) put(k, P, n, fn); return P }
/** The cast turret of the IS-3: the dish, its roof that falls to the front, the bolted plate over the gun, rails, hooks. Returns the id of its wall. */
export function is3Turret(k) {
  k.lathe([[1.3, -.004], [1.3, .025]], { n: 30, m: 'frame' }); const all = f => { const H = WIDE3.map((_, j) => f(j)); return [...H, ...[...H].reverse().slice(1).map(([x, y, z]) => [-x, y, z])] }, T = [0, .1, .2, .32, .45, .58, .72, .86, 1]
  const id = cloth(k, [all(j => [FOOT3[j][0], .02, FOOT3[j][1]]), all(j => { const a = FOOT3[j], b = WIDE3[j]; return [a[0] + (b[0] - a[0]) * .8, .02 + (b[2] - .02) * .55, a[1] + (b[1] - a[1]) * .8] }), ...T.map(t => all(j => wall3(1, j, t))), all(j => { const [x, z, y] = EDGE3[j]; return [x * .975, y + .006, z > 0 ? z - .01 : z + .015] })], [0, .3, 0], { sharp: .72 })
  const rim = EDGE3.map(([x, z, y]) => [x * .975, y + .006, z > 0 ? z - .01 : z + .015]); for (const s of [1, -1]) cloth(k, [rim.map(([x, y, z]) => [x * s, y, z]), rim.map(([, y, z]) => [0, y, z])], [0, .2, 0])
  // the slot of the gun, dark around the mask
  A.begin(k, 'ink'); face(k, [[.345, .02, 1.34], [-.345, .02, 1.34], [-.345, .25, 1.47], [.345, .25, 1.47]], [0, 0, 1]); face(k, [[.345, .25, 1.47], [-.345, .25, 1.47], [-.345, .52, 1.335], [.345, .52, 1.335]], [0, .3, 1])
  seam(k, [.69, .757, .07], [-.69, .757, .07], [0, 1, 0], .012); k.at(0, .756, .06, () => { k.at(0, 0, .6, () => k.plate(rect(.77, .9), .018, { b: .005 })); k.at(0, .018, 0, () => k.one(() => { for (const x of [-.33, 0, .33]) for (const z of [.22, .6, .98]) k.at(x, 0, z, () => k.lathe([[.026, 0], [.024, .012], [0, .016]], { n: 7 })) })) }, [.1786, 0, 0])
  bent(k, [[1.66, .475], [1.52, .53], [1.36, .566], [1.0, .626]].map(([z, y]) => [z, y + .012]), -.375, .375, .016, { soft: false, inner: 'frame' })
  for (const s of [1, -1]) {
    const P = (a, t, d) => onWall3(k, s, a, t, null, d), bar = (p, q) => k.tube([P(...p, 0), P(...p, .05), P(...q, .05), P(...q, 0)], .0125, { n: 5, step: 1 })
    bar([6.55, .57], [5.2, .6]); for (const [a, b] of [[7.55, 7.4], [8.6, 8.5], [9.95, 9.8], [10.95, 10.8], [12.3, 12.2]]) k.tube([P(a, .2, 0), P(a, .22, .055), P(b, .66, .055), P(b, .68, 0)], .0125, { n: 5, step: 1 })
    onWall3(k, s, 4.1, .42, () => isHook(k)); onWall3(k, s, 2.2, .3, () => k.lathe([[.045, 0], [.04, .008], [0, .012]], { n: 10 }))
  }
  k.tube([[-.34, .735, -.84], [-.34, .735, -.9], [.34, .735, -.9], [.34, .735, -.84]], .0125, { n: 5, step: 1 })
  return id
}
/** The roof: one plate with two lids behind a straight row of hinges, the turning disc of the commander on the left with two periscopes, one periscope on the right, that of the gunner in front on the left, the ring with the heavy machine gun behind the roof, the aerial on the left wall. */
export function is3Roof(k) {
  const eye = (w = .12) => { k.lathe([[.085, 0], [.085, .012], [.072, .018], [0, .02]], { n: 14 }); k.at(0, .045, 0, () => { box(k, w, .07, .1, { b: .01 }); put(k, [0, .005, .0505], [0, 0, 1], () => dark(k, w * .8, .032, 'glass')) }) }
  k.at(0, .753, 0, () => { const P = [[0, -.01], [.67, -.01], [.715, -.06], [.72, -.22], [.68, -.36], [.57, -.475], [.42, -.535], [.2, -.565], [0, -.572]]; k.plate(both(P.map(([x, z]) => [x * 1.02, z < -.1 ? z - .012 : z + .008])), .006, { m: 'ink', b: 0 }); k.plate(both(P), .034, { b: .01 }); seam(k, [0, .034, -.02], [0, .034, -.565], [0, 1, 0], .012)
    for (const x of [-.43, -.17, .2, .46]) k.at(x, .035, .0, () => { box(k, .09, .035, .09, { b: .008 }); k.at(0, .01, 0, () => lx(k, [[0, -.055], [.014, -.055], [.014, .055], [0, .055]], { n: 6, m: 'metal' })) })
    k.at(.46, .034, -.29, () => { k.lathe([[.222, 0], [.222, .014], [.21, .022], [0, .024]], { n: 26, hi: [1] }); for (const [x, z, a] of [[.05, .1, .15], [-.1, .02, -.7]]) k.at(x, .024, z, () => eye(.11), [0, a, 0]); k.at(0, .024, -.12, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .16, .05))) }); k.at(-.5, .034, -.27, () => eye()); k.at(-.2, .034, -.36, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .18, .05)))
  })
  k.at(.5, .72, .27, () => eye(.14), [.18, 0, 0]); put(k, wall3(1, 6.9, .69), [.34, .94, -.04], () => { k.lathe([[.085, 0], [.085, .016], [.055, .028], [.045, .03], [.042, .07], [.022, .08], [.018, .15], [.006, .17], [.004, 1.05], [0, 1.05]], { n: 9, m: 'frame' }) })
  // the ring on its two feet, the carrier, the gun that points to the back on the march
  k.at(-.05, 0, -1.0, () => { k.lathe([[.245, .82], [.3, .82], [.31, .83], [.31, .855], [.245, .855], [.245, .82]], { n: 26, hi: [3] }); for (const s of [1, -1]) beam(k, [s * .16, .74, .2], [s * .18, .835, .2], .06, .05); beam(k, [0, .5, -.12], [0, .83, -.27], .05, .05); k.at(0, .868, -.16, () => box(k, .2, .025, .5, { b: .006 })); k.at(0, .87, -.34, () => { k.at(0, 0, 0, () => isDshk(k), [0, PI, 0], 1.16); k.at(.11, .34, .3, () => { box(k, .09, .13, .06, { m: 'frame', b: .01 }); beam(k, [0, -.06, 0], [-.07, -.08, -.1], .025, .025, { m: 'frame', b: 0 }) }) }) })
}
/** The D-25T in the mask of the IS-3: a box with round edges that grows narrower, a flange with four bolts, the barrel that tapers all the way, the double brake. */
export function gunD25third(k, { tip = 4.7 } = {}) {
  const Q = (z, w, a, b, r = .07) => { const P = []; for (const [sx, sy, c] of [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]]) for (let i = 0; i < 4; i++) { const t = (c + i / 3) * PI / 2, h = sy > 0 ? a : b; P.push([sx * (w - r) + Math.sin(t) * r, sy * (h - r) + Math.cos(t) * r, z]) } return P }
  skin(k, [Q(.4, .335, .265, .235, .05), Q(.6, .333, .26, .232, .05), Q(.72, .318, .235, .215), Q(.82, .285, .195, .185), Q(.868, .225, .155, .15), Q(.874, .15, .1, .1)], { soft: true }); A.begin(k); { const P = Q(.874, .15, .1, .1); for (let i = 1; i < P.length - 1; i++) face(k, [P[0], P[i], P[i + 1]], [0, 0, 1]) }
  lz(k, [[.195, .85], [.195, .895], [.182, .908], [.13, .91]], { n: 24, hi: [1] }); k.one(() => ring(4, a => k.at(Math.cos(a) * .198, Math.sin(a) * .198, .845, () => { lz(k, [[.046, 0], [.046, .035], [.03, .05]], { n: 9 }); lz(k, [[.03, .035], [.028, .068], [0, .072]], { n: 6 }) }), PI / 4))
  for (const s of [1, -1]) { k.at(s * .262, .13, .775, () => { const r = s > 0 ? .036 : .026; lz(k, [[r + .012, -.05], [r + .012, .03], [r, .034]], { n: 12 }); lz(k, [[r, .033], [0, .034]], { n: 10, m: 'ink' }) }); put(k, [s * .25, .215, .735], [s * .2, .7, .7], () => k.lathe([[.024, -.02], [.022, .012], [0, .018]], { n: 7 })) }
  k.moving('recoil', [0, 0, .6], () => { A.barrel(k, [[.86, .142], [1.0, .139], [2.0, .117], [3.2, .096], [tip - .62, .087], [tip - .6, .087]], { n: 20, open: false }); A.brake(k, tip - .62, .09, { form: 'double', R: .165, l: .62, bore: .062 }) })
}
/** IS-3, Chelyabinsk, May 1945, number 703-18073, as it stood on trial near Moscow in the early summer of 1945: the first series, without links on the nose and without numbers. */
models['su-is-3'] = { family: 'su-is', real: true, paint: GREEN, build(rig) {
  isGear(rig)
  rig.add('body', null, k => real(k, () => { is3Hull(k); is3Front(k); is3Deck(k); is3Back(k); for (const s of [1, -1]) for (const z of [-.08, -1.15]) isDrum(k, s, z, 1.04, { x: 1.27, y: 1.715, r: .19 }) }))
  const tur = rig.node(null, [0, R3 * M, .7 * M]), g = rig.node(tur, [0, .26, .91].map(v => v * M)), tip = 4.7; rig.main = { ...rig.add('main', g, k => real(k, () => gunD25third(k, { tip }))), mouth: [[0, 0, tip * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); rig.add('turret', tur, k => real(k, () => { is3Turret(k); is3Roof(k) }))
  return { tur }
} }
