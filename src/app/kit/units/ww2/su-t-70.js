// The light tanks and gun carriers of the Gorky motor works: T-70, and the running gear and parts for SU-76M and what stands on that hull.
// Metres inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 the axle of the middle road wheel of the T-70. Measured from a side drawing and from photographs from the front, the back and both sides.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, painted, panel, pipe, put, real, rivets, seam } from './rolling.js'
import { skin } from '../../forms.js'
import { GREEN, flatStar, t34Number } from './su-t-34.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })

// ================================================================ the running gear
/** One small cast link of the T-70, .111 m: two pins across, windows between them, two pointed horns that take the wheel between them. */
export const t70Link = (k, w, p) => {
  for (const z of [-.33, .3]) k.at(0, .012, z * p, () => A.brick(k, w * .98, .075, p * .27, { m: 'rubber' })); k.at(0, .012, 0, () => A.brick(k, w * .22, .065, p * .42, { m: 'rubber' }))
  for (const s of [1, -1]) k.at(s * w * .27, 0, 0, () => k.loft([{ y: -.115, p: [[-.014, -.012], [.014, -.012], [.014, .012], [-.014, .012]] }, { y: .02, p: [[-.03, -p * .34], [.03, -p * .34], [.03, p * .34], [-.03, p * .34]] }], { m: 'metal', low: false }))
}
/** A road wheel, .52 m: one closed disc, sunk inside its rim, with a rubber tyre, six bolts and a pointed cap. r: its radius, w: the tyre. */
export function t70Wheel(k, r = .262, w = .11) {
  const h = w / 2; lx(k, [[r * .97, -h], [r, -h + .012], [r, h - .012], [r * .97, h], [r * .8, h]], { m: 'rubber', n: 20 }); lx(k, [[0, -h * .8], [r * .97, -h]], { m: 'frame', n: 14 })
  lx(k, [[r * .81, h - .004], [r * .8, h + .006], [r * .765, h + .006], [r * .72, h - .028], [r * .34, h - .024], [r * .32, h - .008], [r * .17, h - .006]], { n: 20, hi: [1] })
  A.studs(k, 6, r * .245, h - .008, .011); lx(k, [[r * .175, h - .01], [r * .16, h + .012], [r * .08, h + .034], [r * .045, h + .055], [0, h + .058]], { n: 9 })
}
/** The drive wheel in front: a smooth bulging disc with two oval holes and a drum in the middle, a ring with fifteen teeth behind it. */
export function t70Sprocket(k, r = .27) {
  const N = 15, d = PI / N, P = []; ring(N, a => { for (const [t, R] of [[-.62, r - .042], [-.3, r + .012], [-.12, r + .03], [.12, r + .03], [.3, r + .012], [.62, r - .042]]) P.push([Math.sin(a + t * d) * R, Math.cos(a + t * d) * R]) })
  k.at(.012, 0, 0, () => k.plate(P, .024, { m: 'metal', low: true, b: 0 }), [0, 0, -PI / 2]); lx(k, [[0, -.05], [r - .06, -.05], [r - .05, 0], [r - .05, .01]].map(([a, b]) => [a, b]), { m: 'frame', n: 16 })
  lx(k, [[r - .036, .01], [r - .036, .028], [r - .055, .044], [r * .5, .072], [r * .36, .074], [r * .3, .078]], { n: 26, hi: [1] }); lx(k, [[r * .27, .07], [r * .27, .118], [r * .24, .128], [0, .13]], { n: 18, hi: [1] })
  k.one(() => { for (const s of [1, -1]) k.at(.0605, s * r * .6, 0, () => k.at(0, 0, 0, () => lx(k, [[.036, .006], [0, .006]], { m: 'ink', n: 12 }), [0, 0, s * -.16], [1, .72, 1])) }); A.studs(k, N, r - .046, .034, .008, 'main', PI / N)
}
/** A return roller: a small drum with a steel rim. */
export const t70Roller = (k, r = .113) => { lx(k, [[r * .7, -.05], [r, -.05], [r, .045], [r * .82, .05]], { m: 'metal', n: 16 }); lx(k, [[r * .83, .05], [r * .8, .03], [r * .62, .012], [r * .36, .02], [r * .3, .045], [r * .16, .06], [0, .062]], { n: 14 }); A.studs(k, 6, r * .52, .018, .008) }
/**
 * The gear of the T-70 and of all that stands on that hull: one row of closed road wheels, three rollers above, teeth in front, the idler at the back is a road wheel too.
 * wheels, rollers: z of each ([z, y] for the rollers); sprocket, idler: [z, y]; half: to the middle of a track, w: its width (.26, later .30), wall: x of the hull side, arms: z of the bearings of the torsion bars.
 */
export const t70Gear = (rig, { wheels = [1.176, .586, 0, -.581, -1.162], rollers = [[.986, .8], [.161, .787], [-.87, .73]], sprocket = [1.79, .672], idler = [-1.764, .549], half = 1.045, w = .26, wall = .86, tyre = .11 } = {}) => {
  const look = fn => k => real(k, () => fn(k)), m = l => l.map(v => v * M), at = wheels.map(z => z * M)
  return A.gear(rig, {
    half: half * M, w: w * M, pitch: .111 * M, in: .035, link: t70Link, sag: .035, road: [{ at, y: .3 * M, r: .262 * M, look: look(k => t70Wheel(k, .262, tyre)) }],
    sprocket: { at: m(sprocket), r: .262 * M, look: look(t70Sprocket) }, idler: { at: m(idler), r: .262 * M, look: look(k => t70Wheel(k, .262, tyre)) }, rollers: { at: rollers.map(m), r: .113 * M, look: look(t70Roller) },
    // the bearings of the torsion bars with their arms, the brackets of the rollers, the housing of the last gears
    still: k => real(k, () => { const x = wall - half; k.one(() => { for (const z of wheels) { k.at(x, .385, z + .285, () => lx(k, [[.075, 0], [.075, .02], [.052, .03], [.05, .085], [.03, .095], [0, .095]], { n: 10 })); beam(k, [x + .07, .385, z + .285], [x + .09, .3, z], .035, .06) } for (const [z, y] of rollers) k.at(x, y, z, () => lx(k, [[.05, 0], [.035, .12], [0, .12]], { n: 8 })) }); k.at(x, sprocket[1], sprocket[0] - .04, () => lx(k, [[.3, 0], [.3, .02], [.2, .05], [.12, .07], [0, .07]], { n: 18 })) }),
  })
}

// ================================================================ the hull
/** Its sizes: the side view [z, y] from the nose around, the half width. */
export const T70 = { half: .86, roof: 1.369, front: .807, nose: [2.06, .703], back: [-1.422, -2.222, 1.043] }
/** A place on the front plate (62 degrees) and on the sloping deck at the back, for put(). */
export const t70Front = (x, y, d = 0) => [[x, y + d * .883, .807 + (1.369 - y) * 1.881 + d * .469], [0, .883, .469]]
export const t70Aft = (x, z, d = 0) => [[x, 1.369 + (z + 1.422) * .4075 + d * .926, z - d * .377], [0, .926, -.377]]
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up)

