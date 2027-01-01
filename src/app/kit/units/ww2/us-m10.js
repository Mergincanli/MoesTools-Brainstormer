// The M10 tank destroyer, from its manuals and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the hull, +X its left side.
// Here too: the British Achilles with its 17-pounder in the late turret of the M10, and the M36 with its 90 mm gun on the hull of the M10A1.
// To be used again: m10Gear, m10Hull (the leaning hull), m10Deck (what lies on it), m10Turret (the open turret with its two wedge blocks), m10Inside (floor, rounds, seats), m10Shield (the wedge of the gun shield); tub (an open box of thin walls) and stud (the round boss with its bolt) for every open vehicle.
// Of the late M10: m10TurretLate (no bosses, hollow behind, two duckbill weights). Of the Achilles: gun17m10 (the 17-pounder in its thickened shield, with the weight behind the brake), crate.
// Of the M36, for the M36B1 and M36B2: castWall (open walls of a cast turret), m36Turret, m36Inside, m36Shield, gun90m36; for every M10A1: m10a1Deck (one wide grille over the petrol engine, frames for the grousers, louvres under the back).
import { oval, rect } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { stencil } from './rolling.js'
import { chargingBull, serial } from './uk-cromwell.js'
import { BRITISH, brake17, lightGear, mastBase, siren, springBogieLite, tailLamp } from './us-sherman.js'

export const models = {}
const PI = Math.PI, M = A.M, lerp = (a, b, t) => a + (b - a) * t
const m = P => P.map(p => (Array.isArray(p) ? p.map(v => v * M) : p * M))
/** Olive drab. trim is canvas and wood, panel the black patches of Normandy. */
const OLIVE = { main: '#6b693f', frame: '#4b4a3c', trim: '#a08a5a', panel: '#2f3128', metal: '#8d8a7d', rubber: '#3b3a38', glow: '#ffc54a', accent: '#f2f0e4', ink: '#14140f', glass: '#b6d0d2' }

// ---------------------------------------------------------------- helpers for open vehicles
/** An open box: outlines [x, y, z] of its outside from low to high, all with as many corners, and how thick its walls are. Its upper edge is worn. */
export function tub(k, rings, th = .07, { m: slot = 'main', inner } = {}) {
  const thin = rings.map(r => { const c = [0, 1, 2].map(i => r.reduce((s, p) => s + p[i], 0) / r.length); return r.map(p => { const d = [c[0] - p[0], 0, c[2] - p[2]], l = Math.hypot(...d) || 1; return [p[0] + d[0] / l * th * 1.25, p[1], p[2] + d[2] / l * th * 1.25] }) }), n = rings.length
  skin(k, [...rings, ...[...thin].reverse()], { m: slot, hi: i => i === n - 1, by: [0, 1, 0], paint: inner ? i => (i >= n ? inner : slot) : undefined })
}
/** The round boss with its bolt that sits all over the M10: extra plates could be hung on it. */
export const stud = (k, r = .1) => { k.lathe([[r * 1.25, 0], [r, .035], [r * .62, .045]], { n: 10, hi: [0] }); k.lathe([[r * .5, .03], [r * .5, .11], [0, .12]], { n: 6 }) }
/** Rows of rounds lying along X: brass cases with dark noses. */
export const rounds = (k, n, { l = 1.2, r = .085, gap = .2, tilt = 0 } = {}) => { for (let i = 0; i < n; i++) k.at(-l / 2, i * gap, i * tilt, () => { k.lathe([[0, 0], [r, 0], [r, l * .62], [r * .8, l * .68]], { axis: 'x', n: 8, m: 'trim' }); k.lathe([[r * .8, l * .68], [r * .78, l * .82], [0, l]], { axis: 'x', n: 8, m: 'metal' }) }) }

