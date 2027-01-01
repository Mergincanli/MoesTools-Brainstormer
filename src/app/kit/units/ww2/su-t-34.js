// The T-34 family: hull, running gear and turrets, for every tank and gun carrier that stands on them.
// Everything is in METRES inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 lies between the second and the third road wheel. Measured from the plans of the wartime manual and from photographs.
import * as A from './armour.js'
import { M, beam, box, brick, kit, painted, panel, pipe, put, real, rivets, seam } from './rolling.js'
import { oval, rect } from '../../shape.js'
import { lerp, skin } from '../../forms.js'
import { wrapFigures } from './us-sherman.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o })

/** The Soviet green 4BO, light enough to read, colder than the olive of the others. */
export const GREEN = { main: '#65745a', frame: '#434a42', trim: '#a08a5c', panel: '#a83a2a', metal: '#8b897e', rubber: '#3a3a39', glow: '#ffd27a', accent: '#f1efe4', ink: '#12140f', glass: '#b6d0d2' }

// ================================================================ the running gear
/** Dark round holes in the face of a wheel: n of them on the circle R, each r wide, at x. */
const holes = (k, n, R, r, x, from = 0, sides = 9) => k.one(() => ring(n, a => k.at(x, Math.cos(a) * R, Math.sin(a) * R, () => lx(k, [[r, .003], [0, .003]], { m: 'ink', n: sides })), from))
/** Ribs that stand on edge between the hub and the rim: from radius r0 (x0 high) to r1 (x1 high), foot at x. */
const vanes = (k, n, [r0, x0], [r1, x1], x, th = .02, from = 0) => k.one(() => ring(n, a => k.at(0, 0, 0, () => k.loft([{ y: r0, p: [[x, -th / 2], [x0, -th / 2], [x0, th / 2], [x, th / 2]] }, { y: r1, p: [[x, -th / 2], [x1, -th / 2], [x1, th / 2], [x, th / 2]] }], { low: false }), [a, 0, 0]), from))
/**
 * A road wheel of the T-34, 0.83 m: two halves with a gap for the horns of the track. kind:
 *   'disc'   pressed, with two circles of bolts (all years, the usual one from 1943 on)
 *   'spider' cast, with twelve thin ribs and round holes (from autumn 1942)
 *   'holes'  cast, flat, with ten ribs and round holes near its rim (1943)
 *   'steel'  the spider with a steel tyre (1942, when there was no rubber)
 * perf: the small holes in the side of the tyre.
 */
export function t34Wheel(k, kind = 'disc', { perf = kind !== 'spider' } = {}) {
  const steel = kind === 'steel', t = steel ? 'metal' : 'rubber'
  lx(k, [[.33, .065], [.406, .065], [.415, .077], [.415, .198], [.405, .21], [.346, .21]], { m: t, n: 24 })
  lx(k, [[.3, -.21], [.406, -.21], [.415, -.2], [.415, -.065], [.3, -.065]], { m: t, n: 18 }); lx(k, [[0, -.2], [.32, -.2]], { m: 'frame', n: 12 })
  if (kind === 'disc') {
    lx(k, [[.348, .205], [.342, .216], [.33, .216], [.322, .205], [.316, .165], [.27, .135], [.13, .118], [.112, .124]], { n: 24, hi: [1] })
    A.studs(k, 10, .222, .127, .015, 'main'); A.studs(k, 6, .142, .121, .014, 'main', .3)
    lx(k, [[.112, .118], [.112, .15], [.1, .162], [.076, .164], [.07, .2], [.05, .228], [0, .24]], { n: 12, hi: [1] })
  } else {
    lx(k, [[.348, .205], [.342, .216], [.33, .216], [.322, .205], [.318, .125], [.3, .108], [.1, .118]], { n: 24, hi: [1] })
    if (kind === 'holes') { holes(k, 10, .256, .036, .113, PI / 10); holes(k, 5, .165, .015, .117, .2, 6); vanes(k, 10, [.1, .158], [.32, .15], .108, .018) } else { holes(k, 12, .222, .037, .114, PI / 12); vanes(k, 12, [.09, .212], [.318, .128], .108, .017) }
    lx(k, [[.112, .118], [.112, .19], [.1, .202], [.082, .204], [.076, .228], [.052, .256], [0, .266]], { n: 12, hi: [1] })
  }
  if (perf && !steel) k.one(() => { A.begin(k, 'ink'); ring(30, a => { const p = (s, b) => [.2115, Math.cos(a) * s - Math.sin(a) * b, Math.sin(a) * s + Math.cos(a) * b]; k.quad(p(.366, 0), p(.376, -.0085), p(.386, 0), p(.376, .0085), [1, 0, 0]) }) })
}
/** The drive wheel at the back: two plates with six holes; rollers between them take the horns of the track, so it has no teeth. */
export function t34Sprocket(k) {
  lx(k, [[0, .1], [.305, .1], [.317, .112], [.317, .176], [.307, .188], [.285, .184], [.272, .166], [.1, .166]], { n: 24, hi: [3] }); lx(k, [[0, -.19], [.317, -.19], [.317, -.105], [0, -.105]], { n: 16 })
  holes(k, 6, .206, .056, .167, PI / 6, 12); vanes(k, 6, [.08, .186], [.28, .184], .16, .026); k.one(() => ring(6, a => k.at(0, Math.cos(a) * .252, Math.sin(a) * .252, () => lx(k, [[.034, .165], [.034, .192], [.016, .196], [.014, .212], [0, .212]], { n: 6 }))))
  k.one(() => ring(6, a => k.at(-.11, Math.cos(a) * .262, Math.sin(a) * .262, () => k.rod(.036, .22, { axis: 'x', m: 'metal', n: 6, b: 0 })), PI / 6))
  lx(k, [[.092, .16], [.092, .19], [.08, .202], [.06, .204], [.055, .228], [.03, .25], [0, .254]], { n: 12, hi: [1] })
}
/** The idler in front, 0.50 m: ten ribs, ten holes, a round cap within a ring of bolts. */
export function t34Idler(k) {
  lx(k, [[.2, .045], [.243, .045], [.245, .17], [.238, .182], [.228, .182], [.222, .17], [.216, .1], [.08, .11]], { n: 22, hi: [2] }); lx(k, [[0, -.18], [.24, -.18], [.24, -.045], [0, -.045]], { n: 14 })
  holes(k, 10, .165, .027, .107, PI / 10, 8); vanes(k, 10, [.08, .182], [.218, .15], .1, .016)
  lx(k, [[.09, .1], [.09, .178], [.082, .186], [.066, .188], [.06, .214], [.036, .24], [0, .248]], { n: 12, hi: [1] }); A.studs(k, 8, .079, .185, .009)
}
/** The Christie gear of all T-34 and what was built on them. wheels: five kinds of t34Wheel, from the front to the back. w: the track, .50 m (.55 for the widest). */
export const t34Gear = (rig, { wheels = ['disc', 'disc', 'disc', 'disc', 'disc'], w = .5 } = {}) => {
  const at = [1.735, .824, -.194, -1.106, -2.018].map(z => z * M), y = .49 * M, r = .415 * M, look = fn => k => real(k, () => fn(k))
  return A.gear(rig, {
    half: 1.225 * M, w: w * M, pitch: .172 * M, in: .045, link: A.waffleLinks, rest: at, sag: .02, road: [...new Set(wheels)].map(q => ({ at: at.filter((_, i) => wheels[i] === q), y, r, look: look(k => t34Wheel(k, q)) })),
    sprocket: { at: [-2.7 * M, .66 * M], r: .312 * M, look: look(t34Sprocket) }, idler: { at: [2.53 * M, .67 * M], r: .247 * M, look: look(t34Idler) },
    // the arms and their pivots on the wall of the tub
    still: k => real(k, () => k.one(() => { for (const z of at) k.at(-.33, .64, z / M + .33, () => lx(k, [[.075, 0], [.075, .07], [.05, .09], [0, .09]], { n: 8, m: 'main' })) })),
  })
}

