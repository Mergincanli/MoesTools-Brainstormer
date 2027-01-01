// The three-turret medium tank T-28 of the Kirov works in Leningrad, here with the longer 76 mm gun L-10 and the armour screens of 1940. Its turrets, links and wheels serve the T-35 too.
// Metres inside real(k, ...): +X is the left side, +Z the front, y = 0 the ground, z = 0 the middle of the track. Measured from side, top, front and section drawings and from photographs all round the tank at Parola.
import * as A from './armour.js'
import { M, beam, bent, box, brick, kit, panel, pipe, put, real, seam } from './rolling.js'
import { skin } from '../../forms.js'
import { oval, rect } from '../../shape.js'
import { GREEN } from './su-t-34.js'
import { dt, dtGun, dtMount, ringEye, studsAt, towerScope } from './su-bt.js'

/** @type {Record<string, any>} */
export const models = {}
const PI = Math.PI, ring = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * PI * 2, i) }
const lx = (k, prof, o) => k.lathe(prof, { axis: 'x', n: 16, ...o }), lz = (k, prof, o) => k.lathe(prof, { axis: 'z', n: 16, ...o })

// ================================================================ the running gear
/** The cast link, .13 m long and .38 m wide: a low body with three pockets, a raised edge, one broad horn that runs between the wheel pairs. */
export const t28Link = (k, w, p) => {
  const q = (x, z, a, l, y0, y1, m, t = .9) => k.loft([{ y: y0, p: rect(a, l).map(([u, v]) => [u + x, v + z]) }, { y: y1, p: rect(a * t, l * t).map(([u, v]) => [u + x, v + z]) }], { m, low: false })
  k.loft([{ y: -.035, p: rect(w, p * .86) }, { y: .045, p: rect(w * .97, p * .8) }], { m: 'metal' }); q(0, p * .36, w * .98, p * .24, 0, .078, 'metal'); A.begin(k, 'ink'); for (const x of [-.31, 0, .31]) { const X = x * w, e = w * .11, z0 = -p * .32, z1 = p * .2; k.quad([X - e, .047, z1], [X + e, .047, z1], [X + e, .047, z0], [X - e, .047, z0], [0, 1, 0]) }
  k.loft([{ y: -.13, p: rect(.08, p * .36) }, { y: -.03, p: rect(.13, p * .62) }], { m: 'metal', low: true, top: false })
}
/** A road wheel: two narrow discs with rubber on one axle, a cone, bolts and a hub cap. r: its radius. */
export function t28Wheel(k, r = .175, { bolts = false } = {}) {
  lx(k, [[r, .085], [r, .15], [r - .036, .157]], { m: 'rubber', n: 13 }); lx(k, [[0, -.155], [r, -.155], [r, -.085], [.05, 0], [r, .085]], { m: 'rubber', n: 8 })
  lx(k, [[r - .036, .157], [.075, .128], [.052, .15], [.046, .178], [0, .184]], { n: 10, hi: [2] }); if (bolts) A.studs(k, 6, .088, .132, .009, 'main')
}
/** A return roller: a pair with rubber, a dished disc with six small bolts. */
export function t28Roller(k, r = .14) {
  lx(k, [[r, .075], [r, .145], [r - .026, .15]], { m: 'rubber', n: 14 }); lx(k, [[0, -.14], [r, -.14], [r, -.07], [.05, 0], [r, .075]], { m: 'rubber', n: 9 })
  lx(k, [[r - .026, .148], [r - .042, .146], [.06, .122], [.045, .136], [0, .14]], { n: 14, hi: [0] }); k.one(() => ring(6, a => k.at(.13, Math.cos(a) * .075, Math.sin(a) * .075, () => lx(k, [[.009, 0], [0, .008]], { n: 3 }))))
}
/** The idler in front: two discs with a riveted rim, six three-cornered holes, a hub with a crown of bolts. */
export function t28Idler(k, r = .385) {
  const N = 30
  // the disc as a fan between its holes: an outer ring, an inner ring, six spokes that widen towards both
  lx(k, [[r - .05, .11], [r - .002, .11], [r, .116], [r, .15], [r - .012, .158], [r - .03, .156], [.286, .15]], { n: N, hi: [4] }); lx(k, [[.15, .15], [.1, .156], [.095, .15]], { n: 24 }); lx(k, [[.29, .1], [.05, .1]], { n: 18, m: 'ink' })
  k.one(() => ring(6, a => k.at(.138, 0, 0, () => k.at(0, 0, 0, () => k.plate([[-.07, .13], [-.052, .17], [-.066, .235], [-.125, .29], [.125, .29], [.066, .235], [.052, .17], [.07, .13]], .014, { b: 0 }), [0, 0, -PI / 2]), [a, 0, 0])))
  lx(k, [[0, -.155], [r, -.15], [r, -.11], [r - .05, -.105]], { n: 20 }); lx(k, [[.06, -.11], [.06, .12]], { n: 10, m: 'frame' })
  k.one(() => ring(24, a => k.at(.154, Math.cos(a) * (r - .045), Math.sin(a) * (r - .045), () => lx(k, [[.011, 0], [0, .01]], { n: 3 })))); lx(k, [[.108, .15], [.104, .168], [.075, .175], [.07, .2], [.055, .212], [0, .214]], { n: 14, hi: [1, 3] }); A.studs(k, 8, .09, .17, .01, 'main')
}
/** The drive wheel at the back: toothed rims, a plain round lid held by bolts on its edge. */
export function t28Sprocket(k, r = .355) {
  const N = 17; for (const x of [.13, -.145]) k.one(() => k.at(x - .012, 0, 0, () => k.at(0, 0, 0, () => k.plate(Array.from({ length: N * 4 }, (_, i) => { const a = i / (N * 4) * PI * 2, q = [r - .035, r + .03, r + .03, r - .035][i % 4]; return [Math.sin(a) * q, Math.cos(a) * q] }), .022, { b: 0, m: 'main' }), [0, 0, -PI / 2])))
  lx(k, [[r - .03, .135], [r - .045, .15], [r - .07, .15], [r - .085, .135], [r - .1, .135]], { n: 22, hi: [1] }); lx(k, [[.262, .135], [.262, .16], [.252, .17], [0, .172]], { n: 22, hi: [1] }); A.studs(k, 10, .236, .17, .01, 'main')
  lx(k, [[0, -.17], [r - .05, -.17], [r - .03, -.13]], { n: 18, m: 'frame' }); lx(k, [[.24, -.14], [.24, .13]], { n: 14, m: 'frame' })
}
const look = fn => k => real(k, () => fn(k)), m = l => l.map(v => v * M)
/** The gear of the T-28: twelve small wheels a side in pairs, four rollers, the wheel with the large holes in front, the drive wheel at the back. */
export const t28Gear = rig => A.gear(rig, {
  half: 1.238 * M, w: .38 * M, pitch: .13 * M, in: .035 * M, link: (k, w, p) => k.at(0, 0, 0, () => t28Link(k, w / M, p / M), [0, 0, 0], M), sag: .014,
  road: [{ at: m([2.121, 1.684, 1.176, .742, .273, -.148, -.668, -1.105, -1.594, -2.016]), y: .285 * M, r: .175 * M, look: look(t28Wheel) }, { at: m([2.613, -2.484]), y: .3 * M, r: .175 * M, look: look(t28Wheel) }],
  sprocket: { at: m([-3.265, .867]), r: .355 * M, look: look(t28Sprocket) }, idler: { at: m([3.24, .953]), r: .385 * M, look: look(t28Idler) }, rollers: { at: [[2.117, 1.17], [.8125, 1.165], [-.707, 1.14], [-2.547, 1.105]].map(m), r: .14 * M, look: look(t28Roller) },
})

