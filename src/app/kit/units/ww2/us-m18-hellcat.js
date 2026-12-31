// The M18 Hellcat, from its manual and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the hull, +X its left side.
// To be used again: hellcatGear (wheels and tracks), hellcatHull and hellcatDeck (the low hull and what lies on it; the M39 carrier has the same), hellcatTurret, hellcatInside, hellcatShield.
import { oval, rect } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { stencil } from './rolling.js'
import { dualWheel, smallRoller } from './us-pershing.js'
import { rounds, tub } from './us-m10.js'
import { mastBase, siren } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Olive drab. trim is canvas and wood, panel the black patches of 1944. */
const OLIVE = { main: '#65653d', frame: '#4b4a3c', trim: '#9a8a5e', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }
const X = (k, p, o) => k.lathe(p, { axis: 'x', n: 16, ...o })

// ---------------------------------------------------------------- the running gear
const link = A.castLink({ guides: 1, pockets: 2, high: .09, thick: .05 })
/** Five large double wheels at even steps on torsion bars, the finely toothed wheel in front, four rollers, a narrow steel track. */
export const hellcatGear = rig => {
  const at = [1.62, .872, .124, -.624, -1.372].map(z => z * M), r = .33 * M, y = r + .155
  return A.gear(rig, {
    half: 1.2 * M, w: .34 * M, pitch: .255, in: .055, link, sag: .016,
    road: [{ at, y, r, look: k => dualWheel(k, r, { w: .62, gap: .16, tyre: .085, deep: .11, bolts: 10, cap: .1, hub: .26 }) }],
    sprocket: { at: [2.25 * M, .7 * M], r: .325 * M, look: k => {
      const R = .315 * M; for (const x of [.24, -.24]) { X(k, [[R * .66, x - .035], [R, x - .035], [R, x + .035], [R * .66, x + .035]], { n: 22, hi: [1] }); if (x > 0) k.one(() => { for (let i = 0; i < 24; i++) { const t = i / 24 * PI * 2; k.at(x, Math.cos(t) * R, Math.sin(t) * R, () => k.loft([{ y: -.03, p: rect(.07, .11) }, { y: .08, p: rect(.06, .04) }], { low: false }), [t, 0, 0]) } }) }
      X(k, [[R * .7, -.24], [R * .7, .18], [R * .62, .24], [R * .56, .12], [R * .3, .1], [R * .24, .26], [0, .28]], { n: 14, hi: [1, 4] }); A.studs(k, 9, R * .44, .11, .034)
    } },
    idler: { at: [-2.05 * M, .64 * M], r: .305 * M, look: k => dualWheel(k, .305 * M, { w: .62, gap: .16, tyre: .05, deep: .11, bolts: 10, cap: .06, hub: .26 }) },
    rollers: { at: [1.24, .5, -.24, -.98].map(z => [z * M, .83 * M]), r: .125 * M, look: k => smallRoller(k, .125 * M, { w: .44 }) },
    still: k => { for (const [i, z] of at.entries()) { const d = i < 3 ? 1 : -1; k.at(-.38, 0, 0, () => A.prism(k, [[z - .14, y - .1], [z + .14, y - .1], [z - d * .62 + .14, y + .2], [z - d * .62 - .14, y + .3], [z - .12, y + .12]], { m: 'frame', w: .14, b: 0 })) } for (const i of [0, 1, 3, 4]) k.tube([[-.42, y + .1, at[i]], [-.42, 1.0 * M, at[i] + (i < 2 ? .4 : -.4)]], .085, { n: 6, m: 'frame' }) },
  })
}

