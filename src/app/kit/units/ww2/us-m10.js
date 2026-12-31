// The M10 tank destroyer, from its manuals and museum pieces. Sizes are in metres, turned into units by m() and M. z = 0 is the middle of the hull, +X its left side.
// To be used again (M36 and Achilles): m10Gear, m10Hull (the leaning hull), m10Deck (what lies on it), m10Turret (the open turret with its two wedge blocks), m10Inside (floor, rounds, seats), m10Shield (the wedge of the gun shield); tub (an open box of thin walls) and stud (the round boss with its bolt) for every open vehicle.
import { oval } from '../../shape.js'
import { skin } from '../../forms.js'
import * as A from './armour.js'
import { mark } from './marks.js'
import { stencil } from './rolling.js'
import { lightGear, mastBase, siren, tailLamp } from './us-sherman.js'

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
/** Lamps, bosses, hatches, racks with grousers, tools, the engine deck and the back. racks: at the back of both sides. */
export function m10Deck(k, { army, star = .5, racks = true, number = 'USA 40110234', on } = {}) {
  if (star) { front(k, 0, .46, () => k.at(0, .005, 0, () => mark(k, army, star))); side(k, 1, .22, .5, () => k.at(0, .005, 0, () => mark(k, army, .4))); side(k, -1, .22, .5, () => k.at(0, .005, 0, () => mark(k, army, .4))) }
  k.one(() => {
    for (const x of [-.74, -.32, .32, .74]) front(k, x, .13, () => stud(k)); for (const x of [-.17, .17]) front(k, x, .87, () => stud(k)); for (const x of [-.72, .72]) front(k, x, .87, () => stud(k))
    for (const z of [1.42, .56, -.1, -.92, -1.53, -2.42]) for (const t of [.2, .78]) for (const s of [1, -1]) if ((!racks || z > -.4) && !(s < 0 && z > 1 && t < .5)) side(k, s, z, t, () => stud(k))
  })
  side(k, 1, .99, .8, () => k.at(0, .012, 0, () => stencil(k, number, .125, { on })))
  k.mirror(s => {
    // the lamps under their bent guards, the rings to lift it by
    front(k, .86, .74, () => { A.lampGuard(k, .5, .46, .46) }); k.at(.86 * M, 1.36 * M, 2.17 * M, () => A.lamp(k, .14, { foot: .14, cover: s < 0 }))
    front(k, 1.06, .2, () => k.at(0, -.01, 0, () => A.liftEye(k, .17), [0, PI / 2, 0])); back(k, .77, .28, () => k.at(0, -.01, 0, () => A.liftEye(k, .16), [0, PI / 2, 0]))
    // the towing lugs on the nose, the drivers' hatches under the gun
    k.at(.43 * M, .68 * M, 4.78, () => { for (const x of [-.09, .09]) k.at(x, 0, 0, () => A.prism(k, [[-.14, .2], [.22, .1], [.28, -.04], [.16, -.12], [-.14, -.14]], { w: .07, b: 0 })) })
    k.at(.5 * M, ROOF, 1.32 * M, () => { k.plate(A.oblong(.82, .72, .1), .06, { b: .02 }); k.at(0, .05, -.02, () => k.plate(A.oblong(.7, .6, .08), .07, { b: .03 })); k.at(.12, .1, .06, () => A.periscope(k, { s: .8 })) })
    // the back: tail lamp under its guard, shackle
    k.at(1.03 * M, 1.6 * M, -2.7 * M, () => tailLamp(k))
    A.on(k, [.62 * M, .74 * M, -2.42 * M], [0, -.4, -1], () => { A.brick(k, .28, .2, .22, { foot: true }); k.at(0, .16, 0, () => A.shackle(k, { w: .22, l: .32 })) })
    // the armoured domes over the fillers behind the turret, two on each side
    for (const x of [.62, .9]) k.at(x * M, ROOF, -1.36 * M, () => { k.plate(A.oblong(.38, .5, .12), .1, { b: .04 }); k.at(0, .09, -.02, () => k.lathe([[.17, 0], [.13, .08], [0, .12]], { n: 12, soft: true })); k.at(.0, .05, .3, () => A.brick(k, .18, .1, .14)) })
  })
  front(k, 1.13, .72, () => k.at(0, 0, 0, () => siren(k), [.95, 0, 0]))
  A.on(k, [0, .92 * M, 4.94], [0, -.1, 1], () => A.handle(k, .34, .12))
  // spare links on the slope of the nose
  for (const x of [-.31, .31]) A.on(k, [x * M, 1.73, 4.68], [0, .72, .69], () => { A.spareTrack(k, 3, A.blockLink({ face: 'steel' }), .62, .26, { bar: false }); k.at(0, .05, -.36, () => A.brick(k, .84, .1, .08)) })
  k.at(.86 * M, ROOF, 1.36 * M, () => { k.lathe([[.27, 0], [.25, .05], [0, .06]], { n: 14, hi: [0] }); k.at(0, .06, 0, () => A.brick(k, .3, .05, .08)) })
  // the grille over the engine, in two doors; the rest for the barrel behind it
  k.at(0, ROOF + .005, -1.52 * M, () => { k.mirror(() => { k.at(.245 * M, 0, 0, () => A.louvre(k, .48 * M, .84 * M, { n: 13, cross: 1, rim: .07 })); k.at(.12, .07, -.62, () => A.handle(k, .2, .08)); k.at(.44 * M, .06, -.74, () => A.brick(k, .22, .09, .12)) }) })
  k.at(0, ROOF - .02, -2.46 * M, () => { for (const s of [1, -1]) k.at(s * .23, 0, 0, () => A.prism(k, [[-.05, 0], [.05, 0], [.04, .38], [-.04, .38]], { w: .13, b: .02 })); A.brick(k, .58, .16, .1, { foot: true }) })
  // three racks with grousers for the tracks
  if (racks) for (const s of [1, -1]) for (const z of [-.86, -1.42, -1.98]) side(k, s, z, .42, () => { k.at(0, .05, 0, () => A.brick(k, .84, .07, .8)); k.one(() => { for (let i = 0; i < 5; i++) k.at(0, .14, (i - 2) * .165, () => { A.brick(k, .82, .1, .07, { m: 'metal' }); for (const x of [-.36, .36]) k.at(x, .06, 0, () => A.brick(k, .09, .09, .13, { m: 'metal' })) }) }) })
  // the aerial in its pocket on the right, the cable from the nose up the front and along the right edge of the roof
  side(k, -1, 1.2, .62, () => { k.plate([[-.2, -.26], [.2, -.26], [.2, .1], [0, .34], [-.2, .1]], .05, { b: .02 }); k.at(0, .06, -.04, () => k.plate([[-.12, -.18], [.12, -.18], [.12, .08], [0, .22], [-.12, .08]], .01, { m: 'ink', b: 0 })) }); side(k, -1, 1.2, .45, () => k.at(0, .02, 0, () => { A.brick(k, .3, .1, .24, { foot: true }); k.at(0, .13, .06, () => mastBase(k), [.94, 0, 0]) }))
  A.cable(k, [[-.6 * M, 1.24 * M + .08, 2.44 * M], [-.74 * M, 1.42 * M + .06, 2.13 * M], [-.92 * M, 1.7 * M + .07, 1.74 * M], [-1.0 * M, ROOF + .07, 1.5 * M], [-1.03 * M, ROOF + .06, .9 * M], [-1.03 * M, ROOF + .06, -.4 * M], [-1.03 * M, ROOF + .06, -2.35 * M]], { r: .045, step: 2 })
  // tools on the back plate
  back(k, .22, .16, () => A.tool(k, 'sledge', .95), [-1, 0, 0]); back(k, .2, .42, () => A.tool(k, 'shovel', .95), [1, 0, 0]); back(k, -.16, .76, () => A.tool(k, 'bar', .95), [-1, 0, .12]); back(k, -.42, .9, () => A.tool(k, 'bar', .55), [-1, 0, .1])
  A.on(k, [.88 * M, 1.075 * M, -2.86 * M], [0, -.67, -.74], () => A.tool(k, 'axe', .95), [1, 0, 0]); A.on(k, [-.5 * M, 1.075 * M, -2.86 * M], [0, -.67, -.74], () => { A.tool(k, 'wrench', 1.2); k.at(0, .03, .72, () => k.lathe([[.17, 0], [.17, .07], [.1, .09]], { n: 12, m: 'metal' })) }, [1, 0, 0])
  // under it: the flap that turns the exhaust away with the ends of the two pipes in its middle, the pintle
  A.prism(k, m([[-2.46, .98], [-2.72, .98], [-2.76, .72], [-2.72, .7], [-2.46, .8]]), { w: 2.5, b: .02 }); A.prism(k, m([[-2.6, 1.0], [-2.82, .98], [-2.86, .72], [-2.6, .7]]), { w: .5, b: .03 }); k.mirror(() => k.at(.1, .88 * M, -2.82 * M, () => { k.lathe([[.09, -.12], [.09, .06]], { axis: 'z', n: 10, m: 'frame' }); k.lathe([[0, -.11], [.09, -.115]], { axis: 'z', n: 9, m: 'ink' }) }))
  A.on(k, [0, .56 * M, -2.3 * M], [0, -.4, -1], () => { k.box(.34, .3, .3, { b: .04 }); k.at(0, .2, 0, () => k.lathe([[.1, 0], [.1, .1], [.05, .16], [0, .16]], { n: 8, m: 'metal' })) })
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
/** What you see from above: the dark floor, a ring of teeth, rounds on the back walls, two seats, the recoil guard stays with the gun. */
export function m10Inside(k) {
  k.at(0, .03, 0, () => k.plate(oval(.93 * M, .93 * M, 22), .03, { m: 'frame', b: 0 })); k.lathe([[.76 * M, .05], [.8 * M, .1], [.86 * M, .1]].map(p => p), { n: 24, m: 'metal' })
  k.mirror(s => {
    k.at(.375 * M, .64, -.82 * M, () => rounds(k, 3, { l: 1.2, gap: .21 }), [0, .513 - PI, 0]); k.at(.5 * M, .06, -.32 * M, () => { k.rod(.05, .5, { axis: 'y', m: 'metal', n: 7 }); k.at(0, .5, 0, () => k.lathe([[.2, 0], [.24, .03], [.2, .1], [0, .11]], { n: 12, m: 'trim' })) })
    if (s > 0) k.at(.62 * M, .55, .2 * M, () => { k.lathe([[.17, -.03], [.22, -.03], [.22, .03], [.17, .03], [.17, -.03]], { axis: 'x', n: 12, m: 'metal' }); k.rod(.04, .3, { axis: 'x', m: 'metal', n: 6 }) })
  })
}
/** The gun shield: a cast wedge as wide as the front, blunt in the middle, its cheeks drawn back to a point; two large eyes on top. Its frame: the pivot, .35 above the hull. */
export function m10Shield(k) {
  A.prism(k, [[-.27, .3, .585], [.02, .32, .57], [.3, .1, .4], [.3, -.12, .4], [.06, -.29, .56], [-.2, -.31, .66], [-.16, 0, .7]].map(m), { b: .05 })
  k.lathe([[.33, .26 * M], [.32, .35 * M], [.26, .39 * M], [.22, .39 * M]], { axis: 'z', n: 18, hi: [2] })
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
