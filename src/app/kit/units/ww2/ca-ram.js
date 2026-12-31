// What Canada built on its Ram tank: the Kangaroo, from museum pieces and photographs of 1944. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the running gear, +X its left side.
// To be used again (Ram II with its turret, command tank): ramHull (the round one-piece casting; open: false closes the ring), ramSide (a place on its curved side), ramDeck (engine deck, boxes over the tracks, lamps, back), ramBowGun (the small machine gun housing), ramHatch (the hatch of the driver).
import { rect } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { boltedNose, census } from './us-sherman.js'
import { earlyGear } from './us-m7-priest.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Khaki green. trim is canvas and wood, panel darker canvas. */
const KHAKI = { main: '#5d6440', frame: '#434638', trim: '#9c8a5c', panel: '#4d5340', metal: '#8a8578', rubber: '#3a3937', glow: '#ffc54a', accent: '#f0eee0', ink: '#14140f', glass: '#b6d0d2' }

// ---------------------------------------------------------------- the hull
/** The casting in slices from back to front: [z, half width, its lower edge, height of the upright side, half width of the roof, height of the roof]. */
const S = [[-2.72, 1.08, 1.25, 1.35, .94, 1.42], [-2.67, 1.22, 1.21, 1.39, .97, 1.5], [-2.52, 1.3, 1.19, 1.42, .96, 1.585], [-2.14, 1.315, 1.18, 1.46, .93, 1.69], [-1.2, 1.315, 1.18, 1.49, .88, 1.86], [-.84, 1.315, 1.18, 1.5, .86, 1.88], [.4, 1.315, 1.18, 1.5, .84, 1.88], [.56, 1.24, 1.18, 1.5, .82, 1.88], [.8, 1.03, 1.18, 1.5, .78, 1.88], [1.08, .92, 1.15, 1.5, .73, 1.865], [1.22, .885, 1.14, 1.48, .71, 1.79], [1.45, .85, 1.12, 1.42, .7, 1.615], [1.75, .825, 1.1, 1.34, .7, 1.45], [2.02, .81, 1.08, 1.25, .7, 1.31], [2.14, .8, 1.08, 1.17, .72, 1.23]]
const at = z => { let i = 0; while (i < S.length - 2 && S[i + 1][0] < z) i++; const [a, b] = [S[i], S[i + 1]], t = (z - a[0]) / (b[0] - a[0]); return a.map((v, q) => lerp(v, b[q], t)) }
/** The round shoulder between the side and the roof: how far in, how far up. */
const BOW = [[0, 0], [.1, .34], [.3, .64], [.62, .89], [1, 1]]
const edge = z => { const [, w, , ys, wr, yr] = at(z); return BOW.map(([u, v]) => [lerp(w, wr, u), lerp(ys, yr, v)]) }
/** Height of the roof at z, in metres. */
export const ramRoof = z => at(z)[5]
/** The place on its left side at z that lies d metres (along the skin) above y = 1.2. */
const climb = (z, d) => { const w = at(z)[1], P = [[w, 1.2], ...edge(z)]; for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (d <= l || i + 2 === P.length) return [lerp(P[i][0], P[i + 1][0], d / l), lerp(P[i][1], P[i + 1][1], d / l)]; d -= l } }
/** Something painted that follows the curved side: s = 1 left, -1 right; z in metres, d above the lower edge along the skin, r in units. */
export const ramSide = (k, army, s, z, d, r) => A.wrapMark(k, army, r, (u, v) => { const p = z + s * -u / M, [x, y] = climb(p, d + v / M); return [s * x * M, y * M, p * M] })
/** The sharp lower edge of the casting, so that only its shoulders look round. */
const foot = ([, w, low]) => [[w - .03, low], [w, low + .02], [w, low + .05]]
const HOLE = [-.03, .74]
/** One casting with round shoulders and a round end, narrow in front between the boxes over the tracks; the three bolted parts of the nose. open: the hole of the turret ring with the room below. Returns the id of the casting, for figures on it. */
export function ramHull(k, { open = true, nose = boltedNose } = {}) {
  nose(k)
  const ring = r => { const L = [...foot(r), ...edge(r[0])]; return [...L, ...[...L].reverse().map(([x, y]) => [-x, y])].map(([x, y]) => m([x, y, r[0]])) }, [z0, z1] = [-.84, .8]
  k.one(() => {
    if (!open) return skin(k, S.map(ring), { soft: true })
    skin(k, S.filter(r => r[0] <= z0).map(ring), { soft: true }); skin(k, S.filter(r => r[0] >= z1).map(ring), { soft: true })
    // the two sides, and the roof between them with half of the hole cut out of each
    k.mirror(() => {
      skin(k, S.filter(r => r[0] >= z0 && r[0] <= z1).map(r => { const E = edge(r[0]), w = r[1], z = r[0] === z0 ? z0 - .012 : r[0] === z1 ? z1 + .012 : r[0]; return [...foot(r), ...E, [r[4] - .04, r[5] - .001], [r[4] - .04, r[5] - .05], [r[4] + .02, r[5] - .1], [w - .09, r[3]], [w - .09, r[2]]].map(([x, y]) => m([x, y, z])) }), { soft: true })
      const P = [[z0 - .012, 0], [z0 - .012, .862], [.4, .842], [.56, .822], [z1 + .012, .782], [z1 + .012, 0]]; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; P.push([HOLE[0] + Math.cos(a) * HOLE[1], Math.sin(a) * HOLE[1]]) }
      k.at(0, 1.88 * M - .03, 0, () => A.prism(k, P.map(([z, x]) => [z * M, x * M, .03]), { b: 0 }), [0, 0, -PI / 2], [-1, 1, 1])
    })
  })
  // the tub between the tracks
  const id = k.piece, w = 2.72
  A.prism(k, m([[2.1, 1.24], [2.2, .47], [open ? .78 : -1, .47], [open ? .78 : -1, 1.24]]), { w, b: 0 }); A.prism(k, m([[-.82, 1.24], [-.82, .47], [-2.2, .5], [-2.46, .8], [-2.46, 1.24]]), { w, b: 0 })
  if (open) { k.mirror(() => k.at(.79 * M, 0, 0, () => A.prism(k, m([[.8, 1.24], [.8, .47], [-.84, .47], [-.84, 1.24]]), { w: .02 * M, b: 0 }))); k.at(0, .52 * M, 0, () => A.brick(k, w - .02, .1, 1.7 * M, { m: 'frame' })) } else k.at(0, .85 * M, 0, () => k.box(w, .76 * M, 2.4 * M, { b: 0 }))
  return id
}
/** The room below the ring: benches along both sides, a rack with rifles, boxes; the ring itself with its bolts and a rail to hold on to. */
export function ramRoom(k) {
  k.at(0, 1.88 * M, HOLE[0] * M, () => { k.lathe(m([[.72, -.06], [.72, .015], [.745, .03], [.8, .03], [.815, .0]]).reverse(), { n: 32, hi: [1] }); k.one(() => { for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * PI * 2; k.at(Math.sin(a) * .772 * M, .03 * M, Math.cos(a) * .772 * M, () => k.lathe([[.035, 0], [0, .035]], { n: 4 })) } }) })
  k.mirror(s => {
    k.at(1.0 * M, 1.22 * M, 0, () => A.brick(k, .46 * M, .08, 1.62 * M, { m: 'frame', foot: true })); k.at(.6 * M, 1.02 * M, -.02 * M, () => { k.box(.36 * M, .1, 1.5 * M, { m: 'trim', b: .02 }); for (const z of [-.6, 0, .6]) k.at(0, -.35, z * M, () => A.brick(k, .3, .6, .1, { m: 'frame' })) })
    for (const [z, h, q] of s > 0 ? [[.42, .3, 'main'], [-.5, .36, 'panel']] : [[.3, .36, 'panel'], [-.4, .3, 'main']]) k.at(.98 * M, 1.26 * M, z * M, () => k.box(.5, h * M, .6, { foot: true, m: q, b: .03 }))
  })
}
/** The hatch of the driver at the right: a frame in the slope with thick glass, its lid folded up. */
export function ramHatch(k) {
  k.at(-.42 * M, 1.6 * M, 1.3 * M, () => { A.prism(k, m([[-.22, .28], [.06, .255], [.17, -.03], [.2, -.12], [-.1, -.14]]), { w: .46 * M, b: .05 }); A.on(k, m([0, .11, .118]), [0, .4, .92], () => { k.plate(A.oblong(.68, .4, .07), .03, { b: .01 }); k.at(0, .03, 0, () => k.plate(rect(.54, .28), .012, { m: 'glass', b: 0 })) }) })
  k.at(-.42 * M, 1.875 * M, 1.43 * M, () => { k.plate(A.oblong(.8, .56, .07), .09, { b: .03 }); k.at(0, .09, -.02, () => A.brick(k, .44, .05, .26)); for (const x of [-.32, .32]) k.tube([[x, 0, .22], [x * .9, -.46, .16]], .03, { n: 5, m: 'metal' }); k.at(0, 0, -.28, () => k.lathe([[.06, -.38], [.06, .38]], { axis: 'x', n: 7 })) }, [-.12, 0, 0])
}
/** The housing of the machine gun at the left: a long low casting with round ends, two slits to look through and a flat lid. */
export function ramBowHouse(k) {
  k.at(.38 * M, 1.62 * M, 1.12 * M, () => {
    const o = (w, l, y, r = .16) => A.oblong(w * M, l * M, r * M, 3).map(([x, z]) => [x, y * M, z]); k.one(() => skin(k, [o(.76, .56, -.12, .2), o(.75, .55, .1, .2), o(.72, .5, .15, .18), o(.7, .48, .28, .17), o(.66, .44, .31, .15), o(.5, .3, .32, .1)], { soft: true }))
    k.at(-.02 * M, .315 * M, -.02 * M, () => { k.plate(A.oblong(.5 * M, .3 * M, .1), .05, { b: .02 }); for (const x of [-.26, .26]) k.at(x, .06, -.24, () => A.brick(k, .16, .08, .12)) })
    for (const x of [.1, .26]) k.at(x * M, .22 * M, .238 * M, () => { k.box(.13 * M, .1 * M, .04, { b: .015 }); k.at(0, 0, .02, () => A.brick(k, .15, .05, .03, { m: 'ink' })) }); k.at(-.18 * M, .2 * M, .2 * M, () => k.lathe([[.21, 0], [.2, .06], [.15, .09], [.12, .06]], { axis: 'z', n: 14, hi: [1] }))
  })
}
/** The .30 machine gun in its ball: z = 0 is the ball. */
export function ramBowGun(k) { k.lathe([[.0, -.05], [.12, -.04], [.135, .05], [.1, .12], [.06, .14]], { axis: 'z', n: 12, m: 'frame', soft: true }); k.lathe([[.055, .1], [.055, .66], [.035, .69], [.035, .84], [0, .84]], { axis: 'z', n: 8, m: 'frame', hi: [1] }); k.one(() => { for (let i = 0; i < 4; i++) k.at(0, .045, .22 + i * .11, () => A.brick(k, .035, .03, .06, { m: 'ink' })) }); return { mouth: [[0, 0, .86]] } }
/** Boxes and mudguards over the tracks, lamps, the engine deck, the back. army and star: the signs; number: figures on the back, on: the id of the casting below them. */
export function ramDeck(k, { army, star = .4, number = 'T160141', on } = {}) {
  const F = Math.atan(.18), roof = (x, z, fn, r = [0, 0, 0]) => k.at(x * M, ramRoof(z) * M + .005, z * M, fn, [z < -1.15 ? -F + r[0] : r[0], r[1], r[2]])
  k.at(0, 1.235 * M, 2.16 * M, () => { k.box(2.7, .1, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .18, .05, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.55, 0, 0])
  k.mirror(s => {
    // a long box over the track that ends in a sloping mudguard, a taller bin at its back end
    k.at(1.115 * M, 0, 0, () => { A.prism(k, m([[.44, 1.15], [.44, 1.46], [2.16, 1.46], [3.04, 1.09], [3.03, 1.055], [2.5, 1.2], [2.2, 1.21]]), { w: .6 * M, b: .03 }) }); k.at(1.12 * M, 1.47 * M, .73 * M, () => { k.box(.54 * M, .26 * M, .56 * M, { foot: true, b: .03 }); k.at(0, .26 * M, 0, () => k.box(.57 * M, .07, .59 * M, { foot: true, b: .025 })); k.at(.275 * M, .24 * M, 0, () => A.brick(k, .05, .2, .12, { m: 'metal' })) })
    k.at(1.415 * M, 1.37 * M, 1.7 * M, () => A.brick(k, .04, .18, .12, { m: 'metal' })); k.at(1.2 * M, 1.42 * M, 2.28 * M, () => A.handle(k, .4, .2))
    // the lamp in its cage beside the nose, the lugs with shackles
    k.at(.66 * M, 1.2 * M, 2.4 * M, () => { A.brick(k, .4, .1, .5); A.lampGuard(k, .44, .5, .5); k.at(0, .02, .02, () => A.lamp(k, .15, { foot: .08, cover: s > 0 })) }); k.at(.46 * M, .74 * M, 4.9, () => { A.prism(k, [[-.14, .2], [.2, .1], [.26, -.04], [.14, -.12], [-.14, -.14]], { w: .1, b: 0 }); k.at(0, -.02, .16, () => A.shackle(k, { w: .22, l: .36, r: .05 }), [-1.35, 0, 0]) })
    // the deck: two doors over the engine, caps, the angle irons that hold the load, the lugs at the back corners
    roof(.36, -1.84, () => { k.plate(rect(.68 * M, .84 * M, .06), .05, { b: .02 }); k.at(-.34, .05, 0, () => A.handle(k, .3), [0, PI / 2, 0]); k.one(() => { for (const z of [-.44, .44]) k.at(.56, .06, z, () => A.brick(k, .22, .08, .15)) }) }); roof(.8, -1.16, () => k.lathe([[.22, 0], [.21, .06], [.13, .1], [0, .11]], { n: 13, hi: [0] }))
    roof(.86, -1.8, () => A.prism(k, [[-.9, -.12], [.9, -.12], [.9, .12], [-.9, .12]], { w: .05, b: 0 })); roof(.78, -2.5, () => k.at(0, .1, 0, () => { A.prism(k, [[-.12, -.2], [.12, -.2], [.08, .14], [-.08, .14]], { w: .1, b: .01 }) }))
    // the back below the casting: a flat plate at each side, the air cleaner behind it, the lug
    k.at(.72 * M, 1.1 * M, -2.665 * M, () => { k.box(.36 * M, .32 * M, .05, { b: .02 }); if (s < 0) k.at(0, 0, -.04, () => A.on(k, [0, 0, 0], [0, 0, -1], () => k.plate(rect(.3, .3), .012, { m: 'accent', b: 0 }))) }); k.at(.62 * M, 1.06 * M, -2.5 * M, () => k.lathe([[.2, -.3], [.2, .24]], { n: 12, m: 'frame' })); A.on(k, m([.58, .66, -2.36]), [0, -.4, -1], () => { A.brick(k, .26, .2, .22, { foot: true }); k.at(0, .15, 0, () => A.shackle(k, { w: .22, l: .32 })) })
    k.at(.2 * M, .92 * M, -2.47 * M, () => { k.box(.385 * M, .56 * M, .07, { b: .02 }); for (const y of [-.28, .28]) k.at(.3, y, -.05, () => A.brick(k, .24, .08, .05)) }); k.at(.12 * M, 1.2 * M, -2.58 * M, () => A.brick(k, .3, .1, .5, { m: 'frame' })); k.at(1.02 * M, 1.28 * M, -2.7 * M, () => k.lathe([[0, -.06], [.07, -.06], [.07, .06]], { axis: 'z', n: 8, m: 'ink' }))
    for (const z of [.9, -2.3]) k.at(edge(z)[4][0] * M, ramRoof(z) * M - .03, z * M, () => A.liftEye(k, .13), [0, PI / 2, 0])
  })
  if (star) for (const s of [1, -1]) ramSide(k, army, s, -.42, .27, star)
  // the armoured mouth for the air behind the ring, with its grille on top
  roof(0, -1.08, () => { A.prism(k, [[-.42, -.04], [.3, -.02], [.24, .14], [-.38, .3]], { w: 1.04 * M, b: .03 }); k.at(0, .235, -.08, () => A.louvre(k, .92 * M, .3 * M, { kind: 'mesh', n: 3, cross: 9, rim: .05 }), [.25, 0, 0]) })
  if (number) k.at(0, 1.345 * M, -2.723 * M, () => A.on(k, [0, 0, 0], [0, 0, -1], () => census(k, number, .2, { on })))
}
/** What the infantry left on the back: a great roll of canvas, a chest, packs, helmets, a can. */
export function ramLoad(k) {
  k.at(.1 * M, 1.76 * M, -1.62 * M, () => { k.at(0, .02, 0, () => A.bedroll(k, 1.6 * M, .27, 'trim'), [0, .04, 0]) }); k.at(-.2 * M, 1.705 * M, -2.12 * M, () => { k.box(.78 * M, .24 * M, .32 * M, { foot: true, b: .03 }); k.at(0, .24 * M, 0, () => k.box(.8 * M, .06, .34 * M, { foot: true, b: .02 })); for (const x of [-.4, .4]) k.at(x, .2 * M, -.17 * M, () => A.brick(k, .08, .14, .05, { m: 'metal' })) }, [-.16, 0, 0])
  const pack = (x, y, z, r) => k.at(x * M, y * M, z * M, () => { k.box(.46, .4, .3, { m: 'trim', foot: true, b: .06 }); k.at(0, .32, .02, () => k.box(.5, .12, .34, { m: 'trim', b: .04 })); k.at(0, .16, .17, () => A.brick(k, .26, .2, .06, { m: 'trim' })) }, r), tin = (x, y, z, r = [0, 0, 0]) => k.at(x * M, y * M, z * M, () => { k.lathe([[.3, 0], [.3, .02], [.19, .05], [.17, .13], [.1, .19], [0, .2]], { n: 14, soft: true }) }, r)
  pack(.93, 1.825, -.62, [0, 1.3, -.2]); pack(-.93, 1.825, .02, [0, -1.5, .2]); k.at(.58 * M, 1.72 * M, -2.1 * M, () => A.jerrycan(k), [-.16, .1, 0]); tin(-.62, 1.83, -1.36, [-.1, 0, .08]); tin(.8, 1.66, -2.24, [-.3, 0, -.2])
  A.cable(k, m([[-1.02, 1.74, -2.2], [-1.03, 1.8, -1.7], [-1.0, 1.84, -1.2], [-1.02, 1.835, -.6], [-1.01, 1.83, -.1]]), { r: .045, step: 2 })
}
// Ram Kangaroo, 1944: a tank without a turret. One round low casting with a wide open ring on its roof, benches below it, a small machine gun housing at the left of the front and the lid of the driver at the right, the bolted nose, long boxes with sloping mudguards over the tracks.
models['ca-ram-kangaroo'] = { family: 'ca-ram', real: true, paint: KHAKI, paints: { uk: { main: '#565c3c', frame: '#3f4234' } }, build(rig, u) {
  earlyGear(rig, { link: A.blockLink({ face: 'steel' }), wheels: 'solid' })
  rig.add('body', null, k => { const on = ramHull(k); ramRoom(k); ramHatch(k); ramBowHouse(k); ramDeck(k, { army: u.army, on }); ramLoad(k); k.at(.72 * M, 1.85 * M, .84 * M, () => A.aerial(k, 2.4)) })
  // the gun in the bow is all it has: it turns in its ball, not the vehicle's roof
  const g = rig.node(null, m([.2, 1.82, 1.375])); rig.main = rig.add('main', g, k => ramBowGun(k)); rig.tick.push(q => { g.rotation.y = Math.max(-.5, Math.min(.5, q.aim ?? 0)) })
  return { tur: g }
} }
