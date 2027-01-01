// The T-34 family: hull, running gear and turrets, for every tank and gun carrier that stands on them.
// Everything is in METRES inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 lies between the second and the third road wheel. Measured from the plans of the wartime manual and from photographs.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, painted, panel, pipe, put, real, rivets, roll, seam } from './rolling.js'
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
/** The Christie gear of all T-34 and what was built on them. wheels: five kinds of t34Wheel, from the front to the back. w: the track, .50 m (.55 for the widest). perf: false leaves out the small holes in the tyres. */
export const t34Gear = (rig, { wheels = ['disc', 'disc', 'disc', 'disc', 'disc'], w = .5, perf } = {}) => {
  const at = [1.735, .824, -.194, -1.106, -2.018].map(z => z * M), y = .49 * M, r = .415 * M, look = fn => k => real(k, () => fn(k))
  return A.gear(rig, {
    half: 1.225 * M, w: w * M, pitch: .172 * M, in: .045, link: A.waffleLinks, rest: at, sag: .02, road: [...new Set(wheels)].map(q => ({ at: at.filter((_, i) => wheels[i] === q), y, r, look: look(k => t34Wheel(k, q, { perf })) })),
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
/** The mudguards: a shelf along the whole hull, square boxes in front with a flap that slopes down, bent flaps at the back. front, back: false where they are missing; front: 1 for the left box alone, -1 for the right one. */
export function t34Guards(k, { front = true, back = true } = {}) {
  k.mirror(side => {
    const box4 = front === true || front === side; k.at(1.2, 1.128, box4 ? 0 : -.3, () => k.box(.6, .022, box4 ? 5.42 : 4.82, { b: .006 }))
    if (box4) {
      panel(k, [[.905, 1.14, 2.7], [1.5, 1.14, 2.7], [1.5, .87, 2.985], [.905, .87, 2.985]], { out: [0, .7, .7], th: .014, hi: [0], inner: 'frame' })
      panel(k, [[1.5, 1.13, 2.45], [1.5, 1.14, 2.71], [1.5, .87, 2.99], [1.5, .93, 2.86], [1.5, 1.06, 2.66]], { out: [1, 0, 0], th: .014 })
      panel(k, [[.905, 1.13, 2.14], [.905, 1.14, 2.71], [.905, .87, 2.985], [.905, .82, 2.72]], { out: [-1, 0, 0], th: .014 })
      k.one(() => { for (const x of [1.02, 1.2, 1.38]) k.at(x, 1.146, 2.7, () => box(k, .09, .02, .035, { b: 0 })) })
    }
    if (back) panel(k, [[.905, 1.14, -2.7], [1.5, 1.14, -2.7], [1.5, .9, -3.1], [.905, .9, -3.1]], { out: [0, .8, -.5], th: .014, hi: [0], inner: 'frame' })
    if (back) panel(k, [[.905, 1.13, -2.7], [.905, 1.14, -2.72], [.905, .9, -3.1], [.905, .9, -2.98]], { out: [-1, 0, 0], th: .014 })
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
/** The machine gun in the front plate: a cast hood that comes straight out of the slope, an armoured ball in a bolted ring, the thick sleeve of the gun. x, y: its axis; z: how far out its face stands. early: as in 1941 and early 1942, a wide ring with five bolts and the bare barrel without a sleeve. */
export function t34BowGun(k, { x = -.55, y = 1.285, z = 2.03, foot = 1.66, early = false } = {}) {
  const R = (zz, w, h, low) => [[w, low], [w, 0], [w * .92, h * .5], [w * .66, h * .85], [w * .24, h], [-w * .24, h], [-w * .66, h * .85], [-w * .92, h * .5], [-w, 0], [-w, low]].map(([a, b]) => [x + a, y + b, zz + (b < 0 ? .055 : -b * .3)])
  skin(k, [R(foot, .15, .13, -.05), R(foot + .16, .175, .14, -.1), R(z - .02, .18, .14, -.14), R(z + .012, .155, .118, -.125)], { soft: true })
  put(k, [x, y, z], [0, .3, .954], () => { k.lathe([[.132, -.02], [.132, .016], [.122, .024], [.094, .024]], { n: 18, hi: [1] }); A.studs; k.lathe([[.096, .02], [.09, .05], [.066, .083], [.03, .1], [0, .102]], { n: 14, soft: true }) })
  if (early) {
    put(k, [x, y, z], [0, .3, .954], () => { k.lathe([[.158, -.03], [.158, .012], [.148, .02], [.092, .02]], { n: 20, hi: [1] }); k.one(() => ring(5, a => k.at(Math.sin(a) * .124, .018, Math.cos(a) * .124, () => k.lathe([[.017, 0], [.017, .012], [0, .018]], { n: 6 })))) })
    k.at(x, y - .012, z + .1, () => { k.lathe([[.014, 0], [.013, .15], [0, .15]], { axis: 'z', n: 7, m: 'frame' }) }); k.at(x + .035, y + .05, z + .09, () => k.lathe([[.013, 0], [0, .003]], { axis: 'z', n: 7, m: 'ink' })); return
  }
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
/** The round commander's cupola of the six-sided turret: five slits, a flat top with a turning periscope and a lid in two halves. */
const nutCupola = k => {
  k.lathe([[.355, -.01], [.35, .012], [.335, .02], [.33, .17], [.34, .175], [.34, .19], [.325, .2], [0, .205]], { n: 30, hi: [5] })
  k.one(() => { for (const a of [0, .95, -.95, 2.2, -2.2]) put(k, [Math.sin(a) * .332, .09, Math.cos(a) * .332], [Math.sin(a), 0, Math.cos(a)], () => { k.at(0, .003, 0, () => box(k, .17, .016, .05, { b: .005 })); k.at(0, .0125, 0, () => brick(k, .13, .003, .016, { m: 'ink' })) }) })
  k.at(0, .2, 0, () => { k.lathe([[.26, 0], [.26, .012], [.25, .018], [0, .02]], { n: 24, hi: [1] }); seam(k, [-.25, .016, .02], [.25, .016, .02], [0, 1, 0], .012); for (const x of [-.14, .14]) k.at(x, .02, -.09, () => box(k, .06, .022, .1, { b: .006 })); k.at(0, .018, .14, () => { k.lathe([[.085, 0], [.085, .016], [.07, .022], [0, .022]], { n: 14, hi: [1] }); k.at(0, .048, .0, () => box(k, .1, .06, .075, { b: .01 })); k.at(0, .05, .039, () => brick(k, .076, .036, .008, { m: 'glass' })) }); kit(k, [0, .02, -.17], [0, 1, 0], () => A.handle(k, .18, .05), [0, 0, 1]) })
}
/** What the roof and the walls carry: two round lids side by side, the fan's dome, the gunner's periscope under its tall cap, lifting eyes, slits, plugs of the pistol ports, bars for riders. open: the lids stand up; cupola: as from the summer of 1943, a commander's cupola in place of the left lid and a second periscope on the right. */
export function nutFittings(k, { open = false, cupola = false } = {}) {
  const on = (x, z, fn) => put(k, [x, NUT.roof(z), z], [0, 1, 0], fn, [0, 0, 1])
  for (const s of [1, -1]) {
    if (cupola && s > 0) on(.3, -.3, () => nutCupola(k)); else on(s * .285, -.26, () => {
      k.lathe([[.275, 0], [.275, .022], [.262, .032], [.24, .032]], { n: 24, hi: [1] })
      const lid = () => { k.lathe([[.258, .02], [.258, .042], [.246, .054], [0, .06]], { n: 24, hi: [1] }); k.at(0, .055, -.05, () => k.lathe([[.05, 0], [.05, .012], [.036, .022], [0, .022]], { n: 10 })); kit(k, [0, .056, -.16], [0, 1, 0], () => A.handle(k, .22, .07), [0, 0, 1]) }
      if (!open) lid(); else { k.at(0, .034, 0, () => k.lathe([[.24, 0], [0, .001]], { n: 22, m: 'ink' })); k.at(0, .047, .27, () => k.at(0, -.02, -.285, () => { lid(); k.at(0, .016, 0, () => k.lathe([[0, 0], [.235, .002]], { n: 20, m: 'frame' })) }), [1.42, 0, 0]) } k.at(0, .035, .27, () => { for (const x of [-.07, .07]) k.at(x, 0, 0, () => box(k, .04, .05, .1, { b: .008 })); k.at(-.11, .012, .0, () => k.rod(.018, .22, { axis: 'x', m: 'metal', n: 6 })) })
    })
    on(s * .37, .32, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07))); on(s * .33, -.9, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07)))
    const F = nutWall(s, 0), B = nutWall(s, 1)
    A.onWall(k, F, .86, .58, () => { k.at(0, 0, 0, () => box(k, .2, .03, .045, { b: .006 })); k.at(0, .016, 0, () => brick(k, .15, .004, .018, { m: 'ink' })) }); A.onWall(k, F, .86, .33, () => k.lathe([[.055, 0], [.05, .012], [.036, .016], [.034, .034], [0, .048]], { n: 10 }))
    A.onWall(k, B, .42, .8, () => k.tube([[-.26, 0, 0], [-.255, .05, 0], [-.22, .058, 0], [.22, .058, 0], [.255, .05, 0], [.26, 0, 0]], .012, { n: 5, step: 2 }))
  }
  on(0, -.77, () => k.lathe([[.19, 0], [.19, .018], [.165, .05], [.11, .078], [.04, .09], [0, .092]], { n: 20, soft: true }))
  on(.3, .2, () => { k.lathe([[.1, 0], [.1, .016], [.07, .02], [.066, .05], [.052, .19], [.035, .205], [0, .208]], { n: 14, hi: [1] }); k.at(0, .13, .054, () => box(k, .05, .06, .02, { m: 'glass', b: 0 })) })
  if (cupola) on(-.33, .2, () => { k.lathe([[.1, 0], [.1, .016], [.07, .02], [.066, .03], [.062, .2], [.054, .2], [.054, .12]], { n: 14, hi: [1] }); k.lathe([[.054, .13], [0, .13]], { n: 12, m: 'ink' }) })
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
/** One half of such a row as corners [x, z], from the opening for the gun (win wide to each side) to the back; the turret is widest at z = wide, back: how round its corners behind are. */
const rowHalf = ([, zf, xc, w, r, zr], win, wide, back = .24) => { const F = [win, zf], C = [xc + .08, zf - .01], W = [w, wide], R = [r, zr], a = toward(C, W, .34), b = toward(W, C, .3), c = toward(W, R, .34), d = toward(R, W, .26); return [[0, zf - .13], [win, zf - .13], ...curve(F, C, a, 5), ...curve(b, W, c, 4), ...curve(d, R, [r - back, zr], 4), [0, zr]] }
const castHalf = R => rowHalf(R, WINDOW, WIDE)
/** The side of a casting out of such rows: gives for s (1 left, -1 right), y and z the place on it and the way the wall looks there. */
const wallOf = (rows, half) => {
  const S = rows.map(R => half(R).slice(2, -1)), x = (y, z) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < y) i++; const t = (y - rows[i][0]) / (rows[i + 1][0] - rows[i][0]), L = S[i].map((p, j) => between(p, S[i + 1][j], t)); let j = 0; while (j < L.length - 2 && L[j + 1][1] > z) j++; return lerp(L[j][0], L[j + 1][0], (z - L[j][1]) / (L[j + 1][1] - L[j][1])) }, e = .03
  return (s, y, z) => [[s * x(y, z), y, z], [s, -(x(y + e, z) - x(y - e, z)) / e / 2, -(x(y, z + e) - x(y, z - e)) / e / 2]]
}
/** A point on the side of the casting (s: 1 left, -1 right) at the height y and the length z: [place, the way the wall looks]. */
export const onCast = wallOf(CAST, castHalf)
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

// ---------------------------------------------------------------- the small cast turret for two men, 1941 and spring 1942
/** Rows of the small casting, as for the big one: [y, front z, half width at the front corner, widest half width, at the back corner, back z]. y = 0 is the roof of the hull, z = 0 the middle of the ring (z = .53 on the hull). */
const EARLY = [[.045, .72, .55, .845, .47, -1.06], [.1, .8, .55, .875, .525, -1.2], [.155, .875, .535, .86, .53, -1.235], [.25, .945, .505, .805, .505, -1.165], [.34, .97, .475, .752, .478, -1.085], [.43, .95, .45, .7, .452, -1.01], [.52, .9, .425, .648, .425, -.935], [.6, .815, .4, .6, .4, -.87], [.655, .72, .38, .565, .38, -.825], [.7, .6, .35, .53, .35, -.785]]
const earlyRoof = z => .7 - Math.abs(z + .12) * .085 - Math.max(0, z - .45) * .08, earlyHalf = R => rowHalf(R, .285, 0, .2)
/** A point on the side of the small casting: [place, the way the wall looks]. */
export const onEarly = wallOf(EARLY, earlyHalf)
/** The small cast turret of 1941 and spring 1942: pointed to the back, round cheeks beside the gun, its back hangs over. slim: how much narrower its cheeks are, for a turret with flat plates on them. Returns the id of the walls. */
export function earlyTurret(k, { slim = 0 } = {}) {
  k.lathe([[.84, -.012], [.87, .015], [.87, .085], [.8, .13], [.7, .13]], { n: 36 })
  A.shell(k, EARLY.map(R => A.slice(earlyHalf(slim ? R.map((v, i) => (i === 2 ? v - slim : v)) : R), (x, z) => Math.min(R[0], earlyRoof(z) - (.7 - R[0]) * .3))), { b: 0, soft: true }); return k.piece
}
/** A smooth line through points [a, b], n pieces between two. */
const curveThrough = (P, n) => P.slice(0, -1).flatMap((p, i) => { const a = P[i - 1] ?? p, b = P[i + 1], c = P[i + 2] ?? b; return Array.from({ length: n + (i === P.length - 2 ? 1 : 0) }, (_, j) => { const t = j / n; return [0, 1].map(q => .5 * (2 * p[q] + (b[q] - a[q]) * t + (2 * a[q] - 5 * p[q] + 4 * b[q] - c[q]) * t * t + (3 * p[q] - a[q] - 3 * b[q] + c[q]) * t ** 3)) }) })
/** Corners [x, y] made round, r long on each side. */
const rounded = (P, r, n = 3) => P.flatMap((c, i) => curve(toward(c, P[(i + P.length - 1) % P.length], r), c, toward(c, P[(i + 1) % P.length], r), n))
/** The edge where the flat side of that turret passes into the round cheek, as a thin line on the walls with the given id. */
export const sickle = (k, id, m = 'frame') => painted(k, id, () => k.one(() => { A.begin(k, m); const L = curveThrough([[.18, .13], [.5, .145], [.69, .22], [.77, .33], [.745, .45], [.64, .55], [.48, .625]], 3); for (const s of [1, -1]) for (let i = 0; i + 1 < L.length; i++) { const d = L[i + 1].map((v, j) => v - L[i][j]), l = Math.hypot(...d), w = [-d[1] / l * .007, d[0] / l * .007], q = ([z, y], t) => { const [p, n] = onEarly(s, y + w[1] * t, z + w[0] * t), e = Math.hypot(...n); return [p.map((v, j) => v + n[j] / e * .004), n.map(v => v / e)] }, P = [q(L[i], -1), q(L[i + 1], -1), q(L[i + 1], 1), q(L[i], 1)]; if (s > 0) P.reverse(); k.quad(...P.map(p => p[0]), P.map(p => p[1])) } }))
/** What that turret carries: the one big lid over its back half, the gunner's periscope, the fan's dome, hoods with a slit on both sides, plugs of the pistol ports, lifting eyes, the piece that guards the ring. */
export function earlyFittings(k) {
  const roof = (x, z, fn) => put(k, [x, earlyRoof(z), z], [0, 1, z < -.12 ? -.085 : .085], fn, [0, 0, 1])
  roof(0, -.36, () => {
    k.plate(rounded([[-.43, .4], [.43, .4], [.34, -.4], [-.34, -.4]], .13), .045, { b: .016 }); k.at(0, .04, 0, () => k.plate(rounded([[-.35, .32], [.35, .32], [.265, -.32], [-.265, -.32]], .12), .022, { b: .018 }))
    for (const x of [-.2, .2]) k.at(x, .02, .42, () => box(k, .1, .055, .09, { b: .01 }))
    k.at(-.25, .055, .2, () => k.lathe([[.085, 0], [.085, .014], [.07, .022], [0, .024]], { n: 14, hi: [1] })); k.at(-.16, .058, -.24, () => k.lathe([[.05, 0], [.046, .014], [.03, .018], [.028, .03], [0, .034]], { n: 10 }))
  })
  roof(0, .29, () => k.lathe([[.15, 0], [.145, .02], [.11, .045], [.05, .058], [0, .06]], { n: 18, soft: true }))
  roof(.32, .22, () => { k.lathe([[.1, 0], [.1, .016], [.078, .022], [.076, .105], [.084, .11], [.084, .125], [.068, .135], [.06, .19], [.045, .205], [0, .208]], { n: 14, hi: [4, 7] }); k.at(0, .16, .058, () => box(k, .05, .045, .02, { m: 'glass', b: 0 })) })
  for (const [x, z] of [[.27, .47], [-.27, .47], [.12, -.805]]) roof(x, z, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .065), [1, 0, 0]))
  for (const s of [1, -1]) {
    const seat = (y, z, fn) => put(k, ...onEarly(s, y, z), fn)
    // the hood: thick below, above it the slit to look through
    seat(.45, -.06, () => { k.loft([{ y: -.02, p: rounded([[-.155, -.125], [.155, -.125], [.135, .125], [-.135, .125]], .04) }, { y: .035, p: rounded([[-.145, -.115], [.145, -.115], [.125, .11], [-.125, .11]], .04) }, { y: .065, p: rounded([[-.115, -.085], [.115, -.085], [.1, .04], [-.1, .04]], .03), hi: true }], { soft: false }); k.at(0, .054, .072, () => brick(k, .17, .02, .05, { m: 'ink' }), [.42, 0, 0]) })
    seat(.265, -.08, () => k.lathe([[.05, -.01], [.046, .014], [.03, .02], [.028, .034], [0, .046]], { n: 10 }))
    k.at(s * .855, .035, .13, () => k.loft([{ y: 0, p: rect(.1, .28, .02) }, { y: .14, p: rect(.07, .26, .02) }], {}))
  }
  // the plate that closes the back, four bolts and a plug in it
  const back = (x, y, fn) => put(k, [x, y, -1.235 + (y - .155) * .84], [0, .64, -.77], fn)
  for (const s of [1, -1]) for (const y of [.2, .58]) back(s * (.3 - y * .1), y, () => k.lathe([[.018, 0], [0, .016]], { n: 6 })); back(0, .42, () => k.lathe([[.055, -.01], [.05, .014], [.034, .02], [.03, .036], [0, .048]], { n: 10 }))
}
/** The F-34 gun of that turret: a roll between the cheeks with a lip below it, a box over the recoil gear whose front plate bends back to the top. y = 0 is the bore, z = 0 the trunnions; tip: where the barrel ends. */
export function gunEarly(k, { tip = 2.38 } = {}) {
  k.at(0, -.02, 0, () => lx(k, [[0, -.26], [.275, -.26], [.285, -.25], [.285, .25], [.275, .26], [0, .26]], { n: 26, hi: [1, 3] }), [0, 0, 0], [1, 1, 1.2])
  A.prism(k, [[.02, -.35], [.24, -.43], [.44, -.445], [.53, -.35], [.515, -.335], [.42, -.415], [.33, -.32], [.1, -.28]], { w: .5, b: .004 })
  const R = (z, lo, sh, top) => [[.205, lo], [.205, sh], [.19, lerp(sh, top, .45)], [.15, lerp(sh, top, .8)], [.08, lerp(sh, top, .96)], [-.08, lerp(sh, top, .96)], [-.15, lerp(sh, top, .8)], [-.19, lerp(sh, top, .45)], [-.205, sh], [-.205, lo]].map(([x, y]) => [x, y, z])
  skin(k, [R(.2, -.25, .03, .165), R(.5, -.275, .03, .155), R(.6, -.284, .0, .12), R(.68, -.29, -.06, .05), R(.735, -.295, -.13, -.05), R(.76, -.298, -.2, -.14), R(.765, -.3, -.26, -.24)], { hi: (i, j) => i > 0 && i < 6 && (j === 0 || j === 8) })
  for (const s of [1, -1]) {
    seam(k, [s * .2065, -.285, .69], [s * .2065, -.08, .66], [s, 0, 0], .01); seam(k, [s * .2065, -.255, .33], [s * .2065, .02, .33], [s, 0, 0], .008)
    k.one(() => { for (const [z, y] of [[.28, -.2], [.28, -.03], [.42, -.2], [.42, -.05], [.58, -.1], [.6, -.21]]) put(k, [s * .205, y, z], [s, 0, 0], () => k.lathe([[.0225, -.002], [.0225, .015], [.016, .021], [0, .022]], { n: 6 })) })
  }
  k.at(.243, .1, .33, () => k.lathe([[.022, 0], [0, .002]], { axis: 'z', n: 8, m: 'ink' })); k.at(-.243, .075, .335, () => k.lathe([[.016, 0], [0, .002]], { axis: 'z', n: 8, m: 'ink' })); k.at(-.243, -.035, .332, () => k.lathe([[.022, 0], [0, .004]], { axis: 'z', n: 10, m: 'ink' }), [.15, 0, 0], [1, 1.6, 1])
  k.moving('recoil', [0, 0, .7], () => A.barrel(k, [[.5, .08], [.8, .078], [tip - .09, .064], [tip - .09, .068], [tip, .068]], { n: 16, bore: .04 }))
}
/** The round front mudguards of 1941 and early 1942. Use them with t34Guards(k, { front: false }). */
export function t34RoundGuards(k) {
  const L = [[2.06, 1.139], [2.35, 1.134], [2.6, 1.085], [2.78, .99], [2.89, .86], [2.94, .71]]
  k.mirror(() => {
    bent(k, [...L].reverse(), .905, 1.5, .014, { inner: 'frame', hi: [0] }); panel(k, [[.905, 1.13, 2.14], ...L.slice(1).map(([z, y]) => [.905, y - .005, z]), [.905, .76, 2.78], [.905, .9, 2.62]], { out: [-1, 0, 0], th: .012 })
    k.one(() => { for (const x of [1.0, 1.2, 1.4]) k.at(x, 1.143, 2.13, () => box(k, .05, .012, .1, { b: 0 })) })
  })
}
/** A headlamp on a foot on the front plate, on the side s, as in 1941 when there were two. */
export const t34FrontLamp = (k, s, { x = .78, y = 1.06 } = {}) => at(k, onFront(s * x, y), () => { box(k, .07, .16, .06, { b: .01 }); k.at(0, .15, 0, () => k.at(0, 0, 0, () => { k.lathe([[0, -.1], [.05, -.095], [.085, -.05], [.1, .0], [.104, .012], [.1, .03], [.088, .032]], { axis: 'z', n: 16, hi: [4] }); k.lathe([[.088, .022], [.05, .034], [0, .038]], { axis: 'z', n: 14, m: 'glass' }) }, [-PI / 6, 0, 0])) }, [0, -.5, .866])