// ================================================================ the hull
/** Its sizes: roof and its half width, shelf over the tracks and its half width, the tub between the tracks, the edges in front and at the back. */
export const T34 = { roof: 1.555, half: .915, shelf: 1.127, out: 1.3, tub: .9, front: 1.42, back: -2.25, ring: .53 }
/** A place on the front plate (60 degrees), on the back plate (48) and on the side plate (40), for put(): [place, the way it looks]. */
export const onFront = (x, y, d = 0) => [[x, y + d * .866, 1.42 + (1.555 - y) * 1.732 + d * .5], [0, .866, .5]]
export const onBack = (x, y, d = 0) => [[x, y + d * .743, -2.25 - (1.555 - y) * 1.111 - d * .669], [0, .743, -.669]]
export const onSide = (s, y, z, d = 0) => [[s * (.915 + (1.555 - y) * .9 + d * .743), y + d * .669, z], [s * .743, .669, 0]]
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up), kitAt = (k, [p, n], fn, up, s) => kit(k, p, n, fn, up, s)

/** The tub between the tracks with the rounded beam of the nose and the round housings of the last gears at the back. front, beam: another nose, [z, y]. */
export function t34Tub(k, { front = [[2.7, .82], [2.16, 1.127]], beam = [[2.585, .885], [2.69, .872], [2.745, .81], [2.735, .745], [2.66, .7], [2.53, .7]] } = {}) {
  A.prism(k, [...front, [-2.725, 1.127], [-2.95, .925], [-2.44, .4], [2.2, .4], [front[0][0], front[0][1] - .04]].map(([z, y]) => [z, y, T34.tub]), { b: .01 })
  k.at(0, 0, 0, () => { A.prism(k, beam.map(([z, y]) => [z, y, .905]), { b: .012 }) })
  k.mirror(() => k.at(.6, .66, -2.68, () => lx(k, [[0, 0], [.2, 0], [.285, .06], [.3, .12], [.3, .33], [0, .33]], { n: 20, hi: [1] })))
}
/** The upper hull: sloped plates all round, one roof. */
export function t34Upper(k) { A.prism(k, [[2.16, T34.shelf, T34.out], [T34.front, T34.roof, T34.half], [T34.back, T34.roof, T34.half], [-2.725, T34.shelf, T34.out]], { b: .012 }) }
/** The mudguards: a shelf along the whole hull, square boxes in front with a flap that slopes down, bent flaps at the back. */
export function t34Guards(k, { front = true } = {}) {
  k.mirror(() => {
    k.at(1.2, 1.128, front ? 0 : -.3, () => k.box(.6, .022, front ? 5.42 : 4.82, { b: .006 }))
    if (front) {
      panel(k, [[.905, 1.14, 2.7], [1.5, 1.14, 2.7], [1.5, .87, 2.985], [.905, .87, 2.985]], { out: [0, .7, .7], th: .014, hi: [0], inner: 'frame' })
      panel(k, [[1.5, 1.13, 2.45], [1.5, 1.14, 2.71], [1.5, .87, 2.99], [1.5, .93, 2.86], [1.5, 1.06, 2.66]], { out: [1, 0, 0], th: .014 })
      panel(k, [[.905, 1.13, 2.14], [.905, 1.14, 2.71], [.905, .87, 2.985], [.905, .82, 2.72]], { out: [-1, 0, 0], th: .014 })
      k.one(() => { for (const x of [1.02, 1.2, 1.38]) k.at(x, 1.146, 2.7, () => box(k, .09, .02, .035, { b: 0 })) })
    }
    panel(k, [[.905, 1.14, -2.7], [1.5, 1.14, -2.7], [1.5, .9, -3.1], [.905, .9, -3.1]], { out: [0, .8, -.5], th: .014, hi: [0], inner: 'frame' })
    panel(k, [[.905, 1.13, -2.7], [.905, 1.14, -2.72], [.905, .9, -3.1], [.905, .9, -2.98]], { out: [-1, 0, 0], th: .014 })
  })
}
/** n links of the track laid side by side with the smooth inner face out, as they are carried for spare on a plate: Y points out of it. Teeth of the hinges mesh, every second link has the horn. In metres. */
export const spareLinks = (k, n) => k.at(0, 0, 0, () => { for (let i = 0; i < n; i++) k.at((i - (n - 1) / 2) * .174, .012, 0, () => k.one(() => {
  const E = Array.from({ length: 7 }, (_, j) => [-.25 + j / 7 * .5, -.25 + (j + 1) / 7 * .5, j % 2 ? .016 : -.016]), side = x => E.flatMap(([a, b, t]) => [[x + t, a + .002], [x + t, b - .002]])
  k.plate([...side(-.083), ...side(.083).reverse()].map(([x, z]) => [x, z]), .034, { m: 'frame', b: .005 })
  if (i % 2) k.at(0, .03, .02, () => k.loft([{ y: 0, p: [[-.07, -.05], [.07, -.05], [.07, .045], [-.07, .045]] }, { y: .05, p: [[-.055, -.035], [.055, -.035], [.055, .025], [-.055, .025]] }, { y: .105, p: [[-.012, -.012], [.012, -.012], [.012, 0], [-.012, 0]] }], { m: 'frame', low: false }))
  else for (const z of [-.19, .19]) k.at(0, .034, z, () => k.lathe([[.017, 0], [.013, .014], [0, .015]], { n: 6, m: 'metal' }))
})) })
/** A tow hook on a plate: its mouth looks up. */
export const towHook = k => { A.prism(k, [[-.1, 0], [.07, 0], [.09, .06], [.055, .115], [0, .125], [-.045, .1], [-.02, .075], [.02, .08], [.04, .05], [.02, .032], [-.1, .03]], { w: .05, b: .008 }); k.at(.045, .05, -.05, () => box(k, .03, .05, .07, { m: 'metal', b: 0 })) }
/** The driver's hatch with its two lidded periscopes, and the strip before it that keeps water and splinters off. */
export function t34Hatch(k, place = onFront(.25, 1.325)) {
  at(k, place, () => {
    k.plate(A.oblong(.52, .56, .05), .05, { b: .012 }); k.at(0, .05, -.26, () => {}); for (const x of [-.115, .115]) k.at(x, .045, .165, () => { A.prism(k, [[-.085, 0], [.09, 0], [.085, .05], [.03, .082], [-.05, .075], [-.09, .035]], { w: .185, b: .014 }); k.at(0, .034, -.088, () => brick(k, .12, .035, .012, { m: 'ink' })) })
    for (const x of [-.17, .17]) k.at(x, .02, .3, () => { box(k, .08, .05, .07, { b: .008 }) }); k.at(-.21, .035, .3, () => k.rod(.018, .42, { axis: 'x', m: 'metal', n: 6 })); k.at(0, .055, -.13, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .24, .07), [0, 0, 1])); k.at(0, .018, -.33, () => box(k, .58, .036, .03, { b: .008 }))
  })
}
/** The machine gun in the front plate: a cast hood that comes straight out of the slope, an armoured ball in a bolted ring, the thick sleeve of the gun. x, y: its axis; z: how far out its face stands. */
export function t34BowGun(k, { x = -.55, y = 1.285, z = 2.03, foot = 1.66 } = {}) {
  const R = (zz, w, h, low) => [[w, low], [w, 0], [w * .92, h * .5], [w * .66, h * .85], [w * .24, h], [-w * .24, h], [-w * .66, h * .85], [-w * .92, h * .5], [-w, 0], [-w, low]].map(([a, b]) => [x + a, y + b, zz + (b < 0 ? .055 : -b * .3)])
  skin(k, [R(foot, .15, .13, -.05), R(foot + .16, .175, .14, -.1), R(z - .02, .18, .14, -.14), R(z + .012, .155, .118, -.125)], { soft: true })
  put(k, [x, y, z], [0, .3, .954], () => { k.lathe([[.132, -.02], [.132, .016], [.122, .024], [.094, .024]], { n: 18, hi: [1] }); A.studs; k.lathe([[.096, .02], [.09, .05], [.066, .083], [.03, .1], [0, .102]], { n: 14, soft: true }) })
  k.at(x, y - .012, z + .03, () => { k.lathe([[.052, 0], [.044, .07], [.036, .135], [.03, .14], [.017, .14]], { axis: 'z', n: 10, hi: [2] }); k.lathe([[.015, .12], [.015, .2], [0, .2]], { axis: 'z', n: 7, m: 'frame' }) }); k.at(x + .0, y + .062, z + .062, () => k.lathe([[.014, 0], [0, .003]], { axis: 'z', n: 7, m: 'ink' }))
}
/** Hooks, pegs and, if you like, five spare links on the front plate. */
export function t34Front(k, { spare = true } = {}) {
  for (const s of [1, -1]) { at(k, onFront(s * .58, .95), () => towHook(k)); at(k, onFront(s * .71, 1.045), () => box(k, .035, .07, .05, { m: 'metal', b: 0 })); at(k, onFront(s * .78, .945), () => k.lathe([[.045, 0], [.045, .008], [0, .012]], { n: 10 })) }
  if (spare) at(k, onFront(0, .985), () => spareLinks(k, 5))
}
/** The cover over the engine: it rises behind the turret and falls in a curve to the back. The middle lid, the long gaps for the air on both sides, the net at the end. */
export function t34Deck(k) {
  const h = [[-.36, 1.55], [-.5, 1.7], [-1.62, 1.712], [-1.8, 1.7], [-1.98, 1.665], [-2.14, 1.61], [-2.25, 1.55]], side = y => .915 - (y - 1.555) * .9
  A.prism(k, h.map(([z, y]) => [z, y, side(y)]), { b: .012 })
  // the lid over the engine with its hinges and the hood of the filler
  k.at(0, 1.7, -1.0, () => { k.plate(A.oblong(.7, 1.06, .06), .03, { b: .008 }); k.at(0, .03, .05, () => k.plate([[-.2, -.38], [.2, -.38], [.24, -.3], [.24, .36], [.2, .42], [-.2, .42], [-.24, .36], [-.24, -.3]], .03, { b: .012 })); for (const x of [-.22, .22]) { k.at(x, .035, -.5, () => box(k, .07, .035, .12, { b: .008 })); k.at(x, .03, .5, () => box(k, .05, .025, .08, { b: 0 })) } })
  k.mirror(() => { kit(k, [.555, 1.704, -1.02], [0, 1, 0], () => A.louvre(k, .2 * M, 1.08 * M, { n: 9, cross: 0, rim: .06, h: .05 })); k.at(.41, 1.742, -.72, () => kit(k, [0, 0, 0], [0, 1, 0], () => k.at(0, -.05, 0, () => A.handle(k, .36, .13), [0, PI / 2, 0]))) })
  put(k, [0, 1.672, -1.93], [0, .975, -.222], () => kit(k, [0, .004, 0], [0, 1, 0], () => { A.louvre(k, 1.42 * M, .44 * M, { kind: 'mesh', n: 6, cross: 12, rim: .07, h: .06 }); k.one(() => { for (let i = -2; i <= 2; i++) k.at(i * .27 * M, .07, 0, () => A.brick(k, .1, .05, .44 * M)) }) }))
}
/** An exhaust: the pipe comes out below a cast hood that is bolted on the back plate. */
export const outlet = k => {
  k.plate([[-.12, -.2], [.12, -.2], [.14, -.05], [.13, .12], [.08, .2], [0, .23], [-.08, .2], [-.13, .12], [-.14, -.05]], .016, { b: .004 })
  const H = (z, w, h) => [...Array.from({ length: 7 }, (_, i) => { const a = i / 6 * PI; return [Math.cos(a) * w, Math.sin(a) * h + .012, z] })]
  skin(k, [H(.185, .035, .008), H(.13, .075, .05), H(.03, .09, .092), H(-.1, .096, .112), H(-.175, .098, .118)], { soft: true }); k.at(0, .055, -.177, () => k.lathe([[.085, 0], [0, .001]].reverse(), { axis: 'z', n: 12, m: 'ink' }))
  k.at(0, .058, -.09, () => { k.lathe([[.05, -.02], [.052, -.2], [.04, -.2]].map(([r, z]) => [r, z]).reverse(), { axis: 'z', n: 10, m: 'frame' }); k.lathe([[0, -.195], [.042, -.197]], { axis: 'z', n: 9, m: 'ink' }) }, [-.12, 0, 0])
  k.one(() => { for (const [x, z] of [[.118, -.12], [.118, .06], [.06, .19], [-.118, -.12], [-.118, .06], [-.06, .19]]) k.at(x, .014, z, () => k.lathe([[.015, 0], [0, .014]], { n: 6 })) })
}
/** The back plate: the round lid to the gears, two exhausts, the bolts along its edges, two hinges, hooks below. */
export function t34Back(k) {
  at(k, onBack(0, 1.255), () => { k.lathe([[.335, 0], [.335, .012], [.325, .02], [0, .024]], { n: 28, hi: [1] }); A.studs; k.one(() => ring(8, a => k.at(Math.sin(a) * .295, .018, Math.cos(a) * .295, () => k.lathe([[.018, 0], [0, .017]], { n: 6 })), PI / 8)); k.at(0, .02, .2, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .26, .08), [0, 0, 1])); for (const x of [-.06, .06]) k.at(x, .02, -.33, () => box(k, .06, .04, .12, { b: .01 })); k.at(-.1, .03, -.375, () => k.rod(.02, .2, { axis: 'x', n: 6 })) })
  for (const s of [1, -1]) {
    at(k, onBack(s * .52, 1.255), () => outlet(k)); const p = (x, y) => onBack(s * x, y)[0]; rivets(k, p(.93, 1.49), p(1.235, 1.15), 5, [0, .743, -.669], .018); rivets(k, p(.1, .975), p(.8, .975), 4, [0, .743, -.669], .018); rivets(k, p(.26, 1.51), p(.8, 1.51), 3, [0, .743, -.669], .018)
    put(k, [s * .62, .905, -2.945], [0, -.5, -.86], () => { box(k, .16, .07, .1, { b: .012 }) }); put(k, [s * .42, .72, -2.77], [0, -.707, -.707], () => towHook(k), [0, 1, 0])
  }
}
/** A fuel drum that lies along the side, l long, its front end at z. */
export function t34Drum(k, s, z, l = 1, r = .19) {
  k.at(s * 1.25, 1.455, z - l, () => {
    k.lathe([[0, .03], [r - .022, .03], [r - .02, 0], [r, .005], [r, l - .005], [r - .02, l], [r - .022, l - .03], [0, l - .03]], { axis: 'z', n: 18, hi: [2, 4] })
    k.one(() => { for (const q of [.24, .76]) k.lathe([[r, q * l - .02], [r + .008, q * l - .018], [r + .008, q * l + .018], [r, q * l + .02]], { axis: 'z', n: 18, m: 'frame' }) }); for (const e of [.028, l - .028]) k.at(0, 0, e, () => k.at(0, 0, 0, () => box(k, .15, .025, .03, { m: 'frame', b: 0 })))
    k.at(0, r - .004, l * .5, () => k.lathe([[.04, 0], [.04, .018], [.03, .026], [0, .026]], { n: 9 })); k.one(() => { for (const q of [.24, .76]) { k.at(-s * .05, -r - .01, q * l, () => box(k, .3, .025, .04, { b: 0 }), [0, 0, s * -.75]) } })
  })
}
/** A bar to hold on to along a side plate, from z0 to z1 at the height y. */
export function t34Rail(k, s, z0, z1, y = 1.44) { const p = (z, d) => onSide(s, y, z, d)[0]; pipe(k, [p(z0, 0), p(z0 - .015, .05), p(z0 - .05, .062), p(z1 + .05, .062), p(z1 + .015, .05), p(z1, 0)], .011, 'main', 5) }
/** The headlamp and the horn on the front of the left side plate, and the foot of the aerial on the right one. h: the aerial, 0: none. */
export function t34Lamps(k, { h = 1.05, lamp = true } = {}) {
  if (lamp) { kit(k, onSide(1, 1.4, 1.42)[0], [0, 1, 0], () => A.lamp(k, .15, { foot: .06, cover: false })); put(k, onSide(1, 1.4, 1.42)[0], [0, 1, 0], () => box(k, .1, .03, .1, { b: .006 })); k.at(1.27, 1.26, 1.52, () => { k.lathe([[0, -.09], [.035, -.08], [.04, -.02], [.062, 0], [.062, .02], [.05, .03], [0, .026]], { axis: 'z', n: 12, hi: [4] }) }) }
  if (h) k.at(-1.235, 1.2, 1.36, () => { k.lathe([[.055, -.06], [.055, .13], [.045, .14], [.042, .12]], { n: 12, hi: [1] }); k.lathe([[.042, .12], [0, .12]], { n: 10, m: 'ink' }); k.lathe([[.02, .05], [.016, .2], [.007, .24], [.004, h], [0, h]], { n: 5, m: 'frame' }) })
}
/** What lies on the mudguards: the long tool box in front on the left, saw and shovel behind it, the towing cable along the right side. */
export function t34Stowage(k, { box: chest = true, cable: rope = true } = {}) {
  if (chest) { kit(k, [1.385, 1.14, 1.02], [0, 1, 0], () => A.bin(k, .2 * M, .15 * M, 1.1 * M, { straps: 0, lidH: .06 })); k.one(() => { for (const z of [.68, 1.36]) k.at(1.49, 1.25, z, () => box(k, .014, .06, .04, { m: 'frame', b: 0 })) }) }
  kitAt(k, onSide(1, 1.23, -.25, .0), () => A.tool(k, 'shovel', .92), [0, 0, 1])
  if (rope) { A.cable(k, [[-1.41, 1.165, 2.42], [-1.43, 1.165, 1.6], [-1.42, 1.165, .6], [-1.43, 1.165, -.6], [-1.41, 1.165, -1.7]], { r: .02, eyes: false, step: 2 }); for (const [z, d] of [[2.42, 1], [-1.7, -1]]) { k.at(-1.41, 1.17, z + d * .1, () => k.tube([[.0, 0, -d * .12], [.045, 0, -d * .02], [.03, 0, d * .06], [-.03, 0, d * .06], [-.045, 0, -d * .02], [0, 0, -d * .12]], .016, { n: 5, m: 'metal', step: 2 })) } k.one(() => { for (const z of [1.9, .5, -.9]) k.at(-1.42, 1.17, z, () => box(k, .09, .05, .035, { b: 0 })) }) }
}