// ================================================================ the small turret with one machine gun
/** Seen from above, left half: the flat front, the slanting sides, the round back. r: with or without a screen. */
const SMALL = (r = .455, f = .5) => { const P = [[0, f], [.25, f]], a0 = 1.24; for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * (PI - a0); P.push([i === 10 ? 0 : Math.sin(a) * r, Math.cos(a) * r]) } return P }
/** The small turret, y = 0 on its deck, 0 the middle of its ring. screen: with the plates of 1940. hatch: where its lid is hinged. */
export function t28Small(k, { screen = false } = {}) {
  const r = screen ? .48 : .455, P = SMALL(r), top = z => .59 - Math.max(0, z - .07) * .165
  k.lathe([[.49, 0], [.49, .014], [.46, .018]], { n: 28 }); k.lathe([[.445, .01], [.445, .12]], { n: 24 }); A.shell(k, [A.slice(P, (x, z) => (z > .25 ? .11 : .025)), A.slice(P, (x, z) => top(z))], { b: .01 })
  const F = screen ? .535 : .5; if (screen) put(k, [0, .318, .5], [0, 0, 1], () => k.plate(rect(.51, .425), .035, { b: .006 })); else k.one(() => { for (const [x, y] of [[-.22, .46], [.22, .46], [-.22, .16], [.22, .16]]) put(k, [x, y, .5], [0, 0, 1], () => k.lathe([[.012, 0], [0, .01]], { n: 6 })) })
  put(k, [0, .32, F], [0, 0, 1], () => dtMount(k, { r: .135, bolts: 0, gun: .36 })); studsAt(k, Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * PI / 4; return [Math.sin(a) * .178, .32 + Math.cos(a) * .178, F] }), [0, 0, 1], .013)
  // slit, plug and seams on both sides
  for (const s of [1, -1]) { const a = s * 1.4, n = [Math.sin(a), 0, Math.cos(a)], p = (d, y) => [Math.sin(a) * (r - .01) + n[2] * d, y, Math.cos(a) * (r - .01) - n[0] * d]; put(k, p(0, .41), n, () => { k.plate(A.oblong(.13, .045, .018), .012, { b: .002 }); k.at(0, .013, 0, () => brick(k, .095, .004, .018, { m: 'ink' })) }); put(k, p(.02, .27), n, () => k.lathe([[.026, .004], [.022, .018], [0, .022]], { n: 10 })); if (!screen) k.one(() => { for (const [d, y] of [[-.1, .45], [.1, .45], [-.1, .37], [.1, .37], [-.09, .3], [.1, .3], [-.06, .23], [.1, .23]]) put(k, p(d, y), n, () => k.lathe([[.011, .004], [0, .016]], { n: 5 })) }) }
  if (screen) k.one(() => { for (const s of [1, -1]) for (const a of [2.5]) { const n = [s * Math.sin(a), 0, Math.cos(a)]; put(k, [n[0] * r, .31, n[2] * r], n, () => brick(k, .018, .008, .54)) } })
  // the lid over the back half, with hinges in front, a grip and a knob
  k.at(0, .589, 0, () => { k.plate([[-.36, .06], [.36, .06], [.36, -.18], [.29, -.29], [.18, -.36], [0, -.385], [-.18, -.36], [-.29, -.29], [-.36, -.18]], .02, { b: .005 }); for (const x of [-.18, .18]) { k.at(x, .018, .05, () => box(k, .06, .02, .14, { b: .004 })); k.at(x - .05, .03, .065, () => k.rod(.014, .1, { axis: 'x', n: 7, b: 0 })) } k.at(0, .02, -.28, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06))); k.at(-.2, .02, -.1, () => k.lathe([[.03, 0], [.03, .02], [.02, .028], [0, .03]], { n: 10 })) })
}