// ---------------------------------------------------------------- flame throwers
/** The flame thrower ATO-41 or ATO-42 in place of the machine gun in the front plate (OT-34, OT-34-85): a wide cast hood like a horseshoe, a turning plate with three bolts on its face, a stepped thick sleeve with a round cap; in the cap the hole for the jet and below it a wider one for the lighter. */
export function t34Flame(k, { x = -.55 } = {}) {
  const Z = 2.05, ground = z => 1.555 - (z - 1.42) / 1.732, y0 = ground(Z) + .01, axis = y0 + .137
  const R = (z, w, top, low = ground(z) - .05) => [[w, low], [w, top - .2], [w * .94, top - .115], [w * .74, top - .05], [w * .4, top - .01], [0, top], [-w * .4, top - .01], [-w * .74, top - .05], [-w * .94, top - .115], [-w, top - .2], [-w, low]].map(([a, y]) => [x + a, y, z])
  skin(k, [R(1.575, .09, 1.472), R(1.64, .155, 1.466), R(1.76, .192, 1.466), R(1.9, .203, 1.468), R(Z - .035, .205, 1.47), R(Z - .008, .198, 1.46, y0 - .03), R(Z, .178, 1.44, y0 - .01)], { soft: true })
  k.at(x, axis, Z, () => {
    k.lathe([[.158, -.01], [.158, .006], [.15, .01], [0, .012]], { axis: 'z', n: 26 })
    // the plate: round above, two square corners below
    put(k, [0, 0, .008], [0, 0, 1], () => k.plate([[-.125, -.125], [.125, -.125], [.13, -.11], [.13, 0], ...Array.from({ length: 7 }, (_, i) => { const a = (i + 1) / 8 * PI; return [Math.cos(a) * .13, Math.sin(a) * .13] }), [-.13, 0], [-.13, -.11]], .026, { b: .006 }), [0, 1, 0])
    k.one(() => { for (const [a, b] of [[0, .117], [.117, .0], [-.117, .0]]) k.at(a, b, .03, () => k.lathe([[.018, 0], [.018, .018], [0, .022]], { axis: 'z', n: 6, m: 'metal' })) })
    k.lathe([[.106, .03], [.106, .075], [.1, .085], [.099, .125], [.091, .137], [.09, .185], [.083, .208], [.066, .226], [.04, .235], [0, .238]], { axis: 'z', n: 20, hi: [2] })
    k.at(0, -.018, .2345, () => k.lathe([[.019, 0], [0, .003]], { axis: 'z', n: 10, m: 'ink' }), [.1, 0, 0]); k.one(() => { for (const a of [-.019, .019]) k.at(a, -.056, .226, () => k.lathe([[.0155, 0], [0, .004]], { axis: 'z', n: 9, m: 'ink' }), [.55, 0, 0]); k.at(0, -.058, .227, () => brick(k, .04, .02, .004, { m: 'ink' }), [.55, 0, 0]) })
  })
}
/** A shackle that hangs in the tow hook on the side s, and if you like the cable from it to the mudguard. */
const hookedCable = (k, s, rope = true) => { const [p] = onFront(s * .58, .985, .07); k.tube([[p[0], p[1] + .02, p[2] + .03], [p[0] + s * .05, p[1] + .05, p[2] - .04], [p[0] + s * .045, p[1] + .1, p[2] - .12], [p[0] - s * .045, p[1] + .1, p[2] - .12], [p[0] - s * .05, p[1] + .05, p[2] - .04], [p[0], p[1] + .02, p[2] + .03]], .017, { n: 6, m: 'metal', step: 2 }); if (rope) A.cable(k, [[p[0] + s * .02, p[1] + .1, p[2] - .1], onFront(s * .78, 1.1, .03)[0], onFront(s * .98, 1.2, .03)[0], [s * 1.24, 1.16, 1.9], [s * 1.3, 1.16, 1.5]], { r: .019, eyes: false, step: 2 }) }
/** An armoured box with five FOG-1 flame bottles on the mudguard beside the engine, on the side s: upright outer plate, sloping ends, the bent nozzles of the bottles over its upper edge. */
export function fogBox(k, s) {
  const X = [[1.47, 1.14], [1.455, 1.83], [1.17, 1.83], [.965, 1.5], [1.29, 1.14]], zf = y => -.57 - (y - 1.14) * .27, zr = y => -2.65 + (y - 1.14) * .27, B = f => X.map(([x, y]) => [s * x, y, f(y)])
  skin(k, [B(zf), B(zr)], { hi: [0, 1] })
  // the plates overlap: the edge of the outer one stands out, a seam in front of each end
  for (const [f, d] of [[zf, -.02], [zr, .02]]) seam(k, [s * 1.471, 1.15, f(1.15) + d], [s * 1.456, 1.82, f(1.82) + d], [s, 0, 0], .012); seam(k, [s * 1.43, 1.831, -.78], [s * 1.43, 1.831, -2.44], [0, 1, 0], .014)
  // the open top: a dark slot in which the heads of the bottles stand
  k.at(s * 1.31, 1.832, -1.61, () => brick(k, .2, .004, 1.52, { m: 'ink' }))
  for (let i = 0; i < 5; i++) k.at(s * 1.31, 1.8, -.93 - i * .34, () => {
    k.lathe([[.125, .01], [.12, .035], [.085, .06], [.05, .068], [0, .07]], { n: 10, m: 'frame', soft: true }); k.tube([[-s * .03, .04, .02], [-s * .03, .085, .02], [-s * .01, .112, .018], [s * .04, .118, .014], [s * .2, .1, 0]], .034, { n: 6, m: 'metal', step: 2 })
    k.at(s * .17, .104, .003, () => { lx(k, s > 0 ? [[.044, 0], [.044, .05], [.03, .05], [0, .048]] : [[0, -.048], [.03, -.05], [.044, -.05], [.044, 0]], { n: 10, m: 'metal' }); k.at(s * .0502, 0, 0, () => lx(k, s > 0 ? [[.028, 0], [0, .002]] : [[0, -.002], [.028, 0]], { n: 9, m: 'ink' })) }, [0, 0, -s * .1]); k.at(-s * .04, .05, -.06, () => k.lathe([[.022, 0], [.022, .08], [0, .084]], { n: 7, m: 'frame' }))
  }, [0, s * [.06, -.14, .1, .22, -.08][i], 0])
}
// ---------------------------------------------------------------- extra armour of factory 112, February 1942: 15 mm sheets welded on
/** The extra plates of the small cast turret: on each side two behind the hood and two before it, a wedge at the front corner, the cheek in three flat pieces, three plates on the back. d: how far their faces stand out. Returns the ids of the plates for numbers on them, { 1: left behind, [-1]: right behind, 0: back }, and at(s, z, y), a point on the plates behind the hood. */
export function earlyPlates(k, { d = .022 } = {}) {
  const ids = {}, R = [[[-1.0, .175], [-.675, .175], [-.58, .61], [-.82, .6]], [[-.66, .175], [-.36, .175], [-.33, .615], [-.565, .61]]], out = (s, z, y, d) => { const [p, n] = onEarly(s, y, z), l = Math.hypot(...n); return p.map((v, i) => v + n[i] / l * d) }
  for (const s of [1, -1]) {
    const on = ([z, y]) => out(s, z, y, d), lay = (P, o) => panel(k, P.map(on), { out: [s, .5, 0], th: .02, ...o })
    k.one(() => { for (const P of R) lay(P) }); ids[s] = k.piece
    lay([[.125, .185], [.335, .19], [.3, .62], [.11, .625]], { hi: [2] }); lay([[.35, .19], [.61, .195], [.5, .605], [.315, .62]], { hi: [2] })
    // the corner and the cheek: flat facets in place of the round casting
    const T = [s * .44, .632, .66], U = [s * .51, .5, .9], V = [s * .645, .27, .92], Y = [s * .64, .12, .82], W = on([.625, .195]), X = on([.515, .605]), c = (x, y, z) => [s * x, y, z]
    panel(k, [X, T, U, V, W], { out: [s, .4, .4], th: .02, hi: [1] }); panel(k, [c(.3, .51, .965), U, V, c(.3, .27, 1.0)], { out: [0, .1, 1], th: .02, hi: [0] }); panel(k, [c(.3, .27, 1.0), V, W, Y, c(.3, .09, .89)], { out: [0, -.5, 1], th: .02 }); panel(k, [c(.3, .655, .7), T, U, c(.3, .51, .965)], { out: [0, 1, .5], th: .02 })
    }
  const b = (x, y) => [x, y, -1.235 + (y - .155) * .84 - .024]; k.one(() => { panel(k, [b(-.205, .165), b(.205, .165), b(.175, .605), b(-.175, .605)], { out: [0, .5, -1], th: .02 }); for (const s of [1, -1]) panel(k, [b(s * .218, .17), b(s * .44, .18), b(s * .32, .59), b(s * .188, .6)], { out: [0, .5, -1], th: .02 }) }); ids[0] = k.piece; for (const s of [1, -1]) for (const y of [.22, .4, .56]) put(k, b(s * (.215 - y * .06), y), [0, .64, -.77], () => k.lathe([[.02, 0], [.02, .014], [0, .02]], { n: 6 })); put(k, b(0, .42), [0, .64, -.77], () => k.lathe([[.052, -.01], [.048, .014], [.034, .02], [.03, .036], [0, .048]], { n: 10 }))
  // straight across from edge to edge, as the flat plates are
  return { ids, at: (s, z, y) => { const P = z < -.6675 + (y - .175) * .21 ? R[0] : R[1], t = (y - P[0][1]) / (P[3][1] - P[0][1]), a = lerp(P[0][0], P[3][0], t), e = lerp(P[1][0], P[2][0], t); return out(s, a, y, d).map((v, i) => lerp(v, out(s, e, y, d)[i], (z - a) / (e - a))) } }
}
/** The extra plates on the front of the hull: four across below, one in each upper corner, one between the hatch and the machine gun. */
export function frontPlates(k) {
  const lay = P => at(k, onFront(0, 1.13), () => k.plate(P.map(([x, y]) => [x, (y - 1.13) * 2]), .016, { b: .004 }))
  lay([[-.885, .905], [-.6, .905], [-.6, 1.145], [-.9, 1.145]]); lay([[-.585, .895], [-.09, .895], [-.09, 1.145], [-.585, 1.145]]); lay([[-.075, .895], [.565, .895], [.565, 1.15], [-.075, 1.15]]); lay([[.58, .905], [.885, .905], [.9, 1.145], [.58, 1.145]])
  for (const s of [1, -1]) lay([[s * (s > 0 ? .56 : .79), 1.165], [s * 1.235, 1.165], [s * .945, 1.5], [s * (s > 0 ? .56 : .79), 1.5]]); lay([[-.33, 1.165], [-.05, 1.165], [-.05, 1.5], [-.33, 1.5]])
}
/** A log from x0 to x1 across the vehicle, r thick, its ends cut. */
const log = (k, x0, x1, y, z, r, a = 0) => k.at((x0 + x1) / 2, y, z, () => { const l = Math.abs(x1 - x0) / 2; lx(k, [[0, -l], [r * .96, -l], [r, -l + .02], [r * .97, 0], [r * 1.03, l - .02], [r * .98, l], [0, l]], { m: 'trim', n: 10 }); for (const s of [1, -1]) lx(k, s > 0 ? [[r * .55, l + .001], [0, l + .002]] : [[0, -l - .002], [r * .55, -l - .001]], { m: 'frame', n: 9 }) }, [0, a, 0])
/** A sheet hung over an exhaust on the side s, bent round it and wider below: it throws the gas down. */
const skirtOver = (k, s) => { const H = (y, w, h) => Array.from({ length: 8 }, (_, i) => { const a = i / 7 * PI, [p, n] = onBack(s * .52 + Math.cos(a) * w, y); return p.map((v, j) => v + n[j] * Math.sin(a) * h) }), R = [H(1.32, .14, .13), H(1.2, .155, .165), H(1.05, .175, .17), H(.9, .2, .15)], b = R.length - 1; k.one(() => { A.begin(k, 'metal'); for (let i = 0; i < b; i++) for (let j = 0; j < 7; j++) { const P = [R[i][j], R[i][j + 1], R[i + 1][j + 1], R[i + 1][j]], a = (j + .5) / 7 * PI, n = [Math.cos(a) * 1, Math.sin(a) * .743, -Math.sin(a) * .669], c = [0, 1, 2].map(q => (P[1][(q + 1) % 3] - P[0][(q + 1) % 3]) * (P[3][(q + 2) % 3] - P[0][(q + 2) % 3]) - (P[1][(q + 2) % 3] - P[0][(q + 2) % 3]) * (P[3][(q + 1) % 3] - P[0][(q + 1) % 3])), out = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0 ? P : [...P].reverse(); k.quad(...out, n); k.quad(...[...out].reverse().map(p => p.map((v, q) => v - n[q] * .008)), n.map(v => -v)) } }) }