// ================================================================ the six-sided turret for the 76 mm gun
// Its frame: y = 0 is the roof of the hull, z = 0 the middle of the turret ring.
/** Its corners seen from above, at the foot and at the roof, from front to back. */
export const NUT = { low: [[.64, .8], [.875, -.03], [.55, -1.18]], top: [[.47, .44], [.64, -.23], [.45, -1]], foot: .14, roof: z => .755 - Math.abs(z + .1) * .045 }
/** The corners of one side plate for A.onWall: i = 0 the front half, 1 the back half; s: the side. */
export const nutWall = (s, i) => { const { low: L, top: T, foot, roof } = NUT, p = ([x, z], y) => [s * x, y ?? roof(z), z]; return [p(L[i], foot), p(L[i + 1], foot), p(T[i + 1]), p(T[i])] }
/** The turret itself: walls, collar, the round cheeks beside the gun, the plate below it. Returns the id of the walls, for numbers on them. */
export function nutTurret(k) {
  const o = P => [[0, P[0][1]], ...P, [0, P[2][1]]], less = P => P.map(([x, z]) => [x - .03, z - Math.sign(z) * .03])
  k.lathe([[.8, -.012], [.84, .015], [.84, .12], [.7, .12]], { n: 32 })
  A.shell(k, [A.slice(o(less(NUT.low)), .1), A.slice(o(NUT.low), .116), A.slice(o(NUT.low), NUT.foot), A.slice(o(NUT.top), (x, z) => NUT.roof(z))], { b: .022 }); const id = k.piece
  k.mirror(() => k.at(.0, .445, .6, () => lx(k, [[.3, .265], [.304, .3], [.3, .345], [.288, .39], [.268, .43], [.238, .467], [.2, .498], [.155, .523], [.105, .541], [.05, .552], [0, .556]], { n: 36, soft: true }), [0, 0, 0], [1, 1, 1.22]))
  A.prism(k, [[.4, .7], [.45, .742], [.64, .752], [.64, .738], [.45, .7]], { w: .52, b: .004 })
  // the seat of the cheeks in the front plate and the little plate that covers the gap below the gun
  k.at(0, .1, .84, () => box(k, .56, .16, .1, { b: .012 })); put(k, [0, .13, .92], [0, -.34, .94], () => k.plate(rect(.52, .22), .016, { b: .004 }))
  return id
}
/** What the roof and the walls carry: two round lids side by side, the fan's dome, the gunner's periscope under its tall cap, lifting eyes, slits, plugs of the pistol ports, bars for riders. */
export function nutFittings(k, { open = false } = {}) {
  const on = (x, z, fn) => put(k, [x, NUT.roof(z), z], [0, 1, 0], fn, [0, 0, 1])
  for (const s of [1, -1]) {
    on(s * .285, -.26, () => {
      k.lathe([[.275, 0], [.275, .022], [.262, .032], [.24, .032]], { n: 24, hi: [1] })
      const lid = () => { k.lathe([[.258, .02], [.258, .042], [.246, .054], [0, .06]], { n: 24, hi: [1] }); k.at(0, .055, -.05, () => k.lathe([[.05, 0], [.05, .012], [.036, .022], [0, .022]], { n: 10 })); kit(k, [0, .056, -.16], [0, 1, 0], () => A.handle(k, .22, .07), [0, 0, 1]) }
      if (!open) lid(); k.at(0, .035, .27, () => { for (const x of [-.07, .07]) k.at(x, 0, 0, () => box(k, .04, .05, .1, { b: .008 })); k.at(-.11, .012, .0, () => k.rod(.018, .22, { axis: 'x', m: 'metal', n: 6 })) })
    })
    on(s * .37, .32, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07))); on(s * .33, -.9, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07)))
    const F = nutWall(s, 0), B = nutWall(s, 1)
    A.onWall(k, F, .86, .58, () => { k.at(0, 0, 0, () => box(k, .2, .03, .045, { b: .006 })); k.at(0, .016, 0, () => brick(k, .15, .004, .018, { m: 'ink' })) }); A.onWall(k, F, .86, .33, () => k.lathe([[.055, 0], [.05, .012], [.036, .016], [.034, .034], [0, .048]], { n: 10 }))
    A.onWall(k, B, .42, .8, () => k.tube([[-.26, 0, 0], [-.255, .05, 0], [-.22, .058, 0], [.22, .058, 0], [.255, .05, 0], [.26, 0, 0]], .012, { n: 5, step: 2 }))
  }
  on(0, -.77, () => k.lathe([[.19, 0], [.19, .018], [.165, .05], [.11, .078], [.04, .09], [0, .092]], { n: 20, soft: true }))
  on(.3, .2, () => { k.lathe([[.1, 0], [.1, .016], [.07, .02], [.066, .05], [.052, .19], [.035, .205], [0, .208]], { n: 14, hi: [1] }); k.at(0, .13, .054, () => box(k, .05, .06, .02, { m: 'glass', b: 0 })) })
  put(k, [0, .4, -1.085], [0, .27, -.96], () => k.lathe([[.06, 0], [.055, .014], [.04, .018], [.036, .036], [0, .05]], { n: 10 }))
}
/** The F-34 gun in its armoured cradle: a roll between the cheeks, the bolted box over the recoil gear with its chin, the plain barrel. y = 0 is the bore, z = 0 the trunnions; tip: where the barrel ends. */
export function gunF34(k, { tip = 2.38 } = {}) {
  k.at(0, -.02, 0, () => lx(k, [[0, -.258], [.275, -.258], [.285, -.248], [.285, .248], [.275, .258], [0, .258]], { n: 26, hi: [1, 3] }), [0, 0, 0], [1, 1, 1.2])
  k.one(() => { A.prism(k, [[.22, -.215], [.785, -.245], [.775, -.03], [.22, -.03]].map(([z, y]) => [z, y, .21]), { b: .01 }); A.prism(k, [[.22, -.032, .21], [.775, -.032, .21], [.655, .165, .125], [.22, .178, .125]], { b: .01 }) })
  // the thick front plate stands out a little from the sides
  for (const s of [1, -1]) { k.one(() => { const head = (p, n) => put(k, p, n, () => k.lathe([[.0225, -.002], [.0225, .015], [.016, .021], [0, .022]], { n: 6 })); for (const [z, y] of [[.39, -.072], [.645, -.072], [.39, -.165], [.66, -.165]]) head([s * .21, y, z], [s, 0, 0]); for (const z of [.37, .57]) head([s * .164, .074, z], [s * .92, .4, 0]) }); seam(k, [s * .2125, -.24, .72], [s * .2125, -.03, .715], [s, 0, 0], .01) }
  k.at(.236, .1, .33, () => k.lathe([[.022, 0], [0, .002]], { axis: 'z', n: 8, m: 'ink' })); // right of the gun two holes: the small one to aim through, the tall one for the machine gun
  k.at(-.234, .03, .338, () => k.lathe([[.016, 0], [0, .002]], { axis: 'z', n: 8, m: 'ink' })); k.at(-.235, -.075, .331, () => k.lathe([[.02, 0], [0, .004]], { axis: 'z', n: 10, m: 'ink' }), [.28, 0, 0], [1, 1.7, 1])
  k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.5, .08], [.8, .078], [tip - .09, .064], [tip - .09, .068], [tip, .068]], { n: 16, bore: .04 }))
}
/** A turret joint, its gun joint and the gun: at = the trunnions in the frame of the turret. */
export function t34Mount(rig, trunnion, gun, tip, z = T34.ring) {
  const tur = rig.node(null, [0, T34.roof * M, z * M]), g = rig.node(tur, trunnion.map(v => v * M)); rig.main = { ...rig.add('main', g, k => real(k, () => gun(k))), mouth: [[0, 0, tip * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); return { tur, g }
}
/** White figures on a flat plate with corners as for A.onWall, at (u, v) on it, h high in metres; s: the side of the vehicle. Draw it outside of real(). */
export function t34Number(k, text, [P, Q, R, S], [u, v], h, { s = 1, on, m = 'accent', ...o } = {}) {
  const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), c = mix(mix(P, Q, u), mix(S, R, u), v), e = P.map((x, i) => (Q[i] - x) * s), l = Math.hypot(...e), d = e.map(x => x / l), w = mix(P, Q, u).map((x, i) => mix(S, R, u)[i] - x), t = w[0] * d[0] + w[1] * d[1] + w[2] * d[2], f = w.map((x, i) => x - d[i] * t), n = Math.hypot(...f), up = f.map(x => x / n)
  wrapFigures(k, text, h * M, (a, b) => c.map((x, i) => x * M + d[i] * a + up[i] * b), { on, m, ...o })
}

// ---------------------------------------------------------------- the big cast turret of the T-34-85
/** Rows of the casting from its foot to its roof: [y, front z, half width at the front corner, widest half width, at the back corner, back z]. y = 0 is the roof of the hull, z = 0 the middle of the ring (z = .5 on the hull). */
const CAST = [[.112, .89, .42, .925, .555, -1.47], [.145, .955, .43, .965, .605, -1.525], [.2, 1.02, .435, .985, .62, -1.55], [.3, 1.09, .44, .965, .61, -1.54], [.44, 1.12, .44, .932, .595, -1.525], [.56, 1.1, .44, .9, .58, -1.51], [.66, 1.03, .435, .873, .565, -1.495], [.74, .9, .43, .85, .555, -1.485], [.81, .77, .425, .828, .54, -1.475], [.862, .66, .41, .795, .51, -1.44]]
const WIDE = -.15, WINDOW = .392, castRoof = z => .865 - Math.max(0, z - .42) * .24
const between = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], toward = (a, b, d) => between(a, b, d / Math.hypot(b[0] - a[0], b[1] - a[1]))
const curve = (a, c, b, n) => Array.from({ length: n + 1 }, (_, i) => between(between(a, c, i / n), between(c, b, i / n), i / n))
const castHalf = ([, zf, xc, w, r, zr]) => { const F = [WINDOW, zf], C = [xc + .08, zf - .01], W = [w, WIDE], R = [r, zr], a = toward(C, W, .34), b = toward(W, C, .3), c = toward(W, R, .34), d = toward(R, W, .26); return [[0, zf - .13], [WINDOW, zf - .13], ...curve(F, C, a, 5), ...curve(b, W, c, 4), ...curve(d, R, [r - .24, zr], 4), [0, zr]] }
const CAST_SIDE = CAST.map(R => castHalf(R).slice(2, -1))
/** A point on the side of the casting (s: 1 left, -1 right) at the height y and the length z: [place, the way the wall looks]. */
export const onCast = (s, y, z) => {
  const x = (y, z) => { let i = 0; while (i < CAST.length - 2 && CAST[i + 1][0] < y) i++; const t = (y - CAST[i][0]) / (CAST[i + 1][0] - CAST[i][0]), L = CAST_SIDE[i].map((p, j) => between(p, CAST_SIDE[i + 1][j], t)); let j = 0; while (j < L.length - 2 && L[j + 1][1] > z) j++; return lerp(L[j][0], L[j + 1][0], (z - L[j][1]) / (L[j + 1][1] - L[j][1])) }, e = .03
  return [[s * x(y, z), y, z], [s, -(x(y + e, z) - x(y - e, z)) / e / 2, -(x(y, z + e) - x(y, z - e)) / e / 2]]
}
/** The cast turret of the T-34-85: long, six-sided in plan with round corners, round cheeks, an overhang at the back, a collar below. Returns the id of the walls. */
export function castTurret(k) {
  k.lathe([[.93, -.012], [.93, .018], [.912, .03], [.912, .135], [.7, .135]], { n: 36 })
  A.shell(k, CAST.map(R => A.slice(castHalf(R), (x, z) => Math.min(R[0], castRoof(z) - (.865 - R[0]) * .3))), { b: 0, soft: true }); const id = k.piece
  // the line where the halves of the mould met, and the shield in front of the ring
  painted(k, id, () => k.one(() => { A.begin(k, 'frame'); for (const s of [1, -1]) for (let z = .86; z > -1.4; z -= .11) { const q = (y, z) => { const [p, n] = onCast(s, y, z), l = Math.hypot(...n); return [p.map((v, i) => v + n[i] / l * .004), n.map(v => v / l)] }, P = [q(.352, z), q(.352, z - .11), q(.362, z - .11), q(.362, z)]; if (s < 0) P.reverse(); k.quad(...P.map(p => p[0]), P.map(p => p[1])) } }))
  k.at(0, .02, .9, () => k.plate([[-.27, -.02], [.27, -.02], [.2, .06], [.1, .1], [0, .112], [-.1, .1], [-.2, .06]].map(([x, y]) => [x, -y]), .025, { b: .004 }), [PI / 2, 0, 0])
  return id
}
/** A lid with a turning periscope in it, r wide; the hinge lies towards +Z. */
const lid85 = (k, r, { scope = -.12, hinge = true } = {}) => {
  k.lathe([[r, 0], [r, .022], [r - .012, .034], [0, .04]], { n: 26, hi: [1] })
  if (scope !== null) k.at(0, .034, scope, () => { k.lathe([[.085, 0], [.085, .016], [.07, .022], [0, .022]], { n: 14, hi: [1] }); k.at(0, .05, .005, () => box(k, .1, .06, .075, { b: .01 })); k.at(0, .052, .044, () => brick(k, .076, .036, .008, { m: 'glass' })) })
  if (hinge) k.at(0, .02, r - .01, () => { for (const x of [-.055, .055]) k.at(x, .008, 0, () => box(k, .04, .05, .1, { b: .008 })); k.at(-.09, .014, .03, () => k.rod(.016, .18, { axis: 'x', m: 'metal', n: 6 })) })
}
/** The periscope of a gunner or a loader under its turning cap. */
export const mk4 = k => { k.lathe([[.115, 0], [.115, .012], [.1, .02], [.085, .022], [.082, .075], [.074, .086], [0, .088]], { n: 16, hi: [1, 4] }); k.at(0, .052, .078, () => box(k, .1, .05, .03, { m: 'glass', b: 0 })); k.one(() => ring(6, a => k.at(Math.sin(a) * .1, .012, Math.cos(a) * .1, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })))) }
/** Everything on that turret. early: the lid of the cupola in two halves (to the summer of 1944). open: the lid of the cupola stands up. */
export function castFittings(k, { early = false } = {}) {
  const roof = (x, z, fn, up = [0, 0, 1]) => put(k, [x, castRoof(z), z], z > .42 ? [0, 1, .24] : [0, 1, 0], fn, up), slot = (w, h) => { k.at(0, .004, 0, () => box(k, w + .05, .02, h + .035, { b: .006 })); k.at(0, .0155, 0, () => brick(k, w, .003, h, { m: 'ink' })) }
  // the commander's cupola with five slits, on the left
  k.at(.385, .86, -.36, () => {
    k.lathe([[.425, -.02], [.415, .012], [.405, .03], [.4, .145], [.41, .15], [.41, .168], [.385, .176], [.36, .176]], { n: 32, hi: [4] })
    k.one(() => { for (const a of [0, .95, -.95, 2.2, -2.2]) put(k, [Math.sin(a) * .402, .092, Math.cos(a) * .402], [Math.sin(a), 0, Math.cos(a)], () => slot(.15, .02)) })
    k.at(0, .17, 0, () => { lid85(k, .372, { scope: .2, hinge: false }); k.at(0, .037, 0, () => { for (const z of early ? [-.03, .09] : [.035]) seam(k, [-.33, .002, z], [.33, .002, z], [0, 1, 0], .012); for (const x of [-.2, .2]) k.at(x, .006, .035, () => box(k, .07, .026, .1, { b: .006 })) }); kit(k, [.04, .036, -.2], [0, 1, 0], () => A.handle(k, .2, .06), [1, 0, 0]) })
  })
  // the loader's lid, two domes over the fans at the back, the periscopes, the foot of the aerial
  roof(-.43, -.38, () => { k.lathe([[.315, 0], [.315, .012], [.3, .02], [.285, .02]], { n: 26, hi: [1] }); k.at(0, .012, 0, () => lid85(k, .285, { scope: null })) }, [.3, 0, .95])
  for (const x of [.24, -.21]) roof(x, -1.14, () => { k.lathe([[.215, 0], [.215, .018], [.2, .024], [.19, .05], [.16, .085], [.11, .112], [.05, .126], [0, .13]], { n: 22, soft: true }) })
  roof(.44, .3, () => mk4(k)); roof(-.42, .5, () => mk4(k)); roof(.66, .03, () => { k.lathe([[.07, 0], [.07, .02], [.052, .03], [.05, .09], [.03, .1], [.02, .16], [0, .165]], { n: 12, hi: [1] }) })
  // seams of the roof plate and the bolted plate over the gun
  roof(0, .72, () => { k.at(0, .003, 0, () => k.plate(rect(.74, .3), .014, { b: .004 })); k.one(() => { for (const x of [-.32, -.11, .11, .32]) for (const z of [-.115, .115]) k.at(x, .016, z, () => k.lathe([[.015, 0], [0, .013]], { n: 6 })) }) })
  for (const s of [1, -1]) {
    const seat = (y, z, fn) => put(k, ...onCast(s, y, z), fn)
    seat(.53, -.13, () => slot(.13, .018)); seat(.35, -.06, () => k.lathe([[.052, -.01], [.048, .014], [.034, .02], [.03, .038], [0, .05]], { n: 10 }))
    const a = onCast(s, .62, -.5), b = onCast(s, .62, -.97), n = a[1].map((v, i) => (v + b[1][i]) / 2), up = t => t.map((v, i) => v + n[i] / Math.hypot(...n) * .06), q = t => a[0].map((v, i) => lerp(v, b[0][i], t)); pipe(k, [a[0], up(q(.015)), up(q(.07)), up(q(.93)), up(q(.985)), b[0]], .013, 'main', 6)
    // the ears for lifting: flat strips on edge
    seat(.73, .44, () => k.at(0, .02, 0, () => box(k, .028, .07, .19, { b: .006 }), [0, s * .35, 0])); seat(.74, -1.04, () => k.at(0, .02, 0, () => box(k, .028, .07, .19, { b: .006 })))
  }
  // rings for the canvas at the back, and the bar below
  const back = (x, y, fn) => put(k, [x, y, -1.55 + (y - .2) * .123], [0, .12, -.993], fn), loop = () => pipe(k, [[-.035, 0, .02], [-.035, .035, -.01], [.035, .035, -.01], [.035, 0, .02]], .007, 'main', 5)
  for (const x of [-.36, 0, .36]) { back(x, .79, loop); back(x, .53, loop) }
  back(0, .42, () => pipe(k, [[-.24, 0, 0], [-.235, .045, 0], [-.2, .055, 0], [.2, .055, 0], [.235, .045, 0], [.24, 0, 0]], .012, 'main', 6))
}
/** The ZiS-S-53 gun with its round armour between the cheeks. y = 0 is the bore, z = 0 the trunnions (z = .74 of the turret); tip: where the barrel ends. */
export function gunZis85(k, { tip = 3.76 } = {}) {
  // the armour follows the round front of the cheeks
  const P = [[.14, -.36], [.24, -.33], [.32, -.27], [.375, -.17], [.4, -.03], [.385, .08], [.325, .18], [.22, .262], [.05, .312], [-.1, .31], [-.1, -.36]]
  A.prism(k, P, { w: .77, b: .012 })
  k.lathe([[.27, .3], [.225, .375], [.19, .42], [.172, .5], [.166, .58], [.166, .725], [.156, .738], [.09, .738]], { axis: 'z', n: 22, soft: false, hi: [5] })
  k.one(() => { for (const x of [-.215, .215]) for (const y of [-.15, .125]) k.at(x, y, .355, () => k.lathe([[.026, 0], [.026, .02], [.012, .032], [0, .032]], { axis: 'z', n: 7 })) })
  for (const [x, y, r] of [[.31, .02, .032], [-.31, .01, .034]]) k.at(x, y, .382, () => { k.lathe([[r + .014, -.02], [r + .012, .018], [r, .02]], { axis: 'z', n: 12 }); k.lathe([[r, .019], [0, .019]], { axis: 'z', n: 10, m: 'ink' }) })
  k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.6, .092], [.95, .09], [tip - .19, .066], [tip - .185, .074], [tip - .008, .074], [tip, .066]], { n: 18, bore: .0425 }))
}
/** White figures along the round side of that turret, h high, their middle at (y, z). Draw them outside of real(). */
export const castNumber = (k, s, text, y, z, h, { on, wide = .115, w = .036, gap = .045, m = 'accent' } = {}) => wrapFigures(k, text, h * M, (a, b) => onCast(s, y + b / M * .97, z - s * a / M)[0].map(v => v * M), { on, m, wide: wide * M, w: w * M, gap: gap * M })
/** A star on the same wall, r from its middle to a point. */
export const castStar = (k, s, y, z, r, { on, m = 'accent' } = {}) => painted(k, on, () => k.one(() => { A.begin(k, m); const p = i => { const a = i * PI / 5, q = i < 0 ? 0 : i % 2 ? r * .4 : r, [P, n] = onCast(s, y + Math.cos(a) * q * .97, z - s * Math.sin(a) * q), l = Math.hypot(...n); return [P.map((v, j) => v + n[j] / l * .008), n.map(v => v / l)] }, c = p(-1); for (let i = 0; i < 10; i++) { const a = p(i), b = p((i + 1) % 10); k.tri(c[0], b[0], a[0], c[1]) } }))
/** A star painted flat, r from its middle to a point; +Z is up. */
export const flatStar = (k, r, m = 'accent', y = .004) => { A.begin(k, m); const p = i => { const a = i * PI / 5, q = i % 2 ? r * .4 : r; return [Math.sin(a) * q, y, Math.cos(a) * q] }; for (let i = 0; i < 10; i++) k.tri([0, y, 0], p(i), p((i + 1) % 10), [0, 1, 0]) }

