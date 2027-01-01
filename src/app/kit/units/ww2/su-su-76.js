// The light gun carrier SU-76M on the lengthened hull of the T-70.
// Metres inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 lies between the third and the fourth road wheel. Measured from a photograph taken square from the right, and from others from the front, the back and both sides.
import * as A from './armour.js'
import { M, beam, bent, box, brick, gunTube, handWheel, kit, panel, pipe, put, radio, real, rivets, seam } from './rolling.js'
import { skin } from '../../forms.js'
import { GREEN, t34Number } from './su-t-34.js'
import { catchHook, t70Boxes, t70Front, t70Gear, t70Lamps, t70Nose, t70Struts } from './su-t-70.js'
import { ported } from './su-guns.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })

// ================================================================ the hull
/** Its sizes: half width, roof, where the fighting room begins and ends, its floor, the top of its walls and of its low back, how far the nose is moved against the T-70. */
export const S76 = { half: .93, roof: 1.369, room: -.4, back: -2.15, floor: .78, top: 2.05, low: 1.61, dz: .223 }
/** How high the mudguard lies at z. */
export const guard76 = z => 1.075 - (2.2 - z) * .034
/** The gear: six wheels, the drive wheel close to the first one, tracks of 30 cm. */
export const gear76 = rig => t70Gear(rig, { wheels: [1.5125, .9075, .3025, -.3025, -.9075, -1.5125], rollers: [[1.1, .775], [-.01, .75], [-1.19, .715]], sprocket: [2.0, .69], idler: [-2.125, .549], half: 1.125, w: .3, wall: S76.half, tyre: .115 })
/** The hull up to the fighting room, the tub behind it with the floor, the side walls of the room. */
export function hull76(k) {
  const { half: W, roof: H, room: R, back: B, floor: F, dz } = S76
  A.prism(k, [[2.06 + dz, .703], [1.875 + dz, .37], [R, .355], [R, H], [.807 + dz, H]].map(([z, y]) => [z, y, W]), { b: .012 })
  A.prism(k, [[R + .02, .355], [R + .02, F], [B, F], [-1.88, .4], [-1.82, .355]].map(([z, y]) => [z, y, W]), { b: .008 })
  k.at(0, 0, dz, () => t70Nose(k, { half: W, hatch: .02, scope: true, cover: -.5, hooks: .59, cap: -.2 }))
  for (const s of [1, -1]) panel(k, [[s * W, F - .02, R + .01], [s * W, F - .02, B], [s * W, H, B], [s * W, H, R + .01]], { out: [s, 0, 0], th: .015, inner: 'frame' })
  // the seam of the two halves, the lids over tank and engine on the roof with their bolts
  for (const s of [1, -1]) { seam(k, [s * W, .7, -.12], [s * W, H - .02, -.12], [s, 0, 0], .01); k.one(() => { for (const y of [1.1, 1.22, 1.33]) for (const z of [-.17, -.07]) put(k, [s * W, y, z], [s, 0, 0], () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) }) }
  k.at(.6, H, .33, () => { k.plate(A.oblong(.46, .74, .03), .016, { b: .005 }); k.one(() => { for (const x of [-.19, 0, .19]) for (const z of [-.33, 0, .33]) if (x || z) k.at(x, .015, z, () => k.lathe([[.016, 0], [0, .014]], { n: 6 })) }) }); k.at(.66, H, .84, () => k.lathe([[.085, 0], [.085, .014], [.06, .03], [0, .034]], { n: 16, hi: [1] }))
  k.at(-.62, H, .3, () => { k.plate(A.oblong(.46, .8, .03), .016, { b: .005 }); for (const z of [-.25, .25]) k.at(.2, .02, z, () => box(k, .07, .03, .1, { b: .006 })); k.at(-.1, .016, 0, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .3, .08), [1, 0, 0])) })
  // the bent hood of the ventilator in front of the wall
  A.prism(k, [[-.33, H - .01, .17], [-.33, H + .1, .17], [-.09, H + .1, .15], [.02, H, .13]].map(([z, y, w]) => [z, y, w]), { b: .008 })
  // the lower back plate: hook, step, the ends of the axles of the idlers
  const low = (x, y) => [x, y, B + (F - y) * .71], n = [0, -.58, -.815]; put(k, low(-.02, .6), n, () => catchHook(k)); pipe(k, [[.5, .66, -2.07], [.5, .66, -2.17], [.28, .66, -2.17], [.28, .66, -2.07]], .014, 'main', 5); beam(k, [-.42, .76, B + .02], [-.42, .44, -1.93], .03, .03)
  k.mirror(() => k.at(.69, .549, -2.15, () => { lx(k, [[0, -.14], [.05, -.14], [.055, -.13], [.055, -.09], [.07, -.08], [.07, .3], [0, .3]], { n: 14 }); for (const z of [-.05, .05]) k.at(.06, .068, z, () => k.lathe([[.03, 0], [.03, .02], [0, .024]], { n: 8 })) }))
}
/** The mudguards: straight, a flat flap that slopes down in front with three-cornered sides, round ones at the back. */
export function guards76(k, { out = 1.36 } = {}) {
  const W = S76.half; k.mirror(() => {
    bent(k, [[2.2, guard76(2.2)], [.8, guard76(.8)], [-1.95, guard76(-1.95)]], W, out, .012, { inner: 'frame' }); bent(k, [[-1.95, guard76(-1.95)], [-2.12, .915], [-2.28, .86], [-2.41, .765], [-2.49, .64]], W + .03, out, .012, { soft: true, inner: 'frame' })
    k.at(out, 0, 0, () => k.one(() => { beam(k, [0, guard76(2.2) - .016, 2.2], [0, guard76(-1.95) - .016, -1.95], .008, .034) }))
    panel(k, [[W + .05, 1.078, 2.19], [out, 1.078, 2.19], [out + .01, .745, 2.5], [W + .02, .745, 2.5]], { out: [0, .7, .7], th: .01, hi: [0], inner: 'frame' }); panel(k, [[W + .035, 1.07, 2.19], [W + .02, .75, 2.49], [W + .02, .8, 2.28], [W + .02, .98, 1.9], [W + .035, 1.07, 1.85]], { out: [-1, 0, 0], th: .008 })
    k.one(() => { for (const x of [1.02, 1.12, 1.22, 1.32]) put(k, [x, .8, 2.45], [0, .68, .73], () => k.lathe([[.012, 0], [0, .01]], { n: 5 })); for (const x of [1.05, 1.2, 1.32]) k.at(x, 1.085, 2.19, () => box(k, .08, .018, .035, { b: 0 })) })
  })
}