// ---------------------------------------------------------------- the mine roller PT-3
/** One set of the roller: five loose steel discs side by side, each with 18 hollow shoes round its rim that end in a spike. Its middle is x = 0, +X the outer side. */
const rollerSet = k => {
  for (let i = 0; i < 5; i++) k.at((i - 2) * .242, 0, 0, () => {
    lx(k, [[.13, -.034], [.345, -.03], [.385, -.05], [.385, .05], [.345, .03], [.13, .034]], { n: 16, hi: [3] })
    k.one(() => ring(18, (a, j) => k.at(0, 0, 0, () => { k.at(0, .398, 0, () => k.loft([{ y: -.018, p: rect(.17, .085) }, { y: .018, p: rect(.165, .075) }], { m: 'metal', low: false })); k.at(j % 2 ? .05 : -.05, .41, 0, () => k.loft([{ y: 0, p: rect(.05, .07) }, { y: .09, p: rect(.026, .016) }], { m: 'metal', low: false })) }, [a, 0, 0]), i * .07))
  })
  // the hubs: one tube between the discs, a round cap outside
  lx(k, [[0, -.58], [.13, -.58], [.13, .57], [.118, .585], [.1, .615], [.058, .63], [.05, .68], [0, .68]], { n: 14, hi: [2] })
}
/** The mine roller PT-3 in front of a T-34: two sets of five discs on one long axle, a beam that is hinged to the lower nose plate with a yoke and rises to the front, from there an arm to each side and back to the axle; a cable from the tow hooks over a pulley holds it up, two chains pull it along in reverse. */
export function mineRoller(rig, { z = 4.5, r = .5 } = {}) {
  roll(rig, [[1.22, z, r, 1.2]], k => real(k, () => rollerSet(k)))
  rig.add('body', null, k => real(k, () => {
    const up = zz => lerp(.72, 1.36, (zz - 3.0) / 2.5)
    k.mirror(() => {
      // lugs under the nose, the bent yoke
      for (const x of [.44, .58]) k.at(x, .66, 2.72, () => A.prism(k, [[-.14, .05], [.02, .1], [.12, .03], [.12, -.05], [.02, -.07], [-.16, -.07]], { w: .028, b: .004 }))
      k.at(.36, .655, 2.79, () => k.rod(.03, .3, { axis: 'x', m: 'metal', n: 8 })); beam(k, [.51, .66, 2.76], [.51, .665, 2.93], .1, .11, { b: .01 }); beam(k, [.53, .665, 2.9], [.2, .71, 3.1], .11, .12, { b: .01 })
      panel(k, [[0, .775, 2.99], [.44, .735, 2.93], [.15, .79, 3.22], [0, .79, 3.22]], { out: [0, 1, 0], th: .016 })
      // the arm to the side, back to the axle and the eye on it
      beam(k, [.06, up(5.36) - .06, 5.37], [.3, .98, 5.34], .12, .14, { b: .012 }); beam(k, [.27, 1.0, 5.345], [.545, .76, 5.33], .12, .14, { b: .012 }); beam(k, [.52, .8, 5.38], [.52, .52, z + .04], .1, .11, { b: .018 })
      k.at(.45, r, z, () => lx(k, [[0, 0], [.1, 0], [.1, .14], [0, .14]], { n: 16, hi: [1] }))
      k.at(.58, r, z, () => k.rod(.05, .06, { axis: 'x', m: 'metal', n: 10 })); chain(k, [.58, .86, 2.66], [.57, .58, z - .06], 11, { h: .12, r: .07 })
    })
    k.at(-.46, r, z, () => k.rod(.05, .92, { axis: 'x', m: 'metal', n: 10 }))
    // the beam: two channels face to face, their flanges stand out above and below; closed in front
    beam(k, [0, up(3.08), 3.08], [0, up(5.5), 5.5], .17, .17, { b: .004 }); for (const d of [.1, -.1]) beam(k, [0, up(3.1) + d, 3.1], [0, up(5.48) + d, 5.48], .25, .022, { b: 0 }); beam(k, [0, up(5.48), 5.46], [0, up(5.5) + .005, 5.52], .26, .24, { b: .008 }); k.one(() => { for (const x of [-.06, .06]) k.at(x, up(5.4) + .11, 5.4, () => k.lathe([[.018, 0], [.018, .03], [0, .034]], { n: 6, m: 'metal' })) })
    // the pulley lies flat on the beam; the cable runs from one tow hook round it to the other
    const P = [0, up(4.3) + .19, 4.3]; put(k, P, [0, .97, -.25], () => { k.lathe([[0, -.04], [.14, -.04], [.14, -.03], [.11, -.015], [.11, .015], [.14, .03], [.14, .04], [.125, .045], [.05, .03], [.045, .05], [0, .05]], { n: 14, hi: [6] }) }); k.at(0, up(4.36) + .1, 4.36, () => box(k, .07, .12, .18, { b: .01 }))
    const h = s => onFront(s * .58, .97, .07)[0]; A.cable(k, [h(1), [.3, .98, 3.0], [.15, 1.17, 3.95], [.12, P[1], P[2]], [0, P[1] + .015, P[2] + .12], [-.12, P[1], P[2]], [-.15, 1.17, 3.95], [-.3, .98, 3.0], h(-1)], { r: .016, eyes: false, step: 3 })
  }))
}
/** Chain from a to b that sags by h, n links long. */
export const chain = (k, a, b, n, { h = .06, r = .05, m = 'metal' } = {}) => k.one(() => { for (let i = 0; i < n; i++) { const p = t => a.map((v, j) => lerp(v, b[j], t) - (j === 1 ? Math.sin(t * PI) * h : 0)), [P, Q] = [p(i / n), p((i + 1) / n)], d = P.map((v, j) => Q[j] - v), l = Math.hypot(...d), c = P.map((v, j) => (v + Q[j]) / 2); put(k, c, [0, -d[2], d[1]].map(v => v * (d[1] > 0 ? 1 : -1)), () => k.at(0, 0, 0, () => { for (const x of [-1, 1]) k.at(x * r * .5, 0, 0, () => brick(k, r * .32, r * .32, l * 1.25, { m, low: false })); for (const z of [-1, 1]) k.at(0, 0, z * l * .52, () => brick(k, r * 1.3, r * .32, r * .36, { m, low: false })) }, [0, 0, i % 2 ? 1.2 : -.35]), d) } })