// ================================================================ the main turret
/** Seen from above, left half: the round front, the straight sides that run together, the round back. d: how thick the screens are. */
export const t28Egg = (d = 0) => { const R = .885 + d, P = [[0, R]]; for (let i = 1; i <= 12; i++) { const a = i / 12 * 1.8; P.push([Math.sin(a) * R, Math.cos(a) * R]) } return [...P, [.69 + d, -.9], [.645 + d, -1.06], [.55 + d * .8, -1.2], [.42 + d * .6, -1.3], [.25, -1.37 - d * .8], [0, -1.39 - d * .8]] }
const inward = (P, q) => P.map(([x, z]) => { const l = Math.hypot(x, z + .2) || 1; return [x - x / l * q, z - (z + .2) / l * q] })
/** The body of the main turret: a round drum on its ring, the long niche behind, the roof with its rounded edge. y = 0 is the roof of the hull, 0 the middle of the ring. d: how thick the screens are. */
export function t28Body(k, { d = 0 } = {}) {
  const P = t28Egg(d), R = .885 + d, S = (y, q = 0) => A.slice(q ? inward(P, q) : P, y)
  k.lathe([[R + .03, 0], [R + .03, .014], [R, .018]], { n: 44 }); k.lathe([[R - .002, .01], [R - .002, .25]], { n: 48 }); A.shell(k, [S(.24), S(.705)], { b: d ? .004 : .01 }); A.shell(k, [S(.7, .012), S(.728, .05), S(.748, .12)], { b: 0, soft: true, floor: false }); return k.piece
}
/** The roof of the late turret: round lid with the anti-aircraft ring on the left, square lid on the right, periscopes, whip aerial. */
export function t28Roof(k, { gun = true, whip = true, Y = .747 } = {}) {
  k.at(.303, Y, -.505, () => {
    k.plate(rect(.62, .6), .016, { b: .005 }); k.lathe([[.335, .012], [.335, .04], [.31, .046], [.31, .07], [.33, .076], [.33, .096], [.285, .1], [.275, .07]], { n: 24, hi: [1, 5] }); k.lathe([[.275, .07], [.27, .084], [0, .09]], { n: 20, hi: [0] }); k.at(0, .088, .05, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .06)))
    k.one(() => ring(8, a => k.at(Math.sin(a) * .31, .098, Math.cos(a) * .31, () => k.lathe([[.01, 0], [0, .01]], { n: 4 }))))
    for (const x of [-.14, .14]) k.at(x, .07, .3, () => box(k, .03, .05, .14, { b: .005 })); k.at(-.16, .1, .34, () => k.rod(.022, .32, { axis: 'x', n: 8, m: 'metal', b: 0 }))
    // the mount: foot on the ring, toothed sector, arm with the cradle
    k.at(0, .09, -.31, () => { box(k, .11, .09, .09, { b: .01 }); k.at(-.02, .05, .04, () => A.prism(k, [[-.04, 0], [-.07, .07], [-.03, .16], [.05, .18], [.1, .13], [.08, .05], [.04, 0]], { w: .024, b: .004 })); k.at(.03, .07, -.03, () => lx(k, [[0, -.05], [.036, -.05], [.036, .03], [0, .03]], { n: 12 })); beam(k, [.03, .07, -.03], [.02, .25, -.15], .045, .05); k.at(0, .26, -.15, () => box(k, .1, .05, .07, { b: .008 })) })
    if (gun) k.at(0, .4, -.3, () => dtGun(k), [.06, PI, 0])
  })
  k.at(-.245, Y, -.49, () => { k.plate(A.oblong(.42, .52, .03), .014, { b: .004 }); k.at(0, .012, 0, () => k.plate(A.oblong(.37, .47, .025), .018, { b: .005 })); for (const x of [-.11, .11]) { k.at(x, .028, .2, () => box(k, .05, .02, .12, { b: .004 })); k.at(x - .045, .034, .25, () => k.rod(.014, .09, { axis: 'x', n: 7, b: 0 })) } k.at(0, .03, -.15, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .16, .05))) })
  k.at(.42, Y, .343, () => towerScope(k, { h: .225, r: .06, foot: .115 })); k.at(-.43, Y, .365, () => towerScope(k, { h: .225, r: .06, foot: .115 })); k.at(-.53, Y - .004, .13, () => { k.lathe([[.1, 0], [.1, .018], [.085, .03], [.05, .034], [0, .034]], { n: 16, hi: [1] }) })
  k.at(-.2, Y, .1, () => box(k, .11, .05, .07, { b: .008 })); for (const x of [-.1, .1]) k.at(x, Y, -1.12, () => ringEye(k, .028)); k.at(0, Y, .66, () => ringEye(k, .028))
  if (whip) k.at(-.55, Y - .004, -.53, () => { k.lathe([[.06, 0], [.06, .02], [.04, .03], [.036, .1], [.026, .11]], { n: 12, hi: [1] }); k.at(0, 0, 0, () => k.at(0, .1, 0, () => k.rod(.007, .8, { m: 'frame', n: 4, b: 0 })), [-.25, 0, 0]) })
}
/** What moves with the 76 mm gun L-10 (L/26): the curved shield in the gap of the turret, the cast housing with its hump for the brake, the barrel with its collar. y = 0, z = 0: the trunnions. */
export function l10(k, { w = .285 } = {}) {
  bent(k, [[.06, .35], [.1, .338], [.155, .305], [.2, .25], [.222, .18], [.222, .1], [.115, -.24]], -w, w, .02, { soft: false })
  const face = (x, y) => [[x, y, .222 - Math.max(0, .1 - y) * .315], [0, -.3, .954]]; put(k, ...face(.2, .05), () => { k.plate(A.oblong(.075, .12, .035), .008, { b: .002 }); k.at(0, .008, 0, () => k.plate(A.oblong(.045, .09, .022), .003, { m: 'ink', b: 0 })) }); k.one(() => { for (const [x, y] of [[.245, -.03], [.245, -.14], [-.245, .05], [-.245, -.14], [.245, .16], [-.245, .16]]) put(k, ...face(x, Math.min(y, .09)), () => k.lathe([[.016, 0], [0, .014]], { n: 6 })) })
  // the cast housing: round below around the barrel, a hump above it on the left
  const C = [[0, -.232], [.09, -.212], [.15, -.14], [.172, -.03], [.16, .07], [.125, .14], [.06, .165], [-.005, .145], [-.06, .07], [-.11, -.005], [-.137, -.09], [-.125, -.165], [-.075, -.218]], R = (z, q, dx = .015, dy = -.06) => C.map(([x, y]) => [dx + (x - dx) * q, dy + (y - dy) * q, z])
  skin(k, [R(.1, 1.02), R(.43, 1), R(.475, .95), R(.505, .84)].map(r => [...r].reverse()), { soft: true, loop: true });
  for (const [x, y] of [[.07, .07], [.115, -.03], [-.07, -.16], [.08, -.17]]) k.at(x, y, .495, () => lz(k, [[.016, 0], [.016, .016], [0, .024]], { n: 6 })); k.at(0, -.095, 0, () => lz(k, [[.13, .44], [.125, .5], [.105, .52], [.086, .525]], { n: 20, hi: [1] }))
  k.at(.0, -.095, 0, () => { k.moving('recoil', [0, 0, 0], () => A.barrel(k, [[.5, .078], [.66, .076], [.665, .061], [1.195, .059], [1.2, .068], [1.2525, .068]], { n: 18, bore: .038 })); lz(k, [[.08, .585], [.094, .59], [.094, .64], [.08, .645]], { n: 18, hi: [1] }); for (const s of [1, -1]) k.at(s * .095, 0, .615, () => box(k, .03, .05, .05, { b: .004 })) })
}