// ================================================================ the fighting room
/** x of the side walls (they lean in 21 degrees and stand wider at the back), z of the front wall (25 degrees). */
export const wall76 = (y, z) => .93 - (y - 1.369) * .383 - (z + .276) * .0647, face76 = y => -.276 - (y - 1.369) * .4618
/** The corners of a side wall for A.onWall and for numbers. */
export const side76 = s => { const p = (y, z) => [s * wall76(y, z), y, z]; return [p(1.369, -.3), p(1.369, -2.12), p(2.05, -1.37), p(2.05, -.6)] }
const GX = .14
const clasp = k => { for (const x of [-.022, .022]) k.at(x, .012, .014, () => brick(k, .011, .028, .012)); k.at(0, .024, .012, () => brick(k, .055, .011, .012)) }
/** The walls of the open room: sloping towards the low back, an opening for the gun between two posts, flaps over the slits, the door, the clasps for the canvas. Returns the ids of the walls: 1 left, -1 right, 0 the back. */
export function room76(k) {
  const { half: W, roof: H, back: B, top: T, low: L, floor: F } = S76, ids = {}, p = (s, y, z) => [s * wall76(y, z), y, z], nf = [0, .42, .908], a = GX - .41, b = GX + .41
  for (const s of [1, -1]) {
    const P = [p(s, H, face76(H)), p(s, H, B + .01), p(s, L, B + .02), p(s, T, -1.37), p(s, T, face76(T))]; ids[s] = panel(k, P, { out: [s, .35, 0], th: .014, inner: 'frame', hi: [2, 3, 4] }).id
    panel(k, [[s * W, H, face76(H)], [s * W, H, B], p(s, H, B)], { out: [0, -1, 0], th: .008 })
    // clasps along the edge, the flap over a hole for a pistol, the plug low on the wall
    const n = [s, .383, s * 0 + .0647]; k.one(() => { for (const [y, z] of [[1.98, -.72], [1.98, -.98], [1.98, -1.24], [1.87, -1.5], [1.73, -1.76], [1.62, -1.98], [1.45, -.62], [1.45, -1.2]]) put(k, p(s, y, z), n, () => clasp(k)) })
    put(k, p(s, 1.7, -1.28), n, () => { k.plate([[-.055, -.05], [.055, -.05], [.075, .0], [.045, .06], [-.045, .06], [-.075, 0]], .014, { b: .004 }); k.at(0, .013, .0, () => k.lathe([[.018, 0], [.018, .01], [0, .013]], { n: 8 })) })
    // the front wall beside the opening and its stiffener
    const x0 = s > 0 ? b : -a; panel(k, [[s * x0, H, face76(H)], [s * W, H, face76(H)], [s * wall76(T, face76(T)), T, face76(T)], [s * x0, T, face76(T)]], { out: [0, .4, 1], th: .02, inner: 'frame', hi: [2] })
    beam(k, [s * x0, H + .01, face76(H) + .03], [s * x0, T - .02, face76(T) + .035], .03, .07, { up: [1, 0, 0] })
    // the fixed plate that closes the gap to the shield of the gun, a little farther in
    const g = s > 0 ? [GX + .25, b] : [-GX + .25, -a]; panel(k, [[s * g[0], H, face76(H) - .05], [s * g[1], H, face76(H) - .05], [s * g[1], T, face76(T) - .05], [s * g[0], T, face76(T) - .05]], { out: [0, .4, 1], th: .014, inner: 'frame' })
  }
  for (const y of [T - .03]) k.at(GX, y, face76(y) - .03, () => { box(k, .9, .07, .03, { b: .006 }); k.one(() => { for (const x of [-.42, -.36, .36, .42]) k.at(x, .005, .015, () => lz(k, [[.017, 0], [.017, .012], [0, .014]], { n: 6 })) }) })
  // the hooded slit of the leader on the right, the round hole with its plug on the left
  put(k, [-.48, 1.78, face76(1.78)], nf, () => { k.plate([[-.14, -.045], [.11, -.05], [.12, .05], [-.09, .055], [-.14, .0]], .018, { b: .005 }); A.prism(k, [[-.05, .015], [.05, .015], [.045, .07], [.02, .08]], { w: .15, b: .006 }); k.at(0, .038, -.049, () => box(k, .12, .03, .006, { m: 'ink', b: 0 })) })
  put(k, [.66, 1.77, face76(1.77)], nf, () => k.lathe([[.05, 0], [.05, .01], [.04, .024], [.014, .034], [0, .035]], { n: 14, hi: [1] }))
  // back wall: wide above, as wide as the hull below; the door with two hinges, a plug, the lid of the radiator
  ids[0] = panel(k, [[W, F - .01, B], [W, H, B], [wall76(H, B), H, B], [wall76(L, B), L, B + .01], [-wall76(L, B), L, B + .01], [-wall76(H, B), H, B], [-W, H, B], [-W, F - .01, B]], { out: [0, 0, -1], th: .014, inner: 'frame', hi: [3] }).id
  const back = (x, y, fn) => put(k, [x, y, B], [0, 0, -1], fn)
  back(.22, 1.4, () => { k.plate([[-.3, -.14], [-.24, -.2], [.24, -.2], [.3, -.14], [.3, .2], [-.3, .2]], .012, { b: .003 }); for (const z of [-.06, .13]) k.at(-.3, .012, z, () => { box(k, .13, .02, .06, { b: .005 }); k.at(0, .012, 0, () => k.rod(.012, .1, { axis: 'z', n: 6 })) }) })
  back(.71, 1.37, () => k.lathe([[.055, 0], [.055, .01], [.04, .03], [.018, .045], [.018, .06], [0, .06]], { n: 14 })); back(-.71, 1.05, () => { k.plate([[-.19, -.155], [.19, -.155], [.19, .155], [-.19, .155]], .01, { b: .003 }); for (const x of [-.12, .12]) for (const z of [-.18, .18]) k.at(x, .01, z, () => box(k, .035, .025, .06, { b: 0 })) })
  k.one(() => { for (const x of [.86, .6, -.22, -.42, -.7]) back(x, 1.47, () => clasp(k)) })
  // the bent tube that carries the canvas over the back
  const e = s => [[s * wall76(L, B), L - .03, B + .03], [s * .92, 1.76, -2.09], [s * .87, 1.93, -2.0], [s * .8, 2.05, -1.86], [s * .74, 2.09, -1.74]]; pipe(k, [...e(1), ...e(-1).reverse()], .017, 'main', 7); for (const s of [1, -1]) pipe(k, [[s * .74, 2.09, -1.74], [s * .72, 2.045, -1.32]], .015, 'main', 6)
  return ids
}
/** The room from inside: a ribbed floor, the beam that carries the gun, rounds in their racks, folding seats, the wireless set, boxes, tools on the wall. */
export function inside76(k) {
  const { floor: F, room: R } = S76
  k.one(() => { for (let i = 0; i < 7; i++) k.at(0, F + .004, -.62 - i * .23, () => brick(k, 1.8, .008, .02, { m: 'main' })) })
  k.at(0, (F + 1.369) / 2, R - .012, () => box(k, 1.84, 1.369 - F, .02, { m: 'frame', b: 0 })); beam(k, [-.92, 1.06, -.74], [.92, 1.06, -.74], .14, .12); k.at(GX, .9, -.74, () => box(k, .3, .26, .26, { b: .02 })); k.at(GX, 1.16, -.74, () => k.lathe([[.17, -.05], [.17, .03], [.15, .045], [0, .045]], { n: 20, hi: [1] }))
  // rounds: brass cases in two racks on the left, their bases to the crew, and one row on the right
  const rack = (x, y, z, rows, n, d) => { const w = .1; k.at(x, y, z, () => { box(k, .5, rows * w + .03, n * w + .03, { m: 'main', b: .008 }); k.one(() => { for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) k.at(-Math.sign(x) * .25, (i - (rows - 1) / 2) * w, (j - (n - 1) / 2) * w, () => { const q = -Math.sign(x), P = [[.044, 0], [.044, .02], [0, .024]].map(([r, h]) => [r, h * q]); lx(k, q > 0 ? P : P.reverse(), { m: 'trim', n: 7 }) }) }) }) }
  rack(.66, 1.0, -1.42, 3, 8, 1); rack(-.66, .97, -1.72, 3, 5, 1)
  // seats on arms: the layer on the left of the gun, the leader on the right, one on the left at the back
  for (const [x, y, z] of [[.6, 1.2, -.98], [-.42, 1.18, -1.05], [.42, 1.12, -1.92]]) k.at(x, y, z, () => { k.lathe([[.0, 0], [.13, 0], [.15, .015], [.15, .05], [.13, .065], [0, .07]], { n: 16, m: 'rubber' }); k.lathe([[.022, -.36], [.022, 0]], { n: 7, m: 'metal' }) })
  // the wireless on the right wall, a box of the intercom, a satchel, the machine gun and its drums on the left
  k.at(-.72, 1.38, -.98, () => { box(k, .24, .015, .44, { b: 0 }); k.at(.02, .01, 0, () => radio(k, .4, .2, { l: .2, m: 'frame' }), [0, -PI / 2, 0]) }); put(k, [-wall76(1.55, -1.5) + .05, 1.55, -1.5], [1, -.38, 0], () => box(k, .16, .05, .12, { m: 'metal', b: .01 }))
  put(k, [wall76(1.62, -1.15) - .035, 1.6, -1.12], [-1, -.38, 0], () => { k.at(0, .035, 0, () => { k.rod(.014, .62, { axis: 'x', m: 'frame', n: 6 }); k.at(.18, 0, 0, () => box(k, .3, .05, .07, { m: 'frame', b: .01 })); k.at(.42, 0, -.02, () => box(k, .2, .035, .05, { m: 'metal', b: .01 })) }); for (const x of [-.32, -.12]) k.at(x, .015, -.13, () => k.lathe([[.08, 0], [.08, .045], [.06, .05], [0, .05]], { n: 14, m: 'frame' })) })
  put(k, [wall76(1.5, -1.72) - .085, 1.5, -1.72], [-1, -.38, 0], () => box(k, .26, .09, .16, { m: 'trim', b: .02 }))
  // the leader's looking slit from inside
  k.at(-.48, 1.78, face76(1.78) - .04, () => { box(k, .2, .1, .05, { m: 'main', b: .01 }); k.at(0, 0, -.027, () => brick(k, .14, .03, .006, { m: 'glass' })) }, [-.43, 0, 0])
}
/** The canvas for the roof, rolled up and strapped on the left wall. */
export const canvas76 = k => { const c = z => [wall76(1.6, z) + .1, 1.6 - Math.cos((z + 1.35) * 2.6) * .03, z], P = Array.from({ length: 8 }, (_, i) => c(-.86 - i * .14)), n = 12, R = (p, r) => Array.from({ length: n }, (_, j) => { const a = j / n * PI * 2; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]] }); skin(k, [R(P[0], .05), R(P[0], .088), ...P.slice(1, -1).map((p, i) => R([p[0], p[1], p[2]], [.1, .094, .1, .097, .101, .094][i])), R(P[7], .088), R(P[7], .05)], { m: 'trim', soft: true }); k.one(() => { for (const i of [2, 5]) k.at(...P[i], () => lz(k, [[.104, -.014], [.109, 0], [.104, .014]], { m: 'frame', n: 12 })) }) }
/** The right side: radiator with its upright slats behind, the box for the air of the engines in front, two silencers with their pipes, the pot of the heater, the foot of the aerial. */
export function right76(k) {
  const W = S76.half, H = S76.roof, y0 = guard76(-1.6) + .01
  // radiator
  k.at(-(W + .17), H - .012, -1.575, () => box(k, .36, .022, 1.27, { b: .005 })); for (const z of [-.95, -2.2]) k.at(-(W + .17), (y0 + H) / 2, z, () => box(k, .35, H - y0, .016, { b: 0 })); k.at(-(W + .006), (y0 + H) / 2, -1.575, () => box(k, .01, H - y0 - .02, 1.22, { m: 'ink', b: 0 })); k.at(-(W + .175), y0, -1.575, () => box(k, .34, .02, 1.25, { b: 0 }))
  k.one(() => { for (let i = 0; i < 16; i++) k.at(-(W + .18), (y0 + H) / 2, -1.02 - i * .0735, () => brick(k, .32, H - y0 - .03, .012)); }); k.one(() => { for (let i = 0; i < 16; i += 3) k.at(-(W + .345), y0 + .02, -1.02 - i * .0735, () => brick(k, .02, .05, .03, { m: 'metal' })) })
  panel(k, [[-(W + .03), H + .005, -2.2], [-(W + .35), H + .005, -2.2], [-(W + .35), y0 + .02, -2.33], [-(W + .03), y0 + .02, -2.33]], { out: [0, .3, -1], th: .008 })
  // the box over the inlets
  const p = z => [[-W + .02, H - .0, z], [-(W + .2), H - .0, z], [-(W + .2), 1.13, z], [-W + .02, 1.11, z]]; skin(k, [p(-.22), p(1.09)]); k.one(() => { for (const z of [-.18, .42, 1.05]) k.at(-(W + .02), 1.07, z, () => { box(k, .025, .1, .05, { b: 0 }) }) }); seam(k, [-(W + .19), H + .001, .42], [-W, H + .001, .42], [0, 1, 0], .01)
  for (const z of [.12, .75]) k.at(-(W + .09), H, z, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06), [1, 0, 0]))
  // silencers beside the wall
  for (const [x, y, P] of [[-1.075, 1.46, [[-1.075, 1.46, -1.1], [-1.075, 1.46, -1.02], [-1.03, 1.46, -.92], [-.985, 1.49, -.6], [-.955, 1.52, -.3], [-.9, 1.53, -.2], [-.72, 1.5, -.16], [-.66, 1.44, -.15], [-.65, 1.36, -.15]]], [-1.215, 1.445, [[-1.215, 1.445, -1.1], [-1.21, 1.44, -1.0], [-1.18, 1.39, -.86], [-1.12, 1.3, -.72], [-1.03, 1.24, -.62], [-.92, 1.23, -.6]]]]) {
    pipe(k, P, .03, 'main', 8); k.at(x, y, -1.6, () => { lz(k, [[0, -.26], [.027, -.26], [.027, 0], [.045, .004], [.064, .02], [.064, .46], [.045, .482], [.03, .485]], { n: 16, m: 'frame' }); lz(k, [[0, -.262], [.02, -.261]], { n: 8, m: 'ink' }) }); for (const z of [-1.48, -1.24]) { k.at(x, y - .06, z, () => box(k, .03, .06, .03, { b: 0 })); k.at(x, y, z, () => lz(k, [[.067, -.012], [.067, .012]], { n: 14, m: 'main' })) }
  }
  k.at(-1.02, 1.265, -.36, () => { k.lathe([[0, -.13], [.075, -.13], [.075, .09], [.08, .095], [.08, .12], [0, .125]], { n: 16, hi: [3] }); k.at(-.078, .06, 0, () => box(k, .015, .08, .03, { m: 'metal', b: 0 })) })
  put(k, [-1.2, 1.27, -.68], [-.7, .5, .3], () => box(k, .2, .06, .12, { b: .01 }))
  // the armoured pot with the foot of the aerial
  { const z = -1.02, y = 1.66, x = -(wall76(y, z) + .055); k.at(x, y - .1, z, () => { k.lathe([[0, 0], [.055, 0], [.07, .17], [.055, .172], [.05, .1], [0, .1]], { n: 14, hi: [2] }); k.lathe([[.02, .1], [.016, .23], [0, .235]], { n: 7, m: 'metal' }) }) }
}