/** The driver's hatch of the T-70: a cast lid that stands out to the top, one long slot across it, hinges at the edge of the roof. scope: a turning periscope instead of the slot, as on the SU-76M. On its own: Y out, +Z up the plate, l long. */
export function t70Hatch(k, { w = .54, l = .74, scope = false } = {}) {
  const h = w / 2, R = (y, d) => { const o = A.oblong(w - d * 2, l - d * 2, .1, 3); return o.map(([x, z]) => [x, y === 0 ? 0 : .028 + Math.max(0, Math.min(1, (z + .03) / .17)) * .055 * Math.min(1, Math.max(0, (l / 2 - z) / .12)) + y, z]) }
  skin(k, [R(0, 0), R(.001, .012), R(.012, .03)], { hi: [] }); if (scope) put(k, [0, .056, l / 2 - .13], [0, .883, .469], () => { k.lathe([[.105, -.04], [.105, .01], [.095, .016], [.07, .018], [.07, .066]], { n: 18, hi: [1] }); k.at(0, .07, .004, () => k.lathe([[0, 0], [.08, 0], [.082, .004], [.08, .012], [0, .014]], { n: 18, hi: [3] }), [.06, 0, 0]); k.at(0, .042, .067, () => brick(k, .085, .03, .01, { m: 'glass' })) }, [0, .469, -.883]); else k.at(0, .0475, -.035, () => { box(k, .27, .012, .06, { b: .005 }); k.at(0, .008, 0, () => brick(k, .2, .006, .026, { m: 'ink' })) })
  for (const x of [-.17, 0, .17]) k.at(x, .03, l / 2 - .01, () => box(k, .09, .05, .05, { b: .01 })); k.at(0, .036, l / 2 + .004, () => k.rod(.015, w * .9, { axis: 'x', m: 'metal', n: 6 }))
  k.one(() => { const T = A.oblong(w + .05, l + .02, .12, 3).filter(([, z]) => z < l * .4).sort((a, b) => Math.atan2(a[0], -a[1]) - Math.atan2(b[0], -b[1])); k.tube(T.map(([x, z]) => [x, .002, z]), .007, { n: 4, m: 'main', step: 1 }) })
}
/** A tow hook with its spring catch on an upright plate: Y out, +Z up. */
export const catchHook = k => { box(k, .11, .02, .2, { b: .005 }); k.one(() => { for (const x of [-.04, .04]) for (const z of [-.06, .03]) k.at(x, .01, z, () => k.lathe([[.014, 0], [0, .014]], { n: 6 })) }); pipe(k, [[0, .0, .03], [0, .05, .0], [0, .062, -.05], [0, .04, -.095], [0, .01, -.09]], .018, 'main', 6); k.at(0, .03, .075, () => { box(k, .075, .04, .035, { b: .006 }); k.at(0, .012, -.03, () => box(k, .045, .02, .05, { b: .005 })) }) }
/** What the front of these hulls carries: the hatch (x), the bolted cover of the gears on the right, hooks and the cap of the starting handle below. half: the half width of the hull. */
export function t70Nose(k, { half = .86, hatch = .2, scope = false, cover = -.44, hooks = .73, cap = -.14 } = {}) {
  at(k, t70Front(hatch, 1.19), () => t70Hatch(k, { scope }))
  at(k, t70Front(cover, .84), () => { k.plate(A.oblong(.74, .4, .05), .014, { b: .004 }); k.one(() => { for (const x of [-.31, 0, .31]) for (const z of [-.165, .165]) k.at(x, .013, z, () => k.lathe([[.019, 0], [.012, .012], [0, .014]], { n: 7 })); for (const x of [-.34, .34]) k.at(x, .013, 0, () => k.lathe([[.019, 0], [.012, .012], [0, .014]], { n: 7 })) }); k.at(0, .012, .02, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.liftEye(k, .07), [0, 0, 1])) })
  seam(k, t70Front(-half + .01, .728)[0], t70Front(half - .01, .728)[0], [0, .883, .469], .012)
  const low = (x, y) => [[x, y, 2.06 - (.703 - y) * .5556], [0, -.486, .874]]
  for (const s of [1, -1]) at(k, low(s * hooks, .56), () => catchHook(k)); at(k, low(cap, .53), () => { k.plate([[-.1, -.045], [.1, -.045], [.12, 0], [.1, .045], [-.1, .045], [-.12, 0]], .022, { b: .006 }); k.at(0, .02, 0, () => k.lathe([[.052, 0], [.045, .03], [.02, .05], [0, .052]], { n: 12, soft: true })); for (const x of [-.085, .085]) k.at(x, .022, 0, () => k.lathe([[.016, 0], [.016, .015], [0, .017]], { n: 6 })) })
}
/** Hull, roof, front plate with the hatch and the bolted cover of the gears, hooks, the back plate. */
export function t70Hull(k) {
  const { half: W } = T70; A.prism(k, [[2.06, .703], [1.875, .37], [-1.547, .328], [-2.222, 1.043], [-1.422, 1.369], [.807, 1.369]].map(([z, y]) => [z, y, W]), { b: .012 }); t70Nose(k)
  // the ledge where the ring of the turret is wider than the hull
  k.at(.875, 1.336, -.055, () => box(k, .05, .062, .72, { b: .008 }))
}
/** The back half: a bolted plate on the left, on the right the outlet of the air with its slats that stand on edge, a spare road wheel. */
export function t70Deck(k, { wheel = true } = {}) {
  at(k, t70Aft(.42, -1.83), () => { k.plate([[-.42, -.4], [.42, -.4], [.42, .42], [-.42, .42]], .01, { b: .003 }) })
  k.one(() => { for (let i = 0; i < 5; i++) for (const e of [-1.47, -2.18]) at(k, t70Aft(.05 + i * .185, e, .01), () => k.lathe([[.014, 0], [0, .012]], { n: 5 })); for (let i = 1; i < 4; i++) for (const x of [.03, .81]) at(k, t70Aft(x, -1.47 - i * .178, .01), () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) })
  at(k, t70Aft(-.425, -1.79), () => { k.at(0, .002, 0, () => k.plate([[-.4, -.36], [.4, -.36], [.4, .38], [-.4, .38]], .004, { m: 'ink', b: 0 })); for (const s of [1, -1]) k.at(s * .4, .03, .01, () => box(k, .014, .09, .76, { b: .003 })); k.at(0, .03, -.36, () => box(k, .8, .07, .016, { b: .003 })); for (let i = 0; i < 7; i++) k.at(0, .052, .345 - i * .108, () => box(k, .79, .012, .1, { b: .003 }), [.62, 0, 0]) })
  // the spare wheel lies on the sloping plate, left of the louvres
  if (wheel) at(k, t70Aft(.42, -1.69, .064), () => k.at(0, 0, 0, () => t70Wheel(k, .262, .1), [0, 0, PI / 2]))
  // roof: seams, bolts, the lid over the filler
  k.one(() => { for (const x of [-.7, -.35, 0, .35, .7]) k.at(x, 1.369, -1.38, () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) }); seam(k, [-.2, 1.369, -.72], [-.2, 1.369, -1.4], [0, 1, 0], .012); k.at(-.32, 1.369, -1.2, () => k.lathe([[.09, 0], [.09, .012], [.075, .02], [0, .024]], { n: 16, hi: [1] }))
  // the back plate: hook, cap of the starting handle, lamp, the ends of the axles of the idlers
  const back = (x, y) => [[x, y, -2.222 + (1.043 - y) * .944], [0, -.686, -.727]]
  at(k, back(-.02, .56), () => catchHook(k)); at(k, back(-.17, .93), () => k.lathe([[.055, 0], [.055, .014], [.035, .02], [.03, .055], [0, .06]], { n: 12 })); at(k, back(.36, .86), () => box(k, .1, .04, .03, { b: .006 }))
  k.one(() => { for (const x of [-.6, -.1, .1, .62]) for (const y of [.95, .72]) at(k, back(x, y), () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) })
  k.mirror(() => k.at(.62, .549, -1.79, () => { lx(k, [[0, -.14], [.05, -.14], [.055, -.13], [.055, -.09], [.07, -.08], [.07, .3], [0, .3]], { n: 14 }); for (const z of [-.05, .05]) k.at(.06, .068, z, () => k.lathe([[.03, 0], [.03, .02], [0, .024]], { n: 8 })) }))
}
/** The mudguards in one line: rounded in front, falling a little to the back. out: their outer edge; line: [z, y] from the front to the back. */
export function t70Guards(k, { out = 1.172, wall = .86, line = [[2.05, .745], [2.035, .84], [1.975, .94], [1.87, 1.02], [1.74, 1.068], [1.58, 1.085], [.5, 1.058], [-1.83, .915], [-1.99, .9], [-2.12, .84], [-2.2, .755], [-2.235, .655]], slope = z => 1.369 - (z - .807) * .5316 } = {}) {
  k.mirror(() => {
    bent(k, line, wall, out, .012, { soft: true, inner: 'frame' }); bent(k, line.map(([z, y]) => [z, y - .001]), out - .003, out + .004, .034, { soft: true })
    const F = line.filter(([z]) => z > .5); panel(k, [...F.map(([z, y]) => [wall + .006, y - .004, z]), [wall + .006, slope(1.4) - .02, 1.4], [wall + .006, slope(2) - .02, 2.02]], { out: [-1, 0, 0], th: .008 })
  })
}
/** Straps that hold a mudguard: from the wall down to its outer edge. */
export const t70Struts = (k, s, list, y, { wall = .86, out = 1.15, rise = .2 } = {}) => { for (const z of list) k.one(() => { beam(k, [s * (wall + .012), y(z) + rise, z], [s * out, y(z) + .012, z], .045, .012); k.at(s * (wall + .01), y(z) + rise * .55, z, () => box(k, .016, rise, .05, { b: 0 })); beam(k, [s * wall, y(z) + .008, z], [s * out, y(z) + .008, z], .045, .012) }) }
/** The hood over the inlets of the engine on the right: nets on its upper slope, a plain plate outside; two silencers behind it. */
export function t70Hood(k, { z0 = -1.02, z1 = .6 } = {}) {
  const R = (z, d) => [[-.42, 1.36], [-.42, 1.49], [-.645, 1.575], [-.9, 1.45], [-1.02, 1.19], [-.86, 1.16], [-.86, 1.36]].map(([x, y], i) => [x, y, z - d * (i === 0 || i > 3 ? 0 : [0, .02, .1, .06][i])]); skin(k, [R(z0, -1), R(z1, 1)])
  const p = (u, v) => [-.645 - .255 * v, 1.575 - .125 * v, z0 + .12 + (z1 - z0 - .24) * u], n = [-.44, .9, 0]
  for (let i = 0; i < 3; i++) put(k, p((i + .5) / 3, .5), n, () => { const l = (z1 - z0 - .3) / 3; k.at(0, .002, 0, () => k.plate([[-.115, -l / 2], [.115, -l / 2], [.115, l / 2], [-.115, l / 2]], .006, { m: 'frame', b: 0 })); k.one(() => { for (let j = 0; j < 9; j++) k.at(0, .008, -l / 2 + (j + .5) * l / 9, () => A.brick(k, .22, .006, .008, { m: 'metal' })); for (let j = 0; j < 4; j++) k.at(-.0825 + j * .055, .009, 0, () => A.brick(k, .008, .006, l * .98, { m: 'metal' })) }) }, [0, 0, 1])
  k.one(() => { for (const z of [z0 + .3, z1 - .4]) for (const d of [0, .08]) pipe(k, [[-.47, 1.505, z + d], [-.47, 1.54, z + d], [-.53, 1.56, z + d], [-.53, 1.53, z + d]], .007, 'main', 4) })
}
export function t70Silencers(k) {
  for (const [y, z, P] of [[1.225, -1.35, [[-.5, 1.37, -1.09], [-.52, 1.43, -1.12], [-.62, 1.445, -1.13], [-.85, 1.445, -1.13], [-.965, 1.425, -1.13], [-1.01, 1.36, -1.14], [-1.015, 1.27, -1.17], [-1.01, 1.225, -1.24], [-1.01, 1.225, -1.36]]], [1.03, -1.28, [[-.86, 1.18, -1.08], [-.96, 1.18, -1.08], [-1.01, 1.12, -1.09], [-1.01, 1.04, -1.13], [-1.01, 1.03, -1.2], [-1.01, 1.03, -1.3]]]]) {
    pipe(k, P, .034, 'main', 8); k.at(-1.01, y, z - .5, () => { lz(k, [[0, -.05], [.032, -.05], [.032, 0], [.06, .004], [.085, .03], [.085, .47], [.06, .496], [.034, .5]], { n: 16 }); lz(k, [[.024, -.0505], [0, -.051]].reverse(), { n: 8, m: 'ink' }) }); for (const q of [.12, .38]) k.at(-.935, y, z - .5 + q, () => { box(k, .15, .035, .03, { b: 0 }); lz(k, [[.09, -.015], [.09, .015]], { n: 16 }) })
  }
}
/** Lamp and horn on their brackets on the left of the front. */
export function t70Lamps(k) {
  k.at(.97, 1.31, .95, () => { lz(k, [[0, -.12], [.045, -.105], [.085, -.05], [.1, .01], [.106, .015], [.106, .04], [.09, .044]], { n: 18, hi: [4] }); lz(k, [[.09, .04], [.05, .05], [0, .054]], { n: 16, m: 'glass' }); k.at(0, -.13, -.03, () => box(k, .05, .09, .05, { b: .008 })) }); k.at(1.0, 1.215, .72, () => { lz(k, [[0, -.09], [.045, -.085], [.05, -.02], [.028, 0], [.03, .03], [.055, .065], [.055, .07]], { n: 14, m: 'frame' }); lz(k, [[.05, .066], [0, .03]], { n: 12, m: 'ink' }) })
  beam(k, [.865, 1.18, .9], [1.04, 1.18, .9], .12, .014); beam(k, [.865, 1.13, .72], [1.04, 1.13, .72], .12, .014); beam(k, [1.03, 1.17, .9], [1.14, 1.075, .82], .03, .012)
}
/** Tool boxes with sloping lids on the left mudguard: list = [front, back] of each, y(z): the height of the mudguard, x: the wall, w: how wide. */
export function t70Boxes(k, list, y, { x = .862, w = .268, h = .335 } = {}) {
  for (const [z1, z0] of list) { const b = y((z0 + z1) / 2), q = y(z0) - b, P = z => [[x, b - .01], [x + w, b - .01], [x + w, b + h * .34], [x + w * .27, b + h], [x, b + h]].map(([a, c]) => [a, c + (z > (z0 + z1) / 2 ? -q : q), z]); skin(k, [P(z0), P(z1)]); for (const z of [z0 + .16, z1 - .16]) { put(k, [x + w * .33, b + h - .015, z], [.75, .66, 0], () => box(k, .06, .02, .09, { b: .004 })) } k.at(x + w + .004, b + h * .3, (z0 + z1) / 2, () => { box(k, .014, .06, .04, { m: 'metal', b: 0 }) }); seam(k, [x + w, b + h * .31, z0 + .01], [x + w, b + h * .31, z1 - .01], [1, 0, 0], .008) }
}
/** All that lies on the left mudguard of the T-70, with a crowbar. */
export function t70Stowage(k, y = z => 1.058 - (.5 - z) * .0614) {
  t70Lamps(k); t70Boxes(k, [[-.15, -.9], [-1.0, -1.75]], y)
  k.at(1.03, y(.35) + .025, .35, () => beam(k, [0, 0, -.42], [.0, .02, .45], .025, .025, { m: 'frame' }))
}