/** The small round housing of the tail light in the back edge of the engine cover. */
const deckEye = k => k.at(0, 1.6, -2.2, () => { k.lathe([[0, -.1], [.055, -.1], [.06, -.09], [.06, .08], [0, .08]], { axis: 'z', n: 12, hi: [1] }); k.lathe([[0, -.103], [.042, -.102]], { axis: 'z', n: 10, m: 'ink' }) })
/** Spurs for the track, a row of them strapped on the mudguard on the side s from z0 back to z1. */
const iceSpurs = (k, s, z0, z1) => k.one(() => { k.at(s * 1.37, 1.15, (z0 + z1) / 2, () => box(k, .12, .03, z0 - z1, { m: 'frame', b: 0 })); for (let z = z0 - .03; z > z1; z -= .075) k.at(s * 1.37, 1.19, z, () => box(k, .13, .05, .035, { m: 'metal', b: 0 })) })
/** The outline of a rhombus w wide and h high to each side on a wall, painted. at(u, v): the wall as [place, the way it looks]. */
const rhomb = (k, at, w, h, { t = .014, m = 'ink' } = {}) => { A.begin(k, m); const P = (u, v) => { const [p, n] = at(u, v), l = Math.hypot(...n); return [p.map((x, i) => x + n[i] / l * .007), n.map(x => x / l)] }, C = [[w, 0], [0, h], [-w, 0], [0, -h]], q = 1 - t * 2 / Math.min(w, h); C.forEach((c, i) => { const d = C[(i + 1) % 4], R = [c, d, d.map(x => x * q), c.map(x => x * q)].map(p => P(...p)), a = R[1][0].map((x, j) => x - R[0][0][j]), b = R[3][0].map((x, j) => x - R[0][0][j]), N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; if (N.reduce((e, x, j) => e + x * R[0][1][j], 0) < 0) R.reverse(); k.quad(...R.map(r => r[0]), R.map(r => r[1])) }) }