// ---------------------------------------------------------------- the hull
export const m10Gear = rig => lightGear(rig, { z: .06, face: 'steel' })
/** The slices of its upper hull: narrow below, widest at the belt, leaning in to the roof. */
const box = (y, x, f, b) => A.slice(m([[0, f], [x, f], [x, b], [0, b]]), y * M)
const ROOF = 1.775 * M, NF = [0, .813, .583], NS = [.804, .595, 0]
/** On the front plate: x in metres, t from its upper (0) to its lower edge (1). */
const front = (k, x, t, fn, up) => A.on(k, [x * M, lerp(1.775, 1.18, t) * M, lerp(1.6, 2.43, t) * M], NF, fn, up)
/** On a side plate: s = 1 left, -1 right; z in metres, t from its upper to its lower edge. */
const side = (k, s, z, t, fn, up) => A.on(k, [s * lerp(1.075, 1.515, t) * M, lerp(1.775, 1.18, t) * M, z * M], [s * NS[0], NS[1], 0], fn, up)
/** On the back plate. */
const back = (k, x, t, fn, up) => A.on(k, [x * M, lerp(1.775, 1.18, t) * M, lerp(-2.58, -2.96, t) * M], [0, .54, -.842], fn, up)
/** Leaning plates all round over the tub of a Sherman, the one-piece casting over the gears, the mudguards in front. Returns the id of the plates, for signs on them. */
export function m10Hull(k) {
  A.shell(k, [box(.96, 1.29, 2.26, -2.76), box(1.18, 1.515, 2.43, -2.96), box(1.775, 1.075, 1.6, -2.58)], { b: .05 }); const id = k.piece
  A.prism(k, m([[2.35, 1.2], [2.35, .45], [-2.15, .47], [-2.45, .75], [-2.5, 1.2]]), { w: 2.72, b: 0 })
  // the casting: a flat slope that ends in a round nose, with round ends
  { const P = [[3.8, 2.16], [4.02, 2.12], [4.5, 1.87], [4.8, 1.6], [4.92, 1.3], [4.86, 1.02], [4.66, .83], [4.35, .73], [3.7, .74]], c = [4.1, 1.42]; skin(k, [[1.37, .8], [1.35, .9], [1.27, .97], [1.12, 1], [-1.12, 1], [-1.27, .97], [-1.35, .9], [-1.37, .8]].map(([x, q]) => P.map(([z, y]) => [x, lerp(c[1], y, q), lerp(c[0], z, q)])), { soft: true }) }
  k.at(0, 1.235 * M, 2.37 * M, () => { k.box(2.7, .09, .2, { b: .02 }); k.one(() => { for (let i = 0; i < 15; i++) k.at((i - 7) * .18, .045, 0, () => k.lathe([[.05, 0], [0, .06]], { n: 4 })) }) }, [.62, 0, 0])
  k.mirror(() => {
    const F = [[1.21, 2.36], [1.225, 2.6], [1.135, 2.84], [.97, 2.985]], a = .82 * M, b = 1.515 * M
    k.one(() => skin(k, F.map(([y, z]) => [[a, y * M, z * M], [b, y * M, z * M], [b, y * M - .05, z * M - .03], [a, y * M - .05, z * M - .03]]), {}))
    k.at(b - .025, 0, 0, () => A.prism(k, m([[2.3, 1.19], ...F.slice(1).map(([y, z]) => [z, y]), [2.93, .93], [2.7, 1.06], [2.5, 1.0], [2.2, .97]]), { w: .05, b: 0 }))
  })
  return id
}
/** One side of it (s = 1 left): what every M10 has at the front and the back. */
function lampsAndEyes(k, s) {
  // the lamps under their bent guards, the rings to lift it by
  front(k, .86, .74, () => { A.lampGuard(k, .5, .46, .46) }); k.at(.86 * M, 1.36 * M, 2.17 * M, () => A.lamp(k, .14, { foot: .14, cover: s < 0 }))
  front(k, 1.06, .2, () => k.at(0, -.01, 0, () => A.liftEye(k, .17), [0, PI / 2, 0])); back(k, .77, .28, () => k.at(0, -.01, 0, () => A.liftEye(k, .16), [0, PI / 2, 0]))
  // the towing lugs on the nose, the drivers' hatches under the gun
  k.at(.43 * M, .68 * M, 4.78, () => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => A.prism(k, [[-.14, .2], [.22, .1], [.28, -.04], [.16, -.12], [-.14, -.14]], { w: .07, b: 0 })) })
  k.at(.5 * M, ROOF, 1.32 * M, () => { k.plate(A.oblong(.82, .72, .1), .06, { b: .02 }); k.at(0, .05, -.02, () => k.plate(A.oblong(.7, .6, .08), .07, { b: .03 })); k.at(.12, .1, .06, () => A.periscope(k, { s: .8 })) })
  // the back: tail lamp under its guard, shackle
  k.at(1.03 * M, 1.6 * M, -2.7 * M, () => tailLamp(k))
  A.on(k, [.62 * M, .74 * M, -2.42 * M], [0, -.4, -1], () => { A.brick(k, .28, .2, .22, { foot: true }); k.at(0, .16, 0, () => A.shackle(k, { w: .22, l: .32 })) })
}
const sirenOn = k => front(k, 1.13, .72, () => k.at(0, 0, 0, () => siren(k), [.95, 0, 0]))
/** Lamps, bosses, hatches, racks with grousers, tools, the engine deck and the back. racks: on both sides, [z, t]. bosses: also on the sides (late ones have them on the front only). links: spare track on the nose. tools: on the back plate. */
export function m10Deck(k, { army, star = .5, racks = [[-.86, .42], [-1.42, .42], [-1.98, .42]], bosses = true, links = true, tools = true, number = 'USA 40110234', on } = {}) {
  if (star) { front(k, 0, .46, () => k.at(0, .005, 0, () => mark(k, army, star))); side(k, 1, .22, .5, () => k.at(0, .005, 0, () => mark(k, army, .4))); side(k, -1, .22, .5, () => k.at(0, .005, 0, () => mark(k, army, .4))) }
  k.one(() => {
    for (const x of [-.74, -.32, .32, .74]) front(k, x, .13, () => stud(k)); for (const x of [-.17, .17]) front(k, x, .87, () => stud(k)); for (const x of [-.72, .72]) front(k, x, .87, () => stud(k))
    if (bosses) for (const z of [1.42, .56, -.1, -.92, -1.53, -2.42]) for (const t of [.2, .78]) for (const s of [1, -1]) if ((!racks || z > -.4) && !(s < 0 && z > 1 && t < .5)) side(k, s, z, t, () => stud(k))
  })
  if (number) side(k, 1, .99, .8, () => k.at(0, .012, 0, () => stencil(k, number, .125, { on })))
  k.mirror(s => {
    lampsAndEyes(k, s)
    // the armoured domes over the fillers behind the turret, two on each side
    for (const x of [.62, .9]) k.at(x * M, ROOF, -1.36 * M, () => { k.plate(A.oblong(.38, .5, .12), .1, { b: .04 }); k.at(0, .09, -.02, () => k.lathe([[.17, 0], [.13, .08], [0, .12]], { n: 12, soft: true })); k.at(.0, .05, .3, () => A.brick(k, .18, .1, .14)) })
  })
  sirenOn(k)
  A.on(k, [0, .92 * M, 4.94], [0, -.1, 1], () => A.handle(k, .34, .12))
  // spare links on the slope of the nose
  if (links) for (const x of [-.31, .31]) A.on(k, [x * M, 1.73, 4.68], [0, .72, .69], () => { A.spareTrack(k, 3, A.blockLink({ face: 'steel' }), .62, .26, { bar: false }); k.at(0, .05, -.36, () => A.brick(k, .84, .1, .08)) })
  k.at(.86 * M, ROOF, 1.36 * M, () => { k.lathe([[.27, 0], [.25, .05], [0, .06]], { n: 14, hi: [0] }); k.at(0, .06, 0, () => A.brick(k, .3, .05, .08)) })
  // the grille over the engine, in two doors; the rest for the barrel behind it
  k.at(0, ROOF + .005, -1.52 * M, () => { k.mirror(() => { k.at(.245 * M, 0, 0, () => A.louvre(k, .48 * M, .84 * M, { n: 13, cross: 1, rim: .07 })); k.at(.12, .07, -.62, () => A.handle(k, .2, .08)); k.at(.44 * M, .06, -.74, () => A.brick(k, .22, .09, .12)) }) })
  k.at(0, ROOF - .02, -2.46 * M, () => { for (const s of [1, -1]) k.at(s * .23, 0, 0, () => A.prism(k, [[-.05, 0], [.05, 0], [.04, .38], [-.04, .38]], { w: .13, b: .02 })); A.brick(k, .58, .16, .1, { foot: true }) })
  // three racks with grousers for the tracks
  if (racks) for (const s of [1, -1]) for (const [z, t] of racks) side(k, s, z, t, () => { k.at(0, .05, 0, () => A.brick(k, .84, .07, .8)); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .14, (i - 2) * .165, () => { A.brick(k, .82, .1, .07, { m: 'metal' }); for (const x of [-.36, .36]) k.at(x, .06, 0, () => A.brick(k, .09, .09, .13, { m: 'metal' })) }) }) })
  mastAndCable(k); if (tools) backTools(k)
  // under it: the flap that turns the exhaust away with the ends of the two pipes in its middle, the pintle
  A.prism(k, m([[-2.46, .98], [-2.72, .98], [-2.76, .72], [-2.72, .7], [-2.46, .8]]), { w: 2.5, b: .02 }); A.prism(k, m([[-2.6, 1.0], [-2.82, .98], [-2.86, .72], [-2.6, .7]]), { w: .5, b: .03 }); k.mirror(() => k.at(.1, .88 * M, -2.82 * M, () => { k.lathe([[.09, -.12], [.09, .06]], { axis: 'z', n: 10, m: 'frame' }); k.lathe([[0, -.11], [.09, -.115]], { axis: 'z', n: 9, m: 'ink' }) }))
  A.on(k, [0, .56 * M, -2.3 * M], [0, -.4, -1], () => { k.box(.34, .3, .3, { b: .04 }); k.at(0, .2, 0, () => k.lathe([[.1, 0], [.1, .1], [.05, .16], [0, .16]], { n: 8, m: 'metal' })) })
}
/** The aerial in its pocket on the right, the cable from the nose up the front and along the right edge of the roof. */
function mastAndCable(k) {
  side(k, -1, 1.2, .62, () => { k.plate([[-.2, -.26], [.2, -.26], [.2, .1], [0, .34], [-.2, .1]], .05, { b: .02 }); k.at(0, .06, -.04, () => k.plate([[-.12, -.18], [.12, -.18], [.12, .08], [0, .22], [-.12, .08]], .01, { m: 'ink', b: 0 })) }); side(k, -1, 1.2, .45, () => k.at(0, .02, 0, () => { A.brick(k, .3, .1, .24, { foot: true }); k.at(0, .13, .06, () => mastBase(k), [.94, 0, 0]) }))
  A.cable(k, [[-.6 * M, 1.24 * M + .08, 2.44 * M], [-.74 * M, 1.42 * M + .06, 2.13 * M], [-.92 * M, 1.7 * M + .07, 1.74 * M], [-1.0 * M, ROOF + .07, 1.5 * M], [-1.03 * M, ROOF + .06, .9 * M], [-1.03 * M, ROOF + .06, -.4 * M], [-1.03 * M, ROOF + .06, -2.35 * M]], { r: .045, step: 2 })
}
/** Tools on the back plate and on the one that leans in below it. */
function backTools(k) {
  back(k, .22, .16, () => A.tool(k, 'sledge', .95), [-1, 0, 0]); back(k, .2, .42, () => A.tool(k, 'shovel', .95), [1, 0, 0]); back(k, -.16, .76, () => A.tool(k, 'bar', .95), [-1, 0, .12]); back(k, -.42, .9, () => A.tool(k, 'bar', .55), [-1, 0, .1])
  A.on(k, [.88 * M, 1.075 * M, -2.86 * M], [0, -.67, -.74], () => A.tool(k, 'axe', .95), [1, 0, 0]); A.on(k, [-.5 * M, 1.075 * M, -2.86 * M], [0, -.67, -.74], () => { A.tool(k, 'wrench', 1.2); k.at(0, .03, .72, () => k.lathe([[.17, 0], [.17, .07], [.1, .09]], { n: 12, m: 'metal' })) }, [1, 0, 0])
}