// ================================================================ the turret
// Its frame: y = 0 is the roof of the hull, x = 0 and z = 0 the middle of the ring (x = .25, z = -.055 on the hull).
const F = t => [.4 - .04 * t, .455 - .287 * t], S = t => [.595 - .223 * t, .14 - .15 * t], B = t => [.596 - .236 * t, -.973 + .313 * t], TOP = .573
/** The corners of a side plate for A.onWall and for numbers. */
export const t70Wall = s => { const p = (q, t) => [s * (q(t)[0] + .015), t * TOP, q(t)[1]]; return [p(S, .28), p(B, .28), p(B, 1), p(S, 1)] }
/** The welded turret of the T-70: flat plates that lean in, the back overhangs, the edges of the side plates stand out. Returns the ids of the side plates (1 left, -1 right). */
export function t70Turret(k) {
  const o = (t, cut) => { const f = F(t), s = S(t), b = cut ? [B(t)[0], -.543] : B(t); return [[0, f[1]], f, s, b, [0, b[1]]] }, ids = {}
  k.lathe([[.58, -.012], [.58, .012], [.4, .012]], { n: 32 }); A.shell(k, [A.slice(o(0, true), .008), A.slice(o(.28, true), TOP * .28)], { b: 0 }); A.shell(k, [A.slice(o(.27), TOP * .27), A.slice(o(1), TOP)], { b: .012 })
  for (const s of [1, -1]) {
    const p = (q, t, dz = 0) => { const [x, z] = q(t); return [s * (x + .012), t * TOP, z + dz] }, P = [p(S, .01), [s * (B(.01)[0] + .012), .006, -.545], [s * (B(.26)[0] + .012), .15, -.575], p(B, .29, -.045), p(B, 1, -.03), p(S, 1)]
    ids[s] = panel(k, P, { out: [s, .3, 0], th: .034, hi: [4, 5] }).id
    A.onWall(k, t70Wall(s), .24, .32, () => k.lathe([[.045, 0], [.045, .008], [.036, .02], [.014, .032], [0, .034]], { n: 12 }))
    // the plates beside the gun and a loop for lifting on each
    const a = [S(0), F(0)], c = [S(1), F(1)], W = [[s * a[0][0], .01, a[0][1]], [s * a[1][0], .01, a[1][1]], [s * c[1][0], TOP, c[1][1]], [s * c[0][0], TOP, c[0][1]]]; panel(k, W.map(([x, y, z], i) => [x + s * .015, y, z + (i === 1 || i === 2 ? .03 : -.012)]), { out: [s, .3, .6], th: .03, hi: [1] })
    A.onWall(k, W, .42, .62, () => pipe(k, [[-.035, .0, -.12], [-.035, .02, .0], [-.03, .04, .05], [0, .05, .08], [.03, .04, .05], [.035, .02, .0], [.035, 0, -.12]], .011, 'main', 5))
  }
  // back: a loop and the flap of the port; the roof with the round lid and its turning periscope, a hood for the sight
  const back = (x, y) => [[x, y, B(y / TOP)[1]], [0, .44, -.9]]; at(k, back(.0, .42), () => pipe(k, [[-.035, 0, -.14], [-.035, .02, -.02], [-.03, .035, .04], [0, .045, .07], [.03, .035, .04], [.035, .02, -.02], [.035, 0, -.14]], .011, 'main', 5)); at(k, back(.2, .44), () => k.at(0, .015, 0, () => k.lathe([[.045, -.09], [.045, .09], [0, .09]], { axis: 'z', n: 10 })))
  k.at(.07, TOP, -.21, () => {
    k.lathe([[.258, -.005], [.258, .02], [.245, .032], [.225, .036]], { n: 28, hi: [1] }); k.lathe([[.225, .03], [.225, .046], [.212, .056], [0, .06]], { n: 26, hi: [1] }); for (const x of [-.06, .06]) k.at(x, .045, -.235, () => box(k, .05, .05, .08, { b: .008 }))
    k.at(.02, .058, .06, () => { k.lathe([[.085, 0], [.085, .012], [.07, .018], [0, .018]], { n: 14, hi: [1] }); skin(k, [[[-.06, .015, -.09], [.06, .015, -.09], [.06, .02, -.09], [-.06, .02, -.09]], [[-.062, .015, -.02], [.062, .015, -.02], [.055, .062, -.02], [-.055, .062, -.02]], [[-.062, .015, .05], [.062, .015, .05], [.055, .07, .06], [-.055, .07, .06]]], { hi: [2] }); k.at(0, .042, .058, () => brick(k, .1, .034, .008, { m: 'glass' })) }); kit(k, [-.1, .058, -.05], [0, 1, 0], () => A.handle(k, .18, .06), [1, 0, 0])
  }); k.at(.075, TOP - .012, .13, () => box(k, .12, .05, .07, { b: .008 })); k.at(-.25, TOP, -.3, () => k.lathe([[.06, 0], [.06, .014], [.04, .024], [0, .028]], { n: 12 }))
  return ids
}
/** The 45 mm gun with its mantlet. y = 0 is the axis of the trunnions and of the bore, z = 0 the trunnions (z = .523 of the turret), x = 0 the middle of the mantlet; gx: where the gun lies in it. */
export function gun20K(k, { gx = -.12 } = {}) {
  // the round cheeks inside, the bolted covers of the trunnions, then the cast shell that rolls round them
  const arc = Array.from({ length: 7 }, (_, i) => { const a = -.2 - i / 6 * (PI - .3); return [-Math.sin(a) * .17, Math.cos(a) * .17] }); A.prism(k, [[-.3, .24], [-.03, .185], ...arc, [-.06, -.2], [-.12, -.28], [-.3, -.24]], { w: .735, b: .006 })
  for (const s of [1, -1]) put(k, [s * .367, 0, -.02], [s, 0, 0], () => { k.lathe([[.068, 0], [.068, .008], [.06, .012], [0, .012]], { n: 18, hi: [1] }); k.one(() => ring(4, a => k.at(Math.sin(a) * .043, .011, Math.cos(a) * .043, () => k.lathe([[.011, 0], [0, .009]], { n: 6 })))) })
  const N = 11, C = (x, r, q) => [...Array.from({ length: N }, (_, i) => { const a = -.12 + i / (N - 1) * (PI + .24); return [x, Math.cos(a) * r, Math.sin(a) * r] }), ...Array.from({ length: 9 }, (_, i) => { const a = -.06 + (8 - i) / 8 * (PI + .12); return [x, Math.cos(a) * q, Math.sin(a) * q] })]
  skin(k, [C(-.395, .185, .165), C(-.39, .212, .15), C(-.375, .226, .14), C(-.335, .226, .14), C(-.3, .214, .14), C(.3, .214, .14), C(.335, .226, .14), C(.375, .226, .14), C(.39, .212, .15), C(.395, .185, .165)], { soft: true })
  for (const s of [1, -1]) k.at(s * .3, .185, .11, () => pipe(k, [[-.03, 0, .03], [-.03, .045, .01], [0, .085, -.01], [.03, .045, .01], [.03, 0, .03]], .009, 'main', 5))
  k.at(gx, 0, 0, () => { lz(k, [[.19, .1], [.165, .19], [.13, .245], [.1, .29], [.088, .33], [.084, .46], [.078, .468], [.068, .468]], { n: 22, soft: false, hi: [5] }); k.at(-.075, .02, .36, () => { box(k, .02, .02, .24, { b: .004 }) }) })
  // the machine gun and the hole of the sight on its left
  k.at(gx + .19, .02, .195, () => { lz(k, [[.045, 0], [.04, .025], [.026, .03]], { n: 14, soft: true }); lz(k, [[.024, .028], [0, .029]], { n: 10, m: 'ink' }); lz(k, [[.014, .02], [.014, .17], [.007, .171], [0, .168]], { n: 8, m: 'metal' }) }); k.at(gx + .3, .005, .2, () => { lz(k, [[.034, -.02], [.03, .014], [.021, .016]], { n: 12 }); lz(k, [[.021, .015], [0, .016]], { n: 10, m: 'ink' }) })
  k.moving('recoil', [0, 0, .4], () => k.at(gx, 0, 0, () => A.barrel(k, [[.4, .069], [.838, .069], [.903, .0475], [1.6, .041], [1.602, .046], [1.622, .046]], { n: 16, bore: .0225 })))
}

