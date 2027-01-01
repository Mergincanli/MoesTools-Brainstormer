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