// ---------------------------------------------------------------- the turret. y = 0 is the roof of the hull, z = 0 the middle of its ring.
/** A side wall is one flat plate that leans in: how far out it lies, in metres, at z and the height h. */
const out = (z, h) => .87 - .2 * (z + .68) - .34 * (h - .7)
/** The corners of one half from front to back, in metres [x, y, z]: on the ring, at the belt where the walls turn, at the rim (it slopes down in front). */
const T = [
  [[0, .04, .8], [out(.61, .04), .04, .61], [out(.1, .04), .04, .1], [out(-.38, .04), .04, -.38], [0, .04, -1.02]],
  [[0, .38, 1.09], [out(1.09, .38), .38, 1.09], [out(.69, .37), .37, .69], [out(-.96, .32), .32, -.96], [0, .32, -1.42]],
  [[0, .605, .95], [out(.95, .605), .605, .95], [out(.69, .7), .7, .69], [out(-.68, .7), .7, -.68], [0, .7, -1.17]],
]
const TOP = .7 * M
/** On a side wall: s = 1 left, -1 right, z in metres, h its height in metres. */
export const m10Wall = (k, s, z, h, fn, up) => A.on(k, [s * out(z, h) * M, h * M, z * M], [s, .34, .2], fn, up)
/** Flat walls that lean in over a belt, pointed at the back, open on top behind a plate over the gun. weight: 'wedge' (two solid blocks hung on the upper back walls) or none. */
export function m10Turret(k, { weight = 'wedge', studs = true } = {}) {
  k.lathe([[.95 * M, -.03], [.95 * M, .08]], { n: 26, m: 'frame' })
  tub(k, T.map(h => [...h, ...h.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])].map(m)), .075)
  // the roof over the gun with its three bars; the small plate at the back that carries the machine gun
  A.prism(k, [[.24, .705, .69], [.69, .705, .598], [.97, .6, .575], [.97, .56, .57], [.69, .66, .59], [.24, .66, .68]].map(m), { b: .015 }); for (const x of [-.45, 0, .45]) k.at(x * M, TOP + .03, .47 * M, () => A.brick(k, .05, .05, .56, { m: 'frame' }))
  A.shell(k, [.695, .735].map(y => A.slice(m([[0, -.98], [.33, -.98], [.05, -1.36], [0, -1.36]]), y * M)), { b: .01 })
  k.mirror(() => {
    if (studs) k.one(() => { for (const [z, h] of [[.45, .59], [-.4, .59], [.48, .25], [-.38, .25]]) m10Wall(k, 1, z, h, () => stud(k)) })
    m10Wall(k, 1, .86, .42, () => k.at(0, -.02, 0, () => A.liftEye(k, .15), [0, PI / 2, 0]))
    k.one(() => { for (const [z, h] of [[.6, .42], [.3, .42], [.02, .54], [-.26, .54], [-.56, .54], [.06, .31], [-.22, .31]]) m10Wall(k, 1, z, h, () => k.at(0, .02, 0, () => A.brick(k, .13, .05, .05))) })
    // a block on the back wall: flat on top, its foot no lower than the belt
    if (weight === 'wedge') k.at(.47 * M, 0, -.905 * M, () => { A.prism(k, [[-.04, .72, .41], [.44, .72, .37], [.48, .66, .37], [.38, .4, .34], [.27, .35, .36], [-.03, .69, .41]].map(m), { b: .035 }); for (const x of [-.42, .42]) k.at(x, .72 * M, .3, () => A.liftEye(k, .07)) }, [0, PI - .513, 0])
  })
}
/** What you see from above: the dark floor, a ring of teeth, rounds on the back walls, two seats, the recoil guard stays with the gun. back: how much further back the walls stand, in metres; turn: how they slant. */
export function m10Inside(k, { back = 0, turn = .513 } = {}) {
  k.at(0, .03, 0, () => k.plate(oval(.93 * M, .93 * M, 22), .03, { m: 'frame', b: 0 })); k.lathe([[.76 * M, .05], [.8 * M, .1], [.86 * M, .1]].map(p => p), { n: 24, m: 'metal' })
  k.mirror(s => {
    k.at(.375 * M, .64, -(.82 + back) * M, () => rounds(k, 3, { l: 1.2, gap: .21 }), [0, turn - PI, 0]); k.at(.5 * M, .06, -.32 * M, () => { k.rod(.05, .5, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .5, 0, () => k.lathe([[.2, 0], [.24, .03], [.2, .1], [0, .11]], { n: 12, m: 'trim' })) })
    if (s > 0) k.at(.62 * M, .55, .2 * M, () => { k.lathe([[.17, -.03], [.22, -.03], [.22, .03], [.17, .03], [.17, -.03]], { axis: 'x', n: 12, m: 'metal' }); k.rod(.04, .3, { axis: 'x', m: 'metal', n: 6 }) })
  })
}
/** The gun shield: a cast wedge as wide as the front, blunt in the middle, its cheeks drawn back to a point; two large eyes on top. Its frame: the pivot, .35 above the hull. */
export function m10Shield(k, { neck = true } = {}) {
  A.prism(k, [[-.27, .3, .585], [.02, .32, .57], [.3, .1, .4], [.3, -.12, .4], [.06, -.29, .56], [-.2, -.31, .66], [-.16, 0, .7]].map(m), { b: .05 })
  if (neck) k.lathe([[.33, .26 * M], [.32, .35 * M], [.26, .39 * M], [.22, .39 * M]], { axis: 'z', n: 18, hi: [2] })
  k.mirror(() => k.at(.46 * M, .31 * M, -.06 * M, () => A.liftEye(k, .17))); A.on(k, [.33 * M, .2 * M, .173 * M], [0, .8, .6], () => { k.lathe([[.1, 0], [.085, .08], [.06, .085]], { n: 10 }); k.lathe([[.06, .083], [0, .07]], { n: 8, m: 'ink' }) })
}
/** The breech behind the shield with the guards at its sides, seen through the open roof. */
export const m10Breech = k => { k.at(0, 0, -1.02 * M, () => { k.box(.5, .56, .6, { b: .05 }); k.at(0, .02, -.31, () => k.lathe([[0, -.01], [.13, -.01], [.13, .05]], { axis: 'z', n: 10, m: 'ink' })) }); k.at(0, .26, -.7 * M, () => k.rod(.12, .8, { n: 9 })); k.mirror(() => { k.at(.42, -.02, -1.15 * M, () => A.brick(k, .05, .4, 1.3)) }); k.lathe([[.2, -1.0 * M], [.2, 0]], { axis: 'z', n: 10 }) }
/** The 3-inch gun M7: long and plain, no brake. */
export function gun3in(k, { tip } = {}) {
  m10Shield(k); k.moving('recoil', [0, 0, .8], () => { m10Breech(k); A.barrel(k, [[.5, .185], [.8 * M, .18], [tip - .5, .132], [tip, .128]], { n: 14, bore: .085 }) })
  return { mouth: [[0, 0, tip]] }
}
// M10, 1942-44: flat hull sides that lean out to a sharp belt over the tracks of a Sherman, round bosses all over them, a cast round nose; an open five-sided turret of flat walls with a wedge for a gun shield in front, two large eyes on it, two heavy blocks hung high at its back, the machine gun between them looking backwards, and a long plain barrel.
models['us-m10-3in'] = { family: 'us-m10', real: true, paint: OLIVE, build(rig, u) {
  const o = { army: u.army }
  m10Gear(rig)
  rig.add('body', null, k => { const on = m10Hull(k); m10Deck(k, { ...o, on }) })
  const tur = rig.node(null, [0, ROOF, .1 * M]), g = rig.node(tur, [0, .35 * M, 1.12 * M])
  rig.add('turret', tur, k => { m10Turret(k); m10Inside(k); k.at(0, TOP + .06, -1.12 * M, () => A.browning(k, { h: .36 }), [0, PI, 0]); m10Wall(k, 1, -.2, .32, () => k.at(0, .02, 0, () => A.bedroll(k, 1.5, .19))); m10Wall(k, -1, -.36, .34, () => k.at(0, .02, 0, () => A.bedroll(k, 1.1, .19))) })
  rig.main = rig.add('main', g, k => gun3in(k, { tip: (3.84 - 1.22) * M }))
  return { tur }
} }