/** T-70 of the Gorky works, 1942-43: a small low tank with a smooth sloped front, five closed road wheels, the angular turret left of the middle, the hood of the engine and two silencers on the right. */
models['su-t-70m'] = { family: 'su-t-70', real: true, paint: GREEN, build(rig) {
  const y = z => 1.058 - (.5 - z) * .0614; t70Gear(rig)
  rig.add('body', null, k => real(k, () => { t70Hull(k); t70Deck(k); t70Guards(k); t70Hood(k); t70Silencers(k); t70Stowage(k); t70Struts(k, 1, [.05, -.95, -1.88], y); t70Struts(k, -1, [1.0, .1, -.7, -1.95], y) }))
  const tur = rig.node(null, [.25 * M, T70.roof * M, -.055 * M]), g = rig.node(tur, [-.03 * M, .294 * M, .523 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gun20K(k))), mouth: [[-.12 * M, 0, 1.622 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  rig.add('turret', tur, k => { let ids; real(k, () => { ids = t70Turret(k) }); for (const s of [1, -1]) t34Number(k, '244', t70Wall(s), [.56, .5], .22, { s, on: ids[s], wide: .115 * M, w: .034 * M, gap: .04 * M }) })
  return { tur }
} }

// ================================================================ T-60, and the hull that also carries the rockets of the BM-8-24
// Its own frame: z = 0 as on the factory's drawing of the hull (the middle of the turret ring is z = -.164), y = 0 the ground.
/** Sizes of the T-60: the half width and the roof of the hull, the outer edge of the mudguards, the middle of the turret ring [x, y, z]. */
export const T60 = { half: .852, roof: 1.307, out: 1.15, ring: [.293, 1.307, -.164] }
/** A place on the front plate (72 degrees from upright) and on the sloping deck at the back of the T-60, for put(). */
export const t60Front = (x, y, d = 0) => [[x, y + d * .9506, .388 + (1.307 - y) * 3.061 + d * .3105], [0, .9506, .3105]]
export const t60Aft = (x, z, d = 0) => [[x, 1.307 + (z + .992) * .3812 + d * .9344, z - d * .3562], [0, .9344, -.3562]]
const t60Low = (x, y, d = 0) => [[x, y - d * .474, 1.693 + (y - .442) * .5389 + d * .88], [0, -.474, .88]], t60Back = (x, y, d = 0) => [[x, y - d * .508, -1.447 - (y - .33) * .5899 - d * .861], [0, -.508, -.861]]
const nut = (k, r = .012) => k.lathe([[r, 0], [r * .84, r * .8], [0, r]], { n: 5 }), dome = (k, r) => k.lathe([[r, 0], [r * .94, r * .28], [r * .7, r * .58], [r * .36, r * .76], [0, r * .8]], { n: 12, soft: true })

/** The gear of the T-60: four closed road wheels a side, three rollers, teeth in front, the idler is a road wheel too. spoke: another look for the idler. */
export const t60Gear = (rig, { wheels = [1.13, .4, -.33, -1.06], rollers = [[.92, .765], [.07, .75], [-.68, .72]], sprocket = [1.735, .67], idler = [-1.655, .555], look, last } = {}) => {
  const see = fn => k => real(k, () => fn(k)), m = l => l.map(v => v * M), wheel = look ?? (k => t70Wheel(k, .262, .11)), half = 1.02, x = T60.half - half
  return A.gear(rig, {
    half: half * M, w: .26 * M, pitch: .098 * M, in: .035, link: t70Link, sag: .03, road: [{ at: m(wheels), y: .3 * M, r: .262 * M, look: see(wheel) }],
    sprocket: { at: m(sprocket), r: .252 * M, look: see(k => t70Sprocket(k, .256)) }, idler: { at: m(idler), r: .262 * M, look: see(last ?? wheel) }, rollers: { at: rollers.map(m), r: .107 * M, look: see(k => t70Roller(k, .107)) },
    // bearings of the torsion bars in their bolted rings, the arms, rubber stops above the first and the last wheel, brackets of the rollers, the housing of the last gears
    still: k => real(k, () => {
      for (const z of wheels) k.at(x, .425, z + .235, () => { lx(k, [[.07, 0], [.07, .02], [.05, .03], [.048, .085], [.028, .095], [0, .095]], { n: 12 }); k.one(() => ring(7, a => k.at(0, Math.cos(a) * .098, Math.sin(a) * .098, () => lx(k, [[.011, 0], [0, .011]], { n: 5 })), -1.9)); beam(k, [.07, 0, 0], [.1, -.125, -.235], .035, .055) })
      for (const [z, d] of [[wheels[0] - .04, 1], [wheels[3] - .1, 1]]) k.at(x, .63, z, () => { k.loft([{ y: -.075, p: [[0, -.045], [.075, -.045], [.075, .045], [0, .045]] }, { y: -.03, p: [[0, -.045], [.075, -.045], [.075, .045], [0, .045]] }, { y: .04, p: [[0, -.032], [.02, -.032], [.02, .032], [0, .032]] }], {}); k.at(.02, .02, 0, () => lx(k, [[.012, 0], [0, .01]], { n: 5 })); for (const q of [-.065, .065]) k.at(0, -.06, q * d, () => lx(k, [[.011, 0], [0, .01]], { n: 5 })) })
      for (const [z, y] of rollers) k.at(x, y, z, () => lx(k, [[.05, 0], [.035, .12], [0, .12]], { n: 8 }))
      k.at(x, sprocket[1], sprocket[0], () => { lx(k, [[.228, -.02], [.228, .012], [.19, .02], [.17, .05], [.1, .07], [.1, .13], [0, .13]], { n: 24, hi: [1] }); k.one(() => ring(16, a => k.at(.012, Math.cos(a) * .209, Math.sin(a) * .209, () => lx(k, [[.01, 0], [0, .01]], { n: 5 })))) })
      k.at(x, idler[1], idler[0], () => { lx(k, [[.07, -.01], [.07, .06], [.05, .09], [.04, .14], [0, .14]], { n: 12 }) })
    })
  })
}
/** The other road wheel of the T-60, cast with six spokes, as the Moscow works used it in 1941 (the look for t60Gear): open between the spokes, a round boss with six bolts. */
export function t60Spoke(k, r = .262, w = .11) {
  const h = w / 2, star = (q, e, v) => Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3, P = (R, t) => [Math.sin(a) * R + Math.cos(a) * t, Math.cos(a) * R - Math.sin(a) * t], b = a + PI / 6; return [P(q, -e), P(q, e), P(.12, e * .8), [Math.sin(b) * v, Math.cos(b) * v], ].concat(i < 5 || e < .02 ? [[Math.sin(a + PI / 3) * .12 - Math.cos(a + PI / 3) * e * .8, Math.cos(a + PI / 3) * .12 + Math.sin(a + PI / 3) * e * .8]] : [[-e * .8, .12]]) }).flat()
  lx(k, [[r * .86, -h], [r * .985, -h], [r, -h + .01], [r, h - .01], [r * .985, h], [r * .86, h]], { m: 'rubber', n: 17 }); lx(k, [[r * .87, h + .003], [r * .8, h + .003], [r * .785, -h * .7]], { n: 17, hi: [1] }); lx(k, [[r * .785, -h * .7], [r * .87, -h - .002]], { m: 'frame', n: 12 })
  k.at(-.012, 0, 0, () => k.plate(star(r * .8, .03, .078), .03, { low: true, b: 0 }), [0, 0, -PI / 2]); k.one(() => ring(6, a => beam(k, [.022, Math.cos(a) * .07, Math.sin(a) * .07], [.022, Math.cos(a) * r * .79, Math.sin(a) * r * .79], .014, .014, { b: 0 }), PI / 6))
  lx(k, [[0, -.03], [.078, -.03], [.08, .03], [.06, .05], [.03, .066], [0, .07]], { n: 11, hi: [2] }); k.one(() => ring(6, a => k.at(.046, Math.cos(a) * .066, Math.sin(a) * .066, () => lx(k, [[.011, -.006], [0, .012]], { n: 5 }))))
}
/** The driver's hood of the T-60 in the middle of the front plate: a flap with two hinges and a block with a slit, a round plug beside it, the lid on its roof. open: how far the lid stands up. */
export function t60Hood(k) {
  const F = (x, t) => [x * (1 - t) * .466 + x * t * .352, 1.085 + (1.307 - 1.085) * t, 1.062 - .137 * t], n = [0, .525, .851], R = T60.roof
  panel(k, [F(-1, 0), F(1, 0), F(1, 1), F(-1, 1)], { out: n, th: .02, hi: [2] })
  for (const s of [1, -1]) panel(k, [F(s, 0), F(s, 1), [s * .352, R, .36], [s * .42, R, .37]], { out: [s, .5, 0], th: .02, hi: [0] })
  panel(k, [F(-1, 1), F(1, 1), [.352, R, .36], [-.352, R, .36]], { out: [0, 1, 0], th: .012 })
  // welds on both edges of the front
  for (const s of [1, -1]) pipe(k, [F(s, .02), F(s, .5), F(s, .98)], .007, 'main', 5)
  const at = (x, t, fn) => { const p = F(1, t); put(k, [x, p[1], p[2]], n, fn) }
  at(.076, .5, () => k.plate([[-.23, -.12], [.23, -.12], [.23, .118], [-.23, .118]], .012, { b: .003 }))
  for (const x of [-.14, .3]) at(x, .97, () => { for (const d of [-.032, .032]) { k.at(d, .018, -.055, () => box(k, .034, .014, .12, { b: .003 })); k.at(d, .026, -.095, () => nut(k, .009)); k.at(d, .026, -.06, () => nut(k, .009)); k.at(d, .016, .008, () => lx(k, [[.017, -.03], [.017, .03]], { n: 9 })) } })
  at(.076, .56, () => { k.at(0, .03, .02, () => box(k, .13, .04, .03, { b: .006 })); k.at(0, .034, -.022, () => box(k, .13, .03, .026, { b: .005 })); k.at(0, .022, 0, () => brick(k, .11, .03, .018, { m: 'ink' })); for (const x of [-.045, .045]) k.at(x, .046, .02, () => nut(k, .009)); for (const x of [-.105, .105]) for (const z of [-.04, .04]) k.at(x, .0125, z, () => k.lathe([[.011, 0], [0, .0005]], { n: 8, m: 'ink' })) })
  at(-.24, .26, () => { k.lathe([[.036, 0], [.036, .008], [.02, .024], [0, .026]], { n: 14, soft: true }) })
  // the strip with five bolts below, its catch
  const y = 1.066; put(k, ...t60Front(0, y), () => { k.plate([[-.466, -.035], [.466, -.035], [.466, .03], [-.466, .03]], .009, { b: .002 }); for (const x of [-.44, -.22, -.01, .2, .43]) k.at(x, .009, -.018, () => nut(k, .011)); k.at(.2, .014, -.03, () => box(k, .025, .02, .05, { b: .004 })) })
  // the lid: pressed, with a round edge and cut corners, its hinge at the back
  k.at(0, R, .685, () => { const P = [[-.33, -.215], [.33, -.215], [.33, .07], [.22, .2], [.17, .22], [-.17, .22], [-.22, .2], [-.33, .07]], S = (y, q) => P.map(([x, z]) => [x * q, y, z * q]); skin(k, [S(.006, .97), S(.014, 1), S(.03, .985), S(.046, .92), S(.05, .85)], { hi: [2] }); for (const x of [-.2, .2]) k.at(x, .025, -.225, () => box(k, .09, .03, .05, { b: .006 })) })
}
/** Hull of the T-60: front plate with the cover of the gears and the driver's hood, hooks, the round ends of the side plates, back plate, the seams of the sides with their rivets. */
export function t60Hull(k) {
  const W = T60.half, R = T60.roof; A.prism(k, [[1.894, .815], [1.693, .442], [1.275, .33], [-1.447, .33], [-1.834, .986], [-.992, R], [.388, R]].map(([z, y]) => [z, y, W]), { b: .01 }); t60Hood(k)
  for (const s of [1, -1]) k.at(s * (W - .006), .673, 1.737, () => lx(k, [[0, -.008], [.232, -.008], [.232, .008], [0, .008]], { n: 28, hi: [1] }))
  // the cover of the gears: bolts, and a bar welded around its left and lower edge
  at(k, t60Front(-.4, .943), () => { k.plate([[-.34, -.31], [.34, -.31], [.34, .305], [-.34, .305]], .01, { b: .003 }); k.one(() => { for (let i = 0; i < 6; i++) for (const z of [-.285, .285]) k.at(-.31 + i * .124, .01, z, () => k.lathe([[.014, 0], [.01, .009], [0, .011]], { n: 7 })); for (const x of [-.32, .32]) k.at(x, .01, .06, () => k.lathe([[.014, 0], [.01, .009], [0, .011]], { n: 7 })) }); k.at(.36, .008, -.01, () => box(k, .022, .018, .64, { b: .003 })); k.at(.01, .008, -.325, () => box(k, .7, .018, .022, { b: .003 })) })
  seam(k, t60Front(-W + .01, 1.1)[0], t60Front(-.47, 1.1)[0], [0, .95, .31], .009); seam(k, t60Front(.47, 1.1)[0], t60Front(W - .01, 1.1)[0], [0, .95, .31], .009)
  // below: hooks with their catches, the cap over the hole of the starting handle
  for (const s of [1, -1]) at(k, t60Low(s * .71, .65), () => catchHook(k)); at(k, t60Low(0, .6), () => { k.plate([[-.1, -.04], [.1, -.04], [.12, 0], [.1, .04], [-.1, .04], [-.12, 0]], .016, { b: .004 }); k.at(0, .014, 0, () => dome(k, .046)); for (const x of [-.085, .085]) k.at(x, .016, 0, () => nut(k, .013)) })
  for (const s of [1, -1]) k.one(() => { for (const x of [.3, .5]) at(k, t60Low(s * x, .48), () => nut(k)); })
  // plates from the nose up to the mudguards
  k.mirror(() => panel(k, [[.845, .825, 1.87], [.845, .985, 1.37], [1.0, .965, 1.8], [.9, .83, 1.9]], { out: [-.4, .7, .6], th: .01 }))
  // sides: the seam with its two rows, bolts of the floor, the ledge below the turret on the left
  for (const s of [1, -1]) { const x = s * (W + .002); seam(k, [x, .36, .16], [x, 1.28, .16], [s, 0, 0], .008); for (const z of [.125, .195]) rivets(k, [x, .4, z], [x, 1.25, z], 11, [s, 0, 0], .011); for (const [y, z] of [[1.17, .5], [1.235, .5], [.6, .62], [.6, -.02], [.6, -.62], [.9, .95], [.9, -.95]]) put(k, [x, y, z], [s, 0, 0], () => nut(k)) }
  k.at(W - .004, 0, -.19, () => skin(k, [1.255, 1.262, 1.306].map(y => [[0, y, .36], [.045, y, .27], [.045, y, -.27], [0, y, -.36]]), { hi: [1] })); k.one(() => { for (const z of [.1, -.02, -.14, -.26, -.38]) put(k, [W + .042, 1.28, z], [1, 0, 0], () => nut(k, .009)) })
  // the back plate: hook, a row of bolts below its upper edge, the cap of the starting handle
  at(k, t60Back(0, .66), () => catchHook(k)); k.one(() => { for (let i = 0; i < 9; i++) at(k, t60Back(-.76 + i * .19, .955), () => nut(k)) }); at(k, t60Back(.1, .86), () => dome(k, .042)); for (const s of [1, -1]) at(k, t60Back(s * .66, .5), () => box(k, .12, .03, .14, { b: .006 }))
}
/** The back half of the roof: two round covers on the plain plate on the left, the outlet of the air with its slats on the right, the cap of the filler. */
export function t60Deck(k) {
  const R = T60.roof; at(k, t60Aft(.42, -1.415), () => k.plate([[-.4, -.42], [.41, -.42], [.41, .41], [-.4, .41]], .007, { b: .002 }))
  for (const x of [.21, .57]) at(k, t60Aft(x, -1.217, .007), () => { k.lathe([[.125, 0], [.125, .008], [.115, .014], [0, .016]], { n: 22, hi: [1] }); k.one(() => ring(6, a => k.at(Math.sin(a) * .1, .015, Math.cos(a) * .1, () => nut(k, .009)))) })
  k.one(() => { for (let i = 0; i < 5; i++) for (const z of [-1.03, -1.79]) at(k, t60Aft(.06 + i * .18, z, .007), () => nut(k, .01)); for (let i = 1; i < 4; i++) for (const x of [.045, .805]) at(k, t60Aft(x, -1.03 - i * .19, .007), () => nut(k, .01)) })
  at(k, t60Aft(-.435, -1.385), () => { k.at(0, .002, 0, () => k.plate([[-.36, -.41], [.36, -.41], [.36, .41], [-.36, .41]], .004, { m: 'ink', b: 0 })); for (const s of [1, -1]) k.at(s * .367, .018, 0, () => box(k, .014, .05, .84, { b: .003 })); for (const z of [-.415, .415]) k.at(0, .018, z, () => box(k, .74, .05, .014, { b: .003 })); for (let i = 0; i < 7; i++) k.at(0, .022, .355 - i * .118, () => box(k, .72, .008, .084, { b: .002 }), [-.38, 0, 0]); for (const x of [-.18, .18]) k.at(x, .02, 0, () => box(k, .014, .02, .82, { b: 0 })) })
  seam(k, [-.03, R, -.45], [-.03, R, -.98], [0, 1, 0], .01); k.at(-.62, R, -.82, () => { k.lathe([[.08, 0], [.08, .01], [.066, .018], [0, .022]], { n: 16, hi: [1] }); k.at(0, .024, 0, () => box(k, .05, .014, .014, { b: .003 })) })
  k.one(() => { for (const x of [-.78, -.4, 0, .4, .78]) k.at(x, R, -.955, () => nut(k, .01)) })
}
const LINE60 = [[2.07, .8], [2.045, .875], [1.985, .945], [1.88, 1.005], [1.74, 1.042], [1.56, 1.052], [1.2, 1.045], [.5, 1.02], [0, 1.003], [-.6, .985], [-1.2, .968], [-1.65, .957], [-1.77, .935], [-1.87, .87], [-1.945, .765], [-2.0, .65]]
/** Height of the mudguards of the T-60 at z. */
export const t60Y = z => { const i = Math.max(1, LINE60.findIndex(p => p[0] <= z)), [a, b] = [LINE60[i - 1], LINE60[i]]; return b[1] + (a[1] - b[1]) * (z - b[0]) / (a[0] - b[0]) }
/** Mudguards with four pressed ribs over both bends, and the struts that hold them. left, right: z of each strut. */
export function t60Guards(k, { left = [.55, -.77, -1.7], right = [.63, -.7, -1.7] } = {}) {
  const W = T60.half, X = T60.out; t70Guards(k, { out: X, wall: W, line: LINE60, slope: z => 1.307 - (z - .388) / 3.061 })
  k.mirror(() => k.one(() => { for (const part of [LINE60.filter(([z]) => z > 1.1), LINE60.filter(([z]) => z < -1.5)]) for (let i = 0; i < 4; i++) k.tube(part.map(([z, y]) => [W + .055 + i * .062, y - .001, z]), .0055, { n: 4, step: 1 }) }))
  for (const [s, l] of [[1, left], [-1, right]]) for (const z of l) k.one(() => { const y = t60Y(z), h = Math.min(.15, (z < -1 ? 1.307 + (z + .992) * .3812 : 1.307) - y - .01); k.at(s * (W + .006), y + h / 2, z, () => box(k, .01, h, .055, { b: 0 })); k.at(s * (W + .14), y + .006, z, () => box(k, .28, .01, .055, { b: 0 })); beam(k, [s * (W + .012), y + h, z], [s * (X - .025), y + .012, z], .05, .01); for (const t of [.3, .85]) put(k, [s * (W + .011), y + h * t, z], [s, 0, 0], () => nut(k, .009)) })
}
/** The engine's side: the sloping hood over the inlets, the low box with nets on the roof, the tool box at the back. */
export function t60Side(k, { z0 = -.58, z1 = .47, box: rear = true } = {}) {
  const R = T60.roof, W = T60.half, E = [[-W + .06, R + .012], [-W - .04, R + .012], [-1.045, 1.19], [-1.045, 1.168]]
  bent2(k, E, z0, z1); for (const z of [z0, z1 - .008]) panel(k, [[-W, 1.168, z], [-1.045, 1.168, z], [-1.045, 1.19, z], [-W - .04, R + .01, z], [-W, R + .01, z]], { out: [0, 0, z > 0 ? 1 : -1], th: .008 })
  k.at(-.95, 1.172, (z0 + z1) / 2, () => brick(k, .17, .006, z1 - z0 - .03, { m: 'ink' })); for (const z of [z0 + .1, z1 - .1]) k.at(-W - .012, 1.12, z, () => { box(k, .02, .1, .035, { b: .003 }); k.at(-.012, -.025, 0, () => box(k, .01, .016, .016, { b: 0 })) })
  // the box on the roof: a lid that falls to the outside, nets along its side and at both ends
  const a = -.42, b = -.775, h = .075; skin(k, [z0 - .005, z1 + .005].map(z => [[a, R, z], [a, R + h, z], [-.6, R + h, z], [b, R + h * .82, z], [b, R, z]]), { hi: [] }); put(k, [b - .002, R + h * .4, (z0 + z1) / 2], [-1, 0, 0], () => { k.plate(A.oblong(z1 - z0 - .06, .044, .01), .002, { m: 'ink', b: 0 }); k.one(() => { for (let i = 1; i < 24; i++) k.at(-(z1 - z0 - .06) / 2 + i * (z1 - z0 - .06) / 24, .003, 0, () => brick(k, .004, .003, .042, { m: 'metal' })); for (const z of [-.01, .01]) k.at(0, .003, z, () => brick(k, z1 - z0 - .07, .003, .004, { m: 'metal' })) }) })
  k.at(-.59, R + h + .004, (z0 + z1) / 2, () => box(k, .33, .01, z1 - z0 + .02, { b: .002 })); k.one(() => { for (let i = 0; i < 6; i++) k.at(-.44, R + h + .009, z0 + .08 + i * (z1 - z0 - .16) / 5, () => nut(k, .009)) })
  if (rear) t60Box(k, -1, -.8, -1.62, .1, .2)
}
// a sheet with creases along Z: line [x, y], from z0 to z1
const bent2 = (k, E, z0, z1, th = .01) => { for (let i = 0; i + 1 < E.length; i++) { const [a, b] = [E[i], E[i + 1]]; panel(k, [[...a, z0], [...b, z0], [...b, z1], [...a, z1]], { out: [a[1] - b[1] ? Math.sign(b[0]) * Math.abs(a[1] - b[1]) : 0, Math.abs(a[0] - b[0]), 0], th, hi: i ? [] : [1] }) } }
/** A tool box with a sloping lid on a mudguard of the T-60: s side, from z1 to z0, low: its outer height, high: at the wall; hinges above, hasps below. */
export function t60Box(k, s, z1, z0, low = .09, high = .28) {
  const y1 = t60Y(z1) + .006, y0 = t60Y(z0) + .006, x0 = T60.half + .03, x1 = 1.13, S = (z, y) => [[x0, y], [x1, y], [x1, y + low], [x0 + .07, y + high], [x0, y + high]].map(([x, q]) => [s * x, q, z]); skin(k, [S(z0, y0), S(z1, y1)], { hi: [] })
  const E = (t, u, d = 0) => { const y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t; return [s * (x1 + (x0 + .07 - x1) * u + d * .8), y + low + (high - low) * u + d * .6, z] }, n = [s * (high - low), x1 - x0 - .07, 0]
  panel(k, [E(0, -.02, .006), E(1, -.02, .006), E(1, 1, .006), E(0, 1, .006)], { out: n, th: .012, hi: [0] }); beam(k, E(.005, -.03, .002), E(.995, -.03, .002), .02, .012)
  for (const t of [.12, .5, .88]) { put(k, E(t, .97, .008), n, () => { box(k, .07, .012, .05, { b: .002 }) }); const p = E(t, 0, .0); k.at(p[0] + s * .006, p[1] - .02, p[2], () => box(k, .012, t === .5 ? .06 : .05, .03, { b: .002 })) }
}
/** The flat silencer on the right mudguard (1941), its seam all around, the pipe out of the hull. */
export const t60Silencer = k => { const z0 = .55, z1 = .98, x = -1.045, y = t60Y(.77) + .055, S = (z, q, h) => A.oblong(.125 * q, .088 * h, .03 * q, 3).map(([a, b]) => [x + a, y + b, z]); skin(k, [S(z0 - .012, .8, .7), S(z0, 1, 1), S(z1, 1, 1), S(z1 + .012, .8, .7)], { hi: [1] }); k.at(x, y, (z0 + z1) / 2, () => box(k, .15, .008, z1 - z0 + .03, { b: 0 })); pipe(k, [[-.84, y - .01, .72], [-.9, y - .012, .72], [-.985, y, .72]], .02, 'frame', 8); k.at(-.872, y - .011, .72, () => lx(k, [[.036, -.007], [.036, .007]], { n: 10 })); k.at(x, y - .01, z0 - .012, () => lz(k, [[.018, -.05], [.018, .01]], { n: 8, m: 'frame' })); for (const z of [.63, .9]) k.at(x, y - .047, z, () => box(k, .15, .014, .035, { b: .002 })) }
/** The small driving lamp of 1941 left of the hood: a cap over it, two feet, a flap that hangs in front. */
export const t60Lamp = k => put(k, ...t60Front(.565, 1.125), () => { for (const x of [-.032, .032]) { k.at(x, .025, .0, () => box(k, .01, .05, .02, { b: 0 })); k.at(x, .004, 0, () => box(k, .02, .008, .04, { b: 0 })) } k.at(0, .05, 0, () => { k.lathe([[.018, -.02], [.036, -.005], [.036, .03]], { n: 14, m: 'frame' }); k.at(0, 0, .037, () => lz(k, [[.024, -.01], [.022, .004], [0, .006]], { n: 12, m: 'glass' })); k.at(0, .03, 0, () => k.lathe([[.047, -.002], [.049, .004], [.043, .024], [.028, .038], [0, .044]], { n: 18, soft: true })); k.at(0, .028, .05, () => k.plate([[-.03, 0], [.03, 0], [.036, .03], [.03, .065], [.012, .084], [-.012, .084], [-.03, .065], [-.036, .03]], .006, { b: .001 }), [.85, 0, 0]) }) }, [0, 0, 1])