// ---------------------------------------------------------------- the hull
const ROOF = 1.49 * M, NF = [0, .904, .428], NS = [.905, .426, 0]
/** On the long front plate: x in metres, t from its upper (0) to its lower edge (1). */
const front = (k, x, t, fn, up) => A.on(k, [x * M, lerp(1.49, 1.14, t) * M, lerp(1.8, 2.54, t) * M], NF, fn, up)
/** On a side plate: s = 1 left, -1 right; z in metres, t from its upper to its lower edge. */
const side = (k, s, z, t, fn, up) => A.on(k, [s * lerp(1.21, 1.435, t) * M, lerp(1.47, 1.0, t) * M, z * M], [s * NS[0], NS[1], 0], fn, up)
/** A low hull of thin plates: long flat front that narrows to a blunt nose, sides that lean in, a raised deck over the engine. Returns the id of its plates, for signs on them. */
export function hellcatHull(k) {
  A.shell(k, [[1.0, [[0, 2.62], [.68, 2.62], [1.0, 2.49], [1.4, 2.12], [1.435, 2.06], [1.435, -2.56], [0, -2.56]]], [1.14, [[0, 2.54], [.7, 2.54], [1.0, 2.42], [1.33, 2.02], [1.368, 1.97], [1.368, -2.64], [0, -2.64]]], [1.48, [[0, 1.82], [.98, 1.82], [1.16, 1.815], [1.18, 1.8], [1.205, 1.77], [1.205, -2.58], [0, -2.58]]]].map(([y, h]) => A.slice(m(h), y * M)), { b: .04 }); const id = k.piece
  // the nose: the bolted cover of the gears in the middle, its sides folded back; the belly between the tracks, the lower back that slopes in
  A.shell(k, [[.4, .52, 2.17], [.72, .6, 2.57], [.98, .68, 2.645], [1.06, .69, 2.59]].map(([y, w, f]) => A.slice(m([[0, f], [w, f], [1.0, f - .13], [1.0, 1.5], [0, 1.5]]), y * M)), { b: 0 })
  A.prism(k, [[2.4, .99, .655], [2.655, .97, .655], [2.585, .72, .585], [2.186, .404, .505], [2.1, .5, .5]].map(m), { b: 0 })
  A.prism(k, m([[1.9, 1.1], [1.9, .4], [-1.98, .4], [-2.6, 1.13], [-2.4, 1.2]]), { w: 2.0 * M, b: .03 })
  k.one(() => { for (const s of [1, -1]) for (const [x, y, z, n] of [[.605, .91, 2.64, [0, -.28, 1]], [.57, .79, 2.606, [0, -.28, 1]], [.53, .63, 2.472, [0, -.78, 1]], [.49, .5, 2.307, [0, -.78, 1]]]) A.on(k, [s * x * M, y * M, z * M], n, () => k.lathe([[.05, 0], [0, .05]], { n: 5 })); for (const x of [-.4, -.13, .13, .4]) A.on(k, [x * M, .46 * M, 2.256 * M], [0, -.78, 1], () => k.lathe([[.05, 0], [0, .05]], { n: 5 })) })
  // the deck over the engine
  A.shell(k, [[1.47, [[0, -1.0], [1.14, -1.0], [1.14, -2.575], [0, -2.575]]], [1.62, [[0, -1.48], [.74, -1.48], [.74, -2.56], [0, -2.56]]]].map(([y, h]) => A.slice(m(h), y * M)), { b: .03 })
  // short mudguards: over the front wheels, and flaps behind
  k.mirror(() => {
    const a = .99 * M, b = 1.43 * M, plate = P => k.one(() => skin(k, P.map(([z, y]) => [[a, y * M, z * M], [b, y * M, z * M], [b, y * M - .045, z * M - .02], [a, y * M - .045, z * M - .02]]), {}))
    plate([[2.0, 1.12], [2.3, 1.12], [2.56, 1.02], [2.66, .9]]); k.at(b - .02, 0, 0, () => A.prism(k, m([[2.0, 1.12], [2.3, 1.12], [2.56, 1.02], [2.66, .9], [2.6, .87], [2.45, .98], [2.25, 1.03], [2.0, 1.0]]), { w: .05, b: 0 })); plate([[-2.4, 1.03], [-2.58, .97], [-2.68, .84]])
  })
  return id
}
/** Lamps, hatches, tools, grilles and the back. on: the id of the plates. */
export function hellcatDeck(k, { army, star = .5, number = 'USA 40145387', on } = {}) {
  if (star) front(k, 0, .62, () => k.at(0, .005, 0, () => mark(k, army, star)))
  for (const s of [1, -1]) side(k, s, -2.02, .5, () => k.at(0, .01, 0, () => stencil(k, number, .16, { on })))
  // bolts of the front plate; the siren in its guard at the upper edge
  k.one(() => { for (const [x, t] of [[-.62, .1], [-.31, .1], [.31, .1], [.62, .1], [-.88, .3], [.88, .3], [-.62, .9], [.62, .9], [-.62, .6], [.62, .6]]) front(k, x, t, () => k.lathe([[.05, 0], [0, .05]], { n: 5 })) })
  k.at(0, 1.385 * M, 2.03 * M, () => siren(k)); front(k, 0, .22, () => A.lampGuard(k, .4, .4, .4))
  k.mirror(s => {
    front(k, .8, .82, () => { A.lampGuard(k, .46, .46, .44) }); k.at(.8 * M, 1.22 * M, 2.42 * M, () => A.lamp(k, .14, { foot: .1, cover: s < 0 }))
    // the plates with bolts beside the front plate
    A.on(k, [1.185 * M, 1.245 * M, 2.105 * M], [.68, .593, .43], () => { k.plate(A.oblong(.5, .3, .1), .04, { b: .015 }); k.one(() => { for (const [x, z] of [[-.19, -.09], [.19, -.09], [-.19, .09], [.19, .09], [0, .11], [0, -.11]]) k.at(x, .04, z, () => k.lathe([[.03, 0], [0, .03]], { n: 4 })) }) })
    // the hatches of the two men in front: two leaves each, with a periscope that turns
    k.at(.66 * M, ROOF, 1.5 * M, () => { k.at(-.27, 0, 0, () => k.plate(rect(.5, .98, .05), .07, { b: .025 })); k.at(.27, 0, 0, () => k.plate(rect(.5, .98, .05), .07, { b: .025 })); k.at(0, .06, .12, () => A.periscope(k, { s: 1.0 })); k.one(() => { for (const x of [-.45, .45]) for (const z of [-.32, .32]) k.at(x, .08, z, () => A.brick(k, .2, .06, .1)) }) })
    // rings to lift it by, caps of the tanks
    k.at(1.04 * M, 1.51 * M, -1.98 * M, () => A.liftEye(k, .15), [0, .5, 0]); side(k, 1, 1.55, .12, () => A.liftEye(k, .12), [0, 0, 1])
    k.at(.86 * M, 1.585 * M, -1.62 * M, () => k.lathe([[.2, 0], [.19, .05], [.12, .09], [0, .1]], { n: 12, hi: [0] }), [0, 0, -.35]); k.at(.6 * M, 1.62 * M, -1.62 * M, () => k.lathe([[.17, 0], [.16, .05], [0, .07]], { n: 12 }))
    // tools: an axe and a hammer on each side
    side(k, 1, .92, .36, () => A.tool(k, 'axe', .95), [0, 0, 1]); side(k, 1, -.34, .36, () => A.tool(k, 'sledge', .95), [0, 0, 1])
    // the round tail lamps, the towing hooks
    A.on(k, [1.16 * M, 1.26 * M, -2.61 * M], [0, .2, -1], () => { k.lathe([[.2, -.05], [.2, .16], [.16, .18]], { n: 14, hi: [1] }); k.lathe([[.16, .15], [0, .16]], { n: 12, m: 'frame' }); k.at(0, .16, .02, () => A.brick(k, .2, .02, .05, { m: 'glass' })) })
    A.on(k, [.78 * M, .8 * M, -2.32 * M], [0, -.57, -.82], () => { A.brick(k, .26, .2, .22, { foot: true }); k.at(0, .16, 0, () => A.shackle(k, { w: .22, l: .3 })) })
  })
  // the engine: a large lid, the grille for the air behind the turret, the grating from side to side at the back
  k.at(0, 1.62 * M, -1.88 * M, () => { k.plate([[-.62, .38], [.62, .38], [.86, .1], [.86, -.42], [-.86, -.42], [-.86, .1]], .05, { b: .02 }); k.mirror(() => k.at(.3, .05, -.1, () => A.handle(k, .26))) })
  k.at(0, 1.62 * M, -2.33 * M, () => A.louvre(k, 1.46 * M, .44 * M, { kind: 'mesh', n: 5, cross: 15, rim: .06, h: .06 })); k.mirror(() => A.on(k, [.945 * M, 1.545 * M, -2.33 * M], [.35, .94, 0], () => A.louvre(k, .38 * M, .44 * M, { kind: 'mesh', n: 5, cross: 4, rim: .06, h: .06 })))
  k.at(0, 1.535 * M, -1.2 * M, () => A.louvre(k, 1.2 * M, .3 * M, { kind: 'mesh', n: 3, cross: 9, rim: .06, h: .06 }), [-.27, 0, 0])
  // the clamp for the barrel, folded down on the right of the deck; a rolled sheet on the left
  k.at(-1.0 * M, 1.53 * M, -1.55 * M, () => { k.tube([[-.1, .06, .5], [0, .1, -.5]], .05, { n: 6 }); k.tube([[.12, .06, .5], [0, .1, -.5]], .05, { n: 6 }); k.at(0, .12, -.6, () => k.lathe([[.13, -.05], [.2, -.05], [.2, .05], [.13, .05], [.13, -.05]], { n: 12, hi: [2] })) }, [0, 0, .3])
  k.at(1.02 * M, 1.5 * M, -1.36 * M, () => A.bedroll(k, 1.5, .17), [0, PI / 2, 0])
  // the back: a door with its crank, the beam with the pintle
  A.on(k, [0, 1.3 * M, -2.61 * M], [0, .2, -1], () => { k.plate(A.oblong(2.3, .74, .06), .05, { b: .02 }); k.at(-.62, .05, .1, () => k.at(0, .1, 0, () => k.plate(A.oblong(.16, .5, .06), .05))); k.at(.25, .05, -.24, () => A.tool(k, 'crank', .7), [0, PI / 2, 0]); k.at(-.95, .06, -.05, () => A.handle(k, .22)); k.at(.95, .06, -.05, () => A.handle(k, .22)) })
  A.on(k, [0, .86 * M, -2.37 * M], [0, -.57, -.82], () => { k.at(0, .05, .12, () => A.brick(k, 1.9 * M, .14, .1)); k.at(0, .05, -.14, () => A.brick(k, 1.9 * M, .14, .1)); k.box(.52, .3, .5, { b: .04 }); k.at(0, .2, 0, () => k.lathe([[.14, 0], [.13, .08], [.07, .12], [.07, .24], [0, .25]], { n: 10, m: 'metal' })) })
  // the cable: along the upper edge of the front plate and the left edge of the roof
  A.cable(k, [[-.98 * M, 1.4 * M, 2.05 * M], [-.72 * M, 1.5 * M, 1.87 * M], [-.3 * M, 1.525 * M, 1.8 * M], [.4 * M, 1.525 * M, 1.8 * M], [.95 * M, 1.53 * M, 1.74 * M], [1.12 * M, 1.53 * M, 1.4 * M], [1.13 * M, 1.53 * M, .4 * M], [1.13 * M, 1.53 * M, -.5 * M]], { r: .045, step: 3 })
}