// ================================================================ the late turret, and the Achilles
/** The corners of the late turret, left half from front to back: the same side plates, but behind them one wall that goes straight up and out, round at its corners, with a crease in the middle. */
const TL = [
  [[0, .04, .8], [out(.61, .04), .04, .61], [out(.1, .04), .04, .1], [out(-.62, .04), .04, -.62], [.88, .04, -.88], [.55, .04, -1.06], [0, .04, -1.18]],
  [[0, .38, 1.09], [out(1.09, .38), .38, 1.09], [out(.69, .37), .37, .69], [out(-.86, .39), .39, -.86], [.92, .39, -1.05], [.61, .39, -1.22], [0, .39, -1.4]],
  [[0, .605, .95], [out(.95, .605), .605, .95], [out(.69, .7), .7, .69], [out(-.95, .72), .72, -.95], [.86, .72, -1.15], [.61, .72, -1.32], [0, .72, -1.57]],
]
/** The two weights of the late M10: cast blocks that hug the back walls, deep at the sides, running out behind into a flat bill. Outlines of the left one from low to high: the height, then its corners [x, z] from the side plate round to the middle. */
const BILL = [
  [.4, [.98, -.89], [.96, -1.045], [.62, -1.325], [.3, -1.435], [.012, -1.495]],
  [.47, [.97, -.895], [.955, -1.05], [.67, -1.395], [.36, -1.525], [.012, -1.575]],
  [.55, [.96, -.905], [.945, -1.055], [.69, -1.515], [.44, -1.675], [.012, -1.715]],
  [.6, [.95, -.915], [.935, -1.065], [.67, -1.655], [.5, -1.825], [.012, -1.855]],
  [.635, [.94, -.925], [.925, -1.07], [.64, -1.755], [.52, -1.91], [.012, -1.935]],
  [.715, [.92, -.945], [.905, -1.08], [.625, -1.75], [.505, -1.9], [.014, -1.925]],
  [.745, [.9, -.955], [.88, -1.08], [.6, -1.725], [.485, -1.875], [.02, -1.9]],
]
export function m10TurretLate(k) {
  k.lathe([[.95 * M, -.03], [.95 * M, .08]], { n: 26, m: 'frame' })
  castWall(k, TL.map(h => [...h, ...h.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])].map(m)), { sharp: [0, 1, 3, 6, 9, 11], belts: [1], th: .085 })
  A.prism(k, [[.24, .705, .69], [.69, .705, .598], [.97, .6, .575], [.97, .56, .57], [.69, .66, .59], [.24, .66, .68]].map(m), { b: .015 }); for (const x of [-.45, 0, .45]) k.at(x * M, TOP + .03, .47 * M, () => A.brick(k, .05, .05, .56, { m: 'frame' }))
  k.mirror(() => {
    skin(k, BILL.map(([y, ...o], i) => [[.012, lerp(-1.34, -1.52, i / 6)], [.58, lerp(-1.17, -1.27, i / 6)], [.81, lerp(-1.04, -1.11, i / 6)], [.875, lerp(-.89, -.95, i / 6)], ...o].map(([x, z]) => [x * M, y * M, z * M])), { hi: i => i === 6, by: [0, 1, 0], soft: false })
    m10Wall(k, 1, .86, .42, () => k.at(0, -.02, 0, () => A.liftEye(k, .15), [0, PI / 2, 0]))
    k.one(() => { for (const [z, h] of [[.62, .4], [.62, .36], [.36, .41], [.36, .37], [.3, .56], [-.02, .56], [-.36, .56], [.34, .24], [.02, .22], [-.3, .22]]) m10Wall(k, 1, z, h, () => k.at(0, .02, 0, () => A.brick(k, .13, .05, .045))) })
    // the gutter along the rim, the bins between the walls at the back
    k.at(out(.05, .72) * M, .715 * M, .05 * M, () => A.brick(k, .05, .06, .95 * M), [0, -.197, 0]); k.at(.42 * M, .5 * M, -1.15 * M, () => A.brick(k, .62, .35, .2), [0, .4, 0])
  })
  A.shell(k, [.7, .75].map(y => A.slice(m([[0, -1.2], [.2, -1.2], [.16, -1.54], [0, -1.56]]), y * M)), { b: .01 })
}
/** A wooden ammunition crate w wide, h high and l long with battens and a strap; it stands on y = 0. */
export const crate = (k, w, h, l, { m: slot = 'main', strap = 'trim' } = {}) => { k.at(0, h / 2, 0, () => k.box(w, h, l, { m: slot, b: .025 })); k.one(() => { for (const x of [-w * .47, 0, w * .47]) k.at(x, h * .5, l / 2, () => A.brick(k, .07, h * .96, .03, { m: slot })); for (const y of [.08, .92]) k.at(0, h * y, l / 2, () => A.brick(k, w * .98, .07, .03, { m: slot })); for (const x of [-.47, .47]) k.at(w * x, h, 0, () => A.brick(k, .07, .03, l * .96, { m: slot })); for (const z of [-.45, .45]) k.at(0, h, l * z, () => A.brick(k, w * .9, .03, .07, { m: slot })) }); k.at(w * .22, h + .02, 0, () => A.brick(k, .08, .03, l * 1.02, { m: strap })) }
/** A camouflage net, bundled up and tied to a wall: l long, r thick. It lies on y = 0 along X. */
export const netRoll = (k, l, r) => { const n = 11; k.at(-l / 2, r * .8, 0, () => { k.lathe([[0, 0], ...Array.from({ length: n + 1 }, (_, i) => [r * (.8 + .2 * Math.sin(i * 2.4) - (i % n ? 0 : .35)), l * i / n]), [0, l]], { axis: 'x', m: 'frame', n: 9, soft: false }); k.one(() => { for (const q of [.2, .52, .83]) k.at(l * q, 0, 0, () => k.lathe([[r * 1.0, -.02], [r * 1.05, -.02], [r * 1.05, .02], [r * 1.0, .02]], { axis: 'x', m: 'trim', n: 9 })) }) }) }
/** The 17-pounder in the shield of the M10: a second thick casting welded on round the gun, a round collar, a long thin barrel, and behind the ball of its brake the split weight with its bolts. tip: where it ends before the pivot. */
export function gun17m10(k, { tip } = {}) {
  m10Shield(k, { neck: false })
  A.prism(k, m([[.02, .34, .22], [.3, .22, .23], [.44, .14, .29], [.455, -.1, .33], [.42, -.22, .3], [.24, -.35, .17], [.02, -.36, .15]]), { b: .035 })
  k.lathe(m([[.215, .4], [.215, .49], [.195, .52], [.13, .54], [.1, .5]]), { axis: 'z', n: 20, hi: [2] })
  k.moving('recoil', [0, 0, .8], () => {
    m10Breech(k); const z1 = tip - .66, r = .108, w = [z1 - .27, z1 + .1]
    A.barrel(k, [[.5, .172], [1.0, .165], [2.6, .14], [z1 - .3, r], [z1, r]], { n: 16, open: false }); brake17(k, z1, r)
    k.lathe([[r, w[0]], [.2, w[0]], [.212, w[0] + .02], [.212, w[1] - .02], [.2, w[1]], [r * 1.3, w[1]]], { axis: 'z', n: 16, hi: [2, 3] })
    // the seam between its halves and the bolts beside it
    k.mirror(() => { k.at(.211, 0, (w[0] + w[1]) / 2, () => A.brick(k, .012, .022, w[1] - w[0], { m: 'ink' })); k.one(() => { for (const y of [-.095, .095]) for (const z of [-.09, .09]) k.at(.188, y, (w[0] + w[1]) / 2 + z, () => k.lathe([[.042, 0], [.042, .012], [0, .012]], { axis: 'x', n: 7, m: 'frame' })) }) })
  })
  return { mouth: [[0, 0, tip]] }
}
// 17-pounder SP M10 (Achilles), 12 October 1944, 75th Anti-Tank Regiment of the 11th Armoured Division in Holland: the hull of a late M10 with smooth sides and three racks of grousers; its turret runs out behind into two flat duckbills; a very long thin barrel with a ball for a brake and a thick collar right behind it, a second casting on the shield; crates on the front and the back, a black bull on yellow on the left mudguard.
models['uk-m10-achilles'] = { family: 'us-m10', real: true, paint: { ...BRITISH, panel: '#8c3a30' }, build(rig, u) {
  m10Gear(rig)
  rig.add('body', null, k => {
    const on = m10Hull(k); m10Deck(k, { army: u.army, star: 0, racks: [[-.2, .47], [-.81, .4], [-1.43, .47]], bosses: false, links: false, tools: false, number: null, on })
    // a crate at the foot of the front plate, two on the back plate, one on the deck
    front(k, -.2, .72, () => crate(k, .92 * M, .3 * M, .36 * M))
    back(k, .42, .42, () => crate(k, .66 * M, .3 * M, .36 * M)); back(k, -.42, .5, () => crate(k, .66 * M, .3 * M, .36 * M)); k.at(.6 * M, ROOF, -2.3 * M, () => crate(k, .5 * M, .12 * M, .3 * M))
    signs(k)
  })
  const tur = rig.node(null, [0, ROOF, .1 * M]), g = rig.node(tur, [0, .35 * M, 1.12 * M])
  rig.add('turret', tur, k => {
    m10TurretLate(k); m10Inside(k, { back: .17, turn: .36 }); k.at(0, TOP + .1, -1.3 * M, () => A.browning(k, { h: .36 }), [0, PI, 0])
    // nets on the right wall; on the left a net and canvas in two rolls
    m10Wall(k, -1, .12, .46, () => netRoll(k, 1.15, .24)); m10Wall(k, 1, .2, .46, () => netRoll(k, 1.0, .23)); m10Wall(k, 1, -.42, .43, () => k.at(0, .03, 0, () => A.bedroll(k, .9, .22)))
  })
  rig.main = rig.add('main', g, k => gun17m10(k, { tip: 3.14 * M }))
  return { tur }
} }
/** The signs on its front mudguards: on the left the bull of the division, on the right the 77 of its anti-tank regiment. */
function signs(k) {
  const on = (s, fn) => A.on(k, m([s * 1.3, 1.186, 2.73]), [0, .94, .35], fn)
  on(1, () => k.at(0, .03, 0, () => chargingBull(k, .46)))
  on(-1, () => k.at(0, .03, 0, () => { for (const [z, m] of [[.085, 'panel'], [-.085, 'ink']]) k.at(0, 0, z, () => k.plate(rect(.4, .17), .01, { m, b: 0 })); k.at(0, .014, 0, () => serial(k, '77', .25)) }))
}