// ---------------------------------------------------------------- screens of wire, Berlin 1945
/** A net of flat wires in the four-cornered frame P (corners in order, in metres): nu wires from P0-P3 to P1-P2 ... nv the other way, w wide. Seen from both sides and drawn without an outline, so that it does not clot; full: how dense it looks. */
export const net = (k, P, nu, nv, { w = .01, m = 'frame', full = .9 } = {}) => k.clear(() => k.one(() => {
  A.begin(k, m); const q = (u, v) => [0, 1, 2].map(i => lerp(lerp(P[0][i], P[1][i], u), lerp(P[3][i], P[2][i], u), v)), line = (a, b) => { const e = b.map((v, i) => v - a[i]), g = P[1].map((v, i) => v - P[0][i]), h = P[3].map((v, i) => v - P[0][i]), c = (x, y) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], n = c(g, h), t = c(n, e), l = Math.hypot(...t) * 2 / w, N = n.map(v => v / Math.hypot(...n)), at = (p, s) => p.map((v, i) => v + t[i] / l * s), R = [at(a, -1), at(b, -1), at(b, 1), at(a, 1)]; k.quad(...R, N); k.quad(...[...R].reverse(), N.map(v => -v)) }
  for (let i = 1; i < nu; i++) line(q(i / nu, 0), q(i / nu, 1)); for (let i = 1; i < nv; i++) line(q(0, i / nv), q(1, i / nv))
}), { full })
/** The screen along one side of the hull (s: 1 left, -1 right): two light frames of angle iron with two panes of wire net each, parallel to the side plate and a good hand off it, on struts. */
export function hullScreens(k, s) {
  const p = (y, z) => [s * (1.52 - (y - 1.2) * .88), y, z], lo = 1.2, hi = 1.72
  for (const [a, b] of [[1.12, -.62], [-.72, -2.42]]) {
    // the ends slant as the plate does in front: [z at the lower edge, z at the upper edge]
    const E = [[a + .1, a], [(a + b) / 2 + .05, (a + b) / 2 - .05], [b + .1, b]], bar = (A0, B0, w = .05) => beam(k, A0, B0, .014, w, { m: 'accent', b: 0, up: [s * .67, .75, 0] })
    k.one(() => { bar(p(lo, E[0][0]), p(lo, E[2][0])); bar(p(hi, E[0][1]), p(hi, E[2][1])); for (const [l, h] of E) bar(p(lo, l), p(hi, h)) })
    for (const [i, j] of [[0, 1], [1, 2]]) net(k, [p(lo, E[j][0]), p(lo, E[i][0]), p(hi, E[i][1]), p(hi, E[j][1])], 9, 7, { w: .009, m: 'metal' })
    for (const z of [E[0][0] - .06, E[2][0] + .04]) { pipe(k, [p(1.3, z), onSide(s, 1.3, z + .02)[0]], .013, 'frame', 5); pipe(k, [p(1.64, z - .08), onSide(s, 1.5, z - .06)[0]], .013, 'frame', 5) }
  }
}
/** The cage round the turret of the T-34-85 as it stood on tank 237: in front at the right corner and along the right side a net of coarse wire in frames of round bar, a third one slopes over the front of the roof, on the left only bent bars are left. */
export function turretCage(k) {
  const A0 = [-.62, .34, 1.1], A1 = [-.44, 1.05, .97], B0 = [-1.15, .34, .56], B1 = [-1.02, 1.03, .5], C0 = [-1.12, .34, -.64], C1 = [-.99, 1.01, -.64], rod = (P, r = .014) => pipe(k, P, r, 'frame', 5)
  rod([A0, A1], .016); rod([B0, B1], .016); rod([C0, C1], .016); rod([A0, B0, C0]); rod([A1, B1, C1]); net(k, [B0, A0, A1, B1], 8, 9, { w: .009 }); net(k, [C0, B0, B1, C1], 13, 9, { w: .009 })
  for (const [a, y, z] of [[[-1.12, .5, .5], .5, .42], [[-1.03, .96, .5], .74, .4], [[-1.1, .5, -.6], .5, -.55], [[-1.0, .95, -.62], .74, -.55]]) rod([a, onCast(-1, y, z)[0]], .012)
  // over the roof: higher behind than in front, on four legs
  const R = [[-.52, 1.1, .84], [.93, 1.08, .74], [.84, 1.28, .2], [-.58, 1.31, .26]]; rod([...R, R[0]]); net(k, R, 15, 5, { w: .009 }); rod([R[0], [-.47, .78, .76]], .012); rod([R[1], [.72, .8, .5]], .012); rod([R[3], [-.6, .86, .2]], .012); rod([R[2], [.74, .84, .05]], .012)
  // what is left of the cage on the left
  rod([[1.05, .1, .62], [1.0, .42, .6], [.98, .72, .55], [1.07, .86, .52]], .016); rod([[.86, .72, .5], [1.0, .62, .6]], .012); rod([[.98, .7, .55], [1.1, .69, .5], [1.26, .7, .42]], .012); rod([[1.0, .56, .6], [1.14, .58, .5], [1.24, .57, .46]], .012); rod([[1.14, .7, .47], [1.1, .56, .55]], .01); rod([[.98, .73, .55], [1.02, .7, .1], [1.1, .52, -.42]], .013); rod([[1.1, .3, -.44], [1.09, .55, -.43]], .016); rod([[1.1, .36, -.44], onCast(1, .36, -.42)[0]], .012)
}
/** The white band of Berlin round the cast turret, from the height y0 to y1, on the walls with the given id. gap: [side, z0, z1], left free there for a number. */
export const castBand = (k, id, y0, y1, gap) => painted(k, id, () => k.one(() => {
  A.begin(k, 'accent'); const L = y => { let i = 0; while (i < CAST.length - 2 && CAST[i + 1][0] < y) i++; const t = (y - CAST[i][0]) / (CAST[i + 1][0] - CAST[i][0]), a = castHalf(CAST[i]).slice(2), b = castHalf(CAST[i + 1]).slice(2); return a.map((p, j) => between(p, b[j], t)) }, D = L(y0), m = (y0 + y1) / 2, E = L(m), U = L(y1)
  // the parts of the piece j that lie outside the gap, as shares of its length
  const parts = (s, j) => { const a = E[j][1], d = E[j + 1][1] - a; if (!gap || gap[0] !== s || Math.abs(d) < 1e-6) return [[0, 1]]; const [p, q] = [(gap[1] - a) / d, (gap[2] - a) / d].sort((x, y) => x - y); return [[0, Math.min(1, p)], [Math.max(0, q), 1]].filter(([x, y]) => y - x > 1e-3) }
  for (const [P, a, Q, b] of [[D, y0, E, m], [E, m, U, y1]]) for (let j = 0; j + 1 < P.length; j++) for (const s of [1, -1]) for (const [f, g] of parts(s, j)) {
    const q = [[between(P[j], P[j + 1], f), a], [between(P[j], P[j + 1], g), a], [between(Q[j], Q[j + 1], g), b], [between(Q[j], Q[j + 1], f), b]].map(([[x, z], y]) => [s * x, y, z]), u = q[2].map((v, i) => v - q[0][i]), v = q[3].map((w, i) => w - q[1][i]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) continue; n = n.map(w => w / l); const c = q[0]; if (n[0] * c[0] + n[2] * (c[2] + .2) < 0) { n = n.map(w => -w); q.reverse() }
    k.quad(...q.map(p => p.map((w, i) => w + n[i] * .005)), n)
  }
}))
/** A white strip painted on the roof of the cast turret, from x0 to x1 and z0 to z1. */
const roofStrip = (k, id, x0, x1, z0, z1, h = .006) => painted(k, id, () => k.one(() => { A.begin(k, 'accent'); for (let z = z0; z < z1 - 1e-6;) { const e = Math.min(z1, z < .42 ? Math.min(.42, z + .3) : z1); k.quad([x0, castRoof(z) + h, z], [x0, castRoof(e) + h, e], [x1, castRoof(e) + h, e], [x1, castRoof(z) + h, z], z < .42 ? [0, 1, 0] : [0, .972, .233]); z = e } }))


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

