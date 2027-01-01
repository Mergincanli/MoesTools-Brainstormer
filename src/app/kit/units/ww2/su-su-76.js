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