// ---------------------------------------------------------------- its turret: y = 0 is the roof of the hull, x = z = 0 the middle of the ring
const t60Plan = t => [[.3 - .025 * t, .47 - .266 * t], [.545 - .195 * t, .215 - .075 * t], [.545 - .195 * t, -.235 + .078 * t], [.227 - .078 * t, -.563 + .198 * t]], HI60 = .403
/** The plates of the turret for A.onWall: 0 beside the guns, 1 the side, 2 the slanting one at the back; s = 1 left, -1 right. */
export const t60Wall = (s, i) => { const a = t60Plan(0), b = t60Plan(1), p = ([x, z], y) => [s * x, y, z]; return [p(a[i], 0), p(a[i + 1], 0), p(b[i + 1], HI60), p(b[i], HI60)] }
/** A slit with its visor of armour and the bolts around it, as on both sides of the turret. On its own: Y out, +Z up. */
export const t60Visor = k => { k.at(0, .001, -.018, () => k.plate([[-.055, -.006], [.055, -.006], [.055, .006], [-.055, .006]], .002, { m: 'ink', b: 0 })); k.at(0, .018, .004, () => box(k, .13, .036, .02, { b: .004 })); k.at(0, .004, .024, () => box(k, .13, .01, .03, { b: 0 })); for (const x of [-.045, .045]) k.at(x, .009, .028, () => nut(k, .009)); for (const x of [-.095, .095]) for (const z of [-.04, .028]) k.at(x, 0, z, () => nut(k, .012)) }
/** The welded turret of the T-60: eight leaning plates, the box of the guns in front, the big lid. */
export function t60Turret(k) {
  const o = t => { const P = t60Plan(t); return [[0, P[0][1]], ...P, [0, P[3][1]]] }, H = HI60; k.lathe([[.53, -.012], [.53, .008], [.4, .008]], { n: 32 }); A.shell(k, [A.slice(o(0), .006), A.slice(o(1), H)], { b: .01 })
  // the box of the guns, the roof that falls down to it
  A.prism(k, [[.16, .315], [.5, .31], [.555, .288], [.583, .245], [.598, .1], [.578, .055], [.53, .036], [.3, .036]], { w: .596, b: .006 }); panel(k, [[-.275, H + .004, .2], [.275, H + .004, .2], [.275, .322, .375], [-.275, .322, .375]], { out: [0, .9, .4], th: .03, hi: [0] })
  const front = (x, y, fn, d = 0) => put(k, [x, y, .598 - (y - .1) * .1034 + d], [0, .1, .995], fn)
  front(-.12, .2, () => { k.plate([[-.115, -.075], [.115, -.075], [.115, .085], [-.115, .085]], .01, { b: .002 }); for (const x of [-.098, .098]) for (const z of [-.045, 0, .05]) k.at(x, .01, z, () => dome(k, x < 0 ? .018 : .011)) }); for (const y of [.145, .19, .235]) front(.22, y, () => dome(k, .014))
  front(0, .155, () => { k.lathe([[.032, 0], [.032, .012], [.026, .016], [.018, .006]], { n: 14, hi: [1] }); k.lathe([[.019, .005], [0, .005]], { n: 10, m: 'ink' }) })
  for (const s of [1, -1]) { k.one(() => { for (const y of [.13, .175, .22]) put(k, [s * .298, y, .47], [s, 0, 0], () => nut(k, .012)) }); A.onWall(k, t60Wall(s, 0), .55, .6, () => dome(k, .016)); A.onWall(k, t60Wall(s, 0), .88, .88, () => dome(k, .012)); A.onWall(k, t60Wall(s, 0), .8, .55, () => dome(k, .012)) }
  // left: slit in the side, pistol plug behind; right the other way round
  const plug = k => k.lathe([[.036, 0], [.036, .006], [.028, .018], [.012, .028], [0, .03]], { n: 14, soft: true }); A.onWall(k, t60Wall(1, 1), .5, .68, () => t60Visor(k)); A.onWall(k, t60Wall(1, 2), .5, .48, () => plug(k)); A.onWall(k, t60Wall(-1, 1), .42, .5, () => plug(k)); A.onWall(k, t60Wall(-1, 1), .72, .4, () => k.lathe([[.014, 0], [.014, .004], [0, .004]], { n: 9, m: 'frame' })); A.onWall(k, t60Wall(-1, 2), .5, .7, () => t60Visor(k))
  // the roof: the big lid with its straight front edge and two hinges, the small lid of the port for flags
  k.at(.0, H, -.09, () => { const P = (r, f) => [...Array.from({ length: 21 }, (_, i) => { const a = .96 + i / 20 * (PI * 2 - 1.92); return [Math.sin(a) * r, Math.max(-r, Math.cos(a) * r)] })].map(([x, z]) => [x, Math.min(z, f)]), S = (y, r) => P(r, .16).map(([x, z]) => [x, y, z]); skin(k, [S(.004, .262), S(.01, .272), S(.024, .272), S(.034, .262), S(.036, .24)], { hi: [2] }); for (const x of [-.12, .12]) k.at(x, .03, .165, () => { box(k, .07, .022, .07, { b: .004 }); k.at(0, .01, .012, () => lx(k, [[.016, -.045], [.016, .045]], { n: 8 })); k.at(0, .013, -.02, () => nut(k, .008)) }) })
  k.at(.235, H, .1, () => { k.lathe([[.045, 0], [.045, .012], [.03, .018], [0, .018]], { n: 14, hi: [1] }); k.at(0, .01, -.05, () => box(k, .03, .014, .05, { b: .002 })) })
}
/** The 20 mm TNSh in its square sleeve of armour with the DT beside it. y = z = 0 the trunnions (z = .5 of the turret, axis .213 above the hull), x = 0 the middle of the turret. */
export function t60Gun(k, { gx = -.12 } = {}) {
  k.at(gx, 0, 0, () => {
    for (const s of [1, -1]) k.at(s * .058, 0, .2, () => box(k, .012, .13, .59, { b: .003 })); for (const s of [1, -1]) k.at(0, s * .06, .2, () => box(k, .128, .012, .59, { b: .003 })); k.at(0, 0, .497, () => { box(k, .165, .128, .012, { b: .003 }); k.at(0, .0, .006, () => lz(k, [[.03, 0], [0, .001]], { n: 12, m: 'ink' })); for (const [x, y] of [[-.05, -.035], [0, -.05], [.05, -.035]]) k.at(x, y, .006, () => lz(k, [[.011, 0], [0, .01]], { n: 7 })) })
    // the rod along its left side
    k.at(.07, -.008, .3, () => { lz(k, [[0, -.2], [.012, -.2], [.012, .02], [.007, .025], [.007, .16], [0, .16]], { n: 8 }) }); for (const z of [.1, .3]) k.at(.066, -.045, z, () => lx(k, [[.01, 0], [0, .01]], { n: 6 }))
  })
  k.at(.115, -.012, .105, () => { k.lathe([[.045, -.03], [.045, 0], [.036, .012], [.02, .016]], { axis: 'z', n: 14, soft: true }); lz(k, [[.013, .01], [.013, .085], [.017, .09], [.017, .12], [.008, .121], [0, .118]], { n: 8, m: 'metal' }) })
  k.moving('recoil', [0, 0, .4], () => k.at(gx, 0, 0, () => A.barrel(k, [[.38, .023], [.62, .022], [1.26, .016], [1.284, .016]], { n: 12, bore: .01 })))
}