// ================================================================ the hull
export const T28 = { roof: 1.92, half: .93, deck: 1.475, ring: .7, small: [.705, 1.92], guard: 1.35 }
const at = (k, [p, n], fn, up) => put(k, p, n, fn, up)
/** A place on the front plate (glacis), on the nose below it, on the driver's plate. d: how far above it. */
const gl = (x, z, d = 0) => [[x, 1.475 - (z - 2.62) * .426 + d * .92, z + d * .392], [0, .92, .392]]
const nose = (x, y, d = 0) => [[x, y - d * .451, 3.383 - (1.15 - y) * .505 + d * .893], [0, -.451, .893]]
const cab = (x, y, d = 0) => [[x, y + d * .334, 2.605 - (y - 1.475) * .355 + d * .943], [0, .334, .943]]
const slope = (x, t, d = 0) => [[x, 1.92 - t * .588 + d * .924, -2.12 - t * 1.42 - d * .382], [0, .924, -.382]]
/** The mudguards with the bent ends, the thin strip of armour over the links; the gusset beside the front plate. */
function guards(k) {
  const L = [[3.777, 1.268], [3.735, 1.345], [3.65, 1.415], [3.56, 1.455], [3.46, 1.475], [.95, 1.475], [-3.36, 1.332], [-3.5, 1.306], [-3.6, 1.24]], o = T28.guard
  k.mirror(s => {
    k.one(() => bent(k, L, .925, o, .012, { soft: false })); for (let i = 4; i < 7; i++) { const [a, b] = [L[i], L[i + 1]]; if (b) beam(k, [o - .006, a[1] - .012, a[0]], [o - .006, b[1] - .012, b[0]], .01, .034) }
    panel(k, [[.925, 1.475, 3.42], [.925, 1.135, 3.4], [.925, 1.475, 2.64]], { out: [s, 0, 0].map((v, i) => (i ? 0 : 1)), th: .012 }); k.one(() => { for (let i = 0; i < 4; i++) put(k, [.9, 1.19 + i * .07, 3.36 - i * .02], [-1, 0, 0], () => k.lathe([[.012, -.01], [0, .008]], { n: 5 })) })
    panel(k, [[.925, 1.12, 3.43], [.925, 1.475, 3.43], [1.02, 1.475, 3.43]], { out: [0, 0, 1], th: .01 })
    studsAt(k, [...Array.from({ length: 5 }, (_, i) => [.96 + i * .088, 1.475, 3.44]), ...Array.from({ length: 10 }, (_, i) => [1.318, 1.475, 3.3 - i * .25])], [0, 1, 0], .01, 4); studsAt(k, Array.from({ length: 14 }, (_, i) => [1.318, 1.475 - Math.max(0, i * .3) * .0332, .9 - i * .3]), [0, 1, .033], .01, 4)
    // brackets between the hull and the mudguard, and the lamps at the back
    k.one(() => { for (const z of [2.0, 1.12, -.37, -1.94]) k.at(.945, 1.31, z, () => brick(k, .022, .3, .13)) })
    k.at(1.12, 1.335, -3.12, () => { A.prism(k, [[.09, -.01], [.09, .09], [.05, .13], [-.05, .13], [-.09, .09], [-.09, -.01]], { w: .13, b: .008 }); k.at(0, .065, -.09, () => lz(k, [[0, -.012], [.036, -.01], [.036, 0]], { n: 12, m: 'panel' })); studsAt(k, [[.066, .03, .04], [.066, .03, -.04], [.066, .09, 0]], [1, 0, 0], .009, 5) })
  })
}
/** The sloped covers and the plates with hinged flaps in front of the springs, cut out under the first three rollers. */
function skirts(k) {
  const X = [.965, 1.395], Y = [1.165, .985, .6, .35], cut = .885, F = 2.585, B = -2.4, gaps = [2.117, .8125, -.707].map(z => [z + .18, z - .18]), runs = [[F, gaps[0][0]], [gaps[0][1], gaps[1][0]], [gaps[1][1], gaps[2][0]], [gaps[2][1], B]], n = [.386, .922, 0]
  k.mirror(() => {
    k.at(X[1] - .006, (cut + Y[2]) / 2, (F + B) / 2, () => brick(k, .012, cut - Y[2], F - B)); panel(k, [[.965, 1.165, F], [1.395, .985, F], [1.395, .36, F + .02], [1.3, .6, F], [.965, .6, F]], { out: [0, 0, 1], th: .012 }); panel(k, [[.965, 1.165, B], [1.395, .985, B], [1.395, .6, B], [.965, .6, B]], { out: [0, 0, -1], th: .012 })
    for (const [a, b] of runs) { panel(k, [[X[0], Y[0], a], [X[1], Y[1], a], [X[1], Y[1], b], [X[0], Y[0], b]], { out: n, th: .012 }); k.at(X[1] - .006, (cut + Y[1]) / 2, (a + b) / 2, () => brick(k, .012, Y[1] - cut, a - b)) }
    for (const [a, b] of gaps) { for (const [z, d] of [[a, -1], [b, 1]]) panel(k, [[X[0], Y[0], z], [X[1], Y[1], z], [X[1], cut, z], [X[0], cut, z]], { out: [0, 0, d], th: .01 }); panel(k, [[X[0], cut, a], [X[1], cut, a], [X[1], cut, b], [X[0], cut, b]], { out: [0, 1, 0], th: .01 }) }
    // the flap in two halves, its front corner rounded
    const q = .012, fl = P => k.at(X[1] - q, 0, 0, () => k.at(0, 0, 0, () => k.plate(P.map(([z, y]) => [y, z]), q, { b: .003 }), [0, 0, -PI / 2])); fl([[F + .025, -.595], [.09, -.595], [.09, -.35], [F - .04, -.35], [F + .01, -.365], [F + .03, -.41]].map(([z, y]) => [z, y])); fl([[.08, -.595], [B - .05, -.595], [B - .07, -.41], [B - .05, -.365], [B, -.35], [.08, -.35]])
    k.one(() => { for (const z of [2.12, 1.41, .7, -.6, -1.31, -1.99]) k.at(X[1], .6, z, () => { k.at(0, 0, 0, () => k.plate([[-.03, .02], [-.018, .05], [.018, .05], [.03, .02], [.03, -.02], [.018, -.05], [-.018, -.05], [-.03, -.02]].map(([a, b]) => [b, a]), .01, { b: 0 }), [0, 0, -PI / 2]); k.at(.012, 0, -.035, () => k.rod(.01, .07, { axis: 'z', n: 5, b: 0 })) }); for (const z of [.27, -.14]) k.at(X[1] + .004, .575, z, () => brick(k, .012, .085, .05)) })
    for (const z of [.42, -.285]) seam(k, [X[1], .985, z], [X[1], .61, z], [1, 0, 0], .012)
    studsAt(k, [2.45, 1.7, 1.4, 1.1, .3, .1, -.1, -.3, -1.05, -1.4, -1.75, -2.1, -2.3].map(z => [1.335, 1.01, z]), n, .011, 5); studsAt(k, [2.5, 2.2, 1.7, 1.25, .95, .55, .35, -.2, -.4, -.85, -1.1, -1.55, -1.75, -2.3].map(z => [X[1], .64, z]), [1, 0, 0], .01, 4); studsAt(k, [2.45, 1.65, 1.15, .35, -.15, -1.1, -1.6, -2.2].map(z => [X[1], .94, z]), [1, 0, 0], .01, 4)
    studsAt(k, [[1.0, 1.1, F], [1.0, .9, F], [1.0, .7, F], [1.2, .65, F], [1.34, .9, F], [1.34, .7, F]], [0, 0, 1], .012)
    // the screw that pushes the idler forward, the arm of the first wheel
    k.at(1.02, .955, 2.58, () => lz(k, [[.05, 0], [.05, .05], [.028, .06], [.028, .2], [.042, .205], [.042, .3], [.03, .31], [.03, .6]], { n: 10 })); k.at(1.0, .66, 2.66, () => k.rod(.045, .36, { axis: 'x', n: 10, b: 0 })); for (const [z, d] of [[2.66, -.05], [-2.52, .04]]) beam(k, [1.238, .3, z + d], [1.238, .68, z], .05, .07); k.at(1.0, .66, -2.52, () => k.rod(.045, .36, { axis: 'x', n: 10, b: 0 }))
  })
}
/** The body of the hull with the box under the main turret, the decks around the small turrets, rows of rivets. */
function hull(k, { screen = true } = {}) {
  const { roof: R, half: H, deck: D } = T28
  A.prism(k, [[3.383, 1.15, H], [2.62, D, H], [.9, D, H], [.9, R, H], [-2.12, R, H], [-3.54, 1.332, H], [-3.6, 1.0, H], [-3.6, .85, H], [-3.54, .7, H], [-3.4, .6, H], [3.1, .589, H]], { b: .008 })
  const S = [[0, 1.47], [.52, 1.47], [.72, 1.4], [H, 1.09], [H, .85], [0, .85]]; A.shell(k, [A.slice(S, D - .01), A.slice(S, R)], { b: .006, floor: false })
  A.prism(k, [[2.605, D - .01], [2.447, R], [1.4, R], [1.4, D - .01]], { w: .586, b: .006 })
  k.mirror(() => { k.at(0, D, 0, () => k.plate([[.9, 2.66], [1.293, 2.1], [1.293, 1.745], [.9, 1.06], [.3, 1.35], [.3, 2.62]], .012, { b: .003 })); studsAt(k, [[1.0, 2.5], [1.1, 2.35], [1.2, 2.2], [1.26, 1.92], [1.22, 1.64], [1.12, 1.45], [1.01, 1.25]].map(([x, z]) => [x, D + .012, z]), [0, 1, 0], .011, 4) })
  // rows of rivets: nose, sides of the slope at the back
  studsAt(k, Array.from({ length: 15 }, (_, i) => nose(-.84 + i * .12, .635)[0]), [0, -.451, .893], .013)
  k.mirror(() => { const P = []; for (let i = 0; i < 9; i++) { const t = .06 + i * .11; P.push([H, 1.92 - t * .588 - .05, -2.12 - t * 1.42]) } studsAt(k, P, [1, 0, 0], .011, 4); studsAt(k, Array.from({ length: 7 }, (_, i) => [H, 1.875, -.5 - i * .24]), [1, 0, 0], .011, 4); studsAt(k, [0, 1, 2, 3, 4, 5].map(i => [H, 1.9 - i * .07, -2.04 - (i % 2) * .05]), [1, 0, 0], .01, 4) })
}
/** The screens of 1940: thick plates on the front plate and the nose, held by long studs with nuts, one over the driver's door, plates on the sides of the box. */
function screens(k) {
  const nut = (p, n) => put(k, p, n, () => { k.lathe([[.022, 0], [.022, .016], [.01, .018], [.01, .048]], { n: 5 }) })
  at(k, gl(0, 3.17, .002), () => k.plate([[-.8, -.215], [.8, -.215], [.8, -.02], [.42, -.02], [.42, .24], [.36, .34], [-.36, .34], [-.42, .24], [-.42, -.02], [-.8, -.02]], .024, { b: .004 })); at(k, nose(0, .93, .002), () => k.plate(rect(1.84, .44), .026, { b: .005 }))
  k.one(() => { for (const [x, z] of [[-.58, 3.31], [-.3, 3.31], [-.19, 3.31], [.09, 3.31], [.21, 3.31], [.58, 3.31], [-.47, 3.2], [-.19, 3.2], [.1, 3.2], [.47, 3.2], [-.3, 3.03], [-.14, 3.0], [0, 3.02], [.11, 3.07], [.27, 3.02], [-.26, 2.9], [.14, 2.9]]) nut(...gl(x, z, .026)); for (const [x, y] of [[-.85, 1.09], [-.6, 1.09], [-.3, 1.09], [-.19, 1.09], [.09, 1.09], [.21, 1.09], [.49, 1.09], [.6, 1.09], [.85, 1.09], [0, .93], [-.35, .78], [0, .78], [.37, .78], [-.8, .9], [.8, .9]]) nut(...nose(x, y, .028)) })
  // the driver's thick plate, with its slit, two holes, the grip and hinges
  at(k, cab(0, 1.71, .002), () => { k.plate([[-.33, .235], [.33, .235], [.345, -.235], [-.345, -.235]], .034, { b: .005 }); k.at(0, .034, -.11, () => { k.plate(A.oblong(.15, .045, .018), .006, { b: .002 }); k.at(0, .006, 0, () => brick(k, .115, .004, .018, { m: 'ink' })) }); for (const x of [-.245, .245]) k.at(x, .035, .03, () => k.plate(oval(.016, .016, 8), .002, { m: 'ink', b: 0 })); k.at(0, .034, .2, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .2, .05))); k.one(() => { for (const x of [-.19, .19]) { k.at(x, .034, -.19, () => k.plate([[-.03, .05], [.03, .05], [.05, -.045], [-.05, -.045]], .02, { b: .005 })); k.at(x - .055, .05, -.235, () => k.rod(.02, .11, { axis: 'x', n: 7, b: 0 })) } }) })
  k.at(0, 1.92, 2.42, () => box(k, .69, .03, .09, { b: 0 })); for (const x of [-.14, -.1]) k.at(x, 1.93, 2.36, () => box(k, .025, .03, .2, { m: 'main', b: 0 }))
  // the sides of the box under the turret
  k.mirror(() => { const c = [.835, 0, 1.24], n = [.83, 0, .558]; put(k, [c[0], 1.66, c[2]], n, () => k.plate(rect(.34, .36), .022, { b: .004 })); put(k, [c[0] + n[0] * .005, 1.86, c[2] + n[2] * .005], n, () => k.plate(rect(.33, .035), .04, { b: .006 })); k.at(.93, 1.68, .9, () => put(k, [0, 0, 0], [1, 0, 0], () => k.plate(rect(.3, .4), .022, { b: .004 }))); studsAt(k, [[.952, 1.84, 1.02], [.952, 1.52, 1.02], [.952, 1.84, .8], [.952, 1.52, .8]], [1, 0, 0], .012); studsAt(k, [[-.12, 1.8], [.12, 1.8], [-.12, 1.53], [.12, 1.53]].map(([t, y]) => [c[0] + n[0] * .022 - n[2] * t, y, c[2] + n[2] * .022 + n[0] * t]), n, .012) })
}
/** The egg-shaped armour over a lamp, .34 m long: it stands on y = 0, its round end at +Z. */
export const lampDome = k => skin(k, [-.165, -.14, -.06, .04, .12, .16, .175].map((z, i) => { const w = [.05, .1, .145, .148, .115, .06, .0][i], h = [.07, .12, .165, .15, .1, .05, .0][i]; return Array.from({ length: 9 }, (_, j) => { const a = -PI / 2 + j / 8 * PI; return [Math.sin(a) * w, Math.cos(a) * h, z] }) }), { soft: true })
/** Egg-shaped armour over the two lamps on the front plate, the two hooks on the nose. */
function domes(k) {
  k.mirror(() => {
    at(k, gl(.63, 3.02), () => lampDome(k))
    at(k, gl(.63, 2.84, .0), () => { k.at(0, .05, .0, () => box(k, .05, .05, .04, { b: .006 })) }); at(k, gl(.79, 3.0), () => k.at(0, .05, 0, () => box(k, .04, .04, .06, { b: .006 }))); at(k, gl(.63, 3.215), () => { for (const x of [-.022, .022]) k.at(x, 0, 0, () => box(k, .014, .06, .05, { b: 0 })) })
    at(k, nose(.68, .88, .028), () => { k.plate(rect(.17, .15), .014, { b: .004 }); k.one(() => { for (const [x, z] of [[-.06, -.05], [.06, -.05], [-.06, .05], [.06, .05]]) k.at(x, .014, z, () => k.lathe([[.014, 0], [0, .012]], { n: 6 })) }); k.at(0, .01, 0, () => lx(k, [[.035, -.02], [.085, -.018], [.085, .018], [.035, .02], [.035, -.02]], { n: 16 })) })
  })
}
/** Above the engine: the raised covers of the radiators on both sides, the air cleaner between them, the silencer across, the hood with its louvres over the fan. */
function deck(k) {
  const R = T28.roof
  k.mirror(s => {
    const C = [[.95, -.02], [.95, .1], [.925, .16], [.87, .2], [.8, .215], [.73, .2], [.56, -.02]], A0 = z => C.map(([x, y]) => [x, R + y, z]); skin(k, [A0(-.22), A0(-1.78)], { hi: (i, j) => j === 2 }); for (const [z, d] of [[-.22, 1], [-1.78, -1]]) { const P = A0(z); panel(k, P, { out: [0, 0, d], th: .012 }) }
    studsAt(k, Array.from({ length: 7 }, (_, i) => [.95, R + .05, -.4 - i * .22]), [1, 0, 0], .011, 4); for (const z of [-.75, -1.25]) seam(k, [.951, R, z], [.951, R + .1, z], [1, 0, 0], .01); k.one(() => { for (const z of [-.5, -1.5]) k.at(.84, R + .208, z, () => box(k, .07, .02, .05, { b: 0 })) })
    // lids on the slope
    for (const t of [.42, .88]) at(k, slope(.82, t), () => { k.plate(oval(.085, .085, 16), .012, { b: .003 }); for (const z of [-.055, .055]) k.at(0, .01, z, () => k.lathe([[.011, 0], [0, .011]], { n: 5 })) })
  })
  k.at(0, R, -.97, () => { k.plate(rect(1.1, 1.5), .012, { b: .004 }); k.lathe([[.38, .01], [.38, .05], [.36, .07], [.3, .1], [.18, .128], [0, .138]], { n: 24, hi: [2], soft: true }); k.lathe([[.43, .01], [.42, .03], [.37, .032]], { n: 24 }) })
  // the silencer with a cut pipe at each end
  k.at(-.74, R + .115, -1.97, () => { lx(k, [[0, 0], [.07, 0], [.09, .02], [.09, 1.46], [.07, 1.48], [0, 1.48]], { n: 18, m: 'frame', hi: [2, 3] }); k.one(() => { for (const x of [.35, 1.13]) k.at(x, 0, 0, () => lx(k, [[.094, 0], [.094, .035]], { n: 16, m: 'frame' })) }) }); k.mirror(() => { k.at(.74, R + .135, -1.97, () => { lx(k, [[.045, 0], [.045, .09], [.058, .13], [.052, .13]], { n: 12, m: 'frame' }); lx(k, [[.052, .122], [0, .122]], { n: 10, m: 'ink' }) }); k.at(.55, R, -1.97, () => box(k, .07, .06, .12, { m: 'main', b: .006 })) })
  // the hood: flat in the middle, falling a little to both sides, its back edge rolled down, open below
  const T = [[-2.2, 1.955], [-2.43, 2.1], [-3.3, 1.775], [-3.41, 1.7], [-3.47, 1.6], [-3.48, 1.5]], low = [[-2.2, 1.9], [-2.43, 1.81], [-3.3, 1.45], [-3.41, 1.42], [-3.47, 1.4], [-3.47, 1.39]]
  skin(k, T.map(([z, y]) => [[-.745, y - .035, z], [-.56, y, z], [.56, y, z], [.745, y - .035, z]].reverse()), { soft: false }); panel(k, [[-.745, 1.92, -2.2], [-.56, 1.955, -2.2], [.56, 1.955, -2.2], [.745, 1.92, -2.2], [.745, 1.86, -2.2], [-.745, 1.86, -2.2]], { out: [0, 0, 1], th: .01 }); panel(k, [[-.745, 1.5, -3.475], [.745, 1.5, -3.475], [.745, 1.37, -3.44], [-.745, 1.37, -3.44]], { out: [0, 0, -1], th: .006, m: 'ink' })
  k.mirror(() => {
    panel(k, [...T.map(([z, y]) => [.745, y - .035, z]), ...low.slice(1).reverse().map(([z, y]) => [.745, y, z])], { out: [1, 0, 0], th: .01 }); k.one(() => { for (let i = 0; i < 4; i++) { const d = .07 + i * .05, a = [.752, 2.1 - .035 - d + .02, -2.43 - i * .04], b = [.752, 1.775 - .02 - d, -3.26 + i * .03]; beam(k, a, b, .012, .012); beam(k, [.747, a[1] - .018, a[2]], [.747, b[1] - .018, b[2]], .004, .022, { m: 'ink' }) } })
    at(k, slope(.79, .15), () => { k.at(0, .05, 0, () => box(k, .05, .1, .09, { b: .008 })); k.at(.02, .07, 0, () => lx(k, [[.03, 0], [.03, .03], [0, .034]], { n: 10, m: 'metal' })) }); at(k, slope(.8, .95), () => { k.at(0, .05, 0, () => box(k, .05, .1, .08, { b: .008 })); k.at(.02, .07, 0, () => lx(k, [[.026, 0], [.026, .03], [0, .034]], { n: 10, m: 'metal' })) })
  })
  // the two fields of slats in their frame
  const a = Math.atan2(.325, .87); k.at(0, 1.945, -2.845, () => k.at(0, 0, 0, () => {
    k.at(0, .002, 0, () => brick(k, .98, .006, .84, { m: 'ink' })); k.one(() => { for (const x of [-.245, .245]) for (let i = 0; i < 15; i++) k.at(x, .006, -.38 + i * .054, () => box(k, .41, .008, .045, { b: 0 }), [-.42, 0, 0]) }); for (const x of [-.495, 0, .495]) k.at(x, .018, 0, () => box(k, .055, .022, .9, { b: 0 })); for (const z of [.43, -.43]) k.at(0, .018, z, () => box(k, 1.05, .022, .05, { b: 0 })); k.at(0, .03, -.2, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .16, .05))); for (const x of [-.54, .54]) for (const z of [.26, -.26]) k.at(x, .03, z, () => box(k, .11, .018, .05, { b: 0 }))
  }, [-a, 0, 0]))
}
/** The plate at the back: a lower door on two hinges, grips, hooks, bolts. */
function tail(k) {
  put(k, [0, 1.13, -3.585], [0, .18, -.984], () => { k.plate(rect(1.02, .36), .012, { b: .004 }); k.at(0, 0, 0, () => { for (const x of [-.2, .2]) k.at(x, .012, .1, () => kit(k, [0, 0, 0], [0, 1, 0], () => A.handle(k, .15, .05))); k.one(() => { for (const x of [-.42, 0, .42]) k.at(x, .012, .13, () => k.lathe([[.013, 0], [0, .012]], { n: 6 })) }) }) })
  k.mirror(() => { put(k, [.34, .83, -3.6], [0, 0, -1], () => { k.plate([[-.045, .09], [.045, .09], [.06, .02], [.05, -.06], [-.05, -.06], [-.06, .02]], .02, { b: .005 }); k.one(() => { for (const x of [-.03, .03]) k.at(x, .02, .05, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) }); k.at(.34, .68, -3.56, () => { box(k, .15, .12, .06, { b: .006 }); k.at(0, -.03, -.05, () => lx(k, [[.03, -.016], [.07, -.014], [.07, .014], [.03, .016], [.03, -.016]], { n: 14 })) }); put(k, [.56, .86, -3.6], [0, 0, -1], () => { k.plate(rect(.1, .09), .014, { b: .004 }); k.one(() => { for (const x of [-.03, .03]) k.at(x, .014, 0, () => k.lathe([[.011, 0], [0, .01]], { n: 5 })) }) }) })
}
/** On the mudguards: the tall boxes beside the turret, on the left the slatted rail and two spare wheels lying flat, on the right a flat tool box. */
function boxes(k) {
  const G = z => 1.475 - Math.max(0, .95 - z) * .0332, O = 1.335
  k.mirror(s => {
    k.at(1.125, 0, 0, () => A.prism(k, [[.76, 1.46], [.76, 2.0], [-.35, 2.0], [-.35, 1.425]], { w: .36, b: .006 })); k.at(1.125, 2.0, .205, () => { k.plate(rect(.385, 1.135), .018, { b: .004 }); k.one(() => { for (const z of [-.33, .33]) k.at(-.1, .018, z, () => box(k, .12, .018, .05, { b: 0 })) }) })
    k.one(() => { for (const z of [.56, .2, -.16]) { k.at(1.308, 1.535, z, () => box(k, .01, .09, .045, { b: 0 })); k.at(1.316, 1.52, z, () => brick(k, .016, .035, .03)) } }); studsAt(k, [[1.305, 1.95, .7], [1.305, 1.5, .7], [1.305, 1.95, -.29], [1.305, 1.5, -.29]], [1, 0, 0], .011, 4); studsAt(k, [[1.0, 1.55, .76], [1.25, 1.55, .76], [1.0, 1.92, .76], [1.25, 1.92, .76]], [0, 0, 1], .011, 4)
    if (s > 0) {
      // the rail: seven slats on five posts
      k.one(() => { for (let i = 0; i < 7; i++) beam(k, [O, G(-.4) + .07 + i * .068, -.4], [O, G(-2.2) + .07 + i * .068, -2.2], .012, .03); for (let i = 0; i < 5; i++) k.at(O - .014, G(-.42 - i * .44) + .25, -.42 - i * .44, () => brick(k, .018, .5, .035)) })
      for (const z of [-2.46, -2.86]) k.at(1.14, G(z) + .012, z, () => { k.at(0, .16, 0, () => k.at(0, 0, 0, () => t28Wheel(k, .175, { bolts: true }), [0, 0, PI / 2])); k.lathe([[.02, .3], [.02, .4], [.012, .41], [0, .41]], { n: 7, m: 'metal' }); k.at(0, .345, 0, () => k.lathe([[.04, 0], [.04, .02], [0, .022]], { n: 6, m: 'metal' })) })
    } else {
      k.at(1.15, G(-2.4) + .005, -2.4, () => { k.plate(rect(.32, .78), .1, { b: .006 }); k.at(0, .1, 0, () => k.plate(rect(.34, .8), .016, { b: .004 })); k.one(() => { for (const z of [-.22, .22]) k.at(.172, .09, z, () => box(k, .012, .05, .04, { b: 0 })) }) }); k.at(1.06, G(-1.2) + .012, -1.2, () => { k.lathe([[.05, 0], [.05, .05], [.035, .06], [0, .06]], { n: 12, hi: [1] }) }); k.at(1.0, 1.72, -.36, () => box(k, .12, .09, .06, { b: .006 }))
      // crowbar and shovel along the hull
      k.at(1.0, G(-1.2) + .04, -2.0, () => k.rod(.014, 1.4, { axis: 'z', m: 'frame', n: 6 })); k.at(1.19, G(-1.2) + .03, -1.75, () => { k.rod(.018, .85, { axis: 'z', m: 'trim', n: 7 }); k.at(0, 0, .97, () => box(k, .17, .014, .24, { m: 'frame', b: 0 })) }); k.one(() => { for (const z of [-.85, -1.45]) k.at(1.1, G(z) + .03, z, () => brick(k, .26, .03, .03)) })
    }
    k.at(1.06, 1.475, 1.03, () => k.lathe([[.045, 0], [.045, .07], [.03, .075], [0, .075]], { n: 12, hi: [1] }))
  })
  // the horn beside the left dome
  at(k, gl(.28, 2.78), () => { k.at(0, .05, 0, () => box(k, .05, .09, .05, { b: .006 })) })
}

// ================================================================ the turret with its screens
function turretE(k) {
  const d = .025, R = .885 + d, H = .705, wall = (a, y, o = 0) => [[Math.sin(a) * (R + o), y, Math.cos(a) * (R + o)], [Math.sin(a), 0, Math.cos(a)]], bead = (p, n, h) => put(k, p, n, () => box(k, .022, .012, h, { b: 0 }))
  t28Body(k, { d }); t28Roof(k)
  k.mirror(s => {
    // the thick cheek: its inner upper corner cut off, cone-shaped bolts
    const a = [.325, .985], b = [.71, .6], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l], n = [-u[2], 0, u[0]], W = (t, y, o = 0) => [a[0] + u[0] * t + n[0] * o, y, a[1] + u[2] * t + n[2] * o]
    const P = [[0, .0], [0, .56], [.16, .735], [l, .715], [l, .0]]; panel(k, P.map(([t, y]) => W(t, y)), { out: n, th: .05 }); k.one(() => { for (const [t, y] of [[.08, .5], [.3, .44], [.08, .08], [.3, .1]]) put(k, W(t, y), n, () => k.lathe([[.019, 0], [.019, .01], [0, .034]], { n: 7 })) }); const q = (W(l, 0)); bead([q[0] - n[0] * .01, .36, q[2] - n[2] * .01], [Math.sin(.87), 0, Math.cos(.87)], .68)
    // slit and plug, the weld at the niche, the joints at the back
    const c = s > 0 ? 1.3 : 1.42; at(k, wall(c, .5), () => { k.plate(A.oblong(.14, .05, .02), .004, { b: 0 }); k.at(0, .004, 0, () => brick(k, .13, .004, .035, { m: 'ink' })) }); at(k, wall(c - .01, .37), () => k.plate(oval(.022, .022, 10), .003, { m: 'ink', b: 0 }))
    const e = [(.69 + d + .645 + d) / 2, -.98]; bead([e[0], .47, e[1]], [.96, 0, -.27], .45); for (const y of [.33, .6]) put(k, [e[0] + .004, y, e[1] - .04], [.96, 0, -.27], () => k.plate(A.oblong(.018, .05, .008), .003, { m: 'ink', b: 0 })); bead([.27, .47, -1.372 - d * .8], [.2, 0, -.98], .45); 
    k.at(.3, .36, .93, () => brick(k, .02, .7, .12, { m: 'frame' }))
  })
  // behind the shield: the dark frame
  A.prism(k, [[.5, .68], [.93, .66], [.93, .02], [.5, .02]], { w: .6, b: .004, m: 'frame' })
  // the machine gun on the right in its thick round housing
  k.at(-.62, .29, 0, () => { lz(k, [[.205, .3], [.205, .655], [.195, .69], [.17, .71], [.135, .715], [.118, .695]], { n: 28, hi: [2] }); lz(k, [[.13, .69], [.118, .725], [.09, .755], [.045, .772], [0, .775]], { n: 20, soft: true }); k.at(0, 0, .75, () => dt(k, .32)) })
  // the machine gun in the back, in a thick plate
  put(k, [0, .405, -1.395 - d * .8], [0, 0, -1], () => { k.plate(rect(.36, .33), .055, { b: .006 }); k.at(0, .05, 0, () => dtMount(k, { r: .125, bolts: 0, gun: .34 })) })
}

/** T-28E of 1940, the tank lost to Finland in 1941-42 that stands at Parola: three turrets, the longer L-10 gun in a cast housing with a hump, thick plain plates beside it, screens on hull and small turrets, twelve small wheels behind long skirts. No marks, as no photograph shows its Soviet ones. */
models['su-t-28e'] = { family: 'su-t-28', real: true, paint: GREEN, build(rig) {
  t28Gear(rig); rig.add('body', null, k => real(k, () => { hull(k); guards(k); skirts(k); screens(k); domes(k); deck(k); tail(k); boxes(k) }))
  for (const s of [1, -1]) rig.add('secondary', rig.node(null, [s * T28.small[0] * M, (T28.deck + .012) * M, T28.small[1] * M]), k => real(k, () => t28Small(k, { screen: true })))
  const tur = rig.node(null, [0, T28.roof * M, T28.ring * M]), g = rig.node(tur, [0, .408 * M, .8375 * M]); rig.main = { ...rig.add('main', g, k => real(k, () => l10(k))), mouth: [[0, -.095 * M, 1.2525 * M]] }; rig.tick.push(o => { g.rotation.x = -(o.lift ?? 0) })
  rig.add('turret', tur, k => real(k, () => turretE(k))); return { tur }
} }