// ================================================================ the tanks
/** T-34 with the 76 mm gun and the cast six-sided turret of winter 1942-43: two round lids side by side and no cupola yet, cast wheels with thin ribs, drums on the sides, spare links on the front plate. */
models['su-t-34-76'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  t34Gear(rig, { wheels: ['spider', 'spider', 'spider', 'spider', 'spider'] })
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); t34Guards(k); t34Hatch(k); t34BowGun(k); t34Front(k); t34Deck(k); t34Back(k); t34Lamps(k, { h: .3 }); t34Stowage(k)
    t34Drum(k, -1, -.36); t34Drum(k, -1, -1.4); t34Drum(k, 1, -1.4); for (const s of [1, -1]) t34Rail(k, s, 1.2, .2); t34Rail(k, 1, 0, -1.1)
  }))
  const { tur } = t34Mount(rig, [0, .465, .61], k => gunF34(k), 2.38)
  rig.add('turret', tur, k => { let id; real(k, () => { id = nutTurret(k); nutFittings(k) }); for (const s of [1, -1]) t34Number(k, '501', nutWall(s, 0), [.45, .55], .28, { s, on: id, wide: .095 * M, w: .034 * M, gap: .035 * M }) })
  return { tur }
} }

/** T-34-85 of factory 183, summer and autumn 1944: the big cast turret with the round cupola, two domes over the fans at the back, the long gun with a small collar at its muzzle, pressed wheels. */
models['su-t-34-85'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  t34Gear(rig)
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); t34Guards(k); t34Hatch(k); t34BowGun(k); t34Front(k); t34Deck(k); t34Back(k); t34Lamps(k, { h: 0 }); t34Stowage(k)
    t34Drum(k, -1, -.36); t34Drum(k, -1, -1.4); t34Drum(k, 1, -1.4); for (const s of [1, -1]) t34Rail(k, s, 1.2, .2); t34Rail(k, 1, 0, -1.1)
  }))
  const { tur } = t34Mount(rig, [0, .475, .74], k => gunZis85(k), 3.76, .5)
  rig.add('turret', tur, k => { let id; real(k, () => { id = castTurret(k); castFittings(k); for (const s of [1, -1]) castStar(k, s, .6, -.33, .115, { on: id }) }); for (const s of [1, -1]) castNumber(k, s, '944', .5, .3, .27, { on: id }) })
  return { tur }
} }