/** T-60 of the Gorky works as it drove over Red Square on 7 November 1941: smaller and lower than the T-70, a long flat front plate with the driver's hood in its middle, four closed pressed wheels, the eight-sided turret far to the left with its thin 20 mm gun, a flat silencer on the right mudguard. */
models['su-t-60'] = { family: 'su-t-70', real: true, paint: GREEN, build(rig) {
  t60Gear(rig)
  rig.add('body', null, k => real(k, () => {
    t60Hull(k); t60Deck(k); t60Guards(k); t60Side(k); t60Silencer(k); t60Lamp(k); t60Box(k, 1, -.825, -1.59)
    // the crowbar with its clips on the left
    beam(k, [1.0, t60Y(.66) + .022, .66], [1.0, t60Y(.42) + .022, .42], .032, .012); pipe(k, [[1.0, t60Y(.45) + .022, .45], [1.0, t60Y(-.68) + .022, -.68]], .013, 'main', 7); for (const z of [.5, .05, -.5]) k.at(1.0, t60Y(z) + .018, z, () => box(k, .05, .034, .022, { b: .003 }))
  }))
  const tur = rig.node(null, T60.ring.map(v => v * M)), g = rig.node(tur, [0, .213 * M, .5 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => t60Gun(k))), mouth: [[-.12 * M, 0, 1.284 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); rig.add('turret', tur, k => real(k, () => t60Turret(k)))
  return { tur }
} }