/** T-34 with FOG-1 flame throwers, as rebuilt in the field for the 1st Guards Tank Brigade, February 1942: on both mudguards beside the engine an armoured box with five bottles that fire to the side. Small cast turret with one big lid, pressed wheels with rubber, whitewashed, chains on the back. */
models['su-t-34-76-fog-1'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  const white = (k, off, fn) => A.coat(k, { camo: [A.patches({ size: 1.1, cover: .95, seed: 11, long: 1.5, m: 'accent' })], off }, fn)
  t34Gear(rig)
  rig.add('body', null, k => {
    white(k, [0, 0, 0], () => real(k, () => { t34Tub(k); t34Guards(k, { front: false, back: false }); t34RoundGuards(k); t34Upper(k); t34Hatch(k); t34BowGun(k); t34Deck(k); t34Back(k); for (const s of [1, -1]) fogBox(k, s) }))
    real(k, () => {
      t34Front(k, { spare: false }); t34FrontLamp(k, 1); t34FrontLamp(k, -1)
      for (const s of [1, -1]) { chain(k, onBack(s * .84, 1.58, .05)[0], onBack(s * .64, .97, .05)[0], 8, { h: 0, r: .07 }); chain(k, onBack(s * .64, .97, .05)[0], [s * .44, .76, -2.9], 3, { h: 0, r: .07 }) }
      deckEye(k)
      // right: a bar on the side plate, two rows of spurs for the track on the mudguard
      beam(k, onSide(-1, 1.32, 1.06, .03)[0], onSide(-1, 1.32, .1, .03)[0], .025, .025, { m: 'frame' }); k.one(() => { for (const z of [.95, .2]) at(k, onSide(-1, 1.32, z), () => box(k, .05, .05, .03, { b: 0 })) })
      // the pot of the aerial, folded down to the front
      k.at(-1.2, 1.25, 1.27, () => { k.lathe([[0, -.03], [.05, -.03], [.06, -.02], [.06, .2], [.05, .215], [.046, .2]], { axis: 'z', n: 14, hi: [2] }); k.lathe([[.046, .205], [0, .207]], { axis: 'z', n: 10, m: 'frame' }); k.at(.04, -.02, .05, () => box(k, .1, .05, .1, { b: .006 })) }, [0, -.35, 0])
      iceSpurs(k, -1, .9, .43); iceSpurs(k, -1, .33, -.15)
      for (const [z, y] of [[1.02, 1.49], [.23, 1.49], [-.29, 1.49]]) for (const s of [1, -1]) at(k, onSide(s, y, z), () => { box(k, .03, .05, .05, { b: 0 }); k.at(0, .03, .02, () => box(k, .03, .02, .08, { b: 0 })) })
    })
  })
  const { tur } = t34Mount(rig, [0, .455, .61], k => white(k, [3, 1, 2], () => gunEarly(k)), 2.38)
  rig.add('turret', tur, k => { let id; white(k, [3, 1, 2], () => real(k, () => { id = earlyTurret(k); earlyFittings(k) })); real(k, () => { sickle(k, id); for (const s of [1, -1]) painted(k, id, () => k.one(() => rhomb(k, (u, v) => onEarly(s, .41 + v, .36 - s * u), .15, .115))) }) })
  return { tur }
} }