// ================================================================ the gun
/** The ZiS-3 in the SU-76M with all that rises and falls with it. y = 0 and z = 0: the trunnions (1.42, -.74 on the hull); its bore lies .2 above them. tip: where the brake ends. */
const ringArc = (x, y, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [x + Math.sin(t) * r, y + Math.cos(t) * r] })
export function gun76(k) {
  const R = .69, H = .26, N = 9, arc = Array.from({ length: N }, (_, i) => { const a = .0 + i / (N - 1) * 1.06; return [Math.cos(a) * R, Math.sin(a) * R] })
  // the round shield, the armoured cover over cradle and cylinders with its thick front plate
  A.prism(k, [[.4, -.03], [R - .03, -.03], ...arc, [.29, .602], [.12, .602]], { w: H * 2, b: .008 }); put(k, [0, .604, .24], [0, 1, .05], () => box(k, H * 2, .014, .22, { b: .004 }))
  // its top is quite round, the corners below less so
  const sec = (z, lean = 0, w = .285, h = .425) => [...ringArc(0, h / 2 - w / 2 + .012, w / 2 - .004, -PI / 2, PI / 2, 12), ...ringArc(w / 2 - .09, -h / 2 + .09, .09, PI / 2, PI, 4), ...ringArc(-w / 2 + .09, -h / 2 + .09, .09, PI, PI * 1.5, 4)].map(([x, y]) => [x, .222 + y, z - lean * (y / h)]); skin(k, [sec(.5), sec(1.29, .03)]); skin(k, [sec(1.285, .03, .3, .44), sec(1.325, .03, .3, .44)], { hi: [] })
  // six bolts and one large loop on the front plate
  const fz = y => 1.322 - (y - .222) * .07; k.one(() => { for (const [x, y] of [[0, .425], [.122, .27], [.122, .15], [-.122, .27], [-.122, .15], [0, .024]]) k.at(x, y, fz(y), () => lz(k, [[.014, 0], [.014, .008], [.009, .014], [0, .015]], { n: 6 })) })
  k.at(0, .33, fz(.33), () => pipe(k, [[-.03, -.012, .004], [-.036, .004, .012], [-.03, .05, .02], [0, .075, .022], [.03, .05, .02], [.036, .004, .012], [.03, -.012, .004]], .0085, 'main', 6))
  put(k, [-.143, .22, .98], [-1, 0, 0], () => { k.plate(A.oblong(.21, .27, .025), .01, { b: .003 }); k.one(() => { for (const x of [-.08, .08]) for (const z of [-.11, 0, .11]) k.at(x, .009, z, () => k.lathe([[.01, 0], [0, .009]], { n: 5 })) }) }); for (const s of [1, -1]) k.at(s * .2, .47, .5, () => pipe(k, [[-.03, .02, .03], [-.03, .07, .05], [0, .1, .055], [.03, .07, .05], [.03, .02, .03]], .009, 'main', 5))
  k.at(0, .2, 1.31, () => { lz(k, [[.095, 0], [.09, .03], [.078, .04], [.064, .04]], { n: 20, hi: [1] }) })
  // the carriage inside: trunnions, cradle with its rails, the arc of the elevating gear, wheels, sight and the guard of the layer
  for (const s of [1, -1]) { k.at(s * .17, -.08, 0, () => k.plate([[-.09, -.22], [.09, -.22], [.07, .1], [0, .14], [-.07, .1]].map(([z, y]) => [z, -y]), .03, { b: .006 }), [0, 0, PI / 2]); k.at(s * .2, 0, 0, () => lx(k, s > 0 ? [[.05, 0], [.05, .03], [0, .034]] : [[0, -.034], [.05, -.03], [.05, 0]], { n: 14 })) }
  const T = [[.075, .08], [.075, .03], [.045, -.015], [-.045, -.015], [-.075, .03], [-.075, .08]]; skin(k, [T.map(([x, y]) => [x, y, -1.0]), T.map(([x, y]) => [x, y, .5])]); for (const s of [1, -1]) k.at(s * .085, .078, -.35, () => box(k, .03, .014, 1.3, { m: 'metal', b: 0 })); k.at(0, .035, -.98, () => lx(k, [[0, -.13], [.022, -.13], [.03, -.1], [.03, .1], [0, .1]], { n: 12 }))
  k.at(-.05, -.02, -.1, () => A.arc(k, [.2, .235], [-.015, .015], [2.4, 4.2], { m: 'metal', n: 8 }), [0, PI / 2, 0])
  k.at(.27, .02, -.3, () => { beam(k, [-.12, 0, 0], [0, 0, 0], .05, .06); k.at(.01, .0, 0, () => handWheel(k, .095), [0, 0, -PI / 2]); k.at(.06, -.06, .17, () => handWheel(k, .095), [PI / 2 - .5, 0, 0]); beam(k, [.03, -.06, .17], [-.13, -.05, .2], .03, .03) })
  k.at(.16, .24, -.1, () => { box(k, .06, .1, .14, { b: .01 }); beam(k, [.02, 0, 0], [.09, .06, -.04], .04, .05); k.at(.09, .05, -.04, () => { k.lathe([[.03, 0], [.03, .1], [.022, .11], [.022, .24], [.032, .245], [.032, .31], [0, .315]], { n: 12, m: 'frame' }); k.at(0, .28, .03, () => lz(k, [[.02, 0], [.0, .004]], { m: 'glass', n: 8 })); k.at(0, .1, -.03, () => { lz(k, [[0, -.1], [.024, -.1], [.018, -.04], [.018, 0]], { n: 10, m: 'frame' }) }) }) })
  panel(k, [[.15, .3, -.44], [.15, .3, -.68], [.15, .22, -.75], [.15, .03, -.75], [.15, .0, -.68], [.15, .0, -.42], [.15, .08, -.36]], { out: [1, 0, 0], th: .01 }); beam(k, [.075, .05, -.5], [.15, .06, -.5], .05, .03)
  // what runs back: tube and brake, the breech with its open trough, the cylinder above
  k.moving('recoil', [0, 0, .7], () => k.at(0, .2, 0, () => {
    gunTube(k, [[-.2, .066], [.42, .064], [1.2, .06], [1.3, .0525], [2.28, .0445]], { bore: .038, n: 20 }); lz(k, [[.044, 2.27], [.0555, 2.275], [.0555, 2.325], [.053, 2.33]], { n: 20, hi: [1] })
    ported(k, [[.053, 2.325], [.057, 2.37], [.068, 2.43], [.073, 2.5], [.074, 2.67], [.072, 2.695], [.062, 2.707]], [{ z0: 2.425, z1: 2.492, at: [PI / 2, -PI / 2], w: .62, r: 0 }, { z0: 2.52, z1: 2.648, at: [PI / 2, -PI / 2], w: .72, r: 0 }], .046, { n: 18 }); lz(k, [[.062, 2.707], [.05, 2.709], [.05, 2.716], [.042, 2.716], [.04, 2.69]], { n: 20 }); lz(k, [[.041, 2.33], [0, 2.33]], { m: 'ink' })
    A.prism(k, [[-.19, -.12], [-.19, .085], [-.47, .085], [-.555, 0], [-.555, -.12]], { w: .2, b: .009 }); k.at(0, .012, -.557, () => { box(k, .098, .2, .006, { m: 'ink', b: 0 }) }); put(k, [0, .0445, -.514], [0, .707, -.707], () => k.at(0, .004, 0, () => brick(k, .098, .004, .115, { m: 'ink' }))); k.at(0, .087, -.43, () => brick(k, .098, .004, .08, { m: 'ink' })); k.at(0, -.0, -.545, () => { lz(k, [[0, -.02], [.038, -.02], [.047, -.016], [.047, 0]], { m: 'metal', n: 16 }) })
    k.at(-.112, -.02, -.38, () => { box(k, .02, .06, .12, { m: 'metal', b: .004 }); beam(k, [-.01, 0, 0], [-.01, .15, -.03], .016, .03, { m: 'metal' }); k.at(-.01, .16, -.032, () => k.lathe([[0, -.02], [.018, -.015], [.018, .015], [0, .02]], { n: 8, m: 'metal' })) })
    k.at(0, .143, 0, () => lz(k, [[0, -.335], [.02, -.335], [.022, -.325], [.036, -.315], [.036, -.14], [.056, -.125], [.056, .3], [0, .3]], { n: 18, hi: [5] })); k.at(0, .1, -.2, () => box(k, .07, .05, .1, { b: .008 }))
  }))
  return 2.716
}
/** The clamp on the roof that holds the barrel on the march. */
export const clamp76 = k => { k.at(GX, S76.roof, .93, () => { for (const s of [1, -1]) { k.at(s * .13, .015, -.02, () => box(k, .05, .04, .1, { b: .006 })); beam(k, [s * .13, .02, 0], [s * .06, .14, .0], .035, .02, { up: [0, 0, 1] }); beam(k, [s * .06, .13, 0], [s * .07, .24, 0], .02, .04, { up: [0, 0, 1] }) } k.at(0, .13, 0, () => box(k, .16, .05, .035, { b: .006 })); k.at(0, .251, 0, () => { A.arc(k, [.058, .085], [-.02, .02], [-1.75, 1.75], { n: 10 }); A.arc(k, [.058, .08], [-.02, .02], [1.75, PI * 2 - 1.75], { n: 8 }) }); k.at(0, .06, .02, () => k.lathe([[.016, -.05], [.016, .1]], { n: 7, m: 'metal' })) }) }