// ---------------------------------------------------------------- the turret. y = 0 is the roof of the hull, z = 0 the middle of its ring.
/** Its outline, one side from front to back, in metres: at the foot, below the bustle, at the bottom of the bustle, at the rim. */
const T = [
  [.0, [[0, 1.0], [.62, .98], [.9, .66], [1.04, .2], [1.03, -.3], [.8, -.76], [.42, -1.0], [0, -1.03]]],
  [.27, [[0, .95], [.6, .93], [.83, .62], [.95, .16], [.94, -.34], [.74, -.76], [.4, -.97], [0, -1.0]]],
  [.275, [[0, .95], [.6, .93], [.83, .62], [.95, .16], [.94, -.34], [.76, -.92], [.53, -1.83], [0, -1.85]]],
  [.7, [[0, .85], [.55, .84], [.74, .56], [.83, .14], [.82, -.34], [.64, -.92], [.43, -1.76], [0, -1.78]]],
]
const TOP = .7 * M
/** On its left (s = 1) or right (-1) wall: z in metres, h in metres. */
export const hellcatWall = (k, s, z, h, fn, up) => {
  const at = q => { for (let i = 0; i + 1 < q.length; i++) if (z <= q[i][1] && z >= q[i + 1][1]) { const t = (q[i][1] - z) / (q[i][1] - q[i + 1][1]); return [lerp(q[i][0], q[i + 1][0], t), (q[i][0] - q[i + 1][0]) / (q[i][1] - q[i + 1][1])] } return [.5, 0] }
  const [a, da] = at(T[2][1]), [b, db] = at(T[3][1]), t = (h - .275) / .425; A.on(k, [s * lerp(a, b, t) * M, h * M, z * M], [s, .28, -(da + db) / 2], fn, up)
}
/** The open turret: a rounded front that leans in, straight walls that narrow to a hanging box at the back, covered only over the gun and over that box. */
export function hellcatTurret(k) {
  k.lathe([[1.07 * M, -.02], [1.07 * M, .05], [1.03 * M, .08]], { n: 28, hi: [1] })
  tub(k, T.map(([y, h]) => A.slice(m(h), y * M)), .07)
  // roof plates: a narrow one over the gun, the lid of the box behind
  k.at(0, TOP - .04, 0, () => { A.shell(k, [0, .06].map(y => A.slice(m([[0, .84], [.54, .83], [.72, .56], [.72, .5], [0, .5]]), y)), { b: .02 }); A.shell(k, [0, .06].map(y => A.slice(m([[0, -.96], [.6, -.96], [.42, -1.75], [0, -1.75]]), y)), { b: .02 }); k.at(0, .07, -1.3 * M, () => A.handle(k, .3)) })
  k.mirror(() => {
    // the box for kit on each shoulder, slots along the rim, a grab rail on top
    hellcatWall(k, 1, .2, .34, () => { k.at(0, .16, 0, () => { k.box(.92, .34, .54, { b: .035 }); k.at(0, .18, .17, () => A.brick(k, .94, .03, .05, { m: 'frame' })) }) })
    k.one(() => { for (const z of [-.12, -.36, -.6]) hellcatWall(k, 1, z, .62, () => { k.at(0, .03, 0, () => A.brick(k, .13, .06, .2)); k.at(0, .05, 0, () => A.brick(k, .05, .04, .13, { m: 'ink' })) }) })
    hellcatWall(k, 1, .72, .52, () => A.liftEye(k, .11), [0, 0, 1])
    // the rack along the bustle with a rolled sheet in it
    hellcatWall(k, 1, -1.16, .42, () => { k.at(0, .0, -.06, () => A.bedroll(k, 1.78, .19)); k.at(0, .1, -.27, () => A.brick(k, 1.9, .06, .3)); k.at(0, .32, -.02, () => A.brick(k, 1.9, .045, .045)); k.one(() => { for (const x of [-.9, -.3, .3, .9]) { k.at(x, .3, -.14, () => A.brick(k, .045, .045, .26)); k.at(x, .2, .16, () => A.brick(k, .045, .3, .045), [-.3, 0, 0]) } }) })
  })
  k.at(-.3 * M, TOP + .02, .1 * M, () => k.tube([[0, 0, .75], [0, .16, .7], [0, .16, -.55], [0, 0, -.6]], .032, { n: 5, step: 2 }), [0, .12, 0])
  k.at(-.34 * M, TOP + .01, .66 * M, () => k.tube([[-.42, 0, 0], [-.38, .16, 0], [.38, .16, 0], [.42, 0, 0]], .032, { n: 5, step: 2 }), [0, .1, 0]); k.at(-.36 * M, TOP + .02, -1.6 * M, () => mastBase(k))
  // spare links across the back
  A.on(k, [0, .49 * M, -1.815 * M], [0, .17, -1], () => { k.at(0, .03, 0, () => A.brick(k, 1.62, .06, .1)); for (let i = 0; i < 6; i++) k.at((i - 2.5) * .262, .09, 0, () => { A.brick(k, .235, .09, .58, { m: 'metal' }); k.at(0, .08, 0, () => A.brick(k, .1, .08, .5, { m: 'metal' })); k.at(0, .1, 0, () => k.lathe([[.06, 0], [.05, .05], [0, .06]], { n: 6, m: 'frame' })) }) })
}
/** Seen from above: floor, rounds on the right, seats, the case of the radio. */
export function hellcatInside(k) {
  k.at(0, .03, 0, () => k.plate(oval(.95 * M, .95 * M, 22), .03, { m: 'frame', b: 0 }))
  k.at(-.6 * M, .24, -.1 * M, () => rounds(k, 3, { l: 1.3, gap: .26 }), [0, PI / 2 - .1, -.1]); k.at(.4 * M, .06, -.2 * M, () => { k.rod(.05, .42, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .42, 0, () => k.lathe([[.2, 0], [.24, .03], [.2, .1], [0, .11]], { n: 12, m: 'trim' })) })
  k.at(0, .52, -.92 * M, () => { k.box(1.5, .56, .5, { b: .03 }); k.at(-.3, 0, .26, () => A.brick(k, .5, .36, .03, { m: 'ink' })); k.at(.4, 0, .26, () => A.brick(k, .4, .36, .03, { m: 'frame' })) })
  k.at(.62 * M, .6, .34 * M, () => { k.lathe([[.15, -.03], [.2, -.03], [.2, .03], [.15, .03], [.15, -.03]], { axis: 'x', n: 12, m: 'metal' }); k.rod(.04, .3, { axis: 'x', m: 'metal', n: 6 }) })
}
/** The ring at the left rear that carries the heavy machine gun. */
export function hellcatRing(k, { r = .44 * M } = {}) {
  k.lathe([[r - .09, 0], [r, 0], [r, .1], [r - .09, .1], [r - .09, 0]], { n: 24, hi: [2] }); k.at(0, .06, r - .05, () => { A.brick(k, .3, .2, .26); A.browning(k, { h: .3 }) })
}
/** The cast gun shield: as wide as the turret's front, a rounded lobe at each end (the left one with the mouth of the sight, a lifting ring on both), a block in the middle and on it the six-cornered collar of the gun with its bolts. Its frame: the pivot. */
export function hellcatShield(k) {
  const P = [[-.12, -.27], [.08, -.27], [.17, -.19], [.2, -.05], [.2, .1], [.15, .21], [.05, .27], [-.12, .28]], hex = q => [[-1, 0], [-.52, .8], [.52, .8], [1, 0], [.52, -.8], [-.52, -.8]].map(([x, z]) => [x * q, z * q])
  skin(k, [[.6, .56], [.58, .74], [.53, .88], [.44, .95], [.3, 1], [-.3, 1], [-.44, .95], [-.53, .88], [-.58, .74], [-.6, .56]].map(([x, q]) => P.map(([z, y]) => [x * M, y * q * M, (z > 0 ? z * (q * .7 + .3) : z) * M])), { soft: true })
  A.prism(k, [[.02, .29, .27], [.12, .27, .27], [.27, .17, .24], [.29, -.13, .24], [.2, -.29, .25], [.02, -.3, .27]].map(m), { b: .06 })
  k.at(0, 0, .28 * M, () => A.on(k, [0, .01, 0], [0, 0, 1], () => { k.loft([{ y: -.06, p: hex(.44) }, { y: .06, p: hex(.44) }, { y: .11, p: hex(.4), hi: true }], {}); k.one(() => { for (const [x, z] of hex(.34)) k.at(x, .1, z, () => k.lathe([[.05, 0], [.045, .035], [0, .04]], { n: 8 })) }) }))
  k.lathe([[.24, .56], [.24, .66], [.2, .7]], { axis: 'z', n: 16, hi: [1] })
  k.at(.43 * M, .02, 0, () => { k.lathe([[.27, .1], [.26, .32], [.22, .42], [.13, .44], [.12, .5], [.085, .51]], { axis: 'z', n: 18, soft: false, hi: [3] }); k.lathe([[.085, .5], [0, .47]], { axis: 'z', n: 10, m: 'ink' }) })
  k.at(-.43 * M, 0, 0, () => k.lathe([[.27, .1], [.26, .28], [.2, .39], [0, .43]], { axis: 'z', n: 18, soft: true })); A.on(k, [-.43 * M, .06, .4], [0, .15, 1], () => A.liftEye(k, .11), [1, .3, 0]); k.at(.44 * M, .25 * M, .02 * M, () => A.liftEye(k, .11)); k.at(.12 * M, .29 * M, .06 * M, () => A.brick(k, .26, .1, .2))
}
/** The 76 mm gun with its brake of two chambers. tip: where it ends before the pivot. */
export function gun76(k, { tip } = {}) {
  hellcatShield(k); let end = tip
  k.moving('recoil', [0, 0, .8], () => {
    k.at(0, 0, -.78 * M, () => { k.box(.44, .46, .6, { b: .05 }); k.at(0, 0, -.31, () => k.lathe([[0, -.01], [.12, -.01], [.12, .05]], { axis: 'z', n: 10, m: 'ink' })) }); k.lathe([[.17, -.7 * M], [.17, 0]], { axis: 'z', n: 9 }); k.mirror(() => k.at(.36, -.02, -.95 * M, () => A.brick(k, .05, .34, 1.0)))
    const l = .7, z = tip - l; A.barrel(k, [[.7, .178], [2.1, .17], [2.16, .155], [z - .3, .118], [z - .28, .15], [z - .1, .15], [z - .08, .115], [z, .115]], { open: false, n: 13 }); end = A.brake(k, z, .115, { R: .215, l })
  })
  return { mouth: [[0, 0, end]] }
}
// M18 Hellcat, 1943-45: small and very low; five large wheels in an even row with a toothed wheel in front, a long flat front plate, leaning sides; an open turret with a rounded front that narrows to a box hanging out behind, rolled canvas along it, a ring with a machine gun at its left rear, and a long thin gun with a brake.
models['us-m18-hellcat-76'] = { family: 'us-m18-hellcat', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  hellcatGear(rig)
  rig.add('body', null, k => { const on = hellcatHull(k); hellcatDeck(k, { ...o, on }) })
  const tur = rig.node(null, [0, ROOF, .13 * M]), g = rig.node(tur, [0, .37 * M, .84 * M])
  rig.add('turret', tur, k => { hellcatTurret(k); hellcatInside(k); k.at(.54 * M, TOP + .01, -.5 * M, () => hellcatRing(k)); for (const s of [1, -1]) hellcatWall(k, s, -.33, .36, () => k.at(0, .005, 0, () => mark(k, o.army, .32))) })
  rig.main = rig.add('main', g, k => gun76(k, { tip: (4.03 - .97) * M }))
  return { tur }
} }