/** T-34 of factory 112 with welded extra plates, built in February 1942, tank 162 on the Leningrad front in the summer of 1942: 15 mm sheets on the front of the hull and all round the small cast turret, no front mudguards, sheets hung over the exhausts, logs tied across the back. */
models['su-t-34e'] = { family: 'su-t-34', real: true, paint: { ...GREEN, trim: '#857453' }, build(rig) {
  t34Gear(rig)
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); t34Guards(k, { front: false }); t34Hatch(k); t34BowGun(k, { early: true }); t34Front(k, { spare: false }); frontPlates(k); t34Deck(k); t34Back(k); deckEye(k)
    kit(k, onFront(.83, 1.24, .012)[0], [0, 1, 0], () => A.lamp(k, .15, { foot: .1, cover: false })); k.at(-1.235, 1.2, 1.36, () => { k.lathe([[.055, -.06], [.055, .13], [.045, .14], [.042, .12]], { n: 12, hi: [1] }); k.lathe([[.042, .12], [0, .12]], { n: 10, m: 'ink' }) })
    // left: the tool box and the shovel; right: a long low box in front, two boards along the side plate, spurs and a coiled cable on the mudguard, a flat box behind
    t34Stowage(k, { cable: false }); kit(k, [-1.37, 1.14, 1.55], [0, 1, 0], () => A.bin(k, .2 * M, .11 * M, .95 * M, { straps: 0, lidH: .05 }))
    for (const [y, z] of [[1.31, 0], [1.44, .05]]) beam(k, onSide(-1, y, -.55 + z, .02)[0], onSide(-1, y, -2.1 + z, .02)[0], .025, .1, { m: 'trim', up: [0, .743, .6] }); k.one(() => { for (const z of [-.85, -1.05, -1.75]) put(k, ...onSide(-1, 1.375, z, .05), () => k.at(0, -.005, 0, () => brick(k, .016, .02, .31, { m: 'frame' }))) })
    iceSpurs(k, -1, .55, -.05); iceSpurs(k, -1, -.12, -.7); A.cable(k, [[-1.33, 1.24, .95], [-1.36, 1.235, .3], [-1.4, 1.24, -.4], [-1.38, 1.22, -.85], [-1.3, 1.2, -.98], [-1.24, 1.23, -.85], [-1.28, 1.25, -.3], [-1.24, 1.26, .5]], { r: .022, eyes: false, step: 2 })
    k.at(-1.36, 1.14, -1.52, () => box(k, .26, .1, .85, { m: 'trim', b: .01 }))
    for (const s of [1, -1]) skirtOver(k, s)
    // five short logs on the right, a long one on the left
    for (const [y, z, r] of [[1.53, -2.62, .1], [1.5, -2.83, .105], [1.31, -2.78, .1], [1.29, -2.99, .11], [1.47, -3.03, .085]]) log(k, -1.3, -.28 - (r - .1) * 3, y, z, r); log(k, -.24, 1.42, 1.37, -2.83, .095, -.03)
    k.one(() => { for (const x of [-1.05, -.5]) pipe(k, [[x, 1.6, -2.5], [x, 1.645, -2.66], [x, 1.62, -2.86], [x, 1.57, -3.07], [x, 1.42, -3.13], [x, 1.25, -3.11], [x, 1.17, -2.97], [x, 1.2, -2.76], [x, 1.3, -2.64]], .012, 'frame', 4) })
  }))
  const { tur } = t34Mount(rig, [0, .455, .61], k => gunEarly(k), 2.38)
  rig.add('turret', tur, k => {
    let P; real(k, () => { earlyTurret(k, { slim: .1 }); earlyFittings(k); P = earlyPlates(k) }); const o = { wide: .125 * M, w: .038 * M, gap: .035 * M }
    for (const s of [1, -1]) wrapFigures(k, '162', .3 * M, (a, b) => P.at(s, -.605 - s * a / M, .395 + b / M * .87).map((v, i) => (v + [s * .006, .003, 0][i]) * M), { on: P.ids[s], ...o })
    wrapFigures(k, '162', .3 * M, (a, b) => { const y = .385 + b / M * .77; return [-a, y * M, (-1.235 + (y - .155) * .84 - .03) * M] }, { on: P.ids[0], ...o })
  })
  return { tur }
} }