// ================================================================ the M36
/** An open road wheel of a Sherman or a Stuart: five spokes that widen towards the rim, and nothing but air between them. h: half its width, rim: how thick tyre and rim are together. */
export function openWheel(k, r, { m: slot = 'main', h = .19, rim = .125 } = {}) {
  const lx = (p, o) => k.lathe(p, { axis: 'x', n: 16, ...o }), q = r - rim, e = h / .19
  lx([[r - .09, -h], [r, -h], [r, h - .02], [r - .03, h], [r - .09, h]], { m: 'rubber' }); lx([[q, h - .07], [q + .02, h - .02], [r - .09, h - .01]], { m: slot, hi: [1] }); lx([[r - .09, .01 - h], [q, .03 - h], [q, h - .07]], { m: slot })
  k.one(() => { for (let i = 0; i < 5; i++) k.at(0, 0, 0, () => { k.at(.03 * e, .09, 0, () => k.loft([{ y: 0, p: rect(.2 * e, .085) }, { y: q - .15, p: rect(.15 * e, .095) }, { y: q - .08, p: rect(.15 * e, .17) }], { m: slot, low: false, top: false })) }, [(i + .5) / 5 * PI * 2, 0, 0]) })
  lx([[0, .01 - h], [.13, .01 - h], [.13, h - .07], [.1, h - .02], [0, h - .02]], { m: slot, n: 10, hi: [2] })
}
/** The gear of a late one: like that of the M10, but on open wheels, and the rear wheel is a pressed disc with a rim. */
export const m36Gear = (rig, { z = .06 } = {}) => {
  const c = [2.71, .285, -2.15].map(q => q + z), lx = (k, p, o) => k.lathe(p, { axis: 'x', n: 14, ...o })
  return A.gear(rig, {
    half: 1.79, w: .715, pitch: .259, in: .055, link: A.blockLink({ face: 'steel' }), sag: .014,
    road: [{ at: c.flatMap(q => [q + .725, q - .725]), y: .59, r: .432, look: (k, r) => openWheel(k, r) }],
    sprocket: { at: [4.27 + z, 1.34], r: .5, look: k => { for (const x of [.26, -.26]) lx(k, [[0, x - .035], [.44, x - .035], [.44, x + .035], [.2, x + .035]], { n: 13 }); k.one(() => { for (let i = 0; i < 13; i++) { const t = i / 13 * PI * 2; k.at(.26, Math.cos(t) * .42, Math.sin(t) * .42, () => k.loft([{ y: -.03, p: rect(.07, .21) }, { y: .14, p: rect(.06, .08) }], { low: false }), [t, 0, 0]) } }); lx(k, [[.3, -.3], [.3, .3], [.26, .36], [.12, .37], [.1, .32], [0, .32]], { hi: [1] }); A.studs(k, 9, .2, .36, .035) } },
    idler: { at: [-4.13 + z, 1.3], r: .47, look: (k, r) => { lx(k, [[0, -.16], [r, -.16], [r, .15], [r - .02, .17], [r - .07, .17], [r - .1, .06], [r * .5, .1], [r * .42, .1], [r * .38, .2], [r * .2, .24], [0, .24]], { n: 18, hi: [3, 7] }) } },
    rollers: { at: c.map(q => [q - .76, 1.56]), r: .18, look: k => lx(k, [[0, -.18], [.18, -.18], [.18, .18], [.11, .14], [.05, .2], [0, .2]], { n: 10, hi: [1] }) },
    still: k => { for (const q of c) k.at(0, .59, q, () => springBogieLite(k)); k.at(-.36, 1.3, -4.13 + z, () => { k.rod(.12, .3, { axis: 'x', m: 'main', n: 8 }); k.at(-.02, .1, .2, () => A.brick(k, .2, .5, .7)) }) },
  })
}
/** A cap of a fuel tank under its armoured hood with a hinge behind. */
const hood = k => { k.lathe([[.21, 0], [.2, .06], [.14, .13], [.06, .16], [0, .165]], { n: 12, soft: true }); k.at(0, .05, -.19, () => A.brick(k, .24, .09, .1)); k.at(0, .04, .22, () => A.brick(k, .1, .06, .09)) }
/** Three blocks of spare track in their holder on a side plate. */
const blocks = k => { k.at(0, .02, 0, () => { for (const x of [-.31, .31]) k.at(x, .08, 0, () => A.brick(k, .05, .22, .78)); for (const z of [-.38, .38]) k.at(0, .03, z, () => A.brick(k, .66, .1, .05)); for (const z of [-.25, 0, .25]) k.at(0, .1, z, () => { k.box(.5, .15, .19, { m: 'rubber', b: .04 }) }); k.one(() => { for (const x of [-.24, .24]) k.at(x, .2, 0, () => A.brick(k, .05, .05, .84)) }) }) }
/** The wire rack for a pack on the left side plate. */
const packRack = k => k.one(() => { for (const z of [-.3, .36]) k.tube([[-.5, .02, z], [-.42, .16, z], [-.2, .17, z], [-.14, .17, z + (z > 0 ? .1 : 0)], [.14, .17, z + (z > 0 ? .1 : 0)], [.2, .17, z], [.42, .16, z], [.5, .02, z]], .035, { n: 5, step: 1 }); for (const x of [-.3, .3]) k.at(x, .15, .02, () => A.brick(k, .05, .04, .7)); for (const z of [-.2, -.06, .08, .22]) k.at(0, .17, z, () => A.brick(k, .62, .03, .07)) })
/** What lies on the hull of an M10A1: bosses on the front (those on the sides were left out in 1944), frames for grousers, the rack and the holder in front of them, the deck over the petrol engine with one wide grille in two doors, four hoods, the louvres under the back. number: two lines on the left side plate. bosses: also on the sides. */
export function m10a1Deck(k, { number = ['USA', '40177413'], bosses = false, on } = {}) {
  k.one(() => {
    for (const x of [-.94, -.31, .31, .94]) front(k, x, .11, () => stud(k)); for (const x of [-.74, -.125, .125, .74]) front(k, x, .87, () => stud(k))
    if (bosses) for (const s of [1, -1]) for (const z of [1.4, .54, -2.4]) for (const t of [.14, .82]) side(k, s, z, t, () => stud(k))
  })
  k.mirror(s => {
    lampsAndEyes(k, s)
    // the wire frames that guard the periscopes, the boss of the hatch
    k.at(.57 * M, ROOF + .13, 1.36 * M, () => k.one(() => { for (const z of [-.2, .16]) k.tube([[-.2, 0, z], [-.17, .22, z], [.17, .22, z], [.2, 0, z]], .022, { n: 4, step: 1 }); for (const x of [-.17, .17]) k.tube([[x, .22, -.2], [x, .22, .16]], .022, { n: 4 }) }))
    // the frame for grousers: two rails and six pierced angle irons, in three pairs
    side(k, 1, -.845, .45, () => k.one(() => {
      for (const z of [-.42, .42]) k.at(0, .06, z, () => A.brick(k, 1.7 * M, .05, .09))
      for (const q of [.02, .43, .63, 1.04, 1.24, 1.66]) k.at((.845 - q) * M, 0, 0, () => { k.at(0, .12, 0, () => A.brick(k, .045, .2, .96)); k.at(.05, .05, 0, () => A.brick(k, .09, .04, .94)); for (const z of [-.3, -.1, .1, .3]) for (const e of [-.026, .026]) k.at(e, .14, z, () => A.brick(k, .01, .06, .06, { m: 'ink' })) })
    }))
    side(k, 1, .29, .45, () => blocks(k))
  })
  // steel bars for the tracks in the last frame on the left
  side(k, 1, -1.45, .4, () => k.one(() => { for (const z of [-.27, -.09, .09, .27]) k.at(0, .16, z, () => { A.brick(k, .78, .1, .09, { m: 'metal' }); for (const x of [-.36, .36]) k.at(x, .02, 0, () => A.brick(k, .12, .16, .15, { m: 'metal' })) }) }))
  // the ends of the three straps that hold them
  side(k, 1, -1.45, .4, () => { for (const x of [-.2, .06, .24]) k.at(x, .03, -.56, () => A.brick(k, .05, .025, .34, { m: 'trim' })) })
  sirenOn(k); side(k, 1, .95, .4, () => packRack(k)); mastAndCable(k); backTools(k)
  if (number) for (const [i, w] of number.entries()) side(k, 1, i ? 1.62 : 1.5, i ? .78 : .42, () => k.at(0, .012, 0, () => stencil(k, w, .185, { on })))
  // a bracket and an eye on the nose
  A.on(k, [-.72 * M, 1.98, 4.3], [0, .92, .4], () => A.brick(k, .36, .14, .14, { foot: true })); A.on(k, [0, .92 * M, 4.94], [0, -.1, 1], () => A.handle(k, .34, .12))
  // the engine deck: a narrow plate with the cap of the cooling water, two doors with fine slats that run along the hull, a solid plate behind them
  k.at(0, ROOF - .01, -1.55 * M, () => k.plate(rect(1.48 * M, 1.2 * M), .03, { b: .01 })); k.at(.26 * M, ROOF + .02, -1.03 * M, () => k.at(0, 0, 0, () => hood(k), [0, PI / 2, 0], .8))
  k.mirror(() => {
    k.at(.345 * M, ROOF + .02, -1.64 * M, () => A.louvre(k, .96 * M, .67 * M, { n: 15, cross: 3, rim: .07 }), [0, PI / 2, 0])
    for (const z of [-1.24, -2.04]) { k.at(.71 * M, ROOF + .05, z * M, () => A.brick(k, .13, .09, .2)); k.at(.1 * M, ROOF + .09, z * M, () => A.handle(k, .24, .1)) }
    for (const z of [-1.32, -2.12]) k.at(.93 * M, ROOF, z * M, () => hood(k), [0, PI / 2, 0]); k.at(.5 * M, ROOF, -2.34 * M, () => A.handle(k, .3, .12), [0, PI / 2, 0])
    k.one(() => { for (const x of [.15, .42, .68]) k.at(x * M, ROOF, -2.5 * M, () => k.lathe([[.045, 0], [.045, .04], [0, .05]], { n: 6 })) })
  })
  k.at(0, ROOF - .01, -2.36 * M, () => k.plate(rect(1.48 * M, .36 * M), .03, { b: .01 })); k.at(.86 * M, ROOF, -.98 * M, () => { A.brick(k, .4, .06, .2, { foot: true }); for (const x of [-.1, .1]) k.at(x, .06, 0, () => A.handle(k, .1, .1)) }); k.at(-.2 * M, ROOF, -2.33 * M, () => { k.lathe([[.1, 0], [.1, .2], [.075, .2], [.075, .12]], { n: 10, hi: [1] }); k.lathe([[.076, .13], [0, .13]], { n: 9, m: 'ink' }) })
  // the lock for the gun, upright on its two hinges at the top of the back plate
  k.at(0, 1.68 * M, -2.66 * M, () => { k.mirror(() => { k.at(.27, .02, .02, () => A.brick(k, .13, .2, .2)); k.tube([[.27, .04, -.06], [.25, .26, -.02], [.13, .52, .03], [.16, .72, .05]], .045, { n: 6, step: 2 }); k.at(.17, .76, .05, () => A.brick(k, .1, .16, .1)) }); k.at(0, .46, .02, () => A.brick(k, .3, .07, .07)) })
  // under the back: the wide louvres that turn the exhaust down, the arm with its hook
  A.prism(k, m([[-2.44, .98], [-2.72, .98], [-2.6, .7], [-2.44, .7]]), { w: 1.66 * M, b: .02 }); A.on(k, [0, .84 * M, -2.67 * M], [0, -.39, -.92], () => A.louvre(k, 1.64 * M, .32 * M, { n: 5, cross: 4, rim: .05, h: .1 }))
  A.on(k, [0, .56 * M, -2.3 * M], [0, -.4, -1], () => { k.box(.34, .3, .3, { b: .04 }); k.at(0, .2, 0, () => k.lathe([[.1, 0], [.1, .1], [.05, .16], [0, .16]], { n: 8, m: 'metal' })) })
}
/** The open walls of a cast turret: outlines [x, y, z] of its outside from low to high, all with as many corners. Round from corner to corner, but sharp along the corners in `sharp` and along the outlines in `belts`. th: how thick. */
export function castWall(k, R, { sharp = [], belts = [], th = .11 } = {}) {
  const n = R[0].length, sub = (a, b) => a.map((v, i) => v - b[i]), cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }
  const mid = r => [0, 1, 2].map(i => r.reduce((s, p) => s + p[i], 0) / n), T = R[R.length - 1], c = mid(T), In = R.map(r => { const c = mid(r); return r.map(p => { const d = unit([c[0] - p[0], 0, c[2] - p[2]]); return [p[0] + d[0] * th, p[1], p[2] + d[2] * th] }) })
  const F = R.slice(0, -1).map((r, i) => r.map((a, j) => { const q = (j + 1) % n, N = unit(cross(sub(R[i + 1][q], a), sub(R[i + 1][j], r[q]))), o = sub(a, mid(r)); return N[0] * o[0] + N[2] * o[2] < 0 ? N.map(v => -v) : N }))
  // the normal at corner j of row i for the face f: with its neighbour round the corner, unless that one is sharp
  const at = (i, j, f, r) => { const v = [0, 0, 0], q = (j + n) % n, two = sharp.includes(q) ? [f] : [(q + n - 1) % n, q]; for (const a of belts.includes(i) ? [r] : [i - 1, i]) if (F[a]) for (const b of two) F[a][b].forEach((x, w) => { v[w] += x }); return unit(v) }
  const quad = (P, N) => { const w = cross(sub(P[2], P[0]), sub(P[3], P[1])), o = Array.isArray(N[0]) ? N[0] : N; if (w[0] * o[0] + w[1] * o[1] + w[2] * o[2] < 0) { P = [...P].reverse(); if (Array.isArray(N[0])) N = [...N].reverse() } k.quad(...P, N) }
  k.one(() => {
    A.begin(k)
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) { const q = (j + 1) % n; quad([R[i][j], R[i][q], R[i + 1][q], R[i + 1][j]], [at(i, j, j, i), at(i, q, j, i), at(i + 1, q, j, i), at(i + 1, j, j, i)]) }
    for (let j = 0; j < n; j++) { const q = (j + 1) % n, I = In[In.length - 1]; quad([T[j], T[q], I[q], I[j]], [0, 1, 0]); for (let i = 0; i + 1 < R.length; i++) quad([In[i][j], In[i][q], In[i + 1][q], In[i + 1][j]], F[i][j].map(v => -v)) }
  })
  return c
}