/** The towing cable: one wide loop over the front plate and along the edge of the roof, held by four bent clips, both eyes on pegs low in the middle. */
export function cable76(k) {
  const P = (x, t, d = .014) => { const [[a, b, c], n] = t70Front(x, S76.roof - .666 * t, d); return [[a, b, c + S76.dz], n] }, roof = (x, z = .995) => [x, S76.roof + .016, z]
  const L = [[-.235, .775], [-.4, .69], [-.65, .55], [-.83, .39], [-.875, .29], [-.84, .17], [-.7, .055]].map(q => P(...q)[0]), R = [[.16, .855], [.34, .835], [.63, .71], [.82, .5], [.872, .35], [.82, .22], [.68, .06]].map(q => P(...q)[0])
  k.tube([...L, roof(-.5, 1.015), roof(-.2), roof(.15, .99), roof(.45, 1.01), ...R.reverse()], .0145, { n: 6, m: 'frame', step: 3 })
  for (const [x, t, a] of [[-.7, .055, .75], [-.873, .33, 1.5], [.68, .06, -.75], [.87, .37, -1.5]]) { const [p, n] = P(x, t, 0); put(k, p, n, () => k.at(0, 0, 0, () => { box(k, .036, .012, .13, { b: .003 }); k.at(0, .018, .012, () => box(k, .036, .036, .01, { b: 0 })); k.at(0, .038, -.012, () => box(k, .036, .009, .06, { b: .003 })) }, [0, Math.PI / 2 + a, 0])) }
  for (const [x, t, qx, qt] of [[-.15, .815, -.235, .775], [.075, .87, .16, .855]]) {
    const [p, n] = P(x, t), q = P(qx, qt)[0], up = q.map((v, i) => v - p[i]); put(k, p, n, () => { k.at(0, .003, 0, () => k.lathe([[.026, -.013], [.05, -.013], [.05, .013], [.026, .013], [.026, -.013]], { n: 16, m: 'frame', hi: [2] }), [0, 0, 0], [1, 1, 1.35]); k.at(0, .002, .06, () => lz(k, [[.02, 0], [.026, .01], [.021, .07], [.015, .075]], { n: 10, m: 'frame' })); k.at(0, -.012, -.03, () => k.lathe([[.011, 0], [.011, .042], [.017, .044], [.017, .054], [0, .056]], { n: 8 })) }, up)
  }
}
/** SU-76M of the Gorky and Mytishchi works, 1944-45: a small hull with six closed wheels, at the back an open room whose walls fall to a low back, the ZiS-3 gun in a rounded box left of the middle, a radiator with upright slats on the right. */
models['su-su-76m'] = { family: 'su-su-76', real: true, paint: GREEN, build(rig) {
  let ids; gear76(rig)
  rig.add('body', null, k => {
    real(k, () => { hull76(k); guards76(k); ids = room76(k); inside76(k); right76(k); canvas76(k); clamp76(k); cable76(k); k.at(.07, 0, S76.dz - .06, () => t70Lamps(k)); t70Boxes(k, [[-.5, -1.24], [-1.32, -2.06]], z => guard76(z), { x: .932, w: .31, h: .29 }); t70Struts(k, 1, [1.0, .35, -.4], guard76, { wall: .93, out: 1.33, rise: .15 }); t70Struts(k, -1, [1.3], guard76, { wall: .93, out: 1.33, rise: .15 }) })
    const w = { wide: .062 * M, w: .017 * M, gap: .026 * M }, B = S76.back - .002, P = [[-.93, 1.2, B], [.93, 1.2, B], [.93, 1.6, B], [-.93, 1.6, B]]; t34Number(k, '412487', [P[1], P[0], P[3], P[2]], [.73, .78], .12, { s: 1, on: ids[0], ...w }); t34Number(k, '412487', side76(-1), [.3, .72], .12, { s: -1, on: ids[-1], ...w })
  })
  const g = rig.node(null, [GX * M, 1.42 * M, -.74 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gun76(k))), mouth: [[0, .2 * M, 2.716 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
} }

// ================================================================ ZSU-37: the turret with the 37 mm gun on the same hull
/** The middle of the turret ring (z), the gun right of it (x), the foot of its walls and their top in front and behind, the trunnions [y, z from the middle of the ring]. */
const Z37 = { ring: -1.46, gx: -.12, foot: .031, top: .711, high: .761, gun: [.223, -.11], r: 1.1 }
// a flat plate round a hole: P = its outline [x, z] around [cx, cz], the hole r; both faces
function holed(k, P, [cx, cz], r, y, { m = 'main', low = false } = {}) {
  const N = 32, out = a => { const d = [Math.sin(a), Math.cos(a)]; let best = 9; P.forEach((p, i) => { const q = P[(i + 1) % P.length], e = [q[0] - p[0], q[1] - p[1]], w = [p[0] - cx, p[1] - cz], D = d[0] * e[1] - d[1] * e[0]; if (Math.abs(D) < 1e-9) return; const t = (w[0] * e[1] - w[1] * e[0]) / D, u = (w[0] * d[1] - w[1] * d[0]) / D; if (t > 0 && u > -1e-6 && u < 1.000001) best = Math.min(best, t) }); return [cx + d[0] * best, y, cz + d[1] * best] }
  // the corners of the outline belong to the directions, so that no corner is cut
  const A0 = [...Array.from({ length: N }, (_, i) => i / N * PI * 2), ...P.map(([x, z]) => (Math.atan2(x - cx, z - cz) + PI * 2) % (PI * 2))].sort((a, b) => a - b).filter((a, i, l) => !i || a - l[i - 1] > 1e-4)
  k.one(() => { A.begin(k, m); A0.forEach((a, i) => { const b = A0[(i + 1) % A0.length], q = t => [cx + Math.sin(t) * r, y, cz + Math.cos(t) * r], [o, p] = [out(a), out(b)]; low ? k.quad(q(a), q(b), p, o, [0, -1, 0]) : k.quad(o, p, q(b), q(a), [0, 1, 0]) }) })
}
/** The hull of the ZSU-37: the front of the SU-76M, behind it a body up to the roof with the round well of the turret, boxes over the tracks. */
export function hull37(k) {
  const { half: W, roof: H, dz } = S76, R = -.42, B = -2.45, F = .965, C = Z37.ring
  A.prism(k, [[2.06 + dz, .703], [1.875 + dz, .37], [R, .355], [R, H], [.807 + dz, H]].map(([z, y]) => [z, y, W]), { b: .012 }); k.at(0, 0, dz, () => t70Nose(k, { half: W, hatch: .02, scope: true, cover: -.5, hooks: .59, cap: -.2 }))
  A.prism(k, [[R + .02, .355], [R + .02, F], [B, F], [B, .85], [-2.08, .75], [-1.8, .355]].map(([z, y]) => [z, y, W]), { b: .008 }); for (const s of [1, -1]) panel(k, [[s * W, F - .02, R + .01], [s * W, F - .02, B], [s * W, H, B], [s * W, H, R + .01]], { out: [s, 0, 0], th: .015, inner: null })
  panel(k, [[W, F - .01, B], [W, H, B], [-W, H, B], [-W, F - .01, B]], { out: [0, 0, -1], th: .015, inner: null }); holed(k, [[-W, R], [W, R], [W, B], [-W, B]], [0, C], .8, H); k.at(0, 0, C, () => { k.lathe([[.8, H], [.8, F + .004]], { n: 24, m: 'frame' }); k.lathe([[.8, F + .004], [0, F + .004]], { n: 24, m: 'frame' }); k.lathe([[.8, H - .01], [.86, H - .01], [.86, H + .02], [.8, H + .02], [.8, H - .01]], { n: 28, hi: [1] }) })
  // the seam of the two halves with its bolts, lids over the engines with two grips each, cap of the filler
  for (const s of [1, -1]) { seam(k, [s * W, .7, -.12], [s * W, H - .02, -.12], [s, 0, 0], .01); k.one(() => { for (const y of [1.1, 1.22, 1.33]) for (const z of [-.17, -.07]) put(k, [s * W, y, z], [s, 0, 0], () => k.lathe([[.014, 0], [0, .012]], { n: 5 })) }) }
  for (const x of [-.44, .44]) k.at(x, H, .33, () => { k.plate(A.oblong(.74, 1.1, .03), .012, { b: .003 }); for (const z of [-.38, .05]) k.at(0, .012, z + .17, () => pipe(k, [[-.085, 0, 0], [-.085, .03, 0], [.085, .03, 0], [.085, 0, 0]], .01, 'main', 5)); k.one(() => { for (const u of [-.33, 0, .33]) for (const z of [-.51, .51]) k.at(u, .012, z, () => k.lathe([[.014, 0], [0, .012]], { n: 6 })); for (const z of [-.25, 0, .25]) for (const u of [-.335, .335]) k.at(u, .012, z, () => k.lathe([[.014, 0], [0, .012]], { n: 6 })) }) }); k.at(.62, H, .955, () => k.lathe([[.07, 0], [.07, .012], [.05, .024], [0, .028]], { n: 16, hi: [1] }))
  // behind: a crate on brackets, hook and step on the lower plate, the ends of the axles of the idlers
  k.at(0, 1.25, B - .125, () => { box(k, 1.05, .24, .23, { b: .008 }); k.at(0, .125, -.005, () => box(k, 1.08, .016, .25, { b: .004 })); for (const x of [-.52, .52]) k.at(x, 0, 0, () => box(k, .016, .25, .25, { b: 0 })); k.one(() => { for (const x of [-.45, -.15, .15, .45]) for (const y of [-.095, .085]) put(k, [x, y, -.115], [0, 0, -1], () => k.lathe([[.012, 0], [0, .01]], { n: 5 })) }); for (const x of [-.3, .3]) k.at(x, .1, -.125, () => box(k, .05, .09, .014, { b: .003 })) })
  for (const x of [-.4, .4]) panel(k, [[x, 1.13, B], [x, 1.13, B - .24], [x, 1.02, B]], { out: [Math.sign(x), 0, 0], th: .012 }); put(k, [0, .8, -2.265], [0, -.965, -.26], () => k.at(0, 0, .02, () => catchHook(k))); k.one(() => { for (const x of [-.84, -.6, -.3, .3, .6, .84]) put(k, [x, .9, B], [0, 0, -1], () => k.lathe([[.013, 0], [0, .011]], { n: 5 })) }); beam(k, [-.62, 1.0, B - .01], [-.62, .9, B - .01], .05, .012)
  k.mirror(() => k.at(.69, .549, -2.15, () => { lx(k, [[0, -.14], [.05, -.14], [.055, -.13], [.055, -.09], [.07, -.08], [.07, .3], [0, .3]], { n: 14 }); for (const z of [-.05, .05]) k.at(.06, .068, z, () => k.lathe([[.03, 0], [.03, .02], [0, .024]], { n: 8 })) }))
}
/** What stands on the mudguards of the ZSU-37: right the box over the inlets, two silencers one above the other and a big box behind them; left a box with a sloping lid, the outlet with its slats and a tool box. */
export function sides37(k) {
  const W = S76.half, H = S76.roof, bolt = () => k.lathe([[.011, 0], [0, .01]], { n: 5 })
  const p = z => [[-W + .02, H, z], [-(W + .2), H, z], [-(W + .2), 1.13, z], [-W + .02, 1.11, z]]; skin(k, [p(-.22), p(1.09)]); k.one(() => { for (const z of [-.18, .42, 1.05]) k.at(-(W + .02), 1.07, z, () => box(k, .025, .1, .05, { b: 0 })) }); seam(k, [-(W + .19), H + .001, .42], [-W, H + .001, .42], [0, 1, 0], .01); for (const z of [.12, .75]) k.at(-(W + .1), H, z, () => pipe(k, [[0, 0, -.07], [0, .03, -.07], [0, .03, .07], [0, 0, .07]], .009, 'main', 5))
  for (const [x, y, P] of [[-1.06, 1.3, [[-1.06, 1.3, -.58], [-1.06, 1.3, -.48], [-1.02, 1.28, -.4], [-.92, 1.27, -.37]]], [-1.11, 1.145, [[-1.11, 1.145, -.58], [-1.1, 1.145, -.44], [-1.04, 1.15, -.34], [-.92, 1.16, -.3]]]]) {
    pipe(k, P, .028, 'main', 8); k.at(x, y, -1.34, () => { lz(k, [[0, -.12], [.026, -.12], [.026, 0], [.045, .004], [.066, .02], [.066, .72], [.045, .742], [.03, .745]], { n: 16 }); lz(k, [[0, -.122], [.02, -.121]], { n: 8, m: 'ink' }) }); for (const z of [-1.2, -.72]) { k.at(x, y, z, () => lz(k, [[.07, -.014], [.07, .014]], { n: 14 })); beam(k, [x, y - .03, z], [-W, y - .03, z], .03, .02) }
  }
  const crate = (s, z1, z0, x1, y1, lidY) => { const y0 = guard76((z0 + z1) / 2) - .01, c = (z0 + z1) / 2, l = z1 - z0; k.at(s * (W + x1) / 2, (y0 + y1) / 2, c, () => box(k, x1 - W, y1 - y0, l, { b: .008 })); k.at(s * (W + x1 + .01) / 2, y1, c, () => box(k, x1 - W + .02, .014, l + .016, { b: .003 })); for (const t of [.2, .5, .8]) k.at(s * (x1 + .006), y1 - lidY, z0 + l * t, () => box(k, .014, .07, .035, { b: .002 })); return [y0, c] }
  crate(-1, -1.52, -2.44, 1.26, H - .004, .05); k.one(() => { for (const z of [-1.6, -1.98, -2.36]) put(k, [-1.26, 1.1, z], [-1, 0, 0], bolt) }); panel(k, [[-W, .86, -2.44], [-1.26, .86, -2.44], [-1.26, 1.0, -2.44], [-W, 1.0, -2.44]], { out: [0, 0, -1], th: .01 })
  t70Boxes(k, [[1.05, .33]], z => guard76(z), { x: .932, w: .31, h: .25 }); crate(1, -1.5, -2.32, 1.25, 1.31, .05)
  // the outlet on the left
  const z1 = .16, z0 = -.62, y0 = guard76(-.2), c = (z0 + z1) / 2; for (const z of [z0, z1]) k.at(W + .11, (y0 + H) / 2, z, () => box(k, .22, H - y0, .014, { b: 0 })); k.at(W + .11, H - .008, c, () => box(k, .23, .016, z1 - z0, { b: .003 })); k.at(W + .006, (y0 + H) / 2, c, () => box(k, .01, H - y0 - .02, z1 - z0, { m: 'ink', b: 0 })); k.one(() => { for (let i = 0; i < 6; i++) k.at(W + .15, y0 + .035 + i * .047, c, () => brick(k, .13, .008, z1 - z0 - .01), [0, 0, -.5]) }); k.at(W + .21, (y0 + H) / 2, c, () => box(k, .012, H - y0, .02, { b: 0 }))
  for (const s of [1, -1]) k.one(() => { for (const y of [1.15, 1.3]) for (const z of s > 0 ? [-.8, -1.1, -1.4] : [-.26, -1.48]) put(k, [s * W, y, z], [s, 0, 0], bolt) })
}
// corners of the turret [x, z] at its foot and at its top: post, bend, back corner
const F37 = [[.2, .935], [1.09, -.11], [1.19, -1.1]], T37 = [[.2, .835], [1.03, -.2], [1.17, -1.1]]
/** The corners of the long front plate for A.onWall: s = 1 left, -1 right. */
export const wall37 = s => { const c = ([x, z], y, o = 0) => [s * x + o, y, z]; return [c(F37[0], Z37.foot, Z37.gx), c(F37[1], Z37.foot), c(T37[1], Z37.top), c(T37[0], Z37.top, Z37.gx)] }
const loop = k => pipe(k, [[-.03, 0, .02], [-.028, .042, .02], [.028, .042, .02], [.03, 0, .02]], .009, 'main', 4)
/** The open turret: two long plates that fall back from the slot for the gun, two short ones, the back plate; what hangs on them; the floor with the carriage, seats and racks inside. y = 0 is the roof of the hull, z = 0 the middle of the ring. */
export function turret37(k) {
  const { foot: Y, top: T, high: H, gun: [gy, gz], r: R, gx: X } = Z37, L = -.395, io = { th: .015, inner: 'frame' }
  const out = [...F37, ...F37.map(([x, z]) => [-x, z]).reverse()].map(([x, z], i) => [x + (i % 5 ? 0 : X), z]); holed(k, out, [0, 0], .72, Y + .004, { m: 'frame' });  k.lathe([[.72, L], [.74, L], [.74, Y], [.72, Y], [.72, L]], { n: 24, m: 'frame' }); k.lathe([[.73, L - .012], [.73, L], [0, L]], { n: 24 })
  for (const s of [1, -1]) {
    const W = wall37(s), b = F37[2], t = T37[2], n = [s * .75, .1, .66]; panel(k, W, { out: n, hi: [2], ...io }); panel(k, [W[1], [s * b[0], Y, b[1]], [s * t[0], H, t[1]], [s * T37[1][0], H, T37[1][1]], W[2]], { out: [s, .05, .1], hi: [2], ...io })
    // the thick edge over the back half, loops, the flap over the slit with its bar
    beam(k, [s * 1.032, H - .01, -.2], [s * 1.172, H - .01, -1.1], .03, .03); for (const u of [.13, .52, .93]) A.onWall(k, W, u, .78, () => loop(k))
    A.onWall(k, W, .5, .575, () => { k.at(0, .006, 0, () => box(k, .19, .012, .13, { b: .003 })); k.at(0, .018, .01, () => box(k, .15, .016, .06, { b: .003 })); k.at(0, .014, -.032, () => box(k, .15, .008, .012, { m: 'ink', b: 0 })); k.at(0, .024, -.052, () => box(k, .2, .03, .012, { b: .002 })); k.one(() => { for (const x of [-.085, .085]) for (const z of [-.05, .05]) k.at(x, .012, z, () => k.lathe([[.01, 0], [0, .009]], { n: 5 })) }) })
    { const q = (u, v) => { let p; A.onWall(k, W, u, v, () => { p = 1 }); const [a, c, d, e] = W, l = (A0, B0, f) => A0.map((x, i) => x + (B0[i] - x) * f), g = l(l(a, c, u), l(e, d, u), v); return p && g.map((x, i) => x + n[i] * .03) }, a = q(.71, .9), c = q(.655, .6); pipe(k, [a, c], .012, 'main', 6); for (const [u, v] of [[.71, .9], [.655, .6]]) A.onWall(k, W, u, v, () => { k.at(0, .014, 0, () => box(k, .1, .028, .035, { b: .004 })); k.at(0, .034, 0, () => box(k, .035, .02, .055, { b: .003 })) }) }
    // the box for the canvas with its crossed cords
    { const e = .55, at = (u, v, d) => { const [a, c, t1, t0] = W, l = (A0, B0, f) => A0.map((x, i) => x + (B0[i] - x) * f), g = l(l(a, c, u), l(t0, t1, u), v); return [g[0] + n[0] * d, g[1], g[2] + n[2] * d] }, D = .15, S = u => [at(u, .0, .004), at(u, .0, D + .02), at(u, .33, D), at(u, .33, .004)]; skin(k, [S(.12), S(1.0)], { hi: [] }); for (const [u0, u1] of [[.14, e], [e, .98]]) { pipe(k, [at(u0, .03, D + .024), at(u1, .31, D + .008)], .006, 'trim', 3); pipe(k, [at(u0, .31, D + .008), at(u1, .03, D + .024)], .006, 'trim', 3) } for (const u of [.14, e, .98]) pipe(k, [at(u, .0, D + .025), at(u, .335, D + .006), at(u, .335, .02)], .006, 'trim', 3) }
    // the curved post beside the slot
    const arc = Array.from({ length: 9 }, (_, i) => -.173 + i / 8 * .635); skin(k, arc.map(a => [[s * .112, R - .07], [s * .112, R + .018], [s * .2, R + .018], [s * .2, R - .07]].map(([x, r]) => [x + X, gy + Math.sin(a) * r, gz + Math.cos(a) * r])), { hi: [] }); k.one(() => { for (const i of [1, 4, 7]) { const a = arc[i], d = [0, Math.sin(a), Math.cos(a)]; put(k, [X + s * .157, gy + d[1] * (R + .018), gz + d[2] * (R + .018)], d, () => k.lathe([[.014, 0], [0, .012]], { n: 6 })) } })
    // back plate: half of it each, a bracket of bent tube on its left
    put(k, [s * .7, .55, -1.1], [0, 0, -1], () => loop(k)); put(k, [s * 1.18, .62, -.85], [1 * s, 0, .1], () => loop(k))
  }
  panel(k, [[1.19, Y, -1.1], [-1.19, Y, -1.1], [-1.17, H, -1.1], [1.17, H, -1.1]], { out: [0, 0, -1], hi: [2], ...io }); beam(k, [-1.17, H - .01, -1.1], [1.17, H - .01, -1.1], .03, .03); for (const x of [.45, .85]) pipe(k, [[x, .56, -1.1], [x, .5, -1.27], [x, .3, -1.1]], .012, 'main', 6); pipe(k, [[.45, .5, -1.27], [.85, .5, -1.27]], .012, 'main', 6)
  // the lip under the slot and the plate that closes it below
  k.at(X, 0, 0, () => { k.at(0, 0, .97, () => k.plate([[-.115, .03], [.115, .03], [.115, .2], [.095, .2], [.06, .145], [0, .125], [-.06, .145], [-.095, .2], [-.115, .2]], .03, { b: 0 }), [-PI / 2, 0, 0]); skin(k, [[[-.13, Y, .96], [.13, Y, .96], [.13, Y + .02, .96], [-.13, Y + .02, .96]], [[-.1, Y, 1.07], [.1, Y, 1.07], [.1, Y + .012, 1.07], [-.1, Y + .012, 1.07]]]) })

  // ---- inside: the floor, the carriage with its two cheeks, equilibrators, handwheels on both sides, seats with backs
  k.one(() => { for (let i = -3; i <= 3; i++) k.at(0, L + .003, i * .19, () => brick(k, Math.sqrt(.7 ** 2 - (i * .19) ** 2) * 2, .006, .016)) }); k.at(X, L, gz, () => k.lathe([[.34, 0], [.34, .05], [.3, .07], [.26, .07]], { n: 24, hi: [1] }))
  for (const s of [1, -1]) {
    k.at(X, 0, 0, () => {
      k.at(s * .165, 0, 0, () => k.plate([[-.28, L + .05], [.34, L + .05], [.3, L + .2], [.1, gy - .06], [.07, gy + .06], [-.07, gy + .06], [-.13, gy - .1], [-.3, L + .22]].map(([z, y]) => [-y, z + gz]), .028, { b: .005 }), [0, 0, PI / 2]); k.at(s * .18, gy, gz, () => lx(k, s > 0 ? [[.06, 0], [.06, .035], [.045, .05], [0, .05]] : [[0, -.05], [.045, -.05], [.06, -.035], [.06, 0]], { n: 16 }))
      // spring cylinders forward and down, steps for the feet
      pipe(k, [[s * .11, L + .24, gz + .2], [s * .11, L + .17, gz + .86]], .04, 'main', 10); pipe(k, [[s * .11, L + .17, gz + .86], [s * .09, gy - .12, gz + .9]], .016, 'metal', 6)
      beam(k, [s * .2, L + .03, .34], [s * .55, L + .03, .34], .1, .016); k.at(s * .47, L + .07, .36, () => box(k, .2, .016, .12, { b: .003 }), [-.5, 0, 0])
      // the post of the handwheel with its box of gears
      k.at(s * .4, 0, gz + .29, () => { k.at(0, L, 0, () => k.lathe([[.05, 0], [.05, .02], [.032, .035], [.03, .42]], { n: 10 })); k.at(0, L + .44, 0, () => box(k, .1, .13, .13, { b: .012 })); beam(k, [0, L + .44, 0], [-s * .22, L + .42, -.05], .045, .045); k.at(s * .075, L + .46, 0, () => { k.at(0, 0, 0, () => handWheel(k, .135, 'frame', 4), [0, 0, PI / 2]); k.at(s * .035, .1, .06, () => lx(k, s > 0 ? [[.014, -.03], [.014, .05], [0, .052]] : [[0, -.052], [.014, -.05], [.014, .03]], { n: 8, m: 'rubber' })) }) })
      k.at(s * .47, L + .3, -.2, () => { k.lathe([[0, 0], [.14, 0], [.165, .02], [.165, .05], [.14, .06], [0, .05]], { n: 16, m: 'rubber' }); k.lathe([[.025, -.3], [.025, 0]], { n: 8, m: 'metal' }); beam(k, [0, -.27, 0], [-s * .25, -.27, .05], .04, .03); k.at(0, .2, -.17, () => { k.at(0, 0, 0, () => box(k, .26, .16, .035, { m: 'rubber', b: .012 })); beam(k, [0, -.2, .03], [0, -.02, -.02], .03, .014) }) })
    })
    // clips of five rounds in open racks along the back walls: brass cases, their bases inwards
    const rack = (z, n, rows) => k.at(s * (.885 + (-.2 - z) * .14), Y + .01, z, () => { for (const x of [-.13, .1]) for (const e of [-1, 1]) k.at(x, rows * .068, e * (n * .0275 + .015), () => box(k, .012, rows * .136, .016, { b: 0 })); for (let q = 0; q < rows; q++) { k.at(-.015, .008 + q * .135, 0, () => box(k, .25, .01, n * .055 + .03, { b: 0 })); k.one(() => { for (let i = 0; i < n; i++) k.at(-s * .13, .06 + q * .135, (i - (n - 1) / 2) * .055, () => lx(k, s > 0 ? [[0, 0], [.022, 0], [.022, .2]] : [[.022, -.2], [.022, 0], [0, 0]], { n: 6, m: 'trim' })); k.at(-s * .1, .088 + q * .135, 0, () => brick(k, .02, .012, n * .055, { m: 'metal' })) }) } }); rack(-.52, 10, 3); if (s > 0) rack(-.88, 5, 3)
  }
  k.at(-.9, Y, -.93, () => { k.at(0, .2, 0, () => box(k, .4, .012, .28, { b: 0 })); k.at(0, .1, 0, () => box(k, .34, .17, .22, { m: 'trim', b: .01 })); k.at(0, .21, 0, () => radio(k, .36, .22, { l: .2, m: 'frame' }), [0, PI, 0]) }); k.at(0, Y + .1, -.98, () => box(k, .9, .2, .18, { b: .01 })); k.at(0, Y + .205, -.98, () => box(k, .92, .014, .2, { b: .003 })); for (const x of [-.3, .3]) k.at(x, Y + .17, -.88, () => box(k, .05, .07, .014, { b: .002 }))
}
/** The 61-K: barrel with its cone, receiver with the guides for the clips, the sight across it, the arc of the elevating gear, the curved shield that closes the slot. y = z = 0 the trunnions. */
export function gun37(k) {
  const R = Z37.r
  A.prism(k, [[.58, -.14], [.58, .13], [.3, .155], [-.36, .155], [-.36, -.03], [-.3, -.15]], { w: .2, b: .008 }); k.at(0, .16, .1, () => box(k, .15, .02, .42, { b: .004 })); k.at(0, .0, -.365, () => box(k, .17, .15, .02, { b: .004 })); k.one(() => { for (const s of [1, -1]) for (const [y, z] of [[.1, .5], [-.1, .5], [.1, .2], [-.1, .2], [.1, -.3], [-.02, -.3]]) put(k, [s * .1, y, z], [s, 0, 0], () => k.lathe([[.012, 0], [0, .01]], { n: 6 })) })
  // the cocking lever on the right, the plate of the drive on the left
  k.at(-.108, .02, -.06, () => { lx(k, [[0, -.03], [.05, -.03], [.055, 0]], { n: 14 }); beam(k, [-.02, 0, 0], [-.02, .1, -.14], .02, .035); beam(k, [-.02, .1, -.14], [-.02, .1, -.3], .018, .03) }); k.at(.108, .02, -.06, () => lx(k, [[.055, 0], [.05, .03], [0, .03]], { n: 14 })); beam(k, [.12, .02, -.06], [.12, .06, .33], .016, .035)
  // guides for the clips: two pairs of bent horns, the chain between them
  for (const z of [-.06, -.235]) for (const s of [1, -1]) skin(k, Array.from({ length: 6 }, (_, i) => { const t = i / 5, x = s * (.045 + .035 * t * t + .01), y = .15 + t * .34, d = z + .05 * t * t * 1.6, h = .055 - .012 * t; return [[x - .016, y, d - h], [x + .016, y, d - h], [x + .016, y, d + h], [x - .016, y, d + h]] })); k.at(0, .27, -.15, () => box(k, .03, .24, .025, { m: 'metal', b: 0 }))
  // the tray for the empty cases behind, the arc with its teeth below
  panel(k, [[-.08, -.05, -.37], [.08, -.05, -.37], [.08, -.2, -.66], [-.08, -.2, -.66]], { out: [0, 1, 0], th: .008 }); for (const s of [1, -1]) panel(k, [[s * .08, -.05, -.37], [s * .08, .04, -.37], [s * .08, -.13, -.66], [s * .08, -.2, -.66]], { out: [s, 0, 0], th: .006 }); k.at(-.06, 0, 0, () => A.arc(k, [.3, .335], [-.014, .014], [2.3, 4.0], { m: 'metal', n: 9 }), [0, PI / 2, 0])
  // the sight: a bar across on two arms, its drum with the knob on the right, both small telescopes, the rods to the gun
  for (const s of [1, -1]) { beam(k, [s * .08, .15, .24], [s * .1, .32, .28], .03, .05); beam(k, [s * .1, .15, .02], [s * .24, .33, .24], .025, .03); k.at(s * .31, .36, .28, () => { lz(k, [[0, -.12], [.022, -.12], [.026, -.08], [.02, -.06], [.02, .1], [.03, .11], [.03, .17], [0, .165]], { n: 10, m: 'frame' }); lz(k, [[.024, .1705], [0, .171]], { n: 8, m: 'glass' }); k.at(0, .05, .02, () => box(k, .05, .07, .09, { b: .008 })); k.at(0, .09, .02, () => { k.lathe([[.018, 0], [.018, .05], [.01, .055], [.01, .09]], { n: 8 }); k.at(0, .1, 0, () => { k.lathe([[.045, -.008], [.05, 0], [.045, .008], [.036, 0]], { n: 12, m: 'metal' }); beam(k, [-.045, 0, 0], [.045, 0, 0], .012, .01, { m: 'metal' }) }) }) }) }
  k.at(0, .335, .28, () => lx(k, [[0, -.33], [.022, -.33], [.022, .33], [0, .33]], { n: 10, m: 'main' })); k.at(-.14, .33, .26, () => { k.lathe([[.0, 0], [.07, 0], [.075, .02], [.075, .1], [.055, .13], [.03, .135], [.03, .2], [0, .2]], { n: 16, hi: [3] }); for (const a of [0, 2.1, 4.2]) k.at(Math.sin(a) * .062, .1, Math.cos(a) * .062, () => k.lathe([[.012, 0], [.012, .04], [0, .042]], { n: 6 })) }); pipe(k, [[.16, .35, .26], [.16, .4, -.02], [.1, .2, -.1]], .01, 'metal', 5)
  // the jacket in front of the receiver with the collar of the recoil spring; the frame and the curved shield
  lz(k, [[.1, .56], [.1, .62], [.075, .65], [.07, .98], [.06, 1.0], [.045, 1.0]], { n: 18, hi: [1] }); k.at(0, -.1, .8, () => lz(k, [[0, -.24], [.03, -.24], [.03, .18], [.018, .2], [0, .2]], { n: 10 }))
  const a0 = -.1, a1 = .471, N = 9, P = r => Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / N; return [Math.cos(a) * r, Math.sin(a) * r] }); bent(k, P(R + .004), -.1, .1, .012, { soft: true }); for (const s of [1, -1]) { bent(k, P(R - .008), s * .1 - (s > 0 ? .012 : 0), s * .1 + (s > 0 ? 0 : .012), .06, { soft: true }); const c = (a, r = R - .03) => [s * .095, Math.sin(a) * r, Math.cos(a) * r]; beam(k, c(.45), [s * .095, .1, .56], .016, .045); beam(k, c(.1), [s * .095, .06, .56], .016, .045); beam(k, [s * .095, .03, .7], [s * .095, .2, .72], .014, .04) }
  k.moving('recoil', [0, 0, .7], () => { lz(k, [[.05, .9], [.05, 1.02], [.041, 1.03], [.033, 1.8], [.0295, 2.55], [.0295, 2.6], [.037, 2.605], [.037, 2.65], [.031, 2.655], [.033, 2.7], [.047, 2.925], [.047, 2.935], [.04, 2.935], [.019, 2.75]], { n: 16, m: 'main', hi: [6, 10] }); lz(k, [[.03, 2.82], [0, 2.819]], { m: 'ink', n: 10 }) })
}
/** ZSU-37 of factory 40, production vehicle of 1945: the hull of the SU-76M, on its back a wide open turret whose long front plates fall back from a slot in the middle; the thin 37 mm gun with its cone and a curved shield in the slot, boxes with crossed cords at the foot of the turret, two silencers one above the other on the right. */
models['su-zsu-37'] = { family: 'su-su-76', real: true, paint: GREEN, build(rig) {
  gear76(rig); rig.add('body', null, k => real(k, () => { hull37(k); guards76(k); sides37(k); cable76(k); k.at(.07, 0, S76.dz - .06, () => t70Lamps(k)); t70Struts(k, 1, [1.25, .25], guard76, { wall: .93, out: 1.33, rise: .15 }); t70Struts(k, -1, [1.3], guard76, { wall: .93, out: 1.33, rise: .15 }) }))
  const tur = rig.node(null, [0, S76.roof * M, Z37.ring * M]), g = rig.node(tur, [Z37.gx * M, Z37.gun[0] * M, Z37.gun[1] * M]); rig.main = { ...rig.add('main', g, k => real(k, () => gun37(k))), mouth: [[0, 0, 2.935 * M]] }
  rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) }); rig.add('turret', tur, k => real(k, () => turret37(k)))
  return { tur }
} }