/** OT-34 of factory 183, a tank of the 31st Guards flame tank brigade in the summer of 1943: the flame thrower in place of the machine gun, six-sided turret with both round lids open, no spare links on the front plate, the right front mudguard lost, a shackle and a cable on the right hook. */
models['su-ot-34'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  t34Gear(rig, { wheels: ['disc', 'spider', 'spider', 'spider', 'disc'] })
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); t34Guards(k, { front: 1 }); t34Hatch(k); t34Flame(k); t34Front(k, { spare: false }); t34Deck(k); t34Back(k); deckEye(k); t34Lamps(k, { h: 1.5 }); t34Stowage(k, { cable: false }); hookedCable(k, -1)
    // two strips that held spare links, the rolled cover on the left mudguard
    for (const [y, l] of [[.905, .62], [1.115, .74]]) at(k, onFront(.02, y), () => box(k, l, .012, .025, { b: 0 }))
    kit(k, [1.33, 1.14, -.15], [0, 1, 0], () => A.bedroll(k, .8 * M, .11 * M), [1, 0, 0])
    t34Drum(k, -1, -1.4); t34Drum(k, 1, -1.4); for (const s of [1, -1]) t34Rail(k, s, 1.2, .2); t34Rail(k, -1, 0, -1.1)
  }))
  const { tur } = t34Mount(rig, [0, .465, .61], k => gunF34(k), 2.38)
  rig.add('turret', tur, k => real(k, () => { nutTurret(k); nutFittings(k, { open: true }) }))
  return { tur }
} }

/** T-34 of 1943 with the mine roller PT-3 of the series from March 1943, as the engineer tank regiments had it (the roller is drawn after photographs, the 76 mm tank behind it is assumed): two sets of five spiked discs in front of the tracks on one axle, hinged to the nose and held by a cable. Six-sided turret with the commander's cupola, no spare links on the front plate. */
models['su-t-34-mine-roller'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  t34Gear(rig, { perf: false }); mineRoller(rig)
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); t34Guards(k); t34Hatch(k); t34BowGun(k); t34Front(k, { spare: false }); t34Deck(k); t34Back(k); t34Lamps(k, { h: .3 }); t34Stowage(k, { cable: false })
    t34Drum(k, 1, -1.4); for (const s of [1, -1]) t34Rail(k, s, 1.2, .2); t34Rail(k, -1, 0, -1.1)
  }))
  const { tur } = t34Mount(rig, [0, .465, .61], k => gunF34(k), 2.38)
  rig.add('turret', tur, k => real(k, () => { nutTurret(k); nutFittings(k, { cupola: true }) }))
  return { tur }
} }

/** OT-34-85, as on the factory's photograph of 1944: a T-34-85 with the flame thrower in place of the machine gun, no spare links on the front plate, no aerial on the hull, one drum at the back on the right and two rows of spurs for the track before it. */
models['su-ot-34-85'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  t34Gear(rig)
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); t34Guards(k); t34Hatch(k); t34Flame(k); t34Front(k, { spare: false }); t34Deck(k); t34Back(k); t34Lamps(k, { h: 0 }); t34Stowage(k, { cable: false })
    t34Drum(k, -1, -1.4); iceSpurs(k, -1, .55, -.25); iceSpurs(k, -1, -.35, -1.15); for (const s of [1, -1]) t34Rail(k, s, .25, -.6); t34Rail(k, 1, -.75, -1.6); rivets(k, onFront(-.3, .87)[0], onFront(.3, .87)[0], 3, [0, .866, .5], .018)
  }))
  const { tur } = t34Mount(rig, [0, .475, .74], k => gunZis85(k), 3.76, .5)
  rig.add('turret', tur, k => real(k, () => { castTurret(k); castFittings(k, { early: true }) }))
  return { tur }
} }

/** T-34-85 with screens of wire net against shaped charges, tank 237 of the 11th Tank Corps at the Brandenburg Gate in Berlin, May 1945: light frames along the sides of the hull, a cage of coarse net round the right of the turret and over the front of its roof, the left part of it torn off. White band round the turret and white cross on its roof, no front mudguards, one spare link left on the front plate. */
models['su-t-34-85-screens'] = { family: 'su-t-34', real: true, paint: GREEN, build(rig) {
  t34Gear(rig)
  rig.add('body', null, k => real(k, () => {
    t34Tub(k); t34Upper(k); const id = k.piece; t34Guards(k, { front: false }); t34Hatch(k); t34BowGun(k); t34Front(k, { spare: false }); t34Deck(k); t34Back(k); t34Lamps(k, { h: 0 }); hookedCable(k, 1, false)
    // one spare link and the empty pegs beside it; a small white sign at the right edge
    at(k, onFront(-.27, .985), () => spareLinks(k, 1)); k.one(() => { for (const [x, y] of [[.02, 1.09], [.06, .9], [.36, .9], [.36, 1.09]]) at(k, onFront(x, y), () => k.lathe([[.02, 0], [.02, .022], [0, .026]], { n: 6, m: 'metal' })) })
    painted(k, id, () => k.one(() => { rhomb(k, (u, v) => onFront(-.9 + u, 1.33 + v * .5, .002), .06, .07, { t: .009, m: 'accent' }); for (const [w, h, y] of [[.008, .045, 1.395], [.07, .012, 1.275]]) { const q = (x, v) => onFront(x, y + v * .5, .006)[0]; k.quad(q(-.9 - w, -h), q(-.9 + w, -h), q(-.9 + w, h), q(-.9 - w, h), [0, .866, .5]) } }))
    for (const s of [1, -1]) hullScreens(k, s)
  }))
  const band = k => { gunZis85(k); k.one(() => { A.begin(k, 'accent'); for (const s of [1, -1]) for (const [[z0, y0], [z1, y1]] of [[[.396, .015], [.385, .08]], [[.385, .08], [.325, .18]]]) { const d = .004, l = Math.hypot(y1 - y0, z1 - z0), n = [0, (z0 - z1) / l, (y1 - y0) / l], P = [[s * .38, y0, z0], [s * .262, y0, z0], [s * .262, y1, z1], [s * .38, y1, z1]].map(p => p.map((v, i) => v + n[i] * d)); if (s > 0) P.reverse(); k.quad(...P, n) } }) }
  const { tur } = t34Mount(rig, [0, .475, .74], band, 3.76, .5)
  rig.add('turret', tur, k => {
    let id; real(k, () => { id = castTurret(k); roofStrip(k, id, -.07, .07, -1.38, .58); roofStrip(k, id, -.7, .7, -.02, .16); castFittings(k); roofStrip(k, id, -.36, .36, .6, .85, .024); castBand(k, id, .49, .655, [-1, .06, .6]); turretCage(k) })
    castNumber(k, -1, '237', .55, .33, .32, { on: id, wide: .125, w: .036, gap: .042 })
  })
  return { tur }
} }