/** The turret of the M36 in slices: height, then the corners of its left half from front to back [x, z], in metres. Corner 5 is the line where the wall leaves the ring and goes on straight to the box at the back. */
const W36 = [
  [.03, [[0, .98], [.58, .97], [.8, .72], [.94, .38], [.995, .12], [.998, -.08], [.87, -.56], [.5, -.88], [0, -1]]],
  [.28, [[0, .9], [.605, .9], [.785, .69], [.9, .4], [.955, .05], [.955, -.47], [.82, -.7], [.5, -.91], [0, -.99]]],
  [.54, [[0, .795], [.61, .795], [.76, .6], [.865, .32], [.92, 0], [.925, -.73], [.8, -.83], [.5, -.935], [0, -.97]]],
  [.8, [[0, .69], [.615, .69], [.73, .51], [.825, .24], [.885, -.1], [.895, -.87], [.89, -.905], [.5, -.93], [0, -.93]]],
]
const TOP36 = .8 * M
/** How far out its wall lies at z and the height h, how it leans and how it turns, in front of that line. */
const at36 = (z, h) => {
  const row = q => { let i = 1; while (i < 4 && q[i + 1][1] > z) i++; const [a, b] = [q[i], q[i + 1]], t = (a[1] - z) / (a[1] - b[1]); return [lerp(a[0], b[0], t), (b[0] - a[0]) / (a[1] - b[1])] }
  let i = 0; while (i < 2 && W36[i + 1][0] < h) i++; const [ya, qa] = W36[i], [yb, qb] = W36[i + 1], t = (h - ya) / (yb - ya), [xa, da] = row(qa), [xb, db] = row(qb)
  return [lerp(xa, xb, t), (xa - xb) / (yb - ya), (da + db) / 2]
}
/** On a wall of it: s = 1 left, -1 right; z and h in metres. */
export const m36Wall = (k, s, z, h, fn, up) => { const [x, lean, turn] = at36(z, h); A.on(k, m([s * x, h, z]), [s, lean, turn], fn, up) }
/** Cast walls, round and leaning in, open on top behind a narrow plate over the gun; at the back a large hollow box that hangs free, narrower towards its end, with a lid of its own. */
export function m36Turret(k) {
  k.lathe([[1.01 * M, -.02], [1.01 * M, .05]], { n: 32, m: 'frame' })
  castWall(k, W36.map(([y, h]) => A.slice(m(h), y * M)), { sharp: [1, 5, 11, 15], th: .13 })
  // the plate over the gun with its worn edge and its gutter
  A.shell(k, [.785, .822].map(y => A.slice(m([[0, .685], [.61, .685], [.72, .51], [.75, .44], [0, .44]]), y * M)), { b: .015 }); k.at(0, TOP36 + .03, .4 * M, () => A.brick(k, 1.52 * M, .1, .05)); k.one(() => { for (let i = 0; i < 9; i++) k.at((i - 4) * .13 * M, TOP36 + .035, .64 * M, () => k.lathe([[.035, 0], [0, .03]], { n: 5 })) })
  // the box
  { const Z = [[-.89, .87, .8, .32], [-.98, .862, .8, .26], [-1.08, .835, .8, .225], [-1.35, .74, .797, .215], [-1.62, .645, .79, .215], [-1.8, .58, .785, .22], [-1.88, .52, .77, .24], [-1.92, .44, .735, .285]]
    skin(k, Z.map(([z, w, t, l]) => A.slice([[0, t], [w - .11, t], [w - .04, t - .012], [w, t - .055], [w - .01, lerp(t, l, .55)], [w - .055, lerp(t, l, .8)], [w - .14, lerp(t, l, .95)], [w - .22, l], [0, l]].map(([x, y]) => [x * M, y * M]), 0).map(([x, , y]) => [x, y, z * M])), { soft: true, by: [0, 1, 0] }) }
}
/** A canvas pack with its flap and two straps, hung on a wall. */
const pack = k => { k.at(0, .1, -.04, () => k.box(.46, .19, .42, { m: 'trim', b: .06 })); k.at(0, .13, .09, () => k.box(.48, .19, .22, { m: 'trim', b: .05 })); k.one(() => { for (const x of [-.13, .13]) { k.at(x, .2, -.02, () => A.brick(k, .05, .05, .3, { m: 'frame' })); k.at(x, .05, .26, () => A.brick(k, .05, .04, .2, { m: 'frame' })) } }) }
/** A round bag tied up at its neck, hung on a wall. */
const sack = k => { k.at(0, .11, .06, () => k.lathe([[0, -.24], [.13, -.21], [.2, -.06], [.18, .08], [.07, .17], [.1, .25], [0, .25]], { axis: 'z', m: 'trim', n: 9, soft: false })); k.at(0, .11, .23, () => k.lathe([[.08, -.02], [.095, 0], [.08, .02]], { axis: 'z', m: 'frame', n: 8 })) }
/** A heavy machine gun on its post under a canvas cover that is tied round the barrel: only the end of the barrel looks out. Like A.browning: h is the height of the post, tip how the gun leans. */
export function coveredGun(k, { h = .7, tip = .34, m: slot = 'frame' } = {}) {
  k.lathe([[.1, 0], [.1, .08], [.07, .12], [.07, h - .1], [.09, h - .06], [0, h]], { n: 8 })
  k.at(0, h + .06, 0, () => {
    const O = [[0, 1], [.55, .86], [.95, .3], [1, -.3], [.7, -.85], [0, -1]], R = [...O, ...O.slice(1, -1).reverse().map(([x, y]) => [-x, y])]
    skin(k, [[-1.02, .1, -.04, .05], [-.97, .18, -.14, .14], [-.62, .21, -.3, .2], [-.3, .2, -.42, .25], [.02, .17, -.38, .23], [.45, .14, -.25, .17], [.9, .1, -.14, .11], [1.22, .065, -.075, .07]].map(([z, t, b, w]) => R.map(([x, y]) => [x * w, (t + b) / 2 + y * (t - b) / 2, z])), { m: slot, soft: true })
    k.lathe([[.085, 1.1], [.1, 1.12], [.085, 1.14]], { axis: 'z', m: 'trim', n: 9 }); k.lathe([[.033, 1.2], [.033, 1.62], [.05, 1.64], [.05, 1.72], [0, 1.72]], { axis: 'z', m: 'frame', n: 8 })
    // folds
    for (const s of [1, -1]) k.tube([[s * .15, .1, -.8], [s * .235, -.08, -.42], [s * .2, -.3, -.1]], .014, { m: 'ink', n: 4, step: 2 })
  }, [tip, 0, 0])
}
/** A white star of radius r whose upper half is painted over in a darker green: only its two legs still shine. */
const legs = (k, r) => { const P = [[-.588, .809], [-.363, .118], [.363, .118], [.588, .809], [0, .382]].map(([x, y]) => [x * r, -y * r]), H = [[-.363, .11], [-.951, -.309], [-.225, -.309], [0, -1], [.225, -.309], [.951, -.309], [.363, .11]].map(([x, y]) => [x * r, -y * r]); k.at(0, .004, 0, () => { k.plate(H, .006, { m: 'panel', b: 0 }); k.plate(P, .012, { m: 'accent', b: 0 }) }) }
/** What sits on it: the heavy machine gun under its cover on the post in front of the box, its barrel in a clamp at the back; the tripod and the spare barrel, eyes, loops for straps, packs. star: on both walls, its upper half painted over. */
export function m36Fittings(k, { star = .43 } = {}) {
  k.at(0, TOP36 - .02, -1.02 * M, () => { k.lathe([[.2, 0], [.2, .05], [.13, .08]], { n: 12, hi: [0] }); k.at(0, .04, 0, () => coveredGun(k), [0, PI, 0]) }); k.at(0, .775 * M, -1.84 * M, () => { A.brick(k, .3, .1, .12, { foot: true }); A.brick(k, .1, .28, .06, { foot: true }); for (const x of [-.08, .08]) k.at(x, .33, 0, () => A.brick(k, .05, .16, .08)) })
  // on the lid: along its left edge the folded tripod in two clasps, across the end the spare barrel
  k.at(.58 * M, .81 * M, -1.36 * M, () => { k.one(() => { for (const [x, y] of [[-.1, .05], [.03, .05], [-.035, .15]]) k.at(x, y, -.8, () => k.rod(.05, 1.6, { n: 6, m: 'frame' })) }); for (const z of [-.5, .45]) k.at(-.035, .1, z, () => A.brick(k, .34, .25, .08)) }, [0, .34, 0]); k.at(-.42 * M, .8 * M, -1.8 * M, () => { k.at(0, .06, 0, () => k.rod(.045, .84 * M, { axis: 'x', n: 7, m: 'frame' })); for (const x of [.2, 1.2]) k.at(x, .05, 0, () => A.brick(k, .08, .13, .14)) })
  k.at(-.3 * M, .8 * M, -1.4 * M, () => A.handle(k, .3, .1), [0, PI / 2, 0])
  // the end of the box: the bracket in the middle, a bent hook above it
  k.at(0, .5 * M, -1.95 * M, () => { A.brick(k, .22, .2, .3); k.at(0, .03, -.18, () => k.lathe([[.08, -.16], [.08, .16], [0, .17]], { n: 8 })) }); for (const s of [1, -1]) k.at(s * .3 * M, .53 * M, -1.94 * M, () => A.brick(k, .06, .14, .16)); k.tube([[-.4, .72, -1.9], [-.4, .74, -2.02], [-.4, .66, -2.05], [-.3, .66, -2.05], [-.3, .74, -2.02], [-.3, .72, -1.9]].map(m), .025, { n: 4, step: 1 })
  // packs that hang from the rail, a rolled sheet along the right side of the box
  for (const [s, z, h] of [[1, .45, .56], [1, -.25, .58], [-1, .44, .57]]) m36Wall(k, s, z, h, () => pack(k)); m36Wall(k, 1, -.53, .53, () => sack(k)); m36Wall(k, 1, -.77, .6, () => pack(k), undefined)
  // a rolled sheet with its strings along the left edge of the lid, canvas over the front of the left wall
  k.at(.725 * M, .785 * M, -1.3 * M, () => { k.lathe([[0, -.95], [.07, -.93], [.095, -.5], [.085, 0], [.1, .5], [.075, .9], [0, .93]], { axis: 'z', m: 'trim', n: 8, soft: false }); k.one(() => { for (const z of [-.62, -.2, .25, .6]) k.at(0, 0, z, () => k.lathe([[.1, -.02], [.112, 0], [.1, .02]], { axis: 'z', m: 'frame', n: 8 })) }) }, [0, .35, 0])
  { const Z = [[.7, .815], [.6, .845], [.48, .85], [.36, .84], [.24, .83], [.15, .815]], U = [.3, .5, .62, .8, .93, 1, 1.035, 1.04], W = [0, .012, .03, .012, .03, .01, -.05, -.11]
    skin(k, U.map((u, i) => Z.map(([z, y], j) => [(i < 3 && j > 3 ? .42 : 0) + lerp(.1, at36(Math.min(z, .66), .78)[0], u) * (i < 3 && j > 3 ? .4 : 1), y + W[i] + (i + j) % 2 * .012, z + Math.sin(i * 2.1) * .018]).map(m)).map(r => [...r, ...[...r].reverse().map(([x, y, z]) => [x - .012, y - .03, z])]), { m: 'trim', soft: false }) }
  A.on(k, m([-.745, .56, -1.4]), [-.94, .05, -.33], () => A.bedroll(k, 1.25, .17))
  k.mirror(s => {
    A.on(k, m([.815, .7, -1.16]), [.94, .05, -.33], () => A.liftEye(k, .13), [0, 0, 1])
    k.one(() => { for (const z of [.7, .4, .12, -.12]) m36Wall(k, 1, z, .1, () => k.at(0, .015, 0, () => A.brick(k, .14, .05, .04))); for (const [z, h] of [[.58, .45], [.34, .45], [.04, .45], [-.38, .48], [-.38, .42]]) m36Wall(k, 1, z, h, () => k.at(0, .015, 0, () => A.brick(k, .14, .05, .04))) })
    if (star) m36Wall(k, 1, -.02, .32, () => k.at(0, .012, 0, () => legs(k, star)))
    // the rail under the edge
    { const P = [.54, .28, -.02, -.4, -.76].map(z => [at36(z, .715)[0], z]); k.tube(P.map(([x, z]) => [(x + .045) * M, .715 * M, z * M]), .028, { n: 5, step: 2 }); for (const [x, z] of P) k.at((x + .02) * M, .715 * M, z * M, () => A.brick(k, .1, .05, .05)) }
  })
}
/** Seen from above: the dark floor in its ring, two seats on the right for the gunner and the commander, one on the left, the wheel to turn it, the bases of the rounds in the box at the back. */
export function m36Inside(k) {
  k.at(0, .03, 0, () => k.plate(oval(.95 * M, .95 * M, 24), .03, { m: 'frame', b: 0 })); k.lathe([[.78 * M, .05], [.82 * M, .11], [.92 * M, .11]], { n: 26, m: 'metal' })
  for (const [x, z, h] of [[-.5, .12, .42], [-.46, -.46, .62], [.52, -.2, .55]]) k.at(x * M, .06, z * M, () => { k.rod(.05, h, { axis: 'y', m: 'metal', n: 7 }); k.at(0, h, 0, () => k.lathe([[.2, 0], [.25, .03], [.21, .1], [0, .11]], { n: 13, m: 'trim' })) })
  k.at(-.7 * M, .6, .28 * M, () => { k.lathe([[.15, -.03], [.2, -.03], [.2, .03], [.15, .03], [.15, -.03]], { n: 12, m: 'metal' }); k.rod(.04, .3, { axis: 'y', m: 'metal', n: 6 }) }); k.at(.66 * M, .5, .42 * M, () => k.lathe([[0, -.2], [.11, -.2], [.11, .2], [.05, .28], [0, .28]], { n: 9 }))
  k.at(0, .55 * M, -.85 * M, () => { for (const [y, l] of [[.12, 6], [-.1, 5]]) for (let i = 0; i < l; i++) k.at((i - (l - 1) / 2) * .2 * M, y * M, 0, () => { k.lathe([[.115, -.05], [.115, .06], [.09, .07]], { axis: 'z', n: 11, m: 'trim' }); k.lathe([[.09, .068], [0, .068]], { axis: 'z', n: 10, m: 'metal' }) }) })
}
/** Its gun shield: a cast roll as wide as the front that closes round the pins at its ends, a neck for the barrel in the middle; the mouth of the sight on the right, an eye at each end. Its frame: the pivot, .395 above the hull. */
export function m36Shield(k) {
  const P = m([[-.1, .245], [0, .275], [.09, .262], [.18, .2], [.238, .1], [.255, -.01], [.24, -.12], [.18, -.22], [.07, -.285], [-.08, -.3], [-.13, -.2], [-.13, .15]])
  skin(k, [[.645, .84], [.64, .9], [.62, .96], [.58, 1], [.3, 1], [-.3, 1], [-.58, 1], [-.62, .96], [-.64, .9], [-.645, .84]].map(([x, q]) => P.map(([z, y]) => [x * M, y * q, z > 0 ? z * q : z])), { soft: true })
  // its ends: the disc of the pin with its cap lies deeper than the rim round it
  k.mirror(() => { k.at(.64 * M, 0, 0, () => { k.lathe([[.2 * M, .0], [.2 * M, .012]], { axis: 'x', n: 20, m: 'frame' }); k.lathe([[.19 * M, .004], [.185 * M, .014], [0, .014]], { axis: 'x', n: 20 }); k.lathe([[.08 * M, .01], [.08 * M, .07], [.07 * M, .085], [0, .085]], { axis: 'x', n: 14, hi: [1] }) }); k.at(.54 * M, .27 * M, -.01 * M, () => A.liftEye(k, .13)); k.at(.54 * M, .265 * M, -.01 * M, () => A.brick(k, .36, .07, .12)) })
  // the neck: six flat sides that run out into the roll
  k.lathe(m([[.25, .14], [.225, .24], [.175, .36], [.165, .4]]), { axis: 'z', n: 8 }); k.lathe(m([[.158, .3], [.158, .465], [.15, .475], [.115, .475], [.11, .43]]), { axis: 'z', n: 18, hi: [2] })
  k.at(0, .27 * M, .04 * M, () => A.liftEye(k, .09), [0, PI / 2, 0]); A.on(k, m([-.44, .165, .208]), [0, .6, .8], () => { k.lathe([[.1, -.01], [.085, .03], [.065, .034]], { n: 13 }); k.lathe([[.066, .033], [0, .033]], { n: 11, m: 'ink' }) })
}
/** The breech of the 90 mm gun: a square block with a slot down its back for the round. */
const breech90 = k => { k.at(0, 0, -1.0 * M, () => { for (const s of [1, -1]) k.at(s * .23, 0, -.1, () => k.box(.2, .68, .8, { b: .06 })); k.at(0, 0, .22, () => k.box(.62, .68, .3, { b: .05 })); k.at(0, -.04, .0, () => { A.brick(k, .3, .5, .16, { m: 'metal' }); k.at(0, .02, -.081, () => k.lathe([[0, -.01], [.12, -.01], [.12, .02]], { axis: 'z', n: 12, m: 'ink' })) }) }); k.lathe([[.25, -.82 * M], [.25, 0]], { axis: 'z', n: 12 }) }
/** The 90 mm gun M3 as the first 600 had it: no brake, only a ring over the thread at its end. tip: where it ends before the pivot. */
export function gun90m36(k, { tip } = {}) {
  m36Shield(k)
  // the guards on both sides of the breech with the bar across, the two cylinders above the barrel
  k.mirror(() => k.at(.3 * M, 0, 0, () => A.prism(k, m([[-.5, -.2], [-.5, .16], [-.75, .24], [-1.28, .24], [-1.4, .14], [-1.4, -.2], [-1.28, -.28]]), { b: 0, w: .05 }))); k.at(.13 * M, .2 * M, -.72 * M, () => k.rod(.11, .72 * M, { n: 9 })); k.at(-.13 * M, .2 * M, -.72 * M, () => k.rod(.11, .72 * M, { n: 9 })); k.tube([[-.29, .22, -1.05], [0, .23, -1.06], [.29, .22, -1.05]].map(m), .04, { n: 5, step: 2 })
  k.moving('recoil', [0, 0, .8], () => { breech90(k); A.barrel(k, [[.4 * M, .185], [.9 * M, .178], [tip - .52, .138], [tip - .48, .138], [tip - .47, .166], [tip - .03, .166], [tip, .15]], { n: 16, bore: .096 }) })
  return { mouth: [[0, 0, tip]] }
}
// M36, autumn 1944, a tank destroyer battalion of the Third Army in France (after photographs of USA 40177413 and one in Metz): the leaning hull of the M10A1 with a wide grille over its petrol engine and empty frames for grousers; on it a big round cast turret, open on top, with a hollow box hanging far out at the back, a broad roll for a gun shield, and a long thick 90 mm barrel that ends in a plain ring (the brake came after the first 600).
models['us-m36-90mm'] = { family: 'us-m10', real: true, paint: { ...OLIVE, panel: '#5b5a37' }, build(rig, u) {
  m36Gear(rig)
  rig.add('body', null, k => { const on = m10Hull(k); m10a1Deck(k, { on }) })
  const tur = rig.node(null, [0, ROOF, 0]), g = rig.node(tur, m([0, .395, 1]))
  rig.add('turret', tur, k => { m36Turret(k); m36Inside(k); m36Fittings(k) })
  rig.main = rig.add('main', g, k => gun90m36(k, { tip: (4.475 - 1) * M }))
  return { tur }
} }
